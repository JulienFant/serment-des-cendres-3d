/* ==========================================================
   LE SERMENT DES CENDRES — un monde plus grand
   · Huit nouveaux lieux sur la carte de Vaëlmor, et les égouts de Haute-Ferre
   · Huit nouveaux donjons générés
   · Nouveaux ennemis, rencontres, attaques spéciales
   · Journal de quêtes (Carnet > Quêtes)
   Les scènes et les quêtes sont dans monde_scenes.js
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const J = () => window.Jeu;
const I = () => window.Jeu._int;

/* ---------------- Images de secours, tant que les nouvelles ne sont pas générées ---------------- */
D.IMG_SECOURS = Object.assign(D.IMG_SECOURS || {}, {
  // décors des nouveaux lieux
  'lieux/gue_saules':'lieux/pont_racines', 'lieux/gue_auberge':'lieux/auberge_gland', 'lieux/brumecombe':'lieux/tour_silence',
  'lieux/brumecombe_bibliotheque':'lieux/bibliotheque_interdite', 'lieux/scriptorium':'lieux/bibliotheque_interdite',
  'lieux/sanctuaire_aube':'lieux/ruines_dragons', 'lieux/sanctuaire_crypte':'lieux/crypte_rois', 'lieux/pierres_aldwen':'lieux/memorial',
  'lieux/crypte_silence':'lieux/salle_muree', 'lieux/port_senheir':'lieux/marche_lysandre', 'lieux/port_taverne':'lieux/taverne_scorie',
  'lieux/grottes_maree':'lieux/fond_du_puits', 'lieux/marais_brume':'lieux/gue_oubli', 'lieux/cabane_vase':'lieux/cabane_ortie',
  'lieux/tour_noyee':'lieux/salle_muree', 'lieux/col_corbeaux':'lieux/camp_deserteurs', 'lieux/fort_corbeaux':'lieux/camp_deserteurs',
  'lieux/grisemine':'lieux/mines_cendreux', 'lieux/galeries_grisemine':'lieux/mines_feu', 'lieux/egouts':'lieux/cellier',
  // nouveaux ennemis : un ennemi proche en attendant leur portrait
  'ennemis/noye':'ennemis/mort_catacombes', 'ennemis/feu_follet':'ennemis/echo_pale', 'ennemis/dame_noyee':'ennemis/mere_racine',
  'ennemis/deserteur':'ennemis/frere_chemin', 'ennemis/arbaletrier':'ennemis/frere_chemin', 'ennemis/garance':'ennemis/garde_braise',
  'ennemis/crabe':'ennemis/scorie', 'ennemis/murmureuse':'ennemis/echo_pale', 'ennemis/vieux_marees':'ennemis/scorie',
  'ennemis/copiste':'ennemis/mort_catacombes', 'ennemis/encre':'ennemis/efface', 'ennemis/abbe':'ennemis/pretre_aube',
  'ennemis/chevalier_dechu':'ennemis/gardien_rois', 'ennemis/paladin':'ennemis/gardien_rois', 'ennemis/muet':'ennemis/efface',
  'ennemis/ombre_silence':'ennemis/efface', 'ennemis/vouivre':'ennemis/korrath_revenant', 'ennemis/rat_egout':'ennemis/rat_cendre',
  'ennemis/roi_rats':'ennemis/rat_cendre'
});

