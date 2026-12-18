/* ==========================================================
   LE SERMENT DES CENDRES — Acte I : la carte, le temps,
   et la région d'Ysmérie (la Sylve-aux-Murmures, Lysandre,
   l'Arbre-Mémoire)
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const dans = (S, k) => (S.equipe || []).includes(k);
const nouvelle = (S, t) => { S.nouvelles = S.nouvelles || []; S.nouvelles.unshift({jour:S.jour, t}); };

D.SEUILS_NIVEAU = [0, 50, 130, 260, 450, 700, 1000];
D.NOMS_REP = {ysmerie:'Ysmérie', orvane:'Orvane', sombrecime:'Sombrecime', culte:'Culte de la Braise'};

/* ---------------- Alliés, techniques, ennemis ---------------- */
D.ALLIES.lysa = {n:'Lysa Ombrefeuille', court:'Lysa', img:'portraits/lysa', pvMax:26, psMax:10, atk:6, def:2, agi:5, tech:['tir_precis','pluie']};
Object.assign(D.TECHNIQUES, {
  tir_precis: {n:'Tir précis',       cout:3, cible:'ennemi', puiss:5,  d:'Une flèche dans le défaut de l\'armure.'},
  pluie:      {n:'Pluie de flèches', cout:4, cible:'tous',   puiss:-1, d:'Touche tous les ennemis.'}
});
Object.assign(D.ENNEMIS, {
  loup_racine:   {n:'Loup-racine',      img:'ennemis/loup_racine',   pv:12, atk:4, def:2, agi:4, faible:['feu']},
  frere:         {n:'Frère du Chemin',  img:'ennemis/frere_chemin',  pv:15, atk:5, def:2, agi:3},
  chasseur:      {n:'Le Chasseur Pâle', img:'ennemis/chasseur_pale', pv:48, atk:8, def:3, agi:6, fuite:.35, special:'lame_pale', boss:true},
  garde_braise:  {n:'Garde de Braise',  img:'ennemis/garde_braise',  pv:22, atk:5, def:4, agi:2, resiste:['feu']},
  pretre_braise: {n:'Prêtre de Braise', img:'ennemis/pretre_braise', pv:16, atk:4, def:2, agi:3, special:'braise_soin'},
  mere_racine:   {n:'La Mère-Racine',   img:'ennemis/mere_racine',   pv:90, atk:8, def:4, agi:2, faible:['feu'], special:'etreinte', boss:true}
});
Object.assign(D.RENCONTRES, {
  loups_lisiere: {ennemis:[['loup_racine','Loup-racine A'],['loup_racine','Loup-racine B']], xp:20, intro:'Les loups-racines se retournent vers vous.'},
  loups_clairiere: {ennemis:[['loup_racine','Loup-racine A'],['loup_racine','Loup-racine B'],['loup_racine','Loup-racine C']], xp:30, intro:'La meute vous encercle.'},
  freres: {ennemis:[['frere','Frère du Chemin A'],['frere','Grisgueule'],['frere','Frère du Chemin B']], xp:35, or:36, intro:'Les Frères dégainent leurs coutelas.'},
  chasseur: {ennemis:[['chasseur']], xp:50, intro:'Le Chasseur Pâle sort de la brume.'},
  culte: {ennemis:[['garde_braise','Garde de Braise A'],['pretre_braise'],['garde_braise','Garde de Braise B']], xp:45, or:20, intro:'Les fanatiques de la Braise vous font face, torches levées.'},
  racines: {ennemis:[['loup_racine','Loup-racine A'],['loup_racine','Loup-racine B']], xp:20, intro:'Des loups faits de racines se détachent des parois.'},
  mere: {ennemis:[['mere_racine']], xp:80, intro:'La Mère-Racine s\'éveille.'}
});
Object.assign(D.SPECIAUX, {
  lame_pale(u, C, o){
    const c = o.vivants('h'); const t = c[o.rnd(0, c.length-1)];
    o.log(`<b>${u.nom} — Lame pâle !</b> Une lame blanche jaillit de la brume.`);
    o.frappe(u, t, 0, null, 12, null);
  },
  braise_soin(u, C, o){
    const allies = C.unites.filter(x => x.camp === 'e' && x.pv > 0).sort((a,b) => a.pv/a.pvMax - b.pv/b.pvMax);
    const c = allies[0]; const av = c.pv; c.pv = Math.min(c.pvMax, c.pv + 12);
    C.flottes.push({cle:c.cle, t:'+'+(c.pv-av), soin:true});
    o.log(`<b>${u.nom} — Prière de braise.</b> ${c.nom} récupère ${c.pv-av} PV.`);
  },
  etreinte(u, C, o){
    o.log(`<b>${u.nom} — Étreinte des racines !</b> Le sol se referme sur vous.`);
    o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 6, null));
  }
});

/* ---------------- Preuves, codex ---------------- */
Object.assign(D.PREUVES, {
  ortie:    {n:'Le témoignage de l\'herboriste', d:'Il y a un mois, Mère Ortie a vendu de la sève de Cendreuse à une femme venue du Bastion : myope, polie, les doigts tachés d\'encre.'},
  freres:   {n:'La dette de Dorran',             d:'Selon les Frères du Chemin, la dette du capitaine a été rachetée il y a dix jours par un prêtre qui sentait l\'encens. C\'est lui qui a demandé qu\'on éloigne Dorran de sa porte cette nuit-là.'},
  pinces:   {n:'Les pinces de Thorgrûm',         d:'Un fanatique du Culte de la Braise, mourant : « Les pinces de Thorgrûm ont goûté la couronne. »'},
  souvenir: {n:'L\'Ambre-Mémoire',               d:'Une larme de sève durcie, arrachée au cœur de l\'Arbre. Qui la tient revoit la Nuit du Serment telle qu\'elle s\'est vraiment passée.'}
});
Object.assign(D.CODEX, {
  sylve: {n:'La Sylve-aux-Murmures', t:'<p>La grande forêt d\'Ysmérie. Les arbres y parlent, dit-on, et ceux qui savent écouter y trouvent leur chemin. Les autres n\'en sortent pas.</p>'},
  chasseur: {n:'Le Chasseur Pâle', t:'<p>Un tueur aux cheveux blancs et au visage de craie, payé par le Culte de la Braise pour vous arrêter. Il s\'est enfui. Il a regardé longuement votre arme avant de disparaître : il apprend.</p>'},
  cinq_dragons: {n:'Les cinq Grands Dragons', t:'<p>Sur la statue des ruines, cinq noms : <b>Ysgarath</b> le Veilleur, <b>Velmira</b> l\'Aube, <b>Korrath</b> le Forgeur, <b>Senheir</b> la Marée, <b>Aldwen</b> le Silence. Autour, une seule phrase : « Ils tissent, et le monde tient. »</p>'},
  nuit_vraie: {n:'La vraie Nuit du Serment', t:'<p>Les trois héros étaient des Porte-Cendre, liés aux dragons par serment. Sylvaine les a endormis avec une berceuse que les dragons lui avaient apprise. Thorgrûm a arraché leurs cœurs avec des pinces dorées forgées pour cette nuit. Aldric a frappé.</p><p>Korrath, Senheir et Aldwen sont morts. Velmira, la plus jeune, s\'est réveillée et a fui, blessée. Ysgarath, le plus vieux, a été enchaîné endormi : « un cœur vivant dure plus longtemps qu\'un cœur mort ».</p><p>Une sentinelle en armure grise avait ouvert le passage. Elle pleurait.</p><p>Dernières paroles d\'Ysgarath : <b>« Sans nous, le Pâle viendra. Et vous ne vous souviendrez même pas de nous avoir trahis. »</b></p>'}
});

