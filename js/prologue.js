/* ==========================================================
   LE SERMENT DES CENDRES — Prologue : La nuit du Concile
   Contenu du jeu : personnages, preuves, scènes.
   ========================================================== */
(function(){
const D = window.DONNEES = window.DONNEES || {};
const J = () => window.Jeu;
const allie = S => S.allie ? D.ALLIES[S.allie].court : '';

D.DEPART = 'arrivee';
D.SEUILS_NIVEAU = [0, 50, 130, 250];
D.RUPTURE_NOM = 'Frappe des Lames Grises';

/* ---------------- Création ---------------- */
D.ORIGINES = {
  orvane:     {n:'Orvane',     st:{CHA:1}, d:'Plaines et forteresses blanches. Les chevaliers vous parlent volontiers.'},
  ysmerie:    {n:'Ysmérie',    st:{PER:1}, d:'La Sylve-aux-Murmures. Vous voyez ce que les autres ne regardent pas.'},
  sombrecime: {n:'Sombrecime', st:{FOR:1}, d:'Les mines et les forges. Vous êtes plus solide que la moyenne.'}
};
D.VOCATIONS = {
  lame:      {n:'Lame',         st:{FOR:2, AGI:1}, tech:'taille',  img:'portraits/heros_lame',      d:'L\'épée avant les mots.'},
  eclaireur: {n:'Éclaireur',    st:{AGI:2, PER:1}, tech:'rafale',  img:'portraits/heros_eclaireur', d:'Rapide, discret, rien ne vous échappe.'},
  lettre:    {n:'Lettré',       st:{ESP:2, PER:1}, tech:'motfeu',  img:'portraits/heros_lettre',    d:'Les livres, les runes, et un peu de magie.'},
  parleur:   {n:'Beau-parleur', st:{CHA:2, ESP:1}, tech:'deroute', img:'portraits/heros_parleur',   d:'Vous faites parler les gens, et taire les autres.'}
};
D.TECHNIQUES = {
  taille:   {n:'Taille-croix',       cout:3, cible:'ennemi', puiss:6,             d:'Un coup puissant.'},
  rafale:   {n:'Coups rapides',      cout:3, cible:'ennemi', puiss:0, coups:2,    d:'Deux attaques rapides.'},
  motfeu:   {n:'Mot de feu',         cout:3, cible:'ennemi', fixe:9, el:'feu',    d:'Ignore l\'armure. Élément feu.'},
  deroute:  {n:'Réplique cinglante', cout:3, cible:'ennemi', fixe:3, etourdit:1,  d:'Déstabilise : la cible perd son prochain tour.'},
  bouclier: {n:'Coup de bouclier',   cout:3, cible:'ennemi', puiss:1, etourdit:1, d:'Frappe et étourdit.'},
  lumiere:  {n:'Lumière ancienne',   cout:3, cible:'ennemi', fixe:8, el:'lumiere',d:'Élément lumière. Les morts la craignent.'},
  baume:    {n:'Baume d\'archive',   cout:4, cible:'allie',  soin:12,             d:'Soigne 12 PV.'}
};
D.ARMES = {
  epee_grise:   {n:'Épée de Lame Grise', atk:2, el:null, d:'L\'épée réglementaire de votre ordre. Simple, fiable.'},
  lame_cendre1: {n:'Lame de Cendre — I, Rouillée', atk:3, el:null,
    d:'Une vieille épée tirée d\'un tombeau. Le pommeau porte un symbole effacé. Niveau d\'Éveil I sur V. <i>Trois fragments d\'écaille pourraient la réveiller.</i>'}
};
D.ALLIES = {
  dorran: {n:'Capitaine Dorran Hale', court:'Dorran', img:'portraits/dorran', pvMax:34, psMax:8,  atk:6, def:4, agi:2, tech:['bouclier']},
  neris:  {n:'Néris, l\'Archiviste',  court:'Néris',  img:'portraits/neris',  pvMax:22, psMax:12, atk:3, def:2, agi:3, tech:['lumiere','baume']}
};

/* ---------------- Ennemis ---------------- */
D.ENNEMIS = {
  rat:    {n:'Rat-cendre', img:'ennemis/rat_cendre', pv:9,  atk:4, def:1, agi:3, faible:['feu']},
  gisant: {n:'Le Gisant',  img:'ennemis/gisant',     pv:50, atk:6, def:3, agi:1, faible:['lumiere','feu'], special:'souffle_tombeau', boss:true}
};
D.RENCONTRES = {
  rats:   {ennemis:[['rat','Rat-cendre A'],['rat','Rat-cendre B'],['rat','Rat-cendre C']], xp:20, intro:'Les rats se jettent sur vous !'},
  gisant: {ennemis:[['gisant']], xp:60, intro:'Le Gisant lève son épée de pierre.'}
};
D.SPECIAUX = {
  souffle_tombeau(u, C, o){
    o.log(`<b>${u.nom} — Souffle du tombeau !</b> Un vent glacé balaie la salle.`);
    o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 5, null));
  }
};

/* ---------------- Preuves ---------------- */
D.PREUVES = {
  corps:    {n:'Le corps du roi',        d:'Aucune blessure. Le roi Aldric est assis dans son fauteuil, comme endormi.'},
  levres:   {n:'Des lèvres grises',      d:'Les lèvres du roi ont une teinte gris cendre. Un poison ?'},
  couronne: {n:'La couronne vide',       d:'La sertissure du Cœur-Braise a été forcée avec un outil fin. Un travail propre et rapide.'},
  suie:     {n:'Suie dorée',             d:'Une poussière dorée et grasse sur la sertissure de la couronne. On voit la même sur les encensoirs des prêtres de la Flamme.'},
  coupe:    {n:'La coupe du roi',        d:'Une lie grisâtre au fond de la coupe d\'argent. Le vin d\'Orvane est rouge sombre.'},
  aureole:  {n:'Une trace sur la table', d:'Une trace ronde et humide, là où une coupe était posée. La coupe a disparu.'},
  plume:    {n:'Une plume noire',        d:'Une plume de corbeau coincée dans le loquet du balcon. La nuit, les corbeaux dorment.'},
  lettre:   {n:'Lettre à demi brûlée',   d:'« Père, ne faites pas cela. Il dort depuis mille ans. Si vous descendez… » Une écriture fine et élégante.'},
  registre: {n:'Le registre de garde',   d:'Entre minuit et une heure, aucune signature de garde à la porte du roi.'},
  passage:  {n:'Le passage secret',      d:'Derrière la tapisserie de la chambre, un escalier descend vers les caves et la bibliothèque interdite. La chambre n\'était pas vraiment fermée.'},
  page:     {n:'La page arrachée',       d:'Dans le traité des poisons de la bibliothèque interdite, la page « Sève de Cendreuse » a été arrachée. Les bords sont nets et récents.'},
  manche:   {n:'Ce que cache Néris',     d:'Dans la bibliothèque interdite, Néris a glissé une page pliée dans sa manche, en croyant que personne ne la voyait.'}
};

/* ---------------- Codex ---------------- */
D.CODEX = {
  lames_grises: {n:'Les Lames Grises', t:'<p>Ordre neutre d\'enquêteurs et de gardes, attaché au Bastion d\'Équinoxe. Une Lame Grise jure de ne servir aucune couronne. C\'est pour cela qu\'on lui confie la sécurité du Concile, et qu\'on ne l\'aime nulle part.</p>'},
  coeur_braise: {n:'Le Cœur-Braise', t:'<p>Au centre de chaque couronne des trois royaumes rougeoie une pierre chaude comme une braise. Les livres disent que c\'est le cœur d\'un dragon vaincu par les rois fondateurs, et que sa chaleur fait pousser les blés et tient la magie.</p><p>Celui d\'Orvane brille moins qu\'avant. Tout le monde l\'a remarqué. Personne ne le dit.</p>'},
  serment_officiel: {n:'Chronique de la Nuit du Serment', t:'<p><i>Version officielle, copiée dans toutes les écoles :</i> « En l\'an zéro, les trois héros Aldric, Sylvaine et Thorgrûm abattirent les cinq dragons qui tenaient les peuples en esclavage. De leurs cœurs, ils firent trois couronnes, et de leur victoire trois royaumes libres. »</p><p>Dans l\'exemplaire de la bibliothèque interdite, une main inconnue a écrit dans la marge, à l\'encre brune : <b>« Menteurs. »</b></p>'},
  puits: {n:'L\'inscription du puits', t:'<p>Des runes anciennes, à demi effacées, autour de la margelle : « Ici veillent ceux qui portent la cendre. Tant qu\'un seul se souvient, le Souffle tient. »</p>'},
  lame_cendre: {n:'La Lame de Cendre', t:'<p>Une épée trouvée dans les mains d\'un gisant, sous le Bastion. Sous la rouille, on devine des runes. Quand vous la tenez, la cicatrice de votre main gauche devient tiède.</p><p class="note">Niveau d\'Éveil I sur V. Ce que l\'épée a encore à raconter se révélera quand elle s\'éveillera.</p>'},
  cendreuse: {n:'La Sève de Cendreuse', t:'<p>Selon la Haute-Druidesse, une plante qui ne pousse qu\'au cœur de la Sylve-aux-Murmures. Sa sève tue sans douleur et grise les lèvres. Peu de gens savent encore la reconnaître.</p>'}
};

