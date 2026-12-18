/* ==========================================================
   LE SERMENT DES CENDRES — Acte I : Sombrecime
   Varkhal, la ville forge ; Brann ; l'éveil de la Lame ;
   le Culte de la Braise ; la Forge Engloutie ; l'œuf
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const SC = D.SCENES;
const dans = (S, k) => (S.equipe || []).includes(k) || (S.reserve || []).includes(k);
const actif = (S, k) => (S.equipe || []).includes(k);

/* ---------------- Alliés, techniques, ennemis ---------------- */
D.ALLIES.brann = {n:'Brann Gueule-de-Fer', court:'Brann', img:'portraits/brann', pvMax:42, psMax:8, atk:7, def:5, agi:1, tech:['marteau','coup_braise']};
Object.assign(D.TECHNIQUES, {
  marteau:     {n:'Coup de marteau', cout:3, cible:'ennemi', puiss:7, etourdit:1, d:'Écrase et étourdit.'},
  coup_braise: {n:'Marteau ardent',  cout:3, cible:'ennemi', fixe:9, el:'feu', d:'Élément feu.'}
});
Object.assign(D.ENNEMIS, {
  scorie:   {n:'Élémentaire de scorie', img:'ennemis/scorie', pv:18, atk:6, def:4, agi:1, resiste:['feu']},
  forgeron: {n:'Le Forgeron Sans Visage', img:'ennemis/forgeron_sans_visage', pv:85, atk:9, def:5, agi:2, resiste:['feu'], faible:['lumiere'], special:'seisme', boss:true}
});
Object.assign(D.RENCONTRES, {
  culte_forge:  {ennemis:[['garde_braise','Garde de Braise A'],['pretre_braise'],['garde_braise','Garde de Braise B']], xp:45, or:25, intro:'Les gardes de la Braise lèvent leurs boucliers.'},
  contremaitres:{ennemis:[['garde_braise','Contremaître A'],['scorie'],['garde_braise','Contremaître B']], xp:45, or:20, intro:'Les contremaîtres lâchent leurs fouets et appellent la scorie.'},
  reunion:      {ennemis:[['garde_braise','Garde du temple A'],['pretre_braise'],['garde_braise','Garde du temple B']], xp:45, intro:'« Un espion ! »'},
  sanctuaire:   {ennemis:[['scorie','Scorie A'],['forgeron'],['scorie','Scorie B']], xp:120, or:60, intro:'Le Forgeron Sans Visage lève son marteau, et la lave se lève avec lui.'}
});
D.SPECIAUX.seisme = (u, C, o) => {
  o.log(`<b>${u.nom} — Marteau tellurique !</b> Le sol de basalte se fend.`);
  o.vivants('h').forEach(h => o.frappe(u, h, 0, null, 7, null));
};

/* ---------------- Preuves, codex ---------------- */
Object.assign(D.PREUVES, {
  reliquaire:     {n:'Le reliquaire du Hiérarque', d:'Devant ses fidèles, le Hiérarque Morvann a ouvert son reliquaire : dedans, le Cœur-Braise d\'Orvane, et de longues pinces dorées. « Les pinces de Thorgrûm ont repris ce que les rois avaient volé. »'},
  cendreux:       {n:'Le témoignage des Cendreux', d:'Selon le vieux Tarn, chef des Cendreux, le Hiérarque est rentré du Concile avec un reliquaire si chaud qu\'il a brûlé la main du porteur. Il a dit : « Le roi d\'Orvane m\'a payé de son cœur. »'},
  coeur_retrouve: {n:'Le Cœur-Braise retrouvé', d:'Le Cœur-Braise volé dans la couronne d\'Orvane, repris dans la Forge Engloutie, sur l\'autel où le Culte voulait réveiller les os du dragon Korrath.'},
  aveu_morvann:   {n:'Les aveux de Morvann', d:'Dans la Forge Engloutie, en échange de l\'œuf, Morvann a avoué : « J\'ai pris le cœur. Le roi était déjà mourant quand je suis entré, les lèvres grises. Cherchez qui lui a servi son vin. »'}
});
Object.assign(D.CODEX, {
  korrath: {n:'Korrath le Forgeur', t:'<p>Le deuxième des cinq Grands Dragons. C\'est lui qui avait appris aux hommes à fondre le fer. Thorgrûm, son Porte-Cendre, l\'a trahi le premier. Ses os reposent sous Varkhal, dans la Forge Engloutie, où ses braises brûlent encore.</p>'},
  culte: {n:'Le Culte de la Braise', t:'<p>Une branche secrète de l\'Église de la Flamme. Ils croient que les dragons sont des dieux punis, et qu\'il faut les réveiller à n\'importe quel prix, même avec des cœurs volés et des os morts.</p>'},
  oeuf: {n:'L\'œuf de Velmira', t:'<p>Avant de fuir, la nuit du Serment, Velmira l\'Aube a pondu un œuf. Il a dormi mille ans sous Varkhal, dans les braises de Korrath. Il est chaud. Quelque chose bouge dedans.</p>'}
});

