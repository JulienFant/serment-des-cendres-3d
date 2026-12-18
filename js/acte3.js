/* ==========================================================
   LE SERMENT DES CENDRES — Acte III : le Réveil
   Les quatre variantes, les Terres Grises, le Chasseur Pâle,
   le Puits des Ailes, les cinq fins, l'épilogue
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const SC = D.SCENES;
const a = (S, p) => (S.preuves || []).includes(p);
const tous = S => (S.equipe || []).concat(S.reserve || []);
const actif = (S, k) => (S.equipe || []).includes(k);
const V = S => S.drap.variante || 'B';

/* ---------------- Ennemis ---------------- */
Object.assign(D.ENNEMIS, {
  efface:          {n:'Un Effacé', img:'ennemis/efface', pv:26, atk:8, def:3, agi:3, faible:['feu','lumiere']},
  soldat:          {n:'Soldat', img:'ennemis/garde_orvane', pv:24, atk:7, def:4, agi:3},
  chasseur3:       {n:'Le Chasseur Pâle', img:'ennemis/chasseur_pale', pv:52, atk:10, def:4, agi:6, special:'lame_pale', boss:true},
  morvann_braise:  {n:'Morvann, Cœur de Braise', img:'ennemis/morvann_braise', pv:135, atk:10, def:5, agi:3, faible:['lumiere'], resiste:['feu'], special:'flamme_sacree', boss:true},
  korrath:         {n:'Korrath le Revenant', img:'ennemis/korrath_revenant', pv:175, atk:12, def:6, agi:2, faible:['lumiere'], resiste:['feu'], special:'souffle_os', boss:true},
  echo_pale:       {n:'L\'Écho du Pâle', img:'ennemis/echo_pale', pv:150, atk:11, def:4, agi:4, faible:['feu','lumiere'], special:'effacement', boss:true},
  ysgarath_boss:   {n:'Ysgarath, le Veilleur', img:'ennemis/ysgarath', pv:230, atk:13, def:6, agi:3, special:'souffle_veilleur', boss:true}
});
Object.assign(D.RENCONTRES, {
  effaces:      {ennemis:[['efface','Effacé A'],['efface','Effacé B'],['efface','Effacé C']], xp:60, intro:'Des silhouettes sans visage se tournent vers vous.'},
  bataille:     {ennemis:[['soldat','Soldat d\'Orvane'],['garde_braise','Garde de Braise'],['soldat','Archer d\'Ysmérie']], xp:60, or:30, intro:'Trois soldats de trois royaumes, qui se battaient entre eux, se tournent ensemble vers vous.'},
  chevaliers:   {ennemis:[['soldat','Chevalier A'],['soldat','Chevalier B'],['soldat','Chevalier C']], xp:60, or:30, intro:'« Au nom du Conseil d\'Orvane, rendez-vous ! »'},
  patrouille:   {ennemis:[['garde_braise','Garde de Braise A'],['pretre_braise'],['garde_braise','Garde de Braise B']], xp:55, or:30, intro:'Une patrouille du Culte.'},
  chasseur3:    {ennemis:[['chasseur3']], xp:90, intro:'Le Chasseur Pâle lève sa lame pour la dernière fois.'},
  boss_morvann: {ennemis:[['garde_braise','Fidèle A'],['morvann_braise'],['garde_braise','Fidèle B']], xp:200, intro:'Morvann ouvre les bras. Le feu le recouvre comme un manteau.'},
  boss_korrath: {ennemis:[['pretre_braise','Prêtre de Braise'],['korrath']], xp:240, intro:'Les os de Korrath se dressent, et ses orbites s\'emplissent de braise.'},
  boss_pale:    {ennemis:[['efface','Effacé A'],['echo_pale'],['efface','Effacé B']], xp:220, intro:'Le blanc prend forme. Il n\'a pas de visage. Il a le vôtre.'},
  ysgarath:     {ennemis:[['ysgarath_boss']], xp:300, intro:'Le Veilleur déploie ses ailes.'}
});
Object.assign(D.SPECIAUX, {
  flamme_sacree(u, C, o){ o.log(`<b>${u.nom} — Flamme sacrée !</b>`); o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 8, null)); },
  souffle_os(u, C, o){ o.log(`<b>${u.nom} — Souffle de cendre et d'os !</b>`); o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 10, null)); },
  effacement(u, C, o){ const c = o.vivants('h'); const t = c[o.rnd(0, c.length-1)]; o.log(`<b>${u.nom} — Effacement.</b> ${t.nom} oublie un instant qui il est.`); o.frappe(u, t, 0, null, 15, null); C.rupture = Math.max(0, C.rupture - 20); },
  souffle_veilleur(u, C, o){ o.log(`<b>${u.nom} — Le souffle du Veilleur !</b>`); o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 12, null)); }
});

/* ---------------- Codex ---------------- */
Object.assign(D.CODEX, {
  pale: {n:'Le Pâle-Néant', t:'<p>Ce n\'est pas un ennemi qui parle, ni qui veut. C\'est un oubli qui avance. Ce que tout le monde a oublié cesse d\'exister. Les dragons tissaient le Souffle pour le tenir à distance. Depuis mille ans, le filet s\'use.</p>'},
  chant: {n:'Le chant des Gardiens', t:'<p>La berceuse que les dragons avaient apprise à Sylvaine, transmise en secret par les Gardiens des Ailes. Chantée à l\'envers, elle ne fait pas dormir : elle réveille, et elle lie.</p>'}
});

/* ==========================================================
   LE RÉVEIL
   ========================================================== */
SC.a3_reveil = {
  img:'lieux/haute_ferre_reveil', titre:'Le Réveil',
  entree:S => {
    S.drap.acte3 = true; S.temps = 'Après le procès';
    if (S.drap.braise_ne) S.drap.braise_grand = true;
    J().ajouteCodex('pale');
  },
  texte:(S, T) => T.P(
    `Cette nuit-là, la terre tremble jusqu'au Bastion.`,
    S.drap.ysgarath_ami
      ? `Sous Haute-Ferre, le Veilleur s'est réveillé. Il a brisé ses chaînes de fer blanc comme on brise des fils, et il est sorti de la terre lentement, sans rien détruire, en soulevant la cathédrale comme une couverture. Il est passé au-dessus du Bastion. Il s'est arrêté. Vous l'avez entendu, dans votre tête : <b><i>« Au Puits, Porte-Cendre. »</i></b>`
      : S.drap.ysgarath_hostile
        ? `Sous Haute-Ferre, le Veilleur s'est réveillé, à moitié vidé de son sang, fou de douleur. Il est sorti en traversant le palais. Le quartier royal brûle. Avant de s'envoler vers le sud, il a rugi un seul mot, et tout le monde l'a entendu jusqu'ici. Votre nom.`
        : `Sous Haute-Ferre, quelque chose de gigantesque s'est réveillé. Un dragon. Il a crevé la ville blanche comme une coquille et s'est envolé vers le sud. Dans votre tête, une voix que vous connaissez : <b><i>« Porte-Cendre. Au Puits. »</i></b>`,
    `Au sud, le ciel est devenu gris. Pas un gris de nuage : un gris de rien. Des messagers arrivent toute la nuit. Des villages entiers ont disparu des cartes, et leurs voisins ne se souviennent pas qu'ils aient existé.`,
    S.drap.braise_grand ? `Braise a grandi d'un coup, cette nuit, comme si le réveil du Veilleur l'avait appelé. Il est grand comme un cheval, maintenant, et ses écailles ont la couleur de l'aube.` : '',
    T.dit('Ossian', `Le Pâle-Néant. Les vieux livres en parlaient. Je croyais que c'était une légende. Le Veilleur va au Puits des Ailes, au-delà des Terres Grises. Tout se jouera là-bas. Et je crois que c'est toi qu'il attend.`)
  ),
  choix:[{l:'Le matin', va:'a3_variante'}]
};

