/* Mézieux — vos yeux là-bas. SPA mobile-first (mode démo, sans backend) */
'use strict';

/* ================= Helpers ================= */
const $app = () => document.getElementById('app');

function toast(msg, kind) {
  const box = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast' + (kind ? ' ' + kind : '');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; }, 2800);
  setTimeout(() => t.remove(), 3300);
}

function openModal(html) {
  closeModal();
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.id = 'modal-bg';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeModal(); });
  document.body.appendChild(bg);
  return bg;
}
function closeModal() {
  const m = document.getElementById('modal-bg');
  if (m) m.remove();
}

function logoSvg(cls) {
  /* L'œil-maison : toit = paupière supérieure */
  return `<svg class="${cls || 'logo'}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Mézieux">
    <rect width="64" height="64" rx="14" fill="#C1663B"/>
    <path d="M10 34 L32 14 L54 34" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M14 38 Q32 24 50 38 Q32 52 14 38 Z" fill="#fff"/>
    <circle cx="32" cy="38" r="7" fill="#16243D"/>
    <circle cx="34.5" cy="35.5" r="2.2" fill="#fff"/>
  </svg>`;
}

function statutChip(st) {
  const s = STATUTS[st] || { label: st, cls: 'st-gray' };
  return `<span class="chip ${s.cls}">${s.label}</span>`;
}

function nav(hash) { location.hash = hash; }

function initiales(nom) {
  return nom.split(/\s+/).map((p) => p[0] || '').join('').slice(0, 2).toUpperCase();
}

function etoiles(n) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += i <= Math.round(n) ? '★' : '☆';
  return s;
}

function pseudoKm(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return (1.2 + (h % 63) / 10).toFixed(1).replace('.', ',');
}

function verifyUrl(token) {
  return location.origin + location.pathname + '#/verify?t=' + encodeURIComponent(token);
}

/* ============ Hydratation médias (IndexedDB) ============ */
async function hydrateMedia(root) {
  const els = (root || document).querySelectorAll('[data-media-id]');
  for (const el of els) {
    const data = await Store.mediaGet(el.getAttribute('data-media-id'));
    if (!data) continue;
    const src = typeof data === 'string' ? data : URL.createObjectURL(data);
    if (el.tagName === 'VIDEO') { el.src = src; } else { el.src = src; }
  }
}

function bindFullImg(root) {
  (root || document).querySelectorAll('img.zoomable').forEach((img) => {
    img.addEventListener('click', () => {
      const bg = document.createElement('div');
      bg.className = 'fullimg-bg';
      bg.innerHTML = `<button class="close">✕</button><img src="${img.src}" alt="">`;
      bg.addEventListener('click', () => bg.remove());
      document.body.appendChild(bg);
    });
  });
}

/* ================= Layout ================= */
function header() {
  const u = Store.state.user;
  const role = u ? (u.role === 'CLIENT' ? 'Client' : 'Mézieux') : '';
  return `<header class="hdr">
    ${logoSvg('logo')}
    <div class="brand"><b>Mézieux</b><small>vos yeux là-bas.</small></div>
    <div class="spacer"></div>
    ${u ? `<button class="role-pill" onclick="switchRole()">⇄ ${role}</button>` : ''}
  </header>`;
}

function bottomNav(active) {
  const u = Store.state.user;
  if (!u) return '';
  const tabs = u.role === 'CLIENT'
    ? [
        { h: '#/client/home', ic: '🏠', l: 'Chantiers' },
        { h: '#/client/missions', ic: '📋', l: 'Missions' },
        { h: '#/settings', ic: '⚙️', l: 'Réglages' },
      ]
    : [
        { h: '#/mezieux/home', ic: '📡', l: 'Disponibles' },
        { h: '#/mezieux/missions', ic: '🧰', l: 'Mes missions' },
        { h: '#/mezieux/badge', ic: '🪪', l: 'Ma carte' },
        { h: '#/settings', ic: '⚙️', l: 'Réglages' },
      ];
  return `<nav class="bottom-nav">${tabs
    .map((t) => `<a href="${t.h}" class="${active === t.h ? 'on' : ''}"><span class="ic">${t.ic}</span>${t.l}</a>`)
    .join('')}</nav>`;
}

function switchRole() {
  const u = Store.state.user;
  u.role = u.role === 'CLIENT' ? 'MEZIEUX' : 'CLIENT';
  Store.save();
  toast(u.role === 'CLIENT' ? 'Mode démo : vous êtes maintenant côté Client' : 'Mode démo : vous êtes maintenant côté Mézieux');
  nav(u.role === 'CLIENT' ? '#/client/home' : '#/mezieux/home');
}

function offlineBanner() {
  const q = Store.state.uploadQueue.length;
  if (!navigator.onLine && q > 0)
    return `<div class="banner warn">📶 Hors-ligne — ${q} média(s) en file d'attente, envoi automatique au retour du réseau.</div>`;
  if (!navigator.onLine)
    return `<div class="banner warn">📶 Hors-ligne — vos captures seront mises en file d'attente.</div>`;
  return '';
}

/* ================= Routeur ================= */
function route() {
  const h = location.hash || '#/';
  const [path, qs] = h.slice(1).split('?');
  const seg = path.split('/').filter(Boolean);
  const params = new URLSearchParams(qs || '');

  // Page publique de vérification de badge (RF-17)
  if (seg[0] === 'verify') return vVerify(params.get('t') || '');

  if (!Store.state.user) return vOnboarding();

  const r = seg.join('/');
  if (r === '' || r === 'client/home') return Store.state.user.role === 'CLIENT' ? vClientHome() : vMezieuxHome();
  if (r === 'client/newsite') return vNewSite();
  if (r === 'client/tarifs') return vTarifs();
  if (seg[0] === 'client' && seg[1] === 'site') return vSiteDetail(seg[2]);
  if (seg[0] === 'client' && seg[1] === 'order') return vOrderVisite(seg[2], params.get('edit'));
  if (seg[0] === 'client' && seg[1] === 'orderprix') return vOrderPrix(seg[2], params.get('edit'));
  if (seg[0] === 'client' && seg[1] === 'pay') return vPay(seg[2]);
  if (r === 'client/missions') return vClientMissions();
  if (seg[0] === 'client' && seg[1] === 'report') return vReport(seg[2]);
  if (r === 'mezieux/home') return vMezieuxHome();
  if (r === 'mezieux/missions') return vMezieuxMissions();
  if (seg[0] === 'mezieux' && seg[1] === 'mission') return vMezieuxMission(seg[2]);
  if (seg[0] === 'mezieux' && seg[1] === 'execute') return vExecute(seg[2]);
  if (r === 'mezieux/badge') return vBadge();
  if (r === 'settings') return vSettings();
  return vClientHome();
}

function render(html, activeTab, noNav) {
  $app().innerHTML =
    header() +
    `<main class="page ${noNav ? 'no-nav' : ''}">${html}</main>` +
    (noNav ? '' : bottomNav(activeTab));
  window.scrollTo(0, 0);
  hydrateMedia();
  bindFullImg();
}

/* ================= Onboarding (RF-01) ================= */
const onb = { step: 1, phone: '', role: 'CLIENT' };

function vOnboarding() {
  let inner = '';
  if (onb.step === 1) {
    inner = `
      <div class="field"><label>Numéro de téléphone</label>
        <input type="tel" id="ob-phone" placeholder="+33 6 12 34 56 78" value="${esc(onb.phone)}">
        <div class="hint">Un code de vérification vous sera envoyé par SMS.</div>
      </div>
      <button class="btn" onclick="obSendOtp()">Recevoir mon code</button>`;
  } else if (onb.step === 2) {
    inner = `
      <div class="otp-note">🧪 <b>Mode démo</b> — le SMS est simulé. Votre code : <b>123456</b></div>
      <div class="field"><label>Code reçu par SMS</label>
        <input type="tel" id="ob-otp" placeholder="123456" maxlength="6" inputmode="numeric">
      </div>
      <button class="btn" onclick="obCheckOtp()">Vérifier</button>
      <button class="btn ghost" onclick="onb.step=1;route()">← Modifier le numéro</button>`;
  } else {
    inner = `
      <div class="field"><label>Votre nom complet</label>
        <input type="text" id="ob-nom" placeholder="Ex. : Sékou Camara">
      </div>
      <label style="font-size:13px;font-weight:700;color:var(--nuit)">Je suis…</label>
      <div class="role-cards">
        <div class="role-card ${onb.role === 'CLIENT' ? 'sel' : ''}" onclick="obRole('CLIENT')">
          <span class="em">🏠</span><b>Client</b><small>Je construis au pays, je veux surveiller mon chantier</small>
        </div>
        <div class="role-card ${onb.role === 'MEZIEUX' ? 'sel' : ''}" onclick="obRole('MEZIEUX')">
          <span class="em">👁️</span><b>Mézieux</b><small>Je suis sur place, je fais des visites rémunérées</small>
        </div>
      </div>
      <div class="hint" style="margin:6px 0 4px">En mode démo vous pourrez basculer entre les deux rôles à tout moment (bouton ⇄ en haut).</div>
      <button class="btn" onclick="obFinish()">Créer mon compte</button>`;
  }
  $app().innerHTML = `<main class="page no-nav onb">
    ${logoSvg('logo-big')}
    <h1>Mézieux</h1>
    <div class="tagline">Vos yeux là-bas.</div>
    <form onsubmit="return false">${inner}</form>
  </main>`;
}

function obSendOtp() {
  const v = document.getElementById('ob-phone').value.trim();
  if (v.length < 8) return toast('Numéro de téléphone invalide', 'err');
  onb.phone = v;
  onb.step = 2;
  route();
}
function obCheckOtp() {
  const v = document.getElementById('ob-otp').value.trim();
  if (v !== '123456') return toast('Code incorrect (indice : 123456)', 'err');
  onb.step = 3;
  route();
}
function obRole(r) { onb.role = r; route(); }
function obFinish() {
  const nom = document.getElementById('ob-nom').value.trim();
  if (nom.length < 2) return toast('Veuillez saisir votre nom', 'err');
  Store.state.user = { nom, phone: onb.phone, role: onb.role };
  Store.save();
  toast('Bienvenue sur Mézieux, ' + nom.split(' ')[0] + ' 👋', 'ok');
  nav(onb.role === 'CLIENT' ? '#/client/home' : '#/mezieux/home');
}

