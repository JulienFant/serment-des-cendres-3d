/* ==========================================================
   LE SERMENT DES CENDRES — Acte II : le procès
   ========================================================== */
(function(){
const D = window.DONNEES;
const J = () => window.Jeu;
const I = () => window.Jeu._int;
const SC = D.SCENES;
const a = (S, p) => (S.preuves || []).includes(p);

/* ---------------- Braise, le dragonnet ---------------- */
D.ALLIES.braise = {
  n:'Braise, le dragonnet', court:'Braise', img:'portraits/braise',
  get pvMax(){ const S = J().S; return S && S.drap.braise_grand ? 46 : 20; },
  get psMax(){ const S = J().S; return S && S.drap.braise_grand ? 14 : 8; },
  get atk(){ const S = J().S; return S && S.drap.braise_grand ? 10 : 5; },
  def:3, agi:5, tech:['souffle_braise']
};
D.TECHNIQUES.souffle_braise = {n:'Souffle de braise', cout:3, cible:'tous', fixe:5, el:'feu', d:'Touche tous les ennemis. Feu.'};

/* ---------------- Les confrontations ---------------- */
const NOMS = {neris:'Néris', morvann:'le Hiérarque Morvann', aelis:'la princesse Aëlis', seren:'la Haute-Druidesse Seren', dorran:'le capitaine Dorran', ilian:'le barde Ilian'};
const IMGS = {neris:'portraits/neris', morvann:'portraits/morvann', aelis:'portraits/aelis', seren:'portraits/seren', dorran:'portraits/dorran', ilian:'portraits/ilian'};
D.CONFRONT = {
  neris_tueur: {rounds:[
    {dit:`Je suis archiviste. Je connais les livres, pas les poisons. Je ne saurais même pas où en trouver.`,
     cles:['ortie','manche','page'],
     ok:`Néris blêmit. Dans la salle, un murmure. Elle ajuste ses lunettes, et sa main tremble.`},
    {dit:`Cette nuit-là, je n'ai pas quitté les archives. Je n'ai jamais approché la chambre du roi.`,
     cles:['ilian_neris','passage','aelis_temoignage','manche'],
     ok:`Néris ferme les yeux. Elle reste longtemps immobile. Puis elle se lève.`}
  ]},
  morvann_voleur: {rounds:[
    {dit:`La Flamme n'a pas touché à cette couronne. La suie de nos encensoirs est partout dans ce bastion : ce n'est pas une preuve, c'est de la poussière.`,
     cles:['reliquaire','coeur_retrouve','cendreux','aveu_morvann','pinces'],
     ok:`Le Hiérarque serre son reliquaire contre lui. Ses fidèles, au fond de la salle, se regardent.`},
    {dit:`Et quand bien même ! Je n'ai jamais approché la chambre du roi cette nuit-là. Le capitaine Dorran gardait la porte : demandez-lui.`,
     cles:['freres','ilian_morvann','aveu_morvann','coeur_retrouve'],
     ok:`Morvann se tait. Pour la première fois, il a l'air de calculer ses chances.`}
  ]},
  // accusations fausses : personne ne peut les prouver
  faux: {rounds:[{dit:null, cles:[], ok:''}]}
};
const DEFENSE = {
  aelis: `Je suis allée voir mon père pour le supplier. Il était vivant quand je suis partie, et il avait toute sa couronne. Ma femme de chambre m'a vue rentrer. Et je n'ai jamais touché à un poison de ma vie.`,
  seren: `Si j'avais voulu tuer un roi, Lame Grise, je n'aurais pas eu besoin d'un poison de ma forêt. Je suis vieille. J'ai des moyens plus discrets. Mais je ne l'ai pas tué.`,
  dorran: `J'ai quitté mon poste. Je le regretterai toute ma vie. Mais je n'ai jamais levé la main sur mon roi. Trente ans que je le sers.`,
  ilian: `Moi ? Je suis barde. Je vole des chansons, pas des rois. J'étais sur un balcon, je regardais, c'est mon métier.`,
  neris: `Le cœur ? Moi ? Je n'en aurais pas supporté la chaleur une seconde. Regardez mes mains. Ce sont des mains de papier.`,
  morvann: `Tuer le roi ? Il me fallait le roi vivant pour négocier. Je ne tue pas les gens avec qui je parle.`
};

/* ---------------- Sélecteur de preuves ---------------- */
window.Proces = {
  presenter(){
    const S = J().S;
    I().modale(`<button class="ferme" onclick="Jeu.fermer()">×</button><h3>Présenter une preuve</h3>
      <div class="liste">${S.preuves.map(p => `<div class="item clic" onclick="Proces.choisir('${p}')"><b>${D.PREUVES[p].n}</b><p>${D.PREUVES[p].d}</p></div>`).join('')}</div>`);
  },
  choisir(p){
    I().fermer();
    const S = J().S, P = S.proces, conf = D.CONFRONT[P.conf], r = conf.rounds[P.r];
    if (r.cles.includes(p)){
      P.r++;
      P.dernier = r.ok;
      if (P.r >= conf.rounds.length){ P.prouve = true; return J().aller(P.suite); }
      return J().aller('p2_round');
    }
    P.cred--;
    I().toast(`<b>Le Concile s'impatiente.</b> Cette preuve ne répond pas à ce qui vient d'être dit. Crédibilité : ${Math.max(0,P.cred)}/3`);
    if (P.cred <= 0) return J().aller('p2_echec');
    I().sauver(); I().afficher();
  }
};

/* ==========================================================
   SCÈNES
   ========================================================== */
SC.p2_arrivee = {
  img:'lieux/salle_concile', titre:'Le Concile, de nouveau',
  entree:S => {
    S.drap.acte2 = true;
    if (S.jour < 15) S.temps = `Jour ${S.jour} — le procès`; else S.temps = 'Jour 15 — le procès';
    S.proces = {cred: S.drap.en_retard ? 2 : 3, etape:'tueur'};
    if (S.drap.oeuf_garde && !S.drap.braise_ne){ S.drap.braise_ne = true; J().recrute('braise'); }
    J().repos();
  },
  texte:(S, T) => T.P(
    `La salle du Concile est pleine à craquer. Les trois délégations, les capitaines des trois armées, Maître Ossian au centre, et tout autour des soldats qui n'attendent qu'un mot.`,
    `Au premier rang : le Hiérarque Morvann, son reliquaire à la main. Néris l'archiviste, un registre sur les genoux. La Haute-Druidesse Seren. Le capitaine Dorran.`,
    S.drap.aelis_liberee || !S.drap.aelis_enfermee ? `Et, à la stupeur de la délégation d'Orvane, la princesse Aëlis, qui entre la tête haute et s'assoit à côté du chancelier Brennic.` : `La délégation d'Orvane est menée par le chancelier Brennic. La princesse Aëlis n'est pas là.`,
    S.drap.ilian_temoin && !S.drap.ilian_parti ? `Au fond, enveloppé dans son manteau de plumes, Ilian Corbeau. Il a tenu parole. Il est très pâle, et pas seulement de peur.` : '',
    S.drap.braise_ne ? `Sous votre manteau, l'œuf s'est fendu cette nuit. Une petite tête couleur d'aube dépasse de votre col. <b>Braise</b> est né, et il ne vous quitte plus.` : '',
    S.drap.en_retard ? T.note(`Vous arrivez en retard. Le Concile vous en veut : votre crédibilité commence à 2 sur 3.`) : '',
    T.dit('Ossian', `Lame Grise. Le Concile t'a donné quatorze jours. Dis-nous qui a tué le roi d'Orvane, et qui a volé son cœur. Et prouve-le.`),
    T.note(`À chaque déclaration d'un accusé, présentez la preuve qui la contredit. Une mauvaise preuve fait perdre de la crédibilité. À zéro, le Concile ne vous écoute plus.`)
  ),
  choix:[{l:'Se lever', va:'p2_tueur'}]
};

/* ---------- Le meurtrier ---------- */
const accuser = (role, qui) => S => {
  S.proces[role] = qui; S.proces.r = 0; S.proces.prouve = false; S.proces.dernier = null;
  S.proces.conf = (role === 'tueur' && qui === 'neris') ? 'neris_tueur' : (role === 'voleur' && qui === 'morvann') ? 'morvann_voleur' : 'faux';
  S.proces.accuse = qui; S.proces.role = role;
  S.proces.suite = role === 'tueur' ? 'p2_tueur_prouve' : 'p2_voleur_prouve';
};
SC.p2_tueur = {
  img:'lieux/salle_concile', titre:'Qui a tué le roi ?',
  texte:(S, T) => T.P(`Toute la salle se tait. Qui accusez-vous du meurtre d'Aldric IX ?`, T.note(`Crédibilité : ${S.proces.cred}/3`)),
  choix:S => S.proces.cred <= 0 ? [{l:'Continuer', va:'p2_echec'}] : [
    ...['neris','morvann','aelis','seren','dorran','ilian'].map(k => ({l:`Accuser ${NOMS[k]}`, fx:accuser('tueur', k), va:'p2_round'})),
    {l:'Refuser de désigner un meurtrier', fort:true, fx:S => { S.proces.tueur = 'aucun'; S.proces.tueurProuve = false; }, va:'p2_refus'}
  ]
};
SC.p2_refus = {
  img:'lieux/salle_concile', titre:'Le silence',
  texte:(S, T) => T.P(
    `Vous déclarez que vous ne désignerez pas de meurtrier.`,
    T.dit('Brennic', `Inadmissible ! Orvane exige un coupable !`),
    a(S,'ortie') || a(S,'manche') || a(S,'ilian_neris') ? `Au premier rang, Néris vous regarde fixement. Elle a compris que vous savez. Et que vous vous taisez pour elle.` : `Personne ne comprend pourquoi. Vous non plus, peut-être.`
  ),
  choix:[{l:'Passer au vol du Cœur-Braise', fx:S => { S.proces.etape = 'voleur'; if (a(S,'ortie') || a(S,'manche') || a(S,'ilian_neris')) S.drap.neris_protegee = true; }, va:'p2_voleur'}]
};

/* ---------- Une manche de confrontation ---------- */
SC.p2_round = {
  img:S => IMGS[S.proces.accuse],
  titre:S => `Confrontation : ${NOMS[S.proces.accuse]}`,
  texte:(S, T) => {
    const P = S.proces, conf = D.CONFRONT[P.conf], r = conf.rounds[P.r];
    const dit = r.dit || DEFENSE[P.accuse];
    return (P.dernier ? T.note(P.dernier) : '') + T.P(
      T.dit(NOMS[P.accuse].replace(/^(le |la )/, '').replace(/^./, c => c.toUpperCase()), dit),
      T.note(`Crédibilité : ${P.cred}/3`)
    );
  },
  choix:S => [
    {l:'Présenter une preuve…', fx:S => window.Proces.presenter(), va:null},
    {l:'Insister, sans preuve, en le regardant droit dans les yeux', test:['CHA',16], si:S => !S.proces['insiste_' + S.proces.r],
      fx:S => { S.proces['insiste_' + S.proces.r] = true; },
      ok:{texte:(S,T) => T.P(`Le silence dure. Puis l'accusé détourne les yeux le premier. La salle a vu.`), fx:S => { const P = S.proces; P.r++; if (P.r >= D.CONFRONT[P.conf].rounds.length) P.prouve = true; P.dernier = null; }, retour:'p2_round_suite'},
      ko:{texte:(S,T) => T.P(`Vous soutenez son regard. Il sourit. Le Concile murmure : où sont les preuves ?`), fx:S => { S.proces.cred--; }, retour:'p2_round_suite'}},
    {l:'Retirer l\'accusation', fx:S => { S.proces.cred--; S.proces.dernier = null; }, va:S.proces.role === 'tueur' ? 'p2_tueur' : 'p2_voleur'}
  ]
};
SC.p2_round_suite = {
  img:S => IMGS[S.proces.accuse], titre:'…',
  texte:(S, T) => T.P(S.proces.cred <= 0 ? `Le Concile ne vous écoute plus.` : S.proces.prouve ? `C'est fait.` : `L'accusé reprend la parole.`),
  choix:S => [{l:'Continuer', va: S.proces.cred <= 0 ? 'p2_echec' : S.proces.prouve ? S.proces.suite : 'p2_round'}]
};
SC.p2_echec = {
  img:'lieux/salle_concile', titre:'Le Concile se brise',
  entree:S => { S.proces.echec = true; },
  texte:(S, T) => T.P(
    `Le chancelier Brennic se lève et frappe la table.`,
    T.dit('Brennic', `Assez ! Le Bastion nous fait perdre notre temps. Orvane fera justice elle-même.`),
    `Le Hiérarque se lève à son tour, puis la délégation d'Ysmérie. Les gardes portent la main à leurs épées. Maître Ossian ferme les yeux.`
  ),
  choix:[{l:'Continuer', va:'p2_verdict'}]
};

/* ---------- Néris avoue ---------- */
SC.p2_tueur_prouve = {
  img:'portraits/neris', titre:'L\'archiviste',
  entree:S => { S.proces.tueurProuve = S.proces.tueur === 'neris'; },
  texte:(S, T) => S.proces.tueur !== 'neris'
    ? T.P(`${NOMS[S.proces.tueur].replace(/^./, c => c.toUpperCase())} se tait, livide. Le Concile vous croit. Mais quelque chose sonne faux, et vous êtes peut-être le seul, ou la seule, à le sentir.`)
    : T.P(
      `Néris se lève. Elle pose son registre sur sa chaise, avec soin.`,
      T.dit('Néris', `Oui. C'est moi. J'ai versé la sève de Cendreuse dans le vin du roi. Il ne l'a pas sentie. Il s'est endormi dans son fauteuil.`),
      `La salle explose. Ossian lève la main, et le silence revient.`,
      T.dit('Néris', `Mais je n'ai pas volé son cœur. Je n'aurais même pas pu le toucher.`)
    ),
  choix:[{l:'Demander pourquoi', si:S => S.proces.tueur === 'neris', va:'p2_mobile'}, {l:'Continuer', si:S => S.proces.tueur !== 'neris', fx:S => { S.proces.etape = 'voleur'; }, va:'p2_voleur'}]
};
SC.p2_mobile = {
  img:'portraits/neris', titre:'Pourquoi ?',
  texte:(S, T) => T.P(`Le Concile veut savoir pourquoi une archiviste a tué un roi. Néris vous regarde : elle attend de voir ce que vous avez compris.`),
  choix:S => S.proces.cred <= 0 ? [{l:'Continuer', va:'p2_echec'}] : [
    {l:'« Pour empêcher le roi de tuer le dragon qui dort sous Haute-Ferre. »', fx:S => { S.proces.mobile = 'dragon'; }, va:'p2_mobile_dragon'},
    {l:'« Parce qu\'elle travaillait pour le Culte de la Braise. »', fx:S => { S.proces.mobile = 'culte'; S.proces.cred--; }, va:{texte:(S,T) => T.P(`Néris éclate d'un rire bref, presque triste.`, T.dit('Néris', `Le Culte ? Ces fous veulent réveiller des os. Moi, je voulais qu'on laisse dormir les vivants.`), T.note(`Crédibilité : ${S.proces.cred}/3`)), retour:'p2_mobile'}},
    {l:'« Par haine d\'Orvane. »', fx:S => { S.proces.mobile = 'haine'; S.proces.cred--; }, va:{texte:(S,T) => T.P(T.dit('Néris', `Je n'ai de haine pour personne. C'est bien le problème.`), T.note(`Crédibilité : ${S.proces.cred}/3`)), retour:'p2_mobile'}}
  ]
};
SC.p2_mobile_dragon = {
  img:'portraits/neris', titre:'La dernière Gardienne',
  entree:S => { S.proces.mobileProuve = a(S,'ordre') || a(S,'aelis_temoignage') || a(S,'saignee') || a(S,'lettre'); },
  texte:(S, T) => T.P(
    S.proces.mobileProuve ? `Vous montrez au Concile ce que vous avez rapporté d'Orvane${a(S,'ordre') ? ' : l\'ordre de la Grande Saignée, signé de la main du roi' : a(S,'aelis_temoignage') ? ' : le témoignage de la princesse' : a(S,'saignee') ? ' : ce que vous avez vu sous la ville' : ' : la lettre à demi brûlée'}. Le chancelier Brennic devient très rouge.` : `Vous n'avez pas de preuve. Mais Néris hoche la tête.`,
    T.dit('Néris', `Je suis la dernière des Gardiens des Ailes. Depuis mille ans, nous veillons sur les dragons qui dorment. Le roi allait tuer le dernier d'Orvane, pour une couronne qui ne meurt pas. J'ai écrit à la princesse. J'ai écrit au roi. Personne ne m'a écoutée. Alors j'ai versé le poison.`),
    T.dit('Néris', `Je recommencerais.`),
    S.drap.aelis_liberee || !S.drap.aelis_enfermee ? `La princesse Aëlis baisse les yeux. Elle ne dit rien pour défendre son père.` : ''
  ),
  choix:[{l:'Passer au vol du Cœur-Braise', fx:S => { S.proces.etape = 'voleur'; }, va:'p2_voleur'}]
};

/* ---------- Le voleur ---------- */
SC.p2_voleur = {
  img:'objets/couronne_vide', titre:'Qui a volé le Cœur-Braise ?',
  texte:(S, T) => T.P(`Reste la couronne vide. Qui a arraché le Cœur-Braise d'Orvane ?`, a(S,'coeur_retrouve') ? `Le Cœur lui-même est dans votre sac. Il chauffe.` : '', T.note(`Crédibilité : ${S.proces.cred}/3`)),
  choix:S => S.proces.cred <= 0 ? [{l:'Continuer', va:'p2_echec'}] : [
    ...['morvann','neris','aelis','seren','dorran','ilian'].map(k => ({l:`Accuser ${NOMS[k]}`, fx:accuser('voleur', k), va:'p2_round'})),
    {l:'Déclarer que vous ne savez pas', fx:S => { S.proces.voleur = 'aucun'; S.proces.voleurProuve = false; }, va:'p2_verite'}
  ]
};
SC.p2_voleur_prouve = {
  img:S => IMGS[S.proces.voleur],
  titre:'Le voleur',
  entree:S => { S.proces.voleurProuve = S.proces.voleur === 'morvann'; },
  texte:(S, T) => S.proces.voleur !== 'morvann'
    ? T.P(`${NOMS[S.proces.voleur].replace(/^./, c => c.toUpperCase())} ne trouve rien à répondre. Le Concile vous croit. Mais le Cœur, lui, n'a pas été retrouvé chez cette personne, et ne le sera jamais.`)
    : T.P(
      a(S,'coeur_retrouve') ? `Vous sortez le Cœur-Braise de votre sac et vous le posez sur la table du Concile. Il rougeoie. Personne, à part vous, ne peut le toucher sans se brûler.` : '',
      `Le Hiérarque se lève. Il ne nie plus.`,
      T.dit('Morvann', `J'ai pris ce que les rois d'Orvane avaient volé. Le roi était mourant quand je suis entré : je n'ai fait que ramasser. Vous m'accusez de vol ? J'ai rendu un cœur à son peuple. Les dragons se lèveront, avec ou sans moi.`),
      `Les gardes du Bastion l'entourent. Ses fidèles, au fond de la salle, se mettent à chanter.`
    ),
  choix:[{l:'Continuer', va:'p2_verite'}]
};

/* ---------- La vérité sur les dragons ---------- */
const appui = S => (S.drap.ysgarath_vu ? 2 : 0) + (a(S,'aelis_temoignage') ? 1 : 0) + ((S.rep.ysmerie || 0) >= 1 || S.drap.casse_seren ? 1 : 0) + (a(S,'coeur_retrouve') ? 1 : 0) + (J().niveauLame(S) >= 4 ? 1 : 0);
SC.p2_verite = {
  img:'lieux/salle_concile', titre:'La vérité',
  texte:(S, T) => T.P(
    `Le Concile attend que vous vous asseyiez. Mais vous savez autre chose. Les couronnes, les dragons, la Nuit du Serment. Ce que vous direz maintenant changera la façon dont trois royaumes se voient eux-mêmes.`,
    S.drap.ambre ? `L'Ambre-Mémoire est dans votre poche. Il est tiède.` : '',
    !S.drap.ambre && appui(S) ? T.note(`Vous n'avez pas l'Ambre, mais vous avez des appuis : ce que vous avez vu, et ceux qui pourraient confirmer.`) : ''
  ),
  choix:S => [
    {l:'Montrer l\'Ambre-Mémoire au Concile', fort:true, si:S => S.drap.ambre, fx:S => { S.proces.verite = true; }, va:'p2_ambre'},
    {l:'Raconter ce que vous savez de la Nuit du Serment', fort:true, test:['CHA', Math.max(8, 17 - appui(S) * 2)], si:S => !S.drap.ambre && (S.codex.includes('nuit_vraie') || S.drap.ysgarath_vu),
      ok:{texte:(S,T) => T.P(`Vous racontez. Les trois héros, les pinces dorées, la berceuse, le dragon enchaîné sous Haute-Ferre. Quand vous vous taisez, personne ne rit. ${S.drap.ysgarath_vu ? 'Le chancelier Brennic ne nie pas : il sait.' : ''} ${(S.rep.ysmerie||0) >= 1 || S.drap.casse_seren ? 'La Haute-Druidesse Seren se lève et dit simplement : « C\'est vrai. »' : ''}`), fx:S => { S.proces.verite = true; }, retour:'p2_verdict'},
      ko:{texte:(S,T) => T.P(`Vous racontez. Mais sans preuve, ça ressemble à une histoire de barde. Quelqu'un ricane. Le Concile vous remercie poliment, et passe à la suite.`), fx:S => { S.proces.verite = false; S.proces.verite_tentee = true; }, retour:'p2_verdict'}},
    {l:'Se taire. Certaines vérités tueraient plus de gens qu\'elles n\'en sauveraient.', fort:true, fx:S => { S.proces.verite = false; }, va:'p2_verdict'}
  ]
};
SC.p2_ambre = {
  img:'visions/serment_2', titre:'L\'Ambre-Mémoire',
  entree:S => { J().ajouteCodex('nuit_vraie'); },
  texte:(S, T) => T.P(
    `Vous posez l'ambre sur la table. Ossian le prend le premier. Ses mains tremblent. Puis la princesse, puis le chancelier, puis la Haute-Druidesse, puis les capitaines des armées. Tous, un par un, voient la Nuit du Serment.`,
    `Quand le dernier repose l'ambre, la salle est silencieuse. Un capitaine d'Orvane pleure sans bruit.`,
    T.dit('Ossian', `Mille ans. Nous nous sommes fait la guerre pour des cœurs volés. Pendant mille ans.`)
  ),
  choix:[{l:'Attendre le verdict', va:'p2_verdict'}]
};

/* ---------- Le verdict ---------- */
function variante(S){
  const P = S.proces;
  if (P.echec || P.cred <= 0) return 'B';
  const innocent = (P.tueur && !['neris','aucun'].includes(P.tueur)) || (P.voleur && !['morvann','aucun'].includes(P.voleur));
  if (innocent) return 'B';
  const K = P.tueur === 'neris' && P.tueurProuve, T = P.voleur === 'morvann' && P.voleurProuve;
  if (K && T) return 'A';
  if (K && !T) return 'C';
  if (P.tueur === 'aucun' && T) return 'D';
  return 'B';
}
SC.p2_verdict = {
  img:'lieux/salle_concile', titre:'Le verdict',
  entree:S => { S.drap.variante = variante(S); },
  texte:(S, T) => {
    const v = S.drap.variante, P = S.proces;
    if (v === 'A') return T.P(
      `Le Concile délibère toute la journée. Au soir, Ossian se lève.`,
      T.dit('Ossian', `Néris, archiviste du Bastion, est reconnue coupable de la mort du roi Aldric IX. Morvann, Hiérarque de la Flamme, est reconnu coupable du vol de son cœur. Ils seront gardés au Bastion.`),
      P.verite ? `Puis, d'une voix plus basse : « Et ce Concile reconnaît que les couronnes des trois royaumes sont faites de cœurs volés. » Personne ne proteste. Pour la première fois depuis mille ans, Orvane, Ysmérie et Sombrecime se regardent sans savoir s'ils sont ennemis.` : `Les trois délégations se regardent. Pas de guerre. Pas encore. Une paix fragile, comme une couche de glace sur un lac.`,
      T.note(`Les armées ne marcheront pas.`)
    );
    if (v === 'C') return T.P(
      `Le Concile condamne Néris pour la mort du roi. Mais le Cœur-Braise n'a pas été retrouvé chez son voleur, et personne n'a été accusé à sa place.`,
      `Le Hiérarque Morvann quitte la salle sans être inquiété. Il s'arrête sur le seuil, et vous fait un petit signe de tête, presque amical.`,
      T.note(`Ce soir-là, à Varkhal, le Culte de la Braise prend le Temple de la Flamme et le palais du Hiérarque. Sombrecime appartient désormais au Culte.`)
    );
    if (v === 'D') return T.P(
      `Le Concile condamne Morvann pour le vol du Cœur. Mais la mort du roi reste sans coupable.`,
      T.dit('Brennic', `Le Bastion protège l'assassin de notre roi. Orvane s'en souviendra. Lame Grise, vous êtes désormais l'ennemie, ou l'ennemi, d'Orvane.`),
      `Néris vous regarde passer. Ses lèvres forment un seul mot : merci.`,
      T.note(`Cette nuit-là, quelqu'un ouvre la porte de la cellule de Néris. Les Gardiens des Ailes existent encore.`)
    );
    return T.P(
      P.echec || P.cred <= 0 ? `Le Concile s'est brisé.` : `Le Concile vous croit. Mais il croit une erreur.`,
      `Avant la fin du jour, les trois délégations ont quitté le Bastion. Avant la fin de la nuit, les premières flèches tombent dans la plaine.`,
      T.note(`La guerre des trois royaumes a commencé.`)
    );
  },
  choix:[{l:'Cette nuit-là…', va:'a3_reveil'}]
};
})();
