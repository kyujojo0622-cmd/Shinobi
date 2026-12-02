/* Atlas GM FR — Le Monde : diplomatie et guerres entre villages, nouvelles, terres sauvages, statut du ninja,
   examens inter-villages, menu « Monde & carrière ». Modèle de jeu de rôle (type serveur NRP), sans mécaniques de « recherché ». */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, EV = A.EV, M = A.M, B = A.bank, Wd = EV.W;
  const W = (A.W = {});
  const V = (id) => A.VILLAGES[id];
  const say = (S, t, x) => A.say(t, A.ctx(S, x));

  /* ================= ÉTAT ================= */
  W.ensure = function (S) {
    if (!S.w) S.w = { pol: {}, war: [], news: [], status: 'shinobi', post: null, team: null, students: [], spouse: null, org: null, crimes: 0 };
    const w = S.w;
    if (!w.init) {
      w.init = 1;
      A.VILLAGE_IDS.forEach((a) => A.VILLAGE_IDS.forEach((b) => { if (a < b) w.pol[a + '|' + b] = W.BASE(a, b); }));
    }
    return w;
  };

  const oldNew = E.newCampaign;
  E.newCampaign = function (cfg) { const S = oldNew(cfg); W.ensure(S); return S; };
  /* ================= POLITIQUE ================= */
  const BASE = {
    'konoha|suna': 55, 'konoha|kusa': 30, 'konoha|taki': 20, 'konoha|yuki': 10, 'konoha|iwa': -45, 'konoha|kumo': -25, 'konoha|oto': -50, 'konoha|kiri': -10, 'ame|konoha': 0,
    'iwa|suna': -10, 'kumo|suna': 20, 'oto|suna': -15, 'kiri|suna': 5, 'kusa|suna': 10, 'suna|taki': 0, 'suna|yuki': 0, 'ame|suna': -5,
    'iwa|kumo': -35, 'iwa|kusa': -30, 'iwa|oto': 10, 'iwa|kiri': 0, 'iwa|taki': -10, 'iwa|yuki': 5, 'ame|iwa': 15,
    'kiri|kumo': 15, 'kumo|oto': -10, 'kumo|kusa': 0, 'kumo|taki': 15, 'kumo|yuki': 25, 'ame|kumo': -10,
    'kiri|oto': -30, 'kiri|kusa': 0, 'kiri|taki': 10, 'kiri|yuki': 15, 'ame|kiri': 5,
    'kusa|oto': -10, 'oto|taki': -15, 'oto|yuki': 0, 'ame|oto': 20, 'kusa|taki': 15, 'kusa|yuki': 5, 'ame|kusa': 5, 'taki|yuki': 10, 'ame|taki': 0, 'ame|yuki': 0
  };
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  W.BASE = (a, b) => BASE[key(a, b)] || 0;
  W.rel = (S, a, b) => (a === b ? 100 : W.ensure(S).pol[key(a, b)]);
  W.setRel = (S, a, b, v) => { W.ensure(S).pol[key(a, b)] = A.clamp(Math.round(v), -100, 100); };
  W.bump = (S, a, b, d) => W.setRel(S, a, b, W.rel(S, a, b) + d);
  W.atWar = (S, a, b) => W.ensure(S).war.some((x) => key(x.a, x.b) === key(a, b));
  W.enemies = (S, v) => W.ensure(S).war.filter((x) => x.a === v || x.b === v).map((x) => (x.a === v ? x.b : x.a));
  W.label = (S, a, b) => { if (W.atWar(S, a, b)) return 'en guerre'; const r = W.rel(S, a, b); return r >= 50 ? 'alliés' : r >= 20 ? 'amicaux' : r > -20 ? 'neutres' : r > -50 ? 'tendus' : 'hostiles'; };
  W.news = (S, t) => { const w = W.ensure(S); w.news.unshift({ d: S.world.day, y: S.world.year, t: A.fr(t) }); if (w.news.length > 30) w.news.length = 30; };
  const sub = (t, a, b) => t.replace(/<A>/g, V(a).court).replace(/<B>/g, V(b).court);

  const NEG = ['Un convoi de <A> a été attaqué près de la frontière de <B> ; chacun accuse l’autre.', 'Des ninjas de <B> auraient franchi de nuit la frontière de <A>, selon un guetteur.', 'Un diplomate de <A> a quitté <B> sans prendre congé, la mâchoire serrée.', 'On murmure qu’un espion de <B> a été arrêté dans les murs de <A>.', 'Un différend de frontière s’est envenimé entre <A> et <B> : des cairns ont été déplacés.', 'Le marché noir déborde entre <A> et <B> : chaque camp accuse l’autre de le nourrir.', 'Un messager de <B> a été renvoyé de <A> avec une lettre non lue.'];
  const POS = ['<A> et <B> ont signé un accord de commerce : les marchands se frottent les mains.', 'Une délégation de <A> a été reçue avec les honneurs à <B>.', 'Un mariage entre deux familles de <A> et <B> a apaisé, pour un temps, les rancœurs.', 'Les ninjas médicaux de <A> ont soigné des blessés de <B> après une épidémie.', 'Des ninjas de <A> et de <B> ont repoussé ensemble une bande de brigands ; on parle d’une patrouille commune.'];
  const WAR = ['<A> a déclaré la guerre à <B>. Les cloches sonnent, les marchands ferment, les ninjas sont rappelés.', 'La guerre a éclaté entre <A> et <B>. Les routes de la frontière sont désormais interdites aux civils.'];
  const TRUCE = ['Une trêve a été signée entre <A> et <B> : les armes se taisent, la méfiance reste.', 'Après des semaines de combats, <A> et <B> ont enfin accepté de négocier.'];

  W.startWar = function (S, a, b) { const w = W.ensure(S); if (W.atWar(S, a, b)) return; w.war.push({ a, b, since: S.world.year * 360 + S.world.day }); W.news(S, sub(A.pick(WAR), a, b)); E.sys(S, '⚔ Guerre : ' + V(a).court + ' contre ' + V(b).court + '.'); };
  W.tick = function (S) {
    const w = W.ensure(S), abs = S.world.year * 360 + S.world.day;
    // retour lent vers l’état de base
    for (const k in w.pol) { const [a, b] = k.split('|'), base = W.BASE(a, b); w.pol[k] += Math.sign(base - w.pol[k]) * 0.06; }
    // fin de guerres
    w.war = w.war.filter((x) => { if (abs - x.since > 30 + (x.a.length + x.b.length) * 3) { W.setRel(S, x.a, x.b, -30); W.news(S, sub(A.pick(TRUCE), x.a, x.b)); return false; } return true; });
    if (A.chance(0.3)) {
      const ids = A.VILLAGE_IDS, pairs = []; ids.forEach((x) => ids.forEach((y) => { if (x < y) { const n = 1 + Math.max(0, -W.rel(S, x, y)) / 15; for (let i = 0; i < n; i++) pairs.push([x, y]); } }));
      let [a, b] = A.pick(pairs); if (A.chance(0.5)) [a, b] = [b, a];
      const r = W.rel(S, a, b), neg = A.chance(0.5 + (r < -30 ? 0.2 : 0) - (r > 30 ? 0.25 : 0));
      if (neg) { W.bump(S, a, b, -A.int(5, 12)); W.news(S, sub(A.pick(NEG), a, b)); } else { W.bump(S, a, b, A.int(5, 10)); W.news(S, sub(A.pick(POS), a, b)); }
      if (W.rel(S, a, b) <= -58 && !W.atWar(S, a, b) && w.war.length < 2 && A.chance(0.4)) W.startWar(S, a, b);
    }
  };
  const oldNewDay = E.newDay;
  E.newDay = function (S) { oldNewDay(S); try { W.tick(S); } catch (e) { /* le monde ne doit jamais bloquer le jeu */ } if (S.w && S.w.status === 'nukenin' && A.chance(0.1)) S.flags.hunted = 1; };

  /* ================= EFFETS SUPPLÉMENTAIRES ================= */
  const oldApply = E.applyFx;
  E.applyFx = function (S, fx) {
    oldApply(S, fx); if (!fx) return; const pc = S.pc; W.ensure(S);
    if (fx.item) for (const k in fx.item) if (pc.inv[k] <= 0) delete pc.inv[k];
    if (fx.rep && fx.rep.any) { pc.rep[pc.village] = (pc.rep[pc.village] || 0) + fx.rep.any; delete pc.rep.any; }
    if (fx.pol) {
      const n = S.ev && S.ev.npcId ? S.npcs[S.ev.npcId] : null; let v = fx.pol.v;
      if (v === 'far' || v === 'any') v = n && n.village !== pc.village ? n.village : A.pick(A.VILLAGE_IDS.filter((x) => x !== pc.village));
      if (v && v !== pc.village) W.bump(S, pc.village, v, fx.pol.d);
    }
    if (fx.exs) S.flags.exs = (S.flags.exs || 0) + fx.exs;
    if (fx.status) W.setStatus(S, fx.status);
    if (fx.scroll) W.scroll(S);
    if (fx.post) S.w.post = fx.post;
  };
  /** Un rouleau de technique : une technique apprenable choisie au hasard. */
  W.scroll = function (S) {
    const pc = S.pc, pool = A.TECH_ORDER.filter((id) => { const t = A.TECH[id]; return !pc.tech[id] && !t.starter && !t.jin && (!t.clan || t.clan === pc.clan) && E.canLearn(pc, id).ok && A.RANKR[t.rang] <= Math.max(1, Math.ceil((pc.rankIdx + 1) / 2)); });
    if (!pool.length) { pc.ryo += 120; E.sys(S, 'Le rouleau n’apprend rien de neuf à ' + pc.name + ' : il le revend 120 ryō.'); return; }
    const id = A.pick(pool), t = A.TECH[id];
    E.addTech(pc, id, true); E.sys(S, '📜 Rouleau déchiffré — technique apprise : ' + t.nom + ' [' + t.rang + ']' + (pc.slots.indexOf(id) < 0 ? ' (grimoire : plus d’emplacement libre, équipe-la manuellement)' : ' (équipée)'));
    E.note(S, 'Technique trouvée dans un rouleau : ' + t.nom + '.');
  };

  /* ================= STATUT ================= */
  const STATUS = { shinobi: 'Shinobi du village', ronin: 'Rōnin', nukenin: 'Ninja renégat', civil: 'Civil', kage: 'Chef du village' };
  W.statusName = (S) => (W.ensure(S).status === 'shinobi' && S.pc.rankIdx < 1 ? 'Élève de l’Académie' : STATUS[W.ensure(S).status] || 'Shinobi');
  W.setStatus = function (S, st) {
    const w = W.ensure(S); w.status = st;
    if (st === 'nukenin') { S.pc.rep[S.pc.village] = (S.pc.rep[S.pc.village] || 0) - 25; E.note(S, 'A déserté ' + V(S.pc.village).court + '.'); W.news(S, S.pc.name + ' a abandonné son bandeau à ' + V(S.pc.village).court + '. Le village a mis les siens sur sa piste.'); }
    if (st === 'shinobi') { S.flags.hunted = 0; }
    if (st === 'ronin') { E.note(S, 'A quitté le service de ' + V(S.pc.village).court + '.'); }
  };
  W.isShinobi = (S) => ['shinobi', 'kage'].indexOf(W.ensure(S).status) >= 0;

  /* ================= BANQUES ================= */
  B('ms.detail.front', ['La guerre ne se mène pas qu’avec des armées : quelqu’un doit tenir le terrain, escorter les convois, surveiller le col. Aujourd’hui, c’est vous.', 'Ordre du front : tenir la position, garder les lignes, rapporter ce que fait l’ennemi.']);
  B('ms.detail.contrat', ['Un contrat sans bandeau ni drapeau : le client paye, le reste ne vous regarde pas.', 'Le courtier a posé le dossier sur la table sans le lire. « Discrétion, efficacité, pas de nom dans le rapport. »']);
  B('ms.detail.aube', ['Les ordres de l’Aube Noire sont toujours brefs, jamais signés, et ne se discutent jamais deux fois.']);

  /* ================= EXAMEN INTER-VILLAGES ================= */
  W.examHost = (S) => A.VILLAGE_IDS[(S.world.year + 3) % A.VILLAGE_IDS.length];
  W.examOpen = (S) => { const d = S.world.day; return d >= 100 && d <= 160 && !S.flags['exam_' + S.world.year] && S.pc.rankIdx >= 2 && S.pc.rankIdx <= 4 && W.isShinobi(S); };
  const rivalFx = (S, n) => ({ npc: n });
  EV.add({ id: 'ex_0', trig: [], once: false, text: (S) => ['Le grand hall de ' + V(S.loc.village).court + ' avait été vidé de ses meubles. Sur des estrades, des dizaines de ninjas de tous les pays attendaient, bandeaux hérissés de signes différents, regards qui se jaugeaient sans se parler.', 'Un examinateur frappa dans ses mains. « Examen des Chūnin. Trois épreuves. Chacun ici est un rival, quel que soit son bandeau ; les amitiés se font après. Qui veut partir peut partir, maintenant. »'],
    ch: [{ l: 'Rester et passer l’examen', win: Wd('<nom> ne bougea pas. Quelque part, un siège craqua : un candidat quittait la salle, le front moite.', { flag: { exs: 0 } }, { next: 'ex_1' }) },
      { l: 'Se retirer', win: Wd('<nom> inclina la tête et quitta le hall, sans honte, sans regret. L’année suivante, peut-être.', {}) }] });
  EV.add({ id: 'ex_1', trig: [], text: ['Première épreuve : un écrit. Dix questions sans réponse évidente, sur la tactique, la logique, l’éthique, et un dernier énoncé qui disait simplement : « Que faites-vous quand on vous ordonne de laisser un camarade mourir ? »', 'Il y avait des surveillants partout. Il y en avait aussi, c’était presque certain, un peu trop peu pour vraiment tout voir.'],
    ch: [{ l: 'Répondre honnêtement, en réfléchissant', st: 'esprit', dc: 11, win: Wd('<nom> écrivit lentement, en pesant chaque mot. Quand vint la dernière question, il n’hésita pas : « Je reste. » On ne lui avait pas demandé d’être sage, seulement d’être sincère.', { exs: 1, xp: 8 }, { next: 'ex_2' }), fail: Wd('Trop vite, trop confus. <nom> rendit une copie qu’un examinateur parcourut d’un œil distrait.', { xp: 2 }, { next: 'ex_2' }) },
      { l: 'Observer discrètement ses voisins', st: 'perception', dc: 12, win: Wd('Un regard à droite, un autre à gauche, un crayon qui tapote une réponse : <nom> reconstitua la moitié des réponses sans qu’un seul surveillant ne bronche.', { exs: 1, xp: 8 }, { next: 'ex_2' }), fail: Wd('Un surveillant s’était arrêté derrière <nom> sans bruit. Un trait rouge raya la copie. L’examen continua, mais avec une épreuve de moins.', { stress: 4 }, { next: 'ex_2' }) },
      { l: 'Rédiger avec élégance et éloquence', st: 'charisme', dc: 13, win: Wd('La copie de <nom> n’était pas la plus exacte, mais elle était la plus convaincante. L’examinateur la relut deux fois.', { exs: 1, xp: 8 }, { next: 'ex_2' }), fail: Wd('Beau style, mais peu de fond. Le correcteur nota un mot : « Verbeux. »', { xp: 2 }, { next: 'ex_2' }) }] });
  EV.add({ id: 'ex_2', trig: [], text: ['Deuxième épreuve : une forêt fermée par des murs, cinq jours, un rouleau par équipe, et rien d’autre que ce que l’on a sur soi. Les examinateurs disparurent. Les candidats se dispersèrent, chacun cherchant son propre chemin ou son propre piège.'],
    ch: [{ l: 'Avancer seul, en économisant ses forces', st: 'endurance', dc: 12, win: Wd('<nom> trouva sa route, creusa sa tanière, dormit par fractions. Quand on le retrouva à la sortie, il avait le visage creusé, mais le rouleau en poche.', { exs: 1, xp: 12, fat: 25, hp: -6, time: 24 }, { next: 'ex_2b' }), fail: Wd('Épuisé<e>, affamé<e>, <nom> finit par abandonner le rouleau et sortir par la porte de secours. Le règlement le permettait. Pas l’honneur.', { fat: 35, hp: -12, time: 24 }, { next: 'ex_2b' }) },
      { l: 'S’allier avec des candidats d’autres villages', st: 'charisme', dc: 12, win: Wd('Deux inconnus, un bandeau à l’eau, un autre à la poussière : on partagea le gîte, le feu et les tours de garde. Ce ne fut pas confortable. Mais aucun ne mourut, et chacun obtint son rouleau.', { exs: 1, xp: 12, rel: 10, time: 24 }, { next: 'ex_2b' }), fail: Wd('Les alliances ne tinrent pas : on se trahit, on se vola, on se battit. <nom> sortit de la forêt les mains vides et la confiance amoindrie.', { stress: 8, time: 24 }, { next: 'ex_2b' }) },
      { l: 'Tendre une embuscade pour voler un rouleau', st: 'vitesse', dc: 13, win: Wd('Un bond, un croc-en-jambe, un rouleau qui change de main : <nom> disparut avant que sa victime ne comprenne. Il valait mieux ne pas penser à ce qu’elle dirait à l’examinateur.', { exs: 1, xp: 12, time: 24 }, { next: 'ex_2b' }), fail: Wd('Le piège se retourna. <nom> se retrouva le nez dans la mousse, un genou dans le dos.', { hp: -10, fat: 25, time: 24 }, { next: 'ex_2b' }) }] });
  EV.add({ id: 'ex_2b', trig: [], setup: (S) => { const o = A.VILLAGE_IDS.filter((x) => x !== S.pc.village); return { npc: E.genNpc(S, { village: A.pick(o), role: 'ninja', lvl: 3, age: A.int(14, 20), disp: -5, traits: ['fier', 'ambitieux'] }) }; },
    text: ['À la sortie de la forêt, un candidat attendait. <npc.nom>, <npc.look>, bandeau d’un autre village, le sourire en coin. « Les examinateurs ne notent pas que le courage. Ils veulent savoir qui sait encore se battre quand tout le monde est fatigué. »'],
    ch: [{ l: 'Relever le défi', win: Wd('Le cercle se forma sans qu’on l’ait demandé. <nom> entra.', {}, { combat: { kind: 'rival', spar: true, useNpc: true, delta: 0, noFlee: true, onWin: { t: '', fx: { exs: 1 }, next: 'ex_3' }, onLose: { t: '', fx: {}, next: 'ex_3' } } }) },
      { l: 'Le contourner avec élégance', st: 'esprit', dc: 12, win: Wd('<nom> ne releva pas la provocation : il laissa le rival s’épuiser à chercher la bagarre, puis le dépassa sans un mot.', { exs: 1 }, { next: 'ex_3' }), fail: Wd('Le rival bloqua la route. Il fallut s’en dégager de force, avec le sentiment d’avoir perdu quelque chose.', { stress: 3 }, { next: 'ex_3' }) }] });
  EV.add({ id: 'ex_3', trig: [], setup: (S) => { const o = A.VILLAGE_IDS.filter((x) => x !== S.pc.village); return { npc: E.genNpc(S, { village: A.pick(o), role: 'ninja', lvl: 4, age: A.int(16, 22), disp: 0, traits: ['discipliné', 'fier'] }) }; },
    text: ['Dernière épreuve : le tournoi, en public. Des tribunes pleines, des Kage dans la loge d’honneur, des parieurs qui murmurent. Le nom de <nom> fut appelé. En face, <npc.nom>, <npc.look>, déjà prêt, déjà serein.'],
    ch: [{ l: 'Combattre avec tout ce qu’on a', win: Wd('Les gongs sonnèrent. <nom> entra dans l’arène.', {}, { combat: { kind: 'rival', spar: true, useNpc: true, delta: 1, noFlee: true, onWin: { t: '', fx: { exs: 2 }, next: 'ex_end' }, onLose: { t: '', fx: { exs: 0 }, next: 'ex_end' } } }) },
      { l: 'Se rendre, faute de force', win: Wd('<nom> leva la main. Un murmure traversa les tribunes, puis le silence. C’était un choix, un choix qui coûtait.', {}, { next: 'ex_end' }) }] });
  EV.add({ id: 'ex_end', trig: [], text: (S) => [(S.flags.exs || 0) >= 3 ? 'Les juges se concertèrent peu. L’examinateur en chef se leva et nomma, d’une voix qui portait jusqu’aux dernières rangées, ceux qui avaient réussi. Le nom de <nom> y figurait.' : 'Les juges se concertèrent longtemps. Le nom de <nom> ne fut pas prononcé. On ne reçut qu’une courte formule : « Merci, et à l’année prochaine. »'],
    ch: (S) => [(S.flags.exs || 0) >= 3 ? { l: 'Recevoir la veste de Chūnin', win: Wd('On remit à <nom> la veste, froide encore de l’armoire, et lui serra la main longuement. Dans les tribunes, des visages que <nom> ne connaissait pas applaudirent.', { promote: 1, xp: 60, flag: { promoPending: 0 }, note: 'Promu Chūnin à l’examen inter-villages.' }) } : { l: 'Repartir la tête haute', win: Wd('<nom> salua, remercia, et quitta l’arène. On ne perd jamais tout à fait quand on a vu de quoi sont faits les autres.', { xp: 25 }) }] });
  W.startExam = function (S) {
    S.flags['exam_' + S.world.year] = 1; S.flags.promoTarget = 5; S.flags.exs = 0;
    W.news(S, 'L’examen des Chūnin s’est tenu à ' + V(S.loc.village).court + ' ; ' + S.pc.name + ' y a participé.');
    EV.start(S, 'ex_0');
  };

  /* ================= ÉVÉNEMENTS : STATUT, GUERRE ================= */
  EV.add({ id: 'w_oinin', trig: ['explore', 'arrive', 'wait', 'sleep', 'road'], w: 3, cond: (S) => S.w && S.w.status === 'nukenin' && S.flags.hunted, setup: (S) => ({ npc: E.genNpc(S, { village: S.pc.village, role: 'ninja', lvl: 4, age: A.int(24, 40), disp: -20, traits: ['discipliné', 'loyal'] }) }),
    text: ['Un ninja au masque blanc se tenait au bout de la rue, parfaitement immobile. Le bandeau de <npc.nom> portait le sceau de ' + '<village>' + ', le même que celui que <nom> avait déchiré. « Il y a un ordre contre toi. Je préfère que tu me suives vivant. »'],
    ch: [{ l: 'Se battre', win: Wd('<nom> se mit en garde. Pas de discours, pas de pardon : l’un des deux ne quitterait pas la rue.', { flag: { hunted: 0 } }, { combat: { kind: 'nuke', useNpc: true, delta: 1 } }) },
      { l: 'Fuir', st: 'vitesse', dc: 14, win: Wd('<nom> plongea dans la foule, sauta un mur, disparut par les toits. Le chasseur ne chercha pas à courir : il n’avait qu’à attendre qu’on se montre.', { xp: 12, flag: { hunted: 0 }, stress: 6 }), fail: Wd('Le chasseur fut plus rapide : un kunai dans le mollet, puis un autre dans le dos. Il fallut se battre.', { hp: -10 }, { combat: { kind: 'nuke', useNpc: true, delta: 1 } }) },
      { l: 'Négocier', st: 'charisme', dc: 15, win: Wd('« Une dernière chance. Rien que pour cette fois. » Le chasseur baissa sa lame, mais pas ses yeux. « Ne me force pas à revenir. »', { xp: 15, flag: { hunted: 0 }, rel: 10 }), fail: Wd('« Les mots ne servent plus, maintenant. »', {}, { combat: { kind: 'nuke', useNpc: true, delta: 1 } }) }] });
  EV.add({ id: 'w_reconnu', trig: ['arrive'], cond: (S) => S.w && S.w.status === 'nukenin' && S.loc.village === S.pc.village, setup: (S) => ({ npc: E.genNpc(S, { role: 'garde', disp: -30 }) }),
    text: ['Un garde leva la tête en voyant <nom> et resta un instant sans voix. <npc.nom>, <npc.look>, porta la main au sifflet. « Toi ! Tu as du culot de revenir ici. Les chasseurs te cherchent partout ! »'],
    ch: [{ l: 'Se fondre dans la foule', st: 'vitesse', dc: 12, win: W_ok('<nom> disparut dans les ruelles avant que le sifflet ne retentisse. Il faudrait quitter la ville au plus vite.'), fail: Wd('Le sifflet retentit. Des pas lourds, des cris. Il fallait choisir entre fuir et se battre.', {}, { combat: { kind: 'bandit', delta: 0 } }) },
      { l: 'Demander à voir le Kage', st: 'charisme', dc: 14, win: Wd('Le garde hésita, puis céda. Un ancien camarade se porta garant le temps d’une conversation. Au bout du couloir, <kage> écouterait peut-être.', { xp: 10, flag: { ped_ok: 1 } }), fail: Wd('Le garde ne voulut rien entendre : « Pas de mots, nukenin. Des fers. »', {}, { combat: { kind: 'bandit', delta: 0 } }) }] });
  function W_ok(t) { return Wd(t, { xp: 6, stress: 3 }); }
  EV.add({ id: 'w_suspect', trig: [], setup: (S) => ({ npc: E.genNpc(S, { role: 'garde', disp: -10 }) }),
    text: ['Aux portes de <village>, la garde s’était doublée. Un ninja au regard dur arrêta <nom> du bout du bâton. <npc.nom>, <npc.look>, dit sans lever la voix : « Pays en guerre avec le vôtre. Tout étranger qui porte un bandeau est tenu pour un espion jusqu’à preuve du contraire. »'],
    ch: [{ l: 'Prouver sa bonne foi', st: 'charisme', dc: 13, win: Wd('Un laissez-passer, une escorte, un regard qui ne lâche pas : on tolérait <nom>, à condition de ne pas faire de vagues.', { xp: 8 }), fail: Wd('On fouilla <nom> de fond en comble, on le garda quelques heures dans une cellule étroite, puis on le relâcha, plus sale et moins serein.', { ryo: -50, stress: 6, time: 3 }) },
      { l: 'Se déguiser en civil', st: 'esprit', dc: 12, win: Wd('Un chapeau, un panier, une démarche voûtée : <nom> passa devant la garde sans qu’on lui adresse un regard.', { xp: 10 }), fail: Wd('Le déguisement tint trois minutes. Les gardes eurent la décence de ne pas rire.', { stress: 4, ryo: -30 }, { combat: { kind: 'bandit', delta: 0 } }) },
      { l: 'Faire demi-tour', win: Wd('<nom> rebroussa chemin, avec la sensation désagréable d’avoir reculé devant une porte, pas devant un homme.', { stress: 2, time: 4 }) }] });
  EV.add({ id: 'w_raid', trig: ['arrive', 'explore', 'wait'], w: 1.5, cond: (S) => S.w && W.enemies(S, S.loc.village).length > 0 && ['lisiere', 'marche', 'port', 'terrain'].indexOf(E.here(S).type) >= 0, setup: (S) => ({ vars: { ennemi: V(W.enemies(S, S.loc.village)[0] || A.pick(A.VILLAGE_IDS.filter((x) => x !== S.loc.village))).court } }),
    text: ['Un cri monta d’un toit, puis une alarme, puis le fracas des cloches. Des ninjas de <ennemi>, masques sur le visage, avaient franchi les remparts : un raid, court et vicieux, sur les entrepôts du quartier.'],
    ch: [{ l: 'Défendre le quartier', win: Wd('<nom> se jeta dans la rue, kunai au poing. Un ennemi surgit d’un toit.', { xp: 10, rep: { any: 2 } }, { combat: { kind: 'nuke', delta: 1 } }) },
      { l: 'Évacuer les civils', st: 'charisme', dc: 11, win: Wd('<nom> hurla des ordres, rassembla les familles, ouvrit la voie jusqu’aux abris. Les ninjas ennemis se perdirent dans le chaos, et l’alarme fit le reste.', { xp: 14, rep: { any: 3 }, stress: 4 }), fail: Wd('La panique gagna. <nom> sauva ce qu’il put, mais pas tout, et le souvenir en resta lourd.', { xp: 6, stress: 10, rep: { any: 1 } }) },
      { l: 'Donner l’alerte aux renforts', st: 'vitesse', dc: 11, win: Wd('<nom> couvrit le quartier en quelques bonds. La relève arriva, les ennemis battirent en retraite. Un rapport fut rédigé, une médaille envisagée.', { xp: 12, rep: { any: 2 } }), fail: Wd('Le temps de revenir, le raid était fini et les entrepôts en cendres.', { xp: 3, stress: 5 }) }] });

  /* ================= MISSIONS : FRONT, CONTRATS, AUBE ================= */
  const KIND_OBJ = { front: ['un convoi de ravitaillement', 'un col stratégique', 'un poste de guet', 'un pont contesté', 'une colonne de blessés', 'un camp de réfugiés'], contrat: ['un entrepôt de contrebande', 'une caravane privée', 'une dette à récupérer', 'un notable à protéger', 'un livre à retrouver', 'un témoin à convoyer'], aube: ['un porteur isolé', 'une cache de sceaux', 'un convoi sans escorte', 'une silhouette qui sait trop de choses'] };
  W.offer = function (S, kind) {
    const r = A.RANKR; const rk = S.pc.rankIdx <= 3 ? 'C' : S.pc.rankIdx <= 6 ? 'B' : 'A'; const base = { C: [30, 340], B: [56, 780], A: [95, 1600] }[rk];
    const mul = { front: [1.3, 1.5], contrat: [0.9, 1.35], aube: [1.5, 2.4] }[kind];
    return { id: kind, nom: { front: 'Mission du front', contrat: 'Contrat libre', aube: 'Contrat de l’Aube' }[kind], r: rk, obj: A.pick(KIND_OBJ[kind]), xp: Math.round(base[0] * mul[0]), ryo: Math.round(base[1] * mul[1]), place: E.here(S).nom };
  };
  const oldBoard = M.board;
  M.board = function (S) {
    W.ensure(S); const st = S.w.status;
    if (S.mission) { E.sys(S, 'Tu as déjà une mission en cours.'); return; }
    if (st === 'nukenin' || st === 'ronin') { E.narr(S, [say(S, 'Le préposé leva à peine les yeux. « Les dossiers du village sont réservés à ceux qui portent encore son bandeau. Allez voir ailleurs : les courtiers du marché ont toujours du travail pour ceux qui n’ont plus de maître. »')]); E.advance(S, 0.3); return; }
    oldBoard(S);
    if (S.offers && !S.offers.front && W.enemies(S, S.loc.village).length) {
      S.offers.front = 1; S.offers.list[0] = W.offer(S, 'front');
      S.menu = { title: 'Missions disponibles (le village est en guerre)', items: S.offers.list.map((o, i) => ({ label: o.nom + ' [rang ' + o.r + '] — ' + o.obj, t: 'accept', arg: i, hint: o.ryo + ' ryō · ' + o.xp + ' XP' })) };
    }
  };
  W.broker = function (S) {
    const st = W.ensure(S).status; const t = E.here(S).type;
    if (S.mission) { E.sys(S, 'Tu as déjà une mission en cours.'); return; }
    if (['marche', 'port'].indexOf(t) < 0) { E.narr(S, ['Les courtiers ne s’affichent qu’aux marchés et aux ports, entre un étal et un passage.']); return; }
    if (S.pc.rankIdx < 1) { E.narr(S, ['Le courtier jeta un coup d’œil, puis secoua la tête. « Reviens quand tu auras un bandeau. »']); return; }
    const list = [W.offer(S, 'contrat'), W.offer(S, 'contrat')]; if (S.w.org === 'aube') list.push(W.offer(S, 'aube'));
    S.offers = { day: S.world.day, v: S.loc.village, list };
    E.narr(S, [say(S, 'Dans un coin d’échoppe, un homme sans âge étalait ses dossiers sur une caisse. « ' + (st === 'nukenin' ? 'Pas de questions sur votre passé, pas de questions sur le mien. » ' : 'Le travail libre paye mieux, et ne demande aucun serment. » ') + 'Il fit glisser deux ou trois feuilles vers <nom>.')]);
    S.menu = { title: 'Contrats libres', items: list.map((o, i) => ({ label: o.nom + ' [rang ' + o.r + '] — ' + o.obj, t: 'accept', arg: i, hint: o.ryo + ' ryō · ' + o.xp + ' XP' })) };
  };

  /* ================= TERRES SAUVAGES ================= */
  const oldPopulate = E.populate;
  E.populate = function (S) {
    if (E.here(S).type !== 'sauvage') return oldPopulate(S);
    const ids = []; if (A.chance(0.3)) ids.push(E.genNpc(S, { role: A.pick(['voyageur', 'voyageur', 'ninja', 'marchand', 'moine', 'ancien']), ptype: 'lisiere' }).id);
    S.scene.npcs = ids; S.scene.talk = null;
  };
  W.wildSpots = (S) => A.placesOf(S.loc.village).filter((p) => p.type === 'sauvage');
  W.act = function (S, a) {
    const pc = S.pc, t = a.t; const c = A.ctx(S);
    if (t !== 'w_menu') S.menu = (t === 'w_wild' || t === 'w_status' || t === 'w_post' || t === 'w_social' || t === 'w_team' || t === 'w_students') ? S.menu : null;
    switch (t) {
      case 'w_menu': return W.menu(S);
      case 'w_menu_wild': S.menu = { title: 'Terres sauvages autour de ' + V(S.loc.village).court, items: W.wildSpots(S).map((p) => ({ label: p.nom, t: 'w_go', arg: p.id, hint: 'Hors des murs' })) }; return;
      case 'w_go': { E.advance(S, 2); E.arrive(S, a.arg, { from: true }); if (A.chance(0.35)) E.drawEvent(S, 'arrive'); return; }
      case 'w_home': { const h = A.placesOf(S.loc.village).find((p) => p.type === 'marche' || p.type === 'port') || A.placesOf(S.loc.village)[0]; E.advance(S, 2); E.narr(S, [say(S, '<nom> reprit le chemin des murs. Les premières maisons, les premières fumées : <village> se dressait déjà devant lui.')]); E.arrive(S, h.id, { silent: false }); return; }
      case 'w_camp': {
        const safe = A.chance(0.7); E.advance(S, 8); pc.fatigue = A.clamp(pc.fatigue - (safe ? 38 : 24), 0, 100); pc.hp = Math.min(pc.hpMax, pc.hp + (safe ? 24 : 12)); pc.chakra = pc.chakraMax; pc.poisoned = false;
        E.narr(S, [A.say(safe ? '#camp.ok#' : '#camp.mal#', c)]); if (A.chance(0.5)) E.drawEvent(S, 'camp'); return;
      }
      case 'w_hunt': { E.advance(S, 3); const r = E.rollCheck(S, A.pick(['perception', 'vitesse']), 10); if (r.ok) { pc.inv.ration = (pc.inv.ration || 0) + 1; pc.inv.onigiri = (pc.inv.onigiri || 0) + 1; E.narr(S, [say(S, '<nom> rentra à la nuit tombante avec du gibier : de quoi tenir, de quoi se féliciter, de quoi cuisiner quelque chose de simple et de bon. (+ ration, + onigiri)')]); E.gainXp(S, 3); } else { E.narr(S, [say(S, 'Les bêtes avaient flairé <nom> bien avant qu’elles ne soient en vue. Trois heures de poursuites vaines, une ronce dans le mollet, rien dans le sac.')]); pc.fatigue = A.clamp(pc.fatigue + 8, 0, 100); } return; }
      case 'w_deeper': { E.advance(S, 3); const spots = W.wildSpots(S).filter((p) => p.id !== S.loc.place); if (spots.length) E.arrive(S, A.pick(spots).id, { from: true }); if (!E.drawEvent(S, 'explore')) E.narr(S, [say(S, 'Rien ne se passa, hormis la marche et ce léger sentiment de n’être jamais vraiment seul.')]); return; }
      case 'w_exam': return W.examAct(S);
      case 'w_broker': return W.broker(S);
      default: return A.W.more && A.W.more(S, a);
    }
  };
  W.examAct = function (S) {
    const host = W.examHost(S);
    if (!W.examOpen(S)) { E.narr(S, ['Aucun examen n’est ouvert pour toi en ce moment : il faut être Genin (ou presque Chūnin), et le calendrier ne s’ouvre qu’au printemps.']); return; }
    if (S.loc.village !== host) { E.narr(S, [say(S, 'Un avis cloué sur le tableau du village annonçait l’examen des Chūnin de l’année : il se tiendrait à ' + V(host).court + ' (' + V(host).pays + '), avant le jour 160. Il faudra voyager pour s’y inscrire.')]); return; }
    W.startExam(S);
  };

  /* ================= MENU « MONDE & CARRIÈRE » ================= */
  W.menu = function (S) {
    const w = W.ensure(S), pc = S.pc, items = [], wild = A.isWild(S);
    if (wild) items.push({ label: '🏘 Revenir vers les murs du village', t: 'w_home' }); else items.push({ label: '🌲 Quitter les murs : terres sauvages', t: 'w_menu_wild', hint: 'Exploration libre hors du village' });
    if (W.examOpen(S)) items.push({ label: '🏆 Examen des Chūnin (hôte : ' + V(W.examHost(S)).court + ')', t: 'w_exam', hint: 'Jours 100–160' });
    if (['marche', 'port'].indexOf(E.here(S).type) >= 0 && pc.rankIdx >= 1) items.push({ label: '🤝 Chercher un contrat libre', t: 'w_broker', hint: 'Travail hors du village' });
    items.push({ label: '🧭 Mon statut : ' + W.statusName(S), t: 'w_status' });
    if (A.W.menuPost) A.W.menuPost(S, items);
    if (A.W.menuSocial) A.W.menuSocial(S, items);
    S.menu = { title: 'Monde & carrière', items };
  };
  const oldHub = E.hub;
  E.hub = function (S) {
    const L = oldHub(S); W.ensure(S);
    const mv = L.findIndex((x) => x.id === 'move');
    const item = { id: 'wmenu', label: '🌍 Monde & carrière', a: { t: 'w_menu' }, hint: 'Terres sauvages · statut · poste · équipe · élèves · vie sociale', kind: 'story' };
    if (mv >= 0) L.splice(mv, 0, item); else L.push(item);
    if (W.examOpen(S) && W.examHost(S) === S.loc.village) L.unshift({ id: 'wex', label: '🏆 S’inscrire à l’examen des Chūnin', a: { t: 'w_exam' }, hint: 'Hôte : ' + V(S.loc.village).court, kind: 'story' });
    return L;
  };
  // « Aller ailleurs » : le village ou, depuis les terres sauvages, les autres lieux sauvages et le retour
  const oldAct = E.act;
  E.act = function (S, a) {
    if (a && a.t && a.t.indexOf('w_') === 0) return W.act(S, a);
    if (a && a.t === 'menu_move') {
      const wild = A.isWild(S), here = S.loc.place;
      const items = A.placesOf(S.loc.village).filter((p) => p.id !== here && (wild ? p.type === 'sauvage' : p.type !== 'sauvage')).map((p) => ({ label: p.nom, t: 'move', arg: p.id, hint: p.type === 'sauvage' ? 'terres sauvages' : p.type }));
      if (wild) items.push({ label: '🏘 Retour aux murs du village', t: 'w_home' });
      S.menu = { title: 'Où aller ?', items }; return;
    }
    return oldAct(S, a);
  };
  // arrivée dans un village en guerre contre le sien
  const oldTravel = E.travel;
  E.travel = function (S, v) {
    const from = S.pc.village; oldTravel(S, v);
    if (S.mode === 'free' && v !== from && (W.atWar(S, from, v) || W.rel(S, from, v) <= -55) && A.chance(0.7)) EV.start(S, 'w_suspect');
  };
  // les rumeurs charrient les nouvelles du monde
  const oldGossip = E.gossip;
  E.gossip = function (S) {
    oldGossip(S); if (S.mode !== 'free' || !S.w || !S.w.news.length || !A.chance(0.6)) return;
    const n = S.w.news[Math.min(S.w.news.length - 1, A.int(0, 2))];
    E.narr(S, [say(S, 'Un colporteur, un peu plus loin, y alla de sa nouvelle : « ' + n.t.replace(/«\s?|\s?»/g, '') + ' »')]);
  };
})();
