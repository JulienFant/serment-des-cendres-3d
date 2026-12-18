/* ==========================================================
   LE SERMENT DES CENDRES — Acte I : Orvane
   Haute-Ferre, la princesse, les Catacombes Royales,
   et ce qui dort sous la ville blanche
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const SC = D.SCENES;
const dans = (S, k) => (S.equipe || []).includes(k);

/* ---------------- Alliés, techniques, ennemis ---------------- */
D.ALLIES.odo = {n:'Frère Odo', court:'Odo', img:'portraits/odo', pvMax:30, psMax:14, atk:4, def:3, agi:2, tech:['priere_aube','eclat_aube']};
Object.assign(D.TECHNIQUES, {
  priere_aube: {n:'Prière de l\'Aube', cout:4, cible:'allie',  soin:14,           d:'Soigne 14 PV.'},
  eclat_aube:  {n:'Éclat d\'aube',     cout:3, cible:'ennemi', fixe:7, el:'lumiere', d:'Lumière. Les morts la craignent.'}
});
Object.assign(D.ENNEMIS, {
  mort:         {n:'Mort des catacombes', img:'ennemis/mort_catacombes', pv:16, atk:6, def:3, agi:2, faible:['lumiere','feu']},
  garde_orvane: {n:'Garde d\'Orvane',     img:'ennemis/garde_orvane',    pv:20, atk:6, def:4, agi:3},
  gardien:      {n:'Le Gardien des Rois', img:'ennemis/gardien_rois',    pv:85, atk:9, def:5, agi:2, faible:['lumiere'], special:'coup_large', boss:true},
  pretre_aube:  {n:'Prêtre de l\'Aube',   img:'ennemis/pretre_aube',     pv:14, atk:4, def:2, agi:3, special:'braise_soin'},
  varenne:      {n:'Grand Prêtre Varenne',img:'portraits/varenne',       pv:44, atk:6, def:3, agi:3, special:'lance_sang', boss:true}
});
Object.assign(D.RENCONTRES, {
  morts:   {ennemis:[['mort','Mort A'],['mort','Mort B'],['mort','Mort C']], xp:35, intro:'Les morts se lèvent de leurs niches.'},
  gardes_tour: {ennemis:[['garde_orvane','Garde A'],['garde_orvane','Garde B']], xp:30, intro:'Les gardes dégainent.'},
  gardien: {ennemis:[['gardien']], xp:90, intro:'Le Gardien des Rois lève sa hache.'},
  saignee: {ennemis:[['pretre_aube','Prêtre A'],['varenne'],['pretre_aube','Prêtre B']], xp:80, or:40, intro:'Les prêtres lâchent leurs lances d\'argent et tirent leurs dagues.'}
});
Object.assign(D.SPECIAUX, {
  coup_large(u, C, o){
    o.log(`<b>${u.nom} — Coup de hache circulaire !</b>`);
    o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 7, null));
  },
  lance_sang(u, C, o){
    const c = o.vivants('h'); const t = c[o.rnd(0, c.length-1)];
    o.log(`<b>${u.nom} — Lance de sang !</b> La lance d'argent boit votre force.`);
    o.frappe(u, t, 0, null, 9, null);
    const av = u.pv; u.pv = Math.min(u.pvMax, u.pv + 6); C.flottes.push({cle:u.cle, t:'+'+(u.pv-av), soin:true});
  }
});

/* ---------------- Preuves, codex ---------------- */
Object.assign(D.PREUVES, {
  aelis_temoignage: {n:'Le témoignage d\'Aëlis', d:'Selon la princesse, son père voulait descendre sous Haute-Ferre pour tuer le dragon endormi et mettre son cœur entier dans la couronne. Elle l\'avait supplié de renoncer. Elle dit qu\'une seule autre personne était au courant : « l\'archiviste du Bastion, qui m\'a écrit pour me demander de l\'arrêter ».'},
  ordre:            {n:'L\'ordre de la Grande Saignée', d:'Un ordre royal, signé de la main d\'Aldric IX trois jours avant sa mort : « Préparer la Grande Saignée. Le Veilleur sera mis à mort. Son cœur entier sera serti dans la couronne d\'Orvane. »'},
  ilian_neris:      {n:'Ce qu\'a vu Ilian (1)', d:'La nuit du meurtre, peu avant minuit, Ilian a vu Néris l\'archiviste sortir de derrière la tapisserie de la chambre du roi, une coupe d\'argent à la main.'},
  ilian_morvann:    {n:'Ce qu\'a vu Ilian (2)', d:'Vers minuit et demi, Ilian a vu le Hiérarque Morvann entrer par la porte (le capitaine n\'était pas là), et ressortir avec son reliquaire qui rougeoyait.'},
  saignee:          {n:'Le dragon sous la ville', d:'Sous Haute-Ferre dort un dragon vivant, Ysgarath, enchaîné depuis mille ans. Les prêtres de l\'Aube le saignent pour nourrir la couronne d\'Orvane.'}
});
Object.assign(D.CODEX, {
  rois_orvane: {n:'Les tombeaux des rois', t:'<p>Dans la crypte, le tombeau d\'Aldric Ier porte une inscription que seuls les héritiers sont censés lire : « J\'ai baissé l\'épée. Que mes fils la baissent aussi, et boivent, et ne tuent jamais. Le jour où un roi tuera le Veilleur, la couronne n\'aura plus rien à boire. »</p>'},
  ysgarath: {n:'Ysgarath, le Veilleur', t:'<p>Le plus vieux des cinq Grands Dragons. Il dort sous Haute-Ferre depuis la Nuit du Serment, enchaîné de fer blanc. Son sang remonte par des canaux jusqu\'au palais. Il sait qui vous êtes.</p>'},
  sentinelle: {n:'Ilvaine, la sentinelle', t:'<p>Une salle oubliée des catacombes, murée depuis mille ans. Une armure grise vide, assise contre le mur. Sur le mur, gravé au couteau : « Je m\'appelle Ilvaine. J\'ai ouvert la porte. J\'ai cru qu\'ils voulaient seulement leur parler. Que celui qui portera ma lame soit meilleur que moi. »</p>'}
});

