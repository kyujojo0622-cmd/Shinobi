/* Atlas GM FR — Rencontres (événements), missions, examens de grade. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E; const B = A.bank;
  const EV = (A.EV = { list: [], defs: {} });
  const M = (A.M = {});

  /* ---------- Mécanique des événements ---------- */
  EV.add = (d) => { d.trig = d.trig || ['explore']; d.w = d.w || 1; EV.list.push(d); EV.defs[d.id] = d; };
  EV.draw = function (S, trig) {
    const c = EV.list.filter((d) => d.trig.indexOf(trig) >= 0 && (!d.cond || d.cond(S)) && !(d.once && S.flags['ev_' + d.id]));
    if (!c.length) return false;
    let tot = 0; c.forEach((d) => (tot += d.w)); let r = A.rng() * tot, pick = c[0];
    for (const d of c) { r -= d.w; if (r <= 0) { pick = d; break; } }
    EV.start(S, pick.id); return true;
  };
  EV.ctxOf = (S) => A.ctx(S, Object.assign({}, S.ev && S.ev.vars, { npc: S.ev && S.ev.npcId ? S.npcs[S.ev.npcId] : undefined }));
  EV.start = function (S, id) {
    const d = EV.defs[id]; if (!d) return;
    S.flags['ev_' + id] = (S.flags['ev_' + id] || 0) + 1;
    S.ev = { id, npcId: null, vars: {} };
    if (d.setup) { const r = d.setup(S) || {}; if (r.npc) S.ev.npcId = r.npc.id; if (r.vars) S.ev.vars = r.vars; }
    const c = EV.ctxOf(S);
    const txt = typeof d.text === 'function' ? d.text(S, c) : d.text;
    E.narr(S, (Array.isArray(txt) ? txt : [txt]).map((x) => A.say(x, c)), d.kind || 'narr');
    S.ev.choices = (typeof d.ch === 'function' ? d.ch(S, c) : d.ch).filter((x) => !x.cond || x.cond(S)).map((x) => { const y = Object.assign({}, x); delete y.cond; y.l = A.say(y.l, c); return y; });
    S.mode = 'event';
  };
  EV.choose = function (S, i) {
    const ev = S.ev, ch = ev.choices[i]; if (!ch) return;
    const c = EV.ctxOf(S); let o;
    if (ch.st) { const r = E.rollCheck(S, ch.st, ch.dc, ch.bonus); o = r.ok ? ch.win : (ch.fail || ch.win); E.push(S, 'roll', (r.ok ? '✔ ' : '✘ ') + A.STAT_NAME[ch.st] + ' : ' + r.total + ' contre ' + ch.dc + (r.crit ? ' (réussite critique !)' : r.fumble ? ' (échec critique)' : '')); }
    else o = ch.win;
    if (ch.cost && S.pc.ryo >= ch.cost) S.pc.ryo -= ch.cost;
    const paras = (Array.isArray(o.t) ? o.t : [o.t]).map((x) => A.say(x, c));
    E.narr(S, paras, o.kind || 'narr');
    E.applyFx(S, o.fx); const f = E.fmtFx(o.fx); if (f) E.sys(S, f);
    if (o.time) E.advance(S, o.time);
    const keep = S.ev; S.ev = null; S.mode = 'free';
    if (o.combat) { S.ev = { id: keep.id, npcId: keep.npcId, vars: keep.vars }; A.C.start(S, Object.assign({ npcId: keep.npcId && o.combat.useNpc ? keep.npcId : undefined }, o.combat)); S.ev = null; return; }
    if (o.next) return EV.start(S, o.next);
    if (o.story && A.STORY) return A.STORY.after(S, o.story);
    if (S.mission && S.mission.stageOpen) return M.cont(S, 'step', o.ok);
  };
  A.EV.W = (t, fx, o) => Object.assign({ t, fx }, o || {});

  /* ---------- Missions ---------- */
  const RANKS_FOR = (i) => (i <= 1 ? ['D'] : i <= 3 ? ['D', 'C'] : i <= 5 ? ['C', 'B'] : i <= 7 ? ['B', 'A'] : ['A', 'S']);
  B('ms.detail.livraison', ['Un colis à remettre en main propre. Ne pas l’ouvrir, ne pas le perdre, ne pas être en retard.']); B('ms.detail.corvee', ['Du travail honnête, ingrat et indispensable. Quelqu’un doit le faire.']);
  B('ms.detail.recherche', ['Les habitants sont inquiets. La personne ou la chose recherchée ne doit pas rester dehors la nuit.']); B('ms.detail.garde', ['Rester vigilant, ne laisser personne entrer qui n’a pas à entrer.']);
  B('ms.detail.escorte', ['Le client doit arriver entier. Les autres, on verra.']); B('ms.detail.reconnaissance', ['Observer sans être vu et revenir avec des faits, pas des suppositions.']);
  B('ms.detail.traque', ['La cible est mobile, prudente, et prête à tout. Ramenez-la vivante si possible.']); B('ms.detail.infiltration', ['Entrer, regarder, sortir. Personne ne doit savoir que le village s’y est intéressé.']);
  B('ms.detail.sabotage', ['Ce qui doit tomber doit tomber à l’heure et sans signature.']); B('ms.detail.recuperation', ['L’objet vaut plus que sa valeur : le village veut le récupérer avant que d’autres ne le fassent.']);
  B('ms.detail.assassinat', ['Ordre direct d’en haut. On ne discute pas la cible, on discute la méthode.']); B('ms.detail.enquete', ['Il y a des faits, des mensonges, et au milieu un coupable qui dort tranquille.']);
  B('ms.stage.0', ['Le départ fut sans histoire : <nom> se mit en chemin vers <obj>, le rouleau de mission au fond de la poche.', 'Sur la route, <nom> repassa chaque détail du briefing. Il y en avait toujours un qui manquait.', 'La mission commença dans le calme apparent, ce qui, à <village> comme ailleurs, n’annonce rien de bon.']);
  B('ms.stage.1', ['Rien ne se passa comme prévu : une patrouille qu’on n’attendait pas se dressa sur le chemin.', 'Une complication surgit : un témoin imprévu avait tout vu et ne comptait pas se taire.', 'Un changement de dernière minute bouleversa le plan : le client avait menti sur un détail essentiel.', 'La pluie, ou le froid, ou la poussière, effaça les repères et rendit chaque pas plus lent.']);
  B('ms.stage.2', ['Le moment décisif arriva plus vite qu’on ne l’aurait cru.', 'Tout se jouait maintenant, et <nom> le savait.', 'Au bout du chemin, l’épreuve : il fallait finir ce qui était commencé.']);
  B('ms.ok.force', ['<nom> décida de ne pas tergiverser et passa en force, avec une efficacité brutale qui laissa des traces, mais le résultat était là.', 'La force brute n’est pas toujours la bonne méthode ; cette fois, elle fit exactement ce qu’on lui demandait.']);
  B('ms.ok.ruse', ['<nom> choisit la discrétion, et la discrétion lui rendit service : personne ne vit rien, et c’était bien le but.', 'Un détour, une ombre, un geste : <nom> passa sans que personne n’en garde souvenir.']);
  B('ms.ok.social', ['<nom> prit la parole et trouva, presque sans le vouloir, les mots justes : l’interlocuteur se détendit, puis céda.', 'Un sourire, une phrase bien placée, un silence qu’on laisse durer : tout se régla sans qu’un seul coup soit porté.']);
  B('ms.ok.esprit', ['<nom> prit le temps de réfléchir, et ce temps valait de l’or : le détail qui clochait donna la clé de tout.', 'Un raisonnement simple, un indice, et l’impasse devint un couloir.']);
  B('ms.ko.force', ['<nom> chargea sans préparer, et la situation se retourna : plus de bruit, plus de dégâts, moins de résultat.', 'Le choc fut mal calculé : on n’obtint rien, sinon une épaule douloureuse.']);
  B('ms.ko.ruse', ['Un craquement, un faux pas : <nom> fut repéré<e>, et la discrétion se transforma en poursuite.', 'La furtivité ne suffit pas : on devina sa présence, et il fallut improviser.']);
  B('ms.ko.social', ['Les mots ne vinrent pas, ou pas les bons : l’interlocuteur se braqua, et la suite fut plus rude.', 'Le sourire sonna faux, et on le lui fit comprendre.']);
  B('ms.ko.esprit', ['L’analyse tourna court : <nom> s’était trompé<e> d’indice, et le temps perdu coûta cher.', 'Trop de réflexion, pas assez d’action : l’occasion passa.']);
  B('ms.fin.ok', ['Mission accomplie. Le rapport fut court, et on ne posa que peu de questions : c’est généralement bon signe.']);
  B('ms.fin.mid', ['La mission fut remplie à moitié : assez pour être payé, pas assez pour être félicité.']);
  B('ms.fin.ko', ['La mission échoua. Le rapport fut long, froid, et personne n’en sortit grandi.']);

  M.makeOffer = function (S, r) {
    const pool = A.MISSIONS.filter((m) => m.r === r); const m = A.pick(pool.length ? pool : A.MISSIONS);
    const mul = 1 + S.pc.rankIdx * 0.05;
    return { id: m.id, nom: m.nom, r: m.r, obj: A.pick(m.objets), xp: Math.round(m.xp * mul), ryo: Math.round(m.ryo * mul * (0.9 + A.rng() * 0.3)), place: A.pick(A.placesOf(S.loc.village)).nom };
  };
  M.board = function (S) {
    if (S.mission) { E.sys(S, 'Tu as déjà une mission en cours.'); return; }
    if (S.pc.rankIdx < 1) { E.narr(S, ['Le préposé jeta un coup d’œil au dossier de ' + S.pc.name + ', puis leva les yeux au ciel : « Retourne à l’Académie, gamin. Reviens quand tu auras un bandeau. »']); E.gainXp(S, 0); return; }
    if (!S.offers || S.offers.day !== S.world.day || S.offers.v !== S.loc.village) S.offers = { day: S.world.day, v: S.loc.village, list: RANKS_FOR(S.pc.rankIdx).flatMap((r) => [M.makeOffer(S, r), M.makeOffer(S, r)]).slice(0, 4) };
    S.menu = { title: 'Missions disponibles', items: S.offers.list.map((o, i) => ({ label: o.nom + ' [rang ' + o.r + '] — ' + o.obj, t: 'accept', arg: i, hint: o.ryo + ' ryō · ' + o.xp + ' XP' })) };
  };
  M.offerFrom = function (S) {
    if (S.mission) { E.sys(S, 'Tu as déjà une mission en cours.'); return; }
    if (S.pc.rankIdx < 1) { E.narr(S, ['« Reviens quand tu auras ton bandeau. »'], 'dial'); return; }
    S.offers = { day: S.world.day, v: S.loc.village, list: [M.makeOffer(S, A.pick(RANKS_FOR(S.pc.rankIdx)))] }; M.accept(S, 0);
  };
  M.audience = function (S) {
    const c = A.ctx(S), k = S.npcs[S.cast.kage], rk = S.pc.rankIdx;
    if (rk < 3) { E.narr(S, [A.say('On fit attendre <nom> longtemps, très longtemps, sur un banc dur. À la fin, un secrétaire sortit : « <Kage> ne reçoit pas les ' + (rk < 1 ? 'élèves' : 'genin') + '. Revenez avec un titre. »', c)]); E.advance(S, 2); return; }
    E.narr(S, [A.say('Dans une salle haute, <kage> ' + k.full + ', <npc.look>, leva à peine les yeux d’un dossier.', A.ctx(S, { npc: k })), A.npcSays(S, k, 'demande')], 'dial'); E.advance(S, 1);
    if (rk >= 4) M.offerFrom(S);
  };
  M.accept = function (S, i) {
    const o = S.offers.list[i]; if (!o) return; S.menu = null;
    S.mission = { o, stage: 0, score: 0, stageOpen: false, waiting: false };
    const c = A.ctx(S, { obj: o.obj, titre: o.nom, r: o.r });
    E.narr(S, [A.say('On confia à <nom> un dossier : **' + o.nom + '** (rang ' + o.r + '), ' + o.obj + '. ' + '« #ms.detail.' + o.id + '# »', c)]);
    M.stage(S);
  };
  const KINDS = [['force', 'force', 'Passer en force', 0], ['ruse', 'vitesse', 'Agir dans l’ombre', 0], ['social', 'charisme', 'Parler, convaincre', 0], ['esprit', 'esprit', 'Observer, réfléchir', 0]];
  M.stage = function (S) {
    const m = S.mission, o = m.o, c = A.ctx(S, { obj: o.obj, titre: o.nom });
    E.narr(S, [A.say('#ms.stage.' + m.stage + '#', c)]);
    const dc = 7 + A.RANKR[o.r] * 2 + m.stage;
    S.ev = { id: '__mission', npcId: null, vars: { obj: o.obj }, choices: KINDS.map((k) => ({ l: k[2], st: k[1], dc, k: k[0], win: { t: '#ms.ok.' + k[0] + '#', fx: { fat: 4 }, ok: 1 }, fail: { t: '#ms.ko.' + k[0] + '#', fx: { fat: 6 }, ok: 0 } })) };
    S.mode = 'event'; m.stageOpen = true; m.lastDc = dc;
  };
  M.cont = function (S, why, ok) {
    const m = S.mission; if (!m) return;
    if (why === 'step') {
      if (ok) m.score++;
      // un échec à rang ≥ B ouvre un combat
      if (!ok && A.RANKR[m.o.r] >= 3 && m.stage >= 1 && A.chance(0.55)) { m.waiting = true; m.stageOpen = false; A.C.start(S, { lvl: E.lvl(S.pc) + (A.RANKR[m.o.r] - 2), kind: 'nuke', noFlee: false, intro: 'Ce qui devait se passer discrètement dégénéra : un adversaire se dressa en travers du chemin.' }); return; }
      m.stage++; m.stageOpen = false;
      if (m.stage >= 3) return M.finish(S);
      return M.stage(S);
    }
    if (why === 'win' || why === 'lose') { m.waiting = false; if (why === 'win') m.score++; m.stage++; if (m.stage >= 3) return M.finish(S); return M.stage(S); }
  };
  M.finish = function (S) {
    const m = S.mission, o = m.o, c = A.ctx(S), pc = S.pc; const sc = m.score;
    const res = sc >= 2 ? 'ok' : sc === 1 ? 'mid' : 'ko'; const mul = res === 'ok' ? 1 : res === 'mid' ? 0.5 : 0;
    const xp = Math.round(o.xp * (res === 'ok' ? 1 : res === 'mid' ? 0.6 : 0.2)), ryo = Math.round(o.ryo * mul);
    E.narr(S, [A.say('#ms.fin.' + res + '#', c)]); E.applyFx(S, { xp, ryo, rep: { [S.loc.village]: res === 'ok' ? 2 : res === 'ko' ? -2 : 0 } });
    E.sys(S, (res === 'ok' ? '✅ Mission réussie' : res === 'mid' ? '🟡 Mission partielle' : '❌ Mission échouée') + ' : +' + xp + ' XP, +' + ryo + ' ryō.');
    E.note(S, 'Mission « ' + o.nom + ' » (' + o.r + ') : ' + (res === 'ok' ? 'réussie' : res === 'mid' ? 'partielle' : 'échouée') + '.');
    S.stats.missions++; E.advance(S, 6); S.mission = null; S.ev = null; S.mode = 'free'; S.offers = null;
  };

  /* ---------- Examens de grade ---------- */
  EV.add({ id: 'promo_1', trig: [], text: (S, c) => ['La convocation tenait en une ligne. ' + ({ kiri: 'À Kiri, on ne passe pas un examen : on le survit. Les évaluateurs observaient depuis le bord de l’eau, sans un mot.', konoha: 'À Konoha, l’examen se déroulait dans la cour, devant les autres élèves et sous le regard patient des instructeurs.', suna: 'À Suna, l’épreuve commença à l’aube, avant que la chaleur ne devienne un adversaire.', oto: 'À Oto, on ne prévient jamais de la difficulté : on la subit.', iwa: 'À Iwa, chacun est évalué pour sa place dans la ruche, pas pour lui-même.', kumo: 'À Kumo, l’examen se courait : on t’attendait au sommet de l’escalier de la tour, chronomètre en main.', ame: 'À Ame, l’évaluateur te reçut sous la pluie, sans abri, sans explication, un parapluie noir à la main.', kusa: 'À Kusa, l’épreuve se passait sur le Grand Pont, au milieu des caravanes, devant des marchands qui pariaient sur ton échec.', taki: 'À Taki, on te conduisit en silence jusqu’à la source : l’examen, disait-on, commençait par ce que tu y ressentais.', yuki: 'À Yuki, l’épreuve avait lieu sur la glace, à l’aube, quand les loups rôdent encore près des remparts.' }[S.loc.village] || 'L’épreuve était simple en principe.'), 'Trois épreuves. Il faudrait en réussir deux.'], ch: () => PROMO_CH(1) });
  const PROMO_CH = (n) => [
    { l: 'Épreuve physique : parcours et endurance', st: 'endurance', dc: 8 + n * 3, win: { t: '<nom> serra les dents et finit le parcours, les poumons en feu mais debout.', fx: { flag: { pscore: 1 } }, next: 'promo_b', ok: 1 }, fail: { t: 'Le parcours eut raison des jambes de <nom> avant la fin ; il en resta un goût de cendre.', fx: {}, next: 'promo_b' } },
    { l: 'Épreuve physique : un duel mesuré', st: 'force', dc: 9 + n * 3, win: { t: '<nom> tint la garde, puis passa. L’examinateur hocha la tête, sans rien dire.', fx: { flag: { pscore: 1 } }, next: 'promo_b' }, fail: { t: '<nom> perdit le duel, proprement, sans honte et sans gloire.', fx: {}, next: 'promo_b' } },
    { l: 'Épreuve physique : une traque de nuit', st: 'perception', dc: 9 + n * 3, win: { t: '<nom> retrouva la cible dans le noir, simplement en écoutant mieux que les autres.', fx: { flag: { pscore: 1 } }, next: 'promo_b' }, fail: { t: 'La cible resta introuvable. On nota, d’un trait bref, une absence de réussite.', fx: {}, next: 'promo_b' } }
  ];
  EV.add({ id: 'promo_b', trig: [], text: ['Seconde épreuve : un exercice d’esprit.'], ch: (S) => [
    { l: 'Résoudre une énigme tactique', st: 'esprit', dc: 9 + S.pc.rankIdx * 2, win: { t: '<nom> aligna les éléments, comprit la ruse du sujet, et répondit sans hésiter.', fx: { flag: { pscore: (S.flags.pscore || 0) + 1 } }, next: 'promo_c' }, fail: { t: 'L’énigme resta un mystère. <nom> signa une réponse qu’on ne relut pas.', fx: {}, next: 'promo_c' } },
    { l: 'Convaincre un examinateur sceptique', st: 'charisme', dc: 10 + S.pc.rankIdx * 2, win: { t: 'L’examinateur se laissa convaincre, un peu malgré lui, et nota sans commentaire.', fx: { flag: { pscore: (S.flags.pscore || 0) + 1 } }, next: 'promo_c' }, fail: { t: 'L’examinateur resta de marbre : rien de ce que <nom> dit ne l’atteignit.', fx: {}, next: 'promo_c' } },
    { l: 'Résister à un genjutsu d’évaluation', st: 'volonte', dc: 10 + S.pc.rankIdx * 2, win: { t: '<nom> sentit le monde vaciller, puis se tint droit, ferme, jusqu’à la dissipation.', fx: { flag: { pscore: (S.flags.pscore || 0) + 1 } }, next: 'promo_c' }, fail: { t: '<nom> mit un long moment à reprendre pied. On inscrivit l’échec en marge.', fx: {}, next: 'promo_c' } }] });
  EV.add({ id: 'promo_c', trig: [], text: ['Dernière épreuve : un adversaire désigné par le jury. Il n’y avait plus qu’à se battre, ou à l’éviter avec élégance.'], ch: (S) => [
    { l: 'Affronter l’adversaire', win: { t: 'On ouvrit le cercle. <nom> entra.', fx: {}, combat: { spar: true, lvl: E.lvl(S.pc) + 1, hpMul: 0.9, onWin: { t: '', fx: { flag: { pscore: (S.flags.pscore || 0) + 1 } }, next: 'promo_end' }, onLose: { t: '', fx: {}, next: 'promo_end' } } } },
    { l: 'Observer, et provoquer une erreur', st: 'esprit', dc: 12 + S.pc.rankIdx, win: { t: '<nom> n’attaqua pas : il laissa l’adversaire se fatiguer seul, puis ne porta qu’un coup. Le seul qu’il fallait.', fx: { flag: { pscore: (S.flags.pscore || 0) + 1 } }, next: 'promo_end' }, fail: { t: 'L’adversaire ne tomba dans aucun piège ; la suite fut laborieuse.', fx: {}, next: 'promo_end' } }] });
  EV.add({ id: 'promo_end', trig: [], text: (S) => [(S.flags.pscore || 0) >= 2 ? 'Les évaluateurs se concertèrent peu de temps, puis annoncèrent le résultat à voix posée.' : 'Les évaluateurs se concertèrent longuement, puis annoncèrent, avec la politesse froide des mauvaises nouvelles, que l’évaluation n’était pas concluante.'], ch: (S) => [(S.flags.pscore || 0) >= 2 ? { l: 'Recevoir le nouveau grade', win: { t: 'Un bandeau, un papier, une poignée de main. C’était tout, et c’était énorme.', fx: { promote: 1 } } } : { l: 'Accepter le verdict', win: { t: '<nom> hocha la tête. Ce n’était pas la fin du monde. Seulement un peu de temps à rattraper.', fx: { xp: -10, flag: { promoPending: 0 } } } }] });
  M.promoExam = function (S) {
    S.flags.pscore = 0; const target = S.flags.promoPending; S.flags.promoTarget = target;
    EV.start(S, 'promo_1');
  };
  // Application de la promotion via fx.promote
  const oldApply = E.applyFx;
  E.applyFx = function (S, fx) { oldApply(S, fx); if (fx && fx.promote) E.promote(S, S.flags.promoTarget || S.pc.rankIdx + 1); if (fx && fx.flag && fx.flag.promoPending === 0) S.flags['promo_' + (S.flags.promoTarget || 0)] = 0; };
})();