/* ---------- Les quatre variantes ---------- */
SC.a3_variante = {
  img:S => ({A:'lieux/bastion_alliance', B:'lieux/bastion_siege', C:'lieux/varkhal_culte', D:'lieux/bastion_exterieur'})[V(S)],
  titre:S => ({A:'Une alliance fragile', B:'La guerre', C:'La Braise au pouvoir', D:'Traqué par Orvane'})[V(S)],
  entree:S => {
    if (V(S) === 'D' && !S.drap.neris_alliee){ S.drap.neris_alliee = true; S.allies.neris = {pv:D.ALLIES.neris.pvMax, ps:D.ALLIES.neris.psMax}; J().recrute('neris'); }
    if (V(S) === 'A'){ S.inv.potion += 3; J().toast('Les trois royaumes vous donnent 3 potions.'); }
    else { S.inv.potion += 1; J().toast('Ossian vous donne une potion.'); }
  },
  texte:(S, T) => {
    const v = V(S);
    if (v === 'A') return T.P(
      `Dans la cour du Bastion, trois bannières flottent côte à côte. Pour la première fois depuis mille ans.`,
      S.drap.aelis_liberee || !S.drap.aelis_enfermee ? T.dit('Aëlis', `Orvane vous suit. Ce que mes ancêtres ont fait, je ne peux pas le défaire. Mais je peux vous aider à le réparer.`) : T.dit('Brennic', `Orvane… Orvane vous suit. Faute de mieux.`),
      T.dit('Seren', `Ysmérie aussi. La Sylve se souvient de ce qu'on lui doit.`),
      S.drap.revolte ? T.dit('Tarn', `Les Cendreux tiennent Varkhal, maintenant. Sombrecime vous suit.`) : T.dit('Hesta', `La Grande Forge vous suit. Le temple, lui, s'est vidé cette nuit.`),
      `Car cette nuit, Morvann s'est évadé. Ses fidèles ont ouvert sa cellule. On l'a vu partir vers le sud, vers le Puits.`
    );
    if (v === 'B') return T.P(
      `À l'aube, le Bastion est encerclé. Orvane à l'ouest, Sombrecime à l'est, Ysmérie au nord, et tous se tirent dessus par-dessus les murs. Personne ne regarde le ciel gris qui avance au sud.`,
      `Morvann, libre, a rejoint ses fidèles. Ils marchent vers le Puits des Ailes.`,
      T.dit('Ossian', `Il faut traverser la bataille. Je ne peux te donner que la porte du sud et une potion. Va.`)
    );
    if (v === 'C') return T.P(
      `Les nouvelles de Varkhal arrivent avec le jour : le Culte de la Braise a pris la ville. Le Hiérarque Morvann s'est proclamé « Voix de Korrath ». Ses fidèles marchent vers le sud, vers le Puits des Ailes.`,
      `Néris, dans sa cellule, demande à vous voir.`
    );
    return T.P(
      `À l'aube, les chevaliers d'Orvane entourent le Bastion. Le chancelier Brennic exige qu'on vous livre.`,
      `Mais dans la tour des Lames, quelqu'un vous attend : Néris, libre, enveloppée dans un manteau gris.`,
      T.dit('Néris', `Les Gardiens m'ont fait sortir. Il en reste trois, en comptant moi. Vous m'avez protégée. Laissez-moi vous protéger, maintenant. Je connais le chemin du Puits, et une chanson que vous allez devoir apprendre.`),
      T.note('Néris rejoint votre équipe.')
    );
  },
  choix:S => {
    const v = V(S);
    if (v === 'B') return [{l:'Traverser la bataille', fort:true, combat:'bataille', victoire:'a3_depart'}];
    if (v === 'D') return [{l:'Apprendre la chanson', fx:S => { S.drap.chant_gardiens = true; J().ajouteCodex('chant'); }, va:'a3_chevaliers'}];
    return [
      {l:'Rendre visite à Néris dans sa cellule', va:'a3_cellule'},
      {l:'Partir sans la voir', va:'a3_depart'}
    ];
  }
};
SC.a3_cellule = {
  img:'portraits/neris', titre:'La cellule',
  entree:S => { S.drap.chant_gardiens = true; J().ajouteCodex('chant'); },
  texte:(S, T) => T.P(
    `Néris est assise sur sa paillasse, ses lunettes à la main.`,
    T.dit('Néris', `Je ne vous en veux pas. Vous avez dit la vérité. C'est votre métier.`),
    T.dit('Néris', `Écoutez. Il y a une chanson. La berceuse de Sylvaine. Les Gardiens se la transmettent depuis mille ans. Chantée à l'endroit, elle endort les dragons. Chantée à l'envers, elle les réveille, et elle les lie à celui qui chante. Au Puits, vous en aurez besoin.`),
    `Elle vous la chante, à voix basse. Vous la retenez du premier coup, comme si vous l'aviez toujours sue.`
  ),
  choix:[{l:'Partir', va:'a3_depart'}]
};
SC.a3_chevaliers = {
  img:'lieux/bastion_exterieur', titre:'La porte du sud',
  texte:(S, T) => T.P(`Néris vous chante la berceuse en marchant. Vous la retenez du premier coup. Puis, à la porte du sud, trois chevaliers d'Orvane vous barrent la route.`),
  choix:[{l:'Se battre', fort:true, combat:'chevaliers', victoire:'a3_depart'}]
};
SC.a3_depart = {
  img:'cartes/carte_vaelmor', titre:'Vers le sud',
  entree:S => { J().repos(); },
  texte:(S, T) => T.P(
    `Vous partez vers le sud. Derrière vous, ${V(S) === 'B' ? 'la bataille' : 'le Bastion'}. Devant vous, une plaine qui devient de plus en plus pâle, comme un dessin qu'on gomme.`,
    T.note(`L'acte III commence. Les Terres Grises sont au sud du Bastion. Au-delà, le Puits des Ailes. Vous pouvez encore passer par les villes pour acheter des potions.`)
  ),
  choix:[{l:'Ouvrir la carte de Vaëlmor', fx:S => J().entrerCarte('monde','bastion'), va:null}]
};

/* ==========================================================
   LES TERRES GRISES
   ========================================================== */
