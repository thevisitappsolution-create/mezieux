/* Mézieux — état applicatif : persistance localStorage + médias IndexedDB */
'use strict';

const Store = {
  KEY: 'mezieux_state_v1',
  state: null,
  _db: null,
  _memMedia: {}, // repli si IndexedDB indisponible

  uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  },

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) { this.state = JSON.parse(raw); this.migrate(); return; }
    } catch (e) { /* état corrompu → seed */ }
    this.state = this.seed();
    this.save();
  },

  /* Complète les champs manquants pour les états sauvegardés avant une mise à jour */
  migrate() {
    const s = this.state;
    if (s.credits === undefined) s.credits = 0;
    if (!s.uploadQueue) s.uploadQueue = [];
    s.missions.forEach((m) => {
      if (m.type === 'VERIF_PRIX' && m.priceData && !m.priceData.customArticles) m.priceData.customArticles = [];
    });
    this.save();
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); }
    catch (e) { console.warn('Sauvegarde impossible (quota ?)', e); }
  },

  reset() {
    localStorage.removeItem(this.KEY);
    this.state = this.seed();
    this.save();
  },

  /* ---------- Données initiales de démonstration ---------- */
  seed() {
    const now = Date.now();
    const j = 86400000;
    const siteId = 'site-demo';
    const missionId = 'mis-demo';

    // Rapport de démo : élévation des murs, 1 alerte (blocs fissurés)
    const reponses = {
      v360: { done: true, mediaUrl: null, isVideoPlaceholder: true },
      qualiteAgglos: { done: true, mediaUrl: placeholderImg('Qualité des agglos', '#8A5A44') },
      blocsFissures: { done: true, value: true },
      poteaux: { done: true, mediaUrl: placeholderImg('Poteaux + ferraillage', '#6B7A5E') },
      poteauxPresents: { done: true, value: true },
      aplomb: { done: true, mediaUrl: placeholderImg('Aplomb des murs', '#5E6E7A') },
      ouvriers: { done: true, value: 3 },
      stockAgglos: { done: true, mediaUrl: placeholderImg("Stock d'agglos", '#7A6A5E') },
      obs: { done: true, value: "Le chef de chantier était présent. Livraison de ciment prévue jeudi selon lui." },
    };

    return {
      user: null, // {nom, phone, role}
      demoGeo: true, // simule la position (permet de tester sans être à Bamako)
      badgeToken: 'MZX-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      missionsValidees: 4, // progression vers le kit (offert à 10)
      credits: 0, // visites prépayées (packs)
      uploadQueue: [],
      sites: [
        {
          id: siteId,
          nom: 'Villa familiale — Sotuba ACI',
          ville: 'Bamako',
          quartier: 'Sotuba ACI',
          type: 'Villa R+1',
          etape: 'S5',
          entrepreneur: 'Entreprise Kanté BTP',
          budget: '45 000 000 FCFA',
          geo: { lat: 12.6598, lng: -7.933 },
          rayon: 75,
          photoRef: placeholderImg('Photo de référence du site', '#C1663B'),
          statut: 'ACTIF',
          createdAt: now - 30 * j,
          demo: true,
        },
      ],
      missions: [
        {
          id: missionId,
          type: 'VISITE_CHANTIER',
          siteId: siteId,
          etape: 'S5',
          fenetre: { debut: new Date(now - 6 * j).toISOString().slice(0, 10), jours: 3 },
          instructions: 'Vérifier surtout le ferraillage des poteaux et compter les ouvriers.',
          prixEur: TARIFS.VISITE_CHANTIER.prixEur,
          remuFcfa: TARIFS.VISITE_CHANTIER.remuFcfa,
          statut: 'EN_REVUE',
          mezieuxId: 'mz1',
          exclusions: [],
          reponses: reponses,
          alertes: ['Blocs fissurés constatés sur le chantier'],
          createdAt: now - 7 * j,
          submittedAt: now - 5 * j,
          demo: true,
        },
      ],
    };
  },

  /* ---------- Accès ---------- */
  getSite(id) { return this.state.sites.find((s) => s.id === id); },
  getMission(id) { return this.state.missions.find((m) => m.id === id); },

  /* ---------- Médias (IndexedDB, repli mémoire) ---------- */
  openDB() {
    return new Promise((resolve) => {
      if (this._db) return resolve(this._db);
      if (!('indexedDB' in window)) return resolve(null);
      const req = indexedDB.open('mezieux-media', 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('media'); };
      req.onsuccess = () => { this._db = req.result; resolve(this._db); };
      req.onerror = () => resolve(null);
    });
  },

  async mediaPut(id, data) {
    const db = await this.openDB();
    if (!db) { this._memMedia[id] = data; return; }
    return new Promise((resolve) => {
      const tx = db.transaction('media', 'readwrite');
      tx.objectStore('media').put(data, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => { this._memMedia[id] = data; resolve(); };
    });
  },

  async mediaGet(id) {
    if (this._memMedia[id]) return this._memMedia[id];
    const db = await this.openDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction('media', 'readonly');
      const rq = tx.objectStore('media').get(id);
      rq.onsuccess = () => resolve(rq.result || null);
      rq.onerror = () => resolve(null);
    });
  },
};

/* ---------- Utilitaires géo ---------- */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Géolocalisation non disponible'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });
}

/* ---------- Formatage ---------- */
function fmtFcfa(n) { return Number(n).toLocaleString('fr-FR') + ' FCFA'; }
function fmtEur(n) { return Number(n).toLocaleString('fr-FR') + ' €'; }
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtDateISO(iso) {
  const [y, m, d] = iso.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
