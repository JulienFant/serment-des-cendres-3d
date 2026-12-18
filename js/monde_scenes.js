/* ==========================================================
   LE SERMENT DES CENDRES — les nouveaux lieux : scènes, PNJ, quêtes
   Gué-aux-Saules · Brumecombe · Sanctuaire de l'Aube Perdue · Pierres d'Aldwen
   Port-Senheir · Marais de Fendebrume · Col des Corbeaux · Mines de Grisemine
   Égouts de Haute-Ferre · quêtes des compagnons · la bibliothécaire
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES;
const J = () => window.Jeu;
const I = () => window.Jeu._int;
const SC = D.SCENES;
const M = () => window.Monde;
const dans = (S, k) => (S.equipe || []).includes(k);
const nomA = k => (D.ALLIES[k] || {}).court || k;
const carte = {l:'Repartir', carte:true};
const reveler = (S, lieu) => { S.cartes = S.cartes || {}; const E = S.cartes.monde = S.cartes.monde || {pos:'bastion', vus:{}}; E.vus[lieu] = 1; };
const dormir = (prix, retour) => ({l:'Se reposer (une demi-journée)', prix, fx:S => { J().repos(); J().avancer(1); J().toast('Vous dormez quelques heures. Tout le monde est remis sur pied.'); }, va:retour});
const acheter = (k, prix, l) => ({l: l || `Acheter : ${D.OBJETS_COMBAT[k].n}`, prix, fx:S => { S.inv[k] = (S.inv[k] || 0) + 1; J().toast(`+1 ${D.OBJETS_COMBAT[k].n}`); }});
const acheterEq = (id, prix) => ({l:S => `Acheter : ${D.EQUIP[id].n} <span class="note">(${window.Compagnons.texteBonus(D.EQUIP[id])}${D.EQUIP[id].pour ? ', pour ' + nomA(D.EQUIP[id].pour) : ''})</span>`, prix,
  si:S => !window.Compagnons.possede(S, id), fx:S => window.Compagnons.donner(id)});
const livre = (id, l, texte, prix) => ({l, prix, si:S => window.Lore && !window.Lore.aLivre(S, id), va:{texte:(S, T) => { window.Lore.donner(S, id, true); return T.P(texte); }}});
function nbLivres(S){ return window.Lore ? Object.keys(window.Lore.etat(S).livres).length : 0; }
// ajouter des choix à une scène existante (avant le dernier choix, comme les livres et « écouter »)
function extra(scene, f){ const avant = D.EXTRAS[scene]; D.EXTRAS[scene] = S => (avant ? avant(S) : []).concat(f(S)); }

/* ==========================================================
   LIVRES
   ========================================================== */
Object.assign(D.LIVRES, {
crues: {t:'Le Livre des crues', a:'Tenu par les passeurs du Gué', ou:'le Gué-aux-Saules', pages:[
`<h4>Les grandes eaux</h4><p>An 811 : la rivière est montée jusqu'au troisième saule. On a perdu deux barques et la vache de Morel.</p><p>An 842 : jusqu'au cinquième. Le pont de pierre est parti. On ne l'a jamais refait : le Gué, c'est nous.</p><p>An 990 : jusqu'au septième. Personne n'a été noyé. Les vieux disent que c'est la Marée qui a eu pitié.</p>`,
`<h4>Règle du passeur</h4><p>On fait passer tout le monde. Le soldat d'Orvane, le druide d'Ysmérie, le forgeron de Sombrecime. On ne demande pas d'où ils viennent : on demande s'ils savent nager.</p><p class="marge">D'une écriture d'enfant : « Lise sait nager. Lise nage mieux que papa. »</p>`
]},
chroniques_brumecombe: {t:'Chroniques de Brumecombe', a:'Le frère chroniqueur, an 958', ou:'le Scriptorium englouti', pages:[
`<h4>De la copie</h4><p>Nous recopions. C'est tout ce que nous faisons, et nous le faisons depuis six cents ans. Un livre qui n'est pas recopié meurt en trois générations. Un livre recopié vit tant qu'il y a des moines.</p><p>Mais un livre recopié n'est jamais tout à fait le même. Chaque main y laisse une erreur, ou un choix.</p>`,
`<h4>De l'ordre reçu</h4><p>Cette année, des envoyés des trois couronnes sont venus. Ils nous ont apporté une version « corrigée » de la Nuit du Serment, et l'ordre de détruire les anciennes.</p><p>L'Abbé a obéi. Il a passé ses nuits à gratter les vieilles pages. Il a fini par ne plus avoir de visage à force de les regarder.</p><p class="marge">« Pas toutes. J'en ai caché. Sous l'eau, personne ne cherche. »</p>`
]},
regle_aube: {t:'La Règle des chevaliers de l\'Aube', a:'Copie du Sanctuaire', ou:'la crypte de l\'Aube Perdue', pages:[
`<h4>Premier serment</h4><p>Le chevalier de l'Aube garde la lumière comme on garde un enfant : sans la posséder.</p><p>Il ne frappe pas ce qui dort. Il ne frappe pas ce qui pleure. Il ne frappe pas ce qui s'est rendu.</p>`,
`<h4>Dernier serment</h4><p>Le jour où l'on nous demandera de tuer la Dame de l'Aube, nous briserons nos épées et nous planterons leurs moitiés dans le sol du chœur, pour que personne ne les reprenne.</p><p class="marge">Plus bas, une autre main : « Le Paladin n'a pas brisé la sienne. »</p>`
]},
aldwen: {t:'Ce que garde Aldwen', a:'Sans auteur', ou:'la Crypte du Silence', pages:[
`<h4>Le cinquième dragon</h4><p>Aldwen le Silence ne crachait pas de feu. Il prenait les noms. Un village qu'il survolait oubliait le nom de ses morts, puis celui de ses vivants, puis le sien.</p><p>On dit qu'il ne l'a jamais fait par méchanceté : il gardait les noms, comme d'autres gardent de l'or. Quelque part, sous les pierres, il y a la liste de tout ce que le monde a oublié.</p>`,
`<p>Les Pierres levées ont été posées par des chanteurs. Chaque pierre garde une voix : la forêt, la forge, la mer, la prière, et la berceuse.</p><p>Qui chante les cinq voix ensemble rend au Silence ce qu'il a pris. Et le Silence, pour une fois, répond.</p><p class="marge">« Les Terres Grises, c'est lui qui pleure. »</p>`
]},
carnet_dagna: {t:'Le carnet de la contremaîtresse', a:'Dagna, de Grisemine', ou:'les Galeries de Grisemine', pages:[
`<h4>Galerie sept</h4><p>Lundi : la roche est chaude. Plus chaude que d'habitude. Les garçons disent qu'elle bat comme un cœur. J'ai dit aux garçons de se taire et de piocher.</p><p>Mercredi : la roche bat. J'ai posé ma main dessus. Je n'ai rien dit aux garçons.</p>`,
`<p>Vendredi : Tomas n'est pas remonté. On a retrouvé sa lampe, et une traînée de cendre longue comme dix hommes.</p><p>J'ai arrêté la mine. La Compagnie de Varkhal dit que c'est une grève. Je dis que c'est du bon sens. Qu'ils descendent, eux.</p>`
]},
complaintes_egouts: {t:'Complaintes des égouts', a:'Recueillies par un mendiant lettré', ou:'les égouts de Haute-Ferre', pages:[
`<h4>Complainte du Roi des Rats</h4><p>Sous la ville blanche, il y a un roi,<br>Il a mille sujets et pas de loi,<br>Il mange ce que mangent les rois là-haut,<br>Un peu plus tard, un peu plus bas.</p>`,
`<p>On dit que les égouts sont plus vieux que la ville. Que la ville a été posée dessus comme un couvercle sur une marmite.</p><p>On dit aussi que certaines nuits, l'eau qui coule ici est chaude, et rouge, et qu'elle remonte du temple.</p><p class="marge">« Ne buvez jamais l'eau de la grille du temple. »</p>`
]},
portulan: {t:'Portulan de Senheir', a:'Une capitaine de Port-Senheir', ou:'Port-Senheir', pages:[
`<h4>Les côtes</h4><p>De l'embouchure au Cap des Mouettes : trois jours par bon vent. Éviter les Récifs Chantants à marée haute : ils chantent pour attirer les barques.</p><p>À l'est, rien. Les cartes d'Orvane mettent des terres là-bas. Personne ne les a vues.</p>`,
`<h4>De la Marée</h4><p>Les pêcheurs de Senheir ne jurent pas sur les couronnes. Ils jurent sur la Marée, qui était un dragon, et qui est partie au large le jour de la Nuit du Serment.</p><p>Elle n'est pas morte, disent-ils. Elle boude. Les grandes marées, c'est quand elle se retourne dans son sommeil.</p>`
]},
contes_brume: {t:'Contes de la brume', a:'Racontés par Mère Vase', ou:'les Marais de Fendebrume', pages:[
`<h4>La Dame des Noyés</h4><p>Il y avait une femme qui attendait son homme, parti en barque. Elle l'a attendu si longtemps au bord de l'eau que ses pieds ont pris racine.</p><p>Maintenant, elle garde tous ceux que l'eau prend. Elle ne les rend pas. Elle les aime trop.</p>`,
`<h4>Les feux-follets</h4><p>Ce sont des lanternes que les noyés ont gardées allumées. Ne les suivez pas : elles ne savent plus où est la rive.</p><p class="marge">« Ma sœur Ortie dit que ce sont des gaz. Ma sœur Ortie n'a jamais eu d'imagination. »</p>`
]}
});

/* ==========================================================
   CE QUE DISENT LES GENS
   ========================================================== */
Object.assign(D.HABITANTS, {
gue: [
  {t:'Sur le ponton', p:T => T.P(`Deux passeurs réparent une barque en se disputant sur la meilleure façon de calfater.`) + T.dit('Le vieux passeur', `Les soldats d'Orvane passent vers le sud, les gens de Sombrecime passent vers l'ouest. Tout le monde a peur de la même chose, mais personne ne va dans la même direction.`)},
  {t:'Une lavandière', p:T => T.dit('La lavandière', `La petite Lise, la fille du passeur, est partie vers les marais cueillir des fleurs de lune. Pour payer les dettes de son père. Elle n'est pas revenue. Lui, il ne dort plus.`)},
  {t:'Un colporteur', p:T => T.dit('Le colporteur', `Moi je vends des rubans. Les rubans, ça se vend même pendant les guerres. Surtout pendant les guerres : les gens veulent quelque chose de joli avant de mourir.`)},
  {t:'Des enfants', p:T => T.P(`Des enfants jouent à « traverser le gué » : on saute de pierre en pierre, et celui qui tombe est mangé par la Dame des Noyés.`) + T.dit('Une fillette', `Faut pas tomber. Sinon la Dame te garde pour toujours.`)}
],
brumecombe: [
  {t:'Dans le cloître', p:T => T.dit('Un jeune copiste', `Je recopie le même psautier depuis deux ans. Je l'aime de moins en moins. Mais je l'écris de mieux en mieux.`)},
  {t:'Un moine qui jardine', p:T => T.dit('Le moine jardinier', `Les cloches ? Volées. Par les Corbeaux du Col. Depuis, les heures n'ont plus de bord. On prie quand on y pense. C'est-à-dire tout le temps, ou jamais.`)},
  {t:'Une pèlerine', p:T => T.dit('La pèlerine', `Je suis venue lire le nom de ma mère dans le registre des morts. Il n'y est plus. La maîtresse-copiste dit que l'encre a pâli. Moi, je dis que quelque chose l'a mangé.`)},
  {t:'Deux novices', p:T => T.dit('Le premier novice', `Il paraît que sous le monastère, il y a l'ancien scriptorium, sous l'eau.`) + T.dit('Le second novice', `Il paraît que l'Abbé y copie encore. Sans visage. Sans lumière.`) + T.dit('Le premier novice', `Il paraît que tu devrais te taire.`)}
],
port: [
  {t:'Sur le quai', p:T => T.dit('Un vieux pêcheur', `La mer est bizarre depuis un mois. Les poissons remontent la rivière. Quand les poissons fuient la mer, c'est que la mer a quelque chose à dire.`)},
  {t:'Une marchande de sel', p:T => T.dit('La marchande', `Le sel d'Orvane, le sel de Sombrecime, c'est le même. On le met dans des sacs différents et on le vend deux prix différents. Les rois font pareil avec la guerre.`)},
  {t:'Des marins à la taverne', p:T => T.P(`Une table de marins chante à tue-tête, faux, et heureux de chanter faux.`) + T.dit('Un marin', `Tu veux apprendre ? On l'apprend à tout le monde. Mais tu paies la tournée d'abord.`)},
  {t:'Un gamin des docks', p:T => T.dit('Le gamin', `Maëlle ? C'est la plus forte. Elle fait passer des caisses que même les douaniers n'ont pas le droit d'ouvrir. Surtout les douaniers.`)}
],
marais: [
  {t:'Une voix dans la brume', p:T => T.P(`Quelqu'un vous appelle par votre nom, très loin, avec la voix de votre mère. Vous ne répondez pas. Ça s'arrête.`)},
  {t:'Un ramasseur de joncs', p:T => T.dit('Le ramasseur', `Je coupe les joncs pour les paniers. Je ne vais jamais plus loin que les fanions rouges. Ce qui est au-delà des fanions rouges appartient à la Dame.`)}
],
col: [
  {t:'Au relais', p:T => T.dit('Un muletier', `Avant, on payait la Garde d'Orvane pour passer le Col. Maintenant, on paie les Corbeaux. C'est moins cher, et ils sont plus polis.`)},
  {t:'Un pèlerin de Sombrecime', p:T => T.dit('Le pèlerin', `La cheffe des Corbeaux s'appelle Garance. Elle était sergent dans l'armée d'Orvane. Un jour, on lui a donné l'ordre de brûler un village de Cendreux. Elle a désobéi, et elle est montée ici avec ses hommes.`)},
  {t:'Le guetteur du relais', p:T => T.dit('Le guetteur', `Il y a un garçon d'Haute-Ferre, chez les Corbeaux. Il écrit des lettres qu'il n'envoie jamais. Il les brûle dans le brasero du poste de garde.`)}
],
grisemine: [
  {t:'Sur le carreau de la mine', p:T => T.dit('Un mineur en grève', `La Compagnie dit qu'on est des fainéants. Qu'ils descendent dans la galerie sept, et on en reparlera.`)},
  {t:'Une cantinière', p:T => T.dit('La cantinière', `On mange de la soupe de pierres. C'est comme la soupe de légumes, sans les légumes. Dagna dit que ça forge le caractère.`)},
  {t:'Un vieux Cendreux', p:T => T.dit('Le vieux Cendreux', `Avant d'être libre, je creusais à Varkhal. Ici, au moins, on peut faire grève. Ça, c'est la liberté : pouvoir dire non à un trou.`)}
]
});
function ecouter(lieu){
  return {l:'Écouter les gens du coin', si:S => (window.Lore.etat(S).vu[lieu] || 0) < (D.HABITANTS[lieu] || []).length,
    va:{texte:(S, T) => {
      const L = window.Lore.etat(S), i = L.vu[lieu] || 0, v = D.HABITANTS[lieu][i];
      L.vu[lieu] = i + 1; const reste = D.HABITANTS[lieu].length - L.vu[lieu];
      if (!reste) J().gagneXp(10);
      return `<h3>${v.t}</h3>` + v.p(T) + (reste ? '' : T.P(`<i>Vous avez fait le tour de ce qu'on dit ici.</i>`));
    }}};
}

