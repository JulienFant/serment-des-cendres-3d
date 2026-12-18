/* ==========================================================
   LE SERMENT DES CENDRES — les compagnons grandissent
   · Arbre de compétences pour chaque allié (deux voies + un Éveil)
   · Caractéristiques des alliés (points à chaque niveau, comme le héros)
   · Équipement : armes des alliés, talismans pour tous, nouveaux remèdes
   · Écran « Progression » à onglets : le héros et chaque compagnon
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const J = () => window.Jeu;
const I = () => window.Jeu._int;

/* ---------------- Nouvelles techniques ---------------- */
Object.assign(D.TECHNIQUES, {
  // Dorran
  charge_capitaine: {n:'Charge du capitaine', cout:4, cible:'ennemi', puiss:6, etourdit:1, chanceEtourdi:.4, d:'Une charge épaule en avant. Peut étourdir.'},
  ralliement:       {n:'Cri de ralliement',  cout:5, cible:'allies', soin:10, guerit:['peur','sommeil'], d:'Soigne l\'équipe et chasse la peur.'},
  derniere_ligne:   {n:'La dernière ligne',  cout:6, cible:'ennemi', puiss:12, executeur:10, d:'Le coup qu\'on garde pour la fin. Dévastateur sur un ennemi blessé.'},
  parade_dorran:    {n:'Parade',             cout:3, cible:'soi', buff:'egide', soin:8, d:'Se met à couvert et reprend son souffle.'},
  coup_garde:       {n:'Coup de garde',      cout:4, cible:'ennemi', puiss:4, etourdit:1, chanceEtourdi:.7, d:'Le pommeau entre les yeux. Étourdit souvent.'},
  mur_vivant:       {n:'Mur vivant',         cout:6, cible:'allies', buff:'egide', soin:12, d:'Toute l\'équipe derrière son bouclier : soins et Égide.'},
  banniere_garde:   {n:'Bannière de la Garde', cout:7, cible:'allies', soin:16, buff:'force', eveil:true, d:'Éveil. La bannière de sa vieille patrouille : soins et Force pour toute l\'équipe.'},
  // Néris
  annotation:       {n:'Note en marge',      cout:3, cible:'ennemi', fixe:4, inflige:['silence', .65], d:'Une correction cinglante. Peut réduire au silence.'},
  lumiere_vive:     {n:'Lumière vive',       cout:5, cible:'ennemi', fixe:14, el:'lumiere', etourdit:1, chanceEtourdi:.3, d:'Lumière concentrée. Peut étourdir.'},
  lumiere_anciens:  {n:'Lumière des anciens',cout:7, cible:'tous', fixe:12, el:'lumiere', d:'Une page qui brûle d\'une lumière très vieille. Touche tous les ennemis.'},
  memoire_vive:     {n:'Mémoire vive',       cout:7, cible:'allies', soin:18, guerit:['poison','saignement','brulure','gel','peur','sommeil','silence','etourdi'], buff:'hate', eveil:true, d:'Éveil. Tout lui revient : soigne, guérit et accélère l\'équipe.'},
  // Odo
  casse_croute:     {n:'Casse-croûte',       cout:3, cible:'allie', soin:10, buff:'regen', d:'Un morceau de fromage et un mot gentil. Soigne et régénère.'},
  coup_crosse:      {n:'Coup de crosse',     cout:3, cible:'ennemi', puiss:4, etourdit:1, chanceEtourdi:.5, d:'Un coup de crosse sur le crâne. Peut étourdir.'},
  sermon:           {n:'Sermon soporifique', cout:5, cible:'tous', fixe:3, inflige:['sommeil', .45], d:'Personne ne résiste à un sermon d\'Odo. Peut endormir.'},
  festin:           {n:'Festin',             cout:7, cible:'allies', soin:20, buff:'regen', d:'Odo sort tout ce qu\'il cachait. Gros soins et régénération pour l\'équipe.'},
  soleil_levant:    {n:'Soleil levant',      cout:6, cible:'tous', fixe:10, el:'lumiere', d:'La lumière de l\'Aube sur tous les ennemis.'},
  aube_nouvelle:    {n:'Aube nouvelle',      cout:8, cible:'allies', soin:25, guerit:['poison','saignement','brulure','gel','peur','sommeil','silence','etourdi'], buff:'egide', eveil:true, d:'Éveil. Ce que son vieux maître lui a appris : soigne, guérit et protège l\'équipe.'},
  // Lysa
  tir_cerf:         {n:'Flèche du cerf blanc', cout:6, cible:'ennemi', puiss:11, critSur:true, anim:'fleche', d:'Une flèche qui ne manque jamais. Toujours critique.'},
  pas_feuilles:     {n:'Pas de feuilles',    cout:3, cible:'soi', buff:'hate', d:'Elle se fond dans le décor. Sa barre de temps accélère.'},
  ronces:           {n:'Ronces',             cout:4, cible:'tous', fixe:4, inflige:['saignement', .6], d:'Des ronces jaillissent du sol. Font saigner.'},
  chant_sylve:      {n:'Chant de la Sylve',  cout:6, cible:'allies', soin:12, buff:'regen', d:'Une chanson d\'Ysmérie : soins et régénération pour l\'équipe.'},
  tir_ombrefeuille: {n:'Tir des Ombrefeuille', cout:7, cible:'tous', puiss:6, el:'glace', inflige:['gel', .6], anim:'fleche', eveil:true, d:'Éveil. L\'arc de sa mère : une volée de givre sur tous les ennemis.'},
  // Brann
  trempe:           {n:'Trempe',             cout:3, cible:'soi', soin:12, buff:'egide', d:'Il se trempe comme une lame : soins et Égide.'},
  enclume:          {n:'Coup d\'enclume',    cout:6, cible:'ennemi', puiss:14, etourdit:1, chanceEtourdi:.6, anim:'marteau', d:'Le marteau tombe comme sur l\'enclume. Étourdit souvent.'},
  attiser:          {n:'Attiser',            cout:3, cible:'soi', buffEquipe:'force', d:'Il souffle sur les braises : toute l\'équipe frappe plus fort.'},
  metal_rouge:      {n:'Métal rouge',        cout:4, cible:'ennemi', fixe:10, el:'feu', inflige:['brulure', .6], anim:'marteau', d:'Un marteau chauffé au rouge. Brûle.'},
  pluie_scories:    {n:'Pluie de scories',   cout:5, cible:'tous', fixe:7, el:'feu', inflige:['brulure', .35], d:'Des scories brûlantes sur tous les ennemis.'},
  coeur_forge:      {n:'Cœur de forge',      cout:7, cible:'tous', fixe:13, el:'feu', d:'Toute la chaleur d\'une forge, d\'un coup.'},
  frappe_etoile:    {n:'Frappe de l\'étoile',cout:8, cible:'ennemi', puiss:18, el:'lumiere', etourdit:1, chanceEtourdi:.5, anim:'marteau', eveil:true, d:'Éveil. Le marteau en fer-étoile, forgé pour Kell : un coup de lumière.'},
  // Braise
  crachat:          {n:'Crachat de braise',  cout:2, cible:'ennemi', fixe:8, el:'feu', d:'Une petite boule de feu, très fière d\'elle.'},
  flammeches:       {n:'Pluie de flammèches',cout:4, cible:'tous', fixe:5, el:'feu', inflige:['brulure', .4], d:'Des flammèches sur tous les ennemis. Brûlent.'},
  gerbe:            {n:'Gerbe ardente',      cout:5, cible:'ennemi', fixe:15, el:'feu', d:'Un jet de feu concentré.'},
  brasier:          {n:'Brasier',            cout:7, cible:'tous', fixe:13, el:'feu', inflige:['brulure', .5], d:'Braise devient un brasier. Tous les ennemis brûlent.'},
  blottir:          {n:'Se blottir',         cout:3, cible:'allie', soin:10, buff:'egide', d:'Elle se blottit contre un allié : chaleur et protection.'},
  chaleur_nid:      {n:'Chaleur du nid',     cout:4, cible:'allies', soin:8, d:'Une chaleur douce pour toute l\'équipe.'},
  ecailles:         {n:'Écailles dressées',  cout:4, cible:'soi', buffEquipe:'egide', d:'Elle hérisse ses écailles : toute l\'équipe encaisse moins.'},
  cri_dragon:       {n:'Cri du dragon',      cout:5, cible:'tous', fixe:6, inflige:['peur', .7], d:'Un vrai cri de dragon. Petit, mais vrai. Fait peur.'},
  souffle_ancestral:{n:'Souffle ancestral',  cout:8, cible:'tous', fixe:18, el:'feu', inflige:['brulure', .6], eveil:true, d:'Éveil. Le feu des Grands Dragons, enfin. Tous les ennemis brûlent.'}
});

