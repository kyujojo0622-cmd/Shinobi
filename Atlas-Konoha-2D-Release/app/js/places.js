/* Atlas GM FR — Lieux et temps : menus propres à chaque lieu, horloge, horaires, trajets avec durée,
   présence des gens selon l'heure, domaines de clan, voyage en étapes. Chaque action coûte du temps. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, W = A.W, B = A.bank, N = A.N;
  const P = (A.P = {});
  const V = (id) => A.VILLAGES[id];
  const absH = (S) => (S.world.year * 360 + S.world.day) * 24 + S.world.hour;
  const absD = (S) => S.world.year * 360 + S.world.day;

  /* ================= LIEUX AJOUTÉS : portes, route, domaines de clan ================= */
  P.DOMAIN = { senju: 'senju', uchiha: 'uchiha', hyuga: 'hyuga', aburame: 'aburame', ayatsuri: 'atelier', mugen: 'mugen', hotai: 'hotai', toka: 'serres', kajino: 'casino', kabi: 'serrechamp', shirogane: 'atelier' };
  A.VILLAGE_IDS.forEach((v) => {
    const L = A.PLACES[v], vi = V(v), mais = L.find((p) => p[0] === 'maison') || L[0];
    if (!L.some((p) => p[0] === 'portes')) L.push(['portes', 'Les portes de ' + vi.court, 'portes', ['pierre', 'vent', 'foule'], 'Les portes de ' + vi.court + ' s’ouvrent sur la route : des gardes, des charrettes, des voyageurs qui entrent ou sortent sans se regarder.', 'Les gardes notent chaque entrée sur un registre. Un panneau indique les villages voisins et le nombre de jours de marche.']);
    if (!L.some((p) => p[0] === 'route')) L.push(['route', 'La route', 'sauvage', ['vent', 'silence', 'foret'], 'Un ruban de terre battue entre deux horizons, que l’on ne reconnaît qu’à l’usure des pas.', 'La route serpente, indifférente à ceux qui la suivent. Parfois, une borne, un puits, une trace de campement.']);
    vi.clans.forEach((cid) => {
      const C = A.CLANS[cid]; if (!C) return;
      if (P.DOMAIN[cid] && L.some((p) => p[0] === P.DOMAIN[cid])) return;
      const id = 'dom_' + cid; P.DOMAIN[cid] = id;
      if (!L.some((p) => p[0] === id)) L.push([id, 'Domaine ' + C.nom, 'clan', (mais[3] || []).slice(0, 2).concat(['silence']), 'Le domaine du clan ' + C.nom + ' : ' + (C.sub || 'un nom qui pèse'), (C.desc || '').split('. ')[0] + '. Les murs gardent l’odeur de ceux qui y ont toujours vécu.']);
    });
  });
  A.PLACE_ACTIONS.portes = ['gossip'];
  P.clanOfPlace = (id) => Object.keys(P.DOMAIN).find((c) => P.DOMAIN[c] === id) || null;
  P.homeId = function (S) { const pc = S.pc; if (S.arc && S.arc.id === 'seigetsu') return 'maison'; if (pc.clan !== 'aucun' && A.PLACES[pc.village].some((p) => p[0] === P.DOMAIN[pc.clan])) return P.DOMAIN[pc.clan]; return 'maison'; };
  P.isHome = (S) => S.loc.village === S.pc.village && S.loc.place === P.homeId(S);
  P.homeName = (S) => A.placeOf(S.pc.village, P.homeId(S)).nom;

  /* ================= HORAIRES, ZONES, TRAJETS ================= */
  const HOURS = { academie: [8, 17], pouvoir: [8, 19], marche: [6, 22], archive: [9, 18] };
  const ZONE = { maison: 0, clan: 0, academie: 1, pouvoir: 1, marche: 1, archive: 1, temple: 1, port: 2, terrain: 2, lisiere: 2, portes: 2 };
  const ICON = { maison: '🏠', clan: '🏯', academie: '🏫', pouvoir: '📜', marche: '🛒', archive: '🗃', temple: '🕯', port: '⚓', terrain: '🥋', lisiere: '🌳', portes: '🚪' };
  const WHY = { maison: 'chez soi', clan: 'domaine de clan', academie: 'cours, étude', pouvoir: 'missions, audience', marche: 'acheter, travailler, rumeurs', archive: 'archives, secrets', temple: 'se recueillir', port: 'acheter, rumeurs', terrain: 'entraînement, combats', lisiere: 'prendre l’air', portes: 'prendre la route' };
  const hhmm = (h) => { h = ((h % 24) + 24) % 24; let m = Math.round((h - Math.floor(h)) * 60); let hh = Math.floor(h); if (m === 60) { m = 0; hh = (hh + 1) % 24; } return (hh < 10 ? '0' : '') + hh + ':' + (m < 10 ? '0' : '') + m; };
  const hLabel = (h) => (h === Math.floor(h) ? h + ' h' : hhmm(h).replace(':', ' h '));
  E.clock = (S) => hhmm(S.world.hour);
  P.dur = (h) => (h < 1 ? Math.round(h * 60) + ' min' : (h === Math.floor(h) ? h + ' h' : Math.floor(h) + ' h ' + Math.round((h - Math.floor(h)) * 60) + ' min'));
  P.isOpen = (type, hr) => { const t = HOURS[type]; return !t || (hr >= t[0] && hr < t[1]); };
  P.opensAt = (type) => (HOURS[type] ? HOURS[type][0] : 0);
  P.walk = function (S, fromId, toId) {
    const a = A.placeOf(S.loc.village, fromId), b = A.placeOf(S.loc.village, toId);
    if (fromId === toId) return 0;
    const za = ZONE[a.type] == null ? 1 : ZONE[a.type], zb = ZONE[b.type] == null ? 1 : ZONE[b.type];
    return 0.25 + 0.25 * Math.abs(za - zb);
  };
  P.night = (hr) => hr >= 21 || hr < 5.5;

  /* ================= PRÉSENCE ================= */
  const ROLES = {
    marche: ['marchand', 'marchand', 'marchand', 'informateur', 'voyageur', 'artisan', 'enfant'], academie: ['instructeur', 'instructeur', 'eleve', 'eleve', 'eleve', 'enfant'],
    pouvoir: ['garde', 'garde', 'ninja', 'ninja', 'noble'], maison: ['artisan', 'ancien', 'enfant', 'medecin'], terrain: ['ninja', 'eleve', 'eleve', 'instructeur'],
    temple: ['moine', 'moine', 'ancien'], lisiere: ['voyageur', 'enfant', 'ninja'], clan: ['ninja', 'ancien', 'artisan', 'noble'], archive: ['ancien', 'informateur', 'noble'],
    port: ['marchand', 'voyageur', 'garde', 'informateur'], portes: ['garde', 'garde', 'voyageur', 'voyageur', 'marchand']
  };
  const COUNT = { marche: [2, 4], academie: [2, 3], pouvoir: [2, 3], maison: [0, 1], terrain: [1, 2], temple: [1, 2], lisiere: [0, 2], clan: [1, 2], archive: [1, 2], port: [2, 3], portes: [2, 3] };
  const STAY = ['marchand', 'instructeur', 'garde', 'moine', 'artisan', 'medecin', 'informateur', 'noble'];
  const NIGHT_ROLES = ['ninja', 'garde', 'voyageur', 'informateur'];
  const AGES = { enfant: [6, 11], eleve: [8, 13], ninja: [16, 42], ancien: [60, 82], instructeur: [24, 50], garde: [20, 48], marchand: [25, 65], artisan: [25, 65], moine: [30, 75], informateur: [18, 60], medecin: [28, 60], noble: [30, 65], voyageur: [20, 60] };
  const placeKey = (S) => S.loc.village + '.' + S.loc.place;
  const oldPopulate = E.populate;
  E.populate = function (S) {
    const P0 = E.here(S);
    if (P0.type === 'sauvage') { const r = oldPopulate(S); S.scene.stamp = absH(S); return r; }
    const hr = S.world.hour, night = P.night(hr), here = placeKey(S), ids = [];
    const add = (id) => { if (id && ids.indexOf(id) < 0) ids.push(id); };
    // la famille, chez soi, selon l'heure
    if (P.isHome(S)) (S.cast.family || []).forEach((id) => { const n = S.npcs[id]; if (!n || n.alive === false) return; const here0 = hr < 8.5 || (hr >= 11.5 && hr < 14) || hr >= 17.5; if (A.chance(n.rel === 'serviteur' ? 0.9 : here0 ? (night && hr < 5.5 ? 0.15 : 0.85) : 0.25)) add(id); });
    // les gens qui ont leur poste ici
    Object.values(S.npcs).forEach((x) => { if (x.home === here && x.fixed !== 'family' && x.alive !== false && ids.length < 4 && (x.role === 'ninja' || !HOURS[P0.type] || P.isOpen(P0.type, hr)) && A.chance(0.7)) add(x.id); });
    // le nombre de passants
    const cnt = COUNT[P0.type] || [1, 2], want = night ? A.int(0, 1) : A.int(cnt[0], cnt[1]);
    const pool = night ? NIGHT_ROLES : (ROLES[P0.type] || ['voyageur']);
    const closed = HOURS[P0.type] && !P.isOpen(P0.type, hr);
    let guard = 0;
    while (ids.length < Math.min(4, Math.max(want, ids.length)) && guard++ < 6) {
      if (closed && A.chance(0.7)) break;
      const role = A.pick(pool);
      // un visage déjà croisé ?
      if (A.chance(0.28)) {
        const old = Object.values(S.npcs).filter((x) => x.village === S.loc.village && x.met > 0 && !x.fixed && !x.home && x.alive !== false && ids.indexOf(x.id) < 0 && (pool.indexOf(x.role) >= 0));
        if (old.length) { add(A.pick(old).id); continue; }
      }
      const clan = P0.type === 'clan' ? (P.clanOfPlace(S.loc.place) || undefined) : undefined;
      const ar = AGES[role] || [20, 50];
      const n = E.genNpc(S, { ptype: P0.type, role, clan, age: A.int(ar[0], ar[1]) });
      if (STAY.indexOf(role) >= 0 && !n.resident) n.home = here;
      add(n.id);
    }
    S.scene.npcs = ids; S.scene.talk = null; S.scene.stamp = absH(S);
    P.prune(S);
  };
  P.prune = function (S) {
    const eph = Object.values(S.npcs).filter((n) => n.eph); if (eph.length < 50) return;
    const keep = new Set(S.scene.npcs || []);
    eph.filter((n) => !n.fixed && !(n.met > 0) && !n.home && !keep.has(n.id) && !n.ally).slice(0, eph.length - 30).forEach((n) => delete S.npcs[n.id]);
  };
  /** Après quelques heures, les gens changent : on les remplace et on décrit qui arrive. */
  P.refresh = function (S) {
    if (S.mode !== 'free' || S.menu || S.journey) return;
    const P0 = E.here(S); if (P0.type === 'sauvage') return;
    if (S.scene.stamp == null) { S.scene.stamp = absH(S); return; }
    if (absH(S) - S.scene.stamp < 2.5) return;
    const before = (S.scene.npcs || []).slice();
    E.populate(S);
    const fresh = S.scene.npcs.filter((i) => before.indexOf(i) < 0).map((i) => S.npcs[i]).filter(Boolean);
    const out = [A.say('Le temps avait passé. ' + (P.night(S.world.hour) ? 'La nuit avait vidé les rues.' : 'Les gens allaient et venaient.'), A.ctx(S))];
    fresh.slice(0, 3).forEach((n) => out.push(N.presence(S, n)));
    E.narr(S, out);
  };

  /* ================= ARRIVER ================= */
  B('closed.academie', ['Les portes de l’Académie étaient closes : les cours ne reprendraient qu’à <ouvre>.', 'Pas un élève, pas un instructeur : l’Académie n’ouvrait qu’à <ouvre>.']);
  B('closed.pouvoir', ['Le bureau était fermé. Un garde, derrière la grille, fit comprendre à <nom> qu’il faudrait revenir à <ouvre>.', 'Les fenêtres de la tour restaient sombres : le service ne reprendrait qu’à <ouvre>.']);
  B('closed.marche', ['Les étals étaient repliés, les auvents baissés. Le marché ne reprendrait qu’à <ouvre>.']);
  B('closed.archive', ['La porte des archives était verrouillée. Elles ouvraient à <ouvre>.']);
  E.arrive = function (S, placeId, opts) {
    opts = opts || {};
    S.loc.place = placeId; const key = placeKey(S);
    E.populate(S);
    const c = A.ctx(S), P0 = E.here(S);
    if (!opts.silent) {
      const paras = [];
      if (opts.from) paras.push(A.say(P0.type === 'sauvage' ? '#trans.sauv#' : '#trans.aller#', c));
      const closedNow = HOURS[P0.type] && !P.isOpen(P0.type, S.world.hour) && A.banks['closed.' + P0.type];
      A.sceneText(S).slice(0, closedNow ? 1 : 99).forEach((p) => paras.push(p));
      if (closedNow) paras.push(A.say('#closed.' + P0.type + '#', Object.assign({}, c, { ouvre: hLabel(P.opensAt(P0.type)) })));
      const ppl = A.peopleText(S, S.scene.npcs.map((i) => S.npcs[i])); if (ppl.length) paras.push(ppl.join(' '));
      E.narr(S, paras);
    }
    S.visited[key] = (S.visited[key] || 0) + 1;
  };
  E.move = function (S, placeId) {
    if (S.journey) { E.narr(S, [A.say('<nom> était en route : il n’y avait pas d’autre destination que le bout du chemin, ou le retour.', A.ctx(S))]); return; }
    const t = P.walk(S, S.loc.place, placeId);
    E.advance(S, t); E.arrive(S, placeId, { from: true }); E.maybeEvent(S, 'arrive');
  };

  /* ================= REPOS, REPAS ================= */
  B('meal.famille', ['On mangea ensemble, sans se presser. Quelqu’un resservit <nom> sans lui demander.', 'Autour de la table, les conversations passaient de l’un à l’autre : la pluie, le prix du riz, un voisin. Le bruit des baguettes disait que tout allait bien.', 'Le repas fut simple et chaud. Personne ne parla de mission, ce qui était déjà un cadeau.']);
  B('meal.seul', ['<nom> mangea seul, vite, debout presque, comme on fait quand personne ne regarde.', 'Un bol de riz, un peu de poisson, du thé. Ce n’était pas un festin, et ça faisait du bien.']);
  B('agenda.eleve', ['Les cours de l’Académie commençaient à huit heures. Le terrain d’entraînement, lui, était déjà ouvert.', 'À huit heures, la cloche de l’Académie sonnerait. D’ici là, la journée appartenait à <nom>.']);
  B('agenda.shinobi', ['Le bureau des missions ouvrait à huit heures ; le terrain d’entraînement n’attendait personne.', 'La journée s’offrait : missions à la tour, entraînement au terrain, rumeurs au marché.']);
  P.meal = function (S) {
    const hr = S.world.hour; const w = hr >= 5 && hr < 10 ? 'petit-déjeuner' : hr >= 11.5 && hr < 14.5 ? 'déjeuner' : hr >= 17.5 && hr < 22 ? 'dîner' : null;
    return w;
  };
  P.eat = function (S) {
    const pc = S.pc, w = P.meal(S), c = A.ctx(S);
    if (!w) { E.narr(S, [A.say('La cuisine était froide, et <nom> n’avait pas vraiment faim. Les repas viendraient à leur heure.', c)]); return; }
    const k = 'eat_' + absD(S) + '_' + w; if (S.flags[k]) { E.narr(S, [A.say('<nom> avait déjà mangé. Un second repas n’aurait fait de bien à personne.', c)]); return; } S.flags[k] = 1;
    const fam = S.scene.npcs.map((i) => S.npcs[i]).filter((n) => n && n.fixed === 'family');
    E.advance(S, 0.75); E.applyFx(S, { fat: -6, hp: 6, stress: fam.length ? -6 : -2 });
    E.narr(S, [A.say(fam.length ? '#meal.famille#' : '#meal.seul#', c)]);
    fam.forEach((n) => { n.disp = A.clamp(n.disp + 2, -100, 100); n.met = Math.max(n.met || 0, 1); });
    if (S.world.hour < 10 && pc.rankIdx >= 0) E.narr(S, [A.say('#agenda.' + (pc.rankIdx <= 0 ? 'eleve' : 'shinobi') + '#', c)]);
  };
  E.rest = function (S, hours) {
    const pc = S.pc, c = A.ctx(S); hours = hours || 8;
    const safe = P.isHome(S) || E.here(S).type === 'maison';
    E.advance(S, hours);
    pc.fatigue = A.clamp(pc.fatigue - hours * (safe ? 10 : 6), 0, 100);
    pc.hp = Math.min(pc.hpMax, pc.hp + hours * (safe ? 5 : 3)); pc.chakra = pc.chakraMax;
    pc.stress = Math.max(0, (pc.stress || 0) - (hours >= 5 ? 8 : 2)); pc.poisoned = false;
    const agit = pc.jin && pc.jin.rage > 40 && A.chance(0.5);
    E.narr(S, [A.say(agit ? '#repos.agite#' : '#repos.ok#', c)]);
    if (pc.jin && A.chance(0.3)) E.drawEvent(S, 'sleep');
    if (S.mode === 'free' && S.world.hour < 10 && hours >= 4) { E.populate(S); const fam = S.scene.npcs.map((i) => S.npcs[i]).filter(Boolean); const out = [A.say('#agenda.' + (pc.rankIdx <= 0 ? 'eleve' : 'shinobi') + '#', c)]; fam.slice(0, 3).forEach((n) => out.push(N.presence(S, n))); E.narr(S, out); }
  };
  P.sleepHours = (S) => { let h = (6.5 - S.world.hour + 24) % 24; if (h < 4) h += 0; return Math.max(4, Math.round(h * 2) / 2); };

  /* ================= MENU PRINCIPAL SELON LE LIEU ================= */
  const ch = (id, label, t, arg, hint, kind) => ({ id, label, a: { t, arg }, hint, kind });
  P.local = function (S) {
    const pc = S.pc, L = [], P0 = E.here(S), type = P0.type, hr = S.world.hour, open = P.isOpen(type, hr), night = P.night(hr);
    const home = P.isHome(S), ownClan = type === 'clan' && P.clanOfPlace(S.loc.place) === pc.clan && S.loc.village === pc.village;
    if (type === 'sauvage') {
      L.push(ch('obs', '👁 Observer les alentours', 'observe', null, '12 min'));
      L.push(ch('w_deeper', '🌲 S’enfoncer plus loin', 'w_deeper', null, 'Environ 3 h · rencontre possible', 'go'));
      L.push(ch('w_camp', night || hr >= 18 ? '⛺ Dresser le camp pour la nuit' : '⛺ Se reposer au camp', 'w_camp', null, '8 h · sûr ou non selon l’endroit'));
      L.push(ch('w_hunt', '🏹 Chasser, chercher à manger', 'w_hunt', null, '3 h'));
      L.push(ch('for', '🌿 Chercher des herbes', 'forage', null, '3 h'));
      L.push(ch('w_home', '🏘 Revenir vers les murs', 'w_home', null, '2 h', 'go'));
      return L;
    }
    L.push(ch('obs', '👁 Observer les alentours', 'observe', null, '12 min'));
    if (!open) {
      L.push(ch('wait_open', '⏳ Attendre l’ouverture (' + hLabel(P.opensAt(type)) + ')', 'wait_open', null, 'Il faudra patienter'));
      return L;
    }
    if (home || ownClan) {
      if (night || hr < 5.5) L.push(ch('sleep', '🛏 Dormir jusqu’à l’aube', 'sleep', null, P.dur(P.sleepHours(S)) + ' · repos complet'));
      else if (pc.fatigue > 40) L.push(ch('nap', '😴 Faire la sieste', 'rest2', null, '2 h'));
      const w = P.meal(S);
      if (w && !S.flags['eat_' + absD(S) + '_' + w]) L.push(ch('eat', '🍚 Prendre le ' + w, 'eat', null, '45 min · apaise'));
      if (S.scene.npcs.some((i) => S.npcs[i] && S.npcs[i].fixed === 'family')) L.push(ch('fam', '👪 Passer du temps avec les tiens', 'family', null, '1 h 30'));
      L.push(ch('study', night ? '📚 Lire à la lueur d’une lampe' : '📚 Étudier, réviser', 'study', null, '3 h · XP, codex'));
      if (ownClan) { L.push(ch('clan', '🏯 Affaires de clan', 'clan', null, 'Enseignements du clan · 2 h')); L.push(ch('train', '🥋 S’entraîner dans la cour', 'menu_train', null, '3 h')); }
      return L;
    }
    switch (type) {
      case 'academie':
        if (pc.rankIdx <= 1) L.push(ch('acad', '🏫 Suivre un cours', 'academy', null, '4 h · XP et caractéristique'));
        L.push(ch('study', '📚 Étudier à la bibliothèque', 'study', null, '3 h'));
        L.push(ch('spar', '⚔ Combat d’entraînement', 'spar', null, 'Sans mort'));
        L.push(ch('train', '🥋 S’entraîner', 'menu_train', null, '3 h')); break;
      case 'marche': case 'port':
        L.push(ch('shop', '🛒 Acheter', 'menu_shop', null, 'Boutique'));
        L.push(ch('work', '🔨 Chercher un petit travail', 'work', null, '4 h · ryō contre fatigue'));
        L.push(ch('gos', '👂 Écouter les rumeurs', 'gossip', null, '1 h'));
        if (type === 'port') L.push(ch('explore', '🧭 Flâner, tendre l’oreille', 'explore', null, '1 h · rencontre possible')); break;
      case 'pouvoir':
        L.push(ch('mis', '📜 Bureau des missions', 'menu_missions', null, 'Missions du jour'));
        L.push(ch('aud', '🏛 Demander audience', 'audience', null, 'Sur demande')); break;
      case 'terrain':
        L.push(ch('train', '🥋 S’entraîner', 'menu_train', null, '3 h'));
        L.push(ch('spar', '⚔ Combat d’entraînement', 'spar', null, 'Sans mort')); break;
      case 'archive':
        L.push(ch('study', '📚 Étudier', 'study', null, '3 h'));
        L.push(ch('arch', '🗃 Fouiller les archives', 'archives', null, '3 h · peut révéler des secrets')); break;
      case 'temple':
        L.push(ch('med', '🧘 Méditer', 'meditate', null, '2 h · calme et chakra'));
        L.push(ch('pray', '🕯 Prier, allumer un cierge', 'pray', null, '2 h')); break;
      case 'lisiere':
        L.push(ch('explore', '🧭 Explorer, tendre l’oreille', 'explore', null, '1 h · rencontre possible'));
        L.push(ch('med', '🧘 Méditer', 'meditate', null, '2 h')); break;
      case 'portes':
        L.push(ch('travel', '🗺 Prendre la route vers un autre village', 'menu_travel', null, 'Voyage en plusieurs étapes', 'go'));
        L.push(ch('wild', '🌲 Quitter les murs : terres sauvages', 'w_menu_wild', null, 'Exploration libre', 'go'));
        L.push(ch('gos', '👂 Écouter les voyageurs', 'gossip', null, '1 h')); break;
      case 'clan':
        L.push(ch('gos', '👂 Tendre l’oreille', 'gossip', null, '1 h')); break;
    }
    return L;
  };
  P.hub = function (S) {
    const pc = S.pc, L = [], P0 = E.here(S);
    if (S.journey) return P.journeyHub(S);
    if (S.flags.promoPending) L.push(ch('promo', '⭐ Passer l’évaluation de grade', 'promo', null, 'Une convocation t’attend.', 'story'));
    if (S.arc && A.STORY && A.STORY.hub) A.STORY.hub(S, L, ch);
    if (W && W.examOpen && W.examOpen(S) && W.examHost(S) === S.loc.village) L.push(ch('wex', '🏆 S’inscrire à l’examen des Chūnin', 'w_exam', null, 'Hôte : ' + V(S.loc.village).court, 'story'));
    P.local(S).forEach((x) => L.push(x));
    S.scene.npcs.forEach((id) => { const n = S.npcs[id]; if (n) L.push(ch('t' + id, N.label(S, n), 'talk', id, (n.met > 0 ? N.tier(n) : '') + (n.fixed === 'family' ? '' : ''), 'people')); });
    if (P0.type !== 'sauvage') L.push(ch('move', '🚪 Se rendre ailleurs…', 'menu_move', null, 'Choisir sa destination'));
    L.push(ch('time', '⏳ Attendre, passer du temps…', 'menu_time'));
    if (pc.jin) L.push(ch('bij', '🌀 Écouter ' + A.BIJUU[pc.jin.id].nom, 'bijuu', null, 'Lien ' + pc.jin.bond + ' · rage ' + pc.jin.rage));
    L.push(ch('wmenu', '☰ Plus : carrière, équipe, spécialité…', 'w_menu', null, 'Statut · poste · équipe · élèves · amis · penchants'));
    return L;
  };
  E.hub = P.hub;

  /* ================= DESTINATIONS ================= */
  P.destinations = function (S) {
    const pc = S.pc, here = S.loc.place, hr = S.world.hour;
    const L = A.placesOf(S.loc.village).filter((p) => p.type !== 'sauvage' && p.id !== here);
    const items = [];
    L.forEach((p) => {
      if (p.type === 'clan') { const c = P.clanOfPlace(p.id); if (!(c === pc.clan && S.loc.village === pc.village) && !S.visited[S.loc.village + '.' + p.id]) { /* quartier d'un autre clan : sur découverte */ if (!S.flags['known_' + p.id] && p.id.indexOf('dom_') === 0) return; } }
      const t = P.walk(S, here, p.id), open = P.isOpen(p.type, hr + t), isHome = S.loc.village === pc.village && p.id === P.homeId(S);
      const label = (ICON[p.type] || '📍') + ' ' + (isHome ? 'Rentrer chez soi — ' + p.nom : p.nom);
      items.push({ label, t: 'move', arg: p.id, hint: P.dur(t) + ' · ' + (WHY[p.type] || '') + (open ? '' : ' · fermé (ouvre à ' + hLabel(P.opensAt(p.type)) + ')'), _t: t, _type: p.type });
    });
    items.sort((a, b) => a._t - b._t || a.label.localeCompare(b.label, 'fr'));
    items.forEach((x) => { delete x._t; delete x._type; });
    return items;
  };

  /* ================= TEMPS : MENU « PASSER DU TEMPS » ET JOURNAL HORAIRE ================= */
  const oldAct = E.act;
  E.act = function (S, a) {
    switch (a.t) {
      case 'menu_move': {
        if (S.journey) return E.narr(S, [A.say('Il n’y avait pas d’autre direction que la route.', A.ctx(S))]);
        const items = P.destinations(S);
        if (E.here(S).type === 'sauvage') { items.length = 0; items.push({ label: '🏘 Retour aux murs du village', t: 'w_home', hint: '2 h' }); W.wildSpots(S).filter((p) => p.id !== S.loc.place).forEach((p) => items.push({ label: '🌲 ' + p.nom, t: 'move', arg: p.id, hint: 'terres sauvages · 2 h' })); }
        S.menu = { title: 'Où aller ? (' + E.clock(S) + ')', items }; return;
      }
      case 'menu_time': {
        const P0 = E.here(S), hr = S.world.hour, items = [{ label: 'Attendre une heure', t: 'wait', arg: 1 }, { label: 'Attendre trois heures', t: 'wait', arg: 3 }];
        if (HOURS[P0.type] && !P.isOpen(P0.type, hr)) items.unshift({ label: 'Attendre l’ouverture (' + hLabel(P.opensAt(P0.type)) + ')', t: 'wait_open' });
        if (!P.night(hr)) items.push({ label: 'Attendre la tombée de la nuit', t: 'wait', arg: Math.max(0.5, Math.round((21 - hr) * 2) / 2) });
        else items.push({ label: 'Attendre le lever du jour', t: 'wait', arg: Math.max(0.5, Math.round(((6 - hr + 24) % 24) * 2) / 2) });
        if (P.isHome(S) || ['academie', 'terrain'].indexOf(P0.type) >= 0) { items.push({ label: 'Une semaine de vie quotidienne', t: 'time', arg: 7, hint: 'Entraînement, petits travaux' }); items.push({ label: 'Un mois de vie quotidienne', t: 'time', arg: 30 }); }
        items.push({ label: 'Définir mon axe d’entraînement…', t: 'menu_focus' });
        S.menu = { title: 'Passer du temps (' + E.clock(S) + ')', items }; return;
      }
      case 'wait_open': { const P0 = E.here(S), o = P.opensAt(P0.type); let h = (o - S.world.hour + 24) % 24; if (h === 0) h = 0.5; E.advance(S, h); S.menu = null; E.narr(S, [A.say('<nom> patienta jusqu’à l’ouverture. Les portes finirent par s’ouvrir.', A.ctx(S))]); E.populate(S); E.narr(S, A.peopleText(S, S.scene.npcs.map((i) => S.npcs[i]))); return; }
      case 'sleep': return E.rest(S, P.sleepHours(S));
      case 'rest2': return E.rest(S, 2);
      case 'eat': return P.eat(S);
      case 'menu_travel': S.menu = { title: 'Prendre la route', items: A.VILLAGE_IDS.filter((v) => v !== S.loc.village).sort((x, y) => A.dist(S.loc.village, x) - A.dist(S.loc.village, y)).map((v) => ({ label: V(v).court + ' — ' + V(v).pays, t: 'pace_menu', arg: v, hint: A.dist(S.loc.village, v) + ' jours de marche · ' + (W && W.label ? W.label(S, S.pc.village, v) : '') })) }; return;
      case 'pace_menu': S.menu = { title: 'Allure pour ' + V(a.arg).court, items: [{ label: '🚶 Allure normale', t: 'journey', arg: a.arg + ':normal', hint: 'Étapes de 5 h · fatigue modérée' }, { label: '🏃 Marche forcée', t: 'journey', arg: a.arg + ':forcee', hint: 'Un quart de temps en moins · plus de fatigue, plus d’imprévus' }, { label: '🌙 Voyage prudent et discret', t: 'journey', arg: a.arg + ':prudent', hint: 'Un cinquième de temps en plus · moins de rencontres' }] }; return;
      case 'journey': { const [v, pace] = String(a.arg).split(':'); S.menu = null; return P.startJourney(S, v, pace); }
      case 'travel': S.menu = null; return P.startJourney(S, a.arg, 'normal');
      case 'j_go': return P.leg(S);
      case 'j_camp': return P.camp(S);
      case 'j_back': return P.turnBack(S);
      case 'j_pace': S.menu = { title: 'Changer d’allure', items: [{ label: '🚶 Allure normale', t: 'j_setpace', arg: 'normal' }, { label: '🏃 Marche forcée', t: 'j_setpace', arg: 'forcee' }, { label: '🌙 Prudent et discret', t: 'j_setpace', arg: 'prudent' }] }; return;
      case 'j_setpace': S.menu = null; S.journey.pace = a.arg; E.sys(S, 'Allure : ' + ({ normal: 'normale', forcee: 'marche forcée', prudent: 'prudente' })[a.arg] + '.'); return;
      case 'w_home': if (S.journey) return P.turnBack(S); break;
    }
    return oldAct(S, a);
  };
  const oldPick = E.pick;
  E.pick = function (S, id) {
    const t0 = absH(S), c0 = E.clock(S), d0 = S.world.day;
    oldPick(S, id);
    const dt = absH(S) - t0;
    if (dt >= 0.5 && S.mode !== 'combat') E.sys(S, '🕒 ' + c0 + ' → ' + E.clock(S) + (S.world.day !== d0 ? ' (+' + (S.world.day - d0) + ' j)' : ''));
  };
  const oldChoices = E.choices;
  E.choices = function (S) { P.refresh(S); return oldChoices(S); };
  // « Plus… » : penchants de caractère
  if (W && W.menu) {
    const oldMenu = W.menu;
    W.menu = function (S) {
      oldMenu(S); const items = S.menu && S.menu.items; if (!items) return;
      const T = A.T; if (T && T.penchantFor) T.penchantFor(S.pc).forEach((tr) => items.push({ label: T.PENCHANTS[tr].l, t: 'penchant', arg: tr, hint: 'Penchant « ' + tr + ' » · ' + P.dur(T.PENCHANTS[tr].h) }));
      S.menu.title = 'Plus (' + E.clock(S) + ')';
    };
    const oldWild = W.wildSpots; W.wildSpots = (S) => oldWild(S).filter((p) => p.id !== 'route');
  }

  /* ================= VOYAGE EN ÉTAPES ================= */
  const TERRAIN = { kiri: 'mer', konoha: 'foret', suna: 'desert', oto: 'marais', iwa: 'montagne', kumo: 'montagne', ame: 'pluie', kusa: 'foret', taki: 'foret', yuki: 'neige' };
  B('routemeteo.clair', ['Le ciel était clair et haut.', 'Le soleil tapait, sans méchanceté.', 'Pas un nuage : on voyait loin devant soi.']);
  B('routemeteo.couvert', ['Le ciel couvert aplatissait les couleurs.', 'Des nuages bas, gris, sans promesse de pluie.']);
  B('routemeteo.pluie', ['La pluie ne cessait pas, fine, obstinée.', 'On marchait la tête basse, l’eau dans le col.']);
  B('routemeteo.brume', ['Une brume épaisse avalait la route à dix pas.', 'Dans le brouillard, chaque ombre prenait la forme d’un guetteur.']);
  B('routemeteo.vent', ['Le vent soufflait de face, et il fallait lui arracher chaque pas.', 'Un vent sec, constant, qui fatiguait plus que la marche.']);
  B('routemeteo.orage', ['L’orage grondait au loin, puis plus près. On pressa le pas.', 'Des éclairs découpaient la route par intervalles.']);
  B('routemeteo.sable', ['Le sable fouettait les visages ; on avançait un tissu sur la bouche.', 'La tempête de sable effaçait la piste derrière soi.']);
  B('routemeteo.neige', ['La neige tombait en rideau, étouffant tout.', 'Le froid mordait les doigts malgré les gants.']);
  B('routemeteo.nuit', ['Quelques étoiles, parfois, entre les nuages.', 'On avançait à l’oreille, à la mémoire des bornes.', 'Seuls les pas et la respiration rythmaient la nuit.']);
  B('presence.route', ['<Who> croisa <nom> sur la route et le salua d’un signe de tête.', '<Who> marchait en sens inverse, la poussière aux genoux.', '<Who> se reposait au bord du chemin, un sac sous la tête.', '<Who> remplissait sa gourde à un ruisseau, sans se presser.']);
  B('route.mer', ['Le chemin longeait une côte grise où les vagues se brisaient en gerbes courtes. Des mouettes, de la brume, un phare lointain.', 'Des falaises basses, des criques cachées, des cairns de pêcheurs : la route de Kiri sent le sel et le fer.']);
  B('route.foret', ['Les arbres se refermaient au-dessus de la route comme une voûte. La lumière tombait en fils verts, et chaque craquement avait l’air d’une question.', 'Un sentier de terre battue, des relais de bois, des marchands qui saluent sans s’arrêter. La forêt était vaste et patiente.']);
  B('route.desert', ['Le sable avait recouvert la piste, ne laissant que les bornes pour guider. La chaleur écrasait les heures, et l’horizon ne bougeait pas.', 'Des dunes à perte de vue, un puits tous les vingt kilomètres, des ossements blanchis. On avançait en économisant l’eau, et les mots.']);
  B('route.marais', ['La route se perdait par endroits dans des étendues d’eau noire. Des passerelles pourries, des insectes, un brouillard bas où les sons arrivaient avant les formes.', 'Le sol cédait sous les bottes, collait, relâchait. Quelque chose bougeait sous l’eau, ou sous les roseaux.']);
  B('route.montagne', ['Le sentier grimpait en lacets, serré entre la roche et le vide. Le vent sifflait dans les cols, et l’on respirait plus court à chaque virage.', 'Des ponts de câbles, des à-pics, des murailles de granit fendues : la montagne ne se traversait pas, elle se négociait.']);
  B('route.pluie', ['Une pluie fine et continue fondait le paysage. La route était un ruisseau, les bottes des éponges, et tout sentait le métal mouillé.']);
  B('route.neige', ['La neige craquait sous les pas, étouffait les sons. Le froid se glissait sous les vêtements ; il fallait avancer pour ne pas s’arrêter.', 'Un désert de blanc, des traces de traîneaux à moitié effacées, des cairns couverts de givre.']);
  B('route.nuit', ['La nuit était tombée, et avec elle les repères. Chaque pas semblait plus lourd, chaque bruit plus proche.']);
  B('route.fin', ['Les premières murailles se dessinèrent dans la lumière : <village> était enfin là.', 'Au bout du chemin, une fumée, des toits, des gardes sur les remparts : <village>.']);
  const PACE = { normal: { h: 5, fat: 1, ev: 0.32, lab: 'normale' }, forcee: { h: 3.75, fat: 1.9, ev: 0.45, lab: 'forcée' }, prudent: { h: 6, fat: 0.8, ev: 0.16, lab: 'prudente' } };
  P.startJourney = function (S, v, pace) {
    if (S.journey) { E.narr(S, ['Tu es déjà en route.']); return; }
    if (v === S.loc.village) return;
    const d = A.dist(S.loc.village, v), from = S.loc.village, pa = PACE[pace] || PACE.normal;
    // rejoindre les portes
    if (S.loc.place !== 'portes') { const t = P.walk(S, S.loc.place, 'portes'); E.advance(S, t); }
    const legs = Math.max(2, d * 2);
    S.journey = { from, to: v, legs, done: 0, pace: pace || 'normal', days: d, start: absH(S) };
    S.loc.place = 'route';
    E.populate(S); S.scene.npcs = [];
    E.narr(S, [A.say('<nom> franchit les portes de ' + V(from).court + ' et prit la route de ' + V(v).court + ' : ' + d + ' jour' + (d > 1 ? 's' : '') + ' de marche à travers le ' + V(v).pays.replace('Pays', 'pays') + '. Allure ' + pa.lab + '.', A.ctx(S))]);
    E.sys(S, '🗺 Voyage vers ' + V(v).court + ' · ' + legs + ' étapes.');
  };
  E.travel = function (S, v) { P.startJourney(S, v, 'normal'); };
  P.terrainOf = (S) => { const j = S.journey; return TERRAIN[j.done * 2 < j.legs ? j.from : j.to] || 'foret'; };
  P.leg = function (S) {
    const j = S.journey, pa = PACE[j.pace] || PACE.normal, pc = S.pc, c = A.ctx(S);
    const night = P.night(S.world.hour);
    E.advance(S, pa.h); j.done++;
    pc.fatigue = A.clamp(pc.fatigue + pa.h * 1.6 * (pa.fat - 0.0) * (night ? 1.6 : 1) * 0.55, 0, 100);
    S.world.weather = A.rollWeather(A.chance(0.5) ? j.from : j.to);
    const txt = [A.say('#route.' + (night ? 'nuit' : P.terrainOf(S)) + '# #routemeteo.' + (night ? 'nuit' : S.world.weather) + '#', c)];
    if (S.journey && S.journey.done >= S.journey.legs) return P.finish(S);
    E.narr(S, txt);
    E.sys(S, '🥾 Étape ' + j.done + '/' + j.legs + ' · ' + E.clock(S));
    if (A.chance(pa.ev * (night ? 1.4 : 1))) EV.draw(S, 'road');
    if (S.mode === 'free' && A.chance(0.22)) { const ar = [['voyageur', 20, 60], ['marchand', 25, 60], ['ninja', 18, 40], ['moine', 30, 70]]; const x = A.pick(ar); const n = E.genNpc(S, { village: A.pick([j.from, j.to]), role: x[0], age: A.int(x[1], x[2]) }); S.scene.npcs = [n.id]; N.who(S, n, { mark: true }); E.narr(S, [A.say('#presence.route#', N.ctx(S, n, { Who: N.who(S, n, { cap: true }) }))]); } else if (S.mode === 'free') S.scene.npcs = [];
  };
  P.camp = function (S) {
    const j = S.journey, c = A.ctx(S), pc = S.pc, hr = S.world.hour, evening = hr >= 17 || hr < 6;
    const safe = A.chance(j.pace === 'prudent' ? 0.85 : 0.7);
    if (evening) { E.advance(S, P.sleepHours(S) > 8 ? 8 : P.sleepHours(S)); pc.fatigue = A.clamp(pc.fatigue - (safe ? 38 : 24), 0, 100); pc.hp = Math.min(pc.hpMax, pc.hp + (safe ? 24 : 12)); pc.chakra = pc.chakraMax; pc.poisoned = false; E.narr(S, [A.say(safe ? '#camp.ok#' : '#camp.mal#', c)]); if (A.chance(0.4)) EV.draw(S, 'camp'); }
    else { E.advance(S, 2); pc.fatigue = A.clamp(pc.fatigue - 14, 0, 100); E.narr(S, [A.say('<nom> fit halte au bord du chemin, dénoua ses sandales, avala quelque chose. Deux heures de répit.', c)]); }
  };
  P.turnBack = function (S) {
    const j = S.journey; if (!j) return; const t = j.done * (PACE[j.pace] || PACE.normal).h;
    E.advance(S, t); S.journey = null; S.loc.village = j.from; S.loc.place = 'portes';
    E.populate(S); E.narr(S, [A.say('<nom> fit demi-tour et regagna les portes de <village>. Les gardes notèrent l’aller-retour, sans commentaire.', A.ctx(S))].concat(A.sceneText(S).slice(0, 1)));
  };
  P.finish = function (S) {
    const j = S.journey, from = j.from, v = j.to; S.journey = null;
    S.loc.village = v; S.world.weather = A.rollWeather(v);
    const L = A.PLACES[v]; const entry = (L.find((p) => p[0] === 'portes') || L[0])[0];
    E.narr(S, [A.say('#route.fin#', A.ctx(S))]);
    E.arrive(S, entry, { silent: false });
    const pc = S.pc, foreign = v !== pc.village;
    if (S.mode === 'free' && foreign && W && W.rel && (W.atWar(S, pc.village, v) || W.rel(S, pc.village, v) <= -55) && A.chance(0.7)) EV.start(S, 'w_suspect');
    else if (foreign) E.narr(S, [A.say('On regarda <nom> avec cette curiosité prudente que l’on réserve aux étrangers, surtout aux ninjas.', A.ctx(S))]);
    E.note(S, 'Arrivée à ' + V(v).court + ' (depuis ' + V(from).court + ').');
  };
  P.journeyHub = function (S) {
    const j = S.journey, pa = PACE[j.pace] || PACE.normal, hr = S.world.hour, night = P.night(hr), L = [];
    if (S.flags.promoPending) { /* rien : en route */ }
    const pct = Math.round(j.done / j.legs * 100);
    L.push(ch('j_go', night ? '🌙 Marcher dans la nuit' : '🚶 Continuer la route', 'j_go', null, 'Étape ' + (j.done + 1) + '/' + j.legs + ' · ' + P.dur(pa.h) + ' · ' + pct + ' % du chemin', 'go'));
    const evening = hr >= 17 || hr < 6;
    L.push(ch('j_camp', evening ? '⛺ Dresser le camp pour la nuit' : '⛺ Faire une halte (2 h)', 'j_camp', null, evening ? 'Repos complet jusqu’à l’aube' : 'Reprendre son souffle'));
    L.push(ch('obs', '👁 Observer les alentours', 'observe', null, '12 min'));
    S.scene.npcs.forEach((id) => { const n = S.npcs[id]; if (n) L.push(ch('t' + id, N.label(S, n), 'talk', id, '', 'people')); });
    L.push(ch('w_hunt', '🏹 Chasser, chercher à manger', 'w_hunt', null, '3 h'));
    L.push(ch('j_pace', '⚙ Changer d’allure (' + pa.lab + ')', 'j_pace', null, ''));
    L.push(ch('j_back', '↩ Rebrousser chemin vers ' + V(j.from).court, 'j_back', null, 'Retour aux portes · ' + P.dur(j.done * pa.h)));
    if (S.pc.jin) L.push(ch('bij', '🌀 Écouter ' + A.BIJUU[S.pc.jin.id].nom, 'bijuu', null, ''));
    L.push(ch('time', '⏳ Attendre…', 'menu_time'));
    L.push(ch('wmenu', '☰ Plus', 'w_menu'));
    if (night && S.pc.fatigue > 60) L[0].hint += ' · épuisé : dangereux';
    return L;
  };
})();