/* ==========================================================
   QUÊTES
   ========================================================== */
Object.assign(D.QUETES, {
  biblio: {n:'La mémoire des livres', lieu:'Brumecombe', etape:S => `Maîtresse Ysolde récompense chaque palier de livres retrouvés. Vous en avez <b>${nbLivres(S)}</b> sur ${Object.keys(D.LIVRES).length}. ${prochainPalier(S) ? `Prochain palier : <b>${prochainPalier(S)}</b> livres.` : 'Vous avez tout rapporté.'}`, fin:'Tous les livres du monde, ou presque, sont passés entre vos mains.'},
  noyee: {n:'La fille du passeur', lieu:'Gué-aux-Saules, Marais', etape:S =>
    S.drap.lise_sauvee ? 'Lise est libre. Ramenez-la à son père, au Gué-aux-Saules.'
    : S.drap.brume_ouverte ? 'La brume s\'ouvre pour vous. Entrez dans la Tour noyée, au cœur des Marais de Fendebrume, et trouvez Lise.'
    : S.drap.vase_vue ? 'Mère Vase dit que Lise est dans la Tour noyée. Pour traverser la brume : une lanterne de sève de Lysandre, une poignée d\'herbe-à-brume de Mère Ortie (dans la Sylve), ou payer Mère Vase pour qu\'elle vous guide.'
    : 'Lise est partie cueillir des fleurs de lune dans les Marais de Fendebrume, au sud. Trouvez Mère Vase, la sorcière des marais.',
    fin:'Lise est rentrée au Gué. Le passeur Corentin vous fera traverser jusqu\'à Port-Senheir quand vous voudrez.'},
  cloches: {n:'Les cloches de Brumecombe', lieu:'Brumecombe, Col des Corbeaux', etape:S => S.drap.cloches_recuperees ? 'Vous avez les trois cloches. Rapportez-les à frère Aubin, à Brumecombe.' : 'Les Corbeaux du Col ont volé les cloches du monastère. Elles sont sans doute dans leur fort, au Col des Corbeaux.', fin:'Les cloches sonnent de nouveau à Brumecombe.'},
  codex: {n:'Le Codex Brumal', lieu:'Brumecombe', etape:S => S.drap.codex_brumal ? 'Vous avez le Codex. Rapportez-le à Maîtresse Ysolde.' : 'Maîtresse Ysolde cherche le Codex Brumal, caché par l\'ancien abbé dans le Scriptorium englouti, sous le monastère.', fin:'Le Codex Brumal est revenu dans la bibliothèque. Et avec lui, une autre version de la Nuit du Serment.'},
  chants: {n:'Les cinq chants', lieu:'Pierres d\'Aldwen', etape:S => {
    const c = CHANTS.filter(([f]) => S.drap[f]).length;
    return S.drap.crypte_ouverte ? 'Les Pierres d\'Aldwen se sont ouvertes. Descendez dans la Crypte du Silence.'
      : `Les Pierres d'Aldwen attendent cinq chants. Vous en connaissez <b>${c}</b> : ${CHANTS.map(([f, n, ou]) => S.drap[f] ? `<s>${n}</s>` : `${n} <span class="note">(${ou})</span>`).join(', ')}.${c === 5 ? ' <b>Retournez chanter devant les pierres.</b>' : ''}`;
  }, fin:'Le Silence a rendu ce qu\'il gardait.'},
  contrebande: {n:'La caisse de Maëlle', lieu:'Port-Senheir, Varkhal', etape:S => S.drap.caisse_livree || S.drap.caisse_gardee ? 'Retournez voir Maëlle, à Port-Senheir.' : 'Livrez la caisse scellée de Maëlle à Rask, au Marché des Cendres de Varkhal.', fin:'L\'affaire de la caisse est réglée.'},
  lettres: {n:'Les lettres du chevalier', lieu:'Haute-Ferre, Col des Corbeaux', etape:S => S.drap.aubry_fini ? 'Retournez voir la vendeuse de cierges, dans les ruelles basses de Haute-Ferre.' : 'Le fils de la vendeuse de cierges, Aubry, n\'est pas revenu de la frontière. Sa dernière lettre venait du Col des Corbeaux.', fin:'Une mère sait ce qu\'est devenu son fils.'},
  greve: {n:'La grève de Grisemine', lieu:'Mines de Grisemine', etape:S => S.drap.vouivre_vaincue ? 'La galerie sept est libre. Dites-le à Dagna.' : 'Quelque chose vit au fond de la galerie sept. Descendez dans les Galeries de Grisemine.', fin:'Les mineurs sont redescendus. Dagna vous doit une fière chandelle.'},
  hesta: {n:'L\'acier qui chante', lieu:'Varkhal, Gué, Port-Senheir', etape:S => {
    const m = S.drap.minerai_chantant, e = S.drap.eau_gue;
    return m && e ? 'Vous avez le minerai qui chante et l\'eau du Gué. Retournez voir Maîtresse Hesta, à la Grande Forge de Varkhal.'
      : `Maîtresse Hesta veut du minerai qui chante (${m ? '<s>trouvé</s>' : 'dans les Grottes de la Marée, à Port-Senheir'}) et de l'eau du Gué, puisée par un passeur (${e ? '<s>obtenue</s>' : 'demandez à Corentin, au Gué-aux-Saules'}).`;
  }, fin:'Hesta a forgé une arme qui chante juste.'},
  rats: {n:'La prime du Roi des Rats', lieu:'Haute-Ferre', etape:S => S.drap.roi_rats_vaincu ? 'Réclamez la prime au garde des ruelles basses.' : 'Une prime est offerte pour le Roi des Rats, qui règne dans les égouts sous les ruelles basses de Haute-Ferre.', fin:'Les égouts sont plus calmes. Un peu.'},
  // compagnons
  q_dorran: {n:'La dernière patrouille', type:'compagnon', lieu:'Col des Corbeaux', etape:S => S.drap.banniere_dorran ? `Vous avez la bannière. Remettez-la à Dorran${dans(S, 'dorran') ? '' : ' (il doit être dans votre équipe)'}.` : 'La patrouille de Dorran a été massacrée au Col des Corbeaux il y a douze ans. Sa bannière est dans le fort des déserteurs.', fin:'Dorran a retrouvé la bannière de ses hommes. Éveil : Bannière de la Garde.'},
  q_neris: {n:'Les pages arrachées', type:'compagnon', lieu:'Haute-Ferre, Port-Senheir, Brumecombe', etape:S => {
    const p = [1, 2, 3].filter(i => S.drap['page_neris_' + i]).length;
    return p >= 3 ? `Vous avez les trois pages. Rendez-les à Néris${dans(S, 'neris') ? '' : ' (elle doit être dans votre équipe)'}.`
      : `Trois pages arrachées au registre des archives interdites. Vous en avez <b>${p}</b> : ${S.drap.page_neris_1 ? '<s>les égouts de Haute-Ferre</s>' : 'les égouts de Haute-Ferre'}, ${S.drap.page_neris_2 ? '<s>Oswin le collectionneur, à Port-Senheir</s>' : 'Oswin le collectionneur, à Port-Senheir'}, ${S.drap.page_neris_3 ? '<s>le Scriptorium englouti de Brumecombe</s>' : 'le Scriptorium englouti de Brumecombe'}.`;
  }, fin:'Le registre est complet. Éveil de Néris : Mémoire vive.'},
  q_odo: {n:'Le vieux maître', type:'compagnon', lieu:'Sanctuaire de l\'Aube Perdue', etape:S => S.drap.paladin_vaincu ? `Le Paladin a trouvé la paix. Retournez voir maître Évrard${dans(S, 'odo') ? ' avec Odo' : ', avec Odo dans votre équipe'}.` : S.drap.evrard_vu ? 'Maître Évrard demande qu\'on délivre le Paladin Cendré, au fond de la crypte de l\'Aube Perdue.' : 'Odo a eu un maître, Évrard, qui est parti vivre dans les ruines du Sanctuaire de l\'Aube Perdue.', fin:'Odo a retrouvé son maître. Éveil : Aube nouvelle.'},
  q_lysa: {n:'L\'arc des Ombrefeuille', type:'compagnon', lieu:'Marais de Fendebrume', etape:S => S.drap.arc_ombrefeuille ? `Vous avez l'arc d'Ilda. Donnez-le à Lysa${dans(S, 'lysa') ? '' : ' (elle doit être dans votre équipe)'}.` : 'La mère de Lysa, Ilda Ombrefeuille, a disparu il y a dix ans dans la Tour noyée, au cœur des Marais de Fendebrume. Son arc doit y être encore.', fin:'Lysa porte l\'arc de sa mère. Éveil : Tir des Ombrefeuille.'},
  q_brann: {n:'Le marteau de Kell', type:'compagnon', lieu:'Pierres d\'Aldwen, Grisemine', etape:S => S.drap.fer_etoile ? `Vous avez le fer-étoile. Brann veut le forger lui-même, à la forge du carreau de Grisemine${dans(S, 'brann') ? '' : ' (il doit être dans votre équipe)'}.` : 'Brann veut forger un marteau pour son fils Kell dans du fer-étoile, le fer tombé du ciel. On dit qu\'il en reste sous les Pierres d\'Aldwen.', fin:'Brann a forgé le marteau. Il l\'a gardé pour lui, en attendant que Kell soit prêt. Éveil : Frappe de l\'étoile.'},
  q_braise: {n:'Trois braises vives', type:'compagnon', lieu:'Port-Senheir, Grisemine, Varkhal', etape:S => {
    const n = ['grottes','grisemine','varkhal'].filter(k => S.drap['braise_vive_' + k]).length;
    return n >= 3 ? `Vous avez trois braises vives. Donnez-les à Braise${dans(S, 'braise') ? '' : ' (elle doit être dans votre équipe)'}.`
      : `Braise a besoin de braises vives pour grandir. Vous en avez <b>${n}</b> : ${S.drap.braise_vive_grottes ? '<s>la source chaude des Grottes de la Marée</s>' : 'la source chaude des Grottes de la Marée'}, ${S.drap.braise_vive_grisemine ? '<s>le filon des Galeries de Grisemine</s>' : 'le filon des Galeries de Grisemine'}, ${S.drap.braise_vive_varkhal ? '<s>la marchande d\'écailles de Varkhal</s>' : 'la marchande d\'écailles du Marché des Cendres, à Varkhal'}.`;
  }, fin:'Braise a avalé trois braises vives. Éveil : Souffle ancestral.'}
});
const QUETE_ALLIE = {dorran:'q_dorran', neris:'q_neris', odo:'q_odo', lysa:'q_lysa', brann:'q_brann', braise:'q_braise'};
const CHANTS = [['chant_saules','le chant des Saules','Lysandre'], ['chant_forge','l\'hymne de la forge','la Grande Forge de Varkhal'], ['chant_marins','la chanson des marins','la taverne de Port-Senheir'], ['chant_moines','le plain-chant','le chœur de Brumecombe'], ['chant_vase','la berceuse des noyés','Mère Vase, dans les marais']];
const PALIERS = [[4, {or:30, equip:'sceau_copiste'}], [8, {elixir:2, xp:60}], [12, {equip:'grimoire_brume', xp:60}], [16, {or:80, equip:'plume_vent'}], [20, {panacee:1, xp:120}], [25, {equip:'index_aldwen', xp:150}], [32, {equip:'oeil_aldwen', xp:250, ecaille:2}]];
function prochainPalier(S){ const p = PALIERS.find(([n]) => !S.drap['palier_' + n]); return p ? p[0] : null; }

/* ==========================================================
   LE GUÉ-AUX-SAULES
   ========================================================== */
