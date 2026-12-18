/* ==========================================================
   LE SERMENT DES CENDRES — donjons générés
   Chaque nouvelle partie tire ses propres donjons (graine sauvegardée).
   Les salles de l'histoire restent les mêmes ; tout ce qu'il y a entre
   elles change : salles, couloirs, trésors, passages secrets, énigmes.
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const J = () => window.Jeu;

/* ---------- Hasard reproductible ---------- */
function alea(graine){ let a = 0; for (const c of String(graine)) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pioche = (r, t) => t[Math.floor(r() * t.length)];
const melange = (r, t) => { t = t.slice(); for (let i = t.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

/* ---------- Rencontres supplémentaires pour les salles tirées au hasard ---------- */
Object.assign(D.RENCONTRES, {
  rats2:     {ennemis:[['rat','Rat-cendre A'],['rat','Rat-cendre B']], xp:14, intro:'Deux rats-cendre sortent d\'un trou dans le mur.'},
  morts2:    {ennemis:[['mort','Mort A'],['mort','Mort B']], xp:24, intro:'Deux squelettes se redressent dans leurs niches.'},
  scories:   {ennemis:[['scorie','Scorie A'],['scorie','Scorie B']], xp:30, intro:'La lave se lève et prend forme.'},
  gardes_forge: {ennemis:[['garde_braise','Garde de Braise A'],['scorie']], xp:32, or:12, intro:'Un garde de la Braise siffle : la scorie se lève à ses pieds.'},
  effaces2:  {ennemis:[['efface','Effacé A'],['efface','Effacé B']], xp:40, intro:'Deux silhouettes grises vous regardent sans visage.'}
});

/* ---------- Salles ordinaires, par thème ---------- */
const SALLES_THEME = {
  cave: [
    {n:'Le dépôt de vivres', d:'Des sacs éventrés et des tonneaux. Les rats sont passés avant vous.', deco:['tonneau','tonneau','caisse','caisse']},
    {n:'La salle des gardes oubliée', d:'Une table, des lits de camp, des armes rouillées. Personne n\'est venu depuis cent ans.', deco:['table','lit_camp','rack_armes']},
    {n:'La réserve d\'huile', d:'Une odeur rance. Des jarres scellées à la cire.', deco:['jarre','jarre','jarre','tonneau']},
    {n:'Le caveau effondré', d:'Une partie du plafond est tombée. On entend l\'eau goutter.', deco:['gravats','gravats','gravats']},
    {n:'La vieille chapelle', d:'Un autel nu, une statue sans tête. On priait ici avant le Bastion.', deco:['autel','statue','chandelier']},
    {n:'Les cachots', d:'Des chaînes scellées dans le mur, un seau, et des noms gravés à l\'ongle.', deco:['chaines','chaines','seau']},
    {n:'Les archives moisies', d:'Des étagères affaissées sous le poids des registres.', deco:['etagere','etagere','table']},
    {n:'Le cellier aux jarres', d:'Le vin a tourné depuis longtemps. Les jarres, elles, tiennent encore.', deco:['jarre','tonneau','jarre','caisse']}
  ],
  crypte: [
    {n:'La galerie des niches', d:'Des squelettes en armure dorment dans le mur, côte à côte.', deco:['niche','niche','niche']},
    {n:'La chapelle ardente', d:'Des cierges éteints depuis des siècles autour d\'un autel de marbre.', deco:['autel','chandelier','chandelier']},
    {n:'Le caveau des chevaliers', d:'Deux tombeaux de chevaliers, l\'épée posée sur la poitrine.', deco:['sarcophage','sarcophage','chandelier']},
    {n:'L\'ossuaire secondaire', d:'Les os qu\'on n\'avait pas la place de ranger ailleurs.', deco:['cranes','cranes','ossements']},
    {n:'La salle des pleureuses', d:'Deux statues voilées se cachent le visage.', deco:['statue','statue','colonne']},
    {n:'Le reliquaire', d:'Des reliques sous verre, la plupart brisées.', deco:['autel','colonne','colonne']},
    {n:'La galerie des lys', d:'Des colonnes sculptées de lys. Le blanc d\'Orvane, partout.', deco:['colonne','colonne','colonne','colonne']},
    {n:'Les tombeaux des enfants', d:'De petits sarcophages. Personne ne parle plus fort ici.', deco:['sarcophage','chandelier','statue']}
  ],
  forge: [
    {n:'La fonderie', d:'Un foyer encore tiède et des moules à lingots.', deco:['forge_foyer','enclume']},
    {n:'Le dépôt de minerai', d:'Du minerai noir entassé, des caisses de charbon.', deco:['caisse','caisse','gravats','gravats']},
    {n:'Le réfectoire des gardes', d:'Une longue table, des gamelles, des lits de camp.', deco:['table','lit_camp','lit_camp']},
    {n:'L\'armurerie', d:'Des lances, des haches, un établi couvert de limes.', deco:['rack_armes','etabli','rack_armes']},
    {n:'La salle des chaînes', d:'Ici, on enchaînait les Cendreux avant de les faire travailler.', deco:['chaines','chaines','chaines','seau']},
    {n:'La salle des enclumes froides', d:'Des enclumes abandonnées, couvertes de cendre.', deco:['enclume','enclume','brasero']},
    {n:'La chapelle de la Braise', d:'Un autel noir et des braseros qui ne s\'éteignent jamais.', deco:['autel','brasero','brasero']},
    {n:'Le puits de vapeur', d:'Un vieux puits souffle une vapeur brûlante.', deco:['puits_eau','gravats']}
  ],
  puits: [
    {n:'Le palier des os', d:'Des ossements de dragon, polis par le vent du gouffre.', deco:['ossements','ossements','cranes']},
    {n:'La salle des écailles', d:'Des écailles grandes comme des boucliers sont scellées dans le sol.', deco:['colonne','colonne']},
    {n:'Le nid abandonné', d:'Un nid plus petit que les autres. Un jeune dragon, peut-être.', deco:['nid','ossements']},
    {n:'La galerie des murmures', d:'Des statues penchées, comme pour écouter quelque chose.', deco:['statue','statue','statue']},
    {n:'La halte des pèlerins', d:'Des couches de paille, des jarres vides. On descendait ici en pèlerinage.', deco:['lit_camp','jarre','jarre']},
    {n:'Le reliquaire des Porte-Cendre', d:'Des stèles gravées de noms que personne ne lit plus.', deco:['stele','stele','chandelier']},
    {n:'La salle des colonnes', d:'Une forêt de colonnes. Le vent y siffle.', deco:['colonne','colonne','colonne','colonne']},
    {n:'La source noire', d:'Un puits d\'eau noire et immobile. Ne buvez pas.', deco:['puits_eau','stele']}
  ]
};
const SECRETES_THEME = {
  cave:   {n:'La cachette du contrebandier', d:'Une petite pièce derrière le mur. Quelqu\'un y cachait ses affaires.', deco:['caisse','tonneau','etagere']},
  crypte: {n:'Le trésor des rois', d:'Une pièce oubliée, pleine d\'offrandes funéraires.', deco:['sarcophage','chandelier','jarre']},
  forge:  {n:'La réserve du Hiérarque', d:'Le Culte gardait ici ce qu\'il ne voulait pas partager.', deco:['caisse','rack_armes','autel']},
  puits:  {n:'La chambre du dernier pèlerin', d:'Un squelette assis, une besace à côté de lui. Il n\'est jamais remonté.', deco:['lit_camp','stele','jarre']}
};

/* ---------- Énigmes ---------- */
const DEVINETTES = [
  {q:'Je n\'ai pas de voix, mais je réponds quand on m\'appelle dans le noir.', r:['L\'écho','L\'ombre','Le vent'], b:0},
  {q:'Plus on m\'enlève, plus je deviens grand.', r:['Un trou','Un mur','Un nom'], b:0},
  {q:'Je dévore le bois, le fer, les rois et les montagnes, et personne ne m\'a jamais vu manger.', r:['Le feu','Le temps','Le dragon'], b:1},
  {q:'Si l\'on prononce mon nom, je disparais.', r:['Le secret','Le silence','La nuit'], b:1},
  {q:'J\'ai des villes sans maisons, des forêts sans arbres et des rivières sans eau.', r:['Un rêve','Une carte','Un tombeau'], b:1},
  {q:'Je nais du feu, je meurs dans l\'eau, et je dors dans la cendre.', r:['La braise','La fumée','Le dragon'], b:0},
  {q:'Je tombe sans jamais me blesser, et je couvre les rois comme les mendiants.', r:['La pluie','La cendre','La nuit'], b:1},
  {q:'Je garde la porte sans jamais dormir, mais un morceau de fer suffit à me faire céder.', r:['Le chien','La serrure','Le garde'], b:1},
  {q:'Je n\'ai ni bouche ni oreilles, mais je parle à qui sait me lire, même mille ans après.', r:['Une pierre gravée','Un fantôme','Un oracle'], b:0},
  {q:'Plus je suis chaud, plus je suis frais.', r:['Le pain','La forge','Le sang'], b:0}
];
const SYMBOLES = [
  {k:'lune',   n:'la Lune',    g:'☾', p:'celle qui veille'},
  {k:'soleil', n:'le Soleil',  g:'☉', p:'celui qui brûle'},
  {k:'etoile', n:'l\'Étoile',  g:'✶', p:'celle qui guide'}
];

/* ---------- Gabarits : ce qui reste fixe dans chaque donjon ---------- */
const GABARITS = {
  caves: {theme:'cave', etages:1, grille:[4,3], salles:9, debut:'e', fin:'s', histoire:['b','c','o'], secretes:['p'], bonus:1, enigmes:1,
    placer:[['H','e'], ['T','*',2], ['R','c',3], ['C','c'], ['G','o']],
    monstres:['rats2','rats2','rats'], butins:[{or:12},{potion:1},{or:8, antidote:1},{elixir:1}], bonusButin:{or:25, potion:1, ecaille:1}},
  catacombes: {theme:'crypte', etages:2, grille:[5,4], salles:13, debut:'a', fin:'y', avantFin:'k', verrouFin:0, histoire:['r','g','o','c'], secretes:['z'], bonus:1, enigmes:2,
    placer:[['X','a'], ['I','r'], ['C','r'], ['M','g',3], ['H','*'], ['T','*',3], ['P','o'], ['E','c'], ['K','k'], ['Z','z']],
    monstres:['morts2','morts2','morts'], butins:[{or:20},{potion:1},{or:15, antidote:1},{ecaille:1},{sels:1},{elixir:1}], bonusButin:{or:45, grande_potion:1, ecaille:1}},
  engloutie: {theme:'forge', etages:2, grille:[5,4], salles:13, debut:'a', fin:'s', verrouFin:0, histoire:['e','l','c','t','n'], secretes:[], bonus:2, enigmes:2,
    placer:[['X','a'], ['G','e',2], ['H','*'], ['T','l'], ['T','*',2], ['V','l'], ['K','c'], ['P','c'], ['B','t'], ['O','n']],
    lave:['l'], monstres:['scories','gardes_forge','culte_forge'], butins:[{or:25},{potion:1},{or:15, onguent:1},{ecaille:1},{onguent:1},{elixir:1}], bonusButin:{or:50, grande_potion:1, ecaille:1}},
  puits: {theme:'puits', etages:2, grille:[5,4], salles:14, debut:'c', fin:'f', avantFin:'a', verrouFin:0, histoire:['e','n','v','m'], secretes:[], bonus:2, enigmes:2,
    placer:[['E','e',2], ['N','n'], ['C','n'], ['T','v',2], ['T','*',2], ['P','v'], ['M','m'], ['B','a']],
    lave:['v'], monstres:['effaces2','effaces2','effaces'], butins:[{or:30},{potion:1},{grande_potion:1},{ecaille:1},{sels:1},{elixir:1}], bonusButin:{or:60, panacee:1, ecaille:2}}
};

/* ---------- Étages : des rencontres plus dures à mesure qu'on descend ---------- */
const IMG_ENIGME = {};
const NOMS_ETAGE = {cave:'Les caves profondes', crypte:'Les galeries des morts', forge:'Les mines noyées', puits:'Les corniches du gouffre'};
function rencontreEtage(rc, E){
  const k = rc + '_e' + E;
  if (D.RENCONTRES[k]) return k;
  const src = D.RENCONTRES[rc]; if (!src) return rc;
  const ennemis = src.ennemis.slice();
  if (E >= 2 && ennemis.length < 3) ennemis.push([ennemis[0][0], (D.ENNEMIS[ennemis[0][0]] || {}).n + ' C']);
  D.RENCONTRES[k] = Object.assign({}, src, {ennemis, xp: Math.round((src.xp || 10) * (1 + .35 * E + (ennemis.length - src.ennemis.length) * .4))});
  const nv = (D.NIV_RENCONTRES || {})[rc] || [3, 7];
  if (D.NIV_RENCONTRES) D.NIV_RENCONTRES[k] = [nv[0] + E, nv[1] + 2 * E];
  return k;
}
function gardienEtage(G, E){
  const k = 'gardien_' + G.theme + '_' + E;
  if (D.RENCONTRES[k]) return k;
  const pire = G.monstres.map(rc => D.RENCONTRES[rc]).filter(Boolean).sort((a, b) => (b.xp || 0) - (a.xp || 0))[0];
  const e0 = pire.ennemis[0][0], n0 = (D.ENNEMIS[e0] || {}).n || 'Gardien';
  D.RENCONTRES[k] = {ennemis:[[e0, n0 + ' A'], [e0, n0 + ' B'], ...pire.ennemis.slice(1, 2), [e0, n0 + ' C']].slice(0, E === 1 ? 2 : 3),
    xp: Math.round((pire.xp || 20) * (2 + .5 * E)), or: 15 * E, intro: 'Ils gardent l\'escalier. Ils ne vous laisseront pas descendre sans se battre.'};
  const nv = (D.NIV_RENCONTRES || {})[G.monstres[0]] || [3, 7];
  if (D.NIV_RENCONTRES) D.NIV_RENCONTRES[k] = [nv[0] + E, nv[1] + 2 * E + 1];
  return k;
}

/* ---------- Le générateur ---------- */
const SW = 11, SH = 9;        // taille d'une case de la grille de salles
function generer(id, graine){
  const bid = String(id).split('~')[0], E = +(String(id).split('~')[1] || 0);
  const G0 = GABARITS[bid], base = D.PLATEAUX[bid], r = alea(id + ':' + graine);
  // un étage intermédiaire : pas de salles de l'histoire, plus grand, plus dangereux
  const G = !E ? G0 : Object.assign({}, G0, {histoire:[], secretes:[], placer: base.objets.T ? [['T','*',2 + E]] : [], avantFin:null, verrouFin:null,
    debut:'a', fin:'z', grille: G0.grille[0] < 5 ? [5, 4] : [5, 5], salles: (G0.grille[0] < 5 ? 13 : 16) + E, enigmes: 2, bonus: 2,
    monstres: G0.monstres.map(rc => rencontreEtage(rc, E))});
  const bSalles = E ? {} : (base.salles || {});
  const [C, R] = G.grille;
  const idx = (i, j) => j * C + i, ij = k => [k % C, Math.floor(k / C)];
  const voisinsSlot = k => { const [i,j] = ij(k), v = []; if (i > 0) v.push(idx(i-1,j)); if (i < C-1) v.push(idx(i+1,j)); if (j > 0) v.push(idx(i,j-1)); if (j < R-1) v.push(idx(i,j+1)); return v; };

  // 1. Choix des emplacements : on fait pousser un arbre depuis un coin
  const coins = [idx(0,0), idx(C-1,0), idx(0,R-1), idx(C-1,R-1)];
  const depart = pioche(r, coins);
  const pris = new Set([depart]), parent = {[depart]: null}, ordre = [depart];
  while (pris.size < G.salles){
    const candidats = [];
    for (const k of pris) for (const v of voisinsSlot(k)) if (!pris.has(v)) candidats.push([k, v]);
    if (!candidats.length) break;
    // on favorise les branches longues : le dernier ajouté a plus de chances de pousser
    const [k, v] = r() < .45 ? (candidats.filter(c => c[0] === ordre[ordre.length-1])[0] || pioche(r, candidats)) : pioche(r, candidats);
    pris.add(v); parent[v] = k; ordre.push(v);
  }
  const aretes = [];          // [a, b, genre] genre : 'porte' | 'secret' | 'verrou' | 'enigme'
  ordre.slice(1).forEach(v => aretes.push({a: parent[v], b: v, genre:'porte'}));
  const enfants = k => ordre.filter(v => parent[v] === k);

  // 2. La salle finale : la plus éloignée du départ
  const prof = {[depart]: 0}; ordre.slice(1).forEach(v => prof[v] = prof[parent[v]] + 1);
  const fin = ordre.slice().sort((a, b) => prof[b] - prof[a])[0];
  const chemin = []; for (let k = fin; k !== null; k = parent[k]) chemin.unshift(k);
  const avant = parent[fin];

  // 3. Portes gardées par des énigmes, sur le chemin principal
  const portesEnigme = [];
  const nE = Math.min(G.enigmes, Math.max(0, chemin.length - 3));
  for (let e = 1; e <= nE; e++){
    const pos = Math.max(1, Math.min(chemin.length - 2, Math.round(e * (chemin.length - 1) / (nE + 1))));
    const ar = aretes.find(x => x.b === chemin[pos] && x.a === chemin[pos-1]);
    if (ar && ar.genre === 'porte'){ ar.genre = 'enigme'; ar.ordre = e - 1; portesEnigme.push(ar); }
  }
  aretes.find(x => x.b === fin).genre = 'verrou';
  // zone d'une salle = nombre de portes d'énigme franchies depuis le départ
  const zone = {}; ordre.forEach(k => { let z = 0; for (let x = k; parent[x] !== null && parent[x] !== undefined; x = parent[x]){ const ar = aretes.find(a => a.b === x); if (ar.genre === 'enigme') z++; } zone[k] = z; });

  // 4. Boucles (raccourcis) dans une même zone, parfois secrètes
  for (const k of ordre) for (const v of voisinsSlot(k)){
    if (v < k || !pris.has(v) || k === fin || v === fin) continue;
    if (aretes.some(x => (x.a === k && x.b === v) || (x.a === v && x.b === k))) continue;
    if (zone[k] !== zone[v] || r() > .3) continue;
    aretes.push({a:k, b:v, genre: r() < .45 ? 'secret' : 'porte'});
  }

  // 5. Salles secrètes : cases libres accrochées à une salle ordinaire
  const libres = () => { const l = []; for (const k of ordre) if (k !== fin) for (const v of voisinsSlot(k)) if (!pris.has(v)) l.push([k, v]); return l; };
  const secretes = [];
  const nbSecretes = G.secretes.length + G.bonus;
  for (let s = 0; s < nbSecretes; s++){
    const l = libres(); if (!l.length) break;
    const [k, v] = pioche(r, l);
    pris.add(v); parent[v] = k; zone[v] = zone[k]; secretes.push(v);
    aretes.push({a:k, b:v, genre:'secret'});
  }

  // 6. Les lettres des salles
  const lettreDe = {}; const prises = new Set();
  const donne = (k, l) => { lettreDe[k] = l; prises.add(l); };
  donne(depart, G.debut); donne(fin, G.fin);
  if (G.avantFin && avant !== depart) donne(avant, G.avantFin);
  else if (G.avantFin){ // le départ touche la fin : on garde la lettre sur une autre salle de la zone
  }
  secretes.slice(0, G.secretes.length).forEach((k, i) => donne(k, G.secretes[i]));
  const ordinaires = melange(r, ordre.filter(k => !lettreDe[k]));
  // les salles de l'histoire vont plutôt dans la première moitié des zones
  const hist = G.histoire.filter(l => !prises.has(l));
  ordinaires.sort((a, b) => zone[a] - zone[b] + (r() - .5));
  hist.forEach((l, i) => { if (ordinaires[i] !== undefined) donne(ordinaires[i], l); });
  if (G.avantFin && !prises.has(G.avantFin)){ const k = ordre.find(x => !lettreDe[x]); if (k !== undefined) donne(k, G.avantFin); }
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(l => !prises.has(l) && !bSalles[l]);
  [...ordre, ...secretes].forEach(k => { if (!lettreDe[k]) donne(k, alphabet.shift()); });

  // 7. Rectangles des salles
  const rect = {};
  const grandes = new Set([G.fin, G.avantFin, ...G.histoire]);
  const sallesEnigme = new Set(aretes.filter(x => x.genre === 'enigme').map(x => x.a));
  for (const k of pris){
    const [i, j] = ij(k), ox = i * SW, oy = j * SH;
    const big = grandes.has(lettreDe[k]) || sallesEnigme.has(k);
    rect[k] = {
      x1: ox + entre(r, 2, big ? 2 : 4), x2: ox + entre(r, big ? 8 : 6, 8),
      y1: oy + entre(r, 2, big ? 2 : 3), y2: oy + entre(r, big ? 6 : 5, 6)
    };
  }

  // 8. Couloirs et portes
  const couloirs = [], portes = [], secrets = [], verrous = [], enigmesPos = [];
  for (const ar of aretes){
    let A = rect[ar.a], B = rect[ar.b], [ia, ja] = ij(ar.a), [ib, jb] = ij(ar.b);
    let pa, pb;
    if (ja === jb){ // côte à côte
      const [L, Rr] = ia < ib ? [A, B] : [B, A];
      const y = entre(r, Math.max(L.y1, Rr.y1), Math.min(L.y2, Rr.y2));
      const dl = [L.x2 + 1, y], dr = [Rr.x1 - 1, y];
      if (dr[0] - dl[0] > 1) couloirs.push([dl[0] + 1, y, dr[0] - 1, y]);
      [pa, pb] = ia < ib ? [dl, dr] : [dr, dl];
    } else {
      const [H, Bs] = ja < jb ? [A, B] : [B, A];
      const x = entre(r, Math.max(H.x1, Bs.x1), Math.min(H.x2, Bs.x2));
      const dh = [x, H.y2 + 1], db = [x, Bs.y1 - 1];
      if (db[1] - dh[1] > 1) couloirs.push([x, dh[1] + 1, x, db[1] - 1]);
      [pa, pb] = ja < jb ? [dh, db] : [db, dh];
    }
    // pa : porte côté salle a (d'où l'on vient), pb : côté salle b
    if (ar.genre === 'secret'){ secrets.push(pa); portes.push(pb); }
    else if (ar.genre === 'verrou'){ portes.push(pa); portes.push(pb); verrous.push(pb); }
    else if (ar.genre === 'enigme'){ portes.push(pa); portes.push(pb); enigmesPos.push({porte: pa, salle: ar.a, ordre: ar.ordre}); }
    else { portes.push(pa); portes.push(pb); }
  }

  // 9. Objets
  const objetsCarte = [], objetsDef = {}, sallesDef = {};
  const occupe = new Set();
  const pres = new Set([...portes, ...secrets].map(p => p.join(',')));
  const cellules = k => { const q = rect[k], l = []; for (let y = q.y1; y <= q.y2; y++) for (let x = q.x1; x <= q.x2; x++) l.push([x, y]); return l; };
  const libre = (x, y) => !occupe.has(x + ',' + y) && ![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => pres.has((x+dx) + ',' + (y+dy)));
  const statues = new Set();
  const poser = (lettre, k, centre, interieur) => {
    let c = cellules(k).filter(([x,y]) => libre(x, y));
    if (interieur){ const q = rect[k];
      c = c.filter(([x,y]) => x > q.x1 && x < q.x2 && y > q.y1 && y < q.y2 && ![-1,0,1].some(dx => [-1,0,1].some(dy => statues.has((x+dx)+','+(y+dy))))); }
    if (centre){ const q = rect[k], cx = (q.x1 + q.x2) / 2, cy = (q.y1 + q.y2) / 2; c.sort((a, b) => (Math.abs(a[0]-cx) + Math.abs(a[1]-cy)) - (Math.abs(b[0]-cx) + Math.abs(b[1]-cy))); c = c.slice(0, 6); }
    if (!c.length) return null;
    const [x, y] = pioche(r, c); occupe.add(x + ',' + y); objetsCarte.push([lettre, x, y]); if (interieur) statues.add(x + ',' + y); return [x, y];
  };
  const salleDe = l => +Object.keys(lettreDe).find(k => lettreDe[k] === l);
  const departCell = (() => { const q = rect[depart]; const c = [Math.round((q.x1+q.x2)/2), Math.round((q.y1+q.y2)/2)]; occupe.add(c.join(',')); return c; })();
  const ordinairesListe = () => ordre.filter(k => k !== fin && k !== depart && !secretes.includes(k) && !sallesEnigme.has(k) && !G.histoire.includes(lettreDe[k]) && lettreDe[k] !== G.avantFin);
  // objets de l'histoire
  for (const [lettre, ou, n] of G.placer){
    for (let q = 0; q < (n || 1); q++){
      const k = ou === '*' ? pioche(r, ordinairesListe().filter(x => zone[x] <= 1).length ? ordinairesListe().filter(x => zone[x] <= 1) : ordre) : salleDe(ou);
      if (k === undefined || isNaN(k)) continue;
      const def = base.objets[lettre] || {};
      poser(lettre, k, def.type === 'monstre');
    }
  }
  // lettres d'objets libres
  const dispo = '0123456789ADFJLQUWY!$%&*?^<>{}|;'.split('').filter(c => !base.objets[c] && !G.placer.some(p => p[0] === c));
  const nouvelle = () => dispo.shift();

  // salles ordinaires : nom, description, contenu
  const POOL = G0.sallesPool || SALLES_THEME[G.theme];
  const pool = melange(r, POOL);
  const butins = G.butins.map(b => { const l = nouvelle(); objetsDef[l] = {type:'coffre', butin:b, texte: texteButin(b)}; return l; });
  const monstres = G.monstres.map((rc, i) => rc);
  let piegeL = base.objets.T ? 'T' : null;
  for (const k of ordre){
    const l = lettreDe[k];
    if (bSalles[l]) continue;
    const modele = pool.length ? pool.shift() : pioche(r, POOL);
    sallesDef[l] = {n: modele.n, d: modele.d, deco: modele.deco};
    if (k === depart || sallesEnigme.has(k)) continue;
    const jet = r();
    if (jet < (E ? .58 : .45)){
      const m = nouvelle(); if (!m) continue;
      const rc = pioche(r, monstres), enc = D.RENCONTRES[rc], e0 = D.ENNEMIS[enc.ennemis[0][0]];
      objetsDef[m] = {type:'monstre', nom: e0.n + (enc.ennemis.length > 1 ? 's' : ''), img: e0.img, rencontre: rc, groupe:true};
      for (let q = 0; q < Math.min(3, enc.ennemis.length); q++) poser(m, k, true);
      if (r() < .5) poser(pioche(r, butins), k);
    } else if (jet < .75){
      poser(pioche(r, butins), k);
      if (piegeL && r() < .5) poser(piegeL, k);
    } else if (jet < .88 && piegeL){
      poser(piegeL, k); poser(piegeL, k);
    }
  }
  // salles secrètes bonus
  secretes.slice(G.secretes.length).forEach(k => {
    const l = lettreDe[k], m = G0.secretePool || SECRETES_THEME[G.theme];
    sallesDef[l] = {n: m.n, d: m.d, deco: m.deco, secrete:true};
    const b = nouvelle(); objetsDef[b] = {type:'coffre', butin: G.bonusButin, texte: 'Une salle que personne n\'a ouverte depuis des siècles. ' + texteButin(G.bonusButin)};
    poser(b, k);
  });

  // 9 bis. Étage : l'entrée, le gardien de l'escalier, l'escalier
  if (E){
    const ld = lettreDe[depart], lf = lettreDe[fin], nE = G0.etages + 1;
    sallesDef[ld] = {n: E === 1 ? 'Le bas des marches' : 'Le palier', d: E === 1 ? `Vous voici dans ${base.titre.charAt(0).toLowerCase() + base.titre.slice(1)}. Le chemin vers le fond est encore long : ${nE - E} niveau${nE - E > 1 ? 'x' : ''} plus bas.` : 'Le bas de l\'escalier. L\'air est plus lourd qu\'au-dessus.', deco: []};
    sallesDef[lf] = {n:'L\'escalier gardé', d:'Un escalier s\'enfonce dans le noir. On entend respirer en dessous.', deco:['colonne','colonne']};
    if (E === 1 && base.objets.X && base.objets.X.type === 'sortie') poser('X', depart);
    const gm = nouvelle(), gk = gardienEtage(G0, E), ge = D.ENNEMIS[D.RENCONTRES[gk].ennemis[0][0]];
    objetsDef[gm] = {type:'monstre', nom: 'Les gardiens de l\'escalier', img: ge.img, rencontre: gk, groupe:true};
    for (let q = 0; q < 3; q++) poser(gm, fin, true);
    const es = nouvelle(); objetsDef[es] = {type:'sortie', descendre:true, base: bid, etage: E, nom:'L\'escalier'};
    poser(es, fin);
    const bt = nouvelle(); objetsDef[bt] = {type:'coffre', butin: G0.bonusButin, texte: 'Le trésor des gardiens. ' + texteButin(G0.bonusButin)};
    poser(bt, fin);
  }

  // 9 ter. Un livre oublié dans une salle (à lire dans Carnet > Bibliothèque)
  if (window.Lore && window.Lore.livreDonjon){
    const lid = window.Lore.livreDonjon(G.theme, r() * .999 + E * .37 % 1);
    const cand = ordinairesListe();
    if (lid && cand.length){
      const lk = nouvelle();
      objetsDef[lk] = {type:'coffre', image:'livre', nom:'Un livre', livre: lid,
        fx: S => { if (!window.Lore.donner(S, lid)) J().argent(5); }};
      poser(lk, cand[Math.floor(r() * cand.length)]);
    }
  }

  // 10. Énigmes
  const types = melange(r, ['leviers', 'statues', 'devinette', 'sceau']);
  enigmesPos.forEach((e, i) => {
    const salle = e.salle, q0 = rect[salle];
    let type = types[i % types.length];
    if (type === 'statues' && (q0.x2 - q0.x1 - 1) * (q0.y2 - q0.y1 - 1) < 9) type = types.find(t => t !== 'statues' && !enigmesPos.some(x => x.type === t)) || 'devinette';
    const eid = 'enigme_' + String(id).replace('~', '_n') + '_' + i;
    const fait = S => !!S.drap[eid];
    if (type === 'leviers'){
      const ordreS = melange(r, SYMBOLES);
      const solution = ordreS.map(s => s.k);
      SYMBOLES.forEach(s => {
        const l = nouvelle(); objetsDef[l] = {type:'levier', enigme:eid, symbole:s.k, glyphe:s.g, nom:'Levier de ' + s.n, solution, unique:false};
        poser(l, salle);
      });
      // l'indice est gravé dans une autre salle de la même zone
      const zs = ordre.filter(k => zone[k] === zone[salle] && k !== salle && k !== fin);
      const ki = zs.length ? pioche(r, zs) : salle;
      const li = nouvelle(); objetsDef[li] = {type:'evenement', unique:false, image:'stele', nom:'Une stèle gravée',
        texte: `Une stèle gravée : « Que s'éveille d'abord ${ordreS[0].p}, puis ${ordreS[1].p}, et enfin ${ordreS[2].p}. »`};
      poser(li, ki);
      e.message = 'La porte ne bouge pas. Trois leviers gravés de symboles attendent dans la salle : la Lune, le Soleil, l\'Étoile.';
    } else if (type === 'statues'){
      const l = nouvelle(); objetsDef[l] = {type:'statue', enigme:eid, nom:'Un veilleur de pierre', porte:e.porte};
      for (let q = 0; q < 3; q++) poser(l, salle, false, true);
      const li = nouvelle(); objetsDef[li] = {type:'evenement', unique:false, image:'stele', nom:'Une inscription', texte:'Sur le linteau, une inscription : « Les veilleurs regardent la porte qu\'ils gardent. Tournez-les, et elle s\'ouvrira. »'};
      poser(li, salle);
      e.message = 'La porte est scellée. Trois statues de veilleurs, dans la salle, regardent ailleurs.';
    } else if (type === 'devinette'){
      const dv = pioche(r, DEVINETTES);
      const l = nouvelle(); objetsDef[l] = {type:'enigme', enigme:eid, nom:'La stèle à la devinette', devinette:dv};
      poser(l, salle);
      e.message = 'La porte est scellée. Une stèle, dans la salle, pose une question.';
    } else {
      const zs = ordre.filter(k => zone[k] === zone[salle] && k !== fin);
      const l = nouvelle(); objetsDef[l] = {type:'coffre', fragment:eid, nom:'Un fragment de sceau', texte:'Vous trouvez un fragment de sceau de pierre gravée.'};
      for (let q = 0; q < 3; q++) poser(l, pioche(r, zs));
      e.message = S => `Au centre de la porte, un sceau de pierre brisé. Il en manque des morceaux (${S.drap[eid + '_n'] || 0} sur 3 retrouvés).`;
      e.cond = S => (S.drap[eid + '_n'] || 0) >= 3;
    }
    e.eid = eid; e.type = type;
  });

  // 11. Lave décorative dans certaines salles
  const lave = [];
  (G.lave || []).forEach(l => {
    const k = salleDe(l); if (isNaN(k)) return; const q = rect[k];
    if (q.x2 - q.x1 < 4 || q.y2 - q.y1 < 3) return;
    const x1 = q.x1 + 1 + entre(r, 0, 1), y1 = q.y1 + 1, x2 = Math.min(q.x2 - 1, x1 + entre(r, 1, 2)), y2 = Math.min(q.y2 - 1, y1 + 1);
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (!libre(x, y)) return;
    lave.push([x1, y1, x2, y2]); for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) occupe.add(x + ',' + y);
  });

  // 12. La carte
  const W = C * SW + 2, Hh = R * SH + 2;
  const salles = [...pris].map(k => [lettreDe[k], rect[k].x1, rect[k].y1, rect[k].x2, rect[k].y2]);
  const carte = window.Explo.construire({w: W, h: Hh, salles, couloirs, lave, portes, secrets, objets: objetsCarte, depart: departCell});

  // verrous : la porte de la salle finale + les portes d'énigme
  const vBase = E ? null : (base.verrous || [])[G.verrouFin || 0];
  const verrousDef = [];
  if (vBase && verrous[0]) verrousDef.push([verrous[0][0], verrous[0][1], vBase[2], vBase[3]]);
  enigmesPos.forEach(e => verrousDef.push([e.porte[0], e.porte[1], e.cond || (S => !!S.drap[e.eid]), e.message, e.eid]));

  const def = Object.create(base);
  def.carte = carte;
  def.theme = G.theme;
  def.imgEnigme = IMG_ENIGME[bid] || {cave:'lieux/caves_entree', crypte:'lieux/catacombes', forge:'lieux/forge_engloutie', puits:'lieux/puits_des_ailes'}[G.theme];
  def.genere = true;
  def.objets = Object.assign({}, base.objets, objetsDef);
  def.salles = Object.assign({}, sallesDef, bSalles);
  if (E){ def.titre = `${G0.nomEtage || NOMS_ETAGE[G.theme] || base.titre} · niveau ${E}`; def.etage = E; def.commentaire = null; }
  def.verrous = verrousDef;
  def.enigmes = enigmesPos;
  return def;
}
function texteButin(b){
  const p = [];
  if (b.or) p.push(`${b.or} couronnes`);
  if (b.potion) p.push(b.potion > 1 ? `${b.potion} potions` : 'une potion');
  if (b.ecaille) p.push(b.ecaille > 1 ? `${b.ecaille} fragments d'écaille` : 'un fragment d\'écaille');
  const NOMS = {antidote:'un antidote', onguent:'un onguent', sels:'des sels', elixir:'un élixir de Souffle', grande_potion:'une grande potion', panacee:'une panacée'};
  Object.keys(D.OBJETS_COMBAT || NOMS).filter(k => k !== 'potion').forEach(k => { if (b[k]) p.push(NOMS[k] || (D.OBJETS_COMBAT[k].n.toLowerCase())); });
  if (b.equip && D.EQUIP) [].concat(b.equip).forEach(e => { if (D.EQUIP[e]) p.push(`<b>${D.EQUIP[e].n}</b>`); });
  return p.length ? 'Vous trouvez ' + p.join(', ') + '.' : 'Vide.';
}

/* ---------- Scène de devinette ---------- */
D.SCENES._enigme = {
  img: S => (S.tmp && S.tmp.img) || 'lieux/catacombes',
  titre: 'La stèle',
  texte: (S, T) => S.tmp ? T.P(`Une stèle de pierre, au milieu de la salle. Les lettres sont creusées profond :`, `<i>« ${S.tmp.q} »</i>`, `En dessous, trois mots gravés, chacun sur une pierre qu'on peut enfoncer.`) : '',
  choix: S => S.tmp ? S.tmp.r.map((t, i) => ({l: t, fx: S2 => {
    const ok = i === S2.tmp.b;
    if (ok){ S2.drap[S2.tmp.eid] = true; J().gagneXp(25); J()._int.toast('La pierre s\'enfonce. Un grondement : quelque part, une porte se déverrouille.'); window.Explo.marquerFaitId(S2.tmp.oid); }
    else { J().blesse(5); J()._int.toast('Mauvaise réponse. Une décharge brûlante traverse la pierre.'); }
  }, plateau:true})).concat([{l:'Laisser la stèle', plateau:true}]) : [{l:'Continuer', plateau:true}]
};

// les rencontres des étages existent dès le chargement (utile pour reprendre une partie en plein combat)
function preparerEtages(){ for (const id in GABARITS){ const G = GABARITS[id]; for (let E = 1; E <= (G.etages || 0); E++){ G.monstres.forEach(rc => rencontreEtage(rc, E)); gardienEtage(G, E); } } }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preparerEtages); else setTimeout(preparerEtages, 0);

function ajouter(id, G, imgEnigme){
  GABARITS[id] = G;
  if (imgEnigme) IMG_ENIGME[id] = imgEnigme;
  for (let E = 1; E <= (G.etages || 0); E++){ G.monstres.forEach(rc => rencontreEtage(rc, E)); gardienEtage(G, E); }
}
window.Donjons = {
  ajouter,
  gabarit: id => GABARITS[String(id).split('~')[0]],
  etages: id => (GABARITS[id] || {}).etages || 0,
  generer, alea
};
})();