/* ---------------- Événements du calendrier ---------------- */
D.EVENEMENTS = [
  {id:'ilian', jour:5, moment:'soir', fx:S => nouvelle(S, S.drap.casse_ilian
     ? 'Au Bastion, Ilian Corbeau aurait vendu ce qu\'il a vu à un acheteur inconnu. Puis il a disparu.'
     : 'Le barde Ilian Corbeau a quitté le Bastion avant l\'aube, sans payer sa chambre.')},
  {id:'cercle', jour:7, moment:'soir', si:S => !S.drap.en_ysmerie, fx:S => { S.drap.cercle_brule = true; nouvelle(S, 'En Ysmérie, le Culte de la Braise a incendié le Cercle des Frênes. Sept druides sont morts.'); }},
  {id:'aelis', jour:9, fx:S => {
    if (S.drap.aelis_vue){ S.drap.aelis_liberee = true; nouvelle(S, 'À Haute-Ferre, le conseil d\'Orvane a voulu enfermer la princesse Aëlis. Elle avait déjà disparu.'); return; }
    S.drap.aelis_enfermee = true; nouvelle(S, 'À Haute-Ferre, le conseil d\'Orvane a fait enfermer la princesse Aëlis « pour sa sécurité ».'); }},
  {id:'dragon', jour:11, fx:S => nouvelle(S, 'Un dragon a survolé Varkhal au crépuscule. Panique dans les rues, les prix du grain doublent.')},
  {id:'fin', jour:15, fx:S => { S.drap.jour8 = true; }}
];

/* ---------------- Forêt : donjon ---------------- */
D.DONJONS = D.DONJONS || {};
D.DONJONS.sylve = {
  titre:'La Sylve-aux-Murmures',
  salles:{
    oree:      {n:'L\'orée',               x:0, y:2, img:'lieux/lisiere_sylve',   adj:['clairiere','ruisseau'], scene:S => null},
    clairiere: {n:'La clairière',          x:1, y:2, img:'lieux/clairiere_loups', adj:['oree','camp','source'], scene:S => S.donjon.faites.clairiere ? null : 'f_clairiere'},
    ruisseau:  {n:'La cabane du ruisseau', x:0, y:1, img:'lieux/cabane_ortie',    adj:['oree','ruines'],        scene:S => 'f_ortie'},
    camp:      {n:'Le camp des Frères',    x:2, y:2, img:'lieux/camp_freres',     adj:['clairiere','pont'],     scene:S => S.donjon.faites.camp ? 'f_camp_apres' : 'f_camp'},
    source:    {n:'La source',             x:1, y:1, img:'lieux/source_sylve',    adj:['clairiere','ruines','pont'], scene:S => { if (S.donjon.faites.source || !D.rencontreChasseur(S, 'sylve')) return null; S.drap.chasseur_lieu = 'sylve'; return S.nemesis ? 'chasseur_avant' : 'f_source'; }},
    ruines:    {n:'Les ruines',            x:0, y:0, img:'lieux/ruines_dragons',  adj:['ruisseau','source'],    scene:S => S.donjon.faites.ruines ? null : 'f_ruines'},
    pont:      {n:'Le pont de racines',    x:2, y:1, img:'lieux/pont_racines',    adj:['camp','source','porte'], scene:S => S.drap.pont_ouvert ? null : 'f_pont'},
    porte:     {n:'Les portes de Lysandre',x:2, y:0, img:'lieux/porte_lysandre',  adj:['pont'],                 scene:S => S.drap.pont_ouvert ? 'lysandre_arrivee' : 'f_porte_close'}
  },
  commentaire:(S, T) => dans(S,'lysa')
    ? T.note(S.drap.pont_ouvert ? 'Lysa : « Lysandre est au bout du pont. Les gardes ne vont pas m\'aimer. »' : 'Lysa : « Le chemin passe par le pont de racines, au nord-est. Il ne s\'ouvre qu\'à ceux qui chantent. »')
    : T.note('Les arbres murmurent. Vous ne comprenez pas ce qu\'ils disent, mais vous êtes sûr(e) qu\'ils parlent de vous.')
};

/* ---------------- Cartes décorées ---------------- */
D.CARTES = D.CARTES || {};
(function(){
  const pos = {oree:[14,82], clairiere:[36,72], ruisseau:[17,52], camp:[64,80], source:[44,47], ruines:[22,20], pont:[70,44], porte:[84,18]};
  const ic = {oree:'foret', clairiere:'foret', ruisseau:'maison', camp:'camp', source:'source', ruines:'ruine', pont:'pont', porte:'ville'};
  const lieux = {}, routes = [], vu = {};
  Object.entries(D.DONJONS.sylve.salles).forEach(([k, s]) => {
    lieux[k] = {n:s.n, x:pos[k][0], y:pos[k][1], icone:ic[k], scene:k === 'oree' ? (S => 'sylve_oree') : s.scene, important:k === 'porte'};
    s.adj.forEach(b => { const r = [k,b].sort().join('|'); if (!vu[r]){ vu[r] = 1; routes.push([k, b, 0]); } });
  });
  D.CARTES.sylve = {titre:'La Sylve-aux-Murmures', fond:'cartes/carte_sylve', decor:'sylve', teinte:100, graine:11,
    depart:'oree', lieux, routes, commentaire:D.DONJONS.sylve.commentaire};
})();
D.CARTES.monde = {
  titre:'Vaëlmor', fond:'cartes/carte_vaelmor', decor:'gris', depart:'bastion',
  lieux:{
    bastion:      {n:'Le Bastion d\'Équinoxe', x:50, y:58, icone:'tour', important:true, connu:true, scene:S => S.drap.acte2 ? null : 'bastion_retour', d:'La citadelle du Concile.'},
    sylve:        {n:'La Sylve-aux-Murmures', x:40, y:48, icone:'foret', connu:true, d:'La grande forêt d\'Ysmérie.', scene:S => S.drap.ysmerie_fini ? 'sylve_finie' : S.drap.en_ysmerie ? 'sylve_reprendre' : 'y_lisiere'},
    lysandre:     {n:'Lysandre', x:23, y:38, icone:'ville', si:S => !!S.drap.lysandre_vu, d:'La cité dans les arbres.', scene:S => S.drap.ysmerie_fini ? 'lysandre_retour' : 'lysandre'},
    haute_ferre:  {n:'Haute-Ferre', x:56.7, y:42, icone:'palais', important:true, connu:true, d:'La ville blanche, capitale d\'Orvane.', scene:S => S.drap.orvane_fini ? 'o_finie' : 'o_arrivee'},
    varkhal:      {n:'Varkhal', x:68, y:31, icone:'forge', important:true, connu:true, d:'La ville forge de Sombrecime.', scene:S => S.drap.sombrecime_fini ? 's_finie' : 's_arrivee'},
    terres_grises:{n:'Les Terres Grises', x:52, y:78, icone:'brume', si:S => !!S.drap.acte3, d:'Là où les choses s\'effacent.', scene:S => 'a3_terres'},
    puits:        {n:'Le Puits des Ailes', x:46, y:90, icone:'puits', si:S => !!S.drap.terres_traversees, d:'Le gouffre où naquirent les dragons.', scene:S => 'a3_puits'}
  },
  routes:[
    ['bastion','sylve',1], ['sylve','lysandre',0, S => !!S.drap.lysandre_vu], ['sylve','haute_ferre',2], ['bastion','haute_ferre',1],
    ['haute_ferre','varkhal',2], ['bastion','varkhal',2], ['bastion','terres_grises',1, S => !!S.drap.acte3], ['terres_grises','puits',1, S => !!S.drap.terres_traversees]
  ],
  commentaire:(S, T) => {
    if (S.drap.acte3) return T.note('Le ciel est gris jusqu\'au sud. Ysgarath vole vers le Puits des Ailes. Tout se jouera là-bas.');
    if (S.drap.acte2) return '';
    const reste = Math.max(0, 15 - S.jour);
    const nv = (S.nouvelles || []).slice(0, 4).map(n => `<p class="note" style="font-size:.85em">Jour ${n.jour} — ${n.t}</p>`).join('');
    return T.P(S.drap.jour8 ? `<b>Le quinzième jour s'est levé. Le Concile vous attend au Bastion.</b>` : `Il vous reste <b>${reste} jour${reste>1?'s':''}</b> avant que les armées ne marchent. Le procès aura lieu au Bastion le matin du quinzième jour, ou plus tôt si vous rentrez avant.`) + (nv ? `<h3 style="font-size:.8em">Nouvelles</h3>${nv}` : '');
  }
};

/* ==========================================================
   SCÈNES
   ========================================================== */
const SC = D.SCENES;
const retourPlan = {l:'Retour à la carte de la forêt', plan:true};

