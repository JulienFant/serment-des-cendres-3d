/* ==========================================================
   LE SERMENT DES CENDRES — éléments communs aux régions :
   la Lame de Cendre, le Chasseur Pâle, le quinzième jour
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const SC = D.SCENES;

/* ---------------- La Lame de Cendre ---------------- */
D.ARMES.lame_cendre1.niveau = 1;
Object.assign(D.ARMES, {
  lame_cendre2: {n:'Lame de Cendre — II, Réveillée', atk:5, el:'feu', niveau:2,
    d:'Sous la rouille, des runes. Elles chauffent quand vous pensez aux dragons. Ses coups brûlent (élément feu). Niveau d\'Éveil II sur V.'},
  lame_cendre3: {n:'Lame de Cendre — III, Ardente', atk:7, el:'feu', niveau:3,
    d:'Forgée la Nuit du Serment, pour un Porte-Cendre. Elle n\'a jamais servi. Niveau d\'Éveil III sur V. <i>Tenue devant un dragon vivant, elle pourrait s\'éveiller encore.</i>'},
  lame_cendre4: {n:'Lame de Cendre — IV, Jurée', atk:9, el:'feu', niveau:4,
    d:'Elle appartenait à la sentinelle qui a ouvert les portes aux traîtres. Elle a pleuré jusqu\'à sa mort. Votre Rupture devient le Souffle de Cendre. Niveau d\'Éveil IV sur V.'},
  lame_cendre5: {n:'Lame de Cendre — V, Aube-Fidèle', atk:12, el:'feu', niveau:5,
    d:'Elle se souvient enfin de son nom : Aube-Fidèle. Niveau d\'Éveil V sur V.'}
});
Object.assign(D.CODEX, {
  lame_2: {n:'La Lame de Cendre — II', t:'<p>« Sous la rouille, des runes. Elles chauffent quand vous pensez aux dragons. »</p>'},
  lame_3: {n:'La Lame de Cendre — III', t:'<p>« Forgée la Nuit du Serment, pour un Porte-Cendre. Elle n\'a jamais servi. »</p>'},
  lame_4: {n:'La Lame de Cendre — IV', t:'<p>« Elle appartenait à la sentinelle qui a ouvert les portes aux traîtres. Elle a pleuré jusqu\'à sa mort. »</p><p>La sentinelle s\'appelait Ilvaine. Elle était la dernière Porte-Cendre de sa lignée. Vous êtes peut-être la suivante, ou le suivant.</p>'}
});
D.RUPTURE = S => (D.ARMES[S.arme] || {}).niveau >= 4 ? {n:'Souffle de Cendre', puiss:14} : {n:'Frappe des Lames Grises', puiss:8};
const niveauLame = S => (D.ARMES[S.arme] || {}).niveau || 0;
function eveiller(n){
  const S = J().S;
  J().equipe('lame_cendre' + n);
  if (D.CODEX['lame_' + n]) J().ajouteCodex('lame_' + n);
  J().toast(`<b>La Lame de Cendre s'éveille : niveau ${n}.</b>`);
}
function verifierLameIV(){
  const S = J().S;
  if (niveauLame(S) === 3 && S.drap.lame_dragon){ eveiller(4); return true; }
  return false;
}
Object.assign(window.Jeu, {niveauLame, eveiller, verifierLameIV});

