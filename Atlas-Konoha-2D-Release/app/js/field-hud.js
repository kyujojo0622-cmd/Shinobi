/* Small quality-of-life layer for the 2D field view. Original canvas art remains local. */
(function () {
  'use strict';
  const A = window.ATLAS;
  if (!A || !A.E) return;
  const E = A.E;
  const clamp = A.clamp || ((n, lo, hi) => Math.max(lo, Math.min(hi, n)));

  function ensureNeeds(pc) {
    if (!pc) return;
    if (!Number.isFinite(pc.hunger)) pc.hunger = 88;
    if (!Number.isFinite(pc.thirst)) pc.thirst = 90;
  }
  const oldMakePC = E.makePC;
  E.makePC = function () {
    const pc = oldMakePC.apply(this, arguments);
    ensureNeeds(pc);
    return pc;
  };
  const oldNewCampaign = E.newCampaign;
  E.newCampaign = function () {
    const S = oldNewCampaign.apply(this, arguments);
    ensureNeeds(S && S.pc);
    return S;
  };
  const oldAdvance = E.advance;
  E.advance = function (S, hours) {
    ensureNeeds(S && S.pc);
    const r = oldAdvance.apply(this, arguments);
    if (S && S.pc && Number.isFinite(hours) && hours > 0) {
      const pc = S.pc;
      pc.hunger = clamp(pc.hunger - hours * 1.15, 0, 100);
      pc.thirst = clamp(pc.thirst - hours * 1.8, 0, 100);
      if (pc.hunger < 18 || pc.thirst < 14) pc.fatigue = clamp(pc.fatigue + hours * .7, 0, 100);
      if (pc.thirst < 8 && hours >= 2) pc.hp = Math.max(1, pc.hp - Math.min(2, hours * .15));
    }
    return r;
  };
  const oldUseItem = E.useItem;
  E.useItem = function (S, id) {
    ensureNeeds(S && S.pc);
    const hadItem = S && S.pc && S.pc.inv && S.pc.inv[id] > 0;
    const result = oldUseItem.apply(this, arguments);
    if (!hadItem || !S || !S.pc || (S.pc.inv[id] || 0) >= (S.pc.inv[id] || 0) + 1) return result;
    const pc = S.pc;
    if (id === 'onigiri') { pc.hunger = clamp(pc.hunger + 38, 0, 100); pc.thirst = clamp(pc.thirst - 2, 0, 100); }
    else if (id === 'ration') { pc.hunger = clamp(pc.hunger + 58, 0, 100); }
    else if (id === 'the' || id === 'tea' || id === 'eau' || id === 'water') { pc.thirst = clamp(pc.thirst + 48, 0, 100); if (id === 'the' || id === 'tea') pc.hunger = clamp(pc.hunger + 5, 0, 100); }
    else if (A.ITEMS[id] && A.ITEMS[id].type === 'repas') { pc.hunger = clamp(pc.hunger + 28, 0, 100); }
    return result;
  };

  // A clan compound is private: random visitors from another house cannot appear inside it.
  const oldPopulate = E.populate;
  E.populate = function (S) {
    const result = oldPopulate.apply(this, arguments);
    const P = E.here(S);
    if (!P || P.type !== 'clan') return result;
    const clan = String(S.loc.place || '').replace(/^dom_/, '');
    S.scene.npcs = (S.scene.npcs || []).filter((id) => S.npcs[id] && S.npcs[id].clan === clan);
    while (S.scene.npcs.length < 2) {
      const n = E.genNpc(S, { village: S.loc.village, clan, ptype: P.type });
      S.scene.npcs.push(n.id);
    }
    return result;
  };

  function makeOverlay(host) {
    const box = document.createElement('aside');
    box.className = 'field-overlay';
    box.setAttribute('aria-label', 'État et obligations du shinobi');
    box.setAttribute('aria-live', 'polite');
    host.appendChild(box);
    return box;
  }
  function progressRow(icon, label, value, cls, reminder) {
    const row = document.createElement('div');
    const pct = Math.round(clamp(Number(value) || 0, 0, 100));
    row.className = 'need ' + cls + (pct < 25 ? ' low' : '');
    const iconEl = document.createElement('span'); iconEl.className = 'need-icon'; iconEl.textContent = icon;
    const body = document.createElement('div');
    const title = document.createElement('div'); title.className = 'need-name';
    const name = document.createElement('span'); name.textContent = label;
    const number = document.createElement('b'); number.textContent = pct + '%';
    title.append(name, number);
    const track = document.createElement('div'); track.className = 'need-track';
    const fill = document.createElement('i'); fill.style.width = pct + '%'; track.appendChild(fill);
    body.append(title, track);
    const right = document.createElement('span'); right.textContent = reminder || '';
    row.append(iconEl, body, right);
    if (pct < 25) { const tip = document.createElement('small'); tip.className = 'need-tip'; tip.textContent = pct < 12 ? 'À faire maintenant' : 'À prévoir bientôt'; row.appendChild(tip); }
    return row;
  }
  function updateOverlay(box, S) {
    if (!box || !S || !S.pc) return;
    ensureNeeds(S.pc);
    const pc = S.pc, grade = (A.GRADES[pc.rankIdx] || {}).nom || 'Shinobi';
    box.replaceChildren();
    const head = document.createElement('div'); head.className = 'field-head';
    const title = document.createElement('span'); title.textContent = 'ÉTAT DU SHINOBI';
    const rank = document.createElement('span'); rank.className = 'field-rank'; rank.textContent = grade;
    head.append(title, rank); box.appendChild(head);
    box.appendChild(progressRow('❤', 'Santé', pc.hp, 'hp', Math.round(pc.hp) + '/' + Math.round(pc.hpMax)));
    box.appendChild(progressRow('⚡', 'Chakra', pc.chakra, 'chakra', Math.round(pc.chakra) + '/' + Math.round(pc.chakraMax)));
    box.appendChild(progressRow('🍙', 'Faim', pc.hunger, 'hungry', ''));
    box.appendChild(progressRow('💧', 'Soif', pc.thirst, 'thirsty', ''));
    box.appendChild(progressRow('😴', 'Fatigue', 100 - pc.fatigue, 'fatigue', ''));
    const divider = document.createElement('div'); divider.className = 'field-divider'; box.appendChild(divider);
    const section = document.createElement('div'); section.className = 'field-section'; section.textContent = 'Obligations du jour'; box.appendChild(section);
    let hasDuty = false;
    const duty = A.M2 && A.M2.dutySt ? A.M2.dutySt(S) : null;
    if (duty && duty.day === S.world.year * 360 + S.world.day && duty.kind && A.M2.dutyOn(S)) {
      hasDuty = true;
      const names = { mission: 'Mission · bureau des missions', patrouille: 'Patrouille · portes et quartiers', equipe: 'Entraînement · terrain', formation: 'Formation · élèves genin', conseil: 'Rapports · conseil du village', guerre: 'Mobilisation · ordres de guerre' };
      const entry = document.createElement('div'); entry.className = 'field-duty' + (duty.done ? ' done' : '');
      const strong = document.createElement('strong'); strong.textContent = duty.done ? '✓ Service accompli' : '⚑ ' + (names[duty.kind] || 'Service du village');
      const detail = document.createElement('span'); detail.textContent = duty.done ? 'Tu as rempli ton devoir aujourd’hui.' : 'À présenter avant ' + (duty.dl || 10) + ' h · n’oublie pas de t’y rendre.';
      entry.append(strong, detail); box.appendChild(entry);
    }
    if (S.mission) {
      hasDuty = true;
      const entry = document.createElement('div'); entry.className = 'field-duty mission';
      const strong = document.createElement('strong'); strong.textContent = '📜 Mission en cours';
      const detail = document.createElement('span'); detail.textContent = (S.mission.o && S.mission.o.nom || 'Mission') + ' · étape ' + ((S.mission.stage || 0) + 1) + '/3';
      entry.append(strong, detail); box.appendChild(entry);
    }
    if (!hasDuty) { const idle = document.createElement('div'); idle.className = 'field-duty done'; idle.textContent = duty && duty.rest ? 'Jour de repos · aucune convocation.' : 'Aucune obligation urgente.'; box.appendChild(idle); }
    const hint = document.createElement('div'); hint.className = 'field-hint';
    hint.textContent = 'Faim et soif diminuent avec le temps. Utilise le Sac pour manger et boire.';
    box.appendChild(hint);
  }

  // The field HUD is part of the 2D layer, not a blocking modal; the doorway stays clickable.
  if (A.W2D && A.W2D.mount) {
    const oldMount = A.W2D.mount;
    A.W2D.mount = function (host) {
      const result = oldMount.apply(this, arguments);
      const box = makeOverlay(host);
      let lastPaint = 0;
      const tick = (time) => {
        if (!box.isConnected) return;
        if (time - lastPaint > 350) { updateOverlay(box, window.ATLAS.UI && window.ATLAS.UI.S); lastPaint = time; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return result;
    };
  }
})();