SC.gue = {
  img:'lieux/gue_saules', titre:'Le Gué-aux-Saules',
  entree:S => { S.drap.gue_vu = true; },
  texte:(S, T) => T.P(
    `Une rivière large et lente, des saules qui trempent leurs cheveux dedans, et un village de passeurs bâti sur pilotis. Ici, tout le monde traverse : soldats, pèlerins, marchands, fuyards.`,
    S.drap.lise_rentree ? `Sur le ponton, une jeune fille aux cheveux mouillés vous fait de grands signes. Lise. Son père, à côté d'elle, fait semblant de ne pas pleurer.` : `Sur le ponton, un homme fixe le sud, là où la rivière se perd dans la brume. Il ne regarde personne.`
  ),
  choix:[
    {l:'Entrer à l\'auberge de la Barque Sèche', va:'gue_auberge'},
    {l:'Parler au passeur Corentin', va:'gue_corentin'},
    {l:'L\'échoppe de Wenn, l\'arcière', va:'gue_wenn'},
    ecouter('gue'),
    carte
  ]
};
SC.gue_auberge = {
  img:'lieux/gue_auberge', titre:'La Barque Sèche',
  texte:(S, T) => T.P(
    `Une auberge sur pilotis, qui tangue un peu quand il y a du monde. La patronne, Margot Rame, a des bras de passeur et un rire qu'on entend depuis l'autre rive.`,
    T.dit('Margot', `Une chambre, une soupe, un tonique ? Le tonique, c'est ma recette. Il ne guérit pas tout, mais il guérit le reste.`)
  ),
  choix:[
    dormir(5, 'gue_auberge'),
    acheter('tonique', 12),
    acheter('potion', 10),
    livre('crues', 'Feuilleter le gros registre posé sur le comptoir', `« Le Livre des crues. » Margot vous le laisse. « Rapportez-le quand vous voulez. Ou ne le rapportez pas : on s'en souvient par cœur. »`),
    {l:'Retourner sur le ponton', va:'gue'}
  ]
};
SC.gue_corentin = {
  decor:'lieux/gue_saules',
  img:S => S.drap.lise_sauvee && !S.drap.lise_rentree ? 'portraits/lise' : 'portraits/corentin', titre:'Corentin, le passeur',
  entree:S => { if (!S.drap.lise_rentree) M().demarrer('noyee'); },
  texte:(S, T) => {
    if (S.drap.lise_rentree) return T.P(T.dit('Corentin', `Vous avez ramené ma fille. Je ne sais pas dire merci, je sais faire passer la rivière. Alors je vous ferai passer. Jusqu'à Port-Senheir, s'il faut. Quand vous voulez.`));
    if (S.drap.lise_sauvee) return T.P(`Lise court sur le ponton et se jette dans les bras de son père. Il la soulève comme une enfant, ce qu'elle est encore un peu.`, T.dit('Corentin', `Elle sent la vase. Elle sent la vase et elle est vivante.`), T.dit('Lise', `Papa, la Dame avait des cheveux d'algues et elle chantait. Et cette personne-là lui a fait taire sa chanson.`));
    return T.P(
      `Un homme maigre, les mains noires de goudron. Il fixe le sud.`,
      T.dit('Corentin', `Ma fille, Lise. Quatorze ans. Elle est partie vers les Marais de Fendebrume cueillir des fleurs de lune, ça se vend cher à Port-Senheir. Pour payer mes dettes. Elle connaît les marais mieux que moi. Ça fait cinq jours.`),
      T.dit('Corentin', `Les gens disent que la Dame des Noyés l'a prise. Moi je dis qu'elle est vivante. Si vous allez vers le sud, demandez Mère Vase. C'est une sorcière. Elle sait tout ce qui se passe dans la brume.`)
    );
  },
  choix:[
    {l:'Lui rendre sa fille', si:S => S.drap.lise_sauvee && !S.drap.lise_rentree, fort:true, fx:S => { S.drap.lise_rentree = true; S.drap.bac_gue = true; M().terminer('noyee', 90); J().argent(40); window.Compagnons.donner('amulette_saule'); }, va:'gue_corentin'},
    {l:'Demander de l\'eau du Gué, puisée par un passeur (pour Maîtresse Hesta)', si:S => M().enCours(S, 'hesta') && !S.drap.eau_gue,
      fx:S => { S.drap.eau_gue = true; }, va:{texte:(S, T) => T.P(T.dit('Corentin', `De l'eau du Gué ? Ça, je peux. On dit qu'elle trempe bien l'acier, parce qu'elle a vu passer tout le monde.`), `Il remplit une gourde de cuir au milieu de la rivière, là où le courant est le plus froid, et la scelle à la cire.`)}},
    {l:'Prendre le bac jusqu\'à Port-Senheir (une demi-journée)', si:S => S.drap.bac_gue, fx:S => { J().avancer(1); M().versMonde(S, 'port'); reveler(S, 'port'); }, va:'port'},
    {l:'Retourner sur le ponton', va:'gue'}
  ]
};
SC.gue_wenn = {
  decor:'lieux/gue_saules',
  img:'portraits/wenn', titre:'L\'échoppe de Wenn',
  texte:(S, T) => T.P(
    `Une petite femme sèche, des cordes d'arc enroulées autour des bras comme des bracelets.`,
    T.dit('Wenn', dans(S, 'lysa') ? `Une Ombrefeuille ! Ta mère m'achetait ses cordes. Ilda. Elle disait que mes cordes chantaient juste. La dernière fois, elle allait vers les marais. Elle n'est jamais revenue les user.` : `Des arcs, des cordes, des talismans de saule. Le saule, ça plie, ça ne casse pas. Comme les gens d'ici.`)
  ),
  choix:[
    acheterEq('arc_saule', 40),
    acheterEq('amulette_saule', 35),
    {l:'Retourner sur le ponton', va:'gue'}
  ]
};

/* ==========================================================
   LES MARAIS DE FENDEBRUME
   ========================================================== */
SC.marais = {
  img:'lieux/marais_brume', titre:'Les Marais de Fendebrume',
  entree:S => { S.drap.marais_vu = true; },
  texte:(S, T) => T.P(
    `Une brume blanche, épaisse comme du lait, posée sur l'eau. Des fanions rouges plantés dans la vase marquent un chemin. Au-delà, on ne voit rien, sauf, parfois, une lueur qui danse.`,
    S.drap.brume_ouverte ? `La brume s'écarte devant vous, comme un rideau qu'on tire. Au loin, une tour penchée sort de l'eau.` : `Plus loin que les fanions, la brume se referme sur vos pas. Vous tournez en rond. Il faudrait un guide, ou une lumière qui sait où elle va.`
  ),
  choix:[
    {l:'Suivre les fanions jusqu\'à la cabane de Mère Vase', va:'marais_vase'},
    {l:'Aller à la Tour noyée', si:S => S.drap.brume_ouverte, va:'marais_tour'},
    ecouter('marais'),
    carte
  ]
};
SC.marais_vase = {
  decor:'lieux/cabane_vase',
  img:'portraits/mere_vase', titre:'Mère Vase',
  entree:S => { S.drap.vase_vue = true; if (dans(S, 'lysa')) M().demarrer('q_lysa'); },
  texte:(S, T) => T.P(
    `Une cabane sur des pilotis tordus. Dedans, une vieille femme qui ressemble trait pour trait à Mère Ortie, en plus mouillée.`,
    T.dit('Mère Vase', S.drap.dame_vaincue ? `Tu as fait taire la Dame. L'eau est triste, ce soir. Mais elle est moins froide.` : M().enCours(S, 'noyee') || S.drap.q_noyee
      ? `La petite du passeur ? Elle est dans la tour. La Dame l'a prise parce qu'elle chantait en cueillant. La Dame aime ceux qui chantent. Pour traverser la brume, il te faut une lumière qui sait où elle va : une lanterne de sève de Lysandre. Ou de l'herbe-à-brume : ma sœur Ortie en fait pousser, dans la Sylve. Ou mes yeux à moi, mais mes yeux coûtent cher.`
      : `Tu viens pour la Dame ? Pour les fleurs ? Pour ma soupe ? Personne ne vient jamais pour ma soupe.`),
    dans(S, 'lysa') ? T.dit('Mère Vase', `Et toi, la grande, tu as les yeux d'Ilda Ombrefeuille. Ta mère est entrée dans la tour il y a dix ans pour tuer la Dame. Son arc y est toujours. Elle, non.`) : ''
  ),
  choix:[
    {l:'Allumer la lanterne de sève de Lysandre', si:S => S.drap.lanterne_seve && !S.drap.brume_ouverte, fx:S => { S.drap.brume_ouverte = true; }, va:{texte:(S, T) => T.P(`La sève s'allume d'une lumière verte. La brume recule devant elle comme un chat devant l'eau. Mère Vase hoche la tête : « Elle se souvient du chemin. »`)}},
    {l:'Brûler l\'herbe-à-brume de Mère Ortie', si:S => S.drap.herbe_brume && !S.drap.brume_ouverte, fx:S => { S.drap.brume_ouverte = true; }, va:{texte:(S, T) => T.P(`Une fumée âcre. La brume tousse, et s'ouvre. Mère Vase rit : « Ma sœur n'a jamais su faire pousser autre chose que des herbes qui puent. Mais elles marchent. »`)}},
    {l:'Payer Mère Vase pour qu\'elle vous guide', prix:30, si:S => !S.drap.brume_ouverte, fx:S => { S.drap.brume_ouverte = true; }, va:{texte:(S, T) => T.P(`Elle prend les pièces, les mord une par une, et vous conduit à travers la brume en chantonnant. Au bout d'une heure, elle s'arrête : « La tour est là. Moi, je ne vais pas plus loin. »`)}},
    {l:'Demander la berceuse des noyés (pour les Pierres d\'Aldwen)', si:S => S.drap.q_chants && !S.drap.chant_vase, fx:S => { S.drap.chant_vase = true; },
      va:{texte:(S, T) => T.P(S.drap.dame_vaincue ? `Mère Vase chante. C'est la chanson de la Dame, mais lente, et douce. Elle l'a apprise en l'écoutant pendant quarante ans.` : `« Je te la chante, mais tu ne la chantes pas près de l'eau. Promis ? » Elle chante. C'est la chanson qui fait dormir les noyés.`, T.note('Vous connaissez la berceuse des noyés.'))}},
    acheter('antidote', 10),
    acheter('sels', 12),
    livre('contes_brume', 'Écouter les contes de Mère Vase (et les emporter)', `Elle vous raconte des histoires pendant une heure, puis vous tend un cahier où elle les a écrites « pour quand je serai morte, ou pour quand j'aurai oublié ». Vous ne savez pas lequel des deux arrivera en premier.`, 6),
    {l:'Retourner aux fanions', va:'marais'}
  ]
};
SC.marais_tour = {
  img:'lieux/tour_noyee', titre:'La Tour noyée',
  texte:(S, T) => T.P(`Une tour de pierre qui penche, à moitié engloutie. Il y a des lumières aux fenêtres, alors que personne n'y vit. L'eau autour est trop calme.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Entrer dans la tour', fx:S => J().entrerPlateau('tour_noyee'), va:null}, {l:'Retourner aux fanions', va:'marais'}]
};
SC.tn_cages = {
  img:'lieux/tour_noyee', titre:'Les cages',
  texte:(S, T) => S.drap.lise_sauvee ? T.P(`Les cages sont vides, maintenant.`) : T.P(
    `Dans une cage d'osier suspendue au-dessus de l'eau, une jeune fille aux cheveux pleins de vase. Elle chantonne pour ne pas avoir peur.`,
    T.dit('La jeune fille', `Vous n'êtes pas un noyé. Vous êtes trop sec. Je m'appelle Lise. Mon père est passeur au Gué. Vous pouvez me sortir de là ?`),
    S.drap.dame_vaincue ? `Les racines qui ferment la cage sont mortes depuis que la Dame est tombée. Elles cassent comme du pain sec.` : `La cage est fermée par un nœud de racines vivantes. Elles se resserrent quand on les touche.`
  ),
  choix:S => S.drap.lise_sauvee ? [{l:'Continuer', plateau:true}] : [
    {l:'Ouvrir la cage', si:S => S.drap.dame_vaincue, fx:S => { S.drap.lise_sauvee = true; M().demarrer('noyee'); J().gagneXp(30); window.Explo.marquerFait('L'); }, va:{texte:(S, T) => T.P(`Lise sort, grelottante. « Je vous suis. Je connais le chemin pour sortir, mais pas sans quelqu'un. » Elle vous suivra jusqu'au Gué.`), retour:'plateau'}},
    {l:'Arracher les racines', si:S => !S.drap.dame_vaincue, test:['FOR', 14],
      ok:{texte:(S, T) => T.P(`Les racines hurlent, et cèdent. Lise sort, grelottante, et se cache derrière vous.`), fx:S => { S.drap.lise_sauvee = true; M().demarrer('noyee'); J().gagneXp(30); window.Explo.marquerFait('L'); }, retour:'plateau'},
      ko:{texte:(S, T) => T.P(`Les racines se resserrent sur vos poignets et vous brûlent comme de l'eau glacée. Il faudra faire taire la Dame d'abord.`), fx:S => J().blesse(5), retour:'plateau'}},
    {l:'« Tiens bon. Je reviens. »', plateau:true}
  ]
};
SC.tn_arc = {
  img:'lieux/tour_noyee', titre:'La chambre de la chasseuse',
  entree:S => { S.drap.arc_ombrefeuille = true; M().demarrer('q_lysa'); },
  texte:(S, T) => T.P(
    `Dans un étui de cuir huilé, posé avec soin sur le lit, un arc long gravé de feuilles. Sur le mur, dix ans de traits gravés au couteau. Le dernier est inachevé.`,
    dans(S, 'lysa') ? `Lysa prend l'arc. Elle ne dit rien pendant longtemps. Puis elle tend la corde, et la corde chante.` : `Sur la poignée, un nom gravé : <i>Ilda Ombrefeuille</i>.`,
    dans(S, 'lysa') ? T.dit('Lysa', `Elle n'est pas morte de la Dame. Elle est morte de l'attendre. Dix ans à guetter. Elle aurait dû rentrer. J'aurais été là.`) : ''
  ),
  choix:S => dans(S, 'lysa') ? [{l:'Laisser Lysa garder l\'arc', fort:true, fx:S => M().eveiller('lysa', 'arc_ombrefeuille'), va:{texte:(S, T) => T.P(`Lysa passe l'arc en bandoulière, à côté du sien. « Je les garde tous les deux. Un pour elle, un pour moi. »`, T.note('Éveil de Lysa : Tir des Ombrefeuille. L\'Arc des Ombrefeuille est dans votre sac.')), retour:'plateau'}}]
    : [{l:'Prendre l\'arc pour Lysa', fx:S => window.Compagnons.donner('arc_ombrefeuille'), plateau:true}]
};
SC.tn_dame = {
  decor:'lieux/tour_noyee',
  img:'ennemis/dame_noyee', titre:'La Dame des Noyés',
  texte:(S, T) => T.P(
    `Sur le trône de racines, une femme très belle, très pâle, avec des cheveux d'algues qui flottent alors qu'il n'y a pas d'eau. Elle chantonne.`,
    T.dit('La Dame', `Encore quelqu'un qui vient me prendre mes enfants. Ils sont bien, ici. Ils n'ont plus froid. Ils n'ont plus faim. Ils n'attendent plus personne.`)
  ),
  choix:[
    {l:'Combattre la Dame', fort:true, combat:'dame_noyee', victoire:'tn_dame_vaincue'},
    {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}
  ]
};
SC.tn_dame_vaincue = {
  img:'lieux/tour_noyee', titre:'Le trône de vase',
  entree:S => { S.drap.dame_vaincue = true; J().plateauFait('B'); },
  texte:(S, T) => T.P(`La Dame se défait comme une vague qui se retire. Il ne reste qu'un trône de racines, et, posé dessus, un collier de coquillages. Partout dans la tour, des cages s'ouvrent.`),
  choix:[{l:'Continuer', fx:S => { J().argent(20); }, plateau:true}]
};

