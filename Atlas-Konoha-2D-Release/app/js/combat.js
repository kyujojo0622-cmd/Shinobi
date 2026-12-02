/* Atlas GM FR — Combat au tour par tour narré. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E; const C = (A.C = {});
  const ch = (id, label, arg, hint) => ({ id, label, a: { t: 'cb', arg }, hint, kind: 'combat' });
  const ART_STAT = { Taijutsu: 'force', Kenjutsu: 'force', Bukijutsu: 'force', Genjutsu: 'esprit' };
  const statFor = (t) => ART_STAT[t.art] || 'controle';
  const FOE_TECHS = ['renda', 'lancer', 'frappe_brisante', 'salve_shuriken', 'katon_boule', 'suiton_canon', 'raiton_decharge', 'genjutsu_peur', 'danse_lames', 'futon_coup', 'poing_tonnerre', 'sceau_explosif'];
  const FOE_NAMES = { bandit: ['Brigand', 'Coupe-jarret', 'Mercenaire', 'Pillard'], nuke: ['Déserteur', 'Rônin', 'Ninja renégat'], rival: ['Rival'], bete: ['Loup affamé', 'Ours des montagnes', 'Serpent géant'] };

  C.mkFoe = function (S, o) {
    const lv = A.clamp(o.lvl || E.lvl(S.pc), 1, 10), n = o.npc;
    const nm = o.nom || (n ? n.nom : A.pick(FOE_NAMES[o.kind || 'bandit'] || FOE_NAMES.bandit));
    const foe = { nom: nm, look: o.look || (n ? n.look : A.pick(['au regard dur', 'couvert de poussière', 'aux gestes saccadés', 'au sourire mauvais'])), lvl: lv, st: {}, npcId: n ? n.id : null,
      s: { vit: 2 + lv * 0.9, str: 2 + lv * 1.0, end: 2 + lv * 0.8, ctl: 2 + lv * 0.9, vol: 2 + lv * 0.7 },
      hpMax: Math.round(26 + lv * 15 * (o.hpMul || 1)), ck: 20 + lv * 10, techs: [] };
    foe.hp = foe.hpMax;
    const pool = FOE_TECHS.filter((id) => A.RANKR[A.TECH[id].rang] <= Math.ceil(lv / 2.5) + 1);
    for (let i = 0; i < 2 + (lv > 4 ? 1 : 0); i++) foe.techs.push(A.pick(pool));
    if (n && n.clan !== 'aucun' && A.CLANS[n.clan].tech && A.CLANS[n.clan].tech[0] && lv >= 2) foe.techs.push(A.CLANS[n.clan].tech[0]);
    if (o.beast) { foe.techs = ['frappe_brisante']; foe.nom = nm; }
    return foe;
  };
  C.start = function (S, o) {
    o = o || {};
    const pc = S.pc, n = o.npcId ? S.npcs[o.npcId] : null;
    const delta = o.spar ? 0 : (o.delta || (n && o.provoke ? 0 : 0));
    const foe = C.mkFoe(S, Object.assign({}, o, { npc: n, lvl: o.lvl || (E.lvl(pc) + delta + (n && !o.spar ? Math.floor((n.lvl - 2) / 2) : 0)) }));
    S.cb = { foe, turn: 1, spar: !!o.spar, guard: null, buff: null, kawa: false, pcSt: {}, onWin: o.onWin || null, onLose: o.onLose || null, over: null, npcId: o.npcId || null, noFlee: !!o.noFlee, usedBij: false };
    S.mode = 'combat'; S.stats.fights++; S.scene.talk = null;
    const c = A.ctx(S, { foe });
    E.narr(S, [A.say(o.intro || '#cbt.intro#', c)].concat(o.spar ? ['*Combat d’entraînement : personne ne mourra ici, mais les coups font mal quand même.*'] : []));
  };
  C.choices = function (S) {
    const pc = S.pc, L = [];
    L.push(ch('c_atk', '👊 Attaque physique', 'atk', 'Force · sans chakra'));
    E.usable(pc).forEach((id) => {
      const t = A.TECH[id]; if (t.type === 'passive') return;
      const cost = C.cost(pc, t);
      L.push(ch('c_' + id, ({ atk: '⚡', def: '🛡', buff: '✨', heal: '💚', debuff: '⛓', gen: '🌀', util: '🌫' }[t.type] || '•') + ' ' + t.nom, 'tech:' + id, t.rang + ' · ' + cost + ' ck' + (t.desc ? ' · ' + t.desc : '')));
    });
    L.push(ch('c_guard', '🛡 Se mettre en garde', 'guard', 'Réduit les dégâts, récupère un peu de chakra'));
    ['bandage', 'onguent', 'pilule'].forEach((id) => { if (pc.inv[id]) L.push(ch('c_i' + id, '🎒 ' + A.ITEMS[id].nom + ' (x' + pc.inv[id] + ')', 'item:' + id, A.ITEMS[id].desc)); });
    if (pc.jin) L.push(ch('c_bij', '🌀 Puiser dans la bête', 'bij', 'Gros dégâts · rage +25'));
    if (!S.cb.noFlee) L.push(ch('c_flee', '🏃 Fuir', 'flee'));
    if (S.cb.foe.hp < S.cb.foe.hpMax * 0.4) L.push(ch('c_talk', '🗣 Appeler à la reddition', 'talk', 'Charisme'));
    return L;
  };
  C.cost = (pc, t) => Math.max(0, Math.round(t.cout * (1 - 0.03 * pc.stats.controle)));

  const hitChance = (attVit, defVit, att, def, fat) => A.clamp(62 + (attVit - defVit) * 5 - (fat || 0) / 5 + (def.brume ? -25 : 0) + (def.leurre ? -20 : 0) + (att.peur ? -25 : 0) + (att.confus ? -30 : 0) + (def.entrave ? 15 : 0) + (def.ralenti ? 10 : 0), 12, 96);

  function applyStatus(S, side, t, text, power) {
    if (!t.st) return;
    const tgt = side === 'foe' ? S.cb.foe.st : S.cb.pcSt;
    const vol = side === 'foe' ? S.cb.foe.s.vol : S.pc.stats.volonte;
    const p = (t.st.p == null ? 1 : t.st.p) - vol * 0.03;
    if (A.chance(p)) { tgt[t.st.k] = t.st.n; const c = A.ctx(S, { foe: S.cb.foe, cible: side === 'foe' ? S.cb.foe.nom : S.pc.name }); const k = t.st.k; if (A.banks['cbt.statut.' + k]) text.push(A.say('#cbt.statut.' + k + '#', c)); }
  }

  function pcTech(S, id, text) {
    const pc = S.pc, cb = S.cb, foe = cb.foe, t = A.TECH[id], c = A.ctx(S, { foe, cible: foe.nom });
    const cost = C.cost(pc, t);
    if (pc.chakra < cost) { E.sys(S, 'Pas assez de chakra.'); return false; }
    if (cb.pcSt.chakra_bloque && t.art !== 'Taijutsu') { E.sys(S, 'Ton chakra est bloqué !'); return false; }
    pc.chakra -= cost; const u = pc.tech[id]; u.u = (u.u || 0) + 1; if (u.u % 8 === 0 && u.m < 5) { u.m++; E.sys(S, '🔥 Maîtrise de ' + t.nom + ' : niveau ' + u.m + '.'); }
    text.push(pc.name + ' ' + t.fx + '.');
    if (A.PRG && A.PRG.onTech) A.PRG.onTech(S, id, t, text);
    const st = statFor(t), val = pc.stats[st]; let dealt = 0; const M = pc.mods || {};
    if (t.type === 'atk') {
      const hit = hitChance(pc.stats.vitesse + (pc.clan === 'uchiha' && pc.tech.sharingan ? 1 : 0), foe.s.vit, cb.pcSt, foe.st, pc.fatigue);
      const crit = A.chance(0.08 + pc.stats.perception * 0.01 + (M.crit || 0) + (foe.marked ? 0.15 : 0));
      if (!A.chance(hit / 100) && id !== 'sceau_explosif') text.push(A.say('#cbt.rate#', c));
      else {
        let d = (t.pow * (1 + 0.08 * (u.m - 1)) + val * 2) * (0.85 + A.rng() * 0.3) * (cb.buff ? 1 + cb.buff.atk : 1) * (crit ? 1.5 : 1)
          * (t.sp === 'gamble' ? 0.4 + A.rng() * 1.8 : 1) * (t.sp === 'lowhp' ? 1 + (1 - pc.hp / pc.hpMax) : 1) * (foe.marked ? 1.2 : 1);
        if (t.sp !== 'pierce') { d = Math.max(d * 0.3, d - foe.s.end * 1.2); if (foe.guard) { d *= 0.35; foe.guard = null; } }
        d = Math.round(d); foe.hp = Math.max(0, foe.hp - d); dealt = d;
        text.push(A.say(crit || d > foe.hpMax * 0.25 ? '#cbt.touche.fort#' : '#cbt.touche#', c) + ' (−' + d + ' PV)'); applyStatus(S, 'foe', t, text);
      }
    } else if (t.type === 'debuff' || t.type === 'gen') {
      const before = Object.keys(foe.st).length; applyStatus(S, 'foe', t, text);
      if (Object.keys(foe.st).length === before && !t.sp) text.push('Mais ' + foe.nom + ' tint bon : l’effet se dissipa presque aussitôt.');
    } else if (t.type === 'def') {
      cb.guard = ['kawarimi', 'suika', 'fondu_roche', 'kaiten_hyuga'].indexOf(id) >= 0 ? 'negate' : 'half'; if (id === 'brume_cachee' || id === 'brume_intime' || id === 'voile_embrun' || id === 'rideau_pluie') cb.pcSt.brume = 2;
    } else if (t.type === 'heal') {
      const h = Math.round((t.heal || 15) * (1 + 0.1 * val / 3)); E.heal(pc, h); text.push('(+' + h + ' PV)'); if (id === 'antidote_ninja') pc.poisoned = false;
    } else if (t.type === 'buff') {
      if (t.jin) { cb.buff = { atk: 0.3 + 0.15 * t.jin, n: 4 }; pc.jin.rage = A.clamp(pc.jin.rage + Math.round(12 * t.jin * (A.PRG ? A.PRG.rageMul(pc) : 1)), 0, 100); pc.jin.cloak = t.jin; }
      else cb.buff = { atk: 0.2 + 0.03 * u.m, n: 3 };
      if (id === 'concentration') { pc.chakra = Math.min(pc.chakraMax, pc.chakra + 8); }
    } else if (t.type === 'util') { if (id === 'bunshin') cb.pcSt.leurre = 2; }
    if (t.jin === 3 && t.type === 'atk') { pc.jin.rage = A.clamp(pc.jin.rage + 25, 0, 100); }
    if (t.sp) special(S, t, text, dealt);
    return true;
  }


  /* ---- Capacités spéciales (clans) : chacune change vraiment le combat ---- */
  const FOE_ST = { bind: ['entrave', 2], stun: ['etourdi', 1], fear: ['peur', 2], confuse: ['confus', 2], slow: ['ralenti', 3], blockck: ['chakra_bloque', 3], bleed: ['saignement', 3], burn: ['brulure', 3], poisonx: ['poison', 4] };
  function special(S, t, text, dealt) {
    const pc = S.pc, cb = S.cb, foe = cb.foe, sp = t.sp, M = pc.mods || {};
    if (FOE_ST[sp]) { if (!(sp === 'bind' && foe.s && foe.s.boss)) { foe.st[FOE_ST[sp][0]] = FOE_ST[sp][1]; text.push('→ ' + foe.nom + ' : ' + FOE_ST[sp][0].replace('_', ' ') + '.'); } return; }
    switch (sp) {
      case 'drain': if (dealt) { const h = Math.max(1, Math.round(dealt * 0.4)); E.heal(pc, h); text.push('→ la vie arrachée à ' + foe.nom + ' te nourrit (+' + h + ' PV).'); } break;
      case 'double': if (dealt) { const d2 = Math.round(dealt * 0.6); foe.hp = Math.max(0, foe.hp - d2); text.push('→ un second coup suit aussitôt (−' + d2 + ' PV).'); } break;
      case 'recoil': { const r = Math.max(1, Math.round(pc.hpMax * 0.08)); pc.hp = Math.max(1, pc.hp - r); text.push('→ le geste te coûte cher (−' + r + ' PV).'); break; }
      case 'drain_ck': { const k = Math.min(foe.ck || 0, 10); foe.ck = Math.max(0, (foe.ck || 0) - k); pc.chakra = Math.min(pc.chakraMax, pc.chakra + 8); text.push('→ tu aspires une part de son chakra (+8 ck).'); break; }
      case 'ally': cb.ally = { n: 3, d: Math.max(4, Math.round((t.pow || 14) * 0.45)), nom: t.ally || 'ton allié' }; text.push('→ ' + cb.ally.nom + ' se jette dans la bataille pour 3 tours.'); break;
      case 'regen': cb.regen = 3; text.push('→ une chaleur de vie t’enveloppe pour quelques tours.'); break;
      case 'cleanse': cb.pcSt = {}; pc.poisoned = false; text.push('→ tous les maux se dissipent.'); break;
      case 'armor': cb.armor = 3; text.push('→ une protection absorbera tes trois prochains coups reçus.'); break;
      case 'reflect': cb.reflect = 1; text.push('→ le prochain coup reçu sera renvoyé.'); break;
      case 'mark': foe.marked = 3; text.push('→ ' + foe.nom + ' est marqué : ses failles apparaissent.'); break;
      case 'weak': foe.weak = 3; text.push('→ ' + foe.nom + ' frappe désormais avec moins de conviction.'); break;
      case 'haste': cb.haste = 3; text.push('→ tu te meus plus vite que lui pour quelques tours.'); break;
      case 'gamble': case 'lowhp': case 'pierce': break;
      default: if (A.PRG && A.PRG.special) A.PRG.special(S, t, text, dealt);
    }
  }

  function foeTurn(S, text) {
    const cb = S.cb, foe = cb.foe, pc = S.pc, c = A.ctx(S, { foe, cible: pc.name });
    if (foe.st.etourdi) { text.push(foe.nom + ' resta hébété, incapable de réagir.'); return; }
    if (foe.st.entrave && A.chance(0.6)) { text.push(foe.nom + ' se débattit contre ce qui le retenait.'); return; }
    // choix
    let t = null; if (A.chance(0.55) && foe.techs.length) { const id = A.pick(foe.techs); t = A.TECH[id]; if (foe.ck < t.cout) t = null; else foe.ck -= t.cout; }
    const base = t ? t.pow * 0.85 + foe.s.str * 1.3 : 5 + foe.lvl * 3.2;
    text.push(t ? foe.nom + ' ' + t.fx + '.' : A.say('#cbt.foe.atk#', c));
    if (t && (t.type === 'def' || t.type === 'buff' || t.type === 'heal' || t.type === 'util')) { if (t.type === 'heal') foe.hp = Math.min(foe.hpMax, foe.hp + 10); return; }
    const hit = hitChance(foe.s.vit, pc.stats.vitesse + (cb.buff ? 1 : 0), foe.st, cb.pcSt, 0) - (cb.guard ? 8 : 0) - ((pc.mods && pc.mods.dodge) || 0) - (cb.haste ? 15 : 0);
    if (cb.guard === 'negate') { cb.guard = null; text.push(A.say('#cbt.esquive#', A.ctx(S, { foe }))); return; }
    if (!A.chance(hit / 100)) { text.push(A.say('#cbt.rate#', A.ctx(S, { foe, cible: pc.name }))); return; }
    let d = base * (0.85 + A.rng() * 0.3) * (S.settings.difficulty === 1 ? 0.8 : S.settings.difficulty === 3 ? 1.25 : 1);
    d = Math.max(d * 0.3, d - pc.stats.endurance * 1.2); if (cb.guard === 'half') { d *= 0.35; cb.guard = null; }
    if (cb.buff && cb.buff.atk > 0.3) d *= 0.85;
    if (foe.weak) d *= 0.7;
    d = Math.max(1, d - ((pc.mods && pc.mods.dr) || 0));
    if (cb.absorb > 0) { d = 0; cb.absorb--; text.push('Ta paume avala l’attaque : rien ne passa.'); }
    if (cb.armor > 0) { d *= 0.4; cb.armor--; }
    if (cb.reflect) { const back = Math.round(d * 0.6); foe.hp = Math.max(0, foe.hp - back); cb.reflect = 0; text.push('Le coup fut renvoyé : ' + foe.nom + ' encaissa ' + back + ' PV.'); }
    d = Math.round(d); pc.hp = Math.max(0, pc.hp - d);
    text.push(A.say(d > pc.hpMax * 0.22 ? '#cbt.touche.fort#' : '#cbt.touche#', c) + ' (−' + d + ' PV)');
    if (pc.jin) pc.jin.rage = A.clamp(pc.jin.rage + Math.ceil(d / 6 * (A.PRG ? A.PRG.rageMul(pc) : 1)), 0, 100);
    if (t && t.st && A.chance((t.st.p || 0.5) - pc.stats.volonte * 0.03)) { cb.pcSt[t.st.k] = t.st.n; if (t.st.k === 'poison') { if (pc.mods && pc.mods.poisonImm) delete cb.pcSt.poison; else pc.poisoned = true; } if (A.banks['cbt.statut.' + t.st.k]) text.push(A.say('#cbt.statut.' + t.st.k + '#', c)); }
  }

  function tick(S, text) {
    const cb = S.cb, foe = cb.foe, pc = S.pc;
    [['pc', cb.pcSt, pc], ['foe', foe.st, foe]].forEach(([w, st, o]) => {
      const nm = w === 'pc' ? pc.name : foe.nom;
      ['poison', 'brulure', 'saignement'].forEach((k) => { if (st[k]) { const d = k === 'poison' ? 3 : 4; o.hp = Math.max(0, o.hp - d); text.push(nm + ' souffrit (' + k + ', −' + d + ' PV).'); } });
      for (const k in st) { st[k]--; if (st[k] <= 0) delete st[k]; }
    });
    if (cb.ally && cb.ally.n > 0) { foe.hp = Math.max(0, foe.hp - cb.ally.d); text.push(cb.ally.nom + ' mord, griffe et harcèle (−' + cb.ally.d + ' PV pour ' + foe.nom + ').'); cb.ally.n--; }
    if (cb.regen > 0) { E.heal(pc, 6); cb.regen--; }
    if (foe.marked) foe.marked--; if (foe.weak) foe.weak--; if (cb.haste) cb.haste--;
    const M = pc.mods || {}; if (M.regenHp) E.heal(pc, M.regenHp); if (M.regenCk) pc.chakra = Math.min(pc.chakraMax, pc.chakra + M.regenCk);
    if (M.poisonImm) { delete cb.pcSt.poison; }
    if (cb.buff) { cb.buff.n--; if (cb.buff.n <= 0) { cb.buff = null; if (pc.jin) pc.jin.cloak = 0; } }
    if (pc.jin && pc.jin.cloak) E.heal(pc, 3);
    cb.turn++;
  }

  C.act = function (S, arg) {
    const pc = S.pc, cb = S.cb; if (!cb) return;
    const foe = cb.foe, text = [], c = A.ctx(S, { foe, cible: foe.nom });
    if (pc.jin && pc.jin.rage >= 100) { // perte de contrôle
      const d = Math.round(20 + foe.lvl * 4); foe.hp = Math.max(0, foe.hp - d * 2); const self = Math.round(pc.hpMax * 0.12); pc.hp = Math.max(1, pc.hp - self); pc.jin.rage = 55; S.flags.pendRamp = (S.flags.pendRamp || 0) + 1; pc.jin.seal = Math.max(0, pc.jin.seal - 8); pc.jin.bond = Math.max(0, pc.jin.bond - 3);
      text.push(A.say('Le sceau craqua : <bijuu> prit les commandes un instant. Ce ne fut plus un combat, mais une tempête. (−' + d * 2 + ' PV pour ' + foe.nom + ', −' + self + ' PV pour toi)', A.ctx(S)));
    } else if (cb.pcSt.etourdi) { text.push(pc.name + ' resta étourdi, incapable de bouger.'); }
    else if (arg === 'atk') {
      text.push(A.say('#cbt.pc.atk#', c));
      const hit = hitChance(pc.stats.vitesse, foe.s.vit, cb.pcSt, foe.st, pc.fatigue);
      if (!A.chance(hit / 100)) text.push(A.say('#cbt.rate#', c));
      else { let d = (4 + pc.stats.force * 2.2 + E.lvl(pc)) * (0.85 + A.rng() * 0.3) * (cb.buff ? 1 + cb.buff.atk : 1); d = Math.max(d * 0.3, d - foe.s.end * 1.2); if (foe.guard) { d *= 0.35; foe.guard = null; } d = Math.round(d); foe.hp = Math.max(0, foe.hp - d); text.push(A.say('#cbt.touche#', c) + ' (−' + d + ' PV)'); }
    } else if (arg === 'guard') { cb.guard = 'half'; pc.chakra = Math.min(pc.chakraMax, pc.chakra + 6); text.push(A.say('#cbt.defend#', A.ctx(S, { foe }))); }
    else if (arg === 'flee') {
      const r = E.rollCheck(S, 'vitesse', 10 + foe.lvl * 1.2 + (cb.pcSt.entrave ? 6 : 0));
      if (r.ok || (pc.tech.henge && A.chance(0.15))) { text.push(A.say('#cbt.fuite.ok#', A.ctx(S, { foe }))); E.push(S, 'narr', A.fr(text.join(' '))); return C.finish(S, 'fled'); }
      text.push(A.say('#cbt.fuite.ko#', A.ctx(S, { foe })));
    } else if (arg === 'talk') {
      const r = E.rollCheck(S, 'charisme', 11 + foe.lvl); if (r.ok) { text.push('« ' + A.fr('Assez. Tu as gagné.') + ' » ' + foe.nom + ' baissa les armes.'); E.push(S, 'narr', A.fr(text.join(' '))); return C.finish(S, 'win'); }
      text.push(foe.nom + ' ricana : il n’était pas encore prêt à se rendre.');
    } else if (arg.indexOf('item:') === 0) {
      const id = arg.slice(5), it = A.ITEMS[id]; if (it.hp) E.heal(pc, it.hp); if (it.ck) pc.chakra = Math.min(pc.chakraMax, pc.chakra + it.ck); pc.inv[id]--; if (!pc.inv[id]) delete pc.inv[id]; text.push(pc.name + ' utilisa ' + it.nom + '.');
    } else if (arg === 'bij') {
      const b = A.BIJUU[pc.jin.id], d = Math.round((22 + pc.jin.bond * 0.3 + E.lvl(pc) * 3) * (0.9 + A.rng() * 0.3)); foe.hp = Math.max(0, foe.hp - d); pc.jin.rage = A.clamp(pc.jin.rage + 25, 0, 100);
      text.push(A.say('Un grondement monta du ventre de <nom> : <bijuu> prêta un instant sa puissance. Le coup qui suivit n’avait plus rien d’humain. (−' + d + ' PV)', A.ctx(S)));
      if (A.chance(0.5)) text.push('*' + b.nom + ' :* « ' + A.pick(pc.jin.rage > 60 ? b.rage : b.neutre) + ' »');
      pc.jin.bond = A.clamp(pc.jin.bond + (pc.jin.rage > 70 ? -1 : 1), 0, 100);
    } else if (arg.indexOf('tech:') === 0) { if (!pcTech(S, arg.slice(5), text)) return; }
    if (foe.hp <= 0) { E.push(S, 'narr', A.fr(text.join(' '))); return C.finish(S, 'win'); }
    foeTurn(S, text); tick(S, text);
    E.push(S, 'narr', A.fr(text.join(' ')), { cb: 1 });
    if (foe.hp <= 0) return C.finish(S, 'win');
    if (pc.hp <= 0) return C.finish(S, 'lose');
  };

  C.finish = function (S, res) {
    const pc = S.pc, cb = S.cb, foe = cb.foe, c = A.ctx(S, { foe }); const paras = [];
    S.mode = 'free';
    if (A.PRG && A.PRG.onFight) { try { A.PRG.onFight(S, res, cb); } catch (e) { if (typeof console !== 'undefined') console.warn('prg.fight', e); } }
    if (res === 'win') {
      paras.push(A.say('#cbt.victoire#', c));
      const xp = (cb.spar ? 5 : 10) + foe.lvl * (cb.spar ? 4 : 7), ryo = cb.spar ? 0 : foe.lvl * 15 + A.int(0, 30);
      E.gainXp(S, xp); pc.ryo += ryo; pc.chakra = Math.max(pc.chakra, 5);
      E.sys(S, '🏆 Victoire ! +' + xp + ' XP' + (ryo ? ', +' + ryo + ' ryō' : '') + '.');
      if (cb.npcId) { const n = S.npcs[cb.npcId]; n.disp = A.clamp(n.disp + (cb.spar ? 6 : -25), -100, 100); }
      if (cb.onWin) { if (cb.onWin.t) paras.push(A.say(cb.onWin.t, c)); E.applyFx(S, cb.onWin.fx); }
      pc.kills += cb.spar ? 0 : 1;
    } else if (res === 'lose') {
      paras.push(A.say('#cbt.defaite#', c));
      if (S.settings.permadeath && !cb.spar && A.chance(0.4)) { S.dead = true; paras.push('*Il n’y eut pas de réveil. L’histoire de ' + pc.name + ' s’arrête ici.*'); }
      else {
        pc.hp = Math.max(3, Math.round(pc.hpMax * 0.3)); E.advance(S, 12);
        if (!cb.spar) { const loss = Math.min(pc.ryo, 40 + foe.lvl * 10); pc.ryo -= loss; paras.push(A.say('<nom> reprit connaissance plus tard, courbatu<e>, les poches allégées de ' + loss + ' ryō. Quelqu’un avait laissé un peu d’eau à côté.', c)); if (A.chance(0.3)) { const sc = A.pick(['une cicatrice en travers de l’épaule', 'une entaille nette sur l’avant-bras', 'une marque de brûlure dans le cou']); pc.scars.push(sc); paras.push('*Cela laisserait ' + sc + '.*'); } }
        else paras.push(A.say('<nom> se releva en grimaçant ; c’était seulement un entraînement, mais la leçon était bien là.', c));
        E.gainXp(S, 4);
        if (cb.onLose) { if (cb.onLose.t) paras.push(A.say(cb.onLose.t, c)); E.applyFx(S, cb.onLose.fx); }
      }
    } else if (res === 'fled') { E.sys(S, 'Tu as fui le combat.'); if (cb.onLose && cb.onLose.fled) E.applyFx(S, cb.onLose.fled); }
    E.narr(S, paras);
    const nxt = (res === 'win' && cb.onWin && cb.onWin.next) || (res !== 'win' && cb.onLose && cb.onLose.next) || null;
    S.cb = null; pc.fatigue = A.clamp(pc.fatigue + 10, 0, 100);
    if (nxt) A.EV.start(S, nxt);
    else if (S.mission && S.mission.waiting) A.M.cont(S, res === 'win' ? 'win' : 'lose');
  };
})();
