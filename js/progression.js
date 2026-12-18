/* ==========================================================
   LE SERMENT DES CENDRES — progression
   Points de caractéristiques, pouvoirs à apprendre par vocation,
   alliés qui grandissent avec vous, ennemis à votre niveau.
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const J = () => window.Jeu;

D.SEUILS_NIVEAU = [0, 50, 130, 260, 450, 700, 1000, 1350, 1750, 2200, 2700, 3300];
D.STAT_MAX = 8;
D.POINTS_PAR_NIVEAU = 2;

/* ---------- Nouvelles techniques ---------- */
Object.assign(D.TECHNIQUES, {
  // Lame — Fer
  brise_garde:   {n:'Brise-garde',      cout:3, cible:'ennemi', puiss:4, etourdit:1, chanceEtourdi:.35, d:'Un coup lourd qui peut étourdir.'},
  tourbillon:    {n:'Tourbillon',       cout:5, cible:'tous',   puiss:2, d:'Frappe tous les ennemis.'},
  saignee_lame:  {n:'Entaille profonde',cout:4, cible:'ennemi', puiss:5, inflige:['saignement', .75], d:'Fait saigner la cible.'},
  execution:     {n:'Exécution',        cout:6, cible:'ennemi', puiss:10, executeur:12, d:'Dévastateur sur une cible déjà blessée.'},
  // Lame — Garde
  cri_guerre:    {n:'Cri de guerre',    cout:4, cible:'soi', buffEquipe:'force', d:'Toute l\'équipe frappe plus fort pendant 3 tours.'},
  rempart:       {n:'Rempart',          cout:4, cible:'soi', buffEquipe:'egide', d:'Toute l\'équipe encaisse moins pendant 3 tours.'},
  second_souffle:{n:'Second souffle',   cout:4, cible:'soi', soin:16, buff:'regen', d:'Vous soigne et vous régénère.'},
  lame_ardente:  {n:'Lame ardente',     cout:6, cible:'ennemi', fixe:18, el:'feu', inflige:['brulure', .6], d:'La Lame de Cendre s\'embrase.'},
  // Éclaireur — Arc
  fleche_poison: {n:'Flèche empoisonnée',cout:3, cible:'ennemi', puiss:2, inflige:['poison', .85], anim:'fleche', d:'Empoisonne la cible.'},
  volee:         {n:'Volée',            cout:5, cible:'tous',   puiss:0, anim:'fleche', d:'Une flèche pour chaque ennemi.'},
  tir_sommeil:   {n:'Flèche de pavot',  cout:4, cible:'ennemi', puiss:1, inflige:['sommeil', .65], anim:'fleche', d:'Endort la cible.'},
  tir_parfait:   {n:'Tir parfait',      cout:6, cible:'ennemi', puiss:9, critSur:true, anim:'fleche', d:'Toujours un coup critique.'},
  // Éclaireur — Ombre
  esquive:       {n:'Pas de l\'ombre',  cout:3, cible:'soi', buff:'hate', d:'Votre barre de temps avance plus vite.'},
  piege_givre:   {n:'Piège de givre',   cout:5, cible:'tous', fixe:4, el:'glace', inflige:['gel', .55], d:'Gèle les ennemis.'},
  coup_dos:      {n:'Coup dans le dos', cout:4, cible:'ennemi', puiss:7, inflige:['saignement', .5], d:'Une dague là où ça fait mal.'},
  danse_lames:   {n:'Danse des lames',  cout:6, cible:'ennemi', puiss:0, coups:4, d:'Quatre coups rapides.'},
  // Lettré — Feu et lumière
  eclair:        {n:'Éclair',           cout:3, cible:'ennemi', fixe:8, el:'lumiere', etourdit:1, chanceEtourdi:.3, d:'Lumière. Peut étourdir.'},
  boule_feu:     {n:'Boule de feu',     cout:5, cible:'tous',   fixe:5, el:'feu', inflige:['brulure', .4], d:'Brûle tous les ennemis.'},
  givre:         {n:'Lance de givre',   cout:4, cible:'ennemi', fixe:10, el:'glace', inflige:['gel', .7], d:'Gèle la cible.'},
  nova:          {n:'Nova',             cout:7, cible:'tous',   fixe:14, el:'lumiere', d:'Une explosion de lumière ancienne.'},
  // Lettré — Soin et savoir
  soin:          {n:'Soin',             cout:3, cible:'allie',  soin:16, d:'Soigne un allié.'},
  purification:  {n:'Purification',     cout:3, cible:'allie',  soin:8, guerit:['poison','saignement','brulure','gel','peur','sommeil','silence','etourdi'], d:'Guérit toutes les altérations.'},
  celerite:      {n:'Célérité',         cout:4, cible:'allie',  buff:'hate', d:'Accélère un allié.'},
  relever:       {n:'Relever',          cout:7, cible:'allie',  releve:true, d:'Relève un allié tombé.'},
  // Beau-parleur — Mots
  menace:        {n:'Menace',           cout:3, cible:'ennemi', fixe:3, inflige:['peur', .8], d:'Fait trembler la cible.'},
  berceuse:      {n:'Berceuse',         cout:5, cible:'tous',   inflige:['sommeil', .4], d:'Endort peut-être tous les ennemis.'},
  humiliation:   {n:'Humiliation',      cout:4, cible:'ennemi', fixe:6, inflige:['silence', .8], d:'La cible ne peut plus utiliser de pouvoir.'},
  tirade:        {n:'Tirade',           cout:6, cible:'tous',   fixe:8, inflige:['peur', .7], d:'Tous les ennemis perdent courage.'},
  // Beau-parleur — Lames
  dague_vive:    {n:'Dague vive',       cout:3, cible:'ennemi', puiss:3, inflige:['saignement', .6], d:'Une coupure qui saigne.'},
  encouragement: {n:'Encouragement',    cout:4, cible:'soi', buffEquipe:'force', d:'Toute l\'équipe frappe plus fort.'},
  coup_bas:      {n:'Coup bas',         cout:4, cible:'ennemi', puiss:6, etourdit:1, chanceEtourdi:.5, d:'Peut étourdir.'},
  feinte:        {n:'Feinte mortelle',  cout:6, cible:'ennemi', puiss:13, d:'Un coup imparable.'},
  // Alliés
  fleche_glace:  {n:'Flèche de givre',  cout:4, cible:'ennemi', puiss:3, el:'glace', inflige:['gel', .6], anim:'fleche', d:'Gèle la cible.'},
  rempart_fer:   {n:'Mur de fer',       cout:4, cible:'soi', buffEquipe:'egide', d:'Toute l\'équipe encaisse moins.'},
  benediction:   {n:'Bénédiction',      cout:5, cible:'allies', soin:10, d:'Soigne toute l\'équipe.'},
  purifier_odo:  {n:'Eau bénite',       cout:3, cible:'allie', guerit:['poison','saignement','brulure','gel','peur','sommeil','silence'], d:'Guérit les altérations.'},
  seisme_brann:  {n:'Coup de séisme',   cout:5, cible:'tous', puiss:1, etourdit:1, chanceEtourdi:.3, anim:'marteau', d:'Frappe le sol : tous les ennemis tremblent.'},
  souffle_braise:{n:'Souffle de braise',cout:5, cible:'tous', fixe:9, el:'feu', inflige:['brulure', .5], d:'Le dragonnet crache le feu.'},
  archives:      {n:'Mémoire des archives', cout:4, cible:'allie', soin:8, guerit:['peur','sommeil','silence'], d:'Une citation qui remet les idées en place.'},
  ordre_dorran:  {n:'À moi la garde !', cout:4, cible:'soi', buffEquipe:'force', d:'Toute l\'équipe frappe plus fort.'}
});