const oublier = (S, lieu) => {
  if (S.drap['oubli_' + lieu]) return;
  S.drap['oubli_' + lieu] = true;
  const candidats = S.codex.filter(c => !['lames_grises','pale','chant','nuit_vraie'].includes(c));
  if (candidats.length && Math.random() < .7){
    const c = candidats[Math.floor(Math.random() * candidats.length)];
    S.codex = S.codex.filter(x => x !== c);
    J().toast(`<i>Vous ne vous souvenez plus de : ${D.CODEX[c].n}.</i>`);
  }
};
D.CARTES.terres = {
  titre:'Les Terres Grises', fond:'cartes/carte_terres_grises', decor:'gris', teinte:220, graine:41, depart:'lisiere',
  lieux:{
    lisiere:   {n:'La lisière grise', x:50, y:88, icone:'brume', connu:true, scene:S => 'a3_lisiere'},
    village:   {n:'Le village sans nom', x:24, y:66, icone:'maison', scene:S => { oublier(S,'village'); return 'a3_village'; }},
    campement: {n:'Le campement', x:74, y:64, icone:'camp', scene:S => { oublier(S,'camp'); return S.drap.camp_fait ? null : 'a3_camp'; }},
    tour:      {n:'La Tour sans Nom', x:50, y:44, icone:'tour', important:true, scene:S => { oublier(S,'tour'); return S.drap.chasseur_fin ? null : 'a3_tour'; }},
    gue:       {n:'Le Gué de l\'Oubli', x:34, y:24, icone:'source', important:true, scene:S => S.drap.gue_passe ? null : 'a3_gue'},
    bord:      {n:'Le bord du monde', x:58, y:10, icone:'puits', important:true, scene:S => 'a3_bord_terres'}
  },
  routes:[['lisiere','village',0],['lisiere','campement',0],['village','tour',0],['campement','tour',0],['tour','gue',0],['gue','bord',0, S => !!S.drap.gue_passe]],
  commentaire:(S, T) => T.note('Ici, chaque pas efface quelque chose. Relisez votre Carnet : des souvenirs peuvent disparaître.')
};

SC.a3_terres = {
  img:'lieux/terres_grises', titre:'Les Terres Grises',
  texte:(S, T) => T.P(
    `La plaine est grise. L'herbe, le ciel, les arbres, les cailloux : tout est gris, et tout a l'air un peu moins là. Vos pas ne laissent pas de traces.`,
    `Au loin, au sud, un gouffre immense ouvre la terre : le Puits des Ailes. Il faut traverser.`
  ),
  choix:[{l:'Entrer dans les Terres Grises', fx:S => J().entrerCarte('terres','lisiere'), va:null}, {l:'Revenir', carte:true}]
};
SC.a3_lisiere = {
  img:'lieux/terres_grises', titre:'La lisière grise',
  texte:(S, T) => T.P(`Derrière vous, les couleurs du monde. Devant, le gris.`),
  choix:[{l:'Revenir sur la carte de Vaëlmor', fx:S => J().entrerCarte('monde','terres_grises'), va:null}, {l:'Avancer', carte:true}]
};
SC.a3_village = {
  img:'lieux/village_sans_nom', titre:'Le village sans nom',
  texte:(S, T) => T.P(
    `Un village gris. Des gens assis devant leurs portes, qui vous regardent sans vous voir. Une femme tient un enfant dans ses bras et vous demande, très poliment, si vous savez comment il s'appelle.`,
    S.drap.village_fait ? '' : `Une vieille femme vous tend deux flacons : « Je ne sais plus ce que c'est. Prenez-les, ça me fera de la place. »`
  ),
  choix:[
    {l:'Donner un nom à l\'enfant', si:S => !S.drap.village_fait, fx:S => { S.drap.village_fait = true; S.inv.potion += 2; J().gagneXp(20); },
      va:{texte:(S,T) => T.P(`Vous dites un nom, le premier qui vous vient. La mère le répète. L'enfant, une seconde, a des couleurs : des joues roses, des cheveux bruns. Puis le gris revient, un peu moins épais.`, T.note('Vous recevez deux potions.'))}},
    {l:'Repartir', carte:true}
  ]
};
SC.a3_camp = {
  img:S => ({A:'lieux/camp_allie', B:'lieux/camp_deserteurs', C:'lieux/camp_culte', D:'lieux/camp_chevaliers'})[V(S)],
  titre:'Le campement',
  texte:(S, T) => {
    const v = V(S);
    if (v === 'A') return T.P(`Le campement de l'escorte des trois royaumes. Des soldats d'Orvane, d'Ysmérie et de Sombrecime partagent le même feu, sans trop savoir comment se parler.`, `Un intendant vous offre de quoi vous soigner.`);
    if (v === 'C') return T.P(`Des tentes rouges : une patrouille du Culte de la Braise, qui monte la garde sur la route du Puits.`);
    if (v === 'D') return T.P(`Des tentes blanches : des chevaliers d'Orvane, envoyés par Brennic pour vous arrêter avant le Puits.`);
    return T.P(`Des déserteurs des trois armées, qui ont fui la guerre et se sont perdus dans le gris. Ils ont peur, et la peur les rend dangereux.`);
  },
  choix:S => V(S) === 'A'
    ? [{l:'Se reposer au campement', fx:S => { S.drap.camp_fait = true; J().repos(); S.inv.potion += 2; J().toast('Repos complet et deux potions.'); }, carte:true}]
    : [{l:'Combattre', combat: V(S) === 'C' ? 'patrouille' : V(S) === 'D' ? 'chevaliers' : 'bataille', victoire:'a3_camp_apres'}, {l:'Faire un détour', carte:true}]
};
SC.a3_camp_apres = {
  img:'lieux/terres_grises', titre:'Le campement',
  entree:S => { S.drap.camp_fait = true; S.inv.potion += 1; },
  texte:(S, T) => T.P(`Le campement est vide, maintenant. Dans une tente, vous trouvez une potion.`),
  choix:[{l:'Repartir', carte:true}]
};

