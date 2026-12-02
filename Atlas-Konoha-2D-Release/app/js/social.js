/* Atlas GM FR — Système social : PNJ décrits puis présentés, vrais dialogues (catégories, tons, goûts selon le caractère),
   paliers de relation, faits appris sur chacun, mémoire des offenses. Aucun PNJ n'est nommé avant d'avoir été présenté. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, W = A.W, B = A.bank;
  const N = (A.N = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const V = (id) => A.VILLAGES[id];

  /* ================= DESCRIPTION ET NOMS ================= */
  N.look = function (l) {
    l = String(l || '').trim(); if (!l) return 'au regard banal';
    if (/^(à|au|aux)\s/i.test(l) || /^à l[’']/i.test(l)) return l;
    let m;
    if ((m = l.match(/^des\s+(.*)$/i))) return 'aux ' + m[1];
    if ((m = l.match(/^(une?)\s+(.*)$/i))) { const rest = m[2]; if (/^[aeiouyhàâéèêîôû]/i.test(rest)) return 'à l’' + rest; return (m[1].toLowerCase() === 'une' ? 'à la ' : 'au ') + rest; }
    return l;
  };
  const NOUN = { marchand: ['marchand', 'marchande'], garde: ['garde', 'garde'], instructeur: ['instructeur', 'instructrice'], ancien: ['vieil homme', 'vieille femme'], artisan: ['artisan', 'artisane'], moine: ['moine', 'moniale'], informateur: ['colporteur', 'colporteuse'], medecin: ['médecin', 'médecin'], noble: ['notable', 'notable'], voyageur: ['voyageur', 'voyageuse'], ninja: ['shinobi', 'kunoichi'], eleve: ['élève', 'élève'] };
  N.noun = function (n) {
    const f = n.sex === 'f';
    if (n.role === 'enfant') return n.age <= 10 ? (f ? 'petite fille' : 'petit garçon') : (f ? 'fille' : 'garçon');
    const a = NOUN[n.role]; return a ? a[f ? 1 : 0] : (f ? 'inconnue' : 'inconnu');
  };
  N.art = function (noun, f, def) {
    if (!def) return /^(petite|vieille|fille|femme|marchande|instructrice|artisane|moniale|colporteuse|voyageuse|kunoichi|inconnue)/.test(noun) || (f && /^(garde|médecin|notable|élève)$/.test(noun)) ? 'une' : 'un';
    if (/^[aeiouyéèêâîôûh]/i.test(noun)) return 'l’';
    return /^(petite|vieille|fille|femme|marchande|instructrice|artisane|moniale|colporteuse|voyageuse|kunoichi|inconnue)/.test(noun) || (f && /^(garde|médecin|notable)$/.test(noun)) ? 'la' : 'le';
  };
  N.descTxt = function (n, def) {
    const noun = N.noun(n), a = N.art(noun, n.sex === 'f', def);
    return a + (a.slice(-1) === '’' ? '' : ' ') + noun + ' ' + N.look(n.look);
  };
  N.isKnown = (n) => (n.known != null ? !!n.known : !!(n.met > 0 || n.fixed));
  const FEM_START = /^[aeiouyéèêâîôûh]/i;
  N.poss = function (n) {
    const rel = n.rel; if (!rel) return '';
    if (/^(ancien|première|premier)/.test(rel)) return n.sex === 'f' ? 'la' : 'l’';
    if (rel === 'sensei' || rel === 'serviteur') return 'ton';
    return n.sex === 'f' && !FEM_START.test(rel) ? 'ta' : 'ton';
  };
  N.titled = function (n) {
    if (n.fixed === 'kage' && !n.rel && !n.isPC) return 'le ' + V(n.village).kage + ' ' + n.nom;
    if (!n.rel) return n.nom;
    const p = N.poss(n); return p + (p.slice(-1) === '’' ? '' : ' ') + n.rel + ' ' + n.nom;
  };
  N.who = function (S, n, o) {
    o = o || {}; let s;
    if (N.isKnown(n)) s = n.seen ? n.nom : N.titled(n); else s = N.descTxt(n, !!n.seen);
    if (o.cap) s = A.cap1(s); if (o.mark) n.seen = 1; return s;
  };
  N.de = (s) => (/^le /.test(s) ? 'du ' + s.slice(3) : /^les /.test(s) ? 'des ' + s.slice(4) : /^(un|une) /.test(s) ? 'd’' + s : (/^[AEIOUYÉÈÊ]/.test(s) ? 'd’' + s : 'de ' + s));
  N.a = (s) => (/^le /.test(s) ? 'au ' + s.slice(3) : /^les /.test(s) ? 'aux ' + s.slice(4) : 'à ' + s);
  /** Étiquette d'un bouton « parler à… » */
  N.label = function (S, n) {
    if (N.isKnown(n)) {
      const what = n.rel ? (N.poss(n) + (N.poss(n).slice(-1) === '’' ? '' : ' ') + n.rel) : (n.fixed === 'kage' ? V(n.village).kage : N.noun(n));
      return '💬 Parler à ' + n.nom + ' (' + what + ')';
    }
    return '💬 Aborder ' + N.descTxt(n, true);
  };
  N.TIERS = [[-50, 'Ennemi'], [-20, 'Hostile'], [-5, 'Méfiant'], [10, 'Connaissance'], [35, 'Familier'], [60, 'Ami'], [101, 'Proche']];
  N.tier = function (n) {
    if (!(n.met > 0) && !n.fixed) return 'Inconnu';
    if (n.partner) return n.sex === 'f' ? 'Bien-aimée' : 'Bien-aimé';
    const d = n.disp;
    return d <= -50 ? 'Ennemi' : d <= -20 ? 'Hostile' : d < -5 ? 'Méfiant' : d < 10 ? 'Connaissance' : d < 35 ? 'Familier' : d < 60 ? 'Ami' : 'Proche';
  };
  /** Contexte d'écriture centré sur un PNJ, sans fuite du nom avant la présentation. */
  N.ctx = function (S, n, extra) {
    const nm = N.who(S, n);
    return A.ctx(S, Object.assign({ npc: Object.assign({}, n, { nom: nm, look: N.look(n.look), e: n.sex === 'f' ? 'e' : '' }), Who: A.cap1(nm), who: nm, whoDe: N.de(nm), whoA: N.a(nm), disp: n.disp || 0, known: (n.met || 0) > 0, rank: S.pc.rankIdx, tier: N.tier(n), full: n.full }, extra));
  };
  const oldCtx = A.ctx;
  A.ctx = function (S, extra) {
    if (extra && extra.npc && extra.npc.look) { extra = Object.assign({}, extra); extra.npc = Object.assign({}, extra.npc, { look: N.look(extra.npc.look) }); }
    return oldCtx(S, extra);
  };

  /* ================= TU / VOUS ================= */
  const TU = [
    [/\bVous avez\b/g,'Tu as'],[/\bvous avez\b/g,'tu as'],[/\bVous êtes\b/g,'Tu es'],[/\bvous êtes\b/g,'tu es'],
    [/\bVous allez\b/g,'Tu vas'],[/\bvous allez\b/g,'tu vas'],[/\bVous savez\b/g,'Tu sais'],[/\bvous savez\b/g,'tu sais'],
    [/\bvous voulez\b/g,'tu veux'],[/\bvous pouvez\b/g,'tu peux'],[/\bvous devez\b/g,'tu dois'],[/\bvous faites\b/g,'tu fais'],
    [/\bvous dites\b/g,'tu dis'],[/\bvous croyez\b/g,'tu crois'],[/\bvous y tenez\b/g,'tu y tiens'],[/\bvous le regretterez\b/g,'tu le regretteras'],
    [/\bvous venez\b/g,'tu viens'],[/\bvous disiez\b/g,'tu disais'],[/\bvous touchez\b/g,'tu touches'],[/\bvous cherchez\b/g,'tu cherches'],
    [/\bvous comptez\b/g,'tu comptes'],[/\bvous écoutez\b/g,'tu écoutes'],[/\bvous apprendrez\b/g,'tu apprendras'],[/\bvous finissiez\b/g,'tu finisses'],
    [/\bne finissiez pas\b/g,'ne finisses pas'],[/\bvous ne finissiez pas\b/g,'tu ne finisses pas'],
    [/\bvous ne le répéterai\b/g,'tu ne le répéteras'],
    [/\bNe vous inquiétez pas\b/g,'Ne t’inquiète pas'],[/\bGardez\b/g,'Garde'],[/\bEssayez\b/g,'Essaie'],[/\bÉcoutez bien\b/g,'Écoute bien'],
    [/\bTenez\b/g,'Tiens'],[/\bvous venez de\b/g,'tu viens de'],[/\bvous en savez\b/g,'tu en sais'],
    [/\bvous avez intérêt à être coopératif\b/g,'tu as intérêt à être coopératif'],[/\bêtre coopératif\b/g,'être coopératif'],
    [/\bVous m’écouterez\b/g,'Tu m’écouteras'],[/\bvous allez m’écouter\b/g,'tu vas m’écouter'],[/\bet vous allez\b/g,'et tu vas'],
    [/\bpour vous\b/g,'pour toi'],[/\bavec vous\b/g,'avec toi'],[/\bchez vous\b/g,'chez toi'],[/\bde vous\b/g,'de toi'],[/\bà vous\b/g,'à toi'],
    [/\bvotre\b/g,'ton'],[/\bVotre\b/g,'Ton'],[/\bvos\b/g,'tes'],[/\bVos\b/g,'Tes'],
    [/\bje vous\b/g,'je te'],[/\bJe vous\b/g,'Je te'],[/\bm’a dit que vous\b/g,'m’a dit que tu'],
    [/\bque vous\b/g,'que tu'],[/\bsi vous\b/g,'si tu'],[/\bqui vous\b/g,'qui te'],[/\bvous ?: /g,'toi : '],
    [/\bVous\b/g,'Tu'],[/\bvous\b/g,'tu']];
  N.tutoie = function (S, n) { const pc = S.pc; return !!(n && (n.fixed === 'family' || (pc.age < 16 && (n.age || 30) < 20) || (pc.age < 16) || (n.disp || 0) >= 40 || (n.love || n.partner))); };
  N.reg = function (S, n, text) { if (!N.tutoie(S, n)) return text; let t = text; TU.forEach((r) => { t = t.replace(r[0], r[1]); }); return t; };
  N.says = function (S, n, line) {
    const c = N.ctx(S, n); const trait = A.pick(n.traits) || 'prudent';
    return A.say('#maniere.' + trait + '#', c) + ' : « ' + N.reg(S, n, A.fr(A.expand(line, c))) + ' »';
  };
  A.npcSays = function (S, n, kind, extra) {
    const c = N.ctx(S, n, extra);
    return A.say('#maniere.' + (A.pick(n.traits) || 'prudent') + '#', c) + ' : « ' + N.reg(S, n, A.fr(A.expand('#dial.' + kind + '#', c))) + ' »';
  };
  A.peopleText = (S, npcs) => npcs.slice(0, 4).map((n) => N.presence(S, n));

  /* ================= PNJ : création ================= */
  const oldGen = E.genNpc;
  E.genNpc = function (S, o) {
    const n = oldGen(S, o); n.look = N.look(n.look);
    n.known = (o && o.fixed) ? 1 : 0; n.knowsMe = n.known ? 1 : 0; n.facts = []; n.abt = 0;
    return n;
  };

  /* ================= PRÉSENCE (texte de scène) ================= */
  B('presence.marchand', ['<Who> rangeait ses étals en grommelant.', '<Who> comptait des pièces d’un air méfiant.', '<Who> vantait sa marchandise à voix haute.', '<Who> rendait la monnaie à un client, sans le regarder.']);
  B('presence.garde', ['<Who> montait la garde, l’œil blasé.', '<Who> surveillait les passants sans en avoir l’air.', '<Who>, de faction, ne perdait personne de vue.']);
  B('presence.instructeur', ['<Who> corrigeait un élève d’un mot sec.', '<Who> parcourait la cour à grands pas, un carnet à la main.', '<Who> observait les exercices, les bras croisés.']);
  B('presence.enfant', ['<Who> jouait à lancer des cailloux.', '<Who> observait <nom> avec un mélange de curiosité et de méfiance.', '<Who> courait après quelque chose que personne d’autre ne voyait.', '<Who> traînait par là, les mains dans les poches.']);
  B('presence.ninja', ['<Who> se tenait un peu à l’écart, un œil sur la rue.', '<Who> s’appuyait contre un mur, comme pour attendre quelqu’un.', '<Who> repassait silencieusement le fil d’une lame.']);
  B('presence.ancien', ['<Who> regardait passer le monde.', '<Who> parlait seul à mi-voix, ou peut-être aux murs.', '<Who> s’était installé là depuis des heures, immobile.']);
  B('presence.artisan', ['<Who> s’affairait sur une pièce à moitié finie.', '<Who> polissait un objet sans lever les yeux.', '<Who> réparait quelque chose, la langue entre les dents.']);
  B('presence.moine', ['<Who> murmurait une prière en égrenant un chapelet.', '<Who> balayait le seuil avec lenteur.', '<Who> entretenait une lampe qui n’en avait pas besoin.']);
  B('presence.informateur', ['<Who> glissait un mot à un passant, puis un autre.', '<Who> semblait écouter tout le monde et ne rien dire.', '<Who> faisait mine de lire en tendant l’oreille.']);
  B('presence.medecin', ['<Who> rédigeait une ordonnance avec soin.', '<Who> rangeait des fioles sur une étagère.', '<Who> prenait le pouls d’un patient, l’air absent.']);
  B('presence.noble', ['<Who> passait sans regarder personne.', '<Who> parlait doucement à un secrétaire, comme si le monde pouvait attendre.', '<Who> inspectait les lieux d’un air de propriétaire.']);
  B('presence.voyageur', ['<Who> étudiait une carte froissée.', '<Who> venait visiblement d’arriver, la poussière de la route encore sur les bottes.', '<Who> se reposait sur un sac, les yeux mi-clos.']);
  B('presence.eleve', ['<Who> répétait des mudras en silence.', '<Who> s’essayait à un geste que personne ne regardait.', '<Who> relisait ses notes en remuant les lèvres.']);
  B('presence.famille.matin', ['<Who> préparait le petit-déjeuner, sans faire de bruit.', '<Who> était déjà debout, un bol de thé entre les mains.', '<Who> s’affairait dans la maison, comme chaque matin.']);
  B('presence.famille.jour', ['<Who> était là, occupé à une tâche sans importance.', '<Who> rangeait quelque chose qui n’avait pas besoin de l’être.', '<Who> levait les yeux à l’approche de <nom>.']);
  B('presence.famille.soir', ['<Who> mettait la table pour le repas du soir.', '<Who> attendait près de la porte, les bras croisés.', '<Who> était assis près de la lampe, le regard au loin.']);
  B('presence.famille.nuit', ['<Who> veillait encore, une lampe basse à portée de la main.', '<Who> dormait à moitié, dans un coin.']);
  N.presence = function (S, n) {
    const hr = S.world.hour, c = N.ctx(S, n, { Who: N.who(S, n, { cap: true }) });
    let key = 'presence.' + (A.ROLE_ACT[n.role] || 'voyageur');
    const hereHome = n.fixed === 'family' && n.home === S.loc.village + '.' + S.loc.place;
    if (hereHome) key = 'presence.famille.' + (hr >= 5 && hr < 9 ? 'matin' : hr >= 18 && hr < 21 ? 'soir' : A.isNight(hr) ? 'nuit' : 'jour');
    N.who(S, n, { mark: true });
    return A.say('#' + key + '#', c);
  };

  /* ================= PALIERS ET FAITS ================= */
  const TASTE = {
    prudent: { p: ['excuse', 'confide'], m: ['defie', 'menace'] }, impulsif: { p: ['blague', 'defie'], m: ['excuse'] },
    loyal: { p: ['confide', 'excuse'], m: ['flatter', 'insulte'] }, ambitieux: { p: ['flatter', 'compliment'], m: ['excuse'] },
    'rêveur': { p: ['confide', 'blague'], m: ['intimide', 'menace'] }, sceptique: { p: ['excuse'], m: ['flatter', 'compliment'] },
    fier: { p: ['compliment', 'flatter', 'defie'], m: ['insulte', 'blague'] }, doux: { p: ['compliment', 'confide', 'excuse'], m: ['intimide', 'menace', 'insulte', 'defie'] },
    rancunier: { p: [], m: ['insulte', 'blague'] }, curieux: { p: ['confide'], m: [] }, taciturne: { p: [], m: ['blague', 'flatter'] },
    blagueur: { p: ['blague'], m: ['intimide'] }, 'discipliné': { p: ['excuse'], m: ['blague', 'defie'] }, cruel: { p: ['intimide', 'menace'], m: ['excuse', 'confide'] },
    compatissant: { p: ['confide', 'excuse', 'compliment'], m: ['intimide', 'menace', 'insulte'] }, calculateur: { p: ['flatter'], m: ['menace', 'insulte'] }
  };
  N.TASTE = TASTE;
  N.taste = function (n, tone) {
    let p = 0, m = 0; (n.traits || []).forEach((t) => { const x = TASTE[t]; if (!x) return; if (x.p.indexOf(tone) >= 0) p++; if (x.m.indexOf(tone) >= 0) m++; });
    return { p, m };
  };
  const TONES = {
    compliment: { l: '🌸 Le complimenter', tags: ['social', 'douceur'], base: 3, h: 0.1, hint: 'Un mot gentil.' },
    blague: { l: '🎭 Plaisanter', tags: ['humour', 'social'], base: 2, h: 0.1, st: 'charisme', dc: 9, hint: 'Peut détendre, ou tomber à plat.' },
    flatter: { l: '🍯 Le flatter habilement', tags: ['ruse', 'social'], base: 3, h: 0.1, st: 'esprit', dc: 11, hint: 'Rusé : certains flairent la manœuvre.' },
    confide: { l: '🤲 Se confier un peu', tags: ['social', 'douceur'], base: 4, h: 0.3, hint: 'Demande un minimum de confiance.' },
    defie: { l: '🥊 Le défier en duel amical', tags: ['audace', 'honneur', 'violence'], base: 0, h: 0.1, hint: 'Peut mener à un combat d’entraînement.' },
    intimide: { l: '😠 L’intimider', tags: ['violence', 'ruse'], base: -3, h: 0.1, st: 'force', dc: 10, hint: 'Peut obtenir quelque chose. Laisse des traces.' },
    menace: { l: '🗡 Le menacer', tags: ['violence'], base: -8, h: 0.1, hint: 'Risque de combat.' },
    insulte: { l: '🤬 L’insulter', tags: ['violence'], base: -12, h: 0.1, hint: 'Il s’en souviendra.' },
    excuse: { l: '🙇 Présenter ses excuses', tags: ['humilite', 'douceur'], base: 1, h: 0.2, hint: 'Efface une rancune.' }
  };
  N.TONES = TONES;
  const pcLine = (S, id, n) => { const t = A.say('#pcline.' + id + '#', A.ctx(S)); return n ? N.reg(S, n, t) : t; };
  B('pcline.compliment', ['Vous avez un vrai talent pour ce que vous faites. Ça se voit.', 'Je voulais juste dire : vous êtes quelqu’un de bien.', 'On ne rencontre pas souvent des gens comme vous, par ici.']);
  B('pcline.blague', ['On m’a dit que les gens d’ici n’avaient pas d’humour. Je tenais à vérifier.', 'Vous savez ce que le ninja a dit à la porte fermée ? Rien. Il l’a enfoncée.', 'Ne vous inquiétez pas : je ne mords que le mardi.']);
  B('pcline.flatter', ['Quelqu’un de votre envergure ne devrait pas rester dans l’ombre. Les bonnes personnes devraient l’entendre.', 'Tout le monde dit que vous êtes le meilleur dans votre domaine. Je commence à le croire.']);
  B('pcline.confide', ['Parfois, je ne sais plus très bien ce que je fais ici. Vous voyez ce que je veux dire ?', 'Il y a des choses qu’on garde trop longtemps pour soi. Je voulais en dire une.']);
  B('pcline.defie', ['Un petit combat d’entraînement, ça vous dit ? Pour voir qui des deux est le plus rapide.', 'On parie sur qui touche l’autre en premier ?']);
  B('pcline.intimide', ['Vous allez m’écouter, et vous allez le faire maintenant.', 'Je ne répéterai pas : vous avez intérêt à être coopératif.']);
  B('pcline.menace', ['Un mot de travers et vous le regretterez.', 'Je peux faire en sorte que vous ne finissiez pas la journée.']);
  B('pcline.insulte', ['Vous êtes d’une bêtise remarquable. On devrait vous l’écrire quelque part.', 'Décidément, rien de ce que vous touchez ne vaut quelque chose.']);
  B('pcline.excuse', ['Je me suis mal comporté. Je voulais m’en excuser, simplement.', 'Ce que j’ai dit… je le retire. Ce n’était pas juste.']);
  B('tone.compliment.good', ['Oh. Merci, vraiment. On ne me le dit pas souvent, et ça fait plus de bien que je ne l’admettrais.', 'Vous êtes gentil. Je m’en souviendrai.']);
  B('tone.compliment.ok', ['Merci. C’est aimable.', 'Ah. Eh bien, merci.']);
  B('tone.compliment.bad', ['Gardez vos politesses pour quelqu’un qui les croit.', 'Qu’est-ce que vous cherchez, au juste ?']);
  B('tone.blague.good', ['Ha ! Elle était bonne, celle-là. Vous m’en direz d’autres.', '(un éclat de rire sincère) Ça faisait longtemps.']);
  B('tone.blague.ok', ['Hm. Pas mal, pas mal.', 'On sourit, par politesse. Ça compte.']);
  B('tone.blague.bad', ['Ce n’est pas drôle.', 'Le moment est mal choisi pour faire le malin.']);
  B('tone.flatter.good', ['Vous savez parler aux gens, vous. Ça ne me déplaît pas du tout.', 'Hm. Flatteur. Mais ça me plaît, je l’avoue.']);
  B('tone.flatter.ok', ['Merci, je crois.', 'C’est… une façon de voir les choses.']);
  B('tone.flatter.bad', ['Je flaire la manœuvre à cent pas. Essayez autre chose.', 'On ne me prend pas avec du sucre.']);
  B('tone.confide.good', ['Merci de me le dire. Ce n’est pas rien, ce que vous venez de faire. Moi aussi, j’ai quelques ombres.', 'Je vous écoute. Et je ne le répéterai à personne.']);
  B('tone.confide.ok', ['Hm. Je ne sais pas quoi répondre à ça, mais merci d’avoir essayé.', 'Vous êtes plus ouvert que la plupart des gens.']);
  B('tone.confide.bad', ['On se connaît à peine. Pourquoi me dire tout cela ?', 'Gardez ça pour vous, ça vaudra mieux.']);
  B('tone.defie.good', ['Ha ! Voilà qui me plaît. Mettons-nous en garde, et sans pitié.', 'Un défi ? Accepté. Pas de coups mortels, mais pas de cadeaux non plus.']);
  B('tone.defie.ok', ['Tiens donc. Pourquoi pas.', 'Si vous y tenez. Mais je préviens : je ne me retiens pas.']);
  B('tone.defie.bad', ['Je n’ai pas de temps à perdre. Allez jouer ailleurs.', 'Je ne me bats pas pour faire plaisir à un gamin.']);
  B('tone.intimide.good', ['…D’accord, d’accord. Ne vous énervez pas. Je vais vous dire ce que vous voulez savoir.', 'Là, doucement. Je coopère.']);
  B('tone.intimide.ok', ['Je n’aime pas qu’on me parle ainsi, mais soit.', 'Hm. Vous avez du caractère. Pas de la sagesse, mais du caractère.']);
  B('tone.intimide.bad', ['Essayez encore, et vous apprendrez ce qu’il en coûte.', 'Vous croyez m’impressionner ?']);
  B('tone.menace.good', ['…Calmez-vous. Je ne cherche pas la bagarre.', 'D’accord, d’accord. Retirons ça.']);
  B('tone.menace.ok', ['Ne dites pas ça si vous ne comptez pas le faire.', 'Une menace, vraiment ?']);
  B('tone.menace.bad', ['Répétez ça, pour voir.', 'Vous venez de faire une très mauvaise erreur.']);
  B('tone.insulte.good', ['(un silence, puis un rire bref) On m’a déjà dit pire.', 'Tiens. On dirait que je vous ai blessé pour que vous disiez cela.']);
  B('tone.insulte.ok', ['Surveillez votre langue.', 'Je vais fermer les yeux, cette fois.']);
  B('tone.insulte.bad', ['Répétez ça en face.', 'Vous venez de perdre le droit de me parler.']);
  B('tone.excuse.good', ['Je n’en demandais pas tant. Mais ça compte. Ça compte beaucoup.', 'Merci. On oublie, et on repart de là.']);
  B('tone.excuse.ok', ['C’est noté.', 'Hm. D’accord.']);
  B('tone.excuse.bad', ['Les excuses ne réparent pas tout.', 'Vos mots sont jolis. Les actes auraient été mieux.']);

  /* ================= PRÉSENTATIONS ================= */
  B('intro.nom', ['Je m’appelle <full>.', '<full>. Voilà pour les présentations.', 'On m’appelle <nomPrenom>. Sur les papiers, <full>.', 'Mon nom est <full>.']);
  B('intro.nom.sec', ['<full>. Et alors ?', 'Je m’appelle <full>. Ça te suffit ?', '<full>. Retiens-le ou oublie-le, comme tu veux.']);
  B('intro.role.marchand', ['Je tiens l’étal que vous voyez là.', 'Je vends, j’achète, je revends. Voilà ma philosophie.']);
  B('intro.role.garde', ['Je garde la porte, la rue, et un peu de patience.', 'Je suis de faction ici, pour que tout reste tranquille.']);
  B('intro.role.instructeur', ['J’enseigne aux petits, et parfois aux grands.', 'Je forme des gamins pour qu’ils survivent.']);
  B('intro.role.enfant', ['J’habite pas loin.', 'Je vais devenir ninja. Un grand !']);
  B('intro.role.ninja', ['Je porte le bandeau, comme beaucoup ici.', 'Des missions, des rapports. Le reste ne vous regarde pas.']);
  B('intro.role.ancien', ['Je suis né ici, et je mourrai sans doute ici.', 'J’ai vu plus de choses que je n’en ai retenu.']);
  B('intro.role.artisan', ['Je fabrique et je répare. Personne ne pense à moi avant que quelque chose casse.', 'Mes mains savent des choses que ma tête a oubliées.']);
  B('intro.role.moine', ['Je sers le temple, et ceux qui y viennent.', 'Je prie pour ceux qui n’ont pas le temps de le faire.']);
  B('intro.role.informateur', ['Je vends du temps : celui que vous n’avez pas pour vous renseigner.', 'Je sais qui a parlé à qui, hier soir.']);
  B('intro.role.medecin', ['Je soigne. Je ne juge pas.', 'Je m’occupe de ceux qui se blessent, et de ceux qui s’imaginent l’être.']);
  B('intro.role.noble', ['Je représente ma famille, ce qui est une charge plus qu’un privilège.', 'Je suis ici pour les affaires de ma maison.']);
  B('intro.role.voyageur', ['Je ne fais que passer.', 'Je viens de loin, et je repartirai bientôt.']);
  B('intro.role.eleve', ['Je suis élève, pour l’instant.', 'J’essaie de réussir mon examen.']);
  B('meet.good', ['Enchanté. Ce nom me dit quelque chose, et en bien.', 'Ravi de vous rencontrer. On parle de vous, dans le coin.']);
  B('meet.ok', ['Enchanté.', 'Bien. Retenu.', 'Ah, un nouveau visage.']);
  B('meet.bad', ['Hm. Ce nom, je l’ai déjà entendu. Pas en bien.', 'Ah. Vous, donc.']);
  B('meet.recip', ['Moi, c’est <full>.', 'Je m’appelle <full>, pour répondre à la politesse.', 'Et moi, <full>.']);
  N.pcIntroLine = function (S) {
    const pc = S.pc, V0 = V(S.loc.village);
    const parts = ['Je m’appelle ' + pc.name + (pc.clan !== 'aucun' ? ', du clan ' + A.CLANS[pc.clan].nom : '') + '.'];
    if (pc.village !== S.loc.village) parts.push('Je viens de ' + V(pc.village).court + '.'); else if (pc.rankIdx >= 1) parts.push('Je suis ' + A.GRADES[pc.rankIdx].nom + ' de ' + V0.court + '.');
    return parts.join(' ');
  };
  N.reveal = function (S, n) {
    n.known = 1; n.seen = 1; S.flags.metCount = (S.flags.metCount || 0) + 1;
    E.sys(S, '🪪 Tu connais maintenant le nom de ' + n.full + '.');
  };
  N.who_act = function (S, n) {
    E.advance(S, 0.1);
    if (N.isKnown(n)) { E.narr(S, [A.say('<nom> connaissait déjà le nom de <npc.nom>. Il préféra demander autre chose.', N.ctx(S, n))]); return; }
    if (n.disp <= -30) { E.narr(S, [N.says(S, n, 'Mon nom ? Tu ne le sauras pas.')], 'dial'); n.disp = A.clamp(n.disp - 1, -100, 100); return; }
    E.push(S, 'pc', N.tutoie(S, n) ? 'Qui es-tu ?' : 'Qui êtes-vous ?');
    const c = N.ctx(S, n, { full: n.full, nomPrenom: n.nom });
    const first = A.say(n.disp < 0 ? '#intro.nom.sec#' : '#intro.nom#', c);
    const role = n.traits.indexOf('taciturne') >= 0 ? '' : ' ' + A.say('#intro.role.' + (A.ROLE_ACT[n.role] || 'voyageur') + '#', c);
    const clan = n.clan !== 'aucun' && n.traits.indexOf('taciturne') < 0 ? ' ' + A.say('Du clan ' + A.CLANS[n.clan].nom + '.', c) : '';
    const foreign = n.village !== S.loc.village ? ' ' + A.say('Je viens de ' + V(n.village).court + '.', c) : '';
    E.narr(S, [N.says(S, n, first + clan + role + foreign)], 'dial');
    N.reveal(S, n); n.disp = A.clamp(n.disp + 1, -100, 100);
  };
  N.me_act = function (S, n) {
    E.advance(S, 0.1);
    if (n.knowsMe) { E.narr(S, [A.say('<nom> s’était déjà présenté<e>. Il n’y avait pas lieu de le refaire.', A.ctx(S))]); return; }
    E.push(S, 'pc', N.pcIntroLine(S)); n.knowsMe = 1;
    const pc = S.pc, fame = (pc.rep[pc.village] || 0) + (pc.clan !== 'aucun' && A.CLANS[pc.clan].tier === 'majeur' ? 4 : 0);
    const kind = fame >= 8 || n.disp >= 35 ? 'good' : n.disp < -15 || (n.village !== pc.village && W && W.rel && W.rel(S, pc.village, n.village) <= -40) ? 'bad' : 'ok';
    const bonus = kind === 'good' ? 3 : kind === 'bad' ? -3 : 1;
    n.disp = A.clamp(n.disp + bonus, -100, 100);
    E.narr(S, [N.says(S, n, A.say('#meet.' + kind + '#', N.ctx(S, n)))], 'dial');
    if (!N.isKnown(n) && kind !== 'bad') {
      E.narr(S, [N.says(S, n, A.say('#meet.recip#', N.ctx(S, n, { full: n.full })))], 'dial'); N.reveal(S, n);
    }
  };

  /* ================= ABORDER ================= */
  B('approach', ['<nom> s’approcha <whoDe>.', '<nom> adressa un signe de tête <whoA>.', '<nom> s’arrêta devant <who>, sans se presser.', '<nom> s’avança vers <who>, et attendit qu’on le remarque.']);
  B('approach.fam', ['<nom> s’assit près de <who>.', '<nom> chercha <who> du regard, puis s’approcha.']);
  B('dial.grudge', ['Tu as du culot de revenir ici, après ce que tu as dit.', 'Je n’ai pas oublié ce qui s’est passé. Je me demande si toi, si.', 'Toi. Fais attention à ce que tu dis, cette fois.']);
  E.talkTo = function (S, id) {
    const n = S.npcs[id]; S.mode = 'dialogue'; S.scene.talk = id; S.scene.sub = null;
    const first = !(n.met > 0); n.met = (n.met || 0) + 1;
    const c = N.ctx(S, n);
    const out = [A.say(n.fixed === 'family' ? '#approach.fam#' : '#approach#', c)];
    E.narr(S, out);
    const greet = (n.grudge && n.grudge > abs(S)) ? 'grudge' : 'salut';
    E.narr(S, [N.says(S, n, A.say('#dial.' + greet + '#', N.ctx(S, n, { known: !first })))], 'dial');
    if (first) n.disp = A.clamp(n.disp + 1, -100, 100);
    N.who(S, n, { mark: true });
    E.advance(S, 0.1);
  };

  /* ================= SUJETS ================= */
  B('news.intro', ['Les nouvelles ? Écoutez bien, parce que je ne le répéterai pas :', 'Hm. Il se dit quelque chose, en ce moment :', 'Oh, il y en a toujours. Tenez :']);
  B('small.matin', ['Belle matinée, malgré tout. On respire mieux avant que la ville ne s’emballe.', 'Tôt levé, tôt fatigué. Mais le matin a ses compensations.']);
  B('small.apres', ['Ces après-midi qui n’en finissent pas… On ne sait jamais s’il faut travailler ou rêvasser.', 'Le temps passe étrangement, à cette heure.']);
  B('small.soir', ['Les soirs ici ont leur charme, à condition de ne rien avoir à faire.', 'La lumière baisse, les gens parlent plus bas. J’aime bien cette heure.']);
  B('small.nuit', ['Qui traîne dehors à cette heure ? À moins que ce ne soit moi, l’intrus.', 'La nuit rend les gens plus sincères. Ou plus bêtes. Je n’ai pas encore tranché.']);
  B('small.pluie', ['Encore de la pluie. On finirait par s’y habituer, si on n’avait pas déjà les pieds mouillés.']);
  B('small.neige', ['Tout ce blanc… Ça étouffe les bruits, et les mauvaises idées.']);
  B('small.sable', ['Ce sable dans les dents, partout, tout le temps. On finit par le trouver dans ses rêves.']);
  B('small.brume', ['Dans cette brume, on ne distingue plus les amis des autres.']);
  B('small.vent', ['Ce vent me rend nerveux. Il remue des choses que j’avais rangées.']);
  B('small.clair', ['Un beau ciel, pour une fois. Profitons-en avant que ça tourne.']);
  B('small.couvert', ['Un ciel gris à ne pas mettre un chat dehors. Ça me va très bien, curieusement.']);
  B('small.orage', ['Ça gronde. Ça sent la foudre, les nerfs à vif et les mauvaises décisions.']);
  const REVE = {
    marchand: ['Un jour, j’aurai une vraie boutique, avec une enseigne à mon nom.', 'Voir la mer. Je n’ai jamais quitté la rue, et j’aimerais au moins la voir une fois.'],
    garde: ['Une retraite tranquille. Un jardin, trois poules, personne à qui crier dessus.', 'Qu’on me donne enfin un poste où il se passe quelque chose.'],
    instructeur: ['Qu’un de mes élèves devienne meilleur que moi. Un seul.', 'Fermer ma classe un jour, parce que le monde n’aura plus besoin de ninjas.'],
    enfant: ['Je veux devenir un héros. Un vrai, avec une cape.', 'Manger autant que je veux, tous les jours.'],
    ninja: ['Survivre assez longtemps pour voir mes enfants grandir.', 'Un jour sans mission. Rien qu’un.'],
    ancien: ['Qu’on se souvienne de moi sans trop d’indulgence. Ce serait honnête.', 'Revoir quelqu’un qui est parti, avant que le temps ne finisse.'],
    artisan: ['Faire une pièce parfaite. Une seule. Et ne plus rien toucher ensuite.', 'Léguer mon atelier à quelqu’un qui l’aimerait.'],
    moine: ['Trouver ce que je cherche depuis quarante ans. Même si c’est un rien.', 'Qu’on cesse d’avoir besoin de prières.'],
    informateur: ['Un jour, savoir quelque chose que personne d’autre ne sait. Vraiment personne.', 'Prendre ma retraite avant que quelqu’un ne me retire d’office.'],
    medecin: ['Qu’on invente un remède à ce que je n’ai jamais su guérir.', 'Dormir une nuit entière.'],
    noble: ['Que ma famille reste respectable, quoi qu’il m’en coûte.', 'Me tromper de vie, juste une fois, pour voir.'],
    voyageur: ['Voir le bout de la carte. Et trouver qu’il y en a encore.', 'Un endroit où m’arrêter, sans en avoir envie.'],
    eleve: ['Devenir Genin, puis le meilleur de ma classe.', 'Que personne ne se moque de moi à l’examen.']
  };
  for (const r in REVE) B('about.reve.' + r, REVE[r]);
  B('about.peur', ['Ce que je crains ? Qu’on découvre un jour que je ne suis pas à la hauteur.', 'Je ne dors pas bien, depuis un certain jour. Je ne vous dirai pas lequel.', 'Je crains de perdre quelqu’un. Je ne dirai pas qui, pour ne pas lui porter la poisse.', 'On a tous peur de quelque chose. Moi, c’est de rester seul trop longtemps.']);
  const ABT = { prudent: 'Je réfléchis longtemps avant d’agir. On m’a souvent dit que cela me coûtait des occasions. Ça m’a aussi évité quelques enterrements.', impulsif: 'Je fonce, et je réfléchis après. C’est une méthode, disons.', loyal: 'Quand je donne ma parole, je la tiens. Quoi qu’il m’en coûte.', ambitieux: 'Je ne compte pas rester au même endroit toute ma vie. Autant le savoir.', 'rêveur': 'On me dit que je suis dans la lune. Je trouve la lune plutôt agréable.', sceptique: 'Je ne crois que ce que je vois. Et encore, je vérifie.', fier: 'Je tiens à mon nom. Ce n’est pas de l’orgueil : c’est tout ce qu’on ne peut pas m’enlever.', doux: 'Je préfère toujours une solution qui ne fait pas de mal. Ça paraît idiot, jusqu’à ce que ça marche.', rancunier: 'Je n’oublie pas. Ce n’est pas une menace : c’est un fait.', curieux: 'Je veux tout savoir. Et ça m’a déjà causé des ennuis.', taciturne: 'Je parle peu. Les gens disent que c’est un défaut. Moi, j’y vois une économie.', blagueur: 'Je ris de tout. Y compris de ce qui ne s’y prête pas, malheureusement.', 'discipliné': 'La routine, c’est ce qui tient le monde debout. Et moi avec.', cruel: 'On me dit dur. Je dis seulement que le monde l’est plus que moi.', compatissant: 'Je ne supporte pas de voir quelqu’un souffrir sans rien faire.', calculateur: 'Chaque geste a un prix. Je préfère le connaître avant de payer.' };
  for (const k in ABT) B('about.trait.' + k, [ABT[k]]);
  N.aboutNeed = [-5, 10, 30, 50];
  N.about = function (S, n) {
    const idx = n.abt || 0; E.advance(S, 0.3);
    if (idx > 3) { E.narr(S, [N.says(S, n, 'Je crois que vous en savez assez sur moi. Pour l’instant.')], 'dial'); return; }
    if (n.disp < N.aboutNeed[idx]) { E.narr(S, [N.says(S, n, A.say('#dial.refus#', N.ctx(S, n)))], 'dial'); return; }
    const c = N.ctx(S, n); let line, fact;
    if (idx === 0) { line = A.say('#dial.role.' + (A.ROLE_ACT[n.role] || 'voyageur') + '#', c); fact = 'Métier : ' + N.noun(n) + '.'; }
    else if (idx === 1) { const t = A.pick(n.traits); line = A.say('#about.trait.' + t + '#', c); fact = 'Caractère : ' + t + '.'; }
    else if (idx === 2) { line = A.say('#about.reve.' + (A.ROLE_ACT[n.role] || 'voyageur') + '#', c); fact = 'Un rêve : ' + line.replace(/\s+/g, ' ').slice(0, 70) + '…'; }
    else { line = A.say('#about.peur#', c); fact = 'Une peur secrète.'; }
    E.narr(S, [N.says(S, n, line)], 'dial'); n.facts = n.facts || []; n.facts.push(fact); n.abt = idx + 1; n.disp = A.clamp(n.disp + 2, -100, 100);
    if (idx >= 2) E.sys(S, '🧠 Tu en sais plus sur ' + n.nom + '.');
  };
  N.small = function (S, n) {
    E.advance(S, 0.2);
    const tk = A.timeKey(S.world.hour), wk = S.world.weather;
    const pool = [].concat(A.banks['small.' + (tk === 'aube' ? 'matin' : tk === 'midi' ? 'apres' : tk)] || [], A.banks['small.' + wk] || []);
    const line = A.pick(pool) || 'Le temps passe.';
    E.narr(S, [N.says(S, n, line)], 'dial'); N.bump(S, n, 'small', 2);
  };
  /** Gain de relation avec rendements décroissants par jour. */
  N.bump = function (S, n, key, d) {
    const day = abs(S); if (n.day !== day) { n.day = day; n.today = {}; }
    const c = (n.today[key] = (n.today[key] || 0) + 1);
    if (d > 0 && c > 2) d = Math.max(0, Math.ceil(d * 0.25));
    n.disp = A.clamp(n.disp + d, -100, 100); return d;
  };

  /* ================= TONS ================= */
  N.tone = function (S, n, id) {
    const T = TONES[id], pc = S.pc; if (!T) return;
    E.advance(S, T.h);
    E.push(S, 'pc', pcLine(S, id, n));
    const tz = N.taste(n, id); let d = T.base + tz.p * 5 - tz.m * 6;
    let roll = null; if (T.st) { roll = E.rollCheck(S, T.st, T.dc + Math.floor(Math.max(0, n.lvl || 1) / 2)); d += roll.ok ? 3 : -3; if (roll.fumble) d -= 3; if (roll.crit) d += 2; }
    if (id === 'confide') d = n.disp >= 10 ? d : Math.min(d, 0);
    if (id === 'excuse') d = (n.disp < 0 || (n.grudge && n.grudge > abs(S))) ? d + 5 : 1;
    if (['compliment', 'blague', 'flatter', 'confide'].indexOf(id) >= 0 && n.disp <= -30) d = Math.min(d, 0);
    if (id === 'flatter' && n.traits.indexOf('sceptique') >= 0) d -= 2;
    const kind = d >= 4 ? 'good' : d >= 0 ? 'ok' : 'bad';
    const c = N.ctx(S, n);
    E.narr(S, [N.says(S, n, A.say('#tone.' + id + '.' + kind + '#', c))], 'dial');
    const applied = N.bump(S, n, id, Math.round(d));
    if (d < 0) n.disp = A.clamp(n.disp, -100, 100);
    if (applied !== 0 || d !== 0) E.sys(S, (n.nom && N.isKnown(n) ? n.nom : 'Il') + ' ' + (d > 0 ? '😊 apprécie' : d < 0 ? '😠 apprécie mal' : 'reste de marbre') + ' (relation ' + (applied >= 0 ? '+' : '') + applied + ').');
    // conséquences
    if (id === 'excuse' && d > 1) n.grudge = 0;
    if (id === 'insulte') { n.grudge = abs(S) + 4; if (n.disp < -20 && ['ninja', 'garde', 'instructeur'].indexOf(n.role) >= 0 && A.chance(0.4)) { E.narr(S, [A.say('<npc.nom> serra les poings. « Dehors. Maintenant. »', c)]); return A.C.start(S, { npcId: n.id, provoke: true }); } }
    if (id === 'menace') { n.grudge = abs(S) + 6; if (['ninja', 'garde', 'instructeur'].indexOf(n.role) >= 0 && A.chance(0.55) || n.traits.indexOf('fier') >= 0 && A.chance(0.35)) { E.narr(S, [A.say('<npc.nom> n’attendit pas la fin de la phrase.', c)]); return A.C.start(S, { npcId: n.id, provoke: true }); } }
    if (id === 'intimide') { n.grudge = abs(S) + 3; if (roll && roll.ok && kind !== 'bad') { const g = A.int(20, 60); E.narr(S, [A.say('Sous la pression, <npc.nom> céda un peu, et glissa quelques pièces ou un renseignement pour qu’on le laisse tranquille.', c)]); pc.ryo += g; E.sys(S, '+' + g + ' ryō'); pc.rep[pc.village] = (pc.rep[pc.village] || 0) - 1; } }
    if (id === 'defie' && kind !== 'bad') { E.narr(S, [A.say('Un cercle se forma, ou à peu près : <npc.nom> se mit en garde.', c)]); return A.C.start(S, { npcId: n.id, spar: true }); }
    if (id === 'confide' && kind === 'good') { N.about(S, n); }
    if (id === 'blague' && roll && roll.crit) E.applyFx(S, { stress: -6 });
  };

  /* ================= CONSEIL, NOUVELLES ================= */
  N.news = function (S, n) {
    E.advance(S, 0.3); const c = N.ctx(S, n);
    const line = A.pick(A.banks['dial.rumeur.' + n.village] && A.chance(0.7) ? A.banks['dial.rumeur.' + n.village] : A.banks['dial.rumeur.generic']);
    E.narr(S, [N.says(S, n, A.say('#news.intro#', c) + ' ' + line)], 'dial'); E.gainXp(S, 1); N.bump(S, n, 'news', 1);
    if (n.role === 'informateur' && A.chance(0.5) && S.w && S.w.news.length) E.narr(S, [N.says(S, n, 'Et ce qui court dans le monde : ' + S.w.news[0].t.replace(/«\s?|\s?»/g, ''))], 'dial');
  };
  N.advice = function (S, n) {
    E.advance(S, 0.3); E.narr(S, [N.says(S, n, A.say('#dial.conseil#', N.ctx(S, n)))], 'dial');
    if (n.disp > 20 && A.chance(0.3)) E.gainXp(S, 3); N.bump(S, n, 'advice', 1);
  };
  N.directions = function (S, n) {
    E.advance(S, 0.2); const L = A.placesOf(S.loc.village).filter((p) => p.type !== 'sauvage' && p.id !== S.loc.place);
    const by = (t) => L.filter((p) => p.type === t).map((p) => A.leLieu(p.nom));
    const parts = [];
    if (by('pouvoir').length) parts.push('Le bureau des missions et l’audience : ' + by('pouvoir')[0] + '.');
    if (by('academie').length) parts.push('Les cours : ' + by('academie')[0] + '.');
    if (by('marche').length) parts.push('Pour acheter ou trouver du travail : ' + by('marche')[0] + '.');
    if (by('terrain').length) parts.push('Pour s’entraîner : ' + by('terrain')[0] + '.');
    if (by('temple').length) parts.push('Pour le calme : ' + by('temple')[0] + '.');
    E.narr(S, [N.says(S, n, 'Tu cherches quelque chose ? ' + parts.join(' '))], 'dial');
  };

  /* ================= AFFAIRES PAR RÔLE ================= */
  N.heal = function (S, n) {
    const pc = S.pc; if (pc.ryo < 40) { E.sys(S, 'Il faut 40 ryō.'); return; }
    pc.ryo -= 40; E.advance(S, 1); pc.hp = pc.hpMax; pc.poisoned = false; pc.fatigue = A.clamp(pc.fatigue - 10, 0, 100);
    E.narr(S, [A.say('<npc.nom> examina <nom>, palpa, appliqua un baume qui piquait, enroula un bandage. Une heure plus tard, <nom> se sentait presque neuf.', N.ctx(S, n))]); N.bump(S, n, 'heal', 1);
  };
  N.bless = function (S, n) {
    const pc = S.pc; if (pc.ryo < 10) { E.sys(S, 'Il faut 10 ryō pour l’offrande.'); return; }
    pc.ryo -= 10; E.advance(S, 0.5); E.applyFx(S, { stress: -15, fat: -4 });
    E.narr(S, [A.say('<npc.nom> récita quelques mots anciens et traça un signe sur le front de <nom>. Rien ne changea, sinon tout : la poitrine se desserra un peu.', N.ctx(S, n))]);
  };
  N.lesson = function (S, n) {
    const pc = S.pc; if (n.disp < -5) { E.narr(S, [N.says(S, n, A.say('#dial.demande#', N.ctx(S, n)))], 'dial'); return; }
    if (pc.ryo < 30) { E.sys(S, 'Il faut 30 ryō pour une leçon particulière.'); return; }
    const k = 'les_' + n.id + '_' + abs(S); if (S.flags[k]) { E.narr(S, [N.says(S, n, 'Une leçon par jour. Revenez demain, avec une tête reposée.')], 'dial'); return; } S.flags[k] = 1;
    pc.ryo -= 30; const stat = pc.focus || A.pick(A.STAT_IDS); E.advance(S, 3); pc.fatigue = A.clamp(pc.fatigue + 12, 0, 100);
    pc.trainProg = pc.trainProg || {}; pc.trainProg[stat] = (pc.trainProg[stat] || 0) + 14;
    if (pc.trainProg[stat] >= 30 + pc.stats[stat] * 8 && pc.stats[stat] < 4 + pc.rankIdx + (pc.clan !== 'aucun' ? 2 : 1)) { pc.stats[stat]++; pc.trainProg[stat] = 0; E.derive(pc); E.sys(S, A.STAT_NAME[stat] + ' +1.'); }
    E.narr(S, [A.say('<npc.nom> corrigea <nom> sans pitié et sans haine, geste par geste, jusqu’à ce que le corps comprenne ce que l’esprit refusait. ' + A.say('#entrain.' + stat + '#', N.ctx(S, n)), N.ctx(S, n))]); E.gainXp(S, 5);
  };
  N.story = function (S, n) {
    E.advance(S, 0.8); const L = A.CODEX.filter((e) => (e.v === 'all' || e.v === n.village) && !e.secret && !S.codex[e.id]);
    if (!L.length) { E.narr(S, [N.says(S, n, 'Je t’ai déjà tout raconté, je crois. Les vieux se répètent, mais pas à ce point.')], 'dial'); return; }
    const e = A.pick(L); S.codex[e.id] = 1;
    E.narr(S, [A.say('#dial.raconte#', N.ctx(S, n)), '« ' + e.texte.replace(/«\s?/g, '“').replace(/\s?»/g, '”') + ' »'], 'dial'); E.sys(S, '📖 Codex : ' + e.titre); E.gainXp(S, 2); N.bump(S, n, 'story', 2);
  };
  N.play = function (S, n) {
    E.advance(S, 1); N.bump(S, n, 'play', 3); E.applyFx(S, { stress: -5, fat: 3 });
    E.narr(S, [A.say('<nom> et <npc.nom> jouèrent un moment : un concours de lancer, un pari idiot, une course jusqu’au bout de la rue. Ni l’un ni l’autre ne voulut perdre. Ni l’un ni l’autre ne voulut arrêter.', N.ctx(S, n))]);
  };
  N.meal = function (S, n) {
    const pc = S.pc; if (pc.ryo < 25) { E.sys(S, 'Il faut 25 ryō.'); return; }
    const k = 'meal_' + n.id + '_' + abs(S); if (S.flags[k]) { E.narr(S, [N.says(S, n, 'Pas deux fois dans la même journée ! Ma ceinture n’en peut plus.')], 'dial'); return; } S.flags[k] = 1;
    pc.ryo -= 25; E.advance(S, 1.5); E.applyFx(S, { stress: -6, fat: -6, hp: 5 }); n.disp = A.clamp(n.disp + 5, -100, 100);
    E.narr(S, [A.say('Ils mangèrent côte à côte, dans un petit restaurant qui sentait la friture et la sauce. <npc.nom> raconta une histoire, <nom> en raconta une autre. À la fin, on se disputa l’addition, pour la forme.', N.ctx(S, n))]);
    if ((n.abt || 0) < 4 && n.disp >= N.aboutNeed[n.abt || 0]) N.about(S, n);
  };
  N.gift = function (S, n) {
    const pc = S.pc; if (pc.ryo < 20) { E.sys(S, 'Pas assez de ryō.'); return; }
    pc.ryo -= 20; E.advance(S, 0.1);
    let d = 6 + (n.traits.indexOf('ambitieux') >= 0 || n.traits.indexOf('calculateur') >= 0 ? 3 : 0) - (n.traits.indexOf('fier') >= 0 ? 2 : 0);
    d = N.bump(S, n, 'gift', d);
    E.narr(S, [A.say('<nom> tendit un petit présent <whoA>, qui le prit avec un regard plus doux.', N.ctx(S, n))]);
    if (d > 0) E.sys(S, '🎁 relation +' + d);
  };

  /* ================= MENUS DE DIALOGUE ================= */
  const adult = (S, n) => S.pc.age >= 18 && n.age >= 18 && Math.abs(n.age - S.pc.age) <= 12 && ['enfant', 'eleve', 'ancien'].indexOf(n.role) < 0;
  const dch = (id, label, t, arg, hint, tags) => ({ id, label, a: { t, arg }, hint, kind: 'dialogue', tags });
  N.bizItems = function (S, n) {
    const L = [], r = n.role;
    if (r === 'marchand') L.push(dch('b_shop', '🛒 Voir sa marchandise', 'menu_shop', null, 'Boutique', ['argent']));
    if (r === 'informateur') L.push(dch('b_info', '💰 Acheter une information (60 ryō)', 'buyinfo', null, 'Peut révéler un secret', ['argent', 'curiosite']));
    if (n.id === S.cast.kage || n.fixed === 'kage' || n.pow === 'kage') L.push(dch('b_job', '📜 Recevoir les ordres du Kage', 'npc_job', null, 'Missions officielles', ['devoir', 'ambition']));
    if (r === 'medecin') L.push(dch('b_heal', '🩺 Se faire soigner (40 ryō, 1 h)', 'd_heal', null, 'PV pleins, poison soigné', ['douceur']));
    if (r === 'moine') L.push(dch('b_bless', '🕯 Demander une bénédiction (10 ryō)', 'd_bless', null, 'Apaise le stress', ['humilite']));
    if (r === 'instructeur') L.push(dch('b_les', '🥋 Demander une leçon (30 ryō, 3 h)', 'd_lesson', null, 'Progression de caractéristique', ['ambition']));
    if (r === 'ancien') L.push(dch('b_story', '📖 Lui demander de raconter une histoire', 'd_story', null, 'Codex', ['curiosite']));
    if (r === 'enfant' || r === 'eleve') L.push(dch('b_play', '🎲 Jouer ensemble (1 h)', 'd_play', null, 'Détente', ['humour', 'social']));
    if (r === 'garde' || r === 'voyageur' || r === 'marchand' || r === 'informateur') L.push(dch('b_dir', '🧭 Demander son chemin', 'd_dir', null, 'Lieux du village', ['curiosite']));
    return L;
  };
  E.dialogueChoices = function (S) {
    const n = S.npcs[S.scene.talk]; const L = []; const sub = S.scene.sub;
    const back = () => L.push(dch('tb', '↩ Autre chose', 'topic', 'back', '', []));
    if (sub === 'topics') {
      E.topics(S, n).slice(0, 14).forEach((t, i) => L.push(dch('tp' + i, (t.secret ? '🔒 ' : '❓ ') + t.titre, 'ask', t.id, '', ['curiosite'])));
      back(); return L;
    }
    if (sub === 'talk') {
      L.push(dch('t_news', '👂 « Quelles nouvelles ? »', 'd_news', null, 'Rumeurs', ['curiosite', 'social']));
      L.push(dch('t_small', '☁ Parler de la journée', 'd_small', null, 'Faire connaissance', ['social']));
      L.push(dch('t_q', '❓ Poser une question sur le monde…', 'topic', 'topics', 'Codex', ['curiosite']));
      L.push(dch('t_adv', '🧭 Demander conseil', 'd_advice', null, '', ['curiosite']));
      L.push(dch('t_about', '🪞 L’interroger sur lui-même', 'd_about', null, (n.abt || 0) < 4 ? 'Dépend de la confiance (' + Math.min(n.abt || 0, 4) + '/4 appris)' : 'Tu sais l’essentiel', ['curiosite', 'social']));
      back(); return L;
    }
    if (sub === 'tone') {
      const known = n.met >= 2 && N.isKnown(n);
      ['compliment', 'blague', 'flatter', 'confide', 'defie', 'intimide', 'menace', 'insulte'].forEach((id) => {
        const T = TONES[id]; let hint = T.hint;
        if (known) { const tz = N.taste(n, id); if (tz.p > tz.m) hint = '😊 Il aimera. ' + hint; else if (tz.m > tz.p) hint = '😠 Il n’aimera pas. ' + hint; }
        L.push(dch('to_' + id, T.l, 'd_tone', id, hint, T.tags));
      });
      if (n.disp < 10 || (n.grudge && n.grudge > abs(S))) L.push(dch('to_excuse', TONES.excuse.l, 'd_tone', 'excuse', TONES.excuse.hint, TONES.excuse.tags));
      back(); return L;
    }
    if (sub === 'bond') {
      L.push(dch('g_gift', '🎁 Offrir un petit présent (20 ryō)', 'd_gift', null, 'Relation +', ['douceur', 'social']));
      if (n.disp >= 15) L.push(dch('g_meal', '🍜 Partager un repas (25 ryō, 1 h 30)', 'd_meal', null, 'Relation +, stress −', ['social', 'douceur']));
      if (n.disp >= 30 && !n.ally && (Math.abs(n.age - S.pc.age) <= 12 || n.fixed === 'family') && n.role !== 'ancien') L.push(dch('w_f', '🤝 Proposer de devenir amis', 'w_friend', null, 'Un lien durable.', ['social', 'douceur']));
      if (n.ally) L.push(dch('w_fv', '🙏 Demander un service', 'w_favor', null, 'Un ami peut aider.', ['social']));
      if (n.role === 'instructeur' || n.role === 'ninja' || n.ally) L.push(dch('g_train', '🥋 S’entraîner avec lui', 'npc_train', null, 'Combat d’entraînement', ['ambition', 'violence']));
      if (adult(S, n) && n.disp >= 40 && !n.partner) L.push(dch('w_d', '💞 L’inviter à dîner, doucement', 'w_date', null, 'Romance (adultes).', ['social']));
      if (n.partner && S.w && S.w.spouse !== n.id) L.push(dch('w_d2', '💞 Passer la soirée ensemble', 'w_date', null, 'Couple.', ['social', 'douceur']));
      if (n.partner && (n.love || 0) >= 5 && n.disp >= 70 && S.w && !S.w.spouse) L.push(dch('w_p', '💍 Demander sa main', 'w_propose', null, 'Mariage.', ['social']));
      back(); return L;
    }
    if (sub === 'biz') { N.bizItems(S, n).forEach((x) => L.push(x)); back(); return L; }
    // niveau principal
    if (!N.isKnown(n)) L.push(dch('d_who', N.tutoie(S, n) ? '🗣 « Qui es-tu ? »' : '🗣 « Qui êtes-vous ? »', 'd_who', null, 'Demander son nom', ['curiosite']));
    if (!n.knowsMe) L.push(dch('d_me', '🙋 Se présenter : « Je m’appelle ' + S.pc.name + '. »', 'd_me', null, 'Il se présentera peut-être en retour', ['social']));
    L.push(dch('d_talk', '💬 Discuter…', 'd_sub', 'talk', 'Nouvelles, questions, conseils, faire connaissance'));
    L.push(dch('d_tone', '🎭 Adopter un ton…', 'd_sub', 'tone', 'Compliment, humour, défi, intimidation…'));
    if (n.met >= 1) L.push(dch('d_bond', '🤝 Faire un geste…', 'd_sub', 'bond', 'Cadeau, repas, amitié, entraînement' + (adult(S, n) ? ', romance' : '')));
    if (N.bizItems(S, n).length) L.push(dch('d_biz', '💼 Affaires…', 'd_sub', 'biz', 'Ce qu’il peut faire pour toi'));
    L.push(dch('dq', '👋 Prendre congé', 'leave', null, '', []));
    return L;
  };
  E.topic = function (S, arg) {
    const n = S.npcs[S.scene.talk]; if (!n) return;
    if (arg === 'back') { S.scene.sub = null; return; }
    if (arg === 'topics') { S.scene.sub = 'topics'; E.narr(S, A.say('<nom> réfléchit, puis choisit sa question.', N.ctx(S, n))); return; }
    if (arg === 'role') return N.who_act(S, n);
    if (arg === 'rumeur') return N.news(S, n);
    if (arg === 'conseil') return N.advice(S, n);
  };
  const oldEAsk = E.ask;
  E.ask = function (S, id) { oldEAsk(S, id); };
  const oldAct = E.act;
  E.act = function (S, a) {
    const n = S.npcs[S.scene.talk];
    switch (a.t) {
      case 'd_sub': S.scene.sub = a.arg; return;
      case 'd_who': return N.who_act(S, n);
      case 'd_me': return N.me_act(S, n);
      case 'd_news': return N.news(S, n);
      case 'd_small': return N.small(S, n);
      case 'd_advice': return N.advice(S, n);
      case 'd_about': return N.about(S, n);
      case 'd_tone': S.scene.sub = null; return N.tone(S, n, a.arg);
      case 'd_gift': return N.gift(S, n);
      case 'd_meal': return N.meal(S, n);
      case 'd_heal': return N.heal(S, n);
      case 'd_bless': return N.bless(S, n);
      case 'd_lesson': return N.lesson(S, n);
      case 'd_story': return N.story(S, n);
      case 'd_play': return N.play(S, n);
      case 'd_dir': return N.directions(S, n);
      case 'gift': return N.gift(S, n);
    }
    return oldAct(S, a);
  };
  // quitter le dialogue
  E.leave = function (S) {
    const n = S.npcs[S.scene.talk];
    if (n) E.narr(S, [N.says(S, n, A.say('#dial.adieu#', N.ctx(S, n)))], 'dial');
    S.mode = 'free'; S.scene.talk = null; S.scene.sub = null; E.advance(S, 0.05);
  };
  // les offenses s'estompent avec le temps
})();