/* ---------------- Carte de Varkhal ---------------- */
D.CARTES.varkhal = {
  titre:'Varkhal, la ville forge', fond:'cartes/carte_varkhal', decor:'montagne', teinte:15, graine:31, depart:'porte',
  lieux:{
    porte:   {n:'La Porte de Basalte', x:50, y:90, icone:'porte', connu:true, scene:S => 's_porte'},
    marche:  {n:'Le Marché des Cendres', x:30, y:72, icone:'maison', connu:true, scene:S => 's_marche'},
    scorie:  {n:'La Taverne de la Scorie', x:16, y:52, icone:'maison', connu:true, scene:S => 's_scorie'},
    forge:   {n:'La Grande Forge', x:64, y:68, icone:'forge', connu:true, scene:S => 's_forge'},
    fumees:  {n:'L\'Escalier des Fumées', x:82, y:52, icone:'ruine', connu:true, scene:S => D.rencontreChasseur(S, 'varkhal') ? (S.drap.chasseur_lieu = 'varkhal', 'chasseur_avant') : 's_fumees'},
    temple:  {n:'Le Temple de la Flamme', x:46, y:36, icone:'temple', connu:true, important:true, scene:S => 's_temple'},
    mines:   {n:'Les Mines des Cendreux', x:22, y:24, icone:'mine', connu:true, scene:S => 's_mines'},
    engloutie:{n:'La Forge Engloutie', x:70, y:20, icone:'grotte', important:true, si:S => !!S.drap.chemin_forge, scene:S => 's_engloutie'}
  },
  routes:[['porte','marche',0],['porte','forge',0],['marche','scorie',0],['marche','temple',0],['forge','fumees',0],['forge','temple',0],['scorie','mines',0],['temple','mines',0],['fumees','engloutie',0, S => !!S.drap.chemin_forge],['temple','engloutie',0, S => !!S.drap.chemin_forge]],
  commentaire:(S, T) => T.note(S.drap.ev_dragon ? 'Depuis qu\'un dragon a survolé la ville, les gens ne lèvent plus les yeux. Les prêtres de la Flamme prêchent à tous les coins de rue.' : 'L\'air sent le soufre et le métal chaud. Les cheminées ne s\'éteignent jamais.')
};

/* ==========================================================
   SCÈNES
   ========================================================== */
const versVille = {l:'Revenir dans la ville', carte:true};
const nuit = S => S.moment === 'soir';

SC.s_arrivee = {
  img:'lieux/varkhal', titre:'Varkhal',
  entree:S => { S.drap.en_sombrecime = true; },
  texte:(S, T) => T.P(
    `Varkhal est creusée dans le flanc d'un volcan. Des terrasses de basalte, des cheminées par centaines, et partout la lueur orange des forges. La nuit n'y est jamais tout à fait noire.`,
    S.origine === 'sombrecime' ? `Vous êtes de retour. La chaleur vous saute au visage comme un vieux chien.` : `La chaleur vous saute au visage. Les gens d'ici ont la peau marquée de petites brûlures, comme des taches de rousseur.`,
    `Des affiches clouées sur les portes : <i>« La Flamme se rallumera. Préparez-vous. »</i>`
  ),
  choix:[{l:'Entrer dans la ville', fx:S => J().entrerCarte('varkhal','porte'), va:null}]
};
SC.s_finie = {
  img:'lieux/varkhal', titre:'Varkhal',
  texte:(S, T) => T.P(S.drap.revolte ? `Les mines fument encore. On vous regarde comme une étincelle qui a mis le feu à la ville.` : `La ville forge continue de battre, comme un cœur.`),
  choix:[{l:'Entrer dans la ville', fx:S => J().entrerCarte('varkhal','porte'), va:null}, {l:'Repartir', carte:true}]
};
SC.s_porte = {
  img:'lieux/varkhal', titre:'La Porte de Basalte',
  texte:(S, T) => T.P(`La route redescend vers les plaines.`),
  choix:[{l:'Quitter Varkhal (carte de Vaëlmor)', fx:S => J().entrerCarte('monde','varkhal'), va:null}, versVille]
};
SC.s_fumees = {
  img:'lieux/escalier_fumees', titre:'L\'Escalier des Fumées',
  texte:(S, T) => T.P(`Un escalier taillé dans la roche, entre deux coulées de lave figée. D'ici, on voit toute la ville, et le cratère qui fume au-dessus.`),
  choix:[versVille]
};