/* ---------- Le Chasseur Pâle, une dernière fois ---------- */
SC.a3_tour = {
  img:'lieux/tour_sans_nom', titre:'La Tour sans Nom',
  texte:(S, T) => T.P(
    `Une tour de pierre grise, sans porte, sans fenêtre. Au pied de la tour, assis dans l'herbe pâle, le Chasseur.`,
    `Il est presque transparent. On voit l'herbe à travers ses mains.`,
    S.drap.chasseur_doute
      ? T.dit('Le Chasseur Pâle', `Toi. Je me souviens de toi. C'est la seule chose dont je me souvienne encore. Le Culte ne m'a pas rendu mon nom. Le Pâle a fini de le manger.`)
      : T.dit('Le Chasseur Pâle', `Toi. On m'a dit de te tuer. Je ne sais plus qui. Mais je me souviens de ça.`)
  ),
  choix:[
    {l:'Lui promettre qu\'on se souviendra de lui', fort:true, si:S => S.drap.chasseur_doute, va:'a3_chasseur_promesse'},
    {l:'Lui parler, le convaincre de poser sa lame', test:['CHA',15], si:S => !S.drap.chasseur_doute && !S.drap.chasseur_essai, fx:S => { S.drap.chasseur_essai = true; },
      ok:'a3_chasseur_promesse', ko:{texte:(S,T) => T.P(`Il se lève. Il ne vous écoute plus. Il ne sait plus comment on écoute.`), retour:'a3_chasseur_combat'}},
    {l:'Se battre', fort:true, combat:'chasseur3', victoire:'a3_chasseur_vaincu'}
  ]
};
SC.a3_chasseur_combat = {
  img:'ennemis/chasseur_pale', titre:'La dernière chasse',
  texte:(S, T) => T.P(`Sa lame blanche se lève.`),
  choix:[{l:'Se battre', combat:'chasseur3', victoire:'a3_chasseur_vaincu'}]
};
SC.a3_chasseur_promesse = {
  img:'ennemis/chasseur_pale', titre:'Une promesse',
  entree:S => { S.drap.chasseur_fin = 'promesse'; S.drap.chasseur_promesse = true; },
  texte:(S, T) => T.P(
    `Vous vous asseyez à côté de lui. Vous lui racontez vos trois rencontres. La brume, la cicatrice, la question. Vous lui dites que vous vous souviendrez de lui, et que vous le raconterez.`,
    `Il écoute comme un enfant écoute une histoire.`,
    T.dit('Le Chasseur Pâle', `Alors j'ai quelque chose à donner, finalement. Il paraît qu'au Gué, plus loin, il faut laisser un nom pour passer. Je n'en ai plus. Mais je peux laisser ce qui reste. Ce sera ma façon d'avoir existé.`),
    `Il se lève et marche devant vous, vers le Gué.`
  ),
  choix:[{l:'Le suivre', carte:true}]
};
SC.a3_chasseur_vaincu = {
  img:'ennemis/chasseur_pale', titre:'La fin de la chasse',
  texte:(S, T) => T.P(`Le Chasseur tombe à genoux. Sa lame blanche se brise en poudre. Il vous regarde, et il sourit, presque soulagé.`),
  choix:[
    {l:'L\'achever', fx:S => { S.drap.chasseur_fin = 'tue'; }, va:{texte:(S,T) => T.P(`Il ne se défend pas. Quand il meurt, il ne reste rien de lui. Pas même un corps.`), retour:'carte'}},
    {l:'Le laisser s\'effacer en paix', fx:S => { S.drap.chasseur_fin = 'efface'; }, va:{texte:(S,T) => T.P(`Vous restez près de lui jusqu'à ce qu'il ne soit plus là. Ça prend très longtemps, et pas de temps du tout.`), retour:'carte'}}
  ]
};

/* ---------- Le Gué de l'Oubli ---------- */
SC.a3_gue = {
  img:'lieux/gue_oubli', titre:'Le Gué de l\'Oubli',
  texte:(S, T) => T.P(
    `Une rivière d'eau blanche, sans bruit, qui coupe la plaine d'un bout à l'autre de l'horizon. Un seul gué, fait de pierres plates. Sur la première pierre, gravé dans une langue que vous lisez sans l'avoir apprise : <i>« Laisse un nom, et passe. »</i>`,
    `Vous comprenez ce que ça veut dire. Quelqu'un doit rester. Pas mourir : être oublié. Par tout le monde, pour toujours.`,
    S.drap.chasseur_promesse ? `Le Chasseur Pâle est déjà au bord de l'eau. Il vous regarde.` : ''
  ),
  choix:S => {
    const c = [];
    if (S.drap.chasseur_promesse) c.push({l:'Laisser le Chasseur Pâle donner ce qui lui reste', fort:true, fx:S => { S.drap.gue_par = 'chasseur'; S.drap.chasseur_fin = 'gue'; }, va:'a3_gue_passe'});
    tous(S).forEach(k => c.push({l:`Laisser ${D.ALLIES[k].court} donner son nom`, fort:true, fx:S => { S.drap.gue_par = k; S.drap['efface_' + k] = true; S.equipe = S.equipe.filter(x => x !== k); S.reserve = (S.reserve||[]).filter(x => x !== k); }, va:'a3_gue_passe'}));
    c.push({l:'Donner vos propres souvenirs', fort:true, fx:S => { S.drap.gue_par = 'vous'; S.drap.souvenirs_perdus = true; S.codex = ['lames_grises']; }, va:'a3_gue_passe'});
    c.push({l:'Reculer', carte:true});
    return c;
  }
};
SC.a3_gue_passe = {
  img:'lieux/gue_oubli', titre:'Le passage',
  entree:S => { S.drap.gue_passe = true; S.drap.terres_traversees = true; J().gagneXp(40); },
  texte:(S, T) => {
    const p = S.drap.gue_par;
    if (p === 'chasseur') return T.P(`Le Chasseur entre dans l'eau blanche. À chaque pas, il est un peu moins là. Au milieu du gué, il se retourne et lève la main. Puis il n'y a plus personne, et vous passez à pied sec.`, `Vous vous souvenez de lui. Vous l'avez promis. Vous êtes la seule personne au monde à le pouvoir.`);
    if (p === 'vous') return T.P(`Vous entrez dans l'eau. Le froid monte en vous, et avec lui, tout s'en va : les visages, les noms, les livres lus, les lieux traversés. Le Bastion. Le procès. L'Arbre. Il vous reste votre nom, votre lame, et le chemin devant vous.`, `Vous ne savez plus pourquoi vous pleurez en arrivant sur l'autre rive.`);
    const al = D.ALLIES[p];
    return T.P(
      `${al.court} vous regarde une dernière fois. ${S.loy[p] >= 60 ? 'Il n\'y a pas de reproche dans ce regard. Seulement de l\'affection, et une sorte de fierté.' : 'Il y a de la peur dans ce regard, et du reproche.'}`,
      `${al.court} entre dans l'eau blanche. À chaque pas, un peu moins là.`,
      `Vous passez le gué. Sur l'autre rive, vous vous retournez. Il n'y a personne. Vous ne vous souvenez pas pourquoi vous vous êtes retourné. Vous avez juste, dans la poitrine, la forme d'un vide.`
    );
  },
  choix:[{l:'Continuer vers le Puits', carte:true}]
};
SC.a3_bord_terres = {
  img:'lieux/puits_des_ailes', titre:'Le bord du monde',
  texte:(S, T) => T.P(`La plaine s'arrête net. Devant vous, le Puits des Ailes : un gouffre si large qu'on ne voit pas l'autre bord, si profond qu'il n'a pas de fond. Un escalier taillé dans la paroi descend en spirale.`),
  choix:[{l:'Descendre dans le Puits des Ailes', fort:true, va:'a3_puits'}, {l:'Pas encore', carte:true}]
};

/* ==========================================================
   LE PUITS DES AILES
   ========================================================== */
