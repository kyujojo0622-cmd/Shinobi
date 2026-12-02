/* ux.js — Menu classé par catégories, vie quotidienne, esprit, conséquences du jinchūriki,
   orgueil de clan, cohérence des voies de progression. Chargé après progress_data.js. */
(function () {
  'use strict';
  const A = window.ATLAS, E = A.E, N = A.N, P = A.P, L = A.L, PG = A.PRG;
  const abs = (S) => S.world.year * 360 + S.world.day;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const ch = (id, label, t, arg, hint, kind) => ({ id, label, a: { t, arg }, hint, kind });
  const U = (A.UX = {});

  /* ================= 1. ORGUEIL DE CLAN : traits interdits ================= */
  // Les clans réputés orgueilleux n’élèvent pas leurs enfants dans l’humilité ou la douceur.
  U.PRIDE = {
    uchiha: 'Les Uchiha sont réputés pour leur orgueil : on n’y élève pas les enfants dans la douceur ni l’humilité.',
    hyuga: 'Chez les Hyûga, la fierté de la Branche principale ne laisse aucune place à la douceur ou à la compassion affichée.',
    hozuki: 'Les Hôzuki de Kiri n’apprennent ni à plier, ni à plaindre : ce trait t’aurait été arraché très tôt.',
    kaguya: 'Chez les Kaguya, la violence est une fierté ; la douceur y est vue comme une faiblesse.',
    amatsu: 'Les Amatsu se tiennent pour la lignée du ciel : aucune douceur ni modestie dans leur éducation.'
  };
  U.PRIDE_BLOCK = ['doux', 'compatissant'];
  A.traitBlocked = function (clan, trait) { return U.PRIDE[clan] && U.PRIDE_BLOCK.indexOf(trait) >= 0 ? U.PRIDE[clan] : null; };
  A.cleanTraits = function (clan, traits) {
    const ok = (traits || []).filter((t) => !A.traitBlocked(clan, t));
    return ok;
  };
  const oldMake = E.makePC;
  E.makePC = function (cfg) {
    if (cfg && cfg.clan && U.PRIDE[cfg.clan]) {
      let tr = A.cleanTraits(cfg.clan, cfg.traits || []);
      if (!tr.length || (cfg.traits || []).length !== tr.length) {
        const pool = A.shuffle(A.TRAITS.filter((t) => !A.traitBlocked(cfg.clan, t) && tr.indexOf(t) < 0));
        if (U.PRIDE[cfg.clan] && tr.indexOf('fier') < 0 && !tr.length) tr.push('fier');
        while (tr.length < 2) tr.push(pool.shift());
      }
      cfg = Object.assign({}, cfg, { traits: tr.slice(0, 2) });
    }
    const pc = oldMake(cfg);
    if (pc.jin) { pc.jin.sync = Math.round(pc.jin.bond / 2); }
    return pc;
  };

  /* ================= 2. ACCORD AVEC LA BÊTE + CONSÉQUENCES ================= */
  const sync = (pc) => { if (!pc.jin) return 0; if (pc.jin.sync == null) pc.jin.sync = Math.round(pc.jin.bond / 2); return pc.jin.sync; };
  U.sync = sync;
  const NEED = [15, 20, 45, 70];
  const bn = (pc) => (pc.jin ? A.BIJUU[pc.jin.id].nom : '');

  // Puiser dans la bête sans être accordé : la rage monte vite, le corps brûle.
  const C = A.C, oldCAct = C.act;
  C.act = function (S, arg) {
    const pc = S.pc, a = String(arg || ''), t = a.indexOf('tech:') === 0 ? A.TECH[a.slice(5)] : null;
    const beast = pc.jin && (a === 'bij' || (t && t.jin));
    if (!beast) return oldCAct(S, arg);
    const need = a === 'bij' ? NEED[0] + 10 : NEED[t.jin] || 20, sy = sync(pc), r0 = pc.jin.rage;
    const res = oldCAct(S, arg);
    if (!S.cb || !pc.jin) return res;
    // des témoins : puiser dans la bête au milieu du village inquiète
    if (S.loc.village === pc.village && !(A.isWild && A.isWild(S)) && pc.jin.rage > 55) {
      S.flags.fear = cl((S.flags.fear || 0) + 4, 0, 100);
      (S.scene.npcs || []).forEach((i) => { const n = S.npcs[i]; if (n && n.fixed !== 'family') n.disp = cl(n.disp - 3, -100, 100); });
    }
    if (sy < need) {
      const gap = need - sy, extra = 8 + Math.round(gap / 3);
      pc.jin.rage = cl(pc.jin.rage + extra, 0, 100);
      const dmg = Math.max(1, Math.round(pc.hpMax * 0.04 * (1 + gap / 40)));
      pc.hp = Math.max(1, pc.hp - dmg); pc.jin.bond = cl(pc.jin.bond - 1, 0, 100); pc.stress = cl((pc.stress || 0) + 4, 0, 100);
      E.narr(S, [bn(pc) + ' ne t’obéissait pas : tu n’étais pas accordé à la bête. Son chakra te brûla de l’intérieur (−' + dmg + ' PV, rage +' + extra + ').']);
    } else if (sy >= need + 25 && pc.jin.rage > r0) {
      pc.jin.rage = Math.max(r0, pc.jin.rage - 5);
    }
    return res;
  };

  const resOf = (S, v) => (L && L.resOf ? L.resOf(S, v) : Object.values(S.npcs).filter((n) => n.village === v && n.alive !== false));
  /** Transformation complète : la bête prend le contrôle. */
  E.rampage = function (S) {
    const pc = S.pc, j = pc.jin; if (!j) return;
    const v = S.loc.village, wild = A.isWild ? A.isWild(S) : false, home = v === pc.village;
    const sy = sync(pc), sev = cl(1 + Math.round((60 - sy) / 25) + (j.cloak ? 0 : 1), 1, 4);
    S.flags.rampages = (S.flags.rampages || 0) + 1; S.flags.pendRamp = 0;
    const name = bn(pc), c = A.ctx(S);
    const out = [A.say('Quelque chose céda en <nom>. Le sceau craqua, la cage s’ouvrit, et ' + name + ' se leva à travers lui : le chakra écarlate se mit à tout recouvrir, la peau se déchira, et ce qui avait un visage n’en eut plus. Il y eut des cris, puis un très long silence.', c)];
    pc.hp = Math.max(1, Math.round(pc.hpMax * 0.15)); pc.chakra = 0; pc.fatigue = 100; pc.stress = cl((pc.stress || 0) + 25 + sev * 5, 0, 100);
    j.rage = 30; j.seal = cl(j.seal - 10 - sev * 3, 0, 100); j.bond = cl(j.bond - 6 - sev * 2, 0, 100); j.cloak = 0;
    j.sync = cl(sync(pc) - 8, 0, 100);
    if (pc.scars) pc.scars.push({ t: 'Les marques de ' + name + ' sur la peau, après qu’il a pris le contrôle' });
    if (wild || !S.world) { out.push('Aucun village ne vit cela : seuls les arbres alentour en gardèrent la trace.'); E.narr(S, out); E.advance(S, 6); return; }
    // dégâts aux gens du village où l’on se trouve
    const res = resOf(S, v).filter((n) => !n.fixed || n.fixed === 'student' || n.fixed === 'attendant');
    const victims = [], hurt = Math.min(res.length, sev + A.int(0, 2));
    A.shuffle(res.slice()).slice(0, hurt).forEach((n) => { victims.push(n); if (A.chance(0.35 + 0.1 * sev) && L && L.die) L.die(S, n, 'écrasé lors de la perte de contrôle de ' + pc.name); else n.disp = cl(n.disp - 40, -100, 100); });
    const dead = victims.filter((n) => n.alive === false);
    out.push(dead.length ? 'On compta les morts au matin : ' + dead.slice(0, 4).map((n) => n.full || n.nom).join(', ') + (dead.length > 4 ? ' et d’autres' : '') + '.' : 'Il n’y eut, par miracle, que des blessés et des toits arrachés.');
    // opinion générale : chute brutale et durable
    const drop = 25 + sev * 10;
    resOf(S, v).forEach((n) => { n.disp = cl(n.disp - (n.fixed === 'family' ? Math.round(drop / 3) : drop), -100, 100); n.met = Math.max(n.met || 0, 1); });
    S.flags.fear = cl((S.flags.fear || 0) + 35 + sev * 12, 0, 100);
    pc.rep = pc.rep || {}; pc.rep[v] = (pc.rep[v] || 0) - (12 + sev * 6);
    const txt = pc.name + ' a perdu le contrôle de ' + name + ' à ' + A.VILLAGES[v].court + (dead.length ? ' : ' + dead.length + ' mort' + (dead.length > 1 ? 's' : '') : '') + '. Le village a peur.';
    if (L && L.news) L.news(S, v, txt, 'jin');
    E.sys(S, '⚠ Le village te craint désormais. Opinion générale en chute ; la peur retombera lentement.');
    if (home) {
      if (S.flags.rampages >= 3) {
        out.push('Le conseil se réunit en urgence. Ce n’est plus un accident : trois fois, la bête a franchi le sceau. On ne te demande plus de t’expliquer. On te demande de partir.');
        try { A.W.ensure(S); A.W.setStatus(S, 'nukenin'); S.flags.hunted = 1; } catch (e) { /* rien */ }
      } else out.push('On te mit sous surveillance : deux ANBU devant ta porte, un sceau renforcé sur ta nuque, et des regards qui se détournaient sur ton passage.');
    }
    E.narr(S, out);
    E.advance(S, 8);
  };
  const oldAfter = E.afterAction;
  E.afterAction = function (S) {
    const pc = S.pc;
    if (pc.jin && S.mode === 'free' && (pc.jin.rage >= 100 || S.flags.pendRamp)) { E.rampage(S); if (pc.hp <= 0) pc.hp = 1; return; }
    return oldAfter(S);
  };

  // Peur : les habitants fuient, les prix montent, puis cela retombe.
  const oldTalk = E.talkTo;
  E.talkTo = function (S, id) {
    const n = S.npcs[id], f = S.flags.fear || 0;
    if (n && f > 10 && n.village === S.pc.village && n.fixed !== 'family' && n.disp < -20 && A.chance(Math.min(0.85, f / 100 + 0.2))) {
      n.met = Math.max(n.met || 0, 1);
      E.narr(S, [A.say('<npc.nom> te vit venir, pâlit, et changea de trottoir sans un mot. Tout le monde sait ce que tu portes en toi, et ce que ça a coûté.', A.ctx(S, { npc: n }))]);
      E.advance(S, 0.1); return;
    }
    return oldTalk(S, id);
  };
  const oldPrice = E.price;
  E.price = function (S, id) { const p = oldPrice(S, id); return (S.flags.fear || 0) > 25 && S.loc.village === S.pc.village ? Math.round(p * 1.5) : p; };
  /* (la peur, la faim, la fatigue et le sommeil sont gérés dans le bloc « Besoins » plus bas) */

  /* ================= 3. ACTIONS : vie quotidienne, esprit ================= */
  U.mind = function (S) {
    const pc = S.pc, c = A.ctx(S), out = [];
    const near = Object.values(S.npcs).filter((n) => n.alive !== false && n.met > 0 && A.N.isKnown(n)).sort((a, b) => Math.abs(b.disp) - Math.abs(a.disp)).slice(0, 3);
    const st = pc.stress || 0;
    out.push(A.say('<nom> s’assit, ferma les yeux, et laissa venir ce qui venait.', c));
    out.push(st > 70 ? 'Une tension sourde serrait tout : trop de choses non dites, trop de nuits courtes.' : st > 35 ? 'Une fatigue de fond, rien d’alarmant, mais qui ne partait pas.' : 'Le calme tenait, pour une fois.');
    near.forEach((n) => { out.push(n.disp >= 40 ? 'Tu pensas à ' + n.nom + ', et quelque chose de tiède te traversa.' : n.disp <= -40 ? 'Tu pensas à ' + n.nom + ', et ta mâchoire se serra malgré toi.' : 'Tu repensas à ' + n.nom + ' sans savoir ce que tu en pensais vraiment.'); });
    const tr = (pc.traits || [])[0]; if (tr) out.push('Au fond, tu restes quelqu’un de ' + tr + ' : tu le sais, et ça te rassure parfois, et d’autres fois non.');
    if (pc.jin) { const sy = sync(pc); out.push('Plus bas, ' + bn(pc) + ' remuait. ' + (sy < 20 ? 'Tu n’arrivais pas à le suivre : son rythme t’était étranger.' : sy < 50 ? 'Tu commençais à reconnaître son rythme, sans être capable de le tenir.' : 'Vos souffles s’alignaient presque.')); if (S.flags.fear > 15) out.push('Et dans le village, on parlait encore de ce qui s’était passé. Tu l’entendais, même sans personne autour.'); }
    pc.stress = cl(st - 6, 0, 100); E.advance(S, 0.5); E.gainXp(S, 1);
    E.narr(S, out);
  };
  U.syncAct = function (S) {
    const pc = S.pc; if (!pc.jin) return;
    const r = E.rollCheck(S, 'volonte', 12 + Math.floor(sync(pc) / 12) + (pc.jin.rage > 40 ? 4 : 0));
    E.advance(S, 3); pc.fatigue = cl(pc.fatigue + 8, 0, 100);
    if (r.ok) {
      const g = 4 + (pc.jin.bond >= 40 ? 2 : 0) + (r.crit ? 3 : 0); pc.jin.sync = cl(sync(pc) + g, 0, 100); pc.jin.bond = cl(pc.jin.bond + 1, 0, 100); pc.jin.rage = Math.max(0, pc.jin.rage - 4);
      E.narr(S, [A.say('<nom> s’assit face à la cage intérieure, et, longtemps, n’essaya rien d’autre que d’écouter. Quand ' + bn(pc) + ' eut fini de gronder, quelque chose avait changé : un rythme, partagé.', A.ctx(S)), '(Accord avec la bête : ' + pc.jin.sync + ' / 100)']);
    } else {
      pc.jin.rage = cl(pc.jin.rage + 8, 0, 100); pc.stress = cl((pc.stress || 0) + 5, 0, 100);
      E.narr(S, [A.say('La bête ne voulut pas se laisser approcher. Elle montra les crocs, et <nom> sortit de la méditation en sueur.', A.ctx(S)), '(Accord inchangé ; rage +8)']);
    }
  };
  U.dress = function (S) {
    const pc = S.pc, k = 'dress_' + abs(S); if (S.flags[k]) return E.narr(S, [A.say('<nom> était déjà prêt : tout était à sa place.', A.ctx(S))]);
    S.flags[k] = 1; E.advance(S, 0.5); pc.stress = cl((pc.stress || 0) - 1, 0, 100);
    const inv = Object.keys(pc.inv).filter((i) => pc.inv[i] > 0).slice(0, 4).map((i) => A.ITEMS[i].nom + ' ×' + pc.inv[i]);
    E.narr(S, [A.say('<nom> s’habilla, noua son bandeau, vérifia chaque poche de sa sacoche.', A.ctx(S)), inv.length ? 'Dans le sac : ' + inv.join(', ') + '.' : 'Le sac était presque vide : il faudrait penser à le remplir.']);
  };
  U.repair = function (S) {
    const pc = S.pc, v = pc.village; if (pc.ryo < 80) return E.sys(S, 'Il faut au moins 80 ryō pour aider à reconstruire.');
    pc.ryo -= 80; E.advance(S, 4); pc.fatigue = cl(pc.fatigue + 10, 0, 100);
    S.flags.fear = Math.max(0, (S.flags.fear || 0) - 14); pc.rep[v] = (pc.rep[v] || 0) + 3;
    resOf(S, v).slice(0, 40).forEach((n) => { n.disp = cl(n.disp + 3, -100, 100); });
    E.narr(S, [A.say('<nom> passa la journée à reconstruire un mur, porter des poutres, s’excuser sans mot dire. On ne le remercia pas, mais on le regarda un peu moins de travers.', A.ctx(S))]);
  };

  /* ================= 4. HUB CLASSÉ ================= */
  const CAT_LABEL = { soc: '💬 Personnes présentes', train: '🥋 Entraînement & progression', mind: '🧠 Esprit, sentiments', carr: '🌍 Carrière & monde' };
  const catOf = (c) => {
    const t = c.a && c.a.t;
    if (['talk', 'watch', 'drama', 'gossip', 'u_repair'].indexOf(t) >= 0) return 'soc';
    if (['bijuu', 'meditate', 'pray', 'u_mind', 'u_sync'].indexOf(t) >= 0) return 'mind';
    if (['w_menu', 'menu_pol'].indexOf(t) >= 0) return 'carr';
    if (['menu_prg', 'spec_menu'].indexOf(t) >= 0) return 'train';
    return null;
  };
  const HOME_FOLD = ['menu_train', 'study', 'clan', 'spar', 'academy', 'archives', 'observe', 'explore', 'menu_prg'];
  const oldHub = E.hub;
  E.hub = function (S) {
    let Lh = oldHub(S);
    if (S.journey || S.mode !== 'free') return Lh;
    U.init(S);
    const foc = U.focus(S, Lh); if (foc) return foc;
    Lh = U.gate(S, Lh);
    const pc = S.pc, home = P && P.isHome ? P.isHome(S) : false, P0 = E.here(S);
    const root = [], cats = { soc: [], train: [], mind: [], carr: [] };
    const urgent = [], moves = [];
    Lh.forEach((c) => {
      const t = c.a && c.a.t;
      if (c.id === 'promo' || c.id === 'wex' || c.kind === 'story' && t !== 'w_menu') return urgent.push(c);
      if (t === 'menu_move' || t === 'menu_time') return moves.push(c);
      if (t === 'menu_travel' && P0.type !== 'portes') return; // le voyage passe par « Se rendre ailleurs »
      let k = catOf(c);
      if (!k && home && HOME_FOLD.indexOf(t) >= 0) k = t === 'observe' || t === 'explore' ? 'drop' : 'train';
      if (k === 'drop') return;
      if (k) cats[k].push(c); else root.push(c);
    });
    // actions de l’esprit toujours disponibles
    cats.mind.push(ch('u_mind', '💭 Faire le point sur ce que je ressens', 'u_mind', null, '30 min · apaise'));
    if (pc.jin) cats.mind.push(ch('u_sync', '🌀 Chercher l’accord avec ' + bn(pc), 'u_sync', null, '3 h · accord ' + sync(pc) + '/100'));
    if ((S.flags.fear || 0) > 5 && S.loc.village === pc.village) cats.soc.push(ch('u_repair', '🧱 Aider à reconstruire, présenter ses excuses (80 ryō)', 'u_repair', null, 'Calme la peur du village'));
    if (S.flags.fest && S.flags.fest.d === abs(S) && !S.flags.fest.done && !home && P0.type !== 'sauvage' && S.world.hour >= 16) root.unshift(ch('u_fest', '🏮 Profiter de la ' + S.flags.fest.n.toLowerCase(), 'festival', null, '3 h · 20 ryō · stress −14, opinion +'));
    if (U.lvl(S) >= 4 && cats.soc.length) cats.soc.push(ch('u_favor', '🤝 Demander une faveur à un ami', 'u_favor', null, 'Niveau « Estimé » : une fois par mois'));
    if (home && !S.flags['dress_' + abs(S)]) root.splice(Math.max(0, root.findIndex((c) => c.a && c.a.t === 'family') + 1), 0, ch('u_dress', '🎒 S’habiller et préparer son sac', 'u_dress', null, '30 min'));
    // à la maison : étiquettes plus claires
    root.forEach((c) => { if (c.a.t === 'family') c.label = '👪 Parler avec la famille'; });
    const out = [];
    if (S.hubCat && cats[S.hubCat]) {
      cats[S.hubCat].forEach((c) => out.push(c));
      out.push(ch('hub_back', '↩ Retour', 'hub_cat', null, '', 'back'));
      return out;
    }
    urgent.forEach((c) => out.push(c));
    root.forEach((c) => out.push(c));
    const people = cats.soc.filter((c) => c.a.t === 'talk').length;
    const folder = (k, label, hint) => { if (cats[k].length) out.push(ch('hub_' + k, label, 'hub_cat', k, hint, 'folder')); };
    folder('soc', '💬 Personnes présentes' + (people ? ' (' + people + ')' : ''), people ? cats.soc.filter((c) => c.a.t === 'talk').slice(0, 2).map((c) => c.label.replace(/^💬 /, '').replace(/ \(.*$/, '')).join(', ') + (people > 2 ? '…' : '') : 'Rumeurs, entourage');
    folder('train', CAT_LABEL.train, 'S’entraîner, étudier, voies de progression');
    folder('mind', CAT_LABEL.mind, pc.jin ? 'Méditer, la bête, mes sentiments' : 'Méditer, mes sentiments');
    if (home || P0.type === 'pouvoir') folder('carr', CAT_LABEL.carr, 'Statut, poste, équipe, pouvoir');
    moves.forEach((c) => { if (c.a.t === 'menu_move' && home) c.label = '🚪 Sortir de la maison'; out.push(c); });
    return out;
  };

  const oldAct = E.act;
  E.act = function (S, a) {
    switch (a && a.t) {
      case 'hub_cat': S.hubCat = a.arg || null; return;
      case 'u_mind': return U.mind(S);
      case 'u_sync': return U.syncAct(S);
      case 'u_dress': return U.dress(S);
      case 'u_repair': return U.repair(S);
      case 'menu_move': {
        const r = oldAct(S, a);
        if (S.menu && S.menu.items && !S.journey && !(A.isWild && A.isWild(S))) S.menu.items.push({ label: '🗺 Quitter le village : voyager vers un autre village', t: 'menu_travel', hint: 'Plusieurs jours de route' });
        return r;
      }
      case 'menu_learn': {
        const r = oldAct(S, a), pc = S.pc;
        if (S.menu && S.menu.items) S.menu.items = S.menu.items.filter((it) => U.techFits(pc, it.arg));
        return r;
      }
    }
    return oldAct(S, a);
  };
  const oldPick = E.pick;
  E.pick = function (S, id) {
    const c = (S.cur || []).find((x) => x.id === id);
    if (c && c.off) { E.sys(S, '⛔ ' + c.off); S.cur = E.choices(S); return; }
    if (c && c.a && c.a.t !== 'hub_cat') S.hubCat = null;
    return oldPick(S, id);
  };
  const oldChoices = E.choices;
  E.choices = function (S) { if (S.mode !== 'free' || S.menu || S.journey) S.hubCat = null; return oldChoices(S); };

  /* ================= 5. COHÉRENCE : on ne progresse que dans ce qui te correspond ================= */
  // Technique « de métier » (médecine, sceaux, poison…) : seulement si le personnage a la discipline correspondante.
  const ART_NEED = { 'Iryô': ['medecin', 'fontaine_vive'], 'Fûinjutsu': ['sceaux', 'eclair_dieu'], 'Kugutsu': ['marionnettiste'], 'Dokujutsu': ['poisons', 'venin_mante'], 'Kanchi': ['sensor'], 'Kenjutsu': ['armes', 'epeiste'], 'Stratégie': ['tactique'] };
  U.techFits = function (pc, id) {
    const t = A.TECH[id]; if (!t) return true;
    if (t.clan && t.clan === pc.clan) return true;
    if (/^porte_/.test(id)) return (pc.specs || []).indexOf('taijutsuka') >= 0;
    if (t.art === 'Genjutsu' && !((pc.specs || []).indexOf('illusions') >= 0 || pc.stats.esprit >= 5)) return false;
    const need = ART_NEED[t.art]; if (!need) return true;
    if (t.spec && (pc.specs || []).indexOf(t.spec) >= 0) return true;
    if (pc.clan === 'uzumaki' && t.art === 'Fûinjutsu') return true;
    return (pc.specs || []).some((s) => need.indexOf(s) >= 0);
  };
  // Voies de progression : plus strictes
  if (PG && PG.TRACKS) {
    const has = (pc, id) => (pc.specs || []).indexOf(id) >= 0;
    const tight = {
      fuin: (S, pc) => has(pc, 'sceaux') || pc.clan === 'uzumaki' || PG.st(pc, 'fuin').st > 0,
      iryo: (S, pc) => has(pc, 'medecin') || has(pc, 'fontaine_vive') || PG.st(pc, 'iryo').st > 0,
      chidori: (S, pc) => (pc.aff || []).indexOf('raiton') >= 0 && pc.rankIdx >= 3 && (pc.stats.vitesse >= 5 || pc.clan === 'hatake') || PG.st(pc, 'chidori').st > 0,
      hachimon: (S, pc) => (has(pc, 'taijutsuka') && pc.rankIdx >= 2 && pc.stats.endurance >= 4) || PG.st(pc, 'hachimon').st > 0,
      rasengan: (S, pc) => (pc.rankIdx >= 3 && pc.stats.controle >= 6 && PG.teachers(S, 'rasengan').length > 0) || pc.clan === 'uzumaki' && pc.rankIdx >= 2 || PG.st(pc, 'rasengan').st > 0,
      fusion: (S, pc) => !!PG.fusOf(pc) && pc.rankIdx >= 4 || PG.st(pc, 'fusion').st > 0
    };
    Object.keys(tight).forEach((k) => { if (PG.TRACKS[k]) PG.TRACKS[k].avail = tight[k]; });
  }
  // Études : un médecin étudie la médecine, etc. — pas de gain forcé dans une discipline que l’on n’a pas.
  U.has = (pc, id) => (pc.specs || []).indexOf(id) >= 0;


  /* ================= 7. BESOINS : fatigue, sommeil, faim (avec de vraies conséquences) ================= */
  const absH = (S) => abs(S) * 24 + S.world.hour;
  U.init = function (S) {
    const f = S.flags; if (!f) return;
    if (f.fed == null) f.fed = absH(S) - 2;
    if (f.wake == null) f.wake = absH(S) - (S.world.hour >= 6 ? Math.min(S.world.hour - 6, 14) : 4);
    if (!S.soc) S.soc = { pts: 0, lvl: 1, last: {}, loan: -999 };
    if (!S.goals) { S.goals = { act: [], done: 0 }; U.fillGoals(S); }
  };
  U.hunger = (S) => { U.init(S); return absH(S) - S.flags.fed; };
  U.awake = (S) => { U.init(S); return absH(S) - S.flags.wake; };
  /** États lisibles par le joueur */
  U.states = function (S) {
    const pc = S.pc, out = [], f = pc.fatigue, hu = U.hunger(S), aw = U.awake(S);
    if (f >= 90) out.push({ k: 'bad', t: '🥵 Au bord de l’évanouissement : dors, maintenant.' });
    else if (f >= 75) out.push({ k: 'bad', t: '😵 Épuisé : plus aucun effort possible avant d’avoir dormi.' });
    else if (f >= 55) out.push({ k: 'warn', t: '😓 Fatigué : tes jets sont pénalisés, repose-toi bientôt.' });
    if (hu >= 24) out.push({ k: 'bad', t: '🍽 Affamé depuis ' + Math.round(hu) + ' h : tes forces fondent.' });
    else if (hu >= 14) out.push({ k: 'bad', t: '🍽 Tu as très faim : plus d’effort avant d’avoir mangé.' });
    else if (hu >= 8) out.push({ k: 'warn', t: '🍽 Tu as faim : pense à manger.' });
    if (aw >= 28) out.push({ k: 'bad', t: '💤 Éveillé depuis ' + Math.round(aw) + ' h : ton corps te lâche.' });
    else if (aw >= 18) out.push({ k: 'warn', t: '💤 Éveillé depuis ' + Math.round(aw) + ' h : il faudrait dormir.' });
    if ((pc.stress || 0) >= 80) out.push({ k: 'warn', t: '😰 Stress extrême : ton calme t’échappe.' });
    return out;
  };
  const oldAdv = E.advance;
  E.advance = function (S, hours) {
    const d0 = abs(S); U.init(S);
    const r = oldAdv(S, hours); const d1 = abs(S), pc = S.pc;
    if (S.flags._adv) return r;
    S.flags._adv = 1;
    try {
      if (S.flags.fear > 0 && d1 > d0) S.flags.fear = Math.max(0, S.flags.fear - (d1 - d0) * 0.7);
      const hrs = Math.max(0, hours || 0), aw = U.awake(S), hu = U.hunger(S);
      let extraF = 0, extraS = 0, dmg = 0;
      if (aw > 16) extraF += hrs * (aw > 28 ? 3 : 1.4);
      const hr = S.world.hour; if ((hr >= 23 || hr < 5) && hrs > 0) { extraF += hrs * 1.0; extraS += hrs * 0.6; }
      if (hu > 8) extraF += hrs * (hu > 14 ? 2 : 0.8);
      if (hu > 14) extraS += hrs * 0.8;
      if (hu > 24) dmg += hrs * 2;
      if (extraF) pc.fatigue = cl(pc.fatigue + extraF, 0, 100);
      if (extraS) pc.stress = cl((pc.stress || 0) + extraS, 0, 100);
      if (dmg) pc.hp = Math.max(1, pc.hp - Math.round(dmg));
      // les jours passent : obligations, solde
      for (let d = d0 + 1; d <= d1 && d - d0 <= 40; d++) U.newDay(S, d);
      if (pc.fatigue >= 98 && S.mode === 'free' && !S.dead) U.collapse(S);
    } finally { S.flags._adv = 0; }
    return r;
  };
  U.collapse = function (S) {
    const pc = S.pc, home = P && P.isHome ? P.isHome(S) : false, safe = home || E.here(S).type === 'maison';
    const out = [A.say('Les jambes de <nom> cédèrent sans prévenir. Le sol monta à sa rencontre, et tout devint gris, puis noir.', A.ctx(S))];
    S.flags._adv = 0; oldAdv(S, 9); S.flags._adv = 1;
    pc.fatigue = 40; S.flags.wake = absH(S); pc.chakra = Math.round(pc.chakraMax * 0.6);
    if (safe) out.push('On te trouva à même le sol, on te porta jusqu’à ton lit. Tu dormis neuf heures d’un trait, et tu en avais besoin.');
    else {
      const loss = Math.min(pc.ryo, Math.round(pc.ryo * 0.25)), hit = Math.round(pc.hpMax * 0.2);
      pc.ryo -= loss; pc.hp = Math.max(1, pc.hp - hit); pc.stress = cl((pc.stress || 0) + 12, 0, 100);
      out.push('Tu te réveillas, froid, au même endroit, des heures plus tard. Ta bourse était plus légère (−' + loss + ' ryō), tes côtes meurtries (−' + hit + ' PV). On n’impose pas impunément à son corps ce qu’il refuse.');
    }
    E.narr(S, out); E.sys(S, '⚠ Évanouissement : 9 h perdues. Dors avant d’en arriver là.');
  };
  // manger remet la faim à zéro ; dormir remet le compteur d’éveil à zéro
  const oldEat = P.eat;
  P.eat = function (S) { U.init(S); const k = S.flags.fed; const r = oldEat.apply(this, arguments); const w = P.meal(S); if (w && S.flags['eat_' + abs(S) + '_' + w]) S.flags.fed = absH(S); return r; };
  const oldUse = E.useItem;
  E.useItem = function (S, id) { U.init(S); const it = A.ITEMS[id], n0 = S.pc.inv[id] || 0; const r = oldUse.apply(this, arguments); if (it && it.type === 'repas' && (S.pc.inv[id] || 0) < n0) S.flags.fed = Math.max(S.flags.fed, absH(S) - (it.big ? 0 : 2)); return r; };
  const oldRest = E.rest;
  E.rest = function (S, hours) {
    U.init(S); const safe = (P && P.isHome(S)) || E.here(S).type === 'maison';
    const r = oldRest.apply(this, arguments);
    if (hours >= 5) { S.flags.wake = absH(S); S.pc.fatigue = Math.min(S.pc.fatigue, safe ? 10 : 28); }
    else S.flags.wake = Math.max(S.flags.wake, absH(S) - 10);
    return r;
  };

  /* ================= 8. LIEUX : on ne fait pas tout depuis sa chambre ================= */
  const TYPE_OK = {
    menu_train: ['terrain', 'academie', 'clan'], spar: ['terrain', 'academie', 'clan'], academy: ['academie'], archives: ['archive'],
    menu_shop: ['marche', 'port'], work: ['marche', 'port', 'clan'], gossip: ['marche', 'port', 'pouvoir', 'temple'],
    menu_missions: ['pouvoir'], audience: ['pouvoir'], explore: ['marche', 'port', 'lisiere', 'portes', 'temple', 'terrain', 'archive', 'academie', 'pouvoir', 'sauvage'],
    pray: ['temple'], menu_pol: ['pouvoir'], w_hunt: ['sauvage', 'lisiere']
  };
  const EFFORT = ['menu_train', 'spar', 'academy', 'work', 'explore', 'menu_missions', 'w_hunt', 'u_hometrain', 'study', 'archives'];
  U.gate = function (S, Lh) {
    const pc = S.pc, home = P && P.isHome ? P.isHome(S) : false, type = E.here(S).type, f = pc.fatigue, hu = U.hunger(S), out = [];
    Lh.forEach((c) => {
      const t = c.a && c.a.t, ok = TYPE_OK[t];
      if (ok && !(home ? false : ok.indexOf(type) >= 0)) { if (home || type !== 'sauvage') return; }
      if (EFFORT.indexOf(t) >= 0) {
        if (f >= 75) c.off = 'Tu es épuisé. Dors d’abord (ou mange, si tu as faim).';
        else if (hu >= 14) c.off = 'Tu as trop faim pour fournir un effort. Mange d’abord.';
        else if ((pc.stress || 0) >= 95) c.off = 'Tu es au bord de la crise de nerfs. Calme-toi d’abord (Esprit).';
        if (c.off) c.hint = c.off;
        else if (f >= 55 && !/fatigu/.test(c.hint || '')) c.hint = (c.hint ? c.hint + ' · ' : '') + '⚠ fatigué : rendement réduit';
      }
      if (t === 'family' && S.flags['fam_' + S.world.year + '_' + S.world.day]) c.off = 'Tu as déjà passé du temps avec les tiens aujourd’hui. Reviens demain.';
      out.push(c);
    });
    // à la maison : exercices légers dans la cour (le vrai entraînement se fait au terrain)
    if (home) {
      const c = ch('u_hometrain', '🤸 Exercices légers dans la cour', 'u_hometrain', null, '1 h · progrès lents ; le vrai entraînement se fait au terrain');
      if (f >= 75) { c.off = 'Tu es épuisé. Dors d’abord.'; c.hint = c.off; } else if (hu >= 14) { c.off = 'Tu as trop faim. Mange d’abord.'; c.hint = c.off; }
      out.push(c);
    }
    return out;
  };
  U.homeTrain = function (S) {
    const pc = S.pc, k = 'ht_' + abs(S); S.flags[k] = (S.flags[k] || 0) + 1;
    E.advance(S, 1); pc.fatigue = cl(pc.fatigue + 5, 0, 100);
    const st = A.pick(['force', 'vitesse', 'endurance', 'controle']).toString();
    const gain = S.flags[k] <= 2 ? 3 : 0; pc.trainProg = pc.trainProg || {}; pc.trainProg[st] = (pc.trainProg[st] || 0) + gain;
    E.gainXp(S, S.flags[k] <= 2 ? 1 : 0);
    E.narr(S, [A.say('<nom> répéta ses gestes dans la cour, jusqu’à ce que les muscles brûlent. ' + (gain ? 'Ce n’était pas grand-chose, mais c’était un début.' : 'Au bout de la troisième série, il n’y avait plus rien à tirer de ce sol trop petit : il fallait un vrai terrain.'), A.ctx(S))]);
  };

  /* ================= 9. SOCIAL : capital social, niveaux, faveurs ================= */
  U.LV = [[0, 'Inconnu', 'Personne ne sait qui tu es.'], [8, 'Visage familier', 'Les gens de ton quartier te saluent.'], [25, 'Connu', 'Les PNJ te reconnaissent. Les marchands t’accordent quelques ryō de remise.'],
    [55, 'Respecté', 'On t’invite et on t’écoute. Remise de 5 % chez les marchands.'], [100, 'Estimé', 'Tu peux demander des faveurs à tes amis. Remise de 10 %.'], [170, 'Notable', 'Ton nom pèse dans les conseils.'], [270, 'Figure du village', 'On parle de toi dans les villages voisins.'], [400, 'Légende', 'Ton nom est devenu une histoire.']];
  U.lvl = (S) => { let l = 0; U.LV.forEach((x, i) => { if (S.soc.pts >= x[0]) l = i; }); return l; };
  U.socGain = function (S, n, pts, why) {
    U.init(S); const l0 = U.lvl(S); S.soc.pts += pts; const l1 = U.lvl(S);
    if (l1 > l0) { E.sys(S, '🌟 Niveau social : ' + U.LV[l1][1] + ' — ' + U.LV[l1][2]); S.soc.lvl = l1; }
  };
  U.socBars = function (S) {
    U.init(S);
    const pc = S.pc, all = Object.values(S.npcs).filter((n) => n.alive !== false && n.met > 0 && !n.isPC);
    const avg = (a) => a.length ? Math.round(a.reduce((s, n) => s + n.disp, 0) / a.length) : 0;
    const fam = all.filter((n) => n.fixed === 'family'), clan = pc.clan !== 'aucun' ? all.filter((n) => n.clan === pc.clan && n.fixed !== 'family') : [];
    const vil = all.filter((n) => n.village === pc.village && n.fixed !== 'family');
    const friends = all.filter((n) => n.disp >= 40), foes = all.filter((n) => n.disp <= -30);
    const l = U.lvl(S), nx = U.LV[l + 1], cur = U.LV[l];
    return {
      lvl: l, name: cur[1], desc: cur[2], pts: S.soc.pts, next: nx ? nx[0] : null, nextName: nx ? nx[1] : null, base: cur[0],
      groups: [
        { n: 'Famille', v: avg(fam), c: fam.length, tip: 'Passe du temps avec les tiens chaque jour.' },
        { n: 'Clan', v: avg(clan), c: clan.length, tip: pc.clan === 'aucun' ? 'Tu n’as pas de clan.' : 'Rends-toi dans le quartier du clan.' },
        { n: 'Village', v: avg(vil), c: vil.length, tip: 'Parle, aide, tiens parole.' }
      ], friends: friends.length, foes: foes.length, fear: Math.round(S.flags.fear || 0),
      top: all.slice().sort((a, b) => b.disp - a.disp).slice(0, 5).map((n) => ({ n: n.full || n.nom, d: n.disp, t: N.tier(n) })),
      worst: foes.slice().sort((a, b) => a.disp - b.disp).slice(0, 3).map((n) => ({ n: n.full || n.nom, d: n.disp, t: N.tier(n) }))
    };
  };
  // les marchands sont plus aimables avec ceux qu’on connaît
  const oldPrice2 = E.price;
  E.price = function (S, id) { const p = oldPrice2(S, id); U.init(S); const l = U.lvl(S); return Math.round(p * (l >= 4 ? 0.9 : l >= 3 ? 0.95 : 1)); };
  // faveur : demander un coup de main à un ami
  U.favor = function (S) {
    U.init(S); const l = U.lvl(S), pc = S.pc;
    if (l < 4) return E.sys(S, 'Il faut être au moins « Estimé » pour demander une faveur.');
    if (abs(S) - S.soc.loan < 30) return E.sys(S, 'Tu as déjà demandé une faveur ce mois-ci.');
    const fr = Object.values(S.npcs).filter((n) => n.alive !== false && n.met > 0 && n.disp >= 40 && !n.isPC);
    if (!fr.length) return E.sys(S, 'Tu n’as pas assez d’amis pour oser demander.');
    const n = A.pick(fr), sum = 60 + l * 40; S.soc.loan = abs(S);
    pc.ryo += sum; n.disp = cl(n.disp - 3, -100, 100); E.advance(S, 1);
    E.narr(S, [A.say('<npc.nom> n’hésita pas longtemps : « Pour toi, oui. » Il glissa quelques pièces dans la main de <nom> (+' + sum + ' ryō). Une dette d’amitié, de celles qu’on n’oublie pas.', A.ctx(S, { npc: n }))]);
  };
  // dialogues : plus de spam, du temps qui passe, des gains qui comptent
  const oldAct0 = E.act;
  E.act = function (S, a) {
    if (a && S.mode === 'dialogue' && S.scene.talk && S.npcs[S.scene.talk] && ['d_leave', 'leave', 'back', 'hub_cat'].indexOf(a.t) < 0) {
      U.init(S);
      const n = S.npcs[S.scene.talk], d = abs(S), d0 = n.disp, h0 = S.world.hour;
      const ia = n.ia && n.ia.d === d ? n.ia : (n.ia = { d, c: 0 }); ia.c++;
      const first = !(n.sg === d);
      const r = oldAct0(S, a);
      if (S.world.hour === h0 && abs(S) === d) E.advance(S, 0.15);
      if (ia.c > 4 && n.disp > d0) { n.disp = d0; if (ia.c === 5) E.narr(S, [A.say('<npc.nom> commence à s’impatienter. « On a déjà beaucoup parlé aujourd’hui. »', A.ctx(S, { npc: n }))]); }
      if (ia.c > 8) { n.disp = cl(n.disp - 2, -100, 100); if (ia.c === 9) E.narr(S, [A.say('<npc.nom> soupira : « Tu m’épuises. Laisse-moi un peu de répit. »', A.ctx(S, { npc: n }))]); }
      if (first && n.disp >= d0 && n.fixed !== 'kage') { n.sg = d; U.socGain(S, n, N.isKnown(n) && n.disp >= 20 ? 1 : 2, 'talk'); }
      return r;
    }
    switch (a && a.t) {
      case 'u_hometrain': return U.homeTrain(S);
      case 'u_ignore': { const d = S.scene.drama; if (d) S.flags['dr_ign_' + abs(S) + d.a] = 1; S.scene.drama = null; E.advance(S, 0.1); return E.narr(S, ['Tu passas ton chemin. Ce n’était pas ton affaire.']); }
      case 'u_favor': return U.favor(S);
    }
    return oldAct0(S, a);
  };
  // le temps en famille fait vraiment quelque chose
  const oldFam = A.STORY && A.STORY.family;
  if (oldFam) A.STORY.family = function (S) {
    U.init(S); const key = 'fam_' + S.world.year + '_' + S.world.day, fresh = !S.flags[key], pc = S.pc;
    const r = oldFam.apply(this, arguments);
    if (fresh && S.flags[key]) {
      const ids = (S.cast.family || []).filter((i) => S.npcs[i] && S.npcs[i].alive !== false);
      ids.forEach((i) => { const n = S.npcs[i]; if (S.scene.npcs.indexOf(i) >= 0) n.disp = cl(n.disp + 3, -100, 100); });
      U.socGain(S, null, 2, 'famille');
      const roll = A.int(1, 6), pa = ids.map((i) => S.npcs[i]).find((n) => n.rel === 'père'), ma = ids.map((i) => S.npcs[i]).find((n) => n.rel === 'mère');
      pc.trainProg = pc.trainProg || {};
      if (roll === 1 && pa) { pc.trainProg.force = (pc.trainProg.force || 0) + 6; E.narr(S, ['Ton père te corrigea deux gestes dans la cour. (progrès en force)']); }
      else if (roll === 2 && ma) { pc.fatigue = cl(pc.fatigue - 6, 0, 100); E.narr(S, ['Ta mère te força à manger encore un peu, et à dormir tôt. (fatigue −6)']); }
      else if (roll === 3 && pc.ryo < 400) { pc.ryo += 20; E.narr(S, ['On glissa dans ta poche quelques pièces, sans en parler. (+20 ryō)']); }
      else if (roll === 4) { E.gainXp(S, 2); E.narr(S, ['On te raconta une histoire de la famille que tu ne connaissais pas. (+2 XP)']); }
    }
    return r;
  };

  /* ================= 10. QUOTIDIEN : cours, solde, service ================= */
  U.SOLDE = [0, 60, 160, 380, 700, 1200, 2000, 3500];
  U.newDay = function (S, day) {
    const pc = S.pc, f = S.flags, dow = day % 7;
    // cours de l'Académie (lundi-vendredi) pour les élèves
    if (pc.rankIdx === 0 && dow < 5 && pc.age < 14) {
      const k = 'att_' + (day - 1);
      if (!f[k] && day - 1 > (f.startDay || 0)) {
        f.truant = (f.truant || 0) + 1;
        pc.stress = cl((pc.stress || 0) + 3, 0, 100);
        const ins = Object.values(S.npcs).find((n) => n.role === 'instructeur' && n.village === pc.village && n.alive !== false);
        if (ins) ins.disp = cl(ins.disp - 3, -100, 100);
        (S.cast.family || []).forEach((i) => { const n = S.npcs[i]; if (n && n.disp != null && n.rel !== 'serviteur') n.disp = cl(n.disp - 1, -100, 100); });
        if (f.truant % 3 === 0) E.sys(S, '📓 Trois absences : l’Académie a écrit à ta famille. Les tiens t’en veulent un peu.');
        else E.sys(S, '📓 Tu as manqué les cours. Ton instructeur l’a noté.');
      }
    }
    // service des shinobi
    if ((S.stats.missions || 0) > (f.misSeen || 0)) { f.misSeen = S.stats.missions; f.lastMis = day; }
    if (pc.rankIdx >= 1 && day - (f.lastMis == null ? (f.lastMis = day) : f.lastMis) > 20 && day % 10 === 0) { E.sys(S, '📜 Le bureau des missions s’étonne de ne plus te voir. Ton dossier prend la poussière.'); pc.rep = pc.rep || {}; pc.rep[pc.village] = (pc.rep[pc.village] || 0) - 1; }
    // solde et dépenses, tous les 30 jours
    if (day % 30 === 1) {
      const served = day - (f.lastMis || 0) <= 30, base = U.SOLDE[Math.min(pc.rankIdx, U.SOLDE.length - 1)];
      let inc = pc.rankIdx === 0 ? 15 : Math.round(base * (served ? 1 : 0.35)), exp = pc.rankIdx === 0 ? 0 : 30 + pc.rankIdx * 12;
      pc.ryo += inc - exp;
      if (pc.ryo < 0) { pc.ryo = 0; pc.stress = cl((pc.stress || 0) + 8, 0, 100); E.sys(S, '💸 Fin de mois : tu ne peux pas payer tout ce que tu dois. Le stress monte.'); }
      else E.sys(S, '💰 Fin de mois : ' + (pc.rankIdx === 0 ? 'argent de poche +' + inc : 'solde +' + inc + (served ? '' : ' (réduite : aucune mission récente)') + ', dépenses −' + exp) + ' ryō.');
    }
    // fêtes
    const FEST = { 30: 'Fête des cerisiers', 120: 'Fête des lanternes', 210: 'Fête des moissons', 330: 'Veillée de l’An' };
    if (FEST[day % 360 || 360]) { f.fest = { d: day, n: FEST[day % 360 || 360] }; E.sys(S, '🏮 Aujourd’hui : ' + f.fest.n + '. Rendez-vous au marché ce soir.'); }
    U.checkGoals(S);
  };
  const oldAfter2 = E.afterAction;
  E.afterAction = function (S) { const r = oldAfter2.apply(this, arguments); if (S.mode === 'free') { U.init(S); if (E.here(S).type === 'academie' && E.lastAct === 'academy') S.flags['att_' + abs(S)] = 1; U.checkGoals(S); } return r; };
  const oldActA = E.act;
  E.act = function (S, a) {
    if (a && a.t === 'academy') { U.init(S); S.flags['att_' + abs(S)] = 1; if (!S.flags.startDay) S.flags.startDay = abs(S) - 1; }
    if (a && a.t === 'festival') return U.festival(S);
    return oldActA(S, a);
  };
  U.festival = function (S) {
    const f = S.flags.fest, pc = S.pc; if (!f || f.d !== abs(S)) return E.sys(S, 'Il n’y a pas de fête aujourd’hui.');
    if (f.done) return E.sys(S, 'Tu as déjà profité de la fête.');
    if (pc.ryo < 20) return E.sys(S, 'Il faut au moins 20 ryō pour profiter de la fête.');
    f.done = 1; pc.ryo -= 20; E.advance(S, 3); pc.fatigue = cl(pc.fatigue + 3, 0, 100); pc.stress = cl((pc.stress || 0) - 14, 0, 100);
    const around = (S.scene.npcs || []).map((i) => S.npcs[i]).filter(Boolean);
    around.forEach((n) => { n.disp = cl(n.disp + 4, -100, 100); n.met = Math.max(n.met || 0, 1); });
    (S.cast.family || []).forEach((i) => { const n = S.npcs[i]; if (n) n.disp = cl(n.disp + 3, -100, 100); });
    U.socGain(S, null, 4, 'fête'); E.gainXp(S, 2);
    E.narr(S, [A.say('<nom> se mêla à la foule : lanternes, odeurs de friture, rires. Pour une fois, personne ne lui demandait rien d’autre que d’être là. (−20 ryō, stress −14, opinion des gens présents +4)', A.ctx(S))]);
  };

  /* ================= 11. OBJECTIFS ================= */
  const GR = () => A.GRADES;
  const st = (S) => S.pc.stats;
  const clanKnown = (S) => Object.values(S.npcs).filter((n) => n.clan === S.pc.clan && n.met > 0 && n.fixed !== 'family' && n.alive !== false).length;
  const friendsN = (S) => Object.values(S.npcs).filter((n) => n.met > 0 && n.disp >= 40 && n.alive !== false && !n.isPC).length;
  const famAvg = (S) => { const a = (S.cast.family || []).map((i) => S.npcs[i]).filter((n) => n && n.alive !== false); return a.length ? a.reduce((s, n) => s + n.disp, 0) / a.length : 0; };
  U.GOALS = [
    { id: 'rank', can: (S) => S.pc.rankIdx < GR().length - 1, text: (S, g) => 'Gagner assez d’expérience pour viser le grade de ' + ((GR()[g.r + 1] || GR()[g.r]).nom), init: (S) => ({ r: S.pc.rankIdx }), prog: (S, g) => { const a = GR()[S.pc.rankIdx], b = GR()[S.pc.rankIdx + 1]; return S.pc.rankIdx > g.r || !b ? [1, 1] : [Math.max(0, S.pc.xp - a.xp), Math.max(1, b.xp - a.xp)]; }, rew: { xp: 10, ryo: 150 } },
    { id: 'friends', can: () => true, text: (S, g) => 'Compter ' + g.t + ' amis (relation ≥ 40)', init: (S) => ({ t: friendsN(S) + 2 }), prog: (S, g) => [friendsN(S), g.t], rew: { xp: 6, ryo: 80, soc: 4 } },
    { id: 'family', can: (S) => (S.cast.family || []).length > 0 && famAvg(S) < 75, text: () => 'Resserrer les liens avec ta famille (moyenne ≥ 70)', init: () => ({}), prog: (S) => [Math.max(0, Math.round(famAvg(S))), 70], rew: { xp: 5, ryo: 60, soc: 3 } },
    { id: 'clan', can: (S) => S.pc.clan !== 'aucun' && clanKnown(S) < 6, text: (S, g) => 'Faire la connaissance de ' + g.t + ' membres de ton clan', init: (S) => ({ t: Math.min(8, clanKnown(S) + 3) }), prog: (S, g) => [clanKnown(S), g.t], rew: { xp: 6, ryo: 60, soc: 3 } },
    { id: 'tech', can: () => true, text: (S, g) => 'Apprendre 2 nouvelles techniques', init: (S) => ({ t: Object.keys(S.pc.tech).length + 2 }), prog: (S, g) => [Object.keys(S.pc.tech).length, g.t], rew: { xp: 8, ryo: 100 } },
    { id: 'stat', can: () => true, text: (S, g) => 'Porter ' + A.STAT_NAME[g.s] + ' à ' + g.t, init: (S) => { const k = A.pick(Object.keys(S.pc.stats)); return { s: k, t: S.pc.stats[k] + 1 }; }, prog: (S, g) => [S.pc.stats[g.s], g.t], rew: { xp: 8, ryo: 100 } },
    { id: 'missions', can: (S) => S.pc.rankIdx >= 1, text: (S, g) => 'Accomplir 3 missions', init: (S) => ({ t: (S.stats.missions || 0) + 3 }), prog: (S, g) => [S.stats.missions || 0, g.t], rew: { xp: 10, ryo: 200, soc: 3 } },
    { id: 'sync', can: (S) => !!S.pc.jin && sync(S.pc) < 90, text: (S, g) => 'Atteindre un accord de ' + g.t + ' avec ' + bn(S.pc), init: (S) => ({ t: Math.min(100, sync(S.pc) + 15) }), prog: (S, g) => [sync(S.pc), g.t], rew: { xp: 10, ryo: 0 } },
    { id: 'calm', can: (S) => (S.flags.fear || 0) > 15, text: () => 'Faire retomber la peur du village sous 10', init: () => ({}), prog: (S) => [Math.max(0, 100 - Math.round(S.flags.fear || 0)), 90], rew: { xp: 8, ryo: 0, soc: 6 } },
    { id: 'soc', can: (S) => U.lvl(S) < U.LV.length - 1, text: (S, g) => 'Atteindre le niveau social « ' + U.LV[g.l][1] + ' »', init: (S) => ({ l: U.lvl(S) + 1 }), prog: (S, g) => [S.soc.pts, U.LV[g.l][0]], rew: { xp: 8, ryo: 100 } },
    { id: 'ryo', can: () => true, text: (S, g) => 'Mettre de côté ' + g.t + ' ryō', init: (S) => ({ t: S.pc.ryo + 250 }), prog: (S, g) => [S.pc.ryo, g.t], rew: { xp: 5, ryo: 0, soc: 1 } }
  ];
  U.fillGoals = function (S) {
    const g = S.goals; let guard = 0;
    while (g.act.length < 3 && guard++ < 30) {
      const d = A.pick(U.GOALS); if (g.act.some((x) => x.id === d.id) || !d.can(S)) continue;
      g.act.push(Object.assign({ id: d.id }, d.init(S)));
    }
  };
  U.goalInfo = function (S) { U.init(S); return S.goals.act.map((g) => { const d = U.GOALS.find((x) => x.id === g.id); const p = d.prog(S, g); return { id: g.id, text: d.text(S, g), cur: Math.min(p[0], p[1]), max: p[1], done: p[0] >= p[1], rew: d.rew }; }); };
  U.checkGoals = function (S) { try { U.checkGoals0(S); } catch (e) { if (S.goals) S.goals.act = []; try { U.fillGoals(S); } catch (e2) { /* rien */ } } };
  U.checkGoals0 = function (S) {
    if (!S.goals) return; const g = S.goals;
    g.act = g.act.filter((x) => U.GOALS.find((d) => d.id === x.id));
    g.act.slice().forEach((x) => {
      const d = U.GOALS.find((y) => y.id === x.id); const p = d.prog(S, x);
      if (p[0] >= p[1]) {
        g.act.splice(g.act.indexOf(x), 1); g.done++;
        const r = d.rew, pc = S.pc; pc.ryo += r.ryo || 0; if (r.xp) E.gainXp(S, r.xp); if (r.soc) U.socGain(S, null, r.soc, 'objectif');
        E.sys(S, '🎯 Objectif accompli : ' + d.text(S, x) + (r.xp || r.ryo ? ' (+' + (r.xp || 0) + ' XP' + (r.ryo ? ', +' + r.ryo + ' ryō' : '') + ')' : ''));
      }
    });
    U.fillGoals(S);
  };

  /* ================= 12. SITUATIONS : un événement = seulement des options sur cet événement ================= */
  U.focus = function (S, Lh) {
    const dr = Lh.filter((c) => /^dr_/.test(c.id));
    if (!dr.length) return null;
    return dr.concat([ch('u_ignore', '🚶 Ne pas s’en mêler', 'u_ignore', null, 'Passer son chemin')]);
  };
  U.banner = function (S) {
    U.init(S); const out = U.states(S).map((s) => ({ k: s.k, t: s.t })), pc = S.pc, dow = abs(S) % 7, hr = S.world.hour;
    if (pc.rankIdx === 0 && pc.age < 14) { if (dow < 5) out.push({ k: S.flags['att_' + abs(S)] ? 'ok' : 'info', t: S.flags['att_' + abs(S)] ? '✅ Cours suivis aujourd’hui.' : '🔔 Cours à l’Académie de 8 h à 12 h' + (hr >= 12 ? ' — trop tard pour aujourd’hui' : '') }); else out.push({ k: 'info', t: '🌿 Jour de repos : pas de cours.' }); }
    if (S.flags.fest && S.flags.fest.d === abs(S) && !S.flags.fest.done) out.push({ k: 'info', t: '🏮 ' + S.flags.fest.n + ' ce soir au marché.' });
    const g = U.goalInfo(S)[0]; if (g) out.push({ k: 'goal', t: '🎯 ' + g.text + ' (' + Math.floor(g.cur) + '/' + Math.floor(g.max) + ')' });
    return out;
  };

  /* ================= 13. LOGIQUE : on connaît les siens ================= */
  const oldPop3 = E.populate;
  E.populate = function (S) {
    const r = oldPop3.apply(this, arguments);
    const pc = S.pc, home = P && P.isHome ? P.isHome(S) : false, type = E.here(S).type, ids = S.scene.npcs || [];
    ids.slice().forEach((i) => {
      const n = S.npcs[i]; if (!n) return;
      const kin = n.fixed === 'family' || (pc.clan !== 'aucun' && n.clan === pc.clan && (n.village === pc.village || !n.village));
      const mates = type === 'academie' && pc.rankIdx === 0 && n.role === 'eleve' && Math.abs((n.age || 0) - pc.age) <= 2;
      const staff = type === 'academie' && n.role === 'instructeur' && n.village === pc.village;
      if (home && n.eph && !n.fixed && !n.resident && !(n.met > 0) && !kin) { ids.splice(ids.indexOf(i), 1); delete S.npcs[i]; return; } // pas d’inconnu chez soi
      if (kin || mates || staff || (home && n.resident)) { n.known = 1; n.met = Math.max(n.met || 0, 1); }
    });
    return r;
  };

  /* ================= 6. FICHE : accord et crainte ================= */
  U.sheetRows = function (S) {
    const pc = S.pc, rows = [];
    if (pc.jin) rows.push(['Accord avec la bête', sync(pc) + ' / 100']);
    if ((S.flags.fear || 0) > 3) rows.push(['Crainte du village', Math.round(S.flags.fear) + ' / 100']);
    if (S.flags.rampages) rows.push(['Pertes de contrôle', S.flags.rampages]);
    return rows;
  };
})();
