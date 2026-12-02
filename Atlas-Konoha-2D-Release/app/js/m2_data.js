/* m2_data.js — Données du « monde vivant » : reliques, lames, points stratégiques, équipement, logements, ermites.
   Tout est inspiré du lore de Naruto quand il existe, inventé de façon cohérente sinon. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});

  /* ================= 1. LES SEPT ÉPÉES DE LA BRUME ================= */
  // req : conditions pour que la lame accepte un porteur ; ex : exigences vivantes (chakra, entretien, nourriture)
  A.BLADES = {
    samehada: { nom: 'Samehada', jp: 'la Peau de requin', pref: 'hoshigaki', tech: 'lame_samehada',
      lore: 'Une épée-bête qui n’a ni tranchant ni lame, mais des écailles : elle ronge le chakra de ce qu’elle touche. Elle choisit son maître, et le mord s’il lui déplaît.',
      req: { stat: { volonte: 4 }, ckMax: 70 }, ckHr: 3, feedDays: 12, upkeep: 0,
      pros: ['Absorbe le chakra de l’adversaire et te le rend', 'Chakra maximum +15'], cons: ['Elle te vide de ton chakra, heure après heure (−3 ck/h : plus que ta récupération naturelle)', 'Elle doit « manger » au combat tous les 12 jours, sinon elle se nourrit de toi'],
      m: { ck: 15 } },
    kubikiribocho: { nom: 'Kubikiribōchō', jp: 'le Hachoir à nuque', pref: null, tech: 'lame_kubiki',
      lore: 'Un coupe-nuque long comme un homme, qui se reforge en absorbant le fer du sang de ses victimes. Zabuza l’a rendu célèbre ; il ne sait que fendre.',
      req: { stat: { force: 5 } }, ckHr: 0, upkeep: 60, speedPen: 1,
      pros: ['Dégâts énormes, ignore une partie de l’armure', 'Se répare seule au combat'], cons: ['Poids : esquive réduite (−4 %)', 'Huile, pierre et forge : 60 ryō par mois'],
      m: { hp: 8, dodge: -4 } },
    hiramekarei: { nom: 'Hiramekarei', jp: 'le Papillon plat', pref: null, tech: 'lame_hirame',
      lore: 'Deux lames-sœurs fondues en une : une épée qui s’ouvre, boit l’eau et le chakra, puis les rend en vague. Mangetsu savait la faire gronder comme une marée.',
      req: { aff: 'suiton', stat: { controle: 4 } }, ckHr: 0.8, upkeep: 20,
      pros: ['Frappe en deux temps', 'Stocke du chakra : chakra maximum +10'], cons: ['Exige l’affinité Suiton', 'Elle boit du chakra chaque heure (−0,8 ck/h)'],
      m: { ck: 10 } },
    kabutowari: { nom: 'Kabutowari', jp: 'le Fendeur de casque', pref: null, tech: 'lame_kabuto',
      lore: 'Une hache-marteau forgée pour briser les casques et ce qu’il y a dessous. On ne la manie pas : on la laisse tomber, en y mettant tout son corps.',
      req: { stat: { force: 5, endurance: 4 } }, ckHr: 0, upkeep: 40, fatigue: 0.4,
      pros: ['Brise les défenses, étourdit', 'Dégâts bruts'], cons: ['Fatigue supplémentaire (+0,4/h) : elle pèse', 'Entretien de la tête : 40 ryō par mois'],
      m: { dr: 1 } },
    nuibari: { nom: 'Nuibari', jp: 'l’Aiguille-fil', pref: null, tech: 'lame_nuibari',
      lore: 'Une longue épée fine dont le pommeau cache un fil de cent mètres : elle coud, entrave, déchire. Kushimaru l’appelait « ma couturière ».',
      req: { stat: { controle: 5, vitesse: 4 } }, ckHr: 0.6, upkeep: 30,
      pros: ['Entrave l’adversaire', 'Précision : critiques +4 %'], cons: ['Fil à remplacer : 30 ryō par mois', 'Demande un contrôle du chakra constant (−0,6 ck/h)'],
      m: { crit: 0.04 } },
    kiba: { nom: 'Kiba', jp: 'les Crocs jumeaux', pref: null, tech: 'lame_kiba',
      lore: 'Deux sabres jumeaux qui appellent la foudre à chaque entrechoc. Ameyuri les maniait en riant, au milieu des orages qu’elle provoquait.',
      req: { aff: 'raiton', stat: { vitesse: 4 } }, ckHr: 1.2, upkeep: 20,
      pros: ['Décharge qui étourdit', 'Critiques +3 %'], cons: ['Exige l’affinité Raiton', 'Les orages grignotent le chakra (−1,2 ck/h)'],
      m: { crit: 0.03 } },
    shibuki: { nom: 'Shibuki', jp: 'la Lame aux sceaux', pref: null, tech: 'lame_shibuki',
      lore: 'Une lame dont le fourreau est tapissé de parchemins explosifs. Fuguki la dégainait au milieu d’une foule, sans jamais regarder derrière.',
      req: { stat: { esprit: 4 }, spec: ['sceaux', 'armes'] }, ckHr: 0, upkeep: 0, seals: 1,
      pros: ['Explosions au contact, très fortes', 'Aucune usure'], cons: ['Chaque explosion consomme un sceau (14 ryō)', 'Le souffle te blesse un peu'],
      m: {} }
  };
  A.BLADE_IDS = Object.keys(A.BLADES);

  /* ================= 2. RELIQUES DE VILLAGE (attribuées par le chef) ================= */
  // [id, village, nom, lore, mods, rang minimum, condition (spec|clan|aff)]
  A.VRELICS = [
    ['rouleau_interdit', 'konoha', 'Rouleau Interdit des Sceaux', 'Le rouleau où l’on a scellé les techniques que Konoha n’ose ni enseigner ni oublier. L’Hokage le confie à un jônin de confiance, jamais pour longtemps.', { ck: 12 }, 7, null],
    ['bandeau_fondateur', 'konoha', 'Bandeau du Fondateur', 'Un vieux bandeau de métal poli, porté par les premiers shinobi de la Feuille. On le prête à ceux dont la Volonté du Feu a fait ses preuves.', { hp: 12, dr: 1 }, 6, null],
    ['gourde_ancetre', 'suna', 'Gourde de Sable de l’Ancêtre', 'Une gourde dont le sable n’est jamais le même : il a vu tous les Kazekage. Elle obéit à celui qu’elle juge digne, et à lui seul.', { dr: 3 }, 6, null],
    ['marionnette_hiruko', 'suna', 'Marionnette Hiruko', 'Une marionnette de combat de légende, creuse et pleine de pièges. Le Kazekage la confie au meilleur manieur de fils du moment.', { crit: 0.05, dodge: 4 }, 5, 'marionnettiste'],
    ['kusanagi', 'oto', 'Kusanagi, l’épée de l’Herbe', 'Une lame droite qui s’étire à volonté, trop vivante pour être tout à fait normale. Le maître d’Oto la porte, ou la prête à son plus fidèle.', { crit: 0.06, hp: 8 }, 6, null],
    ['tablette_maudite', 'oto', 'Tablette du Sceau Maudit', 'La tablette où le premier sceau maudit fut gravé. Elle amplifie ceux qui en portent un, au prix de ce qu’ils sont.', { ck: 10 }, 5, null],
    ['jinton_tablette', 'iwa', 'Tablette du Jinton', 'Une tablette de pierre gravée de la technique de la Poussière, que seuls les Tsuchikage transmettent, d’un regard à un autre.', { ck: 14 }, 8, null],
    ['gantelets_roc', 'iwa', 'Gantelets de Roc du Tsuchikage', 'Des gantelets de pierre taillés dans une seule dalle de la montagne. Le Tsuchikage les passe à celui qu’il veut voir tenir debout, quoi qu’il arrive.', { dr: 3 }, 6, null],
    ['bashosen', 'kumo', 'Bashōsen, l’éventail du Bananier', 'Un éventail ancien, fait de la feuille d’un arbre que personne n’a revu. Il rend le vent obéissant ; Kumo le garde parmi les « trésors du Sage ».', { dodge: 5, crit: 0.03 }, 6, null],
    ['shichiseiken', 'kumo', 'Shichiseiken, les Sept Étoiles', 'Un sabre que l’on dit forgé des étoiles du Chariot. Kumo le confie au guerrier que le Raikage veut voir mener ses troupes.', { hp: 10, crit: 0.04 }, 6, null],
    ['tiges_pluie', 'ame', 'Les Tiges Noires de la Pluie', 'Des tiges de métal noir qui transmettent un chakra à distance, comme une voix. Elles servent d’yeux et de bras à celui qui tient Ame.', { ck: 10, dodge: 3 }, 6, null],
    ['cape_nuages', 'ame', 'Cape des Nuages de Pluie', 'Une cape lourde, noire, que la pluie ne mouille jamais. Les anges d’Ame la portent.', { dodge: 4, hp: 8 }, 5, null],
    ['grimoire_mante', 'kusa', 'Grimoire de la Mante', 'Un petit livre d’écorce où Kusa note ses poisons, ses remèdes et ses secrets. Les deux se confondent souvent.', { crit: 0.05, poisonImm: 1 }, 5, null],
    ['sceau_passeurs', 'kusa', 'Sceau des Passeurs', 'Le sceau qui ouvre n’importe quel pont du pays de l’Herbe. Qui le porte a la confiance, ou le soupçon, de tous.', { dodge: 3, hp: 8 }, 4, null],
    ['eau_sanctuaire', 'taki', 'Eau du Sanctuaire de la Source', 'Une fiole scellée de l’eau qui jaillit sous le sanctuaire. On dit qu’elle ne guérit pas : qu’elle rappelle au corps ce qu’il sait déjà.', { hp: 14 }, 5, null],
    ['sceau_cascade', 'taki', 'Sceau de la Cascade', 'Un disque de pierre humide, gravé de la spirale de la grande cascade. Il aide celui qui le porte à rester droit dans le courant.', { ck: 10, dr: 1 }, 5, null],
    ['diademe_givre', 'yuki', 'Diadème de Givre des Reines', 'Un diadème de glace qui ne fond pas. Les reines de Yuki le portaient au sommet de leur pouvoir.', { ck: 12 }, 6, null],
    ['miroir_eternel', 'yuki', 'Miroir de Glace Éternelle', 'Un miroir si pur qu’il renvoie les regards avant qu’ils ne frappent. On le confie au gardien du palais.', { dodge: 4, dr: 2 }, 6, null]
  ].map((r) => ({ id: r[0], kind: 'village', v: r[1], nom: r[2], lore: r[3], m: r[4], rank: r[5], need: r[6] }));

  /* ================= 3. RELIQUES DE CLAN (portées par le chef, léguées à l’héritier le plus digne) ================= */
  // [clan, nom, lore, stat préférée pour l’héritier, mods]
  A.CRELICS = [
    ['hozuki', 'Fiole de l’Eau-Mère', 'Une fiole où dort l’eau dont les Hōzuki font leur corps. Qui la porte peut redevenir liquide en un souffle.', 'controle', { dodge: 4 }],
    ['karatachi', 'Masque de Brume du Premier', 'Un masque sans trait, qui rend le visage de celui qui le porte impossible à retenir.', 'perception', { dodge: 4, crit: 0.03 }],
    ['hoshigaki', 'Dent du Grand Requin', 'Une dent noire, grande comme une main, que le clan se passe depuis l’origine. Samehada, dit-on, la reconnaît.', 'volonte', { hp: 12 }],
    ['yokushin', 'Chaîne des Sept Péchés', 'Une chaîne de fer froid dont chaque maillon porte un vice. Le chef de clan s’en sert pour lier, ou pour se punir.', 'volonte', { ck: 8, dr: 1 }],
    ['senju', 'Graine du Premier Arbre', 'Une graine de bois vivant que le Premier aurait plantée au pied de sa maison. Elle ne germe qu’entre les mains d’un Senju digne.', 'endurance', { hp: 18 }],
    ['uchiha', 'Gunbai, l’éventail de guerre', 'Un éventail de fer rouge et noir, lourd de mémoire. Le chef du clan le porte ; il le lègue à celui dont les yeux ont le plus vu.', 'perception', { crit: 0.05, dr: 1 }],
    ['hyuga', 'Miroir des Huit Trigrammes', 'Un miroir de bronze où la Branche principale lit les cercles du chakra. Il se transmet à celui dont la vue est la plus fine.', 'perception', { crit: 0.04, ck: 8 }],
    ['aburame', 'Ruche-Mère des Kikaichū', 'Le nid de la reine d’où descendent tous les insectes du clan. Le chef l’héberge ; il la lègue à celui qui sait les écouter.', 'controle', { ck: 12 }],
    ['jishaku', 'Pépite d’Or Vivant', 'Une pépite qui se meut quand on ne la regarde pas. Elle sert de noyau à tout l’or du clan.', 'controle', { ck: 10 }],
    ['mugen', 'Miroir des Dunes', 'Un miroir de sable poli qui montre les illusions pour ce qu’elles sont, et inversement.', 'esprit', { dodge: 4, ck: 6 }],
    ['ayatsuri', 'Cent Fils du Premier Marionnettiste', 'Cent fils d’un matériau qu’on ne sait plus fabriquer. Le chef du clan les transmet au plus patient de ses élèves.', 'controle', { ck: 10, crit: 0.03 }],
    ['ensho', 'Éventail aux Quatre Vents', 'Un éventail de laque où chaque nervure se plie dans une direction. Il appartient au chef, tant qu’il sait tenir tête au vent.', 'vitesse', { dodge: 5 }],
    ['raimei', 'Diapason du Chaos', 'Un diapason de métal clair dont la note déchire un orage. Le clan Raimei le garde sous clef.', 'esprit', { crit: 0.04, ck: 6 }],
    ['fuma', 'Étoile à Quatre Pointes', 'Un shuriken géant à lames pliantes, hérité des maîtres de l’ombre. Le chef du clan le lance, ou le confie à son meilleur lanceur.', 'vitesse', { crit: 0.05 }],
    ['salamandre', 'Poche à Venin de la Grande Salamandre', 'Une poche de peau, éternelle, qui contient un venin que seul le clan sait supporter.', 'endurance', { hp: 10, poisonImm: 1 }],
    ['kaguya', 'Os Premier', 'Un os long, d’une blancheur impossible, d’où le clan fait descendre toutes ses lames. L’héritier est le plus violent des Kaguya.', 'force', { hp: 12, crit: 0.03 }],
    ['kamizuru', 'Pot de Miel de la Reine', 'Un pot de miel dont le goût ne change jamais. Il renforce les abeilles, et ceux qui les élèvent.', 'esprit', { ck: 8, hp: 6 }],
    ['tsuchigumo', 'Fil de la Grande Araignée', 'Un fil si fin qu’on ne le voit que quand il se tend. Il guide le clan dans les cavernes.', 'perception', { dodge: 4, crit: 0.02 }],
    ['kayaku', 'Premier Pétard', 'Un tube de papier noirci par un siècle de poudre. Le chef du clan le garde ; l’héritier est celui qui l’a le plus souvent fait exploser.', 'controle', { crit: 0.05 }],
    ['hotai', 'Bandelettes du Premier Gardien', 'Des bandelettes grises, où chaque nœud retient un secret du clan. Elles protègent comme un linceul.', 'endurance', { dr: 3 }],
    ['narukami', 'Gantelet Foudroyant', 'Un gantelet de fer noir qui n’a jamais cessé de crépiter. On le dit capable de fendre une montagne.', 'force', { hp: 10, crit: 0.03 }],
    ['amatsu', 'Cloche des Tempêtes', 'Une cloche que le clan fait sonner avant chaque orage, et qu’on dit capable d’en annoncer le jour.', 'perception', { ck: 10 }],
    ['toka', 'Bouton de Fleur des Nuées', 'Un bouton qui ne s’ouvre qu’entre les mains du chef. Ce qu’il donne, il le prend à la terre.', 'esprit', { hp: 14 }],
    ['nii', 'Braise de la Flamme Bleue', 'Une braise bleue, entretenue depuis des siècles, que le chef transporte dans une lanterne scellée.', 'volonte', { ck: 10, hp: 6 }],
    ['kajino', 'Dés d’Os du Fondateur', 'Un jeu de dés d’os dont chaque face est une promesse. Le chef joue encore avec ; on ne lui prête que ce qu’on a perdu.', 'charisme', { crit: 0.06 }],
    ['akuta', 'Clé des Égouts', 'Une clé de fer rouillé qui ouvre toutes les trappes de la ville basse. Le chef en connaît les bonnes portes.', 'perception', { dodge: 4, hp: 6 }],
    ['kamigata', 'Papier Blanc du Premier Pli', 'Une feuille de papier qui ne se déchire pas, d’où l’on tire des oiseaux, des lames, des mondes.', 'controle', { ck: 8, dodge: 3 }],
    ['harusame', 'Parapluie de la Veilleuse', 'Un parapluie noir qui garde la pluie à distance. Il passe de veilleur en veilleur.', 'perception', { dodge: 5 }],
    ['kakehashi', 'Câble du Premier Pont', 'Un câble d’acier de la longueur d’un pont, jamais rompu. Il ancre celui qui le porte.', 'endurance', { dr: 2, hp: 8 }],
    ['takeno', 'Lance de Bambou de Sève', 'Une lance dont le bois ne casse pas. Elle plie, repart, et traverse.', 'force', { crit: 0.04, dodge: 2 }],
    ['kabi', 'Spore-Mère', 'Une spore grosse comme un poing, qui ne se laisse manipuler que par les mains du chef.', 'esprit', { ck: 10, poisonImm: 1 }],
    ['tabibito', 'Boussole des Passeurs', 'Une boussole qui ne pointe pas le nord mais la route la plus sûre. Elle est donnée au meilleur guide.', 'perception', { dodge: 4, ck: 6 }],
    ['eiyu', 'Épée du Héros de la Source', 'Une épée de bronze, verte de vieillesse, brandie jadis pour défendre la source. Elle accompagne celui qui se sacrifie le premier.', 'volonte', { hp: 14 }],
    ['mizuhara', 'Cordes de la Cascade', 'Des cordes tressées d’eau, qui ne se mouillent pas. Elles servent à descendre et à remonter la grande chute.', 'endurance', { dr: 2, dodge: 2 }],
    ['one', 'Racine du Premier Arbre', 'Une racine fossilisée, d’une épaisseur de bras, qui bat encore, faiblement.', 'endurance', { hp: 16 }],
    ['horen', 'Calice de la Source', 'Le calice où l’on recueille la première eau de l’année. Les prêtres l’offrent à celui qui prie le mieux.', 'volonte', { hp: 10, ck: 6 }],
    ['yuki', 'Couronne de Glace Vive', 'Une couronne de glace qui ne fond jamais, héritée des premiers Yuki. Elle va à celui qui tient le froid le mieux.', 'controle', { ck: 12 }],
    ['kazahana', 'Épingle aux Pétales de Givre', 'Une épingle de verre où un pétale de givre est resté pris. Elle n’appartient qu’à la plus gracieuse.', 'vitesse', { dodge: 5 }],
    ['shirogane', 'Engrenage-Mère', 'Un engrenage de la taille d’une paume, qui a donné naissance à toutes les machines du clan.', 'esprit', { ck: 8, dr: 1 }],
    ['okami', 'Croc du Loup Blanc', 'Un croc de loup blanc, d’une taille impossible, monté sur un lacet de cuir. Il appelle la meute.', 'endurance', { hp: 12, crit: 0.02 }],
    ['nara', 'Rouleau des Cerfs', 'Un rouleau où les Nara notent leurs parties de shōgi, leurs ombres et leurs remèdes. Il revient au plus brillant.', 'esprit', { ck: 8, crit: 0.03 }],
    ['akimichi', 'Pilules des Trois Couleurs', 'Les trois pilules dont le secret ne se transmet qu’au chef. Elles décuplent la force, et usent le corps.', 'endurance', { hp: 18 }],
    ['yamanaka', 'Parchemin de la Formation Ino-Shika-Chō', 'Le parchemin des formations d’équipe des trois clans. Il va au Yamanaka qui sait le mieux faire équipe.', 'esprit', { ck: 10 }],
    ['inuzuka', 'Crocs du Premier Chien', 'Deux crocs montés en collier, qui rappellent aux chiens ninja qui est leur maître.', 'perception', { crit: 0.04, hp: 8 }],
    ['sarutobi', 'Bâton Adamantin d’Enma', 'Le bâton du roi des singes, qui peut s’étirer, se plier, se changer en n’importe quoi. Le chef du clan le garde ; il l’offre à celui qui a la Volonté du Feu.', 'volonte', { dr: 2, hp: 10 }],
    ['hatake', 'Sabre de Lumière Blanche', 'Un tantō dont le chakra blanc coupe tout ce qu’il touche. Sakumo l’a porté, puis l’a laissé à son fils.', 'vitesse', { crit: 0.06 }],
    ['yuhi', 'Miroir de la Rosée Rouge', 'Un petit miroir de bronze où les illusions du clan se cachent. Il va à celle ou celui qui tient les images le mieux.', 'esprit', { ck: 10, dodge: 2 }],
    ['kurama', 'Cage de Verre des Rêves', 'Une sphère de verre où dorment, dit-on, tous les cauchemars du clan. Qui la porte ne dort plus comme les autres.', 'volonte', { ck: 10 }],
    ['uzumaki', 'Rouleau des Spirales d’Uzushio', 'Un rouleau de sceaux survécu à la chute du tourbillon : tout ce qui reste du savoir d’un pays.', 'controle', { ck: 14 }],
    ['shimura', 'Sceau de la Racine', 'Le sceau du bureau de la Racine : rien ne l’a jamais ouvert que le chef.', 'esprit', { ck: 8, dodge: 3 }],
    ['namikaze', 'Kunai à Trois Pointes', 'Un kunai à trois pointes, gravé de la formule de la Foudre Jaune. Il se transmet de main en main, comme un serment.', 'vitesse', { dodge: 5, crit: 0.04 }]
  ].map((r) => ({ id: 'cl_' + r[0], kind: 'clan', clan: r[0], nom: r[1], lore: r[2], pref: r[3], m: r[4] }));

  A.ART_ALL = {};
  A.BLADE_IDS.forEach((id) => { const b = A.BLADES[id]; A.ART_ALL[id] = { id, kind: 'blade', v: 'kiri', nom: b.nom, lore: b.lore, m: b.m, blade: 1 }; });
  A.VRELICS.forEach((r) => (A.ART_ALL[r.id] = r));
  A.CRELICS.forEach((r) => { r.v = ((A.VILLAGE_IDS || []).find((v) => (A.VILLAGES[v].clans || []).indexOf(r.clan) >= 0)) || null; A.ART_ALL[r.id] = r; });

  /* ================= 4. POINTS STRATÉGIQUES ================= */
  // [id, nom, propriétaire de départ (ou null = zone libre), bord de monde pour les voisins]
  A.POINTS = [
    ['p_mines_iwa', 'Mines de fer de Tetsu', 'iwa', 'fer et armes'], ['p_col_kumo', 'Col du Tonnerre', 'kumo', 'passage des montagnes'],
    ['p_port_kiri', 'Ports de la Brume', 'kiri', 'commerce maritime'], ['p_oasis_suna', 'Oasis du Croissant', 'suna', 'eau et caravanes'],
    ['p_foret_konoha', 'Forêts des Mille Racines', 'konoha', 'bois et gibier'], ['p_pont_kusa', 'Pont de Kakehashi', 'kusa', 'passage du fleuve'],
    ['p_source_taki', 'Source de la Grande Cascade', 'taki', 'eau sacrée'], ['p_gorges_yuki', 'Gorges de Givre', 'yuki', 'route du nord'],
    ['p_delta_ame', 'Delta des Pluies', 'ame', 'riz et poisson'], ['p_labo_oto', 'Souterrains de Oto', 'oto', 'laboratoires et caches'],
    ['p_carrefour', 'Carrefour des Cinq Routes', null, 'toutes les caravanes passent ici'], ['p_gue', 'Gué de la Rivière Rouge', null, 'frontière de Konoha et Kusa'],
    ['p_ile', 'Île du Récif Noir', null, 'pêche et contrebande'], ['p_tombe', 'Plaine des Tombes', null, 'ancien champ de bataille'],
    ['p_temple', 'Temple des Mille Marches', null, 'pèlerins et dons'], ['p_marais', 'Marais des Brumes Mortes', null, 'passage vers le pays de l’Eau']
  ].map((r) => ({ id: r[0], nom: r[1], owner: r[2], note: r[3] }));

  A.WAR_CAUSES = {
    territoire: { nom: 'Territoire', txt: 'Un point stratégique est contesté : celui qui le tient lève des taxes, et verse de meilleures soldes.' },
    artefact: { nom: 'Artefact volé', txt: 'Une relique a disparu : le village qui l’a perdue veut la reprendre, celui qui l’a prise veut la garder.' },
    assassinat: { nom: 'Ennemi à abattre', txt: 'Un chef, un ninja célèbre, un témoin gênant : un village veut sa mort, l’autre le protège.' },
    deserteur: { nom: 'Déserteur à ramener', txt: 'Un ninja déserteur a trouvé refuge chez le voisin, qui refuse de le rendre.' },
    vengeance: { nom: 'Vengeance', txt: 'Un massacre, un affront, une embuscade : le village veut du sang en retour.' },
    ressources: { nom: 'Ressources', txt: 'Les récoltes ont manqué, les mines baissent : il faut prendre à d’autres ce qui manque à soi.' }
  };

  /* ================= 5. ÉQUIPEMENT ================= */
  // slot : arme | armure | sac ; dur = durabilité maximale ; bonus -> mods ; prix en ryō
  A.GEAR = {
    wakizashi: { nom: 'Wakizashi d’acier commun', slot: 'arme', prix: 220, dur: 60, m: { crit: 0.02 }, desc: 'Une lame courte, fiable. Crit +2 %.' },
    katana: { nom: 'Katana de bonne trempe', slot: 'arme', prix: 650, dur: 90, m: { crit: 0.04 }, desc: 'Une vraie lame de guerrier. Crit +4 %.', rank: 3 },
    kusarigama: { nom: 'Kusarigama', slot: 'arme', prix: 480, dur: 70, m: { crit: 0.03, dodge: 2 }, desc: 'Faucille et chaîne : maniable, déroutante.', rank: 2 },
    gilet_cuir: { nom: 'Gilet de cuir renforcé', slot: 'haut', prix: 180, dur: 60, m: { dr: 1 }, desc: 'Protection du haut du corps, souple et discrète.' },
    gilet_ninja: { nom: 'Gilet de chûnin', slot: 'haut', prix: 700, dur: 100, m: { dr: 2, hp: 6 }, desc: 'Le gilet de l’armée : poches, plaques, souplesse.', rank: 4 },
    plaque_frontale: { nom: 'Bandeau renforcé', slot: 'tete', prix: 150, dur: 80, m: { hp: 6 }, desc: 'Une plaque d’acier épaisse protège le front.' },
    trousse: { nom: 'Trousse de soins', slot: 'sac', prix: 260, dur: 40, m: { hp: 8 }, desc: 'Bandes, onguents, aiguilles : on récupère mieux.' },
    pantalon_shinobi: { nom: 'Pantalon shinobi renforcé', slot: 'bas', prix: 220, dur: 75, m: { dodge: 1 }, desc: 'Pantalon souple, renforts aux genoux et aux cuisses.' },
    pantalon_renforce: { nom: 'Pantalon à plaques légères', slot: 'bas', prix: 420, dur: 90, m: { dr: 1 }, desc: 'Renforts discrets pour protéger le bas du corps.', rank: 2 },
    sandales_ninja: { nom: 'Sandales ninja', slot: 'bottes', prix: 90, dur: 55, m: { dodge: 1 }, desc: 'Sandales de terrain, légères et silencieuses.' },
    bottes_renforcees: { nom: 'Bottes de combat', slot: 'bottes', prix: 350, dur: 85, m: { dr: 1, dodge: 1 }, desc: 'Bottes renforcées pour les longues opérations.', rank: 2 },
    bandeau_front: { nom: 'Bandeau frontal du village', slot: 'tete', prix: 80, dur: 80, m: { hp: 2 }, desc: 'Le bandeau réglementaire avec la plaque du village.' },
    casque_shinobi: { nom: 'Protection crânienne', slot: 'tete', prix: 280, dur: 90, m: { dr: 1, hp: 5 }, desc: 'Coque légère qui protège le crâne.', rank: 2 },
    gunbai: { nom: 'Gunbai de guerre', slot: 'arme', prix: 900, dur: 95, m: { dr: 1, dodge: 1 }, desc: 'Éventail de guerre lourd, utilisable en défense et au contact.', rank: 5 },
    armure_jonin: { nom: 'Gilet tactique jônin', slot: 'haut', prix: 1450, dur: 130, m: { dr: 3, hp: 12 }, desc: 'Plaques souples, renforts aux épaules et poches de mission.', rank: 6, quality: 'forge' },
    pantalon_plaque: { nom: 'Pantalon à plaques articulées', slot: 'bas', prix: 980, dur: 115, m: { dr: 2, dodge: 1 }, desc: 'Protection des cuisses et genoux sans gêner les déplacements.', rank: 5, quality: 'forge' },
    bottes_jonin: { nom: 'Bottes de terrain jônin', slot: 'bottes', prix: 820, dur: 120, m: { dodge: 2 }, desc: 'Semelles silencieuses et maintien renforcé.', rank: 5, quality: 'forge' },
    casque_chakra: { nom: 'Coiffe de protection chakra', slot: 'tete', prix: 760, dur: 110, m: { hp: 12, dr: 1 }, desc: 'Plaque frontale et coiffe rembourrée, adaptée aux intempéries.', rank: 5, quality: 'forge' }
  };
  A.GEAR_SLOTS = { haut: 'Armure · haut', bas: 'Armure · bas', bottes: 'Bottes', tete: 'Protection de tête', arme: 'Arme' };

  /* ================= 6. LOGEMENTS ================= */
  A.HOUSES = {
    famille: { nom: 'Chez les siens', loyer: 0, prix: 0, note: 'La maison de ta famille : pas de loyer, mais on te voit partout.' },
    chambre: { nom: 'Chambre louée', loyer: 40, prix: 0, note: 'Un lit, une table, un voisin bruyant.' },
    appartement: { nom: 'Petit appartement', loyer: 110, prix: 0, note: 'Deux pièces, une fenêtre sur la rue. On y reçoit.' },
    maison: { nom: 'Maison à toi', loyer: 0, prix: 6500, taxe: 18, note: 'Ta maison : cour, véranda, jardin. Il reste la taxe foncière.' },
    domaine: { nom: 'Grande demeure', loyer: 0, prix: 22000, taxe: 60, note: 'Une demeure à étage, avec dojo et salle d’archives. Les voisins te saluent d’abord.' }
  };

  /* ================= 7. LES DEUX ERMITES DE CHAQUE VILLAGE ================= */
  A.SAGE2 = {
    konoha: ['s_crapaud', 's_limace'], kiri: ['s_tortue', 's_requin'], suna: ['s_scorpion', 's_cameleon'], oto: ['s_serpent', 's_chauve'],
    iwa: ['s_roche', 's_belier'], kumo: ['s_tonnerre', 's_panthere'], ame: ['s_raie', 's_sal_noire'], kusa: ['s_mante', 's_araignee'],
    taki: ['s_heron', 's_carpe'], yuki: ['s_lynx', 's_loup']
  };
})();
