/* Atlas GM FR — Lore : villages, clans, grades, bijuus, codex.
   Source : wiki Solve NRP (paraphrasé), Iwa écrit pour ce jeu. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});

  A.SAISONS = ['printemps', 'été', 'automne', 'hiver'];
  A.MOIS = ['Premier mois', 'Deuxième mois', 'Troisième mois', 'Quatrième mois', 'Cinquième mois', 'Sixième mois', 'Septième mois', 'Huitième mois', 'Neuvième mois', 'Dixième mois', 'Onzième mois', 'Douzième mois'];

  /* ======================= VILLAGES ======================= */
  A.VILLAGES = {
    kiri: {
      id: 'kiri', nom: 'Kirigakure', court: 'Kiri', surnom: 'le Village Caché de la Brume', pays: 'Pays de l’Eau', kage: 'Mizukage', couleur: '#5d8794',
      clans: ['hozuki', 'karatachi', 'hoshigaki', 'yokushin'], culte: 'Théâtre de la Brume', kagePool: ['Tsukugetsu', 'Hyōgetsu', 'Mikagetsu'], kageClan: 'hozuki',
      meteo: { brume: 40, couvert: 20, pluie: 18, clair: 14, orage: 5, vent: 3 },
      accroche: 'Un archipel de brume, de canaux et de roche noire, unifié par le sang et tenu par la peur.',
      note: 'Archipel du Pays de l’Eau. Les anciens clans s’y sont entre-tués avant que Gendagetsu Hōzuki ne les plie à sa volonté.'
    },
    konoha: {
      id: 'konoha', nom: 'Konohagakure', court: 'Konoha', surnom: 'le Village Caché de la Feuille', pays: 'Pays du Feu', kage: 'Hokage', couleur: '#6a9a54',
      clans: ['senju', 'uchiha', 'hyuga', 'aburame'], culte: 'Monastère des Moines', kagePool: ['Haruto', 'Kazuma', 'Natsuma', 'Izana'], kageClan: 'senju',
      meteo: { clair: 38, couvert: 22, pluie: 20, vent: 12, brume: 6, orage: 2 },
      accroche: 'Un village de forêts et de toits de tuiles, né d’une trêve entre familles ennemies : la Volonté du Feu.',
      note: 'Konoha est née d’une trêve. Ses clans en sont les fondations et les fissures.'
    },
    suna: {
      id: 'suna', nom: 'Sunagakure', court: 'Suna', surnom: 'le Village Caché du Sable', pays: 'Pays du Vent', kage: 'Kazekage', couleur: '#c8a24f',
      clans: ['jishaku', 'mugen', 'ayatsuri', 'ensho'], culte: 'Culte du Soleil', kagePool: ['Shibuya', 'Ryōsei', 'Tōma'], kageClan: 'jishaku',
      meteo: { clair: 48, vent: 22, sable: 18, couvert: 8, orage: 2, pluie: 2 },
      accroche: 'Une cité d’oasis et de pierre ocre au milieu du désert, où le savoir vaut parfois plus que la force.',
      note: 'Fondée par Shibuki Jishaku, Suna lutte en permanence contre le manque.'
    },
    oto: {
      id: 'oto', nom: 'Otogakure', court: 'Oto', surnom: 'le Village Caché du Son', pays: 'Pays du Son', kage: 'Tetsukage', couleur: '#8a6cb0',
      clans: ['raimei', 'fuma', 'salamandre', 'kaguya'], culte: 'Culte de Jashin', kagePool: ['Meiru', 'Takimaro', 'Kuraichi'], kageClan: 'kaguya',
      meteo: { couvert: 34, pluie: 26, orage: 14, clair: 14, brume: 8, vent: 4 },
      accroche: 'Un village-refuge de forges et de laboratoires pour les orphelins, les parias et les hérétiques.',
      note: 'Oto a été fondé pour ceux que le reste du monde shinobi rejetait.'
    },
    iwa: {
      id: 'iwa', nom: 'Iwagakure', court: 'Iwa', surnom: 'le Village Caché de la Roche', pays: 'Pays de la Terre', kage: 'Tsuchikage', couleur: '#a5764a',
      clans: ['kamizuru', 'tsuchigumo', 'kayaku', 'hotai'], culte: 'Rites de la Ruche', kagePool: ['Rōsei', 'Ōgane', 'Mitsuha'], kageClan: 'kamizuru',
      meteo: { clair: 36, vent: 20, sable: 14, couvert: 18, orage: 8, pluie: 4 },
      accroche: 'Une forteresse taillée dans la montagne, organisée comme une ruche : chacun sa fonction, tous la même pierre.',
      note: 'Iwa est née de l’union de quatre peuples. Elle ne cherche pas à impressionner, seulement à tenir debout quand les autres s’effondrent.'
    }
  };
  A.VILLAGE_IDS = ['kiri', 'konoha', 'suna', 'oto', 'iwa'];

  /* ======================= CLANS ======================= */
  // inne = capacité héréditaire (gratuite, sans slot). tech = techniques de clan apprenables.
  A.CLANS = {
    aucun: { id: 'aucun', nom: 'Sans clan', sub: 'Famille ordinaire', desc: 'Pas de sang prestigieux, pas de secret de famille : tout ce que tu as, tu le dois à ton travail.', stat: { volonte: 1 }, inne: null, look: ['des mains marquées par le travail', 'un regard sans prétention'], tech: [] },
    /* ---- Kiri ---- */
    hozuki: { id: 'hozuki', village: 'kiri', nom: 'Hōzuki', sub: 'La Royauté des Abysses', desc: 'Aristocratie « liquide » de Kiri : raffinée, orgueilleuse, patiente. Ils gouvernent par les dettes et les alliances, mais savent être d’une brutalité totale. Leur symbole est la palourde et la perle.', stat: { esprit: 1, controle: 1 }, inne: 'suika', look: ['une peau très pâle, presque translucide', 'des dents un peu trop pointues', 'des yeux d’un gris d’eau profonde', 'une élégance froide'], tech: ['suika_fuite', 'suika_absorb', 'suika_intrusion'], secret: 'Le sang Hōzuki peut être greffé, mais à l’étranger il se désagrège, dilue le chakra et glace le cœur.' },
    karatachi: { id: 'karatachi', village: 'kiri', nom: 'Karatachi', sub: 'Les Assassins de la Brume', desc: 'Venus du Récif Brumeux, les Karatachi font de l’assassinat un rituel : le silence est la règle, la disparition la forme pure de victoire. Leur Kirisōgan perce la brume.', stat: { perception: 1, vitesse: 1 }, inne: 'kirisogan', look: ['un regard qui ne cligne presque jamais', 'une voix à peine audible', 'des gestes sans bruit'], tech: ['brume_intime', 'poison_sourd', 'rituel_visage'], secret: 'Le Rituel du Visage change tout : visage, voix, odeur, démarche. C’est de là que vient la légende de l’Homme aux Mille Visages.' },
    hoshigaki: { id: 'hoshigaki', village: 'kiri', nom: 'Hoshigaki', sub: 'Les Instincts Prédateurs', desc: 'Descendants des pêcheurs du Dock Sanglant, transformés par un monstre des abysses : branchies, peau dure, crocs. Chez eux, seule la force fait loi, et l’instinct dévore parfois la raison.', stat: { force: 1, endurance: 1 }, inne: 'instinct_requin', look: ['une peau aux reflets bleutés', 'des branchies discrètes sous l’oreille', 'une mâchoire large, des dents en crocs'], tech: ['morsure_ecume', 'chasse_banc', 'requin_noir'], secret: 'Chez les Hoshigaki, on est requin blanc (instinct dominant), bleu (tiraillé) ou noir (maître de soi). Les cellules de la lignée peuvent être greffées, au prix d’une rage que l’on ne maîtrise pas.' },
    yokushin: { id: 'yokushin', village: 'kiri', nom: 'Yokushin', sub: 'Les Sombres Esclaves', desc: 'Officiellement un grand clan loyal et mystérieux. En réalité, des êtres façonnés en laboratoire, liés à un maître Hōzuki par un sceau d’entrave de l’âme. Ils portent les péchés de leurs maîtres.', stat: { volonte: 1, endurance: 1 }, inne: 'peche', look: ['un regard étrangement vide', 'une obéissance trop parfaite', 'des gestes appris plutôt que vécus'], tech: ['entrave_ame', 'peche_colere', 'peche_gourmandise'], secret: 'Les Yokushin n’ont pas de lignée : Suigetsu Hōzuki les a créés, Nagegetsu les a rendus présentables. Les sept péchés (colère, paresse, orgueil, luxure, avarice, gourmandise, envie) sont déposés en eux par leur maître.' },
    /* ---- Konoha ---- */
    senju: { id: 'senju', village: 'konoha', nom: 'Senju', sub: 'Les Descendants de la Forêt', desc: 'Le clan de la forêt vivante : endurance, régénération, affinité naturelle avec l’énergie du monde. Chaque Senju plante un arbre à son accession au rang de Genin, qui pousse avec lui.', stat: { endurance: 1, volonte: 1 }, inne: 'cellules_senju', look: ['une carrure solide', 'une odeur de sève et de terre', 'un calme de grand arbre'], tech: ['bois_ronces', 'ermite_naturel', 'foret_vivante'], secret: 'Le Mokuton est la fusion du Suiton et du Doton. Les cellules Senju sont dangereuses pour qui n’est pas Senju : rejets, pertes de contrôle, dégradation du corps.' },
    uchiha: { id: 'uchiha', village: 'konoha', nom: 'Uchiha', sub: 'Les Démons aux Yeux Rouges', desc: 'Passionnés, fiers, loyaux jusqu’à la haine. Le Sharingan s’éveille souvent dans le deuil ou la colère. Konoha les admire et les craint à la fois, comme on craint le feu.', stat: { perception: 1, controle: 1 }, inne: 'sharingan', look: ['des yeux sombres qui se plissent trop souvent', 'une fierté tranquille', 'un regard qui lit les gestes'], tech: ['katon_gokakyu', 'genjutsu_sharingan', 'katon_ryuka'], secret: 'Les formes supérieures du Sharingan exigent des épreuves douloureuses. Seuls le chef du clan et les anciens en connaissent les conditions.' },
    hyuga: { id: 'hyuga', village: 'konoha', nom: 'Hyûga', sub: 'Les Yeux Célestes', desc: 'Aristocratie austère, gardienne des monastères. Le Byakugan voit presque tout, le Jûken frappe les tenketsu. Le clan se divise en Sôke (qui gouverne) et Bunke (qui protège, marquée d’un sceau).', stat: { perception: 1, controle: 1 }, inne: 'byakugan', look: ['des yeux de perle sans pupille visible', 'une posture irréprochable', 'une retenue qui ressemble à du mépris'], tech: ['juken_paume', 'hakke_64', 'kaiten_hyuga'], secret: 'Le sceau de la Bunke détruit les yeux à la mort du porteur, ou sur ordre de la Sôke. C’est une protection, une appartenance et une chaîne.' },
    aburame: { id: 'aburame', village: 'konoha', nom: 'Aburame', sub: 'Les Maîtres des Essaims', desc: 'Symbiotes des Kikaichû, ils vivent en retrait, patients, discrets et indispensables au renseignement du village. Chez eux, chaque membre et chaque insecte a une place.', stat: { esprit: 1, volonte: 1 }, inne: 'kikaichu', look: ['des lunettes sombres', 'un silence attentif', 'un bourdonnement très léger sous la peau'], tech: ['nuee_insectes', 'iyakaichu', 'rinkaichu'], secret: 'Les insectes réagissent aux émotions de leur hôte : la colère les agite, la tristesse les rend léthargiques. Les espèces rares (Rinkaichû, Kidaichû…) imposent de lourds sacrifices.' },
    /* ---- Suna ---- */
    jishaku: { id: 'jishaku', village: 'suna', nom: 'Jishaku', sub: 'Les Descendants du Désert', desc: 'Piliers de Suna, ils voient le désert comme un ancêtre doté d’une volonté diffuse. Ils maîtrisent le sable, lisent les tempêtes et bâtissent là où personne ne survivrait.', stat: { endurance: 1, controle: 1 }, inne: 'sable_mobile', look: ['une peau cuite par le soleil', 'un regard plissé par la lumière', 'une patience de dune'], tech: ['sakin_or', 'ermite_desert', 'sable_sepulture'], secret: 'La malédiction de Shinkuro s’éveille avec les émotions négatives et amplifie la rancune. On dit que chaque naissance peut coûter la vie de la mère.' },
    mugen: { id: 'mugen', village: 'suna', nom: 'Mugen', sub: 'La Secte des Ombres', desc: 'Mystiques et assassins du Pays des Roches, installés près du désert. Le Sōryūgan, aux iris violets, perçoit l’Inton, les intentions et les failles de l’esprit.', stat: { esprit: 1, perception: 1 }, inne: 'soryugan', look: ['des iris violets en spirale', 'un sourire absent', 'une aisance dans l’obscurité'], tech: ['genjutsu_mirage', 'inton_percee', 'etreinte_ombre'], secret: 'Nui Mugen, première à avoir pleinement éveillé le Sōryūgan, est vénérée comme une ancêtre exceptionnelle. Doni Mugen fit de Suna un empire.' },
    ayatsuri: { id: 'ayatsuri', village: 'suna', nom: 'Ayatsuri', sub: 'Les Marionnettistes', desc: 'Artisans et stratèges, les Ayatsuri manient des marionnettes à fils de chakra. Pas de don du sang : un savoir qui se transmet, et une première marionnette comme rite de passage.', stat: { controle: 1, esprit: 1 }, inne: 'fils_chakra', look: ['des doigts agiles, toujours en mouvement', 'de la sciure dans les vêtements', 'un œil d’artisan'], tech: ['marionnette_combat', 'marionnette_poison', 'deux_ames'], secret: 'Deux branches s’opposent : les Bunraku (innovation) et les Sabuku (discipline). La Marionnette aux Deux Âmes, œuvre interdite de Kuro et Shiro, errerait encore dans le désert.' },
    ensho: { id: 'ensho', village: 'suna', nom: 'Ensho', sub: 'Les Enfants des 4 Vents', desc: 'Anciens nomades guidés par les quatre vents (Aquilon, Sirocco, Zéphyr, Levant), devenus intermédiaires du commerce. Neutres, fiables, impossibles à retenir.', stat: { vitesse: 1, charisme: 1 }, inne: 'vent_interieur', look: ['des vêtements qui claquent sans vent', 'un regard toujours tourné vers l’horizon', 'un rire facile'], tech: ['lames_vent', 'vent_dore', 'sirocco'], secret: 'Le « vent intérieur » ne se transmet pas par le sang. Les Raimei, évincés du commerce par les Ensho, en gardent une rancune tenace.' },
    /* ---- Oto ---- */
    raimei: { id: 'raimei', village: 'oto', nom: 'Raimei', sub: 'Les Virtuoses du Chaos', desc: 'Ancienne lignée de caravaniers et de musiciens, évincée de Suna puis reconstruite à Oto. Ils produisent et dirigent les vibrations : ondes de choc, désorientation, écoute à grande distance.', stat: { perception: 1, controle: 1 }, inne: 'vibrations', look: ['des cheveux violets', 'une voix qui porte', 'une oreille toujours tendue'], tech: ['onde_choc', 'chant_trouble', 'resonance'], secret: 'Deux lignées divisées : les Shindorai (noblesse artistique) et les Moku No Mei, qui se privent de la vue lors d’un rite pour mieux entendre.' },
    fuma: { id: 'fuma', village: 'oto', nom: 'Fûma', sub: 'Les Ombres et les Lames', desc: 'Survivants et mercenaires des anciens Pays du Riz et du Fer, façonnés par Gin Fûma : assassins d’élite, maîtres du shuriken guidé à distance. Aucun don du sang, seulement la discipline.', stat: { vitesse: 1, perception: 1 }, inne: 'shuriken_fuma', look: ['un doigt manquant à la main gauche', 'un regard sans hésitation', 'des gestes économes'], tech: ['shuriken_guide', 'ombre_lame', 'serment_doigt'], secret: 'Le Rite du Doigt Manquant, pratiqué dès l’enfance, scelle un serment. Un Fûma déserteur devient une cible, même pour les siens.' },
    salamandre: { id: 'salamandre', village: 'oto', nom: 'Salamandre', sub: 'Les Empoisonneurs', desc: 'Clan né de Denki, orphelin devenu ninja d’Oto, qui survécut au poison de la reine Sayaka et reçut une poche à venin. Les enfants passent par la Grotte des Salamandres : un sur cinq en sort vivant.', stat: { endurance: 1, controle: 1 }, inne: 'poche_venin', look: ['un masque respiratoire', 'des veines légèrement sombres', 'une prudence de ne jamais toucher'], tech: ['souffle_toxique', 'larmes_acides', 'ermite_salamandre'], secret: 'Les Miraculés (poche naturelle) ont gagné la guerre fratricide contre les Adoptés (poche greffée, instable).' },
    kaguya: { id: 'kaguya', village: 'oto', nom: 'Kaguya', sub: 'Les Monstres Osseux', desc: 'Orphelins transformés en « monstres osseux » par les expériences de Nagane, ils ont fait de leur douleur une famille. Ils contrôlent leurs os : lames, armures, projectiles.', stat: { force: 1, endurance: 1 }, inne: 'os_source', look: ['une posture raide', 'une cicatrice au sternum', 'une tolérance étrange à la douleur'], tech: ['lames_os', 'armure_os', 'foret_os'], secret: 'Le sternum (l’Os-Source) concentre le chakra qui commande tous les autres os. Une greffe de sternum peut être fatale.' },
    /* ---- Iwa (lore écrit pour ce jeu) ---- */
    kamizuru: { id: 'kamizuru', village: 'iwa', nom: 'Kamizuru', sub: 'Les Apiculteurs', desc: 'Clan-ruche : chaque membre a une fonction, souvent héritée. Leurs phéromones guident les abeilles ; leur « miélomancie » manie le miel de leurs propres ruches. Ils tiennent la charge de Tsuchikage depuis la fondation.', stat: { esprit: 1, volonte: 1 }, inne: 'pheromones', look: ['une odeur de miel et de cire', 'un bourdonnement dans la voix', 'une obéissance discrète'], tech: ['essaim_abeilles', 'mielomancie', 'ermite_abeille'], secret: 'L’Ermite Abeille s’efface peu à peu au profit de la ruche. Les Kamizuru ont jadis tenté d’envahir le Jardin Aburame : la Guerre des Essaims.' },
    tsuchigumo: { id: 'tsuchigumo', village: 'iwa', nom: 'Tsuchigumo', sub: 'Les Fils des Cavernes', desc: 'Le peuple souterrain : ils creusent des cités dans la roche et sentent les vibrations de la terre. Sans eux, Iwa n’aurait ni galeries ni routes cachées. Ils parlent peu et n’oublient rien.', stat: { endurance: 1, perception: 1 }, inne: 'sens_vibrations', look: ['des yeux habitués à la pénombre', 'une peau pâle de cave', 'une démarche qui teste le sol'], tech: ['galerie_soudaine', 'doton_pilier', 'effondrement'], secret: 'Dans les plus anciennes galeries, ils conservent des fresques que même le Tsuchikage n’a pas le droit de voir.' },
    kayaku: { id: 'kayaku', village: 'iwa', nom: 'Kayaku', sub: 'Les Faiseurs de Tonnerre', desc: 'Le clan des explosions : il imprègne la matière de chakra explosif, perce les montagnes et détourne les rivières. Joyeux, bruyants, un peu fous, et sourds d’une oreille pour la plupart.', stat: { force: 1, controle: 1 }, inne: 'chakra_explosif', look: ['des brûlures anciennes sur les avant-bras', 'un rire fort', 'des doigts tachés de poudre'], tech: ['argile_explosive', 'mine_chakra', 'tonnerre_roche'], secret: 'Un Kayaku qui perd le contrôle de son chakra ne meurt pas seul. On leur apprend dès l’enfance à choisir l’endroit où tomber.' },
    hotai: { id: 'hotai', village: 'iwa', nom: 'Hōtai', sub: 'Les Enveloppés', desc: 'Un groupe entièrement bandé, longtemps ignoré même d’Iwa. Ils scellent leur chakra sous des bandelettes et disparaissent dans la roche. Personne n’a vu leur visage sans bandes et ils prétendent que ce n’est pas nécessaire.', stat: { vitesse: 1, volonte: 1 }, inne: 'bandelettes', look: ['un visage entièrement bandé', 'une démarche de fantôme', 'un silence parfait'], tech: ['bandes_scellantes', 'fondu_roche', 'linceul'], secret: 'Les bandelettes retiennent un chakra trop puissant pour leur corps. Les retirer, c’est choisir sa mort.' }
  };

  /* ======================= GRADES ======================= */
  A.GRADES = [
    { id: 'academie', nom: 'Élève de l’Académie', xp: 0, slots: 4, lvl: 1, desc: 'En formation. Pas encore de bandeau.' },
    { id: 'apprenti', nom: 'Apprenti Genin', xp: 70, slots: 5, lvl: 1, desc: 'Jeune diplômé : tu vas chercher ton premier bandeau.' },
    { id: 'genin', nom: 'Genin', xp: 160, slots: 6, lvl: 2, desc: 'Membre à part entière. Missions de rang D, puis C.' },
    { id: 'genin_conf', nom: 'Genin Confirmé', xp: 320, slots: 7, lvl: 3, desc: 'Fiable : missions D en autonomie, C sur demande.' },
    { id: 'tokubetsu_chunin', nom: 'Tokubetsu Chûnin', xp: 520, slots: 8, lvl: 4, desc: 'Spécialiste reconnu dans un domaine précis.' },
    { id: 'chunin', nom: 'Chûnin', xp: 820, slots: 9, lvl: 5, desc: 'Premier grade de commandement : tu diriges une équipe.' },
    { id: 'chunin_conf', nom: 'Chûnin Confirmé', xp: 1250, slots: 10, lvl: 6, desc: 'Officier expérimenté, sollicité pour sa spécialité.' },
    { id: 'tokubetsu_jonin', nom: 'Tokubetsu Jônin', xp: 1800, slots: 11, lvl: 7, desc: 'Expert à la réputation exceptionnelle dans un domaine.' },
    { id: 'jonin', nom: 'Jônin', xp: 2600, slots: 12, lvl: 8, desc: 'Officier accompli : combat, commandement, stratégie.' },
    { id: 'commandant', nom: 'Commandant Jônin', xp: 3800, slots: 14, lvl: 9, desc: 'Plus haut échelon avant le Kage. Missions de rang S.' }
  ];
  A.START_RANK = { Academie: 0, Genin: 2, Chunin: 5, Jonin: 8 };

  /* ======================= BIJUUS ======================= */
  A.BIJUU = {
    shukaku: { id: 'shukaku', nom: 'Shukaku', queues: 1, nomLong: 'l’Ichibi', animal: 'tanuki des sables', theme: 'le sable et la folie', village: 'suna', voix: 'fou', talent: 'sable',
      froid: ['Tu dors, petit sac de chair ? Moi, jamais. On a tout le temps de se parler… ou de se tuer.', 'Le sable chante ton nom. Il est si fin qu’il passe partout, tu sais. Même dans les rêves.'],
      neutre: ['Ahah ! Tu t’ennuies. Moi aussi. Trouvons quelqu’un à écraser.', 'Je préfère quand tu as peur. Mais je veux bien essayer le contraire un moment.', 'Le désert se souvient de tout. Pas toi. Ça me fait rire.'],
      lie: ['Tu n’es pas si mal comme cage. On finira peut-être par faire une bonne paire de monstres.', 'Quand tu souris comme ça, je me demande si c’est moi ou toi qui ris.'],
      rage: ['SANG ! Donne-moi du sang, gamin !', 'Laisse-moi sortir ! Une minute ! Une seule !'] },
    matatabi: { id: 'matatabi', nom: 'Matatabi', queues: 2, nomLong: 'le Nibi', animal: 'chat de flammes bleues', theme: 'les flammes bleues et la fierté', village: 'kumo', voix: 'felin', talent: 'feu',
      froid: ['Mmh. Une nouvelle prison. Elle sent le savon et la peur.', 'Ne me touche pas avec tes pensées. J’ai de la fierté, moi.'],
      neutre: ['Je ne dors pas, je me repose les yeux. Nuance.', 'Tu es plus intéressant que le précédent. À peine.', 'Mes flammes sont bleues, pas pour la beauté. Pour que tu fasses attention.'],
      lie: ['Tu sais écouter, c’est rare. Reste comme ça.', 'On forme une drôle d’équipe, toi et moi. Je n’aurais pas cru dire ça un jour.'],
      rage: ['Brûle-les ! Brûle tout !', 'Laisse-moi sortir, je vais leur apprendre ce que valent les chats !'] },
    isobu: { id: 'isobu', nom: 'Isobu', queues: 3, nomLong: 'le Sanbi', animal: 'tortue géante à trois queues', theme: 'les abysses, la brume et la lenteur', village: 'kiri', voix: 'lent', talent: 'eau',
      froid: ['…Tu es petit. Si petit. Comme un galet jeté dans mon lac.', 'Je dormais. Ils m’ont réveillé en m’enfermant. Je ne pardonne pas vite.'],
      neutre: ['L’eau est calme aujourd’hui. Pas toi. Respire… comme la marée.', 'Je ne suis pas pressé. Les montagnes, elles, ont mis dix mille ans à tomber dans la mer.', 'Tu parles aux hommes comme on lance des pierres. Essaie de les poser.'],
      lie: ['Tu m’as demandé comment j’allais. Personne ne me l’avait demandé depuis… longtemps.', 'Quand tu avances dans la brume sans peur, je me sens un peu moins prisonnier.'],
      rage: ['Qu’on me rende la mer ! Qu’on me la rende !', 'Les hommes… les hommes… toujours les hommes ! Laisse-moi les noyer !'] },
    songoku: { id: 'songoku', nom: 'Son Gokû', queues: 4, nomLong: 'le Yonbi', animal: 'singe de lave', theme: 'la lave et la fierté de guerrier', village: 'iwa', voix: 'fier', talent: 'lave',
      froid: ['Un gamin. On m’a enfermé dans un gamin. Quelle insulte.', 'Si tu veux ma force, mérite-la. À la manière des guerriers.'],
      neutre: ['Lève le menton. Un guerrier qui baisse les yeux est déjà mort.', 'Mes flammes ne mentent pas. Les tiennes non plus, parfois.', 'Entraîne-toi encore. Tes bras tremblent.'],
      lie: ['Je commence à te respecter. Ne t’en vante pas.', 'On a de la route à faire ensemble. Marche droit.'],
      rage: ['Combattons ! Maintenant ! Peu importe qui !', 'Ma lave ne s’arrête pas pour les faibles !'] },
    kokuo: { id: 'kokuo', nom: 'Kokuô', queues: 5, nomLong: 'le Gobi', animal: 'cheval-dauphin à cinq queues', theme: 'la vapeur et le calme', village: 'iwa', voix: 'calme', talent: 'vapeur',
      froid: ['Chut. Je regarde. Ce que je vois n’est pas encore clair.', 'Je ne suis pas ton ennemi. Pas encore ton ami.'],
      neutre: ['Un souffle, puis un autre. Tu sens ? C’est tout.', 'Je préfère les chemins que l’on fait à deux.', 'Tes colères passent. Les miennes aussi, quand on me laisse.'],
      lie: ['Il y a de la paix entre nous. Ne la brise pas pour un caprice.', 'Tu as bien fait. Je n’aurais pas osé le dire plus tôt.'],
      rage: ['La vapeur monte ! Tout brûle !', 'Ne me retiens pas, je n’obéirai pas !'] },
    saiken: { id: 'saiken', nom: 'Saiken', queues: 6, nomLong: 'le Rokubi', animal: 'limace géante à six queues', theme: 'l’acide et la douceur', village: 'kiri', voix: 'doux', talent: 'acide',
      froid: ['Oh, un nouveau. Comme tu as l’air fatigué. Dors, je veillerai.', 'On t’a dit que j’étais un monstre ? C’est vrai. Mais pas seulement.'],
      neutre: ['Les limaces ne se pressent jamais. Prends exemple.', 'Je préfère les jolies histoires. Raconte-m’en une.', 'La douceur n’est pas une faiblesse. C’est ce qui reste quand on a tout vu.'],
      lie: ['Tu es devenu quelqu’un que j’ai envie de protéger. C’est nouveau.', 'Ton cœur est tendre, c’est rare. N’en laisse pas faire un trophée.'],
      rage: ['Qu’ils se dissolvent ! Qu’ils se dissolvent tous !', 'Je ne veux plus être douce !'] },
    chomei: { id: 'chomei', nom: 'Chômei', queues: 7, nomLong: 'le Nanabi', animal: 'scarabée ailé à sept queues', theme: 'le vol et la poussière d’écailles', village: 'taki', voix: 'espiegle', talent: 'ailes',
      froid: ['Kyah ! Un nouveau perchoir. Il est un peu étroit.', 'Ne me regarde pas comme ça. Je suis déjà assez embarrassé.'],
      neutre: ['Tu sais voler ? Non ? Dommage.', 'Tu as faim ? Moi, j’ai surtout envie de bouger.', 'Raconte-moi un secret et je t’en dis un.'],
      lie: ['C’est drôle, tu es de bonne compagnie. Je ne m’y attendais pas.', 'Je t’aime bien. Là, je l’ai dit. Ne le répète pas.'],
      rage: ['Je vais voler ! Laisse-moi voler !', 'Quelqu’un va me le payer !'] },
    gyuki: { id: 'gyuki', nom: 'Gyûki', queues: 8, nomLong: 'le Hachibi', animal: 'bœuf-pieuvre à huit queues', theme: 'les rimes et la bravade', village: 'kumo', voix: 'rime', talent: 'encre',
      froid: ['Yo. Je suis dedans, tu es dehors. On va devoir s’arranger, mon gars.', 'Je ne rime pas pour t’amuser. C’est une habitude de vieux guerrier.'],
      neutre: ['Le chakra a du rythme. Écoute-le avant de le plier.', 'Tu as du cran, mais attention, il file vite comme la marée.', 'Un frère de cage, c’est mieux qu’un frère de sang. Parfois.'],
      lie: ['Tu as le groove, kid. On finira par s’entendre.', 'On fait équipe, tu sais. Je ne te le dirai pas deux fois.'],
      rage: ['Brise-les tous ! Et pas de pitié !', 'Je ne suis pas un chien de garde, relâche-moi !'] },
    kurama: { id: 'kurama', nom: 'Kurama', queues: 9, nomLong: 'le Kyûbi', animal: 'renard à neuf queues', theme: 'la haine et la lumière rouge', village: 'konoha', voix: 'sombre', talent: 'feu',
      froid: ['Tiens, un autre mioche. Va-t’en, avant que je te dévore.', 'Tu veux que je t’aide ? Dans tes rêves. Dans mes cauchemars.'],
      neutre: ['La haine, ça se transmet comme le feu : par contact. Fais attention à qui tu touches.', 'Les humains disent souvent « pardon ». Ils le disent à ceux qui ne peuvent pas répondre.', 'Je te regarde grandir. Ça me déplaît d’y prendre goût.'],
      lie: ['Bon. Tu n’es pas aussi stupide que les autres. C’est déjà ça.', 'Si on doit faire équipe, autant que ce soit pour des choses qui valent le coup.'],
      rage: ['Brûle-les ! Détruis-les ! Qu’ils sachent ce que je suis !', 'Laisse-moi sortir ! Je vais leur montrer !'] }
  };
  A.BIJUU_ORDER = ['shukaku', 'matatabi', 'isobu', 'songoku', 'kokuo', 'saiken', 'chomei', 'gyuki', 'kurama'];

  /* ======================= GRAND LORE (codex) ======================= */
  // v = visible dès le début pour ce village (ou 'all'). secret:true = à découvrir en jeu.
  A.CODEX = [
    { id: 'chrono', cat: 'Monde', titre: 'Chronologie', v: 'all', texte: 'Chaos originel, puis la période du Ninshû, quand le chakra était un don de paix. Vient l’ère des Clans, qui fait du chakra un outil de guerre (ninjutsu). L’An 0, les pays et les villages ninjas sont fondés, et le calendrier moderne commence. On vit toujours dans cette période : l’espoir de stabilité est constamment contredit par les guerres, les trahisons et les ambitions.' },
    { id: 'grades', cat: 'Monde', titre: 'Les Grades', v: 'all', texte: 'Académie, Apprenti Genin, Genin, Genin Confirmé, Tokubetsu Chûnin, Chûnin, Chûnin Confirmé, Tokubetsu Jônin, Jônin, Commandant Jônin, puis Kage. Au-dessus, le Daimyô gouverne le pays mais ne commande pas les forces armées.' },
    { id: 'arts', cat: 'Monde', titre: 'Les Arts Ninja', v: 'all', texte: 'Ninjutsu, Senjutsu, Genjutsu, Bukijutsu, Fûinjutsu, Taijutsu, Kenjutsu, Iryô Ninjutsu, Dôjutsu et Juinjutsu. Un ninja complet maîtrise rarement plus de deux ou trois de ces arts : ses « slots » de techniques sont limités.' },
    { id: 'pays', cat: 'Monde', titre: 'Les Grandes Puissances', v: 'all', texte: 'Six puissances militaires : Foudre (Kumo), Terre (Iwa), Pluie (Ame), Herbe (Kusa), Cascades (Taki), Neiges (Yuki). Et au-dessus, les grands villages : Feu (Konoha), Vent (Suna), Eau (Kiri), Son (Oto). Autour, onze pays neutres : Sources Chaudes, Roches, Rivières, Thé, Nouilles, Marécages, Vagues, Cerisiers, Oiseaux, Silence, Volcans.' },
    { id: 'ermites', cat: 'Monde', titre: 'Les Ermites', v: 'all', texte: 'Chaque village a ses propres animaux sages. Kiri : Tortue, Orque, Requin. Konoha : Crapaud (Mont Myôboku), Limace (Shikkotsu), Cerf. Suna : Scorpion, Caméléon, Ver des sables. Oto : Serpent (Ryûshi), Singe, Chauve-souris. Iwa : Roche vivante, Bélier. Kumo : Rapace-tonnerre, Panthère. Ame : Raie, Salamandre noire. Kusa : Mante, Araignée. Taki : Héron, Carpe-dragon. Yuki : Lynx, Loup blanc. À cela s’ajoutent les ermites de clan : Naturel (Senju), Désertique (Jishaku), Salamandre, Abeille (Kamizuru).' },
    { id: 'cultes', cat: 'Monde', titre: 'Les Cultes', v: 'all', texte: 'Quatre cultes dominent : le Culte de Jashin (Oto) glorifie la souffrance et le sacrifice ; le Monastère des Moines (Konoha) prône l’harmonie ; le Culte du Soleil (Suna) cherche une purification absolue ; le Théâtre de la Brume (Kiri) croit que l’existence est une vaste représentation.' },
    { id: 'bijuu', cat: 'Monde', titre: 'Les Démons à Queues', v: 'all', texte: 'Neuf êtres de chakra pur, de une à neuf queues. Shukaku, Matatabi, Isobu, Son Gokû, Kokuô, Saiken, Chômei, Gyûki, Kurama. Les villages les scellent dans des êtres humains, les jinchûriki, comme armes, symboles… et prisons vivantes.' },
    { id: 'jinchuriki', cat: 'Monde', titre: 'Les Jinchûriki', v: 'all', texte: 'Un jinchûriki est le réceptacle d’un démon à queues. Le sceau retient la bête mais ne la fait pas obéir : le lien se construit, ou se brise. Colère et haine érodent le sceau ; l’écoute et la confiance le renforcent.' },
    /* Kiri */
    { id: 'kiri_origines', cat: 'Kiri', titre: 'La Naissance de Kiri', v: 'kiri', texte: 'Un archipel d’îles séparées par les courants et la brume. Des équipages pirates, des lignées armées, des guerres de pêche sans fin. Quatre puissances se disputent l’île principale : Hōzuki, Karatachi, Hoshigaki, Yuki. Gendagetsu Hōzuki devient le premier Mizukage et unifie l’archipel, « non par la paix, mais par le sang ».' },
    { id: 'kiri_yuki', cat: 'Kiri', titre: 'Les Yuki, exilés', v: 'kiri', texte: 'Les Yuki ont refusé de reconnaître l’autorité de Gendagetsu. Chassés, exécutés, ils ont fui vers le nord, jusqu’au Pays des Neiges, où ils ont fondé Yukigakure. Aider un Yuki fut un crime pouvant condamner toute une maison.' },
    { id: 'kiri_mizukage', cat: 'Kiri', titre: 'Le Mizukage', v: 'kiri', texte: 'La charge ne s’obtient pas par vote : par la force, les pactes, l’élimination des rivaux. Les Hōzuki dominent le trône. Le Mizukage tient le Conseil de la Brume, les sabreurs, les Yokushin et le Bâton de Korabu.' },
    { id: 'kiri_epees', cat: 'Kiri', titre: 'Les Sept Épées de la Brume', v: 'kiri', texte: 'Rangetsu Hōzuki a fait rassembler les sept lames des sabreurs. Ces épées sont devenues l’institution des épéistes de Kiri, élevés au rang d’ordre quasi sacré sous Kazuyori Karatachi.' },
    { id: 'kiri_fosse', cat: 'Kiri', titre: 'La Fosse Sanglante', v: 'kiri', texte: 'Arène où l’on a forcé des enfants, des prisonniers et des shinobi à s’affronter. Kazuyori Karatachi en a fait un spectacle. On ne l’évoque guère, mais certains instructeurs de l’Académie en gardent les méthodes.' },
    { id: 'kiri_hozuki', cat: 'Kiri', titre: 'Hōzuki', v: 'kiri', texte: '« La Royauté des Abysses. » Liquéfaction, patience, dettes d’honneur. « Les Hōzuki ne prennent pas toujours le trône. » Leur ambition est collective : le clan avant l’individu.' },
    { id: 'kiri_karatachi', cat: 'Kiri', titre: 'Karatachi', v: 'kiri', texte: '« Les Assassins de la Brume. » Venus du Récif Brumeux, ils tuent en silence et prônent l’effacement. « Un meurtre parfait ne laisse pas un cadavre. Il laisse un doute. »' },
    { id: 'kiri_hoshigaki', cat: 'Kiri', titre: 'Hoshigaki', v: 'kiri', texte: '« Les Instincts Prédateurs. » Pointe de lance de Kiri, spécialistes du combat maritime. Leur instinct est leur héritage et leur danger.' },
    { id: 'kiri_yokushin_off', cat: 'Kiri', titre: 'Yokushin (version officielle)', v: 'kiri', texte: 'Un grand clan loyal et mystérieux, apparu à Kiri. Ils servent les Hōzuki avec une fidélité absolue.' },
    { id: 'kiri_yokushin_vrai', cat: 'Kiri', titre: 'Yokushin (ce qu’on ne dit pas)', v: 'kiri', secret: true, texte: 'Pas de lignée, pas de terres, pas d’ancêtres : des êtres créés dans des laboratoires sous-marins, pour servir. Liés à leur maître par un sceau d’entrave de l’âme qui punit toute désobéissance par la douleur, l’étouffement ou la paralysie. Ils portent les péchés de leur maître. Plus ils vieillissent, plus le péché prend de place, jusqu’à pouvoir se retourner contre le maître.' },
    { id: 'kiri_gendagetsu', cat: 'Kiri', titre: 'Le rendez-vous de Gendagetsu', v: 'kiri', secret: true, texte: 'Les chefs Karatachi, Hoshigaki et Yuki ont été attirés dans une caverne sous prétexte de négociations. Gendagetsu s’est liquéfié, a pénétré leurs corps et s’est solidifié à l’intérieur. Ils sont morts de l’intérieur. Il a imposé la paix.' },
    { id: 'kiri_cellules', cat: 'Kiri', titre: 'Cellules et greffes', v: 'kiri', secret: true, texte: 'Les cellules Hōzuki et Hoshigaki peuvent être prélevées et greffées, mais le corps receveur se désagrège, se déforme ou rejette le greffon. Les laboratoires et les trafiquants les convoitent. Les clans reprennent donc toujours les dépouilles de leurs morts.' },
    { id: 'kiri_theatre', cat: 'Kiri', titre: 'Le Théâtre de la Brume', v: 'kiri', texte: 'Un culte qui tient la vie pour une représentation : chacun joue un rôle, chaque mort est une sortie de scène. Ses fidèles portent des masques de cérémonie.' },
    { id: 'kiri_isobu', cat: 'Kiri', titre: 'Isobu, le Sanbi', v: 'kiri', texte: 'Tortue géante à trois queues, habitante des lacs et des abysses. Le seigneur de Kiri l’a fait sceller dans son propre fils.' },
    /* Konoha */
    { id: 'konoha_origines', cat: 'Konoha', titre: 'La Trêve', v: 'konoha', texte: 'Konoha est née d’une trêve entre des familles condamnées à se combattre depuis des générations. Hashirama Senju et Madara Uchiha l’ont fondée ; d’autres clans ont rejoint l’alliance : Hyûga, Aburame… D’où la Volonté du Feu : protéger le village comme une famille.' },
    { id: 'konoha_clans', cat: 'Konoha', titre: 'Les Quatre Clans', v: 'konoha', texte: 'Senju (« les Descendants de la Forêt »), Uchiha (« les Démons aux Yeux Rouges »), Hyûga (« les Yeux Célestes »), Aburame (« les Maîtres des Essaims »).' },
    { id: 'konoha_hyuga_sceau', cat: 'Konoha', titre: 'Le sceau de la Bunke', v: 'konoha', secret: true, texte: 'Les Bunke portent un sceau sur le front : il détruit leurs yeux à leur mort ou sur ordre de la Sôke. Il protège le Byakugan, et enchaîne ceux qui le portent.' },
    { id: 'konoha_guerre_essaims', cat: 'Konoha', titre: 'La Guerre des Essaims', v: 'konoha', secret: true, texte: 'Les Kamizuru d’Iwa ont tenté de s’emparer des Kikaichû et du Jardin Aburame. Hashirama a rallié les clans pour défendre le nord : un tournant dans l’unité de Konoha.' },
    /* Suna */
    { id: 'suna_origines', cat: 'Suna', titre: 'Le Désert', v: 'suna', texte: 'Shibuki Jishaku a fondé Suna autour d’une oasis. Mugen, Ayatsuri et Ensho ont rejoint le village. Le désert est un ancêtre : on lui demande permission avant de le franchir.' },
    { id: 'suna_invasion', cat: 'Suna', titre: 'L’invasion d’Iwa', v: 'suna', secret: true, texte: 'Sous le Kazekage Doni Mugen, Suna a envahi Iwa, son alliée de toujours. Les routes et les accords militaires ont été retournés contre elle. Suna s’est retirée sans l’anéantir, mais Iwa ne l’a jamais oublié.' },
    { id: 'suna_clans', cat: 'Suna', titre: 'Les Quatre Clans', v: 'suna', texte: 'Jishaku (« Descendants du Désert »), Mugen (« Secte des Ombres »), Ayatsuri (« Marionnettistes »), Ensho (« Enfants des 4 Vents »).' },
    /* Oto */
    { id: 'oto_origines', cat: 'Oto', titre: 'Le Refuge', v: 'oto', texte: 'Oto a été fondé sur les anciennes terres des Rizières et du Fer, pour accueillir orphelins, parias, hérétiques et déserteurs. On y valorise l’expérimentation, le dépassement des limites imposées par les anciennes puissances.' },
    { id: 'oto_clans', cat: 'Oto', titre: 'Les Quatre Clans', v: 'oto', texte: 'Raimei (« Virtuoses du Chaos »), Fûma (« Ombres et Lames »), Salamandre (« Empoisonneurs »), Kaguya (« Monstres Osseux »).' },
    { id: 'oto_kaguya_secret', cat: 'Oto', titre: 'Nagane et la descendance de Kagaya', v: 'oto', secret: true, texte: 'On dit que Nagane a fait disparaître la lignée de la princesse Kagaya pour que nul ne questionne l’origine du nom des Kaguya.' },
    /* Iwa */
    { id: 'iwa_origines', cat: 'Iwa', titre: 'La Roche et la Ruche', v: 'iwa', texte: 'Iwa naît de l’union de quatre peuples : les Kamizuru (apiculteurs), le peuple souterrain (Tsuchigumo, qui bâtit les cités dans la roche), le clan des explosions (Kayaku, qui perce les montagnes) et les Enveloppés (Hōtai, silencieux et bandés). Le village-forteresse est protégé par falaises, tunnels et routes conçues pour perdre les envahisseurs.' },
    { id: 'iwa_tsuchikage', cat: 'Iwa', titre: 'Le Tsuchikage', v: 'iwa', texte: 'Le premier Tsuchikage, un Kamizuru, a fait de la philosophie de la ruche une doctrine nationale : chaque rôle compte, la hiérarchie est la structure. L’actuel Tsuchikage, lui aussi Kamizuru, reconstruit routes et sentiment de stabilité après la guerre contre Suna.' },
    { id: 'iwa_trahison', cat: 'Iwa', titre: 'La Trahison de Suna', v: 'iwa', texte: 'Pendant des générations, Iwa et Suna ont combattu côte à côte. Puis le Kazekage Doni Mugen a envahi Iwa. Les accords militaires anciens ont été retournés contre elle. Pour beaucoup d’habitants, c’est la plus grande trahison de leur histoire.' },
    { id: 'iwa_hotai_secret', cat: 'Iwa', titre: 'Sous les bandelettes', v: 'iwa', secret: true, texte: 'Les Hōtai se disent « enveloppés » par choix. La vérité est plus rude : leurs bandelettes retiennent un chakra trop puissant pour leurs corps. Ceux qui les retirent n’y survivent pas.' }
  ];
})();