/* ---------- Départ du Bastion ---------- */
SC.depart_bastion = {
  img:'portraits/ossian', titre:'Maître Ossian',
  entree:S => { J().horloge(2, 'soir'); J().argent(50); (S.equipe||[]).slice().forEach(k => J().renvoie(k)); },
  texte:(S, T) => T.P(
    `Maître Ossian vous attend dans la tour des Lames. Un vieil homme sec, aveugle d'un œil, qui a formé la moitié de l'ordre.`,
    T.dit('Ossian', `Quatorze jours. Trois royaumes. Et un seul de toi. Tu ne pourras pas tout voir : choisis bien où tu poses les pieds.`),
    `Il pose une bourse sur la table : cinquante couronnes, pour la route et pour les langues qu'il faudra délier.`,
    S.allie === 'dorran'
      ? `Dans la cour, le capitaine Dorran prépare le convoi qui ramène le corps du roi à Haute-Ferre. Il vous fait un signe de tête : on se reverra là-bas.`
      : `Néris est retournée à ses archives. Quand vous êtes passé(e) devant sa porte, elle a fermé à clé.`,
    `Ossian attrape votre main gauche et regarde la cicatrice longtemps, de son œil valide.`,
    T.dit('Ossian', `Garde des gants. Ne montre ça à personne. Surtout pas aux prêtres.`),
    `Il ne vous dira pas pourquoi.`
  ),
  choix:[{l:'Ouvrir la carte de Vaëlmor', fx:S => J().entrerCarte('monde','bastion'), va:null}]
};

/* ---------- Carte du monde (ancienne scène, gardée pour les vieilles sauvegardes) ---------- */
SC.carte_monde = {
  img:'cartes/carte_vaelmor', titre:'La carte de Vaëlmor',
  texte:(S, T) => {
    const reste = Math.max(0, 15 - S.jour);
    const nv = (S.nouvelles || []).slice(0, 4).map(n => `<p class="note">Jour ${n.jour} — ${n.t}</p>`).join('');
    return T.P(
      S.drap.jour8 ? `<b>Le quinzième jour s'est levé.</b>` : `Il vous reste <b>${reste} jour${reste>1?'s':''}</b> avant que les armées ne marchent.`,
      `<b>Haute-Ferre</b>, capitale d'Orvane, au centre. <b>Lysandre</b>, la cité dans les arbres d'Ysmérie, à l'ouest. <b>Varkhal</b>, la ville forge de Sombrecime, à l'est, dans les volcans.`
    ) + (nv ? `<h3 style="font-size:.85em;margin-top:18px">Nouvelles</h3>${nv}` : '');
  },
  choix:[{l:'Ouvrir la carte de Vaëlmor', fx:S => J().entrerCarte('monde'), va:null}]
};
SC.sylve_oree = {
  img:'lieux/lisiere_sylve', titre:'L\'orée de la Sylve',
  texte:(S, T) => T.P(`Derrière vous, la route qui ramène vers le Bastion et le reste du monde.`),
  choix:[
    {l:'Quitter la Sylve et revenir à la carte de Vaëlmor', fx:S => J().entrerCarte('monde','sylve'), va:null},
    {l:'Rester dans la forêt', carte:true}
  ]
};
SC.sylve_reprendre = {
  img:'lieux/lisiere_sylve', titre:'La Sylve-aux-Murmures',
  texte:(S, T) => T.P(`Vous retrouvez l'orée de la grande forêt.`),
  choix:[{l:'Entrer dans la forêt', fx:S => J().entrerCarte('sylve','oree'), va:null}, {l:'Revenir à la carte', carte:true}]
};
SC.sylve_finie = {
  img:'lieux/lisiere_sylve', titre:'La Sylve-aux-Murmures',
  texte:(S, T) => T.P(S.drap.arbre_brule ? `Les arbres se taisent quand vous passez. Ils se souviennent au moins de ça.` : `Les arbres murmurent votre nom, maintenant. Vous ne savez pas si c'est une bonne chose.`),
  choix:[{l:'Revenir à la carte', carte:true}]
};
SC.lysandre_retour = {
  img:'lieux/lysandre', titre:'Lysandre',
  texte:(S, T) => T.P(S.drap.arbre_brule ? `Les gardes vous laissent entrer, mais personne ne vous adresse la parole.` : `On vous salue sur les passerelles. Quelqu'un vous offre une pomme.`),
  choix:[
    {l:'Acheter une potion au marché', prix:15, fx:S => { S.inv.potion++; J().toast('Une potion de plus.'); }},
    {l:'Repartir', carte:true}
  ]
};
SC.bientot_orvane = {
  img:'cartes/carte_vaelmor', titre:'Haute-Ferre',
  texte:(S, T) => T.P(`Le chapitre d'Orvane est en cours d'écriture : la princesse, les Catacombes Royales et ce qui dort sous la ville blanche.`),
  choix:[{l:'Revenir à la carte', va:'carte_monde'}]
};
SC.bientot_sombrecime = {
  img:'cartes/carte_vaelmor', titre:'Varkhal',
  texte:(S, T) => T.P(`Le chapitre de Sombrecime est en cours d'écriture : le reliquaire de la Flamme, les Cendreux et la Forge Engloutie.`, S.inv.ecaille >= 3 ? T.note(`Vous avez trois fragments d'écaille : un forgeron de Varkhal pourra éveiller votre Lame de Cendre.`) : ''),
  choix:[{l:'Revenir à la carte', va:'carte_monde'}]
};

/* ---------- La lisière et Lysa ---------- */
SC.y_lisiere = {
  img:'lieux/lisiere_sylve', titre:'La lisière de la Sylve',
  entree:S => { S.drap.en_ysmerie = true; J().ajouteCodex('sylve'); },
  texte:(S, T) => T.P(
    `Au matin, la route s'arrête net devant un mur d'arbres. Des troncs si larges qu'il faudrait dix hommes pour les entourer, et entre eux un silence épais, plein de murmures.`,
    S.origine === 'ysmerie' ? `Vous connaissez cette odeur de mousse et de résine. Vous êtes rentré(e) chez vous, et rien ne vous a jamais paru aussi menaçant.` : `On vous a dit qu'on ne traverse pas la Sylve : on demande la permission.`,
    `Un hurlement. Puis un autre. À cinquante pas, une archère encapuchonnée recule contre un tronc, son carquois presque vide. Deux loups faits de racines et de terre tournent autour d'elle.`
  ),
  choix:[
    {l:'Lui porter secours', fort:true, fx:S => { J().recrute('lysa'); S.drap.lysa_aidee = true; }, combat:'loups_lisiere', victoire:'y_lysa'},
    {l:'Passer votre chemin', fort:true, fx:S => { S.drap.lysa_ignoree = true; }, va:'y_lisiere_seul'}
  ]
};
SC.y_lisiere_seul = {
  img:'lieux/lisiere_sylve', titre:'La lisière de la Sylve',
  texte:(S, T) => T.P(
    `Vous détournez les yeux. Derrière vous, des cris, un sifflement de flèche, puis plus rien.`,
    `Quand vous vous retournez, l'archère est debout au milieu de deux tas de terre, essoufflée. Elle vous regarde. Elle ne dit rien. Elle disparaît entre les arbres.`
  ),
  choix:[{l:'Entrer seul(e) dans la Sylve', fx:S => J().entrerCarte('sylve','oree'), va:null}]
};
SC.y_lysa = {
  img:'portraits/lysa', titre:'Lysa Ombrefeuille',
  texte:(S, T) => T.P(
    `L'archère rabat son capuchon : une jeune femme au visage dur, les cheveux coupés court, une cicatrice de brûlure sur la tempe.`,
    T.dit('Lysa', `Lysa. Ombrefeuille. Merci, je suppose. Je les aurais eus.`),
    `Elle vous jauge.`,
    T.dit('Lysa', `Une Lame Grise qui va à Lysandre, avec un roi mort sur les bras. Tu ne trouveras pas le chemin sans moi. Le pont de racines ne s'ouvre qu'à ceux qui savent chanter. Moi, je sais.`),
    T.dit('Lysa', `En échange, tu me fais entrer en ville. On m'en a chassée. Je veux voir quelqu'un.`),
    S.origine === 'ysmerie' ? T.dit('Lysa', `Et toi, tu es d'ici. Ça se sent. Ne fais pas semblant de venir d'ailleurs, ça ne prend pas avec moi.`) : ''
  ),
  choix:[
    {l:'Accepter : Lysa vous guide', fx:S => { J().loyaute('lysa', 5); }, va:'y_entree_foret'},
    {l:'Refuser : vous irez seul(e)', fx:S => { J().renvoie('lysa'); S.drap.lysa_ignoree = true; }, va:'y_entree_foret'}
  ]
};
SC.y_entree_foret = {
  img:'lieux/lisiere_sylve', titre:'Le Chemin des Murmures',
  texte:(S, T) => T.P(
    dans(S,'lysa') ? `Lysa passe devant. Elle marche sans bruit, en touchant parfois l'écorce du bout des doigts, comme on salue quelqu'un.` : `Vous entrez seul(e). Le sentier se divise dès les premiers pas.`,
    T.note(`La Sylve se joue comme les caves du Bastion : explorez les lieux sur le plan. Rien ne vous oblige à tout visiter, mais chaque lieu a quelque chose à dire.`)
  ),
  choix:[{l:'Entrer dans la forêt', fx:S => J().entrerCarte('sylve','oree'), va:null}]
};