/* ---------------- Le Chasseur Pâle ---------------- */
const NOM_EL = {feu:'au feu', lumiere:'à la lumière'};
D.ENNEMIS.chasseur2 = {
  n:'Le Chasseur Pâle', img:'ennemis/chasseur_pale', pv:58, atk:9, def:4, agi:6, fuite:.3, special:'lame_pale', boss:true, faible:[],
  get resiste(){ const u = (J().S && J().S.usageEl) || {}; const k = Object.keys(u).sort((a,b) => u[b] - u[a])[0]; return k ? [k] : []; }
};
D.RENCONTRES.chasseur2 = {ennemis:[['chasseur2']], xp:70, intro:'Le Chasseur Pâle sort de l\'ombre. Il a appris.'};
D.rencontreChasseur = (S, lieu) => (S.nemesis || 0) < 2 && !S.drap['chasseur_vu_' + lieu];
SC.chasseur_avant = {
  img:'ennemis/chasseur_pale', titre:'Le Chasseur Pâle',
  texte:(S, T) => {
    const n = S.nemesis || 0;
    const u = S.usageEl || {}; const el = Object.keys(u).sort((a,b) => u[b] - u[a])[0];
    if (n === 0) return T.P(
      `La lumière baisse d'un coup, comme si quelqu'un avait soufflé sur le monde. Une silhouette sort de l'ombre : un homme grand, maigre, aux cheveux blancs et au visage couleur de craie. Il tient une longue lame courbe, blanche comme un os.`,
      T.dit('Le Chasseur Pâle', `La Braise paie bien pour les Lames Grises. Rien de personnel. Pas encore.`)
    );
    return T.P(
      `Une odeur de brume froide. Il est là, devant vous, comme s'il avait toujours été là.`,
      `Le Chasseur Pâle porte maintenant une cicatrice fraîche en travers du visage : la vôtre. ${el ? `Ses vêtements sont tissés de fils d'argent et de cendre mouillée. Il s'est protégé ${NOM_EL[el] || 'contre vos coups'}.` : ''}`,
      T.dit('Le Chasseur Pâle', `Je t'avais dit que je saurais. J'ai regardé ta lame toute la nuit, en rêve.`),
      `Son visage a quelque chose d'étrange. Comme un dessin qu'on aurait commencé à gommer.`
    );
  },
  choix:[
    {l:'Se battre', fort:true, fx:S => { S.drap.chasseur_combat = (S.nemesis||0) === 0 ? 'chasseur' : 'chasseur2'; }, combat:'chasseur', victoire:'chasseur_apres', si:S => !(S.nemesis||0)},
    {l:'Se battre', fort:true, combat:'chasseur2', victoire:'chasseur_apres', si:S => (S.nemesis||0) > 0},
    {l:'Lui demander qui il était, avant', test:['CHA',14], si:S => (S.nemesis||0) > 0 && !S.drap.chasseur_question, fx:S => { S.drap.chasseur_question = true; },
      ok:{texte:(S,T) => T.P(`Il hésite. Pour la première fois, sa lame baisse un peu.`, T.dit('Le Chasseur Pâle', `Avant ? Je… J'avais un nom. Je ne m'en souviens plus. Le Pâle me l'a pris le premier. Le Culte m'a promis de me le rendre si je te ramène.`), `Puis la lame remonte.`), fx:S => { S.drap.chasseur_doute = true; }},
      ko:{texte:(S,T) => T.P(T.dit('Le Chasseur Pâle', `Avant quoi ?`))}}
  ]
};
SC.chasseur_apres = {
  img:'ennemis/chasseur_pale', titre:'Le Chasseur Pâle',
  entree:S => { S.nemesis = (S.nemesis || 0) + 1; S.drap.nemesis_vu = true; if (S.drap.chasseur_lieu) S.drap['chasseur_vu_' + S.drap.chasseur_lieu] = true; J().ajouteCodex('chasseur'); J().plateauFait('H'); },
  texte:(S, T) => S.nemesis === 1
    ? T.P(`Le Chasseur recule, une main sur sa blessure. Il ne crie pas. Il regarde votre arme longtemps, comme on apprend une chanson.`,
        T.dit('Le Chasseur Pâle', `Bien. Très bien. La prochaine fois, je saurai.`),
        `L'ombre se referme sur lui. Il ne reste que des traces de pas qui s'arrêtent net.`)
    : T.P(`Cette fois, il tombe à genoux. Le sang qui coule de sa blessure est gris, presque transparent.`,
        T.dit('Le Chasseur Pâle', `Tu vois ? Même mon sang m'oublie.`),
        `Il recule dans l'ombre et disparaît. Vous savez que vous le reverrez une dernière fois.`),
  choix:[{l:'Continuer', plan:true}]
};

/* ---------------- Le quinzième jour ---------------- */
D.GARDE = (S, id) => {
  if (!S.drap.jour8 || S.drap.acte2) return null;
  if (/^(p2_|a3_|fin|_resultat|jour8_force|bastion_retour|chasseur_)/.test(id)) return null;
  return 'jour8_force';
};
SC.jour8_force = {
  img:'lieux/bastion_exterieur', titre:'Le quinzième jour',
  texte:(S, T) => T.P(
    `Un cavalier aux couleurs grises vous rattrape au galop. C'est un novice des Lames.`,
    T.dit('Le novice', `Maître Ossian vous fait dire : le quinzième jour est levé. Le Concile se réunit. Les trois armées attendent aux portes du Bastion. Il n'a obtenu qu'une seule matinée de délai.`),
    `Il vous tend les rênes d'un cheval frais.`
  ),
  choix:[{l:'Rentrer au Bastion au galop', fort:true, fx:S => { S.drap.en_retard = true; J().entrerCarte('monde','bastion'); }, va:'p2_arrivee'}]
};
SC.bastion_retour = {
  img:'lieux/bastion_exterieur', titre:'Le Bastion d\'Équinoxe',
  texte:(S, T) => T.P(
    `La cour du Bastion est pleine de soldats des trois royaumes, qui se surveillent comme des chiens de garde. Maître Ossian vous attend sous le porche.`,
    T.dit('Ossian', S.jour >= 15 ? `Te voilà. Le Concile t'attend. Maintenant.` : `Tu rentres tôt. Si tu as ce qu'il faut, je peux convoquer le Concile dès cette heure. Sinon, repars : il te reste ${15 - S.jour} jour${15 - S.jour > 1 ? 's' : ''}.`),
    T.note(`Le procès décide de toute la suite du jeu. Relisez vos preuves dans le Carnet avant de commencer.`)
  ),
  choix:[
    {l:'Faire convoquer le Concile : commencer le procès', fort:true, va:'p2_arrivee'},
    {l:'Se reposer à la tour des Lames (une demi-journée)', si:S => S.jour < 15, fx:S => { J().repos(); J().avancer(1); }, va:'bastion_retour'},
    {l:'Repartir', si:S => S.jour < 15, carte:true}
  ]
};

/* ---------------- Ilian : il quitte Haute-Ferre au jour 6 ---------------- */
D.EVENEMENTS = (D.EVENEMENTS || []).filter(e => e.id !== 'ilian');
D.EVENEMENTS.push({id:'ilian', jour:10, moment:'soir', fx:S => { S.drap.ilian_parti = true; if (!S.drap.ilian_achete) S.nouvelles.unshift({jour:S.jour, t:'À Haute-Ferre, le barde Ilian Corbeau aurait vendu ce qu\'il sait à un prêtre en robe rouge. Personne ne l\'a revu depuis.'}); }});
})();