/* ==========================================================
   PORT-SENHEIR
   ========================================================== */
SC.port = {
  img:'lieux/port_senheir', titre:'Port-Senheir',
  entree:S => { S.drap.port_vu = true; },
  texte:(S, T) => T.P(
    `Un port de pêche à l'embouchure, tout en bois peint et en cordages. Ça sent le poisson, le goudron et l'argent facile. Ici, on ne demande pas de quel royaume vous venez : on demande ce que vous vendez.`,
    S.drap.vieux_vaincu ? `Sur le quai, on raconte déjà comment vous avez tué le Vieux des Marées. À chaque récit, il est plus gros.` : `À marée basse, des grottes s'ouvrent au pied de la falaise. Les pêcheurs n'y vont plus : quelque chose y vit, qui mange les barques.`
  ),
  choix:[
    {l:'La taverne de la Sirène Borgne', va:'port_taverne'},
    {l:'Le quai des contrebandiers', va:'port_maelle'},
    {l:'La boutique d\'Oswin le collectionneur', va:'port_oswin'},
    {l:'Le marché du port', va:'port_marche'},
    {l:'Descendre aux Grottes de la Marée', va:'port_grottes'},
    ecouter('port'),
    carte
  ]
};
SC.port_taverne = {
  img:'lieux/port_taverne', titre:'La Sirène Borgne',
  texte:(S, T) => T.P(`Une taverne basse, pleine de marins, de fumée et de chansons. La sirène de la figure de proue, accrochée au mur, n'a qu'un œil. L'autre a été gagné aux dés il y a trente ans.`,
    T.dit('Joss, le patron', `Une chambre ? Une bière ? Une chanson ? Les chansons, c'est gratuit. C'est les tournées qui coûtent.`)),
  choix:[
    dormir(6, 'port_taverne'),
    {l:'Payer une tournée et apprendre la chanson des marins', prix:8, si:S => !S.drap.chant_marins, fx:S => { S.drap.chant_marins = true; }, va:{texte:(S, T) => T.P(`Toute la taverne chante. Vous chantez faux, comme tout le monde. Au troisième couplet, vous connaissez les paroles. Au cinquième, vous ne savez plus pourquoi vous êtes triste.`, T.note('Vous connaissez la chanson des marins.'))}},
    {l:'Retourner sur le quai', va:'port'}
  ]
};
SC.port_maelle = {
  decor:'lieux/port_senheir',
  img:'portraits/maelle', titre:'Maëlle',
  texte:(S, T) => {
    if (S.drap.qf_contrebande) return T.P(T.dit('Maëlle', S.drap.caisse_gardee ? `Toi. Tu as ouvert ma caisse et tu as gardé ce qu'il y avait dedans. Je devrais te jeter à l'eau. Mais j'aurais fait pareil. On est quittes.` : `Mon associée préférée. Repasse quand tu veux, j'ai toujours une caisse qui a envie de voyager.`));
    if (S.drap.caisse_livree || S.drap.caisse_gardee) return T.P(`Maëlle vous voit arriver de loin.`);
    if (S.drap.caisse) return T.P(T.dit('Maëlle', `Rask t'attend au Marché des Cendres, à Varkhal. Ne la secoue pas. Et ne l'ouvre pas. Je saurai.`));
    return T.P(`Une femme en manteau de cuir, un anneau d'or à chaque oreille, compte des caisses sur le quai en mâchant un brin de réglisse.`,
      T.dit('Maëlle', `Une Lame Grise. Vous allez partout, vous autres, et personne ne vous fouille. Ça m'intéresse. J'ai une caisse à livrer à Varkhal, à un certain Rask, au Marché des Cendres. Trente couronnes maintenant, quarante à la livraison. Ne l'ouvrez pas.`));
  },
  choix:[
    {l:'Accepter la caisse (+30 couronnes)', si:S => !S.drap.caisse && !S.drap.qf_contrebande, fx:S => { S.drap.caisse = true; J().argent(30); M().demarrer('contrebande'); }, va:'port_maelle'},
    {l:'Annoncer que Rask a eu sa caisse', si:S => S.drap.caisse_livree && !S.drap.qf_contrebande, fx:S => { J().argent(40); window.Compagnons.donner('pendentif_maree'); M().terminer('contrebande', 70); }, va:{texte:(S, T) => T.P(T.dit('Maëlle', `Il me l'a déjà fait savoir. Un pigeon. Tiens, tes quarante couronnes, et ça : un pendentif de chez nous. Il chante quand on respire.`))}},
    {l:'Avouer que vous avez gardé ce qu\'il y avait dans la caisse', si:S => S.drap.caisse_gardee && !S.drap.qf_contrebande, fx:S => { M().terminer('contrebande', 70); }, va:{texte:(S, T) => T.P(`Maëlle vous regarde longtemps. Puis elle rit.`, T.dit('Maëlle', `Des coquilles d'œufs de dragon, pour le Culte de la Braise. Tu sais combien ils m'en donnaient ? Non, ne réponds pas. Va. Et ne reviens pas avant que j'aie oublié.`))}},
    {l:'Retourner sur le quai', va:'port'}
  ]
};
SC.port_oswin = {
  decor:'lieux/port_senheir',
  img:'portraits/oswin', titre:'Oswin le collectionneur',
  texte:(S, T) => T.P(
    `Une boutique minuscule, pleine jusqu'au plafond : des cartes, des coquillages, des épées sans lame, des lettres d'amour de gens morts. Oswin, un petit homme rond, vous regarde par-dessus des lunettes épaisses comme des fonds de bouteille.`,
    T.dit('Oswin', S.drap.q_q_neris && !S.drap.page_neris_2 ? `Une page arrachée à un registre ? Oh, j'en ai une. Archives royales d'Orvane, très rare. Soixante couronnes. Pour vous, soixante couronnes aussi.` : `Je collectionne tout ce que les gens oublient de garder. Vous seriez surpris de ce que les gens oublient.`)
  ),
  choix:[
    {l:'Acheter la page du registre', prix:60, si:S => !S.drap.page_neris_2, fx:S => { S.drap.page_neris_2 = true; M().demarrer('q_neris'); J().toast('Une page arrachée au registre des archives interdites.'); }, va:'port_oswin'},
    {l:'Marchander la page', si:S => !S.drap.page_neris_2 && !S.drap.oswin_marchande, test:['CHA', 13],
      ok:{texte:(S, T) => T.P(T.dit('Oswin', `Vous êtes une plaie. Vingt couronnes. Et vous me racontez d'où elle vient, un jour.`)), fx:S => { S.drap.oswin_marchande = true; if (S.or >= 20){ J().argent(-20); S.drap.page_neris_2 = true; M().demarrer('q_neris'); } else J().toast('Vous n\'avez même pas vingt couronnes.'); }},
      ko:{texte:(S, T) => T.P(T.dit('Oswin', `Soixante. Et maintenant, c'est soixante-cinq.`)), fx:S => { S.drap.oswin_marchande = true; }}},
    livre('portulan', 'Acheter un vieux portulan', `« Un portulan de Senheir. Les capitaines y notaient tout, même ce qu'ils ne comprenaient pas. »`, 8),
    acheterEq('pendentif_maree', 40),
    {l:'Retourner sur le quai', va:'port'}
  ]
};
SC.port_marche = {
  img:'lieux/port_senheir', titre:'Le marché du port',
  texte:(S, T) => T.P(`Des étals de poissons qui vous regardent encore, des cordages, des ancres, des remèdes de marins qui sentent l'algue.`,
    dans(S, 'brann') ? T.dit('Brann', `Ce forgeron d'ancres fait de bons marteaux, pour un homme qui ne travaille que le gros fer.`) : ''),
  choix:[acheter('tonique', 12), acheter('potion', 10), acheter('elixir', 18), acheterEq('marteau_maree', 55), {l:'Retourner sur le quai', va:'port'}]
};
SC.port_grottes = {
  img:'lieux/grottes_maree', titre:'Les Grottes de la Marée',
  texte:(S, T) => T.P(`La mer s'est retirée, laissant des flaques et des algues. Au pied de la falaise, une bouche noire. On entend chanter, très loin à l'intérieur.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Entrer dans les grottes', fx:S => J().entrerPlateau('grottes_maree'), va:null}, {l:'Retourner sur le quai', va:'port'}]
};
SC.gm_vieux = {
  decor:'lieux/grottes_maree',
  img:'ennemis/vieux_marees', titre:'Le Vieux des Marées',
  texte:(S, T) => T.P(`Le rocher au milieu du bassin se soulève. Des pattes, des pinces, des yeux grands comme des assiettes. Un crabe si vieux que des coquillages ont poussé sur les coquillages qui ont poussé sur lui.`),
  choix:[{l:'Combattre', fort:true, combat:'vieux_marees', victoire:'gm_vieux_vaincu'}, {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}]
};
SC.gm_vieux_vaincu = {
  img:'lieux/grottes_maree', titre:'Le bassin du Vieux',
  entree:S => { S.drap.vieux_vaincu = true; J().plateauFait('B'); S.inv.ecaille++; },
  texte:(S, T) => T.P(`Le Vieux retombe dans son bassin et ne bouge plus. Dans sa carapace, coincée entre deux plaques, une écaille bleue comme la mer d'hiver : une écaille de dragon.`, T.note('+1 fragment d\'écaille.')),
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   LE MONASTÈRE DE BRUMECOMBE
   ========================================================== */