/* ================= CLIENT — Chantiers ================= */
function vClientHome() {
  const sites = Store.state.sites;
  let list = sites.length
    ? sites.map((s) => {
        const et = getEtape(s.etape);
        return `<div class="card tap" onclick="nav('#/client/site/${s.id}')">
          <img class="card-img" src="${s.photoRef || ''}" alt="">
          <h3>${esc(s.nom)} ${s.demo ? '<span class="chip st-gray">démo</span>' : ''}</h3>
          <div class="meta">📍 ${esc(s.quartier || '')} ${esc(s.ville)} · ${et ? et.emoji + ' ' + esc(et.nom) : ''}</div>
        </div>`;
      }).join('')
    : `<div class="empty"><span class="em">🏗️</span>Aucun chantier enregistré.<br>Ajoutez votre premier chantier pour commander des visites.</div>`;
  render(`
    <h1 class="title">Mes chantiers</h1>
    <p class="sub">Vos yeux là-bas, à la demande.</p>
    ${offlineBanner()}
    ${list}
    <button class="btn" onclick="nav('#/client/newsite')">＋ Ajouter un chantier</button>
    <div class="card tap mt16" onclick="nav('#/client/tarifs')">
      <h3>💶 Tarifs &amp; packs ${Store.state.credits > 0 ? `<span class="credits-chip">${Store.state.credits} crédit(s)</span>` : ''}</h3>
      <div class="meta">Comment les prix sont calculés · packs de visites prépayées</div>
    </div>
  `, '#/client/home');
}

/* ---- Tarifs & packs : transparence du calcul + crédits prépayés ---- */
function tarifDetailHtml(type) {
  const t = TARIFS[type];
  return `${t.detail.map((d) => `<div class="price-line"><span>${d.label}</span><span>${d.eur.toLocaleString('fr-FR')} €</span></div>`).join('')}
    <div class="price-line total"><span>Prix de la mission</span><span>${fmtEur(t.prixEur)}</span></div>`;
}

function vTarifs() {
  const c = Store.state.credits;
  render(`
    <a class="back" href="#/client/home">← Mes chantiers</a>
    <h1 class="title">Tarifs &amp; packs</h1>
    <p class="sub">Pas d'abonnement obligatoire : vous payez <b>à la mission</b>. Les packs prépayés font baisser le prix si vous suivez régulièrement votre chantier.</p>
    ${c > 0 ? `<div class="banner ok">🎟️ Vous avez <b>${c} crédit(s) visite</b> — ils seront utilisés automatiquement à votre prochaine commande.</div>` : ''}
    <div class="card">
      <h3>👁️ Visite de chantier — ${fmtEur(TARIFS.VISITE_CHANTIER.prixEur)}</h3>
      <div class="meta" style="margin:6px 0 10px">Visite inopinée + check-list guidée + photos/vidéos géo-verrouillées + rapport avec alertes.</div>
      ${tarifDetailHtml('VISITE_CHANTIER')}
    </div>
    <div class="card">
      <h3>🏷️ Vérification de prix — ${fmtEur(TARIFS.VERIF_PRIX.prixEur)}</h3>
      <div class="meta" style="margin:6px 0 10px">Relevé des prix réels chez 1 à 3 vendeurs, en tenue civile + tableau comparatif min/moyen/max.</div>
      ${tarifDetailHtml('VERIF_PRIX')}
    </div>
    <div class="section-t">Packs prépayés</div>
    ${PACKS.map((p) => `<div class="card">
      <h3>🎟️ ${p.nom} — ${fmtEur(p.prixEur)}</h3>
      <div class="meta" style="margin:6px 0 4px">${p.credits} crédits visite, sans date limite. ${p.economie}.</div>
      <button class="btn" onclick="packBuy('${p.id}')">Acheter le pack (${fmtEur(p.prixEur)})</button>
    </div>`).join('')}
    <div class="card">
      <h3>📅 Abonnement « Suivi mensuel »</h3>
      <div class="meta" style="margin-top:6px">2 visites automatiques par mois à tarif réduit — <b>bientôt disponible</b> (v1). Dites-nous si cela vous intéresse !</div>
    </div>
    <div class="hint center">Le mézieux est toujours payé au juste prix : sa fiabilité est le cœur du service.</div>
  `, '#/client/home');
}

