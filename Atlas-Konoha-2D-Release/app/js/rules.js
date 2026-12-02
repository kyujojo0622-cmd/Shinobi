/* Atlas GM FR — Règles : emplacements élargis, génie, spécialités (ermites, signatures…), entraînement long,
   et traits façon Crusader Kings (étiquettes d'actes, stress, craquages, évolution de caractère, penchants). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, W = A.W = A.W || {};
  const T = (A.T = {});
  const GR = () => A.GRADES;
  const B = A.bank;

  /* ================= EMPLACEMENTS ÉLARGIS ================= */
  E.slotCap = (pc) => GR()[pc.rankIdx].slots + A.SLOT_BONUS.grade[pc.rankIdx] + (pc.genie ? A.GIFTS.genie.slots : 0);
  E.autoEquip = function (pc) {
    Object.keys(pc.tech).forEach((id) => { if (pc.slots.indexOf(id) < 0 && !A.TECH[id].innate && E.slotCost(id) > 0 && E.slotUsed(pc) + E.slotCost(id) <= E.slotCap(pc)) pc.slots.push(id); });
  };
  const oldCanLearn = E.canLearn;
  E.canLearn = function (pc, id) {
    const t = A.TECH[id]; if (t && t.spec) return { ok: false, why: 'S’acquiert par ta spécialité.' };
    return oldCanLearn(pc, id);
  };
  // le génie apprend plus vite
  const oldNeed = E.learnNeed;
  E.learnNeed = (t) => oldNeed(t);

  /* ================= SPÉCIALITÉS ================= */
  const LATE_GATES = [20, 50, 85];
  const gateOk = (pc, s, g, i) => {
    const prog = (pc.prog || {})[s.id] || 0;
    if (s.path) return prog >= (g.prog || 0);
    if (pc.late && pc.late[s.id]) return prog >= LATE_GATES[i];
    return pc.rankIdx >= (g.rank || 0);
  };
  E.syncSpecs = function (pc, S) {
    const got = [];
    const grant = (id) => { if (!pc.tech[id]) { E.addTech(pc, id, true); got.push(id); } };
    (pc.specs || []).forEach((sid) => {
      const s = A.SPECS[sid]; if (!s) return;
      if (s.dynamic) { const cl = A.CLANS[pc.clan], gates = [1, 2, 4, 6, 8]; ((cl && cl.tech) || []).forEach((tid, i) => { if (pc.rankIdx >= (gates[i] == null ? 9 : gates[i])) grant(tid); }); return; }
      s.grants.forEach((g, i) => { if (gateOk(pc, s, g, i)) grant(g.tech); });
    });
    if (S && got.length) got.forEach((id) => E.sys(S, '✨ Spécialité : nouvelle technique « ' + A.TECH[id].nom + ' » (' + A.TECH[id].rang + ').'));
    return got;
  };
  const oldPromote = E.promote;
  E.promote = function (S, toIdx) { oldPromote(S, toIdx); E.syncSpecs(S.pc, S); E.autoEquip(S.pc); };

  const oldMake = E.makePC;
  E.makePC = function (cfg) {
    cfg = Object.assign({}, cfg);
    cfg.clan = cfg.clan || 'aucun';
    // origine valide pour ce clan (sinon repli)
    if (!A.originsFor(cfg.clan, cfg.village).some((o) => o.id === cfg.origin)) cfg.origin = A.defaultOrigin(cfg.clan, cfg.village);
    // points : plafonnés (génie = plus de points)
    const cap = A.pointsFor(cfg); let used = 0; const alloc = {};
    A.STAT_IDS.forEach((k) => { let v = Math.max(0, Math.min(A.POINT_CAP, (cfg.alloc || {})[k] || 0)); if (used + v > cap) v = Math.max(0, cap - used); used += v; if (v) alloc[k] = v; });
    cfg.alloc = alloc;
    const org = A.originById(cfg.origin);
    const pc = oldMake(cfg);
    pc.origin = org.id; pc.genie = A.isGenie(cfg);
    pc.specs = []; pc.prog = {}; pc.late = {}; pc.tcount = {}; pc.breaks = 0; pc.flagsO = {};
    const want = (cfg.specs || []).filter((id) => A.SPECS[id]);
    const chk = A.specCheck(want, Object.assign({}, cfg, { rank: cfg.rank, genie: pc.genie }));
    if (chk.ok) want.forEach((id) => { pc.specs.push(id); if (A.SPECS[id].path) pc.prog[id] = A.SPECS[id].startProg || 5; });
    // origine : réputation, drapeaux, stress de base
    if (org.rep) pc.rep[pc.village] = (pc.rep[pc.village] || 0) + org.rep;
    ['patron', 'secret', 'shadow', 'civil', 'duty', 'kage'].forEach((k) => { if (org[k]) pc.flagsO[k] = org[k]; });
    pc.stress = (pc.genie ? 6 : 0) + pc.specs.reduce((a, id) => a + (A.SPECS[id].stress || 0), 0);
    E.derive(pc);
    E.syncSpecs(pc); E.autoEquip(pc);
    pc.hp = pc.hpMax; pc.chakra = pc.chakraMax;
    return pc;
  };
  const oldDerive = E.derive;
  E.derive = function (pc) {
    oldDerive(pc); T.mods(pc); return pc;
  };

  /* --- Entraînement long (ermites, spécialités acquises plus tard) --- */
  B('spec.train.ermite', [
    '<nom> passa la journée immobile à <lieuSpec>, à écouter ce que l’on n’entend pas. La faim vint, puis passa. Quelque chose, lentement, répondit.',
    'Jeûne, silence, patience : <nom> resta assis jusqu’à ce que le monde cesse de faire du bruit autour de lui. À la tombée du jour, la nature le tolérait un peu plus.',
    'Les heures passèrent sans que rien ne se passe, ce qui était précisément le but. À <lieuSpec>, personne ne presse l’ermite : on attend qu’il soit prêt.',
    '<nom> s’exerça à ne plus être un étranger. Une branche, un souffle, un battement de chakra : il apprit à n’en être que le prolongement.'
  ]);
  B('spec.train.late', [
    '<nom> retourna sur l’exercice, une fois, dix fois, jusqu’à ce que le geste cesse d’être un geste pour devenir une habitude.',
    'Un maître patient corrigea le poignet de <nom>, puis le regard, puis la respiration. Rien d’éclatant : seulement du travail, et il comptait.',
    'Une longue séance, aride, sans progrès visible. Puis, à la fin, un déclic que <nom> n’aurait su expliquer.'
  ]);
  E.specTrainables = (pc) => (pc.specs || []).filter((id) => { const s = A.SPECS[id]; return s && (s.path || (pc.late && pc.late[id])) && (pc.prog[id] || 0) < 100; });
  E.specTrain = function (S, id) {
    const pc = S.pc, c = A.ctx(S), L = E.specTrainables(pc);
    if (!id) {
      if (!L.length) { E.narr(S, ['Tu n’as aucune voie d’apprentissage en cours.']); return; }
      if (L.length > 1) { S.menu = { title: 'Quelle voie travailler ?', items: L.map((x) => ({ label: A.SPECS[x].nom + ' — ' + (pc.prog[x] || 0) + ' %', t: 'spec_train', arg: x })) }; return; }
      id = L[0];
    }
    const s = A.SPECS[id], P = E.here(S); S.menu = null;
    if (s.path && ['sauvage', 'temple', 'lisiere'].indexOf(P.type) < 0) { E.narr(S, [A.say('Une voie d’ermite ne se travaille pas entre quatre murs. Il faut la nature, un temple, ou au moins le silence d’une lisière. <nom> devrait quitter les murs.', c)]); return; }
    const key = 'spt_' + id + '_' + S.world.year + '_' + S.world.day;
    if (S.flags[key]) { E.narr(S, [A.say('<nom> n’avait plus rien à donner aujourd’hui. Demain, avec un esprit frais.', c)]); return; }
    S.flags[key] = 1;
    const hours = s.path ? 6 : 4; E.advance(S, hours); E.applyFx(S, { fat: 14 });
    const r = E.rollCheck(S, s.path ? 'volonte' : 'controle', 9);
    const gain = A.int(3, 6) + (r.ok ? 2 : 0) + (pc.genie ? 2 : 0); const before = pc.prog[id] || 0; pc.prog[id] = Math.min(100, before + gain);
    E.narr(S, [A.say('#spec.train.' + (s.path ? 'ermite' : 'late') + '#', Object.assign(c, { lieuSpec: s.lieu || 'cet endroit' }))]);
    E.sys(S, s.nom + ' : ' + pc.prog[id] + ' % (+' + gain + ')');
    E.gainXp(S, 3);
    E.syncSpecs(pc, S); E.autoEquip(pc);
    if (pc.prog[id] >= 100 && before < 100) { E.narr(S, [A.say('Un matin, <nom> comprit que le chemin était fait : non pas qu’il savait tout, mais qu’il ne cherchait plus. ' + s.nom + ' faisait désormais partie de lui.', c)]); E.note(S, 'A achevé la voie : ' + s.nom + '.'); pc.stats.volonte = Math.min(pc.stats.volonte + 1, 12); E.derive(pc); }
    if (A.chance(0.15)) E.maybeEvent(S, 'explore');
  };
  // apprendre une spécialité plus tard : limité par les emplacements ; coûte du temps (progression) et de l'argent
  E.specCandidates = function (pc) {
    const cfg = { village: pc.village, clan: pc.clan, rankIdx: pc.rankIdx, genie: pc.genie, rank: null };
    const used = pc.specs.reduce((a, id) => a + A.SPECS[id].cost, 0), cap = A.specCap(Object.assign({}, cfg, { age: pc.age, rank: undefined }));
    const groups = {}; pc.specs.forEach((id) => (groups[A.SPECS[id].group] = 1));
    return { cap, used, list: Object.keys(A.SPECS).filter((id) => pc.specs.indexOf(id) < 0 && !groups[A.SPECS[id].group] && A.specAvailable(id, cfg).ok && A.SPECS[id].cost <= cap - used) };
  };
  E.specMenu = function (S) {
    const pc = S.pc, r = E.specCandidates(pc);
    if (pc.rankIdx < 2) { E.narr(S, [A.say('Les maîtres ne prennent pas d’élèves sans bandeau pour ça. Reviens quand tu auras gagné ton grade.', A.ctx(S))]); return; }
    S.menu = { title: 'Chercher un maître (' + r.used + '/' + r.cap + ' emplacements)', items: r.list.map((id) => { const s = A.SPECS[id]; return { label: A.specLabel(s), t: 'spec_learn', arg: id, hint: s.cost * 400 + ' ryō · ' + (s.path ? 'chemin long' : 'apprentissage long') }; }).concat(r.list.length ? [] : [{ label: 'Aucune voie disponible pour l’instant', t: 'back' }]) };
  };
  E.specLearn = function (S, id) {
    const pc = S.pc, s = A.SPECS[id], r = E.specCandidates(pc); S.menu = null;
    if (!s || r.list.indexOf(id) < 0) { E.sys(S, 'Impossible.'); return; }
    const price = s.cost * 400; if (pc.ryo < price) { E.sys(S, 'Il faut ' + price + ' ryō pour convaincre un maître.'); return; }
    pc.ryo -= price; pc.specs.push(id); pc.prog[id] = 0; pc.late[id] = true; if (s.stress) pc.stress = A.clamp((pc.stress || 0) + s.stress, 0, 100);
    E.narr(S, [A.say('Un maître accepta <nom> comme élève, du bout des lèvres. « Ce n’est pas un secret qu’on achète, dit-il. C’est un chemin qu’on use. » Il fallait désormais s’y tenir, jour après jour.', A.ctx(S))]);
    E.sys(S, '📚 Nouvelle voie : ' + s.nom + '. Progresse en la pratiquant (« Pratiquer ma spécialité »).'); E.note(S, 'Commence la voie : ' + s.nom + '.');
    E.advance(S, 2);
  };

  /* ================= TRAITS FAÇON CRUSADER KINGS ================= */
  // étiquettes : déduites du libellé du choix et de la caractéristique testée
  const RX = [
    ['violence', /combat|attaqu|frapp|affront|défi|provoqu|tuer|élimin|bagarre|charg|menac|intimid|se battre|poing/i],
    ['fuite', /fuir|fuite|s’échapp|battre en retraite|rebrouss|déguerp|s’éclips|quitter les lieux/i],
    ['douceur', /aider|protég|soign|secour|réconfort|consol|sauver|offrir|partager|pardonn|écouter sa|raccompagn/i],
    ['ruse', /mentir|mensong|tromp|bluff|dissimul|se faire passer|déguis|espionn|voler|piéger|faux|ruse|manipul/i],
    ['prudence', /observ|surveill|attendre|attend|guet|prudent|se cacher|cacher|vérifi|reculer|discr|en silence|éviter/i],
    ['audace', /foncer|entrer|sauter|tenter|risquer|s’élanc|improvis|charger|oser|défier|passer en force/i],
    ['curiosite', /demander|interrog|question|enquêt|examin|fouill|étudi|explor|suivre|ouvrir|lire|écouter encore|regarder de plus près/i],
    ['social', /parler|discut|négoci|persuad|convaincre|inviter|rejoindre|saluer|sourire|présenter|accepter/i],
    ['devoir', /ordre|rapporter|obéi|alerter|signaler|rendre|rentrer|mission|rapport|autorité|garde|faire son devoir|respecter/i],
    ['vengeance', /venge|punir|régler|faire payer|rendre la pareille/i],
    ['argent', /payer|acheter|argent|ryō|pot-de-vin|vendre|marchand|négocier le prix|rémunér|bourse/i],
    ['humour', /plaisant|blague|rire|taquin|ironi/i],
    ['humilite', /s’incliner|s’excuser|baisser|céder|s’effacer|humili|obéir sans/i],
    ['solitude', /ignorer|passer son chemin|laisser|rester seul|s’éloigner|se retirer/i],
    ['trahison', /trahi|dénoncer|abandonner|livrer|vendre ses/i],
    ['ambition', /ambiti|promotion|se proposer|prendre la tête|candidat|monter|grade|prouver sa valeur/i],
    ['honneur', /honneur|serment|duel|défendre|tenir parole|refuser de frapper|tenir tête/i]
  ];
  const ST_TAG = { force: 'violence', vitesse: 'audace', perception: 'prudence', esprit: 'ruse', charisme: 'social', volonte: 'honneur', controle: 'devoir' };
  const ACT_TAG = { train: ['ambition', 'devoir'], menu_train: ['ambition', 'devoir'], academy: ['devoir'], study: ['curiosite'], archives: ['curiosite'], observe: ['prudence'], explore: ['curiosite', 'audace'], work: ['argent', 'devoir'], gossip: ['social', 'curiosite'], provoke: ['violence'], spar: ['violence'], npc_train: ['ambition', 'social'], gift: ['douceur', 'social'], rest: ['prudence'], meditate: ['solitude', 'prudence'], family: ['douceur', 'devoir'], menu_missions: ['devoir', 'ambition'], audience: ['ambition', 'social'], buyinfo: ['argent', 'ruse'], w_friend: ['social', 'douceur'], w_date: ['social'], d_provoke: ['violence'], d_intimide: ['violence', 'ruse'], d_insulte: ['violence'], d_compliment: ['social', 'douceur'], d_blague: ['humour', 'social'], d_confie: ['social', 'douceur'], d_menace: ['violence'], d_cadeau: ['douceur', 'social'] };
  T.tagsFor = function (a, S) {
    if (a.tags) return a.tags;
    const out = []; const t = a.a && a.a.t;
    if (ACT_TAG[t]) return ACT_TAG[t].slice();
    if (t === 'evchoice' && S && S.ev && S.ev.choices && S.ev.choices[a.a.arg]) {
      const c = S.ev.choices[a.a.arg]; RX.forEach((r) => { if (r[1].test(c.l)) out.push(r[0]); });
      if (!out.length && c.st && ST_TAG[c.st]) out.push(ST_TAG[c.st]);
      return out.slice(0, 2);
    }
    if (t === 'w_do' || t === 'penchant') return a.tagsAuto || [];
    return out;
  };
  /** Ajoute aux choix des marqueurs ✓ / ✗ selon les traits du personnage. */
  T.annotate = function (S, L) {
    const pc = S.pc; if (!pc || !pc.traits) return L;
    L.forEach((x) => {
      if (x.kind === 'back' || S.mode === 'combat') return;
      const tags = T.tagsFor(x, S); if (!tags.length) return; x.tags = tags;
      const like = [], hate = [];
      pc.traits.forEach((tr) => { const f = A.TRAIT_FX[tr]; if (!f) return; if (tags.some((g) => f.likes.indexOf(g) >= 0)) like.push(tr); if (tags.some((g) => f.hates.indexOf(g) >= 0)) hate.push(tr); });
      const m = [];
      if (like.length && !hate.length) m.push('✓ ' + like.join(', '));
      if (hate.length) m.push('✗ ' + hate.join(', ') + ' (stress)');
      if (m.length) x.hint = ((x.hint ? x.hint + ' · ' : '') + m.join(' · ')).trim(); x.trait = hate.length ? 'bad' : like.length ? 'good' : '';
    });
    return L;
  };
  const EVOLVE = { violence: 'cruel', douceur: 'compatissant', prudence: 'prudent', audace: 'impulsif', ruse: 'calculateur', honneur: 'loyal', curiosite: 'curieux', ambition: 'ambitieux', vengeance: 'rancunier', humour: 'blagueur', devoir: 'discipliné', solitude: 'taciturne' };
  B('trait.gain', ['À force de répéter les mêmes gestes, quelque chose a changé en <nom> : on le dirait désormais <trait>. Ce n’est pas un jugement ; c’est un pli qui se creuse.', 'Les autres l’ont remarqué avant lui : <nom> est devenu <trait>. Il lui faudra vivre avec.']);
  T.react = function (S, a) {
    const pc = S.pc; if (!a || a.kind === 'back') return;
    const tags = a.tags || []; if (!tags.length || S.mode === 'combat') return;
    let d = 0; const bad = [], good = [];
    pc.traits.forEach((tr) => { const f = A.TRAIT_FX[tr]; if (!f) return; tags.forEach((g) => { if (f.likes.indexOf(g) >= 0) { d -= 3; good.push(tr); } if (f.hates.indexOf(g) >= 0) { d += 6; bad.push(tr); } }); });
    d = A.clamp(d, -6, 10);
    if (d) {
      pc.stress = A.clamp((pc.stress || 0) + d, 0, 100);
      if (bad.length) E.sys(S, '✗ Cela ne te ressemble pas (' + bad.filter((x, i, a2) => a2.indexOf(x) === i).join(', ') + ') : stress +' + d + '.');
      else if (good.length && d < 0 && pc.stress > 0) E.sys(S, '✓ Fidèle à toi-même : stress ' + d + '.');
    }
    pc.tcount = pc.tcount || {};
    tags.forEach((g) => { pc.tcount[g] = (pc.tcount[g] || 0) + 1; const tr = EVOLVE[g];
      if (tr && pc.tcount[g] >= 14 && pc.traits.length < 4 && pc.traits.indexOf(tr) < 0 && !pc.traits.some((x) => (A.TRAIT_FX[x].opp || []).indexOf(tr) >= 0)) {
        pc.traits.push(tr); pc.tcount[g] = 0; E.narr(S, [A.say('#trait.gain#', Object.assign(A.ctx(S), { trait: tr }))]); E.sys(S, '🧬 Nouveau trait : ' + tr + '.'); E.note(S, 'Devient ' + tr + '.'); E.derive(pc);
      } });
    T.mods(pc);
    if (pc.stress >= 100 && S.mode === 'free') T.breakdown(S);
  };
  T.mods = function (pc) {
    pc.mods = pc.mods || {}; const chk = Object.assign({}, pc.mods.chk || {});
    (pc.traits || []).forEach((tr) => { const f = A.TRAIT_FX[tr]; if (f) for (const k in f.chk) chk[k] = (chk[k] || 0) + f.chk[k]; });
    if ((pc.stress || 0) >= 75) A.STAT_IDS.forEach((k) => (chk[k] = (chk[k] || 0) - 1));
    pc.mods.chk = chk;
  };
  const BREAK = {
    impulsif: 'Quelque chose céda. <nom> envoya un coup dans le mur le plus proche, puis un autre, jusqu’à ce que ses phalanges saignent. Puis, soudain, plus rien : un grand vide, et la honte.',
    prudent: 'Tout s’emballa dans la tête de <nom> : chaque issue avait un piège, chaque pas une conséquence. Il resta figé, immobile, pendant ce qui lui parut des heures.',
    loyal: 'Les devoirs se contredisaient. <nom> s’assit, les mains sur les genoux, et se mit à compter ceux qu’il ne pouvait pas sauver, un à un.',
    ambitieux: 'Le but semblait s’éloigner à mesure qu’on avançait. <nom> déchira ce qu’il avait écrit, jeta ce qu’il avait gagné, et resta longtemps à fixer le plafond.',
    'rêveur': '<nom> s’évada. Le monde devint une toile de fond sans importance, et il resta longtemps ailleurs, dans un lieu qui n’existait pas, simplement parce qu’il y respirait mieux.',
    sceptique: 'Plus rien ne semblait vrai : ni les visages, ni les promesses, ni les murs. <nom> se mit à tout vérifier, trois fois, jusqu’à l’épuisement.',
    fier: '<nom> se redressa, la gorge serrée, refusant de céder, puis céda d’un coup : un cri bref, un poing sur la table, et le silence qui suivit fut pire.',
    doux: '<nom> fondit en larmes d’un coup, sans bruit, comme on laisse enfin partir une eau trop longtemps retenue.',
    rancunier: 'Chaque offense remonta d’un coup, intacte. <nom> les récita à voix basse, une à une, jusqu’à ce que sa voix ne soit plus qu’un souffle.',
    curieux: '<nom> se perdit dans mille questions à la fois, incapable d’en choisir une. La tête lui tourna, et il dut s’asseoir.',
    taciturne: '<nom> se tut. Plus de mots, plus de regards ; seulement un mur de silence si épais que personne n’osa le frapper.',
    blagueur: '<nom> rit, puis rit encore, puis son rire se brisa. Il resta là, les yeux brillants, sans aucune blague à faire.',
    'discipliné': 'La routine se rompit en deux. <nom> recommença trois fois le même geste, puis lâcha tout, les mains tremblantes, ne comprenant plus ce que cela voulait dire.',
    cruel: '<nom> frappa quelqu’un ou quelque chose, sans savoir quoi, et le sang chaud le laissa étonnamment lucide. Puis le dégoût vint, et il n’en parla à personne.',
    compatissant: 'Tous les visages que <nom> n’avait pas pu aider revinrent d’un coup. Il pleura pour eux, puis pour lui, puis ne sut plus pour qui.',
    calculateur: 'Les chiffres se mirent à tourner sans plus rien donner. <nom> posa le front sur ses mains : aucune équation ne contenait ce qu’il ressentait.'
  };
  A.BREAK_TEXT = BREAK;
  T.breakdown = function (S) {
    const pc = S.pc, tr = A.pick(pc.traits) || 'prudent'; pc.breaks = (pc.breaks || 0) + 1;
    E.narr(S, [A.say('⚡ ' + (BREAK[tr] || BREAK.prudent), A.ctx(S))]);
    pc.stress = 35; E.applyFx(S, { fat: 18 }); E.advance(S, 3);
    S.scene.npcs.forEach((id) => { const n = S.npcs[id]; if (n && (tr === 'impulsif' || tr === 'cruel' || tr === 'fier')) n.disp = A.clamp(n.disp - 6, -100, 100); });
    E.sys(S, '⚡ Craquage (' + tr + ') : stress ramené à 35, +3 h perdues.'); E.note(S, 'Craquage nerveux (' + tr + ').');
    T.mods(pc);
  };
  // compatibilité de caractère PJ / PNJ
  T.compat = function (pc, n) {
    let shared = 0, opp = 0;
    (pc.traits || []).forEach((a) => { (n.traits || []).forEach((b) => { if (a === b) shared++; else if (((A.TRAIT_FX[a] || {}).opp || []).indexOf(b) >= 0) opp++; }); });
    const sc = shared * 6 - opp * 6;
    return { score: sc, shared, opp, label: sc >= 6 ? 'Vous vous ressemblez.' : sc <= -6 ? 'Vous êtes à l’opposé l’un de l’autre.' : '' };
  };

  /* --- Penchants : une action propre à chaque trait (disponible hors sommeil) --- */
  const P = {
    prudent: { l: '🔍 Vérifier ses arrières, relire la scène', h: 0.5, st: 'perception', dc: 9, tags: ['prudence'], ok: '<nom> prit le temps de tout revoir : une porte, une ombre, un geste qui ne collait pas. Rien de grave, mais désormais il saurait.', ko: 'À force de tout vérifier, <nom> se rendit à peine compte que le temps passait. Rien d’inquiétant, et pourtant la tension resta.', fx: { stress: -6 }, fxK: { stress: 2 } },
    impulsif: { l: '💥 Relever un défi sur un coup de tête', h: 1, st: 'vitesse', dc: 11, tags: ['audace'], ok: '<nom> se lança sans réfléchir dans une course, un saut, une bêtise : cela passa de justesse, et le cœur battait à tout rompre.', ko: '<nom> se lança sans réfléchir, et le sol vint à sa rencontre. Les rires fusèrent. Les genoux brûlaient.', fx: { stress: -6, xp: 4 }, fxK: { hp: -6, stress: 2 } },
    loyal: { l: '🤝 Aller voir si les tiens vont bien', h: 1, st: 'charisme', dc: 7, tags: ['devoir', 'honneur'], ok: '<nom> fit un tour chez ceux qui comptaient : un mot, une poignée de main, un « tout va bien ? » qui valait mieux qu’un cadeau.', ko: 'Personne n’était là. <nom> laissa un mot, et repartit avec le sentiment d’avoir oublié quelque chose.', fx: { stress: -7 }, fxK: { stress: 0 }, rel: 3 },
    ambitieux: { l: '📈 Chercher qui peut te faire avancer', h: 1.5, st: 'charisme', dc: 11, tags: ['ambition'], ok: '<nom> avait repéré qui comptait vraiment. Une poignée de main, un nom retenu : cela rapporterait plus tard.', ko: '<nom> s’imposa trop vite, trop fort. Le regard des autres se fit un peu plus froid.', fx: { xp: 8, rep: { any: 1 } }, fxK: { rep: { any: -1 } } },
    'rêveur': { l: '☁ Se perdre dans ses pensées', h: 1, st: 'esprit', dc: 6, tags: ['solitude', 'curiosite'], ok: '<nom> laissa son esprit aller où il voulait. Quand il revint, quelque chose avait trouvé sa place, une idée que l’on ne cherche pas.', ko: '<nom> dériva trop longtemps ; quand il revint, la lumière avait changé et une affaire importante avait glissé.', fx: { stress: -10, xp: 3 }, fxK: { stress: -3 } },
    sceptique: { l: '🧐 Vérifier une rumeur de ses propres yeux', h: 1.5, st: 'esprit', dc: 10, tags: ['curiosite', 'prudence'], ok: '<nom> remonta une rumeur jusqu’à sa source. Elle était presque vraie : et c’est ce « presque » qui était intéressant.', ko: 'À force de douter de tout, <nom> ne trouva rien de solide. Cela l’agaça plus que de raison.', fx: { xp: 6, codex: 1 }, fxK: { stress: 2 } },
    fier: { l: '🏯 Faire respecter ton nom', h: 1, st: 'charisme', dc: 11, tags: ['honneur', 'ambition'], ok: '<nom> marcha lentement, la tête haute. On s’écarta sur son passage, et un murmure le suivit.', ko: '<nom> se tint trop droit, et on le regarda avec un sourire en coin. La fierté, quand on la montre mal, ressemble à de la vanité.', fx: { rep: { any: 1 }, stress: -4 }, fxK: { stress: 5 } },
    doux: { l: '🕊 Offrir son aide à quelqu’un qui en a besoin', h: 1.5, st: 'charisme', dc: 7, tags: ['douceur', 'social'], ok: '<nom> porta un panier, répara une porte, écouta une plainte : rien d’héroïque, rien d’inutile.', ko: 'L’aide fut maladroite, et la personne ne sut pas comment remercier. <nom> n’en voulut à personne.', fx: { stress: -8, rep: { any: 1 } }, fxK: { stress: -2 } },
    rancunier: { l: '📓 Ressasser les offenses reçues', h: 1, st: 'volonte', dc: 9, tags: ['vengeance'], ok: '<nom> revisita chaque injustice, froidement, et en tira un plan patient plutôt qu’une colère. Cela apaisa, étrangement.', ko: 'La liste s’allongea à mesure qu’on la relisait. <nom> en tira une humeur de chien.', fx: { stress: -3, xp: 3 }, fxK: { stress: 6 } },
    curieux: { l: '🔎 Suivre une piste qui n’intéresse personne', h: 2, st: 'perception', dc: 9, tags: ['curiosite', 'audace'], ok: '<nom> suivit un détail que personne n’avait remarqué : il ne mena nulle part, jusqu’au moment où il mena quelque part.', ko: '<nom> passa deux heures sur une fausse piste. Il y apprit au moins une chose, inutile mais délicieuse.', fx: { xp: 7, codex: 1, stress: -3 }, fxK: { xp: 2 } },
    taciturne: { l: '🌫 Rester dans l’ombre, à écouter', h: 1.5, st: 'perception', dc: 8, tags: ['solitude', 'prudence'], ok: '<nom> disparut dans le décor. On parla devant lui comme s’il n’était pas là, et c’est exactement ce qui le servait.', ko: '<nom> ne capta que des bribes, sans queue ni tête. Au moins, personne ne l’avait remarqué.', fx: { stress: -5, xp: 4, gossip: 1 }, fxK: { stress: -2 } },
    blagueur: { l: '🎭 Faire rire la place', h: 1, st: 'charisme', dc: 9, tags: ['humour', 'social'], ok: '<nom> fit sourire un vieux grincheux, et rire un enfant. On se souvient des gens qui font cela.', ko: 'La blague tomba à plat. Quelqu’un toussota. <nom> fit semblant que c’était voulu, avec un succès mitigé.', fx: { stress: -8, rep: { any: 1 } }, fxK: { stress: 1 } },
    'discipliné': { l: '📏 Tenir sa routine avec rigueur', h: 2, st: 'controle', dc: 8, tags: ['devoir', 'prudence'], ok: '<nom> répéta ses gestes, au pas, sans rien omettre. La discipline n’a rien de brillant ; elle est simplement efficace.', ko: 'La routine tint, mais sans élan : un exercice de plus, sans âme. Il en faudrait un autre demain.', fx: { stress: -6, xp: 6 }, fxK: { xp: 2 } },
    cruel: { l: '🗡 Intimider quelqu’un qui te gêne', h: 0.5, st: 'force', dc: 9, tags: ['violence'], ok: '<nom> n’eut pas besoin de lever la main. Un mot, un regard, et l’autre baissa les yeux : le pouvoir, sans effort.', ko: 'Le regard ne passa pas ; l’autre ne baissa pas les yeux. <nom> dut retirer son bluff avec un sourire crispé.', fx: { stress: -5, rep: { any: -1 } }, fxK: { stress: 3, rep: { any: -2 } } },
    compatissant: { l: '🍲 Aider ceux qui n’ont rien', h: 2, st: 'endurance', dc: 7, tags: ['douceur', 'social'], ok: '<nom> distribua ce qu’il put : un bol, un mot, une couverture. Ce n’était rien, et ce n’était pas rien.', ko: 'Il n’y en avait pas assez pour tous. <nom> repartit les mains vides et le cœur plus lourd.', fx: { stress: -7, rep: { any: 1 }, ryo: -15 }, fxK: { stress: 2, ryo: -15 } },
    calculateur: { l: '🧮 Évaluer les rapports de force autour de toi', h: 1, st: 'esprit', dc: 10, tags: ['ruse', 'ambition'], ok: '<nom> dressa mentalement la liste de qui dépendait de qui. Rien de secret, mais personne ne l’avait jamais mis en ordre.', ko: 'Trop de variables, trop peu de faits. <nom> referma le carnet de sa mémoire avec un soupir.', fx: { xp: 7, stress: -4, news: 1 }, fxK: { xp: 2 } }
  };
  T.PENCHANTS = P;
  T.penchantFor = (pc) => (pc.traits || []).filter((x) => P[x]);
  T.penchant = function (S, tr) {
    const pc = S.pc, p = P[tr], c = A.ctx(S); S.menu = null; if (!p) return;
    const key = 'pen_' + tr + '_' + S.world.year + '_' + S.world.day;
    if (S.flags[key]) { E.narr(S, [A.say('<nom> y avait déjà consacré du temps aujourd’hui. Quelque chose d’autre, peut-être ?', c)]); return; }
    S.flags[key] = 1; E.advance(S, p.h);
    const r = E.rollCheck(S, p.st, p.dc), fx = Object.assign({}, r.ok ? p.fx : p.fxK);
    const extra = { codex: fx.codex, gossip: fx.gossip, news: fx.news, rel: p.rel }; delete fx.codex; delete fx.gossip; delete fx.news;
    E.narr(S, [A.say(r.ok ? p.ok : p.ko, c)]);
    if (fx.xp) { E.gainXp(S, fx.xp); delete fx.xp; }
    E.applyFx(S, fx);
    if (r.ok && extra.codex) { const L = A.CODEX.filter((e) => !S.codex[e.id] && !e.secret && (e.v === 'all' || e.v === S.loc.village)); if (L.length) { const e = A.pick(L); S.codex[e.id] = 1; E.sys(S, '📖 Codex : ' + e.titre); } }
    if (r.ok && extra.gossip) E.gossip(S);
    if (r.ok && extra.news && S.w && S.w.news && S.w.news.length) E.sys(S, '📰 ' + S.w.news[S.w.news.length - 1].t);
    if (extra.rel && r.ok) (S.cast.family || []).forEach((id) => { const n = S.npcs[id]; if (n) n.disp = A.clamp(n.disp + extra.rel, -100, 100); });
  };

  /* --- Câblage : marqueurs sur les choix, réactions aux actes, nouvelles actions --- */
  const oldChoices = E.choices;
  E.choices = function (S) { const L = oldChoices(S); T.annotate(S, L); return L; };
  const oldPick = E.pick;
  E.pick = function (S, id) {
    const a = S.cur.find((x) => x.id === id); const tags = a && T.tagsFor(a, S); if (a && tags) a.tags = tags;
    oldPick(S, id);
    if (a && a.tags && a.tags.length) { T.react(S, a); E.choices(S); }
  };
  const oldAct = E.act;
  E.act = function (S, a) {
    switch (a.t) {
      case 'spec_train': return E.specTrain(S, a.arg);
      case 'spec_menu': return E.specMenu(S);
      case 'spec_learn': return E.specLearn(S, a.arg);
      case 'penchant': return T.penchant(S, a.arg);
    }
    return oldAct(S, a);
  };
  // « Monde & carrière » : voie d'apprentissage et spécialités
  if (W.menu) {
    const oldMenu = W.menu;
    W.menu = function (S) {
      oldMenu(S); const pc = S.pc, items = S.menu && S.menu.items; if (!items) return;
      if (E.specTrainables(pc).length) items.push({ label: '🌀 Pratiquer ma spécialité', t: 'spec_train', hint: E.specTrainables(pc).map((x) => A.SPECS[x].nom + ' ' + (pc.prog[x] || 0) + ' %').join(' · ') });
      if (pc.rankIdx >= 2) items.push({ label: '📚 Chercher un maître (nouvelle spécialité)', t: 'spec_menu', hint: 'Emplacements limités : une vie ne suffit pas pour tout apprendre.' });
    };
  }
})();
