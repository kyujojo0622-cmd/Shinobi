/* m2_eco.js — Économie : l’argent sert à quelque chose. Logement (loyer, achat), nourriture, équipement qui s’use,
   munitions (kunai / shuriken), entretien des lames, taxes, solde indexée sur les points stratégiques, sanctions du service. */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const E = A.E, P = A.P, C = A.C, U = A.UX;
  const M2 = (A.M2 = A.M2 || {});
  const abs = (S) => S.world.year * 360 + S.world.day;
  const absH = (S) => abs(S) * 24 + S.world.hour;
  const cl = A.clamp;
  const has = (a, x) => (a || []).indexOf(x) >= 0;

  M2.ecoSt = function (S) {
    const m = M2.st(S);
    if (!m.eco) {
      const pc = S.pc, fam = (S.cast.family || []).map((i) => S.npcs[i]).filter((n) => n && n.alive !== false && n.fixed === 'family' && n.rel !== 'serviteur');
      const alone = !fam.length && pc.clan === 'aucun';
      m.eco = { house: { type: alone ? 'chambre' : 'famille', since: abs(S), owed: 0 }, pantry: alone ? 4 : 0, dock: 0, paid: 0, ledger: [] };
    }
    return m.eco;
  };
  const log = (S, t) => { const e = M2.ecoSt(S); e.ledger.unshift({ d: abs(S), t }); if (e.ledger.length > 14) e.ledger.length = 14; };
  const spend = (S, n, why) => { if (S.pc.ryo < n) { E.sys(S, 'Pas assez de ryō (' + n + ' nécessaires).'); return false; } S.pc.ryo -= n; if (why) log(S, '−' + n + ' ryō · ' + why); return true; };
  M2.house = (S) => A.HOUSES[M2.ecoSt(S).house.type] || A.HOUSES.famille;
  M2.livesAlone = (S) => M2.ecoSt(S).house.type !== 'famille';

  // le « chez-soi » du héros dépend de son logement
  const oldHome = P.homeId;
  P.homeId = function (S) { const e = S.m2 && S.m2.eco; if (e && e.house && ['chambre', 'appartement', 'maison', 'domaine'].indexOf(e.house.type) >= 0) return 'maison'; return oldHome.apply(this, arguments); };

  /* ---------- Nourriture ---------- */
  const oldEat = P.eat;
  P.eat = function (S) {
    const e = M2.ecoSt(S);
    if (e.house.type !== 'famille' && P.isHome(S) && P.meal(S)) {
      const k = 'eat_' + abs(S) + '_' + P.meal(S);
      if (!S.flags[k]) {
        if (e.pantry <= 0) { E.narr(S, [A.say('Le garde-manger était vide. <nom> regarda les étagères nues, puis la bourse à sa ceinture : il faudrait passer au marché, ou manger à la gargote.', A.ctx(S))]); E.advance(S, 0.1); return; }
        e.pantry--;
      }
    }
    return oldEat.apply(this, arguments);
  };
  M2.eatOut = function (S) {
    const pc = S.pc, w = P.meal(S); if (!w) return E.narr(S, ['Les gargotes ne servaient plus rien : il n’était pas l’heure.']);
    const k = 'eat_' + abs(S) + '_' + w; if (S.flags[k]) return E.narr(S, ['Tu avais déjà mangé.']);
    if (!spend(S, 14, 'repas à la gargote')) return;
    S.flags[k] = 1; S.flags.fed = absH(S); E.advance(S, 0.75); E.applyFx(S, { fat: -6, hp: 6, stress: -2 });
    E.narr(S, ['Une soupe de nouilles, un thé brûlant, un bol de riz sur le comptoir d’une gargote du marché. Ça ne valait pas la table de chez soi, mais ça tenait au corps. (−14 ryō)']);
  };
  M2.buyFood = function (S) {
    const pc=S.pc; if (!spend(S,28,'six rations à emporter')) return;
    pc.inv=pc.inv||{}; pc.inv.vivres=(pc.inv.vivres||0)+6; E.advance(S,0.3);
    E.sys(S,'🍱 Six vivres de terrain ajoutés à ton sac (total : '+pc.inv.vivres+'). Tu peux les consommer depuis l’inventaire.');
  };
  M2.stockPantry = function (S) {
    const e=M2.ecoSt(S); if(e.pantry>=18)return E.sys(S,'Ton garde-manger est plein (18 repas).');
    if(!spend(S,28,'réapprovisionnement du garde-manger'))return;
    e.pantry=Math.min(18,e.pantry+6); E.advance(S,.3); E.sys(S,'🥘 Garde-manger réapprovisionné : '+e.pantry+'/18 repas.');
  };
  M2.inn = function (S) {
    if (!spend(S, 25, 'nuit à l’auberge')) return; E.narr(S, ['Une chambre étroite, un futon qui sentait la lessive, un volet qui claquait. On a connu pire.']);
    S.flags._inn = 1; E.rest(S, P.sleepHours ? P.sleepHours(S) : 8); S.flags._inn = 0;
  };

  /* ---------- Logement ---------- */
  M2.moveTo = function (S, type) {
    const e = M2.ecoSt(S), h = A.HOUSES[type], pc = S.pc; if (!h) return;
    if (type === e.house.type) return E.sys(S, 'Tu y habites déjà.');
    if (h.prix > 0) { if (!spend(S, h.prix, 'achat : ' + h.nom)) return; }
    else if (h.loyer > 0) { if (!spend(S, h.loyer, 'premier loyer : ' + h.nom)) return; }
    e.house = { type, since: abs(S), owed: 0 }; S.flags.homeless = 0; E.advance(S, 2);
    E.narr(S, [h.prix ? 'On signa les papiers devant un notaire patient. Les clés étaient lourdes : ' + h.nom.toLowerCase() + ' était à toi. (−' + h.prix + ' ryō)' : 'Tu signas le bail et pris la clé. Premier loyer : ' + h.loyer + ' ryō.']);
    E.note(S, 'Nouveau logement : ' + h.nom + '.');
  };

  /* ---------- Équipement ---------- */
  M2.gearOf = (S) => { const pc = S.pc; pc.gear = pc.gear || {}; return pc.gear; };
  M2.buyGear = function (S, id) {
    const pc = S.pc, g = A.GEAR[id]; if (!g) return;
    if (g.slot === 'arme' && M2.bladeOf && M2.bladeOf(pc)) return E.sys(S, 'Ta lame (' + A.ART_ALL[M2.bladeOf(pc)].nom + ') occupe déjà l’emplacement d’arme.');
    if (g.rank && pc.rankIdx < g.rank) return E.sys(S, 'Le forgeron refuse de te le vendre : « Reviens avec un grade de ' + A.GRADES[g.rank].nom + '. »');
    const cur = M2.gearOf(S)[g.slot], back = cur && A.GEAR[cur.id] ? Math.round(A.GEAR[cur.id].prix * 0.3 * (cur.dur / A.GEAR[cur.id].dur)) : 0;
    if (!spend(S, g.prix, g.nom)) return;
    pc.ryo += back; M2.gearOf(S)[g.slot] = { id, dur: g.dur }; E.derive(pc); E.advance(S, 0.3);
    E.sys(S, '⚒ Équipé : ' + g.nom + (back ? ' (ancien équipement repris : +' + back + ' ryō)' : '') + '.');
  };
  M2.repairCost = function (S, kind, id) {
    if (kind === 'gear') { const o = M2.gearOf(S)[id], d = o && A.GEAR[o.id]; if (!d || o.dur >= d.dur) return 0; return Math.max(5, Math.round(d.prix * 0.35 * (1 - o.dur / d.dur))); }
    const b = A.BLADES[id]; return S.pc.artBroken && S.pc.artBroken[id] ? 30 + (b.upkeep || 0) : 0;
  };
  M2.repair = function (S, kind, id) {
    const c = M2.repairCost(S, kind, id); if (!c) return E.sys(S, 'Rien à réparer.');
    if (!spend(S, c, 'réparation')) return;
    if (kind === 'gear') { const o = M2.gearOf(S)[id]; o.dur = A.GEAR[o.id].dur; } else { S.pc.artBroken[id] = 0; }
    E.derive(S.pc); E.advance(S, 1); E.sys(S, '🔧 Réparé (−' + c + ' ryō).');
  };
  const wear = function (S, n) {
    const pc = S.pc, g = M2.gearOf(S); let broke = null;
    Object.keys(g).forEach((sl) => { const o = g[sl], d = A.GEAR[o.id]; if (!d || o.dur <= 0) return; o.dur = Math.max(0, o.dur - n); if (o.dur === 0) broke = d.nom; });
    if (broke) { E.derive(pc); E.sys(S, '⚠ ' + broke + ' est hors d’usage : plus aucun bonus avant réparation (forge, marché).'); }
  };
  if (C) {
    const oldFinish = C.finish;
    C.finish = function (S, res) {
      const a = S.cb && S.cb.ammo, spar = S.cb && S.cb.spar;
      const r = oldFinish.apply(this, arguments);
      try {
        if (a && S.pc) { ['kunai', 'shuriken'].forEach((k) => { const back = Math.floor((a[k] || 0) * 0.5); if (back) S.pc.inv[k] = (S.pc.inv[k] || 0) + back; }); }
        if (!spar && S.pc && S.pc.gear) wear(S, res === 'win' ? 3 : 6);
      } catch (e) { /* rien */ }
      return r;
    };
    const oldAct = C.act;
    C.act = function (S, arg) {
      const a = String(arg || ''), pc = S.pc, AM = { 'tech:lancer': 'kunai', 'tech:salve_shuriken': 'shuriken' }[a];
      if (AM) {
        if (!(pc.inv[AM] > 0)) { E.sys(S, 'Plus de ' + AM + ' dans ta sacoche. (Marché : kunai 12 ryō, shuriken 8 ryō.)'); return; }
        pc.inv[AM]--; if (!pc.inv[AM]) delete pc.inv[AM]; S.cb.ammo = S.cb.ammo || {}; S.cb.ammo[AM] = (S.cb.ammo[AM] || 0) + 1;
      }
      return oldAct.apply(this, arguments);
    };
  }

  /* ---------- Tick mensuel : loyer, taxes, entretien, solde ---------- */
  M2.ecoMonth = function (S) {
    const pc = S.pc, e = M2.ecoSt(S), h = M2.house(S), d = abs(S), out = [];
    if (h.loyer && pc.rankIdx < 1) out.push('chambre prise en charge par l’Académie');
    else if (h.loyer) {
      if (pc.ryo >= h.loyer) { pc.ryo -= h.loyer; out.push('loyer −' + h.loyer); e.owed = 0; }
      else { e.house.owed = (e.house.owed || 0) + 1; out.push('loyer IMPAYÉ'); E.sys(S, '🏠 Tu n’as pas pu payer ton loyer (' + h.loyer + ' ryō). ' + (e.house.owed >= 2 ? 'Le propriétaire te met dehors.' : 'Une dernière chance avant l’expulsion.')); if (e.house.owed >= 2) { e.house = { type: 'rue', since: d, owed: 0 }; S.flags.homeless = 1; pc.stress = cl((pc.stress || 0) + 12, 0, 100); } }
    }
    if (h.taxe) { const t = Math.min(pc.ryo, h.taxe); pc.ryo -= t; out.push('taxe −' + t); }
    (pc.art || []).forEach((id) => { const b = A.BLADES[id]; if (!b || !b.upkeep) return; pc.artBroken = pc.artBroken || {}; if (pc.ryo >= b.upkeep) { pc.ryo -= b.upkeep; pc.artBroken[id] = 0; out.push(b.nom.toLowerCase() + ' −' + b.upkeep); } else { pc.artBroken[id] = 1; E.sys(S, '🗡 ' + b.nom + ' n’est plus entretenue : elle rouille, plus aucun bonus. (Forge : ' + (30 + b.upkeep) + ' ryō)'); } });
    // solde indexée sur les points stratégiques, retenues du service
    if (pc.rankIdx >= 1 && U && U.SOLDE) {
      const base = U.SOLDE[Math.min(pc.rankIdx, U.SOLDE.length - 1)], served = d - (S.flags.lastMis || 0) <= 30, mult = M2.mult(S, pc.village);
      const adj = Math.round(base * (mult - 1) * (served ? 1 : 0.35)), dock = e.dock ? Math.round(base * e.dock) : 0;
      if (adj) { pc.ryo = Math.max(0, pc.ryo + adj); out.push('solde ×' + mult.toFixed(2) + ' ' + (adj > 0 ? '+' : '') + adj); }
      if (dock) { pc.ryo = Math.max(0, pc.ryo - dock); out.push('retenue disciplinaire −' + dock); e.dock = 0; }
    }
    if (out.length) { E.sys(S, '🧾 Comptes du mois : ' + out.join(' · ') + '.'); log(S, 'Mois : ' + out.join(' · ')); }
    E.derive(pc);
  };

  const oldND = E.newDay;
  E.newDay = function (S) {
    const r = oldND.apply(this, arguments);
    try { M2.ecoSt(S); if (abs(S) % 30 === 2) M2.ecoMonth(S); } catch (e) { if (G.console && G.console.warn) G.console.warn('m2.eco', e); }
    return r;
  };
  const oldNC = E.newCampaign;
  E.newCampaign = function () {
    const S = oldNC.apply(this, arguments);
    try { M2.ecoSt(S); const pc = S.pc; if (pc.tech && pc.tech.salve_shuriken && !pc.inv.shuriken) pc.inv.shuriken = 6; if (S.m2.eco.house.type === 'chambre') pc.ryo += 40; } catch (e) { /* rien */ }
    return S;
  };
  // dormir chez soi quand on n’a plus de chez-soi : impossible
  const oldAct0 = E.act;
  E.act = function (S, a) {
    switch (a && a.t) {
      case 'm2_eat_out': S.menu = null; return M2.eatOut(S);
      case 'm2_food': M2.buyFood(S); return M2.menu(S);
      case 'm2_pantry': M2.stockPantry(S); return M2.menu(S);
      case 'm2_inn': S.menu = null; return M2.inn(S);
      case 'm2_house': S.menu = null; return M2.moveTo(S, a.arg);
      case 'm2_gear': M2.buyGear(S, a.arg); return M2.gearMenu(S);
      case 'm2_repair': M2.repair(S, a.arg.split(':')[0], a.arg.split(':')[1]); return M2.repairMenu(S);
      case 'm2_menu': return M2.menu(S);
      case 'm2_gear_menu': return M2.gearMenu(S);
      case 'm2_house_menu': return M2.houseMenu(S);
      case 'm2_repair_menu': return M2.repairMenu(S);
      case 'sleep': case 'rest2': {
        const e = M2.ecoSt(S);
        if (e.house.type === 'rue' && P.isHome(S) && !S.flags._inn) { return E.narr(S, ['La porte ne s’ouvrait plus : tu n’habites plus ici. Il reste l’auberge (25 ryō), le temple, ou une chambre à louer à l’agence du marché.']); }
        break;
      }
    }
    return oldAct0.apply(this, arguments);
  };

  /* ---------- Menus ---------- */
  M2.menu = function (S) {
    const pc = S.pc, e = M2.ecoSt(S), type = E.here(S).type, shop = type === 'marche' || type === 'port', items = [];
    if (shop) {
      items.push({ label: '🍜 Manger à la gargote (14 ryō)', t: 'm2_eat_out', hint: P.meal(S) ? '45 min' : 'pas à cette heure' });
      items.push({ label: '🍱 Acheter 6 vivres à emporter (28 ryō)', t: 'm2_food', hint: 'sac : ' + (pc.inv.vivres || 0) + ' vivres' });
      items.push({ label: '🥘 Ravitailler le garde-manger (6 repas · 28 ryō)', t: 'm2_pantry', hint: 'stock du foyer : ' + e.pantry + '/18' });
      items.push({ label: '🏠 Agence immobilière : louer, acheter', t: 'm2_house_menu', hint: 'logement actuel : ' + M2.house(S).nom });
      items.push({ label: '🛏 Passer la nuit à l’auberge (25 ryō)', t: 'm2_inn', hint: 'repos' });
    } else items.push({ label: 'Rends-toi au marché pour tes achats', t: 'back' });
    S.menu = { title: 'Vie matérielle — ' + pc.ryo + ' ryō', items };
  };
  M2.gearMenu = function (S) {
    const pc = S.pc, g = M2.gearOf(S), items = Object.keys(A.GEAR).map((id) => { const d = A.GEAR[id], cur = g[d.slot], low = d.rank && pc.rankIdx < d.rank; return { label: d.nom + ' — ' + d.prix + ' ryō', t: 'm2_gear', arg: id, hint: (low ? '🔒 grade ' + A.GRADES[d.rank].nom + ' · ' : '') + d.desc + (cur && cur.id === id ? ' · déjà équipé' : cur ? ' · remplace : ' + A.GEAR[cur.id].nom : '') }; });
    S.menu = { title: 'Forge — ' + pc.ryo + ' ryō', items };
  };
  M2.repairMenu = function (S) {
    const pc = S.pc, g = M2.gearOf(S), items = [];
    Object.keys(g).forEach((sl) => { const c = M2.repairCost(S, 'gear', sl), d = A.GEAR[g[sl].id]; items.push({ label: d.nom + ' — ' + g[sl].dur + '/' + d.dur, t: 'm2_repair', arg: 'gear:' + sl, hint: c ? 'réparer : ' + c + ' ryō' : 'en bon état' }); });
    (pc.art || []).forEach((id) => { if (A.BLADES[id]) { const c = M2.repairCost(S, 'art', id); items.push({ label: A.BLADES[id].nom, t: 'm2_repair', arg: 'art:' + id, hint: c ? 'remise en état : ' + c + ' ryō' : 'en bon état' }); } });
    if (!items.length) items.push({ label: 'Tu n’as rien à faire réparer', t: 'back' });
    S.menu = { title: 'Réparations — ' + pc.ryo + ' ryō', items };
  };
  M2.houseMenu = function (S) {
    const pc = S.pc, e = M2.ecoSt(S), items = [];
    Object.keys(A.HOUSES).filter((k) => k !== 'famille' && k !== e.house.type).forEach((k) => { const h = A.HOUSES[k]; items.push({ label: h.nom + ' — ' + (h.prix ? 'achat ' + h.prix + ' ryō' : 'loyer ' + h.loyer + ' ryō/mois'), t: 'm2_house', arg: k, hint: h.note + (h.taxe ? ' Taxe : ' + h.taxe + ' ryō/mois.' : '') }); });
    S.menu = { title: 'Agence immobilière — logement actuel : ' + M2.house(S).nom, items };
  };

  M2.ecoPanel = function (S) {
    const pc = S.pc, e = M2.ecoSt(S), h = M2.house(S), g = M2.gearOf(S), out = [];
    out.push({ h: 'Finances', rows: [['Bourse', pc.ryo + ' ryō'], ['Logement', h.nom + (h.loyer ? ' · loyer ' + h.loyer + '/mois' : '') + (h.taxe ? ' · taxe ' + h.taxe + '/mois' : '')], ['Garde-manger', e.house.type === 'famille' ? 'repas de famille (gratuit)' : e.pantry + ' repas'], ['Vivres dans le sac', (pc.inv.vivres || 0) + ' rations transportables'], ['Coefficient de solde', '×' + M2.mult(S, pc.village).toFixed(2) + ' (' + M2.ptsOf(S, pc.village).length + ' point(s) stratégique(s))'], ['Solde mensuelle', pc.rankIdx >= 1 ? Math.round(U.SOLDE[Math.min(pc.rankIdx, U.SOLDE.length - 1)] * M2.mult(S, pc.village)) + ' ryō' : 'argent de poche'], ['Retenue prévue', e.dock ? Math.round(e.dock * 100) + ' % (service manqué)' : 'aucune']] });
    out.push({ h: 'Équipement', rows: Object.keys(A.GEAR_SLOTS).map((sl) => [A.GEAR_SLOTS[sl], g[sl] ? A.GEAR[g[sl].id].nom + ' (' + g[sl].dur + '/' + A.GEAR[g[sl].id].dur + ')' + (g[sl].dur <= 0 ? ' — HORS D’USAGE' : '') : 'rien']).concat([['Kunai / shuriken', (pc.inv.kunai || 0) + ' / ' + (pc.inv.shuriken || 0)]]) });
    if ((pc.art || []).length) out.push({ h: 'Artefacts portés', rows: pc.art.map((id) => { const a = A.ART_ALL[id], b = A.BLADES[id]; return [a.nom, (pc.artBroken && pc.artBroken[id] ? 'ROUILLÉE — ' : '') + (b ? b.pros.concat(b.cons).join(' · ') : (Object.keys(a.m || {}).map((k) => k + ' ' + a.m[k]).join(', ')))]; }) });
    if (e.ledger.length) out.push({ h: 'Derniers mouvements', rows: e.ledger.slice(0, 8).map((x) => ['jour ' + (x.d % 360 || 360), x.t]) });
    return out;
  };
})();