/* ---------------- La carte de Haute-Ferre ---------------- */
D.CARTES.haute_ferre = {
  titre:'Haute-Ferre, la ville blanche', fond:'cartes/carte_haute_ferre', decor:'ville', teinte:40, graine:23, depart:'porte',
  lieux:{
    porte:      {n:'La Porte des Lys', x:50, y:88, icone:'porte', connu:true, scene:S => 'o_porte'},
    taverne:    {n:'Le Pendu Joyeux', x:28, y:70, icone:'maison', connu:true, scene:S => 'o_taverne'},
    temple:     {n:'Le Temple de l\'Aube', x:68, y:62, icone:'temple', connu:true, scene:S => 'o_temple'},
    chancellerie:{n:'La Chancellerie', x:34, y:42, icone:'tour', connu:true, scene:S => 'o_chancellerie'},
    palais:     {n:'Le Palais', x:55, y:28, icone:'palais', connu:true, important:true, scene:S => 'o_palais'},
    tour:       {n:'La Tour du Silence', x:80, y:24, icone:'tour', si:S => !!S.drap.tour_connue, scene:S => 'o_tour'},
    ruelle:     {n:'Les ruelles basses', x:18, y:40, icone:'maison', connu:true, scene:S => D.rencontreChasseur(S, 'orvane') ? (S.drap.chasseur_lieu = 'orvane', 'chasseur_avant') : 'o_ruelle'},
    catacombes: {n:'Les Catacombes Royales', x:72, y:42, icone:'grotte', important:true, si:S => !!S.drap.catacombes_connues, scene:S => 'o_catacombes'}
  },
  routes:[['porte','taverne',0],['porte','temple',0],['taverne','chancellerie',0],['taverne','ruelle',0],['chancellerie','palais',0],['temple','palais',0],['palais','tour',0, S => !!S.drap.tour_connue],['temple','catacombes',0, S => !!S.drap.catacombes_connues],['ruelle','chancellerie',0]],
  commentaire:(S, T) => T.note(S.drap.aelis_enfermee && !S.drap.aelis_liberee ? 'Des affiches sur les murs : « La princesse Aëlis est en sûreté. Le Conseil veille. » Personne n\'y croit.' : 'Des draps noirs pendent à toutes les fenêtres. La ville porte le deuil de son roi.')
};

/* ==========================================================
   SCÈNES
   ========================================================== */
const versVille = {l:'Revenir dans la ville', carte:true};

SC.o_arrivee = {
  img:'lieux/haute_ferre', titre:'Haute-Ferre',
  entree:S => { S.drap.en_orvane = true; S.drap.catacombes_connues = S.drap.catacombes_connues || false; },
  texte:(S, T) => T.P(
    `Haute-Ferre est blanche comme un os. Des murailles de calcaire, des tours fines, des toits d'ardoise claire. Aujourd'hui, des draps noirs pendent à toutes les fenêtres.`,
    S.origine === 'orvane' ? `Vous connaissez ces rues. Vous n'y avez jamais senti une telle peur.` : `On vous regarde passer. Une Lame Grise, ici, c'est celle qui n'a pas su protéger le roi.`,
    S.allie === 'dorran' ? `À la Porte des Lys, le capitaine Dorran vous attend, adossé à un pilier.` + T.dit('Dorran', `Le Conseil a pris le pouvoir. Le chancelier Brennic, surtout. Il veut la guerre contre Sombrecime, et il veut une nouvelle couronne. Faites attention à qui vous parlez.`) : `Un héraut vous informe sèchement que le Conseil de régence gouverne désormais Orvane, en attendant le couronnement.`,
    S.drap.aelis_enfermee ? T.note(`On dit que la princesse Aëlis a été enfermée à la Tour du Silence.`) : ''
  ),
  choix:[{l:'Entrer dans la ville', fx:S => { if (S.drap.aelis_enfermee) S.drap.tour_connue = true; J().entrerCarte('haute_ferre','porte'); }, va:null}]
};
SC.o_porte = {
  img:'lieux/haute_ferre', titre:'La Porte des Lys',
  texte:(S, T) => T.P(S.drap.orvane_fini ? `Vous avez fait ce que vous aviez à faire ici.` : `La grande porte, et derrière elle la route du reste du monde.`),
  choix:[
    {l:'Quitter Haute-Ferre (carte de Vaëlmor)', fx:S => { J().entrerCarte('monde','haute_ferre'); }, va:null},
    versVille
  ]
};
SC.o_finie = {
  img:'lieux/haute_ferre', titre:'Haute-Ferre',
  texte:(S, T) => T.P(`La ville blanche porte toujours le deuil.`),
  choix:[{l:'Entrer dans la ville', fx:S => J().entrerCarte('haute_ferre','porte'), va:null}, {l:'Repartir', carte:true}]
};