function packBuy(packId) {
  const p = PACKS.find((x) => x.id === packId);
  openModal(`<h3>Acheter — ${esc(p.nom)}</h3>
    <div class="card"><div class="price-line total" style="border:0;margin:0;padding:0"><span>Montant</span><span>${fmtEur(p.prixEur)}</span></div></div>
    <div class="field"><label>Numéro de carte</label><input type="text" value="4242 4242 4242 4242" inputmode="numeric"></div>
    <button class="btn green" onclick="packBuyDo('${p.id}')">Payer ${fmtEur(p.prixEur)} (démo)</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}
function packBuyDo(packId) {
  const p = PACKS.find((x) => x.id === packId);
  Store.state.credits += p.credits;
  Store.save();
  closeModal();
  toast(`🎟️ ${p.credits} crédits visite ajoutés à votre compte`, 'ok');
  route();
}

/* ---- Nouveau site (RF-02, RF-03, RF-04) ---- */
const nsTmp = { geo: null, simule: false, photo: null };

function vNewSite() {
  nsTmp.geo = nsTmp.geo || null;
  render(`
    <a class="back" href="#/client/home">← Retour</a>
    <h1 class="title">Nouveau chantier</h1>
    <p class="sub">Idéalement, enregistrez le chantier <b>sur place</b> pour capturer sa position exacte.</p>
    <form onsubmit="return false">
      <div class="field"><label>Nom du chantier</label>
        <input type="text" id="ns-nom" placeholder="Ex. : Villa familiale — Sotuba"></div>
      <div class="field"><label>Ville</label>
        <input type="text" id="ns-ville" value="Bamako"></div>
      <div class="field"><label>Quartier</label>
        <input type="text" id="ns-quartier" placeholder="Ex. : Sotuba ACI"></div>
      <div class="field"><label>Type de projet</label>
        <select id="ns-type">
          <option>Villa simple</option><option>Villa R+1</option><option>Villa R+2</option>
          <option>Immeuble</option><option>Boutique / commerce</option><option>Mur de clôture</option><option>Autre</option>
        </select></div>
      <div class="field"><label>Étape actuelle</label>
        <select id="ns-etape">${ETAPES.map((e) => `<option value="${e.id}">${e.emoji} ${e.nom}</option>`).join('')}</select></div>
      <div class="field"><label>Entrepreneur (optionnel)</label>
        <input type="text" id="ns-entrepreneur" placeholder="Nom de l'entreprise"></div>
      <div class="field"><label>Budget (optionnel)</label>
        <input type="text" id="ns-budget" placeholder="Ex. : 45 000 000 FCFA"></div>

      <div class="section-t">Position GPS &amp; géofence</div>
      <div id="ns-geo">${nsGeoBox()}</div>
      <div class="field">
        <label>Rayon de la géofence : <span id="ns-rayon-val">75 m</span></label>
        <div class="range-row"><span>50</span>
          <input type="range" id="ns-rayon" min="50" max="100" step="5" value="75"
            oninput="document.getElementById('ns-rayon-val').textContent=this.value+' m'">
        <span>100</span></div>
        <div class="hint">La capture photo/vidéo ne sera autorisée qu'à l'intérieur de ce périmètre (anti-fraude).</div>
      </div>
      <button class="btn" onclick="nsSave()">Enregistrer le chantier</button>
    </form>
  `, '#/client/home');
}

function nsGeoBox() {
  if (!nsTmp.geo)
    return `<button class="btn sec mb0" style="margin-top:0" onclick="nsCapture()">📍 Capturer ma position GPS</button>
      <div class="hint mt8">Autorisez la géolocalisation quand votre téléphone le demande.</div>`;
  return `<div class="geo-box">
    <div>📍 Position capturée ${nsTmp.simule ? '(simulée — mode démo)' : ''}</div>
    <div class="coords">${nsTmp.geo.lat.toFixed(5)}, ${nsTmp.geo.lng.toFixed(5)}</div>
    ${nsTmp.geo.accuracy ? `<div style="font-size:12px;opacity:.8">Précision : ±${Math.round(nsTmp.geo.accuracy)} m</div>` : ''}
    <button class="btn ghost small mt8" style="border-color:#fff;color:#fff" onclick="nsCapture()">↻ Recapturer</button>
  </div>`;
}

async function nsCapture() {
  const box = document.getElementById('ns-geo');
  box.innerHTML = `<div class="banner info">⏳ Recherche de votre position…</div>`;
  try {
    nsTmp.geo = await getPosition();
    nsTmp.simule = false;
  } catch (e) {
    // Repli démo : position Bamako (permet de tester sans autoriser le GPS)
    nsTmp.geo = { lat: 12.6392 + Math.random() * 0.02, lng: -7.9611 + Math.random() * 0.02, accuracy: 12 };
    nsTmp.simule = true;
    toast('GPS indisponible — position simulée (mode démo)');
  }
  box.innerHTML = nsGeoBox();
}

function nsSave() {
  const nom = document.getElementById('ns-nom').value.trim();
  if (!nom) return toast('Donnez un nom au chantier', 'err');
  if (!nsTmp.geo) return toast('Capturez d’abord la position GPS', 'err');
  const site = {
    id: Store.uid('site'),
    nom,
    ville: document.getElementById('ns-ville').value.trim() || 'Bamako',
    quartier: document.getElementById('ns-quartier').value.trim(),
    type: document.getElementById('ns-type').value,
    etape: document.getElementById('ns-etape').value,
    entrepreneur: document.getElementById('ns-entrepreneur').value.trim(),
    budget: document.getElementById('ns-budget').value.trim(),
    geo: { lat: nsTmp.geo.lat, lng: nsTmp.geo.lng },
    rayon: +document.getElementById('ns-rayon').value,
    photoRef: placeholderImg('Photo de référence', '#C1663B'),
    statut: 'ACTIF',
    createdAt: Date.now(),
  };
  Store.state.sites.push(site);
  Store.save();
  nsTmp.geo = null;
  toast('Chantier enregistré ✔', 'ok');
  nav('#/client/site/' + site.id);
}

/* ---- Détail site ---- */
function vSiteDetail(id) {
  const s = Store.getSite(id);
  if (!s) return nav('#/client/home');
  const et = getEtape(s.etape);
  const missions = Store.state.missions.filter((m) => m.siteId === id).sort((a, b) => b.createdAt - a.createdAt);
  render(`
    <a class="back" href="#/client/home">← Mes chantiers</a>
    <img class="card-img" style="height:170px" src="${s.photoRef || ''}" alt="">
    <h1 class="title">${esc(s.nom)}</h1>
    <p class="sub">📍 ${esc(s.quartier || '')} ${esc(s.ville)} · ${esc(s.type || '')}</p>
    <div class="card">
      <div class="price-line"><span>Étape actuelle</span><b>${et ? et.emoji + ' ' + esc(et.nom) : '—'}</b></div>
      ${s.entrepreneur ? `<div class="price-line"><span>Entrepreneur</span><b>${esc(s.entrepreneur)}</b></div>` : ''}
      ${s.budget ? `<div class="price-line"><span>Budget</span><b>${esc(s.budget)}</b></div>` : ''}
      <div class="price-line"><span>Géofence</span><b>${s.rayon} m · ${s.geo.lat.toFixed(4)}, ${s.geo.lng.toFixed(4)}</b></div>
    </div>
    <div class="btn-row">
      <button class="btn" onclick="nav('#/client/order/${s.id}')">👁️ Commander une visite</button>
      <button class="btn sec" onclick="nav('#/client/orderprix/${s.id}')">🏷️ Vérifier des prix</button>
    </div>
    <div class="section-t">Missions de ce chantier</div>
    ${missions.length ? missions.map(missionCard).join('') : `<div class="empty">Aucune mission pour l'instant.</div>`}
  `, '#/client/home');
}

function missionCard(m) {
  const et = getEtape(m.etape);
  const label = m.type === 'VISITE_CHANTIER' ? `👁️ Visite — ${et ? esc(et.nom) : ''}` : '🏷️ Vérification de prix';
  return `<div class="card tap" onclick="nav('#/client/report/${m.id}')">
    <h3>${label}</h3>
    <div class="meta">${fmtDate(m.createdAt)} · ${fmtEur(m.prixEur)}</div>
    <div class="mt8">${statutChip(m.statut)}</div>
  </div>`;
}

/* ---- Commander une visite (RF-05, RF-07, RF-10, §19.2) ---- */
const ovTmp = { exclusions: [], editId: null };

function vOrderVisite(siteId, editId) {
  const s = Store.getSite(siteId);
  if (!s) return nav('#/client/home');
  const edit = editId ? Store.getMission(editId) : null;
  ovTmp.editId = edit ? edit.id : null;
  ovTmp.exclusions = edit ? [...(edit.exclusions || [])] : [];
  const demain = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const debut = edit ? edit.fenetre.debut : demain;
  const jours = edit ? edit.fenetre.jours : 3;
  const etapeSel = edit ? edit.etape : s.etape;
  const credits = Store.state.credits;
  render(`
    <a class="back" href="${edit ? '#/client/report/' + edit.id : '#/client/site/' + s.id}">← ${edit ? 'Retour à la mission' : esc(s.nom)}</a>
    <h1 class="title">${edit ? 'Modifier la visite' : 'Commander une visite'}</h1>
    <p class="sub">Un mézieux se rendra sur votre chantier <b>sans prévenir de l'heure</b> (visite inopinée) et suivra une check-list guidée.</p>
    <form onsubmit="return false">
      <div class="field"><label>Étape à inspecter</label>
        <select id="ov-etape" onchange="ovPreview()">${ETAPES.map((e) =>
          `<option value="${e.id}" ${e.id === etapeSel ? 'selected' : ''}>${e.emoji} ${e.nom}</option>`).join('')}</select>
        <div class="hint">L'étape détermine la check-list imposée au mézieux.</div>
      </div>
      <div class="card" id="ov-preview"></div>
      <div class="field"><label>Début de la fenêtre de visite</label>
        <input type="date" id="ov-debut" value="${debut}"></div>
      <div class="field"><label>Durée de la fenêtre</label>
        <select id="ov-jours">${[2, 3, 5, 7].map((j) => `<option value="${j}" ${j === jours ? 'selected' : ''}>${j} jours</option>`).join('')}</select>
        <div class="hint">Le jour et l'heure exacts ne sont pas annoncés — c'est ce qui rend la visite inopinée.</div>
      </div>
      <div class="field"><label>Instructions particulières (optionnel)</label>
        <textarea id="ov-instr" placeholder="Ex. : vérifier surtout le ferraillage des poteaux…">${edit ? esc(edit.instructions || '') : ''}</textarea></div>

      <div class="section-t">Rotation des mézieux</div>
      <div class="card">
        <div class="hint" style="margin-bottom:8px">Excluez un mézieux déjà venu pour éviter toute collusion avec l'entrepreneur (anti-fraude).</div>
        <ul class="list-plain">${MEZIEUX_DEMO.map((mz) => {
          const ex = ovTmp.exclusions.includes(mz.id);
          return `
          <li class="mz-row">
            <div class="mz-av">${initiales(mz.nom)}</div>
            <div class="info"><b>${esc(mz.nom)}</b><small>${etoiles(mz.note)} ${mz.note} · ${mz.missions} missions · à ${mz.distanceKm.toFixed(1).replace('.', ',')} km</small></div>
            <button class="btn ${ex ? 'danger' : 'ghost'} small" id="ex-${mz.id}" onclick="ovToggleEx('${mz.id}')">${ex ? 'Exclu ✕' : 'Exclure'}</button>
          </li>`;
        }).join('')}
        </ul>
      </div>

      <div class="card">
        ${tarifDetailHtml('VISITE_CHANTIER')}
        <div class="hint mt8">Dont ${fmtFcfa(TARIFS.VISITE_CHANTIER.remuFcfa)} reversés au mézieux via mobile money. <a href="#/client/tarifs" style="color:var(--bleu)">Voir les tarifs &amp; packs</a></div>
      </div>
      ${credits > 0 && !edit ? `<div class="banner ok">🎟️ Vous avez ${credits} crédit(s) visite — cette commande utilisera <b>1 crédit</b>, aucun paiement nécessaire.</div>` : ''}
      <button class="btn" onclick="ovSubmit('${s.id}')">${edit ? '💾 Enregistrer les modifications' : credits > 0 ? 'Commander (utiliser 1 crédit)' : 'Continuer vers le paiement'}</button>
    </form>
  `, '#/client/home');
  ovPreview();
}

function aideBoxHtml(a, labelComment) {
  if (!a || (!a.quoi && !a.pourquoi && !a.comment)) return '';
  return `<div class="aide-box">
    ${a.quoi ? `<p><b>C'est quoi ?</b> ${esc(a.quoi)}</p>` : ''}
    ${a.pourquoi ? `<p><b>Pourquoi c'est important :</b> ${esc(a.pourquoi)}</p>` : ''}
    ${a.comment ? `<p><b>${labelComment || 'Ce qui sera capturé'} :</b> ${esc(a.comment)}</p>` : ''}
    ${lexiqueHtml(a.lex)}
  </div>`;
}

function ovPreview() {
  const et = getEtape(document.getElementById('ov-etape').value);
  const ic = { PHOTO: '📷', VIDEO: '🎥', COUNT: '🔢', BOOL: '✅', NOTE: '📝' };
  document.getElementById('ov-preview').innerHTML =
    `<b style="font-size:14px">Check-list imposée (${et.items.length} points)</b>
     <div class="hint" style="margin:4px 0 6px">Touchez un point pour comprendre ce que vous demandez exactement.</div>
     ${et.items.map((i) => {
       const a = i.aide;
       const head = `${ic[i.type]} ${esc(i.label)}${i.obligatoire ? '' : ' <i style="font-weight:400">(optionnel)</i>'}`;
       if (!a || (!a.quoi && !a.comment && !a.pourquoi))
         return `<div style="font-size:13.5px;padding:7px 0;border-bottom:1px solid var(--ligne)">${head}</div>`;
       return `<details class="aide"><summary>${head}</summary>${aideBoxHtml(a)}</details>`;
     }).join('')}`;
}

function ovToggleEx(id) {
  const i = ovTmp.exclusions.indexOf(id);
  const btn = document.getElementById('ex-' + id);
  if (i >= 0) { ovTmp.exclusions.splice(i, 1); btn.textContent = 'Exclure'; btn.classList.add('ghost'); btn.classList.remove('danger'); }
  else { ovTmp.exclusions.push(id); btn.textContent = 'Exclu ✕'; btn.classList.remove('ghost'); btn.classList.add('danger'); }
}

function ovSubmit(siteId) {
  const fields = {
    etape: document.getElementById('ov-etape').value,
    fenetre: { debut: document.getElementById('ov-debut').value, jours: +document.getElementById('ov-jours').value },
    instructions: document.getElementById('ov-instr').value.trim(),
    exclusions: [...ovTmp.exclusions],
  };

  if (ovTmp.editId) {
    // Modification d'une mission non payée
    const m = Store.getMission(ovTmp.editId);
    Object.assign(m, fields);
    Store.save();
    toast('Mission mise à jour ✔', 'ok');
    nav('#/client/report/' + m.id);
    return;
  }

  const m = Object.assign({
    id: Store.uid('mis'),
    type: 'VISITE_CHANTIER',
    siteId,
    prixEur: TARIFS.VISITE_CHANTIER.prixEur,
    remuFcfa: TARIFS.VISITE_CHANTIER.remuFcfa,
    statut: 'A_PAYER',
    mezieuxId: null,
    reponses: {},
    alertes: [],
    createdAt: Date.now(),
  }, fields);
  Store.state.missions.push(m);

  // Crédits prépayés : pas de passage en caisse
  if (Store.state.credits > 0) {
    Store.state.credits--;
    m.statut = 'PUBLIEE';
    Store.save();
    toast(`🎟️ 1 crédit utilisé (${Store.state.credits} restant(s)) — mission publiée`, 'ok');
    nav('#/client/report/' + m.id);
    return;
  }
  Store.save();
  nav('#/client/pay/' + m.id);
}

/* ---- Commander une vérification de prix (RF-06, §11) ---- */
const opTmp = { checked: [], customs: [], editId: null, siteId: null };

function vOrderPrix(siteId, editId) {
  const s = Store.getSite(siteId);
  if (!s) return nav('#/client/home');
  const edit = editId ? Store.getMission(editId) : null;
  // (Ré)initialisation uniquement quand on change de contexte, pour survivre aux re-rendus
  if (opTmp.siteId !== siteId || opTmp.editId !== (edit ? edit.id : null)) {
    opTmp.siteId = siteId;
    opTmp.editId = edit ? edit.id : null;
    opTmp.customs = edit && edit.priceData.customArticles ? edit.priceData.customArticles.map((c) => ({ ...c })) : [];
    opTmp.checked = edit ? edit.priceData.articles.filter((r) => !!getArticle(r)) : [];
  }
  render(`
    <a class="back" href="${edit ? '#/client/report/' + edit.id : '#/client/site/' + s.id}">← ${edit ? 'Retour à la mission' : esc(s.nom)}</a>
    <h1 class="title">${edit ? 'Modifier la vérification' : 'Vérifier des prix'}</h1>
    <p class="sub">Un mézieux <b>en tenue civile</b> relèvera les prix réels chez 1 à 3 vendeurs de matériaux — pour comparer à vos devis.</p>
    <div class="card">
      ${CATALOGUE.map((a) => `
        <label style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--ligne);cursor:pointer">
          <input type="checkbox" value="${a.ref}" class="op-art" ${opTmp.checked.includes(a.ref) ? 'checked' : ''}
            onchange="opCheck(this)" style="width:20px;height:20px;accent-color:var(--terre)">
          <span style="flex:1"><b>${esc(a.nom)}</b><br><small style="color:var(--encre-2)">${esc(a.spec)} · prix par ${esc(a.unite)}</small></span>
        </label>`).join('')}
    </div>
    <div class="section-t">Articles hors catalogue</div>
    <div class="card">
      ${opTmp.customs.length ? opTmp.customs.map((c, i) => `
        <div class="price-line"><span>➕ <b>${esc(c.nom)}</b> <small style="color:var(--encre-2)">(par ${esc(c.unite)})</small></span>
          <button class="btn danger small" onclick="opDelCustom(${i})">✕</button></div>`).join('') : ''}
      <div class="hint" style="margin-bottom:8px">Un matériau n'est pas dans la liste ? Ajoutez-le, le mézieux le relèvera aussi.</div>
      <div class="cust-row">
        <input type="text" id="op-cust-nom" placeholder="Ex. : Carreaux 60×60 Espagne">
        <input type="text" id="op-cust-unite" placeholder="Unité (m², sac…)" style="max-width:120px">
      </div>
      <button class="btn ghost small" onclick="opAddCustom()">＋ Ajouter cet article</button>
    </div>
    <div class="card">
      ${tarifDetailHtml('VERIF_PRIX')}
      <div class="hint mt8"><a href="#/client/tarifs" style="color:var(--bleu)">Voir les tarifs &amp; packs</a></div>
    </div>
    <button class="btn" onclick="opSubmit('${s.id}')">${edit ? '💾 Enregistrer les modifications' : 'Continuer vers le paiement'}</button>
  `, '#/client/home');
}

function opCheck(cb) {
  const i = opTmp.checked.indexOf(cb.value);
  if (cb.checked && i < 0) opTmp.checked.push(cb.value);
  if (!cb.checked && i >= 0) opTmp.checked.splice(i, 1);
}

function opAddCustom() {
  const nom = document.getElementById('op-cust-nom').value.trim();
  const unite = document.getElementById('op-cust-unite').value.trim() || 'unité';
  if (nom.length < 2) return toast("Précisez le nom de l'article", 'err');
  opTmp.customs.push({ ref: Store.uid('cust'), nom, spec: 'article personnalisé', unite });
  toast('Article ajouté ✔', 'ok');
  route();
}

function opDelCustom(i) {
  opTmp.customs.splice(i, 1);
  route();
}

function opSubmit(siteId) {
  const arts = [...opTmp.checked, ...opTmp.customs.map((c) => c.ref)];
  if (!arts.length) return toast('Sélectionnez ou ajoutez au moins un matériau', 'err');

  if (opTmp.editId) {
    const m = Store.getMission(opTmp.editId);
    m.priceData.articles = arts;
    m.priceData.customArticles = [...opTmp.customs];
    Store.save();
    opTmp.siteId = null;
    toast('Mission mise à jour ✔', 'ok');
    nav('#/client/report/' + m.id);
    return;
  }

  const m = {
    id: Store.uid('mis'),
    type: 'VERIF_PRIX',
    siteId,
    etape: null,
    prixEur: TARIFS.VERIF_PRIX.prixEur,
    remuFcfa: TARIFS.VERIF_PRIX.remuFcfa,
    statut: 'A_PAYER',
    mezieuxId: null,
    exclusions: [],
    priceData: { articles: arts, customArticles: [...opTmp.customs], releves: [] },
    reponses: {},
    alertes: [],
    createdAt: Date.now(),
  };
  Store.state.missions.push(m);
  Store.save();
  opTmp.siteId = null;
  nav('#/client/pay/' + m.id);
}

/* ---- Paiement simulé (RF-08) ---- */
function vPay(missionId) {
  const m = Store.getMission(missionId);
  if (!m) return nav('#/client/missions');
  render(`
    <a class="back" href="#/client/missions">← Annuler</a>
    <h1 class="title">Paiement sécurisé</h1>
    <p class="sub">🧪 Mode démo — aucun vrai paiement n'est effectué.</p>
    <div class="card">
      <div class="price-line total" style="border:0;margin:0;padding:0"><span>Montant</span><span>${fmtEur(m.prixEur)}</span></div>
    </div>
    <form onsubmit="return false">
      <div class="field"><label>Numéro de carte</label><input type="text" value="4242 4242 4242 4242" inputmode="numeric"></div>
      <div style="display:flex;gap:10px">
        <div class="field" style="flex:1"><label>Expiration</label><input type="text" value="12/28"></div>
        <div class="field" style="flex:1"><label>CVC</label><input type="text" value="123" inputmode="numeric"></div>
      </div>
      <button class="btn green" id="pay-btn" onclick="payDo('${m.id}')">Payer ${fmtEur(m.prixEur)}</button>
    </form>
  `, '#/client/missions', true);
}

function payDo(missionId) {
  const btn = document.getElementById('pay-btn');
  btn.disabled = true;
  btn.textContent = 'Paiement en cours…';
  setTimeout(() => {
    const m = Store.getMission(missionId);
    m.statut = 'PUBLIEE';
    Store.save();
    toast('Paiement accepté ✔ Mission publiée aux mézieux proches', 'ok');
    nav('#/client/report/' + m.id);
  }, 1200);
}

/* ---- Liste missions client ---- */
function vClientMissions() {
  const ms = [...Store.state.missions].sort((a, b) => b.createdAt - a.createdAt);
  render(`
    <h1 class="title">Mes missions</h1>
    <p class="sub">Suivez vos visites et validez les rapports reçus.</p>
    ${offlineBanner()}
    ${ms.length ? ms.map((m) => {
      const s = Store.getSite(m.siteId);
      return missionCard(m).replace('</h3>', `</h3><div class="meta">🏠 ${s ? esc(s.nom) : ''}</div>`);
    }).join('') : `<div class="empty"><span class="em">📋</span>Aucune mission.<br>Commandez votre première visite depuis un chantier.</div>`}
  `, '#/client/missions');
}

/* ================= Rapport (RF-18, RF-19, RF-20, RF-21) ================= */
function vReport(missionId) {
  const m = Store.getMission(missionId);
  if (!m) return nav('#/client/missions');
  const s = Store.getSite(m.siteId);
  const et = m.etape ? getEtape(m.etape) : null;
  const mz = m.mezieuxId === 'me' ? { nom: Store.state.user.nom, note: 5, missions: Store.state.missionsValidees } : getMezieuxProfil(m.mezieuxId);

  let body = '';

  if (m.statut === 'A_PAYER') {
    const editUrl = m.type === 'VERIF_PRIX'
      ? `#/client/orderprix/${m.siteId}?edit=${m.id}`
      : `#/client/order/${m.siteId}?edit=${m.id}`;
    const canCredit = m.type === 'VISITE_CHANTIER' && Store.state.credits > 0;
    body = `<div class="banner warn">Cette mission n'est pas encore payée — vous pouvez encore la modifier ou la supprimer.</div>
      ${canCredit ? `<button class="btn green" onclick="misUseCredit('${m.id}')">🎟️ Utiliser 1 crédit (${Store.state.credits} restant(s))</button>` : ''}
      <button class="btn ${canCredit ? 'sec' : 'green'}" onclick="nav('#/client/pay/${m.id}')">Payer ${fmtEur(m.prixEur)}</button>
      <div class="btn-row">
        <button class="btn ghost-nuit" onclick="nav('${editUrl}')">✏️ Modifier</button>
        <button class="btn danger" onclick="misSupprimer('${m.id}')">🗑 Supprimer</button>
      </div>`;
  } else if (m.statut === 'PUBLIEE') {
    body = `<div class="banner info">📡 Mission publiée — proposée aux mézieux dans un rayon de 10 km autour du site.</div>
      <div class="banner warn">🧪 <b>Mode démo</b> : basculez côté Mézieux (bouton ⇄ en haut) pour accepter et exécuter cette mission vous-même.</div>`;
  } else if (m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS') {
    body = `<div class="banner info">👁️ Mission acceptée par <b>${mz ? esc(mz.nom) : '—'}</b>. La visite aura lieu dans la fenêtre choisie, sans heure annoncée.</div>
      ${m.statut === 'EN_COURS' ? `<div class="banner ok">▶️ Visite en cours sur site…</div>` : ''}`;
  } else if (m.statut === 'ACCES_REFUSE') {
    body = `<div class="alerte">⛔ <div><b>Accès au chantier refusé au mézieux.</b><br>
      ${esc(m.refusMotif || '')}<br><small>C'est un signal d'alerte fort : contactez votre entrepreneur immédiatement.</small></div></div>`;
  } else {
    // EN_REVUE / VALIDEE / CONTESTEE → rapport complet
    body = m.type === 'VERIF_PRIX' ? reportPrixHtml(m) : reportVisiteHtml(m, et);

    if (m.statut === 'EN_REVUE') {
      body += `
        <div class="section-t">Votre décision</div>
        <div class="banner info">Valider le rapport libère le paiement mobile money du mézieux (${fmtFcfa(m.remuFcfa)}).</div>
        <div class="btn-row">
          <button class="btn green" onclick="repValider('${m.id}')">✔ Valider le rapport</button>
          <button class="btn danger" onclick="repContester('${m.id}')">Contester</button>
        </div>`;
    } else if (m.statut === 'VALIDEE') {
      body += `<div class="banner ok">✔ Rapport validé le ${m.validatedAt ? fmtDate(m.validatedAt) : ''} — ${fmtFcfa(m.remuFcfa)} versés via Mobile Money.</div>`;
      if (!m.rating) body += `<button class="btn" onclick="repNoter('${m.id}')">⭐ Noter le mézieux</button>`;
      else body += `<div class="card center">Votre note : <b style="color:#e8a13c">${etoiles(m.rating)}</b></div>`;
    } else if (m.statut === 'CONTESTEE') {
      body += `<div class="banner err">⚠ Rapport contesté : « ${esc(m.contestMotif || '')} ». Le paiement du mézieux est bloqué en attendant l'arbitrage (preuves horodatées à l'appui).</div>`;
    }
  }

  render(`
    <a class="back" href="#/client/missions">← Mes missions</a>
    <h1 class="title">${m.type === 'VERIF_PRIX' ? '🏷️ Vérification de prix' : '👁️ Visite — ' + (et ? esc(et.nom) : '')}</h1>
    <p class="sub">🏠 ${s ? esc(s.nom) : ''} · ${fmtDate(m.createdAt)}</p>
    <div class="mt8" style="margin-bottom:14px">${statutChip(m.statut)}</div>
    ${m.fenetre ? `<div class="card"><div class="price-line"><span>Fenêtre de visite</span><b>dès le ${fmtDateISO(m.fenetre.debut)} · ${m.fenetre.jours} jours</b></div>
      ${mz && (m.statut !== 'PUBLIEE') ? `<div class="price-line"><span>Mézieux</span><b>${esc(mz.nom)}</b></div>` : ''}
      ${m.instructions ? `<div class="price-line"><span>Instructions</span><b style="text-align:right;max-width:60%">${esc(m.instructions)}</b></div>` : ''}
    </div>` : ''}
    ${body}
  `, '#/client/missions');
}

