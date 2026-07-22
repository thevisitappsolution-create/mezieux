/* Mézieux — lexique illustré du BTP : schémas SVG + définitions en mots simples */
'use strict';

const LEX_C = { ligne: '#16243D', beton: '#d9d2c7', acier: '#4a5a6a', terre: '#C1663B', bois: '#b9926b', sol: '#e0cfa8', fond: '#F7F1E8' };

const LEXIQUE = {
  ferraillage: {
    titre: 'Ferraillage',
    def: "Les barres d'acier placées à l'intérieur du béton. Le béton seul casse quand on le plie : c'est l'acier qui rend la structure solide. On vérifie l'épaisseur des barres et l'écart entre elles.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <line x1="20" y1="40" x2="200" y2="40" stroke="${LEX_C.acier}" stroke-width="5"/>
      <line x1="20" y1="72" x2="200" y2="72" stroke="${LEX_C.acier}" stroke-width="5"/>
      <line x1="20" y1="104" x2="200" y2="104" stroke="${LEX_C.acier}" stroke-width="5"/>
      <line x1="55" y1="18" x2="55" y2="126" stroke="${LEX_C.acier}" stroke-width="5"/>
      <line x1="110" y1="18" x2="110" y2="126" stroke="${LEX_C.acier}" stroke-width="5"/>
      <line x1="165" y1="18" x2="165" y2="126" stroke="${LEX_C.acier}" stroke-width="5"/>
      <circle cx="55" cy="40" r="4" fill="${LEX_C.terre}"/><circle cx="110" cy="72" r="4" fill="${LEX_C.terre}"/>
      <circle cx="165" cy="104" r="4" fill="${LEX_C.terre}"/><circle cx="165" cy="40" r="4" fill="${LEX_C.terre}"/>
      <circle cx="55" cy="104" r="4" fill="${LEX_C.terre}"/>
      <text x="110" y="134" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">barres d'acier croisées + attaches (points orange)</text>
    </svg>`,
  },
  chainage: {
    titre: 'Chaînage',
    def: "Une « ceinture » de béton armé coulée en haut (chaînage haut) ou en bas (chaînage bas) des murs. Elle attache tous les murs ensemble pour qu'ils ne s'écartent pas. Son absence est une malfaçon grave et fréquente.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${20 + c * 46 + (r % 2 ? 23 : 0)}" y="${68 + r * 22}" width="44" height="20" fill="#cbb9a2" stroke="${LEX_C.ligne}" stroke-width="1"/>`).join('')).join('')}
      <rect x="20" y="42" width="180" height="24" fill="${LEX_C.beton}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <line x1="26" y1="50" x2="194" y2="50" stroke="${LEX_C.acier}" stroke-width="3"/>
      <line x1="26" y1="58" x2="194" y2="58" stroke="${LEX_C.acier}" stroke-width="3"/>
      <rect x="50" y="46" width="10" height="16" fill="none" stroke="${LEX_C.terre}" stroke-width="2"/>
      <rect x="105" y="46" width="10" height="16" fill="none" stroke="${LEX_C.terre}" stroke-width="2"/>
      <rect x="160" y="46" width="10" height="16" fill="none" stroke="${LEX_C.terre}" stroke-width="2"/>
      <text x="110" y="30" font-size="10" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">ceinture béton + aciers + cadres, posée sur le mur</text>
    </svg>`,
  },
  semelle: {
    titre: 'Semelle de fondation',
    def: "Le « pied » élargi en béton armé, enterré au fond de la fouille, sur lequel repose chaque mur. Plus le sol est meuble, plus la semelle doit être large et profonde (souvent ≥ 60 cm de profondeur).",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="0" y="55" width="220" height="85" fill="${LEX_C.sol}"/>
      <line x1="0" y1="55" x2="220" y2="55" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="65" y="100" width="90" height="26" fill="${LEX_C.beton}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <line x1="72" y1="108" x2="148" y2="108" stroke="${LEX_C.acier}" stroke-width="2.5"/>
      <line x1="72" y1="118" x2="148" y2="118" stroke="${LEX_C.acier}" stroke-width="2.5"/>
      <rect x="92" y="30" width="36" height="70" fill="#cbb9a2" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <text x="30" y="70" font-size="9" fill="${LEX_C.ligne}" font-family="sans-serif">niveau du sol</text>
      <text x="110" y="136" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">semelle armée enterrée, le mur repose dessus</text>
    </svg>`,
  },
  coffrage: {
    titre: 'Coffrage',
    def: "Le moule (planches de bois ou panneaux métalliques) dans lequel on coule le béton frais. Il doit être droit, étanche et bien étayé, sinon le béton fuit ou se déforme.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="70" y="30" width="12" height="90" fill="${LEX_C.bois}" stroke="${LEX_C.ligne}"/>
      <rect x="138" y="30" width="12" height="90" fill="${LEX_C.bois}" stroke="${LEX_C.ligne}"/>
      <rect x="82" y="55" width="56" height="65" fill="${LEX_C.beton}"/>
      <line x1="70" y1="45" x2="30" y2="115" stroke="${LEX_C.bois}" stroke-width="6"/>
      <line x1="150" y1="45" x2="190" y2="115" stroke="${LEX_C.bois}" stroke-width="6"/>
      <text x="110" y="46" font-size="12" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">béton ↓</text>
      <text x="110" y="134" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">planches (moule) + étais inclinés qui le maintiennent</text>
    </svg>`,
  },
  linteau: {
    titre: 'Linteau',
    def: "La petite poutre en béton armé placée au-dessus de chaque porte et fenêtre. C'est elle qui porte le mur au-dessus de l'ouverture. Sans linteau, des fissures apparaissent au-dessus des fenêtres.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="20" y="20" width="180" height="110" fill="#cbb9a2" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="80" y="62" width="60" height="68" fill="${LEX_C.fond}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="72" y="46" width="76" height="16" fill="${LEX_C.beton}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <line x1="78" y1="52" x2="142" y2="52" stroke="${LEX_C.acier}" stroke-width="2.5"/>
      <text x="110" y="106" font-size="10" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">fenêtre</text>
      <text x="110" y="40" font-size="10" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">linteau armé au-dessus de l'ouverture</text>
    </svg>`,
  },
  aplomb: {
    titre: "Aplomb",
    def: "Un mur « d'aplomb » est parfaitement vertical. On le vérifie avec un fil à plomb (ficelle + poids) ou un niveau : le fil doit être parallèle au mur sur toute la hauteur.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="60" y="20" width="34" height="110" fill="#cbb9a2" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <line x1="120" y1="18" x2="120" y2="112" stroke="${LEX_C.ligne}" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="120" cy="118" r="7" fill="${LEX_C.terre}"/>
      <line x1="104" y1="18" x2="132" y2="18" stroke="${LEX_C.ligne}" stroke-width="3"/>
      <text x="160" y="70" font-size="10" fill="${LEX_C.ligne}" font-family="sans-serif">fil à plomb</text>
      <text x="110" y="136" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">le fil doit rester parallèle au mur</text>
    </svg>`,
  },
  dallage: {
    titre: 'Dallage (coupe)',
    def: "Le sol en béton se construit en couches, de bas en haut : la terre compactée, le hérisson (grosses pierres qui drainent), le film polyane (plastique anti-humidité), puis le béton avec son treillis d'acier au milieu.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="20" y="104" width="180" height="26" fill="${LEX_C.sol}" stroke="${LEX_C.ligne}"/>
      <rect x="20" y="78" width="180" height="26" fill="#cfc4b2" stroke="${LEX_C.ligne}"/>
      ${[36, 62, 88, 114, 140, 166].map((x) => `<circle cx="${x}" cy="91" r="6" fill="#b3a68f" stroke="${LEX_C.ligne}" stroke-width="0.8"/>`).join('')}
      <line x1="20" y1="76" x2="200" y2="76" stroke="#111" stroke-width="3"/>
      <rect x="20" y="42" width="180" height="34" fill="${LEX_C.beton}" stroke="${LEX_C.ligne}"/>
      <line x1="26" y1="59" x2="194" y2="59" stroke="${LEX_C.acier}" stroke-width="2.5" stroke-dasharray="7 4"/>
      <text x="206" y="120" font-size="8.5" fill="${LEX_C.ligne}" text-anchor="end" font-family="sans-serif">terre</text>
      <text x="206" y="94" font-size="8.5" fill="${LEX_C.ligne}" text-anchor="end" font-family="sans-serif">hérisson</text>
      <text x="110" y="36" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">béton + treillis (pointillés) — trait noir = polyane</text>
    </svg>`,
  },
  treillis: {
    titre: 'Treillis soudé',
    def: "Une grande grille d'acier aux mailles régulières, posée dans l'épaisseur du béton du dallage ou de la dalle. Elle empêche le béton de se fissurer. Les mailles doivent être régulières (~15–20 cm).",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      ${[30, 58, 86, 114].map((y) => `<line x1="25" y1="${y}" x2="195" y2="${y}" stroke="${LEX_C.acier}" stroke-width="3"/>`).join('')}
      ${[40, 78, 116, 154, 192].map((x) => `<line x1="${x}" y1="18" x2="${x}" y2="124" stroke="${LEX_C.acier}" stroke-width="3"/>`).join('')}
      <text x="110" y="136" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">grille soudée à mailles régulières</text>
    </svg>`,
  },
  etaiement: {
    titre: 'Étaiement',
    def: "Les poteaux provisoires (étais) qui soutiennent une dalle fraîchement coulée par en dessous. Ils doivent rester en place environ 21 jours, le temps que le béton prenne sa force. Les retirer trop tôt peut faire effondrer la dalle.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="20" y="24" width="180" height="18" fill="${LEX_C.beton}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      ${[50, 110, 170].map((x) => `<rect x="${x - 4}" y="42" width="8" height="76" fill="${LEX_C.bois}" stroke="${LEX_C.ligne}"/><rect x="${x - 14}" y="116" width="28" height="6" fill="${LEX_C.bois}" stroke="${LEX_C.ligne}"/>`).join('')}
      <text x="110" y="20" font-size="10" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">dalle fraîche</text>
      <text x="110" y="136" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">étais à laisser ~21 jours</text>
    </svg>`,
  },
  piquetage: {
    titre: 'Piquetage / implantation',
    def: "Les piquets et cordeaux tendus au sol qui dessinent l'emplacement exact des futurs murs, avant de creuser. C'est le « tracé » de la maison : s'il est faux, toute la maison est mal placée ou mal dimensionnée.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <rect x="55" y="35" width="110" height="70" fill="none" stroke="${LEX_C.terre}" stroke-width="2" stroke-dasharray="6 4"/>
      ${[[55, 35], [165, 35], [55, 105], [165, 105]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${LEX_C.bois}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>`).join('')}
      <text x="110" y="75" font-size="10" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">tracé des futurs murs</text>
      <text x="110" y="128" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">piquets aux angles + cordeaux tendus (pointillés)</text>
    </svg>`,
  },
  agglos: {
    titre: 'Agglos (parpaings)',
    def: "Les blocs de ciment creux avec lesquels on monte les murs. Un bon agglo a des angles nets, pas de fissure, et sonne « plein » quand on le tape. Des agglos friables = murs fragiles.",
    svg: `<svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="140" fill="${LEX_C.fond}" rx="8"/>
      <polygon points="45,45 165,45 195,25 75,25" fill="#d8cbb8" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <polygon points="165,45 195,25 195,95 165,115" fill="#bfae97" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="45" y="45" width="120" height="70" fill="#cbb9a2" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="60" y="58" width="38" height="44" fill="${LEX_C.fond}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <rect x="112" y="58" width="38" height="44" fill="${LEX_C.fond}" stroke="${LEX_C.ligne}" stroke-width="1.5"/>
      <text x="110" y="132" font-size="9" fill="${LEX_C.ligne}" text-anchor="middle" font-family="sans-serif">bloc creux : angles nets, sans fissures</text>
    </svg>`,
  },
};

/* Rendu HTML d'une liste d'entrées du lexique */
function lexiqueHtml(ids) {
  if (!ids || !ids.length) return '';
  return ids
    .map((id) => {
      const l = LEXIQUE[id];
      if (!l) return '';
      return `<figure class="lex">
        <div class="lex-svg">${l.svg}</div>
        <figcaption><b>${l.titre}</b> — ${l.def}</figcaption>
      </figure>`;
    })
    .join('');
}