/* ---------------- Suspects ---------------- */
D.SUSPECTS = {
  aelis: {n:'Princesse Aëlis d\'Orvane', court:'Aëlis', img:'portraits/aelis', titre:'Fille du roi, héritière du trône',
    d:'Brillante, froide, très contrôlée.', connu:S => true,
    rejet:'Je ne vois pas le rapport.',
    notes:[
      {si:S => S.drap.aelis_coupe, t:'Au banquet, elle surveillait la coupe de son père. Ses doigts se crispaient à chaque gorgée.'},
      {si:S => S.drap.casse_aelis, t:'Elle est allée voir son père cette nuit pour le supplier de renoncer à « descendre ». Elle vous attend à Haute-Ferre.'}
    ],
    casse:[{preuves:['lettre'], drap:'casse_aelis', scene:'i_aelis_ok'}]},
  seren: {n:'Seren Valcroix', court:'Seren', img:'portraits/seren', titre:'Haute-Druidesse d\'Ysmérie',
    d:'Sage, ironique, très âgée malgré son visage jeune.', connu:S => true,
    rejet:'Vous me montrez des choses, Lame Grise. Montrez-moi plutôt ce qui compte.',
    notes:[
      {si:S => S.drap.seren_feu, t:'« La forêt rêve mal en ce moment. Elle rêve de feu. »'},
      {si:S => S.drap.casse_seren, t:'Elle a reconnu le poison : la Sève de Cendreuse, qui ne pousse qu\'au cœur de la Sylve. Elle vous attend à Lysandre.'}
    ],
    casse:[{preuves:['levres','coupe'], drap:'casse_seren', scene:'i_seren_ok'}]},
  morvann: {n:'Hiérarque Morvann', court:'Morvann', img:'portraits/morvann', titre:'Chef de l\'Église de la Flamme, Sombrecime',
    d:'Prêtre-forgeron charismatique, le visage marqué de brûlures. Porte toujours un reliquaire à la main droite.', connu:S => true,
    rejet:'La Flamme n\'a pas de temps pour vos babioles.',
    notes:[
      {si:S => S.drap.morvann_rdv, t:'Il devait voir le roi en secret cette nuit.'},
      {si:S => S.drap.casse_morvann, t:'Face à la suie dorée, sa main qui tient le reliquaire a tremblé.'},
      {si:S => S.drap.morvann_lapsus, t:'Il a laissé échapper : « Le roi était vivant quand… » avant de s\'interrompre.'}
    ],
    casse:[{preuves:['suie'], drap:'casse_morvann', scene:'i_morvann_ok'}]},
  dorran: {n:'Capitaine Dorran Hale', court:'Dorran', img:'portraits/dorran', titre:'Chef de la garde royale d\'Orvane',
    d:'Loyal, usé, trente ans au service des rois.', connu:S => true,
    rejet:'Je n\'ai rien à dire là-dessus.',
    notes:[
      {si:S => S.drap.dorran_jeton, t:'Il porte un jeton de jeu des Frères du Chemin, les brigands de la Sylve.'},
      {si:S => S.drap.casse_dorran, t:'Il a quitté son poste une heure, entre minuit et une heure, pour un créancier des Frères du Chemin.'}
    ],
    casse:[{preuves:['registre'], drap:'casse_dorran', scene:'i_dorran_ok'}]},
  neris: {n:'Néris', court:'Néris', img:'portraits/neris', titre:'Archiviste du Bastion',
    d:'Discrète, myope, dévouée à ses livres. Seule à posséder la clé de la bibliothèque interdite.', connu:S => true,
    rejet:'C\'est intéressant, sans doute. Mais pas pour moi.',
    notes:[
      {si:S => S.drap.neris_vu, t:'Vous l\'avez vue cacher une page dans sa manche, dans la bibliothèque interdite.'},
      {si:S => S.drap.casse_neris_page, t:'Elle détourne les soupçons vers le capitaine : « Je ne suis pas la seule à connaître les passages. »'},
      {si:S => S.drap.casse_neris_manche, t:'Elle a avoué avoir pris la page sur la Sève de Cendreuse, « pour savoir si on pouvait soigner ce poison ». Ce n\'est pas toute la vérité.'}
    ],
    casse:[
      {preuves:['manche'], drap:'casse_neris_manche', scene:'i_neris_manche'},
      {preuves:['page','passage'], drap:'casse_neris_page', scene:'i_neris_page'}
    ]},
  ilian: {n:'Ilian Corbeau', court:'Ilian', img:'portraits/ilian', titre:'Barde',
    d:'Charmeur, drôle, menteur assumé. Il est partout à la fois.', connu:S => true,
    rejet:'Joli. Je pourrais en faire une chanson. Une courte.',
    notes:[
      {si:S => S.drap.ilian_offre, t:'Il vend des informations « aux gens honnêtes ».'},
      {si:S => S.drap.casse_ilian, t:'Il était sur le balcon voisin. Il a vu deux personnes entrer chez le roi, à des moments différents. Il vend leurs noms cent couronnes chacun.'}
    ],
    casse:[{preuves:['plume'], drap:'casse_ilian', scene:'i_ilian_ok'}]}
};

/* ---------------- Donjon : les caves du Bastion ---------------- */
D.TITRE_DONJON = 'Les caves du Bastion';
D.SALLES = {
  entree:       {n:'Le passage',            x:0, y:0, img:'lieux/caves_entree',          adj:['couloir','cellier'],          scene:S => null},
  couloir:      {n:'Le couloir',            x:1, y:0, img:'lieux/couloir_piege',          adj:['entree','bibliotheque','ossuaire'], scene:S => S.donjon.faites.couloir ? null : 'r_couloir'},
  bibliotheque: {n:'La bibliothèque interdite', x:2, y:0, img:'lieux/bibliotheque_interdite', adj:['couloir'],              scene:S => 'r_biblio'},
  cellier:      {n:'Le cellier',            x:0, y:1, img:'lieux/cellier',               adj:['entree','puits'],             scene:S => S.donjon.faites.cellier ? null : 'r_cellier'},
  ossuaire:     {n:'L\'ossuaire',           x:1, y:1, img:'lieux/ossuaire',              adj:['couloir','escalier'],         scene:S => S.donjon.faites.ossuaire ? 'r_ossuaire_vide' : 'r_ossuaire'},
  puits:        {n:'Le vieux puits',        x:0, y:2, img:'lieux/puits',                 adj:['cellier'],                    scene:S => S.donjon.faites.puits ? null : 'r_puits'},
  escalier:     {n:'L\'escalier',           x:1, y:2, img:'lieux/escalier_grille',       adj:['ossuaire'],                   scene:S => 'r_escalier'}
};
D.COMMENTAIRE_PLAN = (S, T) => {
  const f = S.donjon.faites;
  if (S.allie === 'neris') return T.note(f.ossuaire ? 'Néris : « La grille de l\'escalier doit être ouverte, maintenant. »' : 'Néris lève la lanterne : « Ces caves datent d\'avant le Bastion. Bien avant. »');
  return T.note(f.ossuaire ? 'Dorran : « On remonte. Le Concile va se réveiller. »' : 'Dorran garde la main sur son épée : « Je n\'aime pas les endroits sans fenêtre. »');
};

/* ==========================================================
   SCÈNES
   ========================================================== */
