/* m2_ux.js — Emplacements d’équipement (la lame occupe l’emplacement d’arme, la relique son propre emplacement)
   et limites quotidiennes (gestes envers les PNJ, lien avec la bête) : pas de spam. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, L = A.L, N = A.N;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;

  /* ================= EMPLACEMENTS ================= */
  A.SLOTS = [['haut', 'Armure · haut', '🦺'], ['bas', 'Armure · bas', '👖'], ['bottes', 'Bottes', '🥾'], ['tete', 'Protection de tête', '⛑'], ['arme', 'Arme', '⚔']];
  const bladeOf = (pc) => (pc.art || []).find((id) => A.BLADES[id]);
  const relicOf = (pc) => (pc.art || []).find((id) => !A.BLADES[id]);
  M2.bladeOf = bladeOf; M2.relicOf = relicOf;
  /** Contenu de chaque emplacement : { slot, label, icon, item|null } */
  M2.slots = function (S) {
    const pc = S.pc, g = pc.gear || {}, out = [];
    A.SLOTS.forEach((sl) => {
      let item = null;
      if (sl[0] === 'arme') {
        const b = bladeOf(pc);
        if (b) { const d = A.BLADES[b], a = A.ART_ALL[b], bad = M2.bladeReqPC(pc, b); item = { kind: 'blade', id: b, nom: a.nom, sub: d.jp, desc: a.lore, pros: d.pros, cons: d.cons, broken: !!(pc.artBroken && pc.artBroken[b]), locked: bad.length ? bad : null, upkeep: d.upkeep, tech: d.tech }; }
        else if (g.arme && A.GEAR[g.arme.id]) item = { kind: 'gear', id: g.arme.id, nom: A.GEAR[g.arme.id].nom, desc: A.GEAR[g.arme.id].desc, dur: g.arme.dur, max: A.GEAR[g.arme.id].dur, broken: g.arme.dur <= 0 };
      } else {
        const legacy = sl[0] === 'haut' ? g.armure : (sl[0] === 'tete' && g.sac && ['plaque_frontale','bandeau_front','casque_shinobi'].includes(g.sac.id)) ? g.sac : null;
        const o = g[sl[0]] || legacy, d = o && A.GEAR[o.id];
        if (d) item = { kind: 'gear', id: o.id, nom: d.nom, desc: d.desc, dur: o.dur, max: d.dur, broken: o.dur <= 0 };
      }
      out.push({ slot: sl[0], label: sl[1], icon: sl[2], item });
    });
    return out;
  };

  /* ================= LIMITES QUOTIDIENNES ================= */
  const DAILY = { u_sync: 'Tu as déjà cherché l’accord avec la bête aujourd’hui. Elle ne se laissera pas approcher deux fois : reviens demain.', bijuu: 'Tu as déjà écouté la bête aujourd’hui. Laisse-la se reposer : reviens demain.' };
  M2.dailyKey = (S, t) => 'daily_' + t + '_' + abs(S);
  const ixKey = (S, a, npc) => 'ix_' + a + '_' + npc + '_' + abs(S);

  const oldAct = E.act;
  E.act = function (S, a) {
    const t = a && a.t;
    if (DAILY[t]) {
      const k = M2.dailyKey(S, t);
      if (S.flags[k]) { S.menu = null; return E.narr(S, [DAILY[t]]); }
      S.flags[k] = 1;
    }
    return oldAct.apply(this, arguments);
  };
  // marque les choix déjà épuisés comme grisés, avec la raison
  const mark = (S, list) => {
    (list || []).forEach((c) => {
      if (!c.a || c.off) return;
      if (DAILY[c.a.t] && S.flags[M2.dailyKey(S, c.a.t)]) { c.off = 'Déjà fait aujourd’hui : reviens demain.'; c.hint = c.off; }
      else if (c.a.t === 'ix' && S.scene && S.scene.talk) {
        const lim = L.IXLIM && L.IXLIM[c.a.arg]; if (!lim) return;
        const k = S.flags[ixKey(S, c.a.arg, S.scene.talk)] || 0;
        if (k >= lim) { const n = S.npcs[S.scene.talk]; c.off = 'Déjà fait aujourd’hui avec ' + (n ? n.nom : 'cette personne') + (lim > 1 ? ' (' + lim + ' fois max)' : '') + ' : reviens demain.'; c.hint = c.off; }
      }
    });
    return list;
  };
  const oldHub = E.hub;
  E.hub = function (S) { return mark(S, oldHub.apply(this, arguments)); };
  const oldDC = E.dialogueChoices;
  E.dialogueChoices = function (S) { return mark(S, oldDC.apply(this, arguments)); };

  // chaque combat note l’indice du journal où commence le tour affiché dans l’arène
  if (A.C) { const oldStart = A.C.start; A.C.start = function (S) { const n0 = S.log.length; const r = oldStart.apply(this, arguments); if (S.cb) S.cb.tmark = n0; return r; }; }
})();
