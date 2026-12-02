/* m2_battle.js — Batailles par unités : des unités de 5 s’affrontent (plusieurs fronts), le chef donne un ordre à chaque tour,
   les PNJ suivent ou non selon rang, respect, charisme, moral et caractère. Chef : tu réponds de ton unité. Subordonné : tu suis
   les ordres ou tu prends l’initiative, avec les conséquences. Le résultat de la bataille pèse sur la guerre. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L;
  const M2 = (A.M2 = A.M2 || {});
  const BT = (M2.bt = {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const V = (v) => A.VILLAGES[v];
  const MIL = (n) => n && (n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur');
  const rnd = (a, b) => a + A.rng() * (b - a);

  /* ---------- Ordres ---------- */
  BT.ORD = {
    assault: { nom: 'Assaut concentré', ic: '⚔', dmg: 1.25, taken: 1.18, txt: 'Tous sur la même cible : plus de dégâts, mais on se découvre.' },
    hold: { nom: 'Tenir la ligne', ic: '🛡', dmg: 0.9, taken: 0.7, txt: 'Formation serrée : on encaisse mieux, on frappe moins.' },
    flank: { nom: 'Manœuvre de flanc', ic: '🌀', dmg: 1.0, taken: 1.0, txt: 'Viser le chef ennemi par le côté. Réussit si le chef a l’œil ; sinon on s’expose.' },
    support: { nom: 'Soutien et soins', ic: '💚', dmg: 0.85, taken: 0.88, txt: 'On soigne le plus faible et on couvre : moins offensif, plus durable.' },
    retreat: { nom: 'Repli', ic: '🏃', dmg: 0.5, taken: 0.55, txt: 'Se replier en ordre : on sauve des vies, on cède le terrain.' }
  };
  BT.STANCE = {
    follow: { nom: 'Suivre l’ordre', ic: '🫡', txt: 'Tu fais ce que le chef demande.' },
    protect: { nom: 'Protéger un camarade', ic: '🤝', txt: 'Tu couvres le plus blessé de l’unité, quoi que dise l’ordre.' },
    force: { nom: 'Frapper le chef ennemi', ic: '🎯', txt: 'Initiative risquée : tu vises leur chef, contre l’ordre.' },
    fallback: { nom: 'Te replier', ic: '🏃', txt: 'Tu quittes la ligne pour sauver ta peau. Grave si le chef ne l’a pas ordonné.' }
  };

  /* ---------- Combattants ---------- */
  const st = (n, k) => (n.gen && n.gen.stats && n.gen.stats[k]) || 2;
  const hpOf = (rk, end) => Math.round(60 + rk * 28 + end * 6);
  const atkOf = (rk, fo, ct, tal) => 5 + rk * 2.4 + fo * 0.7 + ct * 0.45 + tal * 1.0;
  const fromNpc = (n, side, unit, role) => {
    const rk = n.rk || 0, hm = hpOf(rk, st(n, 'endurance'));
    return { id: n.id, nm: n.nom, full: n.full || n.nom, sex: n.sex, rk, side, unit, role, hpMax: hm, hp: hm, atk: atkOf(rk, st(n, 'force'), st(n, 'controle'), n.tal || 0), spd: rk + st(n, 'vitesse'), traits: (n.traits || []).slice(0, 3), med: n.spec === 'medecin' || n.role === 'medecin', ko: 0, fled: 0, kills: 0, dealt: 0, guard: 0, stun: 0, cov: null };
  };
  const fromPc = (S) => {
    const pc = S.pc, hm = hpOf(pc.rankIdx, pc.stats.endurance);
    return { id: 'pc', nm: pc.name, full: pc.name, sex: pc.sex, rk: pc.rankIdx, side: 'a', unit: 'a0', role: 'member', pc: 1, hpMax: hm, hp: Math.max(1, Math.round(hm * pc.hp / pc.hpMax)), atk: atkOf(pc.rankIdx, pc.stats.force, pc.stats.controle, E.lvl(pc) * 0.6), spd: pc.rankIdx + pc.stats.vitesse, traits: (pc.traits || []).slice(0, 3), ko: 0, fled: 0, kills: 0, dealt: 0, guard: 0, stun: 0, cov: null };
  };
  const pool = (S, v) => M2.reg(S, v).filter((n) => MIL(n) && n.alive !== false && (n.rk || 0) >= 1 && !n.nuke && n.fixed !== 'family' && !n.pow && !n.chef && !n.jin && !(n.uq && n.uq.length) && !M2.away(S, n) && !(n.wounded && n.wounded > abs(S)));
  const take = (arr, k) => { const out = []; for (let i = 0; i < k && arr.length; i++) out.push(arr.splice(A.int(0, arr.length - 1), 1)[0]); return out; };

  BT.build = function (S, c, opts) {
    opts = opts || {};
    const pc = S.pc, mine = pc.village, foeV = c ? (c.a === mine ? c.b : c.a) : opts.foe;
    const pa = pool(S, mine), pb = pool(S, foeV);
    const U = Math.max(1, Math.min(3, Math.floor((pa.length + 1) / 5), Math.floor(pb.length / 5)));
    const bt = { v: 1, war: c ? c.id : null, pt: opts.pt || null, round: 1, maxR: 6, a: mine, b: foeV, units: [], f: {}, say: [], hist: [], pcId: 'pc', pcUnit: 'a0', order: 'assault', stance: 'follow', target: null, plan: {}, over: 0, res: null, dis: 0, flags: {} };
    const add = (f, u) => { bt.f[f.id] = f; u.members.push(f.id); };
    const mkUnit = (side, idx) => ({ id: side + idx, side, idx, name: 'Unité ' + (idx + 1), members: [], leader: null, morale: 60, order: 'hold', focus: null, routed: 0 });
    const aU = [], bU = [];
    for (let i = 0; i < U; i++) { aU.push(mkUnit('a', i)); bU.push(mkUnit('b', i)); }
    // unité du héros : chef si jônin (ou chûnin confirmé), sinon subordonné
    const rk = pc.rankIdx, lead = rk >= 7 || (rk >= 5 && A.chance(0.4)) || opts.lead;
    const near = (arr, target, n) => arr.slice().sort((x, y) => Math.abs((x.rk || 0) - target) - Math.abs((y.rk || 0) - target)).slice(0, n);
    const u0 = aU[0], pcF = fromPc(S); add(pcF, u0);
    let mates; const esc = (M2.escortNeeded && M2.escortNeeded(S) ? M2.escortFor(S, null) : []).filter((n) => pa.indexOf(n) >= 0 || true);
    if (esc.length) { bt.rear = 1; esc.forEach((n) => { const k = pa.indexOf(n); if (k >= 0) pa.splice(k, 1); }); }
    if (esc.length && !(rk >= 7)) { const ls = esc.slice(0, 1); mates = ls.concat(esc.slice(1), take(near(pa, rk, 10), 3 - Math.max(0, esc.length - 1))); }
    else if (lead) { pcF.role = 'leader'; mates = esc.concat(take(near(pa, Math.max(1, rk - 1), 12), 4 - esc.length)); }
    else { const lc = pa.filter((n) => (n.rk || 0) > rk).sort((x, y) => (x.rk - y.rk) || (y.tal - x.tal))[0] || pa.slice().sort((x, y) => y.rk - x.rk)[0]; const ls = lc ? [lc] : []; pa.splice(pa.indexOf(lc), lc ? 1 : 0); mates = ls.concat(take(near(pa, rk, 10), 3)); }
    mates.forEach((n) => { if (pa.indexOf(n) >= 0) pa.splice(pa.indexOf(n), 1); });
    const pcLead = pcF.role === 'leader';
    mates.forEach((n, i) => add(fromNpc(n, 'a', 'a0', !pcLead && i === 0 ? 'leader' : 'member'), u0));
    u0.leader = pcLead ? 'pc' : mates[0] && mates[0].id;
    // unités d’appui alliées
    for (let i = 1; i < U; i++) { const g = take(pa, 5).sort((x, y) => (y.rk || 0) - (x.rk || 0)); g.forEach((n, j) => add(fromNpc(n, 'a', 'a' + i, j === 0 ? 'leader' : 'member'), aU[i])); aU[i].leader = g[0] && g[0].id; }
    // ennemis : chaque unité est de force comparable à celle qui lui fait face
    for (let i = 0; i < U; i++) {
      const mem = aU[i].members.map((id) => bt.f[id]), avg = mem.reduce((a, f) => a + f.rk, 0) / Math.max(1, mem.length) - 0.4 + rnd(-0.6, 0.6);
      const g = near(pb, avg, 9); const pick = take(g, 5).sort((x, y) => (y.rk || 0) - (x.rk || 0));
      pick.forEach((n) => { const k = pb.indexOf(n); if (k >= 0) pb.splice(k, 1); });
      pick.forEach((n, j) => add(fromNpc(n, 'b', 'b' + i, j === 0 ? 'leader' : 'member'), bU[i])); bU[i].leader = pick[0] && pick[0].id;
    }
    bt.units = aU.concat(bU).filter((u) => u.members.length);
    bt.units.forEach((u) => { const l = bt.f[u.leader]; u.morale = 58 + (l ? l.rk * 2.2 : 0); });
    return bt;
  };

  /* ---------- Utilitaires ---------- */
  const ok = (f) => f && !f.ko && !f.fled;
  const U_ = (bt, id) => bt.units.find((u) => u.id === id);
  const side = (bt, s, fn) => Object.values(bt.f).filter((f) => f.side === s && (fn ? fn(f) : ok(f)));
  const ratio = (bt, fs) => { const all = Object.values(bt.f).filter((f) => f.unit === fs); const t = all.reduce((a, f) => a + f.hpMax, 0) || 1; return all.reduce((a, f) => a + (ok(f) ? Math.max(0, f.hp) : 0), 0) / t; };
  const oppUnit = (bt, u) => U_(bt, (u.side === 'a' ? 'b' : 'a') + u.idx);
  const nm = (f) => (f.pc ? 'Tu' : f.nm);

  /* ---------- Plan : l’ordre de chaque unité ---------- */
  BT.aiOrder = function (S, u) {
    const bt = S.bt, opp = oppUnit(bt, u), mine = ratio(bt, u.id), his = opp ? ratio(bt, opp.id) : 1, alive = bt.units.length && Object.values(bt.f).filter((f) => f.unit === u.id && ok(f)).length;
    const l = bt.f[u.leader];
    if (u.morale < 22 || alive <= 1) return 'retreat';
    const w = { assault: his < mine * 0.9 ? 3 : 1, hold: mine < his ? 3 : 1, flank: l && !l.ko ? 1 + (l.rk >= 5 ? 1.2 : 0) : 0, support: mine < 0.65 ? 2.2 : 0.3 };
    const tot = Object.keys(w).reduce((a, k) => a + w[k], 0); let x = A.rng() * tot, pick = 'hold';
    for (const k in w) { x -= w[k]; if (x <= 0) { pick = k; break; } }
    return pick;
  };
  BT.plan = function (S) {
    const bt = S.bt, pcLeads = bt.f.pc && bt.f.pc.role === 'leader';
    bt.units.forEach((u) => {
      if (u.id === bt.pcUnit && pcLeads) { u.order = bt.order; }
      else u.order = BT.aiOrder(S, u);
      const opp = oppUnit(bt, u), foes = opp ? Object.values(bt.f).filter((f) => f.unit === opp.id && ok(f)) : [];
      u.focus = null;
      if (foes.length && (u.order === 'assault' || u.order === 'flank')) { const lf = foes.find((f) => f.role === 'leader'); u.focus = (u.order === 'flank' && lf) ? lf.id : foes.slice().sort((x, y) => x.hp - y.hp)[0].id; }
    });
  };

  /* ---------- Obéissance ---------- */
  BT.obey = function (S, f, u) {
    const bt = S.bt, l = bt.f[u.leader]; if (!l || f.id === u.leader) return 1;
    if (f.pc) return 1;
    const n = S.npcs[f.id] || {}, pcLeads = l.pc;
    let p = 0.88 + (l.rk - f.rk) * 0.02;
    if (pcLeads) { // sous les ordres du héros : respect, charisme, peur, grade
      const ch = S.pc.stats.charisme, resp = (n.disp || 0) / 200, fear = S.social && S.social.fear ? S.social.fear / 400 : 0;
      p = 0.45 + (S.pc.rankIdx - f.rk) * 0.05 + ch * 0.035 + resp + fear + (E.lvl(S.pc) >= f.rk ? 0.05 : -0.05);
    }
    if (has(f.traits, 'discipliné')) p += 0.1; if (has(f.traits, 'loyal')) p += 0.06; if (has(f.traits, 'impulsif')) p -= 0.18; if (has(f.traits, 'fier')) p -= 0.08; if (has(f.traits, 'ambitieux')) p -= 0.06;
    if (u.morale < 30) p -= 0.15; if (u.order === 'retreat' && has(f.traits, 'fier')) p -= 0.15; if (u.order === 'assault' && has(f.traits, 'prudent')) p -= 0.1;
    return cl(p, 0.08, 0.97);
  };

  /* ---------- Un tour ---------- */
  BT.act = function (S, arg) {
    const bt = S.bt; if (!bt || bt.over) return;
    const [k, v] = String(arg).split(/:(.+)/);
    if (k === 'order') { bt.order = v; BT.plan(S); return; }
    if (k === 'stance') { bt.stance = v; return; }
    if (k === 'target') { bt.target = bt.target === v ? null : v; return; }
    if (k === 'act') return BT.round(S, v);
  };
  const lowestAlly = (bt, f) => side(bt, f.side).filter((x) => x.unit === f.unit).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0];
  BT.round = function (S, action) {
    const bt = S.bt, pc = S.pc, pcF = bt.f.pc, say = (t) => { if (bt.say.length < 9) bt.say.push(t); };
    // pré-conditions d’un sort
    let tech = null;
    if (/^tech:/.test(action)) { tech = A.TECH[action.slice(5)]; const cost = A.C.cost(pc, tech); if (pc.chakra < cost) { E.sys(S, 'Pas assez de chakra pour ' + tech.nom + '.'); return; } pc.chakra -= cost; }
    bt.say = []; BT.plan(S);
    const units = bt.units, order = Object.values(bt.f).filter(ok).sort((a, b) => (b.spd + rnd(0, 3)) - (a.spd + rnd(0, 3)));
    const ev = { dis: [], fol: [], deaths: [] };
    units.forEach((u) => { u.flank = null; if (u.order === 'flank') { const l = bt.f[u.leader]; const ch = 0.42 + (l && l.pc ? pc.stats.perception * 0.05 : (l ? l.rk * 0.03 : 0.1)); u.flank = A.chance(cl(ch, 0.2, 0.9)); if (u.id === bt.pcUnit) say(u.flank ? '🌀 La manœuvre de flanc réussit : l’ennemi est pris de côté.' : '🌀 La manœuvre est repérée : l’unité s’expose.'); } });
    Object.values(bt.f).forEach((x) => { const uu = U_(bt, x.unit), O = BT.ORD[uu.order]; x.guardMul = O.taken * (uu.order === 'flank' && uu.flank === false ? 1.15 : 1); });
    if (action === 'guard') pcF.guardMul = 0.45;
    if (tech && tech.type === 'def') { pcF.guardMul = 0.4; const w0 = lowestAlly(bt, pcF); if (w0 && w0 !== pcF) w0.guardMul = 0.6; }
    if (tech && tech.type === 'util') pcF.guardMul = 0.6;
    if (action === 'flee') bt.flags.fled = bt.flags.fled || 1;
    order.forEach((f) => {
      if (!ok(f)) return;
      const u = U_(bt, f.unit), l = bt.f[u.leader];
      if (f.stun > 0) { f.stun--; if (f.pc || f.unit === bt.pcUnit) say('💫 ' + nm(f) + ' est étourdi' + (f.pc ? '' : '') + ' et rate son tour.'); return; }
      let ord = u.order, target = null, mult = 1, taken = 1, act = 'atk', dis = 0;
      // initiative / obéissance
      if (f.pc) {
        if (f.role === 'member' && bt.stance !== 'follow') { dis = 1; bt.dis++; ord = bt.stance === 'protect' ? 'support' : bt.stance === 'fallback' ? 'retreat' : 'assault'; ev.dis.push('Tu' + (bt.stance === 'fallback' ? ' te replies' : bt.stance === 'protect' ? ' couvres un camarade' : ' vises leur chef') + ', contre l’ordre'); }
        act = action;
      } else if (f.role !== 'leader') {
        const p = BT.obey(S, f, u);
        if (!A.chance(p)) {
          dis = 1;
          if (has(f.traits, 'impulsif')) ord = 'assault'; else if (has(f.traits, 'prudent') || has(f.traits, 'doux') || has(f.traits, 'compatissant')) ord = 'support'; else if (has(f.traits, 'fier') || has(f.traits, 'ambitieux') || has(f.traits, 'cruel')) ord = 'flank'; else ord = A.pick(['assault', 'hold', 'support']);
          if (f.unit === bt.pcUnit) ev.dis.push(f.nm + (ord === 'assault' ? ' charge seul' : ord === 'support' ? ' reste en retrait' : ord === 'flank' ? ' vise le chef' : ' ne suit pas'));
        } else if (f.unit === bt.pcUnit && u.order !== 'hold') ev.fol.push(f.nm);
        if (f.hp < f.hpMax * 0.3 && !has(f.traits, 'discipliné') && A.chance(0.28)) { ord = 'retreat'; if (f.unit === bt.pcUnit) say('🏃 ' + f.nm + ', à bout, quitte la ligne.'); }
      }
      const O = BT.ORD[ord];
      mult = O.dmg * (u.flank && ord === 'flank' ? 1.3 : 1) * (u.flank === false && u.order === 'flank' ? 1 : 1); taken = O.taken * (u.flank === false && u.order === 'flank' ? 1.15 : 1);
      if (!f.pc) f.guardMul = taken;
      if (ord === 'retreat') {
        if (f.pc) { if (bt.stance === 'fallback' || u.order === 'retreat' || action === 'flee') { f.fled = 1; say('🏃 Tu te replies.'); if (bt.stance === 'fallback' && u.order !== 'retreat' && f.role === 'member') bt.flags.fled = 1; return; } }
        else if (f.role !== 'leader' || u.order === 'retreat') { if (A.chance(0.75)) { f.fled = 1; if (f.unit === bt.pcUnit) say('🏃 ' + f.nm + ' se replie.'); return; } }
      }
      // cible
      const foes = Object.values(bt.f).filter((x) => x.side !== f.side && ok(x));
      if (!foes.length) return;
      const opp = oppUnit(bt, u);
      let pool_ = foes.filter((x) => opp && x.unit === opp.id); if (!pool_.length) pool_ = foes;
      const focus = u.focus && bt.f[u.focus] && ok(bt.f[u.focus]) ? bt.f[u.focus] : null;
      target = f.pc && bt.target && bt.f[bt.target] && ok(bt.f[bt.target]) ? bt.f[bt.target] : (focus && (ord === 'assault' || ord === 'flank') ? focus : (ord === 'flank' && (pool_.find((x) => x.role === 'leader')) ? pool_.find((x) => x.role === 'leader') : pool_.slice().sort((x, y) => (x.hp / x.hpMax) - (y.hp / y.hpMax) + rnd(-0.25, 0.25))[0]));
      if (f.pc && bt.stance === 'force') target = pool_.find((x) => x.role === 'leader') || target;
      if (bt.rear && f.side === 'b' && target && target.pc && A.chance(0.7)) { const alt = pool_.filter((x) => !x.pc); if (alt.length) target = A.pick(alt); } // les gardes s’interposent
      // actions du héros
      if (f.pc) {
        if (action === 'guard') { pc.chakra = Math.min(pc.chakraMax, pc.chakra + 4); say('🛡 Tu te mets en garde.'); return; }
        if (action === 'flee') { f.fled = 1; say('🏃 Tu quittes la bataille.'); bt.flags.fled = 1; return; }
        if (action === 'bij' && pc.jin) {
          const hit = foes.slice().sort(() => A.rng() - 0.5).slice(0, 3); let tot = 0; hit.forEach((x) => { const d = Math.round(f.atk * 2.2 * rnd(0.85, 1.2)); x.hp -= d; tot += d; if (x.hp <= 0) { x.ko = 1; f.kills++; ev.deaths.push(x); } });
          pc.jin.rage = cl(pc.jin.rage + 22, 0, 100); pcF.hp = Math.max(0, pcF.hp - Math.round(pcF.hpMax * 0.04));
          say('🌀 La bête passe à travers ' + hit.length + ' adversaires (' + tot + ' dégâts). Rage ' + Math.round(pc.jin.rage) + '.');
          if (pc.jin.rage > 80 && A.chance(0.35)) { const al = side(bt, 'a').filter((x) => !x.pc && x.unit === 'a0'); if (al.length) { const v = A.pick(al); v.hp -= Math.round(v.hpMax * 0.2); say('⚠ La bête t’échappe : ' + v.nm + ' est frappé' + (v.sex === 'f' ? 'e' : '') + ' par ton chakra rouge.'); if (v.hp <= 0) v.ko = 1; } }
          return;
        }
        if (/^item:/.test(action)) { const id = action.slice(5); if (pc.inv[id] > 0) { pc.inv[id]--; if (!pc.inv[id]) delete pc.inv[id]; const h = Math.round(pcF.hpMax * (id === 'pilule' ? 0.1 : 0.22)); pcF.hp = Math.min(pcF.hpMax, pcF.hp + h); say('🎒 ' + A.ITEMS[id].nom + ' : +' + h + ' PV.'); } return; }
        if (tech && tech.type === 'heal') { const al = lowestAlly(bt, f); const h = Math.round(((tech.pow || 10) * 2.6 + pc.stats.controle * 3) * (al.hpMax / 100) * 1.4); al.hp = Math.min(al.hpMax, al.hp + h); say('💚 ' + tech.nom + ' : ' + nm(al) + (al.pc ? '' : '') + ' récupère ' + h + ' PV.'); return; }
        if (tech && tech.type === 'def') { const w = lowestAlly(bt, f); say('🛡 ' + tech.nom + ' : tu te places devant ' + (w && w !== f ? w.nm : 'toi') + '.'); return; }
        if (tech && tech.type === 'buff') { side(bt, 'a').filter((x) => x.unit === 'a0').forEach((x) => { x.buff = 1.15; }); say('✨ ' + tech.nom + ' : l’unité frappe plus fort ce tour.'); return; }
        if (tech && tech.type === 'debuff') { target.weak = 0.6; say('⛓ ' + tech.nom + ' : ' + target.nm + ' est entravé' + (target.sex === 'f' ? 'e' : '') + '.'); return; }
        if (tech && tech.type === 'gen') { if (A.chance(0.45 + pc.stats.esprit * 0.04)) { target.stun = 1; say('🌀 ' + tech.nom + ' : ' + target.nm + ' est hébété' + (target.sex === 'f' ? 'e' : '') + '.'); return; } mult *= 0.5; }
        if (tech && tech.type === 'util') { say('🌫 ' + tech.nom + ' : tu brouilles les pistes.'); return; }
        if (tech && (tech.type === 'atk')) mult *= (tech.pow || 12) / 10;
      }
      // frappe
      const base = f.atk * rnd(0.78, 1.22) * mult * (f.buff || 1);
      const tm = target.guardMul || 1;
      const d = Math.max(1, Math.round(base * tm * (target.weak || 1) * (target.cov ? 0.6 : 1)));
      target.hp -= d; f.dealt += d;
      if (target.hp <= 0) {
        target.ko = 1; f.kills++; ev.deaths.push(target);
        const uu = U_(bt, target.unit); if (uu) { uu.morale -= target.role === 'leader' ? 20 : 8; }
        const mu = U_(bt, f.unit); if (mu) mu.morale += 5;
      }
    });
    // soins d’unité
    units.forEach((u) => { if (u.order === 'support') { const w = lowestAlly(bt, { side: u.side, unit: u.id }); if (w && ok(w)) { const med = Object.values(bt.f).some((x) => x.unit === u.id && x.med && ok(x)); const h = Math.round(w.hpMax * (med ? 0.14 : 0.06)); w.hp = Math.min(w.hpMax, w.hp + h); if (u.id === bt.pcUnit) say('💚 Soins sur ' + nm(w) + ' (+' + h + ').'); } } });
    // résumé des événements importants de l’unité du héros
    const mineDeaths = ev.deaths.filter((x) => x.unit === bt.pcUnit), foeDeaths = ev.deaths.filter((x) => x.unit === 'b0');
    foeDeaths.slice(0, 3).forEach((x) => say('✔ ' + x.nm + ' (ennemi) est mis hors de combat' + (x.kills ? '' : '') + '.'));
    mineDeaths.slice(0, 3).forEach((x) => say('✖ ' + nm(x) + (x.pc ? ' es mis hors de combat' : ' est mis' + (x.sex === 'f' ? 'e' : '') + ' hors de combat') + '.'));
    if (ev.dis.length) say('⚠ ' + ev.dis.slice(0, 3).join(' · ') + '.');
    if (U_(bt, bt.pcUnit) && U_(bt, bt.pcUnit).order !== 'hold' && ev.fol.length && bt.f.pc.role === 'leader') say('🫡 ' + ev.fol.slice(0, 3).join(', ') + (ev.fol.length > 1 ? ' suivent' : ' suit') + ' ton ordre.');
    // autres fronts
    const others = units.filter((u) => u.side === 'a' && u.id !== bt.pcUnit).map((u) => { const r1 = ratio(bt, u.id), o = oppUnit(bt, u), r2 = o ? ratio(bt, o.id) : 0; return u.name + ' : ' + (r1 > r2 + 0.15 ? 'elle domine' : r2 > r1 + 0.15 ? 'elle recule' : 'combat indécis'); });
    if (others.length) say('📣 ' + others.join(' · '));
    // moral, déroute
    units.forEach((u) => { const al = Object.values(bt.f).filter((x) => x.unit === u.id && ok(x)); u.morale = cl(u.morale + (u.order === 'retreat' ? -3 : 0), -10, 100); if (!u.routed && (!al.length || u.morale <= 0)) { u.routed = 1; al.forEach((x) => { x.fled = 1; }); if (u.id === bt.pcUnit || u.id === 'b0') say(u.side === 'a' ? '🏳 Ton unité est brisée.' : '🏳 L’unité ennemie rompt le combat.'); } });
    Object.values(bt.f).forEach((f) => { f.guardMul = 1; f.buff = 1; f.weak = 1; f.cov = null; });
    bt.hist.push(bt.say.slice());
    const aliveSides = ['a', 'b'].map((s) => bt.units.filter((u) => u.side === s && !u.routed).length);
    bt.round++;
    if (aliveSides[0] === 0 || aliveSides[1] === 0 || bt.round > bt.maxR) return BT.finish(S);
    if (pcF.fled || pcF.ko) { BT.plan(S); return BT.round(S, 'noop'); } // le héros est hors du terrain : la bataille se poursuit sans lui
    BT.plan(S);
  };

  /* ---------- Fin de bataille ---------- */
  BT.score = function (S, s) {
    const bt = S.bt, fs = Object.values(bt.f).filter((f) => f.side === s), tot = fs.reduce((a, f) => a + f.hpMax, 0) || 1;
    const hp = fs.reduce((a, f) => a + (f.ko ? 0 : Math.max(0, f.hp) * (f.fled ? 0.6 : 1)), 0) / tot * 100;
    const other = s === 'a' ? 'b' : 'a', rout = bt.units.filter((u) => u.side === other && u.routed).length * 9;
    return hp + rout;
  };
  BT.finish = function (S) {
    const bt = S.bt, pc = S.pc, pcF = bt.f.pc; if (bt.over) return; bt.over = 1;
    const sa = BT.score(S, 'a'), sb = BT.score(S, 'b'), win = sa > sb ? 'a' : sb > sa ? 'b' : null, margin = Math.abs(sa - sb), dec = margin >= 25;
    const u0 = U_(bt, bt.pcUnit), L0 = bt.f[u0.leader], pcLeads = pcF.role === 'leader';
    const w = M2.warSt ? M2.warSt(S) : null, c = w && bt.war ? w.list.find((x) => x.id === bt.war) : null;
    const dead = [], hurt = [], eDead = [];
    Object.values(bt.f).forEach((f) => {
      if (f.pc || !f.ko) return; const n = S.npcs[f.id]; if (!n || n.alive === false) return;
      const dp = f.side === 'a' ? (f.rk >= 7 ? 0.1 : 0.18) : 0.3;
      if (A.chance(dp)) { L.die(S, n, 'à la bataille de ' + (bt.pt || 'la frontière') + ', contre ' + V(f.side === 'a' ? bt.b : bt.a).court); (f.side === 'a' ? dead : eDead).push(f); }
      else { n.wounded = abs(S) + A.int(10, 35); if (f.side === 'a') hurt.push(f); }
    });
    Object.values(bt.f).forEach((f) => { if (f.pc) return; const n = S.npcs[f.id]; if (n && n.alive !== false && f.side === 'a' || n && n.alive !== false && f.side === 'b') n.glory = (n.glory || 0) + f.kills * 1.4 + (f.ko ? 0.3 : 0.8) + ((win === f.side) ? 1 : 0); });
    // le héros
    pc.hp = Math.max(1, Math.round(pc.hpMax * Math.max(0, pcF.hp) / pcF.hpMax)); if (pcF.ko) { pc.hp = Math.max(1, Math.round(pc.hpMax * 0.1)); pc.fatigue = cl(pc.fatigue + 35, 0, 100); pc.stress = cl((pc.stress || 0) + 10, 0, 100); }
    pc.fatigue = cl(pc.fatigue + 25, 0, 100); pc.stress = cl((pc.stress || 0) + (win === 'a' ? 3 : 8), 0, 100);
    const won = win === 'a';
    // victoire / défaite sur la guerre
    if (c) { const sd = c.a === bt.a ? 'a' : 'b', od = sd === 'a' ? 'b' : 'a'; if (win) { const wsd = win === 'a' ? sd : od; c.score[wsd] += dec ? 1.5 : 1; c.lead += wsd === 'a' ? (dec ? 1.5 : 1) : -(dec ? 1.5 : 1); } c.pcB = abs(S); c.dead[sd] += dead.length; c.dead[od] += eDead.length; if (M2.warCredit) M2.warCredit(S, won ? (dec ? 1.6 : 1.1) : 0.3); }
    // récompenses et jugements
    const out = [];
    const xp = Math.round((won ? 34 : 14) * (1 + pc.rankIdx * 0.18) + pcF.kills * 6); E.gainXp(S, xp);
    const ryo = Math.round((won ? 160 : 60) * (1 + pc.rankIdx * 0.12) * (M2.mult ? M2.mult(S, pc.village) : 1)); pc.ryo += ryo;
    pc.rep = pc.rep || {}; pc.rep[pc.village] = (pc.rep[pc.village] || 0) + (won ? 2 : -1) + (bt.flags.fled ? -6 : 0);
    const mates = u0.members.filter((id) => id !== 'pc').map((id) => S.npcs[id]).filter((n) => n && n.alive !== false);
    if (pcLeads) {
      const lost = u0.members.filter((id) => bt.f[id].ko && id !== 'pc').length;
      mates.forEach((n) => { n.disp = cl((n.disp || 0) + (lost === 0 ? 5 : lost <= 1 ? 2 : -3) + (won ? 3 : -2), -100, 100); });
      out.push(lost === 0 ? 'Tu ramènes ton unité sans perte : on parlera de ta façon de commander.' : 'Tu as perdu ' + lost + ' homme' + (lost > 1 ? 's' : '') + ' sous tes ordres. Tu en répondras.');
      if (lost >= 2 && !won) { pc.rep[pc.village] -= 3; out.push('Le commandement te reproche tes pertes. (Réputation −3)'); }
    } else {
      mates.forEach((n) => { n.disp = cl((n.disp || 0) + 3, -100, 100); });
      if (L0 && L0 !== pcF && S.npcs[L0.id]) {
        const lead = S.npcs[L0.id];
        if (bt.dis >= 2 || bt.flags.fled) {
          const good = won || pcF.kills >= 2 || (u0.members.every((id) => !bt.f[id].ko));
          if (bt.flags.fled) { lead.disp = cl((lead.disp || 0) - 25, -100, 100); pc.rep[pc.village] -= 4; out.push('Tu as quitté la bataille sans ordre : désertion devant l’ennemi. (Réputation −4, ' + lead.nom + ' ne te le pardonnera pas)'); if (M2.st) M2.st(S).duty.misses = (M2.st(S).duty.misses || []).concat(abs(S)); }
          else if (good) { lead.disp = cl((lead.disp || 0) + 6, -100, 100); pc.rep[pc.village] += 2; out.push('Tu as désobéi, mais les faits t’ont donné raison : ' + lead.nom + ' te cite à l’ordre du jour. (Réputation +2)'); E.gainXp(S, 10); }
          else { lead.disp = cl((lead.disp || 0) - 14, -100, 100); pc.rep[pc.village] -= 3; out.push('Tu as désobéi, et il en a coûté : ' + lead.nom + ' te fera un rapport. (Réputation −3)'); }
        } else if (bt.dis === 0) { lead.disp = cl((lead.disp || 0) + 3, -100, 100); }
      }
    }
    const rpt = [(won ? '⚔ **Victoire** à ' : win ? '⚔ **Défaite** à ' : '⚔ **Match nul** à ') + (bt.pt || 'la frontière') + (dec ? ' (nette)' : '') + '. ' + V(bt.a).court + ' ' + Math.round(sa) + ' — ' + Math.round(sb) + ' ' + V(bt.b).court + '.'];
    if (dead.length) rpt.push('Tombés dans les rangs de ' + V(bt.a).court + ' : ' + dead.slice(0, 6).map((f) => f.full).join(', ') + (dead.length > 6 ? '…' : '') + '.');
    if (hurt.length) rpt.push('Blessés : ' + hurt.slice(0, 5).map((f) => f.nm).join(', ') + '.');
    if (eDead.length) rpt.push(eDead.length + ' ennemis ne rentreront pas chez eux.');
    rpt.push('+' + xp + ' XP · +' + ryo + ' ryō' + (pcF.kills ? ' · ' + pcF.kills + ' adversaire(s) hors de combat' : '') + (pcF.ko ? ' · tu as été évacué, gravement touché' : ''));
    E.narr(S, [rpt[0]].concat(out), 'narr'); rpt.slice(1).forEach((t) => E.sys(S, t)); out.length = 0;
    M2.news(S, bt.a, 'Bataille de ' + (bt.pt || 'la frontière') + ' : ' + (win === 'a' ? 'victoire de ' + V(bt.a).court : win === 'b' ? 'victoire de ' + V(bt.b).court : 'indécise') + (dead.length ? ' (' + dead.length + ' morts chez nous)' : '') + '.', 'guerre');
    M2.news(S, bt.b, 'Bataille de ' + (bt.pt || 'la frontière') + ' : ' + (win === 'b' ? 'victoire de ' + V(bt.b).court : win === 'a' ? 'défaite' : 'indécise') + '.', 'guerre');
    S.mode = 'free'; S.bt = null; S.cur = null; E.advance(S, 3);
    if (M2.dutyDone) M2.dutyDone(S, 'guerre');
    E.note(S, 'Bataille de ' + (bt.pt || 'la frontière') + ' : ' + (won ? 'victoire' : win ? 'défaite' : 'nul') + '.');
  };

  /* ---------- Démarrage ---------- */
  BT.start = function (S, c, opts) {
    const bt = BT.build(S, c, opts); S.bt = bt; S.mode = 'battle'; S.scene.talk = null;
    const pcF = bt.f.pc, pt = (c && c.extra && c.extra.pt && A.POINTS.find((p) => p.id === c.extra.pt)) || A.pick(A.POINTS.filter((p) => p.owner === null || p.owner === bt.a || p.owner === bt.b)); bt.pt = pt ? pt.nom : 'la frontière';
    const lead = pcF.role === 'leader', l = S.npcs[bt.units[0].leader];
    if (bt.rear) E.narr(S, ['Le village ne risque pas son arme sur la ligne de front : tu es placé au centre de l’unité, entouré de ceux que le chef a désignés pour t’en empêcher.']);
    E.narr(S, ['L’ordre de mobilisation tomba à l’aube. ' + V(bt.b).court + ' tenait ' + bt.pt + ' : ' + bt.units.filter((u) => u.side === 'a').length + ' unités de ' + V(bt.a).court + ' montaient au front.', lead ? 'On te confia ' + (bt.units[0].members.length - 1) + ' camarades. À toi de donner les ordres : ils suivront… si tu as leur respect.' : (l ? l.full + ' commandait ton unité. Tu suivrais ses ordres, ou tu agirais selon ta tête, avec ce que cela coûte.' : 'Tu rejoignis ton unité.')]);
    BT.plan(S); S.sceneStart = S.log.length;
  };
  BT.choices = function (S) {
    const bt = S.bt, pc = S.pc, out = [], c = (id, label, arg, hint) => ({ id, label, a: { t: 'bt', arg }, hint, kind: 'battle' });
    const f = bt.f.pc, lead = f.role === 'leader';
    if (lead) Object.keys(BT.ORD).forEach((k) => out.push(c('o_' + k, BT.ORD[k].ic + ' ' + BT.ORD[k].nom, 'order:' + k, BT.ORD[k].txt)));
    else Object.keys(BT.STANCE).forEach((k) => out.push(c('s_' + k, BT.STANCE[k].ic + ' ' + BT.STANCE[k].nom, 'stance:' + k, BT.STANCE[k].txt)));
    Object.values(bt.f).filter((x) => x.side === 'b' && ok(x) && x.unit === 'b0').forEach((x) => out.push(c('t_' + x.id, '🎯 ' + x.nm, 'target:' + x.id, 'Cible')));
    out.push(c('a_atk', '👊 Attaque', 'act:atk', 'Frapper'));
    E.usable(pc).forEach((id) => { const t = A.TECH[id]; if (t.type === 'passive') return; out.push(c('a_' + id, t.nom, 'act:tech:' + id, t.rang + ' · ' + A.C.cost(pc, t) + ' ck')); });
    out.push(c('a_guard', '🛡 Garde', 'act:guard', 'Réduit les dégâts'));
    ['bandage', 'onguent', 'pilule'].forEach((id) => { if (pc.inv[id]) out.push(c('a_i' + id, '🎒 ' + A.ITEMS[id].nom, 'act:item:' + id, '')); });
    if (pc.jin) out.push(c('a_bij', '🌀 La bête', 'act:bij', 'Gros dégâts, rage +22'));
    out.push(c('a_flee', '🏃 Quitter la bataille', 'act:flee', lead ? 'Tu abandonnes ton unité' : 'Désertion si ce n’est pas l’ordre'));
    return out;
  };

  /* ---------- Branchements moteur ---------- */
  const oldChoices = E.choices;
  E.choices = function (S) { if (S.mode === 'battle' && S.bt) { S.cur = BT.choices(S); return S.cur; } return oldChoices.apply(this, arguments); };
  const oldAct = E.act;
  E.act = function (S, a) { if (a && a.t === 'bt') return BT.act(S, a.arg); return oldAct.apply(this, arguments); };

  /** La guerre devient une vraie bataille : le devoir de guerre lance une bataille par unités. */
  M2.warDutyBattle = function (S) {
    const pc = S.pc, c = M2.activeWars(S, pc.village)[0]; if (!c) return false;
    M2.warSt(S).deployed = abs(S);
    BT.start(S, c, {}); return true;
  };
})();