/* ---------------- Ennemis ---------------- */
Object.assign(D.ENNEMIS, {
  noye:          {n:'Noyé',                     img:'ennemis/noye',           pv:18, atk:6, def:2, agi:2, faible:['feu','lumiere'], inflige:['gel', .2], anim:'griffe'},
  feu_follet:    {n:'Feu-follet',               img:'ennemis/feu_follet',     pv:11, atk:5, def:1, agi:7, faible:['glace'], resiste:['feu'], inflige:['peur', .2], anim:'ombre'},
  dame_noyee:    {n:'La Dame des Noyés',        img:'ennemis/dame_noyee',     pv:80, atk:8, def:3, agi:3, faible:['feu'], special:'chant_noye', boss:true, inflige:['sommeil', .2], anim:'ombre'},
  deserteur:     {n:'Corbeau',                  img:'ennemis/deserteur',      pv:20, atk:7, def:3, agi:4, inflige:['saignement', .2], anim:'lame'},
  arbaletrier:   {n:'Arbalétrier corbeau',      img:'ennemis/arbaletrier',    pv:14, atk:8, def:2, agi:5, anim:'fleche'},
  garance:       {n:'Garance, cheffe des Corbeaux', img:'ennemis/garance',    pv:88, atk:9, def:4, agi:5, special:'pluie_carreaux', boss:true, anim:'lame'},
  crabe:         {n:'Crabe des récifs',         img:'ennemis/crabe',          pv:22, atk:6, def:6, agi:2, faible:['lumiere'], resiste:['glace'], anim:'griffe'},
  murmureuse:    {n:'Murmureuse',               img:'ennemis/murmureuse',     pv:15, atk:6, def:2, agi:5, inflige:['sommeil', .25], anim:'ombre'},
  vieux_marees:  {n:'Le Vieux des Marées',      img:'ennemis/vieux_marees',   pv:95, atk:9, def:6, agi:2, faible:['lumiere'], resiste:['glace'], special:'raz', boss:true, anim:'griffe'},
  copiste:       {n:'Copiste noyé',             img:'ennemis/copiste',        pv:16, atk:5, def:2, agi:3, faible:['feu','lumiere'], inflige:['silence', .25], anim:'griffe'},
  encre:         {n:'Encre vivante',            img:'ennemis/encre',          pv:13, atk:6, def:1, agi:5, faible:['lumiere'], inflige:['poison', .25], anim:'ombre'},
  abbe:          {n:'L\'Abbé Sans-Visage',      img:'ennemis/abbe',           pv:85, atk:8, def:3, agi:3, faible:['lumiere'], special:'effacer_pages', boss:true, anim:'ombre'},
  chevalier_dechu:{n:'Chevalier de l\'Aube déchu', img:'ennemis/chevalier_dechu', pv:24, atk:7, def:5, agi:2, faible:['lumiere'], anim:'lame'},
  paladin:       {n:'Le Paladin Cendré',        img:'ennemis/paladin',        pv:95, atk:9, def:5, agi:3, special:'jugement', boss:true, anim:'lame'},
  ombre_silence: {n:'Ombre sans voix',          img:'ennemis/ombre_silence',  pv:17, atk:7, def:2, agi:5, inflige:['silence', .25], anim:'ombre'},
  muet:          {n:'Le Muet',                  img:'ennemis/muet',           pv:100, atk:9, def:4, agi:4, special:'silence_total', boss:true, inflige:['silence', .3], anim:'ombre'},
  vouivre:       {n:'La Vouivre de cendre',     img:'ennemis/vouivre',        pv:100, atk:10, def:4, agi:4, faible:['glace'], resiste:['feu'], special:'souffle_vouivre', boss:true, inflige:['brulure', .3], anim:'feu'},
  rat_egout:     {n:'Rat d\'égout',             img:'ennemis/rat_egout',      pv:14, atk:5, def:1, agi:5, inflige:['poison', .3], anim:'griffe'},
  roi_rats:      {n:'Le Roi des Rats',          img:'ennemis/roi_rats',       pv:70, atk:7, def:3, agi:4, special:'nuee', boss:true, inflige:['poison', .3], anim:'griffe'}
});
Object.assign(D.SPECIAUX, {
  chant_noye(u, C, o){ o.log(`<b>${u.nom} — Chant des noyés !</b> Une berceuse d'eau froide.`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, null, 4, null); o.etat(h, 'sommeil', .35, u); }); },
  pluie_carreaux(u, C, o){ o.log(`<b>${u.nom} — Pluie de carreaux !</b> « Tirez ! »`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, null, 6, null); o.etat(h, 'saignement', .3, u); }); },
  raz(u, C, o){ o.log(`<b>${u.nom} — Raz de marée !</b> L'eau de la grotte se soulève.`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, 'glace', 7, null); o.etat(h, 'gel', .3, u); }); },
  effacer_pages(u, C, o){ const c = o.vivants('h'), t = c[o.rnd(0, c.length - 1)]; o.log(`<b>${u.nom} — Effacement !</b> Il passe la main sur ${t.nom} comme sur une page.`); o.frappe(u, t, 0, null, 9, null); o.etat(t, 'silence', .6, u); },
  jugement(u, C, o){ const c = o.vivants('h'), t = c[o.rnd(0, c.length - 1)]; o.log(`<b>${u.nom} — Jugement !</b> L'épée tombe comme une sentence.`); o.frappe(u, t, 0, 'lumiere', 12, null); o.etat(t, 'etourdi', .35, u); },
  silence_total(u, C, o){ o.log(`<b>${u.nom} — Silence !</b> Plus un son. Même votre cœur se tait.`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, null, 5, null); o.etat(h, 'silence', .5, u); }); },
  souffle_vouivre(u, C, o){ o.log(`<b>${u.nom} — Souffle de cendre !</b>`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, 'feu', 8, null); o.etat(h, 'brulure', .4, u); }); },
  nuee(u, C, o){ o.log(`<b>${u.nom} — La nuée !</b> Des centaines de rats sortent des murs.`); o.vivants('h').forEach(h => { o.frappe(u, h, 0, null, 4, null); o.etat(h, 'poison', .4, u); }); }
});
const R = (ennemis, xp, intro, or) => ({ennemis, xp, intro, or});
Object.assign(D.RENCONTRES, {
  noyes2:       R([['noye','Noyé A'],['noye','Noyé B']], 26, 'Deux silhouettes gonflées sortent de l\'eau noire.'),
  follets:      R([['feu_follet','Feu-follet A'],['feu_follet','Feu-follet B'],['feu_follet','Feu-follet C']], 28, 'Des lueurs dansent au-dessus de l\'eau, puis foncent sur vous.'),
  noyes_follet: R([['noye','Noyé'],['feu_follet','Feu-follet']], 24, 'Un noyé se lève. Une lueur l\'accompagne, comme une lanterne.'),
  dame_noyee:   R([['dame_noyee'],['noye','Noyé']], 120, 'La Dame des Noyés se dresse sur son trône de vase.', 40),
  corbeaux2:    R([['deserteur','Corbeau A'],['arbaletrier','Arbalétrier']], 30, '« Halte ! Le Col est à nous ! »', 10),
  corbeaux3:    R([['deserteur','Corbeau A'],['deserteur','Corbeau B'],['arbaletrier','Arbalétrier']], 40, 'Trois déserteurs lâchent leurs dés et prennent leurs armes.', 14),
  garance:      R([['garance'],['deserteur','Corbeau'],['arbaletrier','Arbalétrier']], 130, 'Garance siffle. Ses derniers fidèles l\'entourent.', 60),
  crabes:       R([['crabe','Crabe A'],['crabe','Crabe B']], 30, 'Des pinces claquent dans le noir.'),
  murmures:     R([['murmureuse','Murmureuse A'],['murmureuse','Murmureuse B']], 28, 'Quelqu\'un chantonne derrière la paroi. Puis deux quelqu\'un.'),
  recif:        R([['crabe','Crabe'],['murmureuse','Murmureuse']], 30, 'Un crabe, et sur son dos, une chose qui chante.'),
  vieux_marees: R([['vieux_marees']], 120, 'Le rocher bouge. Ce n\'était pas un rocher.', 30),
  copistes:     R([['copiste','Copiste A'],['copiste','Copiste B']], 26, 'Deux moines noyés relèvent la tête de leur pupitre.'),
  encres:       R([['encre','Encre A'],['encre','Encre B']], 26, 'L\'encre des pots déborde et prend forme.'),
  copiste_encre:R([['copiste','Copiste'],['encre','Encre vivante']], 26, 'Un copiste noyé trempe sa plume. L\'encre se lève avec lui.'),
  abbe:         R([['abbe'],['encre','Encre A'],['encre','Encre B']], 125, 'L\'Abbé Sans-Visage ferme son livre.', 30),
  dechus:       R([['chevalier_dechu','Chevalier A'],['chevalier_dechu','Chevalier B']], 34, 'Deux chevaliers en armure noircie se lèvent de leurs tombeaux.'),
  dechus_morts: R([['chevalier_dechu','Chevalier'],['mort','Mort A'],['mort','Mort B']], 38, 'Un chevalier déchu frappe le sol de son épée. Les morts répondent.'),
  paladin:      R([['paladin']], 130, 'Le Paladin Cendré lève son épée vers la verrière brisée.', 40),
  ombres2:      R([['ombre_silence','Ombre A'],['ombre_silence','Ombre B']], 36, 'Deux ombres se détachent du mur. Elles n\'ont pas de bouche.'),
  ombres3:      R([['ombre_silence','Ombre A'],['ombre_silence','Ombre B'],['ombre_silence','Ombre C']], 48, 'Le silence se fait plus lourd. Trois ombres.'),
  ombre_efface: R([['efface','Effacé'],['ombre_silence','Ombre']], 40, 'Un effacé, et son ombre qui marche à côté de lui.'),
  muet:         R([['muet'],['ombre_silence','Ombre']], 150, 'Le Muet pose un doigt sur ses lèvres cousues.', 50),
  scories3:     R([['scorie','Scorie A'],['scorie','Scorie B'],['scorie','Scorie C']], 40, 'La roche fond et se relève, trois fois.'),
  rats_galerie: R([['rat','Rat-cendre A'],['rat','Rat-cendre B'],['rat','Rat-cendre C']], 20, 'Une colonne de rats-cendre remonte la galerie.'),
  vouivre:      R([['vouivre']], 140, 'La Vouivre de cendre déroule ses anneaux de lave.', 50),
  rats_egout:   R([['rat_egout','Rat A'],['rat_egout','Rat B'],['rat_egout','Rat C']], 24, 'Des rats gros comme des chats. Ils n\'ont pas peur de vous.'),
  rats_egout2:  R([['rat_egout','Rat d\'égout'],['rat','Rat-cendre']], 20, 'Deux rats se disputent quelque chose. Ils décident que c\'est vous.'),
  roi_rats:     R([['roi_rats'],['rat_egout','Rat A'],['rat_egout','Rat B']], 95, 'Sur un trône d\'ordures, le Roi des Rats ouvre ses yeux rouges.', 25)
});
const NIV = (lo, hi, l) => l.forEach(k => { if (D.NIV_RENCONTRES) D.NIV_RENCONTRES[k] = [lo, hi]; });
NIV(1, 6, ['rats_egout','rats_egout2','rats_galerie']);
NIV(2, 7, ['noyes2','follets','noyes_follet','copistes','encres','copiste_encre','roi_rats']);
NIV(3, 8, ['corbeaux2','corbeaux3','crabes','murmures','recif','dame_noyee','abbe','scories3']);
NIV(4, 9, ['dechus','dechus_morts','garance','vieux_marees','vouivre']);
NIV(5, 10, ['paladin','ombres2','ombre_efface']);
NIV(6, 11, ['ombres3','muet']);