/* ---------------- Arbres des compagnons ---------------- */
D.ARBRES_ALLIES = {
  dorran: {voies:[
    {n:'Voie du Capitaine', d:'Mener les hommes, frapper au bon moment.', p:[['ordre_dorran',2],['charge_capitaine',4],['ralliement',6],['derniere_ligne',9]]},
    {n:'Voie du Bouclier',  d:'Tenir la ligne, quoi qu\'il arrive.',      p:[['rempart_fer',2],['parade_dorran',4],['coup_garde',6],['mur_vivant',9]]}],
    eveil:'banniere_garde'},
  neris: {voies:[
    {n:'Voie des Lumières', d:'La lumière des vieux livres.',            p:[['archives',2],['eclair',4],['lumiere_vive',6],['lumiere_anciens',9]]},
    {n:'Voie des Index',    d:'Soigner, classer, corriger.',             p:[['annotation',2],['celerite',4],['purification',6],['relever',9]]}],
    eveil:'memoire_vive'},
  odo: {voies:[
    {n:'Voie de l\'Aube',     d:'La lumière d\'en haut. Ou d\'en bas.',  p:[['purifier_odo',2],['benediction',4],['soleil_levant',6],['relever',9]]},
    {n:'Voie du Réfectoire',  d:'On se bat mieux le ventre plein.',     p:[['casse_croute',2],['coup_crosse',4],['sermon',6],['festin',9]]}],
    eveil:'aube_nouvelle'},
  lysa: {voies:[
    {n:'Voie de l\'Arc',   d:'Une flèche, une cible.',                  p:[['fleche_glace',2],['volee',4],['tir_sommeil',6],['tir_cerf',9]]},
    {n:'Voie de la Sylve', d:'La forêt se bat avec elle.',              p:[['pas_feuilles',2],['ronces',4],['fleche_poison',6],['chant_sylve',9]]}],
    eveil:'tir_ombrefeuille'},
  brann: {voies:[
    {n:'Voie de l\'Enclume', d:'Encaisser, puis frapper.',              p:[['rempart_fer',2],['trempe',4],['seisme_brann',6],['enclume',9]]},
    {n:'Voie du Foyer',      d:'Le feu de la forge, partout.',           p:[['attiser',2],['metal_rouge',4],['pluie_scories',6],['coeur_forge',9]]}],
    eveil:'frappe_etoile'},
  braise: {voies:[
    {n:'Voie du Feu', d:'Elle est petite. Son feu, non.',               p:[['crachat',2],['flammeches',4],['gerbe',6],['brasier',9]]},
    {n:'Voie du Nid', d:'Protéger ceux qu\'elle a choisis.',            p:[['blottir',2],['chaleur_nid',4],['ecailles',6],['cri_dragon',9]]}],
    eveil:'souffle_ancestral'}
};
const STATS_A = {VIG:['Vigueur','+6 PV, un peu de défense'], PUI:['Puissance','+1 attaque'], VIV:['Vivacité','Barre de temps plus rapide, coups critiques'], ESP:['Esprit','+2 Souffle, sorts et soins plus forts']};