/* ---------- Les lieux de la forêt ---------- */
SC.f_clairiere = {
  img:'lieux/clairiere_loups', titre:'La clairière',
  texte:(S, T) => T.P(`Une clairière ronde, trop ronde. Au centre, des os blanchis. Autour, trois buttes de terre se mettent à respirer.`),
  choix:[
    {l:'Combattre la meute', combat:'loups_clairiere', victoire:'f_clairiere_gagne'},
    {l:'Reculer sans bruit', test:['AGI',12],
      ok:{texte:(S,T) => T.P(`Vous reculez pas à pas. Les buttes se rendorment.`), retour:'plan'},
      ko:{texte:(S,T) => T.P(`Une branche craque sous votre botte. Trois têtes de racines se lèvent ensemble.`), retour:'f_clairiere_force'}},
  ]
};
SC.f_clairiere_force = {
  img:'lieux/clairiere_loups', titre:'La clairière',
  texte:(S, T) => T.P(`Trop tard pour fuir.`),
  choix:[{l:'Combattre la meute', combat:'loups_clairiere', victoire:'f_clairiere_gagne'}]
};
SC.f_clairiere_gagne = {
  img:'lieux/clairiere_loups', titre:'La clairière',
  entree:S => { S.donjon.faites.clairiere = true; },
  texte:(S, T) => T.P(`Les loups retournent à la terre. Parmi les os, une bourse moisie et un vieux flacon : quelqu'un n'est jamais sorti de cette clairière.`, T.note('Vous trouvez une potion.')),
  choix:[{l:'Ramasser et repartir', fx:S => { S.inv.potion++; }, plan:true}]
};

SC.f_ortie = {
  img:'lieux/cabane_ortie', titre:'Mère Ortie',
  texte:(S, T) => T.P(
    `Une cabane de guingois au bord d'un ruisseau, couverte de plantes qui sèchent. Une vieille femme épluche des racines sur le seuil. Elle ne lève pas les yeux.`,
    T.dit('Mère Ortie', `On vient rarement me voir pour le plaisir. Qu'est-ce que tu veux, Lame Grise ?`),
    dans(S,'lysa') ? T.dit('Mère Ortie', `Tiens. La petite Ombrefeuille. Tu as encore réussi à vivre, toi.`) + T.dit('Lysa', `Elle m'a soignée quand j'étais enfant. Elle ne te dira rien si tu lui mens.`) : '',
    S.drap.ortie_dit ? T.note(`Elle vous a déjà dit ce qu'elle savait.`) : ''
  ),
  choix:[
    {l:'Lui demander qui achète de la sève de Cendreuse', si:S => !S.drap.ortie_dit && dans(S,'lysa'), fx:S => { S.drap.ortie_dit = true; }, va:'f_ortie_dit'},
    {l:'Lui demander qui achète de la sève de Cendreuse', test:['CHA',13], si:S => !S.drap.ortie_dit && !dans(S,'lysa') && !S.drap.ortie_essai, fx:S => { S.drap.ortie_essai = true; },
      ok:'f_ortie_dit', ko:{texte:(S,T) => T.P(T.dit('Mère Ortie', `Je ne parle pas des poisons aux inconnus. Mais je parle aux gens qui paient.`))}},
    {l:'La payer pour qu\'elle parle', prix:10, si:S => !S.drap.ortie_dit && S.drap.ortie_essai, va:'f_ortie_dit'},
    {l:'Lui acheter une potion', prix:12, fx:S => { S.inv.potion++; J().toast('Une potion de plus.'); }},
    retourPlan
  ]
};
SC.f_ortie_dit = {
  img:'portraits/ortie', titre:'Mère Ortie',
  entree:S => { S.drap.ortie_dit = true; J().ajoutePreuve('ortie'); },
  texte:(S, T) => T.P(
    `Elle pose son couteau.`,
    T.dit('Mère Ortie', `La Cendreuse ne pousse plus que dans un seul endroit, et je suis la seule à y aller encore. Une fiole, j'en ai vendu une. Une seule, en dix ans.`),
    T.dit('Mère Ortie', `Il y a un mois. Une femme de la ville, du Bastion. Polie. Myope comme une taupe : elle mettait le nez sur mes bocaux pour lire les étiquettes. Des doigts tout tachés d'encre. Elle m'a dit que c'était pour un livre.`),
    `Elle reprend son couteau.`,
    T.dit('Mère Ortie', `Les gens qui écrivent des livres sur les poisons finissent toujours par en essayer un.`)
  ),
  choix:[retourPlan]
};

SC.f_camp = {
  img:'lieux/camp_freres', titre:'Le camp des Frères du Chemin',
  texte:(S, T) => T.P(
    `Des tentes de cuir sous un chêne creux, un feu, une dizaine de silhouettes armées. Les Frères du Chemin : contrebandiers, brigands, et les meilleurs prêteurs sur gages de la Sylve.`,
    `Leur chef se lève : un homme massif aux dents limées, qu'on appelle <b>Grisgueule</b>.`,
    T.dit('Grisgueule', `Une Lame Grise sur notre chemin. Le passage coûte trente couronnes. Les questions, c'est plus cher.`),
    S.drap.dorran_jeton || S.drap.casse_dorran ? T.note(`Sur la table, des jetons de bois noir gravés d'une patte de loup. Les mêmes que celui du capitaine Dorran.`) : ''
  ),
  choix:[
    {l:'Lui parler du capitaine Dorran et de sa dette', test:['CHA',13], si:S => !S.drap.freres_essai, fx:S => { S.drap.freres_essai = true; },
      ok:'f_camp_info', ko:{texte:(S,T) => T.P(T.dit('Grisgueule', `Les dettes des autres, c'est mon gagne-pain. Paie, ou va-t'en.`))}},
    {l:'Payer pour savoir qui tient la dette de Dorran', prix:30, va:'f_camp_info'},
    {l:'Les attaquer', fort:true, combat:'freres', victoire:'f_camp_gagne'},
    retourPlan
  ]
};
SC.f_camp_info = {
  img:'portraits/grisgueule', titre:'Grisgueule',
  entree:S => { S.donjon.faites.camp = true; J().ajoutePreuve('freres'); },
  texte:(S, T) => T.P(
    `Grisgueule crache dans le feu.`,
    T.dit('Grisgueule', `Le capitaine nous devait quatre cents couronnes. Il y a dix jours, quelqu'un a racheté la dette. Un prêtre. Capuche rouge, et il sentait l'encens à vingt pas.`),
    T.dit('Grisgueule', `Il nous a payé en plus pour une seule chose : qu'un de mes gars attende le capitaine dans la cour du Bastion, cette nuit-là, entre minuit et une heure. Pour « discuter ». C'est tout. On n'a tué personne, nous.`)
  ),
  choix:[retourPlan]
};
SC.f_camp_gagne = {
  img:'lieux/camp_freres', titre:'Le camp des Frères du Chemin',
  entree:S => { S.donjon.faites.camp = true; J().ajoutePreuve('freres'); J().reputation('ysmerie', 1); if (dans(S,'lysa')) J().loyaute('lysa', 5); },
  texte:(S, T) => T.P(
    `Les Frères survivants ont fui dans les fourrés. Grisgueule, à genoux, se tient le bras.`,
    T.dit('Grisgueule', `D'accord, d'accord ! Le capitaine… sa dette a été rachetée par un prêtre. Capuche rouge, une odeur d'encens. Il voulait qu'on éloigne Dorran de sa porte, la nuit du Concile, entre minuit et une heure. C'est tout ce que je sais !`),
    dans(S,'lysa') ? T.dit('Lysa', `Ça fait des années que quelqu'un aurait dû faire ça.`) : ''
  ),
  choix:[retourPlan]
};
SC.f_camp_apres = {
  img:'lieux/camp_freres', titre:'Le camp des Frères du Chemin',
  texte:(S, T) => T.P(`Le feu fume encore. Les Frères vous regardent passer sans rien dire.`),
  choix:[retourPlan]
};

