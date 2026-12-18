/* ==========================================================
   LE SERMENT DES CENDRES — le monde autour de l'enquête
   · Livres à collectionner (Carnet > Bibliothèque)
   · Ce que disent les habitants (choix « Écouter les gens »)
   · Bavardages des compagnons dans les donjons
   ========================================================== */
(function(){
'use strict';
const D = window.DONNEES = window.DONNEES || {};
const J = () => window.Jeu;
const etat = S => (S.lore = S.lore || {livres:{}, lus:{}, vu:{}, bav:{}, dernierBav:0});

/* =========================================================
   1. LES LIVRES
   Chaque page : un court texte. Une double page = deux pages.
   ========================================================= */
D.LIVRES = {
regle_lames: {t:'La Règle des Lames Grises', a:'Copie du novice, tour des Lames', ou:'Bastion d\'Équinoxe', pages:[
`<h4>Premier article</h4><p>La Lame Grise ne sert aucune couronne. Elle ne mange à aucune table plus d'une nuit. Elle ne prend femme ni mari dans un royaume plus que dans un autre.</p><p>Elle garde le Concile, et le Concile seulement. Si le Concile ment, elle le dit. Si le Concile tue, elle l'arrête.</p>`,
`<h4>De l'épée</h4><p>L'épée d'une Lame Grise est simple, grise et sans nom. On ne grave rien sur sa garde. Un nom sur une épée, c'est déjà une promesse faite à quelqu'un.</p><p>On ne tire pas l'épée pour une insulte, ni pour l'argent, ni pour la gloire. On la tire quand plus personne ne parle.</p>`,
`<h4>Du silence</h4><p>La Lame Grise écoute trois fois avant de parler une fois. Les trois royaumes la trouvent froide. C'est voulu.</p><p class="marge">Dans la marge, d'une écriture penchée : « Ossian, tu ronfles pendant la lecture de la Règle. » Et dessous, d'une autre main : « C'est faux. Je médite fort. »</p>`
]},
petite_histoire: {t:'Petite histoire des trois royaumes', a:'À l\'usage des écoles du Concile', ou:'Bastion d\'Équinoxe', pages:[
`<h4>Le temps des dragons</h4><p>Avant l'an zéro, les peuples vivaient dans la peur. Cinq dragons régnaient sur le ciel, et les hommes leur donnaient leur blé, leur fer et leurs enfants.</p><p>Trois héros se levèrent : Aldric le Blanc, Sylvaine aux Mille Feuilles et Thorgrûm Main-d'Or.</p>`,
`<h4>La Nuit du Serment</h4><p>Par une nuit sans lune, au bord du Puits des Ailes, les trois héros vainquirent les dragons. De leurs cœurs, ils firent trois couronnes qui ne refroidissent jamais.</p><p>Aldric fonda Orvane, Sylvaine fonda Ysmérie, Thorgrûm fonda Sombrecime. Et depuis, le blé pousse.</p>`,
`<h4>Questions pour l'élève</h4><p>1. Combien y avait-il de dragons ?<br>2. Pourquoi les couronnes sont-elles chaudes ?<br>3. Que doit-on aux trois héros ?</p><p class="marge">Réponse d'un élève, au crayon, à la question 3 : « Des excuses. » Le maître a corrigé : « Zéro. »</p>`
]},
batisseurs: {t:'Les Bâtisseurs du Bastion', a:'Maître d\'œuvre Hagen, an 612', ou:'les caves du Bastion', pages:[
`<p>On m'a demandé de construire une forteresse où trois rois pourraient entrer sans qu'aucun ne se sente plus petit. J'ai répondu qu'il fallait trois portes de même hauteur. Il m'a fallu onze ans pour que les trois rois l'acceptent, et trente pour qu'ils acceptent la largeur.</p>`,
`<p>En creusant les fondations, mes ouvriers ont trouvé des salles plus anciennes que tout. Des voûtes basses, des puits, et partout le même dessin gravé : une main ouverte, une flamme posée dans la paume.</p><p>Les prêtres ont dit de tout murer. J'ai muré. Mais j'ai gardé une clé.</p>`,
`<p>La nuit, mes hommes refusent de dormir dans les caves. Ils disent que la pierre est tiède. Ils disent qu'on y entend respirer.</p><p>Je crois que ce lieu était un sanctuaire avant d'être une forteresse. Je crois qu'on y priait quelqu'un qui n'était pas un dieu.</p>`
]},
almanach: {t:'Almanach des trois couronnes', a:'Chancellerie d\'Orvane', ou:'Haute-Ferre', pages:[
`<h4>Les fêtes de l'année</h4><p><b>La Fête des Braises</b>, au premier jour du printemps : on rallume tous les foyers à la flamme du palais.</p><p><b>La Moisson du Cœur</b>, à la fin de l'été : le roi pose la couronne sur la première gerbe.</p><p><b>La Nuit Longue</b>, en hiver : on veille jusqu'à l'aube, et l'on ne dit pas le nom des morts.</p>`,
`<h4>Les mois</h4><p>Givrelune, Fendeterre, Semailles, Fleurie, Haute-Herbe, Blondaison, Moisson, Vendange, Brumaire, Cendreuse, Longue-Nuit, Veille.</p><p>À Ysmérie, on compte les mois en lunes de feuilles. À Sombrecime, on ne les compte pas : on compte les coulées.</p>`,
`<h4>Note du chancelier</h4><p>Depuis vingt ans, la Moisson du Cœur avance d'une semaine chaque décennie : le blé mûrit plus tard. Les astrologues disent que le ciel change. Les paysans disent que la couronne refroidit.</p><p>Ne pas publier cette note.</p>`
]},
hymnes_aube: {t:'Hymnes du Temple de l\'Aube', a:'Recueil de chœur', ou:'Haute-Ferre', pages:[
`<h4>Hymne du premier rayon</h4><p>Lève-toi, Aube, sur la ville blanche,<br>Pose ta main sur le front des rois.<br>Ce que la nuit nous prend sans bruit,<br>Rends-le nous au matin, une fois.</p>`,
`<p>Le Temple de l'Aube enseigne que la lumière est une dame. Elle s'en est allée vers le sud il y a très longtemps, blessée, et revient chaque matin voir si on l'a pardonnée.</p><p class="marge">Une prêtresse a écrit à côté : « Pourquoi blessée ? Par qui ? Le Grand Prêtre ne répond pas. »</p>`
]},
ballades: {t:'Ballades d\'Ilian Corbeau', a:'Recueil non autorisé', ou:'Haute-Ferre', pages:[
`<h4>Le roi qui mangeait ses chevaux</h4><p>Il était un roi si prudent<br>Qu'il craignait la famine,<br>Il mangea d'abord son cheval blanc,<br>Puis le noir, puis la grise,<br>Et quand vint la guerre au printemps,<br>Il y alla à pied. Il y alla à pied.</p>`,
`<h4>Complainte du Bastion</h4><p>Trois portes, trois rois, trois fiertés,<br>Et un seul escalier pour tous :<br>On a mis cent ans à s'accorder<br>Sur qui monterait par-dessous.</p>`,
`<p class="marge">Note de l'auteur : « Toutes ces chansons sont fausses, sauf celles qui sont vraies. Si vous êtes roi et que vous vous reconnaissez, sachez que je parlais d'un autre roi. Il y en a tellement. »</p>`
]},
lettres_chevalier: {t:'Lettres d\'un chevalier à sa mère', a:'Messire Corwen, de la garde d\'Orvane', ou:'Haute-Ferre', pages:[
`<p>Mère, il fait froid à la frontière. Les vieux soldats disent qu'avant, il ne gelait jamais en Brumaire. On a dû brûler les palissades pour se chauffer. Ne dites pas à père que j'ai vendu ses gants. Je vous embrasse. Corwen.</p>`,
`<p>Mère, nous avons croisé des soldats de Sombrecime sur la route du Bastion. Ils nous ont offert à boire. Leur alcool brûle comme de la poudre. Leur sergent m'a dit que chez eux aussi, la couronne pâlit. Nous avons ri ensemble, puis on nous a ordonné de ne plus leur parler.</p>`,
`<p>Mère, on dit que le roi va descendre sous la ville. On dit qu'il va régler le froid pour toujours. Je ne sais pas ce que ça veut dire, mais les prêtres ont l'air heureux, et ça me fait peur. Gardez une bougie allumée pour moi pendant la Nuit Longue.</p>`
]},
aldric_chronique: {t:'Chronique d\'Aldric Ier (fragment)', a:'Écrite de sa main, cachée dans une niche', ou:'les Catacombes Royales', pages:[
`<p>Ils racontent déjà que nous étions des héros. Je les laisse dire. Si je disais la vérité, il n'y aurait pas de royaume, seulement trois traîtres et un trou dans le ciel.</p>`,
`<p>Ysgarath dort sous mes pieds. Je l'entends la nuit. Il ne m'en veut pas, et c'est pire. Chaque mois, on prend un peu de son sang pour la couronne. Juste un peu. Je me répète : juste un peu.</p>`,
`<p>Sylvaine ne chante plus. Thorgrûm boit. Moi, j'écris. À mes fils : ne tuez jamais le Veilleur. Saignez-le s'il le faut, mais ne le tuez jamais. Le jour où il mourra, plus personne ne se souviendra de rien, et nous serons punis de la seule façon qui compte.</p>`
]},
carnet_ilvaine: {t:'Carnet d\'Ilvaine', a:'Sentinelle du Puits', ou:'les Catacombes Royales', pages:[
`<p>Troisième jour de garde. Aldric m'a apporté du pain et des nouvelles des villages : la famine recule. Il dit que les dragons demandent trop. Je lui ai répondu que les dragons ne demandent rien : ce sont les prêtres qui demandent en leur nom.</p>`,
`<p>Sylvaine m'a appris une berceuse. Elle dit que les Cinq la lui ont apprise eux-mêmes, quand elle était petite. Je l'ai chantée à Ysgarath ce soir. Il a ouvert un œil, il a soufflé, et toute la vallée a senti l'odeur du pain chaud.</p>`,
`<p>Ils veulent leur parler, cette nuit. Seulement leur parler, ont-ils juré. Je vais leur ouvrir le passage. Je suis la gardienne : si je ne fais pas confiance à mes amis, à qui ferai-je confiance ?</p><p class="marge">La dernière page est arrachée.</p>`
]},
porte_cendre: {t:'Des Porte-Cendre et de leur lien', a:'Traité anonyme, bibliothèque interdite', ou:'les donjons', pages:[
`<p>Un Porte-Cendre n'est pas un dompteur. On ne monte pas un dragon : on partage sa vie. Ce que l'un oublie, l'autre s'en souvient. Ce que l'un tisse, l'autre le protège.</p>`,
`<p>Le lien laisse une marque. Toujours la main gauche, celle qui ne tient pas l'épée. Une cicatrice grise, en forme de flamme, qui chauffe quand le dragon rêve.</p><p>On dit que la marque saute des générations, et qu'elle revient quand le monde en a besoin.</p>`,
`<p>Ce que les Porte-Cendre jurent, la nuit du lien : « Je partage ma vie avec la tienne. Je me souviendrai pour toi, et tu tisseras pour moi. »</p><p class="marge">Quelqu'un a souligné « tisseras » trois fois.</p>`
]},
cercles: {t:'Les Sept Cercles de Lysandre', a:'Abrégé pour les apprentis druides', ou:'Lysandre', pages:[
`<p>Lysandre n'a pas de roi. Elle a sept Cercles, et chaque Cercle a un arbre. Le Cercle des Frênes soigne. Le Cercle des Ifs garde les morts. Le Cercle des Chênes juge. Le Cercle des Saules chante. Le Cercle des Houx fait la guerre, rarement. Le Cercle des Pins compte les étoiles.</p>`,
`<p>Le septième Cercle n'a pas d'arbre : c'est l'Arbre-Mémoire lui-même. On ne l'élit pas. On dit qu'il choisit, quand quelqu'un s'endort à ses racines et se réveille en se souvenant de choses qu'il n'a jamais vécues.</p>`,
`<p>Règle de la Sylve : on n'entre pas dans la forêt, on demande la permission. On pose la main sur un tronc, on dit son nom et ce qu'on cherche. Si les branches se taisent, on peut passer. Si elles murmurent, il vaut mieux revenir demain.</p>`
]},
herbier: {t:'Herbier de Mère Ortie', a:'Écrit de travers, taché de sève', ou:'la Sylve-aux-Murmures', pages:[
`<p><b>Ortie-lune.</b> Pousse au bord des ruisseaux, ne pique que la nuit. Bonne contre la fièvre, mauvaise contre les voisins.</p><p><b>Mousse de veille.</b> Mâchée, elle empêche de dormir trois jours. Le quatrième, on dort une semaine.</p>`,
`<p><b>Cendreuse.</b> Fleur grise, au cœur de la Sylve seulement. Sa sève tue sans douleur et grise les lèvres. On en mettait autrefois sur les lèvres des dragons morts, pour qu'ils partent sans souffrir.</p><p>Je n'en vends qu'avec une bonne raison. Je ne demande jamais la raison.</p>`,
`<p><b>Pain-des-loups.</b> Un champignon qui sent la viande. Les loups-terre en raffolent, ce qui fait de lui le meilleur ami ou le pire ennemi du voyageur, selon de quel côté on le jette.</p>`
]},
chansons_sylve: {t:'Chansons de la Sylve', a:'Chantées aux veillées de Lysandre', ou:'Lysandre', pages:[
`<h4>Pour entrer sous les arbres</h4><p>Vieux tronc, vieux tronc, je dis mon nom,<br>Je viens sans feu, je viens sans fer,<br>Laisse passer celui qui va,<br>Et garde-moi de l'hiver.</p>`,
`<h4>La berceuse des feuilles</h4><p>Dors, petite, la forêt veille,<br>Les racines tiennent la terre,<br>Les branches tiennent le ciel,<br>Et toi, tu tiens ta mère.</p><p class="marge">On dit qu'elle ressemble à une berceuse plus vieille, que plus personne ne chante en entier.</p>`
]},
recettes: {t:'Les recettes du Gland Fendu', a:'Tobbe, aubergiste', ou:'Lysandre', pages:[
`<p><b>Soupe aux trois champignons.</b> Prenez trois champignons. Si vous ne savez pas lesquels, demandez à Mère Ortie, ou demandez à votre famille de vous pardonner d'avance.</p><p><b>Cidre de Lysandre.</b> Des pommes, de la patience, et une chanson tous les matins au tonneau. Sans chanson, il tourne.</p>`,
`<p><b>Galette du voyageur.</b> Farine de gland, miel, noisettes. Elle se garde un mois. Elle se mange en une minute. Elle se digère en une semaine.</p><p class="marge">« Ne servez jamais de champignons à un druide du Cercle des Ifs. Ils vous diront de qui ils viennent. » — Tobbe</p>`
]},
tarifs_freres: {t:'Coutumes et tarifs des Frères du Chemin', a:'Tenu par Grisgueule', ou:'la Sylve-aux-Murmures', pages:[
`<p>Passage du gué : 2 couronnes. Passage du gué sans être volé : 5 couronnes. Passage du gué sans être volé et avec une chanson : 7 couronnes (la chanson est obligatoire).</p><p>Prêt d'argent : à rendre avant la lune. Après la lune, on rend l'argent et un doigt.</p>`,
`<p>Règle des Frères : on ne vole pas les druides, ni les enfants, ni les morts. Les druides parce que la forêt se venge, les enfants parce qu'on a été enfants, les morts parce qu'ils n'ont plus rien.</p><p class="marge">« Les Lames Grises : on ne les vole pas non plus. Elles n'ont jamais rien. » — G.</p>`
]},
manuel_forgeron: {t:'Manuel du jeune forgeron de Varkhal', a:'Guilde des Cent Enclumes', ou:'Varkhal', pages:[
`<p>Avant de frapper le premier fer, l'apprenti pose la main sur l'enclume et dit : « Pour Celui qui a montré le feu. » On ne dit pas son nom. On ne l'a jamais dit, même quand c'était permis.</p>`,
`<p>Le bon fer chante deux fois : quand il entre dans le feu, et quand il en sort. S'il chante une troisième fois, jette-le : il a gardé quelque chose dedans.</p><p>Le métal noir des mines profondes ne fond qu'aux braises du fond. Personne ne sait d'où viennent ces braises. On sait seulement qu'elles ne s'éteignent pas.</p>`,
`<p class="marge">Écrit au charbon, sur la dernière page : « Mon père disait que le premier forgeron avait des ailes. Le maître l'a battu pour ça. Mon père avait raison, je le sais, j'ai vu les os. » — K.</p>`
]},
journal_mineur: {t:'Journal d\'un Cendreux', a:'Tarn, mineur, écrit en cachette', ou:'Varkhal', pages:[
`<p>On dit que nous sommes nés de la cendre des dragons. C'est pour ça qu'on a la peau grise, et c'est pour ça qu'on nous enchaîne : parce qu'une cendre, ça ne se plaint pas.</p><p>Ma mère disait le contraire : la cendre, c'est ce qui reste quand tout le reste a brûlé. C'est ce qui tient.</p>`,
`<p>Aujourd'hui, la galerie sept s'est effondrée. Trois des nôtres dessous. Le contremaître a fait rouvrir la galerie avant de sortir les corps. Le minerai d'abord. Toujours le minerai d'abord.</p>`,
`<p>La nuit, au fond, on entend battre quelque chose. Les anciens disent que c'est le cœur de la montagne. Moi, je crois que c'est un cœur tout court. On a mis la main dessus, une fois, à travers la roche. Il était chaud, et il avait peur.</p>`
]},
catechisme_flamme: {t:'Petit catéchisme de la Flamme', a:'Église de la Flamme, Varkhal', ou:'Varkhal', pages:[
`<p><b>Qu'est-ce que la Flamme ?</b> La Flamme est ce qui ne s'éteint pas.</p><p><b>Où brûle-t-elle ?</b> Au sommet du temple, dans le cœur des couronnes, et dans le cœur des justes.</p><p><b>Que craint-elle ?</b> Rien. Sauf l'oubli.</p>`,
`<p><b>Qui étaient les dragons ?</b> Des bêtes que nos héros ont vaincues.</p><p class="marge">Une main a barré « bêtes » et écrit au-dessus : « dieux ». Une autre main a barré « dieux » et écrit : « amis ». Le livre a été confisqué, puis vendu au marché.</p>`,
`<p><b>Pourquoi le Hiérarque porte-t-il des brûlures ?</b> Parce qu'il tient la Flamme à mains nues. Celui qui tient la Flamme sans se brûler n'est pas un homme : c'est un Porte-Cendre, et il n'en existe plus.</p>`
]},
conte_feu: {t:'Comment le Forgeur donna le feu', a:'Conte pour les enfants de Varkhal', ou:'Varkhal', pages:[
`<p>Il y a très longtemps, les hommes avaient froid. Ils frappaient des pierres et mangeaient cru. Un grand dragon couleur de braise les regardait depuis la montagne. Il trouvait triste de voir des gens si petits avoir si froid.</p>`,
`<p>Alors il descendit et souffla doucement sur un tas de pierres. Les pierres rougirent, et il en coula du fer. « Voilà, dit le dragon. Avec ça, vous ferez des marmites, et des charrues, et des berceaux. »</p><p>Les hommes firent des marmites, et des charrues, et des berceaux. Puis ils firent des épées. Le dragon ne dit rien. Il retourna dans sa montagne. Fin.</p><p class="marge">« C'est triste, maman. » « Oui. Dors. »</p>`
]},
memoires_thorgrum: {t:'Les pinces dorées', a:'Mémoire de Thorgrûm Main-d\'Or (fragment)', ou:'la Forge Engloutie', pages:[
`<p>J'ai forgé les pinces en trois jours et trois nuits, dans la forge même de Korrath. Il me regardait faire. Il m'a demandé pour quoi c'était. J'ai répondu : « Pour soigner. » Il m'a cru. Il m'avait appris à faire le fer, pas à mentir.</p>`,
`<p>Quand j'ai arraché son cœur, il ne s'est pas débattu. La berceuse le tenait. Mais ses yeux se sont ouverts, juste un instant, et il a dit mon nom. Pas avec colère. Comme on appelle quelqu'un dans une foule.</p>`,
`<p>Depuis, le métal ne chante plus pour moi. Il entre dans le feu sans un bruit. Mes forgerons croient que c'est l'âge. Je les laisse croire. Je bois, et je fais des couronnes.</p>`
]},
temoignages_gris: {t:'Ce qu\'on oublie', a:'Témoignages recueillis par un moine, au bord des Terres Grises', ou:'les Terres Grises', pages:[
`<p>« Mon mari est parti chercher du bois. Je me souviens qu'il était grand. Je me souviens qu'il riait. Je ne me souviens plus de son visage. Je crois que je l'aimais. Est-ce qu'on peut aimer quelqu'un qu'on a oublié ? »</p>`,
`<p>« Le village d'à côté s'appelait… Il y avait un puits, et une fête en automne. Les gens y allaient. Personne n'y va plus. On ne sait pas pourquoi. Il n'y a plus de chemin. »</p>`,
`<p>Note du moine : le gris avance d'un pas d'homme par jour. Ce qu'il touche ne meurt pas : il cesse d'avoir existé. J'écris ces témoignages pour qu'il en reste quelque chose. Je ne me souviens plus de mon propre nom, mais je sais qu'il commence par un A.</p>`
]},
cinq_dragons: {t:'Bestiaire des Cinq', a:'Copie d\'un Gardien des Ailes', ou:'le Puits des Ailes', pages:[
`<p><b>Ysgarath le Veilleur</b>, le plus vieux. Il se souvient. Tant qu'il veille, ce qui a été ne peut pas être défait.</p><p><b>Velmira l'Aube</b>, la plus jeune. Elle renouvelle. Là où elle passe, le printemps revient plus tôt.</p>`,
`<p><b>Korrath le Forgeur.</b> Il transforme. Il a appris le fer aux hommes, et aux montagnes à garder leur feu.</p><p><b>Senheir la Marée.</b> Elle mouvait l'eau du monde : la pluie, les fleuves, la mer qui touchait autrefois les plaines d'Orvane.</p>`,
`<p><b>Aldwen le Silence.</b> Il gardait le passage des morts, pour qu'ils partent en paix et ne reviennent pas.</p><p>Ensemble, ils tissent le Souffle : un filet qui tient le monde et repousse ce qui vient d'en dessous. Un dragon seul ne peut pas tisser. Deux, à peine. Cinq, et le monde tient.</p>`
]},
gue_oubli: {t:'Le Gué de l\'Oubli', a:'Légende des Gardiens', ou:'le Puits des Ailes', pages:[
`<p>Aux portes du Puits coule une rivière blanche. On ne la traverse qu'en laissant quelque chose : un nom, un souvenir, un visage. La rivière ne prend pas ce qu'on lui donne au hasard : elle prend ce qu'on a de plus cher.</p>`,
`<p>Les Gardiens disaient : « Ne pleure pas ce que tu laisses au gué. Ce que tu oublies, un autre s'en souviendra. Et si personne ne s'en souvient, le Veilleur, lui, s'en souviendra. »</p><p class="marge">Écrit à côté, d'une main tremblante : « Et s'il n'y a plus de Veilleur ? »</p>`
]},
senheir: {t:'Le dernier marin de Senheir', a:'Récit transmis à Varkhal', ou:'les donjons', pages:[
`<p>Autrefois, la mer venait jusqu'aux falaises d'Orvane. Il y avait un port, et des marins qui chantaient Senheir avant de partir. La nuit du Serment, la mer s'est retirée d'un coup, comme une main qu'on lâche.</p>`,
`<p>Le dernier marin s'appelait Bran-de-Sel. Il a marché vers le sud en suivant l'eau qui s'en allait, pendant des jours. On ne l'a jamais revu. Les gens de Varkhal disent qu'il marche encore, et que le jour où la mer reviendra, il sera là pour la saluer.</p>`
]}
};

/* Où trouver chaque livre (indices dans la Bibliothèque) */
const INDICES = {
  regle_lames:'Dans la tour des Lames, au Bastion.', petite_histoire:'Dans la tour des Lames, au Bastion.', batisseurs:'Quelque part sous le Bastion.',
  almanach:'À la Chancellerie de Haute-Ferre.', hymnes_aube:'Au Temple de l\'Aube.', ballades:'Un barde le vendrait volontiers.', lettres_chevalier:'Une vieille femme des ruelles de Haute-Ferre.',
  aldric_chronique:'Sous Haute-Ferre, parmi les rois.', carnet_ilvaine:'Sous Haute-Ferre, parmi les rois.', porte_cendre:'Dans un donjon, peut-être.',
  cercles:'À Lysandre.', herbier:'Chez quelqu\'un qui connaît les plantes de la Sylve.', chansons_sylve:'Au marché des passerelles de Lysandre.', recettes:'Dans une auberge de Lysandre.',
  tarifs_freres:'Chez les Frères du Chemin.', manuel_forgeron:'À la Grande Forge de Varkhal.', journal_mineur:'Dans les mines de Varkhal.', catechisme_flamme:'Au Marché des Cendres.',
  conte_feu:'Dans une taverne de Varkhal.', memoires_thorgrum:'Dans la Forge Engloutie.', temoignages_gris:'Aux Terres Grises.', cinq_dragons:'Au Puits des Ailes.', gue_oubli:'Au Puits des Ailes.', senheir:'Dans un donjon, peut-être.'
};
// Livres cachés dans les donjons générés, selon le thème
D.LIVRES_DONJON = {cave:['batisseurs','porte_cendre'], crypte:['aldric_chronique','carnet_ilvaine','porte_cendre'], forge:['memoires_thorgrum','senheir','manuel_forgeron'], puits:['cinq_dragons','gue_oubli','temoignages_gris']};

function aLivre(S, id){ return !!etat(S).livres[id]; }
function donner(S, id, silencieux){
  const L = etat(S);
  if (!D.LIVRES[id]) return false;
  if (L.livres[id]){ if (!silencieux) J().toast(`Vous avez déjà « ${D.LIVRES[id].t} ». Vous le laissez à sa place.`); return false; }
  L.livres[id] = Date.now();
  const n = Object.keys(L.livres).length, tot = Object.keys(D.LIVRES).length;
  J().toast(`📖 Nouveau livre : <b>${D.LIVRES[id].t}</b> (${n} sur ${tot}). Carnet › Bibliothèque pour le lire.`);
  if (window.Sons) window.Sons.jouer('coffre');
  return true;
}

/* --- La Bibliothèque (onglet du Carnet) --- */
function bibliotheque(S){
  const L = etat(S), ids = Object.keys(D.LIVRES), n = ids.filter(k => L.livres[k]).length;
  return `<p class="note">${n} livre${n > 1 ? 's' : ''} sur ${ids.length}. Les livres racontent ce que l'histoire officielle a oublié. Le premier qu'on lit rapporte un peu d'expérience.</p>
    <div class="biblio">${ids.map(k => {
      const b = D.LIVRES[k];
      return L.livres[k]
        ? `<button class="tranche ${L.lus[k] ? 'lu' : 'neuf'}" onclick="Lore.lire('${k}')"><b>${b.t}</b><span>${b.a}</span>${L.lus[k] ? '' : '<i>non lu</i>'}</button>`
        : `<div class="tranche vide"><b>???</b><span>${INDICES[k] || ''}</span></div>`;
    }).join('')}</div>`;
}

/* --- Le lecteur : un vrai livre ouvert, deux pages à la fois --- */
let ouvert = null;
function lire(id, double){
  const S = J().S, b = D.LIVRES[id]; if (!b) return;
  const L = etat(S);
  if (!L.lus[id]){ L.lus[id] = 1; J().gagneXp(5); J().sauver(); }
  const nbDouble = Math.ceil((b.pages.length + 1) / 2);
  const d = Math.max(0, Math.min(nbDouble - 1, double || 0));
  ouvert = {id, d};
  // page 0 = page de titre, puis les pages du livre
  const toutes = [`<div class="titre-livre"><h3>${b.t}</h3><p><i>${b.a}</i></p><p class="orn">❦</p></div>`, ...b.pages];
  const g = toutes[d * 2] || '', dr = toutes[d * 2 + 1] || '';
  J().modale(`<div class="lecteur">
    <div class="livre-ouvert">
      <div class="page-g">${g}</div><div class="page-d">${dr}</div>
      <div class="folio g">${d * 2 || ''}</div><div class="folio d">${dr ? d * 2 + 1 : ''}</div>
    </div>
    <div class="choix lecteur-nav">
      <button onclick="Lore.lire('${id}', ${d - 1})" ${d === 0 ? 'disabled' : ''}>‹ Page précédente</button>
      <button onclick="Lore.ecouter()">Écouter</button>
      <button onclick="Lore.lire('${id}', ${d + 1})" ${d >= nbDouble - 1 ? 'disabled' : ''}>Page suivante ›</button>
      <button onclick="Jeu.carnet('biblio')">Retour à la bibliothèque</button>
    </div></div>`);
}
function ecouter(){
  const els = [...document.querySelectorAll('#modale .livre-ouvert p, #modale .livre-ouvert h4, #modale .titre-livre h3')];
  if (J().lireElements) J().lireElements(els);
}

/* =========================================================
   2. CE QUE DISENT LES HABITANTS
   ========================================================= */
D.HABITANTS = {
bastion: [
  {t:'Dans la cour', p:T => T.P(`Trois soldats, un de chaque royaume, jouent aux dés sur un tonneau. Ils ne se parlent pas, mais ils se passent la même gourde.`) + T.dit('Le soldat d\'Orvane', `Si demain on nous dit de nous battre, je te rends ta gourde avant.`) + T.dit('Le soldat de Sombrecime', `Garde-la. Je préfère que tu meures en ayant bu.`)},
  {t:'Le cuisinier du Bastion', p:T => T.P(`Un gros homme découpe des oignons en pleurant, sans qu'on sache si c'est à cause des oignons.`) + T.dit('Maître-queux Albe', `Trente ans que je fais trois menus pour chaque Concile. Un rôti pour Orvane, des champignons pour Ysmérie, du piment pour Sombrecime. Le roi Aldric mangeait des trois. C'était le seul.`)},
  {t:'Un novice des Lames', p:T => T.dit('Le novice', `C'est vrai que vous avez trouvé une épée dans un tombeau ? Maître Ossian dit qu'il ne faut pas poser de questions sur les épées. Il dit ça chaque fois qu'on lui pose une question.`) + T.P(`Il repart en courant avant que vous puissiez répondre.`)},
  {t:'La gardienne des portes', p:T => T.P(`Une vieille femme compte les passants à la porte d'Ysmérie, un bâton à encoches à la main.`) + T.dit('La gardienne', `Les trois portes ont la même hauteur, mais pas la même usure. Celle d'Orvane est la plus usée. Ils viennent plus souvent, et ils claquent plus fort.`)},
  {t:'Deux scribes', p:T => T.dit('Le premier scribe', `Il paraît que la couronne d'Orvane était froide, au banquet.`) + T.dit('Le second scribe', `Toutes les couronnes sont froides. Moi je dis que c'est le Bastion qui est mal chauffé.`) + T.P(`Ils rient, puis se taisent en vous voyant.`)}
],
haute_ferre: [
  {t:'Le boulanger', p:T => T.P(`Devant sa boutique, un boulanger tend des miches à une file de gens silencieux.`) + T.dit('Le boulanger', `Le pain a doublé depuis l'hiver. La farine vient de plus loin. Les champs d'à côté ne donnent plus, comme si la terre avait froid. Prenez, prenez, je vous fais crédit, la Lame. Un roi est mort, on peut bien faire crédit.`)},
  {t:'Les enfants des escaliers', p:T => T.P(`Des enfants jouent sur les marches. L'un fait le dragon, les bras écartés. Les autres le « saignent » avec des bâtons en chantant.`) + T.dit('Une fillette', `Un peu, un peu, juste un peu, et le roi n'a plus froid aux yeux !`) + T.P(`Une mère les rappelle sèchement. Ils ne savent pas d'où vient la comptine. Personne ne le sait.`)},
  {t:'La marchande de cierges', p:T => T.dit('La vieille femme', `Je vends des cierges de deuil depuis cinquante ans. D'habitude, quand un roi meurt, les gens pleurent. Cette fois, ils ont peur. Ce n'est pas pareil. On n'achète pas les mêmes cierges.`)},
  {t:'Deux gardes au coin de la rue', p:T => T.dit('Le premier garde', `On dit que les prêtres descendent sous le temple toutes les nuits.`) + T.dit('Le second garde', `On dit aussi que ta femme est fidèle. On dit beaucoup de choses.`) + T.P(`Le premier garde réfléchit un long moment.`)},
  {t:'Un ancien soldat, au Pendu Joyeux', p:T => T.P(`Un vieillard à une seule main vide sa chope en regardant le feu.`) + T.dit('Le vieux soldat', `J'ai fait trois guerres contre Sombrecime. On ne savait jamais pourquoi elles commençaient. On savait toujours pourquoi elles finissaient : l'hiver. Il n'y avait pas d'hiver comme ceux d'aujourd'hui, à l'époque.`)},
  {t:'Une servante du palais', p:T => T.dit('La servante', `La princesse ne mange plus. Elle passe ses nuits dans le bureau du roi. Elle lit les vieux livres de la crypte, ceux qu'on n'a pas le droit d'ouvrir. Je ne vous ai rien dit.`)}
],
lysandre: [
  {t:'Sur les passerelles', p:T => T.P(`Une druide du Cercle des Saules apprend une chanson à des enfants, assise au bord d'une passerelle, les jambes dans le vide.`) + T.dit('La druide', `Non, non. On ne chante pas « la forêt dort ». La forêt ne dort jamais. On chante « la forêt veille ». Encore une fois.`)},
  {t:'Deux archers', p:T => T.dit('Le premier archer', `Lysa est revenue avec une Lame Grise.`) + T.dit('Le second archer', `Lysa est bannie.`) + T.dit('Le premier archer', `Lysa fait toujours ce qu'elle veut. C'est pour ça qu'elle est bannie. Et c'est pour ça qu'on l'aime bien.`)},
  {t:'Le marchand de lanternes', p:T => T.P(`Un vieil homme remplit des lanternes vertes avec une poudre qui brille.`) + T.dit('Le marchand', `De la sève de l'Arbre-Mémoire, séchée. Elle éclaire, et elle se souvient de la lumière. Si on l'éteint, le lendemain, elle se rallume toute seule à l'heure où on l'avait allumée. Les gens d'en bas trouvent ça effrayant. Nous, on trouve ça poli.`)},
  {t:'Une mère inquiète', p:T => T.dit('La mère', `Mon fils veut entrer au Cercle des Frênes. Depuis l'incendie, je ne veux plus. Ces gens en rouge, ils ne venaient pas voler. Ils venaient faire mal aux arbres. Qui fait mal à un arbre ?`)},
  {t:'Au Gland Fendu', p:T => T.P(`Tobbe essuie son comptoir en écoutant un druide très saoul.`) + T.dit('Le druide', `Je vous dis que l'Arbre rêve. Je l'ai entendu. Il rêve de cinq grands oiseaux autour d'un trou.`) + T.dit('Tobbe', `Vous rêvez surtout de mon cidre, Maître Fengar. Rentrez.`)},
  {t:'Une vieille druide des Ifs', p:T => T.dit('La druide des Ifs', `Nous gardons les morts depuis mille ans. Ces derniers temps, certains morts ne viennent plus. On creuse, on chante, on attend. Rien. Comme si on les avait oubliés avant qu'ils arrivent.`)}
],
sylve: [
  {t:'Autour du feu des Frères', p:T => T.dit('Un Frère du Chemin', `Tu sais ce qui fait peur dans la Sylve ? Pas les loups. Pas les druides. Les endroits où les arbres ne parlent plus. On en trouve de plus en plus, vers le sud.`)},
  {t:'Un jeune Frère', p:T => T.dit('Le jeune Frère', `Moi, j'étais berger à Orvane. Les moutons ont crevé de froid, l'hiver dernier. Alors je suis venu ici. On vole un peu, on chante beaucoup. C'est mieux que de crever de froid.`)},
  {t:'Mère Ortie, au seuil', p:T => T.dit('Mère Ortie', `Tu veux savoir pourquoi je vis seule ici ? Parce que les plantes ne mentent pas. Une plante qui tue a l'air d'une plante qui tue, si on sait regarder. Les gens, c'est autre chose.`)}
],
varkhal: [
  {t:'Sur l\'Escalier des Fumées', p:T => T.P(`Un forgeron fume une pipe en regardant le cratère.`) + T.dit('Le forgeron', `La montagne gronde plus souvent depuis un mois. Les anciens disent qu'elle rêve. Les prêtres disent qu'elle prie. Moi je dis qu'elle a mal au ventre, et que ce n'est jamais bon.`)},
  {t:'Une marchande du Marché des Cendres', p:T => T.dit('La marchande', `Des écailles de dragon, des vraies ! Ou presque. Celle-là, c'est une tuile. Celle-là aussi. Mais celle-ci, regardez, elle est tiède. Je ne la vends pas. Je la garde pour moi. Elle me tient chaud la nuit.`)},
  {t:'Deux Cendreux affranchis', p:T => T.dit('La Cendreuse', `Quand on est sortis des mines, je n'ai pas su quoi faire du ciel. Il était trop grand. Je suis restée assise une journée entière à le regarder.`) + T.dit('Son frère', `Moi, j'ai mangé. Pendant une journée entière.`)},
  {t:'Un prêcheur de la Flamme', p:T => T.P(`Sur une borne, un homme en robe rouge harangue des passants qui ne s'arrêtent pas.`) + T.dit('Le prêcheur', `Les dieux dorment sous nos pieds ! Ils ont froid ! Ils ont faim ! Et vous, vous achetez des saucisses !`) + T.P(`Un passant lui en tend une. Il la prend.`)},
  {t:'Dans la Taverne de la Scorie', p:T => T.dit('Un mineur ivre', `Tu sais ce qu'il y a au fond, sous la Forge Engloutie ? Des os. Des os grands comme le temple. J'y suis allé quand j'étais jeune. Depuis, quand je ferme les yeux, j'entends quelqu'un qui appelle un nom. Pas le mien.`)},
  {t:'Une apprentie de la Grande Forge', p:T => T.dit('L\'apprentie', `Maîtresse Hesta dit que le fer n'est plus comme avant. Qu'il chante faux. Elle dit qu'avant, chaque épée avait une voix. Maintenant, elles se taisent toutes, sauf la vôtre. La vôtre, on l'entend jusqu'ici.`)}
],
terres: [
  {t:'Un homme assis', p:T => T.dit('L\'homme', `Excusez-moi. Est-ce que j'habite ici ? Il y a une maison derrière moi, et j'en ai la clé. Mais je ne sais pas si c'est ma clé. Je n'ose pas entrer.`)},
  {t:'Une fillette', p:T => T.P(`Une fillette dessine dans la poussière grise. Le dessin s'efface à mesure qu'elle le trace.`) + T.dit('La fillette', `Je dessine maman. Comme ça, je m'en souviens. Mais le dessin part, alors je recommence. Tu veux que je te dessine, toi aussi ? Comme ça, tu resteras.`)},
  {t:'Un vieux moine', p:T => T.dit('Le moine', `J'écris tout ce qu'on me dit. Les noms, les visages, les recettes, les disputes. Je ne sais pas si ça sert. Mais si un jour quelqu'un lit ces pages, ces gens auront existé deux fois.`)}
]
};
// Où l'on peut écouter les gens (scène → lieu)
const ECOUTE = {
  bastion_retour:'bastion', depart_bastion:'bastion',
  o_ruelle:'haute_ferre', o_taverne:'haute_ferre',
  lysandre:'lysandre', y_auberge:'lysandre', y_marche:'lysandre',
  f_camp_apres:'sylve', f_ortie:'sylve',
  s_scorie:'varkhal', s_marche:'varkhal', s_fumees:'varkhal',
  a3_village:'terres'
};
function resteA(S, lieu){ return (D.HABITANTS[lieu] || []).length - (etat(S).vu[lieu] || 0); }
function vignette(S, lieu, T){
  const L = etat(S), i = L.vu[lieu] || 0, v = (D.HABITANTS[lieu] || [])[i];
  if (!v) return T.P(`Les conversations tournent en rond. Vous avez entendu tout ce qu'on dit ici, pour l'instant.`);
  L.vu[lieu] = i + 1;
  const reste = resteA(S, lieu);
  if (reste === 0) J().gagneXp(10);
  return `<h3>${v.t}</h3>` + v.p(T) + (reste ? '' : T.P(`<i>Vous avez fait le tour de ce qu'on dit ici. Les gens d'un endroit en disent long sur ce qui s'y passe vraiment.</i>`));
}

/* =========================================================
   3. CHOIX AJOUTÉS AUX LIEUX (écouter, livres)
   ========================================================= */
const prendre = (id, l, texte, prix) => ({l, prix, si: S => !aLivre(S, id), va: {texte: (S, T) => { donner(S, id, true); return T.P(texte); }}});
const LIVRES_LIEUX = {
  depart_bastion: [prendre('regle_lames', 'Prendre la Règle de l\'ordre sur l\'étagère', `Un petit livre gris, usé aux coins. Chaque novice en recopie un. Celui-ci a été recopié par quelqu'un qui s'ennuyait beaucoup, à en juger par les dessins dans les marges.`),
                   prendre('petite_histoire', 'Emprunter un livre d\'école à la bibliothèque', `« Petite histoire des trois royaumes. » La version que tout le monde apprend. Quelqu'un a laissé un marque-page à la question 3.`)],
  bastion_retour: [prendre('regle_lames', 'Prendre la Règle de l\'ordre', `Un petit livre gris, que chaque novice recopie.`), prendre('petite_histoire', 'Emprunter un livre d\'école', `La version officielle de l'histoire des trois royaumes.`)],
  o_chancellerie: [prendre('almanach', 'Emprunter l\'almanach royal', `Un scribe vous le tend sans lever les yeux. « Rendez-le quand vous voulez. Personne ne le lit. »`)],
  o_temple: [prendre('hymnes_aube', 'Prendre un recueil d\'hymnes', `Sur un banc, un recueil de chœur oublié. Les pages s'ouvrent seules sur un hymne très ancien.`)],
  o_taverne: [prendre('ballades', 'Acheter le recueil d\'Ilian', `Ilian le signe d'une plume noire, avec une dédicace que vous n'osez pas relire.`, 10)],
  o_ruelle: [prendre('lettres_chevalier', 'Acheter les vieilles lettres de la vendeuse de cierges', `« Elles sont de mon fils. Il n'est pas revenu de la frontière. Je ne sais plus les relire. Gardez-les, vous. »`, 3)],
  lysandre: [prendre('cercles', 'Demander un abrégé aux apprentis druides', `Un apprenti vous le donne en rougissant. « Il y a des fautes. C'est moi qui l'ai recopié. »`)],
  y_marche: [prendre('chansons_sylve', 'Acheter un recueil de chansons', `La marchande vous le vend avec une gourde de cidre, « pour la voix ».`, 6)],
  y_auberge: [prendre('recettes', 'Demander à Tobbe ses recettes', `Tobbe sort un cahier taché de sauce. « Ne le dites à personne. Surtout pas pour les champignons. »`)],
  f_ortie: [prendre('herbier', 'Demander à voir l\'herbier de Mère Ortie', `Elle hausse les épaules. « Prends-le. Je les connais par cœur. Et toi, tu en auras besoin. »`)],
  f_camp_apres: [prendre('tarifs_freres', 'Ramasser le registre de Grisgueule', `Il a été oublié près du feu. Le registre des Frères, avec leurs tarifs et leurs règles. Grisgueule fait semblant de ne pas vous voir le prendre.`)],
  s_forge: [prendre('manuel_forgeron', 'Demander un manuel d\'apprenti à Hesta', `Hesta vous le lance. « Les apprentis ne le lisent pas. Toi, tu le liras peut-être. »`)],
  s_mines: [prendre('journal_mineur', 'Ramasser un cahier caché dans un panier', `Un cahier glissé sous le minerai. Sur la couverture, un nom : Tarn.`)],
  s_marche: [prendre('catechisme_flamme', 'Acheter un catéchisme confisqué', `« Confisqué par le temple, revendu par le temple », dit le marchand. « La Flamme a le sens des affaires. »`, 5)],
  s_scorie: [prendre('conte_feu', 'Prendre le livre de contes sur le comptoir', `Un vieux livre pour enfants, la couverture brûlée. « Pour ma fille », dit le patron, « elle a grandi. Prenez-le. »`)],
  a3_village: [prendre('temoignages_gris', 'Accepter le cahier du vieux moine', `« Lisez-le. Et quand vous l'aurez lu, souvenez-vous d'eux. »`)],
  a3_puits: [prendre('cinq_dragons', 'Ramasser le livre tombé d\'une niche', `Une copie très ancienne, sèche comme une feuille morte, protégée par une niche dans la paroi.`)]
};
D.EXTRAS = D.EXTRAS || {};
function choixLieu(scene){
  return S => {
    const ch = [];
    const lieu = ECOUTE[scene];
    if (lieu) ch.push({l: 'Écouter les gens du coin', si: S => resteA(S, lieu) > 0, va: {texte: (S, T) => vignette(S, lieu, T)}});
    (LIVRES_LIEUX[scene] || []).forEach(c => ch.push(c));
    return ch;
  };
}
new Set([...Object.keys(ECOUTE), ...Object.keys(LIVRES_LIEUX)]).forEach(sc => { D.EXTRAS[sc] = choixLieu(sc); });

/* =========================================================
   4. LES COMPAGNONS BAVARDENT EN DONJON
   ========================================================= */
D.BAVARDAGES = {
  dorran: [`Trente ans de garde, et je n'avais jamais mis les pieds ici. On garde mal ce qu'on ne connaît pas.`, `Si on sort vivants, je vous paie une bière. Si on ne sort pas, c'est vous qui payez.`, `Ma femme dit que je parle trop quand j'ai peur. Je ne dis plus rien.`, `Vous avez entendu ? Non ? Tant mieux.`],
  neris: [`Regardez ces voûtes. Aucun maçon du Bastion ne sait faire ça. Ceux qui ont bâti ici savaient des choses qu'on a oubliées.`, `Je lis tout ce qui est gravé. C'est plus fort que moi. Celle-là dit « tiens bon ». Celle-là, « pain chaud ». Ils écrivaient comme on parle.`, `Les livres disent toujours la vérité, vous savez. Il suffit de lire ceux qu'on a cachés.`, `Si je meurs ici, rendez la clé de la bibliothèque à Ossian. Et ne lisez pas le troisième rayon. Ou lisez-le, en fait.`],
  odo: [`J'ai apporté du fromage. Pour le moral. Et pour le fromage.`, `Le Grand Prêtre dit que la lumière vient d'en haut. Ici, elle vient d'en bas. Je ne sais plus quoi penser, alors je mange.`, `Vous croyez que les dragons aimaient le fromage ? Moi je crois que oui. Tout le monde aime le fromage.`, `Si on m'avait dit qu'un jour je descendrais sous le temple avec une Lame Grise… J'aurais demandé plus de fromage.`],
  lysa: [`Ça sent la pierre morte. Je préfère les arbres : eux, au moins, ils te disent quand ils t'en veulent.`, `Ne me remercie pas pour la flèche. Ce n'était pas pour toi. C'était pour le rat.`, `On m'a bannie pour avoir tiré sur un druide. Il le méritait. Je te raconterai, si on sort.`, `Tu marches comme un ours. Pose le talon d'abord. Non, l'autre talon.`, `La forêt me manque. Ici, même le silence sonne faux.`],
  brann: [`Ce fer-là, sur les murs, c'est du vieux. Du très vieux. Personne ne sait plus le travailler.`, `Mon fils Kell a des bras comme moi. Plus grands, même. Il en fera de meilleures choses.`, `Tu entends le métal ? Non ? Moi je l'entends. Il se plaint. Il a raison.`, `Quand tout ça sera fini, je rouvrirai une forge. Une petite. Pour faire des marmites. Plus d'épées.`],
  braise: [`<i>Braise renifle une flaque, éternue une étincelle, et vous regarde, très fière.</i>`, `<i>Braise se colle contre votre jambe. Elle a peur du noir. Ou elle a froid. Ou les deux.</i>`, `<i>Braise mâchonne un os ancien en grognant doucement, comme si elle le reconnaissait.</i>`, `<i>Braise lève la tête vers la voûte et pousse un petit cri plaintif. Quelque part, très loin, quelque chose lui répond.</i>`]
};
function bavarder(S){
  const L = etat(S), now = Date.now();
  if (now - (L.dernierBav || 0) < 50000 || Math.random() > .35) return;
  const eq = (S.equipe || []).filter(k => D.BAVARDAGES[k]);
  if (!eq.length) return;
  const k = eq[Math.floor(Math.random() * eq.length)], lignes = D.BAVARDAGES[k], i = L.bav[k] || 0;
  if (i >= lignes.length) return;
  L.bav[k] = i + 1; L.dernierBav = now;
  const nom = (D.ALLIES[k] || {}).court || k, l = lignes[i];
  J().toast(l.startsWith('<i>') ? l : `<b>${nom}</b> — « ${l} »`);
}

/* --- Un livre caché dans un donjon généré --- */
function livreDonjon(theme, graineAlea){
  const pool = D.LIVRES_DONJON[theme] || []; if (!pool.length) return null;
  return pool[Math.floor(graineAlea * pool.length) % pool.length];
}

/* --- Styles --- */
const css = document.createElement('style');
css.textContent = `
.biblio{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:8px}
.tranche{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:10px 12px;border-radius:4px;border:1px solid #6b4a2b;background:linear-gradient(90deg,#5a3a22,#7a5232 8%,#6b4527);color:#f4e6c4;min-height:74px;cursor:pointer;font:inherit}
.tranche b{font-size:.95em;line-height:1.2}.tranche span{font-size:.75em;opacity:.8}.tranche i{font-size:.72em;color:#f0c060}
.tranche.lu{background:linear-gradient(90deg,#3f2c1c,#5a4029 8%,#4c3522)}
.tranche.vide{background:repeating-linear-gradient(45deg,rgba(0,0,0,.04),rgba(0,0,0,.04) 6px,transparent 6px,transparent 12px);color:#7a6a58;border-style:dashed;cursor:default}
.mod:has(.lecteur){max-width:min(1100px,96vw);background:transparent;box-shadow:none;border:none;padding:0}
.lecteur{display:flex;flex-direction:column;align-items:center}
.livre-ouvert{position:relative;width:min(1040px,94vw,calc(78vh * 980 / 725));aspect-ratio:980/725;background:url(img/ui/livre_ouvert.webp) center/contain no-repeat;filter:drop-shadow(0 12px 30px rgba(0,0,0,.6))}
.livre-ouvert .page-g,.livre-ouvert .page-d{position:absolute;top:7%;height:62%;width:29%;overflow:auto;color:#2e2216;font-size:clamp(11px,min(1.4vw,2.1vh),16px);line-height:1.45;font-family:Georgia,'Times New Roman',serif;padding-right:4px}
.livre-ouvert .page-g{left:16%}.livre-ouvert .page-d{left:53%}
.livre-ouvert h4{margin:0 0 .4em;font-variant:small-caps;color:#6a2a18;font-size:1.05em}
.livre-ouvert p{margin:0 0 .6em}
.livre-ouvert p.marge{font-style:italic;color:#5a3d1e;font-family:'Segoe Script','Brush Script MT',cursive;font-size:.95em;transform:rotate(-1.2deg)}
.livre-ouvert .titre-livre{text-align:center;padding-top:18%}
.livre-ouvert .titre-livre h3{font-size:1.4em;color:#5a2416;margin:0 0 .5em;font-variant:small-caps}
.livre-ouvert .orn{font-size:2em;color:#8f3b26}
.livre-ouvert .folio{position:absolute;bottom:26%;font-size:.8em;color:#6a5034}
.livre-ouvert .folio.g{left:30%}.livre-ouvert .folio.d{left:68%}
.livre-ouvert p.parle,.livre-ouvert h4.parle{background:rgba(143,59,38,.1)}
.lecteur-nav{display:flex!important;flex-direction:row!important;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:-2%}
.lecteur-nav button{width:auto!important;flex:0 0 auto}
.lecteur-nav button{background:#f3ead6}`;
document.head.appendChild(css);

window.Lore = {donner, aLivre, lire, ecouter, bibliotheque, bavarder, livreDonjon, etat};
})();
