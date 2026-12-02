/* Atlas GM FR — Capacités supplémentaires des clans existants + dons passifs de TOUS les clans.
   Chaque clan dispose : d'un don inné actif, de 5+ techniques aux mécaniques propres, et d'un don passif permanent. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const t = A.defTech;
  // [clan, id, nom, art, rang, type, fx, desc, sp, extra]
  const X = [
    /* KIRI */
    ['hozuki', 'suika_goutte', 'Suika : Goutte d’acier', 'Ninjutsu', 'C', 'atk', 'durcit une goutte de son propre corps et la projeta comme une balle', 'Ignore la garde.', 'pierce', { pow: 15 }],
    ['hozuki', 'suika_fleuve', 'Suika : Fleuve de soi', 'Ninjutsu', 'A', 'buff', 'laissa son corps couler, diluant chaque coup dans l’eau', 'Régénère et absorbe 3 coups.', 'armor', { req: { rank: 3 } }],
    ['karatachi', 'lame_brume', 'Lame de brume', 'Kenjutsu', 'C', 'atk', 'sortit de la brume, lame déjà levée', 'Saignement garanti.', 'bleed', { pow: 16 }],
    ['karatachi', 'disparition_brume', 'Disparition dans la brume', 'Ninjutsu', 'B', 'def', 'se fondit dans le blanc, laissant une silhouette vide', 'Absorbe les 3 prochains coups.', 'armor'],
    ['hoshigaki', 'samehada_coup', 'Coup de Samehada', 'Kenjutsu', 'B', 'atk', 'abattit une lame hérissée d’écailles qui buvait le chakra', 'Aspire le chakra adverse.', 'drain_ck', { pow: 26 }],
    ['hoshigaki', 'vague_requin', 'Raz-de-marée de requins', 'Suiton', 'A', 'atk', 'souleva une vague où nageaient mille ombres dentées', 'Deux coups d’affilée.', 'double', { pow: 36, req: { rank: 4 } }],
    ['yokushin', 'peche_avarice', 'Péché d’avarice', 'Hijutsu', 'B', 'debuff', 'laissa le péché lui souffler tout ce que l’autre possédait', 'Aspire le chakra adverse.', 'drain_ck'],
    ['yokushin', 'peche_paresse', 'Péché de paresse', 'Hijutsu', 'B', 'debuff', 'laissa le péché de paresse tomber sur l’adversaire, lourd comme du plomb', 'Ralentit l’adversaire.', 'slow'],
    /* KONOHA (anciens) */
    ['senju', 'mokuton_cage', 'Mokuton : Cage de bois', 'Mokuton', 'B', 'debuff', 'fit jaillir du sol des racines qui se refermèrent comme des barreaux', 'Entrave l’adversaire.', 'bind'],
    ['senju', 'regeneration_senju', 'Régénération Senju', 'Iryô', 'C', 'heal', 'laissa ses cellules se réparer d’elles-mêmes', 'Soigne et régénère.', 'regen', { heal: 22 }],
    ['uchiha', 'phenix_sceau', 'Katon : Phénix en cendres', 'Ninjutsu', 'B', 'atk', 'cracha de multiples petites flammes, volées d’oiseaux en feu', 'Deux coups d’affilée : brûlure.', 'double', { pow: 24 }],
    ['uchiha', 'sharingan_copie', 'Sharingan : Lecture des gestes', 'Dôjutsu', 'B', 'debuff', 'fixa l’adversaire, ses yeux tournant lentement', 'Marque l’adversaire.', 'mark'],
    ['hyuga', 'juken_fermeture', 'Jûken : Fermeture des points', 'Taijutsu', 'B', 'debuff', 'frappa précisément les tenketsu, un à un', 'Bloque le chakra.', 'blockck'],
    ['hyuga', 'hakke_kusho', 'Hakke Kûshô : Paume du vide', 'Taijutsu', 'B', 'atk', 'poussa du plat de la main un souffle d’air comprimé', 'Ignore la garde.', 'pierce', { pow: 24 }],
    ['aburame', 'insecte_parasite', 'Parasite de chakra', 'Kikaichû', 'C', 'debuff', 'lâcha un insecte qui se colla à l’ennemi et but son chakra', 'Aspire le chakra adverse.', 'drain_ck'],
    ['aburame', 'mur_insectes', 'Mur d’insectes', 'Kikaichû', 'B', 'def', 'dressa un mur vivant, bourdonnant, impénétrable', 'Absorbe les 3 prochains coups.', 'armor'],
    /* SUNA */
    ['jishaku', 'fer_sable', 'Armure de sable de fer', 'Jishaku', 'C', 'def', 'fit adhérer à sa peau une carapace de limaille', 'Absorbe les 3 prochains coups.', 'armor'],
    ['jishaku', 'tempete_or', 'Tempête d’or', 'Jishaku', 'B', 'atk', 'fit lever une tempête de sable d’or qui hacha tout', 'Deux coups d’affilée.', 'double', { pow: 26 }],
    ['mugen', 'mirage_soif', 'Mirage de la soif', 'Genjutsu', 'B', 'gen', 'fit miroiter une oasis dans l’œil de l’adversaire, puis la retira', 'Affaiblit l’adversaire.', 'weak', { st: { k: 'confus', n: 2, p: 0.6 } }],
    ['mugen', 'dune_miroir', 'Miroir des dunes', 'Genjutsu', 'B', 'def', 'dressa un miroir de sable qui renvoya le coup', 'Renvoie le prochain coup.', 'reflect'],
    ['ayatsuri', 'fil_etrangleur', 'Fil étrangleur', 'Kugutsu', 'B', 'debuff', 'resserra des fils de chakra jusqu’à l’étouffement', 'Entrave l’adversaire.', 'bind'],
    ['ayatsuri', 'marionnette_bouclier', 'Marionnette-bouclier', 'Kugutsu', 'C', 'def', 'envoya sa marionnette au devant du coup', 'Absorbe les 3 prochains coups.', 'armor'],
    ['ensho', 'bourrasque_ensho', 'Bourrasque tranchante', 'Fûton', 'B', 'atk', 'lança une bourrasque qui coupait comme dix lames', 'Saignement.', 'bleed', { pow: 24 }],
    ['ensho', 'oeil_tempete', 'Œil de la tempête', 'Fûton', 'A', 'def', 'se plaça dans l’œil du vent, immobile au centre de la tourmente', 'Renvoie le prochain coup.', 'reflect', { req: { rank: 3 } }],
    /* OTO */
    ['raimei', 'cri_perçant', 'Cri étourdissant', 'Ninjutsu', 'C', 'debuff', 'poussa un cri qui fit vibrer l’os même', 'Étourdit l’adversaire.', 'stun'],
    ['raimei', 'symphonie_sismique', 'Symphonie sismique', 'Ninjutsu', 'B', 'atk', 'fit vibrer le sol sur trois notes', 'Deux coups d’affilée.', 'double', { pow: 26 }],
    ['fuma', 'etoile_jumelle', 'Étoile jumelle', 'Bukijutsu', 'C', 'atk', 'lança deux grandes étoiles en miroir', 'Deux coups d’affilée.', 'double', { pow: 16 }],
    ['fuma', 'lame_orbite', 'Lame géante en orbite', 'Bukijutsu', 'B', 'atk', 'fit tourner autour de lui une lame trop grande pour être vraie', 'Ignore la garde.', 'pierce', { pow: 28 }],
    ['salamandre', 'morsure_venimeuse', 'Morsure venimeuse', 'Ninjutsu', 'C', 'atk', 'mordit, ses crochets chargés de venin', 'Empoisonne.', 'poisonx', { pow: 15 }],
    ['salamandre', 'queue_regeneree', 'Régénération de queue', 'Iryô', 'B', 'heal', 'laissa un membre se reformer, mieux qu’avant', 'Soigne et nettoie.', 'cleanse', { heal: 24 }],
    ['kaguya', 'danse_osselets', 'Danse des osselets', 'Hijutsu', 'C', 'atk', 'fit tourner des esquilles d’os autour de ses poignets', 'Deux coups d’affilée.', 'double', { pow: 17 }],
    ['kaguya', 'pointe_os', 'Pointe de l’os', 'Hijutsu', 'A', 'atk', 'fit jaillir de son bras une lance d’os plus dure que l’acier', 'Ignore garde et armure.', 'pierce', { pow: 36, req: { rank: 3 } }],
    /* IWA */
    ['kamizuru', 'dard_reine', 'Dard de reine', 'Hijutsu', 'C', 'atk', 'planta un dard long comme un doigt', 'Empoisonne.', 'poisonx', { pow: 15 }],
    ['kamizuru', 'essaim_devorant', 'Essaim dévorant', 'Hijutsu', 'B', 'debuff', 'laissa l’essaim s’abattre sur la peau et sur le chakra', 'Aspire le chakra adverse.', 'drain_ck'],
    ['tsuchigumo', 'embuscade_sol', 'Embuscade souterraine', 'Doton', 'B', 'atk', 'jaillit de la roche sous les pieds de l’ennemi', 'Étourdit l’adversaire.', 'stun', { pow: 24 }],
    ['tsuchigumo', 'toile_roche', 'Toile de roche', 'Doton', 'B', 'debuff', 'tissa autour de l’ennemi des fils de pierre', 'Entrave l’adversaire.', 'bind'],
    ['kayaku', 'poudre_eclair', 'Poudre éclair', 'Ninjutsu', 'C', 'atk', 'lança une poignée de poudre qui s’embrasa en vol', 'Brûlure.', 'burn', { pow: 15 }],
    ['kayaku', 'cascade_explosions', 'Cascade d’explosions', 'Ninjutsu', 'A', 'atk', 'déclencha une chaîne de petites détonations', 'Deux coups d’affilée.', 'double', { pow: 38, req: { rank: 4 } }],
    ['hotai', 'etreinte_bandes', 'Étreinte de bandelettes', 'Hijutsu', 'B', 'debuff', 'fit jaillir des bandes qui enlacèrent l’adversaire', 'Entrave l’adversaire.', 'bind'],
    ['hotai', 'momie_pierre', 'Momie de pierre', 'Doton', 'A', 'def', 'se laissa envelopper de bandes tressées de pierre', 'Absorbe les 3 prochains coups.', 'armor', { req: { rank: 3 } }],
    /* KUMO */
    ['narukami', 'coup_tonnerre', 'Coup de tonnerre', 'Taijutsu', 'C', 'atk', 'frappa, et l’orage suivit une demi-seconde plus tard', 'Étourdit l’adversaire.', 'stun', { pow: 17 }],
    ['narukami', 'fureur_raikage', 'Fureur du Raikage', 'Taijutsu', 'S', 'atk', 'fut la foudre elle-même, un poing de légende', 'Dégâts colossaux, gros recul.', 'recoil', { pow: 54, req: { rank: 7 } }],
    ['amatsu', 'pluie_foudre', 'Pluie de foudre', 'Raiton', 'B', 'atk', 'appela le ciel : mille filets de foudre tombèrent', 'Deux coups d’affilée.', 'double', { pow: 24 }],
    ['amatsu', 'priere_orage', 'Prière à l’orage', 'Hijutsu', 'B', 'buff', 'récita une prière que l’orage écouta', 'Tu te meus plus vite quelques tours.', 'haste'],
    ['toka', 'epine_venin', 'Épine empoisonnée', 'Hijutsu', 'C', 'atk', 'fit pousser une épine, gorgée de sève toxique', 'Empoisonne.', 'poisonx', { pow: 15 }],
    ['toka', 'vigne_soin', 'Vigne de soin', 'Iryô', 'B', 'heal', 'fit grimper une vigne qui referma ses blessures', 'Soigne et régénère.', 'regen', { heal: 24 }],
    ['nii', 'flamme_bleue_garde', 'Flamme bleue protectrice', 'Hijutsu', 'B', 'def', 'se drapa d’une flamme bleue qui renvoyait tout ce qui la touchait', 'Renvoie le prochain coup.', 'reflect'],
    ['nii', 'griffes_flamme', 'Griffes de flamme', 'Hijutsu', 'C', 'atk', 'griffa, ses mains couvertes de feu bleu', 'Brûlure.', 'burn', { pow: 16 }],
    /* AME */
    ['kajino', 'quitte_double', 'Quitte ou double', 'Hijutsu', 'B', 'atk', 'lança les dés, sourire aux lèvres', 'Dégâts très variables (pari).', 'gamble', { pow: 24 }],
    ['kajino', 'chance_pretee', 'Chance prêtée', 'Hijutsu', 'C', 'buff', 'empruntait un peu de chance à un avenir qu’il ne verrait pas', 'Tu te meus plus vite quelques tours.', 'haste'],
    ['akuta', 'vague_collecteur', 'Vague de collecteur', 'Suiton', 'B', 'atk', 'ouvrit une vanne : un mur d’eau noire déferla', 'Étourdit l’adversaire.', 'stun', { pow: 24 }],
    ['akuta', 'odeur_egout', 'Odeur d’égout', 'Hijutsu', 'C', 'debuff', 'laissa filer une odeur qui prit à la gorge', 'Affaiblit l’adversaire.', 'weak'],
    ['kamigata', 'lame_papier', 'Lame de papier', 'Hijutsu', 'C', 'atk', 'fit se dresser une feuille aussi tranchante qu’un rasoir', 'Saignement.', 'bleed', { pow: 16 }],
    ['kamigata', 'papier_blanc', 'Papier blanc', 'Hijutsu', 'B', 'def', 'déploya mille feuilles qui absorbèrent le choc', 'Absorbe les 3 prochains coups.', 'armor'],
    ['harusame', 'pluie_lente', 'Pluie lente', 'Suiton', 'C', 'debuff', 'laissa la pluie s’alourdir sur les épaules de l’ennemi', 'Ralentit l’adversaire.', 'slow'],
    ['harusame', 'orage_pointes', 'Orage de pointes', 'Suiton', 'B', 'atk', 'fit tomber une pluie d’aiguilles liquides', 'Deux coups d’affilée.', 'double', { pow: 24 }],
    /* KUSA */
    ['kakehashi', 'chute_cable', 'Chute de câble', 'Hijutsu', 'B', 'atk', 'lâcha un câble lesté d’acier sur l’adversaire', 'Étourdit l’adversaire.', 'stun', { pow: 22 }],
    ['kakehashi', 'garde_corps', 'Garde-corps', 'Hijutsu', 'C', 'def', 'dressa un garde-corps de chakra entre eux deux', 'Absorbe les 3 prochains coups.', 'armor'],
    ['takeno', 'fleche_bambou', 'Flèche de bambou', 'Hijutsu', 'C', 'atk', 'tira une pointe de bambou taillée sur place', 'Ignore la garde.', 'pierce', { pow: 16 }],
    ['takeno', 'bambou_ployant', 'Bambou ployant', 'Hijutsu', 'B', 'def', 'se fit plier le bambou, qui renvoya l’élan', 'Renvoie le prochain coup.', 'reflect'],
    ['kabi', 'spores_paralysantes', 'Spores paralysantes', 'Hijutsu', 'B', 'debuff', 'laissa une poudre de spores se poser sur l’ennemi', 'Étourdit l’adversaire.', 'stun'],
    ['kabi', 'tapis_moisissure', 'Tapis de moisissure', 'Hijutsu', 'C', 'debuff', 'couvrit le sol d’une moisissure glissante', 'Ralentit l’adversaire.', 'slow'],
    ['tabibito', 'pas_feutre', 'Pas feutré', 'Hijutsu', 'C', 'buff', 'prit le pas silencieux du voyageur aguerri', 'Tu te meus plus vite quelques tours.', 'haste'],
    ['tabibito', 'piege_sentier', 'Piège de sentier', 'Hijutsu', 'B', 'debuff', 'referma sur l’ennemi un piège posé sur le sentier', 'Entrave l’adversaire.', 'bind'],
    /* TAKI */
    ['eiyu', 'rugissement_heros', 'Rugissement du héros', 'Hijutsu', 'B', 'buff', 'poussa un cri de héros qui raffermit les genoux', 'Absorbe 3 coups.', 'armor'],
    ['eiyu', 'chute_vaillante', 'Chute vaillante', 'Taijutsu', 'B', 'atk', 'se jeta en avant malgré ses blessures', 'Plus fort quand tu es blessé.', 'lowhp', { pow: 26 }],
    ['mizuhara', 'cascade_ascendante', 'Cascade ascendante', 'Suiton', 'B', 'atk', 'fit remonter la cascade vers le ciel', 'Deux coups d’affilée.', 'double', { pow: 24 }],
    ['mizuhara', 'brume_cascade', 'Brume de cascade', 'Suiton', 'C', 'def', 'se cacha dans l’embrun d’une cascade', 'Absorbe les 3 prochains coups.', 'armor'],
    ['one', 'ecorce_monde', 'Écorce de l’arbre-monde', 'Hijutsu', 'B', 'def', 'se couvrit d’une écorce vieille de mille ans', 'Absorbe les 3 prochains coups.', 'armor'],
    ['one', 'fouet_racines', 'Fouet de racines', 'Hijutsu', 'C', 'atk', 'claqua un fouet de racines vivantes', 'Saignement.', 'bleed', { pow: 16 }],
    ['horen', 'priere_source', 'Prière de source', 'Iryô', 'B', 'heal', 'laissa la prière couler comme de l’eau claire', 'Soigne et régénère.', 'regen', { heal: 26 }],
    ['horen', 'eclat_aube', 'Éclat de l’aube', 'Hijutsu', 'C', 'debuff', 'lâcha un éclat de lumière dans l’œil de l’adversaire', 'Terrorise l’adversaire.', 'fear'],
    /* YUKI */
    ['yuki', 'lance_givre', 'Lance de givre', 'Hyôton', 'B', 'atk', 'fit surgir une lance de glace plus fine qu’un fil', 'Ignore la garde.', 'pierce', { pow: 26 }],
    ['yuki', 'tombeau_glace', 'Tombeau de glace', 'Hyôton', 'A', 'debuff', 'referma autour de l’ennemi un cercueil de glace', 'Entrave l’adversaire.', 'bind', { req: { rank: 3 } }],
    ['kazahana', 'blizzard_petales', 'Blizzard de pétales', 'Genjutsu', 'B', 'gen', 'fit tomber une neige de pétales qui brouilla le monde', 'Confusion.', 'confuse', { st: { k: 'confus', n: 3, p: 0.7 } }],
    ['kazahana', 'fleur_neige', 'Fleur de neige', 'Iryô', 'C', 'heal', 'posa une fleur de neige sur la plaie', 'Soigne et nettoie.', 'cleanse', { heal: 14 }],
    ['shirogane', 'engrenage_broyeur', 'Engrenage broyeur', 'Hijutsu', 'B', 'atk', 'lança un engrenage de fer, immense, dans la mêlée', 'Étourdit l’adversaire.', 'stun', { pow: 24 }],
    ['shirogane', 'blindage', 'Blindage', 'Hijutsu', 'C', 'def', 'rabattit des plaques d’acier sur lui', 'Absorbe les 3 prochains coups.', 'armor'],
    ['okami', 'morsure_loup', 'Morsure de loup', 'Taijutsu', 'C', 'atk', 'mordit, brutal, avec une grâce de bête', 'Saignement.', 'bleed', { pow: 16 }],
    ['okami', 'meute_banquise', 'Meute de la banquise', 'Hijutsu', 'B', 'util', 'hurla : la meute surgit du blanc', 'La meute attaque 3 tours.', 'ally', { ally: 'la meute', pow: 20 }]
  ];
  X.forEach((r) => { t(r[1], r[2], r[3], r[4], r[5], r[6], Object.assign({ clan: r[0], desc: r[7], sp: r[8] }, r[9] || {})); if (A.CLANS[r[0]] && A.CLANS[r[0]].tech.indexOf(r[1]) < 0) A.CLANS[r[0]].tech.push(r[1]); });

  /* ---------- Dons passifs (permanents, hors combat comme en combat) ---------- */
  // m : hp, ck (maxima), dodge (% esquive), crit, dr (réduction par coup), regenHp / regenCk (par tour de combat), poisonImm, chk {caractéristique: bonus aux jets}
  const P = (id, nom, m) => { A.CLAN_PASSIVE[id] = { nom, m }; };
  A.CLAN_PASSIVE = {};
  P('hozuki', 'Corps d’eau', { dr: 2, chk: { endurance: 1 } }); P('karatachi', 'Mains de brume', { dodge: 5, crit: 0.03, chk: { perception: 1 } });
  P('hoshigaki', 'Appétit du requin', { hp: 12, regenCk: 1 }); P('yokushin', 'Corps de serviteur', { dr: 1, poisonImm: 1 });
  P('senju', 'Vitalité des Senju', { hp: 10, regenHp: 1 }); P('uchiha', 'Œil précoce', { crit: 0.06, chk: { perception: 1 } });
  P('hyuga', 'Vision absolue', { dodge: 4, chk: { perception: 2 } }); P('aburame', 'Colonie intérieure', { regenCk: 1, chk: { controle: 1 } });
  P('nara', 'Esprit d’échiquier', { chk: { esprit: 2 } }); P('akimichi', 'Constitution colossale', { hp: 18, dr: 1 });
  P('yamanaka', 'Voix qui rassure', { chk: { charisme: 2 } }); P('inuzuka', 'Flair de meute', { dodge: 3, chk: { perception: 2 } });
  P('sarutobi', 'Volonté du Feu', { ck: 10, chk: { volonte: 1 } }); P('hatake', 'Instinct du croc', { crit: 0.05, dodge: 3 });
  P('yuhi', 'Sens des illusions', { ck: 6, chk: { esprit: 1, perception: 1 } }); P('kurama', 'Réservoir de rêves', { ck: 12, chk: { esprit: 1 } });
  P('uzumaki', 'Vitalité spirale', { hp: 15, ck: 15, regenHp: 1 }); P('shimura', 'Froideur de la Racine', { dr: 1, chk: { volonte: 2 } });
  P('namikaze', 'Éclair dans les jambes', { dodge: 7, chk: { vitesse: 1 } });
  P('jishaku', 'Peau de sable', { dr: 2, chk: { controle: 1 } }); P('mugen', 'Esprit du désert', { dodge: 3, chk: { esprit: 1 } });
  P('ayatsuri', 'Doigts de fil', { ck: 8, chk: { controle: 1 } }); P('ensho', 'Cœur de tempête', { hp: 6, chk: { force: 1 } });
  P('raimei', 'Oreille absolue', { dodge: 4, chk: { vitesse: 1 } }); P('fuma', 'Œil du tireur', { crit: 0.04, chk: { force: 1 } });
  P('salamandre', 'Sang de salamandre', { poisonImm: 1, regenHp: 1 }); P('kaguya', 'Os de fer', { hp: 14, dr: 1 });
  P('kamizuru', 'Vol d’abeille', { dodge: 5, chk: { perception: 1 } }); P('tsuchigumo', 'Peau de roche', { dr: 2, chk: { endurance: 1 } });
  P('kayaku', 'Œil du démolisseur', { crit: 0.05, chk: { controle: 1 } }); P('hotai', 'Chair scellée', { regenHp: 2, chk: { endurance: 1 } });
  P('narukami', 'Foudre dans les os', { dr: 2, hp: 8 }); P('amatsu', 'Lecteur d’orage', { ck: 6, chk: { perception: 2 } });
  P('toka', 'Sève vive', { regenHp: 1, poisonImm: 1 }); P('nii', 'Flamme bleue', { ck: 14, regenCk: 1 });
  P('kajino', 'Veine du joueur', { crit: 0.04, chk: { charisme: 2 } }); P('akuta', 'Estomac d’égout', { poisonImm: 1, dr: 1, chk: { endurance: 1 } });
  P('kamigata', 'Doigts de papier', { dodge: 4, chk: { esprit: 1 } }); P('harusame', 'Sens de la pluie', { dodge: 3, chk: { perception: 2 } });
  P('kakehashi', 'Équilibre de pont', { chk: { vitesse: 1, force: 1 } }); P('takeno', 'Corps de bambou', { dr: 1, regenHp: 1 });
  P('kabi', 'Poumons de spores', { poisonImm: 1, ck: 6 }); P('tabibito', 'Pas du voyageur', { dodge: 3, chk: { charisme: 1, perception: 1 } });
  P('eiyu', 'Cœur de héros', { hp: 12, chk: { volonte: 1 } }); P('mizuhara', 'Souffle de cascade', { regenHp: 1, ck: 8 });
  P('one', 'Écorce d’arbre', { dr: 2 }); P('horen', 'Bénédiction de la Source', { regenCk: 1, chk: { esprit: 1 } });
  P('yuki', 'Maîtrise du froid', { ck: 8, chk: { controle: 2 } }); P('kazahana', 'Pas de neige', { dodge: 5 });
  P('shirogane', 'Chair d’acier', { dr: 2, hp: 6 }); P('okami', 'Instinct de loup', { crit: 0.05, chk: { perception: 1 } });

  const LAB = { hp: (v) => '+' + v + ' PV max', ck: (v) => '+' + v + ' chakra max', dodge: (v) => '+' + v + ' % d’esquive', crit: (v) => '+' + Math.round(v * 100) + ' % de critique', dr: (v) => '−' + v + ' dégâts par coup reçu', regenHp: (v) => '+' + v + ' PV par tour de combat', regenCk: (v) => '+' + v + ' chakra par tour de combat', poisonImm: () => 'immunité au poison' };
  A.passiveText = (clanId) => {
    const p = A.CLAN_PASSIVE[clanId]; if (!p) return '';
    const parts = Object.keys(p.m).filter((k) => k !== 'chk').map((k) => LAB[k](p.m[k]));
    Object.keys(p.m.chk || {}).forEach((k) => { const nm = A.STAT_NAME[k].toLowerCase(); parts.push('+' + p.m.chk[k] + ' aux jets ' + (/^[aeiouyéèh]/.test(nm) ? 'd’' : 'de ') + nm); });
    return p.nom + ' : ' + parts.join(', ') + '.';
  };
})();