SC.f_source = {
  img:'lieux/source_sylve', titre:'La source',
  texte:(S, T) => T.P(
    `Une source claire entre des pierres moussues. La brume monte de l'eau, de plus en plus épaisse. Les oiseaux se taisent.`,
    `Une silhouette sort de la brume. Un homme grand, maigre, aux cheveux blancs et au visage couleur de craie. Il tient une longue lame courbe, blanche comme un os.`,
    T.dit('Le Chasseur Pâle', `La Braise paie bien pour les Lames Grises. Rien de personnel. Pas encore.`)
  ),
  choix:[{l:'Se battre', fort:true, combat:'chasseur', victoire:'f_source_apres'}]
};
SC.f_source_apres = {
  img:'lieux/source_sylve', titre:'La source',
  entree:S => { S.donjon.faites.source = true; S.drap.nemesis_vu = true; S.nemesis = (S.nemesis || 0) + 1; S.drap.chasseur_vu_sylve = true; J().ajouteCodex('chasseur'); },
  texte:(S, T) => T.P(
    `Le Chasseur recule, une main sur sa blessure. Il ne crie pas. Il regarde votre arme longtemps, comme on apprend une chanson.`,
    T.dit('Le Chasseur Pâle', `Bien. Très bien. La prochaine fois, je saurai.`),
    `La brume se referme sur lui. Quand elle se dissipe, il ne reste que des traces de pas qui s'arrêtent au milieu de l'eau.`,
    dans(S,'lysa') ? T.dit('Lysa', `Ce n'est pas un homme normal. Les hommes normaux laissent des traces jusqu'au bout.`) : ''
  ),
  choix:[retourPlan]
};

SC.f_ruines = {
  img:'lieux/ruines_dragons', titre:'Les ruines',
  entree:S => { S.donjon.faites.ruines = true; S.inv.ecaille++; J().toast('Vous trouvez un <b>fragment d\'écaille</b>.'); },
  texte:(S, T) => T.P(
    `Sous le lierre, les restes d'un sanctuaire très ancien. Au centre, une statue brisée : cinq dragons en cercle, la tête vers l'extérieur, comme des gardiens. Au pied de la statue, dans la mousse, un éclat rougeâtre : un fragment d'écaille.`,
    `Des noms sont gravés sur le socle, dans une écriture que plus personne n'utilise.`
  ),
  choix:[
    {l:'Déchiffrer les noms', test:['ESP',12],
      ok:{texte:(S,T) => T.P(`Ysgarath le Veilleur. Velmira l'Aube. Korrath le Forgeur. Senheir la Marée. Aldwen le Silence.`, `Et autour, une seule phrase : <i>« Ils tissent, et le monde tient. »</i>`), fx:S => { J().ajouteCodex('cinq_dragons'); J().gagneXp(10); }, retour:'plan'},
      ko:{texte:(S,T) => T.P(`Les lettres se dérobent sous vos yeux.`), retour:'plan'}},
    retourPlan
  ]
};

SC.f_pont = {
  img:'lieux/pont_racines', titre:'Le pont de racines',
  texte:(S, T) => T.P(
    `Un ravin profond, et au-dessus, un pont fait de racines vivantes entrelacées. Mais les racines sont nouées serrées, comme un poing fermé. Impossible de passer.`,
    dans(S,'lysa') ? `Lysa s'avance au bord du ravin et se met à chanter, très bas, une mélodie sans paroles.` : ''
  ),
  choix:[
    {l:'Laisser Lysa chanter', si:S => dans(S,'lysa'), va:'f_pont_ouvert'},
    {l:'Chanter vous-même, au hasard', test:['ESP',13], si:S => !dans(S,'lysa'),
      ok:'f_pont_ouvert', ko:{texte:(S,T) => T.P(`Les racines frémissent, puis se resserrent. Elles n'aiment pas votre chanson.`)}},
    {l:'Tailler un passage à l\'épée', test:['FOR',13], si:S => !dans(S,'lysa'),
      ok:{texte:(S,T) => T.P(`Vous tranchez racine après racine. Une sève rouge, épaisse, coule le long de la lame. Le pont s'ouvre. Toute la forêt, autour de vous, se tait d'un coup.`), fx:S => { S.drap.pont_ouvert = true; S.drap.pont_taille = true; J().reputation('ysmerie', -1); }},
      ko:{texte:(S,T) => T.P(`Les racines sont dures comme du fer. Votre épée rebondit.`)}},
    retourPlan
  ]
};
SC.f_pont_ouvert = {
  img:'lieux/pont_racines', titre:'Le pont de racines',
  entree:S => { S.drap.pont_ouvert = true; },
  texte:(S, T) => T.P(`Lentement, les racines se dénouent. Le pont s'ouvre, comme une main qui se déplie. De l'autre côté, on aperçoit des lumières dans les arbres : Lysandre.`),
  choix:[retourPlan]
};
SC.f_porte_close = {
  img:'lieux/porte_lysandre', titre:'Les portes de Lysandre',
  texte:(S, T) => T.P(`Il faut d'abord franchir le pont de racines.`),
  choix:[retourPlan]
};

/* ---------- Lysandre ---------- */
SC.lysandre_arrivee = {
  img:'lieux/porte_lysandre', titre:'Les portes de Lysandre',
  entree:S => { if (S.jour < 3 || (S.jour === 3 && S.moment === 'matin')) J().horloge(3, 'soir'); S.drap.lysandre_vu = true; },
  texte:(S, T) => T.P(
    `Lysandre n'a pas de murailles. La ville est construite dans les arbres : des maisons rondes accrochées aux troncs, des passerelles, des lanternes vertes. À l'entrée, deux gardes aux arcs tendus.`,
    dans(S,'lysa') ? `Ils reconnaissent Lysa tout de suite. Les arcs se tournent vers elle.` + T.dit('Garde', `L'Ombrefeuille n'entre pas. Ordre du Cercle. Elle sait pourquoi.`) : T.dit('Garde', `Une Lame Grise. La Haute-Druidesse a dit qu'on vous attendait peut-être.`)
  ),
  choix:[
    {l:'Entrer', si:S => !dans(S,'lysa'), va:'lysandre'},
    {l:'Les convaincre de laisser passer Lysa', test:['CHA',13], si:S => dans(S,'lysa') && !S.drap.porte_essai, fx:S => { S.drap.porte_essai = true; },
      ok:{texte:(S,T) => T.P(`Vous parlez du Concile, du roi mort, de l'enquête, et du fait que Lysa est sous votre protection. Les gardes échangent un regard et baissent leurs arcs.`, T.dit('Garde', `Sur votre responsabilité, Lame Grise.`)), fx:S => { J().loyaute('lysa', 10); }, retour:'lysandre'},
      ko:{texte:(S,T) => T.P(T.dit('Garde', `Non.`))}},
    {l:'Laisser Lysa attendre dehors', si:S => dans(S,'lysa'), fx:S => { S.drap.lysa_dehors = true; J().renvoie('lysa'); },
      va:{texte:(S,T) => T.P(T.dit('Lysa', `Je connais d'autres chemins. On se reverra. Plus tôt que tu crois.`), `Elle disparaît dans les fougères.`), retour:'lysandre'}}
  ]
};

