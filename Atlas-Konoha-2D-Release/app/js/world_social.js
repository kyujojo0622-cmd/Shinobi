/* Atlas GM FR — Vie sociale : équipe et sensei, élèves, amitiés, amours (adultes), mariage ; statut (rōnin, renégat, Aube Noire) ; voie du Kage. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, M = A.M, B = A.bank, Wd = EV.W, W = A.W, V = (id) => A.VILLAGES[id];
  const say = (S, t, x) => A.say(t, A.ctx(S, x));
  const placeOfType = (v, ...ts) => (A.placesOf(v).find((p) => ts.indexOf(p.type) >= 0) || A.placesOf(v)[0]).id;
  const alive = (S, id) => S.npcs[id] && S.npcs[id].alive !== false;

  /* ================= ÉQUIPE ================= */
  W.formTeam = function (S) {
    const w = W.ensure(S), pc = S.pc; if (w.team || pc.rankIdx < 2) return;
    const v = pc.village, mk = (o) => E.genNpc(S, Object.assign({ village: v, lvl: pc.rankIdx >= 5 ? 5 : 2 }, o));
    const sensei = mk({ role: 'ninja', age: A.int(30, 46), lvl: 6, disp: 15, home: v + '.' + placeOfType(v, 'pouvoir'), fixed: 'sensei', traits: A.shuffle(['discipliné', 'prudent', 'blagueur', 'taciturne', 'fier']).slice(0, 2) });
    sensei.rel = 'sensei';
    const ms = [0, 1].map((i) => { const n = mk({ role: 'ninja', age: A.clamp(pc.age + A.int(-1, 2), 11, 60), disp: 20, home: v + '.' + placeOfType(v, 'terrain', 'academie'), fixed: 'team' }); n.rel = n.sex === 'f' ? 'coéquipière' : 'coéquipier'; return n; });
    w.team = { sensei: sensei.id, m: ms.map((n) => n.id), bond: 10 };
    E.narr(S, [say(S, 'Le jour de l’affectation, on convoqua <nom> dans une salle étroite. Deux visages, un ninja plus âgé, un papier : **' + sensei.full + '** serait le sensei, **' + ms[0].full + '** et **' + ms[1].full + '** les coéquipiers. « Vous allez apprendre à vous supporter, » dit le sensei. « C’est la moitié du métier. »')]);
    E.note(S, 'Équipe formée : ' + sensei.full + ', ' + ms[0].full + ', ' + ms[1].full + '.');
  };
  const teamIds = (S) => { const t = S.w && S.w.team; return t ? [t.sensei].concat(t.m).filter((i) => alive(S, i)) : []; };
  W.teamMenu = function (S) {
    const w = W.ensure(S);
    if (!w.team) { S.menu = { title: 'Équipe', items: [{ label: '👥 Constituer une équipe (' + (S.pc.rankIdx >= 2 ? 'sensei + 2 coéquipiers' : 'Genin requis') + ')', t: 'w_team_form', hint: S.pc.rankIdx >= 2 ? 'Affectation du village' : '🔒 Grade insuffisant' }] }; return; }
    const items = teamIds(S).map((id) => ({ label: '💬 Parler à ' + S.npcs[id].full + ' (' + (S.npcs[id].rel || S.npcs[id].role) + ')', t: 'w_talk', arg: id }));
    items.push({ label: '🍜 Dîner d’équipe', t: 'w_team_act', arg: 'dine', hint: 'Lien d’équipe, moins de stress' });
    items.push({ label: '🥋 Entraînement d’équipe', t: 'w_team_act', arg: 'train', hint: 'XP et progression' });
    items.push({ label: '🎭 Passer du temps ensemble', t: 'w_team_act', arg: 'event', hint: 'Une scène de vie d’équipe' });
    items.push({ label: '📜 Mission d’équipe', t: 'w_team_act', arg: 'mission', hint: 'Mieux payée, plus sûre' });
    S.menu = { title: 'Mon équipe — lien ' + Math.round(w.team.bond) + '/100', items };
  };
  W.teamAct = function (S, kind) {
    const w = W.ensure(S), pc = S.pc, T = w.team; if (!T) return;
    const ids = teamIds(S), n = S.npcs[A.pick(ids)];
    if (kind === 'dine') {
      const k = 'dine_' + S.world.year + '_' + S.world.day; if (S.flags[k]) { E.narr(S, ['Vous avez déjà dîné ensemble aujourd’hui. Même le meilleur ramen ne se mange pas deux fois de suite.']); return; } S.flags[k] = 1;
      E.advance(S, 2); pc.ryo = Math.max(0, pc.ryo - 25); T.bond = Math.min(100, T.bond + 4); ids.forEach((i) => (S.npcs[i].disp = A.clamp(S.npcs[i].disp + 3, -100, 100))); E.applyFx(S, { stress: -8, fat: -6 });
      E.narr(S, [say(S, A.pick(['Ils s’entassèrent tous les quatre autour d’une table trop petite. Il y eut des disputes sur l’addition, des histoires d’école, un fou rire qui monta de nulle part.', 'Le restaurant sentait la friture et la fumée. On parla de mission, puis, très vite, d’autre chose : de rêves, de peurs, de famille. Personne ne voulait partir le premier.', 'Au dessert, <npc.nom> raconta une anecdote ridicule sur un ancien échec de mission. <nom> rit plus que de raison.']), { npc: n })]); return;
    }
    if (kind === 'train') {
      E.advance(S, 3); const stat = A.pick(A.STAT_IDS), r = E.rollCheck(S, stat, 10); T.bond = Math.min(100, T.bond + 3); E.gainXp(S, 6 + (r.ok ? 4 : 0)); pc.fatigue = A.clamp(pc.fatigue + 10, 0, 100);
      E.narr(S, [say(S, 'Le sensei enchaîna les exercices à quatre : coordination, relais, attaques croisées. ' + (r.ok ? 'À la fin, la synchronisation entre <nom> et ses coéquipiers avait fait un petit pas en avant.' : 'Ce fut brouillon, mais le sensei nota les erreurs sans hausser la voix.'))]);
      if (T.bond >= 30 && A.chance(0.18)) { E.narr(S, [say(S, 'Avant de rentrer, le sensei sortit un rouleau de sa poche. « C’est une vieille technique. Je ne la montre qu’à ceux qui ont gagné ma confiance. »', { npc: S.npcs[T.sensei] })]); W.scroll(S); }
      return;
    }
    if (kind === 'event') { E.advance(S, 2); T.bond = Math.min(100, T.bond + 2); if (!EV.draw(S, 'team')) E.narr(S, ['Un moment calme, sans histoire, juste des gens qui se connaissent.']); return; }
    if (kind === 'mission') {
      if (S.mission) { E.sys(S, 'Tu as déjà une mission en cours.'); return; }
      const rk = pc.rankIdx <= 3 ? ['D', 'C'] : pc.rankIdx <= 5 ? ['C', 'B'] : ['B', 'A'];
      const list = rk.map((r) => { const o = M.makeOffer(S, r); o.team = 1; o.ryo = Math.round(o.ryo * 1.15); o.nom = o.nom + ' (équipe)'; return o; });
      S.offers = { day: S.world.day, v: S.loc.village, list };
      E.narr(S, [say(S, 'Le sensei prit deux dossiers sur le bureau, les posa devant l’équipe. « Au choix. Mais ensemble. »')]);
      S.menu = { title: 'Missions d’équipe', items: list.map((o, i) => ({ label: o.nom + ' [rang ' + o.r + '] — ' + o.obj, t: 'accept', arg: i, hint: o.ryo + ' ryō · ' + o.xp + ' XP' })) };
    }
  };
  const oldFinish = M.finish;
  M.finish = function (S) {
    const team = S.mission && S.mission.o && S.mission.o.team, o = S.mission && S.mission.o, T = S.w && S.w.team;
    oldFinish(S);
    if (team && T) { T.bond = Math.min(100, T.bond + 4); S.pc.ryo += Math.round(o.ryo * 0.1); E.narr(S, [say(S, 'En rentrant, l’équipe fit son rapport d’une seule voix. Le sensei hocha la tête, avec cette fierté sèche des gens qui n’en disent pas plus.')]); }
  };
  const tmem = (S) => (S.w && S.w.team && S.npcs[S.w.team.m[A.int(0, 1)]]) || E.genNpc(S, { role: 'ninja' });
  EV.add({ id: 't_dispute', trig: ['team'], cond: (S) => !!(S.w && S.w.team), setup: (S) => ({ npc: tmem(S) }),
    text: ['Au beau milieu de l’entraînement, <npc.nom> explosa. « Tu fais n’importe quoi, <nom> ! On ne peut pas travailler comme ça ! » La tension couvait depuis des jours.'],
    ch: [{ l: 'S’excuser le premier', win: Wd('<nom> baissa les yeux : « Tu as raison, j’ai été dur. On recommence ? » <npc.nom> resta interdit, puis éclata de rire, soulagé.', { xp: 8, rel: 15, stress: -4 }) },
      { l: 'Tenir sa position', st: 'volonte', dc: 11, win: Wd('<nom> ne cilla pas. « Dis-moi précisément ce qui ne va pas. » La discussion fut dure, mais honnête : elle valait cent excuses.', { xp: 10, rel: 10 }), fail: Wd('Les mots se durcirent. Le sensei dut les séparer. Le froid dura plusieurs jours.', { rel: -12, stress: 6 }) },
      { l: 'Laisser le sensei trancher', win: Wd('Le sensei régla l’affaire d’un regard et d’un exercice supplémentaire. Personne ne fut content, mais la paix revint.', { xp: 4 }) }] });
  EV.add({ id: 't_blesse', trig: ['team'], cond: (S) => !!(S.w && S.w.team), setup: (S) => ({ npc: tmem(S) }),
    text: ['<npc.nom> boitait depuis le début de la matinée sans en parler. À la fin de l’exercice, il s’effondra : une vieille blessure mal soignée, cachée par fierté.'],
    ch: [{ l: 'Le porter jusqu’à l’infirmerie', st: 'force', dc: 10, win: Wd('<nom> le chargea sur le dos et courut. À l’infirmerie, on le recousit. Plus tard, <npc.nom> grommela un merci qui ne ressemblait pas à un merci.', { xp: 10, rel: 18 }), fail: Wd('<nom> trébucha, fit tomber le blessé, et fit pire que bien. Mais ils arrivèrent.', { xp: 4, rel: 4, hp: -4 }) },
      { l: 'Le sermonner d’abord', st: 'charisme', dc: 11, win: Wd('« Tu me dis tout, désormais. Compris ? » <npc.nom> promit, honteux. Il tint parole.', { xp: 8, rel: 12 }), fail: Wd('Le sermon fit mouche, trop : <npc.nom> se renferma pour plusieurs jours.', { rel: -8 }) }] });
  EV.add({ id: 't_fete', trig: ['team'], cond: (S) => !!(S.w && S.w.team), text: ['Le sensei annonça qu’il avait obtenu un jour de permission pour toute l’équipe. Personne ne sut quoi en faire, d’abord. Puis les idées fusèrent : une rivière, une auberge, une partie de shōgi.'],
    ch: [{ l: 'Aller à la rivière', win: Wd('Ils passèrent l’après-midi à se jeter à l’eau, à tenter de pêcher, à se disputer le feu de camp. Pour une fois, personne ne parla de mission.', { xp: 6, stress: -15, fat: -15, hp: 10 }) },
      { l: 'Une partie de shōgi', st: 'esprit', dc: 11, win: Wd('<nom> battit le sensei de deux coups, au grand étonnement de tous. « Il y a une leçon là-dedans, » marmonna le sensei. Personne ne sut laquelle.', { xp: 10, stress: -6 }), fail: Wd('<nom> perdit en neuf coups. Le sensei sourit : « La prochaine fois, regarde mes mains. »', { xp: 6, stress: -6 }) }] });
  EV.add({ id: 't_rival', trig: ['team'], cond: (S) => !!(S.w && S.w.team), setup: (S) => ({ npc: E.genNpc(S, { village: S.pc.village, role: 'ninja', age: S.pc.age, traits: ['fier', 'ambitieux'], disp: -10 }) }),
    text: ['Une autre équipe passa, mené par <npc.nom>, <npc.look>. Un sourire en coin. « Alors, la bande de l’académie, toujours dans les exercices de base ? Venez donc nous voir en vrai combat. »'],
    ch: [{ l: 'Relever le défi', win: Wd('L’équipe se mit en position. Le sensei ne dit rien, mais ne s’interposa pas non plus.', { xp: 8 }, { combat: { kind: 'rival', spar: true, delta: 0 } }) },
      { l: 'Ignorer', win: Wd('<nom> haussa une épaule. Le rival n’eut pas la bagarre qu’il cherchait, et s’éloigna, déçu et un peu vexé.', { xp: 4 }) }] });

  /* ================= ÉLÈVES ================= */
  W.takeStudent = function (S) {
    const w = W.ensure(S), pc = S.pc; w.students = w.students || [];
    if (pc.rankIdx < 5) { E.narr(S, ['Il faut être Chūnin pour prendre un élève.']); return; }
    if (w.students.filter((i) => alive(S, i)).length >= 2) { E.narr(S, ['Tu as déjà deux élèves : ça suffit, pour un seul homme.']); return; }
    const v = pc.village, n = E.genNpc(S, { village: v, role: 'eleve', age: A.int(9, 13), disp: 25, home: v + '.' + placeOfType(v, 'academie'), fixed: 'student', lvl: 1 });
    n.rel = 'élève'; n.lessons = 0; w.students.push(n.id);
    E.narr(S, [say(S, 'À l’Académie, parmi la classe qui sortait, un enfant resta sur place, les poings serrés. <npc.nom>, <npc.look>, ne voulait pas rentrer chez lui. « Je veux apprendre vraiment. Pas juste les exercices. » <nom> l’observa, puis fit un petit signe de tête. Un élève venait de lui échoir.', { npc: n })]); E.note(S, 'A pris pour élève ' + n.full + '.');
  };
  W.studentsMenu = function (S) {
    const w = W.ensure(S), ids = (w.students || []).filter((i) => alive(S, i)), items = ids.map((id) => ({ label: '🎓 Enseigner à ' + S.npcs[id].full + ' (' + (S.npcs[id].lessons || 0) + '/12 leçons)', t: 'w_teach', arg: id }));
    if (ids.length < 2 && S.pc.rankIdx >= 5) items.push({ label: '➕ Prendre un nouvel élève', t: 'w_student_new', hint: 'À l’Académie' });
    if (!items.length) items.push({ label: 'Tu n’as pas encore d’élève (Chūnin requis).', t: 'back' });
    S.menu = { title: 'Mes élèves', items };
  };
  B('ens.l', ['<npc.nom> écouta avec cette attention exagérée des gamins qui veulent bien faire. <nom> répéta le geste, une fois, deux fois, jusqu’à ce que l’élève cesse de trembler.', 'La leçon commença par une erreur de <npc.nom>, et finit par une réussite que l’enfant n’aurait pas cru possible le matin même.', '<nom> montra la posture, la respiration, le placement du chakra. <npc.nom> essaya, rata, recommença. À la fin de la journée, un déclic.', 'Ils s’entraînèrent à la lisière du terrain, loin des autres. <npc.nom> posa mille questions, à moitié idiotes, à moitié brillantes.']);
  W.teach = function (S, id) {
    const n = S.npcs[id], pc = S.pc; if (!n) return;
    const k = 'ens_' + id + '_' + S.world.year + '_' + S.world.day; if (S.flags[k]) { E.narr(S, ['Une leçon par jour : l’élève a besoin de dormir pour apprendre.']); return; } S.flags[k] = 1;
    E.advance(S, 3); pc.fatigue = A.clamp(pc.fatigue + 8, 0, 100); n.lessons = (n.lessons || 0) + 1; n.disp = A.clamp(n.disp + 4, -100, 100);
    E.narr(S, [A.say('#ens.l#', A.ctx(S, { npc: n }))]); E.gainXp(S, 4);
    if (n.lessons === 4 || n.lessons === 8) E.narr(S, [say(S, '<npc.nom> avait changé. Le dos plus droit, le regard moins fuyant, le sourire plus rare, plus sûr de lui.', { npc: n })]);
    if (n.lessons >= 12 && !n.grad) { n.grad = 1; { S.flags.stuId = n.id; EV.start(S, 'st_grad'); }; }
    else if (A.chance(0.18)) { S.flags.stuId = n.id; EV.start(S, 'st_trouble'); };
  };
  EV.add({ id: 'st_trouble', trig: [], setup: (S) => ({ npc: S.npcs[S.flags.stuId] }), text: ['<npc.nom> arriva en retard, les yeux rouges, un bleu sur la joue. « C’est rien, » dit-il trop vite. « Je suis tombé. »'],
    ch: [{ l: 'Le questionner doucement', st: 'charisme', dc: 11, win: Wd('<npc.nom> finit par parler : un camarade plus âgé le harcelait à la sortie de l’école. <nom> fit passer un mot discret, et les choses rentrèrent dans l’ordre.', { xp: 12, rel: 20 }), fail: Wd('L’enfant se ferma complètement. Il faudrait du temps, ou un autre moment.', { stress: 3 }) },
      { l: 'Aller voir le coupable', win: Wd('<nom> trouva l’autre élève, sans élever la voix. Il suffit d’un regard : le harceleur promit de se tenir tranquille.', { xp: 8, rel: 12, rep: { any: -1 } }) }] });
  EV.add({ id: 'st_grad', trig: [], setup: (S) => ({ npc: S.npcs[S.flags.stuId] }), text: ['Douze leçons plus tard, <npc.nom> se tenait au milieu de la cour, droit comme un piquet. L’examen de sortie était prêt, et le bandeau, dans la poche de <nom>.'],
    ch: [{ l: 'Lui remettre son bandeau', win: Wd('<nom> noua le bandeau autour du front de <npc.nom>, qui retint ses larmes. « Merci, maître. » Un mot simple, qui pesait plus lourd que tous les diplômes.', { xp: 40, rel: 30, rep: { any: 3 }, note: 'Un élève est devenu Genin.' }) },
      { l: 'Lui demander une dernière épreuve', st: 'esprit', dc: 10, win: Wd('<nom> lui imposa un défi simple : rapporter un objet d’un lieu dangereux sans se faire voir. L’élève réussit, et la fierté de <nom> fut plus grande que celle de l’enfant.', { xp: 44, rel: 28, rep: { any: 3 }, note: 'Un élève est devenu Genin.' }), fail: Wd('L’élève échoua. <nom> lui tendit quand même le bandeau : « Tu apprendras en route. »', { xp: 30, rel: 20, note: 'Un élève est devenu Genin.' }) }] });

  /* ================= AMITIÉ, AMOUR, MARIAGE ================= */
  const adult = (S, n) => S.pc.age >= 18 && n.age >= 18 && Math.abs(n.age - S.pc.age) <= 12 && n.role !== 'enfant' && n.role !== 'eleve' && n.role !== 'ancien';
  const oldDC = E.dialogueChoices;
  E.dialogueChoices = function (S) {
    const L = oldDC(S); const n = S.npcs[S.scene.talk]; if (!n || S.scene.sub) return L;
    const add = (id, label, t, hint) => L.splice(Math.max(0, L.length - 2), 0, { id, label, a: { t }, hint, kind: 'dialogue' });
    if (n.disp >= 30 && !n.ally && n.role !== 'enfant') add('w_f', '🤝 Proposer de devenir amis', 'w_friend', 'Un lien durable.');
    if (n.ally) add('w_fv', '🙏 Demander un service', 'w_favor', 'Un ami peut aider.');
    if (adult(S, n) && n.disp >= 40 && !n.partner) add('w_d', '💞 L’inviter à dîner, doucement', 'w_date', 'Romance (adultes).');
    if (n.partner && S.w && S.w.spouse !== n.id) add('w_d2', '💞 Passer la soirée ensemble', 'w_date', 'Couple.');
    if (n.partner && (n.love || 0) >= 5 && n.disp >= 70 && S.w && !S.w.spouse) add('w_p', '💍 Demander sa main', 'w_propose', 'Mariage.');
    return L;
  };
  W.friend = function (S) {
    const n = S.npcs[S.scene.talk], r = E.rollCheck(S, 'charisme', 11 - Math.floor(n.disp / 15));
    if (r.ok) { n.ally = 1; n.rel = n.rel || 'ami'; n.disp = A.clamp(n.disp + 15, -100, 100); E.narr(S, [say(S, '« Ami ? » <npc.nom> répéta le mot comme on goûte un fruit. Puis un grand sourire. « Oui, pourquoi pas. Tu sais que ça engage ? » <nom> rit. « C’est pour ça que je le demande. »', { npc: n })], 'dial'); E.sys(S, '🤝 ' + n.full + ' est désormais un(e) ami(e).'); E.note(S, 'Devenu ami avec ' + n.full + '.'); E.gainXp(S, 6); }
    else { n.disp = A.clamp(n.disp - 3, -100, 100); E.narr(S, [say(S, '<npc.nom> hésita. « Je… pas encore. Donne-moi le temps. » Ce n’était pas un refus, juste pas un oui.', { npc: n })], 'dial'); }
    E.advance(S, 0.3);
  };
  W.favor = function (S) {
    const n = S.npcs[S.scene.talk], pc = S.pc, k = 'favor_' + n.id; const last = S.flags[k] || -99, abs = S.world.year * 360 + S.world.day;
    if (abs - last < 10) { E.narr(S, [say(S, '« Je viens de t’aider, <nom>. Laisse-moi un peu respirer. »', { npc: n })], 'dial'); return; }
    S.flags[k] = abs; const roll = A.int(1, 4);
    if (roll === 1) { pc.ryo += 120; E.narr(S, [say(S, '<npc.nom> glissa discrètement une bourse. « Rembourse quand tu pourras. Ou pas. » (+120 ryō)', { npc: n })], 'dial'); }
    else if (roll === 2) { const s = A.CODEX.filter((e) => e.secret && (e.v === n.village || e.v === 'all') && !S.codex[e.id]); if (s.length) { const e = A.pick(s); S.codex[e.id] = 1; E.narr(S, [say(S, '<npc.nom> se pencha, baissa la voix : « Je ne dis ça qu’à toi. » Puis, à demi-mots, il livra ce qu’on ne disait pas.', { npc: n })], 'dial'); E.sys(S, '📖 Codex : ' + e.titre); } else { E.gainXp(S, 12); E.narr(S, [say(S, '<npc.nom> conseilla <nom> sur son chemin ; la leçon porta.', { npc: n })], 'dial'); } }
    else if (roll === 3) { E.advance(S, 3); E.gainXp(S, 14); E.applyFx(S, { fat: 8 }); E.narr(S, [say(S, '<npc.nom> passa l’après-midi à s’entraîner avec <nom>, sans se ménager. Les ecchymoses, au moins, étaient honnêtes.', { npc: n })], 'dial'); }
    else { E.applyFx(S, { hp: 25, stress: -8 }); E.narr(S, [say(S, '<npc.nom> offrit un repas chaud, un lit, une soirée sans question. Parfois, c’est exactement le service qu’il faut.', { npc: n })], 'dial'); }
  };
  B('amour.ok', ['Le dîner fut simple : une table de coin, de la soupe, des silences qui n’avaient rien de gênant. En se quittant, <npc.nom> resta un instant sur le seuil, comme pour dire quelque chose, puis sourit seulement.', 'Ils parlèrent longtemps, de tout et de rien, jusqu’à ce que le propriétaire éteigne les lampes autour d’eux. <npc.nom> proposa de raccompagner <nom>. Personne ne se plaignit du détour.', 'La soirée se passa dans un petit restaurant de quartier. On se découvrit des goûts en commun, un défaut en commun, un rire en commun. Au moment de se séparer, ni l’un ni l’autre n’eut envie de lever le camp.']);
  B('amour.ko', ['Le dîner fut poli, un peu raide, sans accroc mais sans étincelle. <npc.nom> consulta le ciel une fois de trop, puis prétexta une tâche à finir.', 'La conversation tourna court : deux sujets épuisés, un troisième maladroit. On se salua poliment. Ce serait pour une autre fois, ou pas.']);
  W.date = function (S) {
    const n = S.npcs[S.scene.talk], pc = S.pc; if (!adult(S, n)) { E.narr(S, ['Ce n’est pas une situation pour ça.']); return; }
    const k = 'date_' + n.id + '_' + S.world.year + '_' + S.world.day; if (S.flags[k]) { E.narr(S, [say(S, '« Pas deux fois dans la même journée, <nom>. Laisse-moi rêver un peu. »', { npc: n })], 'dial'); return; } S.flags[k] = 1;
    E.advance(S, 3); pc.ryo = Math.max(0, pc.ryo - 30); const r = E.rollCheck(S, 'charisme', 10 - Math.floor(n.disp / 20) + (n.partner ? -4 : 0));
    E.narr(S, [A.say(r.ok ? '#amour.ok#' : '#amour.ko#', A.ctx(S, { npc: n }))]);
    if (r.ok) { n.love = (n.love || 0) + 1; n.disp = A.clamp(n.disp + 8, -100, 100); E.applyFx(S, { stress: -10 }); if (!n.partner && n.love >= 3) { n.partner = 1; n.rel = n.sex === 'f' ? 'compagne' : 'compagnon'; E.narr(S, [say(S, '« Tu sais, » dit <npc.nom> un soir, sans détour, « je crois que je tiens à toi. » <nom> n’eut pas besoin de répondre : ils avaient déjà fait la moitié du chemin.', { npc: n })]); E.sys(S, '💞 ' + n.full + ' est maintenant ' + n.rel + '.'); E.note(S, 'En couple avec ' + n.full + '.'); } }
    else n.disp = A.clamp(n.disp - 2, -100, 100);
  };
  W.propose = function (S) {
    const n = S.npcs[S.scene.talk], pc = S.pc, w = W.ensure(S);
    E.narr(S, [say(S, 'Un soir, sans cérémonie, <nom> sortit de sa poche un petit objet enveloppé de tissu. « Je ne suis pas très doué pour les discours. Mais est-ce que tu voudrais passer ta vie avec moi ? » <npc.nom> resta un long moment sans parler, puis éclata d’un rire mouillé. « Idiot. Évidemment que oui. »', { npc: n })]);
    w.spouse = n.id; n.rel = n.sex === 'f' ? 'épouse' : 'époux'; n.home = pc.village + '.maison'; n.fixed = 'family'; S.cast.family = (S.cast.family || []).concat([n.id]);
    E.sys(S, '💍 Tu es marié(e) à ' + n.full + '.'); E.note(S, 'Marié(e) à ' + n.full + '.'); W.news(S, pc.name + ' ' + (pc.clan !== 'aucun' ? A.CLANS[pc.clan].nom : '') + ' s’est marié(e) avec ' + n.full + '.'); E.gainXp(S, 30); E.applyFx(S, { stress: -30 });
  };

  /* ================= STATUT : MENU ET ÉVÉNEMENTS ================= */
  W.statusMenu = function (S) {
    const w = W.ensure(S), pc = S.pc, st = w.status, items = [], v = pc.village;
    if (st === 'shinobi') {
      if (pc.rankIdx >= 2) items.push({ label: '🕊 Quitter le service honorablement (devenir rōnin)', t: 'w_st', arg: 'ronin', hint: 'Plus de missions du village, liberté totale' });
      if (pc.rankIdx >= 1) items.push({ label: '🗡 Déserter : briser son serment (renégat)', t: 'w_st', arg: 'desert', hint: 'Le village te poursuivra' });
      if (pc.rankIdx === 9 && (pc.rep[v] || 0) >= 15) items.push({ label: '👑 Briguer le titre de Kage', t: 'w_st', arg: 'kage', hint: 'Conseil, épreuve publique, investiture' });
      else if (pc.rankIdx === 9) items.push({ label: '👑 Voie du Kage (réputation 15 auprès du village requise)', t: 'back' });
    }
    if (st === 'ronin') { items.push({ label: '🏯 Reprendre du service au village', t: 'w_st', arg: 'return' }); items.push({ label: '🚪 Offrir ses services à un autre village', t: 'w_st', arg: 'defect' }); }
    if (st === 'nukenin') {
      items.push({ label: '🙏 Demander le pardon du village', t: 'w_st', arg: 'pardon', hint: 'Risqué' });
      items.push({ label: '🚪 Offrir ses services à un autre village', t: 'w_st', arg: 'defect' });
      if (!w.org && pc.rankIdx >= 3) items.push({ label: '🌒 Répondre à l’invitation de l’Aube Noire', t: 'w_st', arg: 'aube', hint: 'Organisation de chasseurs de bêtes' });
    }
    if (st === 'kage') items.push({ label: '👑 Gouverner ' + V(v).court, t: 'w_gov' });
    if (!items.length) items.push({ label: 'Aucun choix pour l’instant.', t: 'back' });
    S.menu = { title: 'Statut : ' + W.statusName(S), items };
  };
  W.statusAct = function (S, arg) {
    const w = W.ensure(S), pc = S.pc;
    if (arg === 'ronin') { E.narr(S, [say(S, '<nom> déposa son bandeau sur le bureau du préposé, sans bruit, comme on dépose un objet précieux. « Merci pour tout. Je pars. » On ne le retint pas. Dehors, le monde était plus grand qu’avant, et plus froid.')]); w.status = 'ronin'; E.note(S, 'A quitté honorablement ' + V(pc.village).court + '.'); W.news(S, pc.name + ' a rendu son bandeau à ' + V(pc.village).court + '.'); return; }
    if (arg === 'desert') return EV.start(S, 'st_desert');
    if (arg === 'kage') return EV.start(S, 'kage_1');
    if (arg === 'return') { const r = E.rollCheck(S, 'charisme', 11); if (r.ok) { w.status = 'shinobi'; E.narr(S, [say(S, 'Le préposé tamponna, soupira, tendit un nouveau bandeau. « Tu nous as manqué, <nom>. Ne le répète pas. »')]); E.note(S, 'A repris du service à ' + V(pc.village).court + '.'); } else { E.narr(S, [say(S, 'On fit attendre <nom> longtemps, puis on lui dit de repasser plus tard : « Il faut des garanties. »')]); } E.advance(S, 2); return; }
    if (arg === 'pardon') return EV.start(S, 'st_pardon');
    if (arg === 'aube') return EV.start(S, 'st_aube');
    if (arg === 'defect') { S.menu = { title: 'Offrir ses services à…', items: A.VILLAGE_IDS.filter((x) => x !== pc.village).map((x) => ({ label: V(x).court + ' — ' + V(x).pays, t: 'w_defect', arg: x, hint: W.label(S, pc.village, x) })) }; return; }
  };
  EV.add({ id: 'st_desert', trig: [], text: ['La décision tenait en un geste : retirer le bandeau, le déchirer d’une entaille nette, le laisser tomber. Après cela, il n’y aurait plus de retour simple. Le village enverrait des chasseurs. Les amis, selon leur cœur, se tairaient ou se retourneraient.'],
    ch: [{ l: 'Déchirer le bandeau', win: Wd('Un trait, un bruit de toile, et le bandeau tomba. <nom> ne se retourna pas. Au loin, une cloche sonnait, sans rapport avec lui, ou presque.', { status: 'nukenin', flag: { hunted: 0 }, stress: 10 }) },
      { l: 'Renoncer', win: Wd('<nom> remit le bandeau, resserra le nœud. Il y a des décisions qu’on prend en y renonçant.', { stress: -3 }) }] });
  EV.add({ id: 'st_pardon', trig: [], setup: (S) => ({ npc: S.npcs[S.cast.kage] || E.genNpc(S, { role: 'noble' }) }), text: ['<nom> se présenta aux portes de <village>, mains visibles, sans arme. Les gardes bondirent, puis hésitèrent. Il demanda à voir <kage>. Il fallut attendre, longtemps. Puis une voix, derrière une porte : « Qu’il entre. »'],
    ch: [{ l: 'Plaider sa cause avec sincérité', st: 'charisme', dc: 15, win: Wd('<kage> écouta, impassible. À la fin, un long silence. « Je ne peux pas oublier. Mais je peux décider de ne plus vous traquer. » Le bandeau, froid, revint dans la main de <nom>.', { status: 'shinobi', rep: { any: 25 }, xp: 25, stress: -10, note: 'A obtenu le pardon de son village.' }), fail: Wd('« Les mots ne suffisent plus. » La sentence tomba sans colère : il fallait fuir, maintenant.', { hp: -8, stress: 10, flag: { hunted: 1 } }) },
      { l: 'Offrir des informations en échange', st: 'esprit', dc: 13, win: Wd('<nom> livra un secret, un seul, qui valait plusieurs vies. <kage> pesa longtemps. « Soit. Un contrat de probation. »', { status: 'shinobi', rep: { any: 25 }, xp: 20, note: 'A été réintégré par son village après une probation.' }), fail: Wd('L’information fut jugée sans valeur. Les gardes se refermèrent sur <nom>.', { hp: -12, flag: { hunted: 1 } }, { combat: { kind: 'nuke', delta: 1 } }) },
      { l: 'Repartir, c’était une erreur', win: Wd('<nom> tourna les talons avant que les portes ne s’ouvrent tout à fait. Parfois, on n’est pas encore prêt.', { stress: 4 }) }] });
  EV.add({ id: 'st_aube', trig: [], setup: (S) => ({ npc: E.genNpc(S, { village: A.pick(A.VILLAGE_IDS), role: 'ninja', age: 34, clan: 'aucun', traits: ['calculateur', 'taciturne'], disp: 0 }) }),
    text: ['Dans une auberge isolée, un homme en manteau noir, <npc.nom>, <npc.look>, posa devant <nom> une plume rouge. « L’Aube Noire n’a ni frontières ni drapeau. Nous cherchons ceux qui ne dépendent plus de personne. Des bêtes sans maîtres hantent ce monde, et nous voulons les maîtriser. Nous payons bien. »'],
    ch: [{ l: 'Accepter', win: Wd('<nom> prit la plume. L’homme sourit à peine. « Un contrat vous sera proposé aux marchés, quand il faudra. »', { flag: { aube: 1 }, stress: 6, note: 'A rejoint l’Aube Noire.' }) },
      { l: 'Refuser', win: Wd('<nom> écarta la plume. « Tant pis, » dit l’homme, sans colère. « Mais nous saurons où vous trouver, si vous changez d’avis. »', { stress: 2 }) }] });
  W.defect = function (S, v) {
    const pc = S.pc; S.menu = null;
    S.flags.defectTo = v; S.loc.village = v; S.loc.place = A.placesOf(v).find((p) => p.type === 'marche' || p.type === 'port').id; E.advance(S, A.dist(pc.village, v) * 24);
    E.narr(S, [say(S, '<nom> franchit les portes de ' + V(v).court + ' en inconnu(e), sans bandeau, sans protecteur. Il fallait demander audience au chef du village, et se faire reconnaître comme utile plutôt que comme menace.')]);
    EV.start(S, 'st_defect');
  };
  EV.add({ id: 'st_defect', trig: [], text: (S) => ['Le chef de ' + V(S.flags.defectTo || 'konoha').court + ', <kage>, reçut <nom> dans une salle haute, assis devant une carte. Il écouta, longtemps. « Pourquoi ici ? Pourquoi maintenant ? »'],
    ch: [{ l: 'Offrir des secrets de son ancien village', st: 'esprit', dc: 12, win: Wd('<nom> livra quelques noms, quelques routes, quelques failles. On l’écouta, on nota, on le jaugea. « Utile, » dit-on enfin. L’allégeance se paye parfois en traîtrise.', { xp: 15, flag: { defect_ok: 1 }, pol: { v: 'any', d: -4 } }), fail: Wd('Les secrets ne furent pas assez neufs. On resta de marbre.', { stress: 6, flag: { defect_ok: 0 } }) },
      { l: 'Plaider sa sincérité', st: 'charisme', dc: 13, win: Wd('<nom> parla de ses raisons, sans fard. Le chef hocha la tête, très lentement. « On verra ce que vous valez. »', { xp: 12, flag: { defect_ok: 1 } }), fail: Wd('Le chef n’y crut qu’à moitié. « Revenez quand vous aurez fait vos preuves. »', { stress: 4, flag: { defect_ok: 0 } }) },
      { l: 'Faire ses preuves au combat', win: Wd('<nom> demanda un adversaire, n’importe lequel. Le chef sourit, le premier sourire de l’entretien.', { flag: { defect_ok: 1 } }, { combat: { kind: 'rival', spar: true, delta: 1 }, next: 'st_defect_end' }) }].map((c) => { const k = Object.assign({}, c); k.win = Object.assign({ next: 'st_defect_end' }, k.win); if (k.fail) k.fail = Object.assign({ next: 'st_defect_end' }, k.fail); return k; }) });
  EV.add({ id: 'st_defect_end', trig: [], text: (S) => [S.flags.defect_ok ? 'Le chef de ' + V(S.flags.defectTo || 'konoha').court + ' signa un papier, sans trop de cérémonie. Un nouveau bandeau, une adresse, un horaire : <nom> avait un nouveau village.' : 'On ne dit pas non à <nom>. On dit seulement qu’il faudrait attendre. Les rues de ' + V(S.flags.defectTo || 'konoha').court + ' avaient l’air plus étroites, tout à coup.'],
    ch: (S) => [S.flags.defect_ok ? { l: 'Prêter serment', win: Wd('<nom> prononça les mots. Ils sonnaient étrangement : trop neufs, trop lourds.', { status: 'shinobi', flag: { defect_done: 1 }, note: 'Nouveau village d’allégeance.' }) } : { l: 'Repartir', win: Wd('<nom> remercia, s’inclina, et repartit sans un bruit.', { stress: 4 }) }] });
  const oldApply2 = E.applyFx;
  E.applyFx = function (S, fx) {
    oldApply2(S, fx);
    if (fx && fx.flag && fx.flag.defect_done && S.flags.defectTo) { const v = S.flags.defectTo, pc = S.pc; pc.village = v; S.loc.village = v; pc.rep = {}; pc.rep[v] = 5; S.flags.defectTo = null; S.flags.defect_done = 0; S.cast.kage = (A.POL && A.POL.kageId(S, v)) || E.genNpc(S, { village: v, clan: V(v).kageClan, role: 'noble', name: A.pick(V(v).kagePool), age: A.int(45, 62), disp: 0, fixed: 'kage' }).id; S.w.team = null; S.w.post = null; S.w.status = 'shinobi'; S.offers = null; E.arrive(S, A.placesOf(v).find((p) => p.type === 'pouvoir').id, { silent: true }); }
    if (fx && fx.flag && fx.flag.aube && S.w) S.w.org = 'aube';
  };

  /* ================= VOIE DU KAGE ================= */
  EV.add({ id: 'kage_1', trig: [], text: ['Le Conseil des anciens se réunit pour entendre <nom>. Quatre visages marqués, trois sièges vides, un vieux calligraphe qui ne levait pas les yeux. On demanda à <nom> de parler du village, de ses forces, de ses faiblesses, et de ce qu’il en ferait.'],
    ch: [{ l: 'Parler de la tradition et de la loyauté', st: 'charisme', dc: 14, win: Wd('Les anciens hochèrent la tête, à l’unisson, rassurés. La tradition sait reconnaître les siens.', { exs: 1, xp: 30 }, { next: 'kage_2' }), fail: Wd('Des phrases justes, mais déjà entendues. Les anciens échangèrent un regard fatigué.', { xp: 8 }, { next: 'kage_2' }) },
      { l: 'Parler de la réforme et de l’avenir', st: 'esprit', dc: 14, win: Wd('Un silence, puis une question précise, puis une autre. <nom> y répondit sans trembler. L’un des anciens finit par sourire.', { exs: 1, xp: 30 }, { next: 'kage_2' }), fail: Wd('Les anciens ne goûtèrent pas la nouveauté. Un murmure courut.', { xp: 8 }, { next: 'kage_2' }) },
      { l: 'Parler de sa propre volonté', st: 'volonte', dc: 14, win: Wd('<nom> ne cilla pas. « Je ne vous demande pas de me croire. Je vous demande de m’éprouver. » Les anciens se redressèrent, un à un.', { exs: 1, xp: 30 }, { next: 'kage_2' }), fail: Wd('Le ton parut trop dur, trop personnel. Les anciens se crispèrent.', { xp: 8 }, { next: 'kage_2' }) }] });
  EV.add({ id: 'kage_2', trig: [], setup: (S) => ({ npc: E.genNpc(S, { village: S.pc.village, role: 'ninja', age: A.int(34, 50), lvl: 8, disp: -5, traits: ['fier', 'ambitieux'] }) }),
    text: ['La place du village se remplit pour l’épreuve publique. Un concurrent, <npc.nom>, <npc.look>, avait lui aussi posé sa candidature. Sous les regards de milliers de gens, un Kage ne se désigne pas dans une salle : il se fait reconnaître.'],
    ch: [{ l: 'L’affronter en duel', win: Wd('Un cercle de sable fut tracé, un gong retentit.', {}, { combat: { kind: 'rival', spar: true, useNpc: true, delta: 1, noFlee: true, onWin: { t: 'La foule hurla. <nom> leva la tête vers un ciel immense.', fx: { exs: 2 }, next: 'kage_3' }, onLose: { t: 'La foule se tut. Rien n’était perdu, mais rien n’était gagné.', fx: {}, next: 'kage_3' } } }) },
      { l: 'Le défier devant la foule par la parole', st: 'charisme', dc: 15, win: Wd('<nom> parla, simplement, aux gens plutôt qu’aux juges. Le concurrent essaya de répondre, trébucha, se tut. La foule avait choisi.', { exs: 2 }, { next: 'kage_3' }), fail: Wd('<nom> chercha ses mots, les trouva trop tard. La foule s’agita sans conclure.', {}, { next: 'kage_3' }) }] });
  EV.add({ id: 'kage_3', trig: [], text: (S) => [(S.flags.exs || 0) >= 3 ? 'À la tombée du soir, les anciens sortirent sur le balcon de la tour. L’un d’eux porta à son front le chapeau de cérémonie. Le silence se fit sur toute la place. Puis le nom de <nom> fut prononcé.' : 'À la tombée du soir, les anciens firent savoir que leur choix ne se portait pas sur <nom>. Le chapeau resterait sur sa patère encore quelque temps.'],
    ch: (S) => [(S.flags.exs || 0) >= 3 ? { l: 'Recevoir le chapeau de Kage', win: Wd('Le chapeau pesait plus lourd que prévu. Sur la place, des milliers de visages se tournèrent vers <nom>, attendant qu’il parle. Un chapitre se refermait. Un autre, immense, s’ouvrait.', { status: 'kage', xp: 200, stress: 12, note: 'Investi Kage de son village.' }) } : { l: 'Accepter avec dignité', win: Wd('<nom> s’inclina. On ne décide pas toujours seul. Peut-être dans quelque temps.', { xp: 30, stress: 6 }) }] });
  W.makeKage = function (S) { const pc = S.pc, old = S.npcs[S.cast.kage]; if (old) { old.rel = 'ancien Kage'; old.fixed = null; old.home = pc.village + '.maison'; } const al = E.genNpc(S, { village: pc.village, clan: pc.clan, role: 'noble', name: pc.name, age: pc.age, disp: 100, fixed: 'kage' }); al.full = pc.name; al.sur = ''; al.nom = pc.name; al.isPC = 1; S.cast.kage = al.id; S.w.post = null; W.news(S, pc.name + ' est le nouveau chef de ' + V(pc.village).court + '.'); };
  const oldSetStatus = W.setStatus;
  W.setStatus = function (S, st) { oldSetStatus(S, st); if (st === 'kage') W.makeKage(S); };

  /* ---- Gouvernement ---- */
  W.govMenu = function (S) {
    const pc = S.pc, v = pc.village, items = [];
    items.push({ label: '🏛 Tenir conseil (une affaire du village)', t: 'w_gov_act', arg: 'conseil', hint: 'Décisions, ryō, réputation' });
    items.push({ label: '📨 Recevoir un émissaire étranger', t: 'w_gov_act', arg: 'envoye', hint: 'Diplomatie' });
    const en = W.enemies(S, v); if (en.length) items.push({ label: '🕊 Négocier la paix avec ' + V(en[0]).court, t: 'w_gov_act', arg: 'paix', hint: 'La guerre dure' });
    items.push({ label: '🎆 Proclamer une fête (300 ryō)', t: 'w_gov_act', arg: 'fete', hint: 'Moral et réputation' });
    items.push({ label: '🏫 Superviser l’Académie', t: 'w_gov_act', arg: 'ecole', hint: 'Prépare la relève' });
    S.menu = { title: 'Gouverner ' + V(v).court, items };
  };
  const govFlag = (S, k) => { const f = 'gov_' + k + '_' + S.world.year + '_' + S.world.day; if (S.flags[f]) return false; S.flags[f] = 1; return true; };
  W.govAct = function (S, k) {
    const pc = S.pc, v = pc.village;
    if (!govFlag(S, k)) { E.narr(S, ['Tu as déjà traité cette affaire aujourd’hui.']); return; }
    if (k === 'conseil') { E.advance(S, 3); pc.ryo += 150; if (!EV.draw(S, 'gov')) E.narr(S, ['Le conseil traita ses affaires courantes ; peu de choses à trancher aujourd’hui.']); return; }
    if (k === 'envoye') { const o = A.VILLAGE_IDS.filter((x) => x !== v), to = A.pick(o); S.flags.govTo = to; E.advance(S, 2); return EV.start(S, 'gov_envoye'); }
    if (k === 'paix') { const en = W.enemies(S, v)[0]; const r = E.rollCheck(S, 'charisme', 15); E.advance(S, 4); if (r.ok && en) { const w = S.w; w.war = w.war.filter((x) => !(x.a === en || x.b === en) || !(x.a === v || x.b === v)); W.setRel(S, v, en, -25); W.news(S, 'Sur ordre de ' + pc.name + ', une trêve a été signée entre ' + V(v).court + ' et ' + V(en).court + '.'); E.narr(S, [say(S, 'Les émissaires se rencontrèrent sur un pont à mi-chemin, entre deux bannières. Après une nuit de discussion, la plume signa ce que les épées avaient tracé trop longtemps.')]); E.gainXp(S, 60); } else E.narr(S, [say(S, 'Les émissaires repartirent sans accord. « Trop tôt, » conclut un conseiller. Il faudrait recommencer.')]); return; }
    if (k === 'fete') { if (pc.ryo < 300) { E.sys(S, 'Pas assez de ryō.'); S.flags['gov_fete_' + S.world.year + '_' + S.world.day] = 0; return; } pc.ryo -= 300; E.advance(S, 4); E.applyFx(S, { stress: -20, rep: { [v]: 3 }, xp: 20 }); E.narr(S, [say(S, 'Des lanternes dans toutes les rues, des danses sur la place, des marchands gonflés de fierté. Pour une nuit, <village> ne fut plus qu’une grande famille qui avait oublié ses querelles.')]); return; }
    if (k === 'ecole') { E.advance(S, 3); E.applyFx(S, { xp: 25, stress: -4 }); E.narr(S, [say(S, 'Debout au fond d’une salle de classe, <nom> observa les petits s’appliquer sur leurs premiers sceaux. L’un d’eux lui adressa un regard intimidé. Il y avait là, peut-être, le prochain Kage.')]); }
  };
  EV.add({ id: 'gov_1', trig: ['gov'], text: ['Les récoltes de l’année étaient mauvaises. Le trésorier posa trois chiffres sur la table, tous plus sombres que les précédents. Il fallait choisir : puiser dans les réserves, taxer les marchands, ou négocier des vivres auprès de l’étranger.'],
    ch: [{ l: 'Puiser dans les réserves', win: Wd('Les entrepôts furent ouverts. Le peuple mangea, le trésorier grimaça. La décision serait jugée dans un an.', { ryo: -120, rep: { any: 3 }, xp: 25 }) },
      { l: 'Taxer les marchands', st: 'volonte', dc: 12, win: Wd('Une taxe, modeste mais ferme. Les marchands râlèrent, mais payèrent. Les vivres arrivèrent avant l’hiver.', { ryo: 300, xp: 25, rep: { any: -1 } }), fail: Wd('Les marchands refusèrent, boycottèrent. Une semaine de flottement, puis un compromis bancal.', { ryo: 60, rep: { any: -2 }, stress: 8 }) },
      { l: 'Négocier des vivres à l’étranger', st: 'charisme', dc: 13, win: Wd('Un traité de ravitaillement fut signé. Les convois arrivèrent à temps, et un voisin devint un peu plus ami.', { xp: 35, rep: { any: 3 }, pol: { v: 'any', d: 6 } }), fail: Wd('L’étranger vendit cher, et sec. La note fut lourde.', { ryo: -200, stress: 6 }) }] });
  EV.add({ id: 'gov_2', trig: ['gov'], text: ['Deux clans se disputaient un droit de passage sur une route commerciale. Les plaintes s’empilaient, les menaces s’accumulaient. Il fallait trancher avant que les couteaux ne sortent.'],
    ch: [{ l: 'Imposer un partage équitable', st: 'esprit', dc: 13, win: Wd('Un partage, deux signatures, une poignée de main contrainte. La paix durerait ce qu’elle durerait.', { xp: 30, rep: { any: 3 } }), fail: Wd('Le partage ne satisfit personne. Chacun prépara sa riposte.', { stress: 8, rep: { any: -2 } }) },
      { l: 'Donner raison au plus ancien clan', win: Wd('La tradition l’emporta. Le clan perdant ravala son orgueil en silence, et garda la rancune.', { xp: 15, rep: { any: 1 }, stress: 3 }) }] });
  EV.add({ id: 'gov_3', trig: ['gov'], text: ['Un espion fut arrêté aux abords de la tour : un jeune ninja d’un village voisin, tremblant, sans arme. On l’amena devant <nom>, enchaîné. « Que décidez-vous, chef ? »'],
    ch: [{ l: 'Le renvoyer avec un avertissement', win: Wd('« Dites à vos maîtres que nous savons. » Le jeune espion bredouilla, soulagé. L’incident s’éteignit sans éclat.', { xp: 25, pol: { v: 'any', d: 3 } }) },
      { l: 'Le garder pour interrogatoire', st: 'esprit', dc: 13, win: Wd('Un nom, puis un autre, puis tout un réseau. Une moisson précieuse, au prix de quelques heures sombres.', { xp: 35, ryo: 200, stress: 6, pol: { v: 'any', d: -4 } }), fail: Wd('L’espion ne dit rien. Il se tut jusqu’au bout, et mourut en prison.', { stress: 8, pol: { v: 'any', d: -6 } }) }] });
  EV.add({ id: 'gov_envoye', trig: [], setup: (S) => ({ npc: E.genNpc(S, { village: S.flags.govTo || 'konoha', role: 'noble', age: A.int(35, 60), disp: 0, traits: ['calculateur', 'fier'] }), vars: { to: V(S.flags.govTo || 'konoha').court } }),
    text: ['Un émissaire de <to>, <npc.nom>, <npc.look>, fut introduit dans la salle du Kage. Il s’inclina à la perfection, ni trop, ni trop peu. « Mon maître souhaite redéfinir les rapports entre nos deux villages. »'],
    ch: [{ l: 'Proposer un traité de commerce', st: 'charisme', dc: 12, win: Wd('Les deux délégations signèrent. Les marchands se frottèrent les mains, les chefs de poste aussi.', { xp: 25, ryo: 220, pol: { v: 'far', d: 8 } }), fail: Wd('Les conditions ne plurent pas. L’émissaire repartit sur un sourire poli.', { xp: 6, pol: { v: 'far', d: -1 } }) },
      { l: 'Proposer une alliance militaire', st: 'esprit', dc: 14, win: Wd('Un pacte d’assistance, ferme et précis. Pour la première fois depuis longtemps, ces deux villages se regardaient en alliés.', { xp: 40, pol: { v: 'far', d: 14 } }), fail: Wd('L’émissaire refusa : l’alliance engageait trop de choses. Il laissa un mot sec.', { stress: 4, pol: { v: 'far', d: -3 } }) },
      { l: 'Lui donner un ultimatum', st: 'volonte', dc: 12, win: Wd('« Retirez vos patrouilles de la frontière, ou nous les retirerons nous-mêmes. » L’émissaire pâlit, hocha la tête, partit au trot.', { xp: 20, pol: { v: 'far', d: -8 } }), fail: Wd('L’émissaire éclata d’un rire sans joie. « Alors à la guerre. » Il partit, droit, sans se presser.', { xp: 10, stress: 8, pol: { v: 'far', d: -14 } }) }] });

  /* ================= DISPATCH ================= */
  const prevMore = W.more;
  W.more = function (S, a) {
    switch (a.t) {
      case 'w_team': return W.teamMenu(S);
      case 'w_team_form': S.menu = null; return W.formTeam(S);
      case 'w_team_act': S.menu = null; return W.teamAct(S, a.arg);
      case 'w_talk': S.menu = null; return E.talkTo(S, a.arg);
      case 'w_students': return W.studentsMenu(S);
      case 'w_student_new': S.menu = null; return W.takeStudent(S);
      case 'w_teach': S.menu = null; return W.teach(S, a.arg);
      case 'w_social': return W.socialMenu(S);
      case 'w_status': return W.statusMenu(S);
      case 'w_st': return W.statusAct(S, a.arg);
      case 'w_defect': return W.defect(S, a.arg);
      case 'w_gov': return W.govMenu(S);
      case 'w_gov_act': S.menu = null; return W.govAct(S, a.arg);
      case 'w_friend': return W.friend(S);
      case 'w_favor': return W.favor(S);
      case 'w_date': return W.date(S);
      case 'w_propose': return W.propose(S);
      default: return prevMore ? prevMore(S, a) : undefined;
    }
  };
  W.socialMenu = function (S) {
    const w = W.ensure(S), items = [];
    const mates = Object.values(S.npcs).filter((n) => n.alive !== false && (n.ally || n.partner) && n.met > 0).slice(0, 6);
    mates.forEach((n) => items.push({ label: '💬 ' + n.full + ' (' + (n.rel || 'ami') + ')', t: 'w_talk', arg: n.id, hint: (n.village !== S.loc.village ? 'au loin (' + V(n.village).court + ')' : '') }));
    if (!mates.length) items.push({ label: 'Pas encore d’amis proches : parle aux gens, propose-leur de devenir amis.', t: 'back' });
    S.menu = { title: 'Vie sociale', items };
  };
  W.menuSocial = function (S, items) {
    const w = W.ensure(S), pc = S.pc;
    if (pc.rankIdx >= 2 && w.status !== 'nukenin') items.push({ label: '👥 Mon équipe' + (w.team ? ' (lien ' + Math.round(w.team.bond) + ')' : ' (en former une)'), t: 'w_team' });
    if (pc.rankIdx >= 5 && w.status !== 'nukenin') items.push({ label: '🎓 Mes élèves', t: 'w_students' });
    items.push({ label: '🫂 Amis et proches', t: 'w_social' });
  };
  // Le Kage n’a plus d’audience à demander
  const oldAud = M.audience;
  M.audience = function (S) { if (S.w && S.w.status === 'kage') { E.narr(S, [say(S, 'La tour était la tienne. On s’écarta sur ton passage, on baissa les yeux, on attendit tes ordres. Pour la première fois, <nom> n’avait personne à qui demander audience.')]); return; } return oldAud(S); };
})();
