/* Atlas GM FR — L'Auteur : générateur de texte narratif et de dialogues (sans IA).
   Banques de fragments pondérés + grammaire + mémoire de la partie + entraînement (👍/👎). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const B = A.bank;

  /* ---------- Aides temps / lieux ---------- */
  A.timeKey = (h) => (h >= 5 && h < 8 ? 'aube' : h >= 8 && h < 12 ? 'matin' : h >= 12 && h < 14 ? 'midi' : h >= 14 && h < 18 ? 'apres' : h >= 18 && h < 21 ? 'soir' : 'nuit');
  A.TIME_LABEL = { aube: 'Aube', matin: 'Matin', midi: 'Midi', apres: 'Après-midi', soir: 'Soir', nuit: 'Nuit' };
  A.isNight = (h) => h < 5 || h >= 21;
  A.season = (day) => A.SAISONS[Math.floor(((day - 1) % 360) / 90) % 4];
  A.placeOf = function (v, id) {
    const a = (A.PLACES[v] || []).find((p) => p[0] === id) || (A.PLACES[v] || [])[0];
    return { id: a[0], nom: a[1], type: a[2], tags: a[3], desc: [a[4], a[5]], village: v };
  };
  A.placesOf = (v) => (A.PLACES[v] || []).map((a) => ({ id: a[0], nom: a[1], type: a[2], tags: a[3], desc: [a[4], a[5]], village: v }));
  A.rollWeather = function (v) {
    const m = A.VILLAGES[v].meteo; const keys = Object.keys(m); let tot = 0; keys.forEach((k) => (tot += m[k]));
    let r = A.rng() * tot; for (const k of keys) { r -= m[k]; if (r <= 0) return k; } return keys[0];
  };
  A.WEATHER_LABEL = { clair: 'Dégagé', couvert: 'Couvert', pluie: 'Pluie', brume: 'Brume', vent: 'Vent', orage: 'Orage', sable: 'Tempête de sable', neige: 'Neige' };
  /* Article défini devant un nom de lieu : « le Marché aux Brumes », « la Tour du Mizukage », « l’Académie », « les Canaux ». */
  const FEM = 'academie archives arene chapelle dock_ dunes_ foret fosse forges galerie galeries grotte maison place rue salle serre serres tour terrasse terrasses papeterie oasis_ carrieres laboratoires_ ateliers_ egouts_ caravanserail_ residence cite mer vallee route plaine passe digue mine carriere chute ile falaise racines'.split(' ');
  const PLUR = 'archives dunes forges galeries ateliers carrieres laboratoires serres terrasses egouts canaux falaises plaines racines ponts tunnels rizieres'.split(' ');
  A.leLieu = (nom) => {
    nom = nom.replace(/\s+—\s+.*$/, '');
    if (/^(le|la|les)\s|^l[’']/i.test(nom)) return nom.charAt(0).toLowerCase() + nom.slice(1);
    const w = A.deaccent(nom.split(/[ ’']/)[0]);
    if (PLUR.indexOf(w) >= 0) return 'les ' + nom;
    if (/^[aeiouyh]/.test(w)) return 'l’' + nom;
    return (FEM.indexOf(w) >= 0 ? 'la ' : 'le ') + nom;
  };
  A.ctx = function (S, extra) {
    const pc = S.pc, V = A.VILLAGES[S.loc.village], P = A.placeOf(S.loc.village, S.loc.place);
    const j = pc.jin ? A.BIJUU[pc.jin.id] : null;
    return Object.assign({}, A.gram(pc), {
      nom: pc.name, pc, village: V.court, villageNom: V.nom, pays: V.pays, lieu: P.nom, leLieu: A.leLieu(P.nom), kage: V.kage, Kage: V.kage,
      fat: pc.fatigue, hpPct: pc.hp / pc.hpMax, child: pc.age < 13, jin: !!j, bijuu: j ? j.nom : '', bijuuLong: j ? j.nomLong : '',
      night: A.isNight(S.world.hour), saison: A.season(S.world.day), disp: 0
    }, extra || {});
  };

  /* ---------- OUVERTURES (heure) ---------- */
  B('ouv.aube', ['L’aube étirait ses premières lueurs sur <village>, pâles et un peu incertaines.', 'Le jour peinait à se lever sur <village> ; déjà, des bruits montaient des rues.', 'À l’aube, <village> s’éveillait par morceaux : une porte, une toux, un seau que l’on remplit.', 'Les premières lueurs effleuraient <village>, et tout semblait encore suspendu.']);
  B('ouv.matin', ['Le matin avait pris possession de <village>, avec ses voix, ses pas pressés et ses odeurs de cuisine.', 'La matinée avançait sur <village> ; chacun semblait déjà en retard sur quelque chose.', 'Il était tôt encore, mais <village> battait déjà son plein.', 'La lumière du matin tombait, claire et franche, sur <village>.']);
  B('ouv.midi', ['Midi pesait sur <village>, et les ombres se rétractaient sous les pas.', 'À l’heure où le soleil est au plus haut, <village> ralentissait, comme repue.', 'Le milieu du jour avait fait taire une partie des bruits de <village>.']);
  B('ouv.apres', ['L’après-midi s’étirait sur <village>, lent, un peu paresseux.', 'La journée déclinait doucement sur <village>, et les ombres s’allongeaient.', 'Il était cette heure creuse de l’après-midi où <village> semble reprendre son souffle.']);
  B('ouv.soir', ['Le soir descendait sur <village>, allumant ici une lanterne, là une fenêtre.', 'Le jour tirait sa révérence ; <village> s’habillait de lumières basses.', 'Les ombres du soir gagnaient <village>, et avec elles un étrange apaisement.']);
  B('ouv.nuit', ['La nuit couvrait <village>, épaisse, avec ses bruits discrets et ses ombres qui bougent.', 'Dans la nuit, <village> ne dormait jamais tout à fait : on y entendait des pas, des murmures, des portes qui s’ouvrent à peine.', 'Il faisait nuit noire sur <village>, et les rares lanternes semblaient seules au monde.', 'Tard dans la nuit, <village> se réduisait à quelques sons : un chat, un volet, un souffle de vent.']);

  /* ---------- MÉTÉO (j = jour, n = nuit) ---------- */
  B('meteo.clair.j', ['Le ciel était dégagé, d’un bleu net.', 'Pas un nuage : la lumière tombait franche, presque dure.', 'Un grand ciel clair s’ouvrait au-dessus des toits.']);
  B('meteo.clair.n', ['Les étoiles piquaient un ciel sans nuage.', 'La lune éclairait tout d’une clarté d’argent.', 'Le ciel nocturne, limpide, semblait à portée de main.']);
  B('meteo.couvert.j', ['Un plafond de nuages gris pesait sur tout.', 'Le ciel couvert aplatissait les couleurs.', 'La lumière, filtrée par les nuages, avait quelque chose de fatigué.']);
  B('meteo.couvert.n', ['Pas une étoile : les nuages avaient tout avalé.', 'La nuit sans lune était d’un noir profond.', 'Les nuages bas faisaient de la nuit un couvercle.']);
  B('meteo.pluie.j', ['Une pluie fine tombait sans bruit, mouillant tout.', 'La pluie tambourinait sur les toits et dans les flaques.', 'Il pleuvait, d’une pluie régulière, presque apaisante.']);
  B('meteo.pluie.n', ['La pluie chantait dans l’obscurité, sur chaque toit.', 'Dans la nuit, la pluie faisait un grand bruit sourd, partout à la fois.', 'Une pluie froide tombait, qui rendait chaque lanterne floue.']);
  B('meteo.brume.j', ['Une brume épaisse noyait les contours, ne laissant que des ombres à demi dessinées.', 'La brume avait tout avalé : on ne voyait plus la rue au bout de la rue.', 'Dans la brume laiteuse, les sons arrivaient avant les formes.']);
  B('meteo.brume.n', ['La brume de nuit était dense, noire sur noire, trouée de lanternes floues.', 'Dans la nuit, une brume lourde étouffait les pas.', 'La brume nocturne donnait à chaque lampe un halo tremblant.']);
  B('meteo.vent.j', ['Le vent soufflait par rafales, tirant sur les vêtements.', 'Un vent vif balayait la rue en emportant poussière et feuilles.', 'Les rafales faisaient claquer les toiles et les volets.']);
  B('meteo.vent.n', ['Le vent hurlait dans les ruelles, faisant grincer les enseignes.', 'La nuit sifflait, traversée de rafales.']);
  B('meteo.orage.j', ['Le ciel était noir, et le tonnerre roulait au loin.', 'Un orage menaçait : l’air était lourd et électrique.', 'La foudre claquait par intermittence, découpant les toits en blanc.']);
  B('meteo.orage.n', ['L’orage grondait dans la nuit, chaque éclair figeant la rue en une photographie blanche.', 'Le tonnerre roulait et la pluie battait comme un tambour.']);
  B('meteo.sable.j', ['Le sable volait, cinglant, et la lumière prenait des teintes ocre.', 'Une tempête de sable levait un rideau jaune sur la ville.']);
  B('meteo.sable.n', ['Dans la nuit, le sable crépitait contre les murs comme une pluie sèche.']);
  B('meteo.neige.j', ['La neige tombait en gros flocons lents, étouffant les sons.', 'Un froid vif mordait les joues tandis que la neige tombait, régulière.', 'Tout était blanc : toits, rues, souffles.']);
  B('meteo.neige.n', ['La neige tombait dans la nuit, bleutée sous la lune.', 'Le froid était sec et coupant ; la neige faisait de la nuit un silence ouaté.']);

  /* ---------- SENSATIONS (par étiquette de lieu) ---------- */
  B('sens.brume', ['La brume avait un goût de sel et de métal.', 'Des silhouettes allaient et venaient au bord du visible, sans qu’on puisse les reconnaître.', 'Chaque son semblait venir de nulle part.', 'L’humidité collait aux vêtements.']);
  B('sens.eau', ['On entendait l’eau clapoter, tout près, discrète.', 'Une odeur d’eau croupie et de pierre mouillée flottait.', 'Le reflet de l’eau dansait sur les murs.', 'Quelque part, une goutte tombait avec une régularité de métronome.']);
  B('sens.foule', ['Des passants se croisaient, pressés, sans se regarder.', 'Les voix se mêlaient en un grand murmure confus.', 'Des enfants couraient entre les jambes des adultes.', 'On se bousculait, on s’excusait à peine.']);
  B('sens.marche', ['Les marchands criaient leurs prix, en rivalité constante.', 'L’odeur de friture, de poisson et de fruits trop mûrs se mêlait à celle de la foule.', 'Quelqu’un marchandait âprement à deux pas.', 'Un étal s’effondra presque, rattrapé de justesse.']);
  B('sens.pierre', ['La pierre était froide sous la main.', 'Les murs épais étouffaient les bruits du dehors.', 'Chaque pas résonnait un peu trop.', 'La pierre sentait la poussière et le temps.']);
  B('sens.sable', ['Le sable crissait sous les semelles.', 'Un grain de sable s’était glissé partout.', 'La chaleur montait du sol en vagues tremblantes.', 'Le vent apportait une poussière fine qui piquait les yeux.']);
  B('sens.foret', ['Les feuilles bruissaient, et quelque part un oiseau répondait à un autre.', 'L’air sentait la sève, la mousse, la terre humide.', 'La lumière filtrait en taches vertes entre les troncs.', 'Une branche craqua, plus loin, puis plus rien.']);
  B('sens.vent', ['Le vent sifflait dans les angles.', 'Une rafale fit claquer les vêtements.', 'L’air était vif, chargé de poussière et de froid.', 'Le vent apportait des bruits que l’on ne comprenait pas.']);
  B('sens.forge', ['Le marteau retombait sur l’enclume, régulier, sourd.', 'L’air sentait le fer chaud et la fumée.', 'Une gerbe d’étincelles jaillit, éteinte aussitôt.', 'La chaleur des fourneaux léchait le visage.']);
  B('sens.silence', ['Le silence avait ici une épaisseur presque palpable.', 'On n’entendait que sa propre respiration.', 'Rien ne bougeait, comme si le lieu retenait son souffle.', 'Un silence d’église pesait sur tout.']);
  B('sens.feu', ['Des braises rougeoyaient, quelque part, et leur chaleur sèche montait.', 'Une odeur de fumée flottait, âcre et tenace.', 'Le crépitement d’un foyer rythmait le silence.']);
  B('sens.abeilles', ['Un bourdonnement diffus accompagnait chaque geste.', 'Une abeille se posa sur une épaule, puis repartit, indifférente.', 'L’air était doux, lourd d’une odeur de miel et de cire.']);
  B('sens.poisson', ['Une odeur de poisson, de sel et de goudron saturait l’air.', 'Des filets pendaient, gouttant sur les pavés.', 'Les mouettes criaient, à la fois menace et promesse.']);
  B('sens.encens', ['L’encens montait en fines colonnes bleues.', 'Une odeur de bois brûlé et de résine flottait, très douce.', 'Une cloche sonnait, ou quelque chose qui y ressemblait.']);
  B('sens.sang', ['Une odeur de fer, ancienne, persistait dans la pierre.', 'Il y avait des taches que le temps n’avait pas lavées.', 'On sentait ici quelque chose d’ancien et de violent.']);
  B('sens.salle', ['Des pas résonnaient dans un couloir, quelque part.', 'L’air sentait l’encre, la cire et le papier.', 'Une porte claqua, plus loin, puis le calme revint.']);
  B('sens.bois', ['Le bois craquait doucement, comme s’il respirait.', 'Une odeur de cire et de bois chaud flottait.', 'Les lattes du sol grinçaient sous chaque pas.']);
  B('sens.insectes', ['Un bourdonnement très doux montait de partout.', 'De minuscules ailes frôlaient l’air, sans bruit.', 'Quelque chose frémit à la limite de l’ouïe : une multitude, patiente.']);

  /* ---------- Phrases de retour ---------- */
  B('retour', ['<nom> était déjà venu<e> ici : le lieu parut à la fois familier et un peu changé.', '<nom> retrouva <leLieu>, et avec lui quelques habitudes.', 'On était de retour à <leLieu>. Rien n’avait vraiment changé, et pourtant tout semblait un peu différent.', '<leLieu> n’avait plus rien d’étranger pour <nom>, mais il restait cette petite tension des lieux qui comptent.']);

  /* ---------- Pensées intérieures (conditionnelles) ---------- */
  B('inner', [
    { t: 'La fatigue pesait sur les épaules de <nom>, tenace comme une couverture mouillée.', if: (c) => c.fat > 60 },
    { t: '<nom> sentit ses paupières lourdes : il aurait fallu dormir, ou au moins s’asseoir.', if: (c) => c.fat > 70 },
    { t: 'Une douleur sourde rappela à <nom> les coups reçus, et qu’il fallait ménager le corps.', if: (c) => c.hpPct < 0.55 },
    { t: 'Les adultes paraissaient immenses, tout à coup, et le monde un peu trop grand.', if: (c) => c.child },
    { t: '<nom> se demanda ce que ferait un grand à sa place. Puis décida de faire autrement.', if: (c) => c.child },
    { t: 'Quelque chose remua au fond de <nom>, lent comme une marée : <bijuu> écoutait.', if: (c) => c.jin, w: 2 },
    { t: 'Le sceau tira un instant, comme un fil trop tendu. <nom> serra les dents et attendit que cela passe.', if: (c) => c.jin },
    { t: 'La nuit rendait chaque bruit plus lourd, chaque ombre plus longue.', if: (c) => c.night },
    { t: '<nom> avait l’impression que ce lieu se souvenait de lui.', if: () => true },
    { t: 'Un instant, <nom> eut la certitude d’être observé<e>. Rien ne bougea.', if: () => true },
    { t: 'Les pensées de <nom> dérivèrent un moment, puis revinrent à l’essentiel : avancer.', if: () => true }
  ]);

  /* ---------- Activités des PNJ (par rôle) ---------- */
  B('activite.marchand', ['<npc.nom>, <npc.look>, rangeait ses étals en grommelant.', '<npc.nom> comptait des pièces d’un air méfiant, <npc.look>.', '<npc.nom> vantait sa marchandise à voix haute, <npc.look>.']);
  B('activite.garde', ['<npc.nom>, un garde <npc.look>, surveillait les passants d’un œil blasé.', 'Un garde, <npc.nom>, montait la garde, <npc.look>.', '<npc.nom>, de faction, <npc.look>, ne perdait personne de vue.']);
  B('activite.instructeur', ['<npc.nom>, un instructeur <npc.look>, corrigeait un élève d’un mot sec.', '<npc.nom> parcourait la cour à grands pas, <npc.look>, un carnet à la main.']);
  B('activite.enfant', ['<npc.nom>, un enfant <npc.look>, jouait à lancer des cailloux.', '<npc.nom>, tout jeune, <npc.look>, observait <nom> avec un mélange de curiosité et de méfiance.']);
  B('activite.ninja', ['<npc.nom>, un shinobi <npc.look>, se tenait un peu à l’écart, un œil sur la rue.', 'Un ninja, <npc.nom>, <npc.look>, s’appuyait contre un mur, comme s’il attendait quelqu’un.', '<npc.nom>, <npc.look>, repassait silencieusement le fil d’une lame.']);
  B('activite.ancien', ['<npc.nom>, un vieil habitant <npc.look>, regardait passer le monde.', 'Un ancien, <npc.nom>, <npc.look>, parlait seul à mi-voix, ou peut-être aux murs.']);
  B('activite.artisan', ['<npc.nom>, un artisan <npc.look>, s’affairait sur une pièce à moitié finie.', '<npc.nom> polissait un objet, <npc.look>, sans lever les yeux.']);
  B('activite.moine', ['<npc.nom>, <npc.look>, murmurait une prière en égrenant un chapelet.', 'Un officiant, <npc.nom>, <npc.look>, balayait le seuil avec lenteur.']);
  B('activite.informateur', ['<npc.nom>, un colporteur <npc.look>, glissait un mot à un passant, puis un autre.', '<npc.nom>, <npc.look>, semblait écouter tout le monde et ne rien dire.']);
  B('activite.medecin', ['<npc.nom>, <npc.look>, rédigeait une ordonnance avec soin.', 'Un médecin, <npc.nom>, <npc.look>, rangeait des fioles.']);
  B('activite.noble', ['<npc.nom>, un notable <npc.look>, passait sans regarder personne.', '<npc.nom>, <npc.look>, parlait doucement à un secrétaire, comme si le monde pouvait attendre.']);
  B('activite.voyageur', ['<npc.nom>, un voyageur <npc.look>, étudiait une carte froissée.', '<npc.nom>, <npc.look>, venait visiblement d’arriver, la poussière de la route encore sur lui.']);
  B('activite.eleve', ['<npc.nom>, un jeune élève <npc.look>, répétait des mudras en silence.', '<npc.nom>, <npc.look>, s’essayait à un geste que personne ne regardait.']);

  /* ---------- Manières de parler (par trait) ---------- */
  const mtr = { prudent: ['<npc.nom> jeta un regard autour de lui avant de répondre', '<npc.nom> pesa visiblement chaque mot', '<npc.nom> baissa un peu la voix'],
    impulsif: ['<npc.nom> répondit sans attendre', '<npc.nom> se pencha en avant, déjà impatient', '<npc.nom> coupa presque la parole'],
    loyal: ['<npc.nom> posa une main sur son cœur, comme par habitude', '<npc.nom> parla avec une gravité tranquille', '<npc.nom> redressa les épaules'],
    ambitieux: ['<npc.nom> sourit, calculant', '<npc.nom> mesura <nom> du regard, évaluant ce qu’il pouvait en tirer', '<npc.nom> parla comme quelqu’un qui compte monter'],
    'rêveur': ['<npc.nom> mit un instant à revenir sur terre', '<npc.nom> regarda quelque chose de très loin avant de répondre', '<npc.nom> sourit à moitié, comme à une pensée'],
    sceptique: ['<npc.nom> haussa un sourcil', '<npc.nom> eut un petit rire sec', '<npc.nom> croisa les bras, peu convaincu'],
    fier: ['<npc.nom> releva le menton', '<npc.nom> parla comme on rend un verdict', '<npc.nom> ne baissa pas les yeux'],
    doux: ['<npc.nom> sourit avec chaleur', '<npc.nom> parla doucement, presque en s’excusant', '<npc.nom> inclina un peu la tête'],
    rancunier: ['<npc.nom> serra la mâchoire', '<npc.nom> parla d’une voix égale, trop égale', '<npc.nom> eut un regard qui n’oubliait rien'],
    curieux: ['<npc.nom> s’approcha, les yeux brillants', '<npc.nom> inclina la tête comme un oiseau', '<npc.nom> posa trois questions avant de répondre à une'],
    taciturne: ['<npc.nom> mit longtemps à répondre', '<npc.nom> haussa les épaules, puis parla enfin', '<npc.nom> ne dit d’abord rien'],
    blagueur: ['<npc.nom> eut un grand sourire', '<npc.nom> fit un clin d’œil', '<npc.nom> rit, comme si tout cela n’était qu’un jeu'],
    'discipliné': ['<npc.nom> se tint droit, les mains dans le dos', '<npc.nom> répondit avec une précision d’horloger', '<npc.nom> parla comme on lit un règlement'],
    cruel: ['<npc.nom> eut un sourire sans chaleur', '<npc.nom> prit son temps, savourant l’attente', '<npc.nom> parla d’un ton presque tendre, ce qui était pire'],
    compatissant: ['<npc.nom> adoucit son regard', '<npc.nom> posa un instant la main sur l’épaule de <nom>', '<npc.nom> parla avec une douceur sincère'],
    calculateur: ['<npc.nom> fit un petit calcul mental, visiblement', '<npc.nom> sourit poliment, sans rien donner', '<npc.nom> choisit ses mots comme on choisit des cartes'] };
  for (const k in mtr) B('maniere.' + k, mtr[k]);

  /* ---------- DIALOGUES ---------- */
  B('dial.salut', [
    { t: 'Tu cherches quelque chose, ou tu te promènes seulement ?', if: (c) => c.disp < 30 },
    { t: 'Tiens, un visage connu. Comment ça va, <nom> ?', if: (c) => c.disp >= 30 },
    { t: 'Ah, te voilà ! Je commençais à me demander où tu étais passé.', if: (c) => c.disp >= 50 },
    { t: 'Qu’est-ce que tu veux ? Fais vite.', if: (c) => c.disp < -20 },
    { t: 'Ne reste pas là à me regarder comme ça.', if: (c) => c.disp < -20 },
    { t: 'Bonjour. Je ne crois pas qu’on se soit déjà parlé.', if: (c) => c.disp >= -20 && c.disp < 30 && !c.known },
    { t: 'Encore toi. Au moins, tu sais où me trouver.', if: (c) => c.disp >= -20 && c.disp < 30 && c.known },
    { t: 'Tu es perdu, petit ? Ce n’est pas un endroit pour un enfant.', if: (c) => c.child && c.disp < 40 },
    { t: 'Quel âge as-tu, déjà ? Les gamins d’aujourd’hui grandissent trop vite.', if: (c) => c.child }
  ]);
  B('dial.adieu', ['Fais attention à toi.', 'On se reverra, sans doute.', 'Va, et ne traîne pas trop.', 'Bonne route.', { t: 'Reviens me voir quand tu auras du nouveau.', if: (c) => c.disp > 30 }, { t: 'Allez, file. Et ne me dérange plus.', if: (c) => c.disp < -20 }]);
  B('dial.defaut', ['Je ne suis pas sûr de te suivre, mais soit.', 'Hmm. Dit comme ça…', 'Il y a des questions auxquelles on ne répond pas tout de suite.', 'Intéressant. Continue.', 'Je vais y réfléchir.', { t: 'Tu parles bien pour ton âge.', if: (c) => c.child }]);
  B('dial.insulte', [
    { t: 'Répète ça pour voir.', if: (c) => c.disp < 40 }, { t: 'Tu ferais mieux de surveiller ta langue.', if: () => true },
    { t: 'Ce n’est pas très malin de dire ça à quelqu’un comme moi.', if: (c) => c.rank >= 2 }, { t: 'Ça, tu viens de le regretter.', if: (c) => c.disp < 0 },
    { t: 'Je te croyais mieux élevé que ça.', if: (c) => c.disp >= 40 }]);
  B('dial.menace', ['Tu me menaces ? Toi ?', 'Attention, petit. Il y a des limites à ne pas franchir.', 'Si c’est une menace, ne la fais pas à voix haute.', { t: 'Ça suffit. Je ne vais pas me battre avec un gamin.', if: (c) => c.child }]);
  B('dial.compliment', ['Ça fait toujours plaisir. Je note.', 'Tu essaies de m’amadouer ? Ça marche, un peu.', 'Merci. On ne me le dit pas souvent.', { t: 'Flatteur. Tu veux quelque chose, au juste ?', if: (c) => c.disp < 30 }]);
  B('dial.blague', ['Ha ! Pas mal, pas mal.', 'Tu as de l’humour. Garde-le, il te servira.', 'Mouais. Je me demande si je dois rire ou m’inquiéter.', { t: 'Ce n’est pas drôle. Mais je ris quand même.', if: (c) => c.disp > 20 }]);
  B('dial.question', ['Bonne question. Pas sûr qu’on y réponde tout de suite.', 'Tu poses beaucoup de questions. C’est bien, mais fais attention à qui tu les poses.', 'Ça dépend de qui demande. Et pourquoi.', 'Je ne sais pas tout, mais je sais quelques trucs.']);
  B('dial.demande', ['Voyons ce que je peux faire.', 'Ça dépend de ce que tu offres.', 'Hmm. Je ne promets rien.', { t: 'Pour toi, oui. Pas pour tout le monde.', if: (c) => c.disp > 40 }, { t: 'Non. Et ne me redemande pas.', if: (c) => c.disp < -10 }]);
  B('dial.offre', ['C’est gentil. Je ne refuserai pas.', 'Tu es généreux, ou tu cherches à te faire un ami. Dans les deux cas, merci.', { t: 'Garde ça. Je n’ai pas besoin de ta charité.', if: (c) => c.disp < -10 }]);
  B('dial.refus', ['Ce n’est pas un sujet dont on parle avec un étranger.', 'Pose cette question à quelqu’un d’autre.', 'Je pourrais t’en dire plus si je te connaissais mieux.', 'Certaines choses ne se disent pas à voix haute.']);
  B('dial.raconte', ['<npc.nom> se racla la gorge, et raconta :', '<npc.nom> baissa un peu la voix :', '<npc.nom> regarda autour de lui, puis se lança :', '<npc.nom> s’adossa au mur, comme pour un long récit :']);
  B('dial.conseil', ['Ne néglige pas les bases. Les grands techniques sont faites de petits gestes parfaits.', 'Un ninja qui ne dort pas est un ninja qui meurt. Dors.', 'Apprends à écouter avant de parler. Tu y gagneras plus que tu ne crois.', 'Choisis tes ennemis avec soin : tu en auras assez sans les chercher.', 'Si tu veux progresser, trouve quelqu’un de plus fort et reste près de lui.', 'Le chakra, ça s’entraîne comme un muscle. Un peu chaque jour.']);

  /* Rôle : « parle-moi de toi » */
  const roles = {
    marchand: ['Je vends ce que les gens veulent, pas ce dont ils ont besoin. C’est plus rentable.', 'Trente ans que je tiens cet étal. J’ai vu des Kage passer, des enfants grandir, des guerres commencer. Le prix du poisson, lui, ne baisse jamais.'],
    garde: ['Je garde la porte. On croit que c’est un travail ennuyeux, jusqu’au jour où ça ne l’est plus.', 'Je suis ici pour que personne n’entre qui ne devrait pas. Et pour que personne ne sorte qui devrait rester.'],
    instructeur: ['Je forme des gamins pour qu’ils survivent. Si on m’aime, c’est tant mieux. Si on me respecte, c’est mieux encore.', 'Mon rôle, c’est de les rendre meilleurs que moi. Ou de les briser avant que le monde ne s’en charge.'],
    enfant: ['Je suis plus fort que j’en ai l’air. Tout le monde dit ça, mais moi c’est vrai.', 'Je vais devenir ninja. Pas un petit, un grand !'],
    ninja: ['Je fais ce que le village demande. On ne me demande pas de comprendre.', 'Des missions, des rapports, quelques morts. Le reste du temps, je dors.'],
    ancien: ['J’ai vu des choses que les jeunes ne croiraient pas. Et d’autres qu’ils ne voudraient pas croire.', 'Autrefois, on s’asseyait et on parlait. Maintenant on ne fait que se presser.'],
    artisan: ['Je fabrique, je répare. Personne ne pense aux artisans avant que quelque chose casse.', 'Mes mains savent des choses que ma tête a oubliées.'],
    moine: ['Je prie pour ceux qui n’ont pas le temps de le faire.', 'La vie est un passage. Le plus sage est de savoir sur quoi on marche.'],
    informateur: ['Je ne vends pas des secrets : je vends du temps. Le temps que tu n’as pas pour te renseigner.', 'Je sais qui a parlé à qui, hier soir. Pour le reste, il faut payer.'],
    medecin: ['Je soigne. Je ne juge pas. Ce n’est pas toujours simple.', 'La plupart de mes patients reviennent. Les autres, on n’en parle pas.'],
    noble: ['Je représente ma famille. C’est une charge, pas un privilège, quoi qu’en pensent les autres.', 'Le pouvoir se manie avec des gants. Ceux qui l’oublient se brûlent.'],
    voyageur: ['Je viens de loin, je vais plus loin encore. Ici, je ne fais que passer.', 'J’ai vu bien des villages. Aucun ne ressemble à celui-ci.'],
    eleve: ['J’essaie de réussir mon examen. Si je rate, on me renvoie.', 'Je veux devenir un bon ninja. Pas un grand, juste un bon.']
  };
  for (const r in roles) B('dial.role.' + r, roles[r]);

  /* Rumeurs : génériques + par village */
  B('dial.rumeur.generic', ['On dit que des étrangers rôdent aux abords du village, la nuit.', 'Le prix du riz a encore monté. Ça sent la pénurie.', 'Une patrouille n’est pas revenue. Personne ne dit où elle était.', 'Il paraît qu’un ancien jinchûriki a été aperçu, loin d’ici.', 'Un bruit court : la prochaine promotion de chûnin serait truquée.', 'Les grands n’aiment pas qu’on pose des questions sur la dernière guerre.']);
  B('dial.rumeur.kiri', ['On raconte que des gens disparaissent près du Récif, et que les Karatachi n’y sont pas pour rien.', 'Un Hōzuki s’est disputé hier avec un Hoshigaki, sur un quai. Depuis, les deux clans ne se parlent plus.', 'Les Yokushin ne mangent presque pas. Certains disent qu’ils ne dorment jamais.', 'Le Mizukage serait malade, ou furieux. Ce qui, à Kiri, revient parfois au même.', 'L’Académie a changé ses épreuves : cette année, on laisse les élèves se choisir. Enfin, c’est ce qu’on dit.']);
  B('dial.rumeur.konoha', ['Les Uchiha ont recommencé à faire des patrouilles de nuit, et personne ne leur a demandé.', 'Un des arbres du domaine Senju s’est mis à fleurir en hiver. Les anciens disent que c’est un présage.', 'Un Hyûga de la Bunke aurait refusé un ordre de sa famille principale. Je n’ose pas imaginer la suite.', 'Les Aburame ont lâché leurs insectes dans la forêt nord. Personne ne sait pourquoi.']);
  B('dial.rumeur.suna', ['On dit que le désert a avancé d’une rue pendant la nuit.', 'Un caravanier Ensho est arrivé sans sa caravane. Il refuse d’expliquer.', 'Une marionnette sans maître a été vue marchant dans les dunes.', 'Les Mugen n’ont pas ouvert leurs volets depuis trois jours.']);
  B('dial.rumeur.oto', ['Une épidémie de poison étrange touche les forges : les Salamandre nient en être la cause.', 'Un Kaguya est sorti des laboratoires et refuse de dire ce qu’il y a vu.', 'On parle d’un nouveau culte, plus sombre encore que celui de Jashin.', 'Les Fûma ont perdu un doigt de plus que d’habitude cette semaine.']);
  B('dial.rumeur.iwa', ['Les Kayaku ont fait sauter une galerie par erreur. Ils disent que c’était voulu.', 'Un Hōtai a été vu sans ses bandelettes. Personne ne veut dire ce qu’on a vu.', 'La Reine des ruches a changé de chant. Les Kamizuru ont ordonné le silence.', 'On parle de la dette de Suna. Et de ce qu’Iwa compte faire pour la faire payer.']);
  B('dial.rumeur.kumo', ['Un éclair a frappé deux fois le même mât : les Amatsu y voient un signe.', 'Un Nii a refusé de revenir de sa dernière mission. Kumo ne sait pas s’il faut l’inquiéter ou le suivre.', 'Les serres Tōka ont produit un fruit que personne ne reconnaît.', 'Le Raikage a convoqué un conseil à huis clos. On dit que ça concerne Kiri.']);
  B('dial.rumeur.ame', ['Un Kajino a perdu une fortune au jeu. Le clan l’a repris. Ou l’a rendu.', 'Les égouts ont débordé dans le quartier bas. Les Akuta jurent que ce n’est pas eux.', 'Un oiseau de papier est tombé aux pieds d’un enfant avec un message qui lui était destiné.', 'Les Harusame disent que la pluie ne s’arrêtera pas. Mais cette fois, elle semble le regretter.']);
  B('dial.rumeur.kusa', ['Le Grand Pont a tremblé hier. Les Kakehashi disent que c’est le vent.', 'Un Tabibito vend à deux clients rivaux le même passage. On dit que le Maître le sait.', 'Un champignon est apparu dans la place du marché. Il parle, paraît-il.', 'Les Takeno ont planté un nouveau bambou. À qui l’enfant ? Personne ne le sait.']);
  B('dial.rumeur.taki', ['La source a changé de goût. Les Hōren disent que c’est normal. Ils ne le boivent plus.', 'Un Mizuhara a été vu à deux endroits en même temps.', 'Les Ōne ont refermé la salle sous l’arbre. Personne ne sait pourquoi.', 'Un jeune Eiyū a refusé le sceau. Ça ne s’était jamais vu.']);
  B('dial.rumeur.yuki', ['Un traîneau Shirogane s’est perdu sur la banquise. Une meute l’a retrouvé, vide.', 'Une Kazahana a été vue, la nuit, traverser la mer gelée. Elle est revenue changée.', 'La liste des exécutés a une ligne de plus cette année. On ne dit pas laquelle.', 'Les Ōkami disent que les loups ont peur. Les loups, pas eux.']);

  /* ---------- Combat ---------- */
  B('cbt.intro', ['<foe.nom> se dressa devant <nom>, <foe.look>. L’air sembla se resserrer.', 'Un silence s’abattit : <foe.nom>, <foe.look>, venait de choisir son camp.', '<foe.nom> fit un pas, <foe.look>. Le combat commençait.']);
  B('cbt.pc.atk', ['<nom> {fonça|bondit|se jeta en avant} et {frappa|asséna un coup|lança un enchaînement} {sec|net|précis}.', '<nom> {feinta|passa sous la garde|glissa sur le côté} puis frappa au point faible.', '<nom> chargea, le souffle court, mettant tout son poids dans le coup.']);
  B('cbt.foe.atk', ['<foe.nom> {fonça|bondit|se rua} sur <nom> avec un cri rauque.', '<foe.nom> {feinta|baissa la garde|tourna} puis frappa d’un geste vif.', '<foe.nom> enchaîna deux coups rapides, l’un pour fixer, l’autre pour toucher.']);
  B('cbt.touche', ['Le coup porta : <cible> chancela, grimaçant.', '<cible> encaissa avec un grognement.', 'L’impact fit reculer <cible> d’un pas.', '<cible> ne put éviter tout à fait ; le coup l’atteignit de plein fouet.']);
  B('cbt.touche.fort', ['Le coup fut terrible : <cible> fut projeté en arrière.', '<cible> hurla : l’impact avait traversé sa garde.', 'Quelque chose céda sous la violence du choc, et <cible> s’effondra à demi.']);
  B('cbt.rate', ['<cible> {esquiva de justesse|se déroba|passa dessous} : le coup ne fit que fendre l’air.', 'Le coup se perdit dans le vide.', '<cible> fit un pas de côté, et tout le poids du coup s’abattit sur rien.']);
  B('cbt.defend', ['<nom> se replia, bras en garde, prêt à encaisser.', '<nom> {recula|plia les genoux|serra la garde} et attendit l’assaut.']);
  B('cbt.esquive', ['<nom> glissa de côté et le coup passa à un souffle de lui.', '<nom> roula au sol et se releva déjà en garde.']);
  B('cbt.fuite.ok', ['<nom> {tourna les talons|bondit sur un toit|s’enfonça dans une ruelle} et disparut, le cœur battant.', '<nom> profita d’une seconde d’inattention pour s’échapper.']);
  B('cbt.fuite.ko', ['<nom> essaya de fuir, mais <foe.nom> lui barra la route.', 'La fuite échoua : <foe.nom> était déjà là.']);
  B('cbt.victoire', ['<foe.nom> tomba à genoux, puis s’affaissa. Le silence revint.', '<foe.nom> leva une main, vaincu. <nom> comprit que c’était fini.', '<nom> resta debout au milieu du calme revenu, haletant<e>.']);
  B('cbt.defaite', ['Tout devint flou, puis noir. <nom> sentit le sol contre sa joue.', 'Le monde bascula. Les voix s’éloignèrent. Et <nom> n’entendit plus rien.']);
  B('cbt.statut.etourdi', ['<cible> vacilla, étourdi.']); B('cbt.statut.poison', ['<cible> pâlit : le poison était entré.']); B('cbt.statut.brulure', ['<cible> grimaça : la brûlure ne s’éteignait pas.']);
  B('cbt.statut.saignement', ['Du sang coulait de <cible>, et le coulerait encore un moment.']); B('cbt.statut.peur', ['<cible> eut un recul, les yeux écarquillés : il voyait autre chose.']);
  B('cbt.statut.confus', ['<cible> chancela, ne sachant plus où était le haut.']); B('cbt.statut.entrave', ['<cible> tira sur ses liens, en vain.']); B('cbt.statut.ralenti', ['<cible> ralentit, le froid mordant ses muscles.']);
  B('cbt.statut.chakra_bloque', ['Un frisson parcourut <cible> : son chakra venait de se bloquer.']); B('cbt.statut.brume', ['La brume avala les contours : plus rien n’était sûr.']); B('cbt.statut.leurre', ['Deux silhouettes identiques firent hésiter l’adversaire.']);

  /* ---------- Divers ---------- */
  B('trans.aller', ['<nom> prit la direction de <leLieu>.', 'Quelques minutes de marche plus tard, <nom> arrivait à <leLieu>.', 'Le chemin vers <leLieu> ne fut ni long ni difficile.', '<nom> traversa le quartier jusqu’à <leLieu>.']);
  B('trans.sauv', ['<nom> quitta les murs et s’enfonça vers <leLieu>.', 'Le sentier mena <nom> jusqu’à <leLieu>, après une longue marche.', 'Des heures de route, de poussière et de silence, et <leLieu> apparut enfin.', '<nom> laissa le village derrière lui et marcha en direction de <leLieu>.']);
  B('repos.ok', ['Le sommeil vint lentement, puis d’un coup. Au réveil, le corps était plus léger.', '<nom> ferma les yeux. Le sommeil fut profond, sans rêve, et réparateur.', 'Quelques heures de repos firent leur œuvre : les muscles se dénouèrent.']);
  B('repos.agite', ['Le sommeil fut agité : des images floues, un bruit d’eau, une voix qui n’était pas la sienne.', '<nom> dormit mal, hanté<e> par un rêve qui s’effaça au réveil, laissant un goût de sel.']);
  B('manger', ['<nom> mangea sans se presser. La chaleur du repas redonna des forces.', 'Un repas simple, mais chaud, et c’était déjà beaucoup.']);
  B('entrain.force', ['<nom> {souleva|frappa|poussa} jusqu’à ce que les muscles hurlent, puis recommença.', 'Les mains saignaient un peu, mais les coups devenaient plus sûrs.']);
  B('entrain.vitesse', ['<nom> courut, bondit, esquiva, jusqu’à ce que le monde ralentisse un peu.', 'Les gestes s’enchaînaient plus vite qu’au début, presque sans y penser.']);
  B('entrain.endurance', ['<nom> serra les dents et tint un tour de plus, puis un autre.', 'Le souffle brûlait, mais il durait plus longtemps qu’hier.']);
  B('entrain.controle', ['Le chakra fila, se resserra, se brisa, puis se reforma. <nom> recommença jusqu’à sentir le fil tenir.', 'Marcher sur l’eau, sur un arbre, sur rien : <nom> répéta jusqu’à ne plus tomber.']);
  B('entrain.esprit', ['<nom> lut, nota, compara, jusqu’à ce que les schémas finissent par se parler.', 'Des heures de lecture firent surgir un lien entre deux choses qui n’en avaient jamais eu.']);
  B('entrain.perception', ['<nom> s’entraîna à repérer chaque détail : un pas, une ombre, un souffle.', 'Les yeux fermés, <nom> apprit à reconnaître ce qui bougeait autour.']);
  B('entrain.volonte', ['<nom> {resta immobile|médita|endura} longtemps, jusqu’à ce que l’esprit s’apaise.', 'Cela fit mal, mais pas autant que ce que <nom> avait fini par accepter.']);
  B('entrain.charisme', ['<nom> s’exerça à parler, à écouter, à sourire quand il fallait, et à se taire quand il valait mieux.', 'Quelques échanges bien menés rappelèrent à <nom> que les mots aussi sont des armes.']);
  B('montage', ['Les jours passèrent, pareils les uns aux autres, et pourtant chacun apporta sa petite pierre.', 'Le temps coula. Les saisons passèrent sur <village> comme des mains sur un visage.', 'Il y eut des matins difficiles, des soirs mieux, des silences et des rires. Et peu à peu, <nom> changea.']);

  /* ---------- Fonctions de génération ---------- */
  A.sceneText = function (S, opts) {
    opts = opts || {};
    const c = A.ctx(S), tk = A.timeKey(S.world.hour), night = A.isNight(S.world.hour);
    const P = A.placeOf(S.loc.village, S.loc.place), key = S.loc.village + '.' + S.loc.place;
    const visits = (S.visited[key] || 0), len = A.profile.len || 'normale';
    const out = [];
    let p1 = A.say('#' + (P.type === 'sauvage' ? 'ouv.sauv.' : 'ouv.') + tk + '# #meteo.' + S.world.weather + '.' + (night ? 'n' : 'j') + '#', c);
    out.push(p1);
    let p2 = (visits === 0 || visits % 4 === 0) ? P.desc[A.rand(2)] : A.say('#retour#', c);
    const tags = A.shuffle(P.tags);
    const nSens = len === 'courte' ? 0 : len === 'longue' ? 2 : 1;
    for (let i = 0; i < nSens && i < tags.length; i++) p2 += ' ' + A.say('#sens.' + tags[i] + '#', c);
    out.push(A.fr(p2));
    if (len !== 'courte' && A.chance(0.5)) out.push(A.say('#inner#', c));
    return out;
  };
  A.peopleText = function (S, npcs) {
    return npcs.slice(0, 3).map((n) => A.say('#activite.' + (A.ROLE_ACT[n.role] || 'voyageur') + '#', A.ctx(S, { npc: n })));
  };
  A.ROLE_ACT = { marchand: 'marchand', garde: 'garde', instructeur: 'instructeur', enfant: 'enfant', ninja: 'ninja', ancien: 'ancien', artisan: 'artisan', moine: 'moine', informateur: 'informateur', medecin: 'medecin', noble: 'noble', voyageur: 'voyageur', eleve: 'eleve' };

  /** Réplique d'un PNJ : manière + parole. kind = nom de banque dial.<kind> */
  A.npcSays = function (S, npc, kind, extra) {
    const c = A.ctx(S, Object.assign({ npc, disp: npc.disp || 0, known: (npc.met || 0) > 0, rank: S.pc.rankIdx }, extra));
    const trait = A.pick(npc.traits) || 'prudent';
    const beat = A.say('#maniere.' + trait + '#', c);
    const line = A.fr(A.expand('#dial.' + kind + '#', c));
    return beat + ' : « ' + line + ' »';
  };
  A.villageRumeur = (v) => A.pick(A.banks['dial.rumeur.' + v] || A.banks['dial.rumeur.generic']);
})();