function reportVisiteHtml(m, et) {
  let alertes = '';
  if (m.alertes && m.alertes.length) {
    alertes = `<div class="section-t">🚩 Signaux d'alerte (${m.alertes.length})</div>` +
      m.alertes.map((a) => `<div class="alerte">🚩 <div>${esc(a)}</div></div>`).join('');
  } else {
    alertes = `<div class="banner ok">✅ Aucun signal d'alerte automatique détecté sur cette visite.</div>`;
  }
  const items = (et ? et.items : []).map((it) => {
    const r = (m.reponses || {})[it.code];
    if (!r || !r.done) return '';
    let val = '';
    if (it.type === 'PHOTO') {
      val = r.mediaUrl
        ? `<img class="zoomable" src="${r.mediaUrl}" alt="">`
        : r.mediaId ? `<img class="zoomable" data-media-id="${r.mediaId}" alt="">` : '';
    } else if (it.type === 'VIDEO') {
      if (r.isVideoPlaceholder) val = `<div class="video-ph">🎥 Vidéo 360° de démonstration<br><small>(la vraie app stocke ici la vidéo capturée)</small></div>`;
      else if (r.mediaId) val = `<video controls playsinline data-media-id="${r.mediaId}"></video>`;
    } else if (it.type === 'BOOL') {
      val = `<div class="rep-val ${r.value ? 'oui' : 'non'}">${r.value ? '✔ Oui' : '✘ Non'}</div>`;
    } else if (it.type === 'COUNT') {
      val = `<div class="rep-val"><b>${r.value}</b></div>`;
    } else {
      val = `<div class="rep-val">${esc(r.value || '')}</div>`;
    }
    const attendu = it.aide && (it.aide.quoi || it.aide.comment)
      ? `<details class="aide petit"><summary>ℹ️ Ce qui était demandé</summary>${aideBoxHtml(it.aide, 'Consigne de capture')}</details>`
      : '';
    return `<div class="rep-item"><div class="q">${{ PHOTO: '📷', VIDEO: '🎥', COUNT: '🔢', BOOL: '✅', NOTE: '📝' }[it.type]} ${esc(it.label)}</div>${val}${attendu}</div>`;
  }).join('');
  return alertes + `<div class="section-t">Check-list & preuves</div><div class="card">${items || '<div class="empty">Aucune réponse.</div>'}</div>
    <div class="hint center">🔒 Chaque média est capturé in-app, géolocalisé dans la géofence et horodaté serveur.</div>
    ${iaSection(m, et)}`;
}