/* ---------- Marché et Grande Forge ---------- */
SC.s_marche = {
  img:'lieux/marche_cendres', titre:'Le Marché des Cendres',
  texte:(S, T) => T.P(
    `Des étals de métal, de pierres précieuses, de racines séchées. Dans un coin, sous un drap, un marchand vend des éclats rouges qu'il appelle « écailles de dragon ». Il jure qu'ils sont vrais. Votre cicatrice dit qu'il a raison.`,
    T.note(`Vous avez ${S.inv.ecaille} fragment${S.inv.ecaille>1?'s':''} d'écaille.`)
  ),
  choix:[
    {l:'Acheter un fragment d\'écaille', prix:25, fx:S => { S.inv.ecaille++; J().toast('Un fragment d\'écaille de plus.'); }},
    {l:'Acheter une potion de soin', prix:15, fx:S => { S.inv.potion++; J().toast('Une potion de plus.'); }},
    {l:'Acheter un antidote (poison, saignement)', prix:12, fx:S => { S.inv.antidote = (S.inv.antidote||0) + 1; J().toast('Un antidote de plus.'); }},
    {l:'Acheter un onguent (brûlure, gel)', prix:12, fx:S => { S.inv.onguent = (S.inv.onguent||0) + 1; J().toast('Un onguent de plus.'); }},
    {l:'Acheter des sels (peur, sommeil, silence)', prix:12, fx:S => { S.inv.sels = (S.inv.sels||0) + 1; J().toast('Des sels de plus.'); }},
    {l:'Acheter un élixir de Souffle', prix:20, fx:S => { S.inv.elixir = (S.inv.elixir||0) + 1; J().toast('Un élixir de plus.'); }},
    versVille
  ]
};
SC.s_forge = {
  img:'lieux/grande_forge', titre:'La Grande Forge',
  texte:(S, T) => T.P(
    `La Grande Forge occupe une caverne entière. Cent enclumes, cent marteaux, un bruit qui vous traverse le ventre. La maîtresse des lieux, <b>Hesta</b>, une femme aux bras couturés de brûlures, examine votre épée sans demander la permission.`,
    J().niveauLame(S) === 1 ? T.dit('Hesta', `Une lame de tombeau. Il y a quelque chose qui dort dedans. Avec trois écailles de dragon et vingt couronnes pour le charbon, je peux la réveiller.`) : '',
    J().niveauLame(S) === 2 ? T.dit('Hesta', `Elle est réveillée, mais elle a faim. Pour aller plus loin, il faudrait une braise d'un vrai feu de dragon. On dit qu'il en brûle encore une, sous la ville. Dans la Forge Engloutie.`) : '',
    J().niveauLame(S) >= 3 ? T.dit('Hesta', `Je n'ai plus rien à apprendre à cette lame. C'est elle qui pourrait m'apprendre des choses.`) : ''
  ),
  choix:[
    {l:'Éveiller la Lame de Cendre (3 écailles)', prix:20, si:S => J().niveauLame(S) === 1 && S.inv.ecaille >= 3, fx:S => { S.inv.ecaille -= 3; J().eveiller(2); }, va:'s_eveil2'},
    {l:'Éveiller la Lame avec la braise de Korrath', prix:40, si:S => J().niveauLame(S) === 2 && S.inv.braise, fx:S => { S.inv.braise = 0; J().eveiller(3); J().verifierLameIV(); }, va:'s_eveil3'},
    {l:'Demander où est la Forge Engloutie', si:S => !S.drap.chemin_forge, va:{texte:(S,T) => T.P(T.dit('Hesta', `Sous le temple. Seuls les prêtres et les Cendreux y descendent. Les prêtres par le temple, les Cendreux par les mines. Personne n'en parle.`))}},
    versVille
  ]
};
SC.s_eveil2 = {
  img:'objets/lame_cendre_2', titre:'La lame s\'éveille',
  texte:(S, T) => T.P(
    `Hesta plonge la lame dans un creuset où fondent les trois écailles. Le métal hurle. Quand elle la retire, la rouille est tombée d'un coup, comme une peau morte.`,
    `Sous la rouille, des runes. Elles chauffent quand vous pensez aux dragons.`,
    T.dit('Hesta', `Elle brûle, maintenant. Faites attention à ce que vous touchez.`)
  ),
  choix:[{l:'Reprendre la lame', carte:true}]
};
SC.s_eveil3 = {
  img:'objets/lame_cendre_3', titre:'La lame s\'embrase',
  texte:(S, T) => T.P(
    `La braise de Korrath entre dans le métal comme dans de l'eau. La lame devient rouge, puis blanche, puis reprend sa couleur. Mais elle reste chaude.`,
    `Une phrase vous vient à l'esprit, sans que vous sachiez d'où : <i>« Forgée la Nuit du Serment, pour un Porte-Cendre. Elle n'a jamais servi. »</i>`,
    J().niveauLame(S) >= 4 ? T.note(`Elle se souvient du Veilleur. Elle s'éveille encore : niveau IV.`) : ''
  ),
  choix:[{l:'Continuer', plan:true}]
};