/* ---------- Arbres de pouvoirs : deux voies par vocation ---------- */
D.POUVOIRS = {
  lame:      {voies:[{n:'Voie du fer', d:'Frapper plus fort, plus large.', p:[['brise_garde',2],['tourbillon',4],['saignee_lame',6],['execution',9]]},
                     {n:'Voie de la garde', d:'Tenir, protéger, durer.', p:[['cri_guerre',2],['rempart',4],['second_souffle',6],['lame_ardente',9]]}]},
  eclaireur: {voies:[{n:'Voie de l\'arc', d:'Flèches et poisons.', p:[['fleche_poison',2],['volee',4],['tir_sommeil',6],['tir_parfait',9]]},
                     {n:'Voie de l\'ombre', d:'Vitesse et coups bas.', p:[['esquive',2],['piege_givre',4],['coup_dos',6],['danse_lames',9]]}]},
  lettre:    {voies:[{n:'Voie des éléments', d:'Feu, lumière et givre.', p:[['eclair',2],['boule_feu',4],['givre',6],['nova',9]]},
                     {n:'Voie du savoir', d:'Soigner et protéger.', p:[['soin',2],['purification',4],['celerite',6],['relever',9]]}]},
  parleur:   {voies:[{n:'Voie des mots', d:'Faire peur, endormir, faire taire.', p:[['menace',2],['berceuse',4],['humiliation',6],['tirade',9]]},
                     {n:'Voie des lames', d:'La dague sous le manteau.', p:[['dague_vive',2],['encouragement',4],['coup_bas',6],['feinte',9]]}]}
};
// Les alliés apprennent seuls en montant de niveau
D.POUVOIRS_ALLIES = {
  lysa:   [['fleche_glace', 4], ['volee', 7]],
  brann:  [['rempart_fer', 4], ['seisme_brann', 7]],
  odo:    [['purifier_odo', 4], ['benediction', 7]],
  dorran: [['ordre_dorran', 4], ['rempart_fer', 7]],
  neris:  [['archives', 4], ['eclair', 7]],
  braise: [['souffle_braise', 5]]
};
function techsHeros(){
  const S = J().S;
  return [D.VOCATIONS[S.vocation].tech].concat(S.pouvoirs || []);
}
function techsAllie(k){
  const S = J().S, al = D.ALLIES[k];
  return al.tech.slice().concat((D.POUVOIRS_ALLIES[k] || []).filter(([t, n]) => S.niv >= n).map(([t]) => t));
}

