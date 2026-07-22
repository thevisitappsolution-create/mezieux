/* Mézieux — données de référence : check-lists, catalogue matériaux, mézieux de démo */
'use strict';

const EUR_FCFA = 655.957;

/* ---------- Helpers de définition d'items ----------
   aide = { quoi, pourquoi, comment, lex: [entrées du lexique illustré] } */
function _p(code, label, req, aide) { return { code, type: 'PHOTO', label, obligatoire: req !== false, aide }; }
function _v(code, label, req, aide) { return { code, type: 'VIDEO', label, obligatoire: req !== false, aide }; }
function _c(code, label, req, aide) { return { code, type: 'COUNT', label, obligatoire: req !== false, aide }; }
function _n(code, label, req, aide) { return { code, type: 'NOTE', label, obligatoire: req === true, aide }; }
function _b(code, label, req, alertOn, alertMsg, aide) {
  const it = { code, type: 'BOOL', label, obligatoire: req, aide };
  if (alertMsg !== undefined) { it.alertOn = alertOn; it.alertMsg = alertMsg; }
  return it;
}

const AIDE_V360 = {
  quoi: "Une vidéo panoramique : on tourne lentement sur soi-même pour montrer tout le chantier d'un seul coup.",
  pourquoi: "Elle donne au client une vue d'ensemble réelle, impossible à mettre en scène.",
  comment: "Placez-vous au centre du chantier. Filmez 20 à 30 secondes en tournant lentement sur vous-même (un tour complet), téléphone à hauteur des yeux, sans zoomer.",
};
const AIDE_OUVRIERS = {
  quoi: "Comptez uniquement les personnes en train de travailler réellement au moment de votre passage.",
  pourquoi: "Le client paie souvent une équipe : ce comptage détecte les « ouvriers fantômes » facturés mais absents.",
  comment: "Faites le tour du chantier, comptez les personnes actives (pas les visiteurs), saisissez le nombre.",
};

