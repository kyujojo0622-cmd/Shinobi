/* Atlas GM FR — Voies de progression : dôjutsu, ermite, bête, portes, sceaux…
   Un moteur de paliers : conditions précises, entraînement, épreuves, risques, déclencheurs d’événements.
   Les PNJ en portent aussi les marques (yeux, savoir-faire) : maîtres, donneurs d’yeux, rumeurs. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, D = A.G, W = A.W, C = A.C;
  const P = (A.PRG = { TRACKS: {}, ORDER: [] });
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const GRN = (i) => (A.GRADES[i] ? A.GRADES[i].nom : '?');
  const say = (S, t, x) => A.say(t, A.ctx(S, x));
  const narr = (S, t, k) => E.narr(S, [say(S, t)], k);
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h % 100; };
  P.hash = hash;
  /** Lieux types : où l’on peut travailler chaque famille de gestes. */
  P.PLACES = { dojo: ['terrain', 'clan', 'sauvage', 'lisiere', 'academie'], calme: ['temple', 'lisiere', 'sauvage', 'clan'], nature: ['sauvage', 'temple', 'lisiere'], etude: ['archive', 'maison', 'academie', 'clan', 'temple'], tout: null };
  const PLACE_NAME = { terrain: 'un terrain d’entraînement', clan: 'le quartier du clan', sauvage: 'les terres sauvages', lisiere: 'une lisière', academie: 'l’académie', temple: 'un temple', archive: 'les archives', maison: 'ta maison' };
  const placeTxt = (list) => (list ? list.map((x) => PLACE_NAME[x] || x).join(', ') : 'n’importe où');

  P.def = function (T) { P.TRACKS[T.id] = T; P.ORDER.push(T.id); return T; };
  P.get = function (pc, id) { pc.pg = pc.pg || {}; return pc.pg[id] || (pc.pg[id] = { st: 0, xp: 0, n: 0, m: 0, since: 0 }); };
  const ZERO = { st: 0, xp: 0, n: 0, m: 0 };
  P.st = (pc, id) => (pc.pg && pc.pg[id]) || ZERO;
  P.sage = (pc) => (pc.specs || []).find((s) => s.indexOf('s_') === 0) || null;
  P.rel = (pc) => (pc.pgi = pc.pgi || {});

  /* ================= Conditions ================= */
  P.chk = function (S, a) {
    const pc = S.pc; let ok = true, txt = '';
    if (a.rank != null) { ok = pc.rankIdx >= a.rank; txt = 'Grade : ' + GRN(a.rank) + ' ou plus'; }
    else if (a.age != null) { ok = pc.age >= a.age; txt = 'Avoir ' + a.age + ' ans'; }
    else if (a.stat) { const ks = Object.keys(a.stat); ok = ks.every((k) => pc.stats[k] >= a.stat[k]); txt = ks.map((k) => A.STAT_NAME[k] + ' ' + a.stat[k]).join(', '); }
    else if (a.aff) { const l = [].concat(a.aff); ok = l.every((x) => has(pc.aff, x)); txt = 'Affinité ' + l.join(' + '); }
    else if (a.track) { const T = P.TRACKS[a.track[0]], n = a.track[1]; ok = P.st(pc, a.track[0]).st >= n; txt = (T ? T.nom : a.track[0]) + ' : ' + ((T && T.stages[n - 1]) ? T.stages[n - 1].nom : 'palier ' + n); }
    else if (a.tech) { ok = !!pc.tech[a.tech]; txt = 'Connaître « ' + (A.TECH[a.tech] ? A.TECH[a.tech].nom : a.tech) + ' »'; }
    else if (a.spec) { ok = has(pc.specs, a.spec); txt = 'Voie : ' + (A.SPECS[a.spec] ? A.SPECS[a.spec].nom : a.spec); }
    else if (a.prog) { const id = a.prog.id === 'SAGE' ? P.sage(pc) : a.prog.id; ok = !!id && (pc.prog[id] || 0) >= a.prog.min; txt = 'Voie d’ermite à ' + a.prog.min + ' %'; }
    else if (a.jin) { const j = pc.jin; ok = !!j; if (j) { if (a.jin.bond != null && j.bond < a.jin.bond) ok = false; if (a.jin.rage != null && j.rage > a.jin.rage) ok = false; if (a.jin.seal != null && j.seal < a.jin.seal) ok = false; if (a.jin.talks != null && j.talks < a.jin.talks) ok = false; }
      txt = 'Bête : ' + [a.jin.bond != null ? 'lien ' + a.jin.bond : '', a.jin.talks != null ? a.jin.talks + ' échanges' : '', a.jin.rage != null ? 'rage ≤ ' + a.jin.rage : '', a.jin.seal != null ? 'sceau ≥ ' + a.jin.seal : ''].filter(Boolean).join(', '); }
    else if (a.relic) { ok = !!P.rel(pc)[a.relic]; txt = 'Posséder : ' + (P.RELICS[a.relic] || a.relic); }
    else if (a.flag) { ok = !!S.flags[a.flag]; txt = a.t || a.flag; }
    else if (a.mentor) { ok = (P.st(pc, a.mentor).m || 0) >= 1 || (!!a.alt && !!a.alt(S, pc)); txt = 'Un maître t’a montré la voie' + (a.alt ? ' (ou génie / sang)' : ''); }
    else if (a.vision != null) { const g = P.st(pc, 'sharingan'); ok = (g.vision == null ? 100 : g.vision) <= a.vision; txt = 'Vue déclinante (≤ ' + a.vision + ' %)'; }
    else if (a.store != null) { ok = (P.st(pc, 'iryo').store || 0) >= a.store; txt = 'Réserve de chakra stockée : ' + a.store + ' jours'; }
    else if (a.days != null) { ok = true; txt = ''; }
    else if (a.stressMax != null) { ok = (pc.stress || 0) <= a.stressMax; txt = 'Stress ≤ ' + a.stressMax; }
    else if (a.ryo != null) { ok = pc.ryo >= a.ryo; txt = a.ryo + ' ryō'; }
    else if (a.fn) { ok = !!a.fn(S, pc); txt = a.t || '…'; }
    if (a.t && !a.flag) txt = a.t;
    return { ok, txt, late: !!a.late };
  };
  P.checks = (S, stg) => (stg.need || []).map((a) => P.chk(S, a));
  P.RELICS = { cellules_hashirama: 'des cellules du Premier Hokage (Mokuton)', oeil_sharingan: 'un œil de Sharingan greffable' };

  /* ================= État d’une voie ================= */
  P.avail = (S, T) => { try { return !!T.avail(S, S.pc); } catch (e) { return false; } };
  P.visible = (S) => P.ORDER.map((id) => P.TRACKS[id]).filter((T) => P.st(S.pc, T.id).st > 0 || P.avail(S, T));
  P.status = function (S, T) {
    const pc = S.pc, g = P.st(pc, T.id), stg = T.stages[g.st] || null;
    if (!stg) return { g, stg: null, done: true, checks: [], ok: true, state: 'done' };
    const checks = P.checks(S, stg), ok = checks.every((c) => c.ok), pre = checks.filter((c) => !c.late).every((c) => c.ok);
    const state = stg.how === 'auto' ? (ok ? 'auto' : 'wait') : stg.how === 'shock' ? 'event' : stg.how === 'ritual' ? (ok ? 'rite' : 'wait') : (!pre ? 'wait' : g.xp >= 100 ? 'ready' : 'train');
    return { g, stg, done: false, checks, ok, pre, state };
  };

  /* ================= Franchir un palier ================= */
  P.advance = function (S, T, quiet) {
    const pc = S.pc, g = P.get(pc, T.id), stg = T.stages[g.st]; if (!stg) return false;
    g.st++; g.xp = 0; g.n = 0; g.m = 0; g.since = abs(S);
    const gr = stg.grant || {};
    (gr.tech || []).forEach((id) => { if (A.TECH[id]) E.addTech(pc, id, true); });
    if (gr.stat) Object.keys(gr.stat).forEach((k) => { pc.stats[k] = Math.min(12, pc.stats[k] + gr.stat[k]); });
    if (gr.scar) (pc.scars = pc.scars || []).push(gr.scar);
    if (gr.fn) gr.fn(S, pc, g, T);
    if (E.autoEquip) E.autoEquip(pc);
    E.derive(pc);
    if (!quiet) {
      if (stg.narr) narr(S, stg.narr);
      E.sys(S, '📈 ' + T.nom + ' — palier atteint : ' + stg.nom + (gr.tech && gr.tech.length ? ' · ' + gr.tech.filter((id) => A.TECH[id]).map((id) => '« ' + A.TECH[id].nom + ' »').join(', ') : '') + '.');
      E.note(S, T.nom + ' : ' + stg.nom + '.');
      if (stg.rumor) { try { L.news(S, S.pc.village, say(S, stg.rumor), 'prog'); } catch (e) { /* rien */ } }
    }
    return true;
  };
  /** Paliers « automatiques » : dès que les conditions sont réunies (lien avec la bête, voie d’ermite, grade…). */
  P.auto = function (S) {
    let any = false;
    for (let guard = 0; guard < 12; guard++) {
      let moved = false;
      P.ORDER.forEach((id) => {
        const T = P.TRACKS[id]; if (!(P.st(S.pc, id).st > 0 || P.avail(S, T))) return;
        const s = P.status(S, T); if (s.stg && s.stg.how === 'auto' && s.ok) { P.advance(S, T); moved = true; any = true; }
      });
      if (!moved) break;
    }
    return any;
  };
  P.missing = (S, T) => { const s = P.status(S, T); return s.checks.filter((c) => !c.ok).map((c) => c.txt); };

  /* ================= Entraînement ================= */
  const BANK = {
    dojutsu: ['<nom> fixa le mouvement lent d’une feuille jusqu’à ce que le regard apprenne à n’en rien perdre. Le monde ralentit, un peu, à chaque heure.', 'Des heures face aux gestes d’un partenaire : lire l’épaule avant le coup, le souffle avant le geste. <nom> sentit ses yeux brûler, puis s’habituer.', '<nom> s’exerça à ne plus cligner, à ne plus fuir ce que les yeux voyaient. La fatigue vint tard, et pesa lourd.'],
    nature: ['<nom> resta immobile à écouter ce qu’on n’entend pas. Les heures coulèrent, et quelque chose répondit, tout doucement.', 'Jeûne, silence, patience : <nom> attendit que le monde cesse de faire du bruit autour de lui.', 'Une journée sans rien produire, ce qui était justement le but. La nature tolère un peu mieux ceux qui savent attendre.'],
    corps: ['<nom> répéta le geste jusqu’à ce que les muscles tremblent, puis encore une fois. Les limites, ça se repousse à l’usure.', 'Série après série, <nom> n’écouta plus la douleur que pour savoir où s’arrêter, et chaque jour un peu plus loin.', 'Sueur, poussière, souffle court : un entraînement sans éclat, mais qui laisse des traces dans le corps.'],
    chakra: ['<nom> concentra son chakra en un point, le comprima, le relâcha, recommença. Rien d’éclatant : un contrôle qui se construit à la patience.', 'Des heures à tenir une forme impossible dans la paume. Quand elle se défit, <nom> savait ce qu’il n’avait pas fait.', '<nom> s’épuisa à doser sans trahir : trop de chakra, et tout éclatait ; trop peu, et rien ne tenait.'],
    bete: ['<nom> ferma les yeux et descendit dans son propre silence. Quelque chose, tout au fond, écoutait.', 'Une longue séance dans le noir de l’esprit : la bête gronda, puis se tut, puis ne se tut plus tout à fait.'],
    savoir: ['<nom> étudia, griffonna, détruisit ses brouillons et recommença. Le geste fut d’abord une idée, puis un trait, puis une habitude.', 'Les parchemins s’empilèrent. Chaque formule exacte rendait la suivante un peu moins impossible.'],
    mal: ['<nom> reprit l’exercice avec méthode. Rien de spectaculaire, mais le travail se déposait, couche après couche.']
  };
  P.practice = function (S, tid, mentor) {
    const T = P.TRACKS[tid], pc = S.pc; S.menu = null; if (!T) return;
    const s = P.status(S, T);
    if (s.done) { narr(S, 'Cette voie est accomplie : il n’y a plus de palier à gagner, seulement à vivre avec.'); return; }
    const stg = s.stg;
    if (stg.how !== 'train') { narr(S, P.howText(S, T, stg)); return; }
    const pl = stg.place === undefined ? (T.place === undefined ? P.PLACES.dojo : T.place) : stg.place, P0 = E.here(S);
    if (pl && pl.indexOf(P0.type) < 0) { narr(S, 'Ce travail ne se fait pas ici. Il demande : ' + placeTxt(pl) + '.'); return; }
    if (!s.pre) { narr(S, 'Tu n’es pas encore en mesure de t’y attaquer. Il manque : ' + s.checks.filter((c) => !c.ok && !c.late).map((c) => c.txt).join(' · ') + '.'); return; }
    const key = 'prg_' + tid + '_' + S.world.year + '_' + S.world.day;
    if (S.flags[key]) { narr(S, '<nom> n’avait plus rien à donner aujourd’hui pour cette voie. Demain, l’esprit frais.'); return; }
    S.flags[key] = 1;
    E.advance(S, stg.hours || 4); E.applyFx(S, { fat: stg.fat || 12 });
    const r = E.rollCheck(S, stg.stat || 'volonte', stg.dc || 9);
    let gain = (100 / (stg.sessions || 8)) * (0.75 + A.rng() * 0.5) * (r.ok ? 1.2 : 0.8) * (pc.genie ? 1.2 : 1) * (mentor ? 1.8 : 1);
    gain = Math.max(2, Math.round(gain)); const g = P.get(pc, tid), before = g.xp; g.xp = Math.min(100, g.xp + gain); g.n++;
    if (mentor) g.m = (g.m || 0) + 1;
    narr(S, A.pick(BANK[stg.bank || T.bank || 'mal']));
    E.sys(S, T.nom + ' — ' + stg.nom + ' : ' + Math.round(g.xp) + ' % (+' + gain + ')' + (mentor ? ' · avec un maître' : ''));
    E.gainXp(S, 2 + Math.floor((pc.rankIdx || 0) / 3));
    if (before < 100 && g.xp >= 100) P.tryBreak(S, T);
    else if (A.chance(0.1)) E.maybeEvent && E.maybeEvent(S, 'explore');
  };
  /** La barre est pleine : reste à franchir (ou non) le palier. */
  P.tryBreak = function (S, T) {
    const s = P.status(S, T), stg = s.stg; if (!stg) return;
    if (!s.ok) { narr(S, 'Le geste est là, mais pas tout ce qu’il faut autour : ' + s.checks.filter((c) => !c.ok).map((c) => c.txt).join(' · ') + '.'); return; }
    if (stg.risk) {
      const r = E.rollCheck(S, stg.risk.stat || 'volonte', stg.risk.dc || 12);
      if (!r.ok) { P.fail(S, T, stg.risk.fail || {}); const g = P.get(S.pc, T.id); g.xp = 70; return; }
    }
    P.advance(S, T);
  };
  P.fail = function (S, T, f) {
    const pc = S.pc; f = f || {};
    if (f.text) narr(S, f.text);
    if (f.hp) { pc.hp = Math.max(1, pc.hp - Math.round(pc.hpMax * f.hp)); }
    if (f.stress) pc.stress = cl((pc.stress || 0) + f.stress, 0, 100);
    if (f.fat) E.applyFx(S, { fat: f.fat });
    if (f.stat) Object.keys(f.stat).forEach((k) => { pc.stats[k] = Math.max(1, pc.stats[k] + f.stat[k]); });
    if (f.scar) (pc.scars = pc.scars || []).push(f.scar);
    if (f.jin && pc.jin) { pc.jin.rage = cl(pc.jin.rage + (f.jin.rage || 0), 0, 100); pc.jin.seal = cl(pc.jin.seal + (f.jin.seal || 0), 0, 100); pc.jin.bond = cl(pc.jin.bond + (f.jin.bond || 0), 0, 100); }
    if (f.death && S.settings.permadeath && A.chance(f.death)) { S.dead = true; E.narr(S, ['*Il n’y eut pas de réveil. L’histoire de ' + pc.name + ' s’arrête ici.*']); return; }
    if (f.hours) E.advance(S, f.hours);
    E.sys(S, '⚠ ' + T.nom + ' — échec' + (f.hp ? ' (−' + Math.round(f.hp * 100) + ' % PV)' : '') + '.');
    E.derive(pc);
  };
  P.howText = function (S, T, stg) {
    if (stg.how === 'shock') return stg.hint || 'Ce palier ne s’obtient pas en s’entraînant : il vient d’un choc, d’un moment où tout bascule.';
    if (stg.how === 'ritual') return 'Ce palier demande une épreuve. Ouvre le menu de la voie pour la tenter quand tu es prêt.';
    if (stg.how === 'auto') return 'Ce palier viendra de lui-même quand les conditions seront réunies : ' + P.checks(S, stg).filter((c) => !c.ok).map((c) => c.txt).join(' · ') + '.';
    return '';
  };

  /* ================= Épreuves ================= */
  P.ritual = function (S, tid, arg) {
    const T = P.TRACKS[tid], pc = S.pc; S.menu = null; if (!T) return;
    const s = P.status(S, T); if (s.done) return;
    const stg = s.stg, rit = stg.rit; if (!rit) { narr(S, P.howText(S, T, stg)); return; }
    const pl = rit.place === undefined ? P.PLACES.calme : rit.place, P0 = E.here(S);
    if (pl && pl.indexOf(P0.type) < 0) { narr(S, 'Cette épreuve ne se tente pas ici. Il faut : ' + placeTxt(pl) + '.'); return; }
    if (!s.ok) { narr(S, 'Tu n’es pas prêt. Il manque : ' + s.checks.filter((c) => !c.ok).map((c) => c.txt).join(' · ') + '.'); return; }
    if (rit.choose && arg == null) { const items = rit.choose(S, pc); if (!items.length) { narr(S, rit.noChoice || 'Il te manque ce qu’il faut pour tenter cela.'); return; } S.menu = { title: stg.nom, items: items.map((i) => ({ label: i.label, t: 'prg_rit', arg: tid + '|' + i.arg, hint: i.hint })).concat([{ label: '↩ Renoncer', t: 'menu_prg' }]) }; return; }
    const key = 'prgr_' + tid + '_' + S.world.year + '_' + S.world.day; if (S.flags[key]) { narr(S, 'Pas deux fois dans la même journée : le corps et l’esprit n’y survivraient pas.'); return; } S.flags[key] = 1;
    if (rit.cost && rit.cost.ryo) pc.ryo -= rit.cost.ryo;
    if (rit.cost && rit.cost.relic) delete P.rel(pc)[rit.cost.relic];
    E.advance(S, rit.hours || 6);
    if (rit.text) narr(S, rit.text);
    let ok;
    if (rit.run) ok = rit.run(S, pc, arg);
    else { const dc = typeof rit.dc === 'function' ? rit.dc(S, pc) : (rit.dc || 12); ok = E.rollCheck(S, rit.stat || 'volonte', dc).ok; }
    if (ok) P.advance(S, T); else P.fail(S, T, rit.fail || {});
  };

  /* ================= Déclencheurs ================= */
  P.trigger = function (S, ev) {
    const pc = S.pc; let any = false;
    P.ORDER.forEach((id) => {
      const T = P.TRACKS[id]; if (!(P.st(pc, id).st > 0 || P.avail(S, T))) return;
      const s = P.status(S, T); if (!s.stg) return; const stg = s.stg;
      if (stg.how === 'shock' && has(stg.on, ev)) { if (s.ok) { P.advance(S, T); any = true; } }
      else if (stg.how === 'train' && stg.boost && stg.boost[ev] && s.pre) { const g = P.get(pc, id); g.xp = Math.min(100, g.xp + stg.boost[ev]); E.sys(S, T.nom + ' : le choc a fait avancer la voie (+' + stg.boost[ev] + ' %).'); if (g.xp >= 100) P.tryBreak(S, T); }
    });
    return any;
  };
  /** Les proches de l’héros : famille, couple, très bons amis. */
  P.closeOnes = function (S) {
    const pc = S.pc, out = {};
    (S.cast && S.cast.family || []).forEach((id) => (out[id] = 1));
    (S.life && S.life.kids || []).forEach((id) => (out[id] = 1));
    Object.values(S.npcs).forEach((n) => { if (n.rs === 'couple' || n.rs === 'marie' || (n.disp >= 80 && n.met >= 5)) out[n.id] = 1; });
    return out;
  };

  /* ================= Mods, synchronisation ================= */
  P.collect = function (pc) {
    const M = { chk: {} };
    Object.keys(pc.pg || {}).forEach((id) => {
      const T = P.TRACKS[id], g = pc.pg[id]; if (!T) return;
      for (let i = 0; i < g.st && i < T.stages.length; i++) { const m = (T.stages[i].grant || {}).mods; if (!m) continue; Object.keys(m).forEach((k) => { if (k === 'chk') Object.keys(m.chk).forEach((s) => (M.chk[s] = (M.chk[s] || 0) + m.chk[s])); else M[k] = (M[k] || 0) + m[k]; }); }
    });
    const sg = pc.pg && pc.pg.sharingan; if (sg && sg.st >= 4 && sg.st < 5) { const v = sg.vision == null ? 100 : sg.vision; if (v < 60) M.chk.perception = (M.chk.perception || 0) - (v <= 0 ? 4 : v < 30 ? 2 : 1); }
    return M;
  };
  P.sync = function (S, pc) {
    pc = pc || S.pc; if (!pc.pgv) return;
    P.ORDER.forEach((id) => {
      const T = P.TRACKS[id], g = P.st(pc, id);
      // techniques de voie : présentes si le palier est atteint, retirées sinon
      Object.keys(T.own || {}).forEach((tid) => {
        const need = T.own[tid], blind = id === 'sharingan' && g.blind;
        if (g.st >= need && !blind) { if (!pc.tech[tid] && A.TECH[tid]) E.addTech(pc, tid, true); }
        else if (T.strict && pc.tech[tid]) { delete pc.tech[tid]; const i = pc.slots.indexOf(tid); if (i >= 0) pc.slots.splice(i, 1); }
      });
      // paliers tardifs : une technique qui attend un grade
      for (let i = 0; i < g.st && i < T.stages.length; i++) (T.stages[i].late || []).forEach((l) => { if (!pc.tech[l.tech] && A.TECH[l.tech] && (l.rank == null || pc.rankIdx >= l.rank) && (!l.need || l.need.every((a) => P.chk(S || { pc, flags: {} }, a).ok))) { E.addTech(pc, l.tech, true); if (S) E.sys(S, '✨ ' + T.nom + ' : « ' + A.TECH[l.tech].nom + ' » devient accessible.'); } });
    });
  };
  /** À la création : un héros déjà grandi connaît déjà ses premiers paliers. */
  P.start = function (pc) {
    const S = { pc, flags: {}, world: { year: 0, day: 0 } };
    P.ORDER.forEach((id) => {
      const T = P.TRACKS[id]; let ok = false; try { ok = !!T.avail(S, pc); } catch (e) { ok = false; }
      if (!ok) return;
      for (let guard = 0; guard < 12; guard++) {
        const g = P.st(pc, id), stg = T.stages[g.st]; if (!stg || !stg.start) break;
        const st = stg.start; if ((st.rank != null && pc.rankIdx < st.rank) || (st.age != null && pc.age < st.age)) break;
        if (!(stg.need || []).every((a) => { if (a.late || a.mentor) return true; try { return P.chk(S, a).ok; } catch (e) { return false; } })) break;
        const gg = P.get(pc, id); gg.st++; const gr = stg.grant || {};
        (gr.tech || []).forEach((tid) => { if (A.TECH[tid]) E.addTech(pc, tid, true); });
        if (gr.stat) Object.keys(gr.stat).forEach((k) => { pc.stats[k] = Math.min(12, pc.stats[k] + gr.stat[k]); });
        if (gr.fn) gr.fn(null, pc, gg, T);
      }
    });
    pc.pgv = 1; P.sync(null, pc); E.derive(pc);
  };
  /** Anciennes sauvegardes : on déduit les paliers de ce que le héros savait déjà faire. */
  P.retro = function (S) {
    const pc = S.pc; if (pc.pgv) return; pc.pgv = 1; pc.pg = pc.pg || {};
    if (pc.clan === 'uchiha' && !pc.pg.sharingan) { const g = P.get(pc, 'sharingan'); g.st = pc.rankIdx >= 8 ? 3 : pc.rankIdx >= 5 ? 2 : pc.rankIdx >= 2 ? 1 : 0; }
    if (pc.clan === 'hyuga' && !pc.pg.byakugan) { const g = P.get(pc, 'byakugan'); g.st = pc.rankIdx >= 7 ? 4 : pc.rankIdx >= 3 ? 3 : pc.rankIdx >= 1 ? 2 : 1; }
    P.ORDER.forEach((id) => { const T = P.TRACKS[id]; if (T.retro) T.retro(S, pc); });
    P.sync(S, pc); P.auto(S); E.derive(pc);
  };

  /* ================= Temps ================= */
  P.daily = function (S) {
    const pc = S.pc; P.retro(S);
    const iy = P.st(pc, 'iryo'); if (iy.st >= 4) { iy.store = Math.min(1000, (iy.store || 0) + 1); }
    P.auto(S); P.sync(S, pc);
    if (S.world.day % 30 === 1) P.ageNpc(S);
  };

  /* ================= Combat : crochets ================= */
  P.onTech = function (S, id, t, text) {
    const pc = S.pc, cb = S.cb; if (!cb) return;
    // usure des yeux
    const sg = (pc.pg || {}).sharingan;
    if (t.vis && sg && sg.st === 4) {
      sg.vision = Math.max(0, (sg.vision == null ? 100 : sg.vision) - t.vis);
      if (sg.vision <= 0 && !sg.blind) { sg.blind = 1; text.push('*Tes yeux saignent : le monde se couvre d’un voile noir. Le Mangekyō t’a pris la vue.*'); P.sync(S, pc); E.derive(pc); }
      else if (sg.vision < 40) text.push('*Une brûlure sourde dans les orbites : la vue baisse (' + Math.round(sg.vision) + ' %).*');
    }
    // risque d’ermite : rester trop longtemps immobile…
    if (t.sage) {
      const em = P.st(pc, 'ermite').st;
      if (em < 5) {
        const p = Math.max(0.03, 0.17 - pc.stats.volonte * 0.012 - em * 0.015);
        if (A.chance(p)) {
          cb.petri = (cb.petri || 0) + 1;
          if (cb.petri >= 2) { text.push('*La pierre a gagné : tes jambes, tes bras, tout se fige. Tu n’as pas su doser l’énergie de la nature.*'); pc.hp = 0; }
          else { cb.pcSt.etourdi = 2; pc.hp = Math.max(1, pc.hp - Math.round(pc.hpMax * 0.2)); text.push('*L’énergie de la nature déborda : ta peau grisa, se durcit, et durant deux tours tu ne fus plus qu’une statue.*'); }
        }
      }
    }
    // Chidori sans yeux pour suivre : foncer à l’aveugle
    if (t.blind && cb) { const s2 = (sg && sg.st >= 2 && !sg.blind) || (P.st(pc, 'byakugan').st >= 2); if (!s2 && pc.stats.perception < 8 && A.chance(0.22)) { const d = Math.round(pc.hpMax * 0.12); pc.hp = Math.max(1, pc.hp - d); text.push('*Lancé à pleine vitesse, tu ne vis pas tout à fait où tu allais : l’éclair te brûla à ton tour (−' + d + ' PV).*'); } }
    // maîtrise par l’usage
    P.ORDER.forEach((tid) => {
      const g = P.st(pc, tid), T = P.TRACKS[tid], stg = T.stages[g.st]; if (!stg || stg.how !== 'train' || !stg.use || !has(stg.use, id)) return;
      cb.uses = cb.uses || {}; cb.uses[tid] = Math.min((stg.useCap || 14), (cb.uses[tid] || 0) + (stg.useGain || 4));
    });
  };
  const FOE = { entrave: ['entrave', 2], stun: ['etourdi', 1], fear: ['peur', 3], confuse: ['confus', 3], slow: ['ralenti', 3], block: ['chakra_bloque', 3] };
  const hitFoe = (S, d, text) => { const foe = S.cb.foe; d = Math.max(1, Math.round(d)); foe.hp = Math.max(0, foe.hp - d); text.push('→ ' + foe.nom + ' encaisse ' + d + ' PV.'); };
  P.special = function (S, t, text, dealt) {
    const pc = S.pc, cb = S.cb, foe = cb.foe, sp = t.sp, sg = P.st(pc, 'sharingan'), eter = sg.st >= 5;
    const boss = foe.s && foe.s.boss;
    switch (sp) {
      case 'copy': foe.marked = 3; text.push('→ ' + foe.nom + ' est marqué : ses gestes n’ont plus de secret.'); if (foe.techs && foe.techs.length) cb.copy = A.pick(foe.techs); break;
      case 'tsuku': foe.st.etourdi = 2; foe.st.peur = 3; hitFoe(S, 10 + pc.stats.esprit * 3 + E.lvl(pc) * 2, text); text.push('→ Une nuit rouge, trois jours en une seconde : ' + foe.nom + ' revient à lui, brisé.'); break;
      case 'amat': foe.st.brulure = boss ? 4 : 7; hitFoe(S, 16 + pc.stats.controle * 2 + E.lvl(pc) * 2, text); text.push('→ Des flammes noires, que rien ne soit capable d’éteindre.'); break;
      case 'susa': cb.armor = eter ? 5 : 3; cb.buff = { atk: eter ? 0.7 : 0.5, n: 4 }; text.push('→ Un colosse de chakra se referme autour de toi (' + (eter ? 'parfait' : 'incomplet') + ').'); break;
      case 'kamui': cb.guard = 'negate'; cb.haste = 3; text.push('→ Ton corps se dérobe dans un espace plié : le prochain coup traverse le vide.'); break;
      case 'izanagi': { if (sg.izanagi) { text.push('→ Le prix est déjà payé : rien ne répond.'); break; } sg.izanagi = 1; sg.vision = Math.max(0, (sg.vision == null ? 100 : sg.vision) - 60); pc.hp = Math.max(pc.hp, Math.round(pc.hpMax * 0.6)); cb.guard = 'negate'; foe.st.confus = 2; text.push('→ Tu as réécrit le moment : la blessure n’a jamais eu lieu. Un de tes yeux n’est plus qu’une cendre.'); (pc.scars = pc.scars || []).push('un œil éteint par l’Izanagi'); break; }
      case 'gate': { const n = t.gate, G = P.GATES[n - 1]; if ((cb.gate || 0) >= n) { text.push('→ La porte est déjà ouverte.'); break; } cb.gate = n; cb.buff = { atk: G.atk, n: 5 }; if (G.haste) cb.haste = 5; if (G.guard) cb.armor = Math.max(cb.armor || 0, G.guard); const c = Math.round(pc.hpMax * G.cost); if (c) pc.hp = Math.max(1, pc.hp - c); text.push('→ ' + G.txt + (c ? ' (−' + c + ' PV)' : '')); if (n === 8) { text.push('*Les derniers verrous cèdent. Chaque coup est un adieu.*'); hitFoe(S, 40 + pc.stats.force * 4 + E.lvl(pc) * 3, text); pc.hp = 1; } break; }
      case 'bijumode': { cb.buff = { atk: 0.85, n: 5 }; pc.jin.cloak = 4; cb.regen = 5; pc.jin.bond = cl(pc.jin.bond + 1, 0, 100); text.push('→ Ta bête et toi ne faites plus qu’un : le chakra t’enveloppe sans te briser.'); break; }
      case 'bijuunion': { cb.buff = { atk: 1.1, n: 6 }; pc.jin.cloak = 4; cb.regen = 6; cb.haste = 4; pc.chakra = Math.min(pc.chakraMax, pc.chakra + 25); text.push('→ Un manteau d’or et de lumière : la bête est avec toi, non pas en toi.'); break; }
      case 'curse1': case 'curse2': { const l = sp === 'curse2' ? 2 : 1; cb.buff = { atk: l === 2 ? 0.95 : 0.45, n: 4 }; pc.stress = cl((pc.stress || 0) + (l === 2 ? 7 : 3), 0, 100); if (l === 2) E.applyFx(S, { fat: 10 }); text.push('→ Les flammes noires du sceau courent sur ta peau' + (l === 2 ? ', et tes traits ne sont plus tout à fait les tiens.' : '.')); break; }
      case 'reaper': { const kill = !boss; if (kill) foe.hp = 0; else hitFoe(S, foe.hpMax * 0.6, text); text.push('→ Une main pâle sort de ton dos et se referme sur l’âme de ' + foe.nom + '. Elle ne s’arrêtera pas à lui.'); cb.reaper = 1; break; }
      case 'push': foe.st.etourdi = 1; hitFoe(S, 18 + pc.stats.controle * 2.5 + E.lvl(pc) * 2, text); text.push('→ Une onde invisible a tout repoussé.'); break;
      case 'pull': foe.st.entrave = 2; foe.marked = 3; hitFoe(S, 12 + pc.stats.controle * 1.5, text); text.push('→ Tu l’attires vers toi comme au bout d’une corde.'); break;
      case 'absorb': cb.absorb = 2; pc.chakra = Math.min(pc.chakraMax, pc.chakra + 18); text.push('→ Ta paume est ouverte : les techniques ennemies se brisent dessus et nourrissent ton chakra.'); break;
      case 'chibaku': foe.st.entrave = 4; foe.st.etourdi = 1; hitFoe(S, 30 + pc.stats.controle * 3 + E.lvl(pc) * 3, text); text.push('→ La terre se soulève et enferme ' + foe.nom + ' dans une sphère de roche.'); break;
      case 'yin': break;
      case 'byakugo': { const g = P.get(pc, 'iryo'), s = g.store || 0, use = Math.min(s, 150); if (use < 30) { text.push('→ Le sceau est presque vide : un souffle seulement.'); E.heal(pc, 14); break; } g.store = s - use; const h = Math.round(pc.hpMax * (use >= 100 ? 1 : use / 100)); E.heal(pc, h); pc.chakra = pc.chakraMax; cb.regen = 5; text.push('→ Le losange du front se déploie : des années de chakra retenu rendent la vie (+' + h + ' PV, ' + use + ' jours dépensés).'); break; }
      case 'sealfix': if (pc.jin) { pc.jin.rage = cl(pc.jin.rage - 35, 0, 100); pc.jin.seal = cl(pc.jin.seal + 12, 0, 100); text.push('→ Le sceau de ton ventre se resserre : la bête se calme.'); } foe.st.entrave = 2; foe.weak = 3; break;
      case 'seal4': foe.st.entrave = boss ? 2 : 4; foe.weak = 4; foe.st.chakra_bloque = 3; text.push('→ Quatre symboles referment leur étau sur ' + foe.nom + '.'); break;
      case 'wall': cb.reflect = 1; cb.guard = 'half'; text.push('→ Une sphère de paumes tourne autour de toi : le prochain coup sera renvoyé.'); break;
      case 'gold': cb.armor = 4; cb.buff = { atk: 0.3, n: 4 }; text.push('→ Une carapace d’or ruisselle sur ton corps.'); break;
      case 'drag': foe.st.entrave = 2; hitFoe(S, 20 + pc.stats.controle * 2, text); break;
      case 'quake': foe.st.etourdi = 1; foe.st.ralenti = 3; break;
      default: if (FOE[sp]) { if (!(sp === 'entrave' && boss)) foe.st[FOE[sp][0]] = FOE[sp][1]; }
    }
  };
  /** Rage de la bête : un pacte la rend plus supportable. */
  P.rageMul = (pc) => { const s = P.st(pc, 'jin').st; return s >= 5 ? 0.35 : s >= 4 ? 0.55 : s >= 3 ? 0.75 : 1; };
  P.onFight = function (S, res, cb) {
    const pc = S.pc; if (!cb) return;
    // maîtrise par l’usage en combat
    Object.keys(cb.uses || {}).forEach((tid) => { const T = P.TRACKS[tid], g = P.get(pc, tid), stg = T.stages[g.st]; if (!stg) return; g.xp = Math.min(100, g.xp + cb.uses[tid]); E.sys(S, T.nom + ' : la pratique en combat t’a fait progresser (' + Math.round(g.xp) + ' %).'); if (g.xp >= 100) P.tryBreak(S, T); });
    // copie du Sharingan
    if (cb.copy && res === 'win' && A.TECH[cb.copy] && !pc.tech[cb.copy] && !A.TECH[cb.copy].clan) { const t = A.TECH[cb.copy]; if (pc.rankIdx >= E.techMinRank(t) - 1) { E.addTech(pc, cb.copy, false); E.sys(S, '👁 Ton Sharingan a retenu « ' + t.nom + ' » : tu la connais désormais.'); } }
    // suites des Huit Portes
    if (cb.gate && res !== 'fled') {
      const n = cb.gate;
      if (n === 8) { narr(S, 'Le combat s’achève, et avec lui la dernière lueur de ton corps.'); if (S.settings.permadeath) { S.dead = true; E.narr(S, ['*La huitième porte ne se referme pas. L’histoire de ' + pc.name + ' s’arrête ici.*']); } else { pc.hp = 1; ['force', 'vitesse', 'endurance'].forEach((k) => (pc.stats[k] = Math.max(1, pc.stats[k] - 2))); (pc.scars = pc.scars || []).push('un corps brisé par la huitième porte'); E.sys(S, '⚠ Tu as survécu, mais ton corps ne sera plus jamais le même (−2 force, vitesse, endurance).'); } }
      else if (n >= 5) { const d = Math.round(pc.hpMax * (0.1 + (n - 5) * 0.08)); pc.hp = Math.max(1, pc.hp - d); E.applyFx(S, { fat: 20 + n * 4 }); narr(S, 'Quand les portes se refermèrent, <nom> s’effondra : chaque muscle, chaque nerf criait. (−' + d + ' PV)'); if (n >= 6 && A.chance(0.18 + (n - 6) * 0.1)) { pc.stats.endurance = Math.max(1, pc.stats.endurance - 1); (pc.scars = pc.scars || []).push(n >= 7 ? 'un bras qui ne se lèvera plus tout à fait' : 'des jambes lourdes, des tendons abîmés'); E.sys(S, '⚠ Séquelle durable (−1 endurance).'); } }
      else E.applyFx(S, { fat: 8 });
    }
    if (cb.reaper) { if (S.settings.permadeath) { S.dead = true; E.narr(S, ['*Le Dieu de la mort ne rend rien. L’histoire de ' + pc.name + ' s’arrête ici.*']); } else { pc.hp = 1; E.advance(S, 72); ['volonte', 'controle', 'esprit'].forEach((k) => (pc.stats[k] = Math.max(1, pc.stats[k] - 2))); (pc.scars = pc.scars || []).push('une âme à moitié rendue'); E.sys(S, '⚠ Une part de ton âme est restée dans le ventre du dieu (−2 volonté, contrôle, esprit).'); } }
    if (pc.hp <= pc.hpMax * 0.15 && res === 'win' && !cb.spar) P.trigger(S, 'neardeath');
    if (res === 'lose' && !S.dead && !cb.spar) P.trigger(S, 'neardeath');
    if (res === 'win' && !cb.spar && (cb.foe.lvl >= E.lvl(pc) + 2 || pc.hp < pc.hpMax * 0.4)) P.trigger(S, 'hardwin');
    P.sync(S, pc);
  };

  /* ================= Les PNJ : yeux, maîtres, donneurs ================= */
  P.npcSh = function (n) {
    if (n.clan !== 'uchiha' || n.age < 7 || n.alive === false && !n.eyes) return 0;
    if (n.ms) return n.ms >= 2 ? 5 : 4;
    return n.age < 10 ? 1 : (n.rk || 0) >= 7 ? 3 : (n.rk || 0) >= 4 ? 2 : (n.rk || 0) >= 1 ? 1 : 1;
  };
  /** Savoir-faire (déduit, jamais stocké) : sert aux maîtres et à la mémoire du monde. */
  P.skills = function (n) {
    const out = [], h = hash(n.id || ''), rk = n.rk || 0, tal = n.tal || 0; if (n.age < 14 || rk < 3) return out;
    const sh = P.npcSh(n); if (sh >= 2) out.push('sharingan');
    if (n.clan === 'hyuga' && rk >= 3) out.push('byakugan');
    if ((n.uq || []).some((u) => u.indexOf('s_') === 0) && rk >= 6) out.push('ermite');
    if ((n.uq || []).some((u) => A.SPECS[u] && A.SPECS[u].kind === 'signature') && rk >= 6) out.push('signature');
    if (has(n.uq, 'mokuton')) out.push('mokuton');
    if (has(n.uq, 'sakin')) out.push('sakin');
    if (n.jin) out.push('jin');
    if (rk >= 7 && tal >= 2) {
      if (n.clan === 'uzumaki' || n.clan === 'namikaze' || (n.village === 'konoha' && h < 40)) out.push('rasengan');
      if (n.clan === 'hatake' || ((n.village === 'konoha' || n.village === 'kumo') && h >= 40 && h < 58)) out.push('chidori');
      if ((n.village === 'konoha' || n.village === 'kumo' || n.village === 'iwa') && h >= 58 && h < 72) out.push('hachimon');
      if (n.clan === 'uzumaki' || h >= 72 && h < 84) out.push('fuin');
      if (/médecin|medecin|soigneu/i.test(n.role || '') || n.spec === 'medecin' || has(n.uq, 'medecin') || (n.clan === 'senju' && h < 50)) out.push('iryo');
    }
    if (n.village === 'oto' && rk >= 8 && h < 40) out.push('juin');
    return out;
  };
  P.teachers = function (S, tid) { return Object.values(S.npcs).filter((n) => n.alive !== false && n.met >= 1 && (n.reg || n.eph !== 1) && has(P.skills(n), tid)); };
  P.teachList = function (S, n) {
    const sk = P.skills(n); if (!sk.length) return [];
    return P.visible(S).filter((T) => has(sk, T.id) && P.status(S, T).stg && (P.status(S, T).stg.how === 'train' || P.status(S, T).stg.mentor)).filter((T) => !T.teach || T.teach(n, P.status(S, T).g.st));
  };
  P.teachSession = function (S, n, tid) {
    const T = P.TRACKS[tid], pc = S.pc; S.scene.sub = null; if (!T) return;
    const R = L.rel(S, 'pc', n.id), s = P.status(S, T);
    if ((n.disp || 0) < (T.teachDisp || 25)) { E.narr(S, ['« ' + A.fr('Pourquoi je t’apprendrais quoi que ce soit ? Reviens quand on se connaîtra mieux.') + ' » ' + n.nom + ' se détourna.'], 'dial'); return; }
    if (T.secret && (n.disp || 0) < 55) { E.narr(S, ['« ' + A.fr('Ça ne s’enseigne pas à n’importe qui. Prouve-moi que tu le mérites.') + ' » ' + n.nom + ' garda le silence ensuite.'], 'dial'); return; }
    const stg = s.stg; if (!stg) { narr(S, 'Tu as déjà tout appris de cette voie.'); return; }
    const key = 'prg_' + tid + '_' + S.world.year + '_' + S.world.day;
    if (S.flags[key]) { narr(S, '« Pas aujourd’hui, dit ' + n.nom + '. Laisse ton corps digérer. »'); return; }
    if (stg.how === 'train') {
      // le maître remplace le lieu s’il est de nature à enseigner ici : on travaille là où l’on se trouve
      const pl = stg.place === undefined ? (T.place === undefined ? P.PLACES.dojo : T.place) : stg.place, P0 = E.here(S);
      if (pl && pl.indexOf(P0.type) < 0 && P0.type !== 'maison' && P0.type !== 'marche') { narr(S, n.nom + ' secoua la tête : « Pas ici. Il faut ' + placeTxt(pl) + '. »'); return; }
      const sv = { place: stg.place }; stg.place = null;
      try { P.practice(S, tid, n); } finally { stg.place = sv.place; if (sv.place === undefined) delete stg.place; }
    } else { const g = P.get(pc, tid); g.m = (g.m || 0) + 1; S.flags[key] = 1; E.advance(S, 3); narr(S, n.nom + ' prit le temps de te montrer ce qu’on ne trouve dans aucun livre. Ce n’était pas la technique elle-même, mais la façon de s’y préparer.'); E.sys(S, '🎓 Leçon reçue : ' + T.nom + '.'); }
    L.gain(R, L.tierOf(S, pc, n), 3, 0); n.met = (n.met || 0) + 1;
  };
  /** Mort d’un proche : choc pour le héros (Mangekyō, etc.), et pour les yeux des PNJ. */
  P.onDeath = function (S, n, cause) {
    const pc = S.pc;
    try {
      const close = P.closeOnes(S);
      if (close[n.id]) { S.flags.lastLoss = abs(S); P.trigger(S, 'loss'); }
      // un Uchiha en deuil : Mangekyō possible chez les PNJ
      Object.values(S.npcs).forEach((r) => {
        if (r.alive === false || r.clan !== 'uchiha' || r.ms || r.age < 14 || P.npcSh(r) < 3) return;
        const kin = L.kin && L.kin(S, r, n) || r.mate === n.id || r.spouse === n.id;
        if (kin && A.chance(0.4)) { r.ms = 1; if (S.pc.village === r.village) L.news(S, r.village, r.full + ' a perdu un proche : on dit que ses yeux ont changé.', 'prog'); }
      });
      if (n.ms) n.eyes = A.chance(0.55) ? 1 : 0;
      if (n.clan === 'uchiha' && n.ms >= 1 && n.age >= 50) n.eyes = 1;
    } catch (e) { if (G.console && G.console.warn) G.console.warn('prg.death', e); }
  };
  P.ageNpc = function (S) {
    Object.values(S.npcs).forEach((n) => { if (n.alive !== false && n.ms === 1 && n.age >= 40 && !n.msx && A.chance(0.04)) { n.msx = 1; n.ms = 2; } });
  };
  P.npcSummary = function (n) {
    const o = [], sh = P.npcSh(n);
    if (sh) o.push(sh === 5 ? 'Mangekyō éternel' : sh === 4 ? 'Mangekyō' : 'Sharingan ' + sh + ' tomoe' + (sh > 1 ? 's' : ''));
    if (n.clan === 'hyuga') o.push('Byakugan');
    const sk = P.skills(n).filter((s) => s !== 'sharingan' && s !== 'byakugan'); if (sk.length) o.push('maître de : ' + sk.map((s) => (P.TRACKS[s] ? P.TRACKS[s].nom : s)).join(', '));
    return o.join(' · ');
  };
  /** Donneurs d’yeux possibles pour le Mangekyō éternel. */
  P.donors = function (S) {
    const pc = S.pc, out = [];
    Object.values(S.npcs).forEach((n) => {
      if (n.clan !== 'uchiha' || !n.ms) return;
      const kin = (S.cast.family || []).indexOf(n.id) >= 0 || (S.life.kids || []).indexOf(n.id) >= 0 || (L.kin && L.kin(S, { id: 'pc', parents: pc.parents || [] }, n));
      const blood = kin || (S.cast.family || []).some((id) => { const f = S.npcs[id]; return f && f.clan === 'uchiha' && L.kin && L.kin(S, f, n); });
      if (!blood) return;
      if (n.alive === false) { if (n.eyes) out.push({ n, mode: 'heritage' }); return; }
      out.push({ n, mode: (n.disp >= 85 ? 'don' : 'vol') });
    });
    return out;
  };


  /** Reliques : on ne les trouve que par la recherche, rares, et une seule fois dans le monde. */
  P.seek = function (S) {
    const pc = S.pc; S.menu = null;
    const P0 = E.here(S);
    if (['archive', 'temple', 'clan'].indexOf(P0.type) < 0) { narr(S, 'Une telle recherche ne se fait pas ici : il faut des archives, un temple ou le quartier d’un clan.'); return; }
    const t = abs(S); if (S.flags.seekAt != null && t - S.flags.seekAt < 15) { narr(S, '<nom> venait déjà de fouiller. Il faudrait attendre quelques jours pour que le doute se dissipe.'); return; }
    S.flags.seekAt = t; E.advance(S, 6); E.applyFx(S, { fat: 10 });
    const rel = P.rel(pc), hasEyes = Object.values(S.npcs).some((n) => n.clan === 'uchiha' && n.alive === false && n.eyes === 1);
    const kin = pc.clan === 'senju' || pc.village === 'konoha';
    let p1 = (kin && !S.flags.cellsFound && !rel.cellules_hashirama && pc.rankIdx >= 8) ? 0.05 + Math.max(0, pc.stats.esprit - 6) * 0.01 + (P0.type === 'archive' ? 0.03 : 0) : 0;
    const p2 = (hasEyes && pc.clan !== 'uchiha' && !rel.oeil_sharingan && pc.rankIdx >= 6) ? 0.07 : 0;
    const r = A.rng();
    if (r < p1) { S.flags.cellsFound = 1; rel.cellules_hashirama = 1; narr(S, 'Au fond d’un registre scellé, une note de la main d’un ancien : un coffret de plomb, des cellules conservées depuis la fondation. Il fallut deux jours pour le retrouver, et une nuit pour en comprendre le prix.'); E.sys(S, '🧪 Relique obtenue : ' + P.RELICS.cellules_hashirama + '.'); }
    else if (r < p1 + p2) { rel.oeil_sharingan = 1; narr(S, 'Un marchand sans nom, une pièce sans fenêtre, un bocal : un œil rouge, qu’on ne regarde pas longtemps. On ne le revend pas deux fois.'); E.sys(S, '👁 Relique obtenue : ' + P.RELICS.oeil_sharingan + '. Il s’éveillera au prochain choc.'); }
    else narr(S, A.pick(['<nom> passa des heures dans la poussière des rayons. Des rapports de mission, des recettes de cuisine, un inventaire de kunai. Rien.', 'Les gardiens des lieux ne dirent rien, ce qui voulait dire beaucoup, mais pas assez. <nom> repartit les mains vides.', 'Une piste, puis une autre, puis une impasse. La nature des reliques, c’est d’être difficiles à trouver.']));
  };

  /* ================= Menus ================= */
  const hintOf = (S, T) => {
    const s = P.status(S, T);
    if (s.done) return '✔ accomplie';
    const base = s.state === 'train' ? 'entraînement ' + Math.round(s.g.xp) + ' %' : s.state === 'ready' ? 'prêt à franchir' : s.state === 'event' ? 'éveil par un choc' : s.state === 'rite' ? 'épreuve possible' : s.state === 'auto' ? 'imminent' : 'conditions à réunir';
    return 'palier ' + s.g.st + '/' + T.stages.length + ' · ' + base;
  };
  P.menu = function (S) {
    const L2 = P.visible(S);
    if (!L2.length && S.pc.rankIdx < 6) { S.menu = null; narr(S, 'Aucune voie particulière ne s’ouvre à <nom> pour l’instant. Cela viendra avec le grade, le sang, les rencontres.'); return; }
    S.menu = { title: '📈 Voies de progression', items: L2.map((T) => ({ label: (T.icon || '•') + ' ' + T.nom, t: 'prg_pick', arg: T.id, hint: hintOf(S, T) })).concat(S.pc.rankIdx >= 6 ? [{ label: '🔎 Chercher des reliques (archives, temples)', t: 'prg_seek', hint: 'rare · 6 h · tous les 15 jours' }] : []).concat([{ label: '↩ Fermer', t: 'prg_close' }]) };
  };
  P.trackMenu = function (S, tid) {
    const T = P.TRACKS[tid]; if (!T) { S.menu = null; return; } const s = P.status(S, T), items = [];
    if (!s.done) {
      const stg = s.stg;
      if (stg.how === 'train') items.push({ label: '🥋 Pratiquer : ' + stg.nom, t: 'prg_do', arg: tid, hint: Math.round(s.g.xp) + ' % · ' + (stg.hours || 4) + ' h · ' + placeTxt(stg.place === undefined ? (T.place === undefined ? P.PLACES.dojo : T.place) : stg.place) });
      if (stg.how === 'ritual') items.push({ label: '🔥 Tenter : ' + stg.nom, t: 'prg_rit', arg: tid + '|', hint: s.ok ? 'épreuve · ' + placeTxt(stg.rit && stg.rit.place !== undefined ? stg.rit.place : P.PLACES.calme) : 'conditions à réunir' });
      if (s.state === 'ready') items.push({ label: '✨ Franchir le palier', t: 'prg_brk', arg: tid, hint: 'les conditions sont réunies' });
    }
    items.push({ label: 'ℹ Où en suis-je ? (conditions)', t: 'prg_info', arg: tid });
    items.push({ label: '↩ Toutes les voies', t: 'menu_prg' });
    S.menu = { title: T.icon + ' ' + T.nom + (s.done ? ' — accomplie' : ' — ' + s.stg.nom), items };
  };
  P.info = function (S, tid) {
    const T = P.TRACKS[tid]; if (!T) { S.menu = null; return; } const s = P.status(S, T), out = [T.lore];
    if (s.done) { out.push('Tu as parcouru toute cette voie.'); }
    else { out.push('Prochain palier — ' + s.stg.nom + ' : ' + s.stg.lore); out.push('Comment : ' + ({ train: 'entraînement régulier', shock: 'un choc, un moment où tout bascule', ritual: 'une épreuve', auto: 'viendra seul' }[s.stg.how]) + '.'); if (s.checks.length) out.push('Conditions : ' + s.checks.map((c) => (c.ok ? '✓ ' : '✗ ') + c.txt).join(' · ') + '.'); }
    S.menu = null; E.narr(S, out.map((x) => say(S, x)));
  };

  /* ================= Branchements ================= */
  const oldMake = E.makePC;
  E.makePC = function (cfg) { const pc = oldMake(cfg); try { P.start(pc); } catch (e) { if (G.console && G.console.warn) G.console.warn('prg.start', e); } return pc; };
  const oldSync = E.syncSpecs;
  E.syncSpecs = function (pc, S) { const r = oldSync(pc, S); if (pc.pg || pc.clan === 'uchiha') { try { P.sync(S || null, pc); } catch (e) { /* rien */ } } return r; };
  const oldCan = E.canLearn;
  E.canLearn = function (pc, id) { const t = A.TECH[id]; if (t && t.prg && !pc.tech[id]) return { ok: false, why: 'Se gagne par la voie « ' + (P.TRACKS[t.prg] ? P.TRACKS[t.prg].nom : t.prg) + ' ».' }; return oldCan(pc, id); };
  const oldDerive = E.derive;
  E.derive = function (pc) {
    oldDerive(pc);
    if (pc.pg) {
      const M = P.collect(pc), m = (pc.mods = Object.assign({}, pc.mods)); m.chk = Object.assign({}, m.chk);
      Object.keys(M).forEach((k) => { if (k === 'chk') Object.keys(M.chk).forEach((s) => (m.chk[s] = (m.chk[s] || 0) + M.chk[s])); else if (k === 'hp') pc.hpMax += M.hp; else if (k === 'ck') pc.chakraMax += M.ck; else m[k] = (m[k] || 0) + M[k]; });
      pc.hp = cl(pc.hp == null ? pc.hpMax : pc.hp, 0, pc.hpMax); pc.chakra = cl(pc.chakra == null ? pc.chakraMax : pc.chakra, 0, pc.chakraMax);
    }
    return pc;
  };
  const oldDay = E.newDay;
  E.newDay = function (S) { const r = oldDay.apply(this, arguments); try { P.daily(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('prg.daily', e); } return r; };
  const oldDie = L.die;
  L.die = function (S, n, cause) { if (n.alive === false) return oldDie(S, n, cause); const r = oldDie(S, n, cause); P.onDeath(S, n, cause); return r; };
  const oldDC = E.dialogueChoices;
  E.dialogueChoices = function (S) {
    const n = S.npcs[S.scene.talk], sub = S.scene.sub; if (!n) return oldDC(S);
    if (sub === 'prg') {
      const Lc = P.teachList(S, n).map((T) => ({ id: 'tp_' + T.id, label: (T.icon || '•') + ' ' + T.nom + ' — ' + P.status(S, T).stg.nom, a: { t: 'prg_teach', arg: T.id }, hint: '4 h · progression accélérée', kind: 'dialogue', tags: ['social'] }));
      Lc.push({ id: 'tb', label: '↩ Autre chose', a: { t: 'topic', arg: 'back' }, hint: '', kind: 'dialogue', tags: [] }); return Lc;
    }
    const base = oldDC(S);
    if (!sub && n.met >= 1 && n.age >= 16 && S.pc.age >= 10 && P.teachList(S, n).length) { const cong = base.pop(); base.push({ id: 'd_prg', label: '📈 Apprendre auprès de lui…', a: { t: 'd_sub', arg: 'prg' }, hint: 'Un savoir-faire qu’il maîtrise', kind: 'dialogue', tags: ['social'] }); if (cong) base.push(cong); }
    return base;
  };
  const oldAct = E.act;
  E.act = function (S, a) {
    if (!a) return oldAct(S, a);
    switch (a.t) {
      case 'menu_prg': return P.menu(S);
      case 'prg_close': S.menu = null; return;
      case 'prg_seek': return P.seek(S);
      case 'prg_pick': return P.trackMenu(S, a.arg);
      case 'prg_do': return P.practice(S, a.arg);
      case 'prg_brk': S.menu = null; if (!P.TRACKS[a.arg]) return; return P.tryBreak(S, P.TRACKS[a.arg]);
      case 'prg_info': return P.info(S, a.arg);
      case 'prg_rit': { const i = String(a.arg).indexOf('|'); return P.ritual(S, String(a.arg).slice(0, i), i + 1 < String(a.arg).length ? String(a.arg).slice(i + 1) : undefined); }
      case 'd_sub': if (a.arg === 'prg') { S.scene.sub = 'prg'; return; } break;
      case 'prg_teach': { const n = S.npcs[S.scene.talk]; if (n) return P.teachSession(S, n, a.arg); return; }
      case 'menu_train': { const r = oldAct(S, a); if (S.menu && S.menu.items && (P.visible(S).length || S.pc.rankIdx >= 6)) S.menu.items.push({ label: '📈 Voies de progression…', t: 'menu_prg', hint: 'Sharingan, ermite, portes, bête…' }); return r; }
    }
    return oldAct(S, a);
  };
  const oldHub = E.hub;
  E.hub = function (S) {
    const Lh = oldHub(S); if (S.journey || S.mode !== 'free') return Lh;
    if (!P.visible(S).length && S.pc.rankIdx < 6) return Lh;
    const it = { id: 'prg', label: '📈 Progression…', a: { t: 'menu_prg' }, hint: 'Voies, paliers, épreuves', kind: 'people' };
    const i = Lh.findIndex((c) => c.a && (c.a.t === 'menu_move' || c.a.t === 'menu_time'));
    Lh.splice(i < 0 ? Lh.length : i, 0, it); return Lh;
  };
  if (E.promote) { const oldPro = E.promote; E.promote = function (S, idx) { const r = oldPro(S, idx); try { P.auto(S); P.sync(S, S.pc); } catch (e) { /* rien */ } return r; }; }
})();