/* ---------- Les alliés grandissent avec vous ---------- */
function grandir(k){
  const al = D.ALLIES[k]; if (!al || al._grandit) return;
  const base = {};
  ['pvMax','psMax','atk','def'].forEach(c => {
    const desc = Object.getOwnPropertyDescriptor(al, c);
    base[c] = desc && desc.get ? desc.get.bind(al) : (v => () => v)(al[c]);
    Object.defineProperty(al, c, {configurable:true, enumerable:true, get(){
      const S = J() && J().S, b = S ? Math.max(0, (S.niv || 1) - 1) : 0;
      const v = base[c]();
      return c === 'pvMax' ? v + b * 4 : c === 'psMax' ? v + Math.floor(b / 2) : c === 'atk' ? v + Math.floor(b * .8) : v + Math.floor(b / 2);
    }});
  });
  al._grandit = true;
}
Object.keys(D.ALLIES).forEach(grandir);

/* ---------- Niveau des rencontres : [niveau de base, plafond] ---------- */
D.NIV_RENCONTRES = {};
const niv = (lo, hi, cles) => cles.forEach(k => { D.NIV_RENCONTRES[k] = [lo, hi]; });
niv(1, 3, ['rats', 'rats2', 'gisant']);
niv(2, 6, ['loups_lisiere', 'loups_clairiere', 'freres', 'chasseur', 'racines', 'mere', 'culte', 'morts', 'morts2', 'gardes_tour', 'gardien', 'saignee',
           'culte_forge', 'contremaitres', 'reunion', 'sanctuaire', 'scories', 'gardes_forge']);
niv(4, 8, ['chasseur2', 'bataille', 'chevaliers', 'patrouille']);
niv(6, 11, ['effaces', 'effaces2', 'chasseur3', 'boss_morvann', 'boss_korrath', 'boss_pale', 'ysgarath']);

/* ---------- Altérations infligées par les ennemis ---------- */
const inflige = (k, e, ch) => { if (D.ENNEMIS[k]) D.ENNEMIS[k].inflige = [e, ch]; };
inflige('rat', 'poison', .25);
inflige('mort', 'saignement', .2);
inflige('loup_racine', 'saignement', .25);
inflige('frere', 'saignement', .2);
inflige('garde_braise', 'brulure', .2);
inflige('pretre_braise', 'brulure', .25);
inflige('scorie', 'brulure', .3);
inflige('efface', 'silence', .25);
inflige('chasseur', 'gel', .3); inflige('chasseur2', 'gel', .3); inflige('chasseur3', 'gel', .35);
inflige('gardien', 'peur', .2);
inflige('varenne', 'saignement', .3);
inflige('morvann_braise', 'brulure', .35);
inflige('korrath', 'brulure', .3);
inflige('echo_pale', 'peur', .3);
inflige('ysgarath_boss', 'peur', .25);
inflige('mere_racine', 'sommeil', .2);
inflige('gisant', 'peur', .2);
const anim = (k, a) => { if (D.ENNEMIS[k]) D.ENNEMIS[k].anim = a; };
['rat','loup_racine','scorie','mere_racine'].forEach(k => anim(k, 'griffe'));
['mort','garde_orvane','frere','garde_braise','soldat','gardien','varenne','chasseur','chasseur2','chasseur3','gisant'].forEach(k => anim(k, 'lame'));
['pretre_aube','pretre_braise','morvann_braise','korrath','forgeron'].forEach(k => anim(k, 'feu'));
['efface','echo_pale'].forEach(k => anim(k, 'ombre'));