/* ---------------- La carte de Vaëlmor s'agrandit ---------------- */
const M = D.CARTES.monde;
Object.assign(M.lieux, {
  gue:        {n:'Le Gué-aux-Saules', x:40, y:37, icone:'pont', connu:true, d:'Un village de passeurs, là où la rivière se traverse à pied.', scene:S => 'gue'},
  brumecombe: {n:'Le Monastère de Brumecombe', x:53, y:23, icone:'temple', connu:true, d:'Le monastère des copistes, et la plus grande bibliothèque des trois royaumes.', scene:S => 'brumecombe'},
  sanctuaire: {n:'Le Sanctuaire de l\'Aube Perdue', x:37, y:21, icone:'ruine', d:'Les ruines du premier temple de l\'Aube.', scene:S => 'sanctuaire'},
  pierres:    {n:'Les Pierres d\'Aldwen', x:29, y:50, icone:'ruine', d:'Cinq pierres levées, au bord de la Sylve. Elles bourdonnent.', scene:S => 'pierres'},
  port:       {n:'Port-Senheir', x:31, y:69, icone:'ville', connu:true, d:'Le port de pêche à l\'embouchure, où l\'on vend de tout.', scene:S => 'port'},
  marais:     {n:'Les Marais de Fendebrume', x:43, y:65, icone:'brume', d:'Des marais où la brume ne se lève jamais tout à fait.', scene:S => 'marais'},
  col:        {n:'Le Col des Corbeaux', x:66, y:47, icone:'tour', connu:true, d:'Le passage entre Orvane et Sombrecime. Il appartient aux déserteurs.', scene:S => 'col'},
  grisemine:  {n:'Les Mines de Grisemine', x:80, y:53, icone:'mine', d:'Des mines de fer, au pied des volcans. On y fait grève.', scene:S => 'grisemine'}
});
M.routes.push(
  ['bastion','gue',1], ['gue','sylve',1], ['gue','haute_ferre',1], ['gue','brumecombe',2], ['haute_ferre','brumecombe',1],
  ['brumecombe','sanctuaire',1], ['sanctuaire','gue',2], ['sanctuaire','lysandre',2, S => !!S.drap.lysandre_vu],
  ['sylve','pierres',1], ['pierres','lysandre',1, S => !!S.drap.lysandre_vu], ['pierres','port',2],
  ['port','marais',1], ['marais','bastion',1], ['marais','sylve',2], ['port','gue',1, S => !!S.drap.bac_gue],
  ['haute_ferre','col',1], ['col','varkhal',1], ['col','bastion',1], ['col','grisemine',1], ['grisemine','varkhal',1],
  ['marais','terres_grises',1, S => !!S.drap.acte3]
);
// les égouts, sous Haute-Ferre
D.CARTES.haute_ferre.lieux.egouts = {n:'Les égouts', x:12, y:58, icone:'grotte', si:S => !!S.drap.egouts_connus, scene:S => 'egouts'};
D.CARTES.haute_ferre.routes.push(['ruelle','egouts',0, S => !!S.drap.egouts_connus]);