/* ---------------- Équipement ---------------- */
// type : arme (propre à un compagnon) ou talisman (pour tout le monde)
D.EQUIP = {
  // armes de Dorran
  epee_garde:      {n:'Épée de la Garde Blanche', type:'arme', pour:'dorran', atk:2, d:'L\'épée réglementaire de la Garde d\'Orvane, bien équilibrée.'},
  epee_corbeau:    {n:'Épée des Corbeaux', type:'arme', pour:'dorran', atk:3, crit:.05, d:'Prise aux déserteurs du Col. La garde est taillée en bec de corbeau.'},
  lame_aube_perdue:{n:'Lame de l\'Aube Perdue', type:'arme', pour:'dorran', atk:4, el:'lumiere', d:'Une épée de chevalier-prêtre. Elle luit faiblement dans le noir. Élément lumière.'},
  // Néris
  plume_fer:       {n:'Plume de fer', type:'arme', pour:'neris', esp:1, atk:1, d:'Une plume d\'archiviste en fer forgé. Elle écrit, elle pique.'},
  grimoire_brume:  {n:'Grimoire de Brumecombe', type:'arme', pour:'neris', esp:2, ps:4, d:'Un grimoire de copiste, plein de lumières recopiées.'},
  index_aldwen:    {n:'L\'Index d\'Aldwen', type:'arme', pour:'neris', esp:3, ps:6, d:'La liste de tout ce que le Silence a effacé. Elle pèse lourd.'},
  // Odo
  crosse_frene:    {n:'Crosse de frêne', type:'arme', pour:'odo', atk:1, pv:6, d:'Une crosse de pèlerin, solide et rassurante.'},
  masse_cloches:   {n:'Masse des Cloches', type:'arme', pour:'odo', atk:2, esp:1, d:'Fondue dans le bronze d\'une cloche fêlée de Brumecombe.'},
  crosse_aube:     {n:'Crosse de l\'Aube', type:'arme', pour:'odo', atk:3, esp:2, el:'lumiere', d:'La crosse du vieux maître d\'Odo. Élément lumière.'},
  // Lysa
  arc_saule:       {n:'Arc de saule', type:'arme', pour:'lysa', atk:2, agi:1, d:'Léger et nerveux, taillé au Gué-aux-Saules.'},
  arc_maree:       {n:'Arc des Marées', type:'arme', pour:'lysa', atk:3, el:'glace', d:'Une corde en boyau de requin et un bois blanchi par le sel. Élément glace.'},
  arc_ombrefeuille:{n:'Arc des Ombrefeuille', type:'arme', pour:'lysa', atk:5, crit:.08, d:'L\'arc de sa mère. Il a attendu dix ans dans une tour noyée.'},
  // Brann
  marteau_grisemine:{n:'Marteau de Grisemine', type:'arme', pour:'brann', atk:3, d:'Un marteau de mineur rééquilibré par Brann lui-même.'},
  marteau_maree:   {n:'Marteau des Récifs', type:'arme', pour:'brann', atk:4, pv:6, d:'Un marteau d\'ancre, lourd comme un remords.'},
  marteau_etoile:  {n:'Marteau en fer-étoile', type:'arme', pour:'brann', atk:6, el:'lumiere', d:'Le fer tombé du ciel des Pierres d\'Aldwen. Élément lumière.'},
  // Braise
  collier_ecailles:{n:'Collier d\'écailles', type:'arme', pour:'braise', def:1, pv:6, d:'Un collier tressé d\'écailles de mue. Elle le porte avec fierté.'},
  griffes_obsidienne:{n:'Griffes d\'obsidienne', type:'arme', pour:'braise', atk:3, d:'Des griffes de verre noir, polies par les mineurs de Grisemine.'},
  coeur_volcan:    {n:'Cœur de volcan', type:'arme', pour:'braise', atk:2, esp:2, el:'feu', d:'Une pierre chaude qu\'elle couve comme un œuf. Élément feu.'},
  // Talismans
  amulette_saule:  {n:'Amulette de saule', type:'talisman', pv:8, d:'Une amulette de passeur. Elle n\'a jamais laissé personne se noyer.'},
  anneau_corbeau:  {n:'Anneau du Corbeau', type:'talisman', crit:.06, d:'L\'anneau du chef des déserteurs. Il voit les défauts des armures.'},
  pendentif_maree: {n:'Pendentif de la Marée', type:'talisman', ps:4, d:'Un coquillage qui chante quand on respire.'},
  broche_lys:      {n:'Broche au lys', type:'talisman', def:1, pv:4, d:'Une broche de la Garde Blanche. Elle tient chaud.'},
  plume_vent:      {n:'Plume de vent', type:'talisman', agi:1, d:'Une plume grise des Pierres d\'Aldwen. Elle ne retombe jamais tout à fait.'},
  oeil_aldwen:     {n:'Œil d\'Aldwen', type:'talisman', esp:1, crit:.04, d:'Une pierre percée. Par le trou, on voit ce que les autres oublient.'},
  sceau_copiste:   {n:'Sceau du copiste', type:'talisman', esp:1, ps:3, d:'Le sceau de cire d\'un copiste de Brumecombe.'},
  dent_scorie:     {n:'Dent de scorie', type:'talisman', atk:1, d:'Une dent de lave refroidie. Elle mord encore.'},
  cloche_argent:   {n:'Clochette d\'argent', type:'talisman', pv:6, esp:1, d:'Une clochette de Brumecombe. Elle tinte quand le danger approche.'},
  medaille_garde:  {n:'Médaille de la Garde', type:'talisman', atk:1, def:1, d:'Pour trente ans de service. Celle d\'un autre que Dorran.'}
};
Object.assign(D.OBJETS_COMBAT, {
  tonique:  {n:'Tonique du Gué',  d:'Rend 25 PV et 5 de Souffle.', soin:25, souffle:5},
  eau_aube: {n:'Eau de l\'Aube',  d:'Guérit toutes les altérations et rend 10 PV.', soin:10, guerit:['poison','saignement','brulure','gel','peur','sommeil','silence','etourdi']}
});