/* ---------- La taverne et Ilian ---------- */
SC.o_taverne = {
  img:'lieux/taverne_pendu', titre:'Le Pendu Joyeux',
  texte:(S, T) => T.P(
    `Une taverne basse, enfumée, où les soldats boivent en silence. Le patron essuie le même verre depuis une heure.`,
    !S.drap.ilian_parti && !S.drap.ilian_fini ? `Dans un coin, un manteau de plumes noires : <b>Ilian Corbeau</b> accorde son luth comme si rien au monde ne pressait.` : '',
    S.drap.ilian_parti && !S.drap.ilian_achete ? `Le coin où jouait le barde est vide. Le patron dit qu'un prêtre en robe rouge l'a emmené « pour une conversation ».` : ''
  ),
  choix:[
    {l:'Parler à Ilian', si:S => !S.drap.ilian_parti && !S.drap.ilian_fini, va:'o_ilian'},
    {l:'Prendre une chambre et dormir (une demi-journée)', prix:5, fx:S => { J().repos(); J().avancer(1); }, va:'o_taverne'},
    {l:'Écouter les conversations', va:{texte:(S,T) => T.P(`On parle du chancelier Brennic, qui recrute des soldats. On parle des prêtres de l'Aube, qui descendent sous le temple toutes les nuits avec des lances d'argent. On dit que l'eau des fontaines a un goût de fer, depuis quelques années.`), fx:S => { S.drap.catacombes_connues = true; }}},
    versVille
  ]
};
SC.o_ilian = {
  img:'portraits/ilian', titre:'Ilian Corbeau',
  texte:(S, T) => T.P(
    T.dit('Ilian', S.drap.casse_ilian ? `Ma Lame Grise préférée ! Vous venez acheter des noms ? Le prix n'a pas changé : cinquante couronnes chacun. J'ai baissé, vous voyez, je suis sentimental.` : `Tiens. La Lame Grise du Concile. Vous cherchez quelqu'un qui a vu quelque chose ? Tout le monde a vu quelque chose. Moi, j'ai vu beaucoup de choses.`),
    S.drap.ilian_achete_n ? T.note(`Vous lui avez déjà acheté ${S.drap.ilian_achete_n} nom${S.drap.ilian_achete_n>1?'s':''}.`) : ''
  ),
  choix:[
    {l:'Le faire avouer qu\'il était sur le balcon', test:['CHA',14], si:S => !S.drap.casse_ilian && !S.drap.ilian_essai, fx:S => { S.drap.ilian_essai = true; },
      ok:{texte:(S,T) => T.P(`Il soupire.`, T.dit('Ilian', `D'accord. J'étais sur le balcon voisin. J'ai vu deux personnes entrer chez le roi. Cinquante couronnes chacun.`)), fx:S => { S.drap.casse_ilian = true; }},
      ko:{texte:(S,T) => T.P(T.dit('Ilian', `Je dormais. Je dors toujours, c'est ma grande qualité.`))}},
    {l:'Acheter le premier nom', prix:50, si:S => S.drap.casse_ilian && !J().aPreuve('ilian_neris'), fx:S => { J().ajoutePreuve('ilian_neris'); S.drap.ilian_achete = true; S.drap.ilian_achete_n = (S.drap.ilian_achete_n||0) + 1; },
      va:{texte:(S,T) => T.P(T.dit('Ilian', `Un peu avant minuit, la tapisserie de la chambre a bougé. L'archiviste est sortie de derrière, toute pâle, avec une coupe d'argent à la main. Elle tremblait tellement que j'ai entendu le métal cliqueter.`))}},
    {l:'Acheter le second nom', prix:50, si:S => S.drap.casse_ilian && !J().aPreuve('ilian_morvann'), fx:S => { J().ajoutePreuve('ilian_morvann'); S.drap.ilian_achete = true; S.drap.ilian_achete_n = (S.drap.ilian_achete_n||0) + 1; },
      va:{texte:(S,T) => T.P(T.dit('Ilian', `Vers minuit et demi, plus de garde à la porte. Le Hiérarque est entré, comme chez lui. Il est ressorti cinq minutes après. Son reliquaire brillait comme une forge.`))}},
    {l:'Lui proposer de témoigner au procès', si:S => S.drap.ilian_achete && !S.drap.ilian_temoin, fx:S => { S.drap.ilian_temoin = true; },
      va:{texte:(S,T) => T.P(T.dit('Ilian', `Témoigner ? Devant le Hiérarque ? Vous voulez ma mort. …Bon. Si vous gagnez, je chante. Si vous perdez, je n'ai jamais existé.`), `Il a l'air de plaisanter. Mais quand il pose la main sur la table, vous voyez à travers ses doigts, une seconde, le bois de la table.`)}},
    {l:'Laisser Ilian', carte:true}
  ]
};

/* ---------- La ruelle ---------- */
SC.o_ruelle = {
  img:'lieux/ruelles_haute_ferre', titre:'Les ruelles basses',
  texte:(S, T) => T.P(`Des escaliers, des linges qui sèchent, des enfants qui se taisent quand vous passez. Une vieille femme vend des cierges de deuil.`),
  choix:[
    {l:'Acheter une potion à l\'apothicaire', prix:15, fx:S => { S.inv.potion++; J().toast('Une potion de plus.'); }},
    {l:'Acheter un antidote (poison, saignement)', prix:12, fx:S => { S.inv.antidote = (S.inv.antidote||0) + 1; J().toast('Un antidote de plus.'); }},
    {l:'Acheter un onguent (brûlure, gel)', prix:12, fx:S => { S.inv.onguent = (S.inv.onguent||0) + 1; J().toast('Un onguent de plus.'); }},
    {l:'Acheter des sels (peur, sommeil, silence)', prix:12, fx:S => { S.inv.sels = (S.inv.sels||0) + 1; J().toast('Des sels de plus.'); }},
    {l:'Acheter un élixir de Souffle', prix:20, fx:S => { S.inv.elixir = (S.inv.elixir||0) + 1; J().toast('Un élixir de plus.'); }},
    versVille
  ]
};

