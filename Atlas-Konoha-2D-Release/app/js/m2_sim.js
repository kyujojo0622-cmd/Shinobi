/* m2_sim.js — Un monde qui vit sans toi : clans qui s’allient, se vexent et conspirent ; carrières, postes à pourvoir, successions ;
   des PNJ qui viennent vers toi (flirt, invitations, défis, services) ; recensement des villages (naissances, décès, mariages). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, D = A.G, EV = A.EV, POL = A.POL;
  const M2 = (A.M2 = A.M2 || {});
  const SIM = (M2.sim = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const V = (v) => A.VILLAGES[v];
  const rnd = (a, b) => a + A.rng() * (b - a);
  const MIL = (n) => n && (n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur');
  const cname = (c) => (A.CLANS[c] || { nom: c }).nom;
  const nm = (n) => (n ? n.full || n.nom : 'quelqu’un');

  SIM.st = function (S) {
    const m = M2.st(S);
    if (!m.sim) m.sim = { clans: {}, rel: {}, known: {}, cnt: { y: -1, cur: {}, prev: {} }, cap: {}, live: 0, apprDay: 0, apprN: 0, hist: [] };
    return m.sim;
  };
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  SIM.rel = (S, a, b) => (SIM.st(S).rel[key(a, b)] || 0);
  SIM.allies = (S, c) => Object.keys(A.CLANS).filter((x) => x !== c && x !== 'aucun' && SIM.rel(S, c, x) >= 55);
  SIM.rivals = (S, c) => Object.keys(A.CLANS).filter((x) => x !== c && x !== 'aucun' && SIM.rel(S, c, x) <= -45);
  SIM.bond = function (S, a, b, d, why) {
    if (!a || !b || a === b || a === 'aucun' || b === 'aucun') return;
    const sim = SIM.st(S), k = key(a, b), was = sim.rel[k] || 0; sim.rel[k] = cl(was + d, -100, 100);
    if (was < 55 && sim.rel[k] >= 55) M2.news(S, ((A.VILLAGE_IDS.find((v) => (V(v).clans || []).indexOf(a) >= 0)) || S.pc.village), 'Les clans ' + cname(a) + ' et ' + cname(b) + ' scellent une alliance' + (why ? ' (' + why + ')' : '') + '.', 'clan');
    if (was > -45 && sim.rel[k] <= -45) M2.news(S, ((A.VILLAGE_IDS.find((v) => (V(v).clans || []).indexOf(a) >= 0)) || S.pc.village), 'Entre les clans ' + cname(a) + ' et ' + cname(b) + ', la rancune est devenue rivalité' + (why ? ' (' + why + ')' : '') + '.', 'clan');
  };
  /** Un affront ou un bienfait fait au clan tout entier. */
  SIM.hit = function (S, clan, d) { if (!clan || clan === 'aucun') return; const k = SIM.st(S).clans[clan]; if (k) k.loy = cl(k.loy + d, 0, 100); };

  /* ---------- Initialisation ---------- */
  SIM.init = function (S) {
    const sim = SIM.st(S); if (sim.live) return; if (!S.dg) return;
    A.VILLAGE_IDS.forEach((v) => {
      const roles = {};
      M2.reg(S, v).forEach((n) => { if (n.clan && n.clan !== 'aucun') sim.clans[n.clan] = sim.clans[n.clan] || { loy: A.int(58, 80), pst: 0, dead: 0, gift: 0, v }; roles[n.role] = (roles[n.role] || 0) + 1; });
      sim.cap[v] = { instructeur: roles.instructeur || 0, garde: roles.garde || 0, marchand: roles.marchand || 0, artisan: roles.artisan || 0, medecin: roles.medecin || 0, moine: roles.moine || 0, informateur: roles.informateur || 0 };
      // alliances et rancunes de voisinage
      const cs = (V(v).clans || []).filter((c) => sim.clans[c]);
      cs.forEach((a) => cs.forEach((b) => { if (a < b) sim.rel[key(a, b)] = A.int(-12, 32); }));
    });
    // quelques alliances anciennes et rivalités héritées
    [['nara', 'yamanaka', 70], ['yamanaka', 'akimichi', 70], ['nara', 'akimichi', 65], ['uchiha', 'senju', -55], ['hyuga', 'uchiha', -20], ['hozuki', 'hoshigaki', 20]].forEach((r) => { if (sim.clans[r[0]] && sim.clans[r[1]]) sim.rel[key(r[0], r[1])] = r[2]; });
    sim.live = 1;
  };

  /* ---------- Compteurs et recensement ---------- */
  const cnt = function (S, v, k) {
    const sim = SIM.st(S); if (!sim.live || !v) return;
    const y = Math.floor(abs(S) / 360); if (sim.cnt.y !== y) { sim.cnt.prev = sim.cnt.cur; sim.cnt.cur = {}; sim.cnt.y = y; }
    const c = (sim.cnt.cur[v] = sim.cnt.cur[v] || { b: 0, d: 0, m: 0 }); c[k]++;
  };
  const wrap = (obj, name, fn) => { const old = obj[name]; if (typeof old !== 'function') return; obj[name] = function () { const r = old.apply(this, arguments); try { fn.call(this, r, arguments); } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.sim ' + name, e); } return r; }; };
  wrap(L, 'die', function (r, a) {
    const S = a[0], n = a[1], cause = String(a[2] || ''); if (!n) return; cnt(S, n.village, 'd');
    if (n.clan && n.clan !== 'aucun') {
      const k = SIM.st(S).clans[n.clan];
      if (k && /front|bataille|guerre/.test(cause)) { k.dead = (k.dead || 0) + 1; SIM.hit(S, n.clan, -1); }
      if (/trahison|exécuté/.test(cause)) SIM.hit(S, n.clan, -8);
    }
    if (n.chef) { n.chef = 0; SIM.ensureHeads(S); }
  });
  if (D) wrap(D, 'onBirth', function (r, a) { const S = a[0], kid = a[1]; if (kid && kid.village) cnt(S, kid.village, 'b'); });
  const wed = function (r, a) { const S = a[0], x = a[1], y = a[2]; if (!x || !y) return; cnt(S, x.village, 'm'); if (x.clan && y.clan && x.clan !== y.clan && x.clan !== 'aucun' && y.clan !== 'aucun') SIM.bond(S, x.clan, y.clan, 6, 'un mariage'); };
  wrap(L, 'marry', wed); if (D) wrap(D, 'wed', function (r, a) { if (SIM.st(a[0]).live) wed(r, a); });
  SIM.census = function (S) {
    const sim = SIM.st(S), out = [];
    A.VILLAGE_IDS.forEach((v) => { const p = (sim.cnt.prev || {})[v] || { b: 0, d: 0, m: 0 }, c = (sim.cnt.cur || {})[v] || { b: 0, d: 0, m: 0 }, pop = M2.reg(S, v).length; out.push({ v, pop, b: p.b + c.b, d: p.d + c.d, m: p.m + c.m }); });
    return out;
  };

  /* ---------- Chefs de clan et successions ---------- */
  SIM.ensureHeads = function (S) {
    const sim = SIM.st(S);
    Object.keys(sim.clans).forEach((c) => {
      const v = sim.clans[c].v, mem = M2.reg(S, v).filter((n) => n.clan === c && n.alive !== false && n.age >= 22);
      if (!mem.length || mem.some((n) => n.chef)) return;
      const pick = mem.sort((a, b) => ((b.rk || 0) * 2 + (b.tal || 0) * 2 + Math.min(b.age, 55) / 8) - ((a.rk || 0) * 2 + (a.tal || 0) * 2 + Math.min(a.age, 55) / 8))[0];
      if (pick) { pick.chef = 1; pick.titre = 'chef du clan'; M2.news(S, v, nm(pick) + ' devient chef du clan ' + cname(c) + '.', 'clan'); }
    });
  };

  /* ---------- Clans : loyauté, mécontentement, complots, exil ---------- */
  SIM.migrate = function (S, n, to) {
    const from = n.village, ros = S.life.rosters[from]; if (ros) { const i = ros.indexOf(n.id); if (i >= 0) ros.splice(i, 1); }
    (S.life.rosters[to] = S.life.rosters[to] || []).push(n.id); n.village = to;
    if (n.res) { n.res.home = L.homeFor(to, n.clan !== 'aucun' ? n.clan : 'aucun'); n.res.work = L.PT(to, L.ROLE_TYPE[n.role] || 'marche'); n.res.leisure = [L.PT(to, 'marche'), L.PT(to, 'terrain'), L.PT(to, 'temple')]; }
    n.moved = abs(S);
  };
  SIM.exodus = function (S, v, c, mem) {
    const to = A.VILLAGE_IDS.filter((x) => x !== v).sort((a, b) => A.dist(v, a) - A.dist(v, b))[A.int(0, 2)];
    const move = mem.filter((n) => !n.fixed && !n.spouseOfPC && n.alive !== false);
    move.forEach((n) => SIM.migrate(S, n, to));
    const it = M2.st(S).art.items; if (it && it['cl_' + c]) it['cl_' + c].v = to;
    SIM.st(S).clans[c].v = to; SIM.st(S).clans[c].loy = 55; SIM.st(S).clans[c].pst = 0;
    M2.news(S, v, 'Le clan ' + cname(c) + ' a quitté ' + V(v).court + ' pour ' + V(to).court + ' : ' + move.length + ' personnes, leurs biens, leurs rancunes.', 'clan');
    M2.news(S, to, 'Le clan ' + cname(c) + ' s’installe à ' + V(to).court + ' : ' + move.length + ' personnes.', 'clan');
    if (S.pc.village === v) E.sys(S, '🏯 Le clan ' + cname(c) + ' a quitté le village. Le village est plus faible, et ceux qui restent le savent.');
    if (M2.warSt) { const w = M2.warSt(S); w.boost[to] = (w.boost[to] || 0) + 1.5; }
  };
  SIM.clanMonth = function (S) {
    const sim = SIM.st(S); POL.ensure(S);
    A.VILLAGE_IDS.forEach((v) => {
      const pol = S.pol[v], by = {};
      M2.reg(S, v).forEach((n) => { if (n.clan && n.clan !== 'aucun' && A.CLANS[n.clan]) (by[n.clan] = by[n.clan] || []).push(n); });
      let unhappy = 0;
      Object.keys(by).forEach((c) => {
        const mem = by[c]; if (mem.length < 3) return;
        const k = (sim.clans[c] = sim.clans[c] || { loy: 62, pst: 0, dead: 0, gift: 0, v }); k.v = v;
        const seat = (pol.council || []).some((id) => S.npcs[id] && S.npcs[id].clan === c), head = mem.find((n) => n.chef), war = M2.activeWars ? M2.activeWars(S, v).length : 0;
        const tgt = 62 + (seat ? 9 : 0) + (head ? 0 : -8) - Math.min(26, (k.dead || 0) * 1.9) - (war ? 4 : 0) + (k.gift || 0) - (pol.legit < 40 ? 6 : 0);
        k.loy = cl(k.loy + (tgt - k.loy) * 0.12 + rnd(-2.2, 2.2), 0, 100); k.dead = Math.max(0, (k.dead || 0) * 0.92); k.gift = (k.gift || 0) * 0.85;
        if (SIM.allies(S, c).some((a) => sim.clans[a] && sim.clans[a].v === v && sim.clans[a].loy < 30)) k.loy = Math.max(0, k.loy - 1.2); // la solidarité
        if (k.loy < 35) { unhappy++; if (A.chance(0.55)) k.pst = Math.min(3, k.pst + 1); } else if (k.loy > 48) k.pst = Math.max(0, k.pst - 1);
        if (k.pst === 0) { k.r1 = 0; k.plotSeed = 0; }
        if (k.pst >= 1 && !k.r1) { k.r1 = 1; M2.news(S, v, 'On dit que chez les ' + cname(c) + ', on parle de moins en moins du village et de plus en plus de dignité.', 'rumeur'); }
        if (k.pst >= 2 && !pol.plot && !k.plotSeed) {
          const ids = mem.filter((n) => MIL(n) && (n.rk || 0) >= 3).map((n) => n.id), ld = mem.filter((n) => MIL(n) && (n.rk || 0) >= 4).sort((a, b) => (has(b.traits, 'ambitieux') - has(a.traits, 'ambitieux')) || (b.rk - a.rk))[0];
          if (ld && ids.length >= 3) { pol.plot = { leader: ld.id, since: abs(S), ids, rumored: 0, due: abs(S) + A.int(50, 110), clan: c }; k.plotSeed = 1; M2.news(S, v, 'Des réunions de nuit, des visages qu’on ne voit plus qu’entre eux : quelque chose se prépare chez les ' + cname(c) + '.', 'rumeur'); }
        }
        if (k.pst >= 3 && k.loy < 26 && A.chance(0.3) && !(S.pc.clan === c && S.pc.village === v)) {
          if (!pol.plot && A.chance(0.5)) SIM.exodus(S, v, c, mem);
          else if (M2.activeWars && M2.activeWars(S, v).length && A.chance(0.4)) { // des siens passent à l’ennemi
            const foe = M2.enemyOf(S, v), spies = mem.filter((n) => MIL(n) && !n.fixed && n.age < 50).slice(0, 3);
            spies.forEach((n) => SIM.migrate(S, n, foe)); if (spies.length) { M2.news(S, v, 'Trahison : ' + spies.length + ' shinobi du clan ' + cname(c) + ' ont rejoint ' + V(foe).court + '.', 'guerre'); k.loy = 45; k.pst = 1; }
          }
        }
      });
      if (unhappy) pol.unrest = cl(pol.unrest + unhappy * 2.5, 0, 100);
    });
  };
  SIM.clanList = function (S, v) {
    const sim = SIM.st(S), by = {}; M2.reg(S, v).forEach((n) => { if (n.clan && n.clan !== 'aucun') (by[n.clan] = by[n.clan] || []).push(n); });
    return Object.keys(by).filter((c) => by[c].length >= 3).map((c) => ({ c, nom: cname(c), n: by[c].length, head: by[c].find((x) => x.chef), k: sim.clans[c] || { loy: 60, pst: 0 }, known: sim.known[c] || 0, allies: SIM.allies(S, c), rivals: SIM.rivals(S, c) })).sort((a, b) => a.k.loy - b.k.loy);
  };
  const tier = (loy) => (loy >= 70 ? 'dévoué' : loy >= 52 ? 'loyal' : loy >= 36 ? 'tiède' : loy >= 22 ? 'amer' : 'prêt à rompre');

  /* ---------- Actions du héros auprès des clans ---------- */
  SIM.clanAct = function (S, arg) {
    const [c, a] = String(arg).split(':'), sim = SIM.st(S), k = sim.clans[c], pc = S.pc, v = pc.village, pol = S.pol[v]; if (!k) return;
    S.menu = null; E.advance(S, 1.5);
    if (a === 'ecouter') { const r = E.rollCheck(S, 'perception', 11); if (r.ok) { sim.known[c] = abs(S); E.narr(S, ['Un cousin, un colporteur, une servante : à force d’écouter, tu sais où en est le clan ' + cname(c) + ' : ' + tier(k.loy) + (k.pst >= 2 && pol.plot && pol.plot.clan === c ? ', et il y a des réunions qui ne sont pas innocentes.' : '.')]); } else E.narr(S, ['On te répondit par des sourires polis : les gens du clan ' + cname(c) + ' ne parlent pas aux curieux.']); return; }
    if (a === 'geste') { if (pc.ryo < 400) return E.sys(S, 'Un geste digne coûte au moins 400 ryō.'); pc.ryo -= 400; k.gift = (k.gift || 0) + 10; k.loy = cl(k.loy + 6, 0, 100); M2.reg(S, v).filter((n) => n.clan === c).slice(0, 12).forEach((n) => { n.disp = cl((n.disp || 0) + 3, -100, 100); }); E.narr(S, ['Tu fis porter au chef du clan ' + cname(c) + ' un présent assorti d’un mot respectueux. On te remercia avec une retenue qui valait un compliment.']); E.sys(S, '🎁 Loyauté du clan ' + cname(c) + ' en hausse (−400 ryō).'); return; }
    if (a === 'plaider') { if (pc.rankIdx < 3) return E.sys(S, 'À ton grade, on ne t’écoute pas sur ces questions.'); const r = E.rollCheck(S, 'charisme', 10 + Math.floor(pc.rankIdx / 2)); if (r.ok) { k.loy = cl(k.loy + 7, 0, 100); pol.legit = cl(pol.legit + 1, 0, 100); E.narr(S, ['Tu plaidas la cause du clan ' + cname(c) + ' devant ceux qui comptent. On t’écouta jusqu’au bout, et quelque chose fut promis.']); E.sys(S, '🤝 Le clan ' + cname(c) + ' se sent entendu.'); } else { pc.stress = cl((pc.stress || 0) + 4, 0, 100); E.narr(S, ['On te répondit que ce n’était pas ton affaire. Peut-être que ça ne l’était pas.']); } return; }
    if (a === 'denoncer') { if (!(pol.plot && pol.plot.clan === c)) return E.sys(S, 'Tu n’as rien de précis à dénoncer.'); const ld = S.npcs[pol.plot.leader]; (pol.plot.ids || []).forEach((i) => { const n = S.npcs[i]; if (n) { n.scandal = (n.scandal || 0) + 5; n.disp = cl((n.disp || 0) - 12, -100, 100); } }); if (ld) { ld.exil = 1; ld.pow = null; } pol.plot = null; pol.unrest = cl(pol.unrest - 8, 0, 100); k.loy = cl(k.loy - 12, 0, 100); k.pst = 1; pc.rep = pc.rep || {}; pc.rep[v] = (pc.rep[v] || 0) + 3; E.narr(S, ['Tu portas ce que tu savais au chef du village. Le complot s’effondra en une nuit ; le clan ' + cname(c) + ' n’oubliera pas qui a parlé.']); E.sys(S, '🕵 Complot dénoncé : réputation +3, mais le clan te hait.'); return; }
  };
  SIM.clanMenu = function (S) {
    const v = S.pc.village, items = [];
    SIM.clanList(S, v).slice(0, 9).forEach((x) => { const known = x.known || S.pc.clan === x.c; items.push({ label: x.nom + ' — ' + (known ? tier(x.k.loy) : 'humeur inconnue'), t: 'm2_clan_pick', arg: x.c, hint: x.n + ' membres' + (x.head ? ' · chef : ' + nm(x.head) : '') }); });
    S.menu = { title: 'Clans de ' + V(v).court + ' : écouter, apaiser, plaider', items: items.length ? items : [{ label: 'Aucun clan notable ici', t: 'back' }] };
  };
  SIM.clanPick = function (S, c) {
    const k = SIM.st(S).clans[c] || {}, pol = S.pol[S.pc.village], plot = pol.plot && pol.plot.clan === c && (SIM.st(S).known[c] || S.pc.clan === c);
    S.menu = { title: 'Clan ' + cname(c), items: [
      { label: '👂 Écouter les rumeurs (1 h 30)', t: 'm2_clan_act', arg: c + ':ecouter', hint: 'Perception : savoir où en est le clan' },
      { label: '🎁 Faire un geste (400 ryō)', t: 'm2_clan_act', arg: c + ':geste', hint: 'Un présent respectueux : loyauté +6' },
      { label: '🤝 Plaider leur cause auprès des autorités', t: 'm2_clan_act', arg: c + ':plaider', hint: 'Charisme · grade Chûnin' }
    ].concat(plot ? [{ label: '🕵 Dénoncer le complot', t: 'm2_clan_act', arg: c + ':denoncer', hint: 'Étouffe l’affaire, mais le clan te haïra' }] : []) };
  };

  /* ---------- Carrières, postes à pourvoir ---------- */
  SIM.takeJob = function (S, n, role, why) {
    n.role = role; n.job = role; if (n.res) n.res.work = L.PT(n.village, L.ROLE_TYPE[role] || 'marche');
    if (role === 'instructeur') n.titre = n.titre || 'instructeur';
    M2.news(S, n.village, nm(n) + ' ' + why + '.', 'carriere');
  };
  SIM.jobsMonth = function (S) {
    const sim = SIM.st(S);
    A.VILLAGE_IDS.forEach((v) => {
      const reg = M2.reg(S, v), cap = sim.cap[v] || {}, have = {}; reg.forEach((n) => { have[n.role] = (have[n.role] || 0) + 1; });
      const free = (n) => !n.fixed && !n.pow && !n.chef && !n.jin && !(n.uq && n.uq.length) && !(n.art || []).length && !n.nuke;
      // instructeurs : des ninja confirmés prennent la craie
      if ((have.instructeur || 0) < Math.ceil((cap.instructeur || 0) * 0.85)) { const c = reg.filter((n) => n.role === 'ninja' && free(n) && (n.rk || 0) >= 4 && n.age >= 26 && n.age <= 50).sort((a, b) => (b.tal || 0) - (a.tal || 0))[0]; if (c) SIM.takeJob(S, c, 'instructeur', 'prend un poste d’instructeur à l’Académie'); }
      // gardes
      if ((have.garde || 0) < Math.ceil((cap.garde || 0) * 0.85)) { const c = reg.filter((n) => n.role === 'ninja' && free(n) && (n.rk || 0) <= 3 && (n.rk || 0) >= 1 && n.age >= 20 && n.age <= 48 && (n.tal || 0) <= 2).sort(() => A.rng() - 0.5)[0]; if (c) SIM.takeJob(S, c, 'garde', 'rejoint la garde du village'); }
      // métiers civils : un ninja sans éclat ou un voyageur s’installe
      ['marchand', 'artisan', 'medecin', 'moine', 'informateur'].forEach((role) => {
        if ((have[role] || 0) < Math.ceil((cap[role] || 0) * 0.8)) {
          const c = reg.filter((n) => free(n) && n.age >= 22 && n.age <= 48 && (n.role === 'voyageur' || n.role === 'informateur' || (n.role === 'ninja' && (n.rk || 0) <= 2 && (n.tal || 0) <= 1))).sort(() => A.rng() - 0.5)[0];
          if (c) SIM.takeJob(S, c, role, role === 'marchand' ? 'ouvre un étal au marché' : role === 'artisan' ? 'reprend un atelier' : role === 'medecin' ? 'ouvre un cabinet' : role === 'moine' ? 'entre au temple' : 'se met à écouter pour qui paie');
        }
      });
      // promotions au mérite : la guerre accélère les carrières
      reg.forEach((n) => { if (n.role === 'ninja' && free(n) && (n.rk || 0) < 8 && (n.glory || 0) >= 6 + (n.rk || 0) * 2.5) { n.glory -= 4 + (n.rk || 0); n.rk = (n.rk || 0) + 1; if (n.rk >= 5) M2.news(S, v, nm(n) + ' est promu' + (n.sex === 'f' ? 'e' : '') + ' ' + A.GRADES[Math.min(9, n.rk)].nom + ' pour ses faits d’armes.', 'carriere'); } });
    });
    SIM.ensureHeads(S);
  };
  /* ---------- Des PNJ qui viennent vers toi ---------- */
  const apprKind = function (S, n) {
    const pc = S.pc; if (n.fixed === 'family' || n.alive === false) return null;
    S.flags.m2apAttr = 0;
    if (!(n.met > 0)) { // un inconnu de ton âge ou de ton quartier fait le premier pas
      if (n.apprD && abs(S) - n.apprD < 20) return null;
      if (!(n.reg && n.age >= 8 && pc.age >= 8 && !n.pow && Math.abs((n.age || 0) - pc.age) <= 9)) return null;
      const x0 = L.cx ? L.cx(S, n) : null, att0 = pc.age >= 16 && n.age >= 16 && x0 && x0.tier !== 'incompatible' && !n.rej && !(n.mate && n.mate !== 'pc') && L.romAttr && L.romAttr(n, pc);
      if (att0 && A.chance(0.1)) { S.flags.m2apAttr = 1; return 'meet'; }
      return A.chance(0.05) ? 'meet' : null;
    }
    const x = L.cx ? L.cx(S, n) : null, day = abs(S); if (n.apprD && day - n.apprD < 6) return null;
    if (pc.age >= 18 && n.age >= 18 && x && x.tier !== 'incompatible' && !n.rej && !(n.mate && n.mate !== 'pc') && !(S.w && S.w.spouse) && n.disp >= 0 && L.romAttr && L.romAttr(n, pc) && A.chance(0.15 + Math.min(0.1, (x.R.rom || 0) / 500))) return 'flirt';
    if (n.disp >= 25 && A.chance(0.09)) return 'invite';
    if (n.disp <= -22 && MIL(n) && pc.rankIdx >= 1 && n.age >= 14 && A.chance(0.1)) return 'defi';
    if (n.disp >= -5 && A.chance(0.035)) return 'service';
    return null;
  };
  SIM.approach = function (S) {
    const sim = SIM.st(S), day = abs(S); if (!sim.live || S.pc.age < 8) return false;
    if (sim.apprDay !== day) { sim.apprDay = day; sim.apprN = 0; } if (sim.apprN >= 2) return false;
    const ppl = (S.scene.npcs || []).map((i) => S.npcs[i]).filter(Boolean).sort(() => A.rng() - 0.5);
    for (const n of ppl) { const k = apprKind(S, n); if (k) { n.apprD = day; sim.apprN++; S.flags.m2apNpc = n.id; EV.start(S, 'm2_ap_' + k); return true; } }
    return false;
  };
  const setup = (S) => ({ npc: S.npcs[S.flags.m2apNpc] });
  const he = (n) => (n.sex === 'f' ? 'elle' : 'il'), Q = (n, t) => nm(n) + ' ' + t;
  EV.add({ id: 'm2_ap_flirt', trig: [], setup, text: (S) => { const n = S.npcs[S.flags.m2apNpc]; return [nm(n) + ' t’attendait, ou faisait semblant. ' + (n.sex === 'f' ? 'Elle' : 'Il') + ' vint à ta rencontre avec cet air de n’y avoir pas pensé.', A.pick(['« Tu passes toujours quand je ne m’y attends pas. Ça devient suspect. »', '« J’aimerais savoir ce que tu penses vraiment de moi. »', '« Tu as un moment ? Juste pour parler. Enfin… pour commencer. »'])]; },
    ch: (S) => [
      { l: 'Répondre avec chaleur', st: 'charisme', dc: 9, win: { t: ['Tu souris, et tu le laissas voir. Le moment tint, un peu plus longtemps que prévu.'], fx: { stress: -4, flag: { m2ap_disp: 6, m2ap_rom: 9 } } }, fail: { t: ['Tu cherchas tes mots, tu les trouvas trop tard. Le silence fut moins gênant qu’il aurait pu l’être.'], fx: { flag: { m2ap_disp: 2, m2ap_rom: 3 } } } },
      { l: 'Rester aimable, garder tes distances', win: { t: ['Tu fus poli, chaleureux, et clair sur rien. Ça suffit à éviter le pire.'], fx: { flag: { m2ap_disp: 1, m2ap_rom: -3 } } } },
      { l: 'Dire clairement que ce n’est pas possible', win: { t: ['Tu le dis avec douceur. Ça n’empêcha pas la déception, mais ça évita l’ambiguïté.'], fx: { flag: { m2ap_disp: -2, m2ap_rom: -100, m2ap_rej: 1 } } } }
    ] });
  EV.add({ id: 'm2_ap_meet', trig: [], setup, text: (S) => { const n = S.npcs[S.flags.m2apNpc]; return [(n.sex === 'f' ? 'Une' : 'Un') + ' ' + (n.age < 14 ? 'jeune' : 'habitant') + ' du village que tu n’avais jamais abordé' + (n.sex === 'f' ? 'e' : '') + ' vint se poster à côté de toi, comme par hasard.', '« On ne s’est jamais parlé, je crois. Moi, c’est ' + n.nom + '. ' + A.pick(['Je te vois souvent passer.', 'Tout le monde dit que tu es quelqu’un de bien, ou de bizarre.', 'J’en avais assez de faire semblant de ne pas te voir.']) + ' »']; },
    ch: () => [
      { l: 'Répondre avec le sourire', win: { t: ['Vous avez parlé un moment, de rien et de tout. Un nom de plus, et un visage derrière.'], fx: { stress: -2, flag: { m2ap_disp: 8, m2ap_know: 1 } } } },
      { l: 'Lui rendre son sourire', cond: (S) => !!S.flags.m2apAttr, win: { t: ['Tu ne cherchas pas à cacher que ça te faisait plaisir. L’autre eut l’air soulagé, et content de l’être.'], fx: { stress: -3, flag: { m2ap_disp: 8, m2ap_rom: 8, m2ap_know: 1 } } } },
      { l: 'Répondre poliment, sans plus', win: { t: ['Tu donnas ton nom, l’autre le sien. C’est un début, ou une formalité.'], fx: { flag: { m2ap_disp: 2, m2ap_know: 1 } } } },
      { l: 'Te montrer froid', win: { t: ['Tu fus sec. L’autre haussa les épaules et s’éloigna, mais retint ton visage.'], fx: { flag: { m2ap_disp: -3, m2ap_know: 1 } } } }
    ] });
  EV.add({ id: 'm2_ap_invite', trig: [], setup, text: (S) => { const n = S.npcs[S.flags.m2apNpc]; return [nm(n) + ' te fit signe de loin, puis s’approcha :', A.pick(['« Je vais manger un morceau, tu viens ? »', '« On va faire un tour au terrain, si tu veux. Ça fait longtemps. »', '« J’ai une heure. Autant la passer avec quelqu’un qui sait écouter. »'])]; },
    ch: () => [
      { l: 'Accepter (2 h)', win: { t: ['Vous avez parlé de tout et de rien, ce qui est la meilleure façon de parler de l’essentiel.'], time: 2, fx: { stress: -6, fat: -3, flag: { m2ap_disp: 6, m2ap_rom: 2 } } } },
      { l: 'Décliner poliment', win: { t: ['« Une autre fois », dis-tu. « Une autre fois », répond l’autre, sans trop y croire.'], fx: { flag: { m2ap_disp: -1 } } } }
    ] });
  EV.add({ id: 'm2_ap_defi', trig: [], setup, text: (S) => { const n = S.npcs[S.flags.m2apNpc]; return [nm(n) + ' se planta devant toi, les bras croisés. Ça faisait un moment que vous ne vous aimiez pas.', '« On règle ça au terrain ? Pour de faux. Pour voir. »']; },
    ch: () => [
      { l: 'Relever le défi (combat d’entraînement)', win: { t: ['Vous êtes allés au terrain sans un mot de plus.'], combat: { useNpc: true, spar: true, onWin: { t: 'Tu l’avais battu. Il serra la main que tu lui tendais, ce qui le fit sans doute souffrir plus que la défaite.', fx: { xp: 8, flag: { m2ap_disp: 6 } } }, onLose: { t: 'Il avait gagné, et il eut la décence de ne pas le dire.', fx: { xp: 5, flag: { m2ap_disp: 4 } } } } } },
      { l: 'Désamorcer d’un mot', st: 'charisme', dc: 11, win: { t: ['Tu fis rire quelqu’un qui avait envie de te frapper. C’est un petit exploit.'], fx: { flag: { m2ap_disp: 5 } } }, fail: { t: ['Ça tomba à plat. Il s’éloigna en haussant les épaules.'], fx: { flag: { m2ap_disp: -2 } } } },
      { l: 'Ignorer', win: { t: ['Tu passas ton chemin. On t’observa le faire, ce qui comptait aussi.'], fx: { flag: { m2ap_disp: -4 } } } }
    ] });
  EV.add({ id: 'm2_ap_service', trig: [], setup, text: (S) => { const n = S.npcs[S.flags.m2apNpc]; return [nm(n) + ' hésita avant de t’aborder, ce qui en disait long.', A.pick(['« Je n’aime pas demander. Mais je ne vois personne d’autre. Tu pourrais m’aider à porter ça jusqu’à chez moi ? »', '« J’ai besoin d’un avis, un vrai. Pas de ceux qui font plaisir. »', '« Si quelqu’un pose des questions sur moi, tu ne m’as pas vu ici. D’accord ? »'])]; },
    ch: () => [
      { l: 'Aider (1 h)', win: { t: ['Ça ne coûta qu’une heure. Ça compta plus que ça n’en avait l’air.'], time: 1, fx: { fat: 3, flag: { m2ap_disp: 8 } } } },
      { l: 'Refuser', win: { t: ['« Pas maintenant », dis-tu. L’autre hocha la tête, comme quelqu’un qui s’y attendait.'], fx: { flag: { m2ap_disp: -3 } } } }
    ] });
  // effets des approches sur la personne approchée
  const oldAfter = E.afterAction;
  E.afterAction = function (S) {
    const r = oldAfter.apply(this, arguments);
    try {
      const f = S.flags;
      if (f.m2ap_disp || f.m2ap_rom || f.m2ap_rej || f.m2ap_know) {
        const n = S.npcs[f.m2apNpc];
        if (n && f.m2ap_know) { n.met = Math.max(n.met || 0, 1); n.known = 1; }
        if (n) { n.disp = cl((n.disp || 0) + (f.m2ap_disp || 0), -100, 100); if (f.m2ap_rej) n.rej = 1; else if (f.m2ap_rom && L.cx) { const x = L.cx(S, n); if (f.m2ap_rom > 0) { L.gain(x.R, x.tier, 0, f.m2ap_rom); if (!n.rs && x.R.rom >= 12) n.rs = 'flirt'; } else x.R.rom = Math.max(0, (x.R.rom || 0) + f.m2ap_rom); } }
        f.m2ap_disp = 0; f.m2ap_rom = 0; f.m2ap_rej = 0; f.m2ap_know = 0;
      }
      // une approche par scène, une fois la scène posée
      if (S.mode === 'free' && !S.menu && !S.journey && S.scene && !S.scene.apprChecked && S.world.hour >= 6 && S.world.hour < 23) { S.scene.apprChecked = 1; SIM.approach(S); }
    } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.sim.after', e); }
    return r;
  };
  const oldPop = E.populate;
  E.populate = function (S) { const r = oldPop.apply(this, arguments); if (S.scene) S.scene.apprChecked = 0; return r; };

  // les affronts du héros retombent sur le clan
  const oldAct = E.act;
  E.act = function (S, a) {
    if (a && a.t === 'm2_clan_menu') return SIM.clanMenu(S);
    if (a && a.t === 'm2_clan_pick') return SIM.clanPick(S, a.arg);
    if (a && a.t === 'm2_clan_act') return SIM.clanAct(S, a.arg);
    if (a && a.t === 'ix' && (a.arg === 'humilier' || a.arg === 'rumeur') && S.scene && S.scene.talk) { const n = S.npcs[S.scene.talk]; if (n && n.clan && n.clan !== 'aucun') SIM.hit(S, n.clan, -2.5); }
    return oldAct.apply(this, arguments);
  };

  /* ---------- Panneaux ---------- */
  M2.clanPanel = function (S, h, bar, li, direct) {
    const v = S.pc.village, sim = SIM.st(S), list = SIM.clanList(S, v), pol = S.pol[v], free = S.mode === 'free' && !S.menu && !S.journey;
    const rows = list.map((x) => {
      const known = x.known || S.pc.clan === x.c, k = x.k;
      return h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, x.nom), h('span', { class: 'tag' }, x.n + ' membres'), known ? h('span', { class: 'tag' }, tier(k.loy)) : h('span', { class: 'tag mute' }, 'humeur inconnue')),
        h('div', { class: 'd' }, (x.head ? 'Chef : ' + nm(x.head) + '. ' : 'Pas de chef reconnu. ') + (x.allies.length ? 'Alliés : ' + x.allies.slice(0, 3).map(cname).join(', ') + '. ' : '') + (x.rivals.length ? 'Rivaux : ' + x.rivals.slice(0, 3).map(cname).join(', ') + '.' : '')),
        known ? bar('', k.loy, 100) : null,
        known && pol.plot && pol.plot.clan === x.c ? h('div', { class: 'd warn' }, '⚠ Un complot couve dans ce clan.') : null);
    });
    const cs = SIM.census(S).map((c) => li(V(c.v).court + (c.v === S.pc.village ? ' (toi)' : ''), c.pop + ' habitants · ' + c.b + ' naissances · ' + c.d + ' décès · ' + c.m + ' mariages (2 ans)'));
    return h('div', null, h('h3', null, 'Clans de ' + V(v).court), h('p', { class: 'mute' }, 'Les clans s’allient par les mariages, se vexent, se serrent les coudes, et conspirent quand on les traite mal. Sans toi, le monde continue.'),
      h('button', { class: 'btn sm', disabled: !free, onclick: () => direct({ t: 'm2_clan_menu' }) }, '🏯 Écouter, apaiser, plaider…'), rows.length ? rows : h('p', { class: 'mute' }, 'Aucun clan notable ici.'),
      h('h3', null, 'Recensement'), cs, h('h3', null, 'Dernières nouvelles'), (S.life && S.life.news ? S.life.news.slice(0, 10) : []).map((n) => li(V(n.v) ? V(n.v).court + ' · jour ' + (n.d % 360 || 360) : '', n.t)));
  };

  /* ---------- Cycle ---------- */
  const oldNC = E.newCampaign;
  E.newCampaign = function () { const S = oldNC.apply(this, arguments); try { SIM.init(S); SIM.ensureHeads(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.sim.init', e); } return S; };
  const oldND = E.newDay;
  E.newDay = function (S) {
    const r = oldND.apply(this, arguments);
    try { const sim = SIM.st(S); if (!sim.live) SIM.init(S); const d = abs(S); if (d % 30 === 20) { SIM.clanMonth(S); SIM.jobsMonth(S); } } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.sim.day', e); }
    return r;
  };
})();