/* ---------------- Les nouveaux donjons ---------------- */
const versMonde = (S, lieu) => { S.cartes = S.cartes || {}; if (!S.cartes.monde) S.cartes.monde = {pos:lieu, vus:{}}; S.cartes.monde.pos = lieu; S.cartes.monde.vus[lieu] = 1; S.explo = {type:'carte', id:'monde'}; };
const surHF = (S, lieu) => { S.cartes = S.cartes || {}; if (!S.cartes.haute_ferre) S.cartes.haute_ferre = {pos:lieu, vus:{}}; S.cartes.haute_ferre.pos = lieu; S.explo = {type:'carte', id:'haute_ferre'}; };
const piege = (texte, st, dd, deg) => ({type:'piege', test:[st || 'AGI', dd || 12], degats:deg || 6, texte});
const sortie = {type:'sortie', scene:'m_sortie'};
// lieu de chaque donjon : pour la scène de sortie
const LIEU_DONJON = {};
function donjon(id, opt){
  LIEU_DONJON[id] = {lieu:opt.lieu, hub:opt.hub, carte:opt.carte || 'monde', img:opt.img, titre:opt.titre};
  D.PLATEAUX[id] = {titre:opt.titre, salles:opt.salles, objets:Object.assign({X:sortie}, opt.objets), commentaire:opt.commentaire || null};
  window.Donjons.ajouter(id, Object.assign({theme:'cave', etages:1, grille:[4,3], salles:9, debut:'a', fin:'f', secretes:[], bonus:1, enigmes:1}, opt.gabarit), opt.img);
}
const salle = (n, d, deco) => ({n, d, deco});

