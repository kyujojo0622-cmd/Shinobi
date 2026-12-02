/* m2_war.js — Guerres entre villages : points stratégiques, causes (territoire, artefact volé, ennemi à abattre, déserteur,
   vengeance, ressources), soldes qui dépendent des points tenus, obligations de guerre selon le grade. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, EV = A.EV, C = A.C;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const V = (v) => A.VILLAGES[v];
  const MIL = (n) => n && (n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur' || n.pow === 'kage');

  M2.warSt = function (S) {
    const m = M2.st(S);
    if (!m.war) { m.war = { pts: {}, list: [], hist: [], n: 0, last: -1, boost: {}, pcFame: 0, deployed: 0 }; A.POINTS.forEach((p) => (m.war.pts[p.id] = p.owner)); }
    return m.war;
  };
  M2.ptsOf = (S, v) => { const w = M2.warSt(S); return A.POINTS.filter((p) => w.pts[p.id] === v); };
  /** Multiplicateur de solde : plus un village tient de points, mieux il paie ses shinobi. */
  M2.mult = function (S, v) {
    const n = M2.ptsOf(S, v).length, w = M2.warSt(S);
    let x = 1 + 0.12 * (n - 1);
    w.list.forEach((c) => { if (c.on && (c.a === v || c.b === v)) { const mine = c.a === v ? 'a' : 'b', his = mine === 'a' ? 'b' : 'a'; x += c.score[mine] > c.score[his] ? 0.05 : -0.03; } });
    return Math.round(cl(x, 0.6, 1.7) * 100) / 100;
  };
  M2.activeWars = (S, v) => M2.warSt(S).list.filter((c) => c.on && (!v || c.a === v || c.b === v));
  M2.enemyOf = function (S, v) { const c = M2.activeWars(S, v)[0]; return c ? (c.a === v ? c.b : c.a) : null; };

  /* ---------- Déclarer une guerre ---------- */
  M2.warCause = function (S, cause, a, b, extra) {
    const w = M2.warSt(S);
    if (w.list.filter((c) => c.on).length >= 2 && cause !== 'artefact') return null;
    if (cause !== 'artefact' && abs(S) - (w.lastStart || -999) < 120) return null;
    if (w.list.some((c) => c.on && ((c.a === a && c.b === b) || (c.a === b && c.b === a)))) return null;
    const c = { id: 'w' + (++w.n), a, b, cause, start: abs(S), score: { a: 0, b: 0 }, lead: 0, months: 0, on: 1, extra: extra || {}, dead: { a: 0, b: 0 } };
    if (cause === 'territoire' && !c.extra.pt) { const free = A.POINTS.filter((p) => w.pts[p.id] === null || w.pts[p.id] === b).map((p) => p.id); c.extra.pt = A.pick(free.length ? free : A.POINTS.map((p) => p.id)); }
    if (cause === 'assassinat' && !c.extra.npc) { const t = M2.reg(S, b).filter((n) => MIL(n) && (n.rk || 0) >= 6 && n.alive !== false && !n.fixed).sort(() => A.rng() - 0.5)[0]; if (t) c.extra.npc = t.id; }
    if (cause === 'deserteur' && !c.extra.npc) { const t = M2.reg(S, a).filter((n) => MIL(n) && (n.rk || 0) >= 3 && n.alive !== false && !n.fixed && n.age < 50 && !n.chef).sort(() => A.rng() - 0.5)[0]; if (t) { c.extra.npc = t.id; t.nuke = b; } }
    w.lastStart = abs(S); w.list.push(c); M2.syncLegacy(S);
    M2.news(S, a, 'Guerre : ' + V(a).court + ' contre ' + V(b).court + ' — ' + A.WAR_CAUSES[cause].nom.toLowerCase() + '.', 'guerre');
    M2.news(S, b, 'Guerre : ' + V(b).court + ' contre ' + V(a).court + ' — ' + A.WAR_CAUSES[cause].nom.toLowerCase() + '.', 'guerre');
    if (S.pc && (a === S.pc.village || b === S.pc.village)) { E.sys(S, '⚔ ' + V(S.pc.village).court + ' est en guerre contre ' + V(S.pc.village === a ? b : a).court + ' (' + A.WAR_CAUSES[cause].nom.toLowerCase() + '). Les convocations vont changer.'); E.note(S, 'Guerre déclarée : ' + V(a).court + ' / ' + V(b).court + '.'); }
    return c;
  };
  M2.warText = function (S, c) {
    const x = c.extra || {}, base = A.WAR_CAUSES[c.cause].nom;
    if (c.cause === 'territoire' && x.pt) { const p = A.POINTS.find((q) => q.id === x.pt); return base + ' : ' + (p ? p.nom : 'un point stratégique'); }
    if (c.cause === 'artefact' && x.art) return base + ' : ' + A.ART_ALL[x.art].nom;
    if ((c.cause === 'assassinat' || c.cause === 'deserteur') && x.npc && S.npcs[x.npc]) return base + ' : ' + S.npcs[x.npc].full;
    return base;
  };

  /* ---------- Force d’un village ---------- */
  const power = function (S, v) {
    const w = M2.warSt(S); let p = 0;
    M2.reg(S, v).forEach((n) => { if (MIL(n) && (n.rk || 0) >= 1 && !n.nuke && !M2.away(S, n)) p += 1 + (n.rk || 0) * 0.6; });
    p *= 1 + 0.04 * M2.ptsOf(S, v).length;
    p += (w.boost[v] || 0) * 4;
    return p * (0.85 + A.rng() * 0.3);
  };
  const casualties = function (S, v, c, side) {
    const pool = M2.reg(S, v).filter((n) => MIL(n) && (n.rk || 0) <= 5 && n.alive !== false && !n.fixed && !n.pow && !n.chef && !(n.uq && n.uq.length) && !n.jin && !(n.art || []).length && !n.spouseOfPC && !(n.parents || []).some((p) => String(p).indexOf('pc') === 0)).sort(() => A.rng() - 0.5);
    const k = A.chance(side === 'a' ? 0.45 : 0.3) ? 1 : 0; const dead = [];
    for (let i = 0; i < k && i < pool.length; i++) { L.die(S, pool[i], 'au front, contre ' + V(side === 'a' ? c.b : c.a).court); dead.push(pool[i]); c.dead[side]++; }
    return dead;
  };
  const endWar = function (S, c) {
    const w = M2.warSt(S); c.on = 0; c.end = abs(S);
    const win = c.score.a === c.score.b ? null : (c.score.a > c.score.b ? 'a' : 'b'), W = win ? c[win] : null, Lo = win ? c[win === 'a' ? 'b' : 'a'] : null;
    c.res = win ? V(W).court + ' l’emporte' : 'trêve sans vainqueur';
    if (win && c.cause === 'artefact' && c.extra.art) { const it = M2.st(S).art.items[c.extra.art]; if (it && it.st === 'stolen' && W === it.from) { it.st = 'vacant'; it.v = it.from; M2.news(S, W, A.ART_ALL[c.extra.art].nom + ' est rendu à ' + V(W).court + ' à l’issue de la guerre.', 'relique'); } }
    if (win && c.cause === 'assassinat' && c.extra.npc && W === c.a && S.npcs[c.extra.npc] && S.npcs[c.extra.npc].alive !== false && A.chance(0.6)) L.die(S, S.npcs[c.extra.npc], 'livré au vainqueur, ' + V(W).court);
    if (c.cause === 'deserteur' && c.extra.npc && S.npcs[c.extra.npc]) { S.npcs[c.extra.npc].nuke = null; if (win && W === c.a && A.chance(0.6)) L.die(S, S.npcs[c.extra.npc], 'exécuté pour désertion'); }
    if (win && c.cause === 'territoire' && c.extra.pt && w.pts[c.extra.pt] !== W) w.pts[c.extra.pt] = W;
    w.hist.unshift({ id: c.id, a: c.a, b: c.b, cause: c.cause, text: M2.warText(S, c), res: c.res, start: c.start, end: c.end, dead: c.dead }); if (w.hist.length > 12) w.hist.length = 12;
    M2.news(S, c.a, 'Fin de la guerre ' + V(c.a).court + ' / ' + V(c.b).court + ' : ' + c.res + '.', 'guerre');
    M2.news(S, c.b, 'Fin de la guerre ' + V(c.a).court + ' / ' + V(c.b).court + ' : ' + c.res + '.', 'guerre');
    if (S.pc && (c.a === S.pc.village || c.b === S.pc.village)) { E.sys(S, '🕊 La guerre est finie : ' + c.res + '. Nouveau coefficient de solde ×' + M2.mult(S, S.pc.village).toFixed(2) + '.'); E.note(S, 'Fin de guerre : ' + c.res + '.'); }
  };

  /* ---------- Tick mensuel ---------- */
  M2.warMonth = function (S) {
    const w = M2.warSt(S), now = abs(S);
    // nouvelles guerres : un point libre, des voisins, des rancunes
    if (w.list.filter((c) => c.on).length < 2 && A.chance(0.08)) {
      const a = A.chance(0.35) ? S.pc.village : A.pick(A.VILLAGE_IDS), near = A.VILLAGE_IDS.filter((v) => v !== a).sort((x, y) => A.dist(a, x) - A.dist(a, y)).slice(0, 4), b = A.pick(near);
      const cause = A.pick(['territoire', 'territoire', 'vengeance', 'ressources', 'assassinat', 'deserteur']);
      M2.warCause(S, cause, a, b, {});
    }
    w.list.filter((c) => c.on).forEach((c) => {
      c.months++;
      const pa = power(S, c.a), pb = power(S, c.b), side = pa >= pb ? 'a' : 'b', lo = side === 'a' ? 'b' : 'a';
      if (!(c.pcB && now - c.pcB < 30)) { c.score[side]++; c.lead += side === 'a' ? 1 : -1; } // le héros a déjà livré bataille ce mois-ci : c’est elle qui compte
      casualties(S, c[lo], c, lo); if (A.chance(0.6)) casualties(S, c[side], c, side);
      // un point change de main quand l’écart tient deux mois
      if (Math.abs(c.lead) >= 2) {
        const winner = c.lead > 0 ? c.a : c.b, loser = c.lead > 0 ? c.b : c.a;
        const owned = A.POINTS.filter((p) => w.pts[p.id] === loser), free = A.POINTS.filter((p) => w.pts[p.id] === null);
        const tgt = c.cause === 'territoire' && c.extra.pt && w.pts[c.extra.pt] !== winner ? A.POINTS.find((p) => p.id === c.extra.pt) : (owned.length ? A.pick(owned) : free.length ? A.pick(free) : null);
        if (tgt) { w.pts[tgt.id] = winner; M2.news(S, winner, V(winner).court + ' prend ' + tgt.nom + ' à ' + V(loser).court + '.', 'guerre'); M2.news(S, loser, V(loser).court + ' perd ' + tgt.nom + '.', 'guerre'); if (S.pc && (winner === S.pc.village || loser === S.pc.village)) E.sys(S, '🗺 ' + V(winner).court + ' tient désormais ' + tgt.nom + '. Solde ×' + M2.mult(S, S.pc.village).toFixed(2) + ' à ' + V(S.pc.village).court + '.'); }
        c.lead = 0;
      }
      if (c.months >= 10 || (c.months >= 4 && (Math.abs(c.score.a - c.score.b) >= 4 || A.chance(0.16)))) endWar(S, c);
    });
    w.boost = {};
  };

  /* ---------- Le héros dans la guerre ---------- */
  M2.warCredit = function (S, x) {
    const w = M2.warSt(S), pc = S.pc, c = M2.activeWars(S, pc.village)[0]; if (!c) return;
    w.boost[pc.village] = (w.boost[pc.village] || 0) + x; w.pcFame += x;
    if (x >= 1) { const side = c.a === pc.village ? 'a' : 'b'; c.score[side] += 0.25; }
  };
  const enemyLvl = (S, d) => A.clamp(E.lvl(S.pc) + (d || 0), 1, 10);
  M2.warDuty = function (S) {
    const pc = S.pc, c = M2.activeWars(S, pc.village)[0], ex = c ? c.a === pc.village ? c.b : c.a : null; if (!c) return false;
    if (M2.warDutyBattle && !(c.pcB && abs(S) - c.pcB < 10)) return M2.warDutyBattle(S);
    const rk = pc.rankIdx, w = M2.warSt(S); w.deployed = abs(S);
    const foe = V(ex).court;
    E.narr(S, ['L’ordre de mobilisation tomba à l’aube : ' + A.WAR_CAUSES[c.cause].txt + ' Contre ' + foe + ', ' + (rk >= 7 ? 'on te confiait des hommes.' : rk >= 4 ? 'on t’envoyait au front.' : 'on te confiait le ravitaillement.')]);
    if (rk <= 3 || (M2.escortNeeded && M2.escortNeeded(S) && rk <= 6)) {
      const esc = M2.escortNeeded && M2.escortNeeded(S) ? M2.escortFor(S, null) : [];
      if (esc.length) E.narr(S, ['Le village ne risque pas son arme sur la ligne de front : ' + esc.map((n) => n.full).join(' et ') + ' ne te quittèrent pas d’une semelle, et tu fus affecté à l’arrière.']);
      EV.start(S, 'm2_war_log'); return true;
    }
    if (rk <= 6) {
      E.advance(S, 2);
      C.start(S, { kind: 'nuke', nom: 'Éclaireur de ' + foe, lvl: enemyLvl(S, 1), intro: 'Sur la ligne de front, une patrouille de ' + foe + ' se dressa en travers de la route.',
        onWin: { t: 'La patrouille se replia. Le front tint un jour de plus.', fx: { xp: 12, ryo: 70, flag: { m2war: 1, m2duty: 1 } } },
        onLose: { t: 'Tu repliais comme tu pouvais. On te ramena au camp, mal en point.', fx: { xp: 3, flag: { m2war: 0.3, m2duty: 1 } } } });
      return true;
    }
    EV.start(S, 'm2_war_cmd'); return true;
  };
  EV.add({ id: 'm2_war_log', trig: [], text: ['Une colonne de chariots, cinq jours de vivres et un ordre : atteindre le camp avant la nuit. La route de ravitaillement était la plus visée du front.'],
    ch: (S) => [
      { l: 'Prendre la route principale, vite', st: 'endurance', dc: 10, win: { t: 'Le convoi arriva à l’heure, les roues chargées de boue. Les hommes du front se mirent à manger sans un mot.', fx: { xp: 8, ryo: 40, fat: 10, flag: { m2war: 0.6, m2duty: 1 } }, ok: 1 }, fail: { t: 'Un essieu céda, la nuit tomba, une partie des vivres fut perdue. On ne dit rien : on le nota.', fx: { xp: 2, fat: 14, flag: { m2war: 0.1, m2duty: 1 } } } },
      { l: 'Passer par les sentiers, plus longs mais discrets', st: 'perception', dc: 11, win: { t: 'Tu guidas la colonne à travers les sentiers, loin des yeux. Pas un coup de feu : un convoi rare, intact.', fx: { xp: 10, ryo: 50, fat: 8, flag: { m2war: 0.7, m2duty: 1 } }, ok: 1 }, fail: { t: 'Tu t’égaras, un chariot resta en arrière. Il fallut revenir le chercher.', fx: { xp: 2, fat: 12, flag: { m2war: 0.1, m2duty: 1 } } } },
      { l: 'Charger les hommes de nuit pour ne pas être vus', st: 'charisme', dc: 11, win: { t: 'Tu parlas aux conducteurs, un par un. Ils marchèrent la nuit, sans se plaindre. À l’aube, le camp mangeait.', fx: { xp: 9, ryo: 40, flag: { m2war: 0.6, m2duty: 1 } }, ok: 1 }, fail: { t: 'Les hommes étaient trop las pour t’écouter : le convoi arriva, mais tard.', fx: { xp: 2, flag: { m2war: 0.1, m2duty: 1 } } } }
    ] });
  EV.add({ id: 'm2_war_cmd', trig: [], text: ['On te donna une escouade, une carte, et un objectif : faire plier la ligne ennemie sur un col. Les hommes te regardaient en silence, comme on regarde un chef à qui l’on va obéir ou ne pas obéir.'],
    ch: (S) => [
      { l: 'Mener l’assaut de front', st: 'force', dc: 13 + Math.floor(S.pc.rankIdx / 3), win: { t: 'L’assaut perça. La ligne se brisa en deux, puis se replia dans la nuit. Tu avais perdu des hommes, mais la position était à toi.', fx: { xp: 18, ryo: 180, fat: 14, flag: { m2war: 1.4, m2duty: 1 } }, ok: 1 }, fail: { t: 'L’assaut fut repoussé. Le prix, en hommes et en terrain, fut lourd. On ne te le reprocha pas, mais on le nota.', fx: { xp: 5, hp: -14, fat: 16, stress: 8, flag: { m2war: 0.1, m2duty: 1 } } } },
      { l: 'Couper le ravitaillement ennemi', st: 'esprit', dc: 13 + Math.floor(S.pc.rankIdx / 3), win: { t: 'Tu fis tomber le pont de ravitaillement avant l’aube. Sans vivres, l’ennemi se rendit presque sans combattre.', fx: { xp: 20, ryo: 200, fat: 8, flag: { m2war: 1.5, m2duty: 1 } }, ok: 1 }, fail: { t: 'Le pont tenait toujours. Les hommes revinrent, bredouilles et fatigués.', fx: { xp: 5, fat: 10, flag: { m2war: 0.1, m2duty: 1 } } } },
      { l: 'Embuscade de nuit, au milieu de leurs lignes', st: 'vitesse', dc: 14 + Math.floor(S.pc.rankIdx / 3), win: { t: 'Vous êtes passés comme de l’eau. Au matin, leur officier de garde gisait dans sa tente, sans qu’un seul cri n’ait été poussé.', fx: { xp: 22, ryo: 220, fat: 10, flag: { m2war: 1.6, m2duty: 1 } }, ok: 1 }, fail: { t: 'On vous repéra à mi-chemin. Il fallut battre en retraite sous les flèches.', fx: { xp: 6, hp: -12, fat: 14, stress: 6, flag: { m2war: 0.2, m2duty: 1 } } } }
    ] });

  M2.warPanel = function (S) {
    const w = M2.warSt(S), pc = S.pc, out = [];
    out.push({ h: 'Points stratégiques', rows: A.VILLAGE_IDS.map((v) => [V(v).court + (v === pc.village ? ' (toi)' : ''), M2.ptsOf(S, v).length + ' point' + (M2.ptsOf(S, v).length > 1 ? 's' : '') + ' · solde ×' + M2.mult(S, v).toFixed(2)]) });
    out.push({ h: 'Qui tient quoi', rows: A.POINTS.map((p) => [p.nom, (w.pts[p.id] ? V(w.pts[p.id]).court : 'zone libre') + ' — ' + p.note]) });
    const act = w.list.filter((c) => c.on);
    out.push({ h: 'Guerres en cours', rows: act.length ? act.map((c) => [V(c.a).court + ' ↔ ' + V(c.b).court, M2.warText(S, c) + ' · mois ' + c.months + ' · score ' + c.score.a.toFixed(1).replace('.0', '') + ' – ' + c.score.b.toFixed(1).replace('.0', '')]) : [['Paix', 'Aucune guerre pour le moment. Les rumeurs courent pourtant.']] });
    if (w.hist.length) out.push({ h: 'Guerres passées', rows: w.hist.slice(0, 6).map((c) => [V(c.a).court + ' ↔ ' + V(c.b).court, c.text + ' → ' + c.res]) });
    return out;
  };

  /* ---------- Un seul système de guerre : l’ancien (S.w.war) devient le miroir du nouveau ---------- */
  const W = A.W;
  if (W) {
    const oldStart = W.startWar;
    W.startWar = function (S, a, b) { if (M2.mirror) return oldStart.apply(this, arguments); return M2.warCause(S, A.pick(['territoire', 'vengeance', 'ressources', 'assassinat', 'deserteur']), a, b, {}); };
    const oldTick = W.tick;
    W.tick = function (S) { const w = W.ensure(S), keep = w.war.slice(); const r = oldTick.apply(this, arguments); w.war = keep; return r; };
  }
  M2.syncLegacy = function (S) {
    if (!W) return; const lw = W.ensure(S), act = M2.warSt(S).list.filter((c) => c.on);
    act.forEach((c) => {
      const has2 = lw.war.some((x) => (x.a === c.a && x.b === c.b) || (x.a === c.b && x.b === c.a));
      if (!has2 && c.mirror) { c.on = 0; c.end = abs(S); c.res = 'paix négociée'; M2.warSt(S).hist.unshift({ id: c.id, a: c.a, b: c.b, cause: c.cause, text: M2.warText(S, c), res: c.res, start: c.start, end: c.end, dead: c.dead }); M2.news(S, c.a, 'Une paix a été négociée entre ' + V(c.a).court + ' et ' + V(c.b).court + '.', 'guerre'); }
      else if (!has2) { lw.war.push({ a: c.a, b: c.b, since: c.start }); c.mirror = 1; try { W.setRel(S, c.a, c.b, -60); } catch (e) { /* rien */ } }
    });
    lw.war = lw.war.filter((x) => act.some((c) => c.on && ((x.a === c.a && x.b === c.b) || (x.a === c.b && x.b === c.a))));
  };

  /* ---------- Hooks ---------- */
  const oldND = E.newDay;
  E.newDay = function (S) {
    const r = oldND.apply(this, arguments);
    try { M2.warSt(S); M2.syncLegacy(S); const d = abs(S); if (d % 30 === 15) { M2.warMonth(S); M2.syncLegacy(S); } } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.war', e); }
    return r;
  };
  const oldAfter = E.afterAction;
  E.afterAction = function (S) {
    const r = oldAfter.apply(this, arguments);
    try {
      if (S.flags.m2war != null && S.flags.m2war !== 0 || S.flags.m2duty) {
        const x = +S.flags.m2war || 0; S.flags.m2war = 0;
        if (x > 0) M2.warCredit(S, x);
        if (S.flags.m2duty) { S.flags.m2duty = 0; if (M2.dutyDone) M2.dutyDone(S, 'guerre'); }
      }
    } catch (e) { /* rien */ }
    return r;
  };
})();