/* ---------- Les caves en plateau (façon HeroQuest) ---------- */
D.PLATEAUX = D.PLATEAUX || {};
D.PLATEAUX.caves = {
  titre:'Les caves du Bastion',
  carte: window.Explo.construire({w:22, h:16,
    salles:[['e',1,1,4,3], ['b',16,1,20,4], ['c',1,7,5,10], ['o',9,6,14,10], ['p',1,12,4,14], ['s',17,12,20,14]],
    couloirs:[[6,2,14,2], [2,5,2,5], [11,3,11,4], [7,8,7,8], [16,8,18,8], [18,9,18,10]],
    portes:[[5,2],[15,2],[2,4],[2,6],[11,5],[6,8],[8,8],[15,8],[18,11]],
    secrets:[[2,11]],
    objets:[['H',6,2], ['T',9,2], ['T',13,2], ['R',2,8], ['R',4,9], ['R',3,10], ['C',1,7], ['G',12,8]],
    depart:[2,2]}),
  salles:{
    e:{n:'Le passage', d:'Le bas de l\'escalier secret. La poussière des marches est fraîchement marquée.'},
    b:{n:'La bibliothèque interdite', scene:S => 'r_biblio'},
    c:{n:'Le cellier', d:'Des tonneaux éventrés, une odeur de vin tourné.'},
    o:{n:'L\'ossuaire', d:S => S.drap.gisant_vaincu ? 'Des gravats, des os, et le silence.' : 'Des niches pleines d\'os. Au centre, un tombeau de pierre noire.'},
    p:{n:'Le vieux puits', scene:S => S.donjon.faites.puits ? null : 'r_puits'},
    s:{n:'L\'escalier', scene:S => 'r_escalier'}
  },
  objets:{
    H:{type:'evenement', texte:'Des fentes régulières dans les murs, à hauteur de poitrine. Un piège ? Fouillez avant d\'avancer.'},
    T:{type:'piege', test:['AGI',12], degats:6, texte:'Une volée de dards rouillés jaillit des murs !'},
    R:{type:'monstre', nom:'Rats-cendre', img:'ennemis/rat_cendre', rencontre:'rats', groupe:true},
    C:{type:'coffre', butin:{potion:1}, texte:'Dans un tonneau à demi effondré, un flacon oublié.'},
    G:{type:'monstre', nom:'Le Gisant', img:'ennemis/gisant', avant:'r_ossuaire'}
  },
  commentaire:(S, T) => S.allie === 'neris'
    ? T.note(S.drap.gisant_vaincu ? 'Néris : « La grille de l\'escalier doit être ouverte, maintenant. »' : 'Néris lève la lanterne : « Ces caves datent d\'avant le Bastion. Bien avant. »')
    : T.note(S.drap.gisant_vaincu ? 'Dorran : « On remonte. Le Concile va se réveiller. »' : 'Dorran garde la main sur son épée : « Je n\'aime pas les endroits sans fenêtre. »')
};

const SC = D.SCENES = {};

// Scène générique de résultat (après un jet de dé, par exemple)
SC._resultat = {
  img: S => {
    if (!S.tmp) return '';
    if (S.tmp.img) return S.tmp.img;
    if (S.tmp.retour === 'plan') return J().imgSalle();
    return (D.SCENES[S.tmp.retour] || {}).img;
  },
  texte: S => S.tmp ? S.tmp.texte : '',
  choix: S => [{l:'Continuer', va: S.tmp ? S.tmp.retour : 'arrivee'}]
};

/* ---------- Arrivée ---------- */
SC.arrivee = {
  img:'lieux/bastion_exterieur', temps:'Jour 1 — le soir', titre:'Le Bastion d\'Équinoxe',
  texte:(S, T) => T.P(
    `Le Bastion d'Équinoxe se dresse là où les trois royaumes se touchent : une citadelle de pierre grise posée sur un éperon, avec trois portes, une par royaume. Aucune n'est plus haute que les autres. On a mis cent ans à se mettre d'accord là-dessus.`,
    `Vous êtes ${S.nom}, Lame Grise. Votre ordre ne sert aucune couronne, et c'est pour cela qu'on lui confie la sécurité du Concile. Maître Ossian vous a confié cette mission en deux phrases : « Ouvre les yeux. Ne prends aucun parti. »`,
    {orvane:`Dans la cour, les chevaliers d'Orvane reconnaissent votre accent des plaines et vous saluent d'un signe de tête. Pour eux, vous êtes encore un peu de la maison.`,
     ysmerie:`Dans la cour, deux druides remarquent la feuille de frêne tressée à votre poignet. Quelqu'un de la Sylve, parti servir le Bastion : ils ne savent pas s'ils doivent sourire.`,
     sombrecime:`Dans la cour, les prêtres de la Flamme vous regardent de travers. On ne quitte pas Sombrecime pour servir une citadelle neutre. Pas sans raison.`}[S.origine],
    `Sur le dos de votre main gauche, la vieille cicatrice grise vous démange. Elle fait ça par temps d'orage. Il n'y a pas d'orage.`
  ),
  choix:[{l:'Entrer dans la grande salle du banquet', va:'banquet'}]
};

/* ---------- Banquet ---------- */
const parle = (S, k) => { S.drap['parle_'+k] = true; S.drap.parles = (S.drap.parles||0) + 1; };
const peutParler = (S, k) => !S.drap['parle_'+k] && (S.drap.parles||0) < 3;
SC.banquet = {
  img:'lieux/grande_salle_banquet', temps:'Jour 1 — le banquet', titre:'Le banquet du Concile',
  entree:(S) => { J().ajouteCodex('coeur_braise'); },
  texte:(S, T) => {
    const n = 3 - (S.drap.parles||0);
    return T.P(
      `La grande salle sent la cire, le vin chaud et la méfiance. Trois tables, une par royaume, et une quatrième au centre pour ceux qui n'appartiennent à personne.`,
      `Le roi Aldric IX d'Orvane préside : un homme massif aux yeux fatigués. Au centre de sa couronne, le Cœur-Braise rougeoie faiblement, comme une braise sous la cendre. Près de lui, sa fille, la princesse <b>Aëlis</b>, ne touche pas à son assiette. Le capitaine <b>Dorran Hale</b> se tient derrière eux et ne boit que de l'eau.`,
      `À la table d'Ysmérie, la Haute-Druidesse <b>Seren Valcroix</b> sourit à quelque chose que personne n'a dit. À celle de Sombrecime, le Hiérarque <b>Morvann</b> fait tourner un reliquaire dans sa main brûlée. Au centre, <b>Néris</b> l'archiviste lit sous la table, et un barde, <b>Ilian Corbeau</b>, chante faux exprès pour faire rire.`,
      n > 0 ? `Vous avez le temps de parler à <b>${n}</b> personne${n>1?'s':''} avant que les cloches ne sonnent la fin du banquet.` : `Les cloches sonnent. Le banquet est fini.`
    );
  },
  choix:[
    {l:'Parler à la princesse Aëlis',        si:S => peutParler(S,'aelis'),   fx:S => parle(S,'aelis'),   va:'b_aelis'},
    {l:'Parler à la Haute-Druidesse Seren',  si:S => peutParler(S,'seren'),   fx:S => parle(S,'seren'),   va:'b_seren'},
    {l:'Parler au Hiérarque Morvann',        si:S => peutParler(S,'morvann'), fx:S => parle(S,'morvann'), va:'b_morvann'},
    {l:'Parler au capitaine Dorran',         si:S => peutParler(S,'dorran'),  fx:S => parle(S,'dorran'),  va:'b_dorran'},
    {l:'Parler à Néris l\'archiviste',       si:S => peutParler(S,'neris'),   fx:S => parle(S,'neris'),   va:'b_neris'},
    {l:'Écouter le barde Ilian',             si:S => peutParler(S,'ilian'),   fx:S => parle(S,'ilian'),   va:'b_ilian'},
    {l:S => (S.drap.parles||0) >= 3 ? 'Regagner votre chambre' : 'Quitter le banquet plus tôt', va:'nuit'}
  ]
};
const retourBanquet = {l:'Retourner dans la salle', va:'banquet'};