/* ---- Analyse IA des preuves (simulation démo) ----
   Principe : l'IA évalue si chaque image PERMET DE CONSTATER ce qui était demandé.
   Elle n'impute jamais un défaut au visiteur : un travail mal fait relève de l'artisan. */
function iaSection(m, et) {
  if (!et) return '';
  if (!m.iaAnalyse) {
    return `<div class="card">
      <h3>🤖 Vérification des preuves par IA</h3>
      <div class="meta" style="margin:8px 0">Chaque image est comparée à sa consigne de capture : permet-elle de <b>constater</b> ce qui était demandé ? Utile pour trancher objectivement en cas de litige client ↔ visiteur.</div>
      <button class="btn sec" onclick="iaRun('${m.id}')">Lancer l'analyse (démo)</button>
    </div>`;
  }
  const a = m.iaAnalyse;
  return `<div class="card">
    <h3>🤖 Analyse IA des preuves <span class="chip st-gray">démo simulée</span></h3>
    ${a.items.map((x) => `<div class="ia-row">
      <span class="${x.ok ? 'ia-ok' : 'ia-warn'}">${x.ok ? '✔' : '⚠'}</span>
      <span><b>${esc(x.label)}</b><br>${esc(x.txt)}</span>
    </div>`).join('')}
    ${a.global ? `<div class="banner info mt8">${esc(a.global)}</div>` : ''}
    <div class="hint mt8">⚖️ L'IA évalue uniquement si l'image permet de constater l'état réel du chantier. Un défaut constaté relève de l'artisan — pas du visiteur, dont le rôle est de rapporter une preuve exploitable.</div>
  </div>`;
}

function iaRun(missionId) {
  const m = Store.getMission(missionId);
  const et = getEtape(m.etape);
  const items = [];
  et.items.forEach((it) => {
    if (it.type !== 'PHOTO' && it.type !== 'VIDEO') return;
    const r = (m.reponses || {})[it.code];
    if (!r || !r.done) return;
    // Verdict déterministe (simulation) : ~1 image sur 8 jugée perfectible
    let h = 0;
    for (const c of (it.code + m.id)) h = (h * 31 + c.charCodeAt(0)) % 9973;
    const ok = h % 8 !== 3;
    items.push({
      code: it.code,
      label: it.label,
      ok,
      txt: ok
        ? "Image exploitable — l'élément demandé est identifiable et permet un constat clair."
        : "Cadrage perfectible — l'élément est visible mais une reprise avec plus de recul et un mètre visible renforcerait la preuve.",
    });
  });
  const global = m.alertes && m.alertes.length
    ? `Les réponses du visiteur signalent : « ${m.alertes.join(' » · « ')} ». Les images ci-dessus permettent d'objectiver ce constat — il engage l'entrepreneur, pas le visiteur.`
    : "Aucune anomalie déclarée. Les preuves sont cohérentes avec la check-list demandée.";
  m.iaAnalyse = { at: Date.now(), items, global };
  Store.save();
  toast('🤖 Analyse terminée', 'ok');
  route();
}

function reportPrixHtml(m) {
  const releves = (m.priceData && m.priceData.releves) || [];
  if (!releves.length) return `<div class="empty">Aucun relevé.</div>`;
  const rows = m.priceData.articles.map((ref) => {
    const art = artFor(m, ref);
    const prix = [];
    releves.forEach((rl) => {
      const it = rl.items.find((x) => x.ref === ref && x.prix > 0);
      if (it) prix.push(it.prix);
    });
    if (!prix.length) return '';
    const min = Math.min(...prix), max = Math.max(...prix);
    const moy = Math.round(prix.reduce((a, b) => a + b, 0) / prix.length);
    return `<tr><td><b>${esc(art.nom)}</b><br><small>${esc(art.spec)} / ${esc(art.unite)}</small></td>
      <td class="num">${min.toLocaleString('fr-FR')}</td><td class="num"><b>${moy.toLocaleString('fr-FR')}</b></td><td class="num">${max.toLocaleString('fr-FR')}</td></tr>`;
  }).join('');
  return `<div class="section-t">Prix relevés (FCFA) — ${releves.length} point(s) de vente</div>
    <div class="card tbl-wrap"><table class="prix">
      <tr><th>Article</th><th style="text-align:right">Min</th><th style="text-align:right">Moyen</th><th style="text-align:right">Max</th></tr>
      ${rows}
    </table></div>
    <div class="section-t">Points de vente visités</div>
    ${releves.map((rl) => `<div class="card"><h3>🏪 ${esc(rl.boutique)}</h3>
      <div class="meta">📍 ${rl.geo ? rl.geo.lat.toFixed(4) + ', ' + rl.geo.lng.toFixed(4) : '—'} · ${fmtDate(rl.at)}</div>
      ${rl.items.filter((x) => x.prix > 0).map((x) => {
        const a = artFor(m, x.ref);
        return `<div class="price-line"><span>${esc(a.nom)}</span><b>${fmtFcfa(x.prix)} / ${esc(a.unite)}</b></div>`;
      }).join('')}
    </div>`).join('')}
    <div class="hint center">Relevés effectués en tenue civile pour ne pas fausser les prix annoncés.</div>`;
}

function misUseCredit(id) {
  const m = Store.getMission(id);
  if (Store.state.credits < 1) return toast('Plus de crédits disponibles', 'err');
  Store.state.credits--;
  m.statut = 'PUBLIEE';
  Store.save();
  toast(`🎟️ 1 crédit utilisé (${Store.state.credits} restant(s)) — mission publiée`, 'ok');
  route();
}