/* ---------- Écran de progression ---------- */
const STATN = {FOR:'Force', AGI:'Agilité', ESP:'Esprit', CHA:'Charisme', PER:'Perception'};
const STATD = {FOR:'Points de vie, coups de mêlée', AGI:'Vitesse de la barre de temps, attaque', ESP:'Souffle, puissance des sorts et des soins', CHA:'Persuasion, prix', PER:'Coups critiques, pièges, indices'};
function aPrendre(S){ return (S.pointsStats || 0) + (S.pointsPouvoir || 0); }
function ecran(){
  const S = J().S, I = J()._int, voc = D.POUVOIRS[S.vocation];
  const ps = S.pointsStats || 0, pp = S.pointsPouvoir || 0;
  const appris = new Set(S.pouvoirs || []);
  const stats = Object.keys(STATN).map(k => `<div class="prog-stat"><div><b>${STATN[k]}</b><small>${STATD[k]}</small></div><span class="val">${S.stats[k]}</span>
    <button onclick="Progression.monter('${k}')" ${ps > 0 && S.stats[k] < D.STAT_MAX ? '' : 'disabled'} aria-label="Augmenter ${STATN[k]}">+</button></div>`).join('');
  const voies = voc.voies.map(v => `<div class="voie"><h4>${v.n}</h4><p class="note">${v.d}</p>${v.p.map(([t, n], i) => {
      const T = D.TECHNIQUES[t], deja = appris.has(t), prec = i === 0 || appris.has(v.p[i-1][0]);
      const ok = !deja && pp > 0 && S.niv >= n && prec;
      return `<div class="pouvoir ${deja?'appris':''} ${ok?'dispo':''}"><div><b>${T.n}</b> <span class="note">niv. ${n} · ${T.cout} Souffle</span><br><small>${T.d}</small></div>
        ${deja ? '<span class="ok">Appris</span>' : `<button onclick="Progression.apprendre('${t}')" ${ok?'':'disabled'}>Apprendre</button>`}</div>`;
    }).join('')}</div>`).join('');
  I.modale(`<h2>Progression — niveau ${S.niv}</h2>
    <p>${ps ? `<b>${ps}</b> point${ps>1?'s':''} de caractéristique à répartir. ` : ''}${pp ? `<b>${pp}</b> pouvoir${pp>1?'s':''} à apprendre.` : ''}${!ps && !pp ? 'Rien à répartir pour l\'instant. Gagnez un niveau pour obtenir des points.' : ''}</p>
    <div class="prog"><div class="prog-stats">${stats}</div><div class="prog-voies">${voies}</div></div>
    <p class="note">Prochain niveau : ${S.niv < D.SEUILS_NIVEAU.length ? `${D.SEUILS_NIVEAU[S.niv]} XP (vous en avez ${S.xp})` : 'niveau maximum'}. Les ennemis s'adaptent à votre niveau, dans les limites de chaque région.</p>
    <button class="gros" onclick="Jeu.fermer()">Fermer</button>`);
}
function monter(k){
  const S = J().S; if (!(S.pointsStats > 0) || S.stats[k] >= D.STAT_MAX) return;
  const avant = J().derive();
  S.stats[k]++; S.pointsStats--;
  const apres = J().derive();
  S.pv += Math.max(0, apres.pvMax - avant.pvMax); S.ps += Math.max(0, apres.psMax - avant.psMax);
  J()._int.sauver(); J()._int.majHud(); ecran();
}
function apprendre(t){
  const S = J().S; if (!(S.pointsPouvoir > 0)) return;
  S.pouvoirs = (S.pouvoirs || []).concat(t); S.pointsPouvoir--;
  J().toast(`Nouveau pouvoir : <b>${D.TECHNIQUES[t].n}</b>`);
  J()._int.sauver(); J()._int.majHud(); ecran();
}
window.Progression = {ecran, monter, apprendre, aPrendre, techsHeros, techsAllie};
})();
