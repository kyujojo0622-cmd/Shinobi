/* Atlas GM FR — Catalogue de création : origines (selon clan ou non), dons, spécialités à emplacements,
   chemins d'ermite (un seul par vie), signatures de village, et effets des traits façon Crusader Kings. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const t = A.defTech;

  /* ================= ORIGINES ================= */
  // clan : 'only' (membre d'un clan), 'none' (sans clan), 'any' ; kage:true => seulement si clan du Kage ou sans clan
  // fam : [relation, sexe|null, rôle, âgeMin, âgeMax, options {p: probabilité, chef, kage, cousin, clan: 'same'|'none', disp, traits}]
  const O = (id, nom, clan, desc, stat, ryo, fam, line, extra) => ({ id, nom, clan, desc, stat, ryo, fam, line, ...(extra || {}) });
  A.ORIGINES = [
    // --- membres d'un clan ---
    O('chef_clan', 'Enfant du chef de clan', 'only', 'Ton père ou ta mère dirige le clan. On te regarde déjà comme le prochain à porter le sceau de la famille.', { charisme: 1, volonte: 1 }, 1400,
      [['père', 'm', 'noble', 34, 52, { chef: true, traits: ['fier', 'discipliné'] }], ['mère', 'f', 'ninja', 30, 46], ['frère', null, 'enfant', 5, 14, { p: 0.5 }]],
      'Dans le domaine de ton clan, chaque porte s’ouvre devant toi. Aucune ne s’ouvre sans qu’on te regarde.', { duty: 'heir', gift: null }),
    O('branche_main', 'Branche principale du clan', 'only', 'Tu portes le nom dans sa forme la plus pure. Le clan te doit sa protection, et attend ta loyauté.', { charisme: 1, endurance: 1 }, 900,
      [['père', 'm', 'ninja', 30, 48], ['mère', 'f', 'noble', 28, 44, { p: 0.9 }], ['sœur', 'f', 'enfant', 5, 14, { p: 0.4 }]],
      'Tu as grandi dans le cœur du domaine, là où l’on enseigne les gestes anciens avant les lettres.'),
    O('branche_cadette', 'Branche cadette du clan', 'only', 'Tu es du clan, mais pas de ceux qu’on sert en premier. Tu devras prouver ce que d’autres reçoivent à la naissance.', { volonte: 1, perception: 1 }, 300,
      [['mère', 'f', 'artisan', 28, 44], ['oncle', 'm', 'ninja', 34, 52, { p: 0.7 }]],
      'On t’a toujours placé au bout de la table, avec les mêmes yeux que les autres, et un nom un peu moins lourd.'),
    O('prodige_clan', 'Prodige du clan', 'only', 'Ton éveil précoce a surpris les anciens. On te couve, on t’envie, on t’attend au tournant. Ton cousin, lui, n’a pas oublié.', { esprit: 1, controle: 1 }, 700,
      [['mère', 'f', 'ninja', 28, 42], ['père', 'm', 'ninja', 30, 46, { p: 0.6 }], ['cousin', null, 'enfant', 6, 13, { cousin: true, disp: -8, traits: ['fier', 'rancunier'] }]],
      'À six ans, tu faisais des gestes que les anciens n’enseignent qu’à douze. Depuis, on ne te laisse plus jouer seul.', { genie: true }),
    O('sang_mele', 'Sang-mêlé', 'only', 'Un seul de tes parents est du clan. Certains y voient une honte, d’autres une promesse. Tu appartiens aux deux mondes, et à aucun tout à fait.', { charisme: 1, vitesse: 1 }, 400,
      [['mère', 'f', 'ninja', 28, 44], ['père', 'm', 'artisan', 30, 48, { clan: 'none' }]],
      'À la table de ton père, on te trouvait trop du clan. Dans le domaine, on te trouvait trop du dehors.'),
    O('gardien_secrets', 'Gardien(ne) des archives du clan', 'only', 'Tu as grandi entre les rouleaux interdits, formé(e) à te taire. Tu sais déjà une chose ou deux que personne ne devrait savoir.', { esprit: 1, perception: 1 }, 400,
      [['grand-père', 'm', 'ancien', 62, 80, { traits: ['taciturne', 'sceptique'] }], ['mère', 'f', 'savant', 30, 44, { p: 0.5 }]],
      'On t’a confié très jeune la clé de la salle des archives. Elle est lourde, et elle ne se range jamais tout à fait.', { secret: true }),
    O('enfant_renegat', 'Enfant d’un renégat du clan', 'only', 'L’un des tiens a déserté. Le clan te garde, et te surveille. Le village se souvient du nom, et pas toujours avec bienveillance.', { volonte: 1, vitesse: 1 }, 150,
      [['mère', 'f', 'artisan', 28, 44, { traits: ['doux', 'prudent'] }]],
      'Quand on prononçait le nom de ton parent absent, la pièce se vidait d’un coup. Tu as appris à ne pas poser de questions.', { shadow: true }),
    O('clan_decline', 'Dernier rejeton d’une branche éteinte', 'only', 'Ta branche s’est effacée. Il ne reste que toi, une vieille parente et un nom que plus personne ne défend.', { volonte: 1, perception: 1 }, 100,
      [['grand-mère', 'f', 'ancien', 64, 82]],
      'Tu portes un nom que l’on regarde avec pitié ou avec avidité. Tu n’as encore décidé lequel des deux te convenait.'),
    // --- avec ou sans clan ---
    O('enfant_kage', 'Enfant du Kage', 'any', 'Ton parent dirige le village. Tout ce que tu fais est vu, rapporté, interprété. Peu de gens te parlent sans arrière-pensée.', { charisme: 1, volonte: 1 }, 1500,
      [['kage', null, 'noble', 0, 0, { kage: true }], ['autre parent', null, 'noble', 30, 46, { p: 0.9 }], ['demi-frère', 'm', 'ninja', 14, 19, { p: 0.5, disp: -4, traits: ['fier'] }]],
      'Les gardes saluaient ton parent, puis te saluaient aussi, un peu trop bas. Tu as appris à ne jamais le montrer.', { kage: true, duty: 'kage' }),
    O('protege_kage', 'Protégé(e) du Kage', 'any', 'Le Kage t’a remarqué(e) enfant, et t’a placé(e) sous sa protection. Tu lui dois beaucoup, et il ne l’oubliera pas.', { esprit: 1, charisme: 1 }, 700,
      [['mère', 'f', 'artisan', 28, 44, { p: 0.7 }]],
      'Un jour, une ombre s’est penchée sur toi et ton monde a changé de taille. Depuis, tu sais qui paye ta place.', { patron: true, kage: false }),
    O('prodige_academie', 'Prodige de l’Académie', 'any', 'Premier(e) de ta classe sans effort apparent. Les instructeurs te surveillent ; les élèves te jalousent ; toi, tu t’ennuies déjà.', { controle: 1, esprit: 1 }, 300,
      [['mère', 'f', 'artisan', 28, 44], ['père', 'm', 'artisan', 30, 48, { p: 0.6 }]],
      'Les exercices que les autres ratent, tu les termines en pensant à autre chose. Cela ne t’a pas fait d’amis.', { genie: true }),
    O('orphelin_guerre', 'Orphelin(e) de guerre', 'any', 'Ton parent est tombé sous le bandeau de ton village. On le salue en ta présence ; on se tait quand tu n’es pas là.', { volonte: 1, force: 1 }, 200,
      [['grand-parent', null, 'ancien', 60, 80, { p: 0.6 }]],
      'Chaque année, on dépose une fleur sur une pierre gravée. Tu ne sais plus si c’est pour lui ou pour toi.', { rep: 8 }),
    O('exile', 'Né(e) en exil', 'any', 'Ta famille a fui quelque chose. Tu as appris très tôt à te taire, et à reconnaître une porte dérobée.', { volonte: 1, perception: 1 }, 200,
      [['mère', 'f', 'artisan', 30, 42], ['grand-père', 'm', 'ancien', 62, 78]],
      'Ta famille a quitté un pays derrière elle. On n’en parle pas ; mais tout le monde sait compter les années.'),
    O('hameau', 'Élevé(e) à l’écart, dans un hameau', 'any', 'Loin du village, avec un seul parent, entre le travail et le silence. Le monde est encore à découvrir.', { endurance: 1, volonte: 1 }, 150,
      [['parent', null, 'artisan', 30, 48]],
      'Loin des murs et des bannières, il n’y avait que le travail, le silence, et un horizon qui ne bougeait pas.'),
    // --- sans clan ---
    O('ninja', 'Famille de shinobi (sans clan)', 'none', 'Tes parents portent le bandeau. Tu as grandi au milieu des armes et des récits de mission.', { vitesse: 1 }, 400,
      [['mère', 'f', 'ninja', 28, 40], ['père', 'm', 'ninja', 30, 45, { p: 0.6 }], ['frère', null, 'enfant', 5, 14, { p: 0.4 }]],
      'Tu as grandi entre des sacs de kunai et des rapports de mission que tu n’avais pas le droit de lire.'),
    O('civil', 'Famille civile, hors du monde ninja', 'none', 'Personne chez toi n’a jamais porté de bandeau. Tes parents ont peur pour toi, et sont fiers malgré tout.', { endurance: 1, charisme: 1 }, 300,
      [['mère', 'f', 'artisan', 28, 44], ['père', 'm', 'marchand', 30, 48, { p: 0.8 }], ['sœur', 'f', 'enfant', 4, 14, { p: 0.5 }]],
      'À table, personne ne comprenait vraiment pourquoi tu voulais ça. Ta mère pliait le bandeau avant de te le tendre.', { civil: true }),
    O('noble', 'Héritier(e) d’une riche famille', 'none', 'Ton nom est celui d’une grande maison de marchands ou de lettrés. Ton argent ouvre des portes ; il en ferme d’autres.', { charisme: 1, esprit: 1 }, 1200,
      [['père', 'm', 'noble', 34, 52], ['mère', 'f', 'noble', 30, 46], ['frère', null, 'enfant', 5, 16, { p: 0.5 }]],
      'Ton nom ouvre des portes, et certaines se referment derrière toi.'),
    O('heros', 'Descendant(e) d’un héros du village', 'none', 'Un ancêtre sans clan a sauvé le village. Chaque année, on te le rappelle. Tu n’as encore rien fait pour le mériter.', { volonte: 1, charisme: 1 }, 500,
      [['mère', 'f', 'ninja', 28, 42, { p: 0.8 }], ['grand-père', 'm', 'ancien', 62, 80, { p: 0.7 }]],
      'On t’a montré la statue dès l’enfance. Tu as passé des années à y chercher ton visage.', { rep: 6 }),
    O('militaire', 'Famille de soldats', 'none', 'Discipline, garde-à-vous, silence à table : tu connais le poids d’un uniforme.', { force: 1, endurance: 1 }, 300,
      [['père', 'm', 'garde', 32, 48], ['mère', 'f', 'garde', 30, 44, { p: 0.5 }]],
      'Discipline, uniformes, silence à table : on ne t’a jamais demandé ce que tu voulais.'),
    O('savant', 'Famille de lettrés', 'none', 'Des parchemins, des archives, des tableaux de chakra. Tu lis avant de marcher.', { esprit: 2 }, 500,
      [['père', 'm', 'informateur', 32, 50], ['mère', 'f', 'medecin', 30, 46, { p: 0.7 }]],
      'Tu lisais avant de marcher, et on te le reprochait rarement.'),
    O('marchand', 'Famille marchande', 'none', 'Tu sais ce qu’une chose vaut, et ce qu’un sourire peut rapporter.', { charisme: 1, esprit: 1 }, 900,
      [['mère', 'f', 'marchand', 28, 45], ['père', 'm', 'marchand', 30, 48]],
      'Chez toi, tout se compte : les pièces, les regards, les promesses.'),
    O('artisan', 'Fils / fille d’artisans', 'none', 'Tes mains savent déjà fabriquer, réparer, tenir. Le reste suivra.', { controle: 1, endurance: 1 }, 350,
      [['mère', 'f', 'artisan', 28, 45], ['père', 'm', 'artisan', 30, 48]],
      'Tes mains portent déjà la marque du travail, et ta famille compte sur elles.'),
    O('rue', 'Enfant des rues', 'none', 'Tu connais les ruelles mieux que les rues, et les mensonges mieux que la vérité.', { vitesse: 1, perception: 1 }, 120,
      [['frère', null, 'enfant', 5, 14, { p: 0.7 }]],
      'Les ruelles t’ont tout appris : la faim, le mensonge, les visages qu’on évite.'),
    O('orphelin', 'Orphelin(e)', 'none', 'Tu as appris à compter sur toi seul, parfois sur un inconnu.', { volonte: 1, perception: 1 }, 80, [],
      'Il n’y avait personne pour t’attendre à la maison, alors tu as appris à ne pas en avoir.')
  ];
  const clanOf = (clan, village) => (clan && clan !== 'aucun' ? A.CLANS[clan] : null);
  /** Origines proposées pour un clan et un village donnés. */
  A.originsFor = function (clanId, villageId) {
    const member = clanId && clanId !== 'aucun', V = A.VILLAGES[villageId] || {};
    return A.ORIGINES.filter((o) => {
      if (o.clan === 'only' && !member) return false;
      if (o.clan === 'none' && member) return false;
      if (o.kage && member && V.kageClan !== clanId) return false;
      return true;
    });
  };
  A.originById = (id) => A.ORIGINES.find((o) => o.id === id) || A.ORIGINES.find((o) => o.id === 'ninja');
  A.defaultOrigin = (clanId, villageId) => { const L = A.originsFor(clanId, villageId); return (L.find((o) => o.id === (clanId && clanId !== 'aucun' ? 'branche_main' : 'ninja')) || L[0]).id; };

  /* ================= DONS ================= */
  A.GIFTS = {
    genie: { nom: 'Génie précoce', desc: 'Un esprit hors norme pour ton âge. +4 points à répartir, +2 emplacements de technique, +1 emplacement de spécialité, apprentissage plus rapide. En contrepartie : on t’attend au tournant (stress de base plus élevé, rivaux tenaces).', pts: 4, slots: 2, spec: 1 }
  };
  /** Un personnage est « génie » s'il le choisit, si son origine l'impose, ou s'il est très jeune et déjà diplômé. */
  A.isGenie = function (cfg) {
    const o = A.originById(cfg.origin);
    return !!(cfg.genie || (o && o.genie) || ((+cfg.age || 9) <= 10 && (A.START_RANK[cfg.rank || 'Academie'] || 0) >= 2));
  };
  A.BASE_POINTS = 8; A.POINT_CAP = 4;
  A.pointsFor = (cfg) => A.BASE_POINTS + (A.isGenie(cfg) ? A.GIFTS.genie.pts : 0);
  A.SLOT_BONUS = { grade: [2, 2, 2, 3, 3, 3, 3, 4, 4, 5] }; // emplacements supplémentaires par grade (barre élargie)
  A.specCap = function (cfg) {
    const rk = A.START_RANK[cfg.rank || 'Academie'] || (cfg.rankIdx || 0);
    const r = cfg.rankIdx != null ? cfg.rankIdx : rk;
    return 2 + (A.isGenie(cfg) ? 1 : 0) + (r >= 5 ? 1 : 0) + (r >= 8 ? 1 : 0);
  };

  /* ================= SPÉCIALITÉS ================= */
  A.SPEC_GROUPS = { invoc: 'Invocation ou ermite (un seul contrat par vie)', signature: 'Signature de village (une seule)', sang: 'Lignée éveillée', metier: 'Discipline (une seule)', interdit: 'Art interdit (un seul)' };
  A.SPECS = {};
  // tech : [id, nom, art, rang, type, fx, desc, sp, extra]
  const mk = (spec, rows, gates) => rows.forEach((r, i) => {
    t(r[0], r[1], r[2], r[3], r[4], r[5], Object.assign({ spec: spec.id, desc: r[6], sp: r[7] }, r[8] || {}));
    spec.grants.push(Object.assign({ tech: r[0] }, gates[i]));
  });
  const S = (id, nom, group, cost, desc, where, extra) => (A.SPECS[id] = Object.assign({ id, nom, group, cost, desc, where: where || {}, grants: [] }, extra || {}));

  /* --- Ermites : un animal, un chemin long (progression par entraînement) --- */
  const SAGES = [
    // id, villages, nom, lieu, allié, spMode, artNom, artFx, artSp, artDesc
    ['crapaud', ['konoha'], 'Ermite du Crapaud', 'le Mont aux Crapauds', 'un crapaud géant, la pipe au bec', 'armor', 'Huile ardente', 'cracha une huile brûlante qui s’accrocha à tout', 'burn', 'Brûlure tenace.'],
    ['limace', ['konoha'], 'Ermite de la Limace', 'la Vallée des Limaces blanches', 'une limace colossale', 'regen', 'Soin de la limace', 'laissa une part de la limace se diviser et recouvrir les blessures', 'cleanse', 'Soigne et purifie.'],
    ['singe', ['oto'], 'Ermite du Singe', 'la Montagne des Mille Singes', 'un roi singe armé d’un bâton', 'haste', 'Bâton qui s’allonge', 'fit s’allonger un bâton jusqu’à frapper deux fois', 'double', 'Deux coups d’affilée.'],
    ['serpent', ['oto'], 'Ermite du Serpent', 'le Bois des Mues', 'un serpent géant aux écailles ternes', 'armor', 'Morsure de l’ermite', 'laissa glisser un venin ancien le long d’un croc invisible', 'poisonx', 'Empoisonne.'],
    ['tortue', ['kiri'], 'Ermite de la Tortue', 'les Récifs de la Mère-Tortue', 'une tortue aussi vaste qu’un îlot', 'armor', 'Marée de la tortue', 'souleva une marée lourde qui ralentit tout ce qu’elle toucha', 'slow', 'Ralentit.'],
    ['scorpion', ['suna'], 'Ermite du Scorpion', 'la Faille des Scorpions', 'un scorpion de la taille d’une maison', 'haste', 'Dard du désert', 'frappa d’un dard invisible, venin au bout', 'poisonx', 'Empoisonne.'],
    ['roche', ['iwa'], 'Ermite de la Roche vivante', 'la Grotte des Géants de pierre', 'un géant de roche aux yeux creux', 'armor', 'Poing de montagne', 'abattit un poing de pierre qui traversa toutes les gardes', 'pierce', 'Ignore la garde.'],
    ['tonnerre', ['kumo'], 'Ermite du Rapace-tonnerre', 'le Nid des Orages', 'un rapace dont chaque aile claque comme un éclair', 'haste', 'Piqué de foudre', 'piqua du ciel sur l’ennemi, la foudre au bec', 'stun', 'Étourdit.'],
    ['raie', ['ame'], 'Ermite de la Raie des profondeurs', 'le Réservoir sous la ville', 'une raie géante, noire comme l’eau', 'regen', 'Aile de la raie', 'laissa une aile membraneuse épuiser les forces de l’ennemi', 'weak', 'Affaiblit.'],
    ['mante', ['kusa'], 'Ermite de la Mante', 'le Champ des Mantes', 'une mante religieuse haute comme un arbre', 'haste', 'Faux de la mante', 'trancha d’un geste rapide, deux lames repliées', 'bleed', 'Saignement.'],
    ['heron', ['taki'], 'Ermite du Héron', 'la Source du Héron', 'un héron immobile depuis toujours', 'regen', 'Plongeon du héron', 'plongea en un trait fin, bec en avant', 'pierce', 'Ignore la garde.'],
    ['lynx', ['yuki'], 'Ermite du Lynx des neiges', 'les Cimes blanches', 'un lynx blanc dont le pas ne laisse aucune trace', 'haste', 'Griffe de givre', 'griffa l’air, laissant un givre qui se colla à tout', 'slow', 'Ralentit.'],
    ['orque', ['kiri'], 'Ermite de l’Orque', 'le Détroit des Orques', 'une orque noire et blanche, grande comme un navire', 'armor', 'Chant des profondeurs', 'fit résonner un chant sourd qui secoua les os de l’ennemi', 'stun', 'Étourdit.'],
    ['requin', ['kiri'], 'Ermite du Requin', 'les Hauts-Fonds rouges', 'un requin-baleine aux flancs couverts de cicatrices', 'haste', 'Morsure des abysses', 'mordit dans l’eau comme dans du papier', 'bleed', 'Saignement.'],
    ['cerf', ['konoha'], 'Ermite du Cerf sacré', 'la Forêt aux Cerfs', 'un cerf aux bois couverts de mousse, vieux comme la forêt', 'regen', 'Bois de la forêt', 'abattit ses bois comme un rempart qui renvoya tout', 'weak', 'Affaiblit.'],
    ['cameleon', ['suna'], 'Ermite du Caméléon des dunes', 'l’Oasis disparue', 'un caméléon couleur de sable, invisible tant qu’il ne bouge pas', 'haste', 'Langue du désert', 'lança une langue qui saisit l’ennemi avant même qu’il l’ait vue', 'bind', 'Entrave.'],
    ['ver', ['suna'], 'Ermite du Ver des sables', 'le Gouffre des Vents', 'un ver gigantesque qui nage sous les dunes', 'armor', 'Gueule des sables', 'ouvrit le sol sous les pieds de l’ennemi', 'pierce', 'Ignore la garde.'],
    ['chauve', ['oto'], 'Ermite de la Chauve-souris', 'la Caverne des Mille Ailes', 'une chauve-souris géante à la voix qui perce les murs', 'haste', 'Cri aveuglant', 'poussa un cri si aigu qu’il troubla la vue et l’équilibre', 'weak', 'Affaiblit.'],
    ['belier', ['iwa'], 'Ermite du Bélier de roche', 'les Falaises de Basalte', 'un bélier de pierre aux cornes spiralées', 'armor', 'Charge du roc', 'chargea tête baissée, la montagne dans le dos', 'stun', 'Étourdit.'],
    ['panthere', ['kumo'], 'Ermite de la Panthère-tonnerre', 'la Crête des Éclairs', 'une panthère de foudre aux yeux jaunes', 'haste', 'Bond d’éclair', 'bondit en traînant un orage derrière elle', 'double', 'Deux coups d’affilée.'],
    ['sal_noire', ['ame'], 'Ermite de la Salamandre noire', 'le Bassin des Pluies', 'une salamandre colossale, noire, au venin lent', 'armor', 'Souffle de venin', 'cracha un brouillard de venin lent sur l’ennemi', 'poisonx', 'Empoisonne.'],
    ['araignee', ['kusa'], 'Ermite de l’Araignée', 'la Toile des Brumes', 'une araignée tisseuse aux huit yeux patients', 'haste', 'Toile tendue', 'tendit sa toile en un clin d’œil, invisible jusqu’au dernier fil', 'bind', 'Entrave.'],
    ['carpe', ['taki'], 'Ermite de la Carpe-dragon', 'la Cascade du Premier Bond', 'une carpe immense aux écailles d’or, qui monte les chutes', 'regen', 'Remontée de la chute', 'remonta la cascade et ramena l’eau sur l’ennemi', 'slow', 'Ralentit.'],
    ['loup', ['yuki'], 'Ermite du Loup blanc', 'la Combe aux Loups', 'un loup blanc grand comme un cheval, aux yeux pâles', 'haste', 'Hurlement de la tempête', 'hurla, et la tempête répondit', 'weak', 'Affaiblit.']
  ];
  A.SAGES = {};
  SAGES.forEach((r) => {
    const [id, vs, nom, lieu, ally, spMode, artNom, artFx, artSp, artDesc] = r;
    const sp = S('s_' + id, nom, 'invoc', 2, 'Un long contrat avec ' + lieu + '. Il ne s’obtient qu’en plusieurs mois de séjour, de jeûne et de silence : tu ne peux devenir ermite d’aucun autre animal.', { v: vs }, { kind: 'ermite', path: true, lieu, startProg: 8 });
    A.SAGES[id] = sp;
    mk(sp, [
      ['s_' + id + '_inv', 'Invocation : ' + ally.split(',')[0].replace(/^un |^une /, ''), 'Invocation', 'C', 'util', 'mordit son pouce et frappa le sol, appelant ' + ally, 'Un allié frappe pendant 3 tours.', 'ally', { pow: 22, ally: ally.split(',')[0] }],
      ['s_' + id + '_mode', 'Mode Ermite : ' + nom.replace('Ermite du ', '').replace('Ermite de la ', '').replace('Ermite de ', ''), 'Senjutsu', 'A', 'buff', 'accorda son souffle à celui de ' + lieu + ', les yeux changés', 'Gros bonus de puissance et un effet propre à l’animal.', spMode],
      ['s_' + id + '_art', 'Art de l’ermite : ' + artNom, 'Senjutsu', 'A', 'atk', artFx, artDesc, artSp, {}]
    ], [{ prog: 5 }, { prog: 40 }, { prog: 70 }]);
    sp.techNames = ['s_' + id + '_inv', 's_' + id + '_mode', 's_' + id + '_art'];
  });

  /* --- Signatures de village (le « Hiraishin » de chaque village) --- */
  const SIGN = [
    ['eclair_dieu', 'konoha', 'Hiraishin (Éclair-Dieu)', 'La technique qui fit la légende d’un homme de Konoha : se déplacer là où une marque a été posée, plus vite que le regard. Tu en portes l’héritage, ou tu l’as reconstruite.', [
      ['ed_marque', 'Marque d’éclair', 'Fûinjutsu', 'C', 'debuff', 'traça une marque scellée sur l’adversaire', 'Marque la cible.', 'mark'],
      ['ed_pas', 'Pas de l’éclair', 'Ninjutsu', 'A', 'atk', 'disparut dans un éclair jaune, puis reparut derrière l’ennemi, déjà en train de frapper', 'Deux coups d’affilée.', 'double'],
      ['ed_second', 'Hiraishin : second palier', 'Ninjutsu', 'S', 'atk', 'se démultiplia d’un point de marque à l’autre, trop vite pour être suivi', 'Ignore la garde.', 'pierce']]],
    ['lame_brume', 'kiri', 'Tueur de la Brume', 'Dans la brume, tu n’es qu’un souffle. Les assassins de Kiri te citent pour ne jamais être entendu.', [
      ['lb_silence', 'Silence de la brume', 'Ninjutsu', 'C', 'buff', 'se fondit dans la brume, plus un bruit', 'Plus rapide quelques tours.', 'haste'],
      ['lb_lame', 'Lame sans écho', 'Kenjutsu', 'B', 'atk', 'tira sa lame de la brume sans un son', 'Ignore la garde.', 'pierce'],
      ['lb_mille', 'Mille pas dans la brume', 'Ninjutsu', 'A', 'atk', 'surgit de dix directions à la fois', 'Deux coups.', 'double']]],
    ['marionnettiste', 'suna', 'Maître marionnettiste', 'Suna a fait de la marionnette un art de guerre. Tu en tiens les fils.', [
      ['mn_pantin', 'Pantin de bois', 'Kugutsu', 'C', 'util', 'fit surgir une marionnette de son rouleau', 'Un allié frappe 3 tours.', 'ally', { pow: 20, ally: 'une marionnette' }],
      ['mn_fils', 'Mille fils', 'Kugutsu', 'B', 'debuff', 'tendit dix fils de chakra autour de l’ennemi', 'Entrave.', 'bind'],
      ['mn_theatre', 'Théâtre de la mort', 'Kugutsu', 'A', 'atk', 'dressa trois marionnettes qui frappèrent à l’unisson', 'Deux coups.', 'double']]],
    ['coeurs_multiples', 'oto', 'Cœurs multiples', 'Un art interdit : des cœurs d’emprunt, cousus à ton propre corps. Tu survis là où d’autres tombent, et ce que tu as pris te hante.', [
      ['cm_fil', 'Fil de chair', 'Hijutsu', 'C', 'debuff', 'projeta des fils noirs qui s’enfoncèrent dans la chair', 'Entrave.', 'bind'],
      ['cm_coeur', 'Cœur de rechange', 'Hijutsu', 'B', 'buff', 'laissa un cœur d’emprunt battre à la place du sien', 'Absorbe 3 coups.', 'armor'],
      ['cm_masques', 'Cinq cœurs, cinq masques', 'Hijutsu', 'A', 'atk', 'lança ses masques, chacun portant un élément', 'Deux coups.', 'double']], 'interdit', { stress: 8, shadow: true }],
    ['art_explosif', 'iwa', 'Art explosif', 'À Iwa, l’explosion est un art. Tu sculptes des petites bombes qui ne ressemblent à rien.', [
      ['ae_argile', 'Argile piégée', 'Bakuton', 'C', 'atk', 'sema des petites formes d’argile qui prirent feu à contretemps', 'Dégâts variables.', 'gamble'],
      ['ae_bombe', 'Bombe d’argile', 'Bakuton', 'B', 'atk', 'lança une bombe d’argile, aussi blanche qu’un os', 'Ignore la garde.', 'pierce'],
      ['ae_chaine', 'Détonation en chaîne', 'Bakuton', 'A', 'atk', 'fit s’enchaîner dix explosions, jusqu’à la dernière', 'Gros dégâts, coût en PV.', 'recoil', { pow: 46 }]]],
    ['armure_foudre', 'kumo', 'Armure de foudre', 'Kumo enseigne à ses meilleurs de se vêtir de foudre. Tu en as fait ta seconde peau.', [
      ['af_peau', 'Peau statique', 'Raiton', 'C', 'buff', 'laissa la foudre courir sur sa peau', 'Plus rapide.', 'haste'],
      ['af_armure', 'Armure de foudre', 'Raiton', 'B', 'buff', 'se revêtit d’une armure d’éclairs', 'Absorbe 3 coups.', 'armor'],
      ['af_poing', 'Poing d’orage', 'Raiton', 'A', 'atk', 'abattit un poing chargé d’orage', 'Étourdit.', 'stun']]],
    ['pluie_sans_fin', 'ame', 'Pluie sans fin', 'À Ame, la pluie n’arrête jamais. Tu l’as apprise, puis tu lui as appris à obéir.', [
      ['ps_voile', 'Voile de pluie fine', 'Suiton', 'C', 'def', 'tendit un rideau de pluie, glissant, indifférent', 'Réduit un coup de moitié.', null],
      ['ps_ecluse', 'Écluse', 'Suiton', 'B', 'debuff', 'ouvrit une écluse invisible sur l’ennemi', 'Ralentit.', 'slow'],
      ['ps_deluge', 'Déluge noir', 'Suiton', 'A', 'atk', 'abattit une pluie qui frappait comme du plomb', 'Affaiblit.', 'weak']]],
    ['venin_mante', 'kusa', 'Venin de la Mante', 'Kusa est l’art de la patience, et du poison qu’on laisse agir. Tu es patient.', [
      ['vm_piqure', 'Piqûre somnifère', 'Dokujutsu', 'C', 'debuff', 'planta une aiguille tiède dans l’épaule de l’ennemi', 'Empoisonne.', 'poisonx'],
      ['vm_racines', 'Racines vampires', 'Dokujutsu', 'B', 'debuff', 'laissa des racines pâles boire le chakra de l’ennemi', 'Aspire du chakra.', 'drain_ck'],
      ['vm_moisson', 'Moisson amère', 'Dokujutsu', 'A', 'atk', 'moissonna la vie de l’ennemi d’un seul trait', 'Vol de vie.', 'drain']]],
    ['fontaine_vive', 'taki', 'Fontaine de la Source', 'À Taki, la source est un secret et un don. Tu sais ce qu’elle peut guérir, et ce qu’elle réclame.', [
      ['fv_gorgee', 'Gorgée de source', 'Iryô', 'C', 'heal', 'but une gorgée d’eau claire et laissa la vie remonter', 'Soigne un peu.', 'regen', { heal: 18 }],
      ['fv_purif', 'Purification', 'Iryô', 'B', 'heal', 'laissa l’eau de la source chasser tous les maux', 'Soigne et purifie.', 'cleanse', { heal: 25 }],
      ['fv_cascade', 'Cascade de vie', 'Iryô', 'A', 'heal', 'fit se déverser une cascade de vie sur lui', 'Gros soin.', 'regen', { heal: 46 }]]],
    ['souffle_boreal', 'yuki', 'Souffle boréal', 'Le froid des Neiges n’est pas une saison, c’est un pays. Tu en connais le souffle.', [
      ['sb_haleine', 'Haleine givrée', 'Hyôton', 'C', 'debuff', 'souffla un air si froid qu’il raidit les gestes', 'Ralentit.', 'slow'],
      ['sb_cage', 'Cage de givre', 'Hyôton', 'B', 'debuff', 'referma une cage de glace autour de l’ennemi', 'Entrave.', 'bind'],
      ['sb_tempete', 'Tempête blanche', 'Hyôton', 'A', 'atk', 'leva une tempête de neige qui frappa de toutes parts', 'Étourdit.', 'stun']]]
  ];
  SIGN.forEach((r) => {
    const sp = S(r[0], r[2], r[5] || 'signature', 2, r[3], { v: [r[1]] }, Object.assign({ kind: 'signature', unique: true }, r[6] || {}));
    mk(sp, r[4], [{ rank: 1 }, { rank: 4 }, { rank: 7 }]);
  });

  /* --- Lignée éveillée (clan) : techniques de clan plus tôt ; Mokuton et Sakin ont leurs propres arts --- */
  const lin = S('lignee', 'Lignée éveillée', 'sang', 1, 'Ton don de clan s’est éveillé tôt et fort. Tu apprends ses techniques plus jeune que les autres du clan.', { anyClan: true }, { kind: 'lignee' });
  lin.dynamic = true; // les techniques de clan sont ajoutées selon le grade (voir rules.js)
  const mok = S('mokuton', 'Mokuton éveillé', 'sang', 1, 'Seuls les Senju peuvent faire naître le bois. Le tien s’est éveillé tôt : arbres, racines et doubles de bois répondent.', { clan: ['senju'] }, { kind: 'lignee' });
  mk(mok, [
    ['mk_bouclier', 'Mokuton : Bouclier d’écorce', 'Mokuton', 'B', 'buff', 'fit jaillir un rempart d’écorce épaisse', 'Absorbe 3 coups.', 'armor'],
    ['mk_double', 'Mokuton : Double de bois', 'Mokuton', 'A', 'util', 'modela un double de bois qui se jeta dans la bataille', 'Un allié frappe 3 tours.', 'ally', { pow: 28, ally: 'un double de bois' }]
  ], [{ rank: 2 }, { rank: 5 }]);
  const sak = S('sakin', 'Sakin (sable d’or)', 'sang', 1, 'Le sable d’or des Jishaku, plus dense que le fer. Un art que presque personne ne maîtrise à ton âge.', { clan: ['jishaku'] }, { kind: 'lignee' });
  mk(sak, [
    ['sk_poussiere', 'Sakin : Poussière d’or', 'Hijutsu', 'B', 'debuff', 'dispersa un nuage d’or fin dans la gorge de l’ennemi', 'Affaiblit.', 'weak'],
    ['sk_lance', 'Sakin : Lance dorée', 'Hijutsu', 'A', 'atk', 'projeta une lance d’or qui traversa tout', 'Ignore la garde.', 'pierce']
  ], [{ rank: 2 }, { rank: 5 }]);

  /* --- Disciplines (une seule) --- */
  const DIS = [
    ['medecin', 'Médecin-ninja', 'Ton chakra répare plus qu’il ne détruit. On te cherche dans les hôpitaux et sur les champs de bataille.', [
      ['md_soin', 'Soin de campagne', 'Iryô', 'C', 'heal', 'posa ses paumes sur la plaie et laissa le chakra refermer la chair', 'Soigne et purifie.', 'cleanse', { heal: 16 }],
      ['md_chir', 'Chirurgie de chakra', 'Iryô', 'B', 'heal', 'opéra à la lueur d’un scalpel de chakra', 'Soigne beaucoup.', 'regen', { heal: 32 }]]],
    ['sensor', 'Ninja sensoriel (détection, traque, infiltration)', 'Tu perçois les signatures de chakra comme d’autres les odeurs : tu pistes, tu repères, et tu passes là où personne ne t’a vu entrer. Les unités de traque, les éclaireurs et les infiltrateurs viennent tous de cette école.', [
      ['sn_sens', 'Sens du chakra', 'Kanchi', 'C', 'debuff', 'étendit sa perception jusqu’aux battements de chakra de l’ennemi', 'Marque la cible.', 'mark'],
      ['oi_piste', 'Piste fraîche', 'Kanchi', 'C', 'debuff', 'colla à la piste de l’ennemi sans jamais se laisser distancer', 'Marque la cible.', 'mark'],
      ['sn_radar', 'Radar de chakra', 'Kanchi', 'B', 'buff', 'laissa sa perception guider chaque geste', 'Plus rapide.', 'haste'],
      ['if_poignard', 'Poignard dans le dos', 'Kanchi', 'B', 'atk', 'surgit du décor, invisible aux yeux comme au chakra, et frappa', 'Ignore la garde.', 'pierce']]],
    ['taijutsuka', 'Taijutsu-ka', 'Pas de sceau, pas de nature : seulement le corps, usé à la perfection. Tu frappes là où le chakra des autres ne protège pas. Seuls les taijutsu-ka peuvent un jour tenter les Huit Portes.', [
      ['pf_enchaine', 'Enchaînement de feuille', 'Taijutsu', 'C', 'atk', 'enchaîna trois frappes que la garde n’eut pas le temps de lire', 'Deux coups.', 'double', { pow: 15 }],
      ['pf_poing', 'Poing d’acier', 'Taijutsu', 'B', 'atk', 'abattit un poing qui traversa la garde comme du papier', 'Étourdit.', 'stun'],
      ['pf_tempete', 'Tempête de coups', 'Taijutsu', 'A', 'atk', 'se déchaîna en une rafale qui ne laissa aucune ouverture', 'Deux coups.', 'double', { pow: 30 }]]],
    ['epeiste', 'Épéiste de la Brume (Kenjutsu)', 'Les Sept Épéistes ont fait de Kiri la terre des lames. Tu portes une épée qui n’est pas un outil mais un second corps.', [
      ['ep_coupe', 'Coupe-brume', 'Kenjutsu', 'C', 'atk', 'trancha l’air, et la brume se fendit avec lui', 'Ignore la garde.', 'pierce', { pow: 15 }],
      ['ep_arc', 'Arc des sept lames', 'Kenjutsu', 'B', 'atk', 'décrivit un arc qui sembla s’en prendre à sept corps à la fois', 'Deux coups.', 'double']], 'kiri'],
    ['sceaux', 'Maître des sceaux', 'Fûinjutsu : sceller, ouvrir, enfermer. Un art long, qui demande plus de patience que de talent.', [
      ['sc_entrave', 'Sceau d’entrave', 'Fûinjutsu', 'C', 'debuff', 'plaqua un sceau de papier sur l’ennemi', 'Entrave.', 'bind'],
      ['sc_barriere', 'Barrière scellée', 'Fûinjutsu', 'B', 'buff', 'traça une barrière de sceaux autour de lui', 'Absorbe 3 coups.', 'armor'],
      ['at_parchemin', 'Parchemin explosif', 'Fûinjutsu', 'C', 'atk', 'colla un parchemin sur le sol, et compta jusqu’à trois', 'Dégâts variables.', 'gamble', { pow: 14 }],
      ['at_champ', 'Champ de parchemins', 'Fûinjutsu', 'B', 'atk', 'sema le terrain de parchemins qui prirent feu à contretemps', 'Gros dégâts, coût en PV.', 'recoil']]],
    ['poisons', 'Empoisonneur', 'Tu connais chaque plante qui tue, et chaque dose qui ne tue pas encore.', [
      ['po_aiguille', 'Aiguille empoisonnée', 'Dokujutsu', 'C', 'atk', 'lança une aiguille enduite d’un venin tiède', 'Empoisonne.', 'poisonx', { pow: 11 }],
      ['po_nuage', 'Nuage toxique', 'Dokujutsu', 'B', 'debuff', 'libéra une brume verdâtre', 'Affaiblit.', 'weak']]],
    ['illusions', 'Illusionniste', 'Le genjutsu est l’art de faire croire. Tu n’as jamais eu besoin de force.', [
      ['il_profonde', 'Illusion profonde', 'Genjutsu', 'C', 'gen', 'plongea l’ennemi dans un décor qui n’existait pas', 'Confus.', 'confuse'],
      ['il_cauchemar', 'Cauchemar vivant', 'Genjutsu', 'B', 'gen', 'fit surgir ce que l’ennemi redoutait le plus', 'Terreur.', 'fear'],
      ['in_aveu', 'Aveu forcé', 'Genjutsu', 'B', 'gen', 'tissa une illusion où chaque mensonge se retournait contre lui', 'Confus.', 'confuse']]],
    ['armes', 'Maître d’armes', 'Kunai, lame, chaîne : tout ce qui coupe te parle. Tu as plus de gestes qu’un ninja ordinaire.', [
      ['ar_precise', 'Lame précise', 'Bukijutsu', 'C', 'atk', 'glissa une lame par la faille de la garde', 'Ignore la garde.', 'pierce', { pow: 14 }],
      ['ar_danse', 'Danse des lames', 'Bukijutsu', 'B', 'atk', 'fit tournoyer ses lames en une ronde meurtrière', 'Deux coups.', 'double']]],
    ['tactique', 'Tacticien', 'On t’écoute avant les combats, parce que tu as vu ce que les autres n’ont pas vu.', [
      ['tc_terrain', 'Lecture du terrain', 'Stratégie', 'C', 'debuff', 'repéra la faille dans la position de l’ennemi', 'Marque la cible.', 'mark'],
      ['tc_ordre', 'Ordre parfait', 'Stratégie', 'B', 'buff', 'donna un ordre si net qu’il se transforma en élan', 'Plus rapide.', 'haste']]]
  ];
  DIS.forEach((r) => { const sp = S(r[0], r[1], 'metier', 1, r[2], r[4] ? { v: [r[4]] } : {}, { kind: 'metier' }); mk(sp, r[3], [{ rank: 1 }, { rank: 2 }, { rank: 4 }, { rank: 5 }].slice(0, r[3].length)); });

  /* --- Contrats d'invocation : chaque village a ses propres animaux (concurrents des ermites) --- */
  A.CONTRATS = [
    // id, nom, allié, village(s), phrase, sp d'assaut
    ['seiches', 'Banc de seiches d’encre', 'des seiches qui crachent une encre noire', ['kiri'], 'Des seiches des récifs de Kiri répondent à ton sang.', 'weak'],
    ['crabes', 'Crabes de récif', 'des crabes géants aux pinces de corail', ['kiri'], 'Des crabes cuirassés montent des récifs à ton appel.', 'bind'],
    ['chiens', 'Meute de chiens ninja', 'des chiens ninja au flair infaillible', ['konoha'], 'Une meute de Konoha te connaît et répond à ton sang.', 'mark'],
    ['crapauds', 'Têtards et crapauds du mont', 'des crapauds trapus qui crachent de l’huile', ['konoha'], 'Les crapauds du mont te connaissent de nom.', 'burn'],
    ['scorpions', 'Scorpions des dunes', 'des scorpions noirs au dard patient', ['suna'], 'Les scorpions de Suna savent où sont leurs maîtres.', 'poisonx'],
    ['chacals', 'Chacals du désert', 'des chacals au pelage couleur de sable', ['suna'], 'Une horde de chacals te suit sans bruit.', 'double'],
    ['serpents', 'Serpents des mues', 'des serpents aux écailles ternes', ['oto'], 'Les serpents d’Oto te reconnaissent comme l’un des leurs.', 'poisonx'],
    ['chauves', 'Chauves-souris de caverne', 'des chauves-souris qui voient sans lumière', ['oto'], 'Une nuée de chauves-souris obéit à ton souffle.', 'weak'],
    ['belettes', 'Belettes de roche', 'des belettes à la fourrure grise comme la pierre', ['iwa'], 'Les belettes de roche se glissent partout pour toi.', 'pierce'],
    ['lezards', 'Lézards de basalte', 'des lézards à la peau de pierre noire', ['iwa'], 'Des lézards de basalte surgissent des fissures.', 'stun'],
    ['chats', 'Chats-tonnerre', 'des chats noirs dont le poil crépite d’éclairs', ['kumo'], 'Des chats-tonnerre sautent de nuage en nuage à ton appel.', 'stun'],
    ['faucons', 'Faucons d’éclaireurs', 'des faucons qui voient plus loin que toi', ['kumo', 'suna'], 'Des faucons te servent d’yeux et de messagers.', 'mark'],
    ['salamandres', 'Salamandres des égouts', 'des salamandres luisantes aux flancs humides', ['ame'], 'Des salamandres sortent de l’eau de la ville à ton appel.', 'poisonx'],
    ['corbeaux', 'Murder de corbeaux', 'une nuée de corbeaux qui vole en silence', ['ame', 'kusa'], 'Des corbeaux obéissent à ta voix, et à ton silence.', 'weak'],
    ['mantes', 'Mantes de la plaine', 'des mantes aux faux repliées', ['kusa'], 'Les mantes de Kusa guettent à ta place.', 'bleed'],
    ['papillons', 'Papillons de poudre', 'des papillons dont les ailes lâchent une poudre endormante', ['kusa'], 'Des papillons de poudre dansent à ton signal.', 'slow'],
    ['libellules', 'Libellules de la cascade', 'des libellules aux ailes de verre', ['taki'], 'Les libellules de Taki glissent entre les gouttes pour toi.', 'slow'],
    ['loutres', 'Loutres de source', 'des loutres vives et espiègles', ['taki'], 'Des loutres des sources viennent quand tu les appelles.', 'double'],
    ['renards', 'Renards des neiges', 'des renards blancs qui ne laissent pas de traces', ['yuki'], 'Les renards des neiges te suivent sans qu’on les voie.', 'slow'],
    ['hermines', 'Hermines de givre', 'des hermines blanches comme la neige', ['yuki'], 'Des hermines de givre se faufilent à ton appel.', 'bleed']
  ];
  A.CONTRATS.forEach((r) => {
    const sp = S('c_' + r[0], r[1], 'invoc', 1, r[4] + ' Un contrat simple, loin d’un chemin d’ermite.', { v: r[3] }, { kind: 'contrat' });
    mk(sp, [
      ['c_' + r[0] + '_1', 'Invocation : ' + r[1].toLowerCase(), 'Invocation', 'C', 'util', 'invoqua ' + r[2], 'Un allié frappe 3 tours.', 'ally', { pow: 15, ally: r[2].split(' qui')[0].split(' au')[0].split(' aux')[0].split(' dont')[0] }],
      ['c_' + r[0] + '_2', 'Assaut : ' + r[1].toLowerCase(), 'Invocation', 'B', 'atk', 'lança ' + r[2] + ' à l’assaut', 'Assaut qui laisse un effet.', r[5]]
    ], [{ rank: 1 }, { rank: 4 }]);
  });

  /* ---- Disponibilité et règles ---- */
  A.specAvailable = function (id, cfg) {
    const s = A.SPECS[id]; if (!s) return { ok: false, why: 'Inconnue.' };
    const w = s.where || {}, v = cfg.village, clan = cfg.clan && cfg.clan !== 'aucun' ? cfg.clan : null;
    if (w.v && w.v.indexOf(v) < 0) return { ok: false, why: 'Réservée à ' + w.v.map((x) => A.VILLAGES[x].court).join(' / ') + '.' };
    if (w.clan && (!clan || w.clan.indexOf(clan) < 0)) return { ok: false, why: 'Réservée au clan ' + w.clan.map((c) => A.CLANS[c].nom).join(' / ') + '.' };
    if (w.anyClan && !clan) return { ok: false, why: 'Réservée aux membres d’un clan.' };
    if (s.kind === 'ermite' && cfg.jin && false) return { ok: false, why: '' };
    return { ok: true };
  };
  /** Valide un lot de spécialités : capacité, un seul par groupe, disponibilité. */
  A.specCheck = function (list, cfg) {
    const cap = A.specCap(cfg); let used = 0; const groups = {};
    for (const id of list) {
      const s = A.SPECS[id], av = A.specAvailable(id, cfg);
      if (!av.ok) return { ok: false, why: s.nom + ' : ' + av.why };
      if (groups[s.group]) return { ok: false, why: 'Tu ne peux avoir qu’une seule spécialité du type « ' + A.SPEC_GROUPS[s.group] + ' ».' };
      groups[s.group] = id; used += s.cost;
    }
    if (used > cap) return { ok: false, why: 'Emplacements de spécialité insuffisants (' + used + '/' + cap + ').' };
    return { ok: true, used, cap };
  };
  A.specLabel = (s) => s.nom + (s.cost > 1 ? ' (' + s.cost + ' emp.)' : '');

  /* ================= TRAITS : effets façon Crusader Kings ================= */
  // likes / hates : étiquettes d'actions. opp : traits opposés. chk : bonus/malus de jets. Un acte conforme apaise, un acte contraire stresse.
  A.TRAIT_FX = {
    prudent: { likes: ['prudence'], hates: ['audace'], opp: ['impulsif'], chk: { perception: 1 }, peccadille: 'prend toujours le temps de vérifier' },
    impulsif: { likes: ['audace', 'violence'], hates: ['prudence'], opp: ['prudent'], chk: { vitesse: 1, perception: -1 } },
    loyal: { likes: ['devoir', 'honneur'], hates: ['trahison', 'ruse'], opp: ['ambitieux'], chk: { volonte: 1 } },
    ambitieux: { likes: ['ambition', 'argent'], hates: ['humilite'], opp: ['loyal', 'doux'], chk: { charisme: 1 } },
    'rêveur': { likes: ['curiosite', 'solitude'], hates: ['devoir'], opp: ['calculateur', 'discipliné'], chk: { esprit: 1, perception: -1 } },
    sceptique: { likes: ['curiosite', 'prudence'], hates: ['devoir'], opp: ['loyal'], chk: { esprit: 1 } },
    fier: { likes: ['honneur', 'ambition', 'violence'], hates: ['humilite', 'fuite'], opp: ['doux'], chk: { volonte: 1 } },
    doux: { likes: ['douceur', 'social'], hates: ['violence', 'vengeance'], opp: ['cruel', 'fier'], chk: { charisme: 1 } },
    rancunier: { likes: ['vengeance'], hates: ['douceur'], opp: ['compatissant'], chk: { volonte: 1 } },
    curieux: { likes: ['curiosite', 'audace'], hates: ['fuite'], opp: ['taciturne'], chk: { esprit: 1 } },
    taciturne: { likes: ['solitude', 'prudence'], hates: ['social', 'humour'], opp: ['blagueur'], chk: { perception: 1 } },
    blagueur: { likes: ['humour', 'social'], hates: ['solitude', 'devoir'], opp: ['discipliné', 'taciturne'], chk: { charisme: 1 } },
    'discipliné': { likes: ['devoir', 'prudence'], hates: ['humour', 'trahison'], opp: ['blagueur', 'rêveur'], chk: { controle: 1 } },
    cruel: { likes: ['violence', 'vengeance'], hates: ['douceur'], opp: ['doux', 'compatissant'], chk: { force: 1 } },
    compatissant: { likes: ['douceur', 'social'], hates: ['violence', 'trahison'], opp: ['cruel', 'rancunier'], chk: { charisme: 1 } },
    calculateur: { likes: ['ruse', 'argent', 'ambition'], hates: ['audace'], opp: ['impulsif', 'rêveur'], chk: { esprit: 1 } }
  };
  A.TAG_LABEL = { violence: 'violence', douceur: 'douceur', prudence: 'prudence', audace: 'audace', ruse: 'ruse', honneur: 'honneur', curiosite: 'curiosité', social: 'sociabilité', solitude: 'solitude', ambition: 'ambition', vengeance: 'vengeance', devoir: 'sens du devoir', humour: 'humour', argent: 'argent', trahison: 'trahison', humilite: 'humilité', fuite: 'fuite' };
  A.traitSummary = function (tr) {
    const f = A.TRAIT_FX[tr]; if (!f) return '';
    const bon = Object.keys(f.chk || {}).map((k) => (f.chk[k] > 0 ? '+' : '−') + Math.abs(f.chk[k]) + ' ' + A.STAT_NAME[k].toLowerCase()).join(', ');
    return 'Aime : ' + f.likes.map((x) => A.TAG_LABEL[x]).join(', ') + ' · Déteste : ' + f.hates.map((x) => A.TAG_LABEL[x]).join(', ') + (bon ? ' · ' + bon : '');
  };
})();