SC.b_aelis = {
  img:'portraits/aelis', titre:'Aëlis d\'Orvane',
  texte:(S, T) => T.P(
    `La princesse vous détaille avec une politesse parfaite et parfaitement froide.`,
    T.dit('Aëlis', `Une Lame Grise. Mon père dit que vous êtes les seuls gens honnêtes du continent. Il dit ça parce que vous ne votez pas.`),
    S.origine === 'orvane' ? T.dit('Aëlis', `Vous êtes d'Orvane. Alors vous savez qu'on ne demande pas à une princesse pourquoi elle ne mange pas.`) : ''
  ),
  choix:[
    {l:'Remarquer pourquoi elle ne mange rien', test:['PER',11],
      ok:{texte:(S,T) => T.P(`Elle ne regarde pas son assiette : elle regarde la coupe de son père. Chaque fois que le roi boit, ses doigts se crispent sur la nappe.`), fx:S => { S.drap.aelis_coupe = true; }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(`Elle suit votre regard et vous sourit. Vous avez l'impression d'avoir été lu(e) comme une lettre ouverte.`), retour:'banquet'}},
    retourBanquet
  ]
};
SC.b_seren = {
  img:'portraits/seren', titre:'Seren Valcroix',
  texte:(S, T) => T.P(
    `La Haute-Druidesse regarde votre main gauche avant de regarder votre visage.`,
    T.dit('Seren', `Vous avez une jolie cicatrice. Prenez-en soin. On n'en fait plus des comme ça.`)
  ),
  choix:[
    {l:'L\'interroger sur la Sylve', test:['ESP',12],
      ok:{texte:(S,T) => T.P(T.dit('Seren', `La forêt rêve mal, en ce moment. Elle rêve de feu.`), `Elle n'ajoute rien, mais elle regarde la couronne du roi en disant cela.`), fx:S => { S.drap.seren_feu = true; }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(T.dit('Seren', `La Sylve va bien, merci. Elle vous salue.`), `Vous ne savez pas si c'est une plaisanterie.`), retour:'banquet'}},
    retourBanquet
  ]
};
SC.b_morvann = {
  img:'portraits/morvann', titre:'Le Hiérarque Morvann',
  texte:(S, T) => T.P(
    `De près, les brûlures du Hiérarque dessinent une carte sur sa joue. Il ne lâche pas son reliquaire.`,
    T.dit('Morvann', `La Flamme ne craint pas la neutralité, Lame Grise. Elle craint seulement de s'éteindre.`),
    S.origine === 'sombrecime' ? T.dit('Morvann', `Et vous, enfant de Varkhal, vous avez cru qu'on pouvait vivre loin du feu ?`) : ''
  ),
  choix:[
    {l:'Gagner sa confiance', test:['CHA',13],
      ok:{texte:(S,T) => T.P(`Il se penche vers vous.`, T.dit('Morvann', `Le roi et moi devons nous voir cette nuit. En privé. Gardez ça pour vous, et Sombrecime s'en souviendra.`)), fx:S => { S.drap.morvann_rdv = true; }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(T.dit('Morvann', `Allez flatter quelqu'un d'autre.`)), retour:'banquet'}},
    retourBanquet
  ]
};
SC.b_dorran = {
  img:'portraits/dorran', titre:'Le capitaine Dorran Hale',
  texte:(S, T) => T.P(
    `Le capitaine vous répond sans quitter le roi des yeux.`,
    T.dit('Dorran', `Trois gardes à la porte du roi, relève toutes les deux heures, et moi entre minuit et l'aube. Personne n'entre. C'est tout ce que vous avez besoin de savoir.`)
  ),
  choix:[
    {l:'L\'observer attentivement', test:['PER',12],
      ok:{texte:(S,T) => T.P(`Il fait rouler un jeton entre ses doigts, comme un tic. Un jeton de bois noir, gravé d'une patte de loup : la marque des <b>Frères du Chemin</b>, les brigands de la Sylve. On ne joue pas avec eux sans finir par leur devoir quelque chose.`), fx:S => { S.drap.dorran_jeton = true; }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(`Un soldat fatigué, rien de plus. Ou alors il cache bien son jeu.`), retour:'banquet'}},
    retourBanquet
  ]
};
SC.b_neris = {
  img:'portraits/neris', titre:'Néris l\'archiviste',
  texte:(S, T) => T.P(
    `Néris ferme son livre à regret.`,
    T.dit('Néris', `La bibliothèque interdite est fermée depuis deux cents ans. Je suis la seule à en avoir la clé. C'est un honneur très ennuyeux.`)
  ),
  choix:[
    {l:'Parler d\'histoire avec elle', test:['ESP',11],
      ok:{texte:(S,T) => T.P(`Elle s'anime. Vous parlez de la Nuit du Serment, des trois héros, des cinq dragons.`, T.dit('Néris', `Les livres ne mentent pas, vous savez. Ce sont les lecteurs qui mentent.`), `Elle a dit ça avec une tristesse étrange.`), fx:S => { S.drap.neris_histoire = true; J().ajouteCodex('serment_officiel'); }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(`Elle répond poliment, puis rouvre son livre. La conversation est finie.`), retour:'banquet'}},
    retourBanquet
  ]
};
SC.b_ilian = {
  img:'portraits/ilian', titre:'Ilian Corbeau',
  texte:(S, T) => T.P(
    `Le barde termine une ballade sur un roi qui mange ses propres chevaux, puis s'assoit à côté de vous comme un vieil ami.`,
    T.dit('Ilian', `Une Lame Grise ! Je n'en avais jamais vu de près. Vous avez l'air moins ennuyeux que dans les chansons.`)
  ),
  choix:[
    {l:'Le faire parler', test:['CHA',11],
      ok:{texte:(S,T) => T.P(`Il baisse la voix.`, T.dit('Ilian', `Si vous entendez quelque chose cette nuit, venez me voir avant les autres. Je fais des prix aux gens honnêtes. Ils sont si rares.`)), fx:S => { S.drap.ilian_offre = true; }, retour:'banquet'},
      ko:{texte:(S,T) => T.P(`Il vous raconte trois histoires drôles et pas une seule vraie.`), retour:'banquet'}},
    retourBanquet
  ]
};

/* ---------- La nuit ---------- */
SC.nuit = {
  img:'lieux/chambre_joueur_nuit', temps:'Jour 1 — la nuit', titre:'La nuit',
  texte:(S, T) => T.P(
    `Votre chambre est une cellule étroite dans la tour des Lames. Vous vous endormez en pensant à la braise faible au centre de la couronne.`,
    `Vous rêvez d'un œil. Immense, doré, fendu comme celui d'un chat. Il vous regarde à travers la pierre.`,
    `Un cri vous réveille. Un cri d'homme, long, qui se brise. Il vient de l'aile royale.`
  ),
  choix:[{l:'Prendre votre épée et courir', va:'chambre_roi'}]
};

SC.chambre_roi = {
  img:'lieux/chambre_roi', temps:'Jour 2 — une heure du matin', titre:'La chambre du roi',
  texte:(S, T) => T.P(
    `Devant les appartements royaux, le capitaine Dorran tient son épée à la main, blanc comme un linge. La porte était fermée de l'intérieur : il a fallu la forcer.`,
    `Le roi Aldric est assis dans son fauteuil, près de la cheminée. Il a l'air de dormir. Sur la petite table, sa couronne. Au centre, là où rougeoyait le Cœur-Braise, il n'y a plus qu'un trou noir.`,
    `Néris l'archiviste arrive en chemise de nuit, une lanterne à la main. Elle s'arrête net sur le seuil.`,
    T.dit('Dorran', `Personne n'entre ! Personne !`),
    T.dit('Néris', `Il faut prévenir le Concile. Mais pas avant que quelqu'un de neutre ait regardé.`),
    `Vous êtes la seule Lame Grise réveillée. La règle du Bastion est claire : vous examinez la scène avec un témoin. L'autre ira réveiller le Concile.`
  ),
  choix:[
    {l:'Garder le capitaine Dorran avec vous', fort:true, fx:S => { S.allie = 'dorran'; S.equipe = ['dorran']; }, va:'enquete_chambre'},
    {l:'Garder Néris l\'archiviste avec vous', fort:true, fx:S => { S.allie = 'neris'; S.equipe = ['neris']; }, va:'enquete_chambre'}
  ]
};

/* ---------- Enquête dans la chambre ---------- */
const vu = (S, k) => S.drap['vu_'+k];
const voir = k => S => { S.drap['vu_'+k] = true; S.drap.nbvus = (S.drap.nbvus||0) + 1; };
SC.enquete_chambre = {
  img:'lieux/chambre_roi', titre:'La scène du crime',
  texte:(S, T) => T.P(
    S.allie === 'dorran'
      ? `Néris est partie réveiller le Concile. Dorran reste près de la porte, les mâchoires serrées. Il n'a pas regardé le roi une seule fois.`
      : `Dorran est parti réveiller le Concile en jurant. Néris pose sa lanterne sur le manteau de la cheminée et remonte ses lunettes. Ses mains tremblent un peu.`,
    `Vous avez peu de temps avant que la chambre ne se remplisse de monde. Qu'examinez-vous ?`
  ),
  choix:[
    {l:'Examiner le corps du roi', test:['PER',11], si:S => !vu(S,'corps'), fx:voir('corps'),
      ok:{texte:(S,T) => T.P(`Aucune blessure. Pas de sang. Le visage est calme. Mais en approchant la lanterne, vous voyez que ses lèvres ont une couleur étrange : gris cendre.`), fx:S => { J().ajoutePreuve('corps'); J().ajoutePreuve('levres'); }},
      ko:{texte:(S,T) => T.P(`Aucune blessure, pas de sang. Le roi semble s'être endormi. Vous ne voyez rien d'autre.`), fx:S => J().ajoutePreuve('corps')}},
    {l:'Examiner la couronne', si:S => !vu(S,'couronne'), fx:voir('couronne'), va:'h_couronne'},
    {l:'Examiner la petite table', si:S => !vu(S,'table'), fx:voir('table'), va:'h_table'},
    {l:'Examiner le balcon', si:S => !vu(S,'balcon'), fx:voir('balcon'), va:'h_balcon'},
    {l:'Fouiller la cheminée', test:['PER',12], si:S => !vu(S,'cheminee'), fx:voir('cheminee'),
      ok:{texte:(S,T) => T.P(`Dans les cendres encore tièdes, un morceau de lettre a échappé aux flammes. Une écriture fine, élégante :`, `<i>« Père, ne faites pas cela. Il dort depuis mille ans. Si vous descendez… »</i>`, `Le reste a brûlé.`), fx:S => J().ajoutePreuve('lettre')},
      ko:{texte:(S,T) => T.P(`Des cendres, des bûches, rien de lisible.`)}},
    {l:'Demander le registre de garde à Dorran', test:['CHA',13], si:S => S.allie === 'dorran' && !vu(S,'registre'), fx:voir('registre'),
      ok:{texte:(S,T) => T.P(`Il hésite longtemps, puis vous tend le registre. Entre minuit et une heure, la ligne est vide.`, T.dit('Dorran', `Ça n'a rien à voir. Rien.`)), fx:S => { J().ajoutePreuve('registre'); J().loyaute('dorran', -5); }},
      ko:{texte:(S,T) => T.P(`Il serre le registre contre lui.`, T.dit('Dorran', `Ça regarde la garde d'Orvane. Pas le Bastion.`))}},
    {l:'Consulter le registre de garde', si:S => S.allie === 'neris' && !vu(S,'registre'), fx:voir('registre'), va:'h_registre_neris'},
    {l:'Chercher une autre issue', test:['PER',10], si:S => !S.drap.passage_trouve && (S.drap.nbvus||0) < 3,
      ok:'h_tapisserie',
      ko:{texte:(S,T) => T.P(`Les murs sont épais, la fenêtre du balcon donne sur le vide. Pour l'instant, vous ne trouvez rien.`)}},
    {l:'Suivre le courant d\'air derrière la tapisserie', si:S => !S.drap.passage_trouve && (S.drap.nbvus||0) >= 3, va:'h_tapisserie'},
    {l:'Descendre par le passage secret', si:S => S.drap.passage_trouve, va:'caves_intro'}
  ]
};
const retourChambre = {l:'Continuer l\'examen', va:'enquete_chambre'};