/* ---------- Brann ---------- */
SC.s_scorie = {
  img:'lieux/taverne_scorie', titre:'La Taverne de la Scorie',
  texte:(S, T) => T.P(
    `Une taverne creusée dans de la lave refroidie. On y boit un alcool qui sent la poudre. Les clients ont des mains de forgeron et des yeux de déserteur.`,
    !dans(S,'brann') && !S.drap.brann_refuse ? `Au comptoir, un colosse à la barbe roussie fait cuire une saucisse au-dessus d'une bougie. Quand il vous voit, il pose son marteau sur le comptoir.` : ''
  ),
  choix:[
    {l:'Parler au colosse', si:S => !dans(S,'brann') && !S.drap.brann_refuse, va:'s_brann'},
    {l:'Dormir à l\'étage (une demi-journée)', prix:5, fx:S => { J().repos(); J().avancer(1); }, va:'s_scorie'},
    versVille
  ]
};
SC.s_brann = {
  img:'portraits/brann', titre:'Brann Gueule-de-Fer',
  texte:(S, T) => T.P(
    T.dit('Brann', `Une Lame Grise. Vous enquêtez sur le roi d'Orvane, c'est ça ? Je m'en fiche, du roi d'Orvane.`),
    `Il mord dans sa saucisse.`,
    T.dit('Brann', `Moi, c'est Brann. J'étais maître forgeron dans la Forge Engloutie, sous le temple. J'ai vu ce qu'ils y font. J'ai déserté. Mais mon fils, Kell, est resté en bas. Ils l'ont mis aux chaînes, avec les Cendreux, pour me punir.`),
    T.dit('Brann', `Vous voulez savoir ce que trafique le Hiérarque ? Ça se passe en bas. Je connais le chemin. Aidez-moi à sortir mon fils, et mon marteau est à vous.`)
  ),
  choix:[
    {l:'Accepter : Brann rejoint l\'équipe', fx:S => { J().recrute('brann'); S.drap.chemin_forge = true; J().ajouteCodex('korrath'); }, va:{texte:(S,T) => T.P(T.dit('Brann', `Bien. Laissez-moi finir ma saucisse.`), T.note(`Brann connaît le chemin de la Forge Engloutie.`)), retour:'s_scorie'}},
    {l:'Refuser', fx:S => { S.drap.brann_refuse = true; }, va:{texte:(S,T) => T.P(T.dit('Brann', `Alors fichez-moi la paix.`)), retour:'s_scorie'}}
  ]
};

