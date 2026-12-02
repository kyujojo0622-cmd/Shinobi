/* Atlas GM FR — Histoires : ouvertures, famille, clan, et l'arc écrit de Seigetsu Hōzuki (Kiri). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, W = EV.W;
  const ST = (A.STORY = {});

  /* ================= PRÉRÉGLAGES ================= */
  ST.PRESETS = [{
    id: 'seigetsu', titre: 'Seigetsu Hōzuki — Le fils du Mizukage', arc: 'seigetsu', kageName: 'Tsukugetsu',
    resume: 'Neuf ans, fils du Mizukage et de Yumi, porteur du Sanbi (Isobu), dans une Kiri où chaque sourire a un prix. Une histoire écrite : famille, Académie, conspiration.',
    cfg: { name: 'Seigetsu', sex: 'm', age: 9, village: 'kiri', clan: 'hozuki', origin: 'noble', rank: 'Academie', jin: 'isobu', aff: ['suiton'], traits: ['prudent', 'taciturne'], alloc: { esprit: 1, volonte: 1 }, bg: 'Fils du Mizukage Tsukugetsu et de sa seconde épouse Yumi. Isobu, le Sanbi, a été scellé en lui avant même qu’il sache marcher.' }
  }];

  /* ================= FAMILLE ================= */
  const mkFam = (S, rel, o) => { const n = E.genNpc(S, Object.assign({ disp: 40, home: S.loc.village + '.maison', fixed: 'family' }, o)); n.rel = rel; return n; };
  ST.init = function (S, cfg) {
    const pc = S.pc, v = pc.village, fam = [];
    const cl = pc.clan !== 'aucun' ? pc.clan : undefined, ca = (age) => age;
    const par = (rel, sex, age, extra) => fam.push(mkFam(S, rel, Object.assign({ sex, age, clan: cl !== undefined ? cl : 'aucun', role: 'artisan' }, extra)).id);
    if (S.arc && S.arc.id === 'seigetsu') {
      const k = S.npcs[S.cast.kage]; k.rel = 'père'; k.sex = 'm'; k.nom = 'Tsukugetsu'; k.full = 'Tsukugetsu Hōzuki'; k.home = 'kiri.tour'; k.disp = 10; k.traits = ['discipliné', 'calculateur'];
      const yumi = mkFam(S, 'mère', { sex: 'f', name: 'Yumi', clan: 'hozuki', age: 31, role: 'noble', traits: ['doux', 'loyal'] });
      const sog = mkFam(S, 'demi-frère', { sex: 'm', name: 'Sōgetsu', clan: 'hozuki', age: 17, role: 'ninja', disp: 5, traits: ['fier', 'rancunier'], home: 'kiri.academie' });
      const his = genHisame(S);
      S.cast.family = [yumi.id, sog.id]; S.cast.hisame = his.id; S.cast.yumi = yumi.id; S.cast.sogetsu = sog.id;
      S.arc.step = 0; S.arc.wait = 0; S.arc.done = false;
      return;
    }
    ST.buildFamily(S, fam);
    S.cast.family = fam;
  };
  const FEMREL = { 'père': 'mère', 'frère': 'sœur', oncle: 'tante', 'grand-père': 'grand-mère', cousin: 'cousine', 'demi-frère': 'demi-sœur' };
  const relFor = (rel, sex) => {
    const f = sex === 'f';
    if (rel === 'parent' || rel === 'autre parent') return f ? 'mère' : 'père';
    if (rel === 'grand-parent') return f ? 'grand-mère' : 'grand-père';
    return f && FEMREL[rel] ? FEMREL[rel] : rel;
  };
  /** Construit la famille selon l'origine choisie (parents, fratrie, chef de clan, Kage…). */
  ST.buildFamily = function (S, fam) {
    const pc = S.pc, org = A.originById(pc.origin), clanOk = pc.clan !== 'aucun';
    const famSur = clanOk ? null : A.pick(A.NOMS.civil); S.cast.famSur = famSur;
    (org.fam || []).forEach((f) => {
      const rel0 = f[0], sx = f[1], role = f[2], a0 = f[3], a1 = f[4], o = f[5] || {};
      if (o.p != null && !A.chance(o.p)) return;
      if (o.kage) {
        const k = S.npcs[S.cast.kage]; if (!k) return;
        k.rel = relFor('parent', k.sex); k.disp = 45; k.met = 1; k.known = 1; k.knowsMe = 1; k.home = S.loc.village + '.' + A.P.homeId(S); k.fixed = 'family';
        if (!clanOk) { k.clan = 'aucun'; k.sur = famSur; k.full = k.nom + ' ' + famSur; } else if (k.clan !== pc.clan) { k.clan = pc.clan; k.sur = A.CLANS[pc.clan].nom; k.full = k.nom + ' ' + k.sur; }
        fam.push(k.id); return;
      }
      const sex = sx || (A.chance(0.5) ? 'm' : 'f');
      let age = A.int(a0, a1);
      if (/^(père|mère|parent|autre parent|oncle|tante)$/.test(rel0)) age = Math.max(age, pc.age + 17);
      else if (/^(grand-)/.test(rel0)) age = Math.max(age, pc.age + 42);
      else if (/^(frère|sœur|cousin|demi-frère)/.test(rel0)) age = A.clamp(pc.age + A.int(-3, 4), 5, 70);
      const r = o.role || (role === 'enfant' && age >= 13 ? (pc.rankIdx >= 1 ? 'ninja' : 'artisan') : role);
      const clan = o.clan === 'none' ? 'aucun' : (clanOk ? pc.clan : 'aucun');
      const n = mkFam(S, relFor(rel0, sex), { sex, age, clan, role: r, disp: o.disp != null ? o.disp : 40, traits: o.traits, home: S.loc.village + '.' + A.P.homeId(S) });
      n.met = 1; n.knowsMe = 1;
      if (clan === 'aucun' && famSur) { n.sur = famSur; n.full = n.nom + ' ' + famSur; }
      if (o.chef) { n.chef = 1; n.titre = 'chef du clan'; S.flags.clanChef = n.id; }
      fam.push(n.id);
    });
    if (org.patron) { const k = S.npcs[S.cast.kage]; if (k) { k.rel = 'protecteur'; k.disp = 30; k.met = 1; k.known = 1; k.knowsMe = 1; S.cast.patron = k.id; } }
  };
  function genHisame(S) {
    const n = E.genNpc(S, { sex: 'f', name: 'Hisame', clan: 'hozuki', age: 38, role: 'noble', disp: -15, home: 'kiri.tour', fixed: 'family', traits: ['fier', 'calculateur'] }); n.rel = 'première épouse du Mizukage'; return n;
  }

  /* ================= OUVERTURES ================= */
  const ORIGIN_LINE = {
    ninja: 'Tu as grandi entre des sacs de kunai et des rapports de mission que tu n’avais pas le droit de lire.', noble: 'Ton nom ouvre des portes, et certaines se referment derrière toi.', orphelin: 'Il n’y avait personne pour t’attendre à la maison, alors tu as appris à ne pas en avoir.',
    rue: 'Les ruelles t’ont tout appris : la faim, le mensonge, les visages qu’on évite.', artisan: 'Tes mains portent déjà la marque du travail, et ta famille compte sur elles.', marchand: 'Chez toi, tout se compte : les pièces, les regards, les promesses.',
    hameau: 'Loin du village, il n’y avait que le travail, le silence, et un horizon qui ne bougeait pas.', militaire: 'Discipline, uniformes, silence à table : on ne t’a jamais demandé ce que tu voulais.', savant: 'Tu lisais avant de marcher, et on te le reprochait rarement.', exile: 'Ta famille a fui quelque chose, et ne t’a jamais dit quoi.'
  };
  ST.open = function (S) {
    const pc = S.pc, V = A.VILLAGES[pc.village], c = A.ctx(S), out = [];
    if (S.arc && S.arc.id === 'seigetsu') {
      E.narr(S, [
        'La brume entrait par les volets, comme chaque matin à Kiri, comme si la ville respirait. Dans la grande maison du Mizukage, sur la colline basse qui domine les canaux, <nom> ouvrit les yeux avant l’aube.',
        'Il avait neuf ans. Il était le fils du chef du village et de sa seconde épouse, Yumi ; le demi-frère d’un garçon qui ne le regardait jamais en face ; et l’hôte d’une tortue géante à trois queues qui, depuis bientôt dix ans, dormait au fond de lui avec un œil entrouvert.',
        'Quelqu’un attendait derrière la porte. Il attendait toujours.'
      ].map((x) => A.say(x, c)), 'narr');
      E.note(S, 'Début de la chronique de Seigetsu Hōzuki, fils du Mizukage.');
      E.arrive(S, 'maison', { silent: true });
      EV.start(S, 'sg_1');
      return;
    }
    // réveil dans sa chambre : au domaine du clan, ou chez soi
    const org = A.originById(pc.origin), P = A.P, home = P.homeId(S), clanHome = home !== 'maison';
    S.world.hour = 6 + A.rand(3) * 0.5; S.loc.place = home;
    const brief = ((S.settings && S.settings.len) || (A.profile && A.profile.len)) === 'courte'; // début de partie bref : le lieu, l’heure et les présents sont dans la fiche de scène
    out.push(A.say(clanHome ? 'Tu ouvris les yeux dans ta chambre, au cœur du domaine du clan <clan.nom>, alors que les premières lueurs se levaient sur ' + V.nom + '. ' : 'Tu ouvris les yeux dans ta chambre, alors que les premières lueurs se levaient sur ' + V.nom + ', ' + V.surnom + '. ', Object.assign({}, c, { clan: A.CLANS[pc.clan] })) + ' ' + (org.line || ''));
    if (brief) {
      if (pc.jin) out.push(A.say('Au fond de <nom>, quelque chose de très vieux remua dans son sommeil : <bijuu>.', c));
      E.narr(S, out, 'narr'); E.note(S, 'Début de la chronique de ' + pc.name + ' à ' + V.court + '.'); E.arrive(S, home, { silent: true });
      (S.cast.family || []).slice(0, 3).forEach((id) => { const f = S.npcs[id]; if (f && f.alive !== false && S.scene.npcs.indexOf(id) < 0) S.scene.npcs.unshift(id); });
      S.scene.npcs = S.scene.npcs.slice(0, 4); S.visited[S.loc.village + '.' + home] = 1;
      E.narr(S, [A.say('#agenda.' + (pc.rankIdx <= 0 ? 'eleve' : 'shinobi') + '#', c)]); return;
    }
    if (pc.clan !== 'aucun') out.push(A.say('Le nom de <clan.nom> pèse sur ton épaule comme un manteau trop grand : « ' + A.CLANS[pc.clan].sub + ' ». Tu apprendras à le porter, ou à le fuir.', Object.assign({}, c, { clan: A.CLANS[pc.clan] })));
    if (S.flags.clanChef && S.npcs[S.flags.clanChef]) out.push('Ton nom compte ici : c’est ' + (S.npcs[S.flags.clanChef].sex === 'f' ? 'ta mère' : 'ton père') + ' qui dirige le clan.');
    if (pc.jin) out.push(A.say('Au fond de <nom>, quelque chose de très vieux remua dans son sommeil : <bijuu>. Pour l’instant, il ne dit rien. Il écoute.', c));
    out.push(A.say(V.accroche, c));
    E.narr(S, out, 'narr');
    E.note(S, 'Début de la chronique de ' + pc.name + ' à ' + V.court + '.');
    E.arrive(S, home, { silent: true });
    (S.cast.family || []).slice(0, 3).forEach((id) => { const f = S.npcs[id]; if (f && f.alive !== false && S.scene.npcs.indexOf(id) < 0) S.scene.npcs.unshift(id); });
    S.scene.npcs = S.scene.npcs.slice(0, 4);
    const vk = S.loc.village + '.' + home; S.visited[vk] = 0;
    const paras = A.sceneText(S).slice(1); S.visited[vk] = 1;
    const ppl = A.peopleText(S, S.scene.npcs.map((i) => S.npcs[i])); if (ppl.length) paras.push(ppl.join(' '));
    paras.push(A.say('#agenda.' + (pc.rankIdx <= 0 ? 'eleve' : 'shinobi') + '#', c));
    E.narr(S, paras);
  };

  /* ================= FAMILLE (action) ================= */
  A.bank('fam.scene', [
    '<npc.nom> était assis<npc.e> près de la fenêtre, et leva les yeux quand <nom> entra. Il n’y eut pas besoin de parler : le thé refroidissait, et ils le burent quand même.',
    'On mangea ensemble ce soir-là, dans le calme étrange des maisons où l’on s’aime sans le dire. <npc.nom> glissa dans l’assiette de <nom> le meilleur morceau, sans un mot.',
    '<npc.nom> raconta une histoire, une de ces histoires qu’on a déjà entendues et qu’on réclame quand même. <nom> s’endormit presque, la tête sur les genoux d’un souvenir.',
    '« Tu as grandi, » dit <npc.nom>, avec cet air de reproche tendre qu’ont les gens qui ne savent pas dire « je suis fier ».',
    '<npc.nom> répara quelque chose dans la maison sans qu’on le lui demande. En passant, une main sur l’épaule de <nom>, rapide, presque distraite : tout ce qu’il y avait à dire.',
    'Il y eut un silence agréable, de ceux qui n’ont pas besoin d’être comblés. <npc.nom> s’y installa comme dans un fauteuil.'
  ]);
  ST.family = function (S) {
    const ids = (S.cast.family || []).filter((i) => S.npcs[i] && S.npcs[i].alive !== false);
    if (!ids.length) return E.narr(S, ['La maison était vide.']);
    const n = S.npcs[A.pick(ids)];
    n.e = n.sex === 'f' ? 'e' : '';
    const key = 'fam_' + S.world.year + '_' + S.world.day;
    if (S.flags[key]) { E.narr(S, [A.say('<npc.nom> sourit : « On s’est déjà vus aujourd’hui, mais reste un peu. »', A.ctx(S, { npc: n }))]); E.advance(S, 0.5); return; }
    S.flags[key] = 1;
    E.narr(S, [A.say('#fam.scene#', A.ctx(S, { npc: n }))], 'narr');
    n.disp = A.clamp(n.disp + 5, -100, 100); n.met++;
    E.applyFx(S, { stress: -10, fat: -8, hp: 6 }); E.sys(S, '[stress −10 · repos]');
    E.advance(S, 1.5);
    if (S.arc && S.arc.id === 'seigetsu' && n.id === S.cast.yumi && !S.flags.yumi_secret && n.met >= 3) {
      S.flags.yumi_secret = 1;
      E.narr(S, ['Ce soir-là, Yumi s’attarda sur le seuil. « Un jour, tu comprendras pourquoi ton père a fait ce qu’il a fait, » murmura-t-elle. « Je ne te demande pas de lui pardonner. Seulement de te souvenir qu’il t’a aussi regardé grandir. » Elle ferma la porte avant que <nom> n’ait pu répondre.'].map((x) => A.say(x, A.ctx(S))));
      E.note(S, 'Yumi parle du sceau d’Isobu à demi-mot.');
    }
  };

  /* ================= CLAN (action) ================= */
  ST.clan = function (S) {
    const pc = S.pc;
    if (pc.clan === 'aucun') return E.archives(S);
    const C = A.CLANS[pc.clan], k = 'lessons_' + pc.clan, n = S.flags[k] || 0, c = A.ctx(S, { clan: C });
    S.flags[k] = n + 1;
    const elder = E.genNpc(S, { clan: pc.clan, role: 'ancien', disp: 10 });
    const lines = [
      'Un ancien du clan <clan.nom>, <npc.nom>, <npc.look>, reçut <nom> dans une salle sobre. « Ici, on commence par ce qui compte : savoir d’où tu viens. »',
      'La leçon fut brève et exigeante. <npc.nom> corrigea le placement de <nom>, à peine, d’un doigt : un petit geste, et le chakra se rangea mieux.',
      'On parla de la lignée, de ses fiertés, de ses fautes. <npc.nom> ne cacha pas les secondes : « Un clan qui oublie ses erreurs les refait. »'
    ];
    E.narr(S, [A.say(lines[Math.min(n, 2)], Object.assign({}, c, { npc: elder }))].concat(n === 2 ? ['*« Maintenant, tu es prêt à entendre ce qu’on ne dit pas dehors. »*'] : []));
    E.applyFx(S, { xp: 8 + n * 3, stat: { [n % 2 ? 'controle' : 'esprit']: n === 2 ? 1 : 0 }, fat: 6 });
    if (n >= 2 && C.secret && S.flags['clan_secret_' + pc.clan] === 0) { S.flags['clan_secret_' + pc.clan] = 1; E.sys(S, '🔓 Secret de clan appris : ' + C.secret); }
    if (n === 3 && C.tech && C.tech[0] && !pc.tech[C.tech[0]]) { E.addTech(pc, C.tech[0], true); E.sys(S, '✨ Technique de clan : ' + A.TECH[C.tech[0]].nom); }
    E.advance(S, 2);
  };

  /* ================= HUB & ARC ================= */
  const SG = [
    { id: 'sg_1', at: ['maison'], gap: 1, btn: 'Répondre à la porte', obj: 'Quelqu’un attend derrière la porte de ta chambre.' },
    { id: 'sg_2', at: ['academie'], gap: 1, btn: 'Premier cours à l’Académie', obj: 'Rends-toi à l’Académie de Kiri pour ton premier cours.' },
    { id: 'sg_3', at: ['maison'], gap: 2, btn: 'Le dîner de famille', obj: 'Rentre chez toi : le dîner du Mizukage réunira toute la famille.' },
    { id: 'sg_4', at: ['maison'], gap: 1, btn: 'S’endormir (le rêve)', obj: 'Dors chez toi : la bête a quelque chose à dire.', night: true },
    { id: 'sg_5', at: ['canaux'], gap: 2, btn: 'Les voix sur le canal', obj: 'Des enfants et des marins disparaissent dans la brume. Va voir les canaux.' },
    { id: 'sg_6', at: ['tour'], gap: 2, btn: 'La salle du Conseil', obj: 'Ton père tient conseil. Rends-toi à la Tour du Mizukage.' },
    { id: 'sg_7', at: ['theatre'], gap: 2, btn: 'La Nuit des Lanternes', obj: 'La fête des lanternes se prépare au Théâtre de la Brume.' },
    { id: 'sg_8', at: ['maison', 'tour'], gap: 1, btn: 'Le lendemain', obj: 'Ton père veut te voir.' }
  ];
  ST.SG = SG;
  ST.objective = (S) => { const a = S.arc; if (!a || a.id !== 'seigetsu' || a.done) return null; const b = SG[a.step]; return b ? b.obj : null; };
  ST.hub = function (S, L, ch) {
    const a = S.arc; if (!a || a.id !== 'seigetsu' || a.done) return;
    const b = SG[a.step]; if (!b || S.stats.days < a.wait) return;
    if (b.at.indexOf(S.loc.place) >= 0 && (!b.night || A.isNight(S.world.hour))) L.push(ch('story', '📜 ' + b.btn, 'story', b.id, 'Histoire principale', 'story'));
    else L.push(ch('obj', '🎯 Objectif', 'story', 'obj', b.obj + (b.night ? ' (la nuit)' : ''), 'story'));
  };
  ST.act = function (S, arg) {
    if (arg === 'obj') { const o = ST.objective(S); return E.narr(S, ['*' + (o || 'Rien de pressant.') + '*'].map((x) => A.say(x, A.ctx(S))), 'sys'); }
    EV.start(S, arg);
  };
  ST.after = function (S, key) {
    const a = S.arc; if (!a || a.id !== 'seigetsu') return;
    const i = SG.findIndex((x) => x.id === key); if (i < 0 || i < a.step) return;
    a.step = i + 1; a.wait = S.stats.days + (SG[i].gap || 1);
    if (S.flags.att_name && S.cast.attendant && S.npcs[S.cast.attendant]) { const n = S.npcs[S.cast.attendant]; n.nom = S.flags.att_name; n.full = n.nom; n.sin = S.flags.att_sin; }
    if (a.step >= SG.length) { a.done = true; E.note(S, 'Fin du premier chapitre. La suite ne s’écrit plus que par tes choix.'); E.sys(S, '📖 Chapitre I terminé. Le monde est à toi.'); }
  };

  /* ================= ARC DE SEIGETSU ================= */
  const att = (S) => ({ npc: S.npcs[S.cast.attendant], vars: { att: S.flags.att_name || 'l’homme sans nom' } });
  const kage = (S) => ({ npc: S.npcs[S.cast.kage], vars: { att: S.flags.att_name || 'l’homme sans nom' } });
  const SIN = (S) => S.flags.att_sin || 'colere';
  const SINTXT = { gourmandise: 'Il dévorait tout ce qui passait à sa portée, jusqu’à la nourriture des autres, comme si on lui avait mis un trou dans l’âme.', avarice: 'Il comptait tout, glanait tout, gardait ce qu’on lui confiait comme si on voulait le lui arracher.', colere: 'Une colère sourde brûlait sous sa peau : on la voyait dans les mâchoires, les poings, la façon de regarder les ombres.' };

  EV.add({ id: 'sg_1', trig: [], once: true,
    setup: (S) => { const n = E.genNpc(S, { clan: 'yokushin', sex: 'm', name: 'Sans-nom', age: 17, role: 'ninja', disp: 20, home: 'kiri.maison', fixed: 'attendant', traits: ['loyal', 'taciturne'] }); n.rel = 'serviteur'; S.cast.attendant = n.id; S.cast.family.push(n.id); return { npc: n }; },
    text: ['Il se tenait droit, comme on tient un garde-fou. Un garçon de dix-sept ans, peut-être, la peau grise d’un homme qui ne voit pas assez le soleil, un sceau noir enroulé autour du poignet comme un bracelet de lierre.', 'C’était un Yokushin : un de ces serviteurs que le clan Hōzuki « adoptait » à la naissance, et dont personne ne savait rien. Il n’avait pas de nom. Il avait été assigné à <nom> deux ans plus tôt, un matin, sans que personne n’explique pourquoi.', '« On m’a dit que c’était à vous de me nommer, » dit-il enfin, très bas. « Si vous le voulez. Si vous ne le voulez pas, je suis votre ombre, et c’est bien aussi. »'],
    ch: [
      { l: 'L’appeler Daichi (« grande terre »)', win: W('« Daichi, » répéta-t-il, comme on goûte un fruit. Pour la première fois, quelque chose passa sur son visage : pas un sourire, mais l’ombre d’un sourire possible. Plus tard dans la journée, <nom> le surprit à dévorer en cachette le déjeuner de trois domestiques.', { xp: 4, rel: 25, flag: { att_name: 'Daichi', att_sin: 'gourmandise' } }, { story: 'sg_1' }) },
      { l: 'L’appeler Gin (« argent »)', win: W('« Gin. » Il le répéta deux fois, les doigts serrés sur un fil invisible. Dans les jours qui suivirent, <nom> trouva des objets dans sa chambre qui n’y étaient pas : des boutons, des pièces, un peigne. Tout ce que Gin pouvait protéger, il le gardait pour lui.', { xp: 4, rel: 25, flag: { att_name: 'Gin', att_sin: 'avarice' } }, { story: 'sg_1' }) },
      { l: 'L’appeler Homura (« flamme »)', win: W('« Homura. » Il ne dit rien d’autre. Mais ce soir-là, <nom> l’entendit casser, dans la cour, trois tuiles à main nue, en silence, les yeux grands ouverts sur le noir.', { xp: 4, rel: 25, flag: { att_name: 'Homura', att_sin: 'colere' } }, { story: 'sg_1' }) },
      { l: '« Je ne te nommerai pas encore. »', win: W('« Comme vous voudrez. » Il baissa la tête. Peut-être était-ce du soulagement, peut-être une déception. <nom> ne sut pas. Il aurait tout le temps de le savoir.', { xp: 2, flag: { att_name: 'Sans-nom', att_sin: 'colere' } }, { story: 'sg_1' }) }
    ] });

  EV.add({ id: 'sg_2', trig: [], once: true,
    setup: (S) => ({ npc: E.genNpc(S, { role: 'instructeur', clan: 'karatachi', sex: 'm', age: 41, disp: -5, traits: ['cruel', 'discipliné'] }), vars: att(S).vars }),
    text: ['L’Académie de Kiri sentait la craie, le sel et le fer. On y apprenait à lire, à mentir, à tenir un kunai. Et, certains jours, à faire autre chose.', 'L’instructeur, <npc.nom> <npc.sur>, <npc.look>, ne fit même pas semblant d’être surpris de voir <nom>. « Le fils du Mizukage. Bien. Tu vas affronter ce garçon, là. Quand il demandera grâce, tu cesseras. S’il ne la demande pas, tu continueras. » Le garçon désigné avait six ans de moins que lui, ou presque, et déjà la lèvre en sang.'],
    ch: [
      { l: 'Refuser de frapper', st: 'volonte', dc: 12, win: W('« Non. » La salle se figea. <npc.nom> sourit, mince et froid. « Ah. Un doux. Il en faut. » Mais il n’insista pas. <nom> ne le savait pas encore, mais ce refus venait d’être consigné quelque part.', { xp: 9, flag: { sg_acad: 'doux' }, rel: -8, stress: 4 }, { story: 'sg_2' }), fail: W('« Non… » La voix se brisa. <npc.nom> eut un soupir et fit passer le garçon à un autre élève. <nom> resta debout, sans comprendre ce qu’il venait de perdre.', { xp: 3, flag: { sg_acad: 'doux' }, stress: 6 }, { story: 'sg_2' }) },
      { l: 'Se battre, avec retenue', win: W('Le garçon leva les poings. <nom> prit position.', {}, { combat: { spar: true, delta: -1, onWin: { t: '<nom> s’arrêta à la première demande. L’instructeur nota quelque chose, d’un air insatisfait.', fx: { xp: 8 }, next: 'sg_2b' }, onLose: { t: 'Un coup mal paré, et <nom> toucha le sol. <npc.nom> ne dit rien, mais le silence était un verdict.', fx: { xp: 3 }, next: 'sg_2b' } } }) },
      { l: 'Se battre jusqu’au bout', win: W('<nom> leva les poings, et l’instructeur eut un sourire de fauve.', {}, { combat: { spar: true, delta: -1, onWin: { t: '<nom> continua bien après que le garçon eut demandé grâce, jusqu’à ce que quelqu’un lui retienne le bras. L’instructeur approuva d’un hochement de tête. Quelque chose, en <nom>, se glaça un peu.', fx: { xp: 10, stress: 8 }, next: 'sg_2c' }, onLose: { t: 'Un coup mal paré, un genou qui cède. <nom> jura en silence.', fx: { xp: 3, stress: 6 }, next: 'sg_2c' } } }) }
    ] });
  EV.add({ id: 'sg_2b', trig: [], text: ['Après le cours, <nom> trouva, sur son pupitre, un morceau de papier plié en quatre : « On ne t’a pas oublié. – un camarade ». Quelque part dans la classe, un garçon rangeait ses affaires sans lever les yeux.'], ch: [{ l: 'Garder le mot', win: W('Il le glissa dans sa poche. Dans l’Académie de Kiri, un allié silencieux valait mieux qu’un cri.', { xp: 3, flag: { sg_acad: 'mesure' } }, { story: 'sg_2' }) }] });
  EV.add({ id: 'sg_2c', trig: [], text: ['Le garçon vaincu fut emmené à l’infirmerie, sans un mot. En sortant, <nom> croisa, dans le couloir, quelqu’un qui l’attendait : Sōgetsu, son demi-frère, adossé au mur, un sourire sans chaleur aux lèvres. « Pas mal. Père sera content. » Il s’éloigna sans attendre de réponse.'], ch: [{ l: 'Le regarder partir', win: W('<nom> ne sut jamais si c’était un compliment ou une menace. Chez les Hōzuki, c’était souvent la même chose.', { xp: 3, rel: -4, flag: { sg_acad: 'dur' } }, { story: 'sg_2' }) }] });

  EV.add({ id: 'sg_3', trig: [], once: true, setup: (S) => ({ npc: S.npcs[S.cast.kage], vars: att(S).vars }),
    text: ['La table était longue, d’un bois noir ciré. On y mettait peu de plats, et beaucoup de silence. Le Mizukage <npc.nom> présidait, droit, sans toucher à son riz. À sa droite, Hisame, la première épouse, qui ne regardait personne et voyait tout. À sa gauche, Yumi, les mains sur les genoux. Entre les deux, Sōgetsu, dix-sept ans, qui mangeait comme on exécute un devoir.', '« Seigetsu, » dit enfin son père. Le prénom, dans sa bouche, ressemblait à un inventaire. « Tu as été pris en défaut ce matin à l’Académie. Dis-moi pourquoi. »'],
    ch: [
      { l: 'Tenir tête calmement', st: 'charisme', dc: 12, win: W('« Parce que j’ai choisi, père. » Un instant, rien. Puis Tsukugetsu fit un petit geste de la main, comme on balaie une miette : « Bien. » Yumi relâcha lentement son souffle. Hisame, elle, reposa ses baguettes très doucement.', { xp: 9, rel: 12, flag: { sg_dinner: 'ferme' } }, { story: 'sg_3' }), fail: W('« Je… » La voix manqua. Tsukugetsu leva un sourcil. « Tu feras mieux la prochaine fois. » Rien de plus. Cela faisait plus mal que des cris.', { xp: 3, rel: -4, stress: 8, flag: { sg_dinner: 'faible' } }, { story: 'sg_3' }) },
      { l: 'Garder le silence', win: W('<nom> regarda son bol. Le silence s’étira, jusqu’à ce qu’il devienne un aveu. Hisame eut un petit sourire. Yumi pâlit. Tsukugetsu poursuivit comme si de rien n’était : « On en reparlera. »', { xp: 3, stress: 5, flag: { sg_dinner: 'silence' } }, { story: 'sg_3' }) },
      { l: 'Poser la question qui brûle : « Pourquoi moi, pour Isobu ? »', st: 'volonte', dc: 14, win: W('Le bruit d’une baguette qui tombe. Sōgetsu releva la tête. Hisame se figea. Tsukugetsu, après un long moment, répondit à voix très basse : « Parce que tu étais le seul qui pouvait survivre. » Yumi se leva et quitta la pièce. Ce soir-là, personne ne mangea plus.', { xp: 12, rel: 6, flag: { sg_dinner: 'verite' }, stress: 10, jin: { bond: 2 } }, { story: 'sg_3' }), fail: W('« Je ne répondrai pas à cette question à table. » La voix de Tsukugetsu ne laissait pas de place à la réplique. Hisame, en face, croisa le regard de <nom>, et sourit à peine.', { xp: 4, rel: -6, stress: 8, flag: { sg_dinner: 'interdit' } }, { story: 'sg_3' }) }
    ] });

  EV.add({ id: 'sg_4', trig: [], once: true,
    text: ['Le rêve commença par l’eau, comme toujours. Mais, cette fois, le couloir sans fin avait un plafond de coquille, et au bout, derrière des barreaux d’os blanc, un œil immense, patient, d’un vert de lac, s’ouvrit.', '« Tu as bien vieilli depuis la dernière fois, petit, » grogna Isobu. Sa voix avait la lenteur d’une marée. « Ton père m’a enfermé en toi comme on cache une dette. Ne crois pas que je lui en veuille. Je lui en veux à lui, pas à toi. »'],
    ch: [
      { l: '« Qu’est-ce que tu veux ? »', win: W('« Ce que veut une tortue ? De l’eau, du temps, qu’on me laisse tranquille. Et de la compagnie, parfois. » Un silence. « Mais je ne dis jamais la seconde. »', { xp: 7, jin: { bond: 5, rage: -5 }, flag: { sg_isobu: 'curieux' }, codex: 'kiri_isobu' }, { story: 'sg_4' }) },
      { l: '« Je ne te fais pas confiance. »', win: W('Isobu rit, un long rire grave qui fit trembler les barreaux. « Tant mieux. Ça t’évitera des déconvenues. Mais ne me mens pas, petit : je sens les mensonges. » Le rêve se déchira.', { xp: 5, jin: { bond: 1, rage: 4 }, flag: { sg_isobu: 'mefiant' } }, { story: 'sg_4' }) },
      { l: 'Se taire, et rester', win: W('<nom> s’assit, au pied des barreaux, sans rien dire. Isobu non plus. Ils passèrent ainsi le temps d’un rêve, côte à côte, sans pitié et sans haine. Ce fut, d’une manière étrange, le plus long échange qu’ils eurent jamais.', { xp: 8, jin: { bond: 7 }, flag: { sg_isobu: 'silence' }, stress: -6 }, { story: 'sg_4' }) }
    ] });

  EV.add({ id: 'sg_5', trig: [], once: true, setup: att,
    text: (S) => ['Un chapelet de lanternes oscillait au-dessus du canal, dans la brume. Des enfants et des marins disparaissaient ces dernières semaines : on retrouvait leurs bateaux, pas eux. On parlait des Karatachi, à voix très basse.', '<att> marchait à deux pas derrière <nom>, comme toujours. ' + SINTXT[SIN(S)], 'Au bord de l’eau, <nom> trouva une sandale d’enfant. Et, un peu plus loin, un fil de soie noire, pris dans un anneau d’amarrage : une corde de marionnettiste, ou d’assassin.'],
    ch: [
      { l: 'Suivre la piste du fil', st: 'perception', dc: 12, win: W('Le fil menait à une cale, sous un ponton, où un rideau de brume cachait une entaille dans la coque d’un bateau. À l’intérieur : des traces de sang, très anciennes, et un symbole fraîchement tracé, un œil fermé. <att> posa la main sur son épaule : « Il vaut mieux qu’on en reste là. » C’était la première fois qu’il lui touchait.', { xp: 12, rel: 12, flag: { sg_trace: 1 }, codex: 'kiri_karatachi' }, { story: 'sg_5' }), fail: W('Le fil se perdit dans la brume. <nom> tourna longtemps en rond, et <att> dut le ramener, d’une main ferme, jusqu’aux pavés.', { xp: 4, fat: 8, flag: { sg_trace: 0 } }, { story: 'sg_5' }) },
      { l: 'Demander à <att> ce qu’il en pense', win: W('<att> hésita longtemps. « Les Karatachi ne laissent pas de traces, » finit-il. « Celui qui laisse un fil l’a laissé exprès. » Il se tut, et son sceau, au poignet, sembla un instant plus sombre.', { xp: 7, rel: 15, flag: { sg_trace: 1 } }, { story: 'sg_5' }) },
      { l: 'Rapporter la sandale aux gardes', st: 'charisme', dc: 10, win: W('Le garde prit la sandale, nota quelque chose, et promit d’en parler en haut lieu. Il avait déjà un regard de quelqu’un qui a trop vu.', { xp: 5, rel: 5, flag: { sg_trace: 0 } }, { story: 'sg_5' }), fail: W('« On ne dérange pas les gardes pour une sandale, petit. Rentre chez toi. »', { xp: 2, stress: 3, flag: { sg_trace: 0 } }, { story: 'sg_5' }) }
    ] });

  EV.add({ id: 'sg_6', trig: [], once: true, setup: kage,
    text: ['La Tour du Mizukage sentait la cire, le fer froid et les décisions prises à voix basse. Dans la salle du Conseil de la Brume, on discutait derrière une porte à demi fermée. <nom> reconnut la voix de son père. Et celle d’Hisame.', '« …l’hôte du Sanbi est un risque, Mizukage. Ce n’est pas contre l’enfant : c’est contre le sceau. Un jour, le sceau s’affaiblira. » C’était Hisame. Un silence. Puis son père : « Le sceau tiendra. Je ne reviens pas sur ma décision. »'],
    ch: [
      { l: 'Écouter encore', st: 'perception', dc: 13, win: W('« …et si l’enfant disparaissait, » dit une troisième voix, un ancien du Conseil, très calme, « on pourrait sceller la bête ailleurs. Chez Sōgetsu, par exemple. » Un grincement de chaise. <nom> recula avant d’en entendre davantage. Il n’avait plus faim. Il avait peur, et c’était nouveau.', { xp: 14, flag: { sg_plot: 1 }, stress: 8, codex: 'kiri_mizukage' }, { story: 'sg_6' }), fail: W('Un plancher grinça. Les voix s’éteignirent. On ouvrit la porte : c’était un garde. « Rentre, petit. Ce n’est pas un lieu pour toi. »', { xp: 3, flag: { sg_plot: 0 } }, { story: 'sg_6' }) },
      { l: 'Entrer sans frapper', st: 'charisme', dc: 14, win: W('Les visages se tournèrent d’un seul mouvement. <nom> parla : « Si l’on parle de moi, j’aimerais être là. » Un silence. Tsukugetsu inclina la tête, presque avec respect. « Reste. » Ce fut, ce jour-là, la plus grosse victoire de sa vie.', { xp: 16, rel: 20, flag: { sg_plot: 2 }, stress: 4 }, { story: 'sg_6' }), fail: W('« Dehors, » dit son père, sans élever la voix. Les gardes l’escortèrent poliment. Hisame, au passage, esquissa un sourire.', { xp: 4, rel: -8, stress: 8, flag: { sg_plot: 0 } }, { story: 'sg_6' }) },
      { l: 'S’éloigner discrètement', win: W('<nom> recula sans bruit. Il y a des vérités qu’on ne veut pas connaître trop tôt.', { xp: 2, flag: { sg_plot: 0 } }, { story: 'sg_6' }) }
    ] });

  EV.add({ id: 'sg_7', trig: [], once: true, setup: att,
    text: ['La Nuit des Lanternes : des centaines de papiers lumineux dérivaient sur les canaux, et le Théâtre de la Brume avait ouvert ses grandes portes. On donnait une pièce sur Gendagetsu, premier Mizukage, et l’acteur en masque pâle déclamait : « La paix, mes amis, a toujours un prix. »', 'Au milieu de la foule, <att> se tenait près de <nom>, tendu comme une corde. Soudain, il se pencha : « Ne bougez pas. Trois silhouettes sur le toit. Elles ne regardent pas la pièce. »', 'Un frisson de brume. Puis, trois ombres tombèrent comme des gouttes.'],
    ch: [
      { l: 'Se battre, avec <att> à ses côtés', win: W('<att> bondit, et <nom> le suivit.', {}, { combat: { kind: 'assassin', nom: 'Assassin de la Brume', look: 'au masque blanc', delta: 1, noFlee: true, onWin: { t: 'Les trois ombres cessèrent de bouger. La foule hurlait, quelque part. Un des assassins, avant de mourir, murmura : « Pas nous… pas nous qui… » Il n’acheva pas.', fx: { xp: 20, rel: 20, rep: { kiri: 1 } }, next: 'sg_7b' }, onLose: { t: 'Tout devint noir un instant, puis une main immense se referma sur lui : <att> le tirait hors de la mêlée, saignant, farouche. Les ombres s’évanouirent.', fx: { hp: -6, rel: 25, stress: 8 }, next: 'sg_7b' } } }) },
      { l: 'Appeler la puissance d’Isobu', st: 'volonte', dc: 13, win: W('L’eau de tous les canaux frémit. <nom> sentit la chaleur monter, une carapace de chakra bleu qui se déroula sur ses épaules : trois queues d’eau claquèrent, et les trois ombres furent repoussées dans la nuit. Dans la foule, on cria, de joie ou de peur, il ne sut pas.', { xp: 22, jin: { bond: 6, rage: 15, seal: -4 }, rep: { kiri: 1 }, flag: { sg_nuit: 'isobu' } }, { next: 'sg_7b' }), fail: W('Isobu ne répondit pas assez vite. La poussée de chakra fut brutale, mal dirigée, et <nom> perdit pied. <att> dut le sauver à bout de bras.', { xp: 8, jin: { rage: 25, seal: -8 }, hp: -10, stress: 12, flag: { sg_nuit: 'isobu_rate' } }, { next: 'sg_7b' }) },
      { l: 'Fuir avec <att> dans la foule', st: 'vitesse', dc: 11, win: W('<att> saisit le bras de <nom> et l’entraîna entre les stands, dans le tumulte. Les ombres perdirent leur trace. Mais, derrière eux, quelqu’un cria : il y avait des morts.', { xp: 8, rel: 15, stress: 10, flag: { sg_nuit: 'fuite' } }, { next: 'sg_7b' }), fail: W('La foule bloqua le passage. Une lame frôla l’épaule de <nom>. <att> encaissa le coup suivant à sa place, et ne dit rien.', { xp: 4, hp: -8, rel: 30, stress: 12, flag: { sg_nuit: 'fuite' } }, { next: 'sg_7b' }) }
    ] });
  EV.add({ id: 'sg_7b', trig: [], setup: att,
    text: (S) => ['Quand l’agitation retomba, la brume avait un goût de métal. Des gardes, des médecins, des cris. Quelque part, <att> s’était assis sur une marche, le poing serré sur son sceau. ' + ({ gourmandise: 'Il avait l’air d’avoir faim, une faim qui n’avait rien à voir avec le ventre.', avarice: 'Il serrait quelque chose dans sa main : l’un des masques blancs, ramassé sans que personne ne le voie.', colere: 'Sa respiration était lente, trop lente : on voyait bien qu’il se retenait de tout casser.' }[SIN(S)]), '« Ils n’étaient pas Karatachi, » murmura-t-il enfin. « Ils portaient leur masque, mais pas leur manière. On a voulu qu’on le croie. »'],
    ch: [{ l: 'Le regarder, sans rien dire', win: W('<nom> hocha la tête. Quelqu’un à Kiri avait payé des assassins pour porter le masque d’un clan disparu. La seule question qui restait était : qui avait quelque chose à y gagner ?', { xp: 10, flag: { sg_masque: 1 } }, { story: 'sg_7' }) }] });

  EV.add({ id: 'sg_8', trig: [], once: true, setup: kage,
    text: (S) => ['Le lendemain, la Tour du Mizukage était pleine de gardes. Tsukugetsu reçut <nom> seul, dans un bureau trop vaste, les mains jointes derrière le dos. Il avait l’air d’avoir vieilli de dix ans en une nuit.', '« On a tenté de te tuer, » dit-il. « Ce n’est pas la première fois qu’on s’en prend à ma maison. Mais c’est la première fois qu’on s’en prend à toi. » Un temps. « Je n’ai jamais été un bon père. Je suis un bon Mizukage, ce qui est autre chose. Dis-moi ce que tu veux. »'],
    ch: [
      { l: '« Je veux comprendre. Dis-moi la vérité. »', st: 'charisme', dc: 12, win: W('Tsukugetsu s’assit lentement. « Isobu est ici pour que Kiri ne tombe pas. Il y a des gens qui veulent qu’il tombe, et d’autres qui voudraient qu’il serve ailleurs. Je ne sais pas encore lesquels sont dans ma maison. Tu es mon fils, et ma meilleure arme, et ma plus grande faute. Toutes les trois en même temps. » Un silence. « Je te dirai le reste quand tu seras prêt. »', { xp: 25, rel: 20, flag: { sg_fin: 'verite' }, codex: 'kiri_gendagetsu' }, { story: 'sg_8' }), fail: W('« Pas encore, » dit-il. « Tu apprendras. À ton heure. » La porte se referma sur une réponse qui n’en était pas une.', { xp: 8, rel: 4, flag: { sg_fin: 'verite' } }, { story: 'sg_8' }) },
      { l: '« Je veux apprendre à me défendre seul. »', win: W('Tsukugetsu eut un petit sourire, presque fier. « Alors tu commenceras demain avec Sōgetsu. Il n’aime pas ça, mais il le fera. » C’était, à sa manière, une bénédiction. Le début d’autre chose.', { xp: 20, rel: 12, stat: { force: 1 }, flag: { sg_fin: 'force' } }, { story: 'sg_8' }) },
      { l: '« Je veux sortir de cette maison. »', win: W('Un long silence. « Tu n’es pas prêt, » dit Tsukugetsu. « Mais tu as raison : il y a des vérités qu’on n’apprend pas ici. » Il hésita. « Reviens, quand tu auras vu le monde. » Pour la première fois, il y eut de l’amour dans sa voix, une chose maladroite, brute, honnête.', { xp: 18, rel: 5, flag: { sg_fin: 'depart' } }, { story: 'sg_8' }) }
    ] });
})();