SC.h_couronne = {
  img:'objets/couronne_vide', titre:'La couronne',
  entree:S => { J().ajoutePreuve('couronne'); J().ajoutePreuve('suie'); },
  texte:(S, T) => T.P(
    `La couronne d'Orvane est plus lourde que vous ne l'imaginiez. La sertissure qui tenait le Cœur-Braise a été forcée avec un outil fin. Un travail rapide, précis. Pas celui d'un voleur ordinaire.`,
    `Sur le métal, une poussière dorée et grasse colle aux doigts. Vous en avez déjà vu ce soir : elle s'échappait des encensoirs des prêtres de la Flamme.`,
    S.drap.morvann_rdv ? T.note(`Vous repensez au rendez-vous secret dont vous a parlé le Hiérarque.`) : ''
  ),
  choix:[retourChambre]
};
SC.h_table = {
  img:'lieux/chambre_roi', titre:'La petite table',
  entree:S => J().ajoutePreuve(S.allie === 'dorran' ? 'coupe' : 'aureole'),
  texte:(S, T) => S.allie === 'dorran'
    ? T.P(`À côté de la couronne, la coupe d'argent du roi. Il reste un fond de vin. Vous inclinez la coupe vers la lanterne : la lie est grisâtre. Le vin d'Orvane est rouge sombre.`,
        T.dit('Dorran', `Personne n'a touché à rien. J'en réponds sur ma vie.`),
        S.drap.aelis_coupe ? T.note(`Vous repensez aux doigts crispés de la princesse.`) : '')
    : T.P(`À côté de la couronne, une trace ronde et humide, là où une coupe était posée. Mais il n'y a pas de coupe.`,
        T.dit('Néris', `Le roi buvait toujours dans la même coupe d'argent. Elle a dû rouler quelque part.`),
        `Vous cherchez sous les meubles. Rien. Pendant que vous examiniez le reste de la pièce, quelqu'un aurait-il pu la prendre ?`,
        S.drap.aelis_coupe ? T.note(`Vous repensez aux doigts crispés de la princesse.`) : ''),
  choix:[retourChambre]
};
SC.h_balcon = {
  img:'lieux/chambre_roi_balcon', titre:'Le balcon',
  entree:S => J().ajoutePreuve('plume'),
  texte:(S, T) => T.P(
    `Le balcon donne sur trois cents pieds de vide et la nuit. Personne n'est passé par là, sauf à avoir des ailes.`,
    `Coincée dans le loquet de la fenêtre, une plume noire. Une plume de corbeau. Les corbeaux dorment, la nuit. Et le balcon voisin n'est qu'à un bond.`,
    S.drap.ilian_offre ? T.note(`Vous pensez au barde, et à ses « prix pour les gens honnêtes ».`) : ''
  ),
  choix:[retourChambre]
};
SC.h_registre_neris = {
  img:'lieux/chambre_roi', titre:'Le registre de garde',
  entree:S => J().ajoutePreuve('registre'),
  texte:(S, T) => T.P(
    `Le registre est resté sur le tabouret du garde, dans le couloir. Néris le prend avant vous et l'ouvre à la bonne page, comme si elle savait déjà où chercher.`,
    `Elle pose le doigt sur une ligne vide : entre minuit et une heure, personne n'a signé.`,
    T.dit('Néris', `Le capitaine n'était pas à son poste. Je dis ça, je ne dis rien.`)
  ),
  choix:[retourChambre]
};
SC.h_tapisserie = {
  img:'lieux/passage_tapisserie', titre:'Le passage secret',
  entree:S => { S.drap.passage_trouve = true; J().ajoutePreuve('passage'); },
  texte:(S, T) => T.P(
    `La flamme de la lanterne se couche vers le mur. Derrière la grande tapisserie de chasse, un courant d'air froid. Vous soulevez le tissu : une porte basse, et un escalier qui descend dans le noir.`,
    `La chambre n'était pas fermée. Pas vraiment.`,
    S.allie === 'neris'
      ? T.dit('Néris', `Les anciens passages de service… Je croyais qu'ils étaient murés depuis des siècles.`) + T.note(`Elle ne paraît pas aussi surprise qu'elle le dit.`)
      : T.dit('Dorran', `Trente ans que je garde des rois, et personne ne m'a parlé de ça.`) + T.note(`Il a l'air sincèrement furieux.`),
    `Si vous descendez maintenant, vous ne pourrez plus examiner la chambre : le Concile sera là dans quelques minutes.`
  ),
  choix:[
    {l:'Descendre dans le passage', va:'caves_intro'},
    {l:'Finir d\'examiner la chambre d\'abord', va:'enquete_chambre'}
  ]
};

/* ---------- Les caves ---------- */
SC.caves_intro = {
  img:'lieux/caves_entree', temps:'Jour 2 — avant l\'aube', titre:'Sous le Bastion',
  entree:S => { S.drap.dans_caves = true; },
  texte:(S, T) => T.P(
    `L'escalier tourne longtemps. L'air sent le salpêtre, puis quelque chose de plus ancien, comme une pierre qui aurait brûlé il y a très longtemps.`,
    `${allie(S)} tient la lanterne. En bas, plusieurs passages partent dans le noir. Quelqu'un est venu ici cette nuit : la poussière des marches est fraîchement marquée.`,
    T.note(`Vous entrez dans votre premier souterrain. Explorez les salles sur le plan ; certaines cachent des combats, des pièges ou des indices.`)
  ),
  choix:[{l:'Explorer les caves', fx:S => J().entrerPlateau('caves'), va:null}]
};
const retourPlan = {l:'Retour au plan des caves', plan:true};

SC.r_cellier = {
  img:'lieux/cellier', titre:'Le cellier',
  texte:(S, T) => T.P(
    `Des tonneaux éventrés, une odeur de vin tourné. Entre les tonneaux, des yeux rouges. Trois rats, gros comme des chiens, au pelage gris de cendre. Ils ne fuient pas la lumière.`
  ),
  choix:[
    {l:'Combattre', combat:'rats', victoire:'r_cellier_gagne'},
    {l:'Les contourner sans bruit', test:['AGI',13],
      ok:{texte:(S,T) => T.P(`Vous longez le mur dans l'ombre. Les rats ne vous voient pas. Mais vous n'avez pas pu fouiller le cellier.`), fx:S => { S.donjon.faites.cellier = true; }, retour:'plan'},
      ko:'r_cellier_surpris'},
    retourPlan
  ]
};
SC.r_cellier_surpris = {
  img:'lieux/cellier', titre:'Repéré',
  texte:(S, T) => T.P(`Une dalle bascule sous votre pied. Les trois rats se retournent d'un seul mouvement.`),
  choix:[{l:'Combattre', combat:'rats', victoire:'r_cellier_gagne'}]
};
SC.r_cellier_gagne = {
  img:'lieux/cellier', titre:'Le cellier',
  entree:S => { S.donjon.faites.cellier = true; S.inv.potion++; J().toast('Vous trouvez une <b>potion de soin</b>.'); },
  texte:(S, T) => T.P(
    `Les rats ne bougent plus. Leur pelage gris laisse sur vos doigts une poudre qui ressemble à de la cendre.`,
    `Dans un tonneau à demi effondré, un flacon de potion oublié par un intendant prudent.`
  ),
  choix:[retourPlan]
};

