/* m2_art.js — État du « monde vivant » (S.m2), artefacts uniques, lames des Sept Épéistes, ermites (2 par village) avec disciples,
   successions (chef de clan → héritier le plus digne ; Mizukage / chefs → porteurs), révélation des titres. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, N = A.N, M = A.M, C = A.C;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const MIL = (n) => n && (n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur' || n.pow === 'kage');
  const V = (v) => A.VILLAGES[v];

  /* ---------- Les deux ermites de chaque village (retire les ermites en surnombre du catalogue) ---------- */
  Object.keys(A.SAGE2).forEach((v) => {
    const keep = A.SAGE2[v];
    Object.keys(A.SPECS).forEach((id) => {
      const s = A.SPECS[id];
      if (s.kind === 'ermite' && s.where && s.where.v && has(s.where.v, v) && !has(keep, id)) s.where = Object.assign({}, s.where, { v: s.where.v.filter((x) => x !== v) });
    });
  });

  /* ---------- État ---------- */
  M2.st = function (S) {
    if (!S.m2) S.m2 = { v: 1, art: { items: null, ops: [], log: [], year: -1, pending: null }, sage: {}, war: null, duty: { day: 0 }, eco: null, seen: {} };
    if (!S.m2.seen) S.m2.seen = {};
    return S.m2;
  };
  M2.reg = (S, v) => (S.dg && L.resOf ? L.resOf(S, v) : []);
  M2.name = (S, n) => (n ? n.full || n.nom : 'quelqu’un');
  M2.news = (S, v, t, k) => { try { L.news(S, v, t, k || 'monde'); } catch (e) { /* le monde ne doit jamais bloquer */ } };
  const stOf = (n, k) => ((n.gen && n.gen.stats && n.gen.stats[k]) || 1);

  /* ================= TECHNIQUES DES LAMES ================= */
  const BT = (id, nom, rang, fx, o) => A.defTech(id, nom, 'Kenjutsu', rang, 'atk', fx, Object.assign({ innate: 1 }, o));
  BT('lame_samehada', 'Samehada : dévorer', 'A', 'abattit Samehada, dont les écailles se dressèrent comme une faim', { pow: 33, cout: 12, sp: 'sm_drain', desc: 'Dégâts + absorbe le chakra adverse (+14 ck). Remet la faim de la lame à zéro.' });
  BT('lame_kubiki', 'Kubikiribōchō : fendre', 'A', 'fit tournoyer le Hachoir à nuque et le laissa tomber de tout son poids', { pow: 46, cout: 14, sp: 'pierce', desc: 'Frappe énorme, ignore l’armure.' });
  BT('lame_hirame', 'Hiramekarei : double vague', 'A', 'sépara Hiramekarei en deux et lança une vague de chakra à deux temps', { pow: 29, cout: 12, sp: 'double', desc: 'Deux coups d’affilée (le second à 60 %).' });
  BT('lame_kabuto', 'Kabutowari : briser', 'A', 'laissa tomber Kabutowari sur la garde adverse comme une hache sur un casque', { pow: 40, cout: 13, sp: 'pierce', st: { k: 'etourdi', n: 1, p: 0.5 }, desc: 'Ignore l’armure ; une chance sur deux d’étourdir.' });
  BT('lame_nuibari', 'Nuibari : coudre', 'A', 'fit filer le fil de Nuibari autour de son adversaire, point après point', { pow: 24, cout: 10, sp: 'bind', desc: 'Entrave l’adversaire.' });
  BT('lame_kiba', 'Kiba : crocs de foudre', 'A', 'croisa les deux Kiba : un arc de foudre jaillit du choc', { pow: 30, cout: 12, st: { k: 'etourdi', n: 1, p: 0.6 }, desc: 'Décharge : forte chance d’étourdir.' });
  BT('lame_shibuki', 'Shibuki : sceaux déchaînés', 'A', 'dégaina Shibuki : les sceaux du fourreau s’embrasèrent', { pow: 44, cout: 12, sp: 'sh_boom', desc: 'Explosion à courte portée. Consomme un sceau explosif ; te blesse un peu.' });

  const oldPrgSp = A.PRG && A.PRG.special;
  if (A.PRG) {
    A.PRG.special = function (S, t, text, dealt) {
      const pc = S.pc, cb = S.cb, foe = cb.foe;
      if (t.sp === 'sm_drain') {
        const k = Math.min(foe.ck || 0, 18); foe.ck = Math.max(0, (foe.ck || 0) - k); pc.chakra = Math.min(pc.chakraMax, pc.chakra + 14);
        const it = M2.st(S).art.items; if (it && it.samehada) it.samehada.fed = abs(S);
        text.push('→ Samehada boit le chakra de ' + foe.nom + ' (+14 ck). Elle se calme.'); return;
      }
      if (t.sp === 'sh_boom') {
        if (pc.inv.sceau > 0) { pc.inv.sceau--; if (!pc.inv.sceau) delete pc.inv.sceau; }
        const r = Math.max(1, Math.round(pc.hpMax * 0.04)); pc.hp = Math.max(1, pc.hp - r);
        text.push('→ Le souffle te renvoie aussi un peu de ce que tu donnes (−' + r + ' PV, un sceau consommé).'); return;
      }
      return oldPrgSp ? oldPrgSp.apply(this, arguments) : undefined;
    };
  }
  // Les lames qui ont besoin d’un consommable refusent proprement
  if (C) {
    const oldCAct = C.act;
    C.act = function (S, arg) {
      if (String(arg) === 'tech:lame_shibuki' && !(S.pc.inv.sceau > 0)) { E.sys(S, 'Plus un seul sceau explosif dans ta sacoche : Shibuki ne fait que crépiter. (14 ryō au marché)'); return; }
      return oldCAct.apply(this, arguments);
    };
  }

  /* ================= INITIALISATION DU MONDE DES ARTEFACTS ================= */
  const give = (S, id, n) => {
    const it = M2.st(S).art.items; it[id] = Object.assign(it[id] || {}, { h: n.id, st: 'held', v: n.village, since: abs(S) });
    n.art = (n.art || []).filter((x) => x !== id).concat(id);
    if (A.BLADES[id] && !n.titre) n.titre = 'Épéiste de la Brume';
  };
  const unhold = (S, id, st) => {
    const it = M2.st(S).art.items, o = it[id], n = o && o.h && o.h !== 'pc' ? S.npcs[o.h] : null;
    if (n) { n.art = (n.art || []).filter((x) => x !== id); if (A.BLADES[id] && n.titre === 'Épéiste de la Brume' && !(n.art || []).some((x) => A.BLADES[x])) n.titre = null; }
    it[id] = Object.assign(o || {}, { h: null, st: st || 'vacant', since: abs(S) });
  };
  M2.give = give; M2.unhold = unhold;

  // adéquation d’un PNJ à une relique (force / affinité / spécialité)
  M2.fit = function (S, n, art) {
    if (!n || n.alive === false) return -99;
    const g = n.gen || { stats: {}, aff: [] }; let s = (n.rk || 0) * 1.6 + (n.tal || 0) * 1.5;
    if (art.pref) s += stOf(n, art.pref) * 2;
    const b = A.BLADES[art.id];
    if (b) {
      for (const k in ((b.req || {}).stat || {})) { s += stOf(n, k) >= b.req.stat[k] ? 2 : -3; }
      if (b.req && b.req.aff) s += has(g.aff, b.req.aff) ? 4 : -3;
      if (b.req && b.req.spec) s += has(b.req.spec, n.spec) ? 3 : -1;
      if (b.pref && n.clan === b.pref) s += 6;
    }
    if (art.need) s += n.spec === art.need || (art.need === 'marionnettiste' && n.clan === 'ayatsuri') ? 4 : -1;
    s += n.age >= 24 && n.age <= 55 ? 2 : -2;
    return s;
  };

  M2.artInit = function (S) {
    const m = M2.st(S); if (m.art.items) return m.art.items;
    const it = (m.art.items = {}); Object.keys(A.ART_ALL).forEach((id) => (it[id] = { h: null, st: 'vacant', v: A.ART_ALL[id].v, since: abs(S) }));
    if (!S.dg) { m.art.items = null; return null; }
    // reliques de clan : portées par le chef
    A.CRELICS.forEach((r) => {
      if (!r.v) return;
      const mem = M2.reg(S, r.v).filter((n) => n.clan === r.clan && n.age >= 30 && n.alive !== false);
      const head = mem.find((n) => n.chef) || mem.sort((a, b) => b.age - a.age)[0];
      if (head) give(S, r.id, head);
    });
    // reliques de village : le chef les distribue
    A.VRELICS.forEach((r) => {
      const reg = M2.reg(S, r.v).filter((n) => n.alive !== false && MIL(n) && (n.rk || 0) >= r.rank && n.age < 66);
      const kage = reg.find((n) => n.pow === 'kage' || n.fixed === 'kage');
      if (r.rank >= 8 && kage) return give(S, r.id, kage);
      if (!A.chance(0.65)) return;
      const pool = reg.filter((n) => !(n.art || []).length && n !== kage).sort((a, b) => M2.fit(S, b, r) - M2.fit(S, a, r));
      if (pool.length) give(S, r.id, pool[0]);
    });
    // les Sept Épéistes : quatre lames portées, trois en attente d’un porteur
    const swords = M2.reg(S, 'kiri').filter((n) => MIL(n) && (n.rk || 0) >= 5 && n.age < 60 && n.alive !== false);
    const order = A.shuffle(A.BLADE_IDS.slice()); let held = 0;
    order.forEach((id) => {
      if (held >= 4) return; const art = A.ART_ALL[id], b = A.BLADES[id];
      const cand = swords.filter((n) => !(n.art || []).some((x) => A.BLADES[x])).sort((a, c) => M2.fit(S, c, art) - M2.fit(S, a, art));
      const pick = id === 'samehada' ? (cand.find((n) => n.clan === 'hoshigaki') || null) : cand[0];
      if (pick) { give(S, id, pick); held++; }
    });
    if (S.pc.specs && has(S.pc.specs, 'epeiste') && S.pc.village === 'kiri' && !(S.pc.art || []).some((x) => A.BLADES[x])) m.art.pending = 'blade';
    if (A.BLADE_IDS.every((id) => it[id].st === 'held') && m.art.pending) { const free = A.BLADE_IDS[A.int(0, 6)]; unhold(S, free); }
    return it;
  };

  /* ================= PORTEUR : le personnage et ses artefacts ================= */
  M2.pcHas = (S, id) => has(S.pc.art, id);
  M2.pcGet = function (S, id, silent) {
    const pc = S.pc, it = M2.st(S).art.items; pc.art = pc.art || [];
    if (it[id] && it[id].h && it[id].h !== 'pc') unhold(S, id);
    it[id] = Object.assign(it[id] || {}, { h: 'pc', st: 'held', v: pc.village, since: abs(S), fed: abs(S) });
    if (!has(pc.art, id)) pc.art.push(id);
    E.derive(pc); if (!silent) E.sys(S, '🗡 Tu portes désormais : ' + A.ART_ALL[id].nom + '.');
  };
  M2.pcLose = function (S, id, st) {
    const pc = S.pc; pc.art = (pc.art || []).filter((x) => x !== id);
    const b = A.BLADES[id]; if (b) delete pc.tech[b.tech];
    pc.slots = (pc.slots || []).filter((x) => pc.tech[x]);
    const it = M2.st(S).art.items; if (it[id]) { it[id].h = null; it[id].st = st || 'vacant'; }
    E.derive(pc);
  };
  // exigences pour qu’une lame accepte le héros
  M2.bladeReqPC = function (pc, id) {
    const b = A.BLADES[id], why = []; if (!b) return why;
    const sc = Math.max(0, 4 - (pc.rankIdx || 0)); // une lame se mérite : exigences allégées pour un jeune shinobi
    for (const k in ((b.req || {}).stat || {})) { const need = Math.max(2, b.req.stat[k] - sc); if (pc.stats[k] < need) why.push(A.STAT_NAME[k] + ' ' + need + ' requise (tu as ' + pc.stats[k] + ')'); }
    if (b.req && b.req.aff && !has(pc.aff, b.req.aff)) why.push('affinité ' + b.req.aff + ' requise');
    if (b.req && b.req.ckMax && pc.chakraMax < b.req.ckMax - sc * 8) why.push('réserve de chakra ≥ ' + (b.req.ckMax - sc * 8) + ' (tu as ' + pc.chakraMax + ')');
    if (b.req && b.req.spec && !b.req.spec.some((s) => has(pc.specs, s))) why.push('discipline : Maître des sceaux ou Maître d’armes');
    if (id === 'samehada' && pc.clan !== 'hoshigaki' && pc.stats.volonte < 5 - sc) why.push('la lame ne reconnaît que les Hoshigaki ou une Volonté ≥ ' + (5 - sc));
    return why;
  };
  M2.bladeReq = (S, id) => M2.bladeReqPC(S.pc, id);
  const oldDerive = E.derive;
  E.derive = function (pc) {
    oldDerive(pc);
    const arts = (pc.art || []).slice(), g = pc.gear || {};
    arts.forEach((id) => { const b = A.BLADES[id]; if (!b || !pc.tech) return; const ok = !M2.bladeReqPC(pc, id).length; if (ok && !pc.tech[b.tech]) pc.tech[b.tech] = { m: 1, u: 0 }; else if (!ok && pc.tech[b.tech]) delete pc.tech[b.tech]; });
    if (!arts.length && !Object.keys(g).length) return pc;
    const m = (pc.mods = Object.assign({}, pc.mods)), add = (mm) => Object.keys(mm || {}).forEach((k) => { if (k === 'hp') pc.hpMax += mm.hp; else if (k === 'ck') pc.chakraMax += mm.ck; else m[k] = (m[k] || 0) + mm[k]; });
    arts.forEach((id) => { const a = A.ART_ALL[id]; if (a && !(pc.artBroken && pc.artBroken[id]) && !(A.BLADES[id] && M2.bladeReqPC(pc, id).length)) add(a.m); });
    Object.keys(g).forEach((sl) => { const o = g[sl], d = o && A.GEAR[o.id]; if (d && o.dur > 0) add(d.m); });
    pc.hp = cl(pc.hp == null ? pc.hpMax : pc.hp, 1, pc.hpMax); pc.chakra = cl(pc.chakra == null ? pc.chakraMax : pc.chakra, 0, pc.chakraMax);
    return pc;
  };
  // Les lames pèsent sur le corps : drain de chakra, fatigue
  const oldAdv = E.advance;
  E.advance = function (S, hours) {
    const r = oldAdv.apply(this, arguments), pc = S.pc;
    if (pc && pc.art && pc.art.length && hours > 0) pc.art.forEach((id) => { const b = A.BLADES[id]; if (!b || (pc.artBroken && pc.artBroken[id])) return; if (b.ckHr) pc.chakra = Math.max(0, pc.chakra - b.ckHr * hours); if (b.fatigue) pc.fatigue = cl(pc.fatigue + b.fatigue * hours, 0, 100); });
    return r;
  };

  /* ================= ERMITES : maître et disciple ================= */
  M2.sageInfo = function (S, v) {
    const m = M2.st(S), out = [];
    (A.SAGE2[v] || []).forEach((spec) => {
      const sp = A.SPECS[spec]; if (!sp) return;
      const hs = M2.reg(S, v).filter((n) => has(n.uq, spec) && n.alive !== false).sort((a, b) => b.age - a.age);
      const rec = (m.sage[spec] = m.sage[spec] || { pupil: null });
      const master = hs[0] || null;
      let pupil = rec.pupil && S.npcs[rec.pupil] && S.npcs[rec.pupil].alive !== false ? S.npcs[rec.pupil] : (hs[1] || null);
      if (pupil && master && pupil.id === master.id) pupil = null;
      out.push({ spec, nom: sp.nom, master, pupil, all: hs });
    });
    return out;
  };
  M2.sageTick = function (S) {
    const m = M2.st(S);
    A.VILLAGE_IDS.forEach((v) => {
      M2.sageInfo(S, v).forEach((s) => {
        const rec = m.sage[s.spec];
        if (!s.master) { // aucun ermite vivant : la montagne en appelle un
          const c = M2.reg(S, v).filter((n) => n.alive !== false && n.age >= 22 && n.age <= 55 && !(n.uq && n.uq.length) && !n.jin && !n.fixed && n.role !== 'enfant').sort((a, b) => (b.tal - a.tal) || (b.rk || 0) - (a.rk || 0))[0];
          if (c) { c.uq = (c.uq || []).concat(s.spec); c.titre = c.titre || s.nom; M2.news(S, v, M2.name(S, c) + ' a répondu à l’appel du mont et devient ' + s.nom + '.', 'ermite'); }
          return;
        }
        if (s.pupil) { s.pupil.master = s.master.id; s.master.pupil = s.pupil.id; rec.pupil = s.pupil.id; return; }
        // choisit un élève : la génération suivante, ou celle d’après
        const c = M2.reg(S, v).filter((n) => n.alive !== false && n.age >= 8 && n.age <= 24 && n.age <= s.master.age - 22 && (n.tal || 0) >= 2 && !(n.uq && n.uq.length) && !n.jin && !n.pupilOf).sort((a, b) => (b.tal - a.tal) || (a.age - b.age))[0];
        if (c) { rec.pupil = c.id; c.pupilOf = s.spec; c.master = s.master.id; s.master.pupil = c.id; M2.news(S, v, M2.name(S, s.master) + ', ' + s.nom + ', a choisi ' + M2.name(S, c) + ' pour héritier de son art.', 'ermite'); }
      });
    });
  };

  /* ================= TITRES ET RÉVÉLATION ================= */
  // Ce que l’on peut savoir publiquement d’un habitant (jamais un jinchūriki).
  M2.titles = function (S, n) {
    const out = [];
    if (!n) return out;
    if (n.pow === 'kage' || n.fixed === 'kage') out.push((V(n.village) || {}).kage || 'Chef du village');
    else if (n.pow === 'conseil') out.push('Conseiller du village');
    else if (n.pow === 'commandant') out.push('Commandant');
    if (n.chef) out.push('Chef du clan ' + ((A.CLANS[n.clan] || {}).nom || ''));
    (n.uq || []).forEach((id) => { const sp = A.SPECS[id]; if (!sp) return; if (sp.kind === 'ermite') { const info = M2.sageInfo(S, n.village).find((s) => s.spec === id); out.push(sp.nom + (info && info.master && info.master.id === n.id ? ' (maître)' : ' (disciple)')); } else if (sp.kind === 'signature') out.push('Détenteur de ' + sp.nom); });
    (n.art || []).forEach((id) => { const a = A.ART_ALL[id]; if (a) out.push(a.blade ? 'Porteur de ' + a.nom + ' — l’un des Sept Épéistes' : 'Garde ' + a.nom); });
    if (n.pupilOf && A.SPECS[n.pupilOf]) out.push('Disciple de ' + A.SPECS[n.pupilOf].nom);
    return out;
  };
  M2.reveal = function (S, n) {
    if (!n || n.tseen) return;
    const t = M2.titles(S, n); if (!t.length) return;
    n.tseen = 1;
    E.narr(S, ['Quelqu’un souffla à l’oreille de ' + S.pc.name + ' : « ' + (n.sex === 'f' ? 'Elle' : 'Lui') + ', c’est ' + t.join(', ') + '. »'], 'dial');
    E.note(S, 'Tu as appris que ' + M2.name(S, n) + ' est ' + t[0] + '.');
  };
  const oldTalkTo = E.talkTo;
  E.talkTo = function (S, id) { const r = oldTalkTo.apply(this, arguments); try { if (S.mode === 'dialogue') M2.reveal(S, S.npcs[id]); } catch (e) { /* rien */ } return r; };

  /* ================= SUCCESSIONS, VOLS, ATTRIBUTIONS (tick mensuel) ================= */
  const lostWords = ['a disparu dans la nuit', 'a été dérobé par des inconnus', 'n’est plus dans son coffre'];
  M2.heirs = function (S, id) {
    const art = A.ART_ALL[id], out = [];
    if (art.kind === 'clan') {
      const cur = M2.st(S).art.items[id], hold = cur && cur.h;
      M2.reg(S, art.v).filter((n) => n.clan === art.clan && n.age >= 16 && n.id !== hold && n.alive !== false).forEach((n) => out.push({ id: n.id, s: M2.fit(S, n, art) + (n.disp > 0 ? 0 : 0) + (n.fixed === 'family' ? 1.5 : 0) }));
      const pc = S.pc;
      if (pc.clan === art.clan && pc.village === art.v && pc.age >= 16) out.push({ id: 'pc', s: (pc.origin === 'chef_clan' ? 8 : 0) + pc.rankIdx * 1.6 + (pc.stats[art.pref] || 1) * 2 + (pc.genie ? 2 : 0) + 1 + (S.npcs[hold] ? Math.max(-2, Math.min(4, S.npcs[hold].disp / 20)) : 0) });
    }
    return out.sort((a, b) => b.s - a.s);
  };
  M2.succeed = function (S, id, why) {
    const m = M2.st(S), it = m.art.items, o = it[id], art = A.ART_ALL[id]; if (!o) return;
    const old = o.h && o.h !== 'pc' ? S.npcs[o.h] : null; if (old) unhold(S, id);
    let to = null;
    if (art.kind === 'clan') { const h = M2.heirs(S, id)[0]; to = h ? h.id : null; }
    else if (art.blade) {
      const pup = old && old.pupil && S.npcs[old.pupil];
      if (pup && pup.alive !== false && (pup.rk || 0) >= 4) to = pup.id;
      else { const c = M2.reg(S, 'kiri').filter((n) => MIL(n) && (n.rk || 0) >= 5 && n.age < 60 && n.alive !== false && !(n.art || []).some((x) => A.BLADES[x])).sort((a, b) => M2.fit(S, b, art) - M2.fit(S, a, art))[0]; to = c ? c.id : null; }
    } else { const c = M2.reg(S, art.v).filter((n) => MIL(n) && (n.rk || 0) >= art.rank && n.alive !== false && n.age < 66 && !(n.art || []).length).sort((a, b) => M2.fit(S, b, art) - M2.fit(S, a, art))[0]; to = c ? c.id : null; }
    if (to === 'pc') { M2.pcGet(S, id, true); m.art.pending = 'inherit:' + id; E.narr(S, ['On te fit venir. Devant les anciens, ' + (old ? M2.name(S, old) : 'le chef') + ' te tendit **' + art.nom + '** : « C’est toi, le plus digne. Ne le fais pas mentir. »']); E.sys(S, '🏯 Tu hérites de la relique de ton clan : ' + art.nom + '.'); m.art.pending = null; M2.news(S, art.v, M2.name(S, { full: S.pc.name }) + ' a hérité de ' + art.nom + '.', 'relique'); return; }
    if (to && art.kind === 'clan') { if (old) old.chef = 0; S.npcs[to].chef = 1; S.npcs[to].titre = 'chef du clan'; }
    if (to) { give(S, id, S.npcs[to]); M2.news(S, art.v, art.nom + ' passe de ' + (old ? M2.name(S, old) : 'son ancien porteur') + ' à ' + M2.name(S, S.npcs[to]) + (art.kind === 'clan' ? ' : le clan l’a jugé le plus digne.' : '.'), 'relique'); }
    else { o.st = 'vacant'; M2.news(S, art.v, art.nom + ' attend un porteur.', 'relique'); }
  };
  M2.artTick = function (S) {
    const m = M2.st(S); if (!m.art.items) { M2.artInit(S); if (!m.art.items) return; }
    const it = m.art.items, yr = Math.floor(abs(S) / 360);
    Object.keys(it).forEach((id) => {
      const o = it[id], art = A.ART_ALL[id]; if (!o) return;
      if (o.h && o.h !== 'pc') {
        const n = S.npcs[o.h];
        if (!n || n.alive === false || n.gone) return M2.succeed(S, id, 'mort');
        if (art.kind === 'clan' && n.age >= 70 && A.chance(0.25)) return M2.succeed(S, id, 'retraite');
        if (art.blade && n.age >= 38 && !n.pupil) { const c = M2.reg(S, 'kiri').filter((x) => x.alive !== false && x.age >= 12 && x.age <= 32 && (x.tal || 0) >= 2 && !x.pupilOf && !(x.art || []).length && x.id !== n.id).sort((a, b) => M2.fit(S, b, art) - M2.fit(S, a, art))[0]; if (c) { n.pupil = c.id; c.pupilOf = id; M2.news(S, 'kiri', M2.name(S, n) + ' prend ' + M2.name(S, c) + ' comme élève : un jour, ' + art.nom + ' sera à ' + (c.sex === 'f' ? 'elle' : 'lui') + '.', 'relique'); } }
      }
    });
    if (m.art.year !== yr) { // une fois par an : attributions, vols
      m.art.year = yr;
      Object.keys(it).forEach((id) => {
        const o = it[id], art = A.ART_ALL[id];
        if (o.st === 'vacant' && art.kind !== 'clan' && A.chance(0.5)) M2.succeed(S, id, 'attribution');
        else if (o.st === 'held' && o.h && o.h !== 'pc' && art.kind !== 'clan' && A.chance(0.05)) M2.steal(S, id);
        else if (o.st === 'held' && o.h && o.h !== 'pc' && art.kind === 'clan' && A.chance(0.02)) M2.steal(S, id);
      });
      M2.sageTick(S);
    }
  };
  // un vol : l’artefact change de village (ou disparaît) et donne de quoi faire parler la guerre
  M2.steal = function (S, id) {
    const m = M2.st(S), o = m.art.items[id], art = A.ART_ALL[id], from = o.v; if (!from) return;
    const others = A.VILLAGE_IDS.filter((v) => v !== from).sort((a, b) => A.dist(from, a) - A.dist(from, b)).slice(0, 4);
    const thief = A.pick(others); unhold(S, id, 'stolen'); o.v = thief; o.from = from;
    m.art.ops.push({ id: 'op' + (m.art.ops.length + 1) + '_' + abs(S), art: id, from, thief, day: abs(S), open: 1 });
    M2.news(S, from, art.nom + ' ' + A.pick(lostWords) + '. On soupçonne ' + V(thief).court + '.', 'vol');
    if (M2.warCause) M2.warCause(S, 'artefact', from, thief, { art: id });
  };
  M2.opsFor = (S, v) => (M2.st(S).art.ops || []).filter((o) => o.open && (o.from === v || o.thief === v));
  // l’opération réussit : la relique rentre au bercail, ou change de main pour de bon
  M2.opDone = function (S, op, ok) {
    const m = M2.st(S), o = m.art.items[op.art]; op.open = 0; if (!ok) { op.open = 1; return; }
    const art = A.ART_ALL[op.art];
    if (S.pc.village === op.from) { o.st = 'vacant'; o.v = op.from; M2.news(S, op.from, art.nom + ' est de retour au village.', 'relique'); }
    else { o.st = 'vacant'; o.v = S.pc.village; M2.news(S, S.pc.village, art.nom + ' a été rapporté au village.', 'relique'); }
    if (S.pc.village === op.from || S.pc.village === op.thief) { /* le chef attribuera */ }
  };

  /* ---------- Hooks monde ---------- */
  const oldNC = E.newCampaign;
  E.newCampaign = function (cfg) { const S = oldNC.apply(this, arguments); try { M2.st(S); M2.artInit(S); M2.sageTick(S); } catch (e) { if (G.console) G.console.warn('m2.art', e); } return S; };
  const oldND = E.newDay;
  E.newDay = function (S) {
    const r = oldND.apply(this, arguments);
    try {
      const m = M2.st(S); if (!m.art.items) M2.artInit(S);
      const d = abs(S); if (d % 30 === 7) M2.artTick(S);
      // Samehada a faim
      if (S.pc.art && has(S.pc.art, 'samehada') && m.art.items.samehada) {
        const b = A.BLADES.samehada, fed = m.art.items.samehada.fed || d;
        if (d - fed > b.feedDays && (d - fed) % 3 === 0) { S.pc.chakra = 0; S.pc.hp = Math.max(1, S.pc.hp - Math.round(S.pc.hpMax * 0.1)); S.pc.stress = cl((S.pc.stress || 0) + 8, 0, 100); E.sys(S, '🦈 Samehada, affamée, se nourrit de toi : chakra à zéro, −10 % PV. Fais-la manger au combat.'); }
      }
    } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.art.day', e); }
    return r;
  };
})();
