/* Atlas GM FR — Moteur : état, personnages, PNJ, temps, actions, dialogues, apprentissage, boutique. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = (A.E = A.E || {});
  const GR = () => A.GRADES;

  /* ---------- Journal d'histoire ---------- */
  E.push = (S, k, t, x) => { S.log.push(Object.assign({ k, t }, x || {})); if (S.log.length > 700) S.log.splice(0, S.log.length - 700); };
  E.narr = (S, paras, kind) => {
    (Array.isArray(paras) ? paras : [paras]).forEach((p) => { if (p) E.push(S, kind || 'narr', A.fr(p), { u: A.used.slice(0, 14) }); });
    A.used = [];
  };
  E.sys = (S, t) => E.push(S, 'sys', t);
  E.note = (S, t) => { S.journal.push({ d: S.world.day, y: S.world.year, t }); };

  /* ---------- Personnage ---------- */
  E.lvl = (pc) => GR()[pc.rankIdx].lvl;
  E.derive = function (pc) {
    const lv = E.lvl(pc), s = pc.stats;
    pc.hpMax = 26 + s.endurance * 7 + lv * 8 + (pc.jin ? 10 : 0);
    pc.chakraMax = 22 + s.controle * 5 + s.volonte * 2 + lv * 6 + (pc.jin ? 20 : 0);
    const cp = A.CLAN_PASSIVE && A.CLAN_PASSIVE[pc.clan]; pc.mods = cp ? Object.assign({}, cp.m) : {};
    pc.hpMax += pc.mods.hp || 0; pc.chakraMax += pc.mods.ck || 0;
    pc.hp = A.clamp(pc.hp == null ? pc.hpMax : pc.hp, 0, pc.hpMax);
    pc.chakra = A.clamp(pc.chakra == null ? pc.chakraMax : pc.chakra, 0, pc.chakraMax);
    return pc;
  };
  E.slotCap = (pc) => GR()[pc.rankIdx].slots;
  E.slotCost = (id) => { const t = A.TECH[id]; return t.innate || t.starter ? 0 : t.slot; };
  E.slotUsed = (pc) => pc.slots.reduce((a, id) => a + E.slotCost(id), 0);
  E.techMinRank = (t) => (t.req && t.req.rank != null ? t.req.rank : { D: 0, C: 1, B: 2, A: 4, S: 7 }[t.rang]);
  E.canLearn = function (pc, id) {
    const t = A.TECH[id]; if (!t || pc.tech[id]) return { ok: false, why: 'Déjà connue.' };
    if (t.clan && t.clan !== pc.clan) return { ok: false, why: 'Réservée au clan ' + A.CLANS[t.clan].nom + '.' };
    if (t.jin && !pc.jin) return { ok: false, why: 'Réservée aux jinchûriki.' };
    if (t.jin && pc.jin.bond < { 1: 20, 2: 50, 3: 75 }[t.jin]) return { ok: false, why: 'Lien avec la bête insuffisant.' };
    if (pc.rankIdx < E.techMinRank(t)) return { ok: false, why: 'Grade insuffisant (' + GR()[E.techMinRank(t)].nom + ').' };
    const r = t.req || {};
    if (r.aff && pc.aff.indexOf(r.aff) < 0) return { ok: false, why: 'Affinité ' + r.aff + ' requise.' };
    for (const k in (r.stat || {})) if (pc.stats[k] < r.stat[k]) return { ok: false, why: A.STAT_NAME[k] + ' ' + r.stat[k] + ' requise.' };
    return { ok: true };
  };
  E.learnNeed = (t) => ({ D: 1, C: 2, B: 4, A: 7, S: 12 }[t.rang]);
  E.addTech = function (pc, id, equip) {
    if (!pc.tech[id]) pc.tech[id] = { m: 1, u: 0 };
    if (equip !== false && pc.slots.indexOf(id) < 0 && E.slotUsed(pc) + E.slotCost(id) <= E.slotCap(pc)) pc.slots.push(id);
  };
  E.usable = (pc) => pc.slots.filter((id) => pc.tech[id]).concat(Object.keys(pc.tech).filter((id) => A.TECH[id].innate && pc.slots.indexOf(id) < 0));
  E.hasFree = (pc) => Object.keys(pc.tech).filter((id) => pc.slots.indexOf(id) < 0 && E.slotCost(id) === 0 && !A.TECH[id].innate);

  /** Crée un personnage à partir d'une fiche de création. */
  E.makePC = function (cfg) {
    const rk = A.START_RANK[cfg.rank || 'Academie'] || 0;
    const stats = {}; A.STAT_IDS.forEach((k) => (stats[k] = 1 + (rk >= 8 ? 3 : rk >= 5 ? 2 : rk >= 2 ? 1 : 0)));
    for (const k in (cfg.alloc || {})) stats[k] += cfg.alloc[k];
    const clan = A.CLANS[cfg.clan || 'aucun'] || A.CLANS.aucun, org = A.ORIGINES.find((o) => o.id === cfg.origin) || A.ORIGINES[0];
    for (const k in clan.stat) stats[k] += clan.stat[k];
    for (const k in org.stat) stats[k] += org.stat[k];
    if (cfg.jin) { stats.endurance += 1; stats.volonte += 1; }
    const pc = {
      id: A.uid('pc'), name: cfg.name || 'Sans-nom', sex: cfg.sex || 'm', age: cfg.age || 9, birth: A.int(1, 360), village: cfg.village, clan: clan.id, origin: org.id,
      traits: (cfg.traits && cfg.traits.length ? cfg.traits : A.shuffle(A.TRAITS).slice(0, 2)), stats, aff: cfg.aff && cfg.aff.length ? cfg.aff : [A.pick(A.AFF_BY_VILLAGE[cfg.village])],
      rankIdx: rk, xp: GR()[rk].xp, fatigue: 10, ryo: org.ryo + rk * 150, inv: { kunai: 5, bandage: 2, onigiri: 2 }, tech: {}, slots: [], scars: [], rep: {}, bg: cfg.bg || '', learning: {}, jin: null, stress: 0, kills: 0
    };
    if (cfg.jin) pc.jin = { id: cfg.jin, bond: 8, rage: 10, seal: 100, cloak: 0, talks: 0 };
    E.derive(pc);
    A.TECH_ORDER.filter((id) => A.TECH[id].starter).forEach((id) => E.addTech(pc, id, true));
    if (clan.inne) E.addTech(pc, clan.inne, true);
    // un ou deux éléments de base selon l'affinité
    const elTech = { suiton: 'suiton_canon', katon: 'katon_boule', futon: 'futon_coup', raiton: 'raiton_decharge', doton: 'doton_mur' };
    pc.aff.forEach((a) => { const id = elTech[a]; if (id && rk >= (A.TECH[id].rang === 'D' ? 0 : 1)) E.addTech(pc, id, true); });
    if (rk >= 1) ['renda', 'concentration'].forEach((id) => E.addTech(pc, id, true));
    if (rk >= 2 && clan.tech && clan.tech[0]) E.addTech(pc, clan.tech[0], true);
    if (rk >= 5) { ['salve_shuriken', 'sceau_explosif', 'paume_curative'].forEach((id) => E.addTech(pc, id, true)); if (clan.tech && clan.tech[1]) E.addTech(pc, clan.tech[1], true); }
    if (pc.jin) { E.addTech(pc, 'manteau_1', false); }
    pc.hp = pc.hpMax; pc.chakra = pc.chakraMax;
    return pc;
  };

  /* ---------- Nouvelle campagne ---------- */
  E.newCampaign = function (cfg) {
    const pc = cfg.pc;
    const S = {
      v: 1, id: A.uid('camp'), title: cfg.title || ('Campagne de ' + pc.name), created: Date.now(), updated: Date.now(), kind: cfg.kind || 'libre',
      settings: Object.assign({ tone: 'sombre', permadeath: false, difficulty: 2, len: 'normale' }, cfg.settings || {}),
      world: { year: cfg.year || 123, day: cfg.day || A.int(1, 90), hour: 8, weather: 'couvert' },
      pc, loc: { village: pc.village, place: 'maison' }, visited: {}, npcs: {}, flags: {}, journal: [], codex: {}, log: [], cast: {},
      mode: 'free', scene: { npcs: [], talk: null }, ev: null, cb: null, mission: null, cur: [], menu: null, offers: null, arc: { id: cfg.arc || 'libre', step: 0 }, rumeurs: [], stats: { fights: 0, missions: 0, days: 0 }
    };
    S.world.weather = A.rollWeather(pc.village);
    const V = A.VILLAGES[pc.village];
    // Kage et personnages clés du monde
    const kageClans = (V.clans || []).filter((id) => A.CLANS[id] && id !== 'aucun');
    const kc = cfg.kageClan || A.pick(kageClans.length ? kageClans : [V.kageClan || 'aucun']);
    const kn = cfg.kageName || A.pick(V.kagePool);
    S.cast.kage = E.genNpc(S, { village: pc.village, clan: kc, role: 'noble', name: kn, age: A.int(45, 62), disp: 0, fixed: 'kage' }).id;
    A.VILLAGE_IDS.forEach((v) => (S.visited[v + '.*'] = 0));
    // visibilité initiale du codex
    A.CODEX.forEach((e) => { if (!e.secret && (e.v === 'all' || e.v === pc.village)) S.codex[e.id] = 1; });
    if (pc.clan !== 'aucun') { const c = A.CLANS[pc.clan]; if (c.secret) S.flags['clan_secret_' + pc.clan] = 0; }
    if (A.STORY && A.STORY.init) A.STORY.init(S, cfg);
    return S;
  };

  /* ---------- PNJ ---------- */
  const LOOKS = ['au visage ridé', 'à la mine renfrognée', 'au sourire facile', 'aux épaules larges', 'au regard fuyant', 'aux mains abîmées', 'à l’air fatigué', 'au regard vif', 'à la voix rocailleuse', 'à la démarche raide'];
  const ROLES_BY_TYPE = { marche: ['marchand', 'marchand', 'informateur', 'voyageur', 'artisan', 'enfant'], academie: ['instructeur', 'eleve', 'eleve', 'enfant', 'garde'], pouvoir: ['garde', 'ninja', 'noble', 'ninja'], maison: ['ancien', 'enfant', 'artisan', 'medecin'], terrain: ['ninja', 'eleve', 'instructeur'], temple: ['moine', 'moine', 'ancien'], lisiere: ['voyageur', 'enfant', 'ninja', 'garde'], clan: ['ninja', 'ancien', 'artisan', 'noble'], archive: ['ancien', 'informateur', 'noble'], port: ['marchand', 'voyageur', 'garde', 'informateur'] };
  const AGE_BY_ROLE = { enfant: [6, 11], eleve: [8, 13], ninja: [16, 42], ancien: [60, 82], instructeur: [24, 50], garde: [20, 48], marchand: [25, 65], artisan: [25, 65], moine: [30, 75], informateur: [18, 60], medecin: [28, 60], noble: [30, 65], voyageur: [20, 60] };
  E.genNpc = function (S, o) {
    o = o || {};
    const v = o.village || S.loc.village, V = A.VILLAGES[v];
    const sex = o.sex || (A.chance(0.5) ? 'm' : 'f');
    const clanId = o.clan !== undefined ? o.clan : (A.chance(0.55) ? A.pick(V.clans) : 'aucun');
    const C = A.CLANS[clanId] || A.CLANS.aucun;
    const given = o.name || (clanId === 'hozuki' && A.chance(0.5) ? A.pick(sex === 'm' ? A.NOMS.hozukiM : A.NOMS.hozukiF) : A.pick(A.NOMS[sex]));
    const sur = clanId !== 'aucun' ? C.nom : A.pick(A.NOMS.civil);
    const role = o.role || A.pick(ROLES_BY_TYPE[o.ptype] || ['voyageur', 'ninja', 'marchand', 'artisan']);
    const ar = AGE_BY_ROLE[role] || [20, 50];
    const npc = {
      id: A.uid('n'), nom: given, sur, full: given + ' ' + sur, sex, village: v, clan: clanId, role, age: o.age || A.int(ar[0], ar[1]), look: o.look || A.pick(C.look && C.look.length && A.chance(0.5) ? C.look : LOOKS),
      traits: o.traits || A.shuffle(A.TRAITS).slice(0, 2), disp: o.disp != null ? o.disp : A.int(-10, 15), met: 0, notes: [], fixed: o.fixed || null, lvl: o.lvl || A.int(1, 3), home: o.home || null, topics: {}
    };
    S.npcs[npc.id] = npc; return npc;
  };
  E.npc = (S, id) => S.npcs[id];

  /* ---------- Temps ---------- */
  E.advance = function (S, hours) {
    const w = S.world; let h = w.hour + hours;
    while (h >= 24) { h -= 24; w.day++; E.newDay(S); }
    w.hour = h;
    if (A.chance(0.12 * Math.min(hours, 6) / 3)) w.weather = A.rollWeather(S.loc.village);
    S.pc.fatigue = A.clamp(S.pc.fatigue + hours * 1.6, 0, 100);
    const pc = S.pc;
    pc.chakra = Math.min(pc.chakraMax, pc.chakra + hours * (1.2 + pc.stats.controle * 0.25));
    pc.hp = Math.min(pc.hpMax, pc.hp + hours * 0.5 * (1 + pc.stats.endurance * 0.1) * (pc.clan === 'senju' ? 2 : 1));
  };
  E.newDay = function (S) {
    const w = S.world, pc = S.pc; S.stats.days++;
    if (w.day > 360) { w.day -= 360; w.year++; }
    w.weather = A.rollWeather(S.loc.village);
    if (((w.day - 1) % 360) + 1 === pc.birth) { pc.age++; E.sys(S, '🎂 ' + pc.name + ' a maintenant ' + pc.age + ' ans.'); E.note(S, 'Anniversaire : ' + pc.age + ' ans.'); }
    if (pc.jin) { pc.jin.rage = Math.max(0, pc.jin.rage - 4); }
    pc.stress = Math.max(0, (pc.stress || 0) - 3);
    if (pc.poisoned) { pc.hp = Math.max(1, pc.hp - 4); }
  };
  E.dateStr = (S) => { const d = S.world.day - 1; return 'An ' + S.world.year + ' · jour ' + (d % 30 + 1) + ', ' + A.MOIS[Math.floor(d / 30)].toLowerCase(); };

  /* ---------- XP / grade ---------- */
  E.gainXp = function (S, n) {
    const pc = S.pc; pc.xp += n;
    const nxt = GR()[pc.rankIdx + 1];
    if (nxt && pc.xp >= nxt.xp && !S.flags['promo_' + (pc.rankIdx + 1)]) { S.flags['promo_' + (pc.rankIdx + 1)] = 1; S.flags.promoPending = pc.rankIdx + 1; E.sys(S, '⭐ Tu as assez d’expérience pour être évalué(e) en vue du grade de ' + nxt.nom + '. Rends-toi au siège du village.'); }
  };
  E.promote = function (S, toIdx) {
    const pc = S.pc; pc.rankIdx = toIdx; pc.xp = Math.max(pc.xp, GR()[toIdx].xp); S.flags.promoPending = 0;
    const st = A.pick(A.STAT_IDS); pc.stats[st]++; E.derive(pc); pc.hp = pc.hpMax;
    E.sys(S, '🎖 Nouveau grade : ' + GR()[toIdx].nom + '. Emplacements de techniques : ' + E.slotCap(pc) + '. ' + A.STAT_NAME[st] + ' +1.');
    E.note(S, 'Promotion : ' + GR()[toIdx].nom + '.');
  };

  /* ---------- Fonctions de scène ---------- */
  E.here = (S) => A.placeOf(S.loc.village, S.loc.place);
  E.populate = function (S) {
    const P = E.here(S), n = A.isNight(S.world.hour) ? A.int(0, 1) : A.int(1, 3), ids = [];
    // PNJ récurrents dont c'est le lieu
    Object.values(S.npcs).forEach((x) => { if (x.home === S.loc.village + '.' + S.loc.place && ids.length < 2 && A.chance(0.6) && x.alive !== false) ids.push(x.id); });
    while (ids.length < n) ids.push(E.genNpc(S, { ptype: P.type }).id);
    S.scene.npcs = ids; S.scene.talk = null;
  };
  E.arrive = function (S, placeId, opts) {
    opts = opts || {};
    S.loc.place = placeId; const key = S.loc.village + '.' + placeId;
    E.populate(S);
    const c = A.ctx(S);
    if (!opts.silent) {
      const paras = [];
      if (opts.from) paras.push(A.say(E.here(S).type === 'sauvage' ? '#trans.sauv#' : '#trans.aller#', c));
      A.sceneText(S).forEach((p) => paras.push(p));
      const ppl = A.peopleText(S, S.scene.npcs.map((i) => S.npcs[i])); if (ppl.length) paras.push(ppl.join(' '));
      E.narr(S, paras);
    }
    S.visited[key] = (S.visited[key] || 0) + 1;
  };

  /* ---------- Menus ---------- */
  const ch = (id, label, t, arg, hint, kind) => ({ id, label, a: { t, arg }, hint, kind });
  E.choices = function (S) {
    const pc = S.pc; let L = [];
    if (S.mode === 'event' && S.ev) L = (S.ev.choices || []).map((c, i) => ch('e' + i, c.l, 'evchoice', i, c.hint || (c.st ? A.STAT_NAME[c.st] + ' · DD ' + c.dc : ''), 'event'));
    else if (S.mode === 'combat') L = A.C.choices(S);
    else if (S.mode === 'dialogue') L = E.dialogueChoices(S);
    else if (S.menu) { L = S.menu.items.map((x, i) => ch('m' + i, x.label, x.t, x.arg, x.hint, 'menu')); L.push(ch('mback', '↩ Retour', 'back', null, '', 'back')); }
    else L = E.hub(S);
    S.cur = L; return L;
  };
  E.hub = function (S) {
    const P = E.here(S), pc = S.pc, L = [];
    if (S.flags.promoPending) L.push(ch('promo', '⭐ Passer l’évaluation de grade', 'promo', null, 'Une convocation t’attend.', 'story'));
    if (S.arc && A.STORY && A.STORY.hub) A.STORY.hub(S, L, ch);
    L.push(ch('obs', '👁 Observer les alentours', 'observe'));
    S.scene.npcs.forEach((id) => { const n = S.npcs[id]; L.push(ch('t' + id, '💬 Parler à ' + n.nom + ' (' + (n.role) + ')', 'talk', id, n.look)); });
    (A.PLACE_ACTIONS[P.type] || []).forEach((a) => { const x = E.placeAction(S, a); if (x) L.push(x); });
    L.push(ch('explore', '🧭 Explorer, tendre l’oreille', 'explore', null, 'Peut déclencher une rencontre.'));
    L.push(ch('move', '🚶 Aller ailleurs (dans ' + A.VILLAGES[S.loc.village].court + ')', 'menu_move'));
    L.push(ch('travel', '🗺 Voyager vers un autre village', 'menu_travel'));
    L.push(ch('time', '⏳ Passer du temps…', 'menu_time'));
    if (pc.jin) L.push(ch('bij', '🌀 Écouter ' + A.BIJUU[pc.jin.id].nom, 'bijuu', null, 'Lien ' + pc.jin.bond + ' · rage ' + pc.jin.rage));
    return L;
  };
  E.placeAction = function (S, a) {
    switch (a) {
      case 'rest': return ch('rest', '🛏 Se reposer / dormir', 'rest');
      case 'family': return S.cast.family && S.cast.family.length ? ch('fam', '👪 Passer du temps avec les siens', 'family') : null;
      case 'study': return ch('study', '📚 Étudier', 'study', null, 'Esprit, codex.');
      case 'train': return ch('train', '🥋 S’entraîner', 'menu_train');
      case 'spar': return ch('spar', '⚔ Combat d’entraînement', 'spar', null, 'Sans mort.');
      case 'academy': return pc0(S).rankIdx <= 1 ? ch('acad', '🏫 Suivre un cours', 'academy', null, 'XP et caractéristiques.') : null;
      case 'shop': return ch('shop', '🛒 Acheter', 'menu_shop');
      case 'work': return ch('work', '🔨 Chercher un petit travail', 'work', null, 'Ryō contre fatigue.');
      case 'gossip': return ch('gos', '👂 Écouter les rumeurs', 'gossip');
      case 'missions': return ch('mis', '📜 Bureau des missions', 'menu_missions');
      case 'audience': return ch('aud', '🏛 Demander audience', 'audience');
      case 'archives': return ch('arch', '🗃 Fouiller les archives', 'archives', null, 'Peut révéler des secrets.');
      case 'meditate': return ch('med', '🧘 Méditer', 'meditate');
      case 'pray': return ch('pray', '🕯 Prier', 'pray');
      case 'forage': return ch('for', '🌿 Chercher des herbes / chasser', 'forage');
      case 'clan': return pc0(S).clan !== 'aucun' ? ch('clan', '🏯 Affaires de clan', 'clan', null, 'Enseignements du clan.') : null;
      case 'explore': return null;
    } return null;
  };
  const pc0 = (S) => S.pc;

  /* ---------- Dialogue ---------- */
  E.topics = function (S, n) {
    const L = []; const known = n.disp >= 40;
    A.CODEX.forEach((e) => {
      if (e.v !== 'all' && e.v !== n.village) return;
      if (e.secret && !(S.codex[e.id])) { if (n.disp >= 35 && (n.age > 20) && n.met >= 2) L.push({ id: e.id, titre: '??? ' + A.cap1(e.cat), secret: true }); return; }
      L.push({ id: e.id, titre: e.titre, secret: false });
    });
    return L;
  };
  E.dialogueChoices = function (S) {
    const n = S.npcs[S.scene.talk]; const L = [];
    if (S.scene.sub === 'topics') {
      E.topics(S, n).slice(0, 14).forEach((t, i) => L.push(ch('tp' + i, (t.secret ? '🔒 ' : '❓ ') + t.titre, 'ask', t.id)));
      L.push(ch('tb', '↩ Autre chose', 'topic', 'back')); return L;
    }
    L.push(ch('d1', '🗣 « Qui es-tu ? »', 'topic', 'role'));
    L.push(ch('d2', '👂 « Quelles nouvelles ? »', 'topic', 'rumeur'));
    L.push(ch('d3', '❓ Poser une question sur le monde…', 'topic', 'topics'));
    L.push(ch('d4', '🧭 « Un conseil ? »', 'topic', 'conseil'));
    if (n.role === 'instructeur' || n.role === 'ninja') L.push(ch('d5', '🥋 Demander à t’entraîner avec lui', 'npc_train'));
    if (n.role === 'marchand') L.push(ch('d6', '🛒 Voir sa marchandise', 'menu_shop'));
    if (n.role === 'informateur') L.push(ch('d7', '💰 Acheter une information (60 ryō)', 'buyinfo'));
    if (n.id === S.cast.kage || n.fixed === 'kage' || n.pow === 'kage') L.push(ch('d8', '📜 Recevoir les ordres du Kage', 'npc_job', null, 'Missions et convocations officielles uniquement.'));
    L.push(ch('d9', '🎁 Offrir quelque chose (20 ryō)', 'gift'));
    L.push(ch('dx', '⚔ Le provoquer', 'provoke', null, 'Combat.'));
    L.push(ch('dq', '👋 Prendre congé', 'leave'));
    return L;
  };
  E.talkTo = function (S, id) {
    const n = S.npcs[id]; S.mode = 'dialogue'; S.scene.talk = id; S.scene.sub = null;
    const first = n.met === 0; n.met++;
    const c = A.ctx(S, { npc: n });
    E.narr(S, [A.say('#activite.' + (A.ROLE_ACT[n.role] || 'voyageur') + '#', c)].slice(0, first ? 1 : 0).concat([A.npcSays(S, n, 'salut')]), 'dial');
    n.disp = A.clamp(n.disp + 1, -100, 100);
    E.advance(S, 0.1);
  };
  E.topic = function (S, arg) {
    const n = S.npcs[S.scene.talk], c = A.ctx(S, { npc: n });
    if (arg === 'back') { S.scene.sub = null; return; }
    if (arg === 'topics') { S.scene.sub = 'topics'; E.narr(S, A.say('<nom> réfléchit, puis choisit sa question.', c)); return; }
    if (arg === 'role') E.narr(S, A.npcSays(S, n, 'role.' + (A.ROLE_ACT[n.role] || 'voyageur')), 'dial');
    if (arg === 'rumeur') { E.narr(S, A.npcSays(S, n, 'rumeur.' + (A.banks['dial.rumeur.' + n.village] && A.chance(0.7) ? n.village : 'generic')), 'dial'); E.gainXp(S, 1); }
    if (arg === 'conseil') { E.narr(S, A.npcSays(S, n, 'conseil'), 'dial'); if (n.disp > 20 && A.chance(0.3)) { const st = A.pick(A.STAT_IDS); S.pc.stats[st] += 0; E.gainXp(S, 3); } }
    n.disp = A.clamp(n.disp + 1, -100, 100); E.advance(S, 0.2);
  };
  E.ask = function (S, codexId) {
    const n = S.npcs[S.scene.talk], e = A.CODEX.find((x) => x.id === codexId), c = A.ctx(S, { npc: n });
    if (!e) return;
    if (e.secret && !S.codex[e.id]) {
      if (n.disp >= 45 && n.met >= 2 && A.chance(0.7)) { S.codex[e.id] = 1; E.narr(S, [A.say('#dial.raconte#', c), '« ' + e.texte.replace(/«\s?/g, '“').replace(/\s?»/g, '”') + ' »'], 'dial'); E.sys(S, '📖 Codex : ' + e.titre); E.gainXp(S, 8); }
      else E.narr(S, A.npcSays(S, n, 'refus'), 'dial');
    } else {
      S.codex[e.id] = 1; E.narr(S, [A.say('#dial.raconte#', c), '« ' + e.texte.replace(/«\s?/g, '“').replace(/\s?»/g, '”') + ' »'], 'dial'); E.gainXp(S, 1);
    }
    n.disp = A.clamp(n.disp + 1, -100, 100); E.advance(S, 0.3);
  };
  E.leave = function (S) {
    const n = S.npcs[S.scene.talk]; if (n) E.narr(S, A.npcSays(S, n, 'adieu'), 'dial');
    S.mode = 'free'; S.scene.talk = null; S.scene.sub = null;
  };

  /* ---------- Actions simples ---------- */
  E.rollCheck = function (S, stat, dc, bonus) {
    const pc = S.pc; const roll = A.int(1, 20), val = pc.stats[stat] * 1.5 + (bonus || 0) + (((pc.mods || {}).chk || {})[stat] || 0) - Math.floor(pc.fatigue / 25) + (S.settings.difficulty === 1 ? 2 : S.settings.difficulty === 3 ? -2 : 0);
    return { ok: roll + val >= dc, roll, total: roll + val, crit: roll === 20, fumble: roll === 1 };
  };
  E.heal = (pc, n) => { pc.hp = Math.min(pc.hpMax, pc.hp + n); };
  E.applyFx = function (S, fx) {
    if (!fx) return; const pc = S.pc;
    if (fx.xp) E.gainXp(S, fx.xp);
    if (fx.hp) pc.hp = A.clamp(pc.hp + fx.hp, 1, pc.hpMax);
    if (fx.ck) pc.chakra = A.clamp(pc.chakra + fx.ck, 0, pc.chakraMax);
    if (fx.fat) pc.fatigue = A.clamp(pc.fatigue + fx.fat, 0, 100);
    if (fx.ryo) pc.ryo = Math.max(0, pc.ryo + fx.ryo);
    if (fx.stat) { for (const k in fx.stat) pc.stats[k] += fx.stat[k]; E.derive(pc); }
    if (fx.item) for (const k in fx.item) pc.inv[k] = (pc.inv[k] || 0) + fx.item[k];
    if (fx.flag) for (const k in fx.flag) S.flags[k] = fx.flag[k];
    if (fx.rep) for (const k in fx.rep) pc.rep[k] = (pc.rep[k] || 0) + fx.rep[k];
    if (fx.jin && pc.jin) { if (fx.jin.bond) pc.jin.bond = A.clamp(pc.jin.bond + fx.jin.bond, 0, 100); if (fx.jin.rage) pc.jin.rage = A.clamp(pc.jin.rage + fx.jin.rage, 0, 100); if (fx.jin.seal) pc.jin.seal = A.clamp(pc.jin.seal + fx.jin.seal, 0, 100); }
    if (fx.codex) { (Array.isArray(fx.codex) ? fx.codex : [fx.codex]).forEach((id) => { if (!S.codex[id]) { S.codex[id] = 1; const e = A.CODEX.find((x) => x.id === id); if (e) E.sys(S, '📖 Codex : ' + e.titre); } }); }
    if (fx.learn) E.addTech(pc, fx.learn, true);
    if (fx.scar) { pc.scars.push(fx.scar); }
    if (fx.rel && S.ev && S.ev.npcId && S.npcs[S.ev.npcId]) S.npcs[S.ev.npcId].disp = A.clamp(S.npcs[S.ev.npcId].disp + fx.rel, -100, 100);
    if (fx.stress) pc.stress = A.clamp((pc.stress || 0) + fx.stress, 0, 100);
    if (fx.time) E.advance(S, fx.time);
    if (fx.note) E.note(S, fx.note);
  };

  E.fmtFx = function (fx) {
    const o = []; if (!fx) return '';
    if (fx.xp) o.push('+' + fx.xp + ' XP'); if (fx.hp) o.push((fx.hp > 0 ? '+' : '') + fx.hp + ' PV'); if (fx.ck) o.push((fx.ck > 0 ? '+' : '') + fx.ck + ' chakra');
    if (fx.ryo) o.push((fx.ryo > 0 ? '+' : '') + fx.ryo + ' ryō'); if (fx.stat) for (const k in fx.stat) o.push(A.STAT_NAME[k] + ' +' + fx.stat[k]);
    if (fx.jin && fx.jin.bond) o.push('lien ' + (fx.jin.bond > 0 ? '+' : '') + fx.jin.bond); if (fx.learn) o.push('technique : ' + A.TECH[fx.learn].nom);
    return o.length ? '[' + o.join(' · ') + ']' : '';
  };

  E.observe = function (S) {
    const c = A.ctx(S), P = E.here(S);
    const paras = [A.sceneText(S).slice(1).join(' ')];
    const ppl = A.peopleText(S, S.scene.npcs.map((i) => S.npcs[i])); if (ppl.length) paras.push(ppl.join(' '));
    const r = E.rollCheck(S, 'perception', 12);
    if (r.ok && A.chance(0.5)) {
      const n = S.scene.npcs.length ? S.npcs[A.pick(S.scene.npcs)] : null;
      if (n) paras.push(A.say('<nom> remarqua en passant un détail chez ' + n.nom + ' : ' + ['une main qui s’attardait trop près de la ceinture', 'un regard qui revenait toujours vers la même porte', 'une cicatrice que les manches ne cachaient pas tout à fait', 'une gêne dans la façon de marcher'][A.rand(4)] + '.', c));
      E.gainXp(S, 1);
    }
    E.narr(S, paras); E.advance(S, 0.2);
  };
  E.explore = function (S) {
    E.advance(S, 1);
    if (!E.drawEvent(S, 'explore')) { const c = A.ctx(S); E.narr(S, [A.say('#sens.' + A.pick(E.here(S).tags) + '# <nom> n’y trouva rien d’autre que ce que le lieu offrait : un peu de temps perdu, et l’impression, étrange, d’avoir mieux compris <leLieu>.', c)]); E.gainXp(S, 1); }
  };
  E.rest = function (S, hours) {
    const pc = S.pc, c = A.ctx(S); hours = hours || 8;
    const safe = E.here(S).type === 'maison';
    E.advance(S, hours);
    pc.fatigue = A.clamp(pc.fatigue - hours * (safe ? 10 : 6), 0, 100);
    pc.hp = Math.min(pc.hpMax, pc.hp + hours * (safe ? 5 : 3)); pc.chakra = pc.chakraMax;
    pc.poisoned = false;
    const agit = pc.jin && pc.jin.rage > 40 && A.chance(0.5);
    E.narr(S, [A.say(agit ? '#repos.agite#' : '#repos.ok#', c)]);
    if (pc.jin && A.chance(0.3)) E.drawEvent(S, 'sleep');
  };
  E.gossip = function (S) {
    const c = A.ctx(S); E.advance(S, 1);
    const v = S.loc.village, line = A.fr(A.expand(A.pick(A.banks['dial.rumeur.' + v].concat(A.banks['dial.rumeur.generic'].slice(0, 2))), c));
    E.narr(S, [A.say('<nom> traîna un moment, l’oreille attentive. Au détour d’une conversation entre deux inconnus, on laissa échapper :', c), '« ' + line + ' »']); E.gainXp(S, 2);
    if (A.chance(0.25)) E.drawEvent(S, 'gossip');
  };
  E.work = function (S) {
    const pc = S.pc, c = A.ctx(S), r = E.rollCheck(S, A.pick(['force', 'endurance', 'charisme']), 9);
    E.advance(S, 4); const gain = A.int(25, 70) + (r.ok ? 25 : 0) + pc.rankIdx * 10;
    pc.ryo += gain;
    E.narr(S, [A.say(r.ok ? '<nom> trouva à s’employer chez un marchand qui n’avait personne d’autre sous la main ; le travail fut rude mais honnête, et la paie correcte.' : '<nom> accepta une corvée mal payée, qui lui prit toute l’après-midi pour quelques pièces.', c) + ' (+' + gain + ' ryō)']);
    pc.fatigue = A.clamp(pc.fatigue + 12, 0, 100); E.gainXp(S, 2);
  };

  /* ---------- Entraînement ---------- */
  E.train = function (S, stat) {
    const pc = S.pc, c = A.ctx(S); const hours = 3;
    E.advance(S, hours); pc.fatigue = A.clamp(pc.fatigue + 12, 0, 100);
    const cap = 4 + pc.rankIdx + (pc.clan !== 'aucun' ? 1 : 0);
    const prog = ((pc.trainProg = pc.trainProg || {})[stat] || 0) + A.int(8, 16) + (E.here(S).type === 'terrain' ? 4 : 0) - Math.floor(pc.fatigue / 25);
    let up = false;
    if (prog >= 30 + pc.stats[stat] * 8 && pc.stats[stat] < cap) { pc.stats[stat]++; pc.trainProg[stat] = 0; up = true; E.derive(pc); } else pc.trainProg[stat] = prog;
    E.narr(S, [A.say('#entrain.' + stat + '#', c) + (up ? ' **' + A.STAT_NAME[stat] + ' +1.**' : '')]);
    E.gainXp(S, 3);
  };
  E.learnTech = function (S, id) {
    const pc = S.pc, t = A.TECH[id], c = A.ctx(S); const chk = E.canLearn(pc, id);
    if (!chk.ok) { E.sys(S, chk.why); return; }
    E.advance(S, 3); pc.fatigue = A.clamp(pc.fatigue + 12, 0, 100);
    const stat = t.art === 'Genjutsu' ? 'esprit' : t.art === 'Taijutsu' || t.art === 'Kenjutsu' ? 'force' : 'controle';
    const r = E.rollCheck(S, stat, 8 + A.RANKR[t.rang] * 2);
    const need = E.learnNeed(t); pc.learning[id] = (pc.learning[id] || 0) + (r.ok ? 1 : 0.4);
    if (pc.learning[id] >= need) {
      E.addTech(pc, id, true); delete pc.learning[id];
      E.narr(S, [A.say('Après de longues répétitions, le geste finit par s’accomplir sans effort : <nom> maîtrisait **' + t.nom + '**.', c)]);
      E.sys(S, '✨ Technique apprise : ' + t.nom + (pc.slots.indexOf(id) < 0 ? ' (grimoire : plus d’emplacement libre, équipe-la manuellement)' : ' (équipée)'));
      E.gainXp(S, 10 * A.RANKR[t.rang]);
    } else E.narr(S, [A.say(r.ok ? 'La séance fut bonne : <nom> sentit la technique se préciser (' + Math.floor(pc.learning[id] / need * 100) + ' %).' : 'La séance fut laborieuse : le chakra se dérobait à chaque tentative (' + Math.floor(pc.learning[id] / need * 100) + ' %).', c)]);
  };
  E.study = function (S) {
    const pc = S.pc, c = A.ctx(S); E.advance(S, 3); pc.fatigue = A.clamp(pc.fatigue + 6, 0, 100);
    const r = E.rollCheck(S, 'esprit', 10); E.gainXp(S, r.ok ? 5 : 2);
    E.narr(S, [A.say('#entrain.esprit#', c)]);
    if (r.ok) { const hidden = A.CODEX.filter((e) => (e.v === 'all' || e.v === S.loc.village) && !e.secret && !S.codex[e.id]); if (hidden.length) { const e = A.pick(hidden); S.codex[e.id] = 1; E.sys(S, '📖 Codex : ' + e.titre); } }
  };
  E.archives = function (S) {
    const pc = S.pc, c = A.ctx(S); E.advance(S, 3);
    const r = E.rollCheck(S, 'esprit', 14 + (E.here(S).type === 'clan' ? -2 : 0));
    const secrets = A.CODEX.filter((e) => e.secret && (e.v === S.loc.village || e.v === 'all') && !S.codex[e.id]);
    if (r.ok && secrets.length) { const e = A.pick(secrets); S.codex[e.id] = 1; E.narr(S, [A.say('Dans un registre que personne ne semblait avoir ouvert depuis longtemps, <nom> tomba sur ce qui n’était pas fait pour ses yeux.', c), '*' + e.texte + '*']); E.sys(S, '📖 Secret découvert : ' + e.titre); E.gainXp(S, 12); }
    else if (r.fumble) { E.narr(S, [A.say('Un gardien surprit <nom> dans une section interdite. Il fallut payer de quelques mots, et d’un peu de dignité.', c)]); pc.rep[S.loc.village] = (pc.rep[S.loc.village] || 0) - 2; }
    else E.narr(S, [A.say('Des heures de poussière et de papier. Rien d’exploitable aujourd’hui, mais <nom> commençait à connaître la logique du lieu.', c)]);
  };
  E.meditate = function (S) {
    const pc = S.pc, c = A.ctx(S); E.advance(S, 2); pc.fatigue = A.clamp(pc.fatigue - 8, 0, 100); pc.chakra = pc.chakraMax; pc.stress = 0;
    E.narr(S, [A.say('#entrain.volonte#', c)]);
    if (pc.jin) { pc.jin.bond = A.clamp(pc.jin.bond + 1, 0, 100); pc.jin.rage = Math.max(0, pc.jin.rage - 10); if (A.chance(0.4)) E.bijuu(S, true); }
    E.gainXp(S, 3);
  };
  E.forage = function (S) {
    const pc = S.pc, c = A.ctx(S); E.advance(S, 3); const r = E.rollCheck(S, 'perception', 10);
    if (r.ok) { const k = A.pick(['bandage', 'onigiri', 'antidote']); pc.inv[k] = (pc.inv[k] || 0) + 1; E.narr(S, [A.say('Au bout d’une longue recherche, <nom> rapporta de quoi se débrouiller : **' + A.ITEMS[k].nom + '**.', c)]); E.gainXp(S, 3); }
    else { E.narr(S, [A.say('<nom> revint bredouille, les pieds mouillés et l’humeur un peu sombre.', c)]); E.drawEvent(S, 'explore'); }
  };

  /* ---------- Boutique ---------- */
  E.shopList = function (S) { return ['onigiri', 'ration', 'the', 'bandage', 'onguent', 'pilule', 'antidote', 'kunai', 'shuriken', 'sceau', 'fumigene', 'carte', 'journal']; };
  E.price = (S, id) => Math.round(A.ITEMS[id].prix * (1 - Math.min(0.2, (S.pc.stats.charisme - 1) * 0.02)));
  E.buy = function (S, id) {
    const pc = S.pc, p = E.price(S, id);
    if (pc.ryo < p) { E.sys(S, 'Pas assez de ryō.'); return; }
    pc.ryo -= p; pc.inv[id] = (pc.inv[id] || 0) + 1; E.sys(S, 'Acheté : ' + A.ITEMS[id].nom + ' (−' + p + ' ryō).'); E.advance(S, 0.1);
  };
  E.useItem = function (S, id) {
    const pc = S.pc, it = A.ITEMS[id]; if (!pc.inv[id]) return;
    if (it.type === 'repas') { pc.fatigue = A.clamp(pc.fatigue - (it.fat || 0), 0, 100); if (it.hp) E.heal(pc, it.hp); E.narr(S, [A.say('#manger#', A.ctx(S))]); }
    else if (it.type === 'soin') { if (it.hp) E.heal(pc, it.hp); if (it.cure) pc.poisoned = false; E.sys(S, 'Tu utilises : ' + it.nom + '.'); }
    else if (it.type === 'chakra') { pc.chakra = Math.min(pc.chakraMax, pc.chakra + it.ck); E.sys(S, 'Tu utilises : ' + it.nom + '.'); }
    else { E.sys(S, 'Cet objet sert en mission ou en combat.'); return; }
    pc.inv[id]--; if (!pc.inv[id]) delete pc.inv[id]; E.advance(S, 0.1);
  };

  /* ---------- Déplacements ---------- */
  E.move = function (S, placeId) { E.advance(S, 0.5); E.arrive(S, placeId, { from: true }); E.maybeEvent(S, 'arrive'); };
  E.travel = function (S, v) {
    const d = A.dist(S.loc.village, v), c = A.ctx(S), from = S.loc.village;
    const paras = [A.say('<nom> quitta ' + A.VILLAGES[from].court + ' pour ' + A.VILLAGES[v].court + ', ' + d + ' jour' + (d > 1 ? 's' : '') + ' de marche à travers le ' + A.VILLAGES[v].pays.replace('Pays', 'pays') + '.', c)];
    for (let i = 0; i < d; i++) { E.advance(S, 10); S.world.weather = A.rollWeather(A.chance(0.5) ? from : v); }
    S.loc.village = v; S.loc.place = A.PLACES[v][0][0]; S.world.hour = 17;
    const foreign = v !== S.pc.village;
    paras.push(A.say('Au bout du chemin, <village> se dessina enfin.', A.ctx(S)));
    E.narr(S, paras); E.arrive(S, A.PLACES[v].find((p) => p[2] === 'marche' || p[2] === 'port')[0] || A.PLACES[v][0][0], { silent: false });
    if (A.chance(0.5)) E.drawEvent(S, 'road');
    if (foreign && A.chance(0.4)) E.narr(S, [A.say('On regarda <nom> avec cette curiosité prudente que l’on réserve aux étrangers, surtout aux ninjas.', A.ctx(S))]);
  };
  E.passTime = function (S, days) {
    const c = A.ctx(S), pc = S.pc;
    E.narr(S, [A.say('#montage#', c)]);
    for (let i = 0; i < days; i++) {
      E.advance(S, 24); const stat = pc.focus || A.pick(['force', 'vitesse', 'controle', 'esprit', 'endurance']);
      pc.trainProg = pc.trainProg || {}; pc.trainProg[stat] = (pc.trainProg[stat] || 0) + 6;
      if (pc.trainProg[stat] >= 30 + pc.stats[stat] * 8 && pc.stats[stat] < 4 + pc.rankIdx + 1) { pc.stats[stat]++; pc.trainProg[stat] = 0; E.sys(S, A.STAT_NAME[stat] + ' +1 (entraînement quotidien).'); E.derive(pc); }
      E.gainXp(S, 2); pc.ryo += 10;
    }
    pc.fatigue = A.clamp(pc.fatigue - 40, 0, 100); pc.hp = pc.hpMax; pc.chakra = pc.chakraMax;
    if (days >= 7 && A.chance(0.6)) E.drawEvent(S, 'time');
  };

  /* ---------- Bijû ---------- */
  E.bijuu = function (S, auto) {
    const pc = S.pc; if (!pc.jin) return; const b = A.BIJUU[pc.jin.id], c = A.ctx(S);
    const mood = pc.jin.rage > 70 ? 'rage' : pc.jin.bond >= 55 ? 'lie' : pc.jin.bond >= 25 ? 'neutre' : 'froid';
    const line = A.pick(b[mood]);
    E.narr(S, [A.say(auto ? 'Au fond de <nom>, une présence se manifesta, sans prévenir.' : '<nom> ferma les yeux et tendit l’esprit vers la cage, vers le sceau, vers ce qui y dormait à moitié.', c), '*' + b.nom + ' :* « ' + line + ' »'], 'bij');
    pc.jin.talks++; pc.jin.bond = A.clamp(pc.jin.bond + (mood === 'rage' ? 0 : 1), 0, 100); if (mood !== 'rage') pc.jin.rage = Math.max(0, pc.jin.rage - 3);
    if (!auto) E.advance(S, 0.5);
    E.gainXp(S, 1);
  };

  /* ---------- Dispatcher ---------- */
  E.act = function (S, a) {
    const pc = S.pc;
    switch (a.t) {
      case 'observe': return E.observe(S);
      case 'talk': return E.talkTo(S, a.arg);
      case 'topic': return E.topic(S, a.arg);
      case 'ask': return E.ask(S, a.arg);
      case 'leave': return E.leave(S);
      case 'explore': return E.explore(S);
      case 'rest': return E.rest(S, 8);
      case 'study': return E.study(S);
      case 'archives': return E.archives(S);
      case 'meditate': case 'pray': return E.meditate(S);
      case 'forage': return E.forage(S);
      case 'gossip': return E.gossip(S);
      case 'work': return E.work(S);
      case 'bijuu': return E.bijuu(S);
      case 'academy': { E.advance(S, 4); const st = A.pick(['force', 'vitesse', 'esprit', 'controle', 'perception']); E.narr(S, [A.say('#entrain.' + st + '#', A.ctx(S))]); E.gainXp(S, 6); E.train(S, st); return; }
      case 'menu_move': S.menu = { title: 'Où aller ?', items: A.placesOf(S.loc.village).filter((p) => p.id !== S.loc.place).map((p) => ({ label: p.nom, t: 'move', arg: p.id, hint: p.type })) }; return;
      case 'menu_travel': S.menu = { title: 'Voyager', items: A.VILLAGE_IDS.filter((v) => v !== S.loc.village).map((v) => ({ label: A.VILLAGES[v].court + ' — ' + A.VILLAGES[v].pays, t: 'travel', arg: v, hint: A.dist(S.loc.village, v) + ' j' })) }; return;
      case 'menu_time': S.menu = { title: 'Passer du temps', items: [{ label: 'Une heure', t: 'wait', arg: 1 }, { label: 'Jusqu’au soir/matin (6 h)', t: 'wait', arg: 6 }, { label: 'Une semaine de vie quotidienne', t: 'time', arg: 7 }, { label: 'Un mois de vie quotidienne', t: 'time', arg: 30 }, { label: 'Définir mon axe d’entraînement…', t: 'menu_focus' }] }; return;
      case 'menu_focus': S.menu = { title: 'Axe d’entraînement', items: A.STATS.map((s) => ({ label: s[1], t: 'focus', arg: s[0], hint: s[2] })) }; return;
      case 'focus': pc.focus = a.arg; E.sys(S, 'Axe d’entraînement : ' + A.STAT_NAME[a.arg] + '.'); S.menu = null; return;
      case 'move': S.menu = null; return E.move(S, a.arg);
      case 'travel': S.menu = null; return E.travel(S, a.arg);
      case 'wait': E.advance(S, a.arg); E.narr(S, [A.sceneText(S)[0]]); S.menu = null; if (A.chance(0.3)) E.maybeEvent(S, 'wait'); return;
      case 'time': S.menu = null; return E.passTime(S, a.arg);
      case 'menu_train': S.menu = { title: 'S’entraîner', items: [].concat(A.STATS.map((s) => ({ label: s[1], t: 'train', arg: s[0], hint: pc.stats[s[0]] + '/' + (4 + pc.rankIdx + 1) })), [{ label: 'Apprendre une technique…', t: 'menu_learn' }]) }; return;
      case 'train': return E.train(S, a.arg);
      case 'menu_learn': {
        const L = A.TECH_ORDER.filter((id) => !pc.tech[id] && !A.TECH[id].starter).map((id) => ({ id, c: E.canLearn(pc, id) })).filter((x) => x.c.ok || (A.TECH[x.id].clan === pc.clan)).sort((a, b) => ((A.TECH[b.id].clan === pc.clan) - (A.TECH[a.id].clan === pc.clan)) || (b.c.ok - a.c.ok)).slice(0, 60);
        S.menu = { title: 'Apprendre', items: L.map((x) => ({ label: A.TECH[x.id].nom + ' [' + A.TECH[x.id].rang + ']', t: 'learn', arg: x.id, hint: x.c.ok ? Math.floor(((pc.learning[x.id] || 0) / E.learnNeed(A.TECH[x.id])) * 100) + ' %' : x.c.why })) }; return;
      }
      case 'learn': return E.learnTech(S, a.arg);
      case 'menu_shop': S.menu = { title: 'Boutique — ' + pc.ryo + ' ryō', items: E.shopList(S).map((id) => ({ label: A.ITEMS[id].nom + ' — ' + E.price(S, id) + ' ryō', t: 'buy', arg: id, hint: A.ITEMS[id].desc })) }; return;
      case 'buy': E.buy(S, a.arg); return E.act(S, { t: 'menu_shop' });
      case 'back': S.menu = null; return;
      case 'buyinfo': { const n = S.npcs[S.scene.talk]; if (pc.ryo < 60) { E.sys(S, 'Pas assez de ryō.'); return; } pc.ryo -= 60; const sec = A.CODEX.filter((e) => e.secret && (e.v === n.village) && !S.codex[e.id]); if (sec.length) { const e = A.pick(sec); S.codex[e.id] = 1; E.narr(S, [A.say('<npc.nom> empocha les pièces et souffla :', A.ctx(S, { npc: n })), '« ' + e.texte.replace(/«\s?/g, '“').replace(/\s?»/g, '”') + ' »'], 'dial'); E.sys(S, '📖 Secret acheté : ' + e.titre); } else E.narr(S, [A.say('<npc.nom> empocha les pièces, haussa les épaules : « Rien de neuf, petit. Je te rendrai ça en rumeurs. »', A.ctx(S, { npc: n }))], 'dial'); return; }
      case 'gift': { const n = S.npcs[S.scene.talk]; if (pc.ryo < 20) { E.sys(S, 'Pas assez de ryō.'); return; } pc.ryo -= 20; n.disp = A.clamp(n.disp + 8, -100, 100); E.narr(S, [A.say('<nom> tendit un petit présent à <npc.nom>, qui le prit avec un regard plus doux.', A.ctx(S, { npc: n }))]); return; }
      case 'provoke': return A.C.start(S, { npcId: S.scene.talk, provoke: true });
      case 'spar': return A.C.start(S, { spar: true });
      case 'npc_train': { const n = S.npcs[S.scene.talk]; if (n.disp < 10) { E.narr(S, A.npcSays(S, n, 'demande'), 'dial'); return; } E.narr(S, [A.say('<npc.nom> accepta de se mesurer à <nom> pour une séance sans pitié mais sans haine.', A.ctx(S, { npc: n }))]); return A.C.start(S, { npcId: n.id, spar: true }); }
      case 'npc_job': { const n = S.npcs[S.scene && S.scene.talk]; if (!n || !(n.id === S.cast.kage || n.fixed === 'kage' || n.pow === 'kage')) { E.sys(S, 'Les missions se prennent au bureau des missions ou sont confiées directement par le Kage.'); return; } return A.M.offerFrom(S); }
      case 'menu_missions': return A.M.board(S);
      case 'audience': return A.M.audience(S);
      case 'accept': return A.M.accept(S, a.arg);
      case 'promo': return A.M.promoExam(S);
      case 'family': return A.STORY && A.STORY.family ? A.STORY.family(S) : E.narr(S, ['Un moment calme en famille.']);
      case 'clan': return A.STORY && A.STORY.clan ? A.STORY.clan(S) : E.archives(S);
      case 'evchoice': return A.EV.choose(S, a.arg);
      case 'cb': return A.C.act(S, a.arg);
      case 'story': return A.STORY.act(S, a.arg);
    }
  };
  E.pick = function (S, id) {
    const a = S.cur.find((x) => x.id === id); if (!a) return;
    S.updated = Date.now(); E.act(S, a.a); E.afterAction(S); E.choices(S);
  };
  E.afterAction = function (S) {
    const pc = S.pc;
    if (S.mode === 'free' && pc.hp <= 0) pc.hp = 1;
    if (pc.jin && pc.jin.rage >= 100 && S.mode === 'free') { pc.jin.rage = 40; pc.jin.seal -= 8; E.narr(S, [A.say('La rage de <bijuu> déborda : le sceau brilla, la douleur coupa le souffle de <nom>. Quand tout se calma, les murs alentour portaient des griffes.', A.ctx(S))]); }
  };
  E.maybeEvent = function (S, trig) { if (S.mode === 'free' && A.chance(0.25)) return E.drawEvent(S, trig); };
  E.drawEvent = function (S, trig) { return A.EV.draw(S, trig); };
})();
