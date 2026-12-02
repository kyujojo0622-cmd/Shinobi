/* m2_hub.js — Peuplement par emploi du temps (plus de passants tirés au hasard), annuaire (où trouver qui),
   carte du village, menus (convocation, vie matérielle, affaires du village), panneaux de données pour l’interface. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, N = A.N, P = A.P, M = A.M, C = A.C, U = A.UX;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;
  const V = (v) => A.VILLAGES[v];
  const ch = (id, label, t, arg, hint, kind) => ({ id, label, a: { t, arg }, hint, kind });
  const hash = (id, d) => (parseInt(String(id).slice(-4), 36) * 2654435761 + d * 40503) >>> 0;
  const ICON = { maison: '🏠', clan: '🏯', academie: '🏫', pouvoir: '📜', marche: '🛒', archive: '🗃', temple: '🕯', port: '⚓', terrain: '🥋', lisiere: '🌳', portes: '🚪', sauvage: '🌲' };
  M2.ICON = ICON;

  /* ================= PAGES DE SCÈNE ================= */
  const mark = (S) => { S.sceneStart = S.log.length; };
  const oldArrive = E.arrive;
  E.arrive = function (S, placeId, opts) { if (!(opts && opts.silent)) mark(S); return oldArrive.apply(this, arguments); };
  const oldRest = E.rest;
  E.rest = function (S, h) { if ((h || 8) >= 3) mark(S); return oldRest.apply(this, arguments); };
  const oldPassTime = E.passTime;
  E.passTime = function (S) { mark(S); return oldPassTime.apply(this, arguments); };
  const oldAccept = M.accept;
  M.accept = function () { mark(arguments[0]); return oldAccept.apply(this, arguments); };
  E.actDirect = function (S, a) { S.updated = Date.now(); E.act(S, a); E.afterAction(S); E.choices(S); };

  /* ================= PEUPLEMENT : chacun est où son emploi du temps le met ================= */
  const oldPop = E.populate;
  E.populate = function (S) { const r = oldPop.apply(this, arguments); try { M2.scheduleScene(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.pop', e); } return r; };
  M2.scheduleScene = function (S) {
    if (!S.dg || S.journey || !L.resOf) return;
    const P0 = E.here(S); if (P0.type === 'sauvage') return;
    const here = S.loc.place, v = S.loc.village, blk = abs(S) * 8 + Math.floor(S.world.hour / 3), ids = S.scene.npcs || [], keep = [], drop = [];
    ids.forEach((id) => {
      const n = S.npcs[id]; if (!n) return;
      if (n.fixed) keep.push(id);
      else if ((n.resident || n.reg) && L.where(S, n) === here) keep.push(id);
      else drop.push(id);
    });
    const cand = L.resOf(S, v).filter((n) => n.alive !== false && !n.gone && !n.jin && !n.nuke && n.fixed !== 'family' && keep.indexOf(n.id) < 0 && L.where(S, n) === here).sort((a, b) => ((b.met > 0 ? 1 : 0) - (a.met > 0 ? 1 : 0)) * 0 || hash(a.id, blk) - hash(b.id, blk));
    const cap = Math.max(0, 6 - keep.length);
    cand.slice(0, cap).forEach((n) => keep.push(n.id));
    drop.forEach((id) => { const n = S.npcs[id]; if (n && n.eph && !n.reg && !(n.met > 0) && !n.fixed) delete S.npcs[id]; });
    S.scene.npcs = keep;
    if (S.scene.talk && keep.indexOf(S.scene.talk) < 0) S.scene.talk = null;
  };

  /* ================= ANNUAIRE ================= */
  const pname = (S, v, id) => { const p = (A.placesOf(v) || []).find((x) => x.id === id); return p ? p.nom : id; };
  M2.whereInfo = function (S, n) {
    if (n.alive === false) return { txt: 'décédé(e)', dead: 1 };
    if (n.village !== S.pc.village && n.village !== S.loc.village) return { txt: 'vit à ' + V(n.village).court, far: 1 };
    if (n.fixed === 'family' && !n.res) return { txt: 'chez toi', place: null };
    if (n.nuke) return { txt: 'a quitté le village', gone: 1 };
    if (M2.away && M2.away(S, n)) return { txt: 'en mission hors du village aujourd’hui', away: 1 };
    const w = L.where(S, n); if (!w) return { txt: 'introuvable pour l’instant' };
    const usual = n.res ? 'travail : ' + pname(S, n.village, n.res.work) + ' · domicile : ' + pname(S, n.village, n.res.home) : '';
    return { txt: pname(S, n.village, w), place: w, usual, here: w === S.loc.place && n.village === S.loc.village, canGo: n.village === S.loc.village && w !== S.loc.place };
  };
  M2.directory = function (S) {
    const pc = S.pc, all = Object.values(S.npcs).filter((n) => !n.isPC && n.met > 0 && (n.reg || n.resident || n.fixed) && !(n.eph && !n.reg));
    const row = (n) => { const w = M2.whereInfo(S, n), t = M2.titles(S, n).filter(() => n.tseen); return { id: n.id, name: n.full || n.nom, sub: (n.rel ? n.rel + ' · ' : '') + (n.role || '') + (n.rk != null && n.rk >= 0 && n.role !== 'enfant' ? ' · ' + (A.GRADES[Math.min(9, n.rk)] || { nom: '' }).nom : '') + (n.clan && n.clan !== 'aucun' ? ' · ' + A.CLANS[n.clan].nom : '') + ' · ' + V(n.village).court, titles: t, where: w, tier: N.tier ? N.tier(n) : '', disp: n.disp }; };
    const g = [['Famille', (n) => n.fixed === 'family'], ['Amis', (n) => n.fixed !== 'family' && n.disp >= 40], ['Clan', (n) => n.fixed !== 'family' && pc.clan !== 'aucun' && n.clan === pc.clan], ['Connaissances', () => true]];
    const used = {}, out = [];
    g.forEach((gg) => { const list = all.filter((n) => !used[n.id] && gg[1](n)).sort((a, b) => (a.alive === false) - (b.alive === false) || b.disp - a.disp).slice(0, 40); list.forEach((n) => (used[n.id] = 1)); if (list.length) out.push({ h: gg[0], people: list.map(row) }); });
    return out;
  };
  M2.knownAt = function (S, placeId) {
    if (S.loc.place === placeId) return (S.scene.npcs || []).map((i) => S.npcs[i]).filter(Boolean);
    return L.resOf ? L.resOf(S, S.loc.village).filter((n) => n.met > 0 && n.alive !== false && !n.nuke && n.fixed !== 'family' && L.where(S, n) === placeId) : [];
  };

  /* ================= CARTE DU VILLAGE ================= */
  const PREF = { pouvoir: [2, 0], academie: [1, 1], archive: [3, 1], marche: [2, 2], temple: [4, 2], maison: [0, 2], terrain: [3, 3], port: [1, 3], lisiere: [0, 4], portes: [2, 5], clan: [0, 1] };
  const XS = [13, 31, 50, 69, 87], YS = [9, 25, 41, 57, 73, 89];
  M2.mapData = function (S) {
    const v = S.loc.village, home = S.pc.village === v ? P.homeId(S) : null, used = {}, nodes = [];
    const pl = A.placesOf(v).filter((p) => p.type !== 'sauvage');
    const free = (c, r) => c >= 0 && c < 5 && r >= 0 && r < 6 && !used[c + ',' + r];
    const cells = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) cells.push([c, r]);
    pl.slice().sort((a, b) => (a.type === 'clan') - (b.type === 'clan')).forEach((p) => {
      const pf = PREF[p.type] || [2, 3]; let best = null, bd = 1e9;
      cells.forEach((q) => { if (!free(q[0], q[1])) return; const d = Math.abs(q[0] - pf[0]) * 1.1 + Math.abs(q[1] - pf[1]); if (d < bd) { bd = d; best = q; } });
      if (!best) return; used[best[0] + ',' + best[1]] = 1;
      const known = M2.knownAt(S, p.id), here = S.loc.place === p.id, open = P.isOpen ? P.isOpen(p.type, S.world.hour) : true;
      nodes.push({ id: p.id, nom: p.nom, type: p.type, mine: p.type === 'clan' && !!(P.clanOfPlace && S.pc.clan !== 'aucun' && P.clanOfPlace(p.id) === S.pc.clan), icon: ICON[p.type] || '📍', x: XS[best[0]], y: YS[best[1]], here, home: p.id === home, count: here ? (S.scene.npcs || []).length : known.length, known: known.slice(0, 8).map((n) => n.full || n.nom), open, time: P.walk ? P.walk(S, S.loc.place, p.id) : 0.5 });
    });
    return { village: v, name: V(v).court, nodes };
  };

  /* ================= ÉVANOUISSEMENT, DATES ================= */
  if (U && U.collapse) { const oc = U.collapse; U.collapse = function (S) { S.flags.collapsedDay = abs(S); return oc.apply(this, arguments); }; }

  /* ================= LAMES ET RELIQUES : menus ================= */
  M2.bladeMenu = function (S) {
    const it = M2.st(S).art.items, items = A.BLADE_IDS.filter((id) => it[id] && it[id].st === 'vacant' && !M2.pcHas(S, id)).map((id) => {
      const b = A.BLADES[id], why = M2.bladeReq(S, id);
      return { label: b.nom + ' — ' + b.jp, t: 'm2_blade', arg: id, hint: (why.length ? '⌛ pas encore : ' + why.join(' ; ') + ' · ' : '✓ elle t’accepte · ') + b.pros[0] + ' · ' + b.cons[0] };
    });
    if (!items.length) items.push({ label: 'Aucune lame n’attend de porteur pour l’instant', t: 'back' });
    S.menu = { title: 'Les lames de la Brume : choisis celle qui te suivra', items };
  };
  M2.bladePick = function (S, id) {
    const b = A.BLADES[id], it = M2.st(S).art.items[id]; if (!b || !it || it.st !== 'vacant') return E.sys(S, 'Cette lame n’est plus disponible.');
    M2.pcGet(S, id, true); M2.st(S).art.pending = null; S.menu = null;
    const why = M2.bladeReq(S, id);
    E.narr(S, ['La lame était lourde, plus que prévu. ' + b.lore, why.length ? '« Elle ne t’obéira pas encore, dit le forgeron. Elle attend que tu sois à sa hauteur : ' + why.join(' ; ') + '. »' : '« Elle t’a accepté. Prends-en soin : ' + b.cons[0].toLowerCase() + '. »']);
    E.sys(S, '🗡 Tu portes ' + b.nom + '. + : ' + b.pros.join(' / ') + ' — − : ' + b.cons.join(' / '));
    E.note(S, 'Lame choisie : ' + b.nom + '.');
  };
  M2.relicMenu = function (S) {
    const pc = S.pc, it = M2.st(S).art.items, v = pc.village, items = [];
    A.VRELICS.filter((r) => r.v === v && it[r.id] && it[r.id].st === 'vacant').forEach((r) => items.push({ label: r.nom, t: 'm2_relic_ask', arg: r.id, hint: 'grade ' + A.GRADES[r.rank].nom + ' · réputation ≥ ' + (4 + r.rank) + (pc.rankIdx >= r.rank ? '' : ' · 🔒 trop tôt') }));
    if (v === 'kiri' && has(pc.specs, 'epeiste')) A.BLADE_IDS.filter((id) => it[id] && it[id].st === 'vacant' && !M2.pcHas(S, id)).forEach((id) => items.push({ label: A.BLADES[id].nom + ' (lame)', t: 'm2_relic_ask', arg: id, hint: 'grade Chûnin · réputation ≥ 8' }));
    if (!items.length) items.push({ label: 'Aucune relique ne cherche de porteur en ce moment', t: 'back', hint: 'Le chef les attribue lui-même, une fois l’an.' });
    S.menu = { title: 'Reliques du village : demander au chef', items };
  };
  M2.relicAsk = function (S, id) {
    const pc = S.pc, art = A.ART_ALL[id], v = pc.village, need = art.blade ? 5 : art.rank, rep = pc.rep[v] || 0, thr = art.blade ? 8 : 4 + art.rank;
    S.menu = null;
    if (pc.rankIdx < need) return E.narr(S, ['Le secrétaire eut un petit rire poli : « ' + art.nom + ' ? À ton grade ? Reviens quand on t’appellera ' + A.GRADES[need].nom + '. »']);
    if (rep < thr) return E.narr(S, ['« Le chef ne confie pas ' + art.nom + ' à quelqu’un qu’il connaît mal. Fais parler de toi, d’abord. » (Réputation requise : ' + thr + ', tu as ' + rep + '.)']);
    if (art.blade ? M2.bladeOf(pc) : M2.relicOf(pc)) return E.narr(S, ['« ' + (art.blade ? 'Tu portes déjà une lame : un seul emplacement d’arme.' : 'Tu portes déjà une relique : on ne les cumule pas.') + ' »']);
    const r = E.rollCheck(S, 'charisme', 10 + need);
    E.advance(S, 1.5);
    if (!r.ok) { pc.stress = cl((pc.stress || 0) + 4, 0, 100); return E.narr(S, ['Tu plaidas ta cause. Le chef t’écouta jusqu’au bout, puis secoua la tête : « Pas cette fois. »']); }
    M2.pcGet(S, id, true);
    E.narr(S, ['Le chef posa lui-même **' + art.nom + '** dans tes mains. « Elle est au village, pas à toi. Ne l’oublie pas. »']); E.sys(S, '🎖 Relique confiée : ' + art.nom + '.'); E.note(S, 'Le chef m’a confié ' + art.nom + '.');
    if (art.blade) { const why = M2.bladeReq(S, id); if (why.length) E.sys(S, '⌛ Elle ne t’obéira que quand : ' + why.join(' ; ')); }
  };
  M2.warReport = function (S) {
    const lines = []; M2.warPanel(S).forEach((s) => { if (s.h === 'Guerres en cours' || s.h === 'Points stratégiques') lines.push('**' + s.h + '** : ' + s.rows.map((r) => r[0] + ' — ' + r[1]).slice(0, 5).join(' · ')); });
    E.narr(S, ['Sur le mur de la salle des cartes, on avait épinglé les dépêches du front :'].concat(lines)); E.advance(S, 0.3);
  };
  M2.villageMenu = function (S) {
    const pc = S.pc, m = M2.st(S), d = abs(S), items = [];
    items.push({ label: '📝 Demander une permission de voyage (10 jours)', t: 'm2_leave', hint: m.duty && m.duty.perm >= d ? 'valable jusqu’au jour ' + (m.duty.perm % 360 || 360) : 'une par quarante jours' });
    items.push({ label: '🎖 Demander une relique ou une lame au chef', t: 'm2_relic_menu', hint: 'selon ton grade et ta réputation' });
    items.push({ label: '🏯 Les clans du village : écouter, apaiser, plaider', t: 'm2_clan_menu', hint: 'loyauté, rancunes, complots' });
    items.push({ label: '🗺 Salle des cartes : situation de la guerre', t: 'm2_war_report', hint: 'points stratégiques, fronts, solde ×' + M2.mult(S, pc.village).toFixed(2) });
    S.menu = { title: 'Affaires du village', items };
  };

  /* ================= MENUS DU HUB ================= */
  const oldHub = E.hub;
  E.hub = function (S) {
    let out = oldHub.apply(this, arguments);
    if (S.journey || S.mode !== 'free' || S.menu || !S.pc) return out;
    if (S.pc.rankIdx < 1) out = out.filter((c) => !(c.a && c.a.t === 'menu_missions')); // élève : cours uniquement, pas de bureau des missions
    try {
      const m = M2.st(S), type = E.here(S).type, open = P.isOpen ? P.isOpen(type, S.world.hour) : true, front = [], extra = [];
      if (m.art.pending === 'blade' && !(S.pc.art || []).some((x) => A.BLADES[x])) front.push(ch('m2_blade', '🗡 Choisir ta lame (cérémonie des Sept Épéistes)', 'm2_blade_menu', null, 'Trois lames attendent un porteur : choisis avec soin.', 'story'));
      if (type === 'pouvoir' && open && M2.dutyPending(S)) front.push(ch('m2_duty', '📜 Répondre à la convocation', 'm2_duty_go', null, 'Obligation du jour', 'story'));
      if (type === 'pouvoir' && open) extra.push(ch('m2_village', '🏛 Affaires du village (permission, reliques, guerre)', 'm2_village_menu', null, 'Le chef et son secrétariat'));
      if (type === 'marche' || type === 'port') extra.push(ch('m2_eco', '💰 Vie matérielle : gargote, vivres, forge, logement', 'm2_menu', null, 'Bourse : ' + S.pc.ryo + ' ryō'));
      if ((type === 'maison' || P.isHome(S)) && M2.ecoSt(S).house.type !== 'famille') { const e = M2.ecoSt(S); extra.push(ch('m2_fin', '📒 Faire les comptes' + (e.house.type === 'famille' ? '' : ' (garde-manger : ' + e.pantry + ')'), 'm2_accounts', null, M2.house(S).nom)); }
      if (!front.length && !extra.length) return out;
      // avant « Sortir / Se rendre ailleurs »
      const i = out.findIndex((c) => c.a && (c.a.t === 'menu_move' || c.a.t === 'menu_time'));
      const res = front.concat(out.slice(0, i < 0 ? out.length : i), extra, out.slice(i < 0 ? out.length : i));
      return res;
    } catch (e) { return out; }
  };
  const oldAct = E.act;
  E.act = function (S, a) {
    switch (a && a.t) {
      case 'm2_blade_menu': return M2.bladeMenu(S);
      case 'm2_blade': return M2.bladePick(S, a.arg);
      case 'm2_village_menu': return M2.villageMenu(S);
      case 'm2_relic_menu': return M2.relicMenu(S);
      case 'm2_relic_ask': return M2.relicAsk(S, a.arg);
      case 'm2_war_report': S.menu = null; return M2.warReport(S);
      case 'm2_accounts': { const rows = M2.ecoPanel(S)[0].rows; return E.narr(S, ['Les comptes, sur un coin de table : ' + rows.map((r) => r[0].toLowerCase() + ' — ' + r[1]).join(' · ') + '.']); }
      case 'm2_goto': {
        if (S.mode !== 'free' || S.journey) return;
        S.menu = null; const n = S.npcs[a.arg.npc]; if (a.arg.place === S.loc.place) return E.sys(S, 'Tu y es déjà.');
        E.move(S, a.arg.place);
        if (n && S.scene.npcs.indexOf(n.id) >= 0) E.sys(S, '👀 ' + (n.full || n.nom) + ' est bien là.'); else if (n) E.sys(S, '… ' + (n.full || n.nom) + ' n’est pas là pour l’instant.');
        return;
      }
    }
    return oldAct.apply(this, arguments);
  };

  /* ================= PANNEAUX (données pour l’interface) ================= */
  M2.worldPanel = function (S) {
    const pc = S.pc, v = pc.village, out = [];
    const it = M2.st(S).art.items || {}, pub = [], mine = A.CRELICS.find((r) => r.clan === pc.clan && pc.clan !== 'aucun');
    out.push({ h: 'Ermites de ' + V(v).court + ' (deux seulement)', rows: M2.sageInfo(S, v).map((s) => { const known = s.master && s.master.tseen; return [s.nom, known ? s.master.full + ' (maître)' + (s.pupil && s.pupil.tseen ? ' · disciple : ' + s.pupil.full : s.pupil ? ' · a choisi un disciple' : ' · pas encore de disciple') : 'tu n’as pas encore croisé ' + (s.master ? 'ce maître' : 'de maître')]; }) });
    Object.keys(it).forEach((id) => {
      const o = it[id], a = A.ART_ALL[id];
      if (o.h === 'pc') pub.push([a.nom, 'à toi']);
      else if (o.st === 'stolen') pub.push([a.nom, 'volé : aux mains de ' + V(o.v).court + ' (rumeurs)']);
      else if (o.st === 'held' && S.npcs[o.h] && (S.npcs[o.h].tseen || (a.kind === 'clan' && a.clan === pc.clan && S.npcs[o.h].known))) pub.push([a.nom, 'porté par ' + S.npcs[o.h].full + ' (' + V(o.v).court + ')']);
      else if (o.st === 'vacant' && (a.kind === 'village' || a.blade) && (o.v === v)) pub.push([a.nom, 'attend un porteur']);
    });
    if (mine) out.push({ h: 'Relique de ton clan', rows: [[mine.nom, mine.lore + ' ' + (it[mine.id] && it[mine.id].h === 'pc' ? 'Elle est à toi.' : it[mine.id] && it[mine.id].h && S.npcs[it[mine.id].h] ? 'Porteur actuel : ' + S.npcs[it[mine.id].h].full + '. À sa mort ou sa retraite, elle va à l’héritier que le clan juge le plus digne : le plus fort, ou le plus accordé à la relique.' : 'Elle attend un porteur.')]] });
    out.push({ h: 'Reliques et lames connues', rows: pub.length ? pub : [['—', 'Tu ne connais encore aucun porteur. Les rumeurs, les audiences, les rencontres t’en apprendront.']] });
    return out.concat(M2.warPanel(S));
  };
  M2.panel = function (S, tab) {
    if (tab === 'annuaire') return { people: M2.directory(S) };
    if (tab === 'monde') return { sections: M2.worldPanel(S) };
    if (tab === 'finances') return { sections: M2.ecoPanel(S) };
    if (tab === 'equip') return { slots: M2.slots(S) };
    return null;
  };

  /* ================= DÉPART DE PARTIE ================= */
  /* Au départ, on connaît sa génération (camarades de promotion), ses professeurs et le chef du village. */
  M2.seedPeers = function (S) {
    const pc = S.pc, reg = M2.reg(S, pc.village), seen = [];
    reg.filter((n) => n.alive !== false && !n.fixed && n.id !== pc.id && Math.abs((n.age || 0) - pc.age) <= 1).sort((a, b) => Math.abs(a.age - pc.age) - Math.abs(b.age - pc.age) || A.rng() - 0.5).slice(0, 26).forEach((n) => {
      n.met = Math.max(n.met || 0, 1); n.known = 1; n.rel = n.rel || (pc.rankIdx <= 0 ? 'camarade de classe' : 'camarade de promotion'); n.disp = n.disp > 0 ? n.disp : A.int(0, 18); seen.push(n.id);
    });
    reg.filter((n) => n.role === 'instructeur' || n.pow === 'kage' || n.fixed === 'kage').slice(0, 4).forEach((n) => { n.known = 1; n.tseen = 1; n.met = Math.max(n.met || 0, 1); });
    return seen.length;
  };
  const oldNC = E.newCampaign;
  E.newCampaign = function () { const S = oldNC.apply(this, arguments); try { S.sceneStart = 0; M2.seedPeers(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.seed', e); } return S; };
})();