/* ---------- Le temple et Odo ---------- */
SC.o_temple = {
  img:'lieux/temple_aube', titre:'Le Temple de l\'Aube',
  entree:S => { S.drap.temple_vu = true; },
  texte:(S, T) => T.P(
    `Un temple de verre et de pierre blanche, conçu pour que le premier rayon du jour tombe sur l'autel. Il fait froid, malgré tout ce soleil.`,
    `Le Grand Prêtre <b>Varenne</b> officie : un homme mince, aux mains très blanches. Il vous regarde comme on regarde une tache.`,
    !dans(S,'odo') && !(S.reserve||[]).includes('odo') ? `Dans une chapelle latérale, un moine rond comme une miche de pain mange du fromage en cachette derrière une statue. Il vous fait signe de vous taire, puis de vous approcher.` : ''
  ),
  choix:[
    {l:'Approcher le moine au fromage', si:S => !dans(S,'odo') && !(S.reserve||[]).includes('odo') && !S.drap.odo_refuse, va:'o_odo'},
    {l:'Interroger le Grand Prêtre Varenne', si:S => !S.drap.varenne_vu, fx:S => { S.drap.varenne_vu = true; },
      va:{texte:(S,T) => T.P(T.dit('Varenne', `La Lame Grise. Le Concile n'a aucune autorité dans ce temple. L'Aube sert Orvane, et Orvane aura bientôt une nouvelle couronne. Une vraie.`), T.note(`« Une vraie. » Pas une couronne vide. Avec quoi compte-t-il la remplir ?`))}},
    versVille
  ]
};
SC.o_odo = {
  img:'portraits/odo', titre:'Frère Odo',
  texte:(S, T) => T.P(
    T.dit('Frère Odo', `Frère Odo, pour vous servir, et pour servir aussi ce fromage, qui ne se mangera pas tout seul. Vous êtes la Lame Grise ? Vous cherchez qui a tué le roi ?`),
    `Il baisse la voix.`,
    T.dit('Frère Odo', `Alors vous devriez descendre sous ce temple. Les catacombes. Le Grand Prêtre y emmène des frères chaque nuit, et ceux qui reviennent ne parlent plus. J'y suis né, presque : je connais un passage par l'ossuaire. Je viens avec vous. Je soigne très bien, et je ne prends pas beaucoup de place. Enfin si. Mais je soigne très bien.`)
  ),
  choix:[
    {l:'Accepter Frère Odo dans l\'équipe', fx:S => { J().recrute('odo'); S.drap.catacombes_connues = true; S.drap.odo_passage = true; }, va:{texte:(S,T) => T.P(T.dit('Frère Odo', `Parfait. Je prends le fromage.`)), retour:'o_temple'}},
    {l:'Refuser poliment', fx:S => { S.drap.odo_refuse = true; S.drap.catacombes_connues = true; }, va:{texte:(S,T) => T.P(T.dit('Frère Odo', `Dommage. L'entrée des catacombes est derrière le temple. Elle est fermée par un sceau royal. Bonne chance.`)), retour:'o_temple'}}
  ]
};

/* ---------- La chancellerie : l'ordre du roi ---------- */
SC.o_chancellerie = {
  img:'lieux/chancellerie', titre:'La Chancellerie',
  texte:(S, T) => T.P(
    `Des scribes, des registres, des cires de toutes les couleurs. Le chancelier <b>Brennic</b>, gros homme au regard très vif, préside le Conseil de régence depuis la mort du roi.`,
    J().aPreuve('ordre') ? T.note(`Vous avez déjà trouvé l'ordre du roi.`) : `Les ordres royaux des derniers jours sont rangés dans un coffre derrière lui.`
  ),
  choix:[
    {l:'Montrer le sceau de la princesse et exiger les ordres du roi', si:S => S.drap.sceau && !J().aPreuve('ordre'), va:'o_ordre'},
    {l:'Convaincre Brennic de vous laisser lire les ordres', test:['CHA',15], si:S => !S.drap.sceau && !J().aPreuve('ordre') && !S.drap.brennic_essai, fx:S => { S.drap.brennic_essai = true; },
      ok:'o_ordre', ko:{texte:(S,T) => T.P(T.dit('Brennic', `Les papiers du roi appartiennent au Conseil. Le Bastion n'a rien à y faire. Gardes, raccompagnez notre invité.`))}},
    {l:'Fouiller le coffre pendant la relève des scribes', test:['AGI',14], si:S => !J().aPreuve('ordre') && !S.drap.coffre_essai, fx:S => { S.drap.coffre_essai = true; },
      ok:'o_ordre', ko:{texte:(S,T) => T.P(`Un scribe se retourne au mauvais moment. Vous faites semblant de chercher la sortie.`), fx:S => J().reputation('orvane', -1)}},
    versVille
  ]
};
SC.o_ordre = {
  img:'objets/ordre_royal', titre:'L\'ordre du roi',
  entree:S => { J().ajoutePreuve('ordre'); S.drap.catacombes_connues = true; },
  texte:(S, T) => T.P(
    `Un parchemin au sceau brisé, signé trois jours avant le Concile :`,
    `<i>« Préparer la Grande Saignée. Le Veilleur sera mis à mort. Son cœur entier sera serti dans la couronne d'Orvane, et Orvane n'aura plus jamais froid. — Aldric, neuvième du nom. »</i>`,
    `Le roi ne voulait pas seulement nourrir sa couronne. Il voulait tuer ce qui dort sous la ville.`
  ),
  choix:[versVille]
};