/* ---------------- État ---------------- */
function etatC(S, k){
  S.compagnons = S.compagnons || {};
  if (!S.compagnons[k]){
    // anciennes parties : ce que l'allié avait appris tout seul reste acquis
    const deja = ((D.POUVOIRS_ALLIES || {})[k] || []).filter(([t, n]) => (S.niv || 1) >= n).map(([t]) => t);
    S.compagnons[k] = {stats:{VIG:0, PUI:0, VIV:0, ESP:0}, pouvoirs:deja};
  }
  return S.compagnons[k];
}
function sac(S){ S.sac = S.sac || {}; S.equip = S.equip || {}; return S.sac; }
function equipDe(S, k){ sac(S); return S.equip[k] = S.equip[k] || {}; }
function ptsStats(S, k){ const c = etatC(S, k), dep = Object.values(c.stats).reduce((a, b) => a + b, 0); return Math.max(0, ((S.niv || 1) - 1) * 2 - dep); }
function ptsPouvoir(S, k){ const c = etatC(S, k); return Math.max(0, ((S.niv || 1) - 1) - c.pouvoirs.length); }
function recrutes(S){ return [...(S.equipe || []), ...(S.reserve || [])].filter(k => D.ALLIES[k] && D.ARBRES_ALLIES[k]); }
function aPrendre(S){
  S = S || J().S; if (!S) return 0;
  return (S.pointsStats || 0) + (S.pointsPouvoir || 0) + recrutes(S).reduce((n, k) => n + ptsStats(S, k) + ptsPouvoir(S, k), 0);
}
function bonus(k){
  const S = J() && J().S; if (!S) return {};
  const e = equipDe(S, k), b = {};
  [e.arme, e.talisman].filter(Boolean).forEach(id => { const q = D.EQUIP[id]; if (!q) return; ['pv','ps','atk','def','agi','esp','crit'].forEach(c => { if (q[c]) b[c] = (b[c] || 0) + q[c]; }); });
  if (k !== 'heros' && S.compagnons && S.compagnons[k]){
    const st = S.compagnons[k].stats;
    b.pv = (b.pv || 0) + st.VIG * 6; b.def = (b.def || 0) + Math.floor(st.VIG / 2);
    b.atk = (b.atk || 0) + st.PUI; b.agi = (b.agi || 0) + Math.floor(st.VIV / 2); b.crit = (b.crit || 0) + st.VIV * .02;
    b.ps = (b.ps || 0) + st.ESP * 2; b.esp = (b.esp || 0) + st.ESP;
    if (S.drap['eveil_' + k]){ b.pv += 10; b.atk += 1; b.ps = (b.ps || 0) + 3; }
  }
  return b;
}
const esp = k => 2 + (bonus(k).esp || 0);
const crit = k => .06 + (bonus(k).crit || 0);
function element(k){ const S = J().S, e = equipDe(S, k); return (e.arme && D.EQUIP[e.arme] && D.EQUIP[e.arme].el) || null; }

