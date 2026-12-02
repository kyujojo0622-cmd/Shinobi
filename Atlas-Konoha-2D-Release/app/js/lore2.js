/* Atlas GM FR — Puissances et villages mineurs : Iwa (complété), Kumo, Ame, Kusa, Taki, Yuki.
   Base : introductions du wiki Solve (Kumo, Ame, Kusa, Taki, Yuki, Kamizuru…). Les clans « ??? » du wiki
   et les structures de pouvoir sont écrits pour ce jeu, dans l’esprit de l’anime et cohérents avec le monde Solve. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const t = A.defTech;
  const I = { innate: 1, slot: 0 };

  /* ---------- Villages ---------- */
  Object.assign(A.VILLAGES, {
    kumo: {
      id: 'kumo', nom: 'Kumogakure', court: 'Kumo', surnom: 'le Village Caché des Nuages', pays: 'Pays de la Foudre', kage: 'Raikage', couleur: '#7b8fc7', tier: 'puissance',
      clans: ['narukami', 'amatsu', 'toka', 'nii'], culte: 'Rites du Ciel', kagePool: ['Tenrai', 'Gōrai', 'Ibuki'], kageClan: 'narukami',
      meteo: { orage: 30, couvert: 25, clair: 15, vent: 15, pluie: 10, brume: 5 },
      accroche: 'Un village suspendu entre les sommets, battu par les orages. Ici, la foudre est une force, un symbole et une promesse de progrès : Kumo n’est pas un refuge, c’est un sommet que chacun doit mériter.',
      note: 'Né de l’alliance de trois groupes : les guerriers de la foudre, les sages des sommets et les jardiniers des serres suspendues.'
    },
    ame: {
      id: 'ame', nom: 'Amegakure', court: 'Ame', surnom: 'le Village Caché de la Pluie', pays: 'Pays de la Pluie', kage: 'Amekage', couleur: '#6f7f8f', tier: 'puissance',
      clans: ['kajino', 'akuta', 'kamigata', 'harusame'], culte: 'Autel des Gouttes', kagePool: ['Hanzaburō', 'Ōmori', 'Kuzuha'], kageClan: 'harusame',
      meteo: { pluie: 58, couvert: 20, brume: 10, orage: 9, clair: 3 },
      accroche: 'Une cité verticale et industrielle sous une pluie perpétuelle, où les quartiers se disputent chaque conduit, chaque ascenseur, chaque ombre.',
      note: 'Pays longtemps broyé par les guerres des grandes puissances. Ses clans contrôlent les infrastructures et une part de la mafia. Un équilibre fragile.'
    },
    kusa: {
      id: 'kusa', nom: 'Kusagakure', court: 'Kusa', surnom: 'le Village Caché de l’Herbe', pays: 'Pays de l’Herbe', kage: 'Kusanagi', couleur: '#6fa86a', tier: 'puissance',
      clans: ['kakehashi', 'takeno', 'kabi', 'tabibito'], culte: 'Sanctuaire des Passes', kagePool: ['Sōichi', 'Hanae', 'Michitaka'], kageClan: 'tabibito',
      meteo: { clair: 30, pluie: 25, brume: 15, couvert: 15, vent: 10, orage: 5 },
      accroche: 'Un petit pays de forêts épaisses, de bambous géants, de champignons colossaux et de ravins enjambés par d’immenses ponts : le carrefour de toutes les routes.',
      note: 'Kusagakure veille sur les passages. Sa survie tient à une règle : savoir quand ouvrir le passage… et quand le refermer.'
    },
    taki: {
      id: 'taki', nom: 'Takigakure', court: 'Taki', surnom: 'le Village Caché des Cascades', pays: 'Pays des Cascades', kage: 'Taketen’in', couleur: '#5fae9a', tier: 'puissance',
      clans: ['eiyu', 'mizuhara', 'one', 'horen'], culte: 'Temple de l’Arbre-Monde', kagePool: ['Mizuhō', 'Tōsei', 'Sayo'], kageClan: 'eiyu',
      meteo: { pluie: 30, brume: 25, clair: 20, couvert: 15, vent: 5, orage: 5 },
      accroche: 'Un royaume de montagnes, de cascades et de forêts nées d’une source, au pied d’un arbre-monde dont personne ne connaît l’origine.',
      note: 'Takigakure est né pour protéger cette source. Ici, la paix n’est pas une faiblesse : elle se défend, parfois jusqu’au sacrifice.'
    },
    yuki: {
      id: 'yuki', nom: 'Yukigakure', court: 'Yuki', surnom: 'le Village Caché des Neiges', pays: 'Pays des Neiges', kage: 'Yukage', couleur: '#9fc4e0', tier: 'puissance',
      clans: ['yuki', 'kazahana', 'shirogane', 'okami'], culte: 'Chapelle du Givre', kagePool: ['Fubuki', 'Hyōma', 'Shirayuki'], kageClan: 'yuki',
      meteo: { neige: 44, couvert: 20, vent: 14, clair: 14, brume: 8 },
      accroche: 'Un pays isolé par les mers glacées et les montagnes, où l’on s’adapte ou l’on disparaît : les arts ninja y côtoient les savoirs techniques du froid.',
      note: 'Fondé par les exilés du clan Yuki, chassés de Kiri par Gendagetsu Hōzuki. Le ressentiment envers l’Archipel n’a jamais complètement fondu.'
    }
  });
  A.VILLAGE_IDS = ['kiri', 'konoha', 'suna', 'oto', 'iwa', 'kumo', 'ame', 'kusa', 'taki', 'yuki'];
  ['kiri', 'konoha', 'suna', 'oto'].forEach((v) => (A.VILLAGES[v].tier = 'majeur'));
  A.VILLAGES.iwa.tier = 'puissance';

  /* ---------- Clans ---------- */
  const C = (id, village, nom, sub, desc, stat, inne, look, tech, secret) => (A.CLANS[id] = { id, village, nom, sub, desc, stat, inne, look, tech, secret });
  /* KUMO */
  C('narukami', 'kumo', 'Narukami', 'Les Poings Foudroyants', 'Le clan guerrier qui a fait de la foudre la marque de Kumo : endurance, discipline, coups qui claquent comme l’orage. Les Raikage sortent de ses rangs presque toujours. Un Narukami qui recule est un Narukami qui a failli à ses ancêtres.', { force: 1, endurance: 1 }, 'raiton_armure', ['une carrure massive', 'des mains calleuses, couturées d’éclairs de cicatrices', 'un rire de tonnerre'], ['poing_foudroyant', 'lariat_tonnerre'], 'À la mort d’un Raikage, les Narukami organisent le Duel des Sommets : une épreuve de force devant tout le village. Le dernier Raikage n’a pas gagné, il a survécu.');
  C('amatsu', 'kumo', 'Amatsu', 'Les Lecteurs d’Orage', 'Les sages installés sur les plus hauts sommets, qui lisent le ciel et le chakra. On les consulte avant les guerres et avant les récoltes. Ils parlent peu et regardent toujours un point au-dessus de vous.', { esprit: 1, perception: 1 }, 'lecture_ciel', ['des yeux trop clairs, perdus en hauteur', 'une voix qui monte et descend comme le vent', 'des vêtements chargés d’amulettes'], ['foudre_guidee', 'genjutsu_orage'], 'Les Amatsu prétendent qu’un orage sans fin plane sur Kumo parce qu’un esprit y est retenu. Aucun Raikage n’a voulu vérifier.');
  C('toka', 'kumo', 'Tōka', 'Les Jardiniers des Nuages', 'Les spécialistes du vivant, qui ont inventé les serres suspendues sans lesquelles Kumo aurait péri de famine. Leur chakra fait pousser, soigne, nourrit. On les croit doux : ils sont simplement patients.', { endurance: 1, controle: 1 }, 'seve_vive', ['des doigts verts de pousses', 'une odeur de terre mouillée', 'un regard doux et attentif'], ['serre_vivante', 'floraison_soin'], 'Leurs serres cachent des plantes interdites. Certaines guérissent, d’autres rendent obéissant.');
  C('nii', 'kumo', 'Nii', 'Les Gardiens de la Flamme Bleue', 'Arrivés après la fondation, les Nii sont liés au Nibi : leur flamme bleue est un héritage, et une malédiction. Chaque génération offre un porteur à la bête. Kumo les protège, les craint, les utilise.', { volonte: 1, vitesse: 1 }, 'flamme_bleue', ['des yeux fendus comme ceux d’un chat', 'une grâce silencieuse', 'une chaleur presque palpable'], ['griffes_bleues', 'chat_flammes'], 'Les Nii prétendent que Matatabi les a choisis ; la vérité, c’est que Kumo les a choisis d’abord, et qu’elle s’est laissée faire.');
  /* AME */
  C('kajino', 'ame', 'Kajino', 'Les Avares du Hasard', 'Tenanciers des maisons de jeu, des prêts et des paris, les Kajino prétendent savoir « où tombent les dés ». Chez eux, la chance est une ressource qu’on investit, qu’on emprunte et qu’on rembourse.', { charisme: 1, perception: 1 }, 'veine', ['des bagues à chaque doigt', 'un sourire de joueur', 'un pendentif en forme de dé'], ['pari_fatal', 'jeu_truque'], 'La chance Kajino a un prix : chaque coup de veine est une dette que le clan finit toujours par réclamer.');
  C('akuta', 'ame', 'Akuta', 'Les Architectes des Égouts', 'Maîtres des canalisations, des galeries et des égouts qui font vivre la cité verticale. Ils savent comment inonder un quartier ou le laisser mourir de soif. Ils sont indispensables, donc rarement punis.', { endurance: 1, esprit: 1 }, 'sens_egouts', ['des mains tachées de rouille', 'une odeur d’eau stagnante', 'des yeux habitués au noir'], ['egout_noyade', 'galerie_poison'], 'Sous Ame, les Akuta gardent une cité entière dont même le Maître de la Pluie ignore les plans.');
  C('kamigata', 'ame', 'Kamigata', 'Les Plieurs de Papier', 'Un clan d’origamistes, de copistes et d’informateurs. Leur chakra donne vie au papier : oiseaux espions, lames, fleurs. Ils fournissent les contrats, les faux papiers et les rumeurs d’Ame.', { controle: 1, esprit: 1 }, 'papier_vivant', ['de longs doigts fins', 'des fleurs de papier dans les cheveux', 'une élégance silencieuse'], ['oiseaux_papier', 'nuee_papier'], 'On raconte qu’un oiseau de papier Kamigata peut garder la voix d’un mort pour redire ses derniers mots.');
  C('harusame', 'ame', 'Harusame', 'Les Veilleurs de la Pluie', 'Chaque goutte qui tombe sur Ame leur parle. Ils sentent les présences sous la pluie et arbitrent les conflits entre clans. Le titre d’Amekage leur revient souvent, parce qu’ils sont les seuls que personne ne peut tromper.', { perception: 1, volonte: 1 }, 'sens_pluie', ['des cheveux toujours humides', 'un regard calme', 'un manteau de pluie jamais enlevé'], ['pluie_aiguilles', 'rideau_pluie'], 'Les Harusame ne sont pas neutres : ils arbitrent pour que la pluie continue de tomber, parce qu’elle les rend puissants.');
  /* KUSA */
  C('kakehashi', 'kusa', 'Kakehashi', 'Les Gardiens des Ponts', 'Les bâtisseurs des immenses ponts de Kusa. Qui contrôle un pont contrôle une route ; qui contrôle une route contrôle un pays. Les Kakehashi le savent et gardent leurs clés comme des secrets d’État.', { endurance: 1, controle: 1 }, 'pas_assure', ['une démarche sans vertige', 'des cordes à la ceinture', 'des mains calleuses'], ['pont_chakra', 'cable_acier'], 'Chaque grand pont recèle une charge scellée : si Kusa devait être envahi, les Kakehashi le feraient s’effondrer.');
  C('takeno', 'kusa', 'Takeno', 'Les Fils du Bambou', 'Guerriers de la forêt de bambous géants, ils combattent avec des lances souples, des arcs de bambou et des pièges invisibles. Rapides, fins, jamais là où on les attend.', { vitesse: 1, perception: 1 }, 'bambou_souple', ['une silhouette longue et souple', 'des vêtements couleur de feuille', 'une démarche presque dansante'], ['lance_bambou', 'foret_bambous'], 'Un Takeno plante un bambou à la naissance de chaque enfant. Il n’en coupe jamais d’autre.');
  C('kabi', 'kusa', 'Kabi', 'Les Jardiniers de Spores', 'Cultivateurs de champignons colossaux, ils manipulent spores, poisons et hallucinogènes. Leurs remèdes soignent comme leurs poisons tuent : tout est une question de dose.', { esprit: 1, controle: 1 }, 'spores', ['des cernes de veilleur', 'une odeur de sous-bois', 'des gants de toile'], ['spores_hallucinogenes', 'champignon_geant'], 'Les plus vieux champignons Kabi sont conscients. Ils se parlent par spores, et le clan écoute.');
  C('tabibito', 'kusa', 'Tabibito', 'Les Passeurs', 'Guides, courriers et diplomates itinérants, ils connaissent chaque sentier de Kusa. Eux seuls savent quand ouvrir le passage… et quand le refermer. Le Kusanagi est presque toujours l’un des leurs.', { charisme: 1, vitesse: 1 }, 'chemin_cache', ['des bottes usées', 'un sourire poli', 'un regard qui note tout'], ['sentier_secret', 'passe_fermee'], 'Kusa vend ses passages à qui paie. Les Tabibito tiennent un livre où figurent tous les acheteurs, y compris les ennemis des acheteurs.');
  /* TAKI */
  C('eiyu', 'taki', 'Eiyū', 'Les Héros de la Source', 'Les protecteurs de la source, élevés dans l’idée que le sacrifice est un honneur. Chaque génération offre un porteur au Chômei. Leur courage est légendaire ; leur solitude aussi.', { volonte: 1, endurance: 1 }, 'volonte_source', ['un regard grave', 'un pendentif en eau claire', 'un calme lourd'], ['sacrifice_source', 'poudre_ecailles'], 'Les Eiyū ont une chanson pour ceux qui sont morts à la source. Elle compte déjà trop de couplets.');
  C('mizuhara', 'taki', 'Mizuhara', 'Les Veilleurs des Cascades', 'Les sentinelles des cascades, passées maîtres dans l’art de se fondre dans l’eau tombante, de frapper depuis la brume, de ne laisser aucune trace.', { vitesse: 1, perception: 1 }, 'sens_cascade', ['des cheveux perlés d’embruns', 'des pas silencieux', 'des yeux calmes'], ['cascade_ecrasante', 'voile_embrun'], 'Les Mizuhara ne dorment jamais deux nuits au même endroit : une garde se transmet par l’inconstance.');
  C('one', 'taki', 'Ōne', 'Les Racines du Monde', 'Gardiens de l’arbre-monde, ils entendent la sève comme d’autres entendent un cœur. Ils servent l’arbre, pas les hommes, et ne s’en cachent pas.', { endurance: 1, controle: 1 }, 'racines', ['des veines vertes sous la peau', 'une odeur de mousse', 'une voix très lente'], ['racines_geantes', 'seve_monde'], 'L’arbre est plus vieux que le monde connu. Les Ōne ont appris à ne plus poser de questions sur ce qu’il garde en dessous.');
  C('horen', 'taki', 'Hōren', 'Les Prêtres de la Source', 'Médecins, prêtres, passeurs de rites, ils soignent par l’eau de la source. On les invoque pour guérir, pour bénir, pour accompagner les mourants.', { esprit: 1, charisme: 1 }, 'benediction_source', ['une robe blanche', 'un chapelet d’eau claire', 'un regard patient'], ['eau_pure', 'chant_source'], 'L’eau de la source guérit… à un prix qu’ils n’annoncent qu’aux mourants.');
  /* YUKI */
  C('yuki', 'yuki', 'Yuki', 'La Froide Aristocratie', 'Exilés de Kiri, les Yuki règnent désormais sur Yukigakure avec élégance et ressentiment. Leur Hyôton, mélange de Suiton et de Fûton, couvre tout de givre. Ils parlent doucement, comme pour ne pas casser l’air.', { controle: 1, esprit: 1 }, 'hyoton', ['une peau très pâle', 'un souffle qui givre', 'une posture d’aristocrate'], ['aiguilles_glace', 'miroirs_glace'], 'Les Yuki gardent le nom de ceux de leurs aïeux que Gendagetsu a fait exécuter. La liste tient sur un rouleau que l’on déroule à chaque hiver.');
  C('kazahana', 'yuki', 'Kazahana', 'Les Fleurs de Givre', 'La lignée royale du Pays des Neiges : princesses, princes, régents. Leur chakra s’épanouit comme un givre fleuri, et ils sont avant tout des symboles. Le pays les protège, parfois malgré eux.', { charisme: 1, volonte: 1 }, 'fleur_givre', ['une dignité tranquille', 'des cristaux de givre dans les cheveux', 'une voix douce'], ['valse_petales', 'couronne_neige'], 'Un Kazahana doit, une fois dans sa vie, traverser seul la mer gelée. Beaucoup n’en reviennent pas.');
  C('shirogane', 'yuki', 'Shirogane', 'Les Mécaniciens du Givre', 'Ingénieurs, forgerons, inventeurs de traîneaux, de brise-glace, de pièges d’acier. Pour survivre dans le froid, il a fallu inventer : les Shirogane ont tout inventé.', { esprit: 1, controle: 1 }, 'mecanique', ['des doigts noircis de graisse', 'des lunettes de neige', 'un tablier de cuir'], ['traineau_blinde', 'piege_acier'], 'Les Shirogane ont construit une machine capable de faire fondre la banquise. Ils ont décidé de ne jamais la montrer.');
  C('okami', 'yuki', 'Ōkami', 'Les Loups des Neiges', 'Chasseurs et éclaireurs vivant avec les loups blancs. Rudes, loyaux à leur meute, peu bavards. Sans eux, nulle caravane ne traverserait les glaces.', { force: 1, perception: 1 }, 'flair_loup', ['des yeux jaunes', 'une fourrure sur les épaules', 'un grognement plus qu’une voix'], ['meute_blanche', 'hurlement'], 'Les Ōkami ne tuent jamais un loup. Si l’un d’eux le fait, la meute le lui rend, et pas par la morsure.');

  /* ---------- Techniques des nouveaux clans ---------- */
  // Kumo
  t('raiton_armure', 'Armure de foudre', 'Hijutsu', 'C', 'buff', 'laissa la foudre le couvrir d’une armure crépitante', Object.assign({ clan: 'narukami', desc: 'Vitesse et réflexes accrus, résistance au Raiton.' }, I));
  t('poing_foudroyant', 'Poing foudroyant', 'Taijutsu', 'B', 'atk', 'frappa d’un poing que la foudre précéda', { clan: 'narukami', pow: 27, st: { k: 'etourdi', n: 1, p: 0.5 } });
  t('lariat_tonnerre', 'Lariat du tonnerre', 'Taijutsu', 'A', 'atk', 'fendit l’air, le bras tendu comme une poutre de foudre', { clan: 'narukami', req: { rank: 4 } });
  t('lecture_ciel', 'Lecture du ciel', 'Hijutsu', 'C', 'buff', 'leva les yeux : le ciel lui donna son prochain geste', Object.assign({ clan: 'amatsu', desc: 'Anticipe orages, attaques et mensonges.' }, I));
  t('foudre_guidee', 'Foudre guidée', 'Ninjutsu', 'B', 'atk', 'appela la foudre d’un doigt dressé', { clan: 'amatsu', el: 'raiton', pow: 25 });
  t('genjutsu_orage', 'Genjutsu : Orage intérieur', 'Genjutsu', 'B', 'gen', 'fit gronder un orage dans l’esprit de sa cible', { clan: 'amatsu', st: { k: 'confus', n: 3, p: 0.7 } });
  t('seve_vive', 'Sève vive', 'Iryô', 'C', 'heal', 'laissa une sève tiède se refermer sur la plaie', Object.assign({ clan: 'toka', heal: 12, desc: 'Régénère lentement.' }, I));
  t('serre_vivante', 'Serre vivante', 'Ninjutsu', 'B', 'debuff', 'fit éclore une serre de lianes qui se referma sur l’ennemi', { clan: 'toka', st: { k: 'entrave', n: 2, p: 0.8 } });
  t('floraison_soin', 'Floraison de soin', 'Iryô', 'B', 'heal', 'fit éclore des fleurs qui exhalaient une chaleur curative', { clan: 'toka', heal: 34 });
  t('flamme_bleue', 'Flamme bleue', 'Hijutsu', 'C', 'buff', 'laissa une flamme bleue lécher ses bras sans les brûler', Object.assign({ clan: 'nii', desc: 'Résistance au feu, griffes de flamme.' }, I));
  t('griffes_bleues', 'Griffes bleues', 'Taijutsu', 'B', 'atk', 'lacéra l’air de griffes de flamme bleue', { clan: 'nii', el: 'katon', pow: 26, st: { k: 'brulure', n: 2, p: 0.5 } });
  t('chat_flammes', 'Chat de flammes', 'Ninjutsu', 'A', 'atk', 'fit surgir un chat de flammes qui bondit sur l’ennemi', { clan: 'nii', el: 'katon', req: { rank: 4 } });
  // Ame
  t('veine', 'Veine', 'Hijutsu', 'C', 'buff', 'sourit, les dés déjà tombés de son côté', Object.assign({ clan: 'kajino', desc: 'Relance un jet raté, une fois par scène (la dette se paie plus tard).' }, I));
  t('pari_fatal', 'Pari fatal', 'Hijutsu', 'B', 'atk', 'jeta un dé en l’air et frappa quand il retomba', { clan: 'kajino', pow: 24, desc: 'Dégâts très variables.' });
  t('jeu_truque', 'Jeu truqué', 'Genjutsu', 'B', 'gen', 'tendit un jeu truqué : l’ennemi se perdit dans ses mises', { clan: 'kajino', st: { k: 'confus', n: 3, p: 0.7 } });
  t('sens_egouts', 'Sens des égouts', 'Hijutsu', 'C', 'buff', 'plongea la main dans l’eau noire et lut la cité en dessous', Object.assign({ clan: 'akuta', desc: 'Orientation parfaite dans galeries et canalisations.' }, I));
  t('egout_noyade', 'Noyade d’égout', 'Ninjutsu', 'B', 'atk', 'ouvrit les vannes : l’eau noire emporta tout', { clan: 'akuta', el: 'suiton', pow: 25 });
  t('galerie_poison', 'Galerie empoisonnée', 'Ninjutsu', 'B', 'atk', 'fit monter un brouillard acre des galeries', { clan: 'akuta', pow: 16, st: { k: 'poison', n: 4, p: 0.85 } });
  t('papier_vivant', 'Papier vivant', 'Hijutsu', 'C', 'buff', 'plia une feuille qui s’anima entre ses doigts', Object.assign({ clan: 'kamigata', desc: 'Papier espion, messager, lame.' }, I));
  t('oiseaux_papier', 'Oiseaux de papier', 'Ninjutsu', 'B', 'atk', 'lâcha une nuée d’oiseaux de papier tranchants', { clan: 'kamigata', pow: 22 });
  t('nuee_papier', 'Nuée de papier', 'Ninjutsu', 'A', 'atk', 'fit se lever une tempête de papier qui hacha le décor', { clan: 'kamigata', req: { rank: 4 } });
  t('sens_pluie', 'Sens de la pluie', 'Hijutsu', 'C', 'buff', 'écouta la pluie qui lui dit où se tenaient les autres', Object.assign({ clan: 'harusame', desc: 'Détecte toute présence sous la pluie.' }, I));
  t('pluie_aiguilles', 'Pluie d’aiguilles', 'Ninjutsu', 'B', 'atk', 'transforma la pluie en milliers d’aiguilles', { clan: 'harusame', el: 'suiton', pow: 25 });
  t('rideau_pluie', 'Rideau de pluie', 'Ninjutsu', 'B', 'def', 'tira un rideau de pluie dense entre lui et l’ennemi', { clan: 'harusame', el: 'suiton', desc: 'Réduit fortement un coup.', st: { k: 'brume', n: 2 } });
  // Kusa
  t('pas_assure', 'Pas assuré', 'Hijutsu', 'C', 'buff', 'avança sur le vide comme sur un trottoir', Object.assign({ clan: 'kakehashi', desc: 'Ne tombe pas : combat sur ponts, câbles, falaises.' }, I));
  t('pont_chakra', 'Pont de chakra', 'Ninjutsu', 'C', 'util', 'jeta un pont de chakra sur le ravin', { clan: 'kakehashi', desc: 'Franchit les obstacles, protège une retraite.' });
  t('cable_acier', 'Câble d’acier', 'Bukijutsu', 'B', 'debuff', 'lança un câble qui s’enroula autour de la cible', { clan: 'kakehashi', st: { k: 'entrave', n: 2, p: 0.75 } });
  t('bambou_souple', 'Bambou souple', 'Hijutsu', 'C', 'def', 'se plia comme un bambou sous la rafale', Object.assign({ clan: 'takeno', desc: 'Esquive en souplesse, amortit les coups.' }, I));
  t('lance_bambou', 'Lance de bambou', 'Bukijutsu', 'C', 'atk', 'projeta une lance de bambou en pleine poitrine', { clan: 'takeno', pow: 15 });
  t('foret_bambous', 'Forêt de bambous', 'Ninjutsu', 'B', 'atk', 'fit jaillir une forêt de bambous qui transperça le sol', { clan: 'takeno', pow: 24 });
  t('spores', 'Spores', 'Hijutsu', 'C', 'buff', 'secoua un sachet de spores qui flotta comme une poussière dorée', Object.assign({ clan: 'kabi', desc: 'Produit remèdes, poisons et hallucinogènes.' }, I));
  t('spores_hallucinogenes', 'Spores hallucinogènes', 'Genjutsu', 'B', 'gen', 'souffla un nuage de spores qui fit rêver l’ennemi', { clan: 'kabi', st: { k: 'confus', n: 3, p: 0.8 } });
  t('champignon_geant', 'Champignon géant', 'Ninjutsu', 'B', 'atk', 'fit gonfler un champignon colossal qui explosa en spores', { clan: 'kabi', pow: 22, st: { k: 'poison', n: 3, p: 0.6 } });
  t('chemin_cache', 'Chemin caché', 'Hijutsu', 'C', 'util', 'trouva un sentier que personne d’autre n’avait vu', Object.assign({ clan: 'tabibito', desc: 'Trouve toujours un chemin, même interdit.' }, I));
  t('sentier_secret', 'Sentier secret', 'Ninjutsu', 'C', 'util', 'ouvrit un sentier discret dans la forêt et disparut dedans', { clan: 'tabibito', desc: 'Fuite ou infiltration en forêt.' });
  t('passe_fermee', 'Passe fermée', 'Fûinjutsu', 'B', 'def', 'scella le passage derrière lui', { clan: 'tabibito', desc: 'Barrière : l’ennemi ne passe pas.' });
  // Taki
  t('volonte_source', 'Volonté de la Source', 'Hijutsu', 'C', 'buff', 'serra les dents : la source lui prêta sa vie', Object.assign({ clan: 'eiyu', desc: 'Résiste aux dégâts mortels une fois par combat.' }, I));
  t('sacrifice_source', 'Sacrifice de la Source', 'Hijutsu', 'A', 'buff', 'offrit son sang à la source qui lui rendit sa puissance au centuple', { clan: 'eiyu', req: { rank: 4, stat: { volonte: 6 } }, desc: 'Immense puissance contre des PV.' });
  t('poudre_ecailles', 'Poudre d’écailles', 'Ninjutsu', 'B', 'debuff', 'secoua une poudre d’écailles qui brûla les yeux de l’ennemi', { clan: 'eiyu', st: { k: 'confus', n: 2, p: 0.7 } });
  t('sens_cascade', 'Sens de la cascade', 'Hijutsu', 'C', 'buff', 'laissa l’eau lui dire ce qu’elle avait vu', Object.assign({ clan: 'mizuhara', desc: 'Se fond dans eau et embruns.' }, I));
  t('cascade_ecrasante', 'Cascade écrasante', 'Ninjutsu', 'B', 'atk', 'fit tomber une cascade sur sa cible', { clan: 'mizuhara', el: 'suiton', pow: 26 });
  t('voile_embrun', 'Voile d’embrun', 'Ninjutsu', 'C', 'def', 'tira un voile d’embrun entre lui et l’ennemi', { clan: 'mizuhara', el: 'suiton', desc: 'Brume : esquive accrue.', st: { k: 'brume', n: 2 } });
  t('racines', 'Racines', 'Hijutsu', 'C', 'heal', 'laissa ses pieds s’enraciner : la terre le soigna', Object.assign({ clan: 'one', heal: 10, desc: 'Récupère en contact avec la terre.' }, I));
  t('racines_geantes', 'Racines géantes', 'Ninjutsu', 'B', 'debuff', 'fit jaillir des racines qui enserrèrent l’ennemi', { clan: 'one', st: { k: 'entrave', n: 3, p: 0.8 } });
  t('seve_monde', 'Sève du monde', 'Iryô', 'A', 'heal', 'puisa dans la sève de l’arbre-monde, qui le soigna d’un coup', { clan: 'one', req: { rank: 4 }, heal: 70 });
  t('benediction_source', 'Bénédiction de la Source', 'Iryô', 'C', 'heal', 'fit couler l’eau pure sur la plaie', Object.assign({ clan: 'horen', heal: 15, desc: 'Soins légers répétés.' }, I));
  t('eau_pure', 'Eau pure', 'Iryô', 'B', 'heal', 'versa l’eau de la source sur les blessures', { clan: 'horen', heal: 40 });
  t('chant_source', 'Chant de la Source', 'Hijutsu', 'B', 'buff', 'entonna le chant de la source ; ses alliés se redressèrent', { clan: 'horen', desc: 'Renforce le moral et le chakra.' });
  // Yuki
  t('hyoton', 'Hyôton', 'Hijutsu', 'C', 'buff', 'laissa le givre couvrir ses doigts', Object.assign({ clan: 'yuki', desc: 'Contrôle de la glace : défense, attaque, froid.' }, I));
  t('aiguilles_glace', 'Aiguilles de glace', 'Ninjutsu', 'C', 'atk', 'lança une volée d’aiguilles de glace', { clan: 'yuki', el: 'suiton', pow: 14, st: { k: 'ralenti', n: 2, p: 0.4 } });
  t('miroirs_glace', 'Miroirs de glace', 'Ninjutsu', 'A', 'atk', 'cerna l’ennemi de miroirs de glace d’où jaillirent mille attaques', { clan: 'yuki', el: 'suiton', req: { rank: 4 } });
  t('fleur_givre', 'Fleur de givre', 'Hijutsu', 'C', 'buff', 'fit éclore une fleur de givre sur sa paume', Object.assign({ clan: 'kazahana', desc: 'Charme et illusions florales.' }, I));
  t('valse_petales', 'Valse des pétales', 'Genjutsu', 'C', 'gen', 'fit tourner une valse de pétales de givre', { clan: 'kazahana', st: { k: 'confus', n: 2, p: 0.65 } });
  t('couronne_neige', 'Couronne de neige', 'Genjutsu', 'B', 'gen', 'posa une couronne de neige invisible sur le front de l’ennemi', { clan: 'kazahana', st: { k: 'peur', n: 3, p: 0.7 } });
  t('mecanique', 'Savoir mécanique', 'Bukijutsu', 'C', 'buff', 'sortit un outil qu’on n’avait pas vu', Object.assign({ clan: 'shirogane', desc: 'Pièges, mécanismes et gadgets à profusion.' }, I));
  t('traineau_blinde', 'Traîneau blindé', 'Bukijutsu', 'C', 'util', 'fit surgir un traîneau blindé qui fendit la neige', { clan: 'shirogane', desc: 'Fuite rapide sur la neige.' });
  t('piege_acier', 'Piège d’acier', 'Bukijutsu', 'B', 'debuff', 'referma un piège d’acier sur la cheville de l’ennemi', { clan: 'shirogane', st: { k: 'entrave', n: 2, p: 0.8 } });
  t('flair_loup', 'Flair du loup', 'Hijutsu', 'C', 'buff', 'huma l’air comme un loup', Object.assign({ clan: 'okami', desc: 'Piste n’importe qui à l’odeur.' }, I));
  t('meute_blanche', 'Meute blanche', 'Ninjutsu', 'B', 'atk', 'lâcha la meute blanche qui fondit sur l’ennemi', { clan: 'okami', pow: 25, st: { k: 'saignement', n: 2, p: 0.5 } });
  t('hurlement', 'Hurlement', 'Genjutsu', 'B', 'gen', 'hurla comme un loup : la peur se glissa dans les os', { clan: 'okami', st: { k: 'peur', n: 3, p: 0.7 } });

  /* ---------- Affinités, distances, lieux ---------- */
  Object.assign(A.AFF_BY_VILLAGE, {
    kumo: ['raiton', 'raiton', 'futon', 'katon'], ame: ['suiton', 'doton', 'raiton', 'futon'], kusa: ['futon', 'doton', 'suiton', 'katon'],
    taki: ['suiton', 'futon', 'doton', 'raiton'], yuki: ['suiton', 'futon', 'raiton', 'doton']
  });
  Object.assign(A.DIST, {
    'kumo-konoha': 5, 'kumo-kiri': 8, 'kumo-suna': 6, 'kumo-oto': 4, 'kumo-iwa': 3, 'kumo-ame': 5, 'kumo-kusa': 4, 'kumo-taki': 5, 'kumo-yuki': 4,
    'ame-konoha': 3, 'ame-kiri': 5, 'ame-suna': 3, 'ame-oto': 3, 'ame-iwa': 4, 'ame-kusa': 2, 'ame-taki': 3, 'ame-yuki': 7,
    'kusa-konoha': 2, 'kusa-kiri': 5, 'kusa-suna': 4, 'kusa-oto': 3, 'kusa-iwa': 3, 'kusa-taki': 3, 'kusa-yuki': 6,
    'taki-konoha': 3, 'taki-kiri': 4, 'taki-suna': 5, 'taki-oto': 3, 'taki-iwa': 5, 'taki-yuki': 7,
    'yuki-konoha': 7, 'yuki-kiri': 6, 'yuki-suna': 8, 'yuki-oto': 6, 'yuki-iwa': 6
  });

  Object.assign(A.PLACES, {
    kumo: [
      ['maison', 'Quartier des Terrasses', 'maison', ['pierre', 'vent', 'foule'], 'Une maison de pierre accrochée à une terrasse, battue par le vent. À chaque rafale, les poutres chantent, et personne ne s’en inquiète plus.', 'Dans la maison, on porte toujours un manteau. Les fenêtres donnent sur le vide, et sur la mer de nuages en dessous.'],
      ['academie', 'Académie des Sommets', 'academie', ['pierre', 'salle', 'vent'], 'L’Académie, bâtie sur un éperon, enseigne l’endurance avant tout : on y grimpe avant d’apprendre à écrire.', 'Dans la cour, des élèves grimpent à la corde sous la bourrasque, les mains rouges de froid. L’instructeur crie : « Plus haut ! »'],
      ['marche', 'Marché Suspendu', 'marche', ['marche', 'foule', 'vent'], 'Un marché accroché à des ponts de câbles, où l’on achète du fer, des légumes de serre et des amulettes d’orage.', 'Les étals oscillent doucement ; les marchands crient pour couvrir le vent. L’odeur de métal chaud et de soupe flotte partout.'],
      ['tour', 'Tour du Raikage', 'pouvoir', ['pierre', 'salle', 'vent'], 'La tour du Raikage est surmontée d’un grand mât métallique qui capte la foudre. Chaque éclair y est célébré comme un présage.', 'À l’intérieur, un escalier tournant interminable, des gardes massifs, une vibration constante : la foudre qui coule dans les murs.'],
      ['arene', 'Arène des Orages', 'terrain', ['pierre', 'vent', 'foule'], 'Une arène taillée dans le roc où l’on s’entraîne sous l’orage. Les éclairs rendent les duels plus beaux, et plus dangereux.', 'Les murs sont brûlés de traces de foudre. Les combattants ne parlent pas, ils attendent leur tour en regardant le ciel.'],
      ['serres', 'Serres Suspendues', 'clan', ['foret', 'eau', 'silence'], 'Les serres des Tōka s’accrochent aux falaises comme des nids de verre. L’air y est chaud et vert, étrangement paisible après le vent des sommets.', 'Sous le verre, des rangées de légumes, des fleurs improbables, des Tōka qui les soignent comme des enfants.'],
      ['observatoire', 'Observatoire des Amatsu', 'temple', ['silence', 'vent', 'encens'], 'Au sommet le plus haut, un observatoire où les Amatsu notent chaque éclair. On y vient chercher un avis, parfois un présage.', 'Les Amatsu y lisent le ciel comme des livres. Quand un éclair frappe, ils murmurent un chiffre et le consignent.']
    ],
    ame: [
      ['maison', 'Appartement de Basse-Ville', 'maison', ['pierre', 'eau', 'foule'], 'Un appartement étroit, au fond d’une cage d’escalier suintante. La pluie y chante toute la nuit contre la tôle.', 'Les murs sont fins, la lumière jaune. On entend les voisins, les tuyaux, les pas sur la passerelle du dessus.'],
      ['academie', 'Académie d’Ame', 'academie', ['salle', 'eau', 'pierre'], 'Une académie de métal et de béton, serrée entre deux tours. On y apprend à survivre avant d’apprendre à gagner.', 'Les salles sentent le métal humide et le thé. Aux murs, des consignes de sécurité contre les inondations.'],
      ['marche', 'Marché des Passerelles', 'marche', ['marche', 'foule', 'eau'], 'Un marché sur passerelles métalliques, éclairé de lanternes, où l’on vend autant de rumeurs que de nouilles.', 'Les parapluies s’entrechoquent ; les marchands crient sous leurs auvents de tôle. L’odeur de friture se mêle à celle de la pluie.'],
      ['tour', 'Tour de l’Amekage', 'pouvoir', ['pierre', 'salle', 'eau'], 'Au centre de la cité s’élève la tour de l’Amekage, d’où l’on décide des querelles entre clans. L’eau y ruisselle sur chaque étage.', 'Des gardes en imperméable, des ascenseurs qui grincent, des couloirs où l’on baisse la voix.'],
      ['casino', 'Maison de Jeu Kajino', 'clan', ['foule', 'salle', 'feu'], 'La plus grande maison de jeu d’Ame, pleine de fumée, de dés et de rires trop forts. On y perd souvent plus que de l’argent.', 'Les tables de jeu s’alignent sous des lampes jaunes. Au mur, un sourire peint : celui du fondateur.'],
      ['egouts', 'Égouts Akuta', 'lisiere', ['eau', 'silence', 'pierre'], 'Les égouts d’Ame forment une seconde ville : galeries, ponts, quais, refuges. Les Akuta y règnent sans titre ni couronne.', 'L’eau noire clapote contre la pierre. Chaque tunnel semble mener à un autre.'],
      ['papeterie', 'Papeterie Kamigata', 'archive', ['salle', 'silence', 'bois'], 'Une immense papeterie qui sent l’encre et la colle. Des oiseaux de papier y dorment sur les poutres, prêts à partir à la première rumeur.', 'On y imprime contrats, journaux, faux papiers. Les commis ne posent aucune question.']
    ],
    kusa: [
      ['maison', 'Maison de bambou', 'maison', ['bois', 'foret'], 'Une maison de bambou sur pilotis, entourée de fougères géantes. La pluie y chante sur le toit de feuilles.', 'La maison craque doucement, comme un bateau. L’air sent la résine et les champignons séchés.'],
      ['academie', 'Académie de Kusa', 'academie', ['bois', 'salle', 'foret'], 'Une académie en bois clair, au bord d’un ravin, où l’on apprend les chemins avant les techniques.', 'Les élèves apprennent à lire une carte comme un livre : chaque pont, chaque col, chaque piège.'],
      ['marche', 'Marché des Carrefours', 'marche', ['marche', 'foule', 'foret'], 'Un marché installé au croisement de trois routes, où chaque marchand parle trois langues et sourit dans les trois.', 'Les caravanes arrivent d’un côté, repartent de l’autre. On y troque aussi bien des épices que des secrets.'],
      ['tour', 'Pavillon du Kusanagi', 'pouvoir', ['bois', 'salle', 'foret'], 'Un grand pavillon sur un pont suspendu, où le Kusanagi reçoit marchands, ambassadeurs et espions avec la même courtoisie.', 'Des livres de comptes immenses, des cartes couvertes d’annotations, et une impression de calme absolu.'],
      ['grandpont', 'Le Grand Pont', 'lisiere', ['vent', 'foule', 'bois'], 'Le Grand Pont enjambe un ravin sans fond. Des caravanes y passent en file ; au milieu, il oscille toujours un peu.', 'Les câbles chantent sous le vent. Les Kakehashi y passent leur vie, nonchalants, comme sur un trottoir.'],
      ['bambouseraie', 'Forêt de bambous géants', 'terrain', ['foret', 'silence', 'vent'], 'Une forêt de bambous si hauts qu’on ne voit pas le ciel. On y entend le craquement des tiges, comme des os.', 'Les Takeno y chassent et s’y entraînent ; un étranger n’y reste jamais seul longtemps sans entendre un rire de feuilles.'],
      ['serrechamp', 'Jardin des Spores', 'clan', ['foret', 'silence', 'insectes'], 'Un jardin de champignons colossaux, où les Kabi cultivent des remèdes et des poisons. L’air y est doux, vaguement sucré.', 'Des chapeaux immenses, des lueurs bleues dans l’ombre, un murmure continu de spores.']
    ],
    taki: [
      ['maison', 'Maison sur pilotis', 'maison', ['bois', 'eau', 'foret'], 'Une maison sur pilotis au bord d’une cascade, dont le grondement berce la nuit.', 'Le bois est humide, couvert de mousse. À chaque rafale, l’embrun passe par les fentes.'],
      ['academie', 'Académie de Taki', 'academie', ['bois', 'salle', 'eau'], 'Une académie construite sous une cascade, dont l’eau forme un rideau devant chaque fenêtre.', 'Les élèves y apprennent à respirer sous l’eau tombante, à bouger sans bruit.'],
      ['marche', 'Marché des Cascades', 'marche', ['marche', 'foule', 'eau'], 'Un marché étagé sur la falaise, où l’on vend des herbes, des poissons de montagne et des charmes d’eau.', 'Les étals glissent sous l’embrun. Les marchands ont tous les mains rougies de froid.'],
      ['tour', 'Pavillon de la Source', 'pouvoir', ['bois', 'eau', 'silence'], 'Au sommet de la cité, un pavillon de bois blanc d’où le Taketen’in veille sur le village et sur l’arbre.', 'Le Taketen’in reçoit sans trône, assis sur une natte, la source coulant derrière lui.'],
      ['arbre', 'L’Arbre-Monde', 'temple', ['foret', 'silence', 'encens'], 'Un arbre si grand qu’il porte son propre ciel. Ses racines ont fait jaillir la source qui nourrit tout le pays.', 'On ne parle pas près de l’arbre. Les Hōren y brûlent de l’encens, et les feuilles tombent comme des pensées.'],
      ['source', 'La Source', 'lisiere', ['eau', 'silence', 'foret'], 'Une source claire, d’une pureté qui fait peur. Autour d’elle, les Eiyū montent la garde.', 'L’eau a un goût de pierre et de lumière. On y sent une présence ancienne, bienveillante, et un peu lasse.'],
      ['cascades', 'Les Cascades', 'terrain', ['eau', 'vent', 'pierre'], 'Des chutes d’eau monumentales où les Mizuhara s’entraînent sous un rideau d’embrun.', 'Sous la cascade, on ne s’entend plus penser. C’est le but.']
    ],
    yuki: [
      ['maison', 'Maison de neige', 'maison', ['bois', 'silence', 'feu'], 'Une maison aux murs épais, au toit chargé de neige, chauffée par un poêle qui ne s’éteint jamais.', 'Les fenêtres sont givrées. À l’intérieur, des fourrures, du thé noir, et le silence ouaté de la neige.'],
      ['academie', 'Académie de Yuki', 'academie', ['pierre', 'salle', 'silence'], 'Une académie basse, faite pour résister aux tempêtes. On y apprend à survivre au froid avant de survivre aux hommes.', 'Les élèves y enfilent des gants avant les armes. Un instructeur lit les noms des ancêtres Yuki en début de cours.'],
      ['marche', 'Marché des Traîneaux', 'marche', ['marche', 'foule', 'foret'], 'Un marché de traîneaux, de fourrures, de chiens. Chaque étal sent le cuir et le poisson fumé.', 'Les marchands soufflent sur leurs doigts. Le froid donne au moindre échange une courtoisie un peu étrange.'],
      ['tour', 'Palais du Givre', 'pouvoir', ['pierre', 'salle', 'silence'], 'Un palais de glace et de pierre blanche, où la Froide Aristocratie reçoit. Chaque salle est un peu plus froide que la précédente.', 'Des lustres de cristal, des tapisseries givrées, des nobles qui parlent doucement pour ne pas casser l’air.'],
      ['atelier', 'Ateliers Shirogane', 'clan', ['forge', 'salle', 'feu'], 'Un atelier chauffé à blanc dans la neige : engrenages, traîneaux, machines à neige.', 'Des mécaniciens tachés d’huile s’affairent autour d’un brise-glace inachevé, le front luisant malgré le froid.'],
      ['banquise', 'La Banquise', 'lisiere', ['vent', 'silence', 'eau'], 'Une plaine de glace infinie, sous un ciel bas. Les Ōkami y chassent avec leurs loups.', 'La glace craque, très loin. Le vent siffle comme une promesse.'],
      ['chapelle', 'Chapelle du Givre', 'temple', ['silence', 'encens', 'pierre'], 'Une chapelle où chaque Yuki vient, à l’hiver, lire la liste des exécutés de Kiri.', 'Dans le froid, les cierges brillent plus fort. Les prières y sont courtes.']
    ]
  });

  /* ---------- Codex ---------- */
  A.CODEX = A.CODEX.filter((e) => e.id !== 'pays');
  A.CODEX.push(
    { id: 'pays', cat: 'Monde', titre: 'Les Grandes Puissances', v: 'all', texte: 'Quatre grands villages : Konoha (Feu), Suna (Vent), Kiri (Eau), Oto (Son). Autour d’eux, six puissances plus discrètes : Iwa (Terre), Kumo (Foudre), Ame (Pluie), Kusa (Herbe), Taki (Cascades), Yuki (Neiges). Puis onze pays neutres : Sources Chaudes, Roches, Rivières, Thé, Nouilles, Marécages, Vagues, Cerisiers, Oiseaux, Silence, Volcans. Chacune de ces puissances a ses clans, ses querelles et ses secrets.' },
    { id: 'iwa_pouvoir', cat: 'Iwa', titre: 'Le pouvoir à Iwa', v: 'iwa', texte: 'Le Tsuchikage tient le pays sur le principe de la ruche : chacun a sa fonction, héritée ou assignée. Un Daimyō de sang Kamizuru gouverne le pays ; le Tsuchikage commande les shinobi. Les Tsuchigumo bâtissent et défendent, les Kayaku percent et détruisent, les Hōtai s’occupent de ce dont on ne parle pas.' },
    { id: 'kumo_origines', cat: 'Kumo', titre: 'Les Sommets', v: 'kumo', texte: 'Des montagnes jadis jugées inhabitables, battues par les orages. Trois groupes se sont unis : les guerriers de la foudre (Narukami), les sages des sommets (Amatsu) et les spécialistes du vivant (Tōka), qui ont inventé les serres suspendues. Le premier Raikage fit relier les montagnes par des routes, installer des postes sur les sommets, et capter la foudre dans d’immenses structures métalliques. Sa philosophie : Kumo n’est pas un refuge, mais un sommet que chacun doit mériter.' },
    { id: 'kumo_pouvoir', cat: 'Kumo', titre: 'Le Raikage et les Sommets', v: 'kumo', texte: 'Le Raikage est le plus fort, choisi parmi les Narukami, mais il gouverne avec le Conseil des Sommets : les Narukami pour la guerre, les Amatsu pour la lecture du ciel, les Tōka pour les vivres. Les Nii, venus plus tard, apportent les jinchûriki. La tradition veut que le Hachibi soit confié à un proche du Raikage, souvent son frère.' },
    { id: 'kumo_coup', cat: 'Kumo', titre: 'Le Coup d’État', v: 'kumo', secret: true, texte: 'Un jour, une infiltration extérieure déclencha un coup d’État. Le Raikage fut grièvement blessé et ne survécut que grâce à une technique de régénération. Son règne s’acheva dans la méfiance. Depuis, chaque poste important est surveillé en double.' },
    { id: 'kumo_raiko', cat: 'Kumo', titre: 'Le pacte avec Raiko', v: 'kumo', secret: true, texte: 'Quand Kiri, sous un Mizukage Hōzuki, menaça Kumo, le Raikage conclut un pacte avec Raiko Monohanta, qui stabilisa un temps le pays. Quand Raiko disparut, Kumo se retrouva seul face à sa dette.' },
    { id: 'ame_origines', cat: 'Ame', titre: 'La Cité Verticale', v: 'ame', texte: 'Un pays longtemps ravagé par les guerres des grandes puissances : ruines, pauvreté, méfiance. Amegakure est devenue une cité verticale et industrielle, où chaque quartier appartient à un clan : Kajino (jeux), Akuta (égouts), Kamigata (papier et rumeurs), Harusame (veille de la pluie). Le pays veut choisir son avenir seul.' },
    { id: 'ame_pouvoir', cat: 'Ame', titre: 'L’Amekage', v: 'ame', texte: 'Pas de chef absolu : un Amekage, choisi entre les quatre clans, tranche leurs querelles. Les Harusame le fournissent le plus souvent. Les clans contrôlent aussi une part de la mafia et des infrastructures, et leurs rivalités sont la principale menace pour la paix.' },
    { id: 'ame_secret', cat: 'Ame', titre: 'Ce que l’Amekage ne dit pas', v: 'ame', secret: true, texte: 'Les quatre clans financent en secret leurs propres milices. Chacun a placé un homme à lui dans l’entourage de l’Arbitre. Tous les quatre le savent.' },
    { id: 'kusa_origines', cat: 'Kusa', titre: 'Le Carrefour', v: 'kusa', texte: 'Kusagakure fut fondée pour surveiller les passages et empêcher les conflits étrangers de détruire durablement le territoire. Le pays n’est pas une puissance militaire, mais il tient les routes, les ponts et les passes. « Survivre signifie savoir quand ouvrir le passage. »' },
    { id: 'kusa_pouvoir', cat: 'Kusa', titre: 'Le Kusanagi', v: 'kusa', texte: 'Le Kusanagi est choisi chaque année par les quatre maisons : Kakehashi (ponts), Takeno (forêt), Kabi (spores), Tabibito (guides). Il négocie avec tous, ne s’allie avec personne et vend ses services à qui paie. Presque toujours un Tabibito.' },
    { id: 'kusa_secret', cat: 'Kusa', titre: 'Le livre des Tabibito', v: 'kusa', secret: true, texte: 'Les Tabibito tiennent un registre de chaque passage vendu, avec le nom de l’acheteur et celui de sa cible. Il en existe un seul exemplaire, dans une cache connue d’un seul homme.' },
    { id: 'taki_origines', cat: 'Taki', titre: 'La Source', v: 'taki', texte: 'Un arbre-monde aux origines mystérieuses a fait jaillir une source qui a transformé des hauteurs stériles en forêts et en rivières, et alimente plusieurs nations voisines. Takigakure est né pour la protéger. La paix n’y est pas une faiblesse : si l’arbre, l’eau ou le village sont menacés, le sacrifice devient nécessaire.' },
    { id: 'taki_pouvoir', cat: 'Taki', titre: 'Le Taketen’in', v: 'taki', texte: 'Le Taketen’in est choisi parmi les Eiyū, jamais par la force. Il s’appuie sur les Mizuhara (défense), les Ōne (arbre) et les Hōren (soins et rites). Chaque génération offre un porteur au Nanabi, Chômei, dans la tradition du sacrifice.' },
    { id: 'taki_secret', cat: 'Taki', titre: 'Sous l’arbre', v: 'taki', secret: true, texte: 'Sous les racines de l’arbre-monde, une salle que seuls les Ōne ont vue. Ils disent qu’elle contient « ce que la source oublie ». Ils refusent d’en dire davantage.' },
    { id: 'yuki_origines', cat: 'Yuki', titre: 'Le Pays des Neiges', v: 'yuki', texte: 'Isolé par les mers froides et les montagnes, le Pays des Neiges s’est construit sur l’adaptation : arts shinobi et savoirs techniques pour se déplacer, se protéger, exploiter des ressources difficiles d’accès. Yukigakure fut fondé par les Yuki, exilés de Kiri par Gendagetsu Hōzuki.' },
    { id: 'yuki_pouvoir', cat: 'Yuki', titre: 'La Froide Aristocratie', v: 'yuki', texte: 'Les Yuki gouvernent le village. Les Kazahana, lignée royale, incarnent le Pays des Neiges. Les Shirogane inventent, les Ōkami chassent et guident. Le Yukage est presque toujours un Yuki. Leur politique extérieure est simple : ne jamais redevenir faibles devant Kiri.' },
    { id: 'yuki_secret', cat: 'Yuki', titre: 'La liste des exécutés', v: 'yuki', secret: true, texte: 'Chaque hiver, les Yuki lisent à voix haute la liste de ceux que Gendagetsu a fait tuer. Certains y ont ajouté, dans les marges, le nom de ceux qu’ils comptent faire payer.' }
  );
  // Raccourcis codex pour les villages mineurs : clans
  A.CODEX.push(
    { id: 'kumo_clans', cat: 'Kumo', titre: 'Les Quatre Clans', v: 'kumo', texte: 'Narukami (« les Poings Foudroyants »), Amatsu (« les Lecteurs d’Orage »), Tōka (« les Jardiniers des Nuages »), Nii (« les Gardiens de la Flamme Bleue »).' },
    { id: 'ame_clans', cat: 'Ame', titre: 'Les Quatre Clans', v: 'ame', texte: 'Kajino (« les Avares du Hasard »), Akuta (« les Architectes des Égouts »), Kamigata (« les Plieurs de Papier »), Harusame (« les Veilleurs de la Pluie »).' },
    { id: 'kusa_clans', cat: 'Kusa', titre: 'Les Quatre Maisons', v: 'kusa', texte: 'Kakehashi (« les Gardiens des Ponts »), Takeno (« les Fils du Bambou »), Kabi (« les Jardiniers de Spores »), Tabibito (« les Passeurs »).' },
    { id: 'taki_clans', cat: 'Taki', titre: 'Les Quatre Clans', v: 'taki', texte: 'Eiyū (« les Héros de la Source »), Mizuhara (« les Veilleurs des Cascades »), Ōne (« les Racines du Monde »), Hōren (« les Prêtres de la Source »).' },
    { id: 'yuki_clans', cat: 'Yuki', titre: 'Les Quatre Clans', v: 'yuki', texte: 'Yuki (« la Froide Aristocratie »), Kazahana (« les Fleurs de Givre »), Shirogane (« les Mécaniciens du Givre »), Ōkami (« les Loups des Neiges »).' },
    { id: 'iwa_clans', cat: 'Iwa', titre: 'Les Quatre Clans', v: 'iwa', texte: 'Kamizuru (« les Apiculteurs »), Tsuchigumo (« les Fils des Cavernes »), Kayaku (« les Faiseurs de Tonnerre »), Hōtai (« les Enveloppés »).' }
  );
})();
