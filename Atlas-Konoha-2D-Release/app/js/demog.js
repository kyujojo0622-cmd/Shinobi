/* Atlas GM FR — Démographie : générations, registre de tous les habitants, talents uniques.
   Chaque village vit par COHORTES de 15 ans. Une cohorte est « brillante », « moyenne » ou « pauvre » ; elle porte un nombre
   limité de talents uniques (signature de village, ermite, lignée Mokuton/Sakin…) soumis à des délais de carence :
   jamais deux fois la même chose dans la même génération, ni dans les 2-3 suivantes ; le Mokuton revient tous les 5 cohortes
   et assèche les autres talents de la sienne. Au lancement, tous les habitants sont créés et comptés par tranches d'âge
   (enfants, jeunes, génération montante, génération en place, anciens) ; ensuite ils vieillissent, se marient, naissent
   (les talents uniques arrivent par naissances « destinées ») et meurent. Rien n'est inventé au besoin : on tire dans le registre. */
(function () {
  'use strict';
  const G0 = typeof window !== 'undefined' ? window : globalThis;
  const A = (G0.ATLAS = G0.ATLAS || {});
  const E = A.E, L = A.L, N = A.N, P = A.P;
  const D = (A.G = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const V = (id) => A.VILLAGES[id];
  const cl = A.clamp;
  const has = (arr, x) => (arr || []).indexOf(x) >= 0;
  const wpick = (rows) => L.wpick(rows);
  const yOf = (a) => Math.floor((a - 1) / 360);

  /* ================= CONSTANTES ================= */
  D.COH = 15;
  /** Naissances par cohorte (le « nombre fixe de nouveaux » de chaque génération). */
  D.NG = { konoha: 24, kiri: 19, suna: 19, iwa: 19, kumo: 19, oto: 16, ame: 13, kusa: 13, yuki: 13, taki: 12 };
  D.BANDS = [['enfants', 0, 5], ['jeunes', 6, 19], ['mid', 20, 34], ['vieux', 35, 54], ['anciens', 55, 84]];
  D.BAND_NAME = { enfants: 'Enfants (avant l’Académie)', jeunes: 'Jeunes (Académie, genins, chûnins prometteurs)', mid: 'Génération montante (futurs jônins)', vieux: 'Génération en place (jônins, cadres, pouvoir)', anciens: 'Anciens (conseillers, retraités, sages)' };
  D.band = (age) => (age < 6 ? 'enfants' : age < 20 ? 'jeunes' : age < 35 ? 'mid' : age < 55 ? 'vieux' : 'anciens');
  D.QUAL = { great: 'Génération brillante', mid: 'Génération moyenne', poor: 'Génération pauvre' };
  D.QUAL_TXT = { great: 'Beaucoup de talents, variés. Plusieurs dons rares.', mid: 'Quelques talents, un ou deux dons rares.', poor: 'Peu de talents ; un ou deux êtres hors du commun, pas plus.' };
  D.TALN = ['faible', 'moyen', 'solide', 'doué', 'prodige'];
  const QW = { great: [0, 8, 36, 40, 16], mid: [6, 30, 40, 20, 4], poor: [22, 45, 26, 6, 1] };
  const UQN = { great: [3, 5], mid: [2, 3], poor: [1, 2] };
  const PEAK = [5, 7, 8, 8, 8];
  const SCHED = [1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9];
  const MET = ['medecin', 'sensor', 'sceaux', 'poisons', 'illusions', 'armes', 'tactique', 'taijutsuka'];
  const RANGE = {}; D.BANDS.forEach((b) => (RANGE[b[0]] = [b[1], b[2]]));
  const PP = { anciens: 0, vieux: 0.42, mid: 0.6, jeunes: 0.94, enfants: 0.96 };
  const MIL = (n) => n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur' || (n.role === 'ancien' && n.ret) || n.pow === 'kage';
  D.isMil = MIL;
  const GRADE = (rk) => (A.GRADES[cl(rk == null ? 0 : rk, 0, 9)] || { nom: '—' }).nom;
  D.gradeName = GRADE;
  D.rkAt = function (age, tal, peak) {
    if (age < 6) return -1;
    const grad = tal >= 4 ? 10 : tal >= 3 ? 11 : 12;
    if (age < grad) return 0;
    let rk = SCHED[Math.min(age - grad, SCHED.length - 1)] + (tal >= 4 ? 1 : 0);
    rk = Math.min(rk, peak == null ? PEAK[tal || 0] : peak); if (rk >= 9 && age < 34) rk = 8;
    return Math.max(1, rk);
  };

  /* ================= CATALOGUE DES TALENTS UNIQUES ================= */
  D.UQ = {};
  D.catalog = function () {
    if (D.UQ.__ok) return; D.UQ.__ok = 1;
    Object.keys(A.SPECS).forEach((id) => {
      const s = A.SPECS[id], w = s.where || {};
      if (s.kind === 'signature' && w.v) D.UQ[id] = { id, nom: s.nom, kind: 'sign', v: w.v.slice() };
      else if (s.kind === 'ermite' && w.v) D.UQ[id] = { id, nom: s.nom, kind: 'sage', v: w.v.slice() };
    });
    D.UQ.mokuton = { id: 'mokuton', nom: A.SPECS.mokuton.nom, kind: 'sang', v: ['konoha'], clan: 'senju', exact: true };
    D.UQ.sakin = { id: 'sakin', nom: A.SPECS.sakin.nom, kind: 'sang', v: ['suna'], clan: 'jishaku' };
  };
  D.KIND = { sign: 'Signature de village', sage: 'Ermite', sang: 'Lignée rare', prodige: 'Prodige' };
  D.uqFor = (v) => Object.keys(D.UQ).filter((k) => k !== '__ok' && has(D.UQ[k].v, v)).map((k) => D.UQ[k]);
  D.uqName = (id) => (id === 'prodige' ? 'Prodige' : D.UQ[id] ? D.UQ[id].nom : (A.SPECS[id] ? A.SPECS[id].nom : id));

  /* ================= COHORTES ================= */
  D.gOf = (S, year) => Math.floor((year - S.dg.off) / D.COH);
  D.gAbs = (S, g) => (S.dg.off + g * D.COH) * 360;
  D.gYears = (S, g) => [S.dg.off + g * D.COH, S.dg.off + g * D.COH + D.COH - 1];
  D.cohOfAbs = (S, a) => D.gOf(S, yOf(a));
  D.now = (S) => D.gOf(S, yOf(abs(S)));

  D.init = function (S) {
    D.catalog();
    const pc = S.pc, y = S.world.year;
    const dg = (S.dg = { off: A.int(0, D.COH - 1), v: {}, claims: {}, host: {}, log: [], ring: [], nm: 0 });
    const g0 = (dg.g0 = D.gOf(S, y)), a0 = abs(S);
    dg.pcBirth = (y - pc.age - (pc.birth > S.world.day ? 1 : 0)) * 360 + (pc.birth || 1);
    const gp = (dg.pcg = D.cohOfAbs(S, dg.pcBirth));
    const minG = Math.min(g0 - 6, gp - 1);
    // ce que le héros occupe déjà dans sa génération (il compte parmi les uniques)
    const cv = (dg.claims[pc.village] = dg.claims[pc.village] || {}); const cg = (cv[gp] = cv[gp] || []);
    (pc.specs || []).forEach((id) => { if (D.UQ[id] && has(D.UQ[id].v, pc.village) && cg.indexOf(id) < 0) cg.push(id); });
    if (pc.jin) cg.push('jin');
    else if (pc.genie && !cg.length) cg.push('prodige');
    A.VILLAGE_IDS.forEach((v) => {
      const R = (dg.v[v] = { gens: {}, last: {}, gap: {}, minG, maxG: minG - 1 });
      D.uqFor(v).forEach((u) => {
        const gap = u.exact ? 4 : u.kind === 'sage' ? 1 : (A.chance(0.5) ? 2 : 3);
        R.gap[u.id] = gap; R.last[u.id] = minG - 1 - A.int(0, gap);
        // si le héros porte ce talent, tout le rythme du village s'aligne sur lui
        const cg2 = (dg.claims[v] || {}); Object.keys(cg2).forEach((k) => { if (cg2[k].indexOf(u.id) >= 0 && u.kind !== 'sage') { const per = gap + 1, g = +k; R.last[u.id] = g - per * Math.ceil((g - minG + 1) / per); } });
      });
    });
    // ordres de grandeur : cohortes passées, présente et suivante
    A.VILLAGE_IDS.forEach((v) => D.cohort(S, v, g0 + 1));
    return dg;
  };
  D.cohort = function (S, v, g) {
    const R = S.dg.v[v];
    if (g < R.minG) return R.gens[g] || (R.gens[g] = { g, q: 'mid', old: 1, Ng: D.NG[v], n: 0, u: [] });
    while (R.maxG < g) { R.maxG++; R.gens[R.maxG] = D.mkCohort(S, v, R.maxG); }
    return R.gens[g];
  };
  /** Le même talent est-il revendiqué (par le héros) dans une cohorte trop proche ? */
  D.blocked = function (S, v, g, id) {
    const cv = S.dg.claims[v] || {}, gap = S.dg.v[v].gap[id] || 1;
    for (const k in cv) { const gg = +k; if (gg !== g && cv[k].indexOf(id) >= 0 && Math.abs(gg - g) <= gap) return true; }
    return false;
  };
  D.mkCohort = function (S, v, g) {
    const R = S.dg.v[v], U = D.uqFor(v), forced = (((S.dg.claims[v] || {})[g]) || []).slice();
    let mand = [], opt = [];
    U.forEach((u) => {
      if (forced.indexOf(u.id) >= 0 || D.blocked(S, v, g, u.id)) return;
      const since = g - R.last[u.id];
      if (u.kind === 'sage') { if (since >= 2 && A.chance(0.55)) opt.push(u.id); }
      else if (since >= R.gap[u.id] + 1) mand.push(u.id);
    });
    const mok = forced.indexOf('mokuton') >= 0 || mand.indexOf('mokuton') >= 0;
    // la génération du Mokuton : tout le reste s'efface (la signature attend la suivante)
    if (mok) { mand = mand.filter((x) => x === 'mokuton'); opt = []; }
    const q = mok ? 'poor' : wpick([['great', 0.2], ['mid', 0.5], ['poor', 0.3]]);
    const T = UQN[q]; let target = A.int(T[0], T[1]); if (mok) target = A.chance(0.35) ? 2 : 1;
    const w0 = D.gAbs(S, g), span = D.COH * 360 - 340, list = [];
    const put = (id, st, when) => list.push({ id, st: st || 'pend', when: when != null ? when : w0 + A.int(0, span), n: null });
    forced.forEach((id) => put(id, 'pc', S.dg.pcBirth));
    mand.forEach((id) => put(id));
    opt.forEach((id) => { if (list.length < target) put(id); });
    let fill = Math.max(0, target - list.length);
    if (q === 'great') while (fill-- > 0) put('prodige');
    else if (q === 'mid') while (fill-- > 0) { if (A.chance(0.6)) put('prodige'); }
    if (!list.length) put('prodige');
    list.forEach((r) => { if (D.UQ[r.id]) R.last[r.id] = g; });
    return { g, q, mok, Ng: Math.max(6, Math.round(D.NG[v] * (0.86 + A.rng() * 0.28))), n: 0, u: list, aff: {}, spec: {} };
  };
  D.rollTal = function (S, v, g, pa, pb) {
    const co = D.cohort(S, v, g), q = co ? co.q : 'mid'; const w = QW[q];
    let t = wpick(w.map((x, i) => [i, x + 0.0001]));
    const pt = [pa, pb].filter((x) => x && x.tal != null).map((x) => x.tal);
    if (pt.length) { const m = pt.reduce((a, b) => a + b, 0) / pt.length; if (m >= 3 && A.chance(0.4)) t++; else if (m <= 1 && A.chance(0.3)) t--; }
    return cl(t, 0, 4);
  };

  /* ================= CRÉATION D'UN HABITANT ================= */
  D.grad = (tal) => (tal >= 4 ? 10 : tal >= 3 ? 11 : 12);
  D.roleFor = function (age, tal, clan, o) {
    if (age < 6) return 'enfant'; if (age < D.grad(tal)) return 'eleve';
    const pN = (tal >= 3 ? 0.95 : tal === 2 ? 0.86 : tal === 1 ? 0.6 : 0.3) + (clan !== 'aucun' ? 0.08 : 0);
    let r;
    if (A.chance(pN)) { r = 'ninja'; if (age >= 22 && tal >= 1 && A.chance(0.1)) r = 'instructeur'; else if (age >= 16 && tal <= 1 && A.chance(0.22)) r = 'garde'; }
    else r = wpick([['marchand', 30], ['artisan', 30], ['medecin', 9], ['moine', 5], ['informateur', 6]]);
    if (age >= 62 && (r === 'ninja' || r === 'garde' || r === 'instructeur')) r = 'ancien';
    else if (age >= 62 && A.chance(0.4)) r = 'ancien';
    return r;
  };
  D.career = function (S, n) {
    const tal = n.tal || 0; n.peak = PEAK[tal];
    if (n.age < 6) { n.rk = -1; return; }
    if (n.role === 'eleve') { n.rk = 0; n.lvl = 1; return; }
    if (n.role === 'ancien' && !n.ret && n.rk == null && (n.age >= 62) && n.peak != null && n.mil) n.ret = 1;
    if (!(MIL(n))) { n.rk = null; return; }
    n.rk = D.rkAt(n.age, tal, n.peak); n.lvl = Math.max(1, n.rk);
    if (n.role === 'ancien') n.ret = 1;
  };
  D.gifts = function (S, n) {
    const v = n.village, co = D.cohort(S, v, n.coh) || {}; co.aff = co.aff || {}; co.spec = co.spec || {};
    const t = n.tal || 0, st = {}; A.STAT_IDS.forEach((k) => (st[k] = cl(1 + Math.floor(t / 2) + A.int(-1, 1), 1, 6)));
    if (t >= 3) { const k = A.pick(A.STAT_IDS); st[k] = cl(st[k] + 1, 1, 6); }
    if (t >= 1 && MIL(n)) { const k = A.pick(A.STAT_IDS); st[k] = cl(st[k] + 1, 1, 6); }
    const els = Object.keys(A.ELEMENTS); let aff;
    if (t >= 2) { aff = els.slice().sort((a, b) => (co.aff[a] || 0) - (co.aff[b] || 0) || A.rng() - 0.5)[0]; } else aff = A.pick(A.AFF_BY_VILLAGE[v] || els);
    co.aff[aff] = (co.aff[aff] || 0) + 1;
    n.gen = { stats: st, aff: [aff], genie: t >= 4 && A.chance(0.6) };
    if (t >= 2 && (MIL(n) || n.age < 20) && A.chance(t === 2 ? 0.7 : 1)) { const m = MET.slice().sort((a, b) => (co.spec[a] || 0) - (co.spec[b] || 0) || A.rng() - 0.5)[0]; co.spec[m] = (co.spec[m] || 0) + 1; n.spec = m; }
    if (n.clan !== 'aucun' && t >= 3 && A.CLANS[n.clan] && A.CLANS[n.clan].inne) n.bl = 1;
  };
  /** Prend en charge un personnage déjà créé (famille du héros, Kage, rencontres importantes). */
  D.adopt = function (S, n) {
    if (n.reg) return n; const v = n.village;
    n.reg = 1; n.resident = true; n.alive = n.alive !== false; n.eph = 0;
    if (n.birthAbs == null) n.birthAbs = abs(S) - (n.age || 30) * 360 - A.int(0, 359);
    n.parents = n.parents || []; n.kids = n.kids || []; n.ex = n.ex || []; n.mate = n.mate || null; n.spouse = n.spouse || null; n.last = n.last || -999;
    n.ori = n.ori || wpick([['hetero', 80], ['homo', 8], ['bi', 8], ['ace', 4]]); if (n.kidWish == null) n.kidWish = A.chance(0.15) ? 0 : A.int(1, 4);
    if (!n.res) { const hp = n.home && n.home.indexOf('.') > 0 ? n.home.split('.')[1] : L.homeFor(v, n.clan); n.res = { home: hp, work: L.PT(v, L.ROLE_TYPE[n.role] || 'marche'), leisure: [L.PT(v, 'marche'), L.PT(v, 'terrain'), L.PT(v, 'temple')] }; }
    n.coh = D.cohOfAbs(S, n.birthAbs);
    if (n.tal == null) n.tal = n.fixed === 'kage' ? 4 : D.rollTal(S, v, n.coh, null, null);
    if (n.role === 'ninja' && n.tal < 1) n.tal = 1;
    if (!n.gen) D.gifts(S, n);
    D.career(S, n);
    const co = D.cohort(S, v, n.coh); if (co) co.n++;
    return n;
  };
  D.kin2 = function (S, a, b) {
    const anc = (n) => { const out = {}; (n.parents || []).forEach((p) => { out[p] = 1; const q = S.npcs[p]; if (q) (q.parents || []).forEach((r) => (out[r] = 1)); }); return out; };
    const x = anc(a), y = anc(b); for (const k in x) if (y[k]) return true;
    return has(a.parents, b.id) || has(b.parents, a.id);
  };
  D.canWed = (S, a, b) => a.age >= 18 && b.age >= 18 && !L.kin(S, a, b) && !D.kin2(S, a, b) && L.romAttr(a, b) && L.romAttr(b, a) && L.caps(L.tierOf(S, a, b)).marry;
  D.wed = function (S, a, b) {
    a.spouse = b.id; b.spouse = a.id; a.mate = b.id; b.mate = a.id;
    const R = L.rel(S, a.id, b.id); R.rs = 'marie'; R.fr = A.int(55, 90); R.rom = A.int(55, 90); R.since = abs(S) - A.int(200, 4000); R.last = abs(S) - 3;
    const w = a.sex === 'f' ? a : b, h = w === a ? b : a; if (w.res && h.res) w.res.home = h.res.home;
    if (w.clan === 'aucun' && h.clan === 'aucun') { w.sur = h.sur; w.full = w.nom + ' ' + w.sur; }
  };

  /* ================= LE REGISTRE : un village ================= */
  /** Le héros n'est pas un PNJ : sa famille est rattachée au village, couple de parents compris. */
  D.linkFamily = function (S) {
    const fam = (S.cast.family || []).map((i) => S.npcs[i]).filter(Boolean);
    const pere = fam.find((n) => n.rel === 'père'), mere = fam.find((n) => n.rel === 'mère');
    const sibs = fam.filter((n) => /^(frère|sœur|demi-frère|demi-sœur)$/.test(n.rel || ''));
    if (pere && mere && !pere.mate && !mere.mate) {
      for (let i = 0; i < 40 && L.tier(L.compat(pere.traits || [], mere.traits || [])) === 'incompatible'; i++) mere.traits = L.traits();
      D.wed(S, pere, mere);
    }
    const par = [pere && pere.id, mere && mere.id].filter(Boolean);
    sibs.forEach((s) => { if (!s.parents.length) { s.parents = par.slice(); par.forEach((p) => { const q = S.npcs[p]; if (q) q.kids.push(s.id); }); } });
  };
  D.reservations = function (S, v) {
    const dg = S.dg, R = dg.v[v], now = abs(S), out = [];
    for (let g = R.minG; g <= dg.g0; g++) {
      const co = R.gens[g]; if (!co) continue;
      co.u.forEach((rec) => {
        if (rec.st !== 'pend' || rec.when > now) return;
        const days = now - rec.when, age = Math.floor(days / 360), u = D.UQ[rec.id];
        const pAlive = age <= 54 ? 1 : age <= 64 ? 0.82 : age <= 74 ? 0.55 : age <= 84 ? 0.22 : 0;
        const sex = A.chance(0.5) ? 'm' : 'f';
        if (A.rng() > pAlive) { // un grand nom de l'histoire du village, aujourd'hui disparu
          const clan = u && u.clan ? u.clan : (A.chance(0.5) ? A.pick(V(v).clans) : 'aucun');
          rec.st = 'hist'; rec.sex = sex; rec.nm = A.pick(A.NOMS[sex]) + ' ' + (clan !== 'aucun' ? A.CLANS[clan].nom : A.pick(A.NOMS.civil));
          rec.died = yOf(rec.when) + A.int(Math.min(45, Math.max(30, age - 12)), Math.max(46, age - 1)); return;
        }
        out.push({ rec, age, sex, birthAbs: rec.when, clan: u && u.clan ? u.clan : undefined, tal: rec.id === 'prodige' ? 4 : 3 + (A.chance(0.5) ? 1 : 0), noParent: false });
      });
    }
    return out;
  };
  D.buildVillage = function (S, v) {
    const dg = S.dg, R = dg.v[v], V0 = V(v), now = abs(S), Ng = D.NG[v] || 14;
    const ros = (S.life.rosters[v] = S.life.rosters[v] || []);
    const pool = { enfants: [], jeunes: [], mid: [], vieux: [], anciens: [] }, cnt = {};
    const reg = (n) => { if (ros.indexOf(n.id) < 0) ros.push(n.id); pool[D.band(n.age)].push(n); cnt[n.clan] = (cnt[n.clan] || 0) + 1; return n; };
    D.init2 = 1;
    Object.values(S.npcs).forEach((n) => { if (n.village === v && !n.eph && n.alive !== false && !n.gone && (n.resident || n.fixed || n.met > 0)) { D.adopt(S, n); reg(n); } });
    if (v === S.pc.village) D.linkFamily(S);
    const want = { enfants: Math.round(0.42 * Ng), jeunes: Math.round(0.95 * Ng), mid: Math.round(0.95 * Ng), vieux: Math.round(1.15 * Ng), anciens: Math.round(0.7 * Ng) };
    const total = Object.keys(want).reduce((a, k) => a + want[k], 0), share = V0.tier === 'majeur' ? 0.55 : 0.5;
    const tgt = Math.max(3, Math.round(share * total / V0.clans.length));
    const pickClan = () => { const w = V0.clans.map((c) => [c, Math.max(0.25, tgt - (cnt[c] || 0))]); const sw = w.reduce((a, r) => a + r[1], 0); w.push(['aucun', Math.max(1, sw * (1 - share) / share)]); return wpick(w); };
    // réservations : talents uniques, Kage, chefs de clan
    const resv = D.reservations(S, v);
    const kageIn = S.cast.kage && S.npcs[S.cast.kage] && S.npcs[S.cast.kage].village === v && v === S.pc.village;
    const adoptedKage = pool.vieux.concat(pool.anciens).find((n) => n.pow === 'kage' || n.fixed === 'kage');
    if (!kageIn && !adoptedKage) resv.push({ kind: 'kage', age: A.int(46, 62), clan: V0.kageClan, tal: A.chance(0.6) ? 4 : 3, name: A.pick(V0.kagePool), noParent: false });
    V0.clans.forEach((c) => {
      const old = pool.vieux.concat(pool.anciens).filter((n) => n.clan === c && n.age >= 40);
      const rs = resv.some((r) => r.clan === c && r.age >= 40);
      if (!old.length && !rs && !(c === V0.kageClan && !kageIn && !adoptedKage)) resv.push({ kind: 'chef', age: A.int(46, 72), clan: c, tal: 2 + (A.chance(0.5) ? 1 : 0) });
    });
    const pickMom = (age, clanWanted) => {
      const cand = [];
      ['anciens', 'vieux', 'mid', 'jeunes'].forEach((b) => pool[b].forEach((m) => {
        if (m.sex !== 'f' || m.age - age < 18 || m.age - age > 42 || (m.kids || []).length >= 4) return;
        const sp = m.mate && S.npcs[m.mate]; if (sp && sp.sex === 'f') return;
        if (clanWanted !== undefined && m.clan !== clanWanted && !(sp && sp.clan === clanWanted)) return;
        cand.push([m, (sp ? 2.5 : 1) / (1 + (m.kids || []).length * 0.6)]);
      }));
      return cand.length ? wpick(cand) : null;
    };
    const make = (band, r) => {
      const rg = RANGE[band]; const age = r.age != null ? r.age : A.int(rg[0], rg[1]);
      const sex = r.sex || (A.chance(0.5) ? 'm' : 'f');
      let mom = r.mom || null, dad = r.dad || null;
      if (!mom && !dad && !r.noParent && A.chance(PP[band])) { mom = pickMom(age, r.clan); if (mom) { const sp = mom.mate && S.npcs[mom.mate]; if (sp && sp.sex === 'm' && sp.alive !== false && sp.age - age >= 18) dad = sp; } }
      let clan = r.clan, mixed = null;
      if (clan === undefined) {
        if (mom || dad) { const mc = mom ? mom.clan : 'aucun', dc = dad ? dad.clan : 'aucun'; if (mc !== 'aucun' && dc !== 'aucun' && mc !== dc) { clan = A.chance(0.55) ? dc : mc; mixed = clan === dc ? mc : dc; } else clan = mc !== 'aucun' ? mc : dc; }
        else clan = pickClan();
      }
      const pr = mom || dad;
      const tr = pr ? L.dominantTraits(S, mom || dad, dad && mom ? dad : { traits: [] }) : (r.traits || L.traits());
      const traits = pr && age < 6 ? tr.slice(0, 1) : tr;
      const sur = clan !== 'aucun' ? undefined : (dad ? dad.sur : mom ? mom.sur : A.pick(A.NOMS.civil));
      const birthAbs = r.birthAbs != null ? r.birthAbs : now - age * 360 - A.int(0, 359);
      const coh = D.cohOfAbs(S, birthAbs);
      const tal = r.tal != null ? r.tal : D.rollTal(S, v, coh, mom, dad);
      const role = r.role || D.roleFor(age, tal, clan);
      const n = L.mkRes(S, v, { sex, age, clan, sur, traits, role, birthAbs, parents: [mom && mom.id, dad && dad.id].filter(Boolean), home: pr && pr.res ? pr.res.home : undefined, ori: r.ori });
      if (pr && age < 6) n.latent = tr.slice(1);
      if (r.name) { n.nom = r.name; n.full = r.name + ' ' + n.sur; }
      n.reg = 1; n.coh = coh; n.tal = tal; n.mixed = mixed; n.kidWish = A.int(0, 4);
      if (pr) { n.kidWish = A.chance(0.15) ? 0 : A.int(1, 4); }
      if (!n.parents.length) delete n.parents && (n.parents = []);
      n.res.work = L.PT(v, L.ROLE_TYPE[n.role] || 'marche');
      D.gifts(S, n); D.career(S, n);
      const co = D.cohort(S, v, coh); if (co) co.n++;
      if (r.rec) { n.uq = r.rec.id === 'prodige' ? [] : [r.rec.id]; if (r.rec.id === 'prodige') n.prodige = 1; r.rec.st = 'born'; r.rec.n = n.id; }
      if (r.kind === 'kage') { n.pow = 'kage'; n.fixed = 'kage'; n.role = 'noble'; n.rk = 9; n.tal = Math.max(3, n.tal); n.lvl = 9; }
      if (r.kind === 'chef') { n.chef = 1; }
      // liens familiaux
      [mom, dad].filter(Boolean).forEach((p) => { L.link(S, n, p, A.int(40, 85), 0); });
      (mom ? mom.kids : []).forEach((sid) => { if (sid !== n.id && S.npcs[sid]) L.link(S, n, S.npcs[sid], A.int(10, 70), 0); });
      if (!(mom && has(mom.kids, n.id))) { /* mkRes a déjà rattaché l'enfant à ses parents */ }
      return reg(n);
    };
    const stage = (band) => {
      let need = want[band] - pool[band].length;
      resv.filter((r) => D.band(r.age) === band).forEach((r) => { make(band, r); need--; });
      while (need-- > 0) make(band, {});
    };
    const pair = (band, older, pm) => {
      const cands = pool[band].concat(older ? pool[older] : []).filter((x) => x.age >= 21 && !x.mate && x.alive !== false);
      cands.slice().sort(() => A.rng() - 0.5).forEach((a) => {
        if (a.mate || !A.chance(pm)) return;
        const opts = cands.filter((b) => b !== a && !b.mate && Math.abs(a.age - b.age) <= 8 && D.canWed(S, a, b)); if (!opts.length) return;
        opts.sort((x, y) => L.compat(a.traits, y.traits) - L.compat(a.traits, x.traits));
        D.wed(S, a, A.chance(0.6) ? opts[0] : A.pick(opts.slice(0, 3)));
      });
    };
    stage('anciens'); pair('anciens', null, 0.6);
    stage('vieux'); pair('vieux', 'anciens', 0.78);
    stage('mid'); pair('mid', 'vieux', 0.5);
    stage('jeunes'); stage('enfants');
    pool.anciens.forEach((n) => { if (!n.mate && A.chance(0.5)) n.widow = 1; });
    // une dynastie sans héritier n'en est pas une : au moins un enfant pour le Kage des villages héréditaires
    if (A.POL && A.POL.reignOf(v) === 'heredite') {
      const k = pool.vieux.concat(pool.anciens).find((n) => n.pow === 'kage' || n.fixed === 'kage');
      if (k && !(k.kids || []).some((i) => S.npcs[i] && S.npcs[i].alive !== false)) {
        const sp = k.mate && S.npcs[k.mate]; const mom = k.sex === 'f' ? k : (sp && sp.sex === 'f' ? sp : null), dad = k.sex === 'm' ? k : (sp && sp.sex === 'm' ? sp : null);
        const age = A.int(5, Math.max(6, Math.min(28, k.age - 19)));
        make(D.band(age), { age, mom: mom || undefined, dad: mom ? (dad || undefined) : k, clan: k.clan, noParent: true });
        if (!mom) { const kid = S.npcs[ros[ros.length - 1]]; kid.parents = [k.id]; k.kids.push(kid.id); }
      }
    }
    pool.cnt = null;
  };

  /** Prépare le monde d'une nouvelle campagne (ou rattrape une ancienne sauvegarde). */
  D.build = function (S) {
    if (S.dg) return S.dg;
    L.init(S); D.init(S); S.dg.busy = 1;
    try {
      A.VILLAGE_IDS.forEach((v) => D.buildVillage(S, v));
      D.hosts(S);
      if (A.POL) A.POL.seatAll(S);
      // tout ce qui reste sans fiche est éphémère (voyageurs, figurants d'événement)
      Object.values(S.npcs).forEach((n) => { if (!n.reg && !n.isPC) n.eph = 1; });
    } finally { S.dg.busy = 0; }
    return S.dg;
  };

  /* ================= JINCHŪRIKI ================= */
  D.hosts = function (S) {
    const dg = S.dg;
    (A.BIJUU_ORDER || Object.keys(A.BIJUU)).forEach((b) => {
      const H = (dg.host[b] = { id: null, since: abs(S), free: null });
      if (S.pc.jin && S.pc.jin.id === b) { H.id = 'pc'; return; }
      D.seal(S, b);
    });
  };
  D.seal = function (S, b) {
    const H = S.dg.host[b], v = A.BIJUU[b].village;
    const cand = L.resOf(S, v).filter((n) => n.reg && n.age >= 7 && n.age <= 40 && (n.tal || 0) >= 2 && !n.pow && !n.jin && !n.fixed);
    if (!cand.length) { H.free = abs(S) + 60; return; }
    cand.sort((a, c) => (c.tal - a.tal) || A.rng() - 0.5);
    const n = A.pick(cand.slice(0, Math.max(2, Math.ceil(cand.length / 4))));
    n.jin = b; H.id = n.id; H.since = abs(S); H.free = null;
    if (S.dg.built) L.news(S, v, 'Une cérémonie secrète a scellé ' + A.BIJUU[b].nomLong + ' en ' + n.full + '.', 'jin');
  };

  /* ================= NAISSANCES : talents et destin ================= */
  D.uqOk = function (rec, kid, mom, dad) {
    const u = D.UQ[rec.id]; if (!u || !u.clan) return true;
    return kid.clan === u.clan || (mom && mom.clan === u.clan) || (dad && dad.clan === u.clan);
  };
  D.onBirth = function (S, kid, mom, dad, pr) {
    if (!S.dg) return; kid.reg = 1; const v = kid.village; kid.coh = D.cohOfAbs(S, kid.birthAbs);
    const co = D.cohort(S, v, kid.coh); co.n++;
    let rec = pr && pr.dest ? pr.dest : null;
    if (!rec) {
      const pcKid = pr && (pr.m === 'pc' || pr.f === 'pc'), now = abs(S);
      const cand = (co.u || []).filter((r) => r.st === 'pend' && !r.conc && r.when <= now + 420 && D.uqOk(r, kid, mom, dad));
      if (cand.length && (pcKid ? A.chance(0.45) : false)) rec = A.pick(cand);
    }
    kid.tal = D.rollTal(S, v, kid.coh, mom && mom.tal != null ? mom : null, dad && dad.tal != null ? dad : null);
    if (rec) {
      rec.st = 'born'; rec.n = kid.id; rec.born = abs(S); rec.conc = 0;
      if (rec.id === 'prodige') { kid.prodige = 1; kid.tal = 4; kid.uq = []; } else { kid.uq = [rec.id]; kid.tal = Math.max(3, kid.tal); }
      if (pr && (pr.m === 'pc' || pr.f === 'pc')) L.news(S, v, 'On dit de l’enfant de ' + S.pc.name + ' qu’' + (kid.sex === 'f' ? 'elle' : 'il') + ' porte un don rare.', 'don');
    }
    const g = kid.gen && kid.gen.stats; if (g) { A.STAT_IDS.forEach((k) => { g[k] = cl(g[k] + (kid.tal >= 3 ? 1 : 0) - (kid.tal <= 0 ? 1 : 0), 1, 6); }); }
    D.gifts2(S, kid);
    kid.peak = PEAK[kid.tal]; kid.rk = -1;
  };
  /** Affinité et lignée d'un nouveau-né, en gardant la diversité de la cohorte. */
  D.gifts2 = function (S, kid) {
    const co = D.cohort(S, kid.village, kid.coh); co.aff = co.aff || {}; co.spec = co.spec || {};
    if (kid.tal >= 2) { const els = Object.keys(A.ELEMENTS); const a = els.slice().sort((x, y) => (co.aff[x] || 0) - (co.aff[y] || 0) || A.rng() - 0.5)[0]; if (A.chance(0.5)) { kid.gen.aff = [a]; co.aff[a] = (co.aff[a] || 0) + 1; } }
    if (kid.clan !== 'aucun' && kid.tal >= 3 && A.CLANS[kid.clan] && A.CLANS[kid.clan].inne) kid.bl = 1;
  };
  /** Le rythme des naissances d'un village est réglé sur la cohorte : on rattrape un retard, on freine un excès. */
  D.birthMult = function (S, v) {
    const g = D.now(S), co = D.cohort(S, v, g), f = (abs(S) - D.gAbs(S, g)) / (D.COH * 360);
    return cl(1 + (co.Ng * f - co.n) * 0.6, 0.1, 3);
  };
  D.conceiveDaily = function (S, v) {
    const g = D.now(S), co = D.cohort(S, v, g), b = (co.Ng / (D.COH * 360)) * D.birthMult(S, v);
    if (!A.chance(Math.min(0.5, b))) return;
    const res = L.resOf(S, v), cands = [];
    res.forEach((a) => {
      if (a.sex !== 'f' || !a.mate) return; const d = S.npcs[a.mate]; if (!d || d.alive === false || d.sex !== 'm' || L.pregOf(S, a.id)) return;
      if (L.oriOf(a) === 'ace' || L.oriOf(d) === 'ace') return; const fe = L.fert(a.age); if (!fe || (a.lastBirth && abs(S) - a.lastBirth < 150)) return;
      const kids = (a.kids || []).filter((k) => S.npcs[k] && S.npcs[k].alive !== false).length, wish = Math.max(a.kidWish || 0, d.kidWish || 0);
      let w = (kids < wish ? 3 : 0.35) * fe * (a.spouse ? 1 : 0.6) * (has(a.traits, 'prudent') ? 0.6 : 1) * (has(a.traits, 'impulsif') || has(d.traits, 'impulsif') ? 1.4 : 1) * (has(a.traits, 'discipliné') ? 0.8 : 1);
      if (kids >= 5) w = 0; if (w > 0) cands.push([[a, d], w]);
    });
    if (!cands.length) return;
    const [mom, dad] = wpick(cands);
    L.conceive(S, mom.id, dad.id, false, true);
  };
  /** Naissances destinées : un talent unique annoncé pour cette génération finit toujours par naître. */
  D.destiny = function (S) {
    const dg = S.dg, now = abs(S), g = D.now(S);
    A.VILLAGE_IDS.forEach((v) => {
      D.cohort(S, v, g + 1);
      const R = dg.v[v];
      for (let k = Math.max(R.minG, g - 1); k <= R.maxG; k++) {
        const co = R.gens[k]; if (!co || !co.u) continue;
        co.u.forEach((rec) => {
          if (rec.st !== 'pend') return;
          if (D.gAbs(S, k) + D.COH * 360 < now - 30 && !rec.conc) { rec.st = 'lost'; D.log(S, v, 'Dans la génération de l’An ' + D.gYears(S, k)[0] + ', ' + D.uqName(rec.id) + ' ne s’est jamais manifesté.'); return; }
          if (rec.conc || rec.when - 272 > now) return;
          if (rec.when <= now && k < g) return;
          D.forceConception(S, v, rec, co);
        });
      }
    });
  };
  D.forceConception = function (S, v, rec, co) {
    const u = D.UQ[rec.id], need = u && u.clan, res = L.resOf(S, v);
    const okMom = (a) => a.sex === 'f' && a.age >= 18 && L.fert(a.age) >= 0.7 && !L.pregOf(S, a.id) && !(a.lastBirth && abs(S) - a.lastBirth < 150) && (a.kids || []).length < 5;
    let pairs = [];
    res.forEach((a) => { if (!okMom(a) || !a.mate) return; const d = S.npcs[a.mate]; if (!d || d.alive === false || d.sex !== 'm') return; if (need && a.clan !== need && d.clan !== need) return; pairs.push([a, d]); });
    let mom, dad = null;
    if (pairs.length) { const p = A.pick(pairs); mom = p[0]; dad = p[1]; }
    else {
      const moms = res.filter((a) => okMom(a) && (!need || a.clan === need) && !a.mate);
      const moms2 = need ? [] : res.filter((a) => okMom(a));
      mom = A.pick(moms.length ? moms : moms2); if (!mom) return;
      if (need && mom.clan !== need) return;
      dad = (mom.mate && S.npcs[mom.mate]) || null;
    }
    if (!mom) return;
    const pr = { m: mom.id, f: dad ? dad.id : null, c: abs(S), due: abs(S) + A.int(262, 278), v, told: 0, seq: ++S.life.seq, dest: rec, forced: 1 };
    S.life.preg.push(pr); rec.conc = 1;
  };
  D.log = function (S, v, t) { const l = S.dg.log; l.unshift({ d: abs(S), v, t }); if (l.length > 80) l.length = 80; };

  /* ================= MORTALITÉ, VIEILLISSEMENT ================= */
  D.hazard = function (S, n) {
    const age = n.age || 0;
    let y = age < 1 ? 0.025 : age < 12 ? 0.002 : age < 55 ? 0.0012 : age < 65 ? 0.012 : age < 75 ? 0.045 : age < 85 ? 0.14 : 0.4;
    if (MIL(n) && !n.ret && age >= 14) { y += 0.005 + Math.max(0, (n.rk || 0) - 4) * 0.0008; if (A.W && A.W.enemies(S, n.village).length) y += 0.045; }
    return y / 360;
  };
  D.cause = function (S, n) {
    if (n.age >= 64) return 'de vieillesse';
    if (MIL(n) && !n.ret && A.W && A.W.enemies(S, n.village).length && A.chance(0.7)) return 'au front';
    if (MIL(n) && !n.ret && A.chance(0.55)) return 'en mission';
    return A.chance(0.7) ? 'de maladie' : 'dans un accident';
  };
  /** Un anniversaire : entrée à l'Académie, diplôme, promotions, retraite. */
  D.onAge = function (S, n, was) {
    if (!n.reg) return;
    const mine = (S.cast.family || []).indexOf(n.id) >= 0 || has(n.parents, 'pc');
    if (n.role === 'eleve' && n.age >= D.grad(n.tal || 0)) {
      n.role = D.roleFor(n.age, n.tal || 0, n.clan); if (n.role === 'eleve') n.role = 'ninja';
      if (n.res) n.res.work = L.PT(n.village, L.ROLE_TYPE[n.role] || 'marche');
      D.career(S, n);
      if (mine) E.sys(S, '🎓 ' + n.nom + ' sort de l’Académie' + (MIL(n) ? ' avec son bandeau.' : ' et choisit un métier.'));
      else if ((n.tal || 0) >= 3 && A.chance(0.5)) L.news(S, n.village, n.full + ' a quitté l’Académie avec les honneurs : on parle déjà de ' + (n.sex === 'f' ? 'elle' : 'lui') + '.', 'promotion');
      return;
    }
    if (MIL(n) && !n.ret && n.rk != null && n.pow !== 'kage') {
      const rk2 = D.rkAt(n.age, n.tal || 0, n.peak);
      if (rk2 > n.rk) { n.rk = rk2; n.lvl = Math.max(1, rk2); if (rk2 >= 5 && (mine || A.chance(0.35))) L.news(S, n.village, n.full + ' a été promu(e) ' + GRADE(rk2) + '.', 'promotion'); if (mine) E.sys(S, '⭐ ' + n.nom + ' est promu(e) ' + GRADE(rk2) + '.'); }
    }
    if (n.age === 62 && !n.pow && MIL(n) && n.role !== 'noble') { n.role = 'ancien'; n.ret = 1; }
  };
  D.onDeath = function (S, n, cause) {
    if (!S.dg || !n.reg) return;
    const sc = S.scene; if (sc && sc.npcs && sc.talk !== n.id) sc.npcs = sc.npcs.filter((i) => i !== n.id);
    if (n.uq && n.uq.length) { const co = D.cohort(S, n.village, n.coh); (co.u || []).forEach((r) => { if (r.n === n.id) r.died = S.world.year; }); }
    if (n.jin) { const H = S.dg.host[n.jin]; if (H) { H.id = null; H.free = abs(S) + A.int(45, 90); L.news(S, n.village, A.BIJUU[n.jin].nomLong + ' est de nouveau sans hôte : le village s’inquiète.', 'jin'); } n.jin = null; }
    // les orphelins sont recueillis
    (n.kids || []).forEach((kid) => { const k = S.npcs[kid]; if (!k || k.alive === false || k.age >= 13) return; const other = (k.parents || []).map((p) => S.npcs[p]).find((p) => p && p.alive !== false && p.id !== n.id); if (other) return; const kin = [].concat(n.parents || [], (n.kids || [])).map((i) => S.npcs[i]).find((x) => x && x.alive !== false && x.age >= 20 && x.id !== k.id); k.orphan = 1; if (kin && kin.res && k.res) k.res.home = kin.res.home; });
    if (A.POL && A.POL.onDeath) A.POL.onDeath(S, n, cause);
  };
  D.daily = function (S) {
    if (!S.dg || S.dg.busy) return; const t = abs(S), dg = S.dg;
    dg.built = 1;
    A.VILLAGE_IDS.forEach((v) => D.conceiveDaily(S, v));
    D.destiny(S);
    Object.keys(dg.host).forEach((b) => { const H = dg.host[b]; if (!H.id && H.free && t >= H.free && !(S.pc.jin && S.pc.jin.id === b)) D.seal(S, b); });
    if (t % 30 === 0) { D.migrate(S); D.tidy(S); }
  };
  /** Allège la sauvegarde : oublie les liens sans importance (morts, inconnus, sans contact depuis deux ans). */
  D.tidy = function (S) {
    const rel = S.life && S.life.rel; if (!rel) return; const t = abs(S);
    Object.keys(rel).forEach((k) => {
      const r = rel[k], ids = k.split('|'), a = S.npcs[ids[0]], b = S.npcs[ids[1]];
      if (!a || !b || a.alive === false || b.alive === false) { delete rel[k]; return; }
      if (!r.rs && !r.affair && Math.abs(r.fr || 0) < 8 && (r.rom || 0) < 5 && t - (r.last || -999) > 720) delete rel[k];
    });
  };
  /** Une famille change de village : personne n'est créé, des habitants déménagent. */
  D.migrate = function (S) {
    const dg = S.dg; if (!A.chance(0.18) || S.life.inMig) return;
    const ids = A.VILLAGE_IDS, from = A.pick(ids), to = A.pick(ids.filter((x) => x !== from)); if (S.pc.village === from && A.chance(0.5)) return;
    const ok = (n) => n.reg && !n.fixed && !n.pow && !n.chef && !n.jin && !(n.uq && n.uq.length) && !n.spouseOfPC && n.rs !== 'couple' && n.rs !== 'marie' && !(n.parents || []).some((p) => p === 'pc' || p.indexOf('pc') === 0);
    const cand = L.resOf(S, from).filter((n) => ok(n) && n.age >= 22 && n.age <= 50 && n.role !== 'ninja' || (ok(n) && n.age >= 22 && n.age <= 50 && (n.rk || 0) <= 5));
    if (!cand.length) return; const a = A.pick(cand); const grp = [a];
    if (a.mate && S.npcs[a.mate] && ok(S.npcs[a.mate])) grp.push(S.npcs[a.mate]);
    (a.kids || []).concat(S.npcs[a.mate] ? S.npcs[a.mate].kids : []).forEach((k) => { const x = S.npcs[k]; if (x && x.alive !== false && x.age < 16 && ok(x) && grp.indexOf(x) < 0) grp.push(x); });
    const home = L.homeFor(to, a.clan !== 'aucun' && A.chance(0.3) ? a.clan : 'aucun');
    grp.forEach((n) => {
      const r = dg.v[from] && S.life.rosters[from]; if (r) { const i = S.life.rosters[from].indexOf(n.id); if (i >= 0) S.life.rosters[from].splice(i, 1); }
      n.village = to; S.life.rosters[to].push(n.id); if (n.res) { n.res.home = home; n.res.work = L.PT(to, L.ROLE_TYPE[n.role] || 'marche'); n.res.leisure = [L.PT(to, 'marche'), L.PT(to, 'terrain'), L.PT(to, 'temple')]; }
      if (n.home) n.home = null; n.moved = abs(S);
    });
    L.news(S, to, 'La famille ' + (a.sur || '') + ', venue de ' + V(from).court + ', s’est installée à ' + V(to).court + '.', 'arrivee');
  };

  /* ================= LE REGISTRE : tirer un habitant plutôt qu'en inventer un ================= */
  const AGE_BY_ROLE = { enfant: [4, 11], eleve: [8, 13], ninja: [16, 54], ancien: [60, 82], instructeur: [24, 54], garde: [20, 52], marchand: [25, 65], artisan: [25, 65], moine: [30, 75], informateur: [18, 60], medecin: [28, 60], noble: [30, 65], voyageur: [20, 60] };
  D.roleMatch = function (role, n) {
    const r = n.role;
    switch (role) {
      case 'ninja': return r === 'ninja' && !n.ret;
      case 'garde': return r === 'garde' || (r === 'ninja' && (n.rk || 0) <= 6);
      case 'eleve': return r === 'eleve';
      case 'enfant': return r === 'enfant' || r === 'eleve';
      case 'ancien': return n.age >= 55;
      case 'noble': return !!n.pow || r === 'noble';
      case 'voyageur': return r === 'marchand' || r === 'ninja' || r === 'informateur' || r === 'artisan';
      default: return r === role;
    }
  };
  D.draw = function (S, o) {
    const dg = S.dg; let v = o.village || S.loc.village; if (!dg.v[v]) return null;
    const role = o.role || 'ninja'; if (role === 'voyageur') v = A.pick(A.VILLAGE_IDS.filter((x) => x !== v));
    const scene = (S.scene && S.scene.npcs) || [], ring = dg.ring;
    const base = L.resOf(S, v).filter((n) => n.reg && !n.eph && !n.gone && scene.indexOf(n.id) < 0 && ring.indexOf(n.id) < 0 && ['family', 'kage', 'student', 'attendant'].indexOf(n.fixed) < 0 && !n.jin);
    const ar = o.age != null ? [o.age - 5, o.age + 5] : (AGE_BY_ROLE[role] || [18, 60]);
    const lv = [
      (n) => D.roleMatch(role, n) && n.age >= ar[0] && n.age <= ar[1] && (o.clan === undefined || n.clan === o.clan) && (o.sex === undefined || n.sex === o.sex),
      (n) => D.roleMatch(role, n) && n.age >= ar[0] - 8 && n.age <= ar[1] + 8 && (o.clan === undefined || n.clan === o.clan),
      (n) => D.roleMatch(role, n) && (o.clan === undefined || n.clan === o.clan),
      (n) => D.roleMatch(role, n),
      (n) => (role === 'enfant' || role === 'eleve' ? n.age < 14 : n.age >= 18)
    ];
    let pool = [];
    for (let i = 0; i < lv.length && !pool.length; i++) pool = base.filter(lv[i]);
    if (!pool.length) return null;
    const here = S.loc.place;
    const w = pool.map((n) => [n, (L.where(S, n) === here ? 6 : 1) * (n.met > 0 ? 1.3 : 1) * (o.lvl && n.rk != null ? 1 / (1 + Math.abs(n.rk - o.lvl)) : 1)]);
    const n = wpick(w);
    ring.push(n.id); if (ring.length > 8) ring.shift();
    if (o.disp != null && !(n.met > 0)) n.disp = o.disp;
    return n;
  };
  const oldGen = E.genNpc;
  E.genNpc = function (S, o) {
    o = o || {}; const dg = S.dg;
    if (dg && !dg.busy && !o.make) {
      if (o.fixed === 'student') { const n = D.draw(S, Object.assign({}, o, { fixed: undefined, role: 'eleve' })); if (n) { n.fixed = 'student'; n.home = o.home || n.home; return n; } }
      else if (!o.fixed && !o.name && !o.eph) { const n = D.draw(S, o); if (n) return n; }
    }
    const n = oldGen(S, o);
    if (dg && !dg.busy && !o.make) { if (o.fixed || o.name) D.adopt(S, n); else n.eph = 1; }
    return n;
  };
  /* Nouvelle campagne : le monde est peuplé avant le premier tour. */
  const oldNC = E.newCampaign;
  E.newCampaign = function (cfg) { const S = oldNC(cfg); try { D.build(S); } catch (e) { if (G0.console) G0.console.warn('demog.build', e); } return S; };
  const oldND = E.newDay;
  E.newDay = function (S) { oldND(S); try { D.daily(S); } catch (e) { if (G0.console && G0.console.warn) G0.console.warn('demog.daily', e); } };
  const oldDie = L.die;
  L.die = function (S, n, cause) { if (n.alive === false) return; oldDie(S, n, cause); try { D.onDeath(S, n, cause); } catch (e) { if (G0.console && G0.console.warn) G0.console.warn('demog.death', e); } };

  /* ================= REGARDS SUR LE REGISTRE ================= */
  D.alive = (S, v) => L.resOf(S, v).filter((n) => n.reg);
  D.census = function (S, v) {
    const out = { total: 0, bands: {}, grades: {}, clans: {}, ninja: 0, civ: 0 };
    D.BANDS.forEach((b) => (out.bands[b[0]] = 0));
    D.alive(S, v).forEach((n) => { out.total++; out.bands[D.band(n.age)]++; out.clans[n.clan] = (out.clans[n.clan] || 0) + 1; if (n.rk != null && n.rk >= 0 && MIL(n)) { out.ninja++; const g = GRADE(n.rk); out.grades[g] = (out.grades[g] || 0) + 1; } else out.civ++; });
    return out;
  };
  /** La chronique des générations d'un village (pour l'interface). */
  D.chron = function (S, v) {
    const R = S.dg.v[v], rows = [], g0 = D.now(S);
    for (let g = Math.min(R.minG, g0 - 6); g <= Math.min(R.maxG, g0 + 1); g++) {
      const co = R.gens[g]; if (!co || co.old) continue; const ys = D.gYears(S, g);
      rows.push({ g, ys, q: co.q, mok: co.mok, Ng: co.Ng, n: co.n, cur: g === g0, fut: g > g0, u: (co.u || []).map((r) => {
        const nn = r.n && r.n !== 'pc' ? S.npcs[r.n] : null;
        return { id: r.id, nom: D.uqName(r.id), st: r.st, who: r.st === 'pc' ? S.pc.name : nn ? nn.full : (r.nm || ''), alive: nn ? nn.alive !== false : r.st === 'hist' ? false : null, died: r.died, npc: nn ? nn.id : null };
      }) });
    }
    return rows;
  };
})();