/* Les alliés grandissent comme le héros : +5 PV, +1 Souffle, +1 attaque par niveau, plus leurs points et leur équipement */
function grandir(k){
  const al = D.ALLIES[k]; if (!al || al._grandit2) return;
  const origine = {pvMax:al.pvMax, psMax:al.psMax, atk:al.atk, def:al.def, agi:al.agi};
  ['pvMax','psMax','atk','def','agi'].forEach(c => {
    Object.defineProperty(al, c, {configurable:true, enumerable:true, get(){
      const S = J() && J().S, b = S ? Math.max(0, (S.niv || 1) - 1) : 0;
      const v = BRUT[k] ? BRUT[k][c]() : origine[c];
      const bo = S ? bonus(k) : {};
      if (c === 'pvMax') return v + b * 5 + (bo.pv || 0);
      if (c === 'psMax') return v + b + (bo.ps || 0);
      if (c === 'atk') return v + b + (bo.atk || 0);
      if (c === 'def') return v + Math.floor(b / 2) + (bo.def || 0);
      return v + (bo.agi || 0);
    }});
  });
  al._grandit2 = true;
}
// valeurs d'origine des alliés (Braise change de taille quand elle grandit)
const BRUT = {
  dorran: {pvMax:() => 34, psMax:() => 8, atk:() => 6, def:() => 4, agi:() => 2},
  neris:  {pvMax:() => 22, psMax:() => 12, atk:() => 3, def:() => 2, agi:() => 3},
  odo:    {pvMax:() => 30, psMax:() => 14, atk:() => 4, def:() => 3, agi:() => 2},
  lysa:   {pvMax:() => 26, psMax:() => 10, atk:() => 6, def:() => 2, agi:() => 5},
  brann:  {pvMax:() => 42, psMax:() => 8, atk:() => 7, def:() => 5, agi:() => 1},
  braise: {pvMax:() => { const S = J().S; return S && S.drap.braise_grand ? 46 : 20; }, psMax:() => { const S = J().S; return S && S.drap.braise_grand ? 14 : 8; },
           atk:() => { const S = J().S; return S && S.drap.braise_grand ? 10 : 5; }, def:() => 3, agi:() => 5}
};
Object.keys(D.ALLIES).forEach(grandir);

/* Techniques d'un compagnon : ses techniques de base, ce qu'il a appris, et son Éveil */
function techsAllie(k){
  const S = J().S, al = D.ALLIES[k], c = etatC(S, k), arb = D.ARBRES_ALLIES[k];
  const l = al.tech.slice();
  c.pouvoirs.forEach(t => { if (D.TECHNIQUES[t] && !l.includes(t)) l.push(t); });
  if (arb && S.drap['eveil_' + k] && !l.includes(arb.eveil)) l.push(arb.eveil);
  return l;
}