/* ---------- La nuit : la réunion du Culte ou la révolte ---------- */
SC.s_temple = {
  img:'lieux/temple_flamme', titre:'Le Temple de la Flamme',
  texte:(S, T) => {
    if (S.drap.nuit_varkhal) return T.P(S.drap.revolte ? `Les portes du temple sont fermées et gardées. Toute la ville cherche les incendiaires des mines.` : `Le temple est vide. Les fidèles sont descendus dans la Forge Engloutie.`);
    return T.P(
      `Une pyramide de basalte noir, au sommet de laquelle brûle une flamme qui ne s'éteint jamais. Des fidèles en robe rouge entrent et sortent.`,
      nuit(S) ? `Ce soir, une foule se presse à l'entrée. On dit que le Hiérarque va parler, et montrer quelque chose.` : `Un prêtre vous dit sèchement que le Hiérarque parlera ce soir, aux seuls fidèles.`,
      T.note(`Ce soir, il faudra choisir : la réunion du Culte, ici, ou les mines des Cendreux, où quelque chose se prépare aussi.`)
    );
  },
  choix:[
    {l:'Attendre le soir', si:S => !nuit(S) && !S.drap.nuit_varkhal, fx:S => J().horloge(S.jour, 'soir'), va:'s_temple'},
    {l:'Se glisser parmi les fidèles', fort:true, test:['AGI',13], si:S => nuit(S) && !S.drap.nuit_varkhal, fx:S => { S.drap.nuit_varkhal = 'reunion'; if (actif(S,'brann')) J().loyaute('brann', -10); },
      ok:'s_reunion', ko:'s_reunion_reperee'},
    {l:'Se faire passer pour un pèlerin', fort:true, test:['CHA',13], si:S => nuit(S) && !S.drap.nuit_varkhal, fx:S => { S.drap.nuit_varkhal = 'reunion'; if (actif(S,'brann')) J().loyaute('brann', -10); },
      ok:'s_reunion', ko:'s_reunion_reperee'},
    versVille
  ]
};
SC.s_reunion = {
  img:'lieux/reunion_culte', titre:'La réunion du Culte',
  entree:S => { J().ajoutePreuve('reliquaire'); J().ajouteCodex('culte'); S.drap.chemin_forge = true; },
  texte:(S, T) => T.P(
    `Dans la salle basse du temple, trois cents fidèles à genoux. Le Hiérarque Morvann monte sur l'autel. Il lève son reliquaire, et l'ouvre.`,
    `Dedans, rouge comme une braise, palpitant : le Cœur-Braise d'Orvane. À côté, de longues pinces dorées.`,
    T.dit('Morvann', `Les pinces de Thorgrûm ont repris ce que les rois avaient volé. Cette nuit, dans la Forge Engloutie, avec le cœur d'un roi et l'œuf de l'Aube, Korrath le Forgeur se relèvera. Et après lui, les autres. La Flamme se rallumera !`),
    `Trois cents voix répètent : <i>« La Flamme se rallumera. »</i>`,
    `Les fidèles se lèvent et descendent, en procession, par un escalier derrière l'autel. Vous savez maintenant où est la Forge Engloutie.`,
    actif(S,'brann') ? T.dit('Brann', `Pendant qu'on écoutait ces sermons, mon fils était aux chaînes. J'espère que ça valait le coup.`) : ''
  ),
  choix:[{l:'Suivre la procession', fx:S => J().entrerCarte('varkhal','temple'), va:'s_engloutie'}]
};
SC.s_reunion_reperee = {
  img:'lieux/reunion_culte', titre:'Repéré',
  texte:(S, T) => T.P(`Un prêtre vous dévisage. « Tu n'es pas d'ici. » Il crie. Les gardes du temple arrivent. Au fond de la salle, vous avez juste le temps de voir le Hiérarque ouvrir son reliquaire, et une lueur rouge en sortir.`),
  choix:[{l:'Se battre', combat:'reunion', victoire:'s_reunion_fuite'}]
};
SC.s_reunion_fuite = {
  img:'lieux/temple_flamme', titre:'La fuite',
  entree:S => { J().ajoutePreuve('reliquaire'); J().ajouteCodex('culte'); J().reputation('culte', -2); S.drap.chemin_forge = true; },
  texte:(S, T) => T.P(
    `Les gardes sont à terre. La salle s'est vidée : les fidèles sont descendus par un escalier derrière l'autel. Sur l'autel, une trace de suie dorée, et une odeur de métal chaud.`,
    `Le Hiérarque a montré le Cœur-Braise d'Orvane à ses fidèles. Vous l'avez vu. Et vous savez maintenant par où on descend dans la Forge Engloutie.`
  ),
  choix:[{l:'Descendre', va:'s_engloutie'}]
};
SC.s_mines = {
  img:'lieux/mines_cendreux', titre:'Les Mines des Cendreux',
  texte:(S, T) => {
    if (S.drap.nuit_varkhal) return T.P(S.drap.revolte ? `Les mines fument encore. Les Cendreux se sont cachés dans les galeries.` : `Les mines sont silencieuses. Les contremaîtres ont redoublé de fouets.`);
    return T.P(
      `Des galeries qui s'enfoncent dans la montagne. Des hommes et des femmes à la peau grise de cendre, enchaînés par la cheville, qui remontent des paniers de minerai. Les Cendreux. On dit qu'ils sont nés de la cendre des dragons. On dit surtout qu'ils ne coûtent rien.`,
      `Un vieil homme, <b>Tarn</b>, s'approche de vous en traînant sa chaîne.`,
      T.dit('Tarn', `Une Lame Grise. Vous n'êtes au service de personne, à ce qu'on dit. Alors écoutez : ce soir, quand le Culte sera à sa messe, nous allons briser nos chaînes. Il nous manque quelqu'un qui sache se battre.`),
      nuit(S) ? `Les contremaîtres font leur ronde. C'est maintenant ou jamais.` : `La révolte aura lieu ce soir.`
    );
  },
  choix:[
    {l:'Attendre le soir', si:S => !nuit(S) && !S.drap.nuit_varkhal, fx:S => J().horloge(S.jour, 'soir'), va:'s_mines'},
    {l:'Libérer les Cendreux', fort:true, si:S => nuit(S) && !S.drap.nuit_varkhal, fx:S => { S.drap.nuit_varkhal = 'revolte'; }, combat:'contremaitres', victoire:'s_revolte'},
    versVille
  ]
};
SC.s_revolte = {
  img:'lieux/mines_feu', titre:'La révolte',
  entree:S => { S.drap.revolte = true; S.drap.chemin_forge = true; J().ajoutePreuve('cendreux'); J().reputation('sombrecime', -2); J().reputation('culte', -1); if (actif(S,'brann')) J().loyaute('brann', 15); },
  texte:(S, T) => T.P(
    `Les chaînes tombent. Les Cendreux remontent des galeries en criant, avec des pioches, des marteaux, des torches. Une réserve de poudre prend feu. Toute la mine s'embrase.`,
    `Tarn vous attrape le bras.`,
    T.dit('Tarn', `Le Hiérarque est rentré du Concile il y a quelques jours, avec un reliquaire si chaud qu'il a brûlé la main de son porteur. Il a dit, devant nous, comme si on n'existait pas : « Le roi d'Orvane m'a payé de son cœur. »`),
    T.dit('Tarn', `Ils sont tous descendus dans la Forge Engloutie, ce soir. Nos galeries y mènent. Les autres prisonniers sont là-bas, en bas, aux chaînes. Sortez-les.`),
    actif(S,'brann') ? T.dit('Brann', `Kell est en bas. On y va.`) : ''
  ),
  choix:[{l:'Prendre les galeries vers la Forge Engloutie', va:'s_engloutie'}]
};