donjon('tour_noyee', {titre:'La Tour noyée', lieu:'marais', hub:'marais', img:'lieux/tour_noyee',
  salles:{
    a:{n:'Le ponton de la tour', d:'Des planches pourries au pied d\'une tour à moitié engloutie. Remonter d\'ici ramène aux marais.'},
    l:{n:'La chambre de la chasseuse', d:'Un lit de camp, un carquois vide, des marques de jours gravées dans le bois. Quelqu\'un a vécu ici longtemps.'},
    o:{n:'Les cages', d:'Des cages d\'osier suspendues au-dessus de l\'eau. Certaines sont vides depuis peu.'},
    f:{n:'Le trône de vase', d:'Une salle ronde, inondée jusqu\'aux genoux. Au centre, un trône de racines et de boue.'}
  },
  objets:{
    T:piege('Une planche pourrie cède sous votre pied : l\'eau glacée, et quelque chose qui mord.', 'AGI', 12, 6),
    B:{type:'monstre', nom:'La Dame des Noyés', img:'ennemis/dame_noyee', avant:'tn_dame', si:S => !S.drap.dame_vaincue},
    A:{type:'evenement', nom:'Un étui d\'arc', image:'coffre', scene:'tn_arc'},
    L:{type:'evenement', nom:'Une cage', image:'stele', scene:'tn_cages', unique:false, si:S => !S.drap.lise_sauvee}
  },
  gabarit:{theme:'cave', etages:1, nomEtage:'Les étages engloutis', histoire:['l','o'], placer:[['X','a'],['T','*',2],['B','f'],['A','l'],['L','o']],
    monstres:['noyes2','follets','noyes_follet'], butins:[{or:15},{potion:1},{or:8, antidote:1},{tonique:1},{sels:1}], bonusButin:{or:35, grande_potion:1, tonique:1},
    sallesPool:[salle('La salle inondée','L\'eau monte aux chevilles. Des jarres flottent.',['jarre','tonneau']), salle('L\'escalier effondré','La moitié des marches a disparu dans l\'eau.',['gravats','gravats']),
      salle('Le garde-manger pourri','Une odeur de poisson mort et de vase.',['tonneau','caisse']), salle('La chambre des filets','Des filets de pêche pendent du plafond comme des toiles.',['etagere','caisse']),
      salle('Le puits d\'eau noire','Un puits qui ne descend pas : il monte.',['puits_eau']), salle('La chapelle noyée','Une statue de saint, couverte d\'algues jusqu\'aux yeux.',['autel','statue']),
      salle('Le dortoir des pêcheurs','Des couchettes, des seaux, un jeu de dés abandonné.',['lit_camp','lit_camp','seau']), salle('La salle aux lanternes','Des lanternes éteintes, alignées comme pour une veillée.',['chandelier','chandelier','jarre'])],
    secretePool:salle('La réserve du gardien','Une petite pièce restée sèche. Le gardien de la tour y cachait ses provisions.',['caisse','tonneau','etagere'])}
});
donjon('fort_corbeaux', {titre:'Le Fort des Corbeaux', lieu:'col', hub:'col', img:'lieux/fort_corbeaux',
  salles:{
    a:{n:'La poterne', d:'Une petite porte dans la muraille, laissée ouverte par un guetteur ivre. Ressortir d\'ici ramène au Col.'},
    b:{n:'La salle du butin', d:'Des coffres, des tonneaux, des sacs : tout ce qui est passé par le Col depuis dix ans.'},
    c:{n:'La salle des trophées', d:'Des boucliers, des étendards, des casques cloués aux murs. Les trophées des Corbeaux.'},
    p:{n:'Le poste de garde', d:'Une table, un brasero, un jeune soldat qui joue aux dés tout seul.'},
    f:{n:'La grande salle', d:'Une longue table couverte de cartes. Au bout, une femme aux cheveux ras, les pieds sur la table.'}
  },
  objets:{
    T:piege('Une chausse-trappe : des pointes de fer cachées sous la paille.', 'PER', 12, 6),
    B:{type:'monstre', nom:'Garance', img:'ennemis/garance', avant:'fc_garance', si:S => !S.drap.garance_vaincue},
    K:{type:'coffre', nom:'Un coffre lourd', image:'coffre', fx:S => { S.drap.cloches_recuperees = true; }, texte:'Sous une bâche, trois cloches d\'argent gravées d\'un B. Les cloches de Brumecombe.'},
    N:{type:'evenement', nom:'Un étendard roulé', image:'coffre', scene:'fc_banniere'},
    Y:{type:'evenement', nom:'Le jeune soldat', image:'stele', scene:'fc_aubry', si:S => !S.drap.aubry_fini}
  },
  gabarit:{theme:'forge', etages:1, nomEtage:'Les remparts du fort', grille:[4,3], salles:10, histoire:['b','c','p'], placer:[['X','a'],['T','*',2],['B','f'],['K','b'],['N','c'],['Y','p']],
    monstres:['corbeaux2','corbeaux3','corbeaux2'], butins:[{or:20},{potion:1},{or:15, antidote:1},{tonique:1},{or:25}], bonusButin:{or:50, grande_potion:1, ecaille:1},
    sallesPool:[salle('La caserne','Des paillasses, des bottes, une odeur de soldat.',['lit_camp','lit_camp','table']), salle('L\'armurerie','Des arbalètes alignées, des carreaux en tas.',['rack_armes','etabli']),
      salle('La cuisine du fort','Un chaudron froid, du pain rassis, des oignons.',['table','tonneau','jarre']), salle('Les écuries vides','Les chevaux ont été vendus. L\'odeur est restée.',['seau','caisse']),
      salle('La salle des cartes','Des cartes du Col, annotées : les passages des caravanes.',['table','etagere']), salle('Le chemin de ronde','Le vent siffle entre les créneaux.',['colonne','colonne']),
      salle('La salle des dés','Une table de jeu. Des dettes gravées au couteau.',['table','tonneau']), salle('Le dépôt de vin','Le vin des caravanes d\'Orvane. Il n\'en reste presque plus.',['tonneau','tonneau','tonneau'])],
    secretePool:salle('La planque de Garance','Sa réserve personnelle. Elle ne partageait pas tout.',['caisse','rack_armes','tonneau'])}
});
donjon('grottes_maree', {titre:'Les Grottes de la Marée', lieu:'port', hub:'port', img:'lieux/grottes_maree',
  salles:{
    a:{n:'L\'entrée des grottes', d:'La mer est basse. On a quelques heures avant qu\'elle ne revienne. Ressortir d\'ici ramène au port.'},
    m:{n:'La veine qui chante', d:'Une veine de minerai bleu court sur la paroi. Quand l\'eau la touche, elle chante.'},
    s:{n:'La source chaude', d:'De l\'eau brûlante jaillit d\'une faille. Il fait doux, ici. Quelque chose rougeoie au fond.'},
    f:{n:'Le bassin du Vieux', d:'Un grand bassin d\'eau salée. Au milieu, un rocher couvert de coquillages.'}
  },
  objets:{
    T:piege('La mer remonte par une faille : une vague vous plaque contre la roche.', 'FOR', 12, 6),
    B:{type:'monstre', nom:'Le Vieux des Marées', img:'ennemis/vieux_marees', avant:'gm_vieux', si:S => !S.drap.vieux_vaincu},
    M:{type:'coffre', nom:'Le minerai qui chante', image:'coffre', fx:S => { S.drap.minerai_chantant = true; }, texte:'Vous détachez un morceau de la veine bleue. Il chante dans votre main. Maîtresse Hesta en voulait.'},
    V:{type:'evenement', nom:'Une braise dans l\'eau', image:'coffre', scene:'m_braise'},
    A:{type:'coffre', nom:'Une épave', image:'coffre', butin:{equip:'arc_maree', or:20}, texte:'Dans l\'épave, un arc enveloppé de toile cirée, et une bourse.'}
  },
  gabarit:{theme:'cave', etages:1, nomEtage:'Les grottes profondes', histoire:['m','s'], placer:[['X','a'],['T','*',2],['B','f'],['M','m'],['V','s'],['A','*']],
    monstres:['crabes','murmures','recif'], butins:[{or:20},{potion:1},{or:10, sels:1},{tonique:1},{elixir:1}], bonusButin:{or:45, grande_potion:1, ecaille:1},
    sallesPool:[salle('La grotte aux coquillages','Des milliers de coquillages tapissent les murs. Ils murmurent tous.',['gravats','jarre']), salle('Le lac souterrain','Une eau immobile et transparente, profonde comme le ciel.',['puits_eau']),
      salle('L\'épave échouée','Une barque entière, posée ici par une marée d\'autrefois.',['caisse','tonneau','gravats']), salle('La cache des contrebandiers','Des caisses marquées d\'une ancre. Les gens de Maëlle passent par ici.',['caisse','caisse','tonneau']),
      salle('La galerie des stalactites','Des dents de pierre pendent du plafond.',['colonne','colonne']), salle('Le nid des crabes','Des carapaces vides, et des os qui n\'en sont pas.',['ossements','gravats']),
      salle('La salle des échos','Chaque pas revient trois fois.',['statue']), salle('Le bassin des marées','Un bassin plein de petites bêtes qui brillent.',['puits_eau','jarre'])],
    secretePool:salle('La chambre de Senheir','Une grotte ronde, sculptée de vagues. Sur l\'autel, des offrandes à la Marée.',['autel','jarre','chandelier'])}
});
donjon('scriptorium', {titre:'Le Scriptorium englouti', lieu:'brumecombe', hub:'brumecombe', img:'lieux/scriptorium',
  salles:{
    a:{n:'L\'escalier des copistes', d:'Sous le monastère, l\'ancien scriptorium. L\'eau l\'a pris il y a cinquante ans. Remonter d\'ici ramène au cloître.'},
    p:{n:'Le pupitre du maître', d:'Un grand pupitre de chêne. Le maître copiste y travaillait quand l\'eau est montée.'},
    c:{n:'La salle du Codex', d:'Une salle ronde, sèche, scellée. Au centre, un lutrin. Les murs sont couverts d\'écriture.'},
    f:{n:'La salle capitulaire', d:'Des stalles de moines tout autour, et au fond, un siège plus haut que les autres.'}
  },
  objets:{
    T:piege('Le plancher pourri s\'effondre dans l\'eau froide du dessous.', 'AGI', 12, 6),
    B:{type:'monstre', nom:'L\'Abbé Sans-Visage', img:'ennemis/abbe', avant:'sc_abbe', si:S => !S.drap.abbe_vaincu},
    P:{type:'evenement', nom:'Un registre', image:'livre', scene:'m_page'},
    C:{type:'evenement', nom:'Le Codex Brumal', image:'livre', scene:'sc_codex'},
    L:{type:'coffre', nom:'Un livre', image:'livre', livre:'chroniques_brumecombe', fx:S => { if (!window.Lore.donner(S, 'chroniques_brumecombe')) J().argent(5); }}
  },
  gabarit:{theme:'crypte', etages:1, nomEtage:'Les caves du monastère', histoire:['p','c'], placer:[['X','a'],['T','*',2],['B','f'],['P','p'],['C','c'],['L','*']],
    monstres:['copistes','encres','copiste_encre'], butins:[{or:15},{potion:1},{elixir:1},{or:10, sels:1},{eau_aube:1}], bonusButin:{or:40, elixir:1, equip:'sceau_copiste'},
    sallesPool:[salle('Le scriptorium inondé','Des pupitres alignés, l\'eau aux genoux. Des pages flottent.',['table','table','etagere']), salle('La salle des encres','Des pots d\'encre par centaines. Certains bougent.',['jarre','jarre','table']),
      salle('La bibliothèque effondrée','Une étagère est tombée sur une autre, puis sur une autre.',['etagere','etagere','gravats']), salle('Le réfectoire des moines','Une longue table, des écuelles de bois.',['table','seau']),
      salle('Le dortoir','Des couchettes étroites, des couvertures moisies.',['lit_camp','lit_camp']), salle('La chapelle des copistes','On priait ici avant d\'écrire.',['autel','chandelier']),
      salle('La reliure','Des cuirs, des fils, des presses à livres.',['etabli','caisse']), salle('Les archives scellées','Des niches fermées par des grilles. Les clés ont disparu.',['etagere','niche'])],
    secretePool:salle('La cellule du copiste fou','Les murs sont couverts de la même phrase, recopiée dix mille fois.',['table','etagere','chandelier'])}
});
donjon('crypte_aube', {titre:'La crypte de l\'Aube Perdue', lieu:'sanctuaire', hub:'sanctuaire', img:'lieux/sanctuaire_crypte',
  salles:{
    a:{n:'Le porche de la crypte', d:'Un escalier sous l\'autel brisé. Remonter d\'ici ramène aux ruines.'},
    v:{n:'La chapelle de Velmira', d:'Une fresque presque intacte : une femme dragon, les ailes ouvertes comme les bras d\'une mère.'},
    e:{n:'La salle des serments', d:'Des épées plantées dans le sol, par dizaines. Les serments des chevaliers de l\'Aube.'},
    f:{n:'Le chœur de l\'Aube', d:'Une verrière brisée laisse tomber une lumière grise. Un chevalier attend, à genoux, l\'épée devant lui.'}
  },
  objets:{
    T:piege('Une dalle bascule : des lances d\'argent jaillissent du sol.', 'AGI', 13, 7),
    B:{type:'monstre', nom:'Le Paladin Cendré', img:'ennemis/paladin', avant:'sa_paladin', si:S => !S.drap.paladin_vaincu},
    V:{type:'evenement', nom:'La fresque', image:'stele', scene:'sa_velmira'},
    E:{type:'coffre', nom:'Une épée plantée', image:'coffre', butin:{equip:'lame_aube_perdue'}, texte:'Une seule épée se laisse arracher du sol. Elle luit faiblement.'},
    L:{type:'coffre', nom:'Un livre', image:'livre', livre:'regle_aube', fx:S => { if (!window.Lore.donner(S, 'regle_aube')) J().argent(5); }}
  },
  gabarit:{theme:'crypte', etages:1, nomEtage:'Les cryptes des prieurs', grille:[5,3], salles:11, histoire:['v','e'], placer:[['X','a'],['T','*',3],['B','f'],['V','v'],['E','e'],['L','*']],
    monstres:['dechus','dechus_morts','morts2'], butins:[{or:20},{potion:1},{eau_aube:1},{or:15, sels:1},{ecaille:1}], bonusButin:{or:50, grande_potion:1, ecaille:1},
    sallesPool:[salle('La nef effondrée','La voûte est tombée. On marche sur des morceaux de ciel peint.',['colonne','colonne','gravats']), salle('Les stalles du chœur','Des bancs de chêne noir, gravés de soleils.',['table','chandelier']),
      salle('La salle des vitraux','Les vitraux sont brisés, mais la couleur est restée sur les dalles.',['statue','chandelier']), salle('L\'ossuaire des chevaliers','Des crânes casqués, rangés par ordre de bataille.',['cranes','ossements']),
      salle('La sacristie','Des chasubles pourries, un calice renversé.',['etagere','autel']), salle('Le cloître','Un jardin mort entre quatre colonnades.',['colonne','colonne','colonne','colonne']),
      salle('Le baptistère','Une cuve de pierre. L\'eau est restée claire.',['puits_eau','statue']), salle('Les tombeaux des prieurs','Deux gisants de pierre se tiennent la main.',['sarcophage','sarcophage'])],
    secretePool:salle('Le reliquaire caché','Une niche murée. Derrière, ce que les derniers prêtres voulaient sauver.',['autel','chandelier','jarre'])}
});
donjon('crypte_silence', {titre:'La Crypte du Silence', lieu:'pierres', hub:'pierres', img:'lieux/crypte_silence',
  salles:{
    a:{n:'Le seuil muet', d:'Sous les pierres levées, un escalier. Vos pas ne font aucun bruit. Remonter d\'ici ramène au cercle.'},
    n:{n:'La salle des noms', d:'Des milliers de noms gravés sur les murs. Les plus récents s\'effacent pendant que vous les lisez.'},
    e:{n:'L\'étoile tombée', d:'Un cratère au milieu de la salle. Au fond, une pierre noire qui brille comme du métal.'},
    f:{n:'La chambre du Silence', d:'Une salle immense et vide. Au centre, une silhouette assise, la bouche cousue de fil d\'argent.'}
  },
  objets:{
    T:piege('Le silence devient si lourd qu\'il vous écrase la poitrine.', 'ESP', 13, 7),
    B:{type:'monstre', nom:'Le Muet', img:'ennemis/muet', avant:'cs_muet', si:S => !S.drap.muet_vaincu},
    N:{type:'evenement', nom:'Les noms', image:'stele', scene:'cs_noms'},
    E:{type:'evenement', nom:'La pierre noire', image:'coffre', scene:'cs_etoile'},
    L:{type:'coffre', nom:'Un livre', image:'livre', livre:'aldwen', fx:S => { if (!window.Lore.donner(S, 'aldwen')) J().argent(5); }}
  },
  gabarit:{theme:'puits', etages:1, nomEtage:'Les galeries muettes', grille:[5,3], salles:11, histoire:['n','e'], placer:[['X','a'],['T','*',3],['B','f'],['N','n'],['E','e'],['L','*']],
    monstres:['ombres2','ombre_efface','ombres3'], butins:[{or:25},{elixir:1},{grande_potion:1},{ecaille:1},{sels:1, or:10}], bonusButin:{or:60, panacee:1, ecaille:1},
    sallesPool:[salle('La galerie sans écho','Vous criez. Rien ne revient.',['colonne','colonne']), salle('La salle des bouches cousues','Trois statues, la bouche cousue de fil de pierre.',['statue','statue','statue']),
      salle('Le puits muet','On y jette une pierre. On n\'entend jamais le fond.',['puits_eau']), salle('Les stèles effacées','Des stèles lisses. Il y avait quelque chose d\'écrit.',['stele','stele']),
      salle('La crypte des chanteurs','Des tombeaux de bardes. Leurs instruments sont posés sur leur poitrine.',['sarcophage','chandelier']), salle('La salle des cloches fendues','Des cloches tombées, toutes fendues.',['gravats','colonne']),
      salle('L\'ossuaire blanc','Des os blanchis comme de la craie.',['ossements','cranes']), salle('Le jardin de pierre','Des fleurs sculptées, avec une précision qui fait peur.',['statue','colonne'])],
    secretePool:salle('La chambre de l\'écho','La seule salle où le son revient. Quelqu\'un y a laissé un message.',['stele','chandelier','jarre'])}
});
donjon('galeries', {titre:'Les Galeries de Grisemine', lieu:'grisemine', hub:'grisemine', img:'lieux/galeries_grisemine',
  salles:{
    a:{n:'La cage de descente', d:'Une cage de bois au bout d\'une chaîne. Remonter d\'ici ramène au carreau de la mine.'},
    g:{n:'La galerie sept', d:'Des pioches abandonnées, des lampes renversées. Les mineurs sont partis en courant.'},
    b:{n:'Le filon de braise', d:'Une veine de roche rouge, qui pulse comme une veine de sang.'},
    f:{n:'La grande caverne', d:'Une caverne immense, éclairée par une rivière de lave. Quelque chose y a fait son nid.'}
  },
  objets:{
    T:piege('Un coup de grisou : la galerie s\'embrase.', 'AGI', 12, 7),
    B:{type:'monstre', nom:'La Vouivre de cendre', img:'ennemis/vouivre', avant:'gg_vouivre', si:S => !S.drap.vouivre_vaincue},
    G:{type:'evenement', nom:'Des lampes renversées', image:'stele', scene:'gg_galerie7'},
    V:{type:'evenement', nom:'Une braise vive', image:'coffre', scene:'m_braise'},
    L:{type:'coffre', nom:'Un livre', image:'livre', livre:'carnet_dagna', fx:S => { if (!window.Lore.donner(S, 'carnet_dagna')) J().argent(5); }}
  },
  gabarit:{theme:'forge', etages:1, nomEtage:'Les galeries profondes', histoire:['g','b'], placer:[['X','a'],['T','*',2],['B','f'],['G','g'],['V','b'],['L','*']],
    lave:['b'], monstres:['scories','scories3','rats_galerie'], butins:[{or:25},{potion:1},{onguent:1, or:10},{ecaille:1},{tonique:1}], bonusButin:{or:50, grande_potion:1, ecaille:1}}
});
donjon('egouts', {titre:'Les égouts de Haute-Ferre', lieu:'egouts', hub:'egouts', carte:'haute_ferre', img:'lieux/egouts',
  salles:{
    a:{n:'La bouche d\'égout', d:'Une grille ouverte sous les ruelles basses. Remonter d\'ici ramène en ville.'},
    r:{n:'La planque du voleur', d:'Une niche sèche, une couverture, des chandelles. Quelqu\'un vivait ici, et cachait ses prises.'},
    f:{n:'Le trône d\'ordures', d:'Une salle voûtée où se rejoignent toutes les eaux de la ville. Au fond, un tas d\'ordures qui respire.'}
  },
  objets:{
    T:piege('Une grille rouillée se dérobe : vous tombez dans l\'eau sale.', 'AGI', 11, 5),
    B:{type:'monstre', nom:'Le Roi des Rats', img:'ennemis/roi_rats', avant:'eg_roi', si:S => !S.drap.roi_rats_vaincu},
    P:{type:'evenement', nom:'Le butin du voleur', image:'coffre', scene:'m_page'},
    L:{type:'coffre', nom:'Un livre', image:'livre', livre:'complaintes_egouts', fx:S => { if (!window.Lore.donner(S, 'complaintes_egouts')) J().argent(5); }}
  },
  gabarit:{theme:'cave', etages:0, grille:[4,3], salles:8, histoire:['r'], placer:[['X','a'],['T','*',2],['B','f'],['P','r'],['L','*']],
    monstres:['rats_egout','rats_egout2','rats_egout'], butins:[{or:10},{potion:1},{antidote:1},{or:12},{antidote:1, potion:1}], bonusButin:{or:30, tonique:1, equip:'broche_lys'},
    sallesPool:[salle('Le collecteur','Toutes les eaux du quartier passent ici. L\'odeur aussi.',['puits_eau','seau']), salle('La galerie des grilles','Des grilles rouillées, des chaînes, des cadenas sans clé.',['chaines']),
      salle('La salle des rebuts','Ce que la ville jette, et ce que les rats gardent.',['gravats','caisse','tonneau']), salle('Le dépôt des contrebandiers','Des caisses marquées d\'une ancre.',['caisse','caisse']),
      salle('La crypte murée','Une vieille crypte, plus ancienne que les égouts.',['niche','cranes']), salle('Le bassin de décantation','L\'eau y dort. Il ne faut pas la réveiller.',['puits_eau','jarre']),
      salle('La galerie des lys','Même ici, on a sculpté des lys.',['colonne','statue']), salle('Le campement des mendiants','Des paillasses, un feu éteint, une marmite.',['lit_camp','seau','table'])],
    secretePool:salle('La cachette de la Guilde','Une pièce propre, sèche, avec une serrure neuve.',['caisse','etagere','tonneau'])}
});

