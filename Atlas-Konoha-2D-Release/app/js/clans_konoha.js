/* Atlas GM FR — Clans de Konoha issus du manga, chacun avec une capacité innée et des techniques aux mécaniques propres.
   Mécaniques spéciales (sp) : voir combat.js (bind, stun, drain, ally, armor, reflect, mark, gamble, pierce…). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const t = A.defTech, I = { innate: 1, slot: 0 };
  const C = (id, nom, sub, desc, stat, inne, look, tech, secret) => (A.CLANS[id] = { id, village: 'konoha', nom, sub, desc, stat, inne, look, tech, secret });
  // K(clan, id, nom, art, rang, type, fx, desc, sp, extra)
  const K = (clan, id, nom, art, rang, type, fx, desc, sp, extra) => t(id, nom, art, rang, type, fx, Object.assign({ clan, desc, sp }, extra || {}));

  /* ---------- NARA ---------- */
  C('nara', 'Nara', 'Les Maîtres de l’Ombre', 'Stratèges et éleveurs de cerfs de la forêt de Nara. Leur ninjutsu des ombres paralyse, mais leur vraie arme est l’esprit : un Nara regarde les nuages parce qu’il est déjà trois coups plus loin que tout le monde. Ils sont paresseux, et rarement surpris.',
    { esprit: 1, controle: 1 }, 'ombre_nara', ['une paresse apparente, presque studieuse', 'des yeux mi-clos qui calculent', 'une queue de cheval haute et un soupir'],
    ['kagemane', 'kage_nui', 'cerf_medecine', 'kubishibari', 'echiquier_nara'], 'Leurs cerfs sont les seuls êtres vivants à qui un Nara parle sans ironie : la forêt de Nara est une pharmacie, un trésor et un cimetière de secrets du village.');
  t('ombre_nara', 'Ombre alliée', 'Hijutsu', 'D', 'buff', 'laissa son ombre s’étirer, comme un chat qui s’éveille', Object.assign({ clan: 'nara', desc: 'Concentration d’ombre : ta prochaine attaque est renforcée.' }, I));
  K('nara', 'kagemane', 'Possession de l’ombre', 'Hijutsu', 'C', 'debuff', 'étira son ombre jusqu’à celle de l’adversaire, qui se figea', 'Immobilise l’adversaire 2 tours (sauf boss).', 'bind');
  K('nara', 'kage_nui', 'Couture d’ombre', 'Hijutsu', 'B', 'atk', 'fit jaillir de son ombre des aiguilles noires qui cousirent l’air', 'Transperce : saignement garanti.', 'bleed', { pow: 22 });
  K('nara', 'cerf_medecine', 'Médecine des cerfs', 'Iryô', 'C', 'heal', 'broya quelques bois de cerf dans un mortier de poche et en frotta la plaie', 'Soigne et retire les maux.', 'cleanse', { heal: 18 });
  K('nara', 'kubishibari', 'Étranglement de l’ombre', 'Hijutsu', 'B', 'atk', 'fit glisser son ombre jusqu’à la gorge de l’ennemi et serra', 'Étourdit l’adversaire.', 'stun', { pow: 20 });
  K('nara', 'echiquier_nara', 'Échiquier de Nara', 'Hijutsu', 'A', 'debuff', 'déplaça mentalement tous les pions du combat, un à un', 'Marque l’adversaire : tes coups portent plus fort.', 'mark', { req: { rank: 3 } });

  /* ---------- AKIMICHI ---------- */
  C('akimichi', 'Akimichi', 'Les Géants Affamés', 'Un clan de colosses qui convertissent les calories en chakra. Un Akimichi bien nourri est un mur ; un Akimichi qui jeûne est un danger pour lui-même. Chaleureux, loyaux, indissociables de leur table.',
    { force: 1, endurance: 1 }, 'calories', ['une carrure large, bienveillante', 'une main toujours près d’un sachet de provisions', 'un sourire immense, tant qu’on ne touche pas à sa nourriture'],
    ['baika', 'nikudan', 'repas_ninja', 'chodan_baku', 'pilule_epice', 'mode_papillon'], 'Les pilules du clan transforment la graisse en chakra pur, trois fois plus vite que le corps ne peut le supporter. La dernière pilule peut tuer. Beaucoup de héros du clan sont morts en riant.');
  t('calories', 'Réserve de calories', 'Hijutsu', 'D', 'buff', 'sentit ses réserves se changer en chakra pur', Object.assign({ clan: 'akimichi', desc: 'Brûle tes réserves : renforce ta prochaine attaque.' }, I));
  K('akimichi', 'baika', 'Technique d’expansion', 'Hijutsu', 'C', 'buff', 'gonfla ses membres jusqu’à doubler de volume', 'Absorbe les 3 prochains coups à 40 %.', 'armor');
  K('akimichi', 'nikudan', 'Char humain', 'Taijutsu', 'C', 'atk', 'se roula en boule et fonça, boulet de chair et de chakra', 'Impact brutal, un peu de recul.', 'recoil', { pow: 19 });
  K('akimichi', 'repas_ninja', 'Festin de campagne', 'Iryô', 'C', 'heal', 'avala un repas entier en trois bouchées', 'Soigne et régénère.', 'regen', { heal: 14 });
  K('akimichi', 'chodan_baku', 'Bombardement géant', 'Taijutsu', 'B', 'atk', 'se jeta de tout son poids sur l’adversaire, membres déployés', 'Écrase : étourdissement possible.', null, { pow: 28, st: { k: 'etourdi', n: 1, p: 0.45 } });
  K('akimichi', 'pilule_epice', 'Pilule du piment', 'Hijutsu', 'B', 'buff', 'avala la pilule rouge ; son corps brûla de l’intérieur', 'Gros bonus d’attaque, coûte des PV.', 'recoil', { req: { rank: 2 } });
  K('akimichi', 'mode_papillon', 'Mode Papillon', 'Hijutsu', 'S', 'atk', 'déploya dans son dos des ailes de chakra pur qui illuminèrent le champ de bataille', 'Dégâts colossaux, énorme recul.', 'recoil', { pow: 52, req: { rank: 6 } });

  /* ---------- YAMANAKA ---------- */
  C('yamanaka', 'Yamanaka', 'Les Voix de l’Âme', 'Fleuristes le jour, infiltrateurs l’autre. Les Yamanaka lisent les esprits, les transfèrent, les troublent : tout interrogateur de Konoha a un Yamanaka derrière lui. Leur sourire est chaleureux, et c’est ce qui rend leur regard si inquiétant.',
    { esprit: 1, charisme: 1 }, 'lien_esprit', ['un sourire lisse', 'des mains qui sentent les fleurs', 'un regard qui donne l’impression d’être lu'],
    ['shintenshin', 'shinranshin', 'sensing_ame', 'fleur_apaisante', 'lecture_esprit', 'tempete_pensees'], 'Une technique Yamanaka a été utilisée, une fois, pour tenir un village entier en échec : on ne la nomme plus. Les Yamanaka préfèrent qu’on les croie fleuristes.');
  t('lien_esprit', 'Lien d’esprit', 'Hijutsu', 'D', 'buff', 'laissa son esprit s’ouvrir, comme on ouvre une fenêtre', Object.assign({ clan: 'yamanaka', desc: 'Sens aiguisés : la prochaine attaque porte mieux.' }, I));
  K('yamanaka', 'shintenshin', 'Transfert d’esprit', 'Genjutsu', 'B', 'gen', 'projeta son esprit dans celui de l’adversaire', 'Confusion 3 tours.', 'confuse', { st: { k: 'confus', n: 3, p: 0.7 } });
  K('yamanaka', 'shinranshin', 'Trouble de l’esprit', 'Genjutsu', 'C', 'debuff', 'glissa dans l’esprit de l’adversaire une peur qui n’était pas la sienne', 'Terrorise : il frappe moins fort.', 'fear');
  K('yamanaka', 'sensing_ame', 'Détection mentale', 'Hijutsu', 'C', 'debuff', 'sonda les pensées de l’ennemi, cherchant un point faible', 'Marque l’adversaire.', 'mark');
  K('yamanaka', 'fleur_apaisante', 'Fleur apaisante', 'Iryô', 'C', 'heal', 'fit éclore dans sa paume une fleur dont le parfum apaisa tout', 'Soigne et nettoie les statuts.', 'cleanse', { heal: 14 });
  K('yamanaka', 'lecture_esprit', 'Lecture d’esprit', 'Genjutsu', 'B', 'debuff', 'lut l’intention de l’ennemi avant même qu’il n’agisse', 'Il frappe avec moins de conviction.', 'weak');
  K('yamanaka', 'tempete_pensees', 'Tempête de pensées', 'Genjutsu', 'A', 'gen', 'submergea l’esprit de l’ennemi de mille voix', 'Étourdit l’adversaire.', 'stun', { st: { k: 'etourdi', n: 2, p: 0.8 }, req: { rank: 4 } });

  /* ---------- INUZUKA ---------- */
  C('inuzuka', 'Inuzuka', 'Les Crocs et les Compagnons', 'Un clan qui vit, mange et combat avec des chiens ninja. Odorat de bête, instinct, férocité : un Inuzuka ne fait rien sans son compagnon, et ne perd jamais une piste. Les enfants du clan reçoivent un chiot en naissant.',
    { force: 1, vitesse: 1 }, 'odorat_chien', ['des marques rouges sur les joues', 'une odeur de chien mouillé', 'des canines un peu trop visibles'],
    ['tsuga', 'shikyaku', 'ninken', 'jujin_bunshin', 'gatsuga', 'garoga'], 'Un ninken et son maître partagent une partie de leur chakra : si l’un meurt, l’autre ne guérit pas. Beaucoup d’Inuzuka ne se remettent jamais de la perte de leur chien.');
  t('odorat_chien', 'Odorat de chien', 'Hijutsu', 'D', 'buff', 'renifla l’air et sentit mille choses à la fois', Object.assign({ clan: 'inuzuka', desc: 'Flair : ta prochaine attaque porte mieux.' }, I));
  K('inuzuka', 'tsuga', 'Croc perforant', 'Taijutsu', 'C', 'atk', 'se mit à tourner sur lui-même, drill de chair et de chakra', 'Deux coups d’affilée.', 'double', { pow: 15 });
  K('inuzuka', 'shikyaku', 'Quatre pattes', 'Hijutsu', 'C', 'buff', 'se jeta à quatre pattes, les sens exacerbés', 'Tu te meus plus vite que lui quelques tours.', 'haste');
  K('inuzuka', 'ninken', 'Compagnon de meute', 'Hijutsu', 'B', 'util', 'siffla, et son compagnon jaillit des herbes', 'Ton chien attaque 3 tours.', 'ally', { ally: 'ton compagnon canin', pow: 20 });
  K('inuzuka', 'jujin_bunshin', 'Clone homme-bête', 'Ninjutsu', 'B', 'atk', 'prit l’apparence exacte de son compagnon, puis chargea à deux', 'Frappe en double.', 'double', { pow: 22 });
  K('inuzuka', 'gatsuga', 'Double croc', 'Taijutsu', 'B', 'atk', 'se mit à tourner avec son compagnon, deux forets de chair avançant de concert', 'Ignore garde et armure.', 'pierce', { pow: 26 });
  K('inuzuka', 'garoga', 'Croc loup rotatif', 'Taijutsu', 'A', 'atk', 'devint un loup à deux têtes tourbillonnant', 'Dégâts lourds, saignement.', 'bleed', { pow: 38, req: { rank: 4 } });

  /* ---------- SARUTOBI ---------- */
  C('sarutobi', 'Sarutobi', 'La Volonté du Feu', 'Une lignée de maîtres du Katon, qui ont fourni au village des Hokage et des mentors. Leur devise tient en trois mots : tout le monde compte. Ils portent des responsabilités plus lourdes que la plupart.',
    { volonte: 1, controle: 1 }, 'volonte_feu', ['un regard franc, un peu fatigué', 'un sourire qui rassure sans rien promettre', 'des cicatrices de brûlure pudiquement cachées'],
    ['katon_cendres', 'gokakyu_sarutobi', 'enma', 'bo_adamantin', 'flamme_ancetres', 'katon_dragon'], 'Les Sarutobi savent que la Volonté du Feu est une promesse lourde, parfois mensongère. Ils la tiennent quand même.');
  t('volonte_feu', 'Volonté du Feu', 'Hijutsu', 'D', 'buff', 'laissa la flamme de la volonté brûler sous sa peau', Object.assign({ clan: 'sarutobi', desc: 'Résolution : renforce ta prochaine attaque.' }, I));
  K('sarutobi', 'katon_cendres', 'Katon : Tas de cendres', 'Ninjutsu', 'C', 'atk', 'cracha une nuée de cendres brûlantes qui embrasa l’air', 'Brûlure.', 'burn', { pow: 16 });
  K('sarutobi', 'gokakyu_sarutobi', 'Katon : Boule de feu supérieure', 'Ninjutsu', 'C', 'atk', 'souffla une boule de feu qui engloutit le terrain', 'Boule de feu : brûlure.', 'burn', { pow: 19 });
  K('sarutobi', 'enma', 'Invocation : roi des singes', 'Hijutsu', 'B', 'util', 'frappa le sol de sa paume : un singe géant surgit dans un nuage de fumée', 'Le roi des singes combat 3 tours.', 'ally', { ally: 'le roi des singes', pow: 26 });
  K('sarutobi', 'bo_adamantin', 'Bâton adamantin', 'Hijutsu', 'B', 'def', 'fit tourner un bâton indestructible en rempart', 'Renvoie le prochain coup.', 'reflect');
  K('sarutobi', 'flamme_ancetres', 'Flamme des ancêtres', 'Hijutsu', 'A', 'buff', 'laissa les âmes des ancêtres embraser sa résolution', 'Renforce l’attaque et régénère.', 'regen', { req: { rank: 3 } });
  K('sarutobi', 'katon_dragon', 'Katon : Dragon de flammes', 'Ninjutsu', 'A', 'atk', 'fit jaillir un dragon de feu qui happa tout sur son passage', 'Dévaste : brûlure.', 'burn', { pow: 36, req: { rank: 4 } });

  /* ---------- HATAKE ---------- */
  C('hatake', 'Hatake', 'Les Crocs Blancs', 'Une lignée de lames et de légendes : sabre de chakra blanc, vitesse, solitude. Le clan a offert au village un héros dont personne n’a jamais vraiment pardonné la chute. Ils savent ce que coûte la loyauté.',
    { vitesse: 1, perception: 1 }, 'instinct_croc', ['des cheveux d’argent', 'un regard las, un peu moqueur', 'un sabre court, jamais très loin'],
    ['sabre_blanc', 'danse_croc', 'garde_loup', 'collet_acier', 'lumiere_lame', 'eclair_blanc'], 'Le sabre de chakra blanc est le fruit d’un geste inventé par un seul homme, et condamné par ses pairs. Le clan en a gardé la technique, pas l’orgueil.');
  t('instinct_croc', 'Instinct du croc', 'Hijutsu', 'D', 'buff', 'laissa son instinct prendre le relais', Object.assign({ clan: 'hatake', desc: 'Instinct : prochaine attaque renforcée.' }, I));
  K('hatake', 'sabre_blanc', 'Sabre de chakra blanc', 'Kenjutsu', 'C', 'atk', 'fit jaillir de sa lame un éclat de lumière blanche', 'Ignore la garde.', 'pierce', { pow: 17 });
  K('hatake', 'danse_croc', 'Danse du croc', 'Kenjutsu', 'C', 'atk', 'tourbillonna, sa lame dessinant des arcs parfaits', 'Deux coups d’affilée.', 'double', { pow: 14 });
  K('hatake', 'garde_loup', 'Garde du loup', 'Kenjutsu', 'C', 'def', 'se tint de côté, la lame basse, attendant l’erreur', 'Renvoie le prochain coup.', 'reflect');
  K('hatake', 'collet_acier', 'Filet de fils d’acier', 'Bukijutsu', 'B', 'debuff', 'tendit entre deux arbres un réseau de fils invisibles', 'Entrave l’adversaire.', 'bind');
  K('hatake', 'lumiere_lame', 'Lame de lumière', 'Kenjutsu', 'B', 'atk', 'passa derrière l’adversaire dans un éclair blanc', 'Taillade : saignement.', 'bleed', { pow: 27 });
  K('hatake', 'eclair_blanc', 'Éclair de croc blanc', 'Kenjutsu', 'A', 'atk', 'fut un éclair blanc, puis une lame déjà plantée', 'Ignore garde et armure.', 'pierce', { pow: 38, req: { rank: 4 } });

  /* ---------- YÛHI ---------- */
  C('yuhi', 'Yûhi', 'Les Maîtres des Illusions Rouges', 'Un clan de genjutsu élégant et discret, spécialisé dans les illusions de nature, de végétation, de brume rouge. Les Yûhi ne frappent presque jamais : ils font tomber l’ennemi dans un monde où il se frappe lui-même.',
    { esprit: 1, perception: 1 }, 'oeil_rouge', ['des yeux rouge sombre', 'une grâce discrète', 'un regard qui évite le conflit'],
    ['jukai_kotan', 'fleur_illusoire', 'cage_images', 'voile_cramoisi', 'danse_petales', 'rouge_sombre'], 'Une illusion Yûhi parfaitement réussie ne laisse aucune trace : la victime croit avoir perdu de son propre chef.');
  t('oeil_rouge', 'Œil rouge', 'Hijutsu', 'D', 'buff', 'laissa ses yeux rougir, discrets, attentifs', Object.assign({ clan: 'yuhi', desc: 'Concentration : prochaine attaque renforcée.' }, I));
  K('yuhi', 'jukai_kotan', 'Illusion de la forêt', 'Genjutsu', 'C', 'gen', 'fit pousser autour de l’ennemi une forêt qui n’existait pas', 'Confusion 3 tours.', 'confuse', { st: { k: 'confus', n: 3, p: 0.75 } });
  K('yuhi', 'fleur_illusoire', 'Fleur illusoire', 'Genjutsu', 'C', 'gen', 'ouvrit une fleur dont le parfum fit trembler la volonté de l’adversaire', 'Il frappe moins fort.', 'weak', { st: { k: 'peur', n: 2, p: 0.6 } });
  K('yuhi', 'cage_images', 'Cage d’images', 'Genjutsu', 'B', 'gen', 'refermit sur l’ennemi une cage d’images', 'Entrave l’adversaire.', 'bind');
  K('yuhi', 'voile_cramoisi', 'Voile cramoisi', 'Genjutsu', 'B', 'def', 'tira devant elle un rideau rouge où chaque coup se perdit', 'Absorbe les 3 prochains coups.', 'armor');
  K('yuhi', 'danse_petales', 'Danse des pétales rouges', 'Genjutsu', 'A', 'atk', 'laissa pleuvoir des pétales rouges qui coupaient comme des rasoirs', 'Draine la vie de l’adversaire.', 'drain', { pow: 28, req: { rank: 3 } });
  K('yuhi', 'rouge_sombre', 'Rouge sombre', 'Genjutsu', 'A', 'gen', 'teinta le monde d’un rouge qui avale la raison', 'Étourdit l’adversaire.', 'stun', { st: { k: 'etourdi', n: 2, p: 0.8 }, req: { rank: 4 } });

  /* ---------- KURAMA ---------- */
  C('kurama', 'Kurama', 'Les Dompteurs de Rêves', 'Un clan de genjutsu d’une terrible efficacité : leurs illusions deviennent tangibles. Ce qui est vu est subi. Un Kurama n’a pas besoin de lames, il suffit d’un rêve bien construit. Beaucoup de leurs enfants naissent avec un don trop lourd.',
    { esprit: 2 }, 'lien_reve', ['un regard absent, comme tourné vers l’intérieur', 'une main qui tremble quand on la regarde', 'un calme qui ressemble à de la peur'],
    ['reve_tangible', 'fil_songe', 'chaines_cauchemar', 'cage_verre', 'terreur_fer', 'monde_lent'], 'Leur don est une malédiction : un Kurama qui perd le contrôle voit ses illusions s’incarner. Plusieurs se sont fait enfermer, ou se sont enfermés eux-mêmes.');
  t('lien_reve', 'Lien de rêve', 'Hijutsu', 'D', 'buff', 'laissa son esprit glisser vers le monde des songes', Object.assign({ clan: 'kurama', desc: 'Songe : prochaine attaque renforcée.' }, I));
  K('kurama', 'reve_tangible', 'Rêve tangible', 'Genjutsu', 'C', 'atk', 'fit surgir une bête de rêve qui mordit pour de vrai', 'L’illusion blesse : terrifie.', 'fear', { pow: 17 });
  K('kurama', 'fil_songe', 'Fil de songe', 'Genjutsu', 'C', 'gen', 'tira un fil de songe entre deux battements de cœur', 'Confusion.', 'confuse', { st: { k: 'confus', n: 2, p: 0.75 } });
  K('kurama', 'chaines_cauchemar', 'Chaînes de cauchemar', 'Genjutsu', 'B', 'debuff', 'fit naître des chaînes réelles, nées d’un mauvais rêve', 'Entrave l’adversaire.', 'bind');
  K('kurama', 'cage_verre', 'Cage de verre', 'Genjutsu', 'B', 'def', 'dressa autour de lui une cage de verre qui renvoya les coups', 'Renvoie le prochain coup.', 'reflect');
  K('kurama', 'terreur_fer', 'Terreur de fer', 'Genjutsu', 'A', 'atk', 'invoqua un colosse de fer né de la terreur de l’adversaire', 'Dégâts lourds : peur.', 'fear', { pow: 34, req: { rank: 3 } });
  K('kurama', 'monde_lent', 'Monde ralenti', 'Genjutsu', 'A', 'debuff', 'ralentit le monde entier autour de l’ennemi', 'L’adversaire est ralenti.', 'slow', { req: { rank: 4 } });

  /* ---------- UZUMAKI ---------- */
  C('uzumaki', 'Uzumaki', 'Les Gardiens des Spirales', 'Maîtres du fûinjutsu, rescapés d’un village que le monde a rayé de la carte. Chakra immense, vitalité hors norme, chaînes de chakra capables de retenir une bête à queues. Peu nombreux, parfois chassés, toujours dangereux quand on les provoque.',
    { endurance: 1, volonte: 1 }, 'vitalite_spirale', ['des cheveux roux flamboyants', 'une vitalité presque indécente', 'un regard têtu, qu’on croit buté et qui est simplement fidèle'],
    ['chaines_chakra', 'sceau_etanche', 'sceau_rappel', 'barriere_spirale', 'kongo_fusa', 'sceau_inversion'], 'Les Uzumaki perçoivent les émotions négatives chez les autres, comme une odeur de fumée. C’est un don, un fardeau et la raison pour laquelle leurs ennemis les ont voulus morts.');
  t('vitalite_spirale', 'Vitalité spirale', 'Hijutsu', 'D', 'buff', 'laissa la spirale s’éveiller dans sa poitrine, vitale et obstinée', Object.assign({ clan: 'uzumaki', desc: 'Vitalité : prochaine attaque renforcée.' }, I));
  K('uzumaki', 'chaines_chakra', 'Chaînes de chakra', 'Fûinjutsu', 'C', 'debuff', 'fit jaillir de son dos des chaînes de chakra qui happèrent l’ennemi', 'Entrave l’adversaire.', 'bind');
  K('uzumaki', 'sceau_etanche', 'Sceau d’étanchéité', 'Fûinjutsu', 'C', 'debuff', 'apposa un sceau qui scella les tenketsu de l’ennemi', 'Bloque le chakra de l’adversaire.', 'blockck');
  K('uzumaki', 'sceau_rappel', 'Sceau de rappel', 'Fûinjutsu', 'B', 'heal', 'activa un sceau qui rappela son chakra à lui', 'Soigne, nettoie, rend du chakra.', 'cleanse', { heal: 20 });
  K('uzumaki', 'barriere_spirale', 'Barrière spirale', 'Fûinjutsu', 'B', 'def', 'traça du doigt une spirale scellée, un mur invisible', 'Absorbe les 3 prochains coups.', 'armor');
  K('uzumaki', 'kongo_fusa', 'Chaînes adamantines', 'Fûinjutsu', 'A', 'atk', 'fit claquer des chaînes si solides que rien ne pouvait s’en défaire', 'Frappe et entrave.', 'bind', { pow: 30, req: { rank: 3 } });
  K('uzumaki', 'sceau_inversion', 'Sceau d’inversion', 'Fûinjutsu', 'S', 'atk', 'retourna son sceau et aspira l’énergie de l’adversaire', 'Dévaste et aspire son chakra.', 'drain_ck', { pow: 42, req: { rank: 6 } });

  /* ---------- SHIMURA ---------- */
  C('shimura', 'Shimura', 'Les Racines du Village', 'Le clan des ombres de Konoha : une loyauté absolue, sans visage, sans nom. Les Shimura ont fourni au village ses sceaux, ses silences et ses basses œuvres. On les respecte sans les aimer, et ils n’en demandent pas plus.',
    { force: 1, volonte: 1 }, 'discipline_racine', ['une froideur disciplinée', 'un regard qui n’exprime jamais rien', 'des bandages qui cachent une cicatrice ancienne'],
    ['lame_racine', 'sceau_silence', 'encre_bete', 'suicide_racine', 'neutralisation', 'bras_ancien'], 'Un Shimura peut apposer un sceau qui lui interdit de parler de certaines choses, sous peine de mort. Le clan est cohérent : on ne lui connaît aucune confession.');
  t('discipline_racine', 'Discipline de la Racine', 'Hijutsu', 'D', 'buff', 'laissa toute émotion quitter son visage', Object.assign({ clan: 'shimura', desc: 'Froideur : prochaine attaque renforcée.' }, I));
  K('shimura', 'lame_racine', 'Lame de la Racine', 'Kenjutsu', 'C', 'atk', 'frappa sans un bruit, sans une hésitation', 'Saignement garanti.', 'bleed', { pow: 17 });
  K('shimura', 'sceau_silence', 'Sceau de silence', 'Fûinjutsu', 'C', 'debuff', 'apposa un sceau noir sur la gorge de l’ennemi', 'Bloque le chakra de l’adversaire.', 'blockck');
  K('shimura', 'encre_bete', 'Bêtes d’encre', 'Fûinjutsu', 'B', 'util', 'traça sur un rouleau des bêtes qui prirent vie', 'Les bêtes d’encre attaquent 3 tours.', 'ally', { ally: 'les bêtes d’encre', pow: 22 });
  K('shimura', 'suicide_racine', 'Sceau d’abnégation', 'Fûinjutsu', 'B', 'atk', 'activa un sceau qui échangea sa vie contre un coup', 'Dégâts énormes, énorme recul.', 'recoil', { pow: 40, req: { rank: 2 } });
  K('shimura', 'neutralisation', 'Sceau de neutralisation', 'Fûinjutsu', 'B', 'heal', 'effaça du bout des doigts tous les poisons et malédictions', 'Nettoie tous les statuts.', 'cleanse', { heal: 10 });
  K('shimura', 'bras_ancien', 'Bras ancien', 'Hijutsu', 'A', 'atk', 'dévoila un bras ancien, couvert de sceaux, et frappa', 'Dégâts imprévisibles (pari).', 'gamble', { pow: 36, req: { rank: 4 } });

  /* ---------- NAMIKAZE ---------- */
  C('namikaze', 'Namikaze', 'Les Éclairs Jaunes', 'Un clan petit mais légendaire, dont un fils a offert au village une vitesse que personne n’a revue. Leur technique repose sur des marques de chakra et sur un sens du timing quasi surnaturel. On dit qu’aucun Namikaze n’est mort sans avoir fait du bruit.',
    { vitesse: 2 }, 'marque_eclair', ['des cheveux dorés', 'un sourire sincère, un peu naïf', 'une démarche légère, déjà prête à bondir'],
    ['kunai_marque', 'raijin_flash', 'rasengan_naka', 'substitution_marquee', 'danse_eclair'], 'Leur technique de transport instantané n’est pas de la magie : c’est du fûinjutsu, des marques et une patience de bâtisseur. Le dernier maître en date est mort trop jeune.');
  t('marque_eclair', 'Marque éclair', 'Hijutsu', 'D', 'buff', 'laissa une marque de chakra s’étendre sous ses pieds', Object.assign({ clan: 'namikaze', desc: 'Marque : prochaine attaque renforcée.' }, I));
  K('namikaze', 'kunai_marque', 'Kunai marqué', 'Fûinjutsu', 'C', 'debuff', 'planta un kunai marqué dans le sol, à l’endroit exact', 'Marque l’adversaire.', 'mark');
  K('namikaze', 'raijin_flash', 'Éclair-pas', 'Hijutsu', 'B', 'atk', 'disparut, réapparut dans le dos de l’adversaire, puis frappa', 'Deux coups d’affilée.', 'double', { pow: 24 });
  K('namikaze', 'rasengan_naka', 'Sphère tournoyante', 'Ninjutsu', 'B', 'atk', 'condensa dans sa paume une sphère de chakra qui hurlait', 'Ignore garde et armure.', 'pierce', { pow: 28, req: { rank: 3 } });
  K('namikaze', 'substitution_marquee', 'Substitution marquée', 'Fûinjutsu', 'A', 'def', 'se téléporta hors du coup, sur sa marque, à l’instant précis', 'Renvoie le prochain coup.', 'reflect', { req: { rank: 3 } });
  K('namikaze', 'danse_eclair', 'Danse de l’éclair', 'Hijutsu', 'A', 'atk', 'se fit éclair jaune, apparaissant partout à la fois', 'Plusieurs coups en un.', 'double', { pow: 38, req: { rank: 4 } });

  /* ---------- Village & codex ---------- */
  A.VILLAGES.konoha.clans = ['senju', 'uchiha', 'hyuga', 'aburame', 'nara', 'akimichi', 'yamanaka', 'inuzuka', 'sarutobi', 'hatake', 'yuhi', 'kurama', 'uzumaki', 'shimura', 'namikaze'];
  A.CODEX.push(
    { id: 'konoha_clans_manga', cat: 'Konoha', titre: 'Les grands clans de Konoha', v: 'konoha', texte: 'Konoha compte quinze clans reconnus : Senju et Uchiha (les fondateurs), Hyûga et Aburame, puis les clans du Trio (Nara, Akimichi, Yamanaka), les Inuzuka, les Sarutobi, les Hatake, les Yûhi, les Kurama, les Uzumaki réfugiés, les Shimura de la Racine, et le petit clan des Namikaze. Chacun a une spécialité, une fierté, et des secrets que le village préfère ignorer.' },
    { id: 'konoha_trio', cat: 'Konoha', titre: 'Le trio Nara-Akimichi-Yamanaka', v: 'konoha', texte: 'Depuis deux générations, les trois clans s’entraînent ensemble et forment des équipes redoutables : l’ombre paralyse, la force écrase, l’esprit guide. On dit que l’amitié des trois clans est ce qui a gardé Konoha debout lors des pires crises.' },
    { id: 'konoha_racine', cat: 'Konoha', titre: 'La Racine et les Shimura', v: 'konoha', secret: true, texte: 'La Racine est une unité sans nom, sans grade, sans registre, dirigée par un Shimura. Elle agit là où le village ne peut pas. Peu de Konoha ont conscience de son existence ; ceux qui en parlent ne le font jamais deux fois.' }
  );
})();
