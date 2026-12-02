/* m2_duty.js — Obligations : convocation quotidienne selon le grade (genin, chûnin, jônin), sanctions, permissions de voyage,
   missions soumises au statut (jinchūriki et enfant du Kage ne partent jamais seuls), absences des PNJ (en mission). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, M = A.M, U = A.UX, P = A.P;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const V = (v) => A.VILLAGES[v];
  const GR = () => A.GRADES;
  const MIL = (n) => n && (n.role === 'ninja' || n.role === 'garde' || n.role === 'instructeur' || n.pow === 'kage');
  const hash = (id, d) => (parseInt(String(id).slice(-4), 36) * 2654435761 + d * 40503) >>> 0;
  const hhmm = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return hh + ' h' + (mm ? (mm < 10 ? '0' : '') + mm : ''); };

  /* ---------- Absences des PNJ : en mission ---------- */
  M2.away = function (S, n) {
    if (n && n.wounded && n.wounded > abs(S) && n.fixed !== 'family') return true; // blessé à la guerre
    if (!n || n.fixed === 'family' || !MIL(n) || (n.rk || 0) < 1 || n.role === 'instructeur' || n.pow === 'kage') return false;
    const w = M2.warSt ? M2.warSt(S) : null, war = w && w.list.some((c) => c.on && (c.a === n.village || c.b === n.village));
    return hash(n.id, abs(S)) % 100 < (war ? 38 : 20);
  };
  const oldWhere = L.where;
  const PT = (v, type) => { const p = (A.PLACES[v] || []).find((x) => x[2] === type); return p ? p[0] : null; };
  L.where = function (S, n, hr) {
    if (n && (n.nuke || M2.away(S, n))) return null;
    const w = oldWhere.call(this, S, n, hr);
    // les ninja ne passent pas tous la journée au terrain : bureau, marché, archives, temple
    if (w && n.role === 'ninja' && !n.fixed && n.age >= 13 && (n.rk || 0) >= 1 && S.world.day % 7 !== 0) {
      const h = hr == null ? S.world.hour : hr;
      if (h >= 8 && h < 17) { const x = hash(n.id, abs(S)) % 100, pick = (t) => PT(n.village, t) || w; if (x < 14 && h < 12) return pick('pouvoir'); if (x < 30) return pick('marche'); if (x < 38) return pick('archive'); if (x < 44) return pick('temple'); }
    }
    return w;
  };

  /* ---------- Statut du héros : qui ne part jamais seul ---------- */
  M2.status = function (S) {
    const pc = S.pc; let prince = pc.origin === 'enfant_kage';
    try { if (!prince && A.POL && A.POL.heirs && A.POL.heirs(S, pc.village)[0] === 'pc') prince = true; } catch (e) { /* rien */ }
    return { jin: !!pc.jin, prince, protege: pc.origin === 'protege_kage', heir: pc.origin === 'chef_clan', nuke: !!(S.w && S.w.status === 'nukenin') };
  };
  M2.escortNeeded = (S) => { const s = M2.status(S); return s.jin || s.prince; };
  const RANKS = (i) => (i <= 1 ? ['D'] : i <= 3 ? ['D', 'C'] : i <= 5 ? ['C', 'B'] : i <= 7 ? ['B', 'A'] : ['B', 'A', 'A']);
  M2.ranksFor = function (S) {
    const pc = S.pc, s = M2.status(S); let r = RANKS(pc.rankIdx);
    if (s.jin && pc.rankIdx < 7) r = r.filter((x) => x !== 'A' && x !== 'S');
    if (s.prince && pc.rankIdx < 7) r = r.filter((x) => x !== 'A' && x !== 'S' && !(x === 'B' && pc.rankIdx < 4));
    return r.length ? r : ['D'];
  };
  const SECRET = ['assassinat', 'sabotage', 'infiltration', 'traque'];
  M2.allowed = function (S, o) {
    const s = M2.status(S); if (!o) return false;
    if ((s.jin || s.prince) && has(SECRET, o.id)) return false;
    if (o.noEscort) return false;
    return true;
  };
  // qui l’accompagne : jônin ou ninja d’élite du village, jamais n’importe qui
  M2.escortFor = function (S, o) {
    if (!M2.escortNeeded(S)) return [];
    const pc = S.pc, min = Math.max(6, pc.rankIdx + 2);
    const c = M2.reg(S, pc.village).filter((n) => MIL(n) && (n.rk || 0) >= min && n.alive !== false && !n.nuke && n.fixed !== 'family' && n.pow !== 'kage' && !M2.away(S, n)).sort((a, b) => (b.tal || 0) - (a.tal || 0) || (b.rk || 0) - (a.rk || 0));
    if (!c.length) { if (o) o.noEscort = 1; return []; }
    const top = c.slice(0, 8).sort(() => A.rng() - 0.5); return top.slice(0, Math.min(2, top.length));
  };
  const oldMake = M.makeOffer;
  M.makeOffer = function (S, r) {
    const o = oldMake.apply(this, arguments);
    if (!o.m2) {
      o.m2 = 1; o.ryo = Math.round(o.ryo * M2.mult(S, S.pc.village));
      const esc = M2.escortFor(S, o);
      if (esc.length) { o.escort = esc.map((n) => n.id); o.nom += ' (sous escorte)'; o.xp = Math.round(o.xp * 0.85); }
    }
    return o;
  };
  const offerLabel = (o) => o.nom + ' [rang ' + o.r + '] — ' + o.obj;
  const poolOffers = function (S) {
    const rs = M2.ranksFor(S), list = []; let g = 0;
    while (list.length < 4 && g++ < 24) { const o = M.makeOffer(S, A.pick(rs)); if (M2.allowed(S, o) && !list.some((x) => x.id === o.id && x.r === o.r)) list.push(o); }
    // opérations liées aux artefacts volés
    M2.opsFor(S, S.pc.village).slice(0, 1).forEach((op) => {
      const art = A.ART_ALL[op.art], rec = op.from === S.pc.village;
      if (S.pc.rankIdx >= 4 && !M2.status(S).jin) list.push({ id: rec ? 'recuperation' : 'sabotage', nom: (rec ? 'Récupérer ' : 'Dérober ') + art.nom, r: 'A', obj: rec ? 'reprendre la relique volée à ' + V(op.thief).court : 'prendre ' + art.nom + ' à ' + V(op.from).court, xp: 70, ryo: Math.round(420 * M2.mult(S, S.pc.village)), place: V(rec ? op.thief : op.from).court, op: op.id, art: op.art, m2: 1 });
    });
    return list.filter((o) => M2.allowed(S, o));
  };
  const oldBoard = M.board;
  M.board = function (S) {
    if (!S.mission && S.pc.rankIdx >= 1 && (!S.offers || S.offers.day !== S.world.day || S.offers.v !== S.loc.village || !S.offers.m2)) { S.offers = { day: S.world.day, v: S.loc.village, list: poolOffers(S), m2: 1 }; }
    const r = oldBoard.apply(this, arguments);
    if (S.menu && S.offers && S.offers.list) {
      S.menu.items = S.offers.list.map((o, i) => ({ label: offerLabel(o), t: 'accept', arg: i, hint: o.ryo + ' ryō · ' + o.xp + ' XP' + (o.escort ? ' · escorte : ' + o.escort.map((i2) => (S.npcs[i2] || {}).nom).join(', ') : '') }));
      if (!S.menu.items.length) S.menu.items.push({ label: 'Aucune mission ne peut t’être confiée aujourd’hui', t: 'back', hint: M2.escortNeeded(S) ? 'Pas d’escorte disponible : le village ne te laisse pas partir seul.' : '' });
    }
    return r;
  };
  const oldAccept = M.accept;
  M.accept = function (S, i) {
    const o = S.offers && S.offers.list[i], r = oldAccept.apply(this, arguments);
    try {
      if (S.mission && o && o.escort) {
        S.mission.team = o.escort.slice();
        const nm = o.escort.map((id) => S.npcs[id]).filter(Boolean).map((n) => n.full), s = M2.status(S);
        E.narr(S, [(s.jin ? 'Le village ne laisse pas partir sa bête seule : ' : s.prince ? 'On ne laisse pas l’enfant du Kage partir sans garde : ' : 'Escorte : ') + nm.join(' et ') + ' t’accompagnent, sur ordre du chef.']);
      }
    } catch (e) { /* rien */ }
    return r;
  };
  const oldFinish = M.finish;
  M.finish = function (S) {
    const m = S.mission, o = m && m.o, sc = m ? m.score : 0;
    const r = oldFinish.apply(this, arguments);
    try {
      if (o && o.escort) o.escort.forEach((id) => { const n = S.npcs[id]; if (n) n.disp = cl((n.disp || 0) + 2, -100, 100); });
      if (o && o.duty) M2.dutyDone(S, 'mission');
      if (o && o.op) { const op = (M2.st(S).art.ops || []).find((x) => x.id === o.op); if (op) M2.opDone(S, op, sc >= 2); }
    } catch (e) { /* rien */ }
    return r;
  };

  /* ---------- Obligations quotidiennes ---------- */
  const KINDS = {
    mission: ['📜 Mission du bureau', 'Le bureau t’attend : une mission du jour te sera confiée.'],
    patrouille: ['🛡 Garde et patrouille', 'Tour de garde aux portes et dans les quartiers.'],
    equipe: ['👥 Entraînement d’équipe', 'Ton sensei réunit l’équipe au terrain.'],
    formation: ['🎓 Formation des genin', 'Une équipe de genin est confiée à ton encadrement.'],
    conseil: ['🏛 Rapports et conseil', 'Les rapports du jour sont à lire, signer et transmettre.'],
    guerre: ['⚔ Ordre de mobilisation', 'Le village est en guerre : tu es attendu au bureau.']
  };
  M2.dutySt = (S) => { const m = M2.st(S); m.duty = m.duty || { day: 0 }; return m.duty; };
  M2.dutyOn = function (S) {
    const pc = S.pc, s = M2.status(S);
    if (!pc || pc.rankIdx < 1 || s.nuke) return false;
    try { if (A.POL && A.POL.kageId && A.POL.kageId(S, pc.village) === 'pc') return false; } catch (e) { /* rien */ }
    return true;
  };
  M2.dutyPick = function (S) {
    const pc = S.pc, rk = pc.rankIdx, war = M2.activeWars && M2.activeWars(S, pc.village).length;
    let w;
    if (rk <= 3) w = [['mission', 55], ['patrouille', 20], ['equipe', S.w && S.w.team ? 25 : 0]];
    else if (rk <= 6) w = [['mission', 62], ['patrouille', 20], ['equipe', S.w && S.w.team ? 18 : 0]];
    else w = [['mission', 50], ['formation', 25], ['conseil', 15], ['patrouille', 10]];
    if (war && A.chance(0.6)) return 'guerre';
    const tot = w.reduce((a, r) => a + r[1], 0); let x = A.rng() * tot;
    for (const r of w) { x -= r[1]; if (x <= 0) return r[0]; }
    return 'mission';
  };
  M2.dutyGen = function (S, grace) {
    const du = M2.dutySt(S), d = abs(S);
    du.day = d; du.done = 0; du.excused = 0; du.late = 0; du.kind = null; du.dl = grace ? 15 : 10;
    if (!M2.dutyOn(S)) return;
    if (d % 7 === 0) { du.rest = 1; return; } // jour de repos
    du.rest = 0; du.kind = M2.dutyPick(S);
    if (du.kind === 'guerre' && !(M2.activeWars && M2.activeWars(S, S.pc.village).length)) du.kind = 'mission';
    if (!grace) E.sys(S, '📜 Convocation : ' + KINDS[du.kind][0].replace(/^\S+ /, '') + '. ' + KINDS[du.kind][1] + ' À présenter au bureau avant ' + hhmm(du.dl) + '.');
  };
  M2.dutyPending = (S) => { const du = M2.dutySt(S); return !!(du.kind && !du.done && !du.rest && du.day === abs(S) && M2.dutyOn(S)); };
  M2.dutyExcuse = function (S) {
    const pc = S.pc, m = M2.st(S), du = m.duty, d = du.day;
    if (S.mission || (S.pc.hp < pc.hpMax * 0.4)) return 'blessé ou en mission';
    if (S.flags.collapsedDay === d) return 'évanoui';
    if ((m.duty.perm || 0) >= d && S.loc.village !== pc.village) return 'permission';
    if (m.war && m.war.deployed >= d - 1 && M2.activeWars(S, pc.village).length) return 'mobilisé';
    return null;
  };
  M2.dutyMiss = function (S) {
    const m = M2.st(S), du = m.duty, pc = S.pc, d = abs(S);
    const ex = M2.dutyExcuse(S);
    if (ex) { du.excused = 1; E.sys(S, '📓 Service manqué hier (' + ex + ') : excusé.'); return; }
    m.duty.misses = (m.duty.misses || []).filter((x) => d - x < 14).concat(d);
    const k = m.duty.misses.length;
    pc.rep = pc.rep || {}; pc.rep[pc.village] = (pc.rep[pc.village] || 0) - 1; pc.stress = cl((pc.stress || 0) + 4, 0, 100);
    if (M2.dutyOn(S)) {
      const eco = M2.ecoSt ? M2.ecoSt(S) : null;
      if (k === 1) E.sys(S, '⚠ Tu n’as pas répondu à la convocation. Avertissement noté à ton dossier.');
      else if (k === 2) { if (eco) eco.dock = 0.3; E.sys(S, '⚠ Deuxième manquement en deux semaines : 30 % de ta prochaine solde seront retenus.'); }
      else if (k === 3 || k === 4) { const f = Math.min(pc.ryo, 200); pc.ryo -= f; pc.rep[pc.village] -= 2; E.sys(S, '⚠ Convoqué devant le chef : amende de ' + f + ' ryō, et sa déception. (Réputation −3)'); }
      else if (k >= 5 && pc.rankIdx >= 2 && !(m.duty.lastDemo && d - m.duty.lastDemo < 30)) {
        const old = pc.rankIdx; pc.rankIdx--; pc.xp = Math.min(pc.xp, GR()[pc.rankIdx].xp); S.flags['promo_' + old] = 0; S.flags.promoPending = 0; E.derive(pc); m.duty.lastDemo = d; m.duty.misses = [];
        E.sys(S, '⬇ Rétrogradation : ' + GR()[old].nom + ' → ' + GR()[pc.rankIdx].nom + '. Un shinobi qui ne se présente pas n’est plus un shinobi de ce grade.'); E.note(S, 'Rétrogradé pour absences répétées.');
      } else if (k >= 5) { if (eco) eco.dock = 0.6; E.sys(S, '⚠ Absences répétées : la solde est réduite de 60 % ce mois-ci.'); }
    }
  };
  M2.dutyDone = function (S, how) {
    const du = M2.dutySt(S), pc = S.pc; if (!du.kind || du.done) return;
    du.done = 1; S.flags.lastMis = abs(S); pc.rep = pc.rep || {}; pc.rep[pc.village] = (pc.rep[pc.village] || 0) + (du.late ? 0 : 1);
    if (U && U.socGain) U.socGain(S, null, 1, 'service');
    E.sys(S, '✅ Service du jour accompli' + (du.late ? ' (en retard : pas de mérite)' : '') + '.');
  };
  const scale = (S, x) => Math.round(x * (M2.dutySt(S).late ? 0.6 : 1));
  const pay = (S, base) => { const x = scale(S, Math.round((base + S.pc.rankIdx * 10) * M2.mult(S, S.pc.village))); S.pc.ryo += x; return x; };
  const FLAV = {
    patrouille: ['Les portes, la ronde du marché, le canal à longer jusqu’au pont : rien d’extraordinaire, sinon un colporteur trop pressé et un gamin qu’on a reconduit chez lui.', 'Tu arpentas les rues pendant des heures. La plupart des gens te saluèrent ; certains détournèrent le regard, ce qui, en soi, est une information.', 'Ronde de nuit à la tombée du jour : un volet qui claque, un chat sur un toit, deux ivrognes qu’on dirigea vers leur lit.']
  };
  M2.runPatrol = function (S) {
    const pc = S.pc; E.advance(S, 5); pc.fatigue = cl(pc.fatigue + 8, 0, 100);
    const r = pay(S, 28); E.gainXp(S, scale(S, 3 + pc.rankIdx));
    E.narr(S, [A.pick(FLAV.patrouille) + ' (+' + r + ' ryō)']); M2.dutyDone(S, 'patrouille');
    if (S.mode === 'free' && A.chance(0.35)) E.drawEvent(S, 'explore');
  };
  M2.runTeam = function (S) {
    const pc = S.pc, T = S.w && S.w.team; if (!T) return M2.runPatrol(S);
    const s = S.npcs[T.sensei], ms = (T.m || []).map((i) => S.npcs[i]).filter(Boolean);
    E.advance(S, 5); pc.fatigue = cl(pc.fatigue + 10, 0, 100); T.bond = cl((T.bond || 0) + 2, 0, 100);
    const st = A.pick(['force', 'vitesse', 'controle', 'perception']); pc.trainProg = pc.trainProg || {}; pc.trainProg[st] = (pc.trainProg[st] || 0) + 4;
    ms.concat(s ? [s] : []).forEach((n) => { n.disp = cl((n.disp || 0) + 1, -100, 100); });
    E.gainXp(S, scale(S, 5)); const r = pay(S, 20);
    E.narr(S, [(s ? s.full : 'Ton sensei') + ' enchaîna les exercices : ' + A.STAT_NAME[st].toLowerCase() + ', coordination, un parcours à trois dont il ne fut jamais satisfait. ' + (ms.length ? ms.map((n) => n.nom).join(' et ') + ' et toi finîtes la journée épuisés, un peu plus proches. ' : '') + '(lien d’équipe +2, progrès en ' + A.STAT_NAME[st].toLowerCase() + ', +' + r + ' ryō)']); M2.dutyDone(S, 'equipe');
  };
  M2.runFormation = function (S) {
    const pc = S.pc; let st = (S.w && S.w.students || []).map((i) => S.npcs[i]).filter((n) => n && n.alive !== false);
    if (!st.length) st = M2.reg(S, pc.village).filter((n) => n.alive !== false && n.age >= 12 && n.age <= 17 && (n.rk || 0) <= 1 && n.role === 'ninja').sort((a, b) => hash(a.id, abs(S)) - hash(b.id, abs(S))).slice(0, 3);
    E.advance(S, 5); pc.fatigue = cl(pc.fatigue + 8, 0, 100);
    st.forEach((n) => { n.lessons = (n.lessons || 0) + 1; n.disp = cl((n.disp || 0) + 2, -100, 100); n.met = Math.max(n.met || 0, 1); });
    const r = pay(S, 55); E.gainXp(S, scale(S, 6)); if (U && U.socGain) U.socGain(S, null, 1, 'élèves');
    E.narr(S, [st.length ? 'Tu pris en main ' + st.map((n) => n.full).join(', ') + ' : un parcours, une leçon de chakra, deux corrections de posture. L’un d’eux te posa une question à laquelle tu n’avais pas envie de répondre. (+' + r + ' ryō)' : 'Aucun genin à encadrer aujourd’hui : tu passas la journée à réviser le programme. (+' + r + ' ryō)']); M2.dutyDone(S, 'formation');
  };
  M2.runConseil = function (S) {
    const pc = S.pc; E.advance(S, 4); const r = pay(S, 45); E.gainXp(S, scale(S, 4)); pc.stress = cl((pc.stress || 0) + 3, 0, 100);
    const w = M2.warSt ? M2.warSt(S) : null, c = w && w.list.filter((x) => x.on)[0];
    E.narr(S, ['Une pile de rapports : récoltes, patrouilles, une rixe au port. ' + (c ? 'Et au sommet, une dépêche sur la guerre ' + V(c.a).court + '–' + V(c.b).court + ', que tu relus deux fois. ' : 'Rien d’urgent, ce qui n’est jamais tout à fait rassurant. ') + '(+' + r + ' ryō)']); M2.dutyDone(S, 'conseil');
  };
  M2.dutyGo = function (S) {
    const du = M2.dutySt(S), d = abs(S); if (!M2.dutyPending(S)) return E.sys(S, 'Aucune convocation en attente.');
    du.late = S.world.hour > du.dl ? 1 : 0;
    if (du.late) E.sys(S, '⏰ Tu arrives en retard : le travail sera fait, mais sans mérite.');
    switch (du.kind) {
      case 'mission': {
        const o = poolOffers(S)[0]; if (!o) { E.sys(S, 'Aucune mission ne peut t’être confiée aujourd’hui : le chef te dispense, cette fois.'); du.done = 1; return; }
        o.duty = 1; S.offers = { day: S.world.day, v: S.loc.village, list: [o], m2: 1 }; return M.accept(S, 0);
      }
      case 'patrouille': return M2.runPatrol(S);
      case 'equipe': return M2.runTeam(S);
      case 'formation': return M2.runFormation(S);
      case 'conseil': return M2.runConseil(S);
      case 'guerre': if (!M2.warDuty(S)) { du.kind = 'mission'; return M2.dutyGo(S); } return;
    }
  };
  M2.leave = function (S) {
    const m = M2.st(S), d = abs(S), pc = S.pc;
    if (m.duty.perm >= d) return E.sys(S, 'Tu as déjà une permission valable jusqu’au jour ' + (m.duty.perm % 360 || 360) + '.');
    if (m.duty.lastPerm && d - m.duty.lastPerm < 40) return E.sys(S, 'Tu as obtenu une permission il y a moins de quarante jours : le chef ne signera pas encore.');
    if (M2.activeWars(S, pc.village).length) return E.narr(S, ['Le secrétaire regarda ta demande, puis la carte de la guerre derrière lui : « Pas en ce moment. Tous les shinobi sont mobilisés. »']);
    m.duty.perm = d + 10; m.duty.lastPerm = d; E.advance(S, 0.5);
    E.narr(S, ['Le secrétaire tamponna le papier sans lever les yeux : dix jours, pas un de plus.']); E.sys(S, '📝 Permission de voyage : dix jours.');
  };

  /* ---------- Bandeau, jours, voyages ---------- */
  if (U) {
    const oldBanner = U.banner;
    U.banner = function (S) {
      const out = oldBanner.apply(this, arguments);
      try {
        const du = M2.dutySt(S);
        if (M2.dutyOn(S)) {
          if (du.rest && du.day === abs(S)) out.unshift({ k: 'info', t: '🛌 Jour de repos : aucune convocation.' });
          else if (du.day === abs(S) && du.kind) {
            if (du.done) out.unshift({ k: 'ok', t: '✅ Service accompli aujourd’hui.' });
            else { const late = S.world.hour > du.dl; out.unshift({ k: late ? 'bad' : 'warn', t: KINDS[du.kind][0] + ' — au bureau (' + ((A.placesOf(S.loc.village).find((x) => x.type === 'pouvoir') || {}).nom || 'Tour') + ') ' + (late ? 'EN RETARD (limite : ' + hhmm(du.dl) + ')' : 'avant ' + hhmm(du.dl)) + ' · sinon sanctions.' }); }
          }
          const m = M2.st(S); if ((m.duty.misses || []).filter((x) => abs(S) - x < 14).length) out.push({ k: 'warn', t: '📓 Manquements récents : ' + (m.duty.misses || []).filter((x) => abs(S) - x < 14).length + ' (3 = amende, 5 = rétrogradation).' });
        }
      } catch (e) { /* rien */ }
      return out;
    };
  }
  const oldND = E.newDay;
  E.newDay = function (S) {
    const r = oldND.apply(this, arguments);
    try {
      const du = M2.dutySt(S), d = abs(S);
      if (du.day && du.day < d && du.kind && !du.done && !du.rest && !du.excused) M2.dutyMiss(S);
      if (S.pc.age != null) M2.dutyGen(S, false);
      // absent du village sans permission = absent du service
    } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.duty', e); }
    return r;
  };
  const oldNC = E.newCampaign;
  E.newCampaign = function () { const S = oldNC.apply(this, arguments); try { M2.dutyGen(S, true); const du = M2.dutySt(S); if (du.kind && S.pc.rankIdx >= 1) { du.dl = 15; } } catch (e) { /* rien */ } return S; };
  const oldAct = E.act;
  E.act = function (S, a) {
    switch (a && a.t) {
      case 'm2_duty_go': S.hubCat = null; return M2.dutyGo(S);
      case 'm2_leave': return M2.leave(S);
      case 'time': if (a.arg >= 2 && M2.dutyOn(S)) { S.menu = null; return E.narr(S, ['Un shinobi en service n’a pas une semaine libre : le bureau des missions te réclame chaque jour. Dors, attends, entraîne-toi, mais présente-toi.']); } break;
      case 'menu_travel': { const r = oldAct.apply(this, arguments); if (S.menu && M2.dutyOn(S)) { const m = M2.st(S), d = abs(S); S.menu.title = S.menu.title + (m.duty.perm >= d ? ' — permission jusqu’au jour ' + (m.duty.perm % 360 || 360) : ' — ⚠ sans permission, chaque jour d’absence est un manquement'); } return r; }
    }
    return oldAct.apply(this, arguments);
  };
})();