/* ---------------- Sac et équipement ---------------- */
function donner(id, n){
  const S = J().S, q = D.EQUIP[id]; if (!q) return;
  const s = sac(S); s[id] = (s[id] || 0) + (n || 1);
  J().toast(`Équipement : <b>${q.n}</b>${q.pour ? ` (pour ${D.ALLIES[q.pour] ? D.ALLIES[q.pour].court : q.pour})` : ''}`);
  if (window.Sons) window.Sons.jouer('coffre');
}
function possede(S, id){ return (sac(S)[id] || 0) > 0 || Object.values(S.equip || {}).some(e => e.arme === id || e.talisman === id); }
function libres(S, id){ const total = sac(S)[id] || 0; const portes = Object.values(S.equip || {}).filter(e => e.arme === id || e.talisman === id).length; return total - portes; }
function equiper(k, slot, id){
  const S = J().S, e = equipDe(S, k);
  if (id && libres(S, id) <= 0 && e[slot] !== id) return;
  e[slot] = id || null;
  if (k === 'heros'){ const d = J().derive(); S.pv = Math.min(S.pv, d.pvMax); S.ps = Math.min(S.ps, d.psMax); }
  else if (S.allies[k]){ const al = D.ALLIES[k]; S.allies[k].pv = Math.min(S.allies[k].pv, al.pvMax); S.allies[k].ps = Math.min(S.allies[k].ps, al.psMax); }
  I().sauver(); I().majHud(); ecran(k);
}
function texteBonus(q){
  const p = [];
  if (q.atk) p.push(`Attaque +${q.atk}`); if (q.def) p.push(`Défense +${q.def}`); if (q.pv) p.push(`PV +${q.pv}`); if (q.ps) p.push(`Souffle +${q.ps}`);
  if (q.agi) p.push(`Vitesse +${q.agi}`); if (q.esp) p.push(`Esprit +${q.esp}`); if (q.crit) p.push(`Critiques +${Math.round(q.crit * 100)} %`);
  if (q.el) p.push(`Élément ${({feu:'feu', glace:'glace', lumiere:'lumière'})[q.el] || q.el}`);
  return p.join(' · ');
}