/* --- Sortir d'un donjon --- */
const baseId = S => String((S.explo || {}).id || '').split('~')[0];
D.SCENES.m_sortie = {
  img: S => (LIEU_DONJON[baseId(S)] || {}).img || 'lieux/caves_entree',
  titre: S => (LIEU_DONJON[baseId(S)] || {}).titre || 'La sortie',
  texte:(S, T) => T.P(`Le jour, là-haut. Ou ce qui en tient lieu.`, T.note('Remonter prend une demi-journée. Vous pourrez redescendre plus tard : ce que vous avez exploré le restera.')),
  choix:[
    {l:'Remonter', va:null, fx:S => {
      const L = LIEU_DONJON[baseId(S)]; J().avancer(1);
      if (!L) return I().aller('bastion_retour');
      if (L.carte === 'haute_ferre') surHF(S, L.lieu); else versMonde(S, L.lieu);
      I().aller(L.hub);
    }},
    {l:'Rester en bas', plateau:true}
  ]
};

/* ---------------- Journal de quêtes ---------------- */
// Une quête est décrite par des drapeaux : elle s'adapte à l'ordre dans lequel on fait les choses.
D.QUETES = D.QUETES || {};
function demarrer(id){
  const S = J().S, q = D.QUETES[id]; if (!q || S.drap['q_' + id]) return;
  S.drap['q_' + id] = true;
  J().toast(`<b>Nouvelle quête :</b> ${q.n}`);
  if (window.Sons) window.Sons.jouer('niveau');
}
function terminer(id, xp){
  const S = J().S, q = D.QUETES[id]; if (!q || S.drap['qf_' + id]) return;
  S.drap['q_' + id] = true; S.drap['qf_' + id] = true;
  J().toast(`<b>Quête accomplie :</b> ${q.n}`);
  if (xp) J().gagneXp(xp);
}
const enCours = (S, id) => !!S.drap['q_' + id] && !S.drap['qf_' + id];
const finie = (S, id) => !!S.drap['qf_' + id];
function journal(S){
  const T = I().T;
  const qs = Object.keys(D.QUETES).filter(id => S.drap['q_' + id]);
  if (!qs.length) return '<p>Aucune quête pour l\'instant. Parlez aux gens : ils ont tous besoin de quelque chose.</p>';
  const bloc = (titre, liste) => liste.length ? `<h3 style="font-size:.85em;margin:14px 0 6px">${titre}</h3>` + liste.map(id => {
    const q = D.QUETES[id], f = finie(S, id);
    const et = f ? (q.fin || 'Accomplie.') : (typeof q.etape === 'function' ? q.etape(S) : q.etape);
    return `<div class="item quete ${f ? 'finie' : ''}"><b>${q.n}</b> <span class="note">· ${q.lieu}</span><p>${et}</p></div>`;
  }).join('') : '';
  const actives = qs.filter(id => !finie(S, id)), faites = qs.filter(id => finie(S, id));
  const ordre = t => actives.filter(id => (D.QUETES[id].type || 'secondaire') === t);
  return bloc('Quêtes des compagnons', ordre('compagnon')) + bloc('Quêtes', ordre('secondaire')) + bloc('Accomplies', faites);
}
const css = document.createElement('style');
css.textContent = `.item.quete p{margin:.3em 0 0}.item.quete.finie{opacity:.6}.item.quete.finie b::after{content:' ✔';color:var(--vert)}`;
document.head.appendChild(css);

window.Monde = Object.assign(window.Monde || {}, {journal, demarrer, terminer, enCours, finie, versMonde, surHF, LIEU_DONJON});
})();