/* ---------- Le palais et la princesse ---------- */
SC.o_palais = {
  img:'lieux/palais_haute_ferre', titre:'Le Palais',
  texte:(S, T) => {
    if (S.drap.aelis_vue) return T.P(`Le palais est silencieux. Les serviteurs vous saluent maintenant d'un signe de tête.`);
    if (S.drap.aelis_enfermee && !S.drap.aelis_liberee) return T.P(
      `Les gardes vous barrent la salle du trône. Le chancelier Brennic vous reçoit dans une antichambre.`,
      T.dit('Brennic', `La princesse est souffrante. Elle se repose à la Tour du Silence, sous bonne garde. Pour sa sécurité. Le Conseil gouverne, et le Conseil n'a rien à dire au Bastion.`)
    );
    return T.P(`La princesse Aëlis vous reçoit seule, dans le bureau de son père, au milieu des cartes et des livres. Elle a l'air de ne pas avoir dormi depuis le Concile.`);
  },
  choix:[
    {l:'Parler à la princesse', si:S => !S.drap.aelis_vue && (!S.drap.aelis_enfermee || S.drap.aelis_liberee), va:'o_aelis'},
    {l:'Se renseigner sur la Tour du Silence', si:S => S.drap.aelis_enfermee && !S.drap.aelis_liberee, fx:S => { S.drap.tour_connue = true; }, va:{texte:(S,T) => T.P(`Une tour isolée, au nord-est du palais. Deux gardes, un geôlier qui aime l'argent. Et, dit-on, un escalier de service qu'on n'utilise plus.`)}},
    {l:'Voir le capitaine Dorran à la caserne', si:S => S.allie === 'dorran' && !S.drap.dorran_orvane, fx:S => { S.drap.dorran_orvane = true; },
      va:{texte:(S,T) => T.P(T.dit('Dorran', S.drap.casse_dorran ? `Vous avez gardé mon secret devant le Concile. Je vous dois ça.` : `Je ne sais pas si je vous fais confiance. Mais je fais encore moins confiance à Brennic.`), T.dit('Dorran', `Si vous voulez sortir la princesse de sa tour, je connais les gardes. Ce soir, ils regarderont ailleurs.`)), fx:S => { S.drap.dorran_aide = true; S.drap.tour_connue = S.drap.aelis_enfermee || S.drap.tour_connue; }}},
    versVille
  ]
};
SC.o_tour = {
  img:'lieux/tour_silence', titre:'La Tour du Silence',
  texte:(S, T) => S.drap.aelis_liberee ? T.P(`La tour est vide. La princesse est cachée en ville.`) : T.P(`Une tour ronde et sans fenêtres, sauf une, tout en haut. Deux gardes à la porte, un geôlier qui compte des pièces.`),
  choix:[
    {l:'Entrer avec l\'aide de Dorran', si:S => S.drap.dorran_aide && !S.drap.aelis_liberee, fx:S => { S.drap.aelis_liberee = true; }, va:'o_aelis_tour'},
    {l:'Payer le geôlier', prix:40, si:S => !S.drap.aelis_liberee, fx:S => { S.drap.aelis_liberee = true; }, va:'o_aelis_tour'},
    {l:'Passer par l\'escalier de service', test:['AGI',14], si:S => !S.drap.aelis_liberee && !S.drap.tour_essai, fx:S => { S.drap.tour_essai = true; },
      ok:{texte:(S,T) => T.P(`Des marches couvertes de fientes de pigeon, une porte rouillée, et personne.`), fx:S => { S.drap.aelis_liberee = true; }, retour:'o_aelis_tour'},
      ko:{texte:(S,T) => T.P(`Une marche s'effondre. Les gardes accourent. Il faudra se battre, ou revenir.`), retour:'o_tour'}},
    {l:'Forcer la porte', fort:true, si:S => !S.drap.aelis_liberee, fx:S => { J().reputation('orvane', -2); }, combat:'gardes_tour', victoire:'o_tour_force'},
    versVille
  ]
};
SC.o_tour_force = {
  img:'lieux/tour_silence', titre:'La Tour du Silence',
  entree:S => { S.drap.aelis_liberee = true; S.drap.aelis_force = true; },
  texte:(S, T) => T.P(`Les gardes sont à terre, vivants mais sonnés. Toute la ville l'apprendra avant ce soir. Vous montez l'escalier.`),
  choix:[{l:'Monter', va:'o_aelis_tour'}]
};
SC.o_aelis_tour = {
  img:'portraits/aelis', titre:'Aëlis',
  texte:(S, T) => T.P(
    `Tout en haut, dans une chambre ronde, la princesse Aëlis est assise sur un lit étroit. Elle se lève quand vous entrez. Elle n'a pas l'air surprise.`,
    T.dit('Aëlis', `Je savais que quelqu'un viendrait. J'espérais que ce serait vous.`)
  ),
  choix:[{l:'L\'écouter', va:'o_aelis'}]
};
SC.o_aelis = {
  img:'portraits/aelis', titre:'Le secret d\'Orvane',
  entree:S => { S.drap.aelis_vue = true; S.drap.sceau = true; S.drap.catacombes_connues = true; J().ajoutePreuve('aelis_temoignage'); J().reputation('orvane', 1); },
  texte:(S, T) => T.P(
    S.drap.casse_aelis ? T.dit('Aëlis', `Je vous ai dit au Bastion que la couronne ne parle qu'à ses héritiers. Je vais vous dire ce qu'elle m'a dit.`) : T.dit('Aëlis', `Vous avez une tête à garder les secrets. Je vais vous en confier un qui pèse plus lourd que moi.`),
    T.dit('Aëlis', `Sous Haute-Ferre dort un dragon. Le Veilleur. Les rois d'Orvane le saignent depuis mille ans pour nourrir la couronne. Chaque roi, à son couronnement, descend le voir. Mon père l'a vu à vingt ans. Il ne s'en est jamais remis.`),
    T.dit('Aëlis', `Mais la couronne mourait. Alors mon père a décidé de ne plus le saigner : de le tuer, et de prendre son cœur entier. Je l'ai supplié. Je n'étais pas la seule : l'archiviste du Bastion m'avait écrit, des semaines avant, pour me demander de l'en empêcher. Elle savait. Je ne sais pas comment.`),
    `Elle vous tend un anneau lourd, gravé d'un lys.`,
    T.dit('Aëlis', `Le sceau de mon père. Il ouvre les Catacombes Royales, et les coffres de la Chancellerie. Descendez. Voyez ce que nous sommes. Et si les prêtres de Varenne sont là-bas, ce n'est pas pour prier.`),
    S.drap.aelis_liberee ? T.note(`Elle se cachera en ville jusqu'au procès. Elle y sera.`) : ''
  ),
  choix:[versVille]
};

/* ---------- Les Catacombes Royales : entrée ---------- */
SC.o_catacombes = {
  img:'lieux/entree_catacombes', titre:'L\'entrée des Catacombes',
  texte:(S, T) => S.drap.catacombes_finies
    ? T.P(`L'escalier descend dans le noir. Vous n'avez plus rien à faire en bas.`)
    : T.P(
      `Derrière le temple, une porte de bronze gravée de lys et de chaînes. Un sceau de cire blanche la ferme.`,
      dans(S,'odo') ? T.dit('Frère Odo', `Par ici, par l'ossuaire. C'est moins solennel, mais il y a moins de marches.`) : ''
    ),
  choix:[
    {l:'Briser le sceau avec l\'anneau du roi', si:S => S.drap.sceau && !S.drap.catacombes_finies, va:'o_descente'},
    {l:'Suivre Frère Odo par l\'ossuaire', si:S => dans(S,'odo') && !S.drap.sceau && !S.drap.catacombes_finies, va:'o_descente'},
    {l:'Forcer la porte de bronze', test:['FOR',14], si:S => !S.drap.sceau && !dans(S,'odo') && !S.drap.porte_bronze && !S.drap.catacombes_finies, fx:S => { S.drap.porte_bronze = true; },
      ok:{texte:(S,T) => T.P(`Le sceau cède, puis la serrure. Le bruit résonne dans tout le temple.`), fx:S => J().reputation('orvane', -1), retour:'o_descente'},
      ko:{texte:(S,T) => T.P(`La porte ne bouge pas d'un pouce.`)}},
    versVille
  ]
};
SC.o_descente = {
  img:'lieux/catacombes', titre:'Les Catacombes Royales',
  texte:(S, T) => T.P(
    `Les marches descendent longtemps. L'air devient froid, puis tiède, puis chaud, comme si quelque chose respirait très loin en dessous. Sur les murs, des lys sculptés, et des chaînes.`,
    `Votre cicatrice vous picote. La Lame de Cendre, à votre côté, est chaude.`,
    T.note(`Les catacombes se jouent sur un plateau. Explorez-les salle par salle. Descendre et remonter prend une demi-journée.`)
  ),
  choix:[{l:'Descendre', fx:S => { S.drap.catacombes_entrees = true; J().entrerPlateau('catacombes'); }, va:null}]
};