SC.r_couloir = {
  img:'lieux/couloir_piege', titre:'Le couloir',
  texte:(S, T) => T.P(
    `Un couloir étroit, aux dalles disjointes. Des fentes régulières dans les murs, à hauteur de poitrine. Ce n'est pas de la maçonnerie : c'est un piège.`,
    `Les traces de pas dans la poussière ont évité certaines dalles. Quelqu'un connaissait le chemin.`
  ),
  choix:[
    {l:'Avancer en sondant les dalles', test:['PER',12], ok:'r_couloir_ok', ko:'r_couloir_ko'},
    {l:'Traverser d\'un bond', test:['AGI',13], ok:'r_couloir_ok', ko:'r_couloir_ko'}
  ]
};
SC.r_couloir_ok = {
  img:'lieux/couloir_piege', titre:'Le couloir',
  entree:S => { S.donjon.faites.couloir = true; },
  texte:(S, T) => T.P(`Vous traversez sans déclencher le mécanisme. ${allie(S)} vous suit en posant les pieds exactement là où vous les avez posés.`),
  choix:[retourPlan]
};
SC.r_couloir_ko = {
  img:'lieux/couloir_piege', titre:'Le couloir',
  entree:S => { S.donjon.faites.couloir = true; J().blesse(6); },
  texte:(S, T) => T.P(`Un déclic. Une volée de dards rouillés jaillit des fentes. Vous vous jetez au sol, mais pas assez vite.`),
  choix:[retourPlan]
};

SC.r_biblio = {
  img:'lieux/bibliotheque_interdite', titre:'La bibliothèque interdite',
  entree:S => { J().ajouteCodex('serment_officiel'); S.donjon.faites.bibliotheque = true; if (S.allie === 'dorran') J().ajoutePreuve('page'); },
  texte:(S, T) => {
    if (S.allie === 'dorran') return T.P(
      `Des rayonnages jusqu'à la voûte, des livres enchaînés, une poussière de deux siècles. Sauf sur un lutrin : là, quelqu'un a dérangé la poussière cette nuit.`,
      `Sur le lutrin, un gros traité des poisons. Vous le feuilletez. Une page a été arrachée, récemment : les bords sont nets. La page suivante commence par « …de Cendreuse, suite ».`,
      T.dit('Dorran', `De la lecture. Le roi est mort, et quelqu'un est venu ici faire de la lecture.`)
    );
    return T.P(
      `Des rayonnages jusqu'à la voûte, des livres enchaînés, une poussière de deux siècles. Néris est ici chez elle : elle passe devant vous et va droit au lutrin, où quelqu'un a dérangé la poussière cette nuit.`,
      `Elle feuillette un gros volume, puis le referme.`,
      T.dit('Néris', `Un vieux traité des poisons. Rien d'utile ici, je le crains.`)
    );
  },
  choix:[
    {l:'Observer Néris discrètement', test:['PER',14], si:S => S.allie === 'neris' && !S.drap.biblio_obs, fx:S => { S.drap.biblio_obs = true; },
      ok:{texte:(S,T) => T.P(`Pendant qu'elle remet le livre à sa place, sa main gauche glisse quelque chose dans sa manche. Une page pliée en quatre. Elle croit que personne ne l'a vue.`, `Vous ne dites rien. Pas encore.`), fx:S => { S.drap.neris_vu = true; J().ajoutePreuve('manche'); }},
      ko:{texte:(S,T) => T.P(`Elle range le volume sur une haute étagère, souffle sur ses doigts poussiéreux et vous sourit. Vous n'avez rien remarqué d'anormal.`)}},
    {l:'Insister pour lire le traité vous-même', test:['CHA',12], si:S => S.allie === 'neris' && !S.drap.biblio_lire, fx:S => { S.drap.biblio_lire = true; },
      ok:{texte:(S,T) => T.P(`Elle vous tend le livre à contrecœur. Une page a été arrachée, récemment. La suivante commence par « …de Cendreuse, suite ».`, T.dit('Néris', `Les rats mangent tout, ici.`), `Les rats ne mangent pas en ligne droite.`), fx:S => J().ajoutePreuve('page')},
      ko:{texte:(S,T) => T.P(T.dit('Néris', `Ces livres ont trois siècles. Vos mains sont pleines de suie. Non.`), `Elle range le traité hors de portée.`)}},
    retourPlan
  ]
};

SC.r_puits = {
  img:'lieux/puits', titre:'Le vieux puits',
  entree:S => { S.inv.potion++; S.inv.ecaille++; J().toast('Vous trouvez une <b>potion</b> et un <b>fragment d\'écaille</b>.'); },
  texte:(S, T) => T.P(
    `Un puits rond, plus vieux que tout le reste. L'eau est noire et parfaitement immobile. Autour de la margelle, des runes à demi effacées.`,
    `Au fond d'une niche, quelqu'un a laissé une potion, et un éclat dur et rougeâtre, comme un morceau de tuile. Quand vous le prenez, votre cicatrice vous picote : ce n'est pas de la tuile. C'est un <b>fragment d'écaille</b>.`
  ),
  choix:[
    {l:'Déchiffrer les runes', test:['ESP',13],
      ok:{texte:(S,T) => T.P(`Lentement, les signes prennent sens :`, `<i>« Ici veillent ceux qui portent la cendre. Tant qu'un seul se souvient, le Souffle tient. »</i>`, `Sans savoir pourquoi, vous regardez votre main gauche.`), fx:S => { S.donjon.faites.puits = true; J().ajouteCodex('puits'); J().gagneXp(10); }, retour:'plan'},
      ko:{texte:(S,T) => T.P(`Les runes vous échappent. Vous avez seulement l'impression désagréable qu'elles parlent de vous.`), fx:S => { S.donjon.faites.puits = true; }, retour:'plan'}},
    {l:'Laisser les runes et repartir', fx:S => { S.donjon.faites.puits = true; }, plan:true}
  ]
};

SC.r_ossuaire = {
  img:'lieux/ossuaire', titre:'L\'ossuaire',
  texte:(S, T) => T.P(
    `Des niches pleines d'os, du sol à la voûte. Au centre, un tombeau de pierre noire. Dessus, un gisant sculpté : un guerrier aux mains croisées sur une épée. Une vraie épée, rouillée, prise dans la pierre.`,
    `Quand vous approchez, la pierre craque. Le gisant tourne la tête vers vous.`,
    S.allie === 'neris' ? T.dit('Néris', `Les morts n'aiment pas la lumière. Je… je sais faire de la lumière.`) : T.dit('Dorran', `Derrière moi. Je prends les coups, vous frappez.`)
  ),
  choix:[
    {l:'Affronter le Gisant', fort:true, combat:'gisant', victoire:'r_ossuaire_gagne'},
    {l:'Reculer et revenir plus tard', fx:S => { const P = S.plateaux && S.plateaux.caves; if (P) P.combat = null; }, plan:true}
  ]
};
SC.r_ossuaire_gagne = {
  img:'objets/lame_cendre_1', titre:'La Lame de Cendre',
  entree:S => { S.donjon.faites.ossuaire = true; S.drap.gisant_vaincu = true; J().plateauFait('G'); J().equipe('lame_cendre1'); J().ajouteCodex('lame_cendre'); },
  texte:(S, T) => T.P(
    `Le gisant s'effondre en gravats. Dans les débris, l'épée rouillée est restée intacte.`,
    `Quand vous la ramassez, la cicatrice de votre main gauche devient tiède, comme si on y avait posé une braise. Sous la rouille, des runes. Sur le pommeau, un symbole effacé.`,
    `Au fond de l'ossuaire, un levier : vous l'abaissez, et quelque part une grille grince.`,
    S.allie === 'neris' ? T.dit('Néris', `Cette épée… gardez-la. Et ne la montrez à personne au Concile. S'il vous plaît.`) : T.dit('Dorran', `Une épée de tombeau. J'aime pas ça. Mais elle a l'air de vous aimer, elle.`)
  ),
  choix:[retourPlan]
};
SC.r_ossuaire_vide = {
  img:'lieux/ossuaire', titre:'L\'ossuaire',
  texte:(S, T) => T.P(`Des gravats, des os, et le silence. Le gisant ne se relèvera pas.`),
  choix:[retourPlan]
};
SC.r_escalier = {
  img:'lieux/escalier_grille', titre:'L\'escalier',
  texte:(S, T) => S.drap.gisant_vaincu
    ? T.P(`La grille est levée. L'escalier remonte vers la cour intérieure du Bastion. Le ciel pâlit déjà.`)
    : T.P(`Un escalier remonte vers la surface, mais une grille de fer le ferme. Pas de serrure : le mécanisme doit être ailleurs, plus loin dans les caves. Peut-être dans la grande salle à l'ouest.`),
  choix:[
    {l:'Remonter vers l\'aube', si:S => S.drap.gisant_vaincu, va:'aube'},
    retourPlan
  ]
};