const bossDe = S => S.drap.korrath_eveille ? 'korrath' : (V(S) === 'D' ? 'pale' : (['A','B','C'].includes(V(S)) ? 'morvann' : 'pale'));
SC.a3_puits = {
  img:'lieux/puits_des_ailes', titre:'Le Puits des Ailes',
  texte:(S, T) => T.P(
    `L'escalier descend le long de la paroi. Au-dessus de vous, le ciel gris. En dessous, une lumière très faible, dorée, comme une braise au fond d'un four.`,
    `Et en dessous encore, un blanc qui monte. Le Pâle.`,
    T.note(`Le Puits des Ailes se joue sur un plateau. C'est le dernier.`)
  ),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('puits'), va:null}]
};
D.PLATEAUX.puits = {
  titre:'Le Puits des Ailes',
  salles:{
    c:{n:'La corniche', d:'Le haut de l\'escalier. Le vent du gouffre sent la cendre froide.'},
    e:{n:'L\'escalier d\'os', d:'Les marches sont faites de vertèbres de dragon.'},
    n:{n:'Les Nids des Cinq', d:'Cinq nids creusés dans la roche, grands comme des maisons.'},
    v:{n:'La salle des échos', d:'Chaque mot que vous dites revient, mais avec la voix de quelqu\'un d\'autre.'},
    m:{n:'Le Mémorial', d:'Un mur couvert de noms.'},
    a:{n:'L\'antichambre', d:'Le dernier palier avant le fond.'},
    f:{n:'Le fond du Puits', scene:S => 'a3_fond'}
  },
  objets:{
    E:{type:'monstre', nom:'Effacés', img:'ennemis/efface', rencontre:'effaces', groupe:true},
    N:{type:'evenement', scene:'a3_nids'},
    C:{type:'coffre', butin:{potion:2, ecaille:1}, texte:'Au fond du nid de Velmira, deux potions laissées par un pèlerin et un fragment d\'écaille.'},
    T:{type:'piege', test:['ESP',13], degats:10, texte:'Une voix murmure votre nom à l\'envers, et quelque chose s\'arrache en vous.', esquive:'Une voix murmure votre nom à l\'envers. Vous la faites taire.'},
    P:{type:'coffre', butin:{potion:1}, texte:'Une potion, dans la main d\'une statue sans visage.'},
    M:{type:'evenement', scene:'a3_memorial'},
    B:{type:'monstre', nom:'Le dernier gardien', img:'ennemis/morvann_braise', avant:'a3_boss_avant'}
  },
  commentaire:(S, T) => S.drap.boss_vaincu ? T.note('Le passage vers le fond est ouvert.') : T.note('Quelque chose vous attend dans l\'antichambre, à l\'est.')
};
D.PLATEAUX.puits.carte = window.Explo.construire({w:22, h:18,
  salles:[['c',1,1,5,3], ['e',9,1,13,4], ['n',17,1,20,6], ['v',1,7,6,11], ['m',9,8,13,11], ['a',16,9,20,12], ['f',7,14,15,16]],
  couloirs:[[7,2,7,2], [15,2,15,2], [3,5,3,5], [11,6,11,6], [8,10,8,10], [14,10,15,10]],
  lave:[[2,9,3,9]],
  portes:[[6,2],[8,2],[14,2],[16,2],[3,4],[3,6],[11,5],[11,7],[7,10],[18,7],[18,8],[14,10],[15,10],[11,12],[11,13]],
  objets:[['E',10,2], ['E',12,3], ['N',18,3], ['C',20,6], ['T',4,8], ['T',5,10], ['P',1,11], ['M',11,9], ['B',18,11]],
  depart:[2,2]});
D.PLATEAUX.puits.verrous = [[11,13, S => !!S.drap.boss_vaincu, 'Le passage vers le fond est fermé par une lueur blanche, épaisse comme un mur. Il faut d\'abord affronter ce qui garde l\'antichambre, à l\'est.']];
Object.defineProperty(D.PLATEAUX.puits.objets.B, 'img', {get(){ const S = J().S; const b = S ? bossDe(S) : 'morvann'; return {korrath:'ennemis/korrath_revenant', morvann:'ennemis/morvann_braise', pale:'ennemis/echo_pale'}[b]; }});