SC.lysandre = {
  img:'lieux/lysandre', titre:'Lysandre',
  texte:(S, T) => T.P(
    S.moment === 'soir' ? `Les lanternes s'allument une à une le long des passerelles. On entend des chants, très loin dans les branches.` : `La lumière du matin descend en colonnes à travers les feuilles. Les passerelles grouillent de monde.`,
    S.drap.rdv_arbre && S.jour === (S.drap.rdv_j||3)+1 && S.moment === 'matin' ? `Seren vous a donné rendez-vous à l'Arbre-Mémoire <b>ce soir</b>.` : '',
    S.drap.rdv_arbre && S.jour === (S.drap.rdv_j||3) ? `Seren vous a donné rendez-vous à l'Arbre-Mémoire <b>demain soir</b>. En attendant, vous pouvez dormir à l'auberge.` : ''
  ),
  choix:[
    {l:'Aller au Conseil des Cercles voir la Haute-Druidesse', si:S => !S.drap.seren_vue, va:'y_seren'},
    {l:'Parler de l\'herboriste à Seren', si:S => S.drap.seren_vue && J().aPreuve('ortie') && !S.drap.seren_ortie, va:'y_seren_ortie'},
    {l:'L\'auberge du Gland Fendu', va:'y_auberge'},
    {l:'Le marché des passerelles', va:'y_marche'},
    {l:'Attendre le soir et aller à l\'Arbre-Mémoire', si:S => S.drap.rdv_arbre && S.jour === (S.drap.rdv_j||3)+1 && S.moment === 'matin', fx:S => { J().horloge(S.jour, 'soir'); }, va:'y_alerte'},
    {l:'Attendre la nuit et aller à l\'Arbre-Mémoire', si:S => S.drap.rdv_arbre && (S.jour > (S.drap.rdv_j||3)+1 || (S.jour === (S.drap.rdv_j||3)+1 && S.moment === 'soir')) && !S.drap.arbre_visite, va:'y_arbre'},
    {l:'Quitter Lysandre (revenir à la carte de Vaëlmor)', fx:S => J().entrerCarte('monde','lysandre'), va:null}
  ]
};

SC.y_seren = {
  img:'lieux/conseil_cercles', titre:'Le Conseil des Cercles',
  entree:S => { S.drap.seren_vue = true; if (!S.drap.rdv_arbre) S.drap.rdv_j = S.jour; S.drap.rdv_arbre = true; },
  texte:(S, T) => T.P(
    `La salle du Conseil est un arbre creux, immense, où la lumière entre par des fentes dans l'écorce. Seren Valcroix est seule, assise sur une racine.`,
    S.drap.casse_seren ? T.dit('Seren', `Vous êtes venu(e). Bien. Vous avez des lèvres grises dans la tête, et moi j'ai un arbre qui se souvient.`) : T.dit('Seren', `Une Lame Grise à Lysandre. Le Concile vous a donné sept jours et vous les passez chez les druides. Soit vous êtes très intelligent(e), soit très perdu(e).`),
    T.dit('Seren', `L'Arbre-Mémoire est le plus vieil être vivant de Vaëlmor. Il se souvient de tout ce qui s'est passé sous ses branches. Et il était déjà vieux la Nuit du Serment.`),
    T.dit('Seren', `Il ne s'ouvre qu'à la nuit noire. Demain soir. Je vous y conduirai. Mais je vous préviens : ceux qui le descendent ne remontent pas toujours les mêmes.`),
    `Elle regarde votre main gauche. Vous portez des gants, maintenant. Elle sourit quand même.`
  ),
  choix:[{l:'Revenir sur les passerelles', va:'lysandre'}]
};
SC.y_seren_ortie = {
  img:'portraits/seren', titre:'Seren Valcroix',
  entree:S => { S.drap.seren_ortie = true; },
  texte:(S, T) => T.P(
    `Vous lui répétez ce qu'a dit Mère Ortie. Une femme du Bastion. Myope. Les doigts tachés d'encre.`,
    `Seren ferme les yeux.`,
    T.dit('Seren', `Il y a dix ans, une jeune archiviste est venue étudier nos vieux herbiers. Elle portait des lunettes rondes, elle lisait le nez sur les pages. Elle posait beaucoup de questions sur les dragons. Trop.`),
    T.dit('Seren', `Je ne vous dirai pas son nom. Vous le connaissez déjà.`)
  ),
  choix:[{l:'Revenir sur les passerelles', va:'lysandre'}]
};
SC.y_auberge = {
  img:'lieux/auberge_gland', titre:'Le Gland Fendu',
  texte:(S, T) => T.P(
    `Une auberge creusée dans un tronc, qui sent le cidre et la soupe aux champignons. L'aubergiste, Tobbe, a des bras comme des branches.`,
    S.drap.cercle_sauve ? T.dit('Tobbe', `C'est vous qui avez chassé les brûleurs du Cercle des Frênes ? Asseyez-vous. Ce soir, vous ne payez rien.`)
      : S.drap.cercle_brule ? T.dit('Tobbe', `Le Cercle des Frênes a brûlé cette nuit. Sept druides. Et vous, vous étiez où, la Lame Grise ?`)
      : S.origine === 'ysmerie' ? T.dit('Tobbe', `Un enfant de la Sylve qui travaille pour le Bastion… Ta mère serait fière, ou triste. Je ne sais pas.`)
      : T.dit('Tobbe', `Une Lame Grise ! On n'en voit jamais. Vous mangez ?`),
    S.drap.lysa_ignoree && !dans(S,'lysa') && !S.drap.lysa_morte ? `Au fond de la salle, l'archère de la lisière boit seule. Elle vous a vu(e).` : ''
  ),
  choix:[
    {l:'Prendre une chambre jusqu\'au matin', prix:5, si:S => S.moment === 'soir', fx:S => { J().repos(); J().horloge(S.jour + 1, 'matin'); }, va:'lysandre'},
    {l:'Dormir sur un banc, sans payer', si:S => S.moment === 'soir', fx:S => { J().horloge(S.jour + 1, 'matin'); }, va:'lysandre'},
    {l:'Proposer à l\'archère de vous accompagner', prix:30, si:S => S.drap.lysa_ignoree && !dans(S,'lysa') && !S.drap.lysa_morte && !S.drap.lysa_payee,
      fx:S => { S.drap.lysa_payee = true; S.drap.lysa_ignoree = false; J().recrute('lysa'); S.loy.lysa = 25; },
      va:{texte:(S,T) => T.P(T.dit('Lysa', `Trente couronnes, et tu ne m'as pas aidée à la lisière. Je m'en souviendrai. Mais l'argent, c'est de l'argent. Lysa. Ombrefeuille.`)), retour:'y_auberge'}},
    {l:'Écouter les rumeurs', va:{texte:(S,T) => T.P(`On parle de prêtres de la Flamme vus dans la Sylve, la nuit, avec des torches. On parle d'un loup blanc qui marche sur l'eau. On parle de la Haute-Druidesse, qui ne dort plus.`), retour:'y_auberge'}},
    {l:'Ressortir', va:'lysandre'}
  ]
};
SC.y_marche = {
  img:'lieux/marche_lysandre', titre:'Le marché des passerelles',
  texte:(S, T) => T.P(`Des herbes, des flèches, des fruits que vous ne connaissez pas. Une marchande vend des potions dans des gourdes de bois.`),
  choix:[
    {l:'Acheter une potion de soin', prix:15, fx:S => { S.inv.potion++; J().toast('Une potion de plus.'); }},
    {l:'Acheter un antidote (poison, saignement)', prix:12, fx:S => { S.inv.antidote = (S.inv.antidote||0) + 1; J().toast('Un antidote de plus.'); }},
    {l:'Acheter un onguent (brûlure, gel)', prix:12, fx:S => { S.inv.onguent = (S.inv.onguent||0) + 1; J().toast('Un onguent de plus.'); }},
    {l:'Acheter des sels (peur, sommeil, silence)', prix:12, fx:S => { S.inv.sels = (S.inv.sels||0) + 1; J().toast('Des sels de plus.'); }},
    {l:'Acheter un élixir de Souffle', prix:20, fx:S => { S.inv.elixir = (S.inv.elixir||0) + 1; J().toast('Un élixir de plus.'); }},
    {l:'Revenir sur les passerelles', va:'lysandre'}
  ]
};

