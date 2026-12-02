/* Atlas GM FR — Vie des PNJ (façon Sims / Crusader Kings) :
   orientation, compatibilité des traits, relations entre tous les personnages, habitants autonomes qui suivent
   un emploi du temps, se lient, se disputent, se mettent en couple, se marient, ont des enfants (hérédité des
   traits, du clan et des dons), vieillissent et meurent ; succession du héros par son enfant.
   Tout ce qui est romantique est réservé aux adultes (18 ans et plus) ; l'intime se joue par ellipse. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, B = A.bank, N = A.N, P = A.P;
  const L = (A.L = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const V = (id) => A.VILLAGES[id];
  const cl = A.clamp;
  const has = (arr, x) => (arr || []).indexOf(x) >= 0;
  const wpick = (rows) => { let t = 0; rows.forEach((r) => (t += r[1])); let x = A.rng() * t; for (const r of rows) { x -= r[1]; if (x <= 0) return r[0]; } return rows[0][0]; };

  /* ================= ORIENTATION ================= */
  L.ORI = { hetero: 'Attiré(e) par le sexe opposé', homo: 'Attiré(e) par le même sexe', bi: 'Attiré(e) par les deux sexes', ace: 'Pas d’attirance charnelle (asexuel·le) : l’amour reste possible' };
  L.oriOf = (x) => { if (x === undefined || x === null) return 'hetero'; const o = x.orient || x.ori; if (o) return o; if (x.traits && x.id && String(x.id).indexOf('pc') !== 0) x.ori = wpick([['hetero', 80], ['homo', 8], ['bi', 8], ['ace', 4]]); return x.ori || 'hetero'; };
  /** Désir : le sexe de b correspond-il à l'attirance de a ? */
  L.desires = (a, b) => { const o = L.oriOf(a); return o === 'bi' || (o === 'hetero' && a.sex !== b.sex) || (o === 'homo' && a.sex === b.sex); };
  /** Attirance romantique : les asexuels peuvent aimer sans désir. */
  L.romAttr = (a, b) => (L.oriOf(a) === 'ace' ? true : L.desires(a, b));
  L.adult = (x) => (x.age || 0) >= 18;

  /* ================= COMPATIBILITÉ DES TRAITS ================= */
  const FX = (t) => A.TRAIT_FX[t] || { likes: [], hates: [], opp: [] };
  L.opposed = (x, y) => has(FX(x).opp, y) || has(FX(y).opp, x);
  L.traits = function (n) {
    const pool = A.shuffle(A.TRAITS.slice()), out = [];
    pool.forEach((t) => { if (out.length < 2 && !out.some((o) => L.opposed(o, t))) out.push(t); });
    return out;
  };
  L.compat = function (ta, tb) {
    let s = 0;
    (ta || []).forEach((x) => (tb || []).forEach((y) => { if (x === y) s += 2; else if (L.opposed(x, y)) s -= 2; }));
    const side = (p, q) => { p.forEach((x) => q.forEach((y) => { FX(x).likes.forEach((tg) => { if (has(FX(y).likes, tg)) s += 1; if (has(FX(y).hates, tg)) s -= 1; }); })); };
    side(ta || [], tb || []); side(tb || [], ta || []);
    return Math.round(s / 2 * 2) / 2 >= 0 ? Math.floor(s / 2 + 0.5) : -Math.floor(-s / 2 + 0.5);
  };
  L.tier = (s) => (s >= 3 ? 'excellente' : s >= 1 ? 'bonne' : s === 0 ? 'neutre' : s === -1 ? 'tendue' : 'incompatible');
  L.TIER_TXT = { excellente: 'Vous vous comprenez à demi-mot.', bonne: 'Vos caractères s’accordent.', neutre: 'Rien ne vous oppose, rien ne vous lie.', tendue: 'Vos caractères frottent : un lien durable demandera des efforts.', incompatible: 'Vos natures s’opposent : jamais rien de durable ne naîtra entre vous.' };
  /** Limites imposées par la compatibilité : amitié, romance, mariage, intimité. */
  L.caps = (tier) => ({ fr: tier === 'incompatible' ? 25 : tier === 'tendue' ? 65 : 100, rom: tier === 'incompatible' ? 0 : tier === 'tendue' ? 55 : 100, marry: tier !== 'incompatible' && tier !== 'tendue', sex: tier !== 'incompatible', gain: tier === 'tendue' ? 0.6 : tier === 'incompatible' ? 0.5 : tier === 'excellente' ? 1.25 : 1 });
  L.pcNode = (S) => S.pc;
  L.nodeOf = (S, id) => (id === 'pc' ? S.pc : S.npcs[id]);
  L.tierOf = (S, a, b) => L.tier(L.compat(a.traits, b.traits));

  /* ================= LIENS DE PARENTÉ ================= */
  const KINREL = /^(père|mère|frère|sœur|oncle|tante|cousin|cousine|grand|demi|fils|fille|neveu|nièce|parent)/;
  L.kin = function (S, a, b) {
    const pa = a.parents || [], pb = b.parents || [];
    const ida = a === S.pc ? 'pc' : a.id, idb = b === S.pc ? 'pc' : b.id;
    if (has(pa, idb) || has(pb, ida)) return true;
    if (pa.some((x) => has(pb, x))) return true;
    const n = a === S.pc ? b : b === S.pc ? a : null;
    if (n && n.rel && KINREL.test(n.rel) && n.rel !== 'époux' && n.rel !== 'épouse') return true;
    return false;
  };

  /* ================= RELATIONS ================= */
  /** Lien entre deux personnages (a, b : identifiants, 'pc' pour le héros). Le lien héros–PNJ vit dans le PNJ (disp, rom, rs). */
  L.rel = function (S, a, b) {
    L.ensure(S);
    if (a === 'pc' || b === 'pc') {
      const n = S.npcs[a === 'pc' ? b : a];
      return {
        get fr() { return n.disp; }, set fr(v) { n.disp = cl(Math.round(v), -100, 100); },
        get rom() { return n.rom || 0; }, set rom(v) { n.rom = cl(Math.round(v), 0, 100); },
        get rs() { return n.rs || ''; }, set rs(v) { n.rs = v; },
        get last() { return n.lastI || -999; }, set last(v) { n.lastI = v; },
        get since() { return n.since || 0; }, set since(v) { n.since = v; },
        get rej() { return n.rej || 0; }, set rej(v) { n.rej = v; },
        get affair() { return n.affair || 0; }, set affair(v) { n.affair = v; }
      };
    }
    const k = a < b ? a + '|' + b : b + '|' + a;
    return S.life.rel[k] || (S.life.rel[k] = { fr: 0, rom: 0, rs: '', last: -999, since: 0, rej: 0, affair: 0 });
  };
  /** Gain avec plafonds de compatibilité. */
  L.gain = function (R, tier, dfr, drom) {
    const c = L.caps(tier);
    if (dfr) { dfr = dfr > 0 ? dfr * c.gain : dfr; R.fr = Math.min(Math.max(R.fr + dfr, -100), Math.max(R.fr, Math.min(100, c.fr))); }
    if (drom) { drom = drom > 0 ? drom * c.gain : drom; R.rom = Math.min(Math.max(R.rom + drom, 0), Math.max(R.rom, Math.min(100, c.rom))); }
  };
  L.RSL = { flirt: 'flirt', couple: 'couple', marie: 'mariage', ex: 'ex' };
  /** Libellé complet d'une relation vue du héros. */
  L.relLabel = function (S, n) {
    const f = n.sex === 'f';
    if (n.rs === 'marie') return f ? 'Épouse' : 'Époux';
    if (n.rs === 'couple') return f ? 'Compagne' : 'Compagnon';
    if (n.rs === 'flirt') return 'Flirt';
    if (n.rs === 'ex' && n.disp < 40) return f ? 'Ex' : 'Ex';
    if (n.parents && has(n.parents, 'pc')) return f ? 'Ta fille' : 'Ton fils';
    return null;
  };

  /* ================= LIEUX ET EMPLOI DU TEMPS ================= */
  const PT = (v, type) => { const p = (A.PLACES[v] || []).find((x) => x[2] === type); return p ? p[0] : ((A.PLACES[v] || [])[0] || [])[0]; };
  const ROLE_TYPE = { ninja: 'terrain', garde: 'pouvoir', instructeur: 'academie', eleve: 'academie', enfant: 'maison', marchand: 'marche', informateur: 'marche', artisan: 'marche', medecin: 'maison', moine: 'temple', noble: 'pouvoir', ancien: 'temple', voyageur: 'marche' };
  L.homeFor = (v, clan) => (clan && clan !== 'aucun' && (A.PLACES[v] || []).some((p) => p[0] === (P.DOMAIN || {})[clan]) ? P.DOMAIN[clan] : PT(v, 'maison'));
  L.where = function (S, n, hr) {
    const r = n.res; if (!r || typeof r !== 'object') return null; hr = hr == null ? S.world.hour : hr;
    if (hr >= 21.5 || hr < 6) return r.home;
    const v = n.village, rest = S.world.day % 7 === 0;
    if (n.age < 6) return r.home;
    const leis = r.leisure[(parseInt(String(n.id).slice(-3), 36) + S.world.day) % r.leisure.length];
    if (hr < 8 || (hr >= 20 && hr < 21.5)) return r.home;
    if (rest) return hr < 12 ? r.home : leis;
    if (n.age < 13 && n.role !== 'ninja') return hr < 15.5 ? PT(v, 'academie') : leis;
    if (hr < 17) return r.work;
    return leis;
  };

  /* ================= HABITANTS (rosters) ================= */
  const ROLEW = [['ninja', 30], ['marchand', 14], ['artisan', 14], ['garde', 8], ['medecin', 6], ['moine', 3], ['informateur', 4], ['instructeur', 6], ['noble', 3]];
  L.genOf = function (S, x) {
    if (x === S.pc) { const st = {}; A.STAT_IDS.forEach((k) => (st[k] = cl(x.stats[k] - Math.floor(x.rankIdx / 3), 1, 6))); return { stats: st, aff: x.aff.slice(), genie: !!x.genie }; }
    if (!x.gen) { const st = {}; A.STAT_IDS.forEach((k) => (st[k] = cl(1 + A.int(0, 2) + (x.role === 'ninja' ? 1 : 0), 1, 6))); x.gen = { stats: st, aff: [A.pick(A.AFF_BY_VILLAGE[x.village] || ['futon'])], genie: false }; }
    return x.gen;
  };
  L.mkRes = function (S, v, o) {
    const clan = o.clan !== undefined ? o.clan : 'aucun';
    const role = o.role || (o.age < 6 ? 'enfant' : o.age < 13 ? 'eleve' : o.age >= 62 ? 'ancien' : (clan !== 'aucun' && A.chance(0.6) ? 'ninja' : wpick(ROLEW)));
    const n = E.genNpc(S, { village: v, sex: o.sex, age: o.age, clan, role, traits: o.traits || L.traits(), disp: A.int(-5, 10), lvl: role === 'ninja' ? A.int(2, 5) : 1, make: 1 });
    if (o.sur) { n.sur = o.sur; n.full = n.nom + ' ' + o.sur; }
    const home = o.home || L.homeFor(v, clan), wt = ROLE_TYPE[role] || 'marche';
    n.res = { home, work: PT(v, wt), leisure: [PT(v, 'marche'), PT(v, 'terrain'), A.chance(0.5) ? PT(v, 'temple') : PT(v, 'marche')] };
    n.ori = o.ori || wpick([['hetero', 80], ['homo', 8], ['bi', 8], ['ace', 4]]);
    n.birthAbs = o.birthAbs != null ? o.birthAbs : abs(S) - o.age * 360 - A.int(0, 359);
    n.kidWish = A.chance(0.15) ? 0 : A.int(1, 4); n.parents = o.parents || []; n.kids = []; n.mate = null; n.spouse = null; n.alive = true; n.resident = true;
    n.last = -999; n.ex = [];
    if (o.parents) o.parents.forEach((pid) => { const p = pid === 'pc' ? null : S.npcs[pid]; if (p) { p.kids = p.kids || []; p.kids.push(n.id); } });
    return n;
  };
  L.PT = PT; L.ROLE_TYPE = ROLE_TYPE; L.wpick = wpick;
  const link = (S, a, b, fr, rom, rs) => { const R = L.rel(S, a.id, b.id); R.fr = fr; R.rom = rom; R.rs = rs || ''; R.since = abs(S) - A.int(30, 900); R.last = abs(S) - 3; };
  L.link = link;
  L.village = function (S, v) { return S.life.rosters[v] || []; };
  L.villageOld = function (S, v) {
    const life = S.life; if (life.rosters[v]) return life.rosters[v];
    const ids = (life.rosters[v] = []); const V0 = V(v); const target = 26;
    const addR = (n) => { ids.push(n.id); return n; };
    const surFor = (clan) => (clan !== 'aucun' ? A.CLANS[clan].nom : A.pick(A.NOMS.civil));
    let guard = 0;
    while (ids.length < target && guard++ < 60) {
      const clan = A.chance(0.5) ? A.pick(V0.clans) : 'aucun', sur = surFor(clan), roll = A.rng();
      if (roll < 0.36) { // couple, avec ou sans enfants
        const same = A.chance(0.07); const sx1 = A.chance(0.5) ? 'm' : 'f', sx2 = same ? sx1 : (sx1 === 'm' ? 'f' : 'm');
        const a1 = A.int(24, 54), a2 = cl(a1 + A.int(-6, 6), 21, 58);
        let t1 = L.traits(), t2 = L.traits(), tries = 0; while (L.compat(t1, t2) < 0 && tries++ < 12) t2 = L.traits();
        const o1 = same ? A.pick(['homo', 'homo', 'bi']) : A.pick(['hetero', 'hetero', 'hetero', 'bi']), o2 = same ? A.pick(['homo', 'homo', 'bi']) : A.pick(['hetero', 'hetero', 'hetero', 'bi']);
        const p1 = addR(L.mkRes(S, v, { sex: sx1, age: a1, clan, sur, traits: t1, ori: o1 })), p2 = addR(L.mkRes(S, v, { sex: sx2, age: a2, clan: A.chance(0.15) ? 'aucun' : clan, sur, traits: t2, ori: o2 }));
        if (p2.clan === 'aucun' && clan !== 'aucun') { p2.sur = A.pick(A.NOMS.civil); p2.full = p2.nom + ' ' + p2.sur; p2.res.home = p1.res.home; }
        p1.rs = p2.rs = undefined; p1.spouse = p2.id; p2.spouse = p1.id; p1.mate = p2.id; p2.mate = p1.id; p2.res.home = p1.res.home;
        link(S, p1, p2, A.int(55, 90), A.int(60, 90), 'marie');
        if (!same) { const nk = A.chance(0.7) ? A.int(1, 3) : 0; const mom = p1.sex === 'f' ? p1 : p2, dad = mom === p1 ? p2 : p1;
          for (let i = 0; i < nk; i++) { const age = A.int(0, Math.min(17, Math.max(1, mom.age - 20))); if (age < 0) continue;
            const kid = addR(L.mkRes(S, v, { sex: A.chance(0.5) ? 'm' : 'f', age, clan: mom.clan !== 'aucun' ? mom.clan : dad.clan, sur: dad.clan !== 'aucun' || mom.clan === 'aucun' ? dad.sur : mom.sur, parents: [mom.id, dad.id], home: p1.res.home, role: age < 6 ? 'enfant' : age < 13 ? 'eleve' : (A.chance(0.4) ? 'ninja' : 'eleve') }));
            kid.kidWish = A.int(0, 3); link(S, kid, mom, A.int(40, 85), 0); link(S, kid, dad, A.int(35, 85), 0); } }
      } else if (roll < 0.66) { // adulte seul
        addR(L.mkRes(S, v, { sex: A.chance(0.5) ? 'm' : 'f', age: A.int(18, 48), clan, sur }));
      } else if (roll < 0.78) { // ancien ou veuf
        const n = addR(L.mkRes(S, v, { sex: A.chance(0.5) ? 'm' : 'f', age: A.int(60, 82), clan, sur, role: 'ancien' })); n.kidWish = 0;
      } else { // jeune adulte
        addR(L.mkRes(S, v, { sex: A.chance(0.5) ? 'm' : 'f', age: A.int(18, 26), clan, sur }));
      }
    }
    // voisinage : amitiés, rivalités, premiers sentiments
    const res = ids.map((i) => S.npcs[i]);
    res.forEach((a) => { for (let k = 0; k < 3; k++) { const b = A.pick(res); if (b === a || b.id === a.id) continue; const R = L.rel(S, a.id, b.id); if (R.last > -999 || L.kin(S, a, b)) continue; const t = L.tierOf(S, a, b), sc = L.compat(a.traits, b.traits); R.fr = cl(A.int(-12, 28) + sc * 6, -60, L.caps(t).fr); R.last = abs(S) - A.int(5, 200); } });
    return ids;
  };
  /** Crée l'état de vie vide d'une campagne. */
  L.init = function (S) { if (!S.life) S.life = { rel: {}, news: [], rosters: {}, preg: [], kids: [], acc: 0, last: abs(S), seq: 0, nb: {} }; if (!S.life.nb) S.life.nb = {}; return S.life; };
  /** Les voisins d'un village : amitiés, rivalités, premiers sentiments (créés quand on y arrive). */
  L.neighbors = function (S, v) {
    S.life.nb[v] = 1; const res = L.resOf(S, v);
    res.forEach((a) => { for (let k = 0; k < 3; k++) { const b = A.pick(res); if (!b || b.id === a.id) continue; const R = L.rel(S, a.id, b.id); if (R.last > -999 || R.rs || L.kin(S, a, b)) continue; const t = L.tierOf(S, a, b), sc = L.compat(a.traits, b.traits); R.fr = cl(A.int(-12, 28) + sc * 6, -60, L.caps(t).fr); R.last = abs(S) - A.int(5, 200); } });
  };
  /** Prépare la vie du monde : appelée à chaque tour ; ne coûte rien une fois en place. */
  L.ensure = function (S) {
    L.init(S);
    if (!S.dg && !S.life.busy) { S.life.busy = 1; try { A.G.build(S); } finally { S.life.busy = 0; } }
    const v = S.loc.village; if (S.dg && !S.life.busy && S.life.rosters[v] && !S.life.nb[v]) { S.life.busy = 1; try { L.neighbors(S, v); } finally { S.life.busy = 0; } }
    if (S.pc && S.pc.orient == null) S.pc.orient = 'hetero';
    return S.life;
  };
  L.resOf = (S, v) => (((S.life || {}).rosters || {})[v] || []).map((i) => S.npcs[i]).filter((n) => n && n.alive !== false && !n.gone);
  L.isRes = (n) => !!(n && n.resident);

  /* ================= PRÉSENCE DANS LES SCÈNES ================= */
  const oldPop = E.populate;
  E.populate = function (S) {
    L.ensure(S); oldPop(S);
    if (S.loc.village && E.here(S).type !== 'sauvage' && !S.journey) L.mix(S);
  };
  L.mix = function (S) {
    const here = S.loc.place, ids = S.scene.npcs || [];
    const cand = L.resOf(S, S.loc.village).filter((n) => ids.indexOf(n.id) < 0 && L.where(S, n) === here && n.fixed !== 'family');
    if (!cand.length) return;
    const want = Math.min(3, cand.length), pool = A.shuffle(cand.slice()).sort((a, b) => ((b.met > 0 ? 1 : 0) + (a.disp > 20 ? 0 : 0)) - ((a.met > 0 ? 1 : 0)));
    const take = []; // on garde au moins un visage déjà croisé si possible, le reste au hasard
    pool.slice(0, want).forEach((n) => take.push(n));
    const strangers = ids.filter((i) => { const x = S.npcs[i]; return x && !x.fixed && !x.resident && !(x.met > 0) && !x.home; });
    strangers.slice(0, Math.max(0, take.length + ids.length - 4)).forEach((i) => { ids.splice(ids.indexOf(i), 1); delete S.npcs[i]; });
    take.forEach((n) => { if (ids.length < 4) ids.push(n.id); });
    S.scene.npcs = ids;
  };

  /* ================= GRILLE DE NOUVELLES (rumeurs) ================= */
  L.news = function (S, v, text, kind) {
    const l = S.life; l.news.unshift({ d: abs(S), v, t: text, k: kind || 'vie' }); if (l.news.length > 80) l.news.length = 80;
  };

  /* ================= INTERACTIONS ENTRE PNJ ================= */
  const FRIEND = ['causer', 'blague', 'repas', 'promenade', 'entraide'], HOSTILE = ['querelle', 'moquerie', 'rumeur'];
  const nm = (S, n, cap) => N.who(S, n, { cap });
  const fn = (S, n) => n.full;
  const ctxAB = (S, a, b) => { const A1 = nm(S, a, true), a1 = nm(S, a), b1 = nm(S, b); return A.ctx(S, { A: A1, a: a1, b: b1, aDe: N.de(a1), bDe: N.de(b1), aA: N.a(a1), bA: N.a(b1), B: A.cap1(b1) }); };
  L.eligibleRom = function (S, a, b) {
    if (a === b || !L.adult(a) || !L.adult(b)) return false; if (Math.abs(a.age - b.age) > 15) return false;
    if (L.kin(S, a, b)) return false; if (!L.romAttr(a, b) || !L.romAttr(b, a)) return false;
    return L.tier(L.compat(a.traits, b.traits)) !== 'incompatible';
  };
  const single = (n) => !n.mate && !n.spouse;
  /** Une interaction entre a et b ; renvoie { id, ok, line } */
  L.npcAct = function (S, a, b, id) {
    const R = L.rel(S, a.id, b.id), sc = L.compat(a.traits, b.traits), tier = L.tier(sc), c = ctxAB(S, a, b);
    const p = cl(0.55 + 0.07 * sc + R.fr / 250 + (has(a.traits, 'blagueur') ? 0.05 : 0) - (has(a.traits, 'taciturne') ? 0.08 : 0), 0.12, 0.92); const ok = A.rng() < p;
    R.last = abs(S); a.last = b.last = abs(S);
    let line = '';
    if (FRIEND.indexOf(id) >= 0) {
      L.gain(R, tier, ok ? A.int(2, 5) : -1, 0);
      line = A.say('#life.' + id + (ok ? '.ok#' : '.ko#'), c);
      if (R.fr >= 40 && !R.ami) { R.ami = 1; if (A.chance(0.15)) L.news(S, a.village, fn(S, a) + ' et ' + fn(S, b) + ' sont devenus inséparables.'.replace(/^./, (m) => m), 'amitie'); }
    } else if (HOSTILE.indexOf(id) >= 0) {
      if (ok) { R.fr = cl(R.fr - A.int(4, 9), -100, 100); line = A.say('#life.' + id + '.ok#', c); } else { R.fr = cl(R.fr - 1, -100, 100); line = A.say('#life.' + id + '.ko#', c); }
      if (R.fr <= -35 && !R.riv) { R.riv = 1; L.news(S, a.village, 'Entre ' + fn(S, a) + ' et ' + fn(S, b) + ', ce n’est plus de la méfiance : c’est de la haine.', 'rivalite'); }
    } else if (id === 'flirt' || id === 'rendezvous') {
      const need = id === 'rendezvous' ? R.rom >= 18 : true;
      if (!need) return { id, ok: false, line: '' };
      if (ok) { L.gain(R, tier, 3, A.int(6, 12)); if (!R.rs && R.rom >= 20) R.rs = 'flirt'; line = A.say('#life.' + id + '.ok#', c); } else { R.rom = Math.max(0, R.rom - 3); line = A.say('#life.' + id + '.ko#', c); if (id === 'flirt' && !R.rs && A.chance(0.4)) R.rej = 1; }
    } else if (id === 'declaration') {
      if (R.rom >= 40 && R.fr >= 25 && ok && single(a) && single(b)) { L.couple(S, a, b, R); line = A.say('#life.declaration.ok#', c); }
      else { R.rom = Math.max(0, R.rom - 6); line = A.say('#life.declaration.ko#', c); R.rej = 1; }
    }
    return { id, ok, line, R, tier };
  };
  L.couple = function (S, a, b, R) {
    R.rs = 'couple'; R.since = abs(S); a.mate = b.id; b.mate = a.id;
    L.news(S, a.village, fn(S, a) + ' et ' + fn(S, b) + ' se sont mis en couple.', 'couple');
  };
  L.marry = function (S, a, b, R) {
    R.rs = 'marie'; a.spouse = b.id; b.spouse = a.id; a.mate = b.id; b.mate = a.id;
    const w = a.sex === 'f' ? a : (b.sex === 'f' ? b : b), h = w === a ? b : a; w.res.home = h.res.home; if (w.clan === 'aucun' && h.clan === 'aucun') { w.sur = h.sur; w.full = w.nom + ' ' + w.sur; }
    L.news(S, a.village, fn(S, a) + ' et ' + fn(S, b) + ' se sont mariés ; le village a fêté ça comme il fallait.', 'mariage');
  };
  L.split = function (S, a, b, R, why) {
    const was = R.rs; R.rs = 'ex'; R.rom = Math.max(0, R.rom - 30); R.fr = cl(R.fr - 25, -100, 100); a.mate = b.mate = null; a.spouse = b.spouse = null; (a.ex = a.ex || []).push(b.id); (b.ex = b.ex || []).push(a.id);
    L.news(S, a.village, (was === 'marie' ? 'Divorce : ' : 'Rupture : ') + fn(S, a) + ' et ' + fn(S, b) + ' ne sont plus ensemble' + (why ? ' (' + why + ')' : '') + '.', 'rupture');
  };

  /* --- Un tour de vie dans un village : quelques habitants agissent ; on raconte ce que le héros peut voir --- */
  L.round = function (S, v, n0) {
    const res = L.resOf(S, v); if (res.length < 2) return;
    const watch = v === S.loc.village && S.mode === 'free' && !S.menu && !S.journey;
    let narrated = 0;
    for (let k = 0; k < (n0 || 3); k++) {
      const a = A.pick(res); if (!a || a.fixed === 'family' && a.rs) continue;
      const where = L.where(S, a);
      const near = res.filter((x) => x !== a && L.where(S, x) === where);
      const kin = res.filter((x) => x !== a && (has(a.parents, x.id) || has(x.parents, a.id)));
      const pool = near.length ? near : (A.chance(0.3) ? kin : []);
      if (!pool.length) continue;
      // on préfère ceux avec qui il y a déjà quelque chose
      pool.sort((x, y) => Math.abs(L.rel(S, a.id, y.id).fr) - Math.abs(L.rel(S, a.id, x.id).fr)); const b = A.chance(0.55) ? pool[0] : A.pick(pool);
      const R = L.rel(S, a.id, b.id), tier = L.tierOf(S, a, b), t = a.traits;
      if (a.age < 6 || b.age < 6) continue;
      let id;
      const hostW = (R.fr < -10 ? 4 : tier === 'incompatible' ? 1.5 : 0.25) * (has(t, 'cruel') ? 2 : 1) * (has(t, 'rancunier') && R.fr < 0 ? 2 : 1) * (has(t, 'doux') || has(t, 'compatissant') ? 0.3 : 1);
      const friW = (R.fr < -30 ? 0.2 : 3) * (has(t, 'blagueur') ? 1.4 : 1) * (has(t, 'taciturne') ? 0.6 : 1) * (has(t, 'doux') || has(t, 'compatissant') ? 1.5 : 1) * (tier === 'incompatible' ? 0.6 : 1);
      let romW = 0;
      const lone = single(a) || (a.mate === b.id), tempt = !single(a) && a.mate !== b.id && R.rom > 10 && (has(t, 'impulsif') || has(t, 'ambitieux') || has(t, 'cruel')) && A.chance(0.08);
      if (L.eligibleRom(S, a, b) && (a.mate === b.id || (lone && single(b)) || tempt)) romW = (a.mate === b.id ? 1.2 : 2.2) * (L.oriOf(a) === 'ace' ? 0.5 : 1) * (R.rej ? 0.15 : 1);
      const roll = A.rng() * (hostW + friW + romW);
      if (roll < hostW) id = A.pick(HOSTILE);
      else if (roll < hostW + friW) id = A.pick(FRIEND);
      else if (a.mate === b.id) id = A.pick(['rendezvous', 'repas', 'promenade']);
      else id = R.rom >= 40 && R.fr >= 25 ? 'declaration' : (R.rom >= 18 ? 'rendezvous' : 'flirt');
      if (id === 'entraide' && !(a.role === 'ninja' && b.role === 'ninja')) id = 'causer';
      const out = L.npcAct(S, a, b, id);
      if (tempt && out.ok && R.rom >= 25 && !R.affair) { R.affair = 1; }
      const rb = out.R; if (watch && out.line && where === S.loc.place && narrated < 1) {
        narrated++; if (S.scene.npcs.indexOf(a.id) < 0 && S.scene.npcs.length < 5) S.scene.npcs.push(a.id); if (S.scene.npcs.indexOf(b.id) < 0 && S.scene.npcs.length < 5) S.scene.npcs.push(b.id);
        N.who(S, a, { mark: true }); N.who(S, b, { mark: true }); E.narr(S, [out.line]);
        if (HOSTILE.indexOf(id) >= 0 && out.ok) S.scene.drama = { a: a.id, b: b.id, id, day: abs(S) };
      }
    }
  };

  /* ================= GROSSESSE, NAISSANCE, HÉRÉDITÉ ================= */
  L.fert = (age) => (age < 18 ? 0 : age <= 30 ? 1 : age <= 38 ? 0.7 : age <= 45 ? 0.3 : 0);
  L.pcPreg = (S) => ((S.life || {}).preg || []).find((p) => p.m === 'pc' && !p.done) || null;
  L.pregOf = (S, id) => ((S.life || {}).preg || []).find((p) => p.m === id && !p.done) || null;
  /** Tente une conception. m : mère (id), f : père (id|'pc'). protege : booléen. Renvoie true si conception. */
  L.conceive = function (S, mId, fId, protege, force) {
    const m = L.nodeOf(S, mId); if (!m || m.sex !== 'f' || L.pregOf(S, mId)) return false;
    const fe = L.fert(m.age); if (!fe) return false;
    if (m.lastBirth && abs(S) - m.lastBirth < 120) return false;
    const p = (protege ? 0.015 : 0.11) * fe * (m.clan === 'uzumaki' ? 1.15 : 1);
    if (!force && A.rng() >= p) return false;
    const life = S.life, due = abs(S) + A.int(262, 278);
    life.preg.push({ m: mId, f: fId, c: abs(S), due, v: (mId === 'pc' ? S.loc.village : m.village), told: mId === 'pc' ? 0 : 0, seq: ++life.seq });
    return true;
  };
  L.dominantTraits = (S, pa, pb) => {
    const out = [], pool = (pa.traits || []).concat(pb.traits || []);
    pa.traits.forEach((t) => { if (out.length < 2 && !has(out, t) && A.chance(has(pb.traits, t) ? 0.8 : 0.42) && !out.some((o) => L.opposed(o, t))) out.push(t); });
    pb.traits.forEach((t) => { if (out.length < 2 && !has(out, t) && A.chance(has(pa.traits, t) ? 0.8 : 0.42) && !out.some((o) => L.opposed(o, t))) out.push(t); });
    const all = A.shuffle(A.TRAITS.slice()); while (out.length < 2) { const t = all.pop(); if (t && !has(out, t) && !out.some((o) => L.opposed(o, t))) out.push(t); }
    return out;
  };
  const LOOKP = ['aux yeux de sa mère', 'au sourire de son père', 'à la mâchoire têtue', 'aux cheveux de sa mère', 'au regard de son père', 'aux mains de sa mère', 'à la démarche de son père', 'aux oreilles décollées'];
  /** Crée l'enfant ; hérite des traits, du clan, des dons des deux parents. */
  L.makeChild = function (S, pr) {
    const mom = L.nodeOf(S, pr.m), dadN = pr.f ? L.nodeOf(S, pr.f) : null, dad = dadN || { traits: [], sex: 'm', clan: 'aucun', aff: [], age: 30 };
    const sex = A.chance(0.5) ? 'm' : 'f', v = pr.v || mom.village;
    // clan : celui d'un des parents (le père 55 % du temps si les deux en ont un)
    let clan = 'aucun', mixed = null;
    if (mom.clan !== 'aucun' && dad.clan !== 'aucun' && mom.clan !== dad.clan) { clan = A.chance(0.55) ? dad.clan : mom.clan; mixed = clan === dad.clan ? mom.clan : dad.clan; }
    else if (mom.clan !== 'aucun' && dad.clan !== 'aucun') clan = mom.clan; else clan = mom.clan !== 'aucun' ? mom.clan : dad.clan;
    const sur = clan !== 'aucun' ? A.CLANS[clan].nom : ((dadN && dadN.sur) || (dad === S.pc ? S.pc.clan === 'aucun' ? (S.cast.famSur || A.pick(A.NOMS.civil)) : A.CLANS[S.pc.clan].nom : mom.sur) || mom.sur || A.pick(A.NOMS.civil));
    const dadSur = pr.f === 'pc' ? (S.pc.clan !== 'aucun' ? A.CLANS[S.pc.clan].nom : (S.cast.famSur || mom.sur)) : sur;
    const traits = L.dominantTraits(S, mom, dad), first = traits.slice(0, 1), latent = traits.slice(1);
    const kid = E.genNpc(S, { village: v, sex, age: 0, clan, role: 'enfant', traits: first, disp: 50, lvl: 1 });
    kid.sur = clan === 'aucun' ? dadSur : sur; kid.full = kid.nom + ' ' + kid.sur;
    kid.latent = latent; kid.age = 0; kid.birthAbs = abs(S); kid.parents = [pr.m, pr.f].filter(Boolean); kid.kids = []; kid.alive = true; kid.resident = true;
    kid.look = A.pick(LOOKP); kid.ori = wpick([['hetero', 80], ['homo', 8], ['bi', 8], ['ace', 4]]); kid.kidWish = A.int(0, 3); kid.mate = null; kid.spouse = null; kid.ex = []; kid.last = abs(S); kid.mixed = mixed;
    const ga = L.genOf(S, mom), gb = dadN ? L.genOf(S, dadN) : ga; const st = {};
    A.STAT_IDS.forEach((k) => { st[k] = cl(Math.round((ga.stats[k] + gb.stats[k]) / 2 + A.pick([-1, 0, 0, 0, 1])), 1, 6); });
    const pa = ga.aff.concat(gb.aff); let aff = A.chance(0.12) ? [A.pick(Object.keys(A.ELEMENTS))] : [A.pick(pa.length ? pa : ['futon'])];
    const genie = A.chance(ga.genie && gb.genie ? 0.55 : ga.genie || gb.genie ? 0.3 : 0.05);
    kid.gen = { stats: st, aff, genie };
    const home = pr.m === 'pc' ? P.homeId(S) : (pr.f === 'pc' && mom.partner ? mom.res && mom.res.home : (mom.res && mom.res.home) || L.homeFor(v, clan));
    kid.res = { home: home, work: home, leisure: [PT(v, 'marche'), PT(v, 'terrain'), PT(v, 'temple')] };
    [pr.m, pr.f].filter(Boolean).forEach((pid) => { const p = L.nodeOf(S, pid); if (p && p !== S.pc) { p.kids = p.kids || []; p.kids.push(kid.id); p.lastBirth = pid === pr.m ? abs(S) : p.lastBirth; } });
    if (pr.m === 'pc' || pr.f === 'pc') { S.life.kids.push(kid.id); kid.rel = sex === 'f' ? 'fille' : 'fils'; kid.known = 1; kid.knowsMe = 1; kid.met = 1; kid.seen = 1; }
    if (S.life.rosters[v]) S.life.rosters[v].push(kid.id);
    if (A.G && S.dg) A.G.onBirth(S, kid, mom, dadN, pr);
    const lk = L.rel(S, kid.id, pr.m); lk.fr = 80; if (pr.f && L.nodeOf(S, pr.f)) { const lf = L.rel(S, kid.id, pr.f); lf.fr = 70; }
    return kid;
  };
  /** Naissance. */
  L.birth = function (S, pr) {
    pr.done = 1; const mom = L.nodeOf(S, pr.m); if (!mom || (mom !== S.pc && mom.alive === false)) return;
    const kid = L.makeChild(S, pr), pcM = pr.m === 'pc', pcF = pr.f === 'pc', dad = pr.f ? L.nodeOf(S, pr.f) : null;
    const nmM = pcM ? S.pc.name : nm(S, mom), kn = kid.nom;
    if (pcM) {
      kid.home = null; if (dad && dad !== S.pc && (dad.rs === 'marie' || dad.rs === 'couple')) { /* il vit avec toi si marié */ }
      S.cast.family = (S.cast.family || []); kid.fixed = 'family'; kid.home = S.loc.village + '.' + P.homeId(S); S.cast.family.push(kid.id);
      E.advance(S, 0.5); S.pc.fatigue = cl(S.pc.fatigue + 30, 0, 100); E.applyFx(S, { stress: -8 });
      E.narr(S, ['Les douleurs vinrent à l’aube, et tout alla très vite, trop vite, puis lentement. Quand le premier cri retentit, <nom> comprit que plus rien ne serait comme avant : ' + (kid.sex === 'f' ? 'une fille' : 'un garçon') + ', ' + kid.look + '. Tu l’appelas ' + kn + '.'].map((x) => A.say(x, A.ctx(S))));
      E.sys(S, '👶 ' + kn + ' ' + kid.sur + ' est né(e).'); E.note(S, 'Naissance de ' + kid.full + '.');
    } else if (pcF) {
      const near = S.loc.village === mom.village;
      kid.fixed = (mom.rs === 'marie') ? 'family' : null; if (kid.fixed) { kid.home = S.loc.village + '.' + P.homeId(S); S.cast.family.push(kid.id); }
      E.narr(S, [A.say('On vint prévenir <nom> : ' + nm(S, mom) + ' avait mis au monde ' + (kid.sex === 'f' ? 'une fille' : 'un garçon') + ', ' + kid.look + '. ' + (kid.sex === 'f' ? 'Elle' : 'Il') + ' s’appellerait ' + kn + '.', A.ctx(S))]);
      E.applyFx(S, { stress: -4 }); E.sys(S, '👶 ' + kid.full + ' est né(e) de toi et de ' + nm(S, mom) + '.'); E.note(S, 'Naissance de ' + kid.full + ', ton enfant.');
    } else {
      L.news(S, mom.village, fn(S, mom) + ' a mis au monde un enfant' + (dad ? ' ; on dit que le père est ' + fn(S, dad) : '') + '.', 'naissance');
    }
  };
  /** Mort d'un personnage. */
  L.die = function (S, n, cause) {
    if (n.alive === false) return; n.alive = false; n.diedAbs = abs(S);
    const sp = n.spouse || n.mate; if (sp && S.npcs[sp]) { const o = S.npcs[sp]; o.spouse = o.mate = null; const R = L.rel(S, n.id, sp); R.rs = ''; o.rs = o.rs === 'marie' ? '' : o.rs; (o.widow = 1); }
    if (n.rs === 'marie' || n.rs === 'couple') { if (S.w && S.w.spouse === n.id) S.w.spouse = null; }
    const close = n.fixed === 'family' || (n.met > 0 && n.disp >= 25) || has(n.parents, 'pc');
    L.news(S, n.village, fn(S, n) + ' est mort(e)' + (cause ? ' ' + cause : '') + '.', 'deces');
    if (close && S.mode === 'free') { E.narr(S, ['Une nouvelle arriva, de celles qu’on ne veut pas entendre : ' + (N.isKnown(n) ? n.full : nm(S, n)) + ' n’était plus. ' + (n.rel ? 'Ton ' + n.rel + '. ' : '') + 'Pendant un moment, rien n’eut de goût.']); E.applyFx(S, { stress: 14 }); E.note(S, 'Décès de ' + n.full + '.'); }
  };
  const rawNpcs = (S) => Object.values(S.npcs).filter((n) => n.resident || n.birthAbs);

  /* ================= SUCCESSION ================= */
  L.heirs = (S) => (S.life ? S.life.kids : []).map((i) => S.npcs[i]).filter((n) => n && n.alive !== false && !n.gone && n.age >= 6);
  L.succeed = function (S, id) {
    const n = S.npcs[id]; if (!n) return false; const old = S.pc;
    const ghost = 'pc' + old.id.slice(-4) + 'x';
    const pts = A.pointsFor({ genie: n.gen.genie, age: n.age, rank: 'Academie', origin: 'ninja' }), alloc = {}; let used = 0;
    A.STAT_IDS.slice().sort((a, b) => n.gen.stats[b] - n.gen.stats[a]).forEach((k) => { const w = Math.min(A.POINT_CAP, Math.max(0, n.gen.stats[k] - 1), pts - used); alloc[k] = w; used += w; });
    const rank = n.age >= 14 && n.role === 'ninja' ? 'Genin' : 'Academie';
    const cfg = { name: n.nom, sex: n.sex, age: n.age, village: n.village, clan: n.clan, origin: A.defaultOrigin(n.clan, n.village), genie: n.gen.genie || !!n.prodige, specs: (n.uq || []).filter((id) => A.SPECS[id] && A.specAvailable(id, { village: n.village, clan: n.clan }).ok), rank, aff: n.gen.aff.slice(), traits: n.traits.concat(n.latent || []).slice(0, 2), alloc, bg: 'Enfant de ' + old.name + '.', orient: n.ori };
    const pc = E.makePC(cfg); pc.origin = 'ninja'; pc.rep = Object.assign({}, old.rep || {}); pc.ryo += Math.floor(old.ryo / 2); pc.birth = (n.birthAbs % 360) + 1; pc.orient = n.ori;
    // la mémoire du héros précédent
    rawNpcs(S).forEach((x) => { ['parents'].forEach((f) => { if (x[f]) x[f] = x[f].map((p) => (p === 'pc' ? ghost : p)); }); if (x.spouse === 'pc') x.spouse = null; });
    Object.keys(S.life.rel).forEach((k) => { if (k.indexOf('pc|') >= 0 || k.indexOf('|pc') >= 0) delete S.life.rel[k]; });
    S.life.preg.forEach((p) => { if (p.m === 'pc') p.m = ghost; if (p.f === 'pc') p.f = ghost; });
    const prev = (S.cast.family || []).slice(), relBefore = {}; prev.forEach((i) => { if (S.npcs[i]) relBefore[i] = S.npcs[i].rel; });
    Object.values(S.npcs).forEach((x) => { if (x.met > 0) x.disp = Math.round(x.disp * 0.5); x.partner = 0; x.rs = ''; x.rom = 0; x.ally = 0; x.bff = 0; x.mate = x.mate === 'pc' ? null : x.mate; x.knowsMe = 0; if (x.fixed === 'family') { x.fixed = null; x.rel = null; x.home = null; } });
    n.gone = 1; n.alive = false; n.fixed = null;
    const fam = [], tag = (x, rel) => { x.rel = rel; x.fixed = 'family'; x.met = 1; x.known = 1; x.knowsMe = 1; x.disp = Math.max(x.disp, 40); x.home = n.village + '.' + (x.res && x.res.home || P.homeId({ pc: pc, arc: null, loc: { village: n.village } })); fam.push(x.id); };
    (n.parents || []).forEach((pid) => { const p = S.npcs[pid]; if (p && p.alive !== false && !p.gone) tag(p, p.sex === 'f' ? 'mère' : 'père'); });
    S.life.kids.forEach((kid) => { if (kid === id) return; const k = S.npcs[kid]; if (k && k.alive !== false) tag(k, k.sex === 'f' ? 'sœur' : 'frère'); });
    prev.forEach((i) => { const x = S.npcs[i]; if (!x || fam.indexOf(i) >= 0 || x.alive === false) return; const r = relBefore[i] || ''; if (/^(père|mère)$/.test(r)) tag(x, x.sex === 'f' ? 'grand-mère' : 'grand-père'); else if (/^(frère|sœur)$/.test(r)) tag(x, x.sex === 'f' ? 'tante' : 'oncle'); });
    S.life.kids = []; S.cast.family = fam;
    S.pc = pc; S.dead = false; S.mode = 'free'; S.cb = null; S.menu = null; S.cur = null; S.journey = null; S.scene.talk = null; S.scene.sub = null;
    if (S.w) { S.w.status = 'shinobi'; S.w.post = null; S.w.team = null; S.w.students = []; S.w.spouse = null; }
    S.loc.village = n.village; S.loc.place = P.homeId(S); S.world.hour = 8; E.populate(S);
    E.note(S, 'La chronique continue avec ' + pc.name + ', enfant de ' + old.name + '.');
    E.narr(S, [A.say('Le temps a passé. Le nom de <nom> n’était pas celui qu’on attendait, et pourtant il porte tout ce qui a précédé : les traits de ' + old.name + ', ses dettes, ses amitiés, ses ennemis. L’histoire continue.', A.ctx(S))]);
    return true;
  };

  /* ================= TEMPS : tours et jours ================= */
  const oldAdvance = E.advance;
  E.advance = function (S, hours) {
    oldAdvance(S, hours);
    if (!S.life) return;
    const p = L.pcPreg(S); if (p && S.pc.sex === 'f') { const m = Math.floor((abs(S) - p.c) / 30); if (m >= 6) S.pc.fatigue = cl(S.pc.fatigue + hours * 0.5, 0, 100); }
    S.life.acc += hours; let n = 0;
    while (S.life.acc >= 3 && n < 4) { S.life.acc -= 3; n++; L.round(S, S.loc.village, 3); }
    if (S.life.acc > 12) S.life.acc = 0;
  };
  const oldNewDay = E.newDay;
  E.newDay = function (S) { oldNewDay(S); try { L.daily(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('life.daily', e); } };

  L.daily = function (S) {
    if (!S.life || S.life.inDaily) return; S.life.inDaily = 1; try { L.daily0(S); } finally { S.life.inDaily = 0; }
  };
  L.daily0 = function (S) {
    const today = abs(S), life = S.life;
    // vieillissement, rôles, mort
    rawNpcs(S).forEach((n) => {
      if (n.alive === false || n.gone) return;
      const was = n.age; n.age = Math.floor((today - n.birthAbs) / 360);
      if (n.age !== was) {
        if (n.age === 6) { if ((n.edu || 0) >= 4 && has(n.parents, 'pc')) { const mine = S.pc.traits.filter((t) => !has(n.traits, t) && !n.traits.some((o) => L.opposed(o, t))); if (mine.length) n.latent = [A.pick(mine)]; } if (n.latent && n.latent.length) { n.traits = n.traits.concat(n.latent); n.latent = []; } n.role = 'eleve'; if (has(n.parents, 'pc') || (n.fixed === 'family')) E.sys(S, '🎂 ' + n.nom + ' a ' + n.age + ' ans : premier jour à l’Académie, l’air très sérieux.'); }
        if (A.G) A.G.onAge(S, n, was);
      }
      if (A.rng() < (A.G && n.reg ? A.G.hazard(S, n) : (n.age >= 61 ? (n.age - 60) / 150 / 360 : 0.000012))) L.die(S, n, A.G && n.reg ? A.G.cause(S, n) : 'de vieillesse');
    });
    // grossesses
    life.preg.forEach((p) => {
      if (p.done) return;
      const m = L.nodeOf(S, p.m); if (!m || (m !== S.pc && m.alive === false)) { p.done = 1; if (p.dest) p.dest.conc = 0; return; }
      const days = today - p.c;
      if (p.m === 'pc' && !p.told && days >= 28) { p.told = 1; E.narr(S, [A.say('Les matins étaient devenus étranges : les odeurs trop fortes, la fatigue sans raison. <nom> compta sur ses doigts, deux fois, puis comprit. Il y avait quelqu’un en route.', A.ctx(S))]); E.sys(S, '🤰 Tu attends un enfant.'); E.note(S, 'Tu attends un enfant.'); }
      if (p.f === 'pc' && !p.told && days >= 35 && m.disp >= 10) { p.told = 1; p.told2 = 1; m.seenPreg = 1; E.narr(S, [A.say(m.rs === 'marie' || m.rs === 'couple' ? nm(S, m, true) + ' attendit le soir, la table débarrassée, pour le dire en souriant à moitié : ils seraient bientôt trois.' : 'Un message de ' + nm(S, m) + ', court, sans fioriture : elle attend un enfant, et c’est le tien. Rien d’autre. Le reste, il faudrait le dire en face.', A.ctx(S))]); E.sys(S, '🤰 ' + m.full + ' attend un enfant de toi.'); E.note(S, m.full + ' attend ton enfant.'); }
      if (days >= 70 && p.m !== 'pc' && !p.pub) { p.pub = 1; if (A.chance(0.6)) L.news(S, m.village, fn(S, m) + ' attend un enfant.', 'grossesse'); }
      if (today >= p.due) L.birth(S, p);
    });
    life.preg = life.preg.filter((p) => !p.done || today - p.due < 5);
    // couples : routines, intimité, mariages, ruptures, affaires
    const seen = {};
    A.VILLAGE_IDS.forEach((v) => { if (!life.rosters[v]) return; const res = L.resOf(S, v);
      res.forEach((a) => {
        const bId = a.mate; if (!bId || seen[a.id] || !S.npcs[bId]) return; const b = S.npcs[bId]; seen[a.id] = seen[b.id] = 1; if (b.alive === false) return;
        const R = L.rel(S, a.id, b.id), tier = L.tierOf(S, a, b);
        R.rom = cl(R.rom + (tier === 'excellente' || tier === 'bonne' ? 0.4 : tier === 'tendue' ? -0.5 : tier === 'incompatible' ? -1.5 : 0) + A.pick([-0.3, 0, 0.2]), 0, 100);
        R.fr = cl(R.fr + (tier === 'incompatible' ? -0.8 : 0.1), -100, 100);
        if (R.rs === 'couple' && !a.spouse && today - R.since >= 40 && R.rom >= 65 && L.caps(tier).marry && A.chance(0.03)) L.marry(S, a, b, R);
        else if ((R.rom < 18 || (tier === 'incompatible' && A.chance(0.05))) && A.chance(0.1)) L.split(S, a, b, R, R.affair ? 'après une infidélité' : '');
        else if (R.affair && A.chance(0.04)) { R.affair = 0; R.rom = Math.max(0, R.rom - 20); L.news(S, v, 'Scandale : ' + fn(S, a) + ' aurait trompé ' + fn(S, b) + '. Les voisins ne parlent que de ça.', 'scandale'); }
      });
    });
    // aventures sans lendemain (adultes libres, flirt installé)
    A.VILLAGE_IDS.forEach((v) => { if (!life.rosters[v]) return; const res = L.resOf(S, v).filter((n) => L.adult(n) && single(n) && L.oriOf(n) !== 'ace');
      if (res.length < 2 || !A.chance(0.12)) return; const a = A.pick(res), b = A.pick(res); if (a === b) return; const R = L.rel(S, a.id, b.id);
      if (R.rs === 'flirt' && R.rom >= 35 && L.eligibleRom(S, a, b) && L.caps(L.tierOf(S, a, b)).sex && a.sex !== b.sex) {
        const mom = a.sex === 'f' ? a : b, dad = mom === a ? b : a, prot = A.chance(has(a.traits, 'impulsif') || has(b.traits, 'impulsif') ? 0.3 : 0.6);
        R.rom += 3; if (L.conceive(S, mom.id, dad.id, prot)) { life.preg[life.preg.length - 1].casual = 1; }
      }
    });
    // fréquentations : les célibataires se cherchent, se croisent, s'apprivoisent
    A.VILLAGE_IDS.forEach((v) => { if (!life.rosters[v] || !A.chance(0.7)) return;
      const free = L.resOf(S, v).filter((n) => L.adult(n) && single(n) && L.oriOf(n) !== 'ace' || (L.adult(n) && single(n))); if (free.length < 2) return;
      const a = A.pick(free); const cands = free.filter((b) => b !== a && L.eligibleRom(S, a, b) && !L.rel(S, a.id, b.id).rej);
      if (!cands.length) return; cands.sort((x, y) => L.rel(S, a.id, y.id).rom - L.rel(S, a.id, x.id).rom); const b = A.chance(0.6) ? cands[0] : A.pick(cands);
      const R = L.rel(S, a.id, b.id); const id = R.rom >= 40 && R.fr >= 25 ? 'declaration' : (R.rom >= 18 ? 'rendezvous' : 'flirt');
      L.npcAct(S, a, b, id);
    });
    // interactions de village (hors écran) + usure des liens + renouvellement
    A.VILLAGE_IDS.forEach((v) => { if (!life.rosters[v]) return; L.round(S, v, v === S.loc.village ? 1 : 4); });
    Object.keys(life.rel).slice(-400).forEach((k) => { if (!A.chance(0.02)) return; const r = life.rel[k]; if (today - r.last > 30) { if (r.fr > 0) r.fr -= 1; else if (r.fr < 0) r.fr += 1; if (r.rs === 'flirt') { r.rom = Math.max(0, r.rom - 2); if (r.rom < 10) r.rs = ''; } } });
    Object.values(S.npcs).forEach((n) => { if (!(n.met > 0) || n.alive === false) return; if (today - (n.lastI || -999) > 20 && A.chance(0.12)) { if (n.disp > 15 && !n.ally && !n.partner) n.disp -= 1; else if (n.disp < -5 && !n.grudge) n.disp += 1; if (n.rs === 'flirt') { n.rom = Math.max(0, (n.rom || 0) - 2); if (n.rom < 10) n.rs = ''; } if (n.rs === 'couple' && today - (n.lastI || -999) > 80) { n.rom = Math.max(0, n.rom - 1); } } });
  };
  L.newcomers = function (S, v) {
    const clan = A.chance(0.3) ? A.pick(V(v).clans) : 'aucun', sur = clan !== 'aucun' ? A.CLANS[clan].nom : A.pick(A.NOMS.civil);
    const a = L.mkRes(S, v, { sex: A.chance(0.5) ? 'm' : 'f', age: A.int(20, 45), clan, sur }); S.life.rosters[v].push(a.id);
    if (A.chance(0.4)) { const b = L.mkRes(S, v, { sex: a.sex === 'm' ? 'f' : 'm', age: a.age + A.int(-4, 4), clan: a.clan, sur: a.sur, home: a.res.home }); S.life.rosters[v].push(b.id); a.spouse = b.id; b.spouse = a.id; a.mate = b.id; b.mate = a.id; const R = L.rel(S, a.id, b.id); R.rs = 'marie'; R.fr = 70; R.rom = 70; R.last = abs(S); }
    L.news(S, v, 'Une famille venue d’ailleurs s’est installée à ' + V(v).court + '.', 'arrivee');
  };

  /* Mêmes liens que ceux du héros : un PNJ rencontré dans une scène garde sa vie ailleurs. */
  const oldTier = N.tier;
  N.tier = function (n) { const S0 = L.S0; const lab = S0 && L.relLabel(S0, n); return lab || oldTier(n); };
  const oldChoices = E.choices;
  E.choices = function (S) { L.S0 = S; L.ensure(S); return oldChoices(S); };
  const oldMake = E.makePC;
  E.makePC = function (cfg) { const pc = oldMake(cfg); pc.orient = L.ORI[cfg.orient] ? cfg.orient : 'hetero'; return pc; };
})();
