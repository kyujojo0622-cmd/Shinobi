/* Atlas GM FR — Données : noms, traits, origines, techniques, objets, lieux. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});

  /* ---------- Caractéristiques ---------- */
  A.STATS = [
    ['force', 'Force', 'Puissance physique, coups, port de charges'],
    ['vitesse', 'Vitesse', 'Réflexes, esquive, initiative'],
    ['endurance', 'Endurance', 'Points de vie, résistance, récupération'],
    ['controle', 'Contrôle', 'Maîtrise et réserve de chakra'],
    ['esprit', 'Esprit', 'Intelligence, stratégie, savoir'],
    ['perception', 'Perception', 'Vigilance, traque, détection'],
    ['volonte', 'Volonté', 'Résistance mentale, genjutsu, bijuu'],
    ['charisme', 'Charisme', 'Présence, persuasion, ruse sociale']
  ];
  A.STAT_IDS = A.STATS.map((s) => s[0]);
  A.STAT_NAME = {}; A.STATS.forEach((s) => (A.STAT_NAME[s[0]] = s[1]));

  A.ELEMENTS = { suiton: 'Suiton (eau)', katon: 'Katon (feu)', futon: 'Fûton (vent)', raiton: 'Raiton (foudre)', doton: 'Doton (terre)' };
  A.AFF_BY_VILLAGE = { kiri: ['suiton', 'suiton', 'raiton', 'futon'], konoha: ['katon', 'doton', 'futon', 'suiton', 'raiton'], suna: ['futon', 'doton', 'katon', 'raiton'], oto: ['raiton', 'futon', 'katon', 'suiton'], iwa: ['doton', 'doton', 'katon', 'raiton'] };

  /* ---------- Noms ---------- */
  A.NOMS = {
    m: ['Akira', 'Daichi', 'Eiji', 'Fumio', 'Genta', 'Hideo', 'Isamu', 'Jirō', 'Kaito', 'Kenji', 'Kōhei', 'Makoto', 'Naoki', 'Noboru', 'Ren', 'Ryūji', 'Satoshi', 'Shinji', 'Takeshi', 'Tetsuya', 'Tōru', 'Yasuo', 'Yūto', 'Daisuke', 'Gorō', 'Masaru', 'Sōta', 'Tatsuya', 'Hiroshi', 'Kazuo', 'Mamoru', 'Osamu', 'Shun', 'Taiga', 'Rikuto', 'Jūrō', 'Kyōsuke', 'Ichirō', 'Hayate', 'Raito'],
    f: ['Aiko', 'Akemi', 'Ayame', 'Chiyo', 'Emi', 'Fuyu', 'Hana', 'Haruka', 'Kaede', 'Kasumi', 'Kiyomi', 'Mai', 'Michiko', 'Midori', 'Mio', 'Natsuki', 'Noriko', 'Rei', 'Rin', 'Setsuko', 'Suzu', 'Tomoe', 'Umi', 'Yōko', 'Ayumi', 'Chie', 'Fumiko', 'Izumi', 'Kaori', 'Megumi', 'Nanami', 'Reiko', 'Sumire', 'Tsubaki', 'Yuna', 'Madoka'],
    civil: ['Tanabe', 'Mizuno', 'Kuroiwa', 'Aoki', 'Nakagawa', 'Sakamoto', 'Ishida', 'Morita', 'Hayashi', 'Kondō', 'Matsuda', 'Fujita', 'Okada', 'Kawai', 'Nomura', 'Inoue', 'Takagi', 'Shimizu', 'Yamane', 'Ogawa', 'Harada', 'Miyake', 'Sugiyama', 'Arai'],
    hozukiM: ['Ukigetsu', 'Haigetsu', 'Takegetsu', 'Sōgetsu', 'Umigetsu', 'Mizugetsu', 'Kōgetsu', 'Tōgetsu'],
    hozukiF: ['Hisame', 'Shizuku', 'Nagisa', 'Shiona', 'Mizuki', 'Tsuyu', 'Shigure']
  };

  A.TRAITS = ['prudent', 'impulsif', 'loyal', 'ambitieux', 'rêveur', 'sceptique', 'fier', 'doux', 'rancunier', 'curieux', 'taciturne', 'blagueur', 'discipliné', 'cruel', 'compatissant', 'calculateur'];
  A.TRAIT_DESC = { prudent: 'pèse chaque pas', impulsif: 'agit d’abord, réfléchit après', loyal: 'ne trahit jamais les siens', ambitieux: 'vise toujours plus haut', 'rêveur': 'a la tête ailleurs', sceptique: 'doute de tout, surtout des promesses', fier: 'ne baisse jamais les yeux', doux: 'cherche la paix avant tout', rancunier: 'n’oublie jamais une offense', curieux: 'veut tout comprendre', taciturne: 'parle peu, observe beaucoup', blagueur: 'plaisante même quand il ne faut pas', discipliné: 'tient ses règles comme une armure', cruel: 'trouve du plaisir dans la peur des autres', compatissant: 'souffre avec ceux qui souffrent', calculateur: 'tout est un échange' };

  /* ---------- Origines (passé du personnage) ---------- */
  A.ORIGINES = [
    { id: 'ninja', nom: 'Famille de shinobi', stat: { vitesse: 1 }, ryo: 400, famille: ['mere', 'pere'], desc: 'Tes parents portent le bandeau. Tu as grandi au milieu des armes et des récits de mission.' },
    { id: 'noble', nom: 'Héritier(e) d’une grande famille', stat: { charisme: 1, esprit: 1 }, ryo: 1200, famille: ['mere', 'pere', 'frere'], desc: 'Ton nom ouvre des portes et attire des regards. On attend beaucoup de toi.' },
    { id: 'orphelin', nom: 'Orphelin(e)', stat: { volonte: 1, perception: 1 }, ryo: 80, famille: [], desc: 'Tu as appris à compter sur toi seul, parfois sur un inconnu.' },
    { id: 'rue', nom: 'Enfant des rues', stat: { vitesse: 1, perception: 1 }, ryo: 120, famille: ['frere'], desc: 'Tu connais les ruelles mieux que les rues, et les mensonges mieux que la vérité.' },
    { id: 'artisan', nom: 'Fils / fille d’artisans', stat: { controle: 1, endurance: 1 }, ryo: 350, famille: ['mere', 'pere'], desc: 'Tes mains savent déjà fabriquer, réparer, tenir. Le reste suivra.' },
    { id: 'marchand', nom: 'Famille marchande', stat: { charisme: 1, esprit: 1 }, ryo: 900, famille: ['mere', 'pere'], desc: 'Tu sais ce qu’une chose vaut, et ce qu’un sourire peut rapporter.' },
    { id: 'hameau', nom: 'Élevé(e) à l’écart, dans un hameau', stat: { endurance: 1, volonte: 1 }, ryo: 150, famille: ['mere'], desc: 'Loin du village, avec un seul parent, entre le travail et le silence. Le monde est encore à découvrir.' },
    { id: 'militaire', nom: 'Famille de soldats', stat: { force: 1, endurance: 1 }, ryo: 300, famille: ['pere', 'frere'], desc: 'Discipline, garde-à-vous, silence à table : tu connais le poids d’un uniforme.' },
    { id: 'savant', nom: 'Famille de lettrés', stat: { esprit: 2 }, ryo: 500, famille: ['pere', 'mere'], desc: 'Des parchemins, des archives, des tableaux de chakra. Tu lis avant de marcher.' },
    { id: 'exile', nom: 'Né(e) en exil', stat: { volonte: 1, perception: 1 }, ryo: 200, famille: ['mere'], desc: 'Ta famille a fui quelque chose. Tu as appris très tôt à te taire.' }
  ];

  /* ---------- Techniques ---------- */
  const COST = { D: 3, C: 6, B: 11, A: 20, S: 34 };
  const POW = { D: 8, C: 14, B: 24, A: 38, S: 56 };
  A.SLOT_W = { D: 1, C: 1, B: 2, A: 3, S: 4 };
  A.TECH = {}; A.TECH_ORDER = [];
  function t(id, nom, art, rang, type, fx, o) {
    o = o || {};
    A.TECH[id] = Object.assign({ id, nom, art, rang, type, fx, cout: COST[rang], pow: type === 'atk' || type === 'debuff' ? POW[rang] : 0, slot: A.SLOT_W[rang] }, o);
    A.TECH_ORDER.push(id);
  }
  A.defTech = t;
  // type : atk | def | buff | debuff | heal | util | gen (illusion) ; st = effet de statut
  /* Académie & bases */
  t('bunshin', 'Clonage', 'Ninjutsu', 'D', 'util', 'laissa naître deux copies de sa silhouette, un peu floues', { starter: 1, desc: 'Leurre : les ennemis hésitent. Esquive facilitée.', st: { k: 'leurre', n: 2 } });
  t('kawarimi', 'Substitution', 'Ninjutsu', 'D', 'def', 'se volatilisa, remplacé par une bûche fendue', { starter: 1, desc: 'Annule un coup. Une fois par combat.', cout: 3 });
  t('henge', 'Transformation', 'Ninjutsu', 'D', 'util', 'changea d’apparence dans un nuage de fumée', { starter: 1, desc: 'Déguisement : avantage en infiltration.' });
  t('kai', 'Dissipation', 'Genjutsu', 'D', 'def', 'concentra son chakra pour briser l’illusion', { starter: 1, desc: 'Brise une illusion qui te touche.' });
  t('lancer', 'Lancer de kunai', 'Bukijutsu', 'D', 'atk', 'lança une volée de kunai', { starter: 1, pow: 7, cout: 0, desc: 'Attaque à distance, sans chakra.' });
  t('marche_eau', 'Marche sur l’eau', 'Ninjutsu', 'D', 'util', 'posa un pied sur l’eau sans la troubler', { desc: 'Se déplacer sur l’eau et les surfaces verticales.' });
  t('concentration', 'Concentration de chakra', 'Ninjutsu', 'D', 'buff', 'ferma les yeux et rassembla son chakra', { cout: 0, desc: 'Récupère un peu de chakra et améliore la prochaine attaque.' });
  t('salve_shuriken', 'Salve de shuriken', 'Bukijutsu', 'C', 'atk', 'fit pleuvoir une salve de shuriken', { pow: 13, desc: 'Attaque multiple.' });
  /* Taijutsu / Kenjutsu */
  t('renda', 'Rafale de coups', 'Taijutsu', 'D', 'atk', 'enchaîna une rafale de coups rapides', { pow: 9, cout: 2 });
  t('frappe_brisante', 'Frappe brisante', 'Taijutsu', 'C', 'atk', 'asséna une frappe qui fit trembler le sol', { st: { k: 'etourdi', n: 1, p: 0.35 } });
  t('garde_fer', 'Garde de fer', 'Taijutsu', 'C', 'def', 'se campa, bras croisés, le corps durci par le chakra', { desc: 'Réduit fortement les dégâts du prochain coup.' });
  t('poing_tonnerre', 'Poing du tonnerre', 'Taijutsu', 'B', 'atk', 'projeta un poing chargé de chakra qui claqua comme la foudre', { st: { k: 'etourdi', n: 1, p: 0.5 } });
  t('danse_lames', 'Danse de lames', 'Kenjutsu', 'C', 'atk', 'fit chanter sa lame en arcs rapides', { pow: 15 });
  t('parade_riposte', 'Parade et riposte', 'Kenjutsu', 'C', 'def', 'dévia la lame adverse et riposta aussitôt', { desc: 'Pare puis renvoie une partie des dégâts.' });
  t('lame_fantome', 'Lame fantôme', 'Kenjutsu', 'B', 'atk', 'passa derrière l’adversaire, la lame déjà levée', { pow: 25 });
  /* Fûinjutsu / Iryô */
  t('sceau_explosif', 'Sceau explosif', 'Fûinjutsu', 'C', 'atk', 'colla un parchemin scellé au sol et s’éloigna d’un bond', { pow: 17, desc: 'Explosion différée, difficile à esquiver.' });
  t('sceau_retention', 'Sceau de rétention', 'Fûinjutsu', 'C', 'debuff', 'traça un sceau dans l’air qui s’enroula autour de l’ennemi', { pow: 0, st: { k: 'entrave', n: 2, p: 0.75 } });
  t('sceau_barriere', 'Sceau de barrière', 'Fûinjutsu', 'B', 'def', 'déploya une barrière de chakra translucide', { desc: 'Absorbe les dégâts de plusieurs coups.' });
  t('paume_curative', 'Paume curative', 'Iryô', 'C', 'heal', 'posa ses mains sur la blessure, un halo vert pâle diffusant la chaleur', { heal: 24, desc: 'Soigne des PV.' });
  t('antidote_ninja', 'Antidote', 'Iryô', 'C', 'heal', 'expulsa le poison avec un chakra précis', { heal: 8, desc: 'Retire poison et brûlure.' });
  t('soin_urgence', 'Soin d’urgence', 'Iryô', 'B', 'heal', 'concentra tout son chakra pour refermer la plaie', { heal: 48, desc: 'Gros soin.' });
  /* Éléments */
  t('suiton_canon', 'Suiton : Canon à eau', 'Ninjutsu', 'D', 'atk', 'cracha un boulet d’eau comprimée', { el: 'suiton', pow: 11, req: { aff: 'suiton' } });
  t('suiton_mur', 'Suiton : Mur d’eau', 'Ninjutsu', 'B', 'def', 'fit jaillir un mur d’eau devant lui', { el: 'suiton', req: { aff: 'suiton' }, desc: 'Réduit un gros coup.' });
  t('suiton_cascade', 'Suiton : Grande cascade', 'Ninjutsu', 'B', 'atk', 'déversa une cascade qui balaya tout', { el: 'suiton', req: { aff: 'suiton' } });
  t('suiton_dragon', 'Suiton : Dragon d’eau', 'Ninjutsu', 'A', 'atk', 'modela un dragon d’eau qui fondit sur sa proie', { el: 'suiton', req: { aff: 'suiton', rank: 4 } });
  t('brume_cachee', 'Technique de la Brume Cachée', 'Ninjutsu', 'C', 'def', 'fit monter une brume épaisse, blanche, qui avala les contours', { el: 'suiton', req: { aff: 'suiton' }, desc: 'Brouille la vue : esquive accrue 2 tours.', st: { k: 'brume', n: 2 } });
  t('katon_boule', 'Katon : Grande boule de feu', 'Ninjutsu', 'C', 'atk', 'souffla une grande boule de feu', { el: 'katon', req: { aff: 'katon' }, st: { k: 'brulure', n: 2, p: 0.3 } });
  t('katon_phenix', 'Katon : Fleurs de feu du phénix', 'Ninjutsu', 'C', 'atk', 'cracha une gerbe de petites flammes qui crépitèrent en tous sens', { el: 'katon', req: { aff: 'katon' }, pow: 15 });
  t('katon_dragon', 'Katon : Dragon de flamme', 'Ninjutsu', 'A', 'atk', 'projeta un dragon de flamme qui rugit en fendant l’air', { el: 'katon', req: { aff: 'katon', rank: 4 }, st: { k: 'brulure', n: 3, p: 0.6 } });
  t('futon_coup', 'Fûton : Grand coup de vent', 'Ninjutsu', 'C', 'atk', 'poussa un grand souffle qui arracha tout sur son passage', { el: 'futon', req: { aff: 'futon' }, pow: 12 });
  t('futon_lames', 'Fûton : Lames de vent', 'Ninjutsu', 'B', 'atk', 'fit se lever mille lames de vent', { el: 'futon', req: { aff: 'futon' }, st: { k: 'saignement', n: 2, p: 0.5 } });
  t('futon_ouragan', 'Fûton : Ouragan', 'Ninjutsu', 'A', 'atk', 'invoqua un ouragan miniature qui hurla entre les murs', { el: 'futon', req: { aff: 'futon', rank: 4 } });
  t('raiton_decharge', 'Raiton : Décharge', 'Ninjutsu', 'C', 'atk', 'fit claquer un arc de foudre entre ses doigts', { el: 'raiton', req: { aff: 'raiton' }, st: { k: 'etourdi', n: 1, p: 0.3 } });
  t('raiton_lance', 'Raiton : Lance d’éclair', 'Ninjutsu', 'B', 'atk', 'lança une lance d’éclair qui perça la pénombre', { el: 'raiton', req: { aff: 'raiton' } });
  t('raiton_orage', 'Raiton : Orage', 'Ninjutsu', 'A', 'atk', 'rappela l’orage au-dessus de lui', { el: 'raiton', req: { aff: 'raiton', rank: 4 }, st: { k: 'etourdi', n: 1, p: 0.5 } });
  t('doton_mur', 'Doton : Mur de terre', 'Ninjutsu', 'C', 'def', 'souleva un mur de terre devant lui', { el: 'doton', req: { aff: 'doton' }, desc: 'Réduit un coup, protège une retraite.' });
  t('doton_pieux', 'Doton : Pieux de roche', 'Ninjutsu', 'B', 'atk', 'fit jaillir des pieux de roche du sol', { el: 'doton', req: { aff: 'doton' } });
  t('doton_golem', 'Doton : Golem de pierre', 'Ninjutsu', 'A', 'atk', 'érigea un golem de pierre qui abattit sa main', { el: 'doton', req: { aff: 'doton', rank: 4 } });
  /* Genjutsu */
  t('genjutsu_peur', 'Genjutsu : Voile de peur', 'Genjutsu', 'C', 'gen', 'plongea son regard dans celui de l’ennemi, qui pâlit', { st: { k: 'peur', n: 2, p: 0.65 }, req: { stat: { esprit: 3 } } });
  t('genjutsu_cauchemar', 'Genjutsu : Cauchemar lent', 'Genjutsu', 'B', 'gen', 'murmura un mot que l’ennemi ne comprit pas, mais qui le fit chanceler', { st: { k: 'peur', n: 3, p: 0.7 }, req: { stat: { volonte: 4 } } });
  t('genjutsu_echo', 'Genjutsu : Écho', 'Genjutsu', 'C', 'gen', 'dédoubla sa voix dans l’esprit de sa cible', { st: { k: 'confus', n: 2, p: 0.6 }, req: { stat: { esprit: 3 } } });
  t('genjutsu_ciel', 'Genjutsu : Ciel renversé', 'Genjutsu', 'A', 'gen', 'inversa le monde sous les yeux de l’ennemi', { st: { k: 'confus', n: 3, p: 0.8 }, req: { stat: { esprit: 6 }, rank: 4 } });
  t('senjutsu_base', 'Senjutsu : Accord naturel', 'Senjutsu', 'A', 'buff', 'se figea, les pores ouverts à l’énergie du monde', { req: { rank: 4, stat: { volonte: 6 } }, desc: 'Gros bonus pour quelques tours, au prix d’un équilibre précaire.' });
  /* Clans — capacités héréditaires (gratuites) */
  const I = { innate: 1, slot: 0 };
  t('suika', 'Liquéfaction (Suika no Jutsu)', 'Hijutsu', 'C', 'def', 'laissa son corps se dissoudre en eau, les coups traversant sa chair liquide', Object.assign({ clan: 'hozuki', desc: 'Esquive complète du prochain coup. Brûle de l’eau du corps (fatigue).' }, I));
  t('suika_fuite', 'Suika : Fuite liquide', 'Hijutsu', 'C', 'util', 'fondit en flaque et fila à travers une grille', { clan: 'hozuki', desc: 'Évasion et infiltration.' });
  t('suika_absorb', 'Suika : Absorption d’eau', 'Hijutsu', 'C', 'heal', 'but l’eau alentour, son corps se regonflant d’un coup', { clan: 'hozuki', heal: 18, desc: 'Récupère PV près de l’eau.' });
  t('suika_intrusion', 'Suika : Intrusion', 'Hijutsu', 'S', 'atk', 'se fit liquide et s’infiltra dans le corps de l’ennemi pour s’y solidifier', { clan: 'hozuki', req: { rank: 5 }, pow: 60, desc: 'Technique ancienne, mortelle, abominable.' });
  t('kirisogan', 'Kirisôgan', 'Dôjutsu', 'C', 'buff', 'ouvrit ses yeux pâles et vit à travers la brume', Object.assign({ clan: 'karatachi', desc: 'Voit dans la brume et l’ombre ; bonus de perception.' }, I));
  t('brume_intime', 'Brume intime', 'Hijutsu', 'C', 'def', 'ferma les yeux, et la brume l’enveloppa comme un manteau', { clan: 'karatachi', desc: 'Disparition quasi totale quelques tours.', st: { k: 'brume', n: 3 } });
  t('poison_sourd', 'Poison sourd', 'Bukijutsu', 'B', 'atk', 'planta une aiguille imbibée qui ne laissa qu’une piqûre', { clan: 'karatachi', pow: 14, st: { k: 'poison', n: 4, p: 0.9 } });
  t('rituel_visage', 'Rituel du Visage', 'Hijutsu', 'A', 'util', 'remodela traits, voix et posture jusqu’à devenir un autre', { clan: 'karatachi', req: { rank: 4 }, desc: 'Prend une autre identité complète. Secret du clan.' });
  t('instinct_requin', 'Instinct de prédateur', 'Hijutsu', 'C', 'buff', 'sentit son instinct monter, les narines frémissantes', Object.assign({ clan: 'hoshigaki', desc: 'Sens du danger accrus. Colère facilement incontrôlable.' }, I));
  t('morsure_ecume', 'Morsure d’écume', 'Taijutsu', 'C', 'atk', 'plongea sur l’ennemi les dents découvertes', { clan: 'hoshigaki', pow: 16, st: { k: 'saignement', n: 2, p: 0.5 } });
  t('chasse_banc', 'Chasse en banc', 'Taijutsu', 'B', 'atk', 'tourna autour de sa proie, puis frappa de trois angles', { clan: 'hoshigaki', pow: 25 });
  t('requin_noir', 'Requin noir', 'Hijutsu', 'A', 'buff', 'ralentit sa respiration : plus aucune faim, plus aucune hâte', { clan: 'hoshigaki', req: { rank: 4, stat: { volonte: 5 } }, desc: 'Maîtrise parfaite de l’instinct, bonus à tout.' });
  t('peche', 'Péché porté', 'Juinjutsu', 'C', 'buff', 'laissa le péché de son maître monter dans ses veines', Object.assign({ clan: 'yokushin', desc: 'Un vice entre en toi, nourrit ta puissance et grignote ta raison.' }, I));
  t('entrave_ame', 'Entrave de l’âme', 'Juinjutsu', 'B', 'debuff', 'prononça les mots de la chaîne : la cible s’immobilisa', { clan: 'yokushin', st: { k: 'entrave', n: 2, p: 0.7 } });
  t('peche_colere', 'Péché de colère', 'Juinjutsu', 'B', 'atk', 'se laissa submerger, le poing nu, sans plus de logique', { clan: 'yokushin', pow: 26 });
  t('peche_gourmandise', 'Péché de gourmandise', 'Juinjutsu', 'B', 'atk', 'ouvrit le sceau de son ventre et aspira le monde', { clan: 'yokushin', pow: 22, desc: 'Absorbe de l’énergie à l’ennemi.' });
  t('cellules_senju', 'Cellules Senju', 'Hijutsu', 'C', 'heal', 'laissa ses cellules se refermer sur la plaie', Object.assign({ clan: 'senju', heal: 14, desc: 'Régénération supérieure à la normale.' }, I));
  t('bois_ronces', 'Mokuton : Ronces', 'Ninjutsu', 'B', 'debuff', 'fit pousser des ronces de bois vivant qui enserrèrent l’ennemi', { clan: 'senju', st: { k: 'entrave', n: 2, p: 0.8 }, req: { rank: 2, stat: { volonte: 5 } } });
  t('ermite_naturel', 'Ermite Naturel', 'Senjutsu', 'A', 'buff', 'se synchronisa avec la forêt, les yeux cernés d’ocre', { clan: 'senju', req: { rank: 4, stat: { volonte: 6 } }, desc: 'Régénération, force, endurance : tout monte.' });
  t('foret_vivante', 'Mokuton : Forêt vivante', 'Ninjutsu', 'A', 'atk', 'releva toute une forêt pour barrer la route à l’ennemi', { clan: 'senju', req: { rank: 4, stat: { controle: 6 } } });
  t('sharingan', 'Sharingan', 'Dôjutsu', 'C', 'buff', 'fit tourner ses yeux rouges, voyant les gestes avant qu’ils ne naissent', Object.assign({ clan: 'uchiha', desc: 'Anticipe les gestes : esquive et lecture accrues.' }, I));
  t('katon_gokakyu', 'Katon : Gôkakyû', 'Ninjutsu', 'C', 'atk', 'souffla la grande boule de feu héritée des siens', { clan: 'uchiha', el: 'katon', st: { k: 'brulure', n: 2, p: 0.35 } });
  t('genjutsu_sharingan', 'Genjutsu du Sharingan', 'Genjutsu', 'B', 'gen', 'croisa le regard de l’ennemi : il vit son pire souvenir', { clan: 'uchiha', st: { k: 'peur', n: 3, p: 0.75 } });
  t('katon_ryuka', 'Katon : Ryûka', 'Ninjutsu', 'A', 'atk', 'fit jaillir une série de dragons de feu', { clan: 'uchiha', el: 'katon', req: { rank: 4 } });
  t('byakugan', 'Byakugan', 'Dôjutsu', 'C', 'buff', 'fit saillir les veines autour de ses yeux ; le monde devint transparent', Object.assign({ clan: 'hyuga', desc: 'Vision panoramique, détection du chakra ; fatigue les yeux.' }, I));
  t('juken_paume', 'Jûken : Paume divinatoire', 'Taijutsu', 'C', 'atk', 'frappa du plat de la main et le chakra de l’ennemi se déchira', { clan: 'hyuga', pow: 16, st: { k: 'chakra_bloque', n: 2, p: 0.55 } });
  t('hakke_64', 'Hakke : Soixante-quatre paumes', 'Taijutsu', 'B', 'atk', 'frappa soixante-quatre fois en rythme parfait', { clan: 'hyuga', pow: 28, st: { k: 'chakra_bloque', n: 3, p: 0.8 }, req: { rank: 2 } });
  t('kaiten_hyuga', 'Kaiten', 'Taijutsu', 'B', 'def', 'se mit à tourner, une sphère de chakra l’entourant', { clan: 'hyuga', desc: 'Défense absolue contre tout coup, un tour.' });
  t('kikaichu', 'Kikaichû', 'Ninjutsu', 'C', 'buff', 'laissa les insectes sortir de ses manches en bourdonnant', Object.assign({ clan: 'aburame', desc: 'Réseau d’insectes : détection, vol de chakra léger.' }, I));
  t('nuee_insectes', 'Nuée d’insectes', 'Ninjutsu', 'C', 'atk', 'lança une nuée qui recouvrit l’ennemi', { clan: 'aburame', pow: 13, st: { k: 'chakra_bloque', n: 2, p: 0.4 } });
  t('iyakaichu', 'Iyakaichû', 'Ninjutsu', 'B', 'heal', 'laissa ses insectes se rassembler autour de la blessure', { clan: 'aburame', heal: 30 });
  t('rinkaichu', 'Rinkaichû', 'Ninjutsu', 'A', 'atk', 'libéra des insectes microscopiques qui rongèrent de l’intérieur', { clan: 'aburame', req: { rank: 4 }, st: { k: 'poison', n: 4, p: 0.9 } });
  t('sable_mobile', 'Sable mobile', 'Hijutsu', 'C', 'def', 'fit se lever le sable qui s’enroula autour de lui', Object.assign({ clan: 'jishaku', desc: 'Défense ou attaque selon le sable disponible.' }, I));
  t('sakin_or', 'Sakin : Sable d’or', 'Hijutsu', 'A', 'atk', 'façonna un sable doré dense comme du fer', { clan: 'jishaku', req: { rank: 4, stat: { controle: 6 } } });
  t('ermite_desert', 'Ermite Désertique', 'Senjutsu', 'A', 'buff', 'accorda son souffle au désert', { clan: 'jishaku', req: { rank: 4, stat: { volonte: 6 } } });
  t('sable_sepulture', 'Sépulture de sable', 'Hijutsu', 'B', 'debuff', 'referma le sable autour de sa proie', { clan: 'jishaku', st: { k: 'entrave', n: 2, p: 0.75 } });
  t('soryugan', 'Sôryûgan', 'Dôjutsu', 'C', 'buff', 'laissa ses iris violets se creuser en spirales', Object.assign({ clan: 'mugen', desc: 'Perçoit intentions, ombres et failles de l’esprit.' }, I));
  t('genjutsu_mirage', 'Genjutsu : Mirage du sable', 'Genjutsu', 'C', 'gen', 'tissa un mirage dans lequel l’ennemi se perdit', { clan: 'mugen', st: { k: 'confus', n: 2, p: 0.7 } });
  t('inton_percee', 'Inton : Percée', 'Ninjutsu', 'B', 'atk', 'condensa une pointe d’ombre qui perça la garde', { clan: 'mugen', pow: 26 });
  t('etreinte_ombre', 'Étreinte d’ombre', 'Genjutsu', 'A', 'gen', 'referma l’ombre autour de l’esprit de sa cible', { clan: 'mugen', req: { rank: 4 }, st: { k: 'peur', n: 3, p: 0.85 } });
  t('fils_chakra', 'Fils de chakra', 'Hijutsu', 'C', 'buff', 'fit jouer ses doigts, d’invisibles fils de chakra tendus', Object.assign({ clan: 'ayatsuri', desc: 'Manipulation à distance : bonus avec armes et marionnettes.' }, I));
  t('marionnette_combat', 'Marionnette de combat', 'Hijutsu', 'C', 'atk', 'fit attaquer sa marionnette dont la lame sortit d’un coup', { clan: 'ayatsuri', pow: 17 });
  t('marionnette_poison', 'Marionnette au poison', 'Hijutsu', 'B', 'atk', 'fit jaillir de sa marionnette une aiguille empoisonnée', { clan: 'ayatsuri', pow: 18, st: { k: 'poison', n: 4, p: 0.85 } });
  t('deux_ames', 'Marionnette aux Deux Âmes', 'Hijutsu', 'S', 'atk', 'éveilla la marionnette interdite, qui chuchota dans deux voix', { clan: 'ayatsuri', req: { rank: 6, stat: { controle: 7 } } });
  t('vent_interieur', 'Vent intérieur', 'Hijutsu', 'C', 'buff', 'sentit le vent monter en lui, vif et indocile', Object.assign({ clan: 'ensho', desc: 'Légèreté, vitesse et vent de ton orientation.' }, I));
  t('lames_vent', 'Lames de vent (Ensho)', 'Ninjutsu', 'C', 'atk', 'tailla l’air en lames invisibles', { clan: 'ensho', el: 'futon', pow: 15 });
  t('vent_dore', 'Vent Doré', 'Hijutsu', 'A', 'buff', 'fit lever un vent doré, rare bénédiction de Fujin', { clan: 'ensho', req: { rank: 4, stat: { volonte: 6 } } });
  t('sirocco', 'Sirocco', 'Ninjutsu', 'B', 'atk', 'déchaîna un vent brûlant qui ravina la peau', { clan: 'ensho', el: 'futon', st: { k: 'brulure', n: 2, p: 0.4 } });
  t('vibrations', 'Vibrations', 'Hijutsu', 'C', 'buff', 'laissa vibrer l’air, ses oreilles lisant la moindre onde', Object.assign({ clan: 'raimei', desc: 'Entend à distance, sent les présences.' }, I));
  t('onde_choc', 'Onde de choc', 'Ninjutsu', 'C', 'atk', 'fit claquer une onde de choc qui fit résonner les os', { clan: 'raimei', pow: 15, st: { k: 'etourdi', n: 1, p: 0.4 } });
  t('chant_trouble', 'Chant trouble', 'Genjutsu', 'B', 'gen', 'entonna un chant dont l’écho déforma le monde', { clan: 'raimei', st: { k: 'confus', n: 3, p: 0.7 } });
  t('resonance', 'Résonance', 'Ninjutsu', 'A', 'atk', 'accorda sa voix à celle de la pierre qui éclata en retour', { clan: 'raimei', req: { rank: 4 } });
  t('shuriken_fuma', 'Shuriken Fûma', 'Bukijutsu', 'C', 'atk', 'envoya un grand shuriken dont la trajectoire se plia à sa volonté', Object.assign({ clan: 'fuma', pow: 15, desc: 'Shuriken guidé à distance, difficile à esquiver.' }, I, { slot: 1, innate: 0 }));
  t('shuriken_guide', 'Shuriken guidé', 'Bukijutsu', 'B', 'atk', 'courba la trajectoire d’un shuriken pour frapper dans le dos', { clan: 'fuma', pow: 24 });
  t('ombre_lame', 'Ombre et lame', 'Kenjutsu', 'B', 'atk', 'se glissa dans l’ombre de l’ennemi et frappa', { clan: 'fuma', pow: 25 });
  t('serment_doigt', 'Serment du doigt', 'Fûinjutsu', 'A', 'buff', 'serra le poing là où manquait un doigt ; le serment se tendit', { clan: 'fuma', req: { rank: 4 } });
  t('poche_venin', 'Poche à venin', 'Hijutsu', 'C', 'buff', 'fit monter le venin de sa poche vers ses lèvres', Object.assign({ clan: 'salamandre', desc: 'Peut empoisonner souffle, sang et larmes.' }, I));
  t('souffle_toxique', 'Souffle toxique', 'Ninjutsu', 'C', 'atk', 'expira un nuage de poison', { clan: 'salamandre', pow: 12, st: { k: 'poison', n: 3, p: 0.85 } });
  t('larmes_acides', 'Larmes acides', 'Hijutsu', 'B', 'atk', 'pleura des larmes qui rongèrent la pierre', { clan: 'salamandre', pow: 22, st: { k: 'brulure', n: 3, p: 0.6 } });
  t('ermite_salamandre', 'Ermite Salamandre', 'Senjutsu', 'A', 'buff', 'reçut la faveur de Sayaka', { clan: 'salamandre', req: { rank: 4, stat: { volonte: 6 } } });
  t('os_source', 'Os-Source', 'Hijutsu', 'C', 'def', 'durcit le sternum, les os remontant en armure', Object.assign({ clan: 'kaguya', desc: 'Armure osseuse naturelle.' }, I));
  t('lames_os', 'Lames d’os', 'Hijutsu', 'C', 'atk', 'fit jaillir une lame d’os de son avant-bras', { clan: 'kaguya', pow: 16 });
  t('armure_os', 'Armure d’os', 'Hijutsu', 'B', 'def', 'revêtit un exosquelette d’os blanc', { clan: 'kaguya', desc: 'Grosse défense, quelques tours.' });
  t('foret_os', 'Forêt d’os', 'Hijutsu', 'A', 'atk', 'fit surgir du sol une forêt d’os pointus', { clan: 'kaguya', req: { rank: 4 } });
  t('pheromones', 'Phéromones', 'Hijutsu', 'C', 'buff', 'laissa filer un parfum sucré que les abeilles suivirent', Object.assign({ clan: 'kamizuru', desc: 'Guide et coordonne essaims et alliés.' }, I));
  t('essaim_abeilles', 'Essaim d’abeilles', 'Ninjutsu', 'C', 'atk', 'lâcha l’essaim qui fondit comme un nuage noir', { clan: 'kamizuru', pow: 13, st: { k: 'poison', n: 3, p: 0.5 } });
  t('mielomancie', 'Miélomancie', 'Ninjutsu', 'B', 'debuff', 'fit couler un miel épais qui colla l’ennemi au sol', { clan: 'kamizuru', st: { k: 'entrave', n: 3, p: 0.8 } });
  t('ermite_abeille', 'Ermite Abeille', 'Senjutsu', 'A', 'buff', 'laissa la Reine l’envelopper de sa musique', { clan: 'kamizuru', req: { rank: 4, stat: { volonte: 6 } } });
  t('sens_vibrations', 'Sens des vibrations', 'Hijutsu', 'C', 'buff', 'posa la main sur la roche et lut le monde dans ses tremblements', Object.assign({ clan: 'tsuchigumo', desc: 'Sent tout ce qui marche sur la pierre.' }, I));
  t('galerie_soudaine', 'Galerie soudaine', 'Ninjutsu', 'C', 'util', 'ouvrit le sol sous ses pieds et disparut dans une galerie', { clan: 'tsuchigumo', el: 'doton', desc: 'Fuite ou infiltration souterraine.' });
  t('doton_pilier', 'Pilier de roche', 'Ninjutsu', 'B', 'atk', 'fit surgir un pilier qui fracassa le sol', { clan: 'tsuchigumo', el: 'doton', pow: 25 });
  t('effondrement', 'Effondrement', 'Ninjutsu', 'A', 'atk', 'brisa les fondations d’un seul geste, tout s’effondra', { clan: 'tsuchigumo', el: 'doton', req: { rank: 4 } });
  t('chakra_explosif', 'Chakra explosif', 'Hijutsu', 'C', 'buff', 'laissa son chakra crépiter, prêt à tout faire sauter', Object.assign({ clan: 'kayaku', desc: 'Peut imprégner objets et projectiles.' }, I));
  t('argile_explosive', 'Argile explosive', 'Ninjutsu', 'C', 'atk', 'lança une poignée d’argile qui explosa au contact', { clan: 'kayaku', pow: 16 });
  t('mine_chakra', 'Mine de chakra', 'Ninjutsu', 'B', 'atk', 'sema le sol de mines de chakra, un pas, un éclat', { clan: 'kayaku', pow: 26 });
  t('tonnerre_roche', 'Tonnerre de roche', 'Ninjutsu', 'A', 'atk', 'fit exploser la montagne elle-même', { clan: 'kayaku', req: { rank: 4 } });
  t('bandelettes', 'Bandelettes', 'Fûinjutsu', 'C', 'def', 'tira sur une bandelette pour détourner le coup', Object.assign({ clan: 'hotai', desc: 'Les bandes détournent, retiennent et masquent.' }, I));
  t('bandes_scellantes', 'Bandes scellantes', 'Fûinjutsu', 'C', 'debuff', 'projeta des bandes qui s’enroulèrent autour de l’ennemi', { clan: 'hotai', st: { k: 'entrave', n: 2, p: 0.75 } });
  t('fondu_roche', 'Fondu dans la roche', 'Ninjutsu', 'B', 'def', 's’enfonça dans la roche comme dans l’eau', { clan: 'hotai', el: 'doton', desc: 'Disparition : esquive totale un tour.' });
  t('linceul', 'Linceul', 'Fûinjutsu', 'A', 'atk', 'déroula un linceul entier autour de sa proie', { clan: 'hotai', req: { rank: 4 } });
  /* Jinchûriki : manteau et signatures */
  t('manteau_1', 'Manteau de chakra (1 queue)', 'Jinchûriki', 'B', 'buff', 'fit monter le chakra de la bête qui l’enveloppa en une aura grondante', { jin: 1, desc: 'Force, vitesse, régénération accrues. Rage +.', cout: 8 });
  t('manteau_2', 'Manteau de chakra (2-3 queues)', 'Jinchûriki', 'A', 'buff', 'laissa la bête déployer ses queues derrière lui', { jin: 2, desc: 'Très forte hausse de puissance. Rage++.', cout: 14 });
  t('manteau_3', 'Manteau de chakra (4+ queues)', 'Jinchûriki', 'S', 'buff', 'laissa la bête prendre la moitié du corps', { jin: 3, desc: 'Puissance monstrueuse. Contrôle précaire.', cout: 24 });
  t('bijuu_dama', 'Bijûdama', 'Jinchûriki', 'S', 'atk', 'condensa le chakra de la bête en une sphère noire qui fit taire l’air', { jin: 3, pow: 80, desc: 'Sphère de chakra pur. Dévaste tout.', cout: 40 });
  t('jin_vague', 'Souffle de la bête', 'Jinchûriki', 'A', 'atk', 'cracha le souffle de la bête, brut, vivant, incontrôlé', { jin: 2, pow: 44, desc: 'Cône de chakra prêté par la bête.', cout: 18 });

  /* Techniques de départ par clan : [innées, apprises-au départ] */
  A.clanTech = (clanId) => {
    const c = A.CLANS[clanId]; if (!c || !c.inne) return [];
    return [c.inne];
  };

  /* ---------- Objets ---------- */
  A.ITEMS = {
    kunai: { nom: 'Kunai', prix: 40, desc: 'Lame de lancer. Utile.', type: 'arme' },
    shuriken: { nom: 'Shuriken (x5)', prix: 60, desc: 'Étoiles de lancer.', type: 'arme' },
    bandage: { nom: 'Bandages', prix: 30, desc: 'Soigne 12 PV.', type: 'soin', hp: 12 },
    onguent: { nom: 'Onguent de guérison', prix: 90, desc: 'Soigne 30 PV.', type: 'soin', hp: 30 },
    pilule: { nom: 'Pilule de soldat', prix: 120, desc: 'Rend 25 de chakra.', type: 'chakra', ck: 25 },
    onigiri: { nom: 'Onigiri', prix: 20, desc: 'Repas simple. Fatigue -10.', type: 'repas', fat: 10 },
    ration: { nom: 'Ration de mission', prix: 45, desc: 'Fatigue -20 et PV +5.', type: 'repas', fat: 20, hp: 5 },
    the: { nom: 'Thé chaud', prix: 15, desc: 'Apaise. Fatigue -5, stress -.', type: 'repas', fat: 5 },
    antidote: { nom: 'Antidote', prix: 80, desc: 'Retire un poison.', type: 'soin', cure: 1 },
    sceau: { nom: 'Sceau explosif (parchemin)', prix: 150, desc: 'Un usage en combat : gros dégâts.', type: 'arme', dmg: 28 },
    fumigene: { nom: 'Fumigène', prix: 55, desc: 'Facilite la fuite.', type: 'outil' },
    fil: { nom: 'Fil de ninja', prix: 25, desc: 'Fil de chakra solide.', type: 'outil' },
    carte: { nom: 'Carte du pays', prix: 60, desc: 'Réduit un peu le temps de voyage.', type: 'outil' },
    journal: { nom: 'Carnet de notes', prix: 25, desc: 'Un carnet pour consigner ce que l’on découvre.', type: 'outil' }
  };

  /* ---------- Lieux ---------- */
  // [id, nom, type, tags, desc1, desc2]
  A.PLACES = {
    kiri: [
      ['maison', 'Quartier Hōzuki — Résidence', 'maison', ['brume', 'eau', 'pierre'], 'Une résidence basse de pierre noire, les toits couverts de mousse, bâtie autour d’un bassin intérieur où l’eau reste toujours parfaitement lisse.', 'Les couloirs en bois sombre sentent la cire et l’eau salée. Des paravents de papier huilé laissent filtrer une lumière grise.'],
      ['academie', 'Académie de Kiri', 'academie', ['brume', 'pierre', 'salle'], 'L’Académie s’élève sur un ponton de pierre au-dessus du canal, bâtiment bas aux murs épais, toujours un peu humide, où l’on entend résonner des ordres brefs.', 'Les salles de classe de Kiri sont dépouillées. Sur un mur, des listes de noms ; certains sont barrés d’une encre que personne ne commente.'],
      ['canaux', 'Les Canaux', 'lisiere', ['eau', 'brume', 'foule'], 'Des canaux étroits quadrillent la ville sous la brume. Des barques glissent, silencieuses, et les ponts apparaissent un à un à mesure qu’on les approche.', 'L’eau noire clapote contre les quais de pierre. À chaque détour, la brume avale la rue suivante.'],
      ['marche', 'Marché aux Brumes', 'marche', ['marche', 'poisson', 'brume', 'foule'], 'Sous des auvents de toile huilée, les marchands de poissons crient dans la brume. Des filets, des cuves, des paniers de coquillages, et l’odeur de sel.', 'Le marché de Kiri naît chaque matin des brumes : d’abord des voix, puis des lanternes, puis des silhouettes.'],
      ['tour', 'Tour du Mizukage', 'pouvoir', ['pierre', 'brume', 'salle'], 'La tour du Mizukage se découpe contre le ciel pâle comme une dent sombre. Dans ses salles hautes on décide de la vie d’îles entières.', 'À l’intérieur, des couloirs de pierre luisante, des gardes immobiles, des portes qui ne s’ouvrent que pour le nom qu’il faut.'],
      ['conseil', 'Salle du Conseil de la Brume', 'archive', ['salle', 'pierre', 'silence'], 'Un Conseil docile, dit-on, depuis que Reigetsu l’a réduit à une chambre d’enregistrement. Les bancs de bois sont cirés ; personne n’ose s’y asseoir avant l’heure.', 'La salle est froide, aux murs ornés de fresques de vagues. Des archives s’alignent contre le mur du fond, derrière des grilles.'],
      ['dock', 'Dock Sanglant', 'port', ['eau', 'poisson', 'sang', 'foule'], 'Le vieux Dock Sanglant, d’où partaient jadis les chasseurs de monstres marins. Les quais rougeoient encore, certaines nuits, de reflets que personne n’explique.', 'Des pêcheurs hoshigaki trient leur prise, les mains rouges, le regard un peu trop attentif sur chaque nouvel arrivant.'],
      ['fosse', 'La Fosse', 'terrain', ['pierre', 'sang', 'silence'], 'Une ancienne arène creusée dans la roche, à moitié noyée sous l’eau. Les gradins sont encore là, ronds, silencieux. On n’en parle qu’à voix basse.', 'Le sable de la Fosse a été changé, mais pas les marques sur les murs. Des initiales, des dates, des traces de doigts.'],
      ['recif', 'Récif Brumeux', 'lisiere', ['brume', 'eau', 'silence'], 'Une île de rochers noirs où la brume ne se lève jamais. Les sons s’y déforment, les repères s’effacent, et il y a toujours quelqu’un qui vous regarde.', 'Au loin, le Récif. Les barques y vont par groupes ; elles en reviennent parfois sans l’un des leurs.'],
      ['theatre', 'Théâtre de la Brume', 'temple', ['encens', 'salle', 'brume'], 'Un théâtre aux rideaux rouges et aux masques accrochés aux murs. On y joue des pièces dont personne ne connaît l’auteur ; ceux qui y entrent en sortent un peu changés.', 'La salle est presque vide. Sur la scène, un acteur répète une réplique qu’il ne finit jamais.']
    ],
    konoha: [
      ['maison', 'Quartier résidentiel', 'maison', ['bois', 'foret', 'foule'], 'Une maison de bois à l’étage bas, avec une véranda et un petit jardin. Les voisins se connaissent tous, et savent à peu près tout les uns des autres.', 'Les murs de papier laissent passer les bruits de la rue, les odeurs de cuisine, les saluts de voisins qui vous reconnaissent déjà.'],
      ['academie', 'Académie de Konoha', 'academie', ['bois', 'salle', 'foule'], 'L’Académie s’ouvre sur une cour de terre battue, où des enfants s’exercent au lancer de kunai sous l’œil patient d’un instructeur.', 'Dans les salles, des affiches de sceaux, des cartes du Pays du Feu, des élèves qui chuchotent en dissimulant une chiquenaude.'],
      ['rue', 'Rue marchande', 'marche', ['marche', 'foule', 'bois'], 'Une longue rue de boutiques aux auvents colorés, d’étals de fruits et de petites gargotes où l’on mange debout.', 'Des enfants courent entre les jambes des passants ; des marchands appellent, un panier à la main.'],
      ['tour', 'Tour de l’Hokage', 'pouvoir', ['pierre', 'salle', 'bois'], 'Le bâtiment rond de l’Hokage domine les toits. Le bureau des missions s’y tient au rez-de-chaussée, grouillant de ninjas et de parchemins.', 'L’escalier central sent le papier et le thé. Des ninjas en attente s’appuient aux murs, des rapports sous le bras.'],
      ['terrain', 'Terrain d’entraînement', 'terrain', ['foret', 'vent'], 'Un terrain d’entraînement clairsemé, planté de poteaux de bois entaillés de mille coups.', 'Des poteaux, des cibles, de l’herbe piétinée. On y entend le fracas des coups avant d’y arriver.'],
      ['senju', 'Domaine Senju', 'clan', ['foret', 'bois', 'silence'], 'Le domaine du clan Senju ressemble plus à une forêt qu’à un domaine : des arbres plantés à chaque accession au rang de Genin, certains hauts, d’autres encore fragiles.', 'Entre les arbres plantés, des lanternes de pierre, des sentiers tracés par des pas patients. Les feuilles bruissent comme des conversations.'],
      ['uchiha', 'Quartier Uchiha', 'clan', ['bois', 'feu', 'silence'], 'Le quartier Uchiha est ordonné, silencieux, orné de l’éventail rouge et blanc qui garde chaque porte.', 'Ici, les voix se baissent. Les regards se plissent en croisant un étranger.'],
      ['hyuga', 'Domaine Hyûga', 'clan', ['bois', 'silence', 'pierre'], 'Un grand domaine de bois clair et de pierre blanche, où chaque geste semble répéter un rituel. Les Hyûga se saluent d’un hochement mesuré.', 'Les couloirs du domaine sont absolument propres. Des silhouettes en kimono blanc passent sans bruit.'],
      ['aburame', 'Jardin Aburame', 'clan', ['foret', 'silence', 'insectes'], 'Au nord-ouest, le Jardin des Aburame, forêt dense et humide où l’air bourdonne en permanence.', 'On entend les Kikaichû avant de voir quoi que ce soit : un murmure continu, comme une pluie sans eau.'],
      ['monastere', 'Monastère des Moines', 'temple', ['encens', 'silence', 'bois'], 'Un monastère paisible, aux toits d’ardoise, où des moines en robe sombre balaient les allées avec une application qui ressemble à de la prière.', 'L’encens flotte dans les galeries. Quelque part, une cloche sonne l’heure.']
    ],
    suna: [
      ['maison', 'Quartier d’habitation', 'maison', ['sable', 'pierre'], 'Une maison basse de briques d’argile, aux fenêtres étroites. À l’intérieur, il fait étonnamment frais, et le sable s’infiltre malgré tout.', 'Des tapis de laine, des carafes d’eau suspendues pour les garder fraîches. Une odeur d’épices et de thé à la menthe.'],
      ['academie', 'Académie de Suna', 'academie', ['sable', 'salle', 'pierre'], 'L’Académie est un bâtiment de pierre ocre, fermé sur une cour intérieure où l’on s’entraîne à l’abri du vent.', 'Dans l’Académie, des élèves apprennent à lire les tempêtes avant de lire les parchemins.'],
      ['oasis', 'Oasis', 'lisiere', ['eau', 'foule', 'sable'], 'L’oasis, cœur de la ville : un bassin large, bordé de palmiers, et d’enfants qui s’y éclaboussent sans honte.', 'Des femmes y puisent l’eau en silence, des marchands y font boire leurs chameaux.'],
      ['bazar', 'Grand bazar', 'marche', ['marche', 'foule', 'sable'], 'Le bazar de Suna est un labyrinthe d’étoffes, d’épices et de lames. On y négocie tout, y compris le prix du silence.', 'Au bazar, l’air sent les épices, la sueur et le cuir. Les Ensho y vendent plus de rumeurs que d’étoffes.'],
      ['tour', 'Tour du Kazekage', 'pouvoir', ['pierre', 'sable', 'salle'], 'La tour du Kazekage, ocre et cubique, regarde la cité comme un vieil homme regarde ses enfants. À l’intérieur, des missions et des rapports tombent.', 'Les couloirs sont frais, éclairés par de minces fenêtres. Des ninjas attendent, des rapports de caravanes sous le bras.'],
      ['dunes', 'Dunes', 'lisiere', ['sable', 'vent', 'silence'], 'Les dunes, au-delà des murailles, ondulent à l’infini. Le vent y lit sa propre calligraphie.', 'Ici, le monde est seulement sable et ciel. Les Jishaku disent que le désert vous regarde.'],
      ['atelier', 'Atelier d’Ayatsuri', 'clan', ['bois', 'salle', 'silence'], 'Un atelier rempli de marionnettes inachevées : des yeux de verre, des mains articulées, des mécanismes en attente.', 'Les marionnettes sont suspendues au plafond, bras ballants, regard fixe. Il y a de la sciure partout.'],
      ['mugen', 'Quartier des Ombres', 'clan', ['pierre', 'silence', 'sable'], 'Le quartier Mugen ne s’éveille qu’à la tombée du jour. Les fenêtres sont tendues de voile sombre, les portes marquées d’une spirale violette.', 'Ici, tout semble un peu plus lent et plus sombre, comme vu à travers un verre fumé.'],
      ['caravane', 'Caravansérail Ensho', 'port', ['foule', 'sable', 'marche'], 'Le caravansérail des Ensho, où se croisent chameliers, marchands et messagers, avec leurs histoires venues de loin.', 'On y échange autant de nouvelles que de marchandises. Les Ensho observent, sourient, et notent tout.'],
      ['soleil', 'Temple du Soleil', 'temple', ['encens', 'sable', 'silence'], 'Un temple ouvert au ciel, où l’on prie debout face au soleil. Les fidèles y viennent chercher la purification absolue.', 'Le temple est dépouillé de tout ornement ; seule la lumière y est honorée.']
    ],
    oto: [
      ['maison', 'Quartier du Refuge', 'maison', ['pierre', 'forge', 'foule'], 'Un logement collectif aux murs de pierre brute, où chacun a sa couchette, où personne n’a de passé à raconter.', 'On dort à plusieurs, on partage la soupe, on ne pose pas de questions. Le bruit des forges perce les murs.'],
      ['academie', 'Académie d’Oto', 'academie', ['pierre', 'salle', 'forge'], 'L’Académie d’Oto ressemble à un atelier : des tables de fer, des cornues, des cibles pleines de trous. Les professeurs n’y sont pas tendres.', 'Ici, on apprend aussi à survivre à ses professeurs. Les résultats d’examen sont affichés sans pitié.'],
      ['forges', 'Forges', 'marche', ['forge', 'feu', 'foule'], 'Les forges d’Oto crachent leur fumée jour et nuit. On y fabrique des armes, des outils, des prothèses.', 'Sous les halles de fer, des enclumes résonnent. Le chaleur y est un mur.'],
      ['tour', 'Bastion du Tetsukage', 'pouvoir', ['pierre', 'salle', 'forge'], 'Le Bastion, massif et tout de fer, domine les forges. Le Tetsukage y reçoit ceux qu’il juge utiles.', 'Dans les couloirs du Bastion, les voix résonnent comme dans une cloche.'],
      ['labos', 'Laboratoires', 'archive', ['salle', 'silence', 'pierre'], 'Les laboratoires d’Oto s’enfoncent sous terre, propres, blancs, trop silencieux. Personne ne dit ce qu’on y fait.', 'Des tubes, des cuves, des tables d’opération. Des dossiers aux noms étrangers.'],
      ['grotte', 'Grotte des Salamandres', 'lisiere', ['eau', 'silence', 'pierre'], 'Une grotte humide où serpentent des salamandres sombres. On dit qu’un enfant sur cinq en ressort vivant.', 'L’air y est chargé de poisons discrets. Les salamandres dorment sur les parois, en attendant.'],
      ['arene', 'Arène sonore', 'terrain', ['pierre', 'vent', 'foule'], 'Une arène dont les murs renvoient chaque son en écho : on y entend sa propre respiration comme celle d’un autre.', 'L’arène est ronde, ses parois percées de cavités qui répondent à chaque voix.'],
      ['jashin', 'Temple de Jashin', 'temple', ['encens', 'sang', 'silence'], 'Un temple d’obsidienne, aux murs ornés de symboles. Les disciples y glorifient la douleur et le sacrifice.', 'Les fidèles y marchent pieds nus. Personne n’y rit.'],
      ['refuge', 'Place du Refuge', 'lisiere', ['foule', 'pierre'], 'Une place où se retrouvent orphelins, déserteurs, hérétiques, parias : tous ceux que le reste du monde ne voulait plus.', 'On y échange des regards, parfois des services, rarement des noms.']
    ],
    iwa: [
      ['maison', 'Quartier de la Ruche', 'maison', ['pierre', 'foule', 'abeilles'], 'Un appartement dans la roche, aux murs lisses, où chaque pièce a sa fonction et où l’on n’a pas besoin de demander son chemin.', 'La pierre garde la chaleur. De petites ruches décorent chaque palier, un bourdonnement lointain vous accompagne.'],
      ['academie', 'Académie d’Iwa', 'academie', ['pierre', 'salle', 'foule'], 'L’Académie est creusée dans le flanc de la montagne : de grandes salles voûtées, des élèves en rangs, un silence qui n’est pas sans tension.', 'Ici, on apprend qu’un ninja est un maillon, pas un roi : les rangs sont tenus, les rôles distribués.'],
      ['galeries', 'Galeries souterraines', 'lisiere', ['pierre', 'silence', 'foule'], 'Les galeries s’enfoncent dans la montagne, éclairées de lanternes, sillonnées de convois et de patrouilles. Un étranger s’y perdrait en un quart d’heure.', 'Dans les galeries, l’écho dit votre pas avant que vous ne le fassiez.'],
      ['marche', 'Marché du miel', 'marche', ['marche', 'abeilles', 'foule'], 'Des étals de miel de toutes teintes, des rayons, des cires, des hydromels. Les abeilles s’y promènent comme des clientes.', 'Le miel d’Iwa se vend en pots scellés de cire. L’air est collant et doux.'],
      ['tour', 'Tour du Tsuchikage', 'pouvoir', ['pierre', 'salle', 'abeilles'], 'La tour du Tsuchikage, taillée dans la falaise, est ronde, hérissée de terrasses où l’on garde des ruches.', 'Des gardes en armure de roche, des escaliers étroits, un bourdonnement sourd qui monte avec chaque marche.'],
      ['carrieres', 'Carrières explosives', 'terrain', ['pierre', 'feu', 'vent'], 'Un chantier de carrière où les Kayaku détonent des mines contrôlées. La poussière blanche recouvre tout.', 'La terre tremble par intermittence. Les Kayaku rient sous leurs casques, les oreilles bourdonnantes.'],
      ['hotai', 'Quartier des Enveloppés', 'clan', ['silence', 'pierre'], 'Un quartier presque vide, où les silhouettes bandées se croisent sans un mot. Pas une porte ne grince.', 'Les Enveloppés vivent à l’écart. On dit qu’ils entendent tout ce qu’on dit d’eux.'],
      ['ruches', 'Terrasses des Ruches', 'temple', ['abeilles', 'vent', 'encens'], 'Des terrasses suspendues sur la falaise, couvertes de ruches vivantes. On y rend hommage à la Reine.', 'Le bourdonnement est un chant. Les Kamizuru y prient en suivant le vol des abeilles.'],
      ['archives', 'Archives de la Roche', 'archive', ['salle', 'pierre', 'silence'], 'Des archives taillées dans la roche, étagères de pierre, tablettes gravées, parchemins scellés de cire.', 'Chaque mur est un livre. Le gardien des archives parle comme s’il lisait.']
    ]
  };
  // actions disponibles par type de lieu
  A.PLACE_ACTIONS = {
    maison: ['rest', 'family', 'study'], academie: ['study', 'train', 'spar', 'academy'], marche: ['shop', 'work', 'gossip'], pouvoir: ['missions', 'audience'], terrain: ['train', 'spar'],
    archive: ['study', 'archives'], temple: ['meditate', 'pray'], lisiere: ['explore', 'meditate', 'forage'], clan: ['clan', 'train', 'archives'], port: ['shop', 'gossip', 'explore']
  };

  /* Distances (jours) */
  A.DIST = { 'kiri-konoha': 4, 'kiri-suna': 6, 'kiri-oto': 5, 'kiri-iwa': 7, 'konoha-suna': 4, 'konoha-oto': 3, 'konoha-iwa': 4, 'suna-oto': 5, 'suna-iwa': 3, 'oto-iwa': 4 };
  A.dist = (a, b) => A.DIST[a + '-' + b] || A.DIST[b + '-' + a] || 4;

  /* Types de mission */
  A.MISSIONS = [
    { id: 'livraison', nom: 'Livraison', r: 'D', objets: ['un colis scellé', 'un rouleau de lettres', 'des herbes médicinales', 'un panier de poissons rares'], xp: 14, ryo: 140 },
    { id: 'corvee', nom: 'Corvée', r: 'D', objets: ['le jardin d’un notable', 'un entrepôt à ranger', 'une cave à vider', 'une toiture à réparer'], xp: 10, ryo: 100 },
    { id: 'recherche', nom: 'Recherche', r: 'D', objets: ['un chat égaré', 'un enfant qui s’est caché', 'un livre perdu', 'un chien de garde disparu'], xp: 12, ryo: 120 },
    { id: 'garde', nom: 'Garde', r: 'C', objets: ['un entrepôt', 'une caravane', 'un notable', 'un chantier'], xp: 26, ryo: 300 },
    { id: 'escorte', nom: 'Escorte', r: 'C', objets: ['un marchand', 'une famille de nobles', 'un scribe', 'un jeune apothicaire'], xp: 30, ryo: 380 },
    { id: 'reconnaissance', nom: 'Reconnaissance', r: 'C', objets: ['une route côtière', 'un col de montagne', 'un camp suspect', 'un village voisin'], xp: 28, ryo: 340 },
    { id: 'traque', nom: 'Traque', r: 'B', objets: ['un contrebandier', 'un déserteur', 'un voleur de sceaux', 'un bandit de grand chemin'], xp: 52, ryo: 700 },
    { id: 'infiltration', nom: 'Infiltration', r: 'B', objets: ['la résidence d’un noble', 'un dépôt de poisons', 'un laboratoire illégal', 'un navire marchand'], xp: 58, ryo: 820 },
    { id: 'sabotage', nom: 'Sabotage', r: 'B', objets: ['un pont ennemi', 'une réserve de poudre', 'un convoi', 'un dépôt de ravitaillement'], xp: 56, ryo: 780 },
    { id: 'recuperation', nom: 'Récupération', r: 'A', objets: ['un parchemin interdit', 'une relique de clan', 'une arme unique', 'des archives volées'], xp: 90, ryo: 1500 },
    { id: 'assassinat', nom: 'Élimination', r: 'A', objets: ['un chef de bande', 'un traître', 'un contrebandier de cellules', 'un informateur ennemi'], xp: 105, ryo: 1900 },
    { id: 'enquete', nom: 'Enquête', r: 'C', objets: ['des disparitions étranges', 'une série de vols', 'un meurtre sans témoin', 'une rumeur de trahison'], xp: 34, ryo: 400 }
  ];
  A.RANKR = { D: 1, C: 2, B: 3, A: 4, S: 5 };
})();