/* ---------- La Forge Engloutie ---------- */
SC.s_engloutie = {
  img:'lieux/forge_engloutie', titre:'La Forge Engloutie',
  texte:(S, T) => S.drap.engloutie_finie
    ? T.P(`La Forge Engloutie s'est effondrée en partie. On n'y descend plus.`)
    : T.P(
      `Une caverne si vaste qu'elle a son propre ciel, rouge et bas. Des rivières de lave serpentent entre des forges abandonnées depuis mille ans. Au fond, quelque chose de gigantesque, blanc : des os.`,
      `La chaleur est telle que la Lame de Cendre chante dans son fourreau.`,
      T.note(`La Forge Engloutie se joue sur un plateau. Attention à la lave.`)
    ),
  choix:[
    {l:'Descendre dans la Forge Engloutie', si:S => !S.drap.engloutie_finie, fx:S => J().entrerPlateau('engloutie'), va:null},
    {l:'Revenir en ville', carte:true}
  ]
};
D.PLATEAUX.engloutie = {
  titre:'La Forge Engloutie',
  carte: window.Explo.construire({w:24, h:18,
    salles:[['a',1,1,4,3], ['e',8,1,14,4], ['l',18,1,22,6], ['c',1,7,5,11], ['t',9,8,14,11], ['n',18,9,22,12], ['s',8,14,20,16]],
    couloirs:[[6,2,6,2], [16,2,16,2], [2,5,2,5], [11,6,11,6], [7,10,7,10], [16,10,16,10]],
    lave:[[19,3,21,4], [10,16,11,16], [17,16,18,16]],
    portes:[[5,2],[7,2],[15,2],[17,2],[2,4],[2,6],[11,5],[11,7],[6,10],[8,10],[20,7],[20,8],[15,10],[17,10],[12,12],[12,13]],
    objets:[['X',1,1], ['G',10,2], ['G',12,3], ['H',16,2], ['T',18,5], ['T',22,2], ['V',22,6], ['K',2,9], ['P',5,11], ['B',12,9], ['O',20,11]],
    depart:[2,2]}),
  verrous:[[12,13, S => !!S.drap.grille_sanctuaire, 'Une grille de basalte ferme le passage. Le mécanisme doit être ailleurs, près des passerelles de lave.']],
  salles:{
    a:{n:'Le tunnel', d:'Le bout des galeries. La chaleur monte d\'en bas.'},
    e:{n:'La salle des enclumes', d:'Des enclumes grandes comme des autels, couvertes de mille ans de cendre.'},
    l:{n:'Les passerelles de lave', d:'Des passerelles de pierre au-dessus d\'un lac de lave. Des jets de flammes jaillissent au hasard.'},
    c:{n:'Les cellules', d:'Des cages creusées dans la roche. Des chaînes, des gamelles, et des yeux qui vous regardent.'},
    t:{n:'L\'atelier de Korrath', d:'La forge la plus ancienne. Son foyer n\'a jamais refroidi.'},
    n:{n:'Le Nid', d:'Un cercle de braises qui ne s\'éteignent pas, et au centre, quelque chose de rond.'},
    s:{n:'Le sanctuaire de Korrath', scene:S => S.drap.sanctuaire_vu ? null : 'f2_sanctuaire'}
  },
  objets:{
    X:{type:'sortie', scene:'f2_sortir'},
    G:{type:'monstre', nom:'Gardes de la Braise', img:'ennemis/garde_braise', rencontre:'culte_forge', groupe:true},
    H:{type:'monstre', nom:'Le Chasseur Pâle', img:'ennemis/chasseur_pale', si:S => D.rencontreChasseur(S, 'varkhal'), avant:'f2_chasseur'},
    T:{type:'piege', test:['AGI',13], degats:8, texte:'Un jet de flammes jaillit de la roche !'},
    V:{type:'levier', fx:S => { S.drap.grille_sanctuaire = true; }, texte:'Vous abaissez un levier de bronze. Quelque part, une grille de basalte remonte en grinçant.'},
    K:{type:'evenement', scene:'f2_cellules'},
    P:{type:'coffre', butin:{potion:1, or:15}, texte:'La réserve des gardiens : une potion et quelques pièces.'},
    B:{type:'evenement', scene:'f2_atelier', unique:false},
    O:{type:'evenement', scene:'f2_nid'}
  },
  commentaire:(S, T) => actif(S,'brann') ? T.note(S.drap.kell_libre ? 'Brann : « Allons finir ça. Kell est dehors, c\'est tout ce qui compte. Le reste, c\'est du bonus. »' : 'Brann : « Les cellules sont à l\'ouest. Kell est là-bas. »') : ''
};
SC.f2_chasseur = {
  img:'ennemis/chasseur_pale', titre:'Dans la chaleur',
  entree:S => { S.drap.chasseur_lieu = 'varkhal'; },
  texte:(S, T) => T.P(`Malgré la chaleur, une brume glacée s'accroche au couloir.`),
  choix:[{l:'Faire face', va:'chasseur_avant'}]
};
SC.f2_cellules = {
  img:'lieux/cellules_cendreux', titre:'Les cellules',
  entree:S => { S.drap.kell_libre = true; J().reputation('sombrecime', 1); if (actif(S,'brann')) J().loyaute('brann', 20); },
  texte:(S, T) => T.P(
    `Une vingtaine de Cendreux, enchaînés. Vous brisez les cadenas un à un${J().niveauLame(S) >= 2 ? ' : la Lame de Cendre tranche le fer comme du cuir' : ''}.`,
    actif(S,'brann') || dans(S,'brann')
      ? `Un jeune homme aux bras immenses et à la peau grise se jette sur Brann. Le colosse le serre si fort que vous entendez craquer quelque chose. Personne ne dit rien pendant un long moment.` + T.dit('Brann', `Kell. Mon idiot de fils. Sors d'ici. Prends les autres. On se retrouve à la Scorie.`)
      : `Un jeune homme aux bras immenses vous dit qu'il s'appelle Kell, et que son père, Brann, viendra un jour le chercher. Vous lui dites qu'il est libre. Il ne vous croit pas tout de suite.`,
    `Les Cendreux s'enfuient par les galeries. L'un d'eux vous souffle : « La grille du sanctuaire s'ouvre depuis les passerelles de lave. Un levier de bronze. »`
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.f2_atelier = {
  img:'lieux/atelier_korrath', titre:'L\'atelier de Korrath',
  entree:S => { if (!S.drap.braise_prise){ S.drap.braise_prise = true; S.inv.braise = 1; J().toast('Vous prenez une <b>braise de Korrath</b>.'); } },
  texte:(S, T) => T.P(
    `La plus vieille forge du monde. Son foyer brûle encore, sans charbon, sans bois : une braise grosse comme un poing, rouge et blanche, qui palpite. Une braise de dragon. Vous en détachez un éclat avec la pointe de votre lame.`,
    actif(S,'brann') && J().niveauLame(S) < 3 ? T.dit('Brann', `Donnez-moi votre lame. Une forge comme ça, on n'en voit qu'une fois dans sa vie.`) : '',
    actif(S,'brann') && J().niveauLame(S) === 1 && S.inv.ecaille < 3 ? T.note(`Brann aurait besoin de trois fragments d'écaille pour réveiller d'abord la lame.`) : ''
  ),
  choix:[
    {l:'Laisser Brann forger la lame', si:S => actif(S,'brann') && S.inv.braise && (J().niveauLame(S) === 2 || (J().niveauLame(S) === 1 && S.inv.ecaille >= 3)),
      fx:S => { if (J().niveauLame(S) === 1){ S.inv.ecaille -= 3; J().eveiller(2); } S.inv.braise = 0; J().eveiller(3); J().verifierLameIV(); J().loyaute('brann', 5); }, va:'f2_forgee'},
    {l:'Continuer', plateau:true}
  ]
};
SC.f2_forgee = {
  img:'objets/lame_cendre_3', titre:'La lame de Brann',
  texte:(S, T) => T.P(
    `Brann forge pendant une heure, sans un mot, torse nu, en sueur. Chaque coup de marteau résonne dans toute la caverne. Quand il vous rend la lame, elle est chaude comme un être vivant.`,
    T.dit('Brann', `Forgée la Nuit du Serment, pour un Porte-Cendre, qu'ils disaient, les anciens. Elle n'a jamais servi. Maintenant, elle va servir.`),
    J().niveauLame(S) >= 4 ? T.note(`Elle se souvient du Veilleur : niveau IV.`) : ''
  ),
  choix:[{l:'Continuer', plateau:true}]
};
SC.f2_nid = {
  img:'objets/oeuf_velmira', titre:'Le Nid',
  entree:S => J().ajouteCodex('oeuf'),
  texte:(S, T) => T.P(
    `Dans un cercle de braises, un œuf. Gros comme un tonneau, couleur d'aube, veiné d'or. Il est chaud. Quand vous posez la main dessus, quelque chose bouge à l'intérieur, et votre cicatrice répond.`,
    `L'œuf de Velmira. Le Culte veut s'en servir cette nuit pour réveiller les os de Korrath.`
  ),
  choix:[
    {l:'Emporter l\'œuf', fort:true, fx:S => { S.drap.oeuf_garde = true; }, va:{texte:(S,T) => T.P(`Il pèse autant qu'un homme. Vous l'enveloppez dans votre manteau. Il ronronne.`), retour:'plateau'}},
    {l:'Le laisser dans son nid', fort:true, fx:S => { S.drap.oeuf_laisse = true; }, va:{texte:(S,T) => T.P(`Ce n'est pas à vous de décider. Vous reculez. Les braises se referment autour de l'œuf.`), retour:'plateau'}},
    {l:'Le détruire', fort:true, fx:S => { S.drap.oeuf_detruit = true; J().reputation('ysmerie', -1); }, va:{texte:(S,T) => T.P(`Vous levez la lame. La coquille se fend, et quelque chose crie, une seule fois, un cri d'enfant qui n'a jamais vu le jour. Puis plus rien.`, `Personne ne réveillera Korrath avec cet œuf. Personne ne le réveillera jamais.`), retour:'plateau'}}
  ]
};
SC.f2_sanctuaire = {
  img:'lieux/sanctuaire_korrath', titre:'Le sanctuaire de Korrath',
  entree:S => { S.drap.sanctuaire_vu = true; S.drap.lame_dragon_mort = true; },
  texte:(S, T) => T.P(
    `Le squelette d'un dragon remplit toute la salle : une cage thoracique comme une cathédrale, des ailes d'os repliées le long des murs. Korrath le Forgeur.`,
    `Dans la poitrine du squelette, sur un autel de basalte, le Cœur-Braise d'Orvane palpite. Les os, autour, commencent à rougir.`,
    `Devant l'autel, le Hiérarque Morvann, et à côté de lui une silhouette de deux mètres sans visage : un masque de fer lisse, un marteau de forge dans chaque main.`,
    T.dit('Morvann', `La Lame Grise. Évidemment. Vous arrivez à l'heure : Korrath va se lever.`),
    S.drap.oeuf_garde ? T.dit('Morvann', `Vous avez l'œuf ? Donnez-le moi, et je vous dirai ce qui s'est vraiment passé dans la chambre du roi. Tout. Vous en avez besoin, pour votre procès.`) : ''
  ),
  choix:[
    {l:'Donner l\'œuf à Morvann contre ses aveux', fort:true, si:S => S.drap.oeuf_garde, va:'f2_echange'},
    {l:'Attaquer', fort:true, combat:'sanctuaire', victoire:'f2_victoire'}
  ]
};
SC.f2_echange = {
  img:'portraits/morvann', titre:'Le marché',
  entree:S => { S.drap.oeuf_garde = false; S.drap.oeuf_morvann = true; S.drap.korrath_eveille = true; J().ajoutePreuve('aveu_morvann'); J().reputation('culte', 2); if (actif(S,'brann')) J().loyaute('brann', -10); },
  texte:(S, T) => T.P(
    `Morvann prend l'œuf dans ses bras brûlés, avec une douceur inattendue.`,
    T.dit('Morvann', `J'ai pris le cœur. Je ne m'en cache pas devant vous. Mais le roi était déjà mourant quand je suis entré. Assis dans son fauteuil, les lèvres grises. Il m'a regardé, il m'a dit « trop tard », et il est mort. Je n'ai fait que ramasser ce qui était à nous. Cherchez qui lui a servi son vin.`),
    `Il recule vers l'autel, avec l'œuf et le Cœur. Le Forgeron Sans Visage se place entre vous.`,
    T.dit('Morvann', `Au procès, je nierai tout, bien sûr.`),
    `Les os de Korrath s'embrasent. Une porte de lave s'ouvre derrière l'autel, et ils disparaissent tous les deux dedans.`
  ),
  choix:[{l:'Remonter avant que tout s\'effondre', fx:S => { S.drap.engloutie_finie = true; S.drap.sombrecime_fini = true; J().avancer(1); }, va:'s_sortie'}]
};
SC.f2_victoire = {
  img:'objets/coeur_braise', titre:'Le Cœur-Braise',
  entree:S => { S.drap.korrath_empeche = true; J().ajoutePreuve('coeur_retrouve'); J().reputation('culte', -3); if (!S.drap.oeuf_garde && !S.drap.oeuf_detruit && !S.drap.oeuf_morvann){ S.drap.oeuf_culte = true; } },
  texte:(S, T) => T.P(
    `Le Forgeron Sans Visage s'écroule. Son masque roule à vos pieds : dessous, il n'y a rien. Seulement de la cendre.`,
    `Morvann n'a pas attendu la fin. Une porte de lave s'est ouverte derrière l'autel, et il s'y est jeté.${S.drap.oeuf_culte ? ' Ses fidèles ont emporté l\'œuf avant vous.' : ''}`,
    `Vous montez sur l'autel. Le Cœur-Braise palpite, brûlant. N'importe qui d'autre s'y brûlerait la main jusqu'à l'os. Vous le prenez. Votre cicatrice s'illumine, et le cœur se calme, comme un animal qui reconnaît son maître.`,
    `Autour de vous, les os de Korrath refroidissent et s'effondrent en poussière.`
  ),
  choix:[{l:'Remonter avant que tout s\'effondre', fx:S => { S.drap.engloutie_finie = true; S.drap.sombrecime_fini = true; J().avancer(1); }, va:'s_sortie'}]
};
SC.f2_sortir = {
  img:'lieux/forge_engloutie', titre:'Le tunnel',
  texte:(S, T) => T.P(`Les galeries remontent vers la ville.`),
  choix:[
    {l:'Remonter en ville', fx:S => J().entrerCarte('varkhal', S.drap.revolte ? 'mines' : 'temple'), va:null},
    {l:'Rester', plateau:true}
  ]
};
SC.s_sortie = {
  img:'lieux/varkhal', titre:'Varkhal',
  texte:(S, T) => T.P(
    `Quand vous ressortez, la terre tremble encore sous Varkhal. Les cheminées crachent une fumée noire.`,
    S.drap.korrath_empeche ? `Le Cœur-Braise est dans votre sac, enveloppé dans trois épaisseurs de cuir. Il chauffe contre votre dos comme un soleil.` : `Morvann a le Cœur et l'œuf. Quelque part sous la montagne, des os brûlent.`,
    S.drap.oeuf_garde ? `L'œuf, dans votre manteau, ronronne toujours.` : ''
  ),
  choix:[{l:'Revenir dans la ville', fx:S => J().entrerCarte('varkhal','porte'), va:null}]
};
})();