/* ---------------- Écran de progression à onglets ---------------- */
let onglet = 'heros', choixSlot = null;
const STATN = {FOR:'Force', AGI:'Agilité', ESP:'Esprit', CHA:'Charisme', PER:'Perception'};
const STATD = {FOR:'Points de vie, coups de mêlée', AGI:'Vitesse de la barre de temps, attaque', ESP:'Souffle, puissance des sorts et des soins', CHA:'Persuasion, prix', PER:'Coups critiques, pièges, indices'};
function carteTech(t, n, deja, ok, action){
  const T = D.TECHNIQUES[t]; if (!T) return '';
  return `<div class="pouvoir ${deja?'appris':''} ${ok?'dispo':''}"><div><b>${T.n}</b> <span class="note">${n ? `niv. ${n} · ` : ''}${T.cout} Souffle</span><br><small>${T.d}</small></div>
    ${deja ? '<span class="ok">Appris</span>' : action ? `<button onclick="${action}" ${ok?'':'disabled'}>Apprendre</button>` : '<span class="note">Quête</span>'}</div>`;
}
function blocEquip(S, k){
  const e = equipDe(S, k);
  const slots = k === 'heros' ? [['talisman','Talisman']] : [['arme','Arme'],['talisman','Talisman']];
  const lignes = slots.map(([slot, nom]) => {
    const q = e[slot] && D.EQUIP[e[slot]];
    return `<div class="pouvoir"><div><b>${nom} :</b> ${q ? `${q.n}<br><small>${texteBonus(q)}</small>` : '<span class="note">rien</span>'}</div>
      <button onclick="Progression._slot('${k}','${slot}')">Changer</button></div>`;
  }).join('');
  let liste = '';
  if (choixSlot && choixSlot[0] === k){
    const slot = choixSlot[1];
    const dispo = Object.keys(sac(S)).filter(id => { const q = D.EQUIP[id]; if (!q || q.type !== slot) return false; if (q.pour && q.pour !== k) return false; return libres(S, id) > 0 || e[slot] === id; });
    liste = `<div class="choix-equip">${dispo.map(id => { const q = D.EQUIP[id];
      return `<button onclick="Progression._equiper('${k}','${slot}','${id}')"><b>${q.n}</b><br><small>${texteBonus(q)}</small></button>`; }).join('') || '<p class="note">Rien à équiper dans le sac pour cet emplacement.</p>'}
      ${e[slot] ? `<button onclick="Progression._equiper('${k}','${slot}','')">Retirer</button>` : ''}</div>`;
  }
  return `<h4>Équipement</h4>${lignes}${liste}`;
}
function ecranHeros(S){
  const voc = D.POUVOIRS[S.vocation], ps = S.pointsStats || 0, pp = S.pointsPouvoir || 0, appris = new Set(S.pouvoirs || []);
  const stats = Object.keys(STATN).map(k => `<div class="prog-stat"><div><b>${STATN[k]}</b><small>${STATD[k]}</small></div><span class="val">${S.stats[k]}</span>
    <button onclick="Progression.monter('${k}')" ${ps > 0 && S.stats[k] < D.STAT_MAX ? '' : 'disabled'} aria-label="Augmenter ${STATN[k]}">+</button></div>`).join('');
  const voies = voc.voies.map(v => `<div class="voie"><h4>${v.n}</h4><p class="note">${v.d}</p>${v.p.map(([t, n], i) => {
      const deja = appris.has(t), prec = i === 0 || appris.has(v.p[i-1][0]);
      return carteTech(t, n, deja, !deja && pp > 0 && S.niv >= n && prec, `Progression.apprendre('${t}')`);
    }).join('')}</div>`).join('');
  return `<p>${ps ? `<b>${ps}</b> point${ps>1?'s':''} de caractéristique à répartir. ` : ''}${pp ? `<b>${pp}</b> pouvoir${pp>1?'s':''} à apprendre.` : ''}${!ps && !pp ? 'Rien à répartir pour le héros.' : ''}</p>
    <div class="prog"><div class="prog-stats">${stats}${blocEquip(S, 'heros')}</div><div class="prog-voies">${voies}</div></div>`;
}
function ecranAllie(S, k){
  const al = D.ALLIES[k], c = etatC(S, k), arb = D.ARBRES_ALLIES[k], ps = ptsStats(S, k), pp = ptsPouvoir(S, k), appris = new Set(c.pouvoirs);
  const stats = Object.keys(STATS_A).map(s => `<div class="prog-stat"><div><b>${STATS_A[s][0]}</b><small>${STATS_A[s][1]}</small></div><span class="val">${c.stats[s]}</span>
    <button onclick="Progression._monterA('${k}','${s}')" ${ps > 0 && c.stats[s] < D.STAT_MAX ? '' : 'disabled'} aria-label="Augmenter ${STATS_A[s][0]}">+</button></div>`).join('');
  const resume = `<p class="note">PV ${al.pvMax} · Souffle ${al.psMax} · Attaque ${al.atk} · Défense ${al.def} · Vitesse ${al.agi}</p>`;
  const voies = arb.voies.map(v => `<div class="voie"><h4>${v.n}</h4><p class="note">${v.d}</p>${v.p.map(([t, n], i) => {
      const deja = appris.has(t) || al.tech.includes(t), prec = i === 0 || appris.has(v.p[i-1][0]) || al.tech.includes(v.p[i-1][0]);
      return carteTech(t, n, deja, !deja && pp > 0 && S.niv >= n && prec, `Progression._apprendreA('${k}','${t}')`);
    }).join('')}</div>`).join('');
  const ev = D.TECHNIQUES[arb.eveil], q = window.Monde && window.Monde.queteEveil ? window.Monde.queteEveil(k) : null;
  const eveil = `<div class="voie eveil"><h4>Éveil</h4><p class="note">${S.drap['eveil_' + k] ? 'Éveillé : PV +10, attaque +1, Souffle +3.' : `Se débloque par une quête personnelle${q ? ` : <b>${q}</b>` : ''}.`}</p>
    ${carteTech(arb.eveil, 0, !!S.drap['eveil_' + k], false, null)}</div>`;
  return `<p>${ps ? `<b>${ps}</b> point${ps>1?'s':''} de caractéristique. ` : ''}${pp ? `<b>${pp}</b> technique${pp>1?'s':''} à apprendre.` : ''}${!ps && !pp ? `Rien à répartir pour ${al.court}.` : ''}
    <button class="petit" onclick="Progression._auto('${k}')" ${ps || pp ? '' : 'disabled'}>Répartir automatiquement</button></p>
    <div class="prog"><div class="prog-stats">${resume}${stats}${blocEquip(S, k)}</div><div class="prog-voies">${voies}${eveil}</div></div>`;
}
function ecran(o){
  const S = J().S;
  if (o) onglet = o;
  const qui = ['heros', ...recrutes(S)];
  if (!qui.includes(onglet)) onglet = 'heros';
  const nb = k => k === 'heros' ? (S.pointsStats || 0) + (S.pointsPouvoir || 0) : ptsStats(S, k) + ptsPouvoir(S, k);
  const tabs = qui.map(k => `<button class="${k === onglet ? 'actif' : ''}" onclick="Progression.ecran('${k}')">${k === 'heros' ? I().esc(S.nom) : D.ALLIES[k].court}${nb(k) ? ' <b>+</b>' : ''}</button>`).join('');
  const corps = onglet === 'heros' ? ecranHeros(S) : ecranAllie(S, onglet);
  I().modale(`<h2>Progression — niveau ${S.niv}</h2>
    <div class="onglets prog-onglets">${tabs}</div>
    ${corps}
    <p class="note">Prochain niveau : ${S.niv < D.SEUILS_NIVEAU.length ? `${D.SEUILS_NIVEAU[S.niv]} XP (vous en avez ${S.xp})` : 'niveau maximum'}. Vos compagnons gagnent des points à chacun de vos niveaux, même en réserve.</p>
    <button class="gros" onclick="Jeu.fermer()">Fermer</button>`);
}
function monter(k){
  const S = J().S; if (!(S.pointsStats > 0) || S.stats[k] >= D.STAT_MAX) return;
  const avant = J().derive(); S.stats[k]++; S.pointsStats--;
  const apres = J().derive(); S.pv += Math.max(0, apres.pvMax - avant.pvMax); S.ps += Math.max(0, apres.psMax - avant.psMax);
  I().sauver(); I().majHud(); ecran();
}
function apprendre(t){
  const S = J().S; if (!(S.pointsPouvoir > 0)) return;
  S.pouvoirs = (S.pouvoirs || []).concat(t); S.pointsPouvoir--;
  J().toast(`Nouveau pouvoir : <b>${D.TECHNIQUES[t].n}</b>`);
  I().sauver(); I().majHud(); ecran();
}
function monterA(k, s){
  const S = J().S, c = etatC(S, k); if (ptsStats(S, k) <= 0 || c.stats[s] >= D.STAT_MAX) return;
  const al = D.ALLIES[k], avPv = al.pvMax, avPs = al.psMax;
  c.stats[s]++;
  if (S.allies[k]){ S.allies[k].pv += Math.max(0, al.pvMax - avPv); S.allies[k].ps += Math.max(0, al.psMax - avPs); }
  I().sauver(); I().majHud(); ecran(k);
}
function apprendreA(k, t){
  const S = J().S, c = etatC(S, k); if (ptsPouvoir(S, k) <= 0 || c.pouvoirs.includes(t)) return;
  c.pouvoirs.push(t);
  J().toast(`${D.ALLIES[k].court} apprend <b>${D.TECHNIQUES[t].n}</b>`);
  I().sauver(); I().majHud(); ecran(k);
}
// répartition automatique : selon le rôle du compagnon
const PROFILS = {dorran:['VIG','PUI','VIG','VIV'], neris:['ESP','VIV','ESP','VIG'], odo:['ESP','VIG','ESP','PUI'], lysa:['VIV','PUI','VIV','ESP'], brann:['PUI','VIG','PUI','VIG'], braise:['ESP','PUI','VIV','VIG']};
function auto(k){
  const S = J().S, c = etatC(S, k), arb = D.ARBRES_ALLIES[k], al = D.ALLIES[k];
  const prof = PROFILS[k] || ['VIG','PUI','VIV','ESP']; let i = 0, garde = 0;
  while (ptsStats(S, k) > 0 && garde++ < 60){ const s = prof[i++ % prof.length]; if (c.stats[s] < D.STAT_MAX){ const avPv = al.pvMax; c.stats[s]++; if (S.allies[k]) S.allies[k].pv += Math.max(0, al.pvMax - avPv); } }
  garde = 0;
  while (ptsPouvoir(S, k) > 0 && garde++ < 20){
    // la technique disponible la moins avancée, en alternant les voies
    const cand = [];
    arb.voies.forEach(v => v.p.forEach(([t, n], idx) => { const deja = c.pouvoirs.includes(t) || al.tech.includes(t), prec = idx === 0 || c.pouvoirs.includes(v.p[idx-1][0]) || al.tech.includes(v.p[idx-1][0]); if (!deja && prec && S.niv >= n) cand.push([n, t]); }));
    if (!cand.length) break;
    cand.sort((a, b) => a[0] - b[0]); c.pouvoirs.push(cand[0][1]);
  }
  I().sauver(); I().majHud(); ecran(k);
}

