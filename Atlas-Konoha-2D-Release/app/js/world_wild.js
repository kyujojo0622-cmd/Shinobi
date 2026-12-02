/* Atlas GM FR — Terres sauvages : lieux hors des murs, et leurs rencontres. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, W = EV.W, B = A.bank;

  /* ---------- Lieux sauvages (type « sauvage ») : [id, nom, type, tags, desc1, desc2] ---------- */
  const WILD = {
    kiri: [
      ['w_phare', 'Phare des Naufragés', 'sauvage', ['eau', 'brume', 'roche'], 'Un phare noir sur un récif, dont la lampe ne s’allume plus depuis une génération. Les pêcheurs de Kiri jurent pourtant l’avoir vue briller certaines nuits.', 'La brume lèche la base du phare. L’escalier en colimaçon monte dans le noir, et chaque marche porte des initiales gravées au couteau.'],
      ['w_ile', 'Île des Pêcheurs Disparus', 'sauvage', ['brume', 'silence', 'eau'], 'Une île plate et basse, couverte d’herbes grises. On y trouve des barques échouées, des filets intacts, et aucune trace de ceux qui s’en servaient.', 'Le silence de l’île est trop complet : même les mouettes évitent d’y poser les pattes.'],
      ['w_falaise', 'Falaises de la Côte Grise', 'sauvage', ['vent', 'eau', 'roche'], 'La côte tombe à pic dans une mer couleur d’ardoise. Des sentiers de chèvres serpentent le long des falaises, d’où l’on voit passer les navires des clans.', 'Le vent hurle dans les failles. Plus bas, les vagues claquent contre la roche comme des portes que l’on referme.']
    ],
    konoha: [
      ['w_foret', 'Forêt Profonde', 'sauvage', ['foret', 'silence', 'insectes'], 'Les arbres y sont trop grands, leurs troncs trop larges pour être honnêtes. La lumière descend en fils verts, et les sentiers disparaissent derrière soi.', 'Des insectes de la taille d’une main bourdonnent dans la pénombre. Les ninjas qui s’y entraînent disent qu’elle apprend à respecter la peur.'],
      ['w_cairns', 'Vallée des Cairns', 'sauvage', ['roche', 'eau', 'vent'], 'Une vallée étroite où chaque ninja tombé au combat a droit à un tas de pierres. Il y en a des centaines, et l’on en ajoute chaque année.', 'Un ruisseau coule au fond, indifférent. Parfois, un inconnu s’agenouille devant un cairn sans nom, sans rien dire.'],
      ['w_route', 'Route des Auberges', 'sauvage', ['foret', 'foule', 'bois'], 'La grande route du Pays du Feu, bordée d’auberges de bois et de relais où les marchands échangent rumeurs et mauvaises nouvelles.', 'Entre deux relais, la route traverse des bois clairs, des ponts de pierre, des champs de thé. Presque tout le monde y est de passage.']
    ],
    suna: [
      ['w_dunes', 'Mer de Dunes', 'sauvage', ['sable', 'vent', 'silence'], 'À perte de vue, des vagues de sable rouge. Les repères changent d’un jour à l’autre ; seuls les guides de Suna savent encore lire les étoiles.', 'La chaleur plie l’air. On entend parfois, très loin, un grondement sourd que l’on attribue au vent, par habitude.'],
      ['w_canyon', 'Canyon des Marionnettes', 'sauvage', ['roche', 'sable', 'silence'], 'Un canyon creusé par d’anciens fleuves. Des carcasses de marionnettes de guerre, rongées de sable, gisent au pied des parois comme des insectes morts.', 'Les parois renvoient l’écho des pas. Quelqu’un a gravé, à hauteur d’homme, une longue liste de noms.'],
      ['w_cite', 'Cité Ensablée', 'sauvage', ['sable', 'roche', 'silence'], 'Les toits d’une cité morte dépassent des dunes. On y descend par des puits, dans des rues que le sable a remplies jusqu’aux fenêtres du premier étage.', 'Dans les salles les plus profondes, des fresques à demi effacées montrent un peuple qui regardait le ciel avec crainte.']
    ],
    oto: [
      ['w_rizieres', 'Rizières Noyées', 'sauvage', ['eau', 'brume', 'insectes'], 'Les rizières ont débordé il y a longtemps et personne n’est revenu les assécher. Des passerelles pourries courent entre des diguettes à moitié englouties.', 'Des grenouilles se taisent à chaque pas. Dans l’eau trouble, on devine quelque chose qui n’est pas du riz.'],
      ['w_labo', 'Laboratoire Abandonné', 'sauvage', ['roche', 'salle', 'silence'], 'Un bunker enterré sous une colline, ses portes de fer forcées de l’intérieur. Des cages vides, des tables de pierre, et une odeur qui ne part pas.', 'Aux murs, des schémas anatomiques, des formules de sceaux, des dates. Ce qui s’est fait ici n’a jamais figuré dans aucun rapport officiel.'],
      ['w_marais', 'Marais du Murmure', 'sauvage', ['eau', 'insectes', 'brume'], 'Un marais sans fond où le vent chuchote entre les roseaux. Les gens d’Oto affirment qu’on y entend, la nuit, les voix de ceux qui s’y sont perdus.', 'La brume y a la couleur du lait. On avance de souche en souche, en tâtant, avec l’impression d’être attendu.']
    ],
    iwa: [
      ['w_mine', 'Mine d’Éclats', 'sauvage', ['roche', 'forge', 'silence'], 'Une ancienne mine de cristal d’explosif, aux galeries rongées de salpêtre. Les parois scintillent faiblement, comme si la roche respirait.', 'Dans les profondeurs, des rails rouillés, des lampes éteintes, des pioches abandonnées en plein geste. On a quitté la mine très vite, un jour que l’on n’a jamais expliqué.'],
      ['w_col', 'Col du Roc Fendu', 'sauvage', ['roche', 'vent', 'silence'], 'Le col s’ouvre entre deux murailles de granit, fendues d’un seul coup, dit-on, par un ninja de légende. Il règne à la fois sur la route de Kumo et sur toutes les embuscades.', 'Les éboulis crissent sous les semelles. Des restes de campements, des cendres froides, des os : le col a vu passer beaucoup de monde, pas toujours vivant.'],
      ['w_carriere', 'Carrière des Géants', 'sauvage', ['roche', 'sable', 'forge'], 'Une carrière gigantesque d’où l’on a extrait les blocs des murs d’Iwa. Les gradins taillés ressemblent à des escaliers pour des êtres plus grands que nous.', 'Le soleil frappe la pierre blanche sans pitié. Au centre, une dalle plane porte encore les marques d’innombrables duels.']
    ],
    kumo: [
      ['w_pic', 'Pic Foudroyé', 'sauvage', ['roche', 'vent', 'feu'], 'Un sommet calciné par la foudre, où la roche est vitrifiée et où les cheveux se dressent dès qu’un nuage passe. Les ninjas de Kumo y viennent éprouver leur volonté.', 'À chaque coup de tonnerre, l’air sent le métal brûlé. Des silhouettes sombres s’entraînent à encaisser les éclairs, sans un cri.'],
      ['w_cables', 'Ponts de Câbles', 'sauvage', ['vent', 'roche', 'foule'], 'Un réseau de ponts suspendus au-dessus de gouffres sans fond. Les marchands y passent à la file, les yeux fixés droit devant eux.', 'Le vent fait chanter les câbles. Quelqu’un a accroché des rubans de prière à chaque piquet, et ils claquent comme des drapeaux minuscules.'],
      ['w_plateau', 'Plateau des Orages', 'sauvage', ['vent', 'silence', 'roche'], 'Un haut plateau nu où naissent les tempêtes. On y croise des bergers de yaks, des moines ermites et, parfois, des ninjas en quête de solitude.', 'Le ciel y est immense. Quand l’orage éclate, il semble que le plateau tout entier retienne son souffle.']
    ],
    ame: [
      ['w_digue', 'Digue des Pluies', 'sauvage', ['eau', 'brume', 'roche'], 'Un long mur de béton et de fer qui retient les crues du fleuve. Sur son faîte, des passerelles glissantes courent à perte de vue sous un ciel de plomb.', 'La pluie y tombe à l’horizontale. Des silhouettes en cirés se croisent sans se saluer, et l’on entend, sous les pieds, l’eau cogner contre la digue.'],
      ['w_ferraille', 'Marais de Ferraille', 'sauvage', ['eau', 'silence', 'brume'], 'Un champ de carcasses de machines, de tours effondrées et de câbles tordus, noyé sous une eau couleur de rouille. Un vestige des guerres que le pays a trop vite oubliées.', 'Dans les carcasses, des nids, des cachettes, des signes tracés à la peinture. Quelqu’un vit ici, ou y a vécu récemment.'],
      ['w_aqueduc', 'Tunnels de l’Aqueduc', 'sauvage', ['eau', 'roche', 'silence'], 'Un réseau de tunnels sous la ville, où l’on peut marcher des heures dans le noir sans croiser la lumière du jour. Le sol est glissant, les murs suintent.', 'L’écho des gouttes brouille la direction des pas. Au fond d’une galerie, une porte de fer porte un sceau dont on a effacé le nom.']
    ],
    kusa: [
      ['w_plaine', 'Plaines d’Herbe Haute', 'sauvage', ['vent', 'insectes', 'foret'], 'Une mer d’herbe qui dépasse la tête d’un homme. On y avance à l’aveugle, guidé par le soleil et par l’écho du vent.', 'Les herbes ondulent par vagues. Quelque chose y court parfois, juste à la limite de l’audible, et s’arrête quand on s’arrête.'],
      ['w_passe', 'Passe de Kusa', 'sauvage', ['roche', 'vent', 'foule'], 'Un défilé étroit entre deux collines, par où passent presque tous les convois qui joignent le Pays du Feu au Pays de la Terre. Beaucoup de gens, donc beaucoup d’intérêts.', 'Des auberges, des péages, des guetteurs à moitié cachés dans la pierre. Tout se vend, ici : le passage, le silence, la vérité.'],
      ['w_tombeau', 'Tombeau du Premier Messager', 'sauvage', ['roche', 'silence', 'encens'], 'Une chapelle basse, taillée dans une colline, où l’on honore le premier espion de Kusa. L’encens y brûle jour et nuit, entretenu par des mains qu’on ne voit jamais.', 'Au fond, une dalle gravée d’un seul mot : « Reviens. » Personne ne sait si c’est une prière ou un ordre.']
    ],
    taki: [
      ['w_arbre', 'Racines de l’Arbre-Monde', 'sauvage', ['foret', 'eau', 'encens'], 'Un arbre colossal dont les racines émergent sur des hectares, formant des cavernes, des ponts et des chapelles. L’air y est humide, doux, chargé de pollen.', 'Les gardiens de Taki entretiennent des lanternes entre les racines. Chaque pas semble s’enfoncer dans quelque chose de très vieux et de très attentif.'],
      ['w_chute', 'Chute Cachée', 'sauvage', ['eau', 'roche', 'silence'], 'Une cascade qui tombe dans un bassin invisible depuis le sentier. Il faut franchir des rochers glissants et traverser un rideau d’eau pour accéder à la grotte derrière.', 'Derrière le rideau d’eau, la lumière devient verte. Des inscriptions anciennes courent le long de la paroi, à moitié ruinées par l’humidité.'],
      ['w_vert', 'Forêt Verte', 'sauvage', ['foret', 'insectes', 'eau'], 'Une forêt dense au bord des cascades, où la brume ne retombe jamais tout à fait. Les troncs sont couverts de lichen luminescent.', 'Des oiseaux inconnus y chantent des phrases très précises. Les ninjas de Taki disent qu’ils parlent, à qui sait écouter.']
    ],
    yuki: [
      ['w_plaine_g', 'Plaine Glacée', 'sauvage', ['vent', 'silence', 'eau'], 'Une étendue blanche à l’infini, où le vent charrie des aiguilles de glace. Les pistes s’effacent derrière soi ; seuls les piquets de bois peints en rouge guident encore.', 'Le froid pince jusqu’à l’os. À chaque pas, la neige craque, et le silence revient aussitôt, plus profond.'],
      ['w_lac', 'Lac Gelé', 'sauvage', ['eau', 'silence', 'roche'], 'Un lac pris par la glace jusqu’au printemps. Des silhouettes de poissons figés apparaissent sous les pieds, comme des souvenirs conservés.', 'La glace chante parfois, une plainte basse qui court d’une rive à l’autre. Les anciens disent que c’est le lac qui prend sa respiration.'],
      ['w_givre', 'Forêt de Givre', 'sauvage', ['foret', 'silence', 'vent'], 'Les arbres y sont gainés de glace, chaque branche transformée en cristal. Les rayons du soleil s’y brisent en milliers de petits arcs-en-ciel.', 'Un craquement, puis un autre : des branches cèdent sous le poids du gel. L’air sent la résine et la neige fraîche.']
    ]
  };
  Object.keys(WILD).forEach((v) => { if (A.PLACES[v]) WILD[v].forEach((p) => { if (!A.PLACES[v].some((x) => x[0] === p[0])) A.PLACES[v].push(p); }); });
  A.PLACE_ACTIONS.sauvage = ['explore', 'forage', 'camp', 'wilder'];
  A.isWild = (S) => E.here(S).type === 'sauvage';

  /* ---------- Fonds sonores ---------- */
  B('sens.neige', ['La neige étouffait chaque bruit.', 'Le froid piquait les joues comme des aiguilles.']);
  B('sens.roche', ['La roche était froide et rugueuse sous la main.', 'Des éboulis crissaient sous les semelles.', 'Chaque pas faisait rouler un caillou, bruyamment, dans le silence.', 'Le vent sifflait entre les rochers.', 'Des veines de minerai luisaient, çà et là, comme des yeux.']);
  B('ouv.sauv.aube', ['L’aube éclaircissait peu à peu les contours du paysage.', 'Au petit jour, la rosée recouvrait tout, et chaque pas laissait une trace.', 'La lumière naissante dessinait des ombres longues sur le sol.']);
  B('ouv.sauv.matin', ['Le matin se levait sur les terres sauvages, sans témoin.', 'La matinée avançait, dans un paysage qui ne se souciait de personne.', 'La lumière du matin tombait, claire, sur un paysage que nul n’entretenait.']);
  B('ouv.sauv.midi', ['Le soleil, haut, écrasait les ombres.', 'À midi, le paysage se figeait dans la lumière dure.', 'La chaleur de midi pesait sur les terres sauvages.']);
  B('ouv.sauv.apres', ['L’après-midi s’étirait, lente, dans un paysage où rien ne pressait.', 'Le soleil descendait déjà, étirant les ombres des arbres, des rochers, des silhouettes.', 'Les heures passaient, sans autre repère que la lumière.']);
  B('ouv.sauv.soir', ['Le soir tombait, et avec lui le froid, et les bruits qu’on ne perçoit pas le jour.', 'Au crépuscule, le paysage perdait ses couleurs une à une.', 'Le jour déclinait, rouge et cuivre, derrière les reliefs.']);
  B('ouv.sauv.nuit', ['La nuit couvrait tout, sauf les étoiles, qui n’éclairaient rien.', 'L’obscurité était presque complète, et chaque bruit paraissait proche.', 'Dans la nuit, les terres sauvages appartenaient aux bêtes.']);
  B('camp.ok', ['La nuit fut calme. <nom> dormit d’un œil, une main près de l’arme, et se réveilla avec l’aube et la rosée.', 'Le feu s’éteignit doucement. Au matin, rien n’avait bougé, sinon l’ombre des arbres.', '<nom> s’endormit en comptant les étoiles. Quelque part, un animal cria, très loin, puis se tut.']);
  B('camp.mal', ['La nuit fut mauvaise : le sommeil revint par morceaux, coupé de bruits qui n’existaient peut-être pas.', 'Il fit froid, il fit humide, et <nom> se leva plus fatigué<e> qu’en s’endormant.']);

  const T = (S) => E.here(S).type, wild = (S) => T(S) === 'sauvage';
  const mk = (role, o) => (S) => ({ npc: E.genNpc(S, Object.assign({ role, village: S.loc.village }, o || {})) });
  const mkFar = (role, o) => (S) => { const vs = A.VILLAGE_IDS.filter((x) => x !== S.pc.village); return { npc: E.genNpc(S, Object.assign({ role, village: A.pick(vs) }, o || {})) }; };

  /* ================= RENCONTRES DES TERRES SAUVAGES ================= */
  EV.add({ id: 'w_brigands', trig: ['arrive', 'explore'], w: 2, cond: wild, setup: mk('garde', { clan: 'aucun' }),
    text: ['Trois hommes sortirent du taillis, sans hâte, comme des gens qui avaient déjà fait ce geste cent fois. <npc.nom>, <npc.look>, tenait un bâton cerclé de fer ; les deux autres encadraient le sentier.', '« Péage, ninja. On ne passe pas ici sans payer le droit. »'],
    ch: [{ l: 'Payer pour éviter les ennuis', win: W('<nom> sortit quelques pièces et les jeta aux pieds des brigands. Ils les ramassèrent en silence, ravis, presque polis. Le prix de la tranquillité, parfois, est assez bas.', { ryo: -60, stress: 2 }) },
      { l: 'Leur montrer à qui ils ont affaire', st: 'volonte', dc: 11, win: W('<nom> laissa tomber la main sur la sangle de son arme et leur fit comprendre, sans un mot, qu’il valait mieux choisir un autre voyageur. Ils reculèrent. Le chef cracha sur le côté, et ils disparurent.', { xp: 8, rep: { any: 1 } }), fail: W('Le chef éclata de rire : il avait déjà vu des regards plus durs. Il fallut finalement se battre.', {}, { combat: { kind: 'bandit', lvl: 2 } }) },
      { l: 'Les affronter', win: W('<nom> avança d’un pas. Le bâton cerclé de fer s’abattit déjà.', {}, { combat: { kind: 'bandit', lvl: 2 } }) },
      { l: 'Leur parler, comprendre ce qu’ils veulent', st: 'charisme', dc: 12, win: W('Le chef se révéla être un ancien fermier ruiné par la dernière guerre. <nom> lui laissa quelques rations et un conseil ; l’homme baissa son bâton, gêné.', { xp: 9, rel: 12, item: { onigiri: -1 } }), fail: W('Ils prirent les mots de <nom> pour de la faiblesse. Un bâton se leva.', {}, { combat: { kind: 'bandit', lvl: 2 } }) }] });

  EV.add({ id: 'w_ronin', trig: ['arrive', 'explore'], cond: wild, setup: mkFar('ninja', { clan: 'aucun', traits: ['fier', 'discipliné'] }),
    text: ['Un homme se tenait au milieu du sentier, immobile. <npc.nom>, <npc.look>, portait un bandeau rayé d’une longue entaille et une lame trop propre pour être honnête.', '« J’ai quitté mon village pour avoir refusé un ordre. Je n’ai plus de maître, plus de patrie. Il me reste ma lame, et l’envie de savoir si elle vaut encore quelque chose. Tu m’honoreras ? »'],
    ch: [{ l: 'Accepter le duel', win: W('Il s’inclina avant de dégainer. Ce serait un combat propre, sans haine, comme on les aime dans les histoires.', {}, { combat: { kind: 'nuke', lvl: 0, delta: 1, spar: true, noFlee: true } }) },
      { l: 'Refuser poliment', win: W('<nom> déclina en s’inclinant à son tour. Le rōnin eut un sourire triste et s’effaça sur le bas-côté. « Un autre jour, peut-être. »', { xp: 3 }) },
      { l: 'Lui demander son histoire', st: 'charisme', dc: 11, win: W('Il parla longtemps, d’une voix sans amertume : un ordre de massacre qu’il avait refusé, une peine de mort commuée en exil. Avant de partir, il confia à <nom> un conseil sur le maniement de la lame.', { xp: 10, rel: 10, flag: { ronin_ami: 1 } }), fail: W('L’homme se referma comme un coffre : « Les histoires ne se racontent qu’à ceux qui les méritent. »', { xp: 2 }) }] });

  EV.add({ id: 'w_source', trig: ['arrive', 'explore'], cond: (S) => wild(S) && ['sauvage'].length, setup: mkFar('voyageur'),
    text: ['Un filet de vapeur courait entre les rochers. En le suivant, <nom> déboucha sur une source chaude, nichée dans un creux de pierre, où une silhouette se prélassait déjà : <npc.nom>, <npc.look>, venu d’un autre pays, et qui ne portait pas son bandeau.', '« Il y a de la place pour deux, » dit-il. « Les sources n’appartiennent à aucun village. »'],
    ch: [{ l: 'Se joindre à lui', win: W('L’eau brûlante fit fondre la fatigue d’une semaine. Ils échangèrent des nouvelles de leurs pays sans parler de leurs missions, et se quittèrent sur un hochement de tête de vieux compagnons.', { hp: 25, fat: -30, stress: -15, rel: 12, time: 2 }) },
      { l: 'Rester sur ses gardes', st: 'perception', dc: 11, win: W('<nom> remarqua le kunai posé sous la serviette, à portée de main. L’inconnu surprit son regard et sourit : « Moi aussi, j’ai appris à ne pas me fier aux sources chaudes. » Ils se détendirent à demi.', { xp: 6, fat: -15, hp: 10, rel: 6 }), fail: W('<nom> se tint si raide que la détente n’eut pas lieu. L’inconnu haussa les épaules et partit seul.', { xp: 1 }) },
      { l: 'Profiter de l’occasion pour glaner des informations', st: 'esprit', dc: 12, win: W('Un mot, une hésitation, une phrase de trop : <nom> repartit avec une idée précise de l’état des forces d’un pays voisin. On apprend beaucoup en se baignant.', { xp: 10, codex: 'chrono' }), fail: W('L’inconnu devina l’intention et resta muet comme une carpe.', { xp: 2 }) }] });

  EV.add({ id: 'w_sanctuaire', trig: ['arrive', 'explore'], cond: wild,
    text: ['Entre les racines, un petit sanctuaire de pierre se dressait, à moitié mangé par la mousse. Sur l’autel, un rouleau de papier jauni reposait sous une pierre plate, retenu par un sceau d’un genre que <nom> reconnaissait vaguement.'],
    ch: [{ l: 'Déchiffrer le sceau avant d’y toucher', st: 'esprit', dc: 12, win: W('Le sceau cédait à qui comprenait sa logique. <nom> le défit avec patience, ligne après ligne, et le rouleau se déroula : des notes d’un ninja oublié, techniques à l’appui.', { xp: 12, scroll: 1 }), fail: W('Le sceau réagit : une détonation sèche, un éclair, et une brûlure à la main. Le rouleau resta intact, et hors de portée.', { hp: -12, stress: 4 }) },
      { l: 'Prendre le rouleau et courir', st: 'vitesse', dc: 13, win: W('Une main, un bond, et <nom> était déjà loin. Le sceau claqua trop tard. Le rouleau contenait, par chance, quelque chose d’utile.', { xp: 8, scroll: 1 }), fail: W('Le sceau explosa à retardement, pile derrière les talons de <nom>. Le rouleau était en cendres.', { hp: -15 }) },
      { l: 'Laisser une offrande et s’incliner', win: W('<nom> déposa une pièce et s’inclina devant l’autel, comme on le fait pour les lieux qui ne vous appartiennent pas. Le vent sembla se calmer un instant. Rien d’autre ne se passa.', { xp: 4, stress: -5 }) }] });

  EV.add({ id: 'w_champ', trig: ['arrive', 'explore'], cond: wild,
    text: ['La terre, ici, était étrangement douce, comme remuée. Des fers de lance affleuraient, des kunai rongés de rouille, un bout de bandeau accroché à un buisson. Un ancien champ de bataille que personne n’avait pris la peine de nommer.'],
    ch: [{ l: 'Fouiller prudemment', st: 'perception', dc: 10, win: W('<nom> trouva de quoi remplir la poche : des kunai encore bons, un petit sac de pièces, une lettre jamais envoyée. <nom> la lut, puis la glissa dans son carnet, sans savoir pourquoi.', { xp: 7, ryo: 50, item: { kunai: 2 }, codex: 'chrono' }), fail: W('La fouille ne donna rien d’autre qu’un mal de dos et la sensation d’être observé.', { xp: 1, stress: 2 }) },
      { l: 'Prier pour les morts', win: W('<nom> resta un long moment immobile, la tête baissée. Il n’y eut ni signe ni réponse, mais l’impression étrange d’un poids qui se levait.', { stress: -8, xp: 3 }) },
      { l: 'Chercher des traces de ce qui s’est passé ici', st: 'esprit', dc: 13, win: W('Les angles des tombes, la forme des cratères, la place des corps : <nom> reconstitua la bataille presque pas à pas. Un détail clochait : l’ordre de retraite n’avait jamais été donné. On avait laissé ces hommes mourir.', { xp: 12, codex: 'chrono' }), fail: W('Trop de traces effacées par le temps. <nom> n’en tira qu’une rêverie sombre.', { xp: 2 }) }] });

  EV.add({ id: 'w_blesse', trig: ['arrive', 'explore'], cond: wild, setup: mk('voyageur'),
    text: ['Au pied d’un arbre, un homme respirait mal. <npc.nom>, <npc.look>, avait une jambe prise dans un piège à loup, et la peau grise de qui a perdu beaucoup de sang. À côté de lui, un sac de marchand éventré.', '« Aidez-moi… s’il vous plaît… »'],
    ch: [{ l: 'Le soigner', st: 'esprit', dc: 10, win: W('<nom> fit le garrot, ouvrit le piège, nettoya, pansa. <npc.nom> reprit couleur peu à peu. En partant, il glissa un petit sac de pièces dans la main de <nom>. « Je ne l’oublierai pas. »', { xp: 10, ryo: 90, rel: 20, item: { bandage: -1 } }), fail: W('<nom> fit de son mieux, mais la blessure était mauvaise. <npc.nom> fut emmené vers le village le plus proche, vivant, mais à peine.', { xp: 4, stress: 4 }) },
      { l: 'Vérifier d’abord que ce n’est pas un piège', st: 'perception', dc: 12, win: W('Un détail clochait : le sang était trop frais, les traces trop nettes. En se retournant, <nom> aperçut, tapi derrière un rocher, un second homme, arc tendu. Il suffisait de lui montrer qu’il était repéré.', { xp: 10 }, { combat: { kind: 'bandit', lvl: 2 } }), fail: W('<nom> n’y vit rien d’anormal et se pencha. Quand la lame frôla sa gorge, il était trop tard pour s’en apercevoir. On le dépouilla sans trop de violence.', { ryo: -80, hp: -10 }) },
      { l: 'Passer son chemin', win: W('<nom> continua. Une voix faible le suivit un moment, puis se perdit dans le vent.', { stress: 6 }) }] });

  EV.add({ id: 'w_patrouille', trig: ['arrive', 'explore'], cond: (S) => wild(S), setup: mkFar('ninja', { traits: ['discipliné', 'prudent'] }),
    text: ['Une patrouille de ninjas se dressa sur le sentier. Leur bandeau n’était pas celui de <village>. <npc.nom>, <npc.look>, leva la main : « Halte. Qui êtes-vous, et que faites-vous si près de nos frontières ? »'],
    ch: [{ l: 'Dire la vérité et montrer son bandeau', st: 'charisme', dc: 10, win: W('<npc.nom> examina le bandeau, hocha la tête, et les laissa passer. « Les routes sont longues. Ne traînez pas. »', { xp: 6, pol: { v: 'far', d: 1 } }), fail: W('<npc.nom> fronça les sourcils : ils n’aimaient pas les ninjas étrangers dans leurs plaines. Une fouille humiliante suivit.', { stress: 4, ryo: -30, pol: { v: 'far', d: -1 } }) },
      { l: 'Se faire passer pour un voyageur ordinaire', st: 'charisme', dc: 13, win: W('Le sourire, la voix douce, un mensonge dit sans trembler. La patrouille se détendit, plaisanta même, et s’éloigna.', { xp: 8 }), fail: W('Le mensonge ne tint pas. On saisit <nom> par le bras, on lui prit tout ce qu’il avait de précieux, et on le raccompagna à la frontière à coups de coude.', { ryo: -50, stress: 6, pol: { v: 'far', d: -3 } }) },
      { l: 'Disparaître dans les bois', st: 'vitesse', dc: 13, win: W('<nom> bondit, plongea dans la végétation, et s’y fondit. Les patrouilleurs jurèrent, firent un tour, puis abandonnèrent.', { xp: 7 }), fail: W('Un kunai se ficha dans le tronc, à un doigt de l’oreille de <nom>. « Pas un geste. » La suite fut humiliante.', { hp: -8, ryo: -40, pol: { v: 'far', d: -2 } }) }] });

  EV.add({ id: 'w_bete', trig: ['arrive', 'explore', 'camp'], w: 1.5, cond: wild,
    text: ['Un grondement bas, juste derrière. <nom> se figea. Entre deux troncs, des yeux jaunes se tenaient à hauteur d’homme : un animal, énorme, qui n’avait peut-être jamais vu de ninja et ne comptait pas fuir.'],
    ch: [{ l: 'Le combattre', win: W('<nom> prit la garde. La bête chargea.', {}, { combat: { kind: 'bete', beast: true, lvl: 0, delta: 0 } }) },
      { l: 'Reculer lentement, sans croiser son regard', st: 'volonte', dc: 11, win: W('<nom> recula pas à pas, le souffle court, sans jamais tourner le dos. La bête resta sur place, curieuse, puis s’en retourna à ses affaires.', { xp: 7 }), fail: W('Un faux pas, un craquement. La bête chargea.', {}, { combat: { kind: 'bete', beast: true, lvl: 0 } }) },
      { l: 'Lui lancer de la nourriture', win: W('<nom> jeta une ration. La bête la renifla, la saisit, et s’éloigna avec une dignité de bête blessée dans son orgueil.', { xp: 3, item: { onigiri: -1 } }) }] });

  EV.add({ id: 'w_ermite', trig: ['explore'], cond: (S) => wild(S) && S.pc.rankIdx >= 1, setup: mk('ancien', { clan: 'aucun', age: 70 }),
    text: ['Devant une hutte au toit moussu, un vieillard fendait du bois d’un coup sec, sans effort, avec une précision inquiétante. <npc.nom>, <npc.look>, leva le nez : « Un ninja. Ça faisait longtemps. Tu veux apprendre, ou tu veux juste me regarder travailler ? »'],
    ch: [{ l: 'Lui demander une leçon', st: 'volonte', dc: 11, win: W('Le vieil homme ne dit presque rien. Il ne montra qu’un geste, un seul, répété cent fois. À la fin de la journée, <nom> comprenait son propre corps un peu mieux qu’avant.', { xp: 16, stat: { controle: 1 }, fat: 20, time: 5 }), fail: W('« Pas assez de patience, » trancha-t-il. « Reviens quand tu sauras attendre. »', { xp: 3 }) },
      { l: 'Couper du bois avec lui', st: 'endurance', dc: 10, win: W('Jusqu’au soir, <nom> fendit des bûches. Le vieux sourit à peine. « Tu as quelque chose. Prends ça. » Il lui tendit un petit rouleau couvert de notes serrées.', { xp: 12, scroll: 1, fat: 15, time: 5 }), fail: W('<nom> abandonna avant la tombée du jour, les mains en sang. Le vieil homme haussa les épaules sans le juger.', { xp: 4, fat: 20, hp: -4 }) },
      { l: 'Le saluer et repartir', win: W('<nom> s’inclina et repartit. Derrière lui, un coup de hache fendit le silence, parfait.', { xp: 1 }) }] });

  EV.add({ id: 'w_caravane', trig: ['arrive', 'explore'], cond: wild, setup: mk('marchand'),
    text: ['Une caravane s’était arrêtée au bord de la route : quatre chariots, des gardes fatigués, et un marchand, <npc.nom>, <npc.look>, qui s’épongeait le front. « Un ninja ! Quel bonheur ! Je cherche une escorte jusqu’au prochain relais ; ce n’est pas loin, mais les routes sont ce qu’elles sont. »'],
    ch: [{ l: 'Accepter l’escorte', st: 'perception', dc: 11, win: W('Le trajet fut long mais sans incident, hormis un guetteur que <nom> repéra à temps, et qui renonça en voyant son bandeau. Le marchand paya sans chicaner.', { xp: 12, ryo: 180, rel: 12, time: 4 }), fail: W('Une embuscade, à mi-chemin. <nom> la repoussa, mais pas sans y laisser du sang ; le marchand paya en grommelant.', { xp: 9, ryo: 120, hp: -12, time: 4 }) },
      { l: 'Marchander ce qu’il transporte', st: 'charisme', dc: 11, win: W('Après une longue négociation, <nom> repartit avec de bons articles à moitié prix.', { xp: 4, item: { bandage: 2, onguent: 1 } }), fail: W('Le marchand ne céda pas d’un ryō ; il ne fut pas insulté pour autant.', { xp: 2 }) },
      { l: 'Refuser', win: W('<nom> déclina, et le marchand se débrouilla avec ses gardes fatigués.', {}) }] });

  EV.add({ id: 'w_cadavre', trig: ['arrive', 'explore'], cond: (S) => wild(S) && S.pc.rankIdx >= 1,
    text: ['Dans un fossé, un corps. Un ninja, d’après le bandeau, mort depuis quelques jours à peine. Sa main crispée serrait encore un petit sachet de toile cirée. Pas de traces de lutte. Pas de blessure visible, sinon une fine ligne rouge à la nuque.'],
    ch: [{ l: 'Fouiller le corps', st: 'perception', dc: 11, win: W('Dans le sachet, un message codé et un sceau de messager. <nom> déchiffra ce qu’il put : un ordre de rassemblement, discret, adressé à quelqu’un qui ne devait pas être nommé. Une rumeur de plus pour nourrir la prochaine mission.', { xp: 12, ryo: 40, flag: { message_secret: 1 }, pol: { v: 'any', d: -2 } }), fail: W('Rien à tirer du cadavre, sinon une froide leçon : certaines morts ne laissent pas de preuves.', { xp: 2, stress: 3 }) },
      { l: 'Lui offrir une sépulture', win: W('<nom> creusa, à mains nues, la terre humide. Il posa un cairn, simple, sans nom. C’était peu, c’était déjà ça.', { xp: 4, stress: -4, fat: 8, time: 1 }) },
      { l: 'Prévenir son village', win: W('<nom> nota l’endroit, le nom sur le bandeau, et fit passer l’information à un relais. Quelqu’un, quelque part, apprendrait la mort d’un des siens plus tôt que prévu.', { xp: 6, rep: { any: 1 } }) }] });

  EV.add({ id: 'w_marchand_noir', trig: ['explore'], cond: (S) => wild(S) && S.pc.ryo >= 250 && S.pc.rankIdx >= 1, setup: mkFar('marchand', { traits: ['calculateur', 'taciturne'] }),
    text: ['Un homme encapuchonné attendait au fond d’une clairière, assis sur une caisse. <npc.nom>, <npc.look>, tira de sa manche un parchemin enroulé. « Pas de bandeau, pas de nom, pas de questions. J’ai ce que vous cherchez, et je ne le vendrai qu’une fois. »'],
    ch: [{ l: 'Acheter le parchemin (250 ryō)', cost: 250, cond: (S) => S.pc.ryo >= 250, win: W('Quelques pièces glissèrent d’une main à l’autre. Le marchand disparut avant que <nom> ait fini de dérouler le rouleau. Dedans, une technique, précise, calquée sur le style d’un maître qui n’avait jamais accepté d’élève.', { xp: 10, scroll: 1 }) },
      { l: 'Marchander', st: 'charisme', dc: 13, cost: 150, cond: (S) => S.pc.ryo >= 150, win: W('Après de longues palabres, le prix tomba à un chiffre raisonnable. Le parchemin valait presque son poids en chakra.', { xp: 12, scroll: 1 }), fail: W('L’homme ne céda rien et partit sans un mot.', { xp: 2 }) },
      { l: 'Refuser net', win: W('<nom> secoua la tête. L’homme haussa une épaule et disparut entre les arbres.', {}) }] });

  EV.add({ id: 'w_duel_clan', trig: ['explore', 'arrive'], cond: (S) => wild(S) && S.pc.rankIdx >= 2, setup: mkFar('ninja', { traits: ['fier', 'ambitieux'] }),
    text: ['« Tu portes le nom d’un grand clan, » lança <npc.nom>, <npc.look>, en sortant de l’ombre. Il ne portait pas l’insigne de <village>. « Je voulais voir ce que vaut la réputation, loin des murs de ton village. Un duel. Pas à mort. »'],
    ch: [{ l: 'Relever le défi', win: W('<nom> inclina la tête. Le sol parut se refermer autour d’eux.', {}, { combat: { kind: 'rival', lvl: 0, delta: 1, spar: true } }) },
      { l: 'Décliner avec élégance', st: 'charisme', dc: 11, win: W('« Je n’ai rien à prouver à qui je ne connais pas. » L’autre hésita, puis rit : « Alors à une autre occasion. »', { xp: 5 }), fail: W('Il prit cela pour de la lâcheté et cracha à ses pieds. Le sentier fut long, ensuite.', { stress: 4 }) }] });

  EV.add({ id: 'w_tempete', trig: ['arrive', 'explore', 'camp'], w: 1.2, cond: wild,
    text: ['Le ciel noircit d’un coup. Quelques gouttes d’abord, puis un mur d’eau, puis la foudre qui frappait à moins d’une portée de kunai. <nom> n’avait qu’une idée : trouver un abri, vite.'],
    ch: [{ l: 'Courir jusqu’à la grotte la plus proche', st: 'vitesse', dc: 10, win: W('<nom> plongea dans une cavité sèche, tout juste à temps. Quand l’orage fut passé, la forêt fumait doucement.', { xp: 5, stress: -2, time: 2 }), fail: W('Un éclair frappa un arbre tout près. <nom> fut projeté<e> au sol, étourdi<e>, trempé<e>, mais entier<e>.', { hp: -8, fat: 12, time: 2 }) },
      { l: 'Se faire un abri avec ce qu’on trouve', st: 'esprit', dc: 11, win: W('Des branches, un rocher, un parchemin de sceau étanche : <nom> improvisa un toit. L’orage passa sans parvenir à l’entamer.', { xp: 8, time: 2 }), fail: W('L’abri s’effondra en plein milieu de l’averse. La nuit fut longue, froide et humide.', { fat: 15, hp: -4, time: 3 }) },
      { l: 'Affronter la pluie en continuant à marcher', st: 'endurance', dc: 12, win: W('<nom> serra les dents et continua. L’orage mourut quelque part au loin, et le chemin, derrière lui, avait pris des airs de victoire.', { xp: 7, fat: 12 }), fail: W('Le froid mordit les os. <nom> finit par se rendre et attendre, grelottant.', { hp: -10, fat: 18, time: 2 }) }] });

  EV.add({ id: 'w_ombre', trig: ['explore', 'arrive'], cond: (S) => wild(S) && S.pc.rankIdx >= 2,
    text: ['Depuis une demi-heure, <nom> avait l’impression qu’une silhouette suivait ses pas, toujours à la même distance. Quand il s’arrêtait, elle s’arrêtait. Quand il se retournait, il n’y avait que des arbres.'],
    ch: [{ l: 'Tendre un piège et l’attendre', st: 'esprit', dc: 12, win: W('<nom> laissa un faux campement, se cacha, et attendit. L’espion tomba dans le piège, un jeune ninja visiblement envoyé pour observer. Interrogé, il lâcha un nom, puis une direction.', { xp: 14, codex: 'chrono', pol: { v: 'any', d: -1 } }), fail: W('Le piège tomba à plat. L’ombre avait disparu, et <nom> passa la nuit à sursauter.', { fat: 10, stress: 3 }) },
      { l: 'Faire demi-tour et la prendre de vitesse', st: 'vitesse', dc: 13, win: W('Un bond, un contournement, et <nom> se retrouva derrière la silhouette. L’inconnue leva les mains : une messagère qui s’était trompée de cible.', { xp: 8, rel: 6 }), fail: W('<nom> courut pour rien. L’ombre était déjà ailleurs.', { fat: 8 }) },
      { l: 'L’ignorer', win: W('<nom> continua à marcher. Au bout d’un moment, la sensation disparut, ou lassa.', { stress: 2 }) }] });

  EV.add({ id: 'w_jin_chasse', trig: ['explore', 'camp'], w: 1.5, cond: (S) => wild(S) && S.pc.jin && S.pc.rankIdx >= 2,
    text: ['Au crépuscule, <nom> sentit <bijuu> s’agiter. Au même instant, trois silhouettes en manteaux sombres surgirent des arbres, immobiles, impassibles. L’un d’eux parla, calmement, comme on lit une liste : « Nous cherchons un porteur. Il paraît que la route de ce soir mène droit à lui. »'],
    ch: [{ l: 'Nier, jouer l’innocent', st: 'charisme', dc: 14, win: W('<nom> inventa un nom, une histoire, une direction. Les silhouettes échangèrent un regard, puis s’éloignèrent. <bijuu> grogna dans le fond de <nom> : « Bien joué, petit. »', { xp: 15, jin: { bond: 2 } }), fail: W('L’un des hommes éclata d’un rire sec : « Tu mens très mal. »', {}, { combat: { kind: 'nuke', lvl: 2, delta: 1 } }) },
      { l: 'Fuir à travers bois', st: 'vitesse', dc: 14, win: W('<nom> plongea dans la nuit, dispersa ses traces, et courut jusqu’à ce que ses poumons brûlent. Quand il s’arrêta, personne ne le suivait.', { xp: 12, fat: 20 }), fail: W('Les silhouettes étaient plus rapides. Un cercle se referma autour de <nom>.', {}, { combat: { kind: 'nuke', lvl: 2, delta: 1 } }) },
      { l: 'Les affronter', win: W('<nom> serra les poings. Au fond de lui, <bijuu> jubila.', { jin: { rage: 10 } }, { combat: { kind: 'nuke', lvl: 2, delta: 2 } }) }] });

  EV.add({ id: 'w_grotte', trig: ['explore'], cond: (S) => wild(S) && S.pc.rankIdx >= 3,
    text: ['Au fond d’un ravin, une grotte s’ouvrait, fermée par une porte de pierre couverte de sceaux concentriques. Un ancien dojo, ou une prison. Dans les deux cas, quelqu’un avait voulu que rien n’en sorte, ou n’y entre.'],
    ch: [{ l: 'Défaire les sceaux un à un', st: 'controle', dc: 14, win: W('Chaque sceau se défit avec un soupir de poussière. Au fond, une salle d’entraînement intacte, des mannequins, des stèles : l’héritage d’un maître qui avait voulu choisir son successeur.', { xp: 25, stat: { controle: 1 }, scroll: 1, time: 4 }), fail: W('Le dernier sceau se retourna contre <nom>, un choc glacé qui arracha un cri. La porte resta close.', { hp: -18, fat: 15, time: 3 }) },
      { l: 'Faire exploser la porte', st: 'force', dc: 15, win: W('La porte céda dans un fracas qui fit trembler les parois. Derrière, des stèles et des mannequins. <nom> avait fait du bruit, mais aussi une trouvaille.', { xp: 18, scroll: 1 }), fail: W('La porte tint. Le contrecoup vint de l’intérieur et jeta <nom> contre la paroi.', { hp: -20, fat: 10 }) },
      { l: 'Marquer le lieu et repartir', win: W('<nom> nota l’endroit sur sa carte. Une trouvaille pour plus tard, peut-être.', { xp: 3, codex: 'chrono' }) }] });

  EV.add({ id: 'w_enfants', trig: ['arrive', 'explore'], cond: wild, setup: mk('enfant'),
    text: ['Un petit feu de camp brillait entre les arbres. Autour, quatre enfants, serrés les uns contre les autres. <npc.nom>, <npc.look>, le plus âgé, se leva en voyant <nom> : « On ne fait rien de mal. On cherche juste un endroit où dormir. »'],
    ch: [{ l: 'Leur donner à manger', win: W('<nom> partagea ses rations. Les enfants mangèrent en silence, avec cette hâte inquiète de ceux qui ne savent pas quand viendra le prochain repas. Le plus âgé murmura un merci.', { xp: 6, rel: 18, item: { onigiri: -1 }, stress: -4 }) },
      { l: 'Les conduire jusqu’au village le plus proche', st: 'charisme', dc: 10, win: W('Il fallut persuader, rassurer, porter le plus petit. Mais à l’aube, les enfants étaient confiés à une maison d’accueil. <npc.nom> se retourna une fois, avec un sourire timide.', { xp: 12, rel: 22, time: 5, rep: { any: 2 } }), fail: W('Les enfants refusèrent de bouger. « On ne retournera pas là-bas. » <nom> n’insista pas, et laissa de quoi tenir quelques jours.', { xp: 4, ryo: -40, stress: 3 }) },
      { l: 'Passer son chemin', win: W('<nom> les laissa à leur feu. Il avait des ordres, des obligations. Ça n’empêcha pas la culpabilité de le suivre.', { stress: 6 }) }] });

  /* ---------- Rencontres du bivouac ---------- */
  EV.add({ id: 'w_camp_etoiles', trig: ['camp'], w: 2, cond: wild,
    text: ['La nuit était claire. Étendu près du feu, <nom> regardait les étoiles dessiner leurs constellations lentes. Dans ce silence, on pensait à tout ce qu’on laissait derrière soi.'],
    ch: [{ l: 'Réfléchir à son chemin', st: 'volonte', dc: 8, win: W('Peu à peu, une certitude simple s’imposa : <nom> savait ce qu’il voulait devenir, et pourquoi. Le sommeil vint ensuite, léger.', { xp: 8, stress: -12, hp: 8 }), fail: W('Les pensées tournèrent en rond, ramenant le passé. <nom> s’endormit tard.', { stress: 3 }) },
      { l: 'S’entraîner à la lueur du feu', st: 'endurance', dc: 9, win: W('Quelques katas lents, à contre-flammes. Rien de spectaculaire, mais le geste s’affinait.', { xp: 10, fat: 10 }), fail: W('Le corps refusa de suivre : trop de fatigue. <nom> abandonna.', { xp: 3 }) },
      { l: 'Dormir', win: W('<nom> ferma les yeux sans façons.', { hp: 12, fat: -10 }) }] });
  EV.add({ id: 'w_camp_embuscade', trig: ['camp'], w: 1.4, cond: wild,
    text: ['Au milieu de la nuit, une brindille craqua. Puis une autre. Le feu avait baissé, et dans l’obscurité, quelqu’un respirait trop près.'],
    ch: [{ l: 'Faire semblant de dormir, puis frapper', st: 'vitesse', dc: 12, win: W('<nom> attendit, immobile, jusqu’au dernier battement. Quand la lame s’abattit, il n’y avait plus personne sous la couverture. Le voleur sortit de la nuit en hurlant, désarmé.', { xp: 12, ryo: 30 }), fail: W('Le voleur fut plus rapide : une entaille, des cris, et il fallut se battre.', {}, { combat: { kind: 'bandit', lvl: 2 } }) },
      { l: 'Se lever et appeler', st: 'volonte', dc: 11, win: W('Une voix ferme, un kunai brandi : l’ombre fila, sans demander son reste.', { xp: 6 }), fail: W('L’ombre se jeta sur <nom>. Un combat confus, dans le noir.', {}, { combat: { kind: 'bandit', lvl: 2 } }) }] });

  /* ---------- Actions de lieu sauvage ---------- */
  const oldPA = E.placeAction;
  E.placeAction = function (S, a) {
    if (a === 'camp') return { id: 'camp', label: '⛺ Établir un bivouac pour la nuit', a: { t: 'w_camp' }, hint: 'Repos incertain, mais gratuit.' };
    if (a === 'hunt') return { id: 'hunt', label: '🏹 Chasser pour se nourrir', a: { t: 'w_hunt' }, hint: 'Rations contre fatigue.' };
    if (a === 'wilder') return { id: 'wilder', label: '🧭 S’enfoncer plus loin dans les terres', a: { t: 'w_deeper' }, hint: 'Rencontres, mais aussi dangers.' };
    return oldPA(S, a);
  };
})();