SC.brumecombe = {
  img:'lieux/brumecombe', titre:'Le Monastère de Brumecombe',
  entree:S => { S.drap.brumecombe_vu = true; },
  texte:(S, T) => T.P(
    `Un monastère de pierre grise accroché à une colline, dans un brouillard qui ne se lève qu'à midi. Ici, on recopie les livres des trois royaumes depuis six cents ans. Ici, on garde la mémoire, pour qui veut bien la payer.`,
    S.drap.qf_cloches ? `Les cloches sonnent les heures. Les moines marchent plus droit.` : `Les clochers sont vides. Les moines prient sans savoir l'heure.`
  ),
  choix:[
    {l:'La grande bibliothèque', va:'br_biblio'},
    {l:'Frère Aubin, à la porterie', va:'br_aubin'},
    {l:'L\'herboristerie', va:'br_herbes'},
    {l:'Le chœur des moines', va:'br_choeur'},
    {l:'Descendre au Scriptorium englouti', si:S => !!(S.drap.q_codex || S.drap.q_q_neris), va:'br_scriptorium'},
    ecouter('brumecombe'),
    carte
  ]
};
SC.br_biblio = {
  decor:'lieux/brumecombe_bibliotheque',
  img:'portraits/ysolde', titre:'Maîtresse Ysolde',
  entree:S => { M().demarrer('biblio'); reveler(S, 'sanctuaire'); },
  texte:(S, T) => {
    const n = nbLivres(S), dus = PALIERS.filter(([p]) => n >= p && !S.drap['palier_' + p]);
    return T.P(
      `Une salle immense, des étagères jusqu'aux voûtes, des échelles roulantes, et le bruit de mille plumes. Au centre, à un bureau couvert de registres, une femme aux cheveux blancs coupés court, des taches d'encre jusqu'aux coudes.`,
      T.dit('Maîtresse Ysolde', S.drap.ysolde_vue ? `Vous revenez. Combien de livres, cette fois ? ${n}. ${dus.length ? 'C\'est un bon chiffre. J\'ai quelque chose pour vous.' : 'Il en manque encore. Il en manque toujours.'}`
        : `Une Lame Grise qui lit. Rare. Les livres disparaissent, vous savez : on les brûle, on les corrige, on les oublie. Rapportez-moi ceux que vous trouvez sur votre route. Pas les livres eux-mêmes : ce qu'ils disent. Je le recopierai. Et je saurai vous remercier.`),
      !S.drap.q_codex ? T.dit('Maîtresse Ysolde', `Et si vous avez du courage : sous ce monastère, il y a l'ancien scriptorium, noyé depuis cinquante ans. L'ancien abbé y a caché un livre, le Codex Brumal. Je donnerais mes deux yeux pour le lire. Enfin, un seul.`) : '',
      T.note(`Livres trouvés : ${n} sur ${Object.keys(D.LIVRES).length}. Paliers : ${PALIERS.map(([p]) => S.drap['palier_' + p] ? `<s>${p}</s>` : p).join(' · ')}.`)
    );
  },
  choix:[
    {l:'Recevoir la récompense de Maîtresse Ysolde', fort:true, si:S => PALIERS.some(([p]) => nbLivres(S) >= p && !S.drap['palier_' + p]),
      fx:S => { PALIERS.filter(([p]) => nbLivres(S) >= p && !S.drap['palier_' + p]).forEach(([p, r]) => { S.drap['palier_' + p] = true; recompense(S, r); });
        if (nbLivres(S) >= Object.keys(D.LIVRES).length) M().terminer('biblio', 0); S.drap.ysolde_vue = true; }, va:'br_biblio'},
    {l:'Promettre de chercher le Codex Brumal', si:S => !S.drap.q_codex, fx:S => { M().demarrer('codex'); S.drap.ysolde_vue = true; }, va:{texte:(S, T) => T.P(T.dit('Maîtresse Ysolde', `L'escalier est derrière le chœur. Frère Aubin vous ouvrira. Prenez une lampe. Et si vous croisez l'Abbé, ne lui parlez pas. Il n'a plus de bouche, mais il a encore de la mémoire.`))}},
    {l:'Rendre le Codex Brumal', fort:true, si:S => S.drap.codex_brumal && !S.drap.qf_codex, fx:S => { M().terminer('codex', 110); S.inv.elixir += 2; J().ajouteCodex('codex_brumal'); reveler(S, 'pierres'); }, va:'br_codex_rendu'},
    {l:'Demander des nouvelles des pages arrachées (Néris)', si:S => S.drap.q_q_neris && !S.drap.page_neris_3, va:{texte:(S, T) => T.P(T.dit('Maîtresse Ysolde', `Un registre des archives interdites d'Orvane ? Le maître copiste en avait un exemplaire, en bas. Il le recopiait quand l'eau est montée. S'il en reste une page, elle est sur son pupitre, au Scriptorium englouti.`))}},
    {l:'Retourner au cloître', fx:S => { S.drap.ysolde_vue = true; }, va:'brumecombe'}
  ]
};
function recompense(S, r){
  if (r.or) J().argent(r.or);
  ['elixir','panacee','tonique','potion','grande_potion'].forEach(k => { if (r[k]){ S.inv[k] = (S.inv[k] || 0) + r[k]; J().toast(`+${r[k]} ${D.OBJETS_COMBAT[k].n}`); } });
  if (r.ecaille){ S.inv.ecaille += r.ecaille; J().toast(`+${r.ecaille} fragments d'écaille`); }
  if (r.equip) window.Compagnons.donner(r.equip);
  if (r.xp) J().gagneXp(r.xp);
}
Object.assign(D.CODEX, {
  codex_brumal: {n:'Le Codex Brumal', t:'<p>Le livre que l\'ancien abbé de Brumecombe a caché sous l\'eau plutôt que de le gratter. On y lit la Nuit du Serment telle que les moines l\'avaient recopiée avant les « corrections » des trois couronnes : les trois héros n\'ont pas vaincu les dragons dans un combat. Ils les ont trouvés endormis.</p><p>Dans la marge, une note sur cinq pierres levées, au bord de la Sylve : « Là-bas, le Silence garde ce que nous avons dû effacer. »</p>'},
  velmira: {n:'Velmira, la Dame de l\'Aube', t:'<p>La fresque du Sanctuaire montre Velmira, l\'Aube, les ailes ouvertes au-dessus d\'un enfant endormi. Les premiers prêtres de l\'Aube ne priaient pas une lumière abstraite : ils priaient un dragon, qui veillait sur les naissances.</p>'},
  aldwen_silence: {n:'Aldwen, le Silence', t:'<p>Sous les Pierres d\'Aldwen, le Muet gardait la liste de tout ce que le monde a oublié. Quand vous l\'avez libéré, des noms ont recommencé à résonner dans la crypte. Parmi eux, ceux des trois héros de la Nuit du Serment, et un quatrième, effacé de toutes les chroniques : celui de la sentinelle qui avait ouvert les portes.</p>'},
  registre_aldric: {n:'Le registre des archives interdites', t:'<p>Les trois pages arrachées racontent les dernières lectures du roi Aldric IX : des traités sur le sang des dragons, sur les couronnes, et un livre très ancien sur la façon de tuer un dragon qui dort. Il les a empruntés tous les trois dans le mois qui a précédé sa mort.</p>'}
});
SC.br_codex_rendu = {
  decor:'lieux/brumecombe_bibliotheque',
  img:'portraits/ysolde', titre:'Le Codex Brumal',
  texte:(S, T) => T.P(`Maîtresse Ysolde ouvre le Codex avec des gants. Elle lit une page, puis deux. Elle s'assoit.`,
    T.dit('Maîtresse Ysolde', `Ils ne les ont pas vaincus. Les trois héros ont trouvé les dragons endormis, et ils les ont tués dans leur sommeil. Six cents ans que nous recopions un mensonge.`),
    T.dit('Maîtresse Ysolde', `Il y a autre chose, dans la marge. Cinq pierres levées, au bord de la Sylve. Le Silence y garde ce qu'on a effacé. Si vous y allez, revenez me raconter.`),
    T.note('+2 élixirs. Les Pierres d\'Aldwen apparaissent sur la carte.')),
  choix:[{l:'Continuer', va:'br_biblio'}]
};
SC.br_aubin = {
  decor:'lieux/brumecombe',
  img:'portraits/aubin', titre:'Frère Aubin',
  entree:S => { if (!S.drap.qf_cloches) M().demarrer('cloches'); },
  texte:(S, T) => T.P(
    `Un moine minuscule et très vieux, assis à la porterie, une clochette à la main.`,
    T.dit('Frère Aubin', S.drap.qf_cloches ? `Entendez-vous ? Les heures ont de nouveau des bords. Votre cellule est prête, quand vous voulez. Gratuitement, bien sûr.`
      : S.drap.cloches_recuperees ? `Elles sont là ? Les trois ? Oh. Oh, mon enfant.`
      : `Les Corbeaux du Col ont volé nos trois cloches d'argent, le mois dernier. Ils les fondront, pour l'argent. Si vous passez au Col, et si vous êtes plus courageux que moi, ce qui est facile, ramenez-les.`)
  ),
  choix:[
    {l:'Rendre les cloches', fort:true, si:S => S.drap.cloches_recuperees && !S.drap.qf_cloches, fx:S => { M().terminer('cloches', 100); window.Compagnons.donner('cloche_argent'); window.Compagnons.donner('masse_cloches'); J().argent(30); }, va:{texte:(S, T) => T.P(`Le soir même, les trois cloches sonnent. Tout le monastère sort dans la cour. Frère Aubin pleure sans se cacher, et vous donne une clochette d'argent « pour que le danger vous trouve moins vite », et une masse fondue dans le bronze d'une cloche fêlée « pour votre moine, s'il en a un ».`)}},
    {l:'Dormir dans une cellule de pèlerin (une demi-journée)', si:S => !!S.drap.qf_cloches, fx:S => { J().repos(); J().avancer(1); J().toast('Une nuit de silence et de cloches.'); }, va:'br_aubin'},
    dormir(5, 'br_aubin'),
    {l:'Retourner au cloître', va:'brumecombe'}
  ]
};
SC.br_aubin.choix[2].si = S => !S.drap.qf_cloches;
SC.br_herbes = {
  img:'lieux/brumecombe', titre:'L\'herboristerie',
  texte:(S, T) => T.P(`Des bouquets qui sèchent la tête en bas, des fioles alignées, et un moine qui sent la menthe.`, T.dit('Le frère herboriste', `L'eau de l'Aube, c'est de l'eau bénite qu'on a laissée une nuit au clair de lune, avec du thym. Ne riez pas : ça marche.`)),
  choix:[acheter('eau_aube', 15), acheter('antidote', 8), acheter('sels', 10), acheter('tonique', 12), {l:'Retourner au cloître', va:'brumecombe'}]
};
SC.br_choeur = {
  img:'lieux/brumecombe', titre:'Le chœur',
  texte:(S, T) => T.P(`Quarante moines chantent dans la pénombre. Une seule note, tenue longtemps, puis une autre. Le chant monte, et la pierre vibre avec lui.`),
  choix:[
    {l:'Rester jusqu\'à la fin de l\'office et apprendre le plain-chant (une demi-journée)', si:S => !S.drap.chant_moines, fx:S => { S.drap.chant_moines = true; J().avancer(1); }, va:{texte:(S, T) => T.P(`Vous restez. À la fin, un vieux chantre vous apprend la mélodie, note après note, avec une patience infinie.`, T.note('Vous connaissez le plain-chant de Brumecombe.'))}},
    {l:'Retourner au cloître', va:'brumecombe'}
  ]
};
SC.br_scriptorium = {
  img:'lieux/scriptorium', titre:'L\'escalier du scriptorium',
  texte:(S, T) => T.P(`Derrière le chœur, une porte basse. Un escalier descend dans le noir et dans l'eau. Les marches sont couvertes d'encre séchée.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('scriptorium'), va:null}, {l:'Retourner au cloître', va:'brumecombe'}]
};
SC.sc_abbe = {
  decor:'lieux/scriptorium',
  img:'ennemis/abbe', titre:'L\'Abbé Sans-Visage',
  texte:(S, T) => T.P(`Sur le siège le plus haut, un moine en robe noire, un livre ouvert sur les genoux. Il n'a pas de visage : une page blanche, lisse, à la place. Il gratte le livre avec un couteau. Quand vous approchez, il tourne la page blanche vers vous.`),
  choix:[{l:'Combattre', fort:true, combat:'abbe', victoire:'sc_abbe_vaincu'}, {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}]
};
SC.sc_abbe_vaincu = {
  img:'lieux/scriptorium', titre:'La salle capitulaire',
  entree:S => { S.drap.abbe_vaincu = true; J().plateauFait('B'); },
  texte:(S, T) => T.P(`L'Abbé tombe en poussière de papier. Sur le livre qu'il grattait, une seule ligne reste lisible : « Pardonnez-moi d'avoir obéi. »`),
  choix:[{l:'Continuer', fx:S => J().argent(30), plateau:true}]
};
SC.sc_codex = {
  img:'lieux/scriptorium', titre:'Le Codex Brumal',
  entree:S => { S.drap.codex_brumal = true; M().demarrer('codex'); },
  texte:(S, T) => T.P(`Sur le lutrin de la salle ronde, un gros livre relié de cuir gris, parfaitement sec, comme si l'eau n'avait jamais osé entrer. Sur la couverture : <i>Codex Brumal</i>. Les murs autour sont couverts de la même écriture serrée.`),
  choix:[{l:'Prendre le Codex pour Maîtresse Ysolde', plateau:true}]
};

/* ==========================================================
   LE SANCTUAIRE DE L'AUBE PERDUE
   ========================================================== */
SC.sanctuaire = {
  img:'lieux/sanctuaire_aube', titre:'Le Sanctuaire de l\'Aube Perdue',
  texte:(S, T) => T.P(
    `Des colonnes brisées dans l'herbe haute, une nef sans toit, et une verrière qui ne retient plus que du ciel. Le premier temple de l'Aube. Personne n'y prie plus depuis trois cents ans.`,
    `Pourtant, un filet de fumée monte d'une cabane adossée au chœur.`
  ),
  choix:[
    {l:'La cabane de l\'ermite', va:'sa_evrard'},
    {l:'Descendre dans la crypte, sous l\'autel brisé', va:'sa_crypte'},
    carte
  ]
};
SC.sa_evrard = {
  decor:'lieux/sanctuaire_aube',
  img:'portraits/evrard', titre:'L\'ermite',
  entree:S => { S.drap.evrard_vu = true; M().demarrer('q_odo'); },
  texte:(S, T) => {
    if (S.drap.eveil_odo) return T.P(T.dit('Maître Évrard', `Mon gros garçon a grandi. Il a encore faim, mais il a grandi. Va, Odo. Et reviens me voir avec du fromage.`));
    if (dans(S, 'odo')) return T.P(
      `Un vieil homme aux yeux blancs, assis devant un feu, une crosse de bois sur les genoux. Odo s'arrête net.`,
      T.dit('Odo', `Maître Évrard ? Ils disaient que vous étiez mort. J'ai prié pour vous. J'ai prié beaucoup. Avec du pain.`),
      T.dit('Maître Évrard', `Odo. Je reconnais ton pas. Tu marches toujours comme un tonneau qu'on roule.`),
      S.drap.paladin_vaincu ? T.dit('Maître Évrard', `Le Paladin dort enfin. Je l'ai entendu cesser de pleurer. C'est toi qui l'as délivré ? Alors approche. J'ai gardé quelque chose pour toi.`)
        : T.dit('Maître Évrard', `Dans la crypte, sous nos pieds, le dernier chevalier de l'Aube refuse de mourir. Il garde le chœur contre un ennemi qui est parti depuis trois cents ans. Délivre-le, Odo. Et ensuite, nous parlerons.`)
    );
    return T.P(`Un vieil homme aux yeux blancs, assis devant un feu, une crosse de bois sur les genoux.`,
      T.dit('Maître Évrard', `Je ne vois plus, mais j'entends. Vous avez le pas de quelqu'un qui cherche. Moi, je cherchais un élève à moi, un gros garçon gentil, Odo. Il est au temple de Haute-Ferre, je crois. Si vous le croisez, dites-lui que son maître vit encore. Et que le Paladin, en bas, pleure toujours.`));
  },
  choix:[
    {l:'Laisser Odo recevoir ce que son maître lui a gardé', fort:true, si:S => dans(S, 'odo') && S.drap.paladin_vaincu && !S.drap.eveil_odo, fx:S => { M().eveiller('odo', 'crosse_aube'); },
      va:{texte:(S, T) => T.P(`Évrard tend sa crosse à Odo. « La lumière ne vient ni d'en haut ni d'en bas, mon garçon. Elle vient de celui qui la porte. » Odo la prend à deux mains, et pour une fois, il ne dit rien.`, T.note('Éveil d\'Odo : Aube nouvelle. La Crosse de l\'Aube est dans votre sac.'))}},
    {l:'Retourner dans les ruines', va:'sanctuaire'}
  ]
};
SC.sa_crypte = {
  img:'lieux/sanctuaire_crypte', titre:'La crypte de l\'Aube Perdue',
  texte:(S, T) => T.P(`Sous l'autel brisé, un escalier de marbre blanc descend. Une lumière grise monte des profondeurs, et une voix d'homme, qui pleure.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('crypte_aube'), va:null}, {l:'Retourner dans les ruines', va:'sanctuaire'}]
};
SC.sa_velmira = {
  img:'lieux/sanctuaire_crypte', titre:'La fresque de Velmira',
  entree:S => { J().ajouteCodex('velmira'); J().gagneXp(20); },
  texte:(S, T) => T.P(`Une fresque immense, aux couleurs à peine passées : une femme aux ailes de dragon, penchée au-dessus d'un berceau. Autour d'elle, des prêtres à genoux. Ils ne prient pas le soleil. Ils la prient, elle.`,
    dans(S, 'odo') ? T.dit('Odo', `On ne nous a jamais appris ça. On nous a appris à prier la lumière. Pas une dame. Pas une dame dragon.`) : ''),
  choix:[{l:'Continuer', plateau:true}]
};
SC.sa_paladin = {
  decor:'lieux/sanctuaire_crypte',
  img:'ennemis/paladin', titre:'Le Paladin Cendré',
  texte:(S, T) => T.P(`Un chevalier en armure noircie, à genoux devant l'autel, l'épée plantée devant lui. Il pleure sous son heaume. Quand vous entrez, il se lève.`,
    T.dit('Le Paladin', `Ils viennent tuer la Dame ? Je ne briserai pas mon épée. Je ne la briserai jamais. Je garderai le chœur jusqu'à la fin du monde.`)),
  choix:[
    {l:'Laisser Odo lui parler', si:S => dans(S, 'odo'), test:['ESP', 13],
      ok:{texte:(S, T) => T.P(`Odo s'avance, les mains ouvertes. « Elle est partie, messire. Il y a longtemps. Vous l'avez bien gardée. Vous pouvez dormir, maintenant. » Le Paladin regarde Odo longtemps. Puis il pose son épée, et s'allonge à côté d'elle. Il ne se relève pas.`), fx:S => { S.drap.paladin_vaincu = true; J().plateauFait('B'); J().gagneXp(130); }, retour:'plateau'},
      ko:{texte:(S, T) => T.P(`« Menteur ! » Le Paladin lève son épée. Il faudra se battre.`), retour:'sa_paladin'}},
    {l:'Combattre le Paladin', fort:true, combat:'paladin', victoire:'sa_paladin_vaincu'},
    {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}
  ]
};
SC.sa_paladin_vaincu = {
  img:'lieux/sanctuaire_crypte', titre:'Le chœur de l\'Aube',
  entree:S => { S.drap.paladin_vaincu = true; J().plateauFait('B'); },
  texte:(S, T) => T.P(`Le Paladin tombe à genoux. Dans un dernier geste, il brise son épée sur l'autel, et plante les deux moitiés dans le sol. « Voilà. C'est fait. » Puis il ne bouge plus.`),
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   LES PIERRES D'ALDWEN
   ========================================================== */
SC.pierres = {
  img:'lieux/pierres_aldwen', titre:'Les Pierres d\'Aldwen',
  entree:S => { S.drap.pierres_vues = true; M().demarrer('chants'); },
  texte:(S, T) => T.P(
    `Cinq pierres levées, plus hautes que trois hommes, en cercle au bord de la forêt. Elles bourdonnent, chacune sur une note différente, si bas qu'on le sent dans les dents plus qu'on ne l'entend.`,
    S.drap.crypte_ouverte ? `Au centre du cercle, la terre s'est ouverte sur un escalier.` : `Au centre, une dalle gravée : <i>« Chantez-nous ce que vous avez entendu. Les cinq voix ensemble. Et nous rendrons ce que nous gardons. »</i>`
  ),
  choix:[
    {l:'Chanter les cinq chants devant les pierres', fort:true, si:S => !S.drap.crypte_ouverte && CHANTS.every(([f]) => S.drap[f]), fx:S => { S.drap.crypte_ouverte = true; J().gagneXp(60); }, va:'pi_chant'},
    {l:'Descendre dans la Crypte du Silence', si:S => !!S.drap.crypte_ouverte, va:'pi_crypte'},
    {l:'Le berger qui garde ses moutons près des pierres', va:'pi_berger'},
    carte
  ]
};
SC.pi_chant = {
  img:'lieux/pierres_aldwen', titre:'Les cinq voix',
  texte:(S, T) => T.P(`Vous chantez. La chanson des Saules, l'hymne de la forge, la chanson des marins, le plain-chant, la berceuse des noyés. Ça ne devrait pas aller ensemble. Ça va ensemble.`,
    `Les pierres répondent. Leur bourdonnement monte, monte, jusqu'à devenir un accord. Au centre du cercle, la dalle se fend, et un escalier apparaît.`),
  choix:[{l:'Continuer', va:'pierres'}]
};
SC.pi_berger = {
  img:'lieux/pierres_aldwen', titre:'Le berger',
  texte:(S, T) => T.P(`Un vieux berger assis sur une pierre plate, au milieu de ses moutons. Il ne parle pas : il fait des gestes, et dessine dans la poussière.`,
    `Il dessine un arbre, un marteau, un bateau, une cloche, et une vague avec un visage de femme. Puis il montre les pierres, et tape cinq fois dans ses mains.`,
    S.drap.muet_vaincu ? `Il vous regarde, et pour la première fois, il dit un mot, d'une voix rouillée : « Merci. »` : ''),
  choix:[{l:'Retourner au cercle', va:'pierres'}]
};
SC.pi_crypte = {
  img:'lieux/crypte_silence', titre:'La Crypte du Silence',
  texte:(S, T) => T.P(`L'escalier descend dans un silence absolu. Vous ne vous entendez pas respirer.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('crypte_silence'), va:null}, {l:'Retourner au cercle', va:'pierres'}]
};
SC.cs_noms = {
  img:'lieux/crypte_silence', titre:'La salle des noms',
  entree:S => J().gagneXp(20),
  texte:(S, T) => T.P(`Des milliers de noms. Vous en lisez un, et il s'efface. Vous en lisez un autre, et il s'efface aussi. Comme si le mur ne supportait pas d'être lu.`,
    `Puis vous trouvez un nom qui ne s'efface pas. Il est gravé plus profond que les autres, d'une main qui tremblait : <i>Ilvaine</i>.`),
  choix:[{l:'Continuer', plateau:true}]
};
SC.cs_etoile = {
  img:'lieux/crypte_silence', titre:'L\'étoile tombée',
  entree:S => { S.drap.fer_etoile = true; M().demarrer('q_brann'); },
  texte:(S, T) => T.P(`Au fond du cratère, une pierre noire, lourde comme une enclume, qui brille comme du métal poli. Du fer tombé du ciel. Du fer-étoile.`,
    dans(S, 'brann') ? T.dit('Brann', `Par la barbe de mon père. Du fer-étoile. Mon grand-père en a touché une fois. Il disait qu'il chantait plus juste que tous les autres. Je le forgerai moi-même. Pas ici : à une vraie forge.`) : ''),
  choix:[{l:'Prendre le fer-étoile', plateau:true}]
};
SC.cs_muet = {
  decor:'lieux/crypte_silence',
  img:'ennemis/muet', titre:'Le Muet',
  texte:(S, T) => T.P(`Une silhouette assise au centre de la salle, grande comme deux hommes, drapée de gris. Sa bouche est cousue de fil d'argent. Elle lève une main vers vous, lentement, et tout bruit disparaît.`),
  choix:[{l:'Combattre', fort:true, combat:'muet', victoire:'cs_muet_vaincu'}, {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}]
};
SC.cs_muet_vaincu = {
  img:'lieux/crypte_silence', titre:'La chambre du Silence',
  entree:S => { S.drap.muet_vaincu = true; J().plateauFait('B'); J().ajouteCodex('aldwen_silence'); M().terminer('chants', 150); S.inv.ecaille += 2; window.Compagnons.donner('plume_vent'); },
  texte:(S, T) => T.P(`Le fil d'argent se rompt. Le Muet ouvre la bouche, et ce qui en sort n'est pas un cri : ce sont des noms. Des milliers de noms, qui remplissent la crypte, et remontent l'escalier vers le ciel.`,
    `Quand le dernier nom s'est envolé, il ne reste qu'une robe grise vide, deux fragments d'écaille, et une plume qui ne retombe jamais tout à fait.`, T.note('+2 fragments d\'écaille.')),
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   LE COL DES CORBEAUX
   ========================================================== */
SC.col = {
  img:'lieux/col_corbeaux', titre:'Le Col des Corbeaux',
  entree:S => { S.drap.col_vu = true; },
  texte:(S, T) => T.P(
    `Une route étroite entre deux montagnes, un relais de pierre, et plus haut, accroché à la falaise, un vieux fort de la Garde d'Orvane. Des corbeaux tournent au-dessus. Des vrais, et des autres.`,
    S.drap.garance_vaincue || S.drap.garance_partie ? `Le drapeau noir des déserteurs ne flotte plus sur le fort.` : `Un drapeau noir flotte sur le fort. Les caravanes paient leur passage aux déserteurs, sans protester.`
  ),
  choix:[
    {l:'Le Relais du Col', va:'col_relais'},
    {l:'Monter jusqu\'au Fort des Corbeaux', va:'col_fort'},
    ecouter('col'),
    carte
  ]
};
SC.col_relais = {
  decor:'lieux/col_corbeaux',
  img:'portraits/hugues', titre:'Le Relais du Col',
  texte:(S, T) => T.P(`Une salle basse, un feu de bûches, des muletiers qui jouent aux cartes. Hugues, l'aubergiste, a une jambe de bois et une mémoire de tous les visages.`,
    T.dit('Hugues', M().enCours(S, 'lettres') ? `Aubry ? Un garçon de Haute-Ferre, blond, poli. Il est chez les Corbeaux, au fort. Il descend parfois acheter du papier. Il écrit beaucoup, ce garçon.` : `Les Corbeaux ne m'embêtent pas. Je les nourris, ils me protègent. C'est ce qu'on appelle un royaume, non ?`)),
  choix:[dormir(5, 'col_relais'), acheter('tonique', 12), acheterEq('medaille_garde', 45), {l:'Ressortir sur la route', va:'col'}]
};
SC.col_fort = {
  img:'lieux/fort_corbeaux', titre:'Le Fort des Corbeaux',
  texte:(S, T) => T.P(S.drap.garance_vaincue || S.drap.garance_partie ? `Le fort est ouvert. Quelques déserteurs traînent encore dans les couloirs, mais le cœur n'y est plus.` : `Le fort est gardé. Mais il y a une poterne, côté falaise, et le guetteur qui la surveille a l'air d'avoir trop bu.`, T.note('Un donjon. Ressortir prend une demi-journée.')),
  choix:[
    {l:'Se glisser par la poterne', si:S => !S.drap.fort_entre, test:['AGI', 12],
      ok:{texte:(S, T) => T.P(`Le guetteur ronfle. Vous passez à côté de lui sans un bruit.`), fx:S => { S.drap.fort_entre = true; }, retour:'col_fort'},
      ko:{texte:(S, T) => T.P(`Le guetteur se réveille et donne l'alerte. Deux déserteurs dévalent l'escalier.`), fx:S => { S.drap.fort_entre = true; }, retour:'col_fort_combat'}},
    {l:'Entrer dans le fort', si:S => !!S.drap.fort_entre, fx:S => J().entrerPlateau('fort_corbeaux'), va:null},
    {l:'Redescendre au Col', va:'col'}
  ]
};
SC.col_fort_combat = {img:'lieux/fort_corbeaux', titre:'L\'alerte', texte:(S, T) => T.P(`« Halte ! »`), choix:[{l:'Se battre', combat:'corbeaux2', victoire:'col_fort'}]};
SC.fc_aubry = {
  decor:'lieux/fort_corbeaux',
  img:'portraits/aubry', titre:'Le jeune soldat',
  entree:S => { M().demarrer('lettres'); },
  texte:(S, T) => T.P(
    `Un garçon blond, en uniforme d'Orvane dont on a arraché les insignes. Il joue aux dés tout seul, et brûle une lettre dans le brasero.`,
    T.dit('Aubry', `Vous n'êtes pas un Corbeau. Vous venez me ramener à Haute-Ferre pour me pendre ? Je suis déserteur. On m'a donné l'ordre de brûler un village. Je ne l'ai pas fait. Je suis monté ici avec la sergent Garance.`),
    T.dit('Aubry', `J'écris à ma mère. Je ne sais pas comment lui dire que je suis vivant et que je ne rentrerai pas. Alors je brûle les lettres.`)
  ),
  choix:[
    {l:'Le convaincre de rentrer voir sa mère', test:['CHA', 12],
      ok:{texte:(S, T) => T.P(`« Elle vend des cierges de deuil depuis cinquante ans, et elle en a allumé un pour toi tous les soirs. » Aubry baisse la tête. « Je rentrerai. Par les petits chemins. Dites-lui que j'arrive. »`), fx:S => { S.drap.aubry_fini = true; S.drap.aubry_rentre = true; window.Explo.marquerFait('Y'); }, retour:'plateau'},
      ko:{texte:(S, T) => T.P(`« Non. Je ne peux pas. » Il remet une lettre dans le brasero.`), retour:'fc_aubry'}},
    {l:'Prendre une de ses lettres pour la porter à sa mère', fx:S => { S.drap.aubry_fini = true; window.Explo.marquerFait('Y'); }, va:{texte:(S, T) => T.P(`Il hésite, puis vous tend une lettre qu'il n'a pas encore brûlée. « Ne lui dites pas où je suis. Dites-lui juste que je suis vivant. »`), retour:'plateau'}},
    {l:'Le laisser tranquille', plateau:true}
  ]
};
SC.fc_banniere = {
  img:'lieux/fort_corbeaux', titre:'La salle des trophées',
  entree:S => { S.drap.banniere_dorran = true; M().demarrer('q_dorran'); },
  texte:(S, T) => T.P(`Parmi les trophées, une bannière déchirée : un lys blanc sur fond gris, et en dessous, brodé au fil d'or, « Patrouille du Col — XIIe de la Garde ».`,
    dans(S, 'dorran') ? T.dit('Dorran', `Douze hommes. Ils m'ont envoyé chercher du renfort, ce soir-là. Quand je suis revenu, il ne restait que les corbeaux. Je n'ai jamais su où était passée la bannière.`) : ''),
  choix:S => dans(S, 'dorran') ? [{l:'Rendre la bannière à Dorran', fort:true, fx:S => M().eveiller('dorran'), va:{texte:(S, T) => T.P(`Dorran plie la bannière avec des gestes de soldat, très lentement. Puis il la noue à sa ceinture. « Ils viennent avec nous, maintenant. »`, T.note('Éveil de Dorran : Bannière de la Garde.')), retour:'plateau'}}]
    : [{l:'Prendre la bannière pour Dorran', plateau:true}]
};
SC.fc_garance = {
  decor:'lieux/fort_corbeaux',
  img:'ennemis/garance', titre:'Garance',
  texte:(S, T) => T.P(`Une femme aux cheveux ras, une cicatrice en travers de la bouche, les pieds sur la table des cartes. Elle ne se lève pas.`,
    T.dit('Garance', `Une Lame Grise. Le Concile se soucie enfin du Col ? Il a fallu qu'un roi meure. Je tiens ce passage parce que personne d'autre ne le tient. Les caravanes paient moins cher que sous la Garde, et personne ne brûle de villages. Alors, dites-moi : qu'est-ce que vous voulez ?`)),
  choix:[
    {l:'La convaincre de quitter le Col et de rendre ce qu\'elle a volé', test:['CHA', 15],
      ok:{texte:(S, T) => T.P(`Garance vous écoute jusqu'au bout. Puis elle retire ses pieds de la table. « Quand les armées marcheront, le Col sera le premier endroit qu'elles écraseront. Vous avez raison. Je pars vers le sud avec ceux qui veulent. » Elle vous lance un anneau. « Pour le dérangement. »`), fx:S => { S.drap.garance_partie = true; S.drap.garance_vaincue = true; J().plateauFait('B'); J().gagneXp(110); window.Compagnons.donner('anneau_corbeau'); }, retour:'plateau'},
      ko:{texte:(S, T) => T.P(`Garance éclate de rire et dégaine. « Belle tentative. »`), retour:'fc_garance_combat'}},
    {l:'Combattre Garance', fort:true, combat:'garance', victoire:'fc_garance_vaincue'},
    {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}
  ]
};
SC.fc_garance_combat = {decor:'lieux/fort_corbeaux', img:'ennemis/garance', titre:'Garance', texte:(S, T) => T.P(`Ses derniers fidèles se lèvent autour d'elle.`), choix:[{l:'Combattre', combat:'garance', victoire:'fc_garance_vaincue'}]};
SC.fc_garance_vaincue = {
  img:'lieux/fort_corbeaux', titre:'La grande salle',
  entree:S => { S.drap.garance_vaincue = true; J().plateauFait('B'); window.Compagnons.donner('anneau_corbeau'); window.Compagnons.donner('epee_corbeau'); },
  texte:(S, T) => T.P(`Garance tombe à genoux, désarmée. « Va. Prends ce que tu veux. Le Col est à toi. » Elle s'en va en boitant, suivie de ceux qui restent. Sur la table, elle a laissé son anneau et son épée.`),
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   LES MINES DE GRISEMINE
   ========================================================== */
SC.grisemine = {
  img:'lieux/grisemine', titre:'Les Mines de Grisemine',
  entree:S => { S.drap.grisemine_vue = true; },
  texte:(S, T) => T.P(
    `Un carreau de mine au pied des volcans : des chevalements de bois, des wagonnets renversés, et des mineurs assis par terre, bras croisés, devant l'entrée des galeries.`,
    S.drap.qf_greve ? `On entend de nouveau les pioches, en bas. Les mineurs vous saluent en passant.` : `Une pancarte peinte à la main : <i>« Grève. Descendez vous-mêmes. »</i>`
  ),
  choix:[
    {l:'La contremaîtresse Dagna', va:'gr_dagna'},
    {l:'La forge du carreau', va:'gr_forge'},
    {l:'Descendre dans les galeries', si:S => !!S.drap.q_greve, va:'gr_galeries'},
    ecouter('grisemine'),
    carte
  ]
};
SC.gr_dagna = {
  decor:'lieux/grisemine',
  img:'portraits/dagna', titre:'Dagna',
  entree:S => { M().demarrer('greve'); },
  texte:(S, T) => T.P(
    `Une femme trapue aux bras couverts de brûlures anciennes, un casque de cuir sur la tête.`,
    T.dit('Dagna', S.drap.qf_greve ? `Mes garçons ont repris. La Compagnie dit merci. Moi, je dis : la prochaine fois qu'il y a une bête dans ma mine, je vous écris.`
      : S.drap.vouivre_vaincue ? `Morte ? Vraiment morte ? Montrez-moi vos mains. Brûlées. Bon. Je vous crois.`
      : `Galerie sept. Il y a quelque chose, en bas, qui vit dans la roche chaude et qui a mangé Tomas. La Compagnie de Varkhal dit que c'est une excuse pour ne pas travailler. Si vous descendez et que vous remontez, je vous croirai. Eux aussi, peut-être.`)
  ),
  choix:[
    {l:'Annoncer que la galerie sept est libre', fort:true, si:S => S.drap.vouivre_vaincue && !S.drap.qf_greve, fx:S => { M().terminer('greve', 110); J().argent(70); S.inv.ecaille++; window.Compagnons.donner('dent_scorie'); }, va:{texte:(S, T) => T.P(`Dagna monte sur un wagonnet et l'annonce à tout le carreau. Les mineurs se lèvent, ramassent leurs pioches, et descendent en chantant. Elle vous donne soixante-dix couronnes de la caisse de grève, un fragment d'écaille trouvé il y a des années, et une dent de lave refroidie, « pour la chance ».`)}},
    {l:'Retourner sur le carreau', va:'grisemine'}
  ]
};
SC.gr_forge = {
  img:'lieux/grisemine', titre:'La forge du carreau',
  texte:(S, T) => T.P(`Une forge de mine, simple et puissante. Le forgeron répare des pioches en sifflant. Il vend aussi ce qu'il fabrique quand il s'ennuie.`,
    dans(S, 'brann') && S.drap.fer_etoile && !S.drap.eveil_brann ? T.dit('Brann', `Cette forge-là fera l'affaire. Prête-la-moi une nuit, l'ami. Je te laisse les copeaux.`) : ''),
  choix:[
    {l:'Laisser Brann forger le fer-étoile (une demi-journée)', fort:true, si:S => dans(S, 'brann') && S.drap.fer_etoile && !S.drap.eveil_brann, fx:S => { J().avancer(1); M().eveiller('brann', 'marteau_etoile'); },
      va:{texte:(S, T) => T.P(`Toute la nuit, le carreau résonne. Les mineurs se relaient pour regarder. Au matin, Brann sort de la forge avec un marteau qui brille comme une nuit d'été.`, T.dit('Brann', `Il est pour Kell. Quand il sera prêt. En attendant, c'est moi qui le porte.`), T.note('Éveil de Brann : Frappe de l\'étoile. Le Marteau en fer-étoile est dans votre sac.'))}},
    acheterEq('griffes_obsidienne', 45),
    acheterEq('marteau_grisemine', 50),
    acheterEq('dent_scorie', 30),
    acheter('onguent', 10),
    {l:'Retourner sur le carreau', va:'grisemine'}
  ]
};
SC.gr_galeries = {
  img:'lieux/galeries_grisemine', titre:'Les galeries',
  texte:(S, T) => T.P(`La cage de descente grince. En bas, la chaleur monte, et une odeur de pierre brûlée.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('galeries'), va:null}, {l:'Retourner sur le carreau', va:'grisemine'}]
};
SC.gg_galerie7 = {
  img:'lieux/galeries_grisemine', titre:'La galerie sept',
  texte:(S, T) => T.P(`Des pioches, des lampes, une gamelle encore pleine. Et sur la paroi, une traînée de cendre longue comme dix hommes, qui s'enfonce vers le bas.`, dans(S, 'braise') ? `<i>Braise renifle la cendre, et gronde. C'est la première fois que vous l'entendez gronder.</i>` : ''),
  choix:[{l:'Continuer', plateau:true}]
};
SC.gg_vouivre = {
  decor:'lieux/galeries_grisemine',
  img:'ennemis/vouivre', titre:'La Vouivre de cendre',
  texte:(S, T) => T.P(`Une rivière de lave, et dedans, quelque chose qui se déroule : un serpent de cendre et de braise, long comme la caverne, avec une tête de dragon sans ailes. Il vous regarde, et ses yeux sont tristes.`,
    dans(S, 'braise') ? `<i>Braise se cache derrière vous. Puis elle sort, et crache une toute petite flamme vers la Vouivre. La Vouivre la regarde, étonnée.</i>` : ''),
  choix:[{l:'Combattre', fort:true, combat:'vouivre', victoire:'gg_vouivre_vaincue'}, {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}]
};
SC.gg_vouivre_vaincue = {
  img:'lieux/galeries_grisemine', titre:'La grande caverne',
  entree:S => { S.drap.vouivre_vaincue = true; J().plateauFait('B'); },
  texte:(S, T) => T.P(`La Vouivre retombe dans la lave et s'y dissout, comme du sucre dans le thé. Au fond de la caverne, un nid de pierre chaude, et des coquilles vides.`, `Ce n'était peut-être pas un monstre. C'était peut-être une mère, comme la Dame.`),
  choix:[{l:'Continuer', fx:S => J().argent(30), plateau:true}]
};

/* ==========================================================
   LES ÉGOUTS DE HAUTE-FERRE
   ========================================================== */
SC.egouts = {
  img:'lieux/egouts', titre:'Les égouts de Haute-Ferre',
  texte:(S, T) => T.P(`Une grille au bout d'une impasse des ruelles basses. Un escalier glissant descend vers l'odeur et le bruit de l'eau.`, T.note('Un donjon. Remonter prend une demi-journée.')),
  choix:[{l:'Descendre', fx:S => J().entrerPlateau('egouts'), va:null}, {l:'Revenir dans la ville', carte:true}]
};
SC.eg_roi = {
  decor:'lieux/egouts',
  img:'ennemis/roi_rats', titre:'Le Roi des Rats',
  texte:(S, T) => T.P(`Sur un tas d'ordures, un rat énorme, la fourrure grise collée de crasse, une couronne de fer rouillé autour du cou. Autour de lui, les ordures bougent : ce sont des rats, des centaines.`),
  choix:[{l:'Combattre', fort:true, combat:'roi_rats', victoire:'eg_roi_vaincu'}, {l:'Reculer', fx:S => { const P = S.plateaux[S.explo.id]; if (P) P.combat = null; }, plateau:true}]
};
SC.eg_roi_vaincu = {
  img:'lieux/egouts', titre:'Le trône d\'ordures',
  entree:S => { S.drap.roi_rats_vaincu = true; J().plateauFait('B'); M().demarrer('rats'); },
  texte:(S, T) => T.P(`Le Roi des Rats tombe. Ses sujets s'enfuient dans toutes les directions. Vous ramassez sa couronne de fer : le garde des ruelles voudra une preuve.`),
  choix:[{l:'Continuer', plateau:true}]
};

/* ==========================================================
   OBJETS DE QUÊTE TROUVÉS EN DONJON (scènes communes)
   ========================================================== */
const baseId = S => String((S.explo || {}).id || '').split('~')[0];
SC.m_braise = {
  img:'portraits/braise', titre:'Une braise vive',
  entree:S => { const k = baseId(S) === 'grottes_maree' ? 'grottes' : 'grisemine'; S.drap['braise_vive_' + k] = true; M().demarrer('q_braise'); },
  texte:(S, T) => T.P(`Une pierre rouge, qui pulse comme un cœur et qui ne refroidit pas quand on la prend. Une braise vive : un morceau de feu de dragon, tombé là il y a mille ans.`,
    dans(S, 'braise') ? `<i>Braise s'assoit devant vous, très droite, et regarde la pierre. Elle bave un peu.</i>` : ''),
  choix:S => {
    const n = ['grottes','grisemine','varkhal'].filter(k => S.drap['braise_vive_' + k]).length;
    return dans(S, 'braise') && n >= 3 && !S.drap.eveil_braise ? [{l:'Donner les trois braises vives à Braise', fort:true, fx:S => M().eveiller('braise', 'coeur_volcan'), va:{texte:texteEveilBraise, retour:'plateau'}}]
      : [{l:'Garder la braise vive', plateau:true}];
  }
};
function texteEveilBraise(S, T){ return T.P(`Braise avale les trois braises, une par une, avec des petits bruits de satisfaction. Puis elle se met à briller de l'intérieur. Quand la lumière s'éteint, ses écailles sont plus sombres, et ses yeux ont la couleur de la lave.`, T.note('Éveil de Braise : Souffle ancestral. Un Cœur de volcan est dans votre sac.')); }
SC.m_page = {
  img:'portraits/neris', titre:'Une page arrachée',
  entree:S => { const i = baseId(S) === 'egouts' ? 1 : 3; S.drap['page_neris_' + i] = true; M().demarrer('q_neris'); },
  texte:(S, T) => T.P(`Une page de registre, arrachée proprement. En tête, le sceau des archives interdites d'Orvane. Une liste de livres empruntés, de dates, et une signature qui revient à chaque ligne : <i>A. IX</i>.`,
    dans(S, 'neris') ? T.dit('Néris', `C'est mon registre. Celui que j'ai tenu pendant vingt ans. Quelqu'un a arraché les pages du dernier mois. Pas pour les vendre : pour qu'on ne les lise pas.`) : ''),
  choix:S => {
    const n = [1, 2, 3].filter(i => S.drap['page_neris_' + i]).length;
    return dans(S, 'neris') && n >= 3 && !S.drap.eveil_neris ? [{l:'Rendre les trois pages à Néris', fort:true, fx:S => { M().eveiller('neris', 'index_aldwen'); J().ajouteCodex('registre_aldric'); }, va:{texte:texteEveilNeris, retour:'plateau'}}]
      : [{l:'Garder la page', plateau:true}];
  }
};
function texteEveilNeris(S, T){ return T.P(`Néris remet les pages dans l'ordre. Elle lit. Elle relit. Puis elle pose la main sur le registre.`, T.dit('Néris', `Le roi a emprunté trois livres le dernier mois. Sur le sang des dragons. Sur les couronnes. Et sur la façon de tuer un dragon qui dort. Je les lui ai donnés moi-même. Je ne les avais pas lus.`), T.note('Éveil de Néris : Mémoire vive. L\'Index d\'Aldwen est dans votre sac. Codex : le registre des archives interdites.')); }

/* ==========================================================
   CHOIX AJOUTÉS AUX LIEUX EXISTANTS
   ========================================================== */
// Lysandre : le chant des Saules, la lanterne de sève
extra('lysandre', S => [
  {l:'Demander à la druide des passerelles de vous apprendre le chant des Saules', si:S => !!S.drap.q_chants && !S.drap.chant_saules, fx:S => { S.drap.chant_saules = true; }, va:{texte:(S, T) => T.P(`La druide sourit. « Les grands ne veulent jamais l'apprendre. » Elle vous le chante trois fois, en battant la mesure sur la passerelle avec son talon.`, T.note('Vous connaissez le chant des Saules.'))}},
  {l:'Acheter une lanterne de sève au marchand de lanternes', prix:15, si:S => !S.drap.lanterne_seve, fx:S => { S.drap.lanterne_seve = true; }, va:{texte:(S, T) => T.P(T.dit('Le marchand', `Elle se souvient de la lumière. Et de son chemin. Dans la brume, laissez-la vous guider.`))}}
]);
// Sylve : l'herbe-à-brume de Mère Ortie
extra('f_ortie', S => [
  {l:'Demander de l\'herbe-à-brume (pour les marais)', si:S => !S.drap.herbe_brume && (S.drap.vase_vue || S.drap.q_noyee), fx:S => { S.drap.herbe_brume = true; }, va:{texte:(S, T) => T.P(T.dit('Mère Ortie', `Pour Vase ? Ma sœur vit encore, dans sa vase ? Tiens. Ça pue, ça brûle mal, et ça ouvre la brume. Comme elle.`))}}
]);
// Varkhal : Hesta, l'hymne de la forge, Rask et la braise vive
extra('s_forge', S => [
  {l:'Parler à Maîtresse Hesta de l\'acier qui chante', si:S => !S.drap.q_hesta, fx:S => M().demarrer('hesta'), va:{texte:(S, T) => T.P(T.dit('Hesta', `Le fer ne chante plus. Mais il existe un minerai qui chante encore : dans les grottes sous Port-Senheir, là où la mer le lave. Rapporte-m'en. Et de l'eau du Gué-aux-Saules, puisée par un passeur : elle a vu passer tout le monde, elle trempe juste. Je te forgerai quelque chose qui chante.`))}},
  {l:'Donner à Hesta le minerai et l\'eau du Gué', fort:true, si:S => S.drap.minerai_chantant && S.drap.eau_gue && !S.drap.qf_hesta, va:'s_hesta_forge'},
  {l:'Écouter les apprentis chanter l\'hymne de la forge', si:S => !!S.drap.q_chants && !S.drap.chant_forge, fx:S => { S.drap.chant_forge = true; }, va:{texte:(S, T) => T.P(`Les apprentis chantent en frappant, chaque coup de marteau sur un temps. Au bout d'une heure, vous frappez la mesure avec eux.`, T.note('Vous connaissez l\'hymne de la forge.'))}}
]);
SC.s_hesta_forge = {
  img:'lieux/grande_forge', titre:'Ce que forge Hesta',
  texte:(S, T) => T.P(`Hesta trempe le minerai bleu dans l'eau du Gué. La vapeur chante, une seule note, pure. Elle sourit pour la première fois depuis que vous la connaissez.`, T.dit('Hesta', `Choisis. Je n'en ferai qu'une.`)),
  choix:[
    {l:'Une épée pour Dorran (Épée des Corbeaux, version chantante)', fx:S => { window.Compagnons.donner('epee_garde'); window.Compagnons.donner('epee_corbeau'); M().terminer('hesta', 100); }, va:'s_forge'},
    {l:'Un cœur de volcan pour Braise', fx:S => { window.Compagnons.donner('coeur_volcan'); M().terminer('hesta', 100); }, va:'s_forge'},
    {l:'Une plume de fer pour Néris, et une crosse de frêne pour Odo', fx:S => { window.Compagnons.donner('plume_fer'); window.Compagnons.donner('crosse_frene'); M().terminer('hesta', 100); }, va:'s_forge'}
  ]
};
extra('s_marche', S => [
  {l:'Livrer la caisse de Maëlle à Rask', si:S => S.drap.caisse && !S.drap.caisse_livree && !S.drap.caisse_gardee, va:'s_rask'},
  {l:'Acheter à la marchande l\'écaille « tiède » (une braise vive)', prix:60, si:S => !S.drap.braise_vive_varkhal && (S.drap.q_q_braise || (S.equipe || []).includes('braise')), fx:S => { S.drap.braise_vive_varkhal = true; M().demarrer('q_braise'); },
    va:{texte:(S, T) => T.P(T.dit('La marchande', `Celle-là, je ne la vendais pas. Mais pour soixante couronnes, je la vends. Elle est tiède depuis vingt ans. Ce n'est pas une écaille, hein ? Je m'en doutais.`))}}
]);
SC.s_rask = {
  img:'lieux/marche_cendres', titre:'Rask',
  texte:(S, T) => T.P(`Un homme en robe rouge, mal rasé, attend derrière un étal vide. Quand il voit la caisse, ses yeux brillent.`, T.dit('Rask', `Enfin. Donnez. Et ne posez pas de questions.`)),
  choix:S => (S.drap.caisse_livree || S.drap.caisse_gardee) ? [{l:'Retourner dans le marché', va:'s_marche'}] : [
    {l:'Lui donner la caisse', fx:S => { S.drap.caisse_livree = true; }, va:{texte:(S, T) => T.P(`Rask prend la caisse et disparaît dans la foule. Maëlle le saura avant vous.`), retour:'s_marche'}},
    {l:'Ouvrir la caisse d\'abord', va:'s_rask_ouvre'},
    {l:'Partir', va:'s_marche'}
  ]
};
SC.s_rask_ouvre = {
  img:'lieux/marche_cendres', titre:'La caisse',
  texte:(S, T) => T.P(`Vous faites sauter le sceau. Dans la paille, des morceaux de coquille épais comme des tuiles, bleutés, tièdes. Des coquilles d'œufs de dragon.`, T.dit('Rask', `Vous n'auriez pas dû. Le Culte paie cher pour ça. Il en a besoin pour ses couronnes. Donnez-moi ça.`)),
  choix:S => (S.drap.caisse_livree || S.drap.caisse_gardee) ? [{l:'Retourner dans le marché', va:'s_marche'}] : [
    {l:'Les lui donner quand même', fx:S => { S.drap.caisse_livree = true; }, va:{texte:(S, T) => T.P(`Rask referme la caisse en vous fusillant du regard.`), retour:'s_marche'}},
    {l:'Garder les coquilles (+2 fragments d\'écaille)', fort:true, fx:S => { S.drap.caisse_gardee = true; S.inv.ecaille += 2; J().reputation('sombrecime', -1); }, va:{texte:(S, T) => T.P(`Rask siffle. Deux gardes de la Braise se retournent, puis haussent les épaules : la foule est trop dense pour une bagarre. Rask crache par terre et s'en va.`), retour:'s_marche'}}
  ]
};
// Haute-Ferre : les lettres du chevalier, la prime du Roi des Rats
extra('o_ruelle', S => [
  {l:'Demander à la vendeuse de cierges des nouvelles de son fils', si:S => !S.drap.q_lettres, fx:S => M().demarrer('lettres'), va:{texte:(S, T) => T.P(T.dit('La vendeuse de cierges', `Aubry. Il est parti avec la Garde vers la frontière, il y a deux ans. Sa dernière lettre venait du Col des Corbeaux. Depuis, rien. J'allume un cierge pour lui tous les soirs. Je n'ose pas en allumer un de deuil.`))}},
  {l:'Donner à la vendeuse de cierges des nouvelles d\'Aubry', fort:true, si:S => S.drap.aubry_fini && !S.drap.qf_lettres, fx:S => { M().terminer('lettres', 90); window.Compagnons.donner('broche_lys'); }, va:{texte:(S, T) => T.P(S.drap.aubry_rentre ? `Vous lui dites qu'il arrive, par les petits chemins. Elle s'assoit sur sa chaise, très lentement, et éteint le cierge qu'elle venait d'allumer.` : `Vous lui donnez la lettre. Elle la lit trois fois, la plie, et la glisse dans son corsage.`, T.dit('La vendeuse de cierges', `Il est vivant. C'est tout ce qui compte. Prenez ça : c'était à son père. Il était de la Garde, lui aussi.`))}},
  {l:'Lire l\'affiche de prime clouée au mur', si:S => !S.drap.egouts_connus, fx:S => { S.drap.egouts_connus = true; M().demarrer('rats'); }, va:{texte:(S, T) => T.P(`<i>« PRIME : 50 couronnes pour la tête du Roi des Rats, qui règne dans les égouts sous les ruelles basses. S'adresser au garde de faction. »</i>`, T.note('Les égouts apparaissent sur le plan de Haute-Ferre.'))}},
  {l:'Réclamer la prime du Roi des Rats', fort:true, si:S => S.drap.roi_rats_vaincu && !S.drap.qf_rats, fx:S => { M().terminer('rats', 60); J().argent(50); }, va:{texte:(S, T) => T.P(T.dit('Le garde', `La couronne du Roi des Rats ! Eh bien. Cinquante couronnes, et ma gratitude. Ma femme dit que les rats rentrent même dans le pain, maintenant.`))}}
]);

/* ==========================================================
   LES COMPAGNONS PARLENT AU COIN DU FEU
   ========================================================== */
const PAROLES = {
  dorran: {debut:`Dorran regarde le feu longtemps. « Il y a douze ans, j'ai perdu ma patrouille au Col des Corbeaux. Douze hommes. On ne m'a jamais rendu leur bannière. Si un jour on passe par là… » Il n'achève pas.`, item:'banniere_dorran', l:'Rendre sa bannière à Dorran'},
  neris:  {debut:`Néris nettoie ses lunettes trois fois. « Quelqu'un a arraché trois pages de mon registre, aux archives. Le mois avant la mort du roi. Une a été vendue à un collectionneur de Port-Senheir, j'en suis sûre. Les autres… dans les égouts de la ville, peut-être, où les voleurs cachent tout. Et Brumecombe avait une copie. »`, item:null, l:'Rendre les trois pages à Néris'},
  odo:    {debut:`Odo mange en silence, ce qui est inquiétant. « J'avais un maître, avant le temple. Frère Évrard. Il est parti un jour vers les ruines de l'Aube Perdue, au nord-ouest. On m'a dit qu'il était mort. Je n'y crois pas. Les gens comme lui ne meurent pas, ils vont juste plus loin. »`, item:null, l:null},
  lysa:   {debut:`Lysa taille une flèche sans la regarder. « Ma mère s'appelait Ilda. Elle est partie tuer la Dame des Noyés, dans les marais du sud, quand j'avais douze ans. On n'a jamais retrouvé son arc. Je voudrais l'avoir. Juste l'arc. »`, item:'arc_ombrefeuille', l:'Donner l\'arc d\'Ilda à Lysa'},
  brann:  {debut:`Brann fait tourner sa chope. « Mon fils Kell aura bientôt l'âge de son premier marteau. Je voudrais le lui forger dans du fer-étoile. Du fer tombé du ciel. On dit qu'il en reste sous les Pierres d'Aldwen, près de la Sylve. Je sais, c'est loin. Mais un premier marteau, c'est pour la vie. »`, item:'fer_etoile', l:null},
  braise: {debut:`Braise se roule en boule près du feu, puis se relève, puis se recouche. Elle a l'air d'avoir froid de l'intérieur. Odo, Néris ou n'importe quel vieux livre vous le diraient : un dragonnet a besoin de braises vives pour grandir. Il en existe encore, dit-on : dans une source chaude sous Port-Senheir, dans le filon des mines de Grisemine, et chez une marchande d'écailles de Varkhal.`, item:null, l:'Donner les trois braises vives à Braise'}
};
function pretPourEveil(S, k){
  if (S.drap['eveil_' + k]) return false;
  if (k === 'neris') return [1, 2, 3].every(i => S.drap['page_neris_' + i]);
  if (k === 'braise') return ['grottes','grisemine','varkhal'].every(x => S.drap['braise_vive_' + x]);
  const it = PAROLES[k].item; return !!(it && S.drap[it]);
}
function feuDeCamp(S){
  const ch = [];
  (S.equipe || []).filter(k => PAROLES[k]).forEach(k => {
    const q = QUETE_ALLIE[k];
    if (!S.drap['q_' + q]) ch.push({l:`Discuter avec ${nomA(k)} au coin du feu`, fx:S => M().demarrer(q), va:{texte:(S, T) => T.P(PAROLES[k].debut)}});
    else if (pretPourEveil(S, k) && PAROLES[k].l) ch.push({l:PAROLES[k].l, fort:true, fx:S => {
      if (k === 'neris'){ M().eveiller('neris', 'index_aldwen'); J().ajouteCodex('registre_aldric'); }
      else if (k === 'braise') M().eveiller('braise', 'coeur_volcan');
      else if (k === 'lysa') M().eveiller('lysa', 'arc_ombrefeuille');
      else M().eveiller(k);
    }, va:{texte:(S, T) => k === 'neris' ? texteEveilNeris(S, T) : k === 'braise' ? texteEveilBraise(S, T) : T.P(k === 'dorran' ? `Dorran déplie la bannière sur ses genoux. Il compte les fils dorés, un par homme. « Ils viennent avec nous, maintenant. »` : `Lysa prend l'arc de sa mère. Elle tend la corde, et la corde chante. Elle ne dit rien. Elle n'a pas besoin.`, T.note(`Éveil de ${nomA(k)}.`))}});
  });
  return ch;
}
['gue_auberge','port_taverne','col_relais','o_taverne','y_auberge','s_scorie','bastion_retour','br_aubin'].forEach(sc => extra(sc, feuDeCamp));

/* ---------------- Éveiller un compagnon ---------------- */
function eveiller(k, objet){
  const S = J().S; if (S.drap['eveil_' + k]) return;
  S.drap['eveil_' + k] = true;
  if (objet && !window.Compagnons.possede(S, objet)) window.Compagnons.donner(objet);
  M().terminer(QUETE_ALLIE[k], 80);
  const t = D.TECHNIQUES[(D.ARBRES_ALLIES[k] || {}).eveil];
  J().toast(`<b>Éveil de ${nomA(k)} !</b> ${t ? `Nouvelle technique : ${t.n}.` : ''} PV +10, attaque +1, Souffle +3.`);
  if (S.allies[k]){ S.allies[k].pv = D.ALLIES[k].pvMax; S.allies[k].ps = D.ALLIES[k].psMax; }
}
const queteEveil = k => (D.QUETES[QUETE_ALLIE[k]] || {}).n;
Object.assign(window.Monde, {eveiller, queteEveil, arcOmbrefeuille: S => { S.drap.arc_ombrefeuille = true; }});
})();