/* ---------- L'aube et le Concile ---------- */
SC.aube = {
  img:'lieux/salle_concile', temps:'Jour 2 — l\'aube', titre:'Le Concile',
  entree:S => { const d = J().derive(); S.pv = d.pvMax; S.ps = d.psMax; for (const k in S.allies) { S.allies[k].pv = D.ALLIES[k].pvMax; S.allies[k].ps = D.ALLIES[k].psMax; } },
  texte:(S, T) => T.P(
    `La salle du Concile est pleine. On a couvert le corps du roi d'un drap aux couleurs d'Orvane. Tout le monde parle en même temps.`,
    T.dit('Morvann', `Un roi meurt sans une goutte de sang, et on cherche encore ? La forêt est pleine de poisons. Demandez aux druides !`),
    T.dit('Seren', `La Flamme est pleine de voleurs. Demandez qui a besoin d'un cœur de dragon pour rallumer ses forges.`),
    `La princesse Aëlis se lève. Le silence se fait.`,
    T.dit('Aëlis', `Mon père est mort. Je veux son assassin, pas une guerre. Pas encore.`),
    `Le Concile décide. On vous confie l'enquête, à vous, ${S.nom}, Lame Grise, parce que vous n'appartenez à personne. Vous avez <b>quatorze jours</b>. Au matin du quinzième, si personne n'est accusé, les trois armées marchent.`,
    `Les délégations quittent le Bastion à midi. Vous avez le temps d'interroger <b>trois</b> personnes.`,
    T.note('Votre équipe se repose : PV et Souffle sont restaurés.')
  ),
  choix:[{l:'Commencer les interrogatoires', va:'interros'}]
};

const interroger = k => S => { S.interro.reste--; S.interro.faits[k] = true; };
const peutInterroger = (S, k) => S.interro.reste > 0 && !S.interro.faits[k];
SC.interros = {
  img:'lieux/salle_concile', temps:'Jour 2 — le matin', titre:'Les interrogatoires',
  texte:(S, T) => T.P(
    S.interro.reste > 0
      ? `Il vous reste <b>${S.interro.reste}</b> interrogatoire${S.interro.reste>1?'s':''} avant midi. Pendant chacun, vous pouvez présenter une preuve pour mettre la personne face à une contradiction.`
      : `Midi sonne. Les délégations font seller leurs chevaux.`,
    T.note('Astuce : ouvrez le Carnet pour relire vos preuves et les fiches des personnages.')
  ),
  choix:[
    {l:'Interroger la princesse Aëlis', si:S => peutInterroger(S,'aelis'),   fx:interroger('aelis'),   va:'i_aelis'},
    {l:'Interroger la Haute-Druidesse Seren', si:S => peutInterroger(S,'seren'), fx:interroger('seren'), va:'i_seren'},
    {l:'Interroger le Hiérarque Morvann', si:S => peutInterroger(S,'morvann'), fx:interroger('morvann'), va:'i_morvann'},
    {l:'Interroger le capitaine Dorran', si:S => peutInterroger(S,'dorran'),  fx:interroger('dorran'),  va:'i_dorran'},
    {l:'Interroger Néris l\'archiviste', si:S => peutInterroger(S,'neris'),   fx:interroger('neris'),   va:'i_neris'},
    {l:'Interroger le barde Ilian', si:S => peutInterroger(S,'ilian'),       fx:interroger('ilian'),   va:'i_ilian'},
    {l:S => S.interro.reste > 0 ? 'Arrêter là les interrogatoires' : 'Continuer', va:'couronne'}
  ]
};
const finInterro = {l:'Mettre fin à l\'interrogatoire', va:'interros'};
const presenter = k => ({l:'Présenter une preuve…', presenter:k, si:S => !Object.keys(S.drap).some(d => d.startsWith('casse_'+k))});

SC.i_aelis = {
  img:'portraits/aelis', titre:'Interrogatoire : Aëlis',
  texte:(S, T) => T.P(T.dit('Aëlis', `Je n'ai pas revu mon père après le banquet. Je suis allée me coucher. Ma femme de chambre vous le confirmera.`)),
  choix:[presenter('aelis'),
    {l:'Lui parler de la coupe de son père', si:S => S.drap.aelis_coupe && !S.drap.aelis_coupe_dit, fx:S => { S.drap.aelis_coupe_dit = true; },
      va:{texte:(S,T) => T.P(`Son visage ne bouge pas, mais elle met un temps de trop à répondre.`, T.dit('Aëlis', `Mon père buvait trop. Une fille a le droit de s'en inquiéter.`)), retour:'i_aelis'}},
    finInterro]
};
SC.i_aelis_ok = {
  img:'portraits/aelis', titre:'Interrogatoire : Aëlis',
  entree:S => { S.drap.piste_orvane = true; },
  texte:(S, T) => T.P(
    `Elle regarde le morceau de lettre longtemps. Puis elle le replie avec soin.`,
    T.dit('Aëlis', `Oui. Je suis allée le voir. Je l'ai supplié. Il voulait descendre sous Haute-Ferre, avec ses prêtres, et…`),
    `Elle se tait.`,
    T.dit('Aëlis', `Il y a des choses que la couronne d'Orvane ne dit qu'à ses héritiers. Je ne vous en dirai pas plus ici. Venez à Haute-Ferre. Et quand je suis partie, il était vivant. Je le jure sur ce qu'il me reste.`),
    T.note('Nouvelle piste : Orvane.')
  ),
  choix:[finInterro]
};

SC.i_seren = {
  img:'portraits/seren', titre:'Interrogatoire : Seren',
  texte:(S, T) => T.P(T.dit('Seren', `Je suis vieille, Lame Grise, et les vieilles dorment. Demandez-moi plutôt ce que j'ai rêvé.`)),
  choix:[presenter('seren'),
    {l:'Lui demander ce qu\'elle a rêvé', test:['ESP',13], si:S => !S.drap.seren_reve,  fx:S => { S.drap.seren_reve = true; },
      ok:{texte:(S,T) => T.P(T.dit('Seren', `J'ai rêvé d'un œil qui s'ouvrait sous une ville blanche. Et d'une main grise qui tenait une braise.`), `Elle regarde votre main gauche. Vous la cachez sans réfléchir.`), retour:'i_seren'},
      ko:{texte:(S,T) => T.P(T.dit('Seren', `De pommes. J'ai rêvé de pommes. Vous êtes déçu(e) ?`)), retour:'i_seren'}},
    finInterro]
};
SC.i_seren_ok = {
  img:'portraits/seren', titre:'Interrogatoire : Seren',
  entree:S => { S.drap.piste_ysmerie = true; J().ajouteCodex('cendreuse'); },
  texte:(S, T) => T.P(
    `Elle cesse de sourire.`,
    T.dit('Seren', `Des lèvres grises. Sève de Cendreuse. Une plante qui ne pousse qu'au cœur de la Sylve, là où personne ne va plus. Celui qui l'a utilisée connaît les vieux livres, ou les vieilles forêts.`),
    `Elle se lève.`,
    T.dit('Seren', `Venez à Lysandre. Il y a un arbre qui se souvient de tout. Il ne vous plaira pas.`),
    T.note('Nouvelle piste : Ysmérie.')
  ),
  choix:[finInterro]
};

SC.i_morvann = {
  img:'portraits/morvann', titre:'Interrogatoire : Morvann',
  texte:(S, T) => T.P(T.dit('Morvann', `La Flamme n'a rien à voir avec cette misère. Cherchez du côté des poisons. Cherchez du côté de la forêt.`)),
  choix:[presenter('morvann'),
    {l:'Évoquer son rendez-vous secret avec le roi', si:S => S.drap.morvann_rdv && !S.drap.morvann_lapsus, fx:S => { S.drap.morvann_lapsus = true; },
      va:{texte:(S,T) => T.P(`Ses yeux se plissent.`, T.dit('Morvann', `Un rendez-vous n'est pas un meurtre. Le roi était vivant quand…`), `Il s'arrête net. Il vient de vous dire qu'il est entré dans cette chambre.`, T.dit('Morvann', `Quand je l'ai quitté au banquet. Cet entretien est terminé.`)), retour:'interros'}},
    finInterro]
};
SC.i_morvann_ok = {
  img:'portraits/morvann', titre:'Interrogatoire : Morvann',
  entree:S => { S.drap.piste_sombrecime = true; },
  texte:(S, T) => T.P(
    `Il regarde la poussière dorée longtemps.`,
    T.dit('Morvann', `Nos encensoirs brûlent dans tout le Bastion depuis trois jours. Vous trouverez de cette suie jusque dans vos bottes.`),
    `Il se lève. Sa voix est parfaitement calme. Mais sa main droite, celle qui tient le reliquaire, tremble.`,
    T.note('Nouvelle piste : Sombrecime.')
  ),
  choix:[finInterro]
};