/* ---------------- Styles ---------------- */
const css = document.createElement('style');
css.textContent = `
.prog-onglets{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}
.prog-onglets button{background:none;border:1px solid var(--encre2);border-radius:18px;padding:3px 14px;font-size:.85em;color:var(--encre)}
.prog-onglets button.actif{background:var(--rouille);color:#fff;border-color:var(--rouille)}
.prog-onglets button b{color:#e0a030}
.prog-stats h4,.voie.eveil h4{margin:14px 0 6px;font-family:var(--titre);font-size:.8em;letter-spacing:.06em;color:var(--rouille)}
.voie.eveil{border-top:1px dashed rgba(143,59,38,.4);margin-top:10px;padding-top:4px}
.choix-equip{display:flex;flex-direction:column;gap:6px;margin:6px 0 10px}
.choix-equip button{text-align:left;font-size:.82em;padding:6px 10px;border-radius:6px;border:1px solid var(--encre2);background:#fbf4e4}
button.petit{font-size:.75em;padding:2px 10px;border-radius:14px;border:1px solid var(--encre2);background:none;margin-left:8px}`;
document.head.appendChild(css);

window.Compagnons = {bonus, esp, crit, element, donner, possede, equiper, techsAllie, etatC, aPrendre, texteBonus, sac};
// Progression : on remplace l'écran et le calcul des techniques des alliés
Object.assign(window.Progression, {ecran, monter, apprendre, aPrendre, techsAllie,
  _monterA: monterA, _apprendreA: apprendreA, _auto: auto,
  _slot(k, slot){ choixSlot = choixSlot && choixSlot[0] === k && choixSlot[1] === slot ? null : [k, slot]; ecran(k); },
  _equiper(k, slot, id){ choixSlot = null; equiper(k, slot, id); }
});
})();
