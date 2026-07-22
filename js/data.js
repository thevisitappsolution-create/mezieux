/* Mézieux — données de référence : check-lists, catalogue matériaux, mézieux de démo */
'use strict';

const EUR_FCFA = 655.957;

/* ---------- Helpers de définition d'items ---------- */
function _p(code, label, req = true) { return { code, type: 'PHOTO', label, obligatoire: req }; }
function _v(code, label, req = true) { return { code, type: 'VIDEO', label, obligatoire: req }; }
function _c(code, label, req = true) { return { code, type: 'COUNT', label, obligatoire: req }; }
function _n(code, label, req = false) { return { code, type: 'NOTE', label, obligatoire: req }; }
function _b(code, label, req, alertOn, alertMsg) {
  const it = { code, type: 'BOOL', label, obligatoire: req };
  if (alertMsg !== undefined) { it.alertOn = alertOn; it.alertMsg = alertMsg; }
  return it;
}

/* ---------- Étapes de construction & check-lists (PRD §10) ---------- */
const ETAPES = [
  {
    id: 'S1', nom: 'Terrain & implantation', emoji: '📐',
    items: [
      _v('v360', 'Vidéo 360° du terrain'),
      _p('bornes', 'Bornes / limites du terrain'),
      _b('bornesVisibles', 'Des bornes sont-elles visibles ?', true, false, 'Aucune borne visible sur le terrain'),
      _b('nettoye', 'Terrain nettoyé ?', true),
      _p('piquetage', 'Piquetage / implantation'),
      _b('planSite', 'Plan présent sur site ?', false),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S2', nom: 'Fouilles & fondations (semelles)', emoji: '🪨',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('profondeur', 'Profondeur des fouilles (mètre visible)'),
      _p('ferSemelles', 'Ferraillage des semelles (espacement, diamètre)'),
      _b('ferPresent', 'Ferraillage présent dans les fouilles ?', true, false, 'Ferraillage absent des fondations'),
      _b('profOk', 'Profondeur ≥ 60 cm ?', true, false, 'Fouilles trop peu profondes'),
      _b('betonProprete', 'Béton de propreté coulé ?', true),
      _c('ouvriers', "Nombre d'ouvriers présents"),
      _p('agregats', "Échantillon d'agrégats / sable"),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S3', nom: 'Soubassement / élévation en fondation', emoji: '🧱',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('rangsAgglos', "Rangs d'agglos sous dallage"),
      _b('remblai', 'Remblai compacté ?', true),
      _p('chainageBas', 'Chaînage bas (ferraillage)'),
      _b('chainagePresent', 'Chaînage bas présent ?', true, false, 'Chaînage bas manquant'),
      _c('sacsCiment', 'Sacs de ciment sur site'),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S4', nom: 'Dallage sur terre-plein', emoji: '🏗️',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('herisson', 'Hérisson / tout-venant'),
      _b('polyane', 'Film polyane posé ?', true),
      _p('treillis', 'Treillis soudé'),
      _v('coulage', 'Coulage / état du béton', false),
      _p('epaisseur', 'Épaisseur du dallage (mètre visible)'),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S5', nom: 'Élévation des murs (maçonnerie)', emoji: '🧱',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('qualiteAgglos', 'Qualité des agglos (fissures, dimensions)'),
      _b('blocsFissures', 'Blocs fissurés constatés ?', true, true, 'Blocs fissurés constatés sur le chantier'),
      _p('poteaux', 'Poteaux / raidisseurs + ferraillage'),
      _b('poteauxPresents', 'Poteaux / raidisseurs présents ?', true, false, 'Poteaux / raidisseurs absents'),
      _p('aplomb', 'Aplomb des murs'),
      _c('ouvriers', "Nombre d'ouvriers présents"),
      _p('stockAgglos', "Stock d'agglos sur site"),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S6', nom: 'Chaînage haut & linteaux', emoji: '➖',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('ferChainage', 'Ferraillage du chaînage'),
      _p('linteaux', 'Linteaux au-dessus des ouvertures'),
      _b('coffrage', 'Coffrage en place ?', true),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S7', nom: 'Plancher / dalle haute (si étage)', emoji: '🏢',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('coffrageDalle', 'Coffrage de la dalle'),
      _p('ferDalle', 'Ferraillage (nappe, espacement)'),
      _b('ferDense', 'Espacement du ferraillage correct ?', true, false, 'Ferraillage clairsemé'),
      _v('coulageDalle', 'Coulage de la dalle', false),
      _b('etaiement', 'Étaiement présent ?', true, false, 'Étaiement absent sous la dalle'),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S8', nom: 'Charpente & toiture', emoji: '🏠',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('charpente', 'Charpente (bois / métal)'),
      _p('fixations', 'Fixations de la charpente'),
      _p('couverture', 'Couverture (tôle / tuile)'),
      _b('etancheite', 'Étanchéité apparente correcte ?', true, false, "Défaut d'étanchéité apparent"),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S9', nom: 'Second œuvre', emoji: '🔌',
    items: [
      _v('v360', 'Vidéo 360° du chantier'),
      _p('enduits', 'Enduits'),
      _p('saignees', 'Saignées électricité / plomberie'),
      _p('menuiseries', 'Menuiseries posées'),
      _n('avancement', 'Avancement par pièce', true),
    ],
  },
  {
    id: 'S10', nom: 'Finitions & réception', emoji: '✨',
    items: [
      _v('v360', 'Visite 360° finale'),
      _p('carrelage', 'Carrelage'),
      _p('peinture', 'Peinture'),
      _p('sanitaires', 'Sanitaires'),
      _n('reserves', 'Liste des réserves', true),
    ],
  },
];

function getEtape(id) { return ETAPES.find((e) => e.id === id); }

/* ---------- Catalogue matériaux (PRD §11) ---------- */
const CATALOGUE = [
  { ref: 'ciment50', nom: 'Ciment CEM II', spec: 'sac 50 kg', unite: 'sac', prixIndicatif: 5000 },
  { ref: 'fer6', nom: 'Fer à béton Ø6', spec: 'barre 12 m', unite: 'barre', prixIndicatif: 1600 },
  { ref: 'fer8', nom: 'Fer à béton Ø8', spec: 'barre 12 m', unite: 'barre', prixIndicatif: 2500 },
  { ref: 'fer10', nom: 'Fer à béton Ø10', spec: 'barre 12 m', unite: 'barre', prixIndicatif: 3900 },
  { ref: 'fer12', nom: 'Fer à béton Ø12', spec: 'barre 12 m', unite: 'barre', prixIndicatif: 5600 },
  { ref: 'agglo15', nom: 'Agglos creux 15', spec: '15×20×40 cm', unite: 'unité', prixIndicatif: 350 },
  { ref: 'agglo20', nom: 'Agglos creux 20', spec: '20×20×40 cm', unite: 'unité', prixIndicatif: 450 },
  { ref: 'sable', nom: 'Sable de construction', spec: 'camion ~5 m³', unite: 'camion', prixIndicatif: 35000 },
  { ref: 'gravier', nom: 'Gravier concassé', spec: 'camion ~5 m³', unite: 'camion', prixIndicatif: 60000 },
  { ref: 'tole', nom: 'Tôle bac galvanisée', spec: '0,30 mm', unite: 'feuille', prixIndicatif: 4500 },
  { ref: 'pointes', nom: 'Pointes', spec: 'assorties', unite: 'kg', prixIndicatif: 1000 },
  { ref: 'filattache', nom: "Fil d'attache", spec: 'recuit', unite: 'kg', prixIndicatif: 1000 },
];

function getArticle(ref) { return CATALOGUE.find((a) => a.ref === ref); }

/* ---------- Tarifs (démo) ---------- */
const TARIFS = {
  VISITE_CHANTIER: { prixEur: 12, remuFcfa: 4000 },
  VERIF_PRIX: { prixEur: 8, remuFcfa: 2500 },
};

/* ---------- Mézieux de démonstration (Bamako) ---------- */
const MEZIEUX_DEMO = [
  { id: 'mz1', nom: 'Amadou Traoré', ville: 'Bamako', note: 4.8, missions: 42, distanceKm: 2.1, badge: 'MZX-7F2K' },
  { id: 'mz2', nom: 'Fatoumata Keïta', ville: 'Bamako', note: 4.9, missions: 57, distanceKm: 3.4, badge: 'MZX-9Q4T' },
  { id: 'mz3', nom: 'Ibrahim Coulibaly', ville: 'Bamako', note: 4.6, missions: 23, distanceKm: 4.8, badge: 'MZX-2B8N' },
  { id: 'mz4', nom: 'Moussa Diarra', ville: 'Bamako', note: 4.7, missions: 31, distanceKm: 6.2, badge: 'MZX-5H3V' },
  { id: 'mz5', nom: 'Aïcha Sangaré', ville: 'Bamako', note: 5.0, missions: 12, distanceKm: 7.9, badge: 'MZX-4D6W' },
];

function getMezieuxProfil(id) { return MEZIEUX_DEMO.find((m) => m.id === id); }

/* ---------- Placeholder média (SVG data-URI, mode démo) ---------- */
function placeholderImg(label, couleur) {
  const c = couleur || '#C1663B';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">` +
    `<rect width="640" height="480" fill="${c}"/>` +
    `<rect width="640" height="480" fill="url(#g)" opacity="0"/>` +
    `<text x="320" y="225" font-family="sans-serif" font-size="30" fill="#fff" text-anchor="middle" opacity="0.95">📷 ${label}</text>` +
    `<text x="320" y="268" font-family="sans-serif" font-size="18" fill="#fff" text-anchor="middle" opacity="0.7">Photo de démonstration</text>` +
    `<rect y="440" width="640" height="40" fill="#000" opacity="0.55"/>` +
    `<text x="12" y="466" font-family="monospace" font-size="15" fill="#fff">MÉZIEUX · 12.6598, -7.9330 · capture in-app</text>` +
    `</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ---------- Étiquettes de statut ---------- */
const STATUTS = {
  BROUILLON: { label: 'Brouillon', cls: 'st-gray' },
  A_PAYER: { label: 'À payer', cls: 'st-orange' },
  PUBLIEE: { label: 'Publiée — recherche de mézieux', cls: 'st-blue' },
  ACCEPTEE: { label: 'Acceptée', cls: 'st-blue' },
  EN_COURS: { label: 'Visite en cours', cls: 'st-blue' },
  EN_REVUE: { label: 'Rapport à valider', cls: 'st-orange' },
  VALIDEE: { label: 'Validée — payée', cls: 'st-green' },
  CONTESTEE: { label: 'Contestée', cls: 'st-red' },
  ACCES_REFUSE: { label: 'Accès refusé ⚠️', cls: 'st-red' },
};