/* ---------- La nuit du 4e jour : le Cercle ou l'Arbre ---------- */
SC.y_alerte = {
  img:'lieux/cercle_frenes_feu', titre:'Le Cercle des Frênes',
  texte:(S, T) => T.P(
    `Vous êtes en chemin vers l'Arbre-Mémoire quand les cloches de bois se mettent à sonner dans toute la ville. Au sud, une lueur orange monte entre les arbres.`,
    `Un jeune druide arrive en courant, le visage noir de fumée.`,
    T.dit('Le druide', `Le Cercle des Frênes ! Des prêtres de la Braise, avec des torches ! Ils sont en train de tout brûler !`),
    `Seren vous attrape le bras.`,
    T.dit('Seren', `L'Arbre s'ouvre cette nuit. Si vous allez au Cercle, il faudra attendre la nuit prochaine. Un jour de plus. C'est vous qui comptez vos jours, pas moi.`)
  ),
  choix:[
    {l:'Courir défendre le Cercle des Frênes', fort:true, fx:S => { if (S.drap.lysa_dehors && !S.drap.lysa_morte){ J().recrute('lysa'); S.drap.lysa_dehors = false; S.drap.lysa_revient = true; } }, va:'y_cercle'},
    {l:'Aller à l\'Arbre-Mémoire comme prévu', fort:true, fx:S => { S.drap.cercle_brule = true; }, va:'y_arbre'}
  ]
};
SC.y_cercle = {
  img:'lieux/cercle_frenes_feu', titre:'Le Cercle des Frênes',
  texte:(S, T) => T.P(
    `Le Cercle brûle. Les frênes sacrés flambent comme des torches. Au centre, trois silhouettes en robe rouge et noire, et des druides à genoux, les mains liées.`,
    S.drap.lysa_revient ? T.note(`Lysa surgit des fougères à côté de vous, l'arc déjà bandé : « Je t'avais dit. Plus tôt que tu crois. »`) : ''
  ),
  choix:[{l:'Attaquer les fanatiques', combat:'culte', victoire:'y_cercle_gagne'}]
};
SC.y_cercle_gagne = {
  img:'lieux/cercle_frenes_feu', titre:'Le Cercle des Frênes',
  entree:S => { S.drap.cercle_sauve = true; J().ajoutePreuve('pinces'); J().reputation('ysmerie', 2); J().reputation('culte', -2); if (dans(S,'lysa')) J().loyaute('lysa', 10); },
  texte:(S, T) => T.P(
    `Les druides éteignent les derniers feux. Il y a des blessés, mais personne n'est mort.`,
    `L'un des fanatiques respire encore. Il vous regarde avec des yeux brillants, presque heureux.`,
    T.dit('Le fanatique', `Trop tard, Lame Grise… Les pinces de Thorgrûm ont goûté la couronne. Le Forgeur se réveillera. Ils se réveilleront tous…`),
    `Il meurt en souriant.`,
    T.note(`Seren vous conduira à l'Arbre la nuit prochaine. Vous dormez quelques heures chez les druides.`)
  ),
  choix:[{l:'Attendre la nuit suivante', fx:S => { J().repos(); J().horloge(5, 'soir'); }, va:'y_arbre'}]
};