SC.i_dorran = {
  img:'portraits/dorran', titre:'Interrogatoire : Dorran',
  texte:(S, T) => T.P(T.dit('Dorran', `J'étais à ma porte toute la nuit. Quand j'ai entendu le roi tomber… non. Quand j'ai entendu le cri, je suis entré.`), T.note(`« Entendu le roi tomber » ? Le roi était assis dans son fauteuil.`)),
  choix:[presenter('dorran'),
    {l:'Lui parler de son jeton des Frères du Chemin', si:S => S.drap.dorran_jeton && !S.drap.dorran_jeton_dit, fx:S => { S.drap.dorran_jeton_dit = true; },
      va:{texte:(S,T) => T.P(`Il referme le poing sur le jeton.`, T.dit('Dorran', `Tout le monde joue, dans les garnisons. Ça ne fait pas de moi un assassin.`)), retour:'i_dorran'}},
    finInterro]
};
SC.i_dorran_ok = {
  img:'portraits/dorran', titre:'Interrogatoire : Dorran',
  entree:S => { if (S.allie === 'dorran') J().loyaute('dorran', 10); },
  texte:(S, T) => T.P(
    `Il s'assoit lourdement.`,
    T.dit('Dorran', `D'accord. Une heure. J'ai quitté mon poste entre minuit et une heure. Il y avait un homme des Frères du Chemin dans la cour. Je leur dois de l'argent. Beaucoup. Il voulait juste que je ne sois pas là.`),
    `Il lève les yeux vers vous.`,
    T.dit('Dorran', `Je n'ai pas tué mon roi. Mais je l'ai laissé seul. Merci de ne pas l'avoir dit devant tout le Concile.`)
  ),
  choix:[finInterro]
};

SC.i_neris = {
  img:'portraits/neris', titre:'Interrogatoire : Néris',
  texte:(S, T) => T.P(T.dit('Néris', `J'étais aux archives, comme chaque nuit. Je n'en suis sortie que pour le cri.`)),
  choix:[presenter('neris'), finInterro]
};
SC.i_neris_page = {
  img:'portraits/neris', titre:'Interrogatoire : Néris',
  texte:(S, T) => T.P(
    `Elle ajuste ses lunettes.`,
    T.dit('Néris', `Ce traité n'avait pas été ouvert depuis vingt ans. Quelqu'un est descendu cette nuit, avec une clé ou par un passage. Je ne suis pas la seule à connaître les passages. Demandez au capitaine où il était à minuit.`),
    T.note(`Elle a répondu très vite. Comme une réponse préparée.`)
  ),
  choix:[finInterro]
};
SC.i_neris_manche = {
  img:'portraits/neris', titre:'Interrogatoire : Néris',
  entree:S => { if (S.allie === 'neris') J().loyaute('neris', 5); },
  texte:(S, T) => T.P(
    `Néris pâlit. Puis elle sort la page de sa manche et la pose devant vous, bien à plat.`,
    T.dit('Néris', `Oui, je l'ai prise. Parce que celui qui a arraché cette page l'avait lue avant, et je voulais savoir si on pouvait encore soigner ce poison. On ne peut pas.`),
    `Elle soutient votre regard. Ce qu'elle dit est vrai. Ce n'est pas toute la vérité.`,
    T.dit('Néris', `Vous ne l'avez dit à personne. Pourquoi ?`)
  ),
  choix:[finInterro]
};

SC.i_ilian = {
  img:'portraits/ilian', titre:'Interrogatoire : Ilian',
  texte:(S, T) => T.P(T.dit('Ilian', `Je dormais du sommeil des justes, ce qui chez moi est assez rare pour être noté.`)),
  choix:[presenter('ilian'), finInterro]
};
SC.i_ilian_ok = {
  img:'portraits/ilian', titre:'Interrogatoire : Ilian',
  texte:(S, T) => T.P(
    T.dit('Ilian', `Ah. Ma plume.`),
    `Il sourit, pas du tout gêné.`,
    T.dit('Ilian', `J'étais sur le balcon voisin. J'ai vu deux personnes entrer chez le roi cette nuit. Pas en même temps. Les noms coûtent cher : disons cent couronnes chacun. Vous avez jusqu'à la fin de la semaine. Après, je vends à quelqu'un d'autre.`),
    T.note(`Un témoin oculaire. Il faudra trouver de l'argent, et vite.`)
  ),
  choix:[finInterro]
};

/* ---------- La couronne et la vision ---------- */
SC.couronne = {
  img:'objets/couronne_vide', temps:'Jour 2 — midi', titre:'La couronne vide',
  texte:(S, T) => T.P(
    `Avant de partir, le Concile vous remet officiellement la couronne d'Orvane, comme pièce de l'enquête. Un chambellan la pose dans vos mains avec dégoût, comme on se débarrasse d'un objet maudit.`,
    `Le trou noir, au centre, semble plus profond qu'il ne devrait.`
  ),
  choix:[{l:'Poser le doigt dans la sertissure vide', fort:true, va:'vision'}]
};
SC.vision = {
  img:'visions/oeil_dragon', titre:'…',
  texte:(S, T) => T.P(
    `Votre cicatrice s'embrase.`,
    `Le monde s'éteint. Il n'y a plus que l'œil : immense, doré, fendu, qui s'ouvre lentement dans le noir. Une voix sans bouche, qui fait trembler vos os.`,
    `<b><i>« Porte-Cendre. Ils t'ont menti. Ils ont tous menti. Descends sous la ville blanche. Je dors, mais je compte les jours. »</i></b>`,
    `Vous vous retrouvez à genoux sur les dalles. Votre main gauche fume légèrement. La cicatrice a la couleur d'une braise, puis redevient grise.`,
    `À la porte, la Haute-Druidesse Seren vous regarde. Elle ne dit rien. Elle incline seulement la tête, comme on salue quelqu'un qu'on attendait depuis longtemps.`
  ),
  choix:[{l:'Se relever', va:'fin_prologue'}]
};

/* ---------- Fin du prologue ---------- */
SC.fin_prologue = {
  img:'cartes/carte_vaelmor', temps:'Fin du prologue', titre:'Fin du prologue',
  entree:S => { if (S.preuves.includes('suie') && !S.drap.piste_sombrecime) S.drap.piste_sombrecime_faible = true; },
  texte:(S, T) => {
    const casses = Object.keys(D.SUSPECTS).filter(k => Object.keys(S.drap).some(d => d.startsWith('casse_'+k)));
    const pistes = [
      ['Orvane — Haute-Ferre', S.drap.piste_orvane, 'La princesse vous y attend. « Il dort depuis mille ans. »'],
      ['Ysmérie — Lysandre', S.drap.piste_ysmerie, 'La Sève de Cendreuse, et un arbre qui se souvient.'],
      ['Sombrecime — Varkhal', S.drap.piste_sombrecime || S.drap.piste_sombrecime_faible, 'La suie dorée de la Flamme.']
    ];
    return T.P(
      `La nuit du Concile est terminée. Il vous reste six jours.`,
      `<table class="bilan">
        <tr><td>Témoin choisi</td><td><b>${D.ALLIES[S.allie].n}</b></td></tr>
        <tr><td>Preuves réunies</td><td><b>${S.preuves.length}</b></td></tr>
        <tr><td>Personnes ébranlées</td><td>${casses.length ? casses.map(k => D.SUSPECTS[k].court).join(', ') : 'aucune'}</td></tr>
        <tr><td>Arme</td><td>${D.ARMES[S.arme].n}</td></tr>
        <tr><td>Niveau</td><td>${S.niv}</td></tr>
      </table>`,
      `<b>Pistes pour l'acte I :</b>`,
      pistes.map(p => `${p[1] ? '●' : '○'} <b>${p[0]}</b> — ${p[1] ? p[2] : '<i>aucun indice pour l\'instant, mais vous pourrez y aller quand même.</i>'}`).join('<br>'),
      T.note(`Astuce : rejouez un jour le prologue avec l'autre témoin. La scène du crime, les caves et les aveux ne sont pas les mêmes.`)
    );
  },
  choix:[
    {l:'Commencer l\'acte I — Les trois pistes', fort:true, va:'depart_bastion'},
    {l:'Rejouer le prologue', fx:S => J().nouvellePartie(), va:null},
    {l:'Revenir à l\'écran titre', fx:S => J().titre(), va:null}
  ]
};

})();
