/* Atlas GM FR — Pouvoir : mérite, conseil, chefs de clan, succession du Kage (héritage, mérite ou force), complots,
   coups d'État et défis — pour les PNJ comme pour le héros. Les relations (amitiés, soutiens, dettes, rancunes) nourrissent
   le mérite ; le mérite décide qui est écouté, qui est candidat, et qui finit par porter le chapeau. */
(function () {
  'use strict';
  const G0 = typeof window !== 'undefined' ? window : globalThis;
  const A = (G0.ATLAS = G0.ATLAS || {});
  const E = A.E, L = A.L, N = A.N, P = A.P, D = A.G, EV = A.EV, W = A.W, Wd = EV.W, B = A.bank;
  const POL = (A.POL = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const V = (id) => A.VILLAGES[id];
  const cl = A.clamp;
  const has = (arr, x) => (arr || []).indexOf(x) >= 0;
  const wpick = (rows) => L.wpick(rows);
  const say = (S, t, x) => A.say(t, A.ctx(S, x));
  const narr = (S, t, kind) => E.narr(S, [say(S, t)], kind);

  /* ================= RÉGIMES ================= */
  POL.REIGN = { kiri: 'heredite', suna: 'heredite', taki: 'heredite', yuki: 'heredite', konoha: 'merite', kusa: 'merite', iwa: 'merite', oto: 'force', kumo: 'force', ame: 'force' };
  POL.reignOf = (v) => POL.REIGN[v] || 'merite';
  POL.REIGN_NAME = { heredite: 'Succession héréditaire', merite: 'Succession au mérite', force: 'Succession par la force' };
  POL.REIGN_TXT = {
    heredite: 'Le chef est choisi dans la famille régnante. Un héritier majeur monte sur le trône ; un mineur attend sous la tutelle d’un régent. Seul un coup d’État peut changer cela.',
    merite: 'À la mort ou au départ du chef, le conseil et les chefs de clan votent pour le plus méritant : grade, exploits, renommée, et surtout ceux qui parlent pour vous.',
    force: 'Le plus puissant règne. À chaque vacance, les prétendants se mesurent ; on peut défier le chef en duel, et personne ne s’en offusque.'
  };
  POL.dynOf = (v) => V(v).kageClan;
  POL.ensure = function (S) {
    if (!S.pol) S.pol = {};
    A.VILLAGE_IDS.forEach((v) => { if (!S.pol[v]) S.pol[v] = { kage: null, since: abs(S), council: [], hist: [], unrest: 20, legit: 70, vac: null, plot: null, regent: null, heir: null }; });
    const pv = S.pc && S.pc.village && S.pol[S.pc.village];
    if (pv && pv.pcdyn === undefined) pv.pcdyn = !!((S.pc.origin === 'noble' || S.pc.origin === 'branche_main') && POL.reignOf(S.pc.village) === 'heredite' && S.pc.clan === POL.dynOf(S.pc.village));
    return S.pol;
  };
  POL.kageId = (S, v) => { const p = S.pol && S.pol[v]; if (!p) return null; return p.kage === 'pc' ? S.cast.kage : p.kage; };
  POL.kageNpc = (S, v) => { const id = POL.kageId(S, v); return id ? S.npcs[id] || null : null; };
  POL.pcIsKage = (S) => !!(S.pol && S.pol[S.pc.village] && S.pol[S.pc.village].kage === 'pc');
  POL.title = (v) => V(v).kage;

  /* ================= LES SIÈGES ================= */
  const infl = (n) => n && n.reg && n.alive !== false && !n.gone;
  POL.refill = function (S, v) {
    const pol = POL.ensure(S)[v], res = L.resOf(S, v).filter((n) => n.reg), kid = POL.kageId(S, v);
    pol.council = (pol.council || []).filter((id) => infl(S.npcs[id]) && id !== kid);
    // chefs de clan
    V(v).clans.forEach((c) => {
      const mem = res.filter((n) => n.clan === c && n.age >= 30 && n.id !== kid);
      let head = mem.find((n) => n.chef);
      if (!head && mem.length) { head = mem.slice().sort((a, b) => (b.age >= 40 ? 1 : 0) - (a.age >= 40 ? 1 : 0) || POL.merit(S, b.id).total - POL.merit(S, a.id).total)[0]; head.chef = 1; }
      mem.forEach((n) => { if (n !== head && n.chef) n.chef = 0; });
      if (head) { head.titre = head.pow ? head.titre : 'chef du clan ' + A.CLANS[c].nom; }
    });
    // conseil : trois sièges, aux plus influents (chefs de clan, anciens)
    res.forEach((n) => { if (n.pow === 'conseil' && pol.council.indexOf(n.id) < 0) { n.pow = null; if (/conseill/.test(n.titre || '')) n.titre = null; } });
    const pool = res.filter((n) => n.id !== kid && n.age >= 40 && !n.pow && (n.chef || n.age >= 55 || (n.rk || 0) >= 8) && n.role !== 'enfant');
    pool.sort((a, b) => POL.merit(S, b.id).total - POL.merit(S, a.id).total);
    while (pol.council.length < 3 && pool.length) { const n = pool.shift(); n.pow = 'conseil'; n.titre = n.chef ? n.titre : 'conseiller'; pol.council.push(n.id); }
    pol.council.forEach((id) => { const n = S.npcs[id]; if (n) { n.pow = 'conseil'; if (!n.titre) n.titre = 'conseiller'; } });
    // commandant des forces
    const cmd = res.filter((n) => D.isMil(n) && !n.ret && !n.pow && n.id !== kid && n.age <= 62).sort((a, b) => (b.rk || 0) - (a.rk || 0) || (b.tal || 0) - (a.tal || 0))[0];
    res.forEach((n) => { if (n.pow === 'commandant' && n !== cmd) { n.pow = null; n.titre = n.chef ? n.titre : null; } });
    if (cmd) { cmd.pow = 'commandant'; cmd.titre = 'commandant des forces'; cmd.rk = 9; cmd.lvl = 9; }
  };
  POL.seat = function (S, v) {
    const pol = POL.ensure(S)[v], res = L.resOf(S, v).filter((n) => n.reg);
    let k = (v === S.pc.village && S.npcs[S.cast.kage]) || res.find((n) => n.pow === 'kage' || n.fixed === 'kage');
    if (!k) { k = res.filter((n) => n.age >= 40 && n.age <= 66).sort((a, b) => (b.tal || 0) - (a.tal || 0) || (b.rk || 0) - (a.rk || 0))[0]; }
    if (!k) return;
    pol.kage = k.id; k.pow = 'kage'; k.titre = V(v).kage; k.rk = 9; k.tal = Math.max(3, k.tal || 3); k.lvl = 9; k.peak = 9;
    if (!k.reg) D.adopt(S, k);
    if (v === S.pc.village) S.cast.kage = k.id;
    pol.since = abs(S) - A.int(300, 3200); pol.unrest = A.int(10, 32); pol.legit = A.int(60, 85);
    pol.hist = [{ nm: k.full, y: S.world.year - Math.round((abs(S) - pol.since) / 360), how: POL.reignOf(v) === 'heredite' ? 'héritier' : POL.reignOf(v) === 'force' ? 'vainqueur d’un défi' : 'élu par le conseil' }];
    res.forEach((n) => { if (n.deeds == null) n.deeds = D.isMil(n) ? Math.min(24, (n.rk || 0) * 1.6 + A.int(0, 6)) : 0; });
    POL.refill(S, v);
  };
  POL.seatAll = function (S) { POL.ensure(S); A.VILLAGE_IDS.forEach((v) => POL.seat(S, v)); };

  /* ================= MÉRITE ================= */
  const relFr = (S, a, b) => { const k = a < b ? a + '|' + b : b + '|' + a; const r = S.life.rel[k]; return r ? r.fr : 0; };
  POL.voters = function (S, v) {
    const pol = S.pol[v], out = [], seen = {};
    const add = (id, w, why) => { const n = S.npcs[id]; if (!infl(n) || seen[id]) return; seen[id] = 1; out.push({ n, w, why }); };
    (pol.council || []).forEach((id) => add(id, 2, 'conseil'));
    L.resOf(S, v).forEach((n) => { if (n.chef) add(n.id, 1.5, 'chef de clan'); if (n.pow === 'commandant') add(n.id, 1.5, 'commandant'); });
    return out;
  };
  const electorate = function (S, v) {
    const out = POL.voters(S, v), seen = {}; out.forEach((x) => (seen[x.n.id] = 1));
    L.resOf(S, v).forEach((n) => { if (!n.reg || seen[n.id] || n.age < 16) return; if ((n.rk || 0) >= 7) out.push({ n, w: 0.5 }); else if (n.met > 0) out.push({ n, w: 0.35 }); });
    return out;
  };
  /** Ce que pensent les décideurs de quelqu'un ('pc' ou identifiant de PNJ) : de −25 à +25. */
  POL.support = function (S, who, v) {
    let num = 0, den = 0;
    electorate(S, v).forEach((x) => {
      const n = x.n; if (n.id === who) return;
      let op;
      if (who === 'pc') { op = n.disp + (n.pledge === 'pc' ? 35 : 0) + (n.debt ? 12 : 0) + (n.mentor === 'pc' ? 10 : 0); }
      else { const t = S.npcs[who]; op = relFr(S, n.id, who) + L.compat(n.traits, t.traits) * 5 + (n.clan === t.clan && n.clan !== 'aucun' ? 25 : 0) + (t.designated ? 30 : 0); }
      num += x.w * cl(op, -100, 100); den += x.w;
    });
    return den ? num / den * 0.25 : 0;
  };
  POL.merit = function (S, who) {
    if (who === 'pc') {
      const pc = S.pc, v = pc.village, w = W.ensure(S);
      const rank = pc.rankIdx / 9 * 30, deeds = Math.min(25, (S.stats.missions || 0) * 1.2 + (S.stats.fights || 0) * 0.4 + (pc.kills || 0) * 0.6 + pc.xp / 250);
      const fame = cl((pc.rep[v] || 0) / 4, -15, 18), sup = POL.support(S, 'pc', v);
      const res = L.resOf(S, v).filter((n) => n.reg), met = res.filter((n) => n.met > 0);
      const good = met.filter((n) => n.disp >= 20).length;
      const people = res.length ? good / res.length * 20 : 0;
      let clansOk = 0; const cs = V(v).clans; cs.forEach((c) => { const m = met.filter((n) => n.clan === c); if (m.length && m.reduce((a, n) => a + n.disp, 0) / m.length >= 20) clansOk++; });
      const clans = cs.length ? clansOk / cs.length * 12 : 0;
      const pen = (w.status === 'nukenin' ? 40 : w.status === 'ronin' ? 12 : 0) + (w.crimes || 0) * 2 + (pc.age < 25 ? 6 : 0);
      const parts = { 'Grade': rank, 'Exploits': deeds, 'Renommée': fame, 'Soutiens': sup, 'Estime du peuple': people, 'Appui des clans': clans, 'Taches au dossier': -pen };
      return { total: Math.round(Object.keys(parts).reduce((a, k) => a + parts[k], 0)), parts };
    }
    const n = S.npcs[who], v = n.village;
    const rank = (n.rk || 0) / 9 * 30, deeds = Math.min(25, n.deeds || 0), fame = (n.tal || 0) * 3 + (n.uq && n.uq.length ? 6 : 0) + (n.jin ? 4 : 0) + (n.age >= 45 ? 3 : 0);
    const sup = POL.support(S, who, v), pen = (n.scandal || 0) + (n.ret ? 15 : 0);
    const parts = { 'Grade': rank, 'Exploits': deeds, 'Renommée': fame, 'Soutiens': sup, 'Taches au dossier': -pen };
    return { total: Math.round(Object.keys(parts).reduce((a, k) => a + parts[k], 0)), parts };
  };
  POL.power = function (S, who) {
    if (who === 'pc') { const pc = S.pc; return pc.rankIdx * 10 + A.STAT_IDS.reduce((a, k) => a + (pc.stats[k] || 0), 0) * 1.2 + Object.keys(pc.tech || {}).length * 0.5; }
    const n = S.npcs[who]; return (n.rk || 0) * 10 + (n.tal || 0) * 6 + (n.gen ? A.STAT_IDS.reduce((a, k) => a + (n.gen.stats[k] || 0), 0) : 8) * 1.2 + (n.jin ? 8 : 0) + (n.uq && n.uq.length ? 6 : 0);
  };
  POL.pcEligible = (S) => { const pc = S.pc, w = W.ensure(S); return pc.rankIdx >= 7 && pc.age >= 20 && w.status === 'shinobi'; };
  POL.npcEligible = (n) => infl(n) && n.age >= 28 && n.age <= 72 && (n.rk || 0) >= 8 && D.isMil(n) && n.pow !== 'kage';
  /** Candidats PNJ d'un village, par mérite décroissant. */
  POL.candidates = function (S, v, max) {
    const reign = POL.reignOf(v), dyn = POL.dynOf(v);
    let c = L.resOf(S, v).filter((n) => POL.npcEligible(n) && !(S.pol[v].regent === n.id));
    if (reign === 'heredite') { const d = c.filter((n) => n.clan === dyn); if (d.length) c = d; }
    c.sort((a, b) => reign === 'force' ? POL.power(S, b.id) - POL.power(S, a.id) : POL.merit(S, b.id).total - POL.merit(S, a.id).total);
    return c.slice(0, max || 4);
  };
  POL.vote = function (S, v, cands) {
    const vs = POL.voters(S, v), tally = {}; cands.forEach((c) => (tally[c.id] = { id: c.id, score: 0, votes: 0 }));
    vs.forEach((x) => {
      let best = null, bs = -1e9;
      cands.forEach((c) => {
        const mc = c.id === 'pc' ? POL.merit(S, 'pc').total : POL.merit(S, c.id).total;
        let s = mc * 0.6 + A.rng() * 12;
        if (c.id === 'pc') s += cl(x.n.disp, -100, 100) * 0.25 + (x.n.pledge === 'pc' ? 35 : 0) + (x.n.debt ? 10 : 0) + (x.n.clan === S.pc.clan && S.pc.clan !== 'aucun' ? 14 : 0) + (x.n.plot === 'pc' ? 25 : 0);
        else { const t = S.npcs[c.id]; s += relFr(S, x.n.id, c.id) * 0.25 + L.compat(x.n.traits, t.traits) * 3 + (x.n.clan === t.clan && x.n.clan !== 'aucun' ? 14 : 0) + (t.designated ? 25 : 0); }
        if (has(x.n.traits, 'ambitieux') && c.rk >= 9) s -= 3;
        if (s > bs) { bs = s; best = c; }
      });
      if (best) { tally[best.id].score += x.w; tally[best.id].votes++; }
    });
    const arr = Object.keys(tally).map((k) => tally[k]).sort((a, b) => b.score - a.score || A.rng() - 0.5);
    return { winner: arr[0] ? arr[0].id : null, tally: arr };
  };

  /* ================= SUCCESSION ================= */
  POL.heirs = function (S, v) {
    const k = POL.kageNpc(S, v), pol = S.pol[v], out = [];
    const adults = (n) => n.age >= 18;
    if (pol.pcdyn && S.pc.village === v) out.push('pc');
    if (k) {
      (k.kids || []).forEach((i) => { const n = S.npcs[i]; if (infl(n)) out.push(n.id); });
      if ((k.rel === 'père' || k.rel === 'mère') && S.pc.village === v && S.pc.age >= 0 && out.indexOf('pc') < 0) out.push('pc');
      if (!out.length) { // fratrie, puis neveux et nièces
        const sibs = L.resOf(S, v).filter((n) => n.id !== k.id && n.parents && k.parents && n.parents.some((p) => has(k.parents, p)));
        sibs.forEach((s) => out.push(s.id)); sibs.forEach((s) => (s.kids || []).forEach((i) => { if (infl(S.npcs[i])) out.push(i); }));
      }
    }
    if (pol.heir && out.indexOf(pol.heir) < 0 && (pol.heir === 'pc' || infl(S.npcs[pol.heir]))) out.unshift(pol.heir);
    const age = (id) => (id === 'pc' ? S.pc.age : S.npcs[id].age);
    out.sort((a, b) => (a === pol.heir ? -1 : b === pol.heir ? 1 : 0) || ((age(b) >= 18 ? 1 : 0) - (age(a) >= 18 ? 1 : 0)) || age(b) - age(a));
    return out.filter((x, i) => out.indexOf(x) === i);
  };
  POL.vacancy = function (S, v, reason) {
    const pol = POL.ensure(S)[v]; if (pol.vac) return;
    const reign = POL.reignOf(v), old = POL.kageNpc(S, v); pol.kage = null; pol.plot = null;
    pol.vac = { since: abs(S), until: abs(S) + (reign === 'merite' ? 14 : reign === 'force' ? 9 : 7), reason: reason || 'décès', pc: 0, ext: 0, duelFoe: null };
    const t = V(v).kage;
    L.news(S, v, (old ? old.full : 'Le ' + t) + ' ' + (reason === 'retraite' ? 'se retire' : 'n’est plus') + ' : ' + V(v).court + ' est sans ' + t.toLowerCase() + '.', 'pouvoir');
    if (W && W.news) W.news(S, 'Le trône de ' + V(v).court + ' est vacant (' + (reason || 'décès') + ').');
    if (v === S.pc.village) {
      narr(S, 'La nouvelle courut plus vite que les messagers : le ' + t.toLowerCase() + ' de ' + V(v).court + ' n’était plus. Dans les ruelles, on parlait bas ; dans la tour, on se comptait.');
      if (reign === 'heredite' && POL.heirs(S, v)[0] === 'pc') E.sys(S, '👑 Le trône te revient. Rends-toi au siège du pouvoir pour le revendiquer.');
      else if (POL.pcEligible(S) && POL.merit(S, 'pc').total >= 45) E.sys(S, '🗳 On murmure ton nom. Au siège du pouvoir, tu peux te porter candidat.');
    }
    POL.refill(S, v);
  };
  POL.regentFor = (S, v) => (S.pol[v].council || []).map((i) => S.npcs[i]).filter(infl).sort((a, b) => (b.age - a.age))[0] || null;
  POL.resolve = function (S, v) {
    const pol = S.pol[v], vac = pol.vac; if (!vac) return; const reign = POL.reignOf(v);
    let winner = null, how = '', regent = null;
    if (reign === 'heredite') {
      const hs = POL.heirs(S, v); let h = hs[0];
      if (h === 'pc' && S.pc.village === v) {
        if (!vac.pc) { if (!vac.ext) { vac.ext = 1; vac.until = abs(S) + 10; narr(S, 'Le conseil attendait que <nom> se présente pour recevoir le chapeau. On lui laissa dix jours.'); return; } h = hs[1] || null; }
        else if (S.pc.age >= 18) { winner = 'pc'; how = 'héritier du trône'; }
        else { regent = POL.regentFor(S, v); winner = regent ? regent.id : null; how = 'régent'; pol.heir = 'pc'; }
      }
      if (!winner && h && h !== 'pc') { const n = S.npcs[h]; if (n.age >= 18) { winner = h; how = 'héritier du trône'; } else { regent = POL.regentFor(S, v); winner = regent ? regent.id : null; how = 'régent'; pol.heir = h; } }
      if (!winner) { const c = POL.candidates(S, v, 3); const r = c.length ? POL.vote(S, v, c) : null; winner = r ? r.winner : null; const wn = winner && winner !== 'pc' ? S.npcs[winner] : null; how = wn && wn.clan === POL.dynOf(v) ? 'choisi dans la famille régnante' : 'choisi par le conseil faute d’héritier'; }
    } else if (reign === 'merite') {
      const c = POL.candidates(S, v, 3).map((n) => ({ id: n.id, rk: n.rk })); if (vac.pc && POL.pcEligible(S) && S.pc.village === v) c.push({ id: 'pc', rk: S.pc.rankIdx });
      if (c.length) { const r = POL.vote(S, v, c); winner = r.winner; how = 'élu par le conseil'; vac.tally = r.tally; }
    } else {
      const c = POL.candidates(S, v, 3); const top = c[0];
      if (vac.pc && S.pc.village === v && POL.pcEligible(S)) {
        if (!vac.duelFoe && top && POL.power(S, 'pc') >= POL.power(S, top.id) * 0.7) { vac.duelFoe = top.id; vac.until = abs(S) + 10; S.flags.powFoe = top.id; narr(S, '« Le trône ne se donne pas, » dit le doyen du conseil. « ' + top.full + ' t’attend sur le cercle. » Dix jours pour te préparer.'); return; }
        if (vac.duelFoe && vac.duelDone !== 'win') { winner = vac.duelFoe; how = 'vainqueur par forfait'; L.news(S, v, S.pc.name + ' n’est pas venu(e) au cercle.', 'pouvoir'); }
        else if (!vac.duelFoe) { winner = top ? top.id : null; how = 'vainqueur des défis'; }
      } else { winner = top ? top.id : null; how = 'vainqueur des défis'; }
    }
    if (!winner) { pol.vac.until = abs(S) + 30; return; }
    POL.install(S, v, winner, how, regent);
  };
  /** Un nouveau chef : une seule porte d'entrée. */
  POL.install = function (S, v, who, how, regentOf) {
    const pol = POL.ensure(S)[v], old = POL.kageNpc(S, v), reign = POL.reignOf(v), year = S.world.year;
    if (old && old.alive !== false && old.pow === 'kage') { old.pow = null; old.titre = 'ancien ' + V(v).kage; old.role = 'ancien'; old.ret = 1; if (old.fixed === 'kage') old.fixed = null; if (old.rel && /protecteur/.test(old.rel)) old.rel = old.rel; if (!old.rel) old.rel = 'ancien ' + V(v).kage; }
    pol.vac = null; pol.plot = null; pol.since = abs(S);
    let nm;
    if (who === 'pc') {
      const pc = S.pc;
      const al = E.genNpc(S, { village: v, clan: pc.clan, role: 'noble', name: pc.name, age: pc.age, disp: 100, fixed: 'kage', make: 1 });
      al.full = pc.name; al.sur = ''; al.nom = pc.name; al.isPC = 1; al.eph = 0; al.pow = 'kage';
      pol.kage = 'pc'; S.cast.kage = al.id; S.w.status = 'kage'; S.w.post = null; nm = pc.name;
      E.note(S, 'Investi ' + V(v).kage + ' de ' + V(v).court + ' (' + how + ').');
    } else {
      const n = S.npcs[who]; pol.kage = who; n.pow = 'kage'; n.titre = V(v).kage; n.rk = 9; n.lvl = 9; n.peak = 9; n.role = 'noble'; n.ret = 0; n.designated = 0; n.chef = n.chef; nm = n.full;
      if (v === S.pc.village) S.cast.kage = who;
      if (how === 'régent') { n.titre = 'régent de ' + V(v).court; pol.regent = who; } else pol.regent = null;
      if (S.pc.village === v && S.w && S.w.status === 'kage') S.w.status = 'shinobi';
    }
    pol.hist.unshift({ nm, y: year, how });
    pol.unrest = cl(pol.unrest - 15, 5, 100); pol.heir = how === 'régent' ? pol.heir : null; if (how !== 'coup d’État') pol.legit = reign === 'force' ? 70 : 80;
    const txt = nm + ' est ' + (how === 'régent' ? 'régent de ' + V(v).court + ' en attendant la majorité de l’héritier' : 'le nouveau ' + V(v).kage + ' de ' + V(v).court + ' (' + how + ')') + '.';
    L.news(S, v, txt, 'pouvoir'); if (W && W.news) W.news(S, txt);
    POL.refill(S, v);
    if (v === S.pc.village && who !== 'pc') narr(S, 'Le chapeau changea de tête : ' + nm + ' ' + (how === 'régent' ? 'gouvernerait au nom de l’héritier.' : 'était désormais ' + V(v).kage.toLowerCase() + '. Chacun mesura ce que cela changeait pour lui.'));
    if (who === 'pc') { E.sys(S, '👑 Tu es ' + V(v).kage + ' de ' + V(v).court + '.'); narr(S, 'Le chapeau pesait plus lourd que prévu. Sur la place, des milliers de visages se tournèrent vers <nom>, attendant qu’il parle. Un chapitre se refermait. Un autre, immense, s’ouvrait.'); }
  };
  /** Le chef est déchu (coup, exil). */
  POL.depose = function (S, v, how) {
    const pol = S.pol[v]; if (!pol) return;
    if (pol.kage === 'pc') { S.w.status = 'ronin'; S.cast.kage && S.npcs[S.cast.kage] && (S.npcs[S.cast.kage].isPC = 0); }
    pol.kage = null; pol.vac = null;
  };

  /* ================= COMPLOTS ET COUPS ================= */
  POL.defense = function (S, v) {
    const k = POL.kageNpc(S, v), pol = S.pol[v];
    let s = k && k.isPC ? POL.power(S, 'pc') * 0.35 : k ? 12 + (k.tal || 2) * 2 : 6;
    (pol.council || []).forEach((id) => { const n = S.npcs[id]; if (infl(n)) s += 3 * (1 - (pol.unrest || 0) / 160); });
    s += L.resOf(S, v).filter((n) => n.role === 'garde' || n.pow === 'commandant').length * 1.2;
    return s * (0.8 + 0.4 * (pol.legit || 70) / 100);
  };
  POL.unit = (n) => ((n.rk || 0) + 1) * (1 + (n.tal || 0) * 0.2) * 0.5;
  POL.rebels = function (S, v, leader, ids) {
    let s = leader === 'pc' ? POL.power(S, 'pc') * 0.35 : POL.unit(S.npcs[leader]) * 2.4;
    (ids || []).forEach((id) => { const n = S.npcs[id]; if (infl(n)) s += POL.unit(n) * 1.1; });
    if (leader !== 'pc') { const c = S.npcs[leader].clan; if (c !== 'aucun') s += L.resOf(S, v).filter((n) => n.clan === c && D.isMil(n) && (n.rk || 0) >= 5 && n.id !== leader).length * 0.7; }
    return s;
  };
  POL.supporters = (S) => Object.values(S.npcs).filter((n) => n.plot === 'pc' && infl(n) && n.village === S.pc.village);
  POL.npcCoup = function (S, v) {
    const pol = S.pol[v], pl = pol.plot; if (!pl) return; const leader = S.npcs[pl.leader];
    if (!infl(leader)) { pol.plot = null; return; }
    const k = POL.kageNpc(S, v), reb = POL.rebels(S, v, pl.leader, pl.ids), def = POL.defense(S, v);
    const win = reb * (0.75 + A.rng() * 0.5) > def * (0.85 + A.rng() * 0.3);
    const pcKage = POL.pcIsKage(S) && v === S.pc.village;
    if (win) {
      const fate = A.chance(0.55) ? 'mort' : 'exil';
      if (k && !k.isPC) { if (fate === 'mort') L.die(S, k, 'dans un coup d’État'); else { k.pow = null; k.titre = 'ancien ' + V(v).kage; k.exil = 1; } }
      if (pcKage) { POL.depose(S, v, 'coup'); S.flags.hunted = 1; E.sys(S, '⚠ Tu as été renversé(e) par ' + leader.full + '.'); narr(S, 'La tour fut investie à l’aube. <nom> n’eut le temps ni de crier ni de convoquer. Quand les portes cédèrent, ce fut ' + leader.full + ' qui entra, calme, entouré de ceux que tu croyais tiens. Il fallut fuir par les toits.'); S.w.status = 'nukenin'; S.pc.rep[v] = (S.pc.rep[v] || 0) - 20; }
      pol.kage = null; pol.legit = 25; POL.install(S, v, pl.leader, 'coup d’État'); pol.legit = 25; pol.unrest = 50;
      (pl.ids || []).forEach((id) => { const n = S.npcs[id]; if (n) n.deeds = (n.deeds || 0) + 3; });
      L.news(S, v, 'Coup d’État à ' + V(v).court + ' : ' + leader.full + ' a pris le pouvoir.', 'coup');
    } else {
      const fate = A.chance(0.6);
      if (fate) L.die(S, leader, 'exécuté pour trahison'); else { leader.exil = 1; leader.pow = null; leader.titre = null; leader.village = leader.village; }
      (pl.ids || []).forEach((id) => { const n = S.npcs[id]; if (n) { n.plotter = 0; n.scandal = (n.scandal || 0) + 6; } });
      pol.legit = cl(pol.legit + 8, 0, 100); pol.unrest = cl(pol.unrest - 12, 0, 100);
      L.news(S, v, 'Complot déjoué à ' + V(v).court + ' : ' + leader.full + ' ' + (fate ? 'a été exécuté' : 'est en fuite') + '.', 'coup');
      if (pcKage) narr(S, 'Tes gardes avaient été prévenus. Le complot se brisa contre les portes de la tour ; ' + leader.full + ' ne revit jamais l’aube.');
    }
    pol.plot = null;
  };
  POL.monthly = function (S) {
    POL.ensure(S);
    A.VILLAGE_IDS.forEach((v) => {
      const pol = S.pol[v], reign = POL.reignOf(v); if (!pol.kage && !pol.vac) { POL.vacancy(S, v, 'vacance'); return; }
      if (pol.vac) return;
      const k = POL.kageNpc(S, v);
      const war = W && W.enemies ? W.enemies(S, v).length : 0;
      const target = { heredite: 12, merite: 15, force: 22 }[reign] + war * 14 + (100 - (pol.legit || 70)) * 0.3 + ((k && k.age >= 66) ? 8 : 0) + (pol.crime || 0);
      pol.unrest = cl(Math.round(pol.unrest + (target - pol.unrest) * 0.12 + A.int(-3, 3)), 0, 100);
      pol.legit = cl(pol.legit + (pol.legit < 70 ? 1 : 0) + (war ? -0.5 : 0.2), 0, 100);
      // gloire des guerres : les ninjas du front se couvrent d'exploits
      L.resOf(S, v).forEach((n) => { if (n.reg && D.isMil(n) && !n.ret && n.age >= 16) n.deeds = Math.min(30, (n.deeds || 0) + (war ? 0.5 : 0.05) * ((n.rk || 0) / 5)); });
      // retraite
      if (k && !k.isPC && k.age >= 68 && A.chance(0.03 + (k.age - 68) * 0.01)) { POL.vacancy(S, v, 'retraite'); return; }
      // héritier devenu majeur
      if (pol.regent && pol.heir) { const h = pol.heir === 'pc' ? S.pc : S.npcs[pol.heir]; if (h && h.age >= 18) { const who = pol.heir; pol.regent = null; POL.install(S, v, who, 'héritier majeur'); return; } }
      // complots
      if (!pol.plot && !(pol.kage === 'pc' && false) && pol.unrest >= 50 && A.chance((pol.unrest - 45) / 700)) {
        const cand = L.resOf(S, v).filter((n) => POL.npcEligible(n) && n.id !== POL.kageId(S, v) && (has(n.traits, 'ambitieux') || has(n.traits, 'cruel') || has(n.traits, 'rancunier') || has(n.traits, 'fier') || reign === 'force'));
        if (cand.length) {
          const ld = wpick(cand.map((n) => [n, 1 + (has(n.traits, 'ambitieux') ? 2 : 0) + Math.max(0, POL.merit(S, n.id).total / 40)]));
          const ids = L.resOf(S, v).filter((n) => n.id !== ld.id && n.reg && D.isMil(n) && !n.pow && (n.rk || 0) >= 4 && ((n.clan === ld.clan && ld.clan !== 'aucun') || relFr(S, n.id, ld.id) >= 20 || (has(n.traits, 'rancunier') && A.chance(0.3)))).slice(0, 8).map((n) => n.id);
          pol.plot = { leader: ld.id, since: abs(S), ids, rumored: 0, due: abs(S) + A.int(40, 130) };
        }
      }
      if (pol.plot) {
        const pl = pol.plot;
        if (!infl(S.npcs[pl.leader])) pol.plot = null;
        else {
          if (!pl.rumored && A.chance(0.25)) { pl.rumored = 1; L.news(S, v, 'On murmure que des officiers se voient en secret, la nuit, dans les quartiers bas de ' + V(v).court + '.', 'rumeur'); }
          if (abs(S) >= pl.due || pol.unrest >= 85) POL.npcCoup(S, v);
        }
      }
    });
  };
  POL.daily = function (S) {
    if (!S.pol) return; const t = abs(S);
    A.VILLAGE_IDS.forEach((v) => { const pol = S.pol[v]; if (pol && pol.vac && t >= pol.vac.until) POL.resolve(S, v); });
    if (t % 30 === 0) POL.monthly(S);
  };
  POL.onDeath = function (S, n, cause) {
    if (!S.pol || !n.reg) return; const pol = S.pol[n.village]; if (!pol) return;
    if (pol.kage === n.id && !pol.vac) { POL.vacancy(S, n.village, 'décès'); return; }
    if (pol.regent === n.id) { pol.regent = null; if (pol.kage === n.id) { pol.kage = null; POL.vacancy(S, n.village, 'décès du régent'); return; } }
    if (n.pow || n.chef) POL.refill(S, n.village);
  };
  const oldND = E.newDay;
  E.newDay = function (S) { oldND(S); try { POL.daily(S); } catch (e) { if (G0.console && G0.console.warn) G0.console.warn('pol.daily', e); } };

  /* ================= LE HÉROS ET LE POUVOIR ================= */
  const mkc = (id, label, t, arg, hint, kind) => ({ label, t, arg, hint });
  POL.merRank = function (S) {
    const v = S.pc.village, me = POL.merit(S, 'pc').total, c = POL.candidates(S, v, 8).map((n) => POL.merit(S, n.id).total);
    return { me, rank: c.filter((x) => x > me).length + 1, of: c.length + 1 };
  };
  POL.report = function (S) {
    const v = S.pc.village, pol = POL.ensure(S)[v], reign = POL.reignOf(v), k = POL.kageNpc(S, v), mr = POL.merRank(S);
    const unr = pol.unrest >= 70 ? 'explosif' : pol.unrest >= 45 ? 'tendu' : pol.unrest >= 25 ? 'frémissant' : 'calme';
    const lines = [];
    lines.push('**' + V(v).kage + ' de ' + V(v).court + '** : ' + (pol.vac ? 'siège vacant (' + pol.vac.reason + ').' : k ? (pol.kage === 'pc' ? 'c’est toi.' : k.full + ', ' + k.age + ' ans' + (k.clan !== 'aucun' ? ', clan ' + A.CLANS[k.clan].nom : '') + (pol.regent ? ' (régent)' : '') + '.') : '—'));
    lines.push('**Régime** : ' + POL.REIGN_NAME[reign] + '. ' + POL.REIGN_TXT[reign] + (reign === 'heredite' ? ' Famille régnante : ' + A.CLANS[POL.dynOf(v)].nom + '.' : ''));
    lines.push('**Conseil** : ' + ((pol.council || []).map((i) => S.npcs[i]).filter(Boolean).map((n) => n.full + (n.titre && !/^conseiller$/.test(n.titre) ? ' (' + n.titre + ')' : '')).join(', ') || 'aucun') + '.');
    lines.push('**Climat** : ' + unr + ' (agitation ' + Math.round(pol.unrest) + '/100, légitimité ' + Math.round(pol.legit) + '/100).' + (pol.plot && POL.pcIsKage(S) ? ' Tes informateurs flairent quelque chose.' : ''));
    if (reign === 'heredite') { const hs = POL.heirs(S, v).slice(0, 2).map((i) => (i === 'pc' ? 'toi' : S.npcs[i].full + ' (' + S.npcs[i].age + ' ans)')); if (hs.length) lines.push('**Héritier** : ' + hs.join(', ') + '.'); }
    else { const c = POL.candidates(S, v, 3); if (c.length) lines.push('**Prétendants probables** : ' + c.map((n) => n.full + ' (mérite ' + POL.merit(S, n.id).total + ')').join(', ') + '.'); }
    const m = POL.merit(S, 'pc'); lines.push('**Ton mérite** : ' + m.total + '/100 — ' + Object.keys(m.parts).map((k2) => k2 + ' ' + (m.parts[k2] >= 0 ? '+' : '') + Math.round(m.parts[k2])).join(', ') + '. Rang parmi les prétendants : ' + mr.rank + '/' + mr.of + '.');
    return lines;
  };
  POL.menu = function (S) {
    const v = S.pc.village, pol = POL.ensure(S)[v], reign = POL.reignOf(v), items = [], vac = pol.vac, k = POL.kageNpc(S, v);
    items.push({ label: '📜 État du pouvoir à ' + V(v).court, t: 'pol_do', arg: 'report', hint: 'Qui gouverne, qui compte, où tu en es' });
    if (vac && S.world.hour < 99) {
      if (reign === 'heredite' && POL.heirs(S, v)[0] === 'pc' && !vac.pc) items.push({ label: '👑 Revendiquer le trône', t: 'pol_do', arg: 'claim', hint: 'Tu es l’héritier' });
      else if (reign !== 'heredite' && POL.pcEligible(S) && !vac.pc) items.push({ label: reign === 'merite' ? '🗳 Poser sa candidature' : '⚔ Se déclarer prétendant', t: 'pol_do', arg: 'claim', hint: 'Tout se joue avant ' + (vac.until - abs(S)) + ' jours' });
      if (vac.pc && vac.duelFoe && vac.duelDone !== 'win') items.push({ label: '⚔ Relever le défi de ' + (S.npcs[vac.duelFoe] ? S.npcs[vac.duelFoe].nom : 'ton rival'), t: 'pol_do', arg: 'duel', hint: 'Combat, sans merci mais sans mort' });
    }
    items.push({ label: '🤝 Solliciter une audience (conseil, chefs de clan)', t: 'pol_do', arg: 'aud', hint: 'Gagner des soutiens' });
    if (reign === 'force' && !vac && k && !k.isPC && pol.kage !== 'pc' && S.pc.rankIdx >= 8) items.push({ label: '⚔ Défier ' + k.nom + ' en duel', t: 'pol_do', arg: 'challenge', hint: 'Ici, c’est la tradition' });
    if (pol.kage === 'pc') {
      items.push({ label: '🕵 Surveiller les complots', t: 'pol_do', arg: 'spy', hint: 'Esprit' });
      items.push({ label: '👥 Désigner un successeur', t: 'pol_do', arg: 'heirmenu', hint: reign === 'heredite' ? 'Lignée' : 'Son mérite en profitera' });
      items.push({ label: '🏛 Remanier le conseil', t: 'pol_do', arg: 'councilmenu', hint: 'Attention aux clans' });
    } else if (!vac) items.push({ label: '🌒 Fomenter un coup d’État…', t: 'pol_do', arg: 'coupmenu', hint: 'Dangereux : exil ou trône' });
    S.menu = { title: 'Pouvoir à ' + V(v).court, items };
  };
  const listMenu = (S, title, arr, t, hint) => { S.menu = { title, items: arr.map((x) => ({ label: x.label, t, arg: x.id, hint: x.hint || hint })).concat([{ label: '↩ Retour', t: 'pol_do', arg: 'menu' }]) }; };
  POL.act = function (S, a) {
    const pc = S.pc, v = pc.village, pol = POL.ensure(S)[v], vac = pol.vac, reign = POL.reignOf(v);
    if (a.t === 'menu_pol') { POL.menu(S); return; }
    if (a.t === 'pol_pick') { const [kind, id] = String(a.arg).split(':'); return POL.pick(S, kind, id); }
    switch (a.arg) {
      case 'menu': return POL.menu(S);
      case 'report': { E.advance(S, 0.5); POL.report(S).forEach((l) => E.narr(S, [l])); return; }
      case 'claim': {
        if (!vac || vac.pc) return; vac.pc = 1; S.menu = null; E.advance(S, 1);
        if (reign === 'heredite') narr(S, '<nom> se présenta devant le conseil, droit, et réclama ce qui lui revenait par le sang. Personne ne contesta : on attendit seulement la fin du deuil.');
        else narr(S, '<nom> déposa sa candidature, d’une main que l’on espérait ferme. Les regards se croisèrent dans la salle du conseil : un prétendant de plus. Il restait ' + Math.max(1, vac.until - abs(S)) + ' jours pour convaincre.');
        L.news(S, v, pc.name + ' s’est déclaré(e) ' + (reign === 'heredite' ? 'héritier du trône.' : 'prétendant(e) au titre de ' + V(v).kage + '.'), 'pouvoir'); return;
      }
      case 'aud': { const vs = POL.voters(S, v); if (!vs.length) { E.narr(S, ['Personne à solliciter pour l’instant.']); return; } listMenu(S, 'Solliciter une audience', vs.map((x) => ({ id: 'aud:' + x.n.id, label: x.n.full + ' — ' + (x.n.titre || x.why), hint: 'Lien ' + x.n.disp })), 'pol_pick', ''); return; }
      case 'duel': { S.menu = null; S.flags.powFoe = vac.duelFoe; return EV.start(S, 'pow_duel'); }
      case 'challenge': { const k = POL.kageNpc(S, v); if (!k) return; S.menu = null; S.flags.powFoe = k.id; S.flags.powChallenge = 1; return EV.start(S, 'pow_duel'); }
      case 'spy': { S.menu = null; E.advance(S, 3); const r = E.rollCheck(S, 'esprit', 13); if (pol.plot && r.ok) { const ld = S.npcs[pol.plot.leader]; pol.plot.known = 1; narr(S, 'Un informateur, enfin, parla : ' + ld.full + ' recevait des visiteurs que l’on n’invite pas, et pas pour le thé.'); E.sys(S, '🕵 Complot découvert : ' + ld.full + '.'); S.menu = { title: 'Que faire ?', items: [{ label: '⛓ Le faire arrêter', t: 'pol_do', arg: 'arrest' }, { label: '👁 Le laisser s’agiter, et le surveiller', t: 'back' }] }; } else narr(S, pol.plot ? 'Rien de précis, mais une impression tenace d’être regardé par ceux qu’on regarde. Il y avait quelque chose.' : 'Les rapports étaient plats, presque ennuyeux. Le village semblait en paix, ou très discret.'); return; }
      case 'arrest': { S.menu = null; if (!pol.plot) return; const ld = S.npcs[pol.plot.leader]; (pol.plot.ids || []).forEach((i) => { const n = S.npcs[i]; if (n) n.scandal = (n.scandal || 0) + 5; }); ld.exil = 1; ld.scandal = (ld.scandal || 0) + 30; ld.pow = null; ld.titre = null; pol.unrest = cl(pol.unrest - 8, 0, 100); pol.legit = cl(pol.legit - 3, 0, 100); L.news(S, v, ld.full + ' a été arrêté(e) pour complot contre ' + pc.name + '.', 'coup'); narr(S, ld.full + ' fut cueilli(e) à l’aube, sans bruit. Les cachots se refermèrent. On parla de justice ; on pensa à autre chose.'); pol.plot = null; return; }
      case 'heirmenu': { const c = (reign === 'heredite' ? POL.heirs(S, v).filter((i) => i !== 'pc').map((i) => S.npcs[i]) : POL.candidates(S, v, 5)).filter(Boolean); if (!c.length) { E.narr(S, ['Personne à désigner.']); return; } listMenu(S, 'Désigner un successeur', c.map((n) => ({ id: 'heir:' + n.id, label: n.full + ' (' + n.age + ' ans, ' + D.gradeName(n.rk) + ')', hint: 'Mérite ' + POL.merit(S, n.id).total })), 'pol_pick', ''); return; }
      case 'councilmenu': { const res = L.resOf(S, v).filter((n) => n.reg && n.age >= 35 && !n.pow && (n.rk || 0) >= 6).sort((a, b) => POL.merit(S, b.id).total - POL.merit(S, a.id).total).slice(0, 5); const cur = (pol.council || []).map((i) => S.npcs[i]).filter(Boolean); if (!cur.length || !res.length) { E.narr(S, ['Rien à remanier.']); return; } listMenu(S, 'Remplacer quel conseiller ?', cur.map((n) => ({ id: 'out:' + n.id, label: n.full, hint: 'Lien ' + n.disp })), 'pol_pick', ''); return; }
      case 'coupmenu': return POL.coupMenu(S);
      case 'coup_go': return POL.coupGo(S);
      case 'coup_list': { const sp = POL.supporters(S); E.narr(S, [sp.length ? 'Ceux qui sont avec toi : ' + sp.map((n) => n.full + ' (' + D.gradeName(n.rk) + ')').join(', ') + '.' : 'Personne, pour l’instant, n’a promis de te suivre.']); return; }
    }
  };
  POL.pick = function (S, kind, id) {
    const pc = S.pc, v = pc.village, pol = S.pol[v];
    if (kind === 'aud') {
      const n = S.npcs[id]; if (!n) return; S.menu = null; E.advance(S, 1); S.scene.npcs = [id]; N.who(S, n, { mark: true });
      narr(S, 'On fit patienter <nom> dans une antichambre, puis on le laissa entrer : ' + n.full + ' le reçut.'); return E.talkTo(S, id);
    }
    if (kind === 'heir') { const n = S.npcs[id]; if (!n) return; S.menu = null; n.designated = 1; pol.heir = id; E.advance(S, 1); L.news(S, v, pc.name + ' a désigné ' + n.full + ' comme successeur.', 'pouvoir'); narr(S, 'Le nom fut écrit, scellé, rangé dans un coffre. ' + n.full + ' ne le sut que le lendemain, et ne cacha pas sa fierté.'); return; }
    if (kind === 'out') {
      const out = S.npcs[id]; const cand = L.resOf(S, v).filter((n) => n.reg && n.age >= 35 && !n.pow && (n.rk || 0) >= 6).sort((a, b) => POL.merit(S, b.id).total - POL.merit(S, a.id).total)[0]; if (!out || !cand) return;
      S.menu = null; E.advance(S, 2); out.pow = null; out.titre = null; out.disp = cl(out.disp - 25, -100, 100); out.scandal = (out.scandal || 0) + 4; pol.council = pol.council.filter((i) => i !== id); cand.pow = 'conseil'; cand.titre = 'conseiller'; cand.disp = cl(cand.disp + 15, -100, 100); cand.debt = 1; pol.council.push(cand.id);
      pol.unrest = cl(pol.unrest + (out.chef ? 8 : 3), 0, 100); narr(S, out.full + ' quitta la salle du conseil sans un mot. ' + cand.full + ' prit sa place, et n’oublierait pas à qui il la devait.'); return;
    }
  };

  /* --- Coup d'État du héros --- */
  POL.coupMenu = function (S) {
    const v = S.pc.village, pol = S.pol[v], sp = POL.supporters(S), reb = POL.rebels(S, v, 'pc', sp.map((n) => n.id)), def = POL.defense(S, v);
    const ratio = reb / def, txt = ratio >= 1.2 ? 'Les chances sont bonnes.' : ratio >= 0.8 ? 'Le sort est incertain.' : ratio >= 0.55 ? 'Très risqué.' : 'Suicidaire.';
    const items = [{ label: '👥 Qui est avec moi ? (' + sp.length + ')', t: 'pol_do', arg: 'coup_list', hint: 'Les ralliés, un par un' }, { label: '🗡 Lancer le coup (' + txt + ')', t: 'pol_do', arg: 'coup_go', hint: 'Force estimée : ' + Math.round(reb) + ' contre ' + Math.round(def) }, { label: '↩ Retour', t: 'pol_do', arg: 'menu' }];
    S.menu = { title: 'Coup d’État — recruter se fait par la parole (menu « Influence » d’un interlocuteur)', items };
    E.narr(S, ['Il y a ' + sp.length + ' ' + (sp.length > 1 ? 'personnes prêtes' : 'personne prête') + ' à te suivre. Le village est ' + (pol.unrest >= 55 ? 'à vif' : pol.unrest >= 30 ? 'tendu' : 'paisible') + '. ' + txt]);
  };
  POL.coupGo = function (S) {
    const pc = S.pc, v = pc.village, pol = S.pol[v], sp = POL.supporters(S); S.menu = null;
    const reb = POL.rebels(S, v, 'pc', sp.map((n) => n.id)), def = POL.defense(S, v), ratio = reb / def, k = POL.kageNpc(S, v);
    E.advance(S, 6);
    if (!k) { E.narr(S, ['Il n’y a personne à renverser.']); return; }
    if (ratio < 0.5 || sp.length < 1) {
      narr(S, 'L’aube vint trop tôt, et trop de portes restèrent closes. Les gardes savaient ; quelqu’un avait parlé, ou personne n’avait cru en toi. <nom> n’eut que le temps de fuir.');
      POL.coupFail(S); return;
    }
    S.flags.powFoe = k.id; S.flags.powRatio = ratio; EV.start(S, 'pow_coup');
  };
  POL.coupFail = function (S) {
    const pc = S.pc, v = pc.village; S.w.status = 'nukenin'; S.flags.hunted = 1; pc.rep[v] = (pc.rep[v] || 0) - 30; E.applyFx(S, { stress: 18 });
    POL.supporters(S).forEach((n) => { n.plot = null; n.disp = cl(n.disp - 25, -100, 100); n.scandal = (n.scandal || 0) + 8; });
    S.pol[v].legit = cl(S.pol[v].legit + 6, 0, 100); L.news(S, v, pc.name + ' a tenté de renverser le pouvoir et a fui ; ses complices sont traqués.', 'coup'); E.note(S, 'Coup d’État manqué à ' + V(v).court + '.');
  };
  POL.resolveAct = function (S, act) {
    const pc = S.pc, v = pc.village, pol = S.pol[v], foe = S.npcs[S.flags.powFoe];
    if (act === 'coup_win') {
      const sp = POL.supporters(S);
      pol.kage = null; pol.vac = null;
      if (foe && foe.alive !== false) L.die(S, foe, 'dans le coup d’État de ' + pc.name);
      pol.vac = null; POL.install(S, v, 'pc', 'coup d’État'); pol.legit = 22; pol.unrest = 55;
      sp.forEach((n, i) => { n.disp = cl(n.disp + 15, -100, 100); n.debt = 1; if (i < 2 && !n.pow) { n.pow = 'conseil'; n.titre = 'conseiller'; if (pol.council.indexOf(n.id) < 0) { pol.council.shift(); pol.council.push(n.id); } } n.plot = null; });
      L.resOf(S, v).forEach((n) => { if (n.pow === 'conseil' && !n.debt) n.disp = cl(n.disp - 20, -100, 100); });
      pc.rep[v] = (pc.rep[v] || 0) - 8; L.news(S, v, 'Coup d’État à ' + V(v).court + ' : ' + pc.name + ' a pris le pouvoir.', 'coup'); S.flags.powRatio = 0;
    } else if (act === 'coup_lose') POL.coupFail(S);
    else if (act === 'duel_win') {
      const vac = pol.vac;
      if (vac) { vac.duelDone = 'win'; pol.vac = null; if (foe && foe.alive !== false) { foe.disp = cl(foe.disp + 5, -100, 100); } POL.install(S, v, 'pc', 'vainqueur du défi'); }
      else if (S.flags.powChallenge) { S.flags.powChallenge = 0; if (foe) { foe.pow = null; foe.titre = 'ancien ' + V(v).kage; foe.role = 'ancien'; foe.ret = 1; } pol.kage = null; POL.install(S, v, 'pc', 'vainqueur d’un défi'); }
      L.news(S, v, pc.name + ' a battu ' + (foe ? foe.full : 'son adversaire') + ' sur le cercle.', 'pouvoir');
    } else if (act === 'duel_lose') {
      S.flags.powChallenge = 0; pc.rep[v] = (pc.rep[v] || 0) - 3; if (foe) foe.disp = cl(foe.disp + 3, -100, 100);
      if (pol.vac) { pol.vac.duelDone = 'lose'; pol.vac.pc = 0; }
    }
  };
  const oldApply = E.applyFx;
  E.applyFx = function (S, fx) { oldApply(S, fx); if (fx && fx.powAct) POL.resolveAct(S, fx.powAct); };
  EV.add({ id: 'pow_duel', trig: [], setup: (S) => ({ npc: S.npcs[S.flags.powFoe] }), text: ['Le cercle fut tracé dans la cour haute, à la craie et à la cendre. <npc.nom>, <npc.look>, y entra le premier, sans un mot. Autour, les chefs de clan, les anciens, les gardes en retrait : tous ceux qui avaient une voix pour désigner celui qui porterait le chapeau.'],
    ch: [{ l: 'Entrer dans le cercle', win: Wd('Un gong. Rien d’autre.', {}, { combat: { kind: 'rival', spar: true, useNpc: true, delta: 1, noFlee: true, onWin: { t: 'Le silence qui suivit dura plus longtemps que le combat. Puis, un à un, les chefs inclinèrent la tête.', fx: { powAct: 'duel_win', xp: 80 } }, onLose: { t: 'Le sol était dur, et le ciel très haut. Quelqu’un annonça le nom du vainqueur ; ce n’était pas le tien.', fx: { powAct: 'duel_lose' } } } }) },
      { l: 'Renoncer', win: Wd('<nom> posa un genou, puis recula hors du cercle. Certains y virent de la sagesse, d’autres de la peur.', { powAct: 'duel_lose', stress: 6 }) }] });
  EV.add({ id: 'pow_coup', trig: [], setup: (S) => ({ npc: S.npcs[S.flags.powFoe] }), text: ['La tour dormait. Les gardes que l’on pouvait acheter l’étaient, les autres avaient été occupés ailleurs. Dans la salle haute, <npc.nom>, <npc.look>, leva les yeux d’un dossier en entendant les pas : pas de surprise, pas de peur, seulement cette lassitude qu’ont ceux qui savaient qu’un jour viendrait. « Alors c’est toi. »'],
    ch: [{ l: 'En finir', win: Wd('Il n’y eut ni gong ni témoin. Seulement deux ombres, une lampe renversée, et le bruit d’un empire qui se déplace d’une main à l’autre.', {}, { combat: { kind: 'rival', spar: false, useNpc: true, delta: 0, noFlee: true, onWin: { t: 'Quand la lampe cessa de brûler, il n’y avait plus qu’un seul souffle dans la salle. Au matin, les clans se rallièrent, par peur, par intérêt, ou par lassitude.', fx: { powAct: 'coup_win', xp: 150, stress: 14 } }, onLose: { t: 'Tout bascula en un instant. Les gardes arrivèrent trop tôt, ou trop tard selon le camp. Il fallut fuir par les toits, une aile en moins.', fx: { powAct: 'coup_lose', hp: -12 } } } }) },
      { l: 'Renoncer au dernier moment', win: Wd('<nom> baissa le bras. On ne sut jamais si l’autre avait compris ce qui avait failli arriver.', { powAct: 'coup_lose', stress: 10 }) }] });

  /* ================= INTERACTIONS D'INFLUENCE (menu « Influence ») ================= */
  B('pix.soutien.pc', ['« J’aimerais pouvoir compter sur votre voix, le moment venu. »', '« Si le titre se décide un jour, je voudrais que vous sachiez où je me tiens. »']);
  B('pix.soutien.ok', ['<Who> pesa longuement. « Je ne promets rien en public. Mais en privé, vous pouvez compter sur moi. »', '« Vous avez mon soutien. Ne me le faites pas regretter. »']);
  B('pix.soutien.ko', ['<Who> hocha la tête avec politesse. « Revenez quand vous aurez fait vos preuves. »', '« Je ne donne pas ma voix à ceux que je ne connais pas assez. »']);
  B('pix.recommander.ok', ['<Who> ne dit rien d’abord, puis, d’une voix plus basse : « Personne ne l’avait jamais fait pour moi. Je m’en souviendrai. »']);
  B('pix.recommander.ko', ['<Who> haussa les épaules. « Mon dossier est ce qu’il est. Mais merci d’y avoir pensé. »']);
  B('pix.tutorat.ok', ['<Who> écouta, puis acquiesça. « Si vous croyez que j’en vaux la peine… alors je ferai tout pour. »']);
  B('pix.tutorat.ko', ['<Who> eut un sourire gêné. « Je me débrouille, merci. Pas encore. »']);
  B('pix.defendre.ok', ['Les voix se turent quand <nom> prit la parole. Quand il eut fini, <who> le regardait comme on regarde quelqu’un qui a pris un coup à votre place.']);
  B('pix.defendre.ko', ['La défense sonna faux, ou trop tard. <Who> baissa les yeux ; la salle n’écoutait déjà plus.']);
  B('pix.service.ok', ['« Vous n’aviez pas à faire ça. » <Who> serra la main de <nom>, un peu trop longtemps. « Je paierai ma dette. »']);
  B('pix.denoncer.ok', ['Le conseil écouta, nota, échangea des regards. <Who> pâlit en apprenant ce qui s’était dit à son sujet.']);
  B('pix.denoncer.ko', ['L’accusation s’effondra faute de preuves. Les regards, cette fois, pesèrent sur <nom>.']);
  B('pix.comploter.pc', ['« Les choses vont mal, vous le savez. Il faudrait que quelqu’un décide enfin de les changer. »']);
  B('pix.comploter.ok', ['<Who> resta silencieux longtemps, puis ferma la porte du pied. « Je vous écoute. Jusqu’au bout, et rien que pour ce soir. »']);
  B('pix.comploter.ko', ['<Who> se raidit. « Je n’ai rien entendu. Et je vous conseille de n’avoir rien dit. »']);
  B('pix.comploter.trahi', ['<Who> ne répondit pas. Mais le lendemain, les gardes avaient changé de ronde, et les regards dans la rue duraient une seconde de trop.']);
  const dch = (id, label, arg, hint, tags) => ({ id, label, a: { t: 'pix', arg }, hint, kind: 'dialogue', tags: tags || ['social'] });
  POL.polItems = function (S, n) {
    const pc = S.pc, v = pc.village, out = [], R = L.rel(S, 'pc', n.id), vac = S.pol[v] && S.pol[v].vac;
    if (n.village !== v || !n.reg) return out;
    const sway = !!(n.pow || n.chef || (n.rk || 0) >= 7);
    if (sway && R.fr >= 10 && (POL.pcEligible(S) || (vac && vac.pc))) out.push(dch('pi_sou', '🗳 Solliciter son soutien', 'soutien', 'Sa voix compte au conseil', ['social', 'audace']));
    if (n.rk != null && n.rk >= 0 && n.rk < (n.peak || 0) && n.age >= 14 && !n.sponsored && R.fr >= 10 && pc.rankIdx >= 5) out.push(dch('pi_rec', '📝 Recommander sa promotion', 'recommander', 'Il t’en devra une', ['honneur', 'devoir']));
    if (n.age >= 8 && n.age < 26 && (n.tal || 0) >= 1 && !n.mentor && pc.rankIdx >= 3 && R.fr >= 5) out.push(dch('pi_tut', '🎓 Le prendre sous son aile', 'tutorat', 'Un protégé fidèle', ['douceur', 'devoir']));
    if (R.fr >= -20) out.push(dch('pi_def', '🛡 Prendre sa défense en public', 'defendre', 'Lien +, réputation', ['honneur']));
    if (R.fr >= -5) out.push(dch('pi_srv', '🤲 Lui rendre un service (100 ryō)', 'service', 'Une dette de reconnaissance', ['social']));
    if (n.age >= 20) out.push(dch('pi_den', '📣 Le dénoncer devant le conseil', 'denoncer', 'Ruine son mérite, risqué', ['ruse', 'violence']));
    if (R.fr >= 25 && (sway || D.isMil(n)) && n.age >= 18 && !n.pow) out.push(dch('pi_cmp', '🌒 Sonder son goût du changement', 'comploter', 'Premier pas d’un coup d’État', ['audace', 'ruse']));
    return out;
  };
  POL.pixAct = function (S, n, id) {
    const pc = S.pc, v = pc.village, R = L.rel(S, 'pc', n.id), tier = L.tierOf(S, pc, n), c = N.ctx(S, n);
    const sc = L.compat(pc.traits, n.traits), roll = (dc) => E.rollCheck(S, 'charisme', dc - Math.floor(R.fr / 15) - sc);
    const pcLine = () => { const k = 'pix.' + id + '.pc'; if (A.banks[k]) E.push(S, 'pc', N.reg(S, n, A.say('#' + k + '#', A.ctx(S)))); };
    const tz = (kind) => N.says(S, n, A.say('#pix.' + id + '.' + kind + '#', c));
    n.lastI = abs(S); R.last = abs(S);
    const hrs = { soutien: 0.5, recommander: 1, tutorat: 1, defendre: 1, service: 2, denoncer: 1, comploter: 1 }[id] || 0.5; E.advance(S, hrs);
    if (id === 'soutien') { pcLine(); const r = roll(13 + ((n.pow === 'conseil') ? 2 : 0) - Math.floor((POL.merit(S, 'pc').total - 40) / 15)); if (r.ok) { n.pledge = 'pc'; L.gain(R, tier, 4, 0); E.narr(S, [tz('ok')], 'dial'); E.sys(S, '🗳 ' + n.nom + ' te soutient.'); } else { L.gain(R, tier, -1, 0); E.narr(S, [tz('ko')], 'dial'); } return; }
    if (id === 'recommander') { const r = roll(10); if (r.ok) { n.sponsored = 1; n.debt = 1; n.deeds = (n.deeds || 0) + 3; n.peak = Math.min(9, (n.peak || 5) + (A.chance(0.4) ? 1 : 0)); L.gain(R, tier, 7, 0); E.narr(S, [tz('ok')], 'dial'); E.sys(S, '📝 ' + n.nom + ' te doit une faveur.'); E.gainXp(S, 8); } else { E.narr(S, [tz('ko')], 'dial'); } return; }
    if (id === 'tutorat') { pcLine(); const r = roll(11); if (r.ok) { n.mentor = 'pc'; n.debt = 1; L.gain(R, tier, 8, 0); E.narr(S, [tz('ok')], 'dial'); E.sys(S, '🎓 ' + n.nom + ' est désormais ton protégé(e).'); E.gainXp(S, 10); } else E.narr(S, [tz('ko')], 'dial'); return; }
    if (id === 'defendre') { const r = roll(11); if (r.ok) { L.gain(R, tier, 8, 0); n.scandal = Math.max(0, (n.scandal || 0) - 4); pc.rep[v] = (pc.rep[v] || 0) + 1; E.narr(S, [tz('ok')], 'dial'); E.gainXp(S, 5); } else { L.gain(R, tier, 1, 0); pc.rep[v] = (pc.rep[v] || 0) - 1; E.narr(S, [tz('ko')], 'dial'); } return; }
    if (id === 'service') { if (pc.ryo < 100) { E.narr(S, ['Il te manque quelques ryō pour cela.']); return; } pc.ryo -= 100; n.debt = 1; L.gain(R, tier, 9, 0); E.narr(S, [tz('ok')], 'dial'); E.sys(S, '🤲 Une dette de reconnaissance.'); return; }
    if (id === 'denoncer') { const r = E.rollCheck(S, 'esprit', 13 + Math.floor((n.rk || 0) / 3)); if (r.ok) { n.scandal = (n.scandal || 0) + 8; R.fr = cl(R.fr - 25, -100, 100); n.grudge = abs(S) + 40; E.narr(S, [A.say('#pix.denoncer.ok#', c)]); E.sys(S, '📣 Son dossier est entaché.'); } else { pc.rep[v] = (pc.rep[v] || 0) - 3; R.fr = cl(R.fr - 12, -100, 100); E.narr(S, [A.say('#pix.denoncer.ko#', c)]); } return; }
    if (id === 'comploter') {
      pcLine(); const unr = (S.pol[v] && S.pol[v].unrest) || 20, r = roll(14 - Math.floor(unr / 12));
      if (r.ok && (R.fr >= 30)) { n.plot = 'pc'; L.gain(R, tier, 3, 0); E.narr(S, [tz('ok')], 'dial'); E.sys(S, '🌒 ' + n.nom + ' est prêt(e) à te suivre.'); }
      else if (!r.ok && A.chance(0.35)) { n.informed = 1; S.pol[v].legit = cl(S.pol[v].legit + 2, 0, 100); R.fr = cl(R.fr - 20, -100, 100); E.narr(S, [A.say('#pix.comploter.trahi#', c)]); E.sys(S, '⚠ Il pourrait parler.'); pc.rep[v] = (pc.rep[v] || 0) - 4; }
      else { R.fr = cl(R.fr - 3, -100, 100); E.narr(S, [tz('ko')], 'dial'); }
    }
  };
  /* Branchements : dialogue, actes, hub, gouvernement */
  const oldDC = E.dialogueChoices;
  E.dialogueChoices = function (S) {
    const n = S.npcs[S.scene.talk], sub = S.scene.sub; if (!n || !n.reg) return oldDC(S);
    if (sub === 'pol') { const Lc = POL.polItems(S, n); Lc.push({ id: 'tb', label: '↩ Autre chose', a: { t: 'topic', arg: 'back' }, hint: '', kind: 'dialogue', tags: [] }); return Lc; }
    const base = oldDC(S);
    if (!sub && n.met >= 1 && n.age >= 14 && n.village === S.pc.village && S.pc.age >= 14 && POL.polItems(S, n).length) { const cong = base.pop(); base.push({ id: 'd_pol', label: '🏛 Influence et politique…', a: { t: 'd_sub', arg: 'pol' }, hint: 'Soutiens, faveurs, complots', kind: 'dialogue', tags: ['social', 'ruse'] }); base.push(cong); }
    return base;
  };
  const oldAct = E.act;
  E.act = function (S, a) {
    if (a && (a.t === 'menu_pol' || a.t === 'pol_do' || a.t === 'pol_pick')) return POL.act(S, a);
    if (a && a.t === 'd_sub' && a.arg === 'pol') { S.scene.sub = 'pol'; return; }
    if (a && a.t === 'pix') { const n = S.npcs[S.scene.talk]; if (!n) return; S.scene.sub = null; return POL.pixAct(S, n, a.arg); }
    return oldAct(S, a);
  };
  const oldHub = E.hub;
  E.hub = function (S) {
    const Lh = oldHub(S); if (S.journey || S.mode !== 'free') return Lh;
    const P0 = E.here(S); if (!P0 || P0.type !== 'pouvoir' || !S.pol) return Lh;
    const it = { id: 'pol', label: '🏛 Pouvoir et politique…', a: { t: 'menu_pol' }, hint: 'Kage, conseil, mérite, complots', kind: 'people' };
    const i = Lh.findIndex((c) => c.a && (c.a.t === 'menu_move' || c.a.t === 'menu_time'));
    Lh.splice(i < 0 ? Lh.length : i, 0, it); return Lh;
  };
  if (W) {
    W.makeKage = function (S) { POL.install(S, S.pc.village, 'pc', 'investiture'); };
    const oldSA = W.statusAct;
    W.statusAct = function (S, arg) { if (arg === 'kage') { S.menu = null; return POL.menu(S); } return oldSA(S, arg); };
    const oldGov = W.govMenu;
    W.govMenu = function (S) { oldGov(S); if (S.menu && S.menu.items) { S.menu.items.push({ label: '🏛 Pouvoir : conseil, complots, successeur', t: 'menu_pol', hint: 'La gestion politique' }); } };
  }
  /* Le Kage meurt, le héros lui succède : la couronne change de main (si le régime le permet). */
  const oldSucceed = L.succeed;
  L.succeed = function (S, id) {
    const was = POL.pcIsKage(S), v = S.pc.village; const r = oldSucceed(S, id);
    if (r && was && S.pol) { const pol = S.pol[v]; pol.kage = null; pol.pcdyn = POL.reignOf(v) === 'heredite'; POL.vacancy(S, v, 'mort de ' + V(v).kage.toLowerCase()); }
    return r;
  };
})();