/* ---------- L'Arbre-Mémoire ---------- */
SC.y_arbre = {
  img:'lieux/arbre_memoire', titre:'L\'Arbre-Mémoire',
  entree:S => { S.drap.arbre_visite = true; if (S.drap.lysa_dehors && !S.drap.lysa_morte){ J().recrute('lysa'); S.drap.lysa_dehors = false; S.drap.lysa_racines = true; } },
  texte:(S, T) => T.P(
    `L'Arbre-Mémoire n'a pas de cime visible : son tronc monte dans la nuit et se perd. À sa base, entre deux racines grandes comme des maisons, une fente s'ouvre lentement, comme une paupière.`,
    `Seren reste en arrière, avec son apprenti, un garçon maigre nommé Fenn.`,
    T.dit('Seren', `Je ne descends pas. Ce qu'il montre, il ne le montre qu'à un seul à la fois. Et ce qu'il prend, il le garde.`),
    S.drap.lysa_racines ? `Une ombre se détache d'une racine : Lysa. ` + T.dit('Lysa', `Je t'avais dit que je connaissais d'autres chemins. C'est par ici que je suis entrée, la dernière fois. C'est pour ça qu'on m'a chassée.`) : '',
    dans(S,'lysa') && !S.drap.lysa_racines ? T.dit('Lysa', `La dernière fois que je suis descendue là-dedans, on m'a bannie pour le reste de ma vie. Allons-y.`) : ''
  ),
  choix:[{l:'Descendre dans les racines', fort:true, va:'y_racines'}]
};
SC.y_racines = {
  img:'lieux/racines_arbre', titre:'Les racines',
  texte:(S, T) => T.P(
    `Un tunnel de racines qui descend en spirale. Les parois battent doucement, comme un cœur très lent. La lumière vient de la sève elle-même, ambrée, qui coule dans les veines du bois.`,
    `Des formes se détachent des parois.`
  ),
  choix:[{l:'Se défendre', combat:'racines', victoire:'y_mere'}]
};
SC.y_mere = {
  img:'lieux/racines_arbre', titre:'La Mère-Racine',
  entree:S => { J().repos(); },
  texte:(S, T) => T.P(
    `Plus bas, la sève suinte des parois en gouttes dorées. Vous en buvez au creux de la main : elle est tiède et sucrée, et vos blessures se referment.`,
    `Le tunnel s'ouvre sur une salle ronde. Au fond, une lueur dorée : le cœur de l'Arbre. Devant, une masse de racines se soulève, se déplie, prend la forme d'une femme immense sans visage.`,
    `La Mère-Racine garde le cœur depuis mille ans. Elle ne fait pas de différence entre un voleur et un visiteur.`
  ),
  choix:[{l:'Affronter la Mère-Racine', fort:true, combat:'mere', victoire:'y_coeur'}]
};
SC.y_coeur = {
  img:'lieux/coeur_arbre', titre:'Le cœur de l\'Arbre',
  entree:S => { S.inv.ecaille++; J().toast('Dans les racines effondrées, un <b>fragment d\'écaille</b>.'); },
  texte:(S, T) => T.P(
    `La Mère-Racine s'effondre en copeaux. Derrière elle, le cœur de l'Arbre : une boule de sève ambrée grande comme une barrique, qui pulse lentement. À l'intérieur, des images bougent.`,
    `Votre cicatrice brûle sous le gant. La Lame de Cendre, à votre côté, est chaude.`,
    S.inv.ecaille >= 3 ? T.note(`Vous avez maintenant trois fragments d'écaille. Un bon forgeron pourra éveiller votre lame.`) : ''
  ),
  choix:[{l:'Poser la main sur le cœur', fort:true, va:'v_serment1'}]
};
SC.v_serment1 = {
  img:'visions/serment_1', titre:'Mille ans plus tôt',
  texte:(S, T) => T.P(
    `Vous êtes ailleurs. Une nuit sans lune, au bord d'un gouffre si profond qu'il n'a pas de fond : le Puits des Ailes.`,
    `Autour du gouffre, cinq dragons dorment en cercle, les ailes repliées comme des montagnes. Leur souffle monte dans le ciel et se tisse en fils de lumière, un filet immense qui recouvre le monde.`,
    `Au-delà du filet, dans le noir, quelque chose de pâle attend. Quelque chose qui n'a pas de forme, seulement une faim.`,
    `Trois humains s'approchent du cercle. Un homme en armure blanche. Une femme couronnée de lierre. Un forgeron aux bras nus. Sur le dos de leur main gauche, la même cicatrice grise que la vôtre.`
  ),
  choix:[{l:'…', va:'v_serment2'}]
};
SC.v_serment2 = {
  img:'visions/serment_2', titre:'La Nuit du Serment',
  texte:(S, T) => T.P(
    `La femme, Sylvaine, se met à chanter. Ce n'est pas un chant de guerre : c'est une berceuse que les dragons lui ont apprise eux-mêmes. Un à un, ils sombrent dans un sommeil plus profond que le sommeil.`,
    `Le forgeron, Thorgrûm, sort de son sac de longues pinces de métal doré, forgées pour cette nuit. L'homme en blanc, Aldric, lève son épée.`,
    `Korrath le Forgeur. Senheir la Marée. Aldwen le Silence. Les pinces plongent, les cœurs sortent, rouges et brûlants. Les dragons ne se réveillent pas.`,
    `Velmira, la plus jeune, ouvre les yeux. Son cri fend la nuit. Elle s'arrache au cercle, blessée, et disparaît dans le ciel.`,
    `Reste Ysgarath, le plus vieux. Aldric lève son épée, puis la baisse. « Un cœur vivant dure plus longtemps qu'un cœur mort. » Ils l'enchaînent dans son sommeil.`
  ),
  choix:[{l:'…', va:'v_serment3'}]
};
SC.v_serment3 = {
  img:'visions/serment_3', titre:'La sentinelle',
  entree:S => { J().ajouteCodex('nuit_vraie'); J().ajouteCodex('cinq_dragons'); J().gagneXp(30); },
  texte:(S, T) => T.P(
    `Au bord du cercle, une quatrième silhouette. Une femme en armure grise, une épée à la main. C'est elle qui gardait le passage. C'est elle qui a laissé entrer les trois.`,
    `Elle pleure. L'épée qu'elle tient, vous la reconnaissez : c'est la vôtre. La Lame de Cendre, neuve, sans rouille.`,
    `Avant de sombrer, le vieux dragon tourne la tête vers elle. Sa voix, vous l'avez déjà entendue, dans la couronne vide.`,
    `<b><i>« Sans nous, le Pâle viendra. Et vous ne vous souviendrez même pas de nous avoir trahis. »</i></b>`
  ),
  choix:[{l:'Revenir à vous', va:'y_saisie'}]
};
SC.y_saisie = {
  img:'lieux/racines_saisie', titre:'Ce que l\'Arbre garde',
  texte:(S, T) => {
    const lysa = dans(S,'lysa');
    return T.P(
      `Vous retirez votre main. Le cœur de l'Arbre se fend, et une larme de sève dure, de la taille d'un œuf, tombe dans votre paume : un morceau d'ambre où la nuit du Serment continue de bouger. Une preuve. La seule qui existe.`,
      `Puis les racines bougent.`,
      lysa ? `Elles s'enroulent autour de Lysa, à ses chevilles, à sa taille, à sa gorge. Elle ne crie pas. Elle vous regarde.`
           : `Derrière vous, un cri : Fenn, l'apprenti de Seren, vous a suivi en cachette. Les racines s'enroulent autour de lui, le tirent vers le cœur.`,
      `Vous comprenez. L'Arbre a donné un souvenir. Il en prend un autre en échange. Une vie entière, pour la garder.`,
      `Votre main gauche brûle. Vous pourriez brûler le cœur de l'Arbre. Les racines lâcheraient. Mais tout ce qu'il garde depuis mille ans brûlerait avec lui, et l'ambre dans votre main deviendrait de la cendre.`
    );
  },
  choix:[
    {l:S => `Brûler le cœur de l'Arbre pour sauver ${dans(S,'lysa') ? 'Lysa' : 'Fenn'}`, fort:true, va:'y_brule'},
    {l:'Garder l\'ambre. Laisser l\'Arbre prendre son dû.', fort:true, va:'y_garde'}
  ]
};
SC.y_brule = {
  img:'lieux/coeur_arbre_brule', titre:'Le feu',
  entree:S => { S.drap.arbre_brule = true; J().reputation('ysmerie', -3); if (dans(S,'lysa')) J().loyaute('lysa', 20); },
  texte:(S, T) => T.P(
    `Vous posez la main gauche sur le cœur. La cicatrice s'embrase, et le feu passe de votre peau à la sève. L'Arbre hurle, un son que vous entendrez toute votre vie.`,
    `Les racines lâchent. ${dans(S,'lysa') ? 'Lysa' : 'Fenn'} tombe à genoux, vivant${dans(S,'lysa') ? 'e' : ''}, en toussant. Dans votre main, l'ambre s'effrite et coule entre vos doigts comme du sable.`,
    `Vous avez vu la vérité. Personne d'autre ne la verra jamais. Ce sera votre parole contre mille ans d'histoire.`,
    dans(S,'lysa') ? T.dit('Lysa', `Tu as brûlé la mémoire de mon peuple. Pour moi.`) + `Elle ne sait pas si elle doit vous remercier. Vous non plus.` : ''
  ),
  choix:[{l:'Remonter', va:'y_aube'}]
};
SC.y_garde = {
  img:'lieux/racines_saisie', titre:'Le prix',
  entree:S => { S.drap.ambre = true; J().ajoutePreuve('souvenir'); if (dans(S,'lysa')){ S.drap.lysa_morte = true; S.equipe = S.equipe.filter(k => k !== 'lysa'); } else S.drap.fenn_mort = true; },
  texte:(S, T) => T.P(
    `Vous serrez l'ambre et vous ne bougez pas.`,
    S.drap.lysa_morte
      ? `Lysa ne se débat pas. Juste avant que les racines ne la recouvrent, elle hoche la tête, une fois. Puis il n'y a plus que du bois.`
      : `Fenn appelle Seren, puis sa mère, puis plus personne. Puis il n'y a plus que du bois.`,
    `L'Arbre se referme, apaisé. Dans votre main, l'ambre est tiède. La Nuit du Serment continue d'y bouger, intacte. Vous pourrez la montrer au Concile.`
  ),
  choix:[{l:'Remonter', va:'y_aube'}]
};
SC.y_aube = {
  img:'lieux/arbre_memoire', titre:'L\'aube',
  entree:S => { J().avancer(1); J().repos(); },
  texte:(S, T) => T.P(
    `Quand vous remontez, le jour se lève. Seren vous attend, assise sur une racine. Elle a vu, à votre visage, ce qui s'est passé en bas.`,
    S.drap.arbre_brule
      ? T.dit('Seren', `Vous avez brûlé mille ans de mémoire. L'Arbre vivra, il est trop vieux pour mourir d'une seule blessure. Mais il ne se souviendra plus de rien. Les Cercles ne vous le pardonneront pas.`) + `Elle se lève, lentement.` + T.dit('Seren', `Moi, je crois que je l'aurais fait aussi. Ne le répétez pas.`)
      : S.drap.lysa_morte
        ? T.dit('Seren', `L'Ombrefeuille est restée en bas. Elle l'avait toujours su, je crois, depuis la première fois. Gardez cet ambre précieusement. Il a coûté plus cher que n'importe quelle couronne.`)
        : T.dit('Seren', `Fenn…`) + `Elle ne dit rien d'autre pendant longtemps. Puis :` + T.dit('Seren', `Gardez cet ambre. Faites que ça serve.`),
    T.dit('Seren', `Maintenant vous savez ce que sont les couronnes. Et vous savez que ce qui dort sous Haute-Ferre est vivant. Allez-y avant les prêtres d'Orvane. Ou avant ceux de la Flamme.`)
  ),
  choix:[{l:'Quitter Ysmérie', fx:S => { S.drap.ysmerie_fini = true; S.drap.en_ysmerie = false; }, va:'fin_ysmerie'}]
};
SC.fin_ysmerie = {
  img:'cartes/carte_vaelmor', titre:'Fin du chapitre : Ysmérie',
  texte:(S, T) => T.P(
    `Vous quittez la Sylve au matin du jour ${S.jour}.`,
    `<table class="bilan">
      <tr><td>Lysa</td><td>${S.drap.lysa_morte ? 'restée dans l\'Arbre' : dans(S,'lysa') ? `dans votre équipe (loyauté ${S.loy.lysa})` : 'pas dans votre équipe'}</td></tr>
      <tr><td>Le Cercle des Frênes</td><td>${S.drap.cercle_sauve ? 'sauvé' : 'brûlé'}</td></tr>
      <tr><td>L'Arbre-Mémoire</td><td>${S.drap.arbre_brule ? 'brûlé, sans souvenirs' : 'intact — vous avez l\'Ambre-Mémoire'}</td></tr>
      <tr><td>Le Chasseur Pâle</td><td>${S.drap.nemesis_vu ? 'en fuite, il a étudié votre arme' : 'pas encore rencontré'}</td></tr>
      <tr><td>Réputation en Ysmérie</td><td>${S.rep.ysmerie || 0}</td></tr>
      <tr><td>Preuves</td><td>${S.preuves.length}</td></tr>
      <tr><td>Fragments d'écaille</td><td>${S.inv.ecaille}</td></tr>
      <tr><td>Niveau</td><td>${S.niv}</td></tr>
    </table>`,
    T.note(`Les chapitres d'Orvane et de Sombrecime sont en cours d'écriture.`)
  ),
  choix:[{l:'Ouvrir la carte de Vaëlmor', fx:S => J().entrerCarte('monde','lysandre'), va:null}]
};

})();