/* ---------- Le plateau des catacombes ---------- */
D.PLATEAUX.catacombes = {
  titre:'Les Catacombes Royales',
  carte: window.Explo.construire({w:24, h:19,
    salles:[['a',1,1,4,3], ['r',8,1,14,4], ['g',18,1,22,5], ['o',1,7,5,11], ['c',9,8,15,12], ['k',18,8,22,12], ['z',1,14,4,17], ['y',8,15,21,17]],
    couloirs:[[6,2,6,2], [16,2,16,2], [2,5,2,5], [11,6,11,6], [7,10,7,10]],
    portes:[[5,2],[7,2],[15,2],[17,2],[2,4],[2,6],[11,5],[11,7],[6,10],[8,10],[20,6],[20,7],[16,10],[17,10],[20,13],[20,14],[2,13]],
    secrets:[[2,12]],
    objets:[['X',1,1], ['I',11,2], ['C',13,4], ['M',19,2], ['M',21,4], ['M',20,3], ['H',16,2], ['T',3,8], ['T',4,10], ['P',1,11], ['E',12,10], ['K',20,11], ['Z',2,16]],
    depart:[2,2]}),
  verrous:[[20,14, S => !!S.drap.gardien_passe, 'Une porte de fer blanc, scellée de chaînes. Le Gardien des Rois en garde la clé.']],
  salles:{
    a:{n:'L\'escalier des rois', d:'Le bas de l\'escalier. Remonter d\'ici ramène au temple.'},
    r:{n:'La crypte des rois', d:'Neuf tombeaux en cercle. Le dixième est vide : il attend Aldric IX.'},
    g:{n:'La salle des gardes morts', d:'Des niches creusées dans le mur, chacune occupée par un squelette en armure.'},
    o:{n:'L\'ossuaire', d:'Des crânes rangés par milliers. L\'air sent la poussière et le fer.'},
    c:{n:'La chapelle des prêtres', d:'Des lits de camp, des lances d\'argent, des bassines où sèche quelque chose de sombre.'},
    k:{n:'La porte du Veilleur', d:'Une porte de fer blanc, couverte de chaînes, au fond de la salle.'},
    z:{n:'La salle murée', d:'Une salle oubliée depuis mille ans.'},
    y:{n:'La chambre du Veilleur', scene:S => S.drap.ysgarath_vu ? null : 'c_ysgarath'}
  },
  objets:{
    X:{type:'sortie', scene:'c_sortir'},
    I:{type:'evenement', scene:'c_rois'},
    C:{type:'coffre', butin:{or:30, potion:1}, texte:'Dans le tombeau vide, des offrandes oubliées.'},
    M:{type:'monstre', nom:'Morts des catacombes', img:'ennemis/mort_catacombes', rencontre:'morts', groupe:true},
    H:{type:'monstre', nom:'Le Chasseur Pâle', img:'ennemis/chasseur_pale', si:S => D.rencontreChasseur(S, 'catacombes') && !S.drap.chasseur_vu_orvane, avant:'c_chasseur'},
    T:{type:'piege', test:['AGI',13], degats:7, texte:'Le sol s\'ouvre sur une fosse hérissée d\'os taillés !'},
    P:{type:'coffre', butin:{potion:2}, texte:'Sous une pile de crânes, une sacoche de moine : deux potions.'},
    E:{type:'evenement', scene:'c_chapelle'},
    K:{type:'monstre', nom:'Le Gardien des Rois', img:'ennemis/gardien_rois', avant:'c_gardien'},
    Z:{type:'evenement', scene:'c_sentinelle'}
  },
  commentaire:(S, T) => dans(S,'odo') ? T.note(S.drap.ysgarath_vu ? 'Odo : « Remontons. Je n\'ai plus faim. C\'est la première fois de ma vie. »' : 'Odo murmure : « Fouillez l\'ossuaire. Les anciens disaient qu\'il y avait une salle murée, derrière. »') : ''
};