function misSupprimer(id) {
  openModal(`<h3>Supprimer cette mission ?</h3>
    <p style="font-size:14px;color:var(--encre-2);margin-bottom:8px">Elle n'a pas été payée : la suppression est définitive et sans frais.</p>
    <button class="btn danger" onclick="misSupprimerDo('${id}')">Oui, supprimer</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}
function misSupprimerDo(id) {
  const i = Store.state.missions.findIndex((m) => m.id === id);
  if (i >= 0) Store.state.missions.splice(i, 1);
  Store.save();
  closeModal();
  toast('Mission supprimée', 'ok');
  nav('#/client/missions');
}

function repValider(id) {
  const m = Store.getMission(id);
  m.statut = 'VALIDEE';
  m.validatedAt = Date.now();
  if (m.mezieuxId === 'me') Store.state.missionsValidees++;
  Store.save();
  const mz = m.mezieuxId === 'me' ? Store.state.user.nom : (getMezieuxProfil(m.mezieuxId) || {}).nom;
  toast(`💸 ${fmtFcfa(m.remuFcfa)} envoyés à ${mz} via Mobile Money`, 'ok');
  route();
}

function repContester(id) {
  openModal(`<h3>Contester le rapport</h3>
    <div class="field"><label>Expliquez le problème</label>
      <textarea id="ct-motif" placeholder="Ex. : la photo du ferraillage ne correspond pas à ma dalle…"></textarea></div>
    <button class="btn danger" onclick="repContesterDo('${id}')">Envoyer la contestation</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}
function repContesterDo(id) {
  const motif = document.getElementById('ct-motif').value.trim();
  if (!motif) return toast('Précisez le motif', 'err');
  const m = Store.getMission(id);
  m.statut = 'CONTESTEE';
  m.contestMotif = motif;
  Store.save();
  closeModal();
  toast('Contestation enregistrée — paiement bloqué', 'ok');
  route();
}

function repNoter(id) {
  let note = 0;
  const bg = openModal(`<h3>Noter le mézieux</h3>
    <div class="stars" id="rt-stars">${[1, 2, 3, 4, 5].map((i) => `<span data-n="${i}">★</span>`).join('')}</div>
    <button class="btn mt16" onclick="repNoterDo('${id}')">Envoyer ma note</button>`);
  bg.querySelectorAll('#rt-stars span').forEach((s) => {
    s.addEventListener('click', () => {
      note = +s.dataset.n;
      bg.querySelectorAll('#rt-stars span').forEach((x) => x.classList.toggle('on', +x.dataset.n <= note));
      bg.dataset.note = note;
    });
  });
}
function repNoterDo(id) {
  const bg = document.getElementById('modal-bg');
  const note = +(bg.dataset.note || 0);
  if (!note) return toast('Touchez une étoile', 'err');
  const m = Store.getMission(id);
  m.rating = note;
  Store.save();
  closeModal();
  toast('Merci pour votre note ⭐', 'ok');
  route();
}

/* ================= MÉZIEUX ================= */
function vMezieuxHome() {
  const dispo = Store.state.missions.filter((m) => m.statut === 'PUBLIEE');
  render(`
    <h1 class="title">Missions disponibles</h1>
    <p class="sub">Missions proposées près de vous — premier arrivé, premier servi.</p>
    ${offlineBanner()}
    ${dispo.length ? dispo.map((m) => {
      const s = Store.getSite(m.siteId);
      const et = m.etape ? getEtape(m.etape) : null;
      return `<div class="card">
        <h3>${m.type === 'VERIF_PRIX' ? '🏷️ Relevé de prix matériaux' : '👁️ Visite de chantier'}</h3>
        <div class="meta">🏠 ${s ? esc(s.nom) : ''} · 📍 à ${pseudoKm(m.id)} km ${et ? '· ' + et.emoji + ' ' + esc(et.nom) : ''}</div>
        ${m.fenetre ? `<div class="meta">🗓 dès le ${fmtDateISO(m.fenetre.debut)} (fenêtre ${m.fenetre.jours} j)</div>` : ''}
        <div class="price-line mt8"><span>Rémunération</span><b style="color:var(--vert)">${fmtFcfa(m.remuFcfa)}</b></div>
        <button class="btn" onclick="mzAccept('${m.id}')">Accepter la mission</button>
      </div>`;
    }).join('') : `<div class="empty"><span class="em">📡</span>Aucune mission disponible pour l'instant.<br><br>🧪 <b>Mode démo</b> : basculez côté Client (⇄) pour créer et payer une mission, puis revenez ici.</div>`}
  `, '#/mezieux/home');
}

function mzAccept(id) {
  const m = Store.getMission(id);
  m.statut = 'ACCEPTEE';
  m.mezieuxId = 'me';
  Store.save();
  toast('Mission acceptée ✔ Consultez votre mandat de visite', 'ok');
  nav('#/mezieux/mission/' + id);
}

function vMezieuxMissions() {
  const mine = Store.state.missions
    .filter((m) => m.mezieuxId === 'me' || (m.demo && m.mezieuxId))
    .sort((a, b) => b.createdAt - a.createdAt);
  render(`
    <h1 class="title">Mes missions</h1>
    <p class="sub">Vos missions acceptées et leur statut de paiement.</p>
    ${offlineBanner()}
    ${mine.length ? mine.map((m) => {
      const s = Store.getSite(m.siteId);
      const et = m.etape ? getEtape(m.etape) : null;
      const dest = (m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS') && m.mezieuxId === 'me'
        ? `#/mezieux/mission/${m.id}` : `#/mezieux/mission/${m.id}`;
      return `<div class="card tap" onclick="nav('${dest}')">
        <h3>${m.type === 'VERIF_PRIX' ? '🏷️ Relevé de prix' : '👁️ Visite — ' + (et ? esc(et.nom) : '')}</h3>
        <div class="meta">🏠 ${s ? esc(s.nom) : ''} · ${fmtFcfa(m.remuFcfa)}</div>
        <div class="mt8">${statutChip(m.statut)}</div>
      </div>`;
    }).join('') : `<div class="empty"><span class="em">🧰</span>Aucune mission acceptée pour l'instant.</div>`}
  `, '#/mezieux/missions');
}

/* ---- Détail mission mézieux : mandat + géofence (RF-11, RF-15) ---- */
function vMezieuxMission(id) {
  const m = Store.getMission(id);
  if (!m) return nav('#/mezieux/missions');
  const s = Store.getSite(m.siteId);
  const et = m.etape ? getEtape(m.etape) : null;
  const u = Store.state.user;

  let action = '';
  if (m.mezieuxId === 'me' && (m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS')) {
    action = `
      <div class="section-t">Sur place</div>
      <div id="geo-check">
        <button class="btn" onclick="mzGeoCheck('${m.id}')">📍 Vérifier ma position (géofence ${s ? s.rayon : 75} m)</button>
        <div class="hint center mt8">La capture ne se déverrouille qu'à l'intérieur du périmètre du chantier.</div>
      </div>
      <button class="btn danger" onclick="mzRefus('${m.id}')">⛔ Déclarer un accès refusé</button>`;
  } else if (m.statut === 'EN_REVUE') {
    action = `<div class="banner info">Rapport envoyé — en attente de validation du client.</div>`;
  } else if (m.statut === 'VALIDEE') {
    action = `<div class="banner ok">✔ Rapport validé — ${fmtFcfa(m.remuFcfa)} reçus via Mobile Money.</div>`;
  } else if (m.statut === 'CONTESTEE') {
    action = `<div class="banner err">⚠ Rapport contesté par le client — paiement en attente d'arbitrage.</div>`;
  } else if (m.statut === 'ACCES_REFUSE') {
    action = `<div class="banner err">⛔ Accès refusé déclaré — le client a été alerté.</div>`;
  }

  render(`
    <a class="back" href="#/mezieux/missions">← Mes missions</a>
    <h1 class="title">${m.type === 'VERIF_PRIX' ? '🏷️ Relevé de prix' : '👁️ Visite de chantier'}</h1>
    <div class="mt8" style="margin-bottom:14px">${statutChip(m.statut)}</div>

    <div class="card">
      <h3>📜 Mandat de visite</h3>
      <div class="meta mt8">Le client mandate <b>${m.mezieuxId === 'me' ? esc(u.nom) : esc((getMezieuxProfil(m.mezieuxId) || {}).nom || '—')}</b> pour inspecter :</div>
      <div class="price-line"><span>Chantier</span><b>${s ? esc(s.nom) : ''}</b></div>
      <div class="price-line"><span>Lieu</span><b>${s ? esc(s.quartier || '') + ' ' + esc(s.ville) : ''}</b></div>
      ${et ? `<div class="price-line"><span>Étape</span><b>${et.emoji} ${esc(et.nom)}</b></div>` : ''}
      ${m.fenetre ? `<div class="price-line"><span>Fenêtre</span><b>dès le ${fmtDateISO(m.fenetre.debut)} · ${m.fenetre.jours} j</b></div>` : ''}
      <div class="price-line"><span>Rémunération</span><b style="color:var(--vert)">${fmtFcfa(m.remuFcfa)}</b></div>
      ${m.instructions ? `<div class="banner info mt8">📝 ${esc(m.instructions)}</div>` : ''}
      <div class="hint mt8">${m.type === 'VERIF_PRIX'
        ? '👕 <b>Tenue civile obligatoire</b> — un inspecteur identifié fausserait les prix annoncés.'
        : '🦺 <b>Kit Mézieux visible obligatoire</b> — présentez votre carte QR à l\'entrée du chantier.'}</div>
    </div>
    ${action}
  `, '#/mezieux/missions');
}

async function mzGeoCheck(id) {
  const m = Store.getMission(id);
  const s = Store.getSite(m.siteId);
  const box = document.getElementById('geo-check');
  box.innerHTML = `<div class="banner info">⏳ Vérification de votre position…</div>`;

  let pos = null, simule = false;
  if (Store.state.demoGeo) {
    // Mode démo : on simule la présence sur site
    pos = { lat: s.geo.lat + 0.0001, lng: s.geo.lng - 0.0001 };
    simule = true;
  } else {
    try { pos = await getPosition(); }
    catch (e) {
      box.innerHTML = `<div class="banner err">GPS indisponible. Activez la localisation, ou activez le <b>mode démo GPS</b> dans Réglages.</div>
        <button class="btn" onclick="mzGeoCheck('${id}')">↻ Réessayer</button>`;
      return;
    }
  }

  const d = haversine(pos.lat, pos.lng, s.geo.lat, s.geo.lng);
  if (d <= s.rayon) {
    m.statut = 'EN_COURS';
    m.geoCheckAt = Date.now();
    Store.save();
    box.innerHTML = `<div class="banner ok">✔ Position vérifiée${simule ? ' (simulée — mode démo)' : ''} — à ${d} m du point d'enregistrement. Capture déverrouillée.</div>
      <button class="btn green" onclick="nav('#/mezieux/execute/${id}')">▶️ Commencer la ${m.type === 'VERIF_PRIX' ? 'collecte de prix' : 'visite guidée'}</button>`;
  } else {
    box.innerHTML = `<div class="banner err">✘ Vous êtes à <b>${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : d + ' m'}</b> du chantier (géofence : ${s.rayon} m). La capture reste verrouillée.</div>
      <div class="hint center">Pour tester sans être sur place : Réglages → mode démo GPS.</div>
      <button class="btn" onclick="mzGeoCheck('${id}')">↻ Revérifier ma position</button>`;
  }
}

function mzRefus(id) {
  openModal(`<h3>⛔ Accès refusé</h3>
    <div class="field"><label>Que s'est-il passé ?</label>
      <textarea id="rf-motif" placeholder="Ex. : le gardien a refusé l'entrée malgré le mandat…"></textarea></div>
    <button class="btn danger" onclick="mzRefusDo('${id}')">Alerter le client</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}
function mzRefusDo(id) {
  const motif = document.getElementById('rf-motif').value.trim();
  if (!motif) return toast('Décrivez la situation', 'err');
  const m = Store.getMission(id);
  m.statut = 'ACCES_REFUSE';
  m.refusMotif = motif;
  m.alertes = ['Accès au chantier refusé : ' + motif];
  Store.save();
  closeModal();
  toast('🚨 Alerte envoyée au client', 'ok');
  route();
}

/* ---- Exécution guidée (RF-12→16) ---- */
function vExecute(id) {
  const m = Store.getMission(id);
  if (!m || m.mezieuxId !== 'me') return nav('#/mezieux/missions');
  if (m.statut !== 'EN_COURS') return nav('#/mezieux/mission/' + id);
  if (m.type === 'VERIF_PRIX') return vExecutePrix(m);

  const et = getEtape(m.etape);
  const rep = m.reponses;
  const req = et.items.filter((i) => i.obligatoire);
  const doneReq = req.filter((i) => rep[i.code] && rep[i.code].done).length;
  const pct = Math.round((doneReq / req.length) * 100);

  const itemsHtml = et.items.map((it) => {
    const r = rep[it.code] || {};
    const done = !!r.done;
    let body = '';
    if (it.type === 'PHOTO') {
      body = done
        ? `<img class="ck-thumb zoomable" ${r.mediaUrl ? `src="${r.mediaUrl}"` : `data-media-id="${r.mediaId}"`} alt="">
           <button class="btn ghost small mt8" onclick="exPhoto('${m.id}','${it.code}')">↻ Reprendre</button>`
        : `<button class="btn sec mb0" style="margin-top:0" onclick="exPhoto('${m.id}','${it.code}')">📷 Prendre la photo</button>`;
    } else if (it.type === 'VIDEO') {
      body = done
        ? `<video class="ck-thumb" controls playsinline data-media-id="${r.mediaId}"></video>
           <button class="btn ghost small mt8" onclick="exVideo('${m.id}','${it.code}')">↻ Refilmer</button>`
        : `<button class="btn sec mb0" style="margin-top:0" onclick="exVideo('${m.id}','${it.code}')">🎥 Filmer</button>`;
    } else if (it.type === 'BOOL') {
      body = `<div class="yn-row">
        <button class="yn-btn ${done && r.value === true ? 'sel-oui' : ''}" onclick="exBool('${m.id}','${it.code}',true)">Oui</button>
        <button class="yn-btn ${done && r.value === false ? 'sel-non' : ''}" onclick="exBool('${m.id}','${it.code}',false)">Non</button>
      </div>`;
    } else if (it.type === 'COUNT') {
      const v = done ? r.value : 0;
      body = `<div class="stepper">
        <button onclick="exCount('${m.id}','${it.code}',-1)">−</button>
        <div class="val">${v}</div>
        <button onclick="exCount('${m.id}','${it.code}',1)">＋</button>
      </div>`;
    } else {
      body = `<textarea style="width:100%;padding:10px;border:1.5px solid var(--ligne);border-radius:10px" rows="2"
        placeholder="Votre note…" onblur="exNote('${m.id}','${it.code}',this.value)">${done ? esc(r.value) : ''}</textarea>`;
    }
    const aide = it.aide && (it.aide.quoi || it.aide.comment || it.aide.pourquoi)
      ? `<details class="aide"><summary>❓ Que dois-je capturer exactement ?</summary>${aideBoxHtml(it.aide, 'Comment cadrer')}</details>`
      : '';
    return `<div class="ck-item ${done ? 'done' : it.obligatoire ? 'pending-req' : ''}">
      <div class="ck-head">
        <span class="t-ic">${{ PHOTO: '📷', VIDEO: '🎥', COUNT: '🔢', BOOL: '✅', NOTE: '📝' }[it.type]}</span>
        <span class="lbl">${esc(it.label)}</span>
        <span class="${it.obligatoire ? 'req' : 'opt'}">${done ? '✔' : it.obligatoire ? 'requis' : 'optionnel'}</span>
      </div>
      ${aide}
      <div class="ck-body">${body}</div>
    </div>`;
  }).join('');

  render(`
    <a class="back" href="#/mezieux/mission/${m.id}">← Mandat</a>
    <h1 class="title">${et.emoji} ${esc(et.nom)}</h1>
    <p class="sub">Suivez la check-list — chaque capture est géo-verrouillée et horodatée.</p>
    ${offlineBanner()}
    <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
    <p class="hint" style="margin-top:-10px;margin-bottom:14px">${doneReq}/${req.length} points obligatoires complétés</p>
    ${itemsHtml}
    <button class="btn green" ${doneReq < req.length ? 'disabled' : ''} onclick="exSubmit('${m.id}')">📤 Envoyer le rapport au client</button>
    ${doneReq < req.length ? `<div class="hint center mt8">Complétez tous les points obligatoires pour envoyer.</div>` : ''}
  `, '#/mezieux/missions');
}

function exPhoto(missionId, code) {
  const m = Store.getMission(missionId);
  const s = Store.getSite(m.siteId);
  openCamera(s, async (dataUrl) => {
    const mediaId = Store.uid('med');
    await Store.mediaPut(mediaId, dataUrl);
    m.reponses[code] = { done: true, mediaId, at: Date.now() };
    if (!navigator.onLine) { Store.state.uploadQueue.push(mediaId); }
    Store.save();
    route();
  });
}

function exVideo(missionId, code) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'video/*';
  input.capture = 'environment';
  input.onchange = async () => {
    const f = input.files[0];
    if (!f) return;
    if (f.size > 80 * 1024 * 1024) return toast('Vidéo trop lourde (max ~80 Mo en démo)', 'err');
    const m = Store.getMission(missionId);
    const mediaId = Store.uid('med');
    await Store.mediaPut(mediaId, f);
    m.reponses[code] = { done: true, mediaId, video: true, at: Date.now() };
    if (!navigator.onLine) Store.state.uploadQueue.push(mediaId);
    Store.save();
    toast('Vidéo enregistrée ✔', 'ok');
    route();
  };
  input.click();
}

function exBool(missionId, code, val) {
  const m = Store.getMission(missionId);
  m.reponses[code] = { done: true, value: val, at: Date.now() };
  Store.save();
  route();
}
function exCount(missionId, code, delta) {
  const m = Store.getMission(missionId);
  const cur = m.reponses[code] && m.reponses[code].done ? m.reponses[code].value : 0;
  m.reponses[code] = { done: true, value: Math.max(0, cur + delta), at: Date.now() };
  Store.save();
  route();
}
function exNote(missionId, code, val) {
  const m = Store.getMission(missionId);
  if (val.trim()) m.reponses[code] = { done: true, value: val.trim(), at: Date.now() };
  else delete m.reponses[code];
  Store.save();
}

function exSubmit(missionId) {
  const m = Store.getMission(missionId);
  const et = getEtape(m.etape);
  // Calcul des alertes automatiques (🚩)
  m.alertes = [];
  et.items.forEach((it) => {
    if (it.alertMsg !== undefined) {
      const r = m.reponses[it.code];
      if (r && r.done && r.value === it.alertOn) m.alertes.push(it.alertMsg);
    }
  });
  m.statut = 'EN_REVUE';
  m.submittedAt = Date.now();
  Store.save();
  toast('📤 Rapport envoyé au client' + (m.alertes.length ? ` — ${m.alertes.length} alerte(s) détectée(s) 🚩` : ''), 'ok');
  nav('#/mezieux/mission/' + missionId);
}

/* ---- Exécution VERIF_PRIX ---- */
function vExecutePrix(m) {
  const releves = m.priceData.releves;
  render(`
    <a class="back" href="#/mezieux/mission/${m.id}">← Mandat</a>
    <h1 class="title">🏷️ Relevé de prix</h1>
    <p class="sub">Visitez 1 à 3 points de vente <b>en tenue civile</b>. Pour chaque article : prix + photo.</p>
    ${offlineBanner()}
    ${releves.map((rl, i) => `<div class="card">
      <h3>🏪 ${esc(rl.boutique)}</h3>
      <div class="meta">📍 ${rl.geo ? rl.geo.lat.toFixed(4) + ', ' + rl.geo.lng.toFixed(4) : '—'}</div>
      ${rl.items.filter((x) => x.prix > 0).map((x) => {
        const a = artFor(m, x.ref);
        return `<div class="price-line"><span>${esc(a.nom)}</span><b>${fmtFcfa(x.prix)}</b></div>`;
      }).join('')}
    </div>`).join('')}
    ${releves.length < 3 ? `<button class="btn sec" onclick="epAddShop('${m.id}')">＋ Ajouter un point de vente (${releves.length}/3)</button>` : ''}
    <button class="btn green" ${releves.length < 1 ? 'disabled' : ''} onclick="epSubmit('${m.id}')">📤 Envoyer le relevé au client</button>
  `, '#/mezieux/missions');
}

function epAddShop(missionId) {
  const m = Store.getMission(missionId);
  openModal(`<h3>🏪 Nouveau point de vente</h3>
    <div class="field"><label>Nom de la boutique / quincaillerie</label>
      <input type="text" id="ep-nom" placeholder="Ex. : Quincaillerie Baba Sy"></div>
    <div class="section-t">Prix relevés (FCFA)</div>
    ${m.priceData.articles.map((ref) => {
      const a = artFor(m, ref);
      return `<div class="field"><label>${esc(a.nom)} <small style="font-weight:400">(${esc(a.spec)} / ${esc(a.unite)})</small></label>
        <input type="number" inputmode="numeric" id="ep-${ref}" placeholder="${a.prixIndicatif ? 'Ex. : ' + a.prixIndicatif.toLocaleString('fr-FR') : 'Prix en FCFA'}"></div>`;
    }).join('')}
    <button class="btn" onclick="epAddShopDo('${missionId}')">Enregistrer ce relevé</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}

async function epAddShopDo(missionId) {
  const m = Store.getMission(missionId);
  const nom = document.getElementById('ep-nom').value.trim();
  if (!nom) return toast('Nom de la boutique requis', 'err');
  const items = m.priceData.articles
    .map((ref) => ({ ref, prix: +(document.getElementById('ep-' + ref).value || 0) }))
    .filter((x) => x.prix >= 0);
  if (!items.some((x) => x.prix > 0)) return toast('Saisissez au moins un prix', 'err');
  let geo = null;
  const s = Store.getSite(m.siteId);
  if (Store.state.demoGeo) geo = { lat: s.geo.lat + (Math.random() - 0.5) * 0.02, lng: s.geo.lng + (Math.random() - 0.5) * 0.02 };
  else { try { geo = await getPosition(); } catch (e) { /* sans geo */ } }
  m.priceData.releves.push({ boutique: nom, geo, items, at: Date.now() });
  Store.save();
  closeModal();
  toast('Relevé enregistré ✔', 'ok');
  route();
}

function epSubmit(missionId) {
  const m = Store.getMission(missionId);
  m.statut = 'EN_REVUE';
  m.submittedAt = Date.now();
  m.alertes = [];
  Store.save();
  toast('📤 Relevé de prix envoyé au client', 'ok');
  nav('#/mezieux/mission/' + missionId);
}

/* ---- Carte de mézieux (RF-17, §9) ---- */
function vBadge() {
  const u = Store.state.user;
  const token = Store.state.badgeToken;
  const n = Store.state.missionsValidees;
  render(`
    <h1 class="title">Ma carte de mézieux</h1>
    <p class="sub">Présentez-la à l'entrée du chantier — le client ou l'entrepreneur peut scanner le QR pour vérifier votre identité.</p>
    <div class="badge-card">
      <div class="top">${logoSvg('logo')}
        <div><div class="nom">${esc(u.nom)}</div><div class="ville">Mézieux vérifié · Bamako</div></div>
      </div>
      <div class="badge-qr"><div id="badge-qr-target"></div></div>
      <div class="badge-token">${esc(token)}</div>
    </div>
    <div class="card mt16">
      <h3>🦺 Kit Mézieux</h3>
      <div class="meta mt8">Le kit officiel (t-shirt + carte physique) est <b>offert après 10 missions validées</b>.</div>
      <div class="progress-wrap mt8"><div class="progress-bar" style="width:${Math.min(100, n * 10)}%"></div></div>
      <div class="hint">${n}/10 missions validées</div>
    </div>
    <button class="btn ghost" onclick="window.open(verifyUrl('${esc(token)}'),'_self')">🔎 Tester la page de vérification</button>
  `, '#/mezieux/badge');
  // QR (bibliothèque optionnelle — repli : jeton texte)
  const target = document.getElementById('badge-qr-target');
  if (window.QRCode) {
    new QRCode(target, { text: verifyUrl(token), width: 170, height: 170, correctLevel: QRCode.CorrectLevel.M });
  } else {
    target.innerHTML = `<div style="text-align:center;color:#16243D;padding:30px 10px;font-weight:700">QR indisponible hors-ligne<br><small style="font-weight:400">Utilisez le code ci-dessous</small></div>`;
  }
}

/* ---- Vérification publique du badge ---- */
function vVerify(token) {
  const u = Store.state && Store.state.user;
  let found = null;
  if (Store.state && token === Store.state.badgeToken && u)
    found = { nom: u.nom, ville: 'Bamako', note: 5, missions: Store.state.missionsValidees };
  else {
    const mz = MEZIEUX_DEMO.find((m) => m.badge === token);
    if (mz) found = mz;
  }
  const mission = found && Store.state
    ? Store.state.missions.find((m) => (m.statut === 'ACCEPTEE' || m.statut === 'EN_COURS') && m.mezieuxId === 'me')
    : null;
  const site = mission ? Store.getSite(mission.siteId) : null;

  $app().innerHTML = header() + `<main class="page no-nav">
    ${found ? `
      <div class="verif-ok"><div class="big">✅</div>
        <h1 class="title">Mézieux vérifié</h1>
        <p class="sub">Cette personne est bien enregistrée sur la plateforme Mézieux.</p>
      </div>
      <div class="badge-card">
        <div class="top">${logoSvg('logo')}
          <div><div class="nom">${esc(found.nom)}</div><div class="ville">${esc(found.ville)} · ${etoiles(found.note)} ${found.note} · ${found.missions} missions</div></div>
        </div>
        <div class="badge-token">${esc(token)}</div>
      </div>
      ${mission && site ? `<div class="card mt16"><h3>Mission en cours</h3>
        <div class="price-line"><span>Chantier</span><b>${esc(site.nom)}</b></div>
        <div class="price-line"><span>Fenêtre</span><b>dès le ${fmtDateISO(mission.fenetre.debut)}</b></div></div>` : ''}
    ` : `
      <div class="verif-ok"><div class="big">⛔</div>
        <h1 class="title">Badge inconnu</h1>
        <p class="sub">Le code « ${esc(token)} » ne correspond à aucun mézieux vérifié. Refusez l'accès au chantier et signalez-le.</p>
      </div>`}
    ${Store.state && Store.state.user ? `<button class="btn sec" onclick="nav(Store.state.user.role==='CLIENT'?'#/client/home':'#/mezieux/home')">← Retour à l'application</button>` : ''}
  </main>`;
  window.scrollTo(0, 0);
}

/* ================= Réglages ================= */
function vSettings() {
  const st = Store.state;
  render(`
    <h1 class="title">Réglages</h1>
    <p class="sub">${esc(st.user.nom)} · ${esc(st.user.phone)}</p>
    <div class="card">
      <div class="price-line"><span>Rôle actuel</span><b>${st.user.role === 'CLIENT' ? '🏠 Client' : '👁️ Mézieux'}</b></div>
      <button class="btn sec" onclick="switchRole()">⇄ Basculer ${st.user.role === 'CLIENT' ? 'côté Mézieux' : 'côté Client'}</button>
    </div>
    <div class="card">
      <h3>🧪 Mode démo GPS</h3>
      <div class="meta mt8">Simule votre présence sur le chantier pour tester la géofence sans être à Bamako.</div>
      <button class="btn ${st.demoGeo ? 'green' : 'ghost'}" onclick="Store.state.demoGeo=!Store.state.demoGeo;Store.save();route()">
        ${st.demoGeo ? '✔ Activé — position simulée' : 'Désactivé — GPS réel utilisé'}</button>
    </div>
    <div class="card">
      <h3>📶 File d'upload hors-ligne</h3>
      <div class="meta mt8">${st.uploadQueue.length ? st.uploadQueue.length + ' média(s) en attente de synchronisation.' : 'Aucun média en attente — tout est synchronisé.'}</div>
    </div>
    <div class="card">
      <h3>À propos</h3>
      <div class="meta mt8">Mézieux — <i>vos yeux là-bas.</i><br>MVP de démonstration · v0.1 · corridor France ↔ Bamako.<br>
      Données stockées uniquement sur cet appareil (aucun serveur).</div>
    </div>
    <button class="btn danger" onclick="setReset()">♻️ Réinitialiser la démo</button>
  `, '#/settings');
}

function setReset() {
  openModal(`<h3>Réinitialiser la démo ?</h3>
    <p style="font-size:14px;color:var(--encre-2);margin-bottom:8px">Tous les chantiers, missions et médias de cet appareil seront effacés.</p>
    <button class="btn danger" onclick="Store.reset();closeModal();onb.step=1;nav('#/');route()">Oui, tout effacer</button>
    <button class="btn ghost-nuit" onclick="closeModal()">Annuler</button>`);
}

/* ================= Caméra in-app (RF-12, RF-13) ================= */
let camStream = null;

function openCamera(site, onCapture) {
  const bg = document.createElement('div');
  bg.className = 'cam-bg';
  bg.id = 'cam-bg';
  bg.innerHTML = `
    <div class="cam-top">
      <span class="cam-geo" id="cam-geo">📍 géofence OK</span>
      <span class="cam-geo">🔒 capture in-app</span>
    </div>
    <video id="cam-video" autoplay playsinline muted></video>
    <div class="cam-controls">
      <button class="cam-cancel" onclick="closeCamera()">Annuler</button>
      <button class="cam-shutter" id="cam-shutter" aria-label="Capturer"></button>
      <span class="cam-side" style="visibility:hidden">.</span>
    </div>`;
  document.body.appendChild(bg);

  const video = document.getElementById('cam-video');
  const start = async () => {
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false,
      });
      video.srcObject = camStream;
    } catch (e) {
      // Repli : input file avec capture directe
      closeCamera();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment';
      input.onchange = () => {
        const f = input.files[0];
        if (!f) return;
        compressToDataUrl(f, site, (dataUrl) => onCapture(dataUrl));
      };
      input.click();
      return;
    }
  };
  start();

  document.getElementById('cam-shutter').addEventListener('click', () => {
    if (!camStream) return;
    const canvas = document.createElement('canvas');
    const w = Math.min(1280, video.videoWidth || 1280);
    const h = Math.round(w * ((video.videoHeight || 960) / (video.videoWidth || 1280)));
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    watermark(ctx, w, h, site);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    showPreview(bg, dataUrl, onCapture);
  });
}

function watermark(ctx, w, h, site) {
  const g = site && site.geo ? `${site.geo.lat.toFixed(4)}, ${site.geo.lng.toFixed(4)}` : '—';
  const t = new Date().toLocaleString('fr-FR');
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, h - 34, w, 34);
  ctx.fillStyle = '#fff';
  ctx.font = `${Math.max(12, Math.round(w / 55))}px monospace`;
  ctx.fillText(`MÉZIEUX · ${g} · ${t} · in-app`, 10, h - 12);
}

function showPreview(bg, dataUrl, onCapture) {
  stopStream();
  bg.innerHTML = `
    <div class="cam-top"><span class="cam-geo">🔒 géolocalisée &amp; horodatée</span><span></span></div>
    <img class="preview" src="${dataUrl}" alt="">
    <div class="cam-controls">
      <button class="cam-cancel" id="cam-retake">↻ Reprendre</button>
      <button class="cam-shutter" style="background:var(--vert)" id="cam-use" aria-label="Utiliser"></button>
      <span class="cam-side">Utiliser</span>
    </div>`;
  document.getElementById('cam-use').addEventListener('click', () => {
    closeCamera();
    toast(navigator.onLine ? 'Photo enregistrée ✔' : 'Photo en file d\'attente (hors-ligne)', 'ok');
    onCapture(dataUrl);
  });
  document.getElementById('cam-retake').addEventListener('click', () => {
    closeCamera();
    // Relancer la caméra via le dernier contexte : plus simple → l'utilisateur re-clique
    toast('Photo abandonnée — reprenez la capture');
    route();
  });
}

function compressToDataUrl(file, site, cb) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const w = Math.min(1280, img.width);
    const h = Math.round(w * (img.height / img.width));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    watermark(ctx, w, h, site);
    URL.revokeObjectURL(url);
    toast('Photo enregistrée ✔', 'ok');
    cb(canvas.toDataURL('image/jpeg', 0.72));
  };
  img.src = url;
}

function stopStream() {
  if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; }
}
function closeCamera() {
  stopStream();
  const bg = document.getElementById('cam-bg');
  if (bg) bg.remove();
}

/* ================= Hors-ligne : synchronisation ================= */
window.addEventListener('online', () => {
  const q = Store.state.uploadQueue;
  if (q.length) {
    const n = q.length;
    Store.state.uploadQueue = [];
    Store.save();
    toast(`📤 Réseau retrouvé — ${n} média(s) synchronisé(s)`, 'ok');
    route();
  }
});
window.addEventListener('offline', () => { toast('📶 Hors-ligne — mode file d\'attente activé'); route(); });

/* ================= Démarrage ================= */
Store.load();
window.addEventListener('hashchange', route);
route();