/* ---------- Étapes de construction & check-lists (PRD §10) ---------- */
const ETAPES = [
  {
    id: 'S1', nom: 'Terrain & implantation', emoji: '📐',
    items: [
      _v('v360', 'Vidéo 360° du terrain', true, AIDE_V360),
      _p('bornes', 'Bornes / limites du terrain', true, {
        quoi: "Les bornes sont les repères officiels (piquets métalliques, blocs de béton) qui marquent les limites du terrain.",
        pourquoi: "Sans bornes visibles, on risque de construire en dehors du terrain — un litige très coûteux.",
        comment: "Photographiez chaque borne trouvée : un gros plan, puis une photo avec du recul pour situer sa position sur le terrain.",
      }),
      _b('bornesVisibles', 'Des bornes sont-elles visibles ?', true, false, 'Aucune borne visible sur le terrain', {
        quoi: "Indiquez si vous avez trouvé au moins un repère de limite de terrain.",
      }),
      _b('nettoye', 'Terrain nettoyé ?', true, undefined, undefined, {
        quoi: "Un terrain prêt est débroussaillé, sans gravats, arbres gênants ni végétation haute.",
      }),
      _p('piquetage', 'Piquetage / implantation', true, {
        quoi: "Les piquets et cordeaux tendus au sol qui dessinent l'emplacement exact des futurs murs.",
        pourquoi: "Si le tracé est faux, toute la maison sera mal placée ou aux mauvaises dimensions.",
        comment: "Prenez du recul et photographiez l'ensemble du tracé (tous les cordeaux visibles), puis un angle de près avec son piquet.",
        lex: ['piquetage'],
      }),
      _b('planSite', 'Plan présent sur site ?', false, undefined, undefined, {
        quoi: "Le plan papier de la maison doit être disponible sur le chantier pour guider les ouvriers.",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S2', nom: 'Fouilles & fondations (semelles)', emoji: '🪨',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('profondeur', 'Profondeur des fouilles (mètre visible)', true, {
        quoi: "Les fouilles sont les tranchées creusées dans le sol pour recevoir les fondations.",
        pourquoi: "Des fouilles trop peu profondes = fondations fragiles = fissures dans toute la maison plus tard.",
        comment: "Posez (ou faites tenir) un mètre déplié verticalement dans la tranchée et photographiez de façon à ce que la mesure soit lisible sur la photo.",
        lex: ['semelle'],
      }),
      _p('ferSemelles', 'Ferraillage des semelles (espacement, diamètre)', true, {
        quoi: "Les cages d'acier posées au fond des fouilles avant de couler le béton des semelles.",
        pourquoi: "C'est l'acier qui empêche les fondations de casser. Ferraillage trop fin ou trop espacé = économie dangereuse de l'entrepreneur.",
        comment: "Un gros plan des barres (on doit voir leur épaisseur et l'écart entre elles, mètre posé à côté si possible), puis une vue d'ensemble de la fouille ferraillée.",
        lex: ['ferraillage', 'semelle'],
      }),
      _b('ferPresent', 'Ferraillage présent dans les fouilles ?', true, false, 'Ferraillage absent des fondations', {
        quoi: "Y a-t-il bien des barres d'acier dans les fouilles avant le coulage du béton ?",
      }),
      _b('profOk', 'Profondeur ≥ 60 cm ?', true, false, 'Fouilles trop peu profondes', {
        quoi: "Avec le mètre : la fouille fait-elle au moins 60 cm de profondeur (référence courante pour une villa) ?",
      }),
      _b('betonProprete', 'Béton de propreté coulé ?', true, undefined, undefined, {
        quoi: "Une fine couche de béton (~5 cm) coulée au fond de la fouille, sur laquelle on pose proprement le ferraillage (il ne doit pas toucher la terre).",
      }),
      _c('ouvriers', "Nombre d'ouvriers présents", true, AIDE_OUVRIERS),
      _p('agregats', "Échantillon d'agrégats / sable", true, {
        quoi: "Le sable et le gravier stockés sur place, qui serviront à fabriquer le béton.",
        pourquoi: "Du sable terreux ou un gravier sale donnent un béton faible. Le client peut comparer avec ce qui a été facturé.",
        comment: "Photographiez le tas de très près (la taille des grains doit se voir), puis une vue du stock entier.",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S3', nom: 'Soubassement / élévation en fondation', emoji: '🧱',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('rangsAgglos', "Rangs d'agglos sous dallage", true, {
        quoi: "Les premières rangées de blocs montées sur les fondations, sous le niveau du futur sol.",
        comment: "Vue d'ensemble du soubassement + un gros plan montrant la qualité des joints entre blocs.",
        lex: ['agglos'],
      }),
      _b('remblai', 'Remblai compacté ?', true, undefined, undefined, {
        quoi: "La terre ou latérite versée à l'intérieur du soubassement doit être tassée (compactée) couche par couche avant de couler le sol.",
        pourquoi: "Un remblai non compacté se tasse plus tard : le dallage se fissure ou s'affaisse.",
      }),
      _p('chainageBas', 'Chaînage bas (ferraillage)', true, {
        quoi: "La ceinture en béton armé coulée au bas des murs, au niveau du sol.",
        pourquoi: "Elle attache les murs aux fondations. Sans elle, les murs peuvent se fissurer au moindre tassement.",
        comment: "Photographiez de préférence AVANT le coulage : barres et cadres d'acier visibles sur le haut du soubassement. Sinon, photographiez la ceinture coulée.",
        lex: ['chainage', 'ferraillage'],
      }),
      _b('chainagePresent', 'Chaînage bas présent ?', true, false, 'Chaînage bas manquant'),
      _c('sacsCiment', 'Sacs de ciment sur site', true, {
        quoi: "Comptez les sacs de ciment visibles (entiers) sur le chantier.",
        pourquoi: "Permet de recouper les quantités réellement livrées avec les factures présentées au client.",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S4', nom: 'Dallage sur terre-plein', emoji: '🏗️',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('herisson', 'Hérisson / tout-venant', true, {
        quoi: "La couche de grosses pierres étalée sur la terre compactée, sous le futur sol en béton. Elle draine l'eau.",
        comment: "Photographiez la couche de pierres avant qu'elle soit recouverte, avec un angle montrant son épaisseur.",
        lex: ['dallage'],
      }),
      _b('polyane', 'Film polyane posé ?', true, undefined, undefined, {
        quoi: "Le film plastique noir ou translucide posé sur le hérisson, qui empêche l'humidité du sol de remonter dans la maison.",
        lex: ['dallage'],
      }),
      _p('treillis', 'Treillis soudé', true, {
        quoi: "La grille d'acier posée avant de couler le béton du sol.",
        pourquoi: "Sans treillis, le dallage se fissure. Vérifier aussi qu'il est posé sur des cales (pas directement au sol).",
        comment: "Vue d'ensemble de la grille en place + un gros plan où l'on voit la taille des mailles.",
        lex: ['treillis', 'dallage'],
      }),
      _v('coulage', 'Coulage / état du béton', false, {
        quoi: "Si vous assistez au coulage, filmez quelques secondes. Sinon, filmez l'état de la surface du béton.",
      }),
      _p('epaisseur', 'Épaisseur du dallage (mètre visible)', true, {
        quoi: "L'épaisseur de la couche de béton du sol (référence courante : 8 à 10 cm).",
        comment: "Posez un mètre verticalement contre la tranche du dallage et photographiez la mesure lisible.",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S5', nom: 'Élévation des murs (maçonnerie)', emoji: '🧱',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('qualiteAgglos', 'Qualité des agglos (fissures, dimensions)', true, {
        quoi: "L'état des blocs utilisés pour monter les murs : angles nets, pas de fissures, dimensions régulières.",
        pourquoi: "Des blocs friables ou fissurés donnent des murs fragiles — défaut très courant quand l'entrepreneur achète au moins cher.",
        comment: "Gros plan d'un bloc posé dans le mur + une photo d'un bloc du stock tenu en main si possible.",
        lex: ['agglos'],
      }),
      _b('blocsFissures', 'Blocs fissurés constatés ?', true, true, 'Blocs fissurés constatés sur le chantier'),
      _p('poteaux', 'Poteaux / raidisseurs + ferraillage', true, {
        quoi: "Les poteaux en béton armé intégrés dans les murs (aux angles et le long des murs) qui portent la structure.",
        pourquoi: "Ce sont eux qui tiennent la maison. Poteaux absents ou sous-ferraillés = risque structurel majeur.",
        comment: "Photographiez un poteau avec ses aciers apparents (avant coulage) ou un poteau coffré, et une vue montrant leur répartition.",
        lex: ['ferraillage', 'coffrage'],
      }),
      _b('poteauxPresents', 'Poteaux / raidisseurs présents ?', true, false, 'Poteaux / raidisseurs absents'),
      _p('aplomb', 'Aplomb des murs', true, {
        quoi: "Un mur « d'aplomb » est parfaitement vertical.",
        comment: "Photographiez le mur dans sa longueur (en enfilade), et si possible avec un fil à plomb ou un niveau posé contre.",
        lex: ['aplomb'],
      }),
      _c('ouvriers', "Nombre d'ouvriers présents", true, AIDE_OUVRIERS),
      _p('stockAgglos', "Stock d'agglos sur site", true, {
        quoi: "Le stock de blocs restant sur le chantier.",
        pourquoi: "Recoupe les quantités facturées au client.",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S6', nom: 'Chaînage haut & linteaux', emoji: '➖',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('ferChainage', 'Ferraillage du chaînage', true, {
        quoi: "Le chaînage haut est la « ceinture » en béton armé coulée au sommet des murs, juste avant la toiture. Son ferraillage = les barres et cadres d'acier posés dans cette ceinture.",
        pourquoi: "C'est lui qui attache tous les murs ensemble et les empêche de s'écarter sous le poids du toit. Son absence est l'une des malfaçons les plus graves et les plus fréquentes.",
        comment: "Photographiez le haut des murs AVANT coulage : on doit voir les barres horizontales (souvent 4) et les cadres qui les entourent, avec leur espacement. Un gros plan + une vue d'ensemble.",
        lex: ['chainage', 'ferraillage'],
      }),
      _p('linteaux', 'Linteaux au-dessus des ouvertures', true, {
        quoi: "Les petites poutres en béton armé placées au-dessus de chaque porte et fenêtre, qui portent le mur au-dessus de l'ouverture.",
        pourquoi: "Sans linteau, des fissures apparaissent au-dessus des fenêtres et les ouvertures se déforment.",
        comment: "Photographiez chaque ouverture en cadrant bien la zone au-dessus (la poutre doit être visible ou son coffrage).",
        lex: ['linteau'],
      }),
      _b('coffrage', 'Coffrage en place ?', true, undefined, undefined, {
        quoi: "Les planches qui forment le moule du chaînage sont-elles posées, droites et bien étayées ?",
        lex: ['coffrage'],
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S7', nom: 'Plancher / dalle haute (si étage)', emoji: '🏢',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('coffrageDalle', 'Coffrage de la dalle', true, {
        quoi: "Le plancher provisoire (planches + étais) qui soutient la future dalle en béton pendant le coulage et le séchage.",
        comment: "Photographiez sous le coffrage : planches jointives et étais bien répartis.",
        lex: ['coffrage', 'etaiement'],
      }),
      _p('ferDalle', 'Ferraillage (nappe, espacement)', true, {
        quoi: "La nappe d'acier posée sur le coffrage avant de couler la dalle de l'étage.",
        pourquoi: "Une dalle sous-ferraillée peut fléchir, fissurer, voire s'effondrer. Point de contrôle critique.",
        comment: "Vue d'ensemble de la nappe + un gros plan où l'on voit l'écart entre les barres (idéalement avec un mètre posé).",
        lex: ['ferraillage', 'treillis'],
      }),
      _b('ferDense', 'Espacement du ferraillage correct ?', true, false, 'Ferraillage clairsemé', {
        quoi: "Les barres sont-elles rapprochées et régulières (mailles d'environ 15–20 cm), posées sur des cales ?",
      }),
      _v('coulageDalle', 'Coulage de la dalle', false, {
        quoi: "Si vous assistez au coulage, filmez quelques secondes du travail.",
      }),
      _b('etaiement', 'Étaiement présent ?', true, false, 'Étaiement absent sous la dalle', {
        quoi: "Les étais (poteaux provisoires) doivent rester sous la dalle environ 21 jours après le coulage.",
        pourquoi: "Les retirer trop tôt peut faire fléchir ou effondrer la dalle.",
        lex: ['etaiement'],
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S8', nom: 'Charpente & toiture', emoji: '🏠',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('charpente', 'Charpente (bois / métal)', true, {
        quoi: "L'ossature en bois ou en métal qui portera la couverture du toit.",
        comment: "Une vue d'ensemble sous la charpente + un gros plan d'un assemblage (fixation entre deux pièces).",
      }),
      _p('fixations', 'Fixations de la charpente', true, {
        quoi: "Les attaches entre la charpente et les murs ou le chaînage : boulons, scellements, équerres.",
        pourquoi: "Une charpente mal fixée peut être arrachée par le vent.",
        comment: "Gros plan de 2 ou 3 points de fixation différents.",
      }),
      _p('couverture', 'Couverture (tôle / tuile)', true, {
        quoi: "Les tôles ou tuiles posées sur la charpente.",
        comment: "Une vue du toit + un gros plan des recouvrements entre tôles (zones où elles se chevauchent).",
      }),
      _b('etancheite', 'Étanchéité apparente correcte ?', true, false, "Défaut d'étanchéité apparent", {
        quoi: "Depuis l'intérieur : voit-on des jours (points de lumière), des tôles mal alignées, une faîtière absente ?",
      }),
      _n('obs', 'Observations libres'),
    ],
  },
  {
    id: 'S9', nom: 'Second œuvre', emoji: '🔌',
    items: [
      _v('v360', 'Vidéo 360° du chantier', true, AIDE_V360),
      _p('enduits', 'Enduits', true, {
        quoi: "La couche de mortier qui recouvre et protège les murs bruts.",
        comment: "Photo d'un mur enduit entier + gros plan (rechercher fissures et zones creuses).",
      }),
      _p('saignees', 'Saignées électricité / plomberie', true, {
        quoi: "Les rainures creusées dans les murs pour passer les gaines électriques et les tuyaux.",
        comment: "Photographiez les murs concernés avant rebouchage : on doit voir les gaines en place.",
      }),
      _p('menuiseries', 'Menuiseries posées', true, {
        quoi: "Les portes et fenêtres installées.",
        comment: "Photo de chaque menuiserie fermée + une ouverte (vérifier qu'elle fonctionne).",
      }),
      _n('avancement', 'Avancement par pièce', true, {
        quoi: "Notez pièce par pièce ce qui est terminé et ce qui reste à faire (ex. : « salon : enduit fait, carrelage non posé »).",
      }),
    ],
  },
  {
    id: 'S10', nom: 'Finitions & réception', emoji: '✨',
    items: [
      _v('v360', 'Visite 360° finale', true, {
        quoi: "Un parcours filmé de toutes les pièces de la maison.",
        comment: "Parcourez chaque pièce en filmant lentement, du sol au plafond, sans coupure si possible.",
      }),
      _p('carrelage', 'Carrelage', true, {
        comment: "Une vue de chaque pièce carrelée + un gros plan des joints et des alignements (carreaux qui sonnent creux = mal posés).",
      }),
      _p('peinture', 'Peinture', true, {
        comment: "Vue des murs peints + gros plan des finitions (angles, plinthes, traces).",
      }),
      _p('sanitaires', 'Sanitaires', true, {
        quoi: "WC, lavabos, douches et robinetterie posés et raccordés.",
        comment: "Photo de chaque équipement + si possible robinet ouvert (l'eau coule ?).",
      }),
      _n('reserves', 'Liste des réserves', true, {
        quoi: "La liste de tous les défauts constatés que l'entrepreneur doit corriger avant la réception définitive.",
      }),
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

/* Article catalogue OU article personnalisé de la mission */
function artFor(mission, ref) {
  return (
    getArticle(ref) ||
    ((mission && mission.priceData && mission.priceData.customArticles) || []).find((a) => a.ref === ref) ||
    { ref, nom: ref, spec: '', unite: 'unité' }
  );
}

/* ---------- Tarifs (démo) — détail transparent du calcul ---------- */
const TARIFS = {
  VISITE_CHANTIER: {
    prixEur: 12,
    remuFcfa: 4000,
    detail: [
      { label: 'Rémunération du mézieux (4 000 FCFA)', eur: 6.1 },
      { label: 'Plateforme : check-lists, géo-preuve, stockage, litiges', eur: 3.9 },
      { label: 'Frais de paiement, change € → FCFA, mobile money', eur: 2.0 },
    ],
  },
  VERIF_PRIX: {
    prixEur: 8,
    remuFcfa: 2500,
    detail: [
      { label: 'Rémunération du mézieux (2 500 FCFA)', eur: 3.8 },
      { label: 'Plateforme : catalogue, base de prix, rapport comparatif', eur: 2.7 },
      { label: 'Frais de paiement, change € → FCFA, mobile money', eur: 1.5 },
    ],
  },
};

const PACKS = [
  { id: 'pack4', nom: 'Pack 4 visites', credits: 4, prixEur: 40, economie: '8 € d\'économie (10 €/visite au lieu de 12 €)' },
];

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