SC.c_chasseur = {
  img:'ennemis/chasseur_pale', titre:'Dans le noir',
  entree:S => { S.drap.chasseur_lieu = 'orvane'; },
  texte:(S, T) => T.P(`Entre deux portes, une brume froide qui n'a rien à faire sous la terre.`),
  choix:[{l:'Faire face', va:'chasseur_avant'}]
};
SC.c_rois = {
  img:'lieux/crypte_rois', titre:'Le tombeau d\'Aldric Ier',
  entree:S => J().ajouteCodex('rois_orvane'),
  texte:(S, T) => T.P(
    `Le plus ancien tombeau porte un gisant en armure blanche. Sur le flanc, une inscription en petites lettres, que seuls les héritiers sont censés lire :`,
    `<i>« J'ai baissé l'épée. Que mes fils la baissent aussi, et boivent, et ne tuent jamais. Le jour où un roi tuera le Veilleur, la couronne n'aura plus rien à boire. »</i>`,
    `Aldric IX voulait faire exactement ce que son ancêtre interdisait.`
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.c_chapelle = {
  img:'lieux/chapelle_pretres', titre:'La chapelle des prêtres',
  texte:(S, T) => T.P(
    `Personne. Mais les lits sont encore chauds. Sur l'autel, un registre tenu par le Grand Prêtre Varenne : chaque nuit, une mesure de « sang du Veilleur » montée au palais.`,
    `La dernière page est datée d'aujourd'hui : <i>« Le Conseil ordonne de reprendre l'œuvre du roi. Cette nuit, la Grande Saignée. Le Veilleur ne se réveillera pas. »</i>`,
    `Ils sont en bas. Maintenant.`
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.c_sentinelle = {
  img:'lieux/salle_muree', titre:'La salle murée',
  entree:S => { J().ajouteCodex('sentinelle'); S.inv.ecaille++; J().toast('Un <b>fragment d\'écaille</b> dans la main de l\'armure.'); },
  texte:(S, T) => T.P(
    `Une armure grise, vide, assise contre le mur comme quelqu'un qui attend. Dans son gantelet, un fragment d'écaille rouge.`,
    `Sur le mur, gravé au couteau :`,
    `<i>« Je m'appelle Ilvaine. J'ai ouvert la porte. J'ai cru qu'ils voulaient seulement leur parler. Que celui qui portera ma lame soit meilleur que moi. »</i>`,
    `La Lame de Cendre vibre à votre côté. Elle a reconnu sa maîtresse.`
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.c_gardien = {
  img:'ennemis/gardien_rois', titre:'Le Gardien des Rois',
  texte:(S, T) => T.P(
    `Devant la porte de fer blanc, une statue de chevalier, deux fois plus grande qu'un homme, appuyée sur une hache. Quand vous approchez, la tête tourne vers vous dans un bruit de meule.`,
    `<b><i>« Nul ne descend sans le sceau du roi. »</i></b>`
  ),
  choix:[
    {l:'Montrer le sceau d\'Aldric', si:S => S.drap.sceau, va:'c_gardien_sceau'},
    {l:'Combattre le Gardien', fort:true, combat:'gardien', victoire:'c_gardien_vaincu'},
    {l:'Reculer', fx:S => { const P = S.plateaux.catacombes; if (P) P.combat = null; }, plateau:true}
  ]
};
SC.c_gardien_sceau = {
  img:'ennemis/gardien_rois', titre:'Le Gardien des Rois',
  entree:S => { S.drap.gardien_passe = true; J().plateauFait('K'); J().gagneXp(40); },
  texte:(S, T) => T.P(`Le Gardien regarde longtemps l'anneau. Puis il pose un genou à terre, et les chaînes de la porte tombent d'elles-mêmes.`, `<b><i>« Va, héritier. Et souviens-toi de ce qu'a écrit le premier. »</i></b>`),
  choix:[{l:'Continuer', plateau:true}]
};
SC.c_gardien_vaincu = {
  img:'ennemis/gardien_rois', titre:'Le Gardien des Rois',
  entree:S => { S.drap.gardien_passe = true; J().plateauFait('K'); },
  texte:(S, T) => T.P(`Le Gardien s'effondre en blocs de pierre. Dans les gravats, une clé de fer blanc. Les chaînes de la porte tombent.`),
  choix:[{l:'Continuer', plateau:true}]
};

/* ---------- La chambre du Veilleur ---------- */
SC.c_ysgarath = {
  img:'lieux/chambre_ysgarath', titre:'Le Veilleur',
  entree:S => { S.drap.ysgarath_vu = true; S.drap.lame_dragon = true; J().ajoutePreuve('saignee'); J().ajouteCodex('ysgarath'); },
  texte:(S, T) => T.P(
    `La salle est si grande que la lumière des torches n'en atteint pas le fond. Au centre, couché en rond, un dragon.`,
    `Il est plus grand que la cathédrale qui se trouve au-dessus de vous. Ses écailles sont grises de poussière. Des chaînes de fer blanc, épaisses comme des troncs, le tiennent au sol. Dans son flanc, des dizaines de tuyaux d'argent : son sang monte par là, lentement, vers le palais.`,
    `Ysgarath. Le Veilleur. Il dort depuis mille ans.`,
    `Devant lui, le Grand Prêtre <b>Varenne</b> et deux prêtres de l'Aube lèvent de longues lances d'argent, pointées vers le cœur.`,
    T.dit('Varenne', `Une nuit, et Orvane aura une couronne qui ne mourra jamais. Le Conseil l'a voulu. Le roi l'a voulu. Regardez, Lame Grise, et taisez-vous.`),
    `Votre Lame de Cendre brûle presque. Votre cicatrice brille sous le gant.`
  ),
  choix:[
    {l:'Arrêter les prêtres', fort:true, combat:'saignee', victoire:'c_arrete'},
    {l:'Leur parler : les convaincre d\'arrêter', test:['CHA',16], fort:true,
      ok:'c_convaincus', ko:{texte:(S,T) => T.P(T.dit('Varenne', `Assez.`), `Il fait signe aux prêtres. Les dagues sortent.`), retour:'c_combat_force'}},
    {l:'Regarder, et ne rien faire', fort:true, va:'c_laisse'}
  ]
};
SC.c_combat_force = {
  img:'lieux/chambre_ysgarath', titre:'Le Veilleur',
  texte:(S, T) => T.P(`Il n'y a plus de discussion possible.`),
  choix:[{l:'Combattre', combat:'saignee', victoire:'c_arrete'}]
};
SC.c_convaincus = {
  img:'lieux/chambre_ysgarath', titre:'Le Veilleur',
  entree:S => { S.drap.saignee_arretee = true; S.drap.ysgarath_ami = true; J().reputation('orvane', 1); },
  texte:(S, T) => T.P(
    `Vous parlez de l'inscription d'Aldric Ier. Du roi qui a voulu tuer et qui est mort. De la couronne qui n'aura plus rien à boire.`,
    `Les deux jeunes prêtres baissent leurs lances les premiers. Varenne reste seul, la lance levée, tremblant. Puis il la laisse tomber.`,
    T.dit('Varenne', `Vous condamnez Orvane à l'hiver.`),
    `Il remonte sans un mot de plus.`
  ),
  choix:[{l:'S\'approcher du dragon', va:'c_parole'}]
};
SC.c_arrete = {
  img:'lieux/chambre_ysgarath', titre:'Le Veilleur',
  entree:S => { S.drap.saignee_arretee = true; S.drap.ysgarath_ami = true; S.drap.varenne_battu = true; J().reputation('orvane', -2); },
  texte:(S, T) => T.P(
    `Varenne est à terre, la main sur une blessure. Ses prêtres ont fui.`,
    T.dit('Varenne', `Vous venez de condamner Orvane. Le Conseil vous fera pendre.`),
    `Il remonte en titubant.`
  ),
  choix:[{l:'S\'approcher du dragon', va:'c_parole'}]
};
SC.c_parole = {
  img:'lieux/oeil_ysgarath', titre:'La voix du Veilleur',
  entree:S => { if (J().verifierLameIV()) S.drap.lame4_ysgarath = true; },
  texte:(S, T) => T.P(
    `Une paupière grande comme une porte s'entrouvre. Un œil doré, fendu, vous regarde. Le même que dans la couronne vide.`,
    `<b><i>« Porte-Cendre. Tu as retenu la main. Mille ans que personne ne l'avait fait. »</i></b>`,
    `<b><i>« Écoute. Velmira vit. La plus jeune. Elle a fui la nuit du Serment, mais avant de fuir, elle a pondu. Son œuf est sous la ville du feu, chez ceux qui adorent la braise. S'ils le réveillent avec un cœur volé, ce qui sortira ne sera pas un dragon. Ce sera une faim. »</i></b>`,
    `<b><i>« Et le Pâle approche. Je le sens au sud, qui mange les noms. Quand je me réveillerai, il faudra choisir. Toi. Personne d'autre. »</i></b>`,
    S.drap.lame4_ysgarath ? T.note(`La Lame de Cendre s'est éveillée au niveau IV en présence du Veilleur.`) : (J().niveauLame(S) < 3 ? T.note(`La Lame de Cendre frémit en présence du dragon. Une fois éveillée au niveau III, elle se souviendra de ce moment.`) : ''),
    `L'œil se referme.`
  ),
  choix:[{l:'Remonter', plateau:true}]
};
SC.c_laisse = {
  img:'lieux/chambre_ysgarath', titre:'La Grande Saignée',
  entree:S => { S.drap.saignee_laissee = true; S.drap.ysgarath_hostile = true; J().reputation('orvane', 2); },
  texte:(S, T) => T.P(
    `Vous ne bougez pas.`,
    `Les lances d'argent s'enfoncent. Le sang du dragon jaillit, épais, doré et rouge à la fois, et coule dans des vasques que les prêtres scellent une à une. Le dragon ne se réveille pas. Pas complètement.`,
    `Mais au moment où la dernière vasque se ferme, une paupière grande comme une porte s'entrouvre. Un œil doré, fendu, vous regarde. Vous. Pas les prêtres.`,
    `<b><i>« Toi aussi, tu regardes. Comme elle. »</i></b>`,
    `L'œil se referme. Varenne n'a rien entendu. Il vous remercie d'un signe de tête.`,
    T.dit('Varenne', `Orvane s'en souviendra, Lame Grise.`),
    `Ysgarath aussi.`
  ),
  choix:[{l:'Remonter', plateau:true}]
};
SC.c_sortir = {
  img:'lieux/catacombes', titre:'L\'escalier des rois',
  texte:(S, T) => T.P(S.drap.ysgarath_vu ? `Vous avez vu ce qui dort sous la ville. Il est temps de remonter.` : `L'escalier remonte vers le temple. Vous n'avez pas encore trouvé ce que cachent les catacombes.`),
  choix:[
    {l:'Remonter au temple', fx:S => { J().avancer(1); if (S.drap.ysgarath_vu){ S.drap.catacombes_finies = true; S.drap.orvane_fini = true; } }, va:'o_remontee'},
    {l:'Rester en bas', plateau:true}
  ]
};
SC.o_remontee = {
  img:'lieux/temple_aube', titre:'Le Temple de l\'Aube',
  texte:(S, T) => T.P(
    S.drap.orvane_fini
      ? (S.drap.saignee_arretee ? `Quand vous ressortez, il fait ${S.moment === 'soir' ? 'nuit' : 'jour'}. Dans le temple, les prêtres vous regardent passer comme on regarde un incendie.` : `Quand vous ressortez, il fait ${S.moment === 'soir' ? 'nuit' : 'jour'}. Dans le palais, on dit que la nouvelle couronne sera prête pour le couronnement.`)
      : `Vous remontez au temple. Les catacombes vous attendent.`,
    S.drap.orvane_fini && dans(S,'odo') && S.loy.odo >= 50 && !S.drap.odo_aveu ? T.note(`Frère Odo a l'air de vouloir vous dire quelque chose.`) : ''
  ),
  choix:[
    {l:'Parler à Frère Odo', si:S => S.drap.orvane_fini && dans(S,'odo') && S.loy.odo >= 50 && !S.drap.odo_aveu, va:'o_odo_aveu'},
    {l:'Revenir dans la ville', fx:S => J().entrerCarte('haute_ferre','temple'), va:null}
  ]
};
SC.o_odo_aveu = {
  img:'portraits/odo', titre:'Frère Odo',
  entree:S => { S.drap.odo_aveu = true; J().loyaute('odo', 15); },
  texte:(S, T) => T.P(
    T.dit('Frère Odo', `Il faut que je vous dise une chose. Le chancelier Brennic m'a demandé de vous surveiller. Je lui envoie un petit mot tous les soirs. Je lui ai dit que vous mangiez beaucoup et que vous ronfliez. C'est à peu près tout.`),
    T.dit('Frère Odo', `Mais après ce que j'ai vu en bas… Je n'écrirai plus à Brennic. Je suis avec vous. Pour de vrai, cette fois.`)
  ),
  choix:[{l:'Revenir dans la ville', fx:S => J().entrerCarte('haute_ferre','temple'), va:null}]
};
// Odo gagne de la loyauté au fil de l'aventure
const oldLoy = D.SCENES.c_parole.entree;
D.SCENES.c_parole.entree = S => { oldLoy(S); if (dans(S,'odo')) J().loyaute('odo', 20); };
const oldLaisse = D.SCENES.c_laisse.entree;
D.SCENES.c_laisse.entree = S => { oldLaisse(S); S.drap.lame_dragon = true; J().verifierLameIV(); if (dans(S,'odo')) J().loyaute('odo', -15); };
})();