SC.a3_nids = {
  img:'lieux/nids_des_cinq', titre:'Les Nids des Cinq',
  texte:(S, T) => T.P(
    `Cinq nids, creusés dans la paroi. Quatre sont vides depuis mille ans. Le cinquième, celui de Velmira, l'Aube, est vide aussi, mais la pierre y est encore tiède.`,
    S.drap.braise_ne && tous(S).includes('braise') ? `Braise entre dans le nid de sa mère, et s'y roule en boule, en ronronnant. Il ne veut plus en sortir. Il faut longtemps pour l'en convaincre.` : '',
    S.drap.oeuf_detruit ? `Vous pensez à l'œuf. Au cri. Vous ne vous attardez pas.` : ''
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.a3_memorial = {
  img:'lieux/memorial', titre:'Le Mémorial',
  entree:S => { if (!S.drap.souvenirs_perdus) J().gagneXp(30); },
  texte:(S, T) => S.drap.souvenirs_perdus
    ? T.P(`Un mur couvert de noms. Vous ne savez pas qui ils sont. Vous ne savez plus qui vous êtes, au fond. Mais l'un des noms, tout en bas, vous fait monter les larmes aux yeux. Ilvaine. Vous ne savez pas pourquoi.`)
    : T.P(
      `Un mur couvert de noms, gravés en petites lettres, des milliers. Ce sont les Porte-Cendre. Tous ceux qui, depuis le début, ont partagé leur vie avec un dragon.`,
      `Tout en bas, les derniers : Aldric. Sylvaine. Thorgrûm. Ilvaine. Puis plus rien, pendant mille ans.`,
      `Sous le dernier nom, la pierre est lisse. Il y a la place pour un nom de plus.`
    ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.a3_boss_avant = {
  img:S => ({korrath:'ennemis/korrath_revenant', morvann:'ennemis/morvann_braise', pale:'ennemis/echo_pale'})[bossDe(S)],
  titre:'Le dernier gardien',
  texte:(S, T) => {
    const b = bossDe(S);
    if (b === 'korrath') return T.P(
      `Dans l'antichambre, un dragon d'os, debout. Korrath le Forgeur, mort depuis mille ans, relevé par le cœur d'un roi et par l'œuf de sa sœur. Ses orbites brûlent. Sur son crâne, le Hiérarque Morvann, les bras levés.`,
      T.dit('Morvann', `Regardez, Lame Grise ! La Flamme s'est rallumée ! Il ne reste qu'à lui donner les autres cœurs, et le monde sera aux dragons !`),
      `Korrath n'a pas l'air de savoir qui est Morvann. Korrath n'a pas l'air de savoir grand-chose. Il a faim.`
    );
    if (b === 'morvann') return T.P(
      `Dans l'antichambre, Morvann. Il a ouvert son reliquaire et serré dans sa main nue les pinces de Thorgrûm, chauffées à blanc. Le feu monte le long de ses bras sans le brûler.`,
      T.dit('Morvann', `Vous ne comprenez pas. Le Pâle arrive parce que les dragons dorment. Il faut les réveiller. Tous. Avec tous les cœurs. Même le vôtre, Porte-Cendre.`)
    );
    return T.P(
      `Dans l'antichambre, il n'y a rien. Puis le rien prend forme. Une silhouette blanche, sans contours. Quand elle se tourne vers vous, elle a votre visage. Puis celui d'Ossian. Puis celui de quelqu'un que vous avez oublié.`,
      `L'Écho du Pâle. Le premier morceau de l'oubli qui a appris à marcher.`
    );
  },
  choix:S => [{l:'Combattre', fort:true, combat:{korrath:'boss_korrath', morvann:'boss_morvann', pale:'boss_pale'}[bossDe(S)], victoire:'a3_boss_vaincu'}]
};
SC.a3_boss_vaincu = {
  img:'objets/coeur_braise', titre:'Le dernier gardien',
  entree:S => { S.drap.boss_vaincu = true; J().plateauFait('B'); S.drap.morvann_fin = bossDe(S) === 'pale' ? 'absent' : 'mort'; if (!a(S,'coeur_retrouve')) S.drap.coeur_repris = true; },
  texte:(S, T) => {
    const b = bossDe(S);
    if (b === 'korrath') return T.P(`Korrath s'effondre en une pluie d'os et de braises. Morvann tombe avec lui. Avant de mourir, il tend la main vers le ciel gris. « La Flamme… » Il ne finit pas sa phrase.`, `Dans les débris, le Cœur-Braise d'Orvane palpite encore.${S.drap.oeuf_morvann || S.drap.oeuf_culte ? ' À côté, la coquille de l\'œuf, vide, brûlée.' : ''}`);
    if (b === 'morvann') return T.P(`Morvann tombe à genoux. Les pinces de Thorgrûm lui échappent et s'enfoncent dans la pierre. Il vous regarde, étonné.`, T.dit('Morvann', `Je voulais seulement qu'ils reviennent.`), `Il meurt.${!a(S,'coeur_retrouve') ? ' Dans son reliquaire, le Cœur-Braise d\'Orvane palpite encore.' : ''}`);
    return T.P(`L'Écho du Pâle se défait comme une brume au soleil. Pendant une seconde, le blanc recule dans tout le Puits.`, `Le passage vers le fond s'ouvre.`);
  },
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   LE FOND DU PUITS : LE CHOIX
   ========================================================== */
const sermentPossible = S => J().niveauLame(S) >= 3 || S.drap.ambre || S.drap.ysgarath_ami || (S.proces && S.proces.verite) || S.drap.chant_gardiens;
SC.a3_fond = {
  img:'lieux/fond_du_puits', titre:'Le fond du Puits',
  texte:(S, T) => T.P(
    `Le fond du Puits est un cercle de pierre noire, large comme une ville. Au centre, un gouffre plus petit, d'où monte le blanc. Le Pâle. Il monte lentement, comme une marée.`,
    `Au bord du cercle, Ysgarath. Immense, couvert de cicatrices, ${S.drap.ysgarath_hostile ? 'les flancs encore troués par les lances d\'argent' : 'les chaînes brisées encore pendues à ses pattes'}. Il vous attendait.`,
    S.drap.braise_ne && tous(S).includes('braise') ? `Dans le ciel gris, une forme couleur d'aube descend en spirale. Velmira. Elle se pose sans bruit, et Braise court vers elle comme un chiot. Elle le couvre de son aile. Puis elle vous regarde, longuement.` : '',
    `Au-dessus de vous, trois traînées de lumière rouge traversent le ciel : les Cœurs-Braise des trois couronnes, arrachés des têtes des souverains, appelés par le Veilleur. Ils tournent lentement au-dessus du gouffre, avec celui d'Orvane, que vous tenez.`,
    S.drap.ysgarath_ami
      ? `<b><i>« Porte-Cendre. Tu as retenu la main sous la ville blanche. Alors je te le demande, à toi : que fait-on des cœurs ? »</i></b>`
      : S.drap.ysgarath_hostile
        ? `<b><i>« Toi. Tu as regardé. Tu n'as rien fait. Et pourtant c'est à toi que le Puits a ouvert ses portes. Que fait-on des cœurs, Porte-Cendre qui regarde ? »</i></b>`
        : `<b><i>« Porte-Cendre. Le Pâle monte. Mille ans de mensonges l'ont nourri. Que fait-on des cœurs ? »</i></b>`
  ),
  choix:[{l:'Choisir', va:'a3_choix'}]
};
SC.a3_choix = {
  img:'lieux/fond_du_puits', titre:'Que fait-on des cœurs ?',
  texte:(S, T) => T.P(
    `Le blanc monte. Il touche presque le bord du cercle. Vous n'avez plus que le temps d'un seul choix.`,
    !sermentPossible(S) ? T.note(`Une possibilité vous échappe : pour refaire le Serment, il aurait fallu une lame éveillée au niveau III, la vérité dite ou portée, la confiance du Veilleur, ou le chant des Gardiens.`) : ''
  ),
  choix:[
    {l:'Prêter le Serment : rendre les cœurs aux dragons, et devenir Porte-Cendre', fort:true, si:sermentPossible, va:'fin_serment'},
    {l:'Prendre les cœurs pour vous, et régner', fort:true, va:'fin_couronne'},
    {l:'Rendre les cœurs aux os des morts : réveiller tous les dragons', fort:true, va:'fin_braise'},
    {l:'Jeter les cœurs dans le gouffre : que tout cela finisse', fort:true, va:'fin_oubli'},
    {l:'Tuer le Veilleur et prendre son cœur : sauver les couronnes', fort:true, va:'fin_rois'}
  ]
};

/* ---------- Les cinq fins ---------- */
SC.fin_serment = {
  img:'fins/nouveau_serment', titre:'Le Nouveau Serment',
  entree:S => { S.drap.fin = 'serment'; if (J().niveauLame(S) >= 1) J().equipe('lame_cendre5'); },
  texte:(S, T) => T.P(
    `Vous enlevez votre gant. La cicatrice grise de votre main gauche brille comme une braise.`,
    S.drap.chant_gardiens ? `Vous chantez la berceuse de Sylvaine, à l'envers, comme Néris vous l'a apprise. Ysgarath ferme les yeux pour écouter.` : `Vous ne savez pas les mots. Le Veilleur les met dans votre bouche.`,
    `<i>« Je partage ma vie avec la tienne. Je me souviendrai pour toi, et tu tisseras pour moi. »</i>`,
    `Les quatre cœurs descendent du ciel. Trois vont se poser au fond du gouffre, là où leurs dragons sont morts : ils s'éteignent doucement, comme des bougies qu'on souffle après une longue veillée. Le quatrième, celui d'Orvane, se pose dans la poitrine du Veilleur, et ses cicatrices se referment.`,
    `Ysgarath ouvre ses ailes. ${S.drap.braise_ne && tous(S).includes('braise') ? 'Velmira ouvre les siennes. Braise, entre eux, ouvre les siennes aussi. ' : ''}Un fil de lumière part de ${S.drap.braise_ne && tous(S).includes('braise') ? 'leurs souffles' : 'son souffle'}, puis un autre, puis mille. Le filet se retisse au-dessus du monde.`,
    `Le blanc s'arrête. Puis il recule.`,
    `La Lame de Cendre, dans votre main, se souvient de son nom : Aube-Fidèle.`
  ),
  choix:[{l:'Épilogue', va:'epilogue'}]
};
SC.fin_couronne = {
  img:'fins/couronne_cendre', titre:'La Couronne de Cendre',
  entree:S => { S.drap.fin = 'couronne'; },
  texte:(S, T) => T.P(
    `Vous tendez la main. Les quatre cœurs descendent vers vous, et vous les prenez. N'importe qui d'autre aurait brûlé. Vous, vous brûlez à l'intérieur, et c'est délicieux.`,
    `Le Pâle recule devant vous comme devant un soleil. Ysgarath recule aussi.`,
    `<b><i>« Encore un. Encore un qui prend. Mille ans, et rien n'a changé. »</i></b>`,
    `Il s'envole. Vous ne le reverrez jamais.`,
    `Vous remontez du Puits avec quatre cœurs de dragon dans la poitrine. Vous êtes plus fort que tous les rois réunis. Vous ne vieillirez plus. Vous ne dormirez plus.`,
    `Le Pâle reste au sud, sage comme un chien, tant que vous êtes là. Vous serez là longtemps. Seul.`
  ),
  choix:[{l:'Épilogue', va:'epilogue'}]
};
SC.fin_braise = {
  img:'fins/aube_braise', titre:'L\'Aube de la Braise',
  entree:S => { S.drap.fin = 'braise'; },
  texte:(S, T) => T.P(
    `Vous ouvrez les mains. Les cœurs plongent au fond du gouffre, là où sont les os des dragons morts. La terre gronde.`,
    `Korrath se relève. Senheir se relève. Aldwen se relève. Ce ne sont pas des dragons : ce sont des morts avec des cœurs, et ils sont en colère. Ils se souviennent de la Nuit du Serment comme si c'était hier.`,
    `Le Pâle recule, épouvanté, sous trois souffles de feu.`,
    `Ysgarath vous regarde avec une tristesse infinie, puis s'envole avec eux. Vers le nord. Vers les villes.`,
    `Le Culte avait raison sur un point : la Flamme s'est rallumée. Il avait oublié de demander ce qu'elle brûlerait.`
  ),
  choix:[{l:'Épilogue', va:'epilogue'}]
};
SC.fin_oubli = {
  img:'fins/long_oubli', titre:'Le Long Oubli',
  entree:S => { S.drap.fin = 'oubli'; },
  texte:(S, T) => T.P(
    `Vous lâchez le Cœur-Braise d'Orvane. Il tombe dans le blanc sans bruit. Les trois autres le suivent, comme des oiseaux qui suivent le premier.`,
    `Ysgarath vous regarde. Il ne dit rien. Il se couche au bord du gouffre, pose la tête sur ses pattes, et ferme les yeux.`,
    `<b><i>« Tu as raison, peut-être. Assez de serments. Assez de cœurs. Dormons. »</i></b>`,
    `Le blanc monte. Doucement. Il prendra cent ans, peut-être deux cents, pour couvrir le monde. Personne n'aura peur : on ne craint pas ce qu'on a oublié.`
  ),
  choix:[{l:'Épilogue', va:'epilogue'}]
};
SC.fin_rois = {
  img:'fins/paix_des_rois', titre:'La Paix des Rois',
  texte:(S, T) => T.P(
    `Vous levez la Lame de Cendre vers le Veilleur.`,
    S.drap.ysgarath_ami
      ? `Il ne se défend pas. Il baisse la tête, et vous la tend, comme il l'avait tendue à Aldric il y a mille ans. <b><i>« Toi aussi, alors. Fais vite. »</i></b>`
      : `<b><i>« Évidemment. »</i></b> Il déploie ses ailes.`
  ),
  choix:S => S.drap.ysgarath_ami
    ? [{l:'Frapper', fort:true, va:'fin_rois_suite'}, {l:'Baisser la lame et choisir autrement', va:'a3_choix'}]
    : [{l:'Combattre le Veilleur', fort:true, combat:'ysgarath', victoire:'fin_rois_suite'}, {l:'Baisser la lame et choisir autrement', va:'a3_choix'}]
};
SC.fin_rois_suite = {
  img:'fins/paix_des_rois', titre:'La Paix des Rois',
  entree:S => { S.drap.fin = 'rois'; },
  texte:(S, T) => T.P(
    `Le Veilleur meurt sans un cri. Son cœur, quand vous l'arrachez, est si chaud qu'il vous brûle jusqu'à l'épaule.`,
    `Avec cinq cœurs, les couronnes des trois royaumes rougeoient comme au premier jour. Le Pâle recule devant tant de chaleur. Les blés repoussent. Les hivers raccourcissent.`,
    `Les rois et les reines vous couvrent d'or. On écrit des chansons sur vous. On vous appelle « la Lame qui a sauvé les couronnes ».`,
    `Personne ne sait que les cœurs morts s'usent. Vous, vous le savez. Ils dureront cent ans, peut-être. Après, il n'y aura plus de dragon à tuer.`
  ),
  choix:[{l:'Épilogue', va:'epilogue'}]
};

/* ---------- Épilogue ---------- */
const PHRASES_ALLIES = {
  lysa: S => S.drap.lysa_morte ? `Lysa Ombrefeuille est restée dans les racines de l'Arbre-Mémoire. Les druides disent qu'on l'entend parfois chanter, les nuits sans lune.` : S.drap.efface_lysa ? `Personne ne se souvient d'une archère nommée Lysa. Mais dans la Sylve, les arbres murmurent encore un nom qu'ils ne savent plus prononcer.` : (S.equipe.concat(S.reserve||[]).includes('lysa') || S.drap.lysa_aidee) ? `Lysa Ombrefeuille est rentrée à Lysandre. ${S.drap.arbre_brule ? 'Elle a passé dix ans à soigner l\'Arbre brûlé, racine par racine.' : 'On a levé son bannissement.'} Elle n'a jamais appris à dire merci, mais elle vous écrit tous les ans.` : null,
  odo: S => S.drap.efface_odo ? `Au Temple de l'Aube, on garde une place vide à table, sans savoir pour qui.` : tous(S).includes('odo') ? `Frère Odo est devenu Grand Prêtre de l'Aube, à la surprise générale, la sienne comprise. Il a interdit les lances d'argent et rendu obligatoire le fromage du dimanche.` : null,
  brann: S => S.drap.efface_brann ? `À la Taverne de la Scorie, un jeune homme aux bras immenses attend quelqu'un tous les soirs, sans savoir qui.` : tous(S).includes('brann') ? `Brann a rouvert une forge à Varkhal, avec son fils Kell${S.drap.kell_libre ? '' : ', qu\'il a fini par retrouver'}. Ils ne forgent plus d'armes. Seulement des socs de charrue, et de temps en temps, une cloche.` : null,
  braise: S => S.drap.efface_braise ? `Dans le ciel, Velmira cherche quelque chose, certaines nuits. Elle ne sait plus quoi.` : S.drap.braise_ne ? (S.drap.fin === 'serment' ? `Braise vole avec sa mère au-dessus du monde. Quand il passe au-dessus de vous, il fait trois tours, toujours trois.` : S.drap.fin === 'couronne' ? `Braise a fui le jour où vous avez pris les cœurs. Il n'est jamais revenu.` : `Braise a suivi sa mère. Personne ne sait où.`) : null,
  neris: S => S.drap.efface_neris ? `Il n'y a plus d'archiviste au Bastion. Les livres se rangent tout seuls, dit-on.` : S.drap.neris_alliee ? `Néris est retournée à ses archives. Elle écrit la vraie histoire de la Nuit du Serment. Elle dit qu'elle en a pour deux cents ans.` : (S.proces && S.proces.tueur === 'neris') ? `Néris a fini ses jours dans une cellule du Bastion, entourée de livres qu'Ossian lui apportait en cachette. ${S.proces.mobileProuve ? 'On a fini par écrire son nom dans le Mémorial des Gardiens.' : ''}` : null
};
SC.epilogue = {
  img:S => ({serment:'fins/nouveau_serment', couronne:'fins/couronne_cendre', braise:'fins/aube_braise', oubli:'fins/long_oubli', rois:'fins/paix_des_rois'})[S.drap.fin],
  titre:'Épilogue',
  texte:(S, T) => {
    const f = S.drap.fin, v = V(S);
    const p = [];
    // Le monde
    p.push({
      serment:`Le Pâle-Néant s'est retiré au sud, derrière le Puits. Le Souffle tient de nouveau le monde. Les couronnes des trois royaumes se sont éteintes : ce ne sont plus que des cercles d'or, et les rois ont dû apprendre à gouverner sans magie. Certains n'y sont jamais arrivés.`,
      couronne:`On vous appelle la Reine-Dragon, ou le Roi-Dragon. Les trois royaumes n'en font plus qu'un, le vôtre. Il n'y a plus de guerre. Il n'y a plus beaucoup de rires non plus.`,
      braise:`Les dragons morts règnent sur le monde. Les villes leur paient tribut. Le Pâle s'est retiré, effrayé. Les hommes aussi.`,
      oubli:`Les années passent. Les gens oublient un peu plus chaque jour : des mots, des visages, des chansons. Personne ne s'en aperçoit. C'est une fin très douce.`,
      rois:`Pendant cent ans, les trois royaumes ont connu la paix et l'abondance. On appelle cette époque « l'Été des Rois ». Au sud, le blanc attend.`
    }[f]);
    // Orvane
    const aelis = S.drap.aelis_liberee || !S.drap.aelis_enfermee;
    p.push(v === 'B' ? `Orvane est sortie de la guerre épuisée. ${aelis ? 'La reine Aëlis a signé la paix sur les ruines du Bastion.' : 'Le chancelier Brennic n\'a pas survécu à l\'hiver.'}` : aelis ? `Aëlis a été couronnée reine d'Orvane${f === 'serment' ? ' avec une couronne vide, et elle a dit que c\'était la plus légère qu\'on ait jamais portée' : ''}. Elle a fait graver l'inscription d'Aldric Ier au-dessus de la porte du palais.` : `Orvane a été gouvernée par son Conseil pendant dix ans, avant que la princesse Aëlis ne s'évade enfin et ne reprenne son trône.`);
    // Ysmérie
    p.push(S.drap.arbre_brule ? `L'Arbre-Mémoire a survécu, mais il ne se souvient plus de rien. Seren a passé ses dernières années à lui raconter, chaque soir, une histoire. Pour qu'il recommence.` : S.drap.ambre ? `L'Arbre-Mémoire a gardé son souvenir. L'Ambre est exposé à Lysandre, et chaque enfant d'Ysmérie, à dix ans, vient voir la Nuit du Serment.` : `La Sylve-aux-Murmures murmure toujours. Seren ne l'a jamais quittée.`);
    // Sombrecime
    p.push(S.drap.revolte ? `À Varkhal, les Cendreux ne portent plus de chaînes. Le vieux Tarn siège au conseil de la ville, et il ne sourit jamais, sauf aux enfants.` : v === 'C' ? `Varkhal a mis des années à se remettre du règne du Culte. On a muré la Forge Engloutie.` : `À Varkhal, les forges battent toujours. On a muré la Forge Engloutie.`);
    // Alliés
    ['lysa','odo','brann','braise','neris'].forEach(k => { const t = PHRASES_ALLIES[k](S); if (t) p.push(t); });
    // Chasseur
    p.push({promesse:`Le Chasseur Pâle n'a pas de nom. Mais vous racontez son histoire à qui veut l'entendre, et certains soirs, en vous écoutant, les enfants voient de la brume.`, gue:`Le Chasseur Pâle a donné ce qui lui restait au Gué de l'Oubli. Vous êtes la seule personne au monde à vous souvenir de lui. Vous avez tenu votre promesse.`, tue:`Le Chasseur Pâle est mort au pied de la Tour sans Nom. Personne ne l'a pleuré. Personne ne savait qu'il fallait.`, efface:`Le Chasseur Pâle s'est effacé au pied de la Tour sans Nom. Vous êtes resté(e) jusqu'au bout. C'était peut-être tout ce qu'il demandait.`}[S.drap.chasseur_fin] || `On n'a jamais revu le Chasseur Pâle.`);
    // Ilian
    if (S.drap.casse_ilian) p.push(`On chante encore une ballade sur une Lame Grise et un roi mort. Personne ne se souvient de qui l'a écrite. Ilian Corbeau aurait trouvé ça très drôle.`);
    // Vous
    p.push({
      serment:`Et vous ? Vous êtes Porte-Cendre. Votre nom est gravé au Mémorial, sous celui d'Ilvaine. Vous vivrez aussi longtemps que le Veilleur, et vous ne serez jamais seul${S.drap.souvenirs_perdus ? '. Le Veilleur, patiemment, vous raconte chaque soir qui vous étiez' : ''}.`,
      couronne:`Et vous ? Vous êtes toujours là. Vous serez toujours là.`,
      braise:`Et vous ? Les dragons vous ont laissé vivre, par reconnaissance. Vous êtes le seul humain qu'ils écoutent. Vous essayez de leur parler de pitié. Ils ne comprennent pas le mot.`,
      oubli:`Et vous ? Vous êtes retourné au Bastion. Un matin, Ossian vous a demandé qui vous étiez. Vous ne saviez pas quoi répondre.`,
      rois:`Et vous ? Vous êtes mort riche et vieux, dans un lit à baldaquin. La cicatrice de votre main gauche s'était effacée depuis longtemps. Vous ne savez pas quand.`
    }[f]);
    return p.map(x => `<p>${x}</p>`).join('');
  },
  choix:[{l:'Fin', va:'generique'}]
};
SC.generique = {
  img:'titre/ecran_titre', titre:'Le Serment des Cendres',
  texte:(S, T) => {
    const fins = {serment:'Le Nouveau Serment', couronne:'La Couronne de Cendre', braise:'L\'Aube de la Braise', oubli:'Le Long Oubli', rois:'La Paix des Rois'};
    const vs = {A:'Une alliance fragile', B:'La guerre', C:'La Braise au pouvoir', D:'Traqué par Orvane'};
    return T.P(`<b>FIN</b>`,
      `<table class="bilan">
        <tr><td>Votre fin</td><td><b>${fins[S.drap.fin]}</b> (une fin sur cinq)</td></tr>
        <tr><td>Votre acte III</td><td>${vs[V(S)]} (une variante sur quatre)</td></tr>
        <tr><td>Régions explorées</td><td>${['ysmerie','orvane','sombrecime'].filter(r => S.drap[r + '_fini']).length} sur 3</td></tr>
        <tr><td>Lame de Cendre</td><td>niveau ${J().niveauLame(S)} sur 5</td></tr>
        <tr><td>Niveau</td><td>${S.niv}</td></tr>
        <tr><td>Preuves au procès</td><td>${(S.preuves || []).length}</td></tr>
      </table>`,
      T.note(`Rejouez : changez de témoin, de région, d'accusé. Les trois royaumes ne vous raconteront pas deux fois la même histoire.`)
    );
  },
  choix:[{l:'Revenir à l\'écran titre', fx:S => J().titre(), va:null}]
};
})();
