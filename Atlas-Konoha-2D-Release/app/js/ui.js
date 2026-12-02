/* Atlas GM FR — Interface : accueil, assistant de création, écran de jeu. Aucune dépendance. */
(function () {
  'use strict';
  const A = window.ATLAS, E = A.E;
  const root = document.getElementById('app');

  /* ================= Utilitaires ================= */
  function h(tag, props) {
    const el = document.createElement(tag);
    for (const k in props || {}) {
      const v = props[k]; if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) [].concat(arguments[i]).flat(Infinity).forEach((c) => { if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c)); });
    return el;
  }
  const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  const put = (el, ...k) => { k.flat(Infinity).forEach((c) => { if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c)); }); return el; };
  const mem = {};
  const Store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(A.LZ ? A.LZ.unpack(v) : v) : d; } catch (e) { try { return k in mem ? JSON.parse(A.LZ ? A.LZ.unpack(mem[k]) : mem[k]) : d; } catch (e2) { return d; } } },
    set(k, v) { let s = JSON.stringify(v); if (A.LZ && s.length > 20000) { try { s = A.LZ.pack(s); } catch (e) { /* tant pis : non compressé */ } } try { localStorage.setItem(k, s); delete mem[k]; return true; } catch (e) { mem[k] = s; return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* rien */ } delete mem[k]; }
  };
  const K = { idx: 'atlasfr.idx', camp: (id) => 'atlasfr.c.' + id, chars: 'atlasfr.chars', profile: 'atlasfr.profile', theme: 'atlasfr.theme' };
  const pct = (a, b) => Math.max(0, Math.min(100, Math.round((a / (b || 1)) * 100)));
  const bar = (cls, a, b) => h('div', { class: 'bar ' + cls, role: 'img', 'aria-label': Math.round(a) + ' sur ' + Math.round(b) }, h('i', { style: 'width:' + pct(a, b) + '%' }));
  function toast(msg) { const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 2600); }
  function ask(title, text, okLabel, cb, danger) {
    const m = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'card' }, h('h2', null, title), h('p', null, text), h('div', { class: 'row', style: 'justify-content:flex-end;margin-top:1rem' },
        h('button', { class: 'btn ghost', onclick: () => m.remove() }, 'Annuler'),
        h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), onclick: () => { m.remove(); cb(); } }, okLabel))));
    document.body.append(m); m.querySelector('.btn.primary,.btn.danger').focus();
  }
  function applyTheme() { document.documentElement.setAttribute('data-theme', Store.get(K.theme, 'sombre')); }
  A.profile = Object.assign(A.profile, Store.get(K.profile, {}));
  const saveProfile = () => Store.set(K.profile, A.profile);

  /* ================= Sauvegarde ================= */
  let S = null, view = 'home';
  function save() {
    if (!S) return;
    S.updated = Date.now();
    const ok = Store.set(K.camp(S.id), S);
    const idx = Store.get(K.idx, []).filter((x) => x.id !== S.id);
    idx.push({ id: S.id, title: S.title, updated: S.updated, name: S.pc.name, village: S.pc.village, rank: A.GRADES[S.pc.rankIdx].nom, day: S.world.day, year: S.world.year, dead: !!S.dead });
    Store.set(K.idx, idx);
    if (!ok) toast('Espace de stockage plein : exporte ta sauvegarde (menu).');
  }
  function openCamp(id) {
    const c = Store.get(K.camp(id), null); if (!c) return toast('Sauvegarde introuvable.');
    S = c; E.choices(S); game();
  }
  function exportCamp(c) {
    const blob = new Blob([JSON.stringify(c)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: 'atlas-' + A.deaccent(c.pc.name).replace(/\W+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.json' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  function importFile(file) {
    const r = new FileReader();
    r.onload = () => {
      try { const c = JSON.parse(r.result); if (!c || !c.pc || !c.world || !c.log) throw new Error('format'); S = c; save(); E.choices(S); toast('Campagne importée.'); game(); }
      catch (e) { toast('Fichier invalide : ce n’est pas une sauvegarde Atlas.'); }
    };
    r.readAsText(file);
  }

  /* ================= SCEAUX DE VILLAGE (glyphes originaux) ================= */
  const wave = (y) => 'M2.5 ' + y + 'q2.4-3 4.8 0t4.8 0t4.8 0t4.8 0';
  const GLYPH = {
    kiri: '<path d="' + wave(7.5) + '"/><path d="' + wave(12.5) + '"/><path d="' + wave(17.5) + '"/>',
    konoha: '<path d="M12 21V10M12 14C6.5 14 4.5 9.5 4.5 5.5c5 0 7.5 3 7.5 8.5ZM12 11c4.5 0 7-2.8 7-6.5-4.2 0-7 2.2-7 6.5Z"/>',
    suna: '<circle cx="12" cy="8.5" r="3.2"/><path d="M2.5 19c3-4.5 6-4.5 9.5 0s6.5 4.5 9.5 0"/><path d="M2.5 13.8c2-2.6 4-3 6-1.4"/>',
    oto: '<circle cx="6" cy="12" r="1.6"/><path d="M10 8.2a5 5 0 0 1 0 7.6M13.6 5.2a9 9 0 0 1 0 13.6M17.2 2.4a13 13 0 0 1 0 19.2"/>',
    iwa: '<path d="M2.5 19.5 8.5 8l4 6 2.8-3.8 6.2 9.3Z"/>',
    kumo: '<path d="M7 12a3.5 3.5 0 0 1 0-7 4.5 4.5 0 0 1 8.5-.5A3 3 0 0 1 16.5 12Z"/><path d="M12.5 12 10 16.5h3.5L11 21.5"/>',
    ame: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z"/><path d="M9.5 15a2.8 2.8 0 0 0 2 2.2"/>',
    kusa: '<path d="M5.5 21C5.5 14 5.5 9.5 3.5 5M12 21V3.5M18.5 21c0-7 0-11.500 2-16"/>',
    taki: '<path d="M4 4.5h16M7 4.5v11M12 4.5v15M17 4.5v8"/><path d="M5 20.5q2-1.600 4 0t4 0t4 0t4 0"/>',
    yuki: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'
  };
  function seal(v, size) {
    const V = A.VILLAGES[v] || A.VILLAGES.konoha;
    return h('span', { class: 'seal' + (size ? ' ' + size : ''), style: '--c:' + V.couleur, 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" focusable="false">' + (GLYPH[v] || GLYPH.konoha) + '</svg>' });
  }

  /* ================= ACCUEIL ================= */
  function home() {
    view = 'home'; S = null; applyTheme();
    document.documentElement.style.setProperty('--acc', '#5d8794');
    const idx = Store.get(K.idx, []).sort((a, b) => b.updated - a.updated);
    const chars = Store.get(K.chars, []);
    const fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'sr', onchange: (e) => e.target.files[0] && importFile(e.target.files[0]) });
    const row = (v, title, line, small, acts) => h('div', { class: 'rw' }, seal(v, 'lg'),
      h('div', null, h('div', { class: 'tt' }, title), h('div', { class: 'ss' }, line, small ? h('small', null, small) : null)),
      h('div', { class: 'acts' }, acts));
    put(clear(root), h('div', { class: 'wrap' },
      h('header', { class: 'hero' },
        h('h1', null, 'Atlas'),
        h('p', { class: 'sub' }, 'Chroniques ninja'),
        h('p', null, 'Dix villages cachés, des clans, des bêtes à queues, des terres sauvages, des guerres qui naissent sans toi. Aucun scénario tracé : tu deviens ce que tu décides.'),
        h('p', null, 'Hors-ligne, en français, sans IA : un Auteur écrit avec ses propres phrases et des dés.'),
        h('div', { class: 'begin' },
          h('button', { class: 'btn primary', onclick: () => wizard() }, 'Nouvelle aventure en monde ouvert'),
          h('button', { class: 'btn', onclick: () => fileIn.click() }, 'Importer une sauvegarde'), fileIn),
        h('div', null,
          h('div', { class: 'seals-lab' }, 'Ou pars directement d’un village :'),
          h('div', { class: 'seals' }, A.VILLAGE_IDS.map((v) => h('button', { title: A.VILLAGES[v].nom, 'aria-label': 'Créer un personnage à ' + A.VILLAGES[v].nom, onclick: () => wizard({ village: v }) }, seal(v)))))),
      h('div', { class: 'sect' }, h('h2', null, 'Mes campagnes')),
      idx.length ? h('div', { class: 'rows' }, idx.map((c) => row(c.village, c.title,
        c.name + ' · ' + (A.VILLAGES[c.village] || {}).court + ' · ' + c.rank + (c.dead ? ' · †' : ''), 'Dernière partie : ' + new Date(c.updated).toLocaleString('fr-FR'),
        [h('button', { class: 'btn primary sm', onclick: () => openCamp(c.id) }, 'Continuer'),
          h('button', { class: 'btn sm', onclick: () => { const x = Store.get(K.camp(c.id), null); x && exportCamp(x); } }, 'Exporter'),
          h('button', { class: 'btn sm danger', onclick: () => ask('Supprimer la campagne ?', '« ' + c.title + ' » sera effacée définitivement.', 'Supprimer', () => { Store.del(K.camp(c.id)); Store.set(K.idx, Store.get(K.idx, []).filter((x) => x.id !== c.id)); home(); }, true) }, 'Supprimer')])))
        : h('div', { class: 'empty' }, 'Aucune campagne pour l’instant. Crée ton personnage : la première page s’écrit dès que tu arrives au village.'),
      chars.length ? [h('div', { class: 'sect' }, h('h2', null, 'Mes personnages')), h('div', { class: 'rows' }, chars.map((c, i) => row(c.village, c.name,
        (A.VILLAGES[c.village] || {}).court + (c.clan !== 'aucun' ? ' · ' + A.CLANS[c.clan].nom : '') + (c.jin ? ' · ' + A.BIJUU[c.jin].nom : ''), null,
        [h('button', { class: 'btn sm primary', onclick: () => wizard(c) }, 'Nouvelle campagne'),
          h('button', { class: 'btn sm danger', onclick: () => { chars.splice(i, 1); Store.set(K.chars, chars); home(); } }, 'Retirer')])))] : null,
      h('details', { class: 'auteur' },
        h('summary', null, 'Réglages de l’Auteur'),
        h('div', { class: 'in' },
          h('p', null, 'Les textes viennent de milliers de fragments assemblés selon le lieu, l’heure, la météo, le caractère des gens et ce qui t’est arrivé. Pendant le jeu, 👍 / 👎 sous un paragraphe apprend à l’Auteur ce que tu préfères.'),
          h('div', { class: 'row' },
            h('label', null, 'Longueur des descriptions : ', h('select', { onchange: (e) => { A.profile.len = e.target.value; saveProfile(); } }, [['courte', 'Courte'], ['normale', 'Normale'], ['longue', 'Longue']].map((o) => h('option', { value: o[0], selected: A.profile.len === o[0] }, o[1])))),
            h('button', { class: 'btn sm', onclick: () => ask('Réinitialiser l’entraînement ?', 'Tous tes 👍 / 👎 seront oubliés.', 'Réinitialiser', () => { A.profile.weights = {}; saveProfile(); toast('Entraînement réinitialisé.'); }) }, 'Réinitialiser l’entraînement'),
            h('button', { class: 'btn sm', onclick: () => { Store.set(K.theme, Store.get(K.theme, 'sombre') === 'sombre' ? 'parchemin' : 'sombre'); applyTheme(); } }, 'Thème sombre / parchemin')))),
      h('p', { class: 'foot' }, 'Univers inspiré de Naruto et du wiki de la communauté Solve ; le lore d’Iwa, de Kumo et des petits villages est original.')));
  }

  function mkSettings(extra) { return Object.assign({ tone: 'sombre', permadeath: false, difficulty: 2, len: A.profile.len }, extra || {}); }
  function startPreset(p) {
    const pc = E.makePC(Object.assign({}, p.cfg));
    S = E.newCampaign({ pc, arc: p.arc, kageName: p.kageName, title: p.titre, settings: mkSettings() });
    A.STORY.open(S); E.choices(S); save(); game();
  }

  /* ================= ASSISTANT DE CRÉATION ================= */
  const CAP = A.POINT_CAP || 4;
  function wizard(preload) {
    view = 'wizard'; applyTheme();
    const W = Object.assign({ name: '', sex: 'm', age: 9, village: 'kiri', clan: 'aucun', origin: 'ninja', orient: 'hetero', genie: false, specs: [], rank: 'Academie', aff: [], aff2: '', jin: '', traits: [], alloc: {}, bg: '', title: '', status: 'shinobi', permadeath: false, difficulty: 2 }, preload ? JSON.parse(JSON.stringify(preload)) : {});
    if (!A.VILLAGES[W.village]) W.village = 'kiri';
    if (!W.aff || !W.aff.length) W.aff = [A.AFF_BY_VILLAGE[W.village][0]];
    if (!Array.isArray(W.specs)) W.specs = [];
    const POINTS = () => A.pointsFor(cfgOf());
    /* Cohérence : origine compatible avec le clan, spécialités compatibles avec le village/clan, points dans la limite. */
    const fix = () => {
      if (!A.originsFor(W.clan, W.village).some((o) => o.id === W.origin)) W.origin = A.defaultOrigin(W.clan, W.village);
      W.traits = W.traits.filter((t) => !A.traitBlocked(W.clan, t));
      const c = cfgOf(); W.specs = W.specs.filter((id) => A.SPECS[id] && A.specAvailable(id, c).ok);
      while (W.specs.length && !A.specCheck(W.specs, c).ok) W.specs.pop();
      let extra = used() - POINTS(); for (const k of A.STAT_IDS) { while (extra > 0 && (W.alloc[k] || 0) > 0) { W.alloc[k]--; extra--; } }
    };
    const used = () => A.STAT_IDS.reduce((a, k) => a + (W.alloc[k] || 0), 0);
    const cfgOf = () => ({ name: W.name || 'Sans-nom', sex: W.sex, age: +W.age || 9, village: W.village, clan: W.clan, origin: W.origin, orient: W.orient || 'hetero', genie: !!W.genie, specs: W.specs.slice(), rank: W.rank, aff: W.aff.concat(W.aff2 && W.aff2 !== W.aff[0] ? [W.aff2] : []), jin: W.jin || null, traits: W.traits, alloc: W.alloc, bg: W.bg });
    let firstDraw = true;
    const draw = () => {
      const y = window.scrollY, ak = (document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-k')) || null;
      const V = A.VILLAGES[W.village];
      document.documentElement.style.setProperty('--acc', V.couleur);
      let pv; try { pv = E.makePC(cfgOf()); } catch (e) { pv = null; }
      const k = (key, el) => { el.setAttribute('data-k', key); return el; };
      const field = (lab, ctl, cls) => h('div', { class: 'field' + (cls ? ' ' + cls : '') }, h('label', null, lab), ctl);
      const sel = (key, opts, val, on) => k(key, h('select', { onchange: (e) => on(e.target.value) }, opts.map((o) => h('option', { value: o[0], selected: o[0] === val }, o[1]))));
      const fs = (title, ...kids) => h('fieldset', { class: 'fs' }, h('legend', null, title), kids);
      const previewName = h('h2', null, W.name || 'Sans-nom');

      const secId = fs('Identité',
        field('Nom', k('name', h('input', { type: 'text', value: W.name, maxlength: 30, placeholder: 'ex. Haruka', autocomplete: 'off', oninput: (e) => { W.name = e.target.value; previewName.textContent = W.name || 'Sans-nom'; } })), 'name'),
        h('div', { class: 'two' },
          field('Genre', sel('sex', [['m', 'Garçon / homme'], ['f', 'Fille / femme']], W.sex, (v) => { W.sex = v; draw(); })),
          field('Âge (6 à 45)', k('age', h('input', { type: 'number', min: 6, max: 45, value: W.age, oninput: (e) => { W.age = Math.max(6, Math.min(45, +e.target.value || 9)); } })))));

      const secVillage = fs('Village',
        h('div', { class: 'tiles', role: 'group', 'aria-label': 'Village de naissance' }, A.VILLAGE_IDS.map((v) => {
          const X = A.VILLAGES[v];
          return k('v-' + v, h('button', { class: 'tile', style: '--c:' + X.couleur, 'aria-pressed': W.village === v ? 'true' : 'false', onclick: () => { W.village = v; W.clan = 'aucun'; W.aff = [A.AFF_BY_VILLAGE[v][0]]; W.aff2 = ''; W.specs = []; fix(); draw(); } },
            seal(v, 'sm'), h('span', null, h('b', null, X.court), h('small', { class: 'mute' }, X.pays))));
        })),
        h('p', { class: 'accr' }, V.nom + ', ' + V.surnom + '. ' + V.accroche));

      const secClan = fs('Clan',
        h('p', { class: 'help' }, 'Chaque clan a son propre don, ses techniques et sa place dans le village.'),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Clan' }, [k('c-aucun', h('button', { class: 'chip', 'aria-pressed': W.clan === 'aucun' ? 'true' : 'false', onclick: () => { W.clan = 'aucun'; fix(); draw(); } }, 'Aucun clan'))]
          .concat(V.clans.map((c) => k('c-' + c, h('button', { class: 'chip', title: A.CLANS[c].sub, 'aria-pressed': W.clan === c ? 'true' : 'false', onclick: () => { W.clan = c; fix(); draw(); } }, A.CLANS[c].nom))))),
        W.clan !== 'aucun' ? h('div', { class: 'clanbox' },
          h('h3', null, A.CLANS[W.clan].nom), h('div', { class: 'mute' }, A.CLANS[W.clan].sub),
          h('p', null, A.CLANS[W.clan].desc),
          A.passiveText ? h('p', { class: 'gift' }, '🧬 ', A.passiveText(W.clan)) : null,
          h('div', { class: 'mute' }, 'Techniques de clan : ' + A.CLANS[W.clan].tech.map((t) => (A.TECH[t] || {}).nom).filter(Boolean).join(', '))) : h('p', { class: 'note' }, 'Une famille ordinaire : pas de don héréditaire, mais personne ne te colle d’étiquette non plus.'));

      fix();
      const org = A.originById(W.origin);
      const genieOn = A.isGenie(cfgOf()), genieForced = genieOn && !W.genie;
      const orgs = A.originsFor(W.clan, W.village);
      const secWho = fs('Origine et grade',
        h('p', { class: 'help' }, W.clan !== 'aucun' ? 'Ces origines sont celles d’un membre du clan ' + A.CLANS[W.clan].nom + ' : ta famille, ton rang dans la maison et tes liens en dépendent.' : 'Ces origines sont celles d’une famille sans clan : ta famille, ton milieu et tes relations en dépendent.'),
        h('div', { class: 'two' },
          field('Origine', sel('origin', orgs.map((o) => [o.id, o.nom]), W.origin, (v) => { W.origin = v; draw(); })),
          field('Grade de départ', sel('rank', [['Academie', 'Élève de l’Académie'], ['Genin', 'Genin'], ['Chunin', 'Chûnin'], ['Jonin', 'Jônin']], W.rank, (v) => { W.rank = v; fix(); draw(); }))),
        h('p', { class: 'note' }, org.desc),
        h('label', { class: 'chk gen' }, k('genie', h('input', { type: 'checkbox', checked: genieOn, disabled: genieForced, onchange: (e) => { W.genie = e.target.checked; fix(); draw(); } })),
          h('span', null, h('b', null, A.GIFTS.genie.nom + (genieForced ? ' (imposé par ton origine ou ton âge)' : '')), h('small', { class: 'mute' }, A.GIFTS.genie.desc))));

      const secPow = fs('Pouvoirs',
        h('div', { class: 'two' },
          field('Affinité principale', sel('aff1', Object.keys(A.ELEMENTS).map((e) => [e, A.ELEMENTS[e]]), W.aff[0], (v) => { W.aff = [v]; draw(); })),
          field('Seconde affinité (optionnelle)', sel('aff2', [['', '—']].concat(Object.keys(A.ELEMENTS).map((e) => [e, A.ELEMENTS[e]])), W.aff2, (v) => { W.aff2 = v; draw(); }))),
        field('Jinchūriki ?', sel('jin', [['', 'Non']].concat(A.BIJUU_ORDER.map((b) => [b, A.BIJUU[b].nom + ' (' + A.BIJUU[b].nomLong + ') — ' + A.BIJUU[b].queues + ' queue' + (A.BIJUU[b].queues > 1 ? 's' : '')])), W.jin, (v) => { W.jin = v; draw(); })),
        W.jin ? h('p', { class: 'note' }, 'La bête parlera dans tes rêves, répondra (ou pas) à ton lien, et profitera de ta colère. Le sceau peut s’user.') : null);

      const specCfg = cfgOf(), specCap = A.specCap(specCfg), specUsed = (A.specCheck(W.specs, specCfg).used || 0);
      const specChip = (id) => {
        const sp = A.SPECS[id], on = W.specs.indexOf(id) >= 0;
        const test = on ? { ok: true } : A.specCheck(W.specs.concat(id), specCfg);
        return k('s-' + id, h('button', { class: 'chip spec' + (!on && !test.ok ? ' off' : ''), title: sp.desc + (!on && !test.ok ? ' — Impossible : ' + test.why : ''), 'aria-pressed': on ? 'true' : 'false', 'aria-disabled': !on && !test.ok ? 'true' : 'false',
          onclick: () => { if (on) W.specs.splice(W.specs.indexOf(id), 1); else if (test.ok) W.specs.push(id); else { toast(test.why); return; } draw(); } }, A.specLabel(sp)));
      };
      const groupsShown = {}; Object.keys(A.SPECS).forEach((id) => { if (A.specAvailable(id, specCfg).ok) (groupsShown[A.SPECS[id].group] = groupsShown[A.SPECS[id].group] || []).push(id); });
      const secSpec = fs('Spécialités',
        h('p', { class: 'help' }, 'Ce qui te distingue des autres de ton village. Tu ne peux pas tout avoir : ' + specCap + ' emplacements, et un seul choix par catégorie (un seul animal ermite ou contrat par vie, une seule signature de village, une seule discipline). Chaque spécialité s’apprend ensuite au fil des années, pas d’un coup.'),
        h('div', { class: 'pts num' }, specUsed + ' / ' + specCap + ' emplacements de spécialité'),
        Object.keys(A.SPEC_GROUPS).filter((g) => groupsShown[g]).map((g) => h('div', { class: 'field' }, h('div', { class: 'lab' }, A.SPEC_GROUPS[g]), h('div', { class: 'chips', role: 'group', 'aria-label': A.SPEC_GROUPS[g] }, groupsShown[g].map(specChip)))),
        W.specs.length ? h('div', { class: 'specnote' }, W.specs.map((id) => h('p', { class: 'note' }, h('b', null, A.SPECS[id].nom + ' — '), A.SPECS[id].desc))) : h('p', { class: 'note' }, 'Aucune spécialité : tu resteras polyvalent, et libre d’en trouver une en route auprès d’un maître.'));

      const secChar = fs('Caractère',
        h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Traits (2 maximum)'),
          h('div', { class: 'chips', role: 'group', 'aria-label': 'Traits' }, A.TRAITS.map((t) => k('t-' + t, h('button', { class: 'chip', disabled: !!A.traitBlocked(W.clan, t), title: A.traitBlocked(W.clan, t) || A.TRAIT_DESC[t], 'aria-pressed': W.traits.indexOf(t) >= 0 ? 'true' : 'false', onclick: () => { const i = W.traits.indexOf(t); if (i >= 0) W.traits.splice(i, 1); else if (W.traits.length < 2) W.traits.push(t); draw(); } }, t)))),
          field('Attirance', sel('orient', Object.keys(A.L.ORI).map((o) => [o, A.L.ORI[o]]), W.orient || 'hetero', (v) => { W.orient = v; draw(); })),
          h('p', { class: 'help' }, 'La romance et l’amitié dépendent aussi de la compatibilité des traits : des caractères trop opposés ne bâtiront jamais de lien durable. Tout ce qui est romantique est réservé aux adultes (18 ans et plus) et reste sans scène explicite.'),
          h('p', { class: 'help' }, 'Tes traits guident le jeu : un acte conforme à ton caractère t’apaise, un acte qui le contredit te stresse, et sous trop de stress ton caractère craque. Ils évoluent aussi selon ce que tu fais.'),
          W.traits.map((t) => h('p', { class: 'note' }, h('b', null, t + ' — '), A.TRAIT_DESC[t] + '. ', h('span', { class: 'mute' }, A.traitSummary ? A.traitSummary(t) : '')))),
        h('div', { class: 'field' }, h('div', { class: 'lab' }, 'Caractéristiques — ', h('span', { class: 'pts num' }, (POINTS() - used()) + ' point' + (POINTS() - used() > 1 ? 's' : '') + ' à répartir'), ' (+' + CAP + ' max chacune' + (genieOn ? ', génie : +' + A.GIFTS.genie.pts + ' points' : '') + ')'),
          A.STAT_IDS.map((s) => h('div', { class: 'stat' }, h('span', null, A.STAT_NAME[s]), h('b', null, pv ? pv.stats[s] : '?'), bar('', pv ? pv.stats[s] : 0, 12),
            k('m-' + s, h('button', { class: 'btn sm', 'aria-label': 'Retirer un point à ' + A.STAT_NAME[s], onclick: () => { if ((W.alloc[s] || 0) > 0) { W.alloc[s]--; draw(); } } }, '−')),
            k('p-' + s, h('button', { class: 'btn sm', 'aria-label': 'Ajouter un point à ' + A.STAT_NAME[s], onclick: () => { if (used() < POINTS() && (W.alloc[s] || 0) < CAP) { W.alloc[s] = (W.alloc[s] || 0) + 1; draw(); } } }, '+'))))),
        field('Passé (facultatif)', k('bg', h('textarea', { placeholder: 'Quelques lignes sur ton personnage…', oninput: (e) => { W.bg = e.target.value; } }, W.bg))));

      const secGame = fs('Partie',
        W.rank !== 'Academie' ? field('Allégeance de départ', sel('status', [['shinobi', 'Shinobi du village (bandeau, missions, carrière)'], ['ronin', 'Rōnin (sans bandeau, contrats libres)'], ['nukenin', 'Renégat (déserteur, des chasseurs te cherchent)']], W.status || 'shinobi', (v) => { W.status = v; })) : null,
        field('Titre de la campagne', k('title', h('input', { type: 'text', value: W.title, maxlength: 60, placeholder: 'ex. L’ombre de la brume', oninput: (e) => { W.title = e.target.value; } }))),
        h('div', { class: 'two' },
          h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: W.permadeath, onchange: (e) => { W.permadeath = e.target.checked; } }), 'Mort définitive'),
          field('Difficulté', sel('diff', [['1', 'Douce'], ['2', 'Normale'], ['3', 'Rude']], String(W.difficulty), (v) => { W.difficulty = +v; }))));

      const foot = h('div', { class: 'wiz-foot' },
        h('button', { class: 'btn ghost', onclick: home }, '← Retour'),
        h('button', { class: 'btn', onclick: () => { const ch = Store.get(K.chars, []); ch.unshift(Object.assign({}, cfgOf(), { traits: W.traits, aff: cfgOf().aff, aff2: W.aff2 })); Store.set(K.chars, ch.slice(0, 40)); toast('Personnage enregistré.'); } }, 'Enregistrer le personnage'),
        h('button', { class: 'btn primary', onclick: begin }, 'Commencer l’aventure'));

      const left = h('div', null,
        h('div', { class: 'wiz-head' }, h('h1', null, 'Créer un personnage'), Store.get(K.chars, []).length ? h('button', { class: 'btn sm ghost', onclick: () => { const ch = Store.get(K.chars, []); if (ch.length) wizard(ch[0]); } }, 'Charger le dernier enregistré') : null),
        secId, secVillage, secClan, secWho, secPow, secSpec, secChar, secGame, foot);

      const right = h('aside', { class: 'preview', 'aria-label': 'Aperçu du personnage' },
        h('div', { class: 'who' }, seal(W.village, 'lg'), h('div', null, previewName,
          pv ? h('div', { class: 'mute' }, A.GRADES[pv.rankIdx].nom + ' · ' + V.court + (W.clan !== 'aucun' ? ' · ' + A.CLANS[W.clan].nom : '')) : null)),
        pv ? [h('dl', { class: 'kv' }, h('dt', null, 'PV'), h('dd', { class: 'num' }, pv.hpMax), h('dt', null, 'Chakra'), h('dd', { class: 'num' }, pv.chakraMax), h('dt', null, 'Emplacements de technique'), h('dd', { class: 'num' }, E.slotCap(pv)), h('dt', null, 'Origine'), h('dd', null, org.nom), genieOn ? h('dt', null, 'Don') : null, genieOn ? h('dd', null, A.GIFTS.genie.nom) : null, W.specs.length ? h('dt', null, 'Spécialités') : null, W.specs.length ? h('dd', null, W.specs.map((id) => A.SPECS[id].nom).join(', ')) : null, h('dt', null, 'Affinités'), h('dd', null, pv.aff.map((a) => A.ELEMENTS[a]).join(', ')), h('dt', null, 'Ryō'), h('dd', { class: 'num' }, pv.ryo)),
          h('h3', null, 'Techniques de départ'),
          pv.slots.concat(Object.keys(pv.tech).filter((i) => pv.slots.indexOf(i) < 0)).map((id) => h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, A.TECH[id].nom), h('span', { class: 'tag' }, A.TECH[id].rang)), h('div', { class: 'd' }, A.TECH[id].art || '')))] : null);

      put(clear(root), h('div', { class: 'wrap' }, h('div', { class: 'wiz' }, left, right)));
      if (firstDraw) { window.scrollTo(0, 0); firstDraw = false; }
      else {
        window.scrollTo(0, y);
        if (ak) { const el = root.querySelector('[data-k="' + ak + '"]'); if (el) el.focus({ preventScroll: true }); }
      }
    };
    const begin = () => {
      if (!W.name.trim()) { toast('Donne un nom à ton personnage.'); const n = root.querySelector('[data-k="name"]'); n && n.focus(); return; }
      const cfg = cfgOf();
      const pc = E.makePC(cfg);
      S = E.newCampaign({ pc, title: W.title.trim() || ('Chronique de ' + pc.name), settings: mkSettings({ permadeath: W.permadeath, difficulty: W.difficulty }) });
      if (W.status && W.status !== 'shinobi' && W.rank !== 'Academie') { A.W.ensure(S); A.W.setStatus(S, W.status); if (W.status === 'nukenin') S.flags.hunted = 0; }
      A.STORY.open(S); E.choices(S); save(); game();
    };
    draw();
  }

  /* ================= JEU ================= */
  const ICON_W = { clair: '☀', couvert: '☁', pluie: '🌧', brume: '🌫', orage: '⛈', vent: '💨', neige: '❄', sable: '🏜' };
  const ICON_S = { printemps: '🌸', 'été': '☀', automne: '🍂', hiver: '❄' };
  let regV = null, regBand = null;
  const ui = { prg: {} };
  let tab = 'perso', shown = 90, rendered = new WeakSet(), refs = {}, sideOpen = false, allPages = false, lastStart = -1, mapView = false, arenaItems = false, worldMode = true, worldMounted = false;
  const GROUPS = [
    ['moi', '🧍 Moi', [['perso', 'Fiche'], ['equip', 'Équipement'], ['grimoire', 'Grimoire'], ['sac', 'Sac'], ['progres', 'Progression']]],
    ['gens', '👥 Gens', [['social', 'Social'], ['rel', 'Relations'], ['famille', 'Famille'], ['annuaire', 'Annuaire'], ['registre', 'Registre']]],
    ['monde', '🌍 Monde', [['guerre', 'Reliques & guerre'], ['clans', 'Clans'], ['monde', 'Chronique'], ['carte', 'Carte'], ['codex', 'Codex']]],
    ['suivi', '📋 Suivi', [['obj', 'Objectifs'], ['journal', 'Journal'], ['finances', 'Finances']]]
  ];
  const lastTab = {};

  function game() {
    view = 'game'; applyTheme(); tab = 'perso'; shown = 90; rendered = new WeakSet(); sideOpen = false;
    if (A.migrateMinorClans) A.migrateMinorClans(S);
    const log = h('div', { class: 'log', id: 'log', role: 'log', 'aria-label': 'Histoire' }, h('div', { class: 'in' }));
    const dock = h('div', { class: 'dock' }, h('div', { class: 'in' }));
    const scene = h('section', { class: 'scene', 'aria-label': 'Scène en cours' });
    const tools = h('section', { class: 'tools', 'aria-label': 'Équipement' });
    const arena = h('section', { class: 'arena', 'aria-label': 'Combat' });
    const mapv = h('section', { class: 'mapview', 'aria-label': 'Carte du village' });
    const world = h('section', { class: 'world2d', 'aria-label': 'Monde Naruto en vue du dessus' });
    allPages = false; lastStart = -1;
    const top = h('div', { class: 'top' });
    const hud = h('div', { class: 'hud' });
    const side = h('aside', { class: 'side', 'aria-label': 'Fiche et journal' }, h('div', { class: 'tabs', role: 'tablist' }), h('div', { class: 'subtabs', role: 'tablist' }), h('div', { class: 'pane' }));
    refs = { log, dock, top, hud, side, scene, tools, arena, mapv, world, game: null };
    worldMounted = false;
    put(clear(root), (refs.game = h('div', { class: 'game' }, h('aside', { class: 'acts' }, dock), h('main', { class: 'main' }, top, hud, world, scene, log, mapv, arena, tools), side)));
    render(true);
  }

  function render(first) {
    const V = A.VILLAGES[S.loc.village], pc = S.pc;
    document.documentElement.style.setProperty('--acc', V.couleur);
    const fight = (S.mode === 'combat' && !!S.cb) || (S.mode === 'battle' && !!S.bt);
    refs.game.classList.toggle('combat', fight);
    const useWorld = worldMode && S.mode !== 'battle' && !S.journey && !S.dead;
    refs.game.classList.toggle('world-active', useWorld);
    renderTop(V); renderHud(); renderScene(); renderStage(); renderLog(first); renderTools(); renderDock(); renderSide();
    if (useWorld && A.W2D) {
      if (!worldMounted) { A.W2D.mount(refs.world, S, { after, act, openDrawer, save, toggleClassic: () => { worldMode = false; if (A.W2D) A.W2D.unmount(); worldMounted = false; render(false); } }); worldMounted = true; }
      else A.W2D.update(S);
    } else if (worldMounted && A.W2D) { A.W2D.unmount(); worldMounted = false; }
    if (fight) { if (S.mode === 'battle') renderBattle(); else renderArena(); }
  }

  function renderTop(V) {
    const P = E.here(S), w = S.world;
    put(clear(refs.top),
      h('button', { class: 'btn sm ghost', onclick: () => { save(); home(); }, 'aria-label': 'Retour à l’accueil' }, '←'),
      seal(S.loc.village),
      h('div', { class: 'ttl' }, h('div', { class: 'where' }, P.nom + ' · ' + V.court), h('div', { class: 'when' }, E.dateStr(S) + ' · ' + (E.clock ? E.clock(S) + ' ' : '') + A.TIME_LABEL[A.timeKey(w.hour)] + ' · ' + (ICON_W[w.weather] || '') + ' ' + (A.WEATHER_LABEL[w.weather] || w.weather) + ' · ' + (ICON_S[A.season(w.day)] || '') + ' ' + A.season(w.day))),
      h('div', { class: 'sp' }),
      h('button', { class: 'btn sm world-view-btn', onclick: () => { worldMode = !worldMode; if (!worldMode && worldMounted && A.W2D) { A.W2D.unmount(); worldMounted = false; } render(false); } }, worldMode ? '📜 Récit' : '🗺 Monde 2D'),
      h('button', { class: 'btn sm menu-btn', onclick: () => { sideOpen = !sideOpen; refs.side.classList.toggle('open', sideOpen); } }, 'Fiche'),
      h('button', { class: 'btn sm', onclick: menu, 'aria-label': 'Menu' }, '☰', h('span', { class: 'mlab' }, ' Menu')));
  }
  function renderHud() {
    const pc = S.pc, j = pc.jin;
    const m = (ic, cls, a, b, tip) => h('div', { class: 'm', title: tip + ' : ' + Math.round(a) + ' / ' + Math.round(b), role: 'img', 'aria-label': tip + ' ' + Math.round(a) + ' sur ' + Math.round(b) }, h('span', { class: 'ic', 'aria-hidden': 'true' }, ic), bar(cls, a, b), h('b', null, Math.round(a)));
    put(clear(refs.hud), m('❤', 'hp', pc.hp, pc.hpMax, 'PV'), m('⚡', 'ck', pc.chakra, pc.chakraMax, 'Chakra'), m('😴', 'fat', pc.fatigue, 100, 'Fatigue'), m('🧠', 'st', pc.stress || 0, 100, 'Stress'),
      j ? m('🌀', 'hp', j.rage, 100, A.BIJUU[j.id].nom + ' · rage') : null, h('div', { class: 'ryo' }, h('b', null, pc.ryo + ' ryō'), h('span', { class: 'mute' }, A.GRADES[pc.rankIdx].nom)));
  }

  function renderLog(first) {
    const inn = refs.log.querySelector('.in'); clear(inn);
    const L = S.log, start = allPages ? 0 : Math.min(S.sceneStart || 0, L.length);
    if (lastStart !== (S.sceneStart || 0)) { allPages = false; lastStart = S.sceneStart || 0; }
    const from = Math.max(allPages ? 0 : start, L.length - shown);
    if (!allPages && start > 0) inn.append(h('button', { class: 'btn sm ghost more', onclick: () => { allPages = true; renderLog(false); } }, '↑ Pages précédentes (' + start + ' passages)'));
    else if (from > 0) inn.append(h('button', { class: 'btn sm ghost more', onclick: () => { shown += 90; renderLog(false); } }, '↑ Afficher les passages précédents'));
    let firstFresh = null, lastNarr = null;
    for (let i = from; i < L.length; i++) {
      const e = L[i], fresh = !rendered.has(e) && !first; rendered.add(e);
      let el;
      if (e.k === 'narr' || e.k === 'dial') {
        el = h('p', { class: e.k + (fresh ? ' fresh' : '') }, h('span', { html: A.html(e.t) }));
        if (e.k === 'narr' && e.u && e.u.length) {
          const up = h('button', { 'aria-label': 'J’aime ce passage', title: 'J’aime', 'aria-pressed': e.fb === 1 ? 'true' : 'false', onclick: () => { feedback(e, 1); render(false); } }, '👍');
          const dn = h('button', { 'aria-label': 'Je n’aime pas ce passage', title: 'Je n’aime pas', 'aria-pressed': e.fb === -1 ? 'true' : 'false', onclick: () => { feedback(e, -1); render(false); } }, '👎');
          el.append(h('span', { class: 'fb' }, up, dn));
        }
        if (e.k === 'narr') lastNarr = el;
      } else if (e.k === 'roll') el = h('div', null, h('span', { class: 'roll ' + (e.t[0] === '✔' ? 'ok' : 'ko') + (fresh ? ' fresh' : '') }, '🎲 ' + e.t));
      else if (e.k === 'pc') el = h('p', { class: 'pcsay' + (fresh ? ' fresh' : '') }, '« ' + e.t + ' »');
      else el = h('div', { class: 'sys' + (fresh ? ' fresh' : '') }, e.t);
      if (fresh && !firstFresh) firstFresh = el;
      inn.append(el);
    }
    if (lastNarr) lastNarr.classList.add('last');
    requestAnimationFrame(() => {
      if (first && !allPages) refs.log.scrollTop = 0;
      else if (first || !firstFresh) refs.log.scrollTop = refs.log.scrollHeight;
      else refs.log.scrollTop = Math.max(0, firstFresh.offsetTop - 40 - (firstFresh.offsetParent ? 0 : 0));
    });
  }


  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PICON = { maison: '🏠', clan: '🏯', academie: '🏫', pouvoir: '📜', marche: '🛒', archive: '🗃', temple: '🕯', port: '⚓', terrain: '🥋', lisiere: '🌳', portes: '🚪', sauvage: '🌲' };
  function mapHtml(d) {
    const X = (v) => Math.round(v * 1.6), Y = (v) => Math.round(v * 1.22 + 3), c = d.nodes.find((n) => n.type === 'marche') || d.nodes[0];
    let svg = '<svg viewBox="0 0 160 128" class="vmap" role="group" aria-label="Carte de ' + esc(d.name) + '">';
    d.nodes.forEach((n) => { if (n !== c && c) svg += '<line x1="' + X(c.x) + '" y1="' + Y(c.y) + '" x2="' + X(n.x) + '" y2="' + Y(n.y) + '" class="rd"/>'; });
    d.nodes.forEach((n) => {
      const small = n.type === 'clan' && !n.here && !n.home, showLb = !small || n.mine;
      const short = n.nom.split(' — ')[0].replace(/^(Domaine|Quartier|Résidence|Demeure)\s+(des |du |de la |de l’|de |d’)?/i, '').replace(/^(l’|la |le |les )/i, ''), lb = short.length > 11 ? short.slice(0, 10) + '…' : short;
      const tip = n.nom + (n.here ? ' — tu es ici' : '') + (n.home ? ' — chez toi' : '') + (n.open ? '' : ' — fermé') + (n.known.length ? '\nPersonnes que tu connais : ' + n.known.join(', ') : '') + (n.here ? '' : '\n≈ ' + (n.time < 1 ? Math.round(n.time * 60) + ' min' : n.time.toFixed(1) + ' h') + ' à pied');
      svg += '<g class="nd' + (small ? ' sm' : '') + (n.here ? ' here' : '') + (n.open ? '' : ' closed') + (n.home ? ' home' : '') + (n.mine ? ' mine' : '') + '" data-p="' + esc(n.id) + '" tabindex="0" role="button" aria-label="' + esc(n.nom) + (n.here ? ' (ici)' : '') + '" transform="translate(' + X(n.x) + ' ' + Y(n.y) + ')"><title>' + esc(tip) + '</title><circle r="' + (small ? 4.8 : 7.2) + '"/><text class="ic" y="' + (small ? 1.8 : 2.6) + '">' + (PICON[n.type] || '📍') + '</text>' + (showLb ? '<text class="lb" y="' + (small ? 9.2 : 12.6) + '">' + esc(lb) + '</text>' : '') + (n.count ? '<g class="bd"><circle cx="' + (small ? 4.6 : 6.4) + '" cy="-' + (small ? 4.4 : 6) + '" r="3.5"/><text x="' + (small ? 4.6 : 6.4) + '" y="-' + (small ? 3 : 4.6) + '">' + n.count + '</text></g>' : '') + '</g>';
    });
    return svg + '</svg>';
  }
  const SPELL_ICON = { atk: '⚡', def: '🛡', buff: '✨', heal: '💚', debuff: '⛓', gen: '🌀', util: '🌫' };
  const spellList = () => E.usable(S.pc).filter((id) => A.TECH[id] && A.TECH[id].type !== 'passive').sort((a, b) => (A.RANKR[A.TECH[a].rang] - A.RANKR[A.TECH[b].rang]) || A.TECH[a].nom.localeCompare(A.TECH[b].nom, 'fr'));
  const canMove = () => S.mode === 'free' && !S.menu && !S.journey;

  /* ----- Fiche de scène : lieu, heure, présents, bascule Récit / Carte ----- */
  function renderScene() {
    const P = E.here(S), w = S.world, V = A.VILLAGES[S.loc.village], M2 = A.M2, el = clear(refs.scene);
    const ppl = (S.scene.npcs || []).map((id) => S.npcs[id]).filter(Boolean);
    const chips = ppl.map((n) => { const t = M2 && n.tseen ? M2.titles(S, n)[0] : ''; return h('button', { class: 'chip' + (S.scene.talk === n.id ? ' on' : ''), disabled: !canMove() && S.scene.talk !== n.id, title: t || '', onclick: () => { if (S.scene.talk === n.id) return; mapView = false; direct({ t: 'talk', arg: n.id }, true); } }, String(A.N.label(S, n)).replace(/^💬\s*Parler à\s*/i, ''), t ? h('span', { class: 'ttl' }, t) : null); });
    if (S.journey) mapView = false;
    put(el,
      h('div', { class: 'sc-info' },
        h('div', { class: 'sc-loc' }, (PICON[P.type] || '📍') + ' ' + P.nom, h('span', { class: 'sc-v' }, V.court), h('span', { class: 'sc-time' }, '🕒 ' + (E.clock ? E.clock(S) : '') + ' · ' + A.TIME_LABEL[A.timeKey(w.hour)])),
        chips.length ? h('div', { class: 'chips' }, chips) : h('span', { class: 'mute sc-none' }, S.journey ? 'La route est vide.' : 'Personne d’autre ici.')),
      !S.journey && M2 && M2.mapData && A.placesOf(S.loc.village).length ? h('div', { class: 'seg', role: 'tablist', 'aria-label': 'Vue centrale' },
        h('button', { role: 'tab', 'aria-selected': mapView ? 'false' : 'true', onclick: () => { mapView = false; render(false); } }, '📜 Récit'),
        h('button', { role: 'tab', 'aria-selected': mapView ? 'true' : 'false', onclick: () => { mapView = true; render(false); } }, '🗺 Carte')) : null);
  }
  /* ----- Vue Carte : grande carte du village à la place du récit ----- */
  function renderStage() {
    const M2 = A.M2, show = mapView && !S.journey && M2 && M2.mapData, el = clear(refs.mapv);
    refs.log.style.display = show ? 'none' : ''; refs.mapv.style.display = show ? '' : 'none';
    if (!show) return;
    const d = M2.mapData(S);
    const box = h('div', { class: 'mapbox' }, h('div', { class: 'mapwrap', html: mapHtml(d) }), h('div', { class: 'mapnote' }, 'Touche un lieu pour t’y rendre · le chiffre : personnes que tu connais là-bas · ◉ ici · 🏠 chez toi · pointillé : lieu fermé'));
    const go = (t) => { const g = t.closest && t.closest('.nd'); if (g) { const id = g.getAttribute('data-p'); if (id !== S.loc.place) { mapView = false; direct({ t: 'move', arg: id }, true); } } };
    box.addEventListener('click', (e) => go(e.target));
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e.target); } });
    put(el, h('div', { class: 'in' }, h('h3', null, 'Carte de ' + A.VILLAGES[S.loc.village].court), box));
  }

  /* ----- Barre d’équipement + tiroirs (grimoire, sac, équipement) ----- */
  function slotCard(sl) {
    const it = sl.item;
    return h('div', { class: 'scard' + (it ? '' : ' empty') + (it && it.broken ? ' broken' : '') },
      h('div', { class: 'sh' }, h('span', { class: 'si' }, sl.icon), h('span', { class: 'sl' }, sl.label)),
      it ? [h('div', { class: 'sn' }, it.nom, it.sub ? h('span', { class: 'ss' }, ' · ' + it.sub) : null),
        h('div', { class: 'sd' }, it.desc),
        it.dur != null ? [bar('', it.dur, it.max), h('div', { class: 'mute' }, 'Usure : ' + it.dur + '/' + it.max + (it.broken ? ' — hors d’usage (forge)' : ''))] : null,
        it.locked ? h('div', { class: 'warn' }, '⌛ Ne t’obéit pas encore : ' + it.locked.join(' ; ')) : null,
        it.broken && it.kind === 'blade' ? h('div', { class: 'warn' }, 'Rouillée : entretien impayé (forge, ' + (it.upkeep || 0) + '+ ryō).') : null,
        (it.pros || []).length ? h('ul', { class: 'pc' }, it.pros.map((x) => h('li', { class: 'pro' }, '+ ' + x))) : null,
        (it.cons || []).length ? h('ul', { class: 'pc' }, it.cons.map((x) => h('li', { class: 'con' }, '− ' + x))) : null]
        : h('div', { class: 'sd mute' }, sl.slot === 'relique' ? 'Aucune relique. Le chef du village les attribue ; un clan lègue la sienne à son héritier.' : sl.slot === 'arme' ? 'Aucune arme. Achète-en une à la forge du marché, ou obtiens une lame auprès du chef.' : 'Vide. Forge du marché.'));
  }
  let drawerEl = null;
  function closeDrawer() { if (drawerEl) { drawerEl.remove(); drawerEl = null; } }
  function openDrawer(kind) {
    closeDrawer();
    const pc = S.pc, M2 = A.M2; let body, title;
    if (kind === 'character') { title = 'Personnage'; body = PANES.perso(); } else if (kind === 'grimoire') {
      title = '📖 Grimoire';
      body = h('div', { class: 'dgrid' }, spellList().map((id) => { const t = A.TECH[id], c = A.C.cost(pc, t); return h('div', { class: 'spell big t-' + t.type }, h('div', { class: 'sn' }, (SPELL_ICON[t.type] || '•') + ' ' + t.nom), h('div', { class: 'sm' }, t.art + ' · rang ' + t.rang + ' · ' + c + ' ck'), t.desc ? h('div', { class: 'sd' }, t.desc) : null); }));
    } else if (kind === 'sac') {
      title = '🎒 Sac';
      const inv = Object.keys(pc.inv).filter((id) => A.ITEMS[id]);
      body = h('div', { class: 'dlist' }, inv.length ? inv.map((id) => { const it = A.ITEMS[id], usable = ['repas', 'soin', 'chakra'].indexOf(it.type) >= 0 && canMove(); return h('div', { class: 'irow' }, h('div', null, h('b', null, it.nom + ' ×' + pc.inv[id]), h('div', { class: 'mute' }, it.desc || '')), usable ? h('button', { class: 'btn sm', onclick: () => { closeDrawer(); E.useItem(S, id); after(); } }, 'Utiliser') : null); }) : h('p', { class: 'mute' }, 'Ton sac est vide.'), h('div', { class: 'irow' }, h('b', null, '💴 ' + pc.ryo + ' ryō')));
    } else {
      title = '⚔ Équipement';
      body = typeof PANES !== 'undefined' && PANES.equip ? PANES.equip() : h('div', { class: 'dgrid' }, M2.slots(S).map(slotCard));
    }
    drawerEl = h('div', { class: 'drawer-bg', onclick: (e) => { if (e.target === drawerEl) closeDrawer(); } }, h('div', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div', { class: 'dh' }, h('h2', null, title), h('button', { class: 'btn sm', onclick: closeDrawer }, '✕')), body));
    document.body.append(drawerEl);
  }
  function renderTools() {
    const pc = S.pc, el = clear(refs.tools), M2 = A.M2, slots = M2.slots(S);
    put(el, h('div', { class: 'eqbar' },
      slots.map((sl) => h('button', { class: 'slot' + (sl.item ? ' full' : '') + (sl.item && (sl.item.broken || sl.item.locked) ? ' broken' : ''), title: sl.label + ' : ' + (sl.item ? sl.item.nom : 'vide'), onclick: () => openDrawer('equip') }, h('span', { class: 'si' }, sl.icon), h('span', { class: 'sn' }, sl.item ? sl.item.nom : sl.label))),
      h('span', { class: 'sp' }),
      h('button', { class: 'btn sm', onclick: () => openDrawer('grimoire') }, '📖 Grimoire · ' + spellList().length),
      h('button', { class: 'btn sm', onclick: () => openDrawer('sac') }, '🎒 Sac · ' + Object.keys(pc.inv).filter((id) => A.ITEMS[id]).reduce((a, k) => a + pc.inv[k], 0))));
  }

  /* ----- Arène : le combat plein écran, un seul regard (ennemi, texte du tour, tes sorts) ----- */

  /* ----- Bataille par unités : ton unité face à la leur, les autres fronts en résumé ----- */
  function renderBattle() {
    const el = clear(refs.arena), bt = S.bt, pc = S.pc, cur = S.cur || [], BT = A.M2.bt, me = bt.f.pc, lead = me.role === 'leader';
    const byId = (id) => cur.find((c) => c.id === id);
    const press = (id) => { const c = byId(id); if (c) act(c.id); };
    const U = (id) => bt.units.find((u) => u.id === id);
    const ratio = (id) => { const fs = Object.values(bt.f).filter((f) => f.unit === id), t = fs.reduce((a, f) => a + f.hpMax, 0) || 1; return fs.reduce((a, f) => a + (f.ko || f.fled ? 0 : Math.max(0, f.hp)), 0) / t; };
    const tok = (f, enemy) => h('button', { class: 'tok' + (f.ko ? ' ko' : '') + (f.fled ? ' fled' : '') + (f.pc ? ' me' : '') + (enemy && bt.target === f.id ? ' tgt' : '') + (f.role === 'leader' ? ' lead' : ''), disabled: !enemy || f.ko || f.fled, title: f.full + ' · grade ' + A.GRADES[Math.min(9, f.rk)].nom + (f.traits.length ? ' · ' + f.traits.join(', ') : '') + (enemy ? ' · cliquer pour viser' : ''), onclick: () => press('t_' + f.id) },
      h('span', { class: 'av' }, (f.ko ? '✖' : f.fled ? '↩' : f.nm[0] || '?'), f.role === 'leader' ? h('i', { class: 'cr' }, '♛') : null),
      h('span', { class: 'tn' }, f.pc ? 'Toi' : f.nm), bar(f.side === 'a' ? 'hp' : 'hp', Math.max(0, f.ko ? 0 : f.hp), f.hpMax));
    const row = (uid, enemy) => h('div', { class: 'b-row ' + (enemy ? 'enemy' : 'mine') }, h('div', { class: 'b-un' }, (enemy ? 'Ennemis · ' : 'Ton unité · ') + U(uid).name + ' · moral ' + Math.max(0, Math.round(U(uid).morale))), h('div', { class: 'b-toks' }, Object.values(bt.f).filter((f) => f.unit === uid).map((f) => tok(f, enemy))));
    const fronts = bt.units.filter((u) => u.side === 'a' && u.id !== 'a0').map((u) => h('div', { class: 'fr' }, h('span', null, u.name), h('div', { class: 'frb' }, bar('hp', ratio(u.id) * 100, 100), bar('hp eb', ratio('b' + u.idx) * 100, 100)), h('span', { class: 'mute' }, u.routed ? 'brisée' : Math.round(ratio(u.id) * 100) + ' % / ' + Math.round(ratio('b' + u.idx) * 100) + ' %')));
    const ord = BT.ORD, stc = BT.STANCE, u0 = U('a0'), leader = bt.f[u0.leader];
    const ordBtn = (k) => h('button', { class: 'ord' + (bt.order === k ? ' on' : ''), title: ord[k].txt, onclick: () => press('o_' + k) }, ord[k].ic + ' ' + ord[k].nom);
    const stBtn = (k) => h('button', { class: 'ord' + (bt.stance === k ? ' on' : ''), title: stc[k].txt, onclick: () => press('s_' + k) }, stc[k].ic + ' ' + stc[k].nom);
    const techs = cur.filter((c) => /^act:tech:/.test(c.a.arg)), items = cur.filter((c) => /^act:item:/.test(c.a.arg));
    const move = (c) => { const t = A.TECH[c.a.arg.slice(9)]; return h('button', { class: 'move t-' + t.type, title: t.desc || t.art, onclick: () => act(c.id) }, h('span', { class: 'mn' }, (SPELL_ICON[t.type] || '•') + ' ' + t.nom), h('span', { class: 'mc' }, t.rang + ' · ' + A.C.cost(pc, t) + ' ck')); };
    const sa = Math.round(A.M2.bt.score(S, 'a')), sb = Math.round(A.M2.bt.score(S, 'b'));
    put(el,
      h('div', { class: 'b-head' }, h('b', null, '⚔ Bataille — ' + (bt.pt || 'la frontière')), h('span', null, 'Tour ' + Math.min(bt.round, bt.maxR) + ' / ' + bt.maxR), h('span', { class: 'b-sc' }, A.VILLAGES[bt.a].court + ' ' + sa + ' — ' + sb + ' ' + A.VILLAGES[bt.b].court)),
      row('b0', true), row('a0', false),
      fronts.length ? h('div', { class: 'b-fronts' }, h('div', { class: 'mute' }, 'Autres fronts (toi à gauche, eux à droite)'), fronts) : null,
      h('div', { class: 'a-say', 'aria-live': 'polite' }, bt.say.length ? bt.say.map((t) => h('p', null, t)) : h('p', { class: 'mute' }, lead ? 'Tu commandes. Choisis un ordre, puis ton action.' : (leader ? leader.full + ' donne l’ordre : ' + ord[u0.order].nom + '. ' + ord[u0.order].txt : ''))),
      lead ? h('div', { class: 'b-orders' }, h('div', { class: 'mute' }, 'Ordre à ton unité (ils suivent selon leur respect pour toi, leur moral et leur caractère)'), h('div', { class: 'ords' }, Object.keys(ord).map(ordBtn)), h('div', { class: 'mute' }, ord[bt.order].txt))
        : h('div', { class: 'b-orders' }, h('div', { class: 'ordnow' }, '📣 Ordre de ' + (leader ? leader.nm : 'ton chef') + ' : ', h('b', null, ord[u0.order].nom)), h('div', { class: 'ords' }, Object.keys(stc).map(stBtn)), h('div', { class: 'mute' }, stc[bt.stance].txt + (bt.stance !== 'follow' ? ' (désobéir a des conséquences)' : ''))),
      h('div', { class: 'moves' }, techs.map(move)),
      h('div', { class: 'basics' }, ['a_atk', 'a_guard', 'a_bij', 'a_flee'].map((id) => byId(id)).filter(Boolean).map((c) => h('button', { class: 'bas', title: c.hint || '', onclick: () => act(c.id) }, c.label)), items.map((c) => h('button', { class: 'bas', onclick: () => act(c.id) }, c.label))));
  }

  const STAT_ICON = { brume: '🌫', leurre: '🪞', peur: '😨', confus: '💫', entrave: '⛓', ralenti: '🐌', etourdi: '💥', poison: '☠', brule: '🔥', saigne: '🩸' };
  function renderArena() {
    const el = clear(refs.arena), cb = S.cb, pc = S.pc, cur = S.cur || [];
    const f = cb.foe, tm = Math.min(cb.tmark == null ? S.log.length : cb.tmark, S.log.length);
    const lines = S.log.slice(tm).filter((e) => e.k === 'narr' || e.k === 'dial' || e.k === 'sys' || e.k === 'pc').slice(-7);
    const n = (c) => cur.indexOf(c) + 1;
    const techs = cur.filter((c) => /^tech:/.test(String(c.a.arg)));
    const items = cur.filter((c) => /^item:/.test(String(c.a.arg)));
    const basic = cur.filter((c) => ['atk', 'guard', 'bij', 'flee', 'talk'].indexOf(String(c.a.arg)) >= 0);
    const other = cur.filter((c) => techs.indexOf(c) < 0 && items.indexOf(c) < 0 && basic.indexOf(c) < 0);
    const stIcons = (st) => Object.keys(st || {}).filter((k) => st[k] > 0 || st[k] === true).map((k) => h('span', { class: 'stt', title: k }, (STAT_ICON[k] || '•') + ' ' + k));
    const btn = (c, cls, lab, sub) => h('button', { class: cls + (c.off ? ' off' : ''), title: c.hint || '', onclick: () => act(c.id) }, h('span', { class: 'k' }, n(c) <= 9 ? n(c) : ''), h('span', { class: 'mn' }, lab), sub ? h('span', { class: 'mc' }, sub) : null);
    const move = (c) => { const id = String(c.a.arg).slice(5), t = A.TECH[id]; return btn(c, 'move t-' + t.type, (SPELL_ICON[t.type] || '•') + ' ' + t.nom, t.rang + ' · ' + A.C.cost(pc, t) + ' ck'); };
    const BL = { atk: '👊 Attaque', guard: '🛡 Garde', bij: '🌀 La bête', flee: '🏃 Fuir', talk: '🗣 Reddition' };
    put(el,
      h('div', { class: 'a-card enemy' }, h('div', { class: 'a-top' }, h('b', null, f.nom), h('span', { class: 'lv' }, 'Niv. ' + f.lvl)), bar('hp big', f.hp, f.hpMax), h('div', { class: 'a-n' }, Math.round(f.hp) + ' / ' + f.hpMax + ' PV', stIcons(f.st))),
      h('div', { class: 'a-say', 'aria-live': 'polite' }, lines.length ? lines.map((e) => h('p', { class: e.k === 'sys' ? 'sys' : '' }, h('span', { html: A.html(e.t) }))) : h('p', { class: 'mute' }, f.look ? f.nom + ', ' + f.look + '.' : '')),
      h('div', { class: 'a-card mine' }, h('div', { class: 'a-top' }, h('b', null, pc.name), pc.jin ? h('span', { class: 'lv' }, A.BIJUU[pc.jin.id].nom + ' · rage ' + Math.round(pc.jin.rage)) : null), h('div', { class: 'a-two' }, h('div', null, bar('hp big', pc.hp, pc.hpMax), h('div', { class: 'a-n' }, Math.round(pc.hp) + ' / ' + pc.hpMax + ' PV')), h('div', null, bar('ck big', pc.chakra, pc.chakraMax), h('div', { class: 'a-n' }, Math.round(pc.chakra) + ' / ' + pc.chakraMax + ' chakra')))),
      other.length ? h('div', { class: 'a-other' }, other.map((c) => btn(c, 'btn primary', c.label))) : null,
      techs.length ? h('div', { class: 'moves' }, techs.map(move)) : null,
      h('div', { class: 'basics' }, basic.map((c) => btn(c, 'bas', BL[String(c.a.arg)] || c.label)), items.length ? h('button', { class: 'bas', onclick: () => { arenaItems = !arenaItems; renderArena(); } }, '🎒 Objets (' + items.length + ')') : null),
      arenaItems && items.length ? h('div', { class: 'a-items' }, items.map((c) => btn(c, 'bas', c.label.replace(/^🎒\s*/, '')))) : null);
  }

  const MOOD = (n) => (A.N && A.N.tier ? A.N.tier(n) : 'Neutre');
  function renderDock() {
    const inn = refs.dock.querySelector('.in'); clear(inn);
    if (S.dead) { const heirs = A.L ? A.L.heirs(S) : []; inn.append(h('div', { class: 'card' }, h('h3', null, 'Fin de la chronique'), h('p', null, 'L’histoire de ' + S.pc.name + ' s’achève ici.' + (heirs.length ? ' Mais elle peut continuer : quelqu’un porte ton sang.' : ' Elle reste lisible dans ta sauvegarde.')), heirs.map((k) => h('button', { class: 'btn primary', style: 'margin:.2rem .4rem .2rem 0', onclick: () => { E.act(S, { t: 'heir', arg: k.id }); save(); game(); } }, 'Continuer avec ' + k.nom + ' (' + k.age + ' ans)')), h('button', { class: 'btn primary', onclick: home }, 'Retour à l’accueil'))); return; }
    const L = S.cur && S.cur.length ? S.cur : E.choices(S);
    if (S.mode === 'combat' && S.cb) { const f = S.cb.foe; inn.append(h('div', { class: 'foe' }, h('div', null, h('b', null, f.nom), h('div', { class: 'mute' }, 'Niv. ' + f.lvl + (Object.keys(f.st || {}).length ? ' · ' + Object.keys(f.st).join(', ') : ''))), bar('hp', f.hp, f.hpMax), h('div', null, Math.round(f.hp) + '/' + f.hpMax))); }
    if (S.mode === 'dialogue' && S.scene.talk && S.npcs[S.scene.talk]) { const n = S.npcs[S.scene.talk]; inn.append(h('div', { class: 'npc' }, h('div', null, h('b', null, n.full), h('div', { class: 'mute' }, (n.rel || n.role) + (n.clan !== 'aucun' ? ' · ' + A.CLANS[n.clan].nom : '') + ' · ' + MOOD(n)), (A.N && A.N.isKnown(n) && n.traits ? h('div', { class: 'mute' }, n.traits.slice(0, 2).join(', ')) : null)), h('div', { style: 'flex:1' }, bar('', n.disp + 100, 200)))); }
    if (S.menu) inn.append(h('h3', null, S.menu.title));
    const one = (S.mode !== 'free' && S.mode !== 'combat' && S.mode !== 'dialogue') || !!S.menu;
    if (S.mode === 'free' && !S.menu && A.UX) { const bn = A.UX.banner(S); if (bn.length) inn.append(h('div', { class: 'banner' }, bn.slice(0, 2).map((b) => h('div', { class: 'bn ' + b.k }, b.t)), bn.length > 2 ? h('details', { class: 'bn-more' }, h('summary', null, '+ ' + (bn.length - 2) + ' autre(s)'), bn.slice(2).map((b) => h('div', { class: 'bn ' + b.k }, b.t))) : null)); }
    const box = h('div', { class: 'choices one' });
    L.forEach((c, i) => box.append(h('button', { class: 'ch ' + (c.off ? 'off ' : '') + (c.kind || '') + (c.hint && /✓/.test(c.hint) ? ' tgood' : '') + (c.hint && /✗/.test(c.hint) ? ' tbad' : ''), onclick: () => act(c.id) }, i < 9 ? h('span', { class: 'k', 'aria-hidden': 'true' }, i + 1) : null, h('span', { class: 'l' }, c.label), c.hint ? h('span', { class: 'hint' }, c.hint) : null)));
    inn.append(box);
  }
  function act(id) {
    const c = (S.cur || []).find((x) => x.id === id);
    if (c && S.mode === 'free' && !S.journey && (A.profile.page || 'tour') === 'tour' && !/^(menu_|hub_|back$|m2_.*menu$|m2_food$|m2_gear$|m2_repair$)/.test(c.a.t || '')) S.sceneStart = S.log.length;
    if (S.mode === 'combat' && S.cb) S.cb.tmark = S.log.length;
    E.pick(S, id); after();
  }
  function direct(a, mark) { if (S.mode !== 'free' || S.menu || S.journey) return toast('Termine d’abord ce qui est en cours.'); if (mark) S.sceneStart = S.log.length; E.actDirect(S, a); after(); }
  function after() { save(); render(false); }

  document.addEventListener('keydown', (e) => {
    if (view !== 'game' || !S || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement || {}).tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (/^[1-9]$/.test(e.key) && S.cur && S.cur[+e.key - 1]) act(S.cur[+e.key - 1].id);
  });

  /* ----- Menu ----- */
  function menu() {
    const fileIn = h('input', { type: 'file', accept: '.json', class: 'sr', onchange: (e) => e.target.files[0] && (m.remove(), importFile(e.target.files[0])) });
    const m = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu', onclick: (e) => { if (e.target === m) m.remove(); } },
      h('div', { class: 'card' }, h('h2', null, 'Menu'),
        h('div', { class: 'grid' },
          h('button', { class: 'btn', onclick: () => { save(); m.remove(); toast('Partie sauvegardée.'); } }, 'Sauvegarder maintenant'),
          h('button', { class: 'btn', onclick: () => exportCamp(S) }, 'Exporter cette campagne (.json)'),
          h('button', { class: 'btn', onclick: () => fileIn.click() }, 'Importer une campagne'), fileIn,
          h('label', null, 'Longueur des descriptions ', h('select', { onchange: (e) => { A.profile.len = e.target.value; S.settings.len = e.target.value; saveProfile(); } }, [['courte', 'Courte'], ['normale', 'Normale'], ['longue', 'Longue']].map((o) => h('option', { value: o[0], selected: A.profile.len === o[0] }, o[1])))),
          h('label', null, 'Affichage du texte ', h('select', { onchange: (e) => { A.profile.page = e.target.value; saveProfile(); render(false); } }, [['tour', 'Une page par action (dernier tour seulement)'], ['scene', 'Une page par scène (déplacement, repos)']].map((o) => h('option', { value: o[0], selected: (A.profile.page || 'tour') === o[0] }, o[1])))),
          h('label', null, h('input', { type: 'checkbox', checked: !!S.settings.mj, onchange: (e) => { S.settings.mj = e.target.checked; save(); renderSide(); } }), ' Vue du maître de jeu (montre talents et dons rares de tout le monde)'),
          h('button', { class: 'btn', onclick: () => { Store.set(K.theme, Store.get(K.theme, 'sombre') === 'sombre' ? 'parchemin' : 'sombre'); applyTheme(); } }, 'Thème sombre / parchemin'),
          h('button', { class: 'btn', onclick: () => ask('Réinitialiser l’entraînement ?', 'Tes 👍 / 👎 seront oubliés.', 'Réinitialiser', () => { A.profile.weights = {}; saveProfile(); toast('Fait.'); }) }, 'Réinitialiser l’entraînement de l’Auteur'),
          h('div', { class: 'note' }, 'Astuce : tout se fait par les menus. À la maison : repas, famille, préparation, puis « Sortir ». Dehors : lieux, personnes présentes, entraînement, esprit. Touches 1 à 9 : choisir.'),
          h('button', { class: 'btn primary', onclick: () => m.remove() }, 'Fermer'))));
    document.body.append(m);
  }

  /* ----- Panneau latéral ----- */
  function renderSide() {
    const tabs = refs.side.querySelector('.tabs'), sub = refs.side.querySelector('.subtabs'), pane = refs.side.querySelector('.pane');
    const g = GROUPS.find((x) => x[2].some((t) => t[0] === tab)) || GROUPS[0];
    put(clear(tabs), GROUPS.map((gr) => h('button', { role: 'tab', class: 'gt', 'aria-selected': gr === g ? 'true' : 'false', onclick: () => { tab = lastTab[gr[0]] || gr[2][0][0]; renderSide(); } }, gr[1])), h('button', { class: 'menu-btn', onclick: () => { sideOpen = false; refs.side.classList.remove('open'); } }, '✕'));
    put(clear(sub), g[2].map((t) => h('button', { role: 'tab', 'aria-selected': tab === t[0] ? 'true' : 'false', onclick: () => { tab = t[0]; lastTab[g[0]] = tab; renderSide(); } }, t[1])));
    const st = pane.scrollTop; put(clear(pane), (PANES[tab] || PANES.perso)()); pane.scrollTop = st;
  }
  const li = (t, d, extra) => h('div', { class: 'li' }, h('div', { class: 't' }, t, extra || null), d ? h('div', { class: 'd' }, d) : null);

  const gbar = (v, lo, hi) => bar(v < 0 ? 'bad' : '', v - lo, hi - lo);
  const PANES = {
    social() {
      const b = A.UX.socBars(S);
      const into = b.next != null ? Math.max(0, b.pts - b.base) : 1, span = b.next != null ? b.next - b.base : 1;
      return h('div', null, h('h3', null, 'Vie sociale'),
        h('div', { class: 'card' }, h('div', { class: 'li' }, h('div', { class: 't' }, 'Niveau ' + (b.lvl + 1) + ' : ' + b.name), h('div', { class: 'd' }, b.desc)),
          bar('', into, span), h('div', { class: 'mute' }, b.next != null ? b.pts + ' pts · prochain : ' + b.nextName + ' (' + b.next + ')' : b.pts + ' pts · niveau maximal')),
        h('h3', null, 'Cercles'),
        b.groups.map((g) => h('div', { class: 'li' }, h('div', { class: 't' }, g.n + ' · ' + (g.c ? g.v : '—') + (g.c ? ' (' + g.c + ' connus)' : '')), g.c ? gbar(g.v, -100, 100) : null, h('div', { class: 'd' }, g.tip))),
        h('div', { class: 'li' }, h('div', { class: 't' }, 'Amis : ' + b.friends + ' · Ennemis : ' + b.foes), b.fear > 3 ? h('div', { class: 'd' }, 'Crainte du village : ' + b.fear + ' / 100') : null),
        h('h3', null, 'Plus proches'), b.top.length ? b.top.map((x) => li(x.n, x.t + ' (' + x.d + ')')) : h('p', { class: 'mute' }, 'Personne pour l’instant : parle aux gens autour de toi.'),
        b.worst.length ? [h('h3', null, 'Rancunes'), b.worst.map((x) => li(x.n, x.t + ' (' + x.d + ')'))] : null,
        h('p', { class: 'mute' }, 'Le capital social grimpe en parlant (première fois du jour avec chaque personne), en passant du temps en famille, en participant aux fêtes, en aidant. Il baisse si tu fais peur ou si tu déçois.'));
    },
    obj() {
      const gs = A.UX.goalInfo(S);
      return h('div', null, h('h3', null, 'Objectifs en cours'), gs.map((g) => h('div', { class: 'li' }, h('div', { class: 't' }, g.text), bar('', g.cur, g.max), h('div', { class: 'd' }, Math.floor(g.cur) + ' / ' + Math.floor(g.max) + (g.rew.xp ? ' · récompense : ' + g.rew.xp + ' XP' + (g.rew.ryo ? ' + ' + g.rew.ryo + ' ryō' : '') : '')))),
        h('p', { class: 'mute' }, S.goals.done + ' objectif(s) accompli(s). De nouveaux apparaissent à mesure que tu en finis.'),
        h('h3', null, 'État du corps'), A.UX.states(S).length ? A.UX.states(S).map((x) => h('div', { class: 'li' }, h('div', { class: 't' }, x.t))) : h('p', { class: 'mute' }, 'Tout va bien.'));
    },
    perso() {
      const pc = S.pc, g = A.GRADES[pc.rankIdx], nx = A.GRADES[pc.rankIdx + 1], V = A.VILLAGES[pc.village];
      const j = pc.jin;
      return h('div', null,
        h('h3', null, pc.name + (pc.clan !== 'aucun' ? ' ' + A.CLANS[pc.clan].nom : '')),
        h('dl', { class: 'kv' }, h('dt', null, 'Grade'), h('dd', null, g.nom), h('dt', null, 'Âge'), h('dd', null, pc.age + ' ans'), h('dt', null, 'Village'), h('dd', null, V.nom), h('dt', null, 'Origine'), h('dd', null, A.originById(pc.origin).nom),
          h('dt', null, 'Traits'), h('dd', null, pc.traits.join(', ')), h('dt', null, 'Affinités'), h('dd', null, pc.aff.map((a) => A.ELEMENTS[a]).join(', ')), h('dt', null, 'Niveau'), h('dd', null, E.lvl(pc))),
        pc.genie ? h('div', { class: 'note' }, '✨ ' + A.GIFTS.genie.nom + ' : on attend beaucoup de toi.') : null,
        (pc.specs && pc.specs.length) ? [h('h3', null, 'Spécialités'), pc.specs.map((id) => { const sp = A.SPECS[id]; const trn = sp.path || (pc.late && pc.late[id]); return li(h('b', null, sp.nom), sp.desc, trn ? h('span', { class: 'tag' }, (pc.prog[id] || 0) + ' %') : null); })] : null,
        pc.clan !== 'aucun' && A.passiveText ? h('div', { class: 'note' }, '🧬 Don de clan — ' + A.passiveText(pc.clan)) : null,
        nx ? [h('div', { class: 'lab', style: 'margin-top:.7rem' }, 'XP ' + pc.xp + ' / ' + nx.xp), bar('xp', pc.xp - g.xp, nx.xp - g.xp)] : null,
        S.flags.promoPending ? h('div', { class: 'note' }, '⭐ Une évaluation de grade t’attend (menu principal).') : null,
        h('h3', null, 'Caractéristiques'),
        A.STAT_IDS.map((k) => h('div', { class: 'stat', style: 'grid-template-columns:7rem 2rem 1fr' }, h('span', null, A.STAT_NAME[k]), h('b', null, pc.stats[k]), bar('', pc.stats[k], 4 + pc.rankIdx + 1 + 2))),
        j ? [h('h3', null, 'Jinchūriki — ' + A.BIJUU[j.id].nom), h('dl', { class: 'kv' }, h('dt', null, 'Lien'), h('dd', null, Math.round(j.bond)), h('dt', null, 'Rage'), h('dd', null, Math.round(j.rage)), h('dt', null, 'Sceau'), h('dd', null, Math.round(j.seal) + ' %'), A.UX.sheetRows(S).map((r) => [h('dt', null, r[0]), h('dd', null, r[1])]))] : (A.UX.sheetRows(S).length ? h('dl', { class: 'kv' }, A.UX.sheetRows(S).map((r) => [h('dt', null, r[0]), h('dd', null, r[1])])) : null),
        pc.scars && pc.scars.length ? [h('h3', null, 'Cicatrices'), pc.scars.map((s) => li(s.t || s))] : null,
        h('dl', { class: 'kv', style: 'margin-top:1rem' }, h('dt', null, 'Combats'), h('dd', null, S.stats.fights), h('dt', null, 'Missions'), h('dd', null, S.stats.missions), h('dt', null, 'Jours'), h('dd', null, S.stats.days)));
    },
    grimoire() {
      const pc = S.pc, ids = Object.keys(pc.tech).sort((a, b) => (A.RANKR[A.TECH[a].rang] - A.RANKR[A.TECH[b].rang]) || A.TECH[a].nom.localeCompare(A.TECH[b].nom, 'fr'));
      return h('div', null, h('h3', null, 'Emplacements : ' + E.slotUsed(pc) + ' / ' + E.slotCap(pc)), bar('', E.slotUsed(pc), E.slotCap(pc)),
        h('p', { class: 'mute' }, 'Les techniques innées et de base n’occupent pas d’emplacement. Équipe celles que tu veux utiliser en combat.'),
        ids.map((id) => {
          const t = A.TECH[id], eq = pc.slots.indexOf(id) >= 0, free = E.slotCost(id) === 0;
          const btn = !free ? h('button', { class: 'btn sm', disabled: S.mode === 'combat', onclick: () => { if (eq) pc.slots.splice(pc.slots.indexOf(id), 1); else if (E.slotUsed(pc) + E.slotCost(id) <= E.slotCap(pc)) pc.slots.push(id); else return toast('Plus d’emplacement libre.'); save(); renderSide(); renderDock(); } }, eq ? 'Retirer' : 'Équiper') : h('span', { class: 'tag' }, t.innate ? 'innée' : 'de base');
          return h('div', { class: 'li' + (eq || free ? '' : ' off') }, h('div', { class: 't' }, h('b', null, t.nom), h('span', { class: 'tag' }, t.rang + ' · ' + t.type + ' · ' + (free ? 0 : t.slot) + ' empl.')), h('div', { class: 'd' }, t.art || ''), h('div', { class: 'row', style: 'margin-top:.3rem' }, btn));
        }));
    },
    sac() {
      const pc = S.pc, keys = Object.keys(pc.inv);
      return h('div', null, h('h3', null, pc.ryo + ' ryō'), keys.length ? keys.map((id) => { const it = A.ITEMS[id]; const usable = ['repas', 'soin', 'chakra'].indexOf(it.type) >= 0; return li(h('b', null, it.nom + ' ×' + pc.inv[id]), it.desc, usable && S.mode === 'free' ? h('button', { class: 'btn sm', onclick: () => { E.useItem(S, id); after(); } }, 'Utiliser') : null); }) : h('p', { class: 'mute' }, 'Ton sac est vide.'));
    },
    rel() {
      const L = Object.values(S.npcs).filter((n) => (n.met > 0 || n.fixed) && A.N.isKnown(n) && n.alive !== false).sort((a, b) => (b.fixed ? 1 : 0) - (a.fixed ? 1 : 0) || b.disp - a.disp);
      return h('div', null, L.length ? L.map((n) => li(h('b', null, n.full), (n.rel || n.role) + ' · ' + A.VILLAGES[n.village].court + (n.clan !== 'aucun' ? ' · ' + A.CLANS[n.clan].nom : '') + ' · ' + MOOD(n) + (n.traits && n.traits.length ? ' · ' + n.traits.slice(0, 2).join(', ') : ''), bar('', n.disp + 100, 200), (n.facts && n.facts.length) ? h('div', { class: 'd' }, '📖 ' + n.facts.map((f) => (typeof f === 'string' ? f : (f.t || ''))).filter(Boolean).join(' · ')) : null)) : h('p', { class: 'mute' }, 'Tu n’as encore parlé à personne.'));
    },
    famille() {
      const L = A.L, abs = S.world.year * 360 + S.world.day, pc = S.pc, out = [];
      L.ensure(S);
      out.push(h('h3', null, 'Cœur'), li(h('b', null, 'Attirance'), A.L.ORI[A.L.oriOf(pc)]));
      const mate = Object.values(S.npcs).find((n) => (n.rs === 'couple' || n.rs === 'marie') && n.alive !== false);
      out.push(li(h('b', null, mate ? (mate.rs === 'marie' ? (mate.sex === 'f' ? 'Épouse' : 'Époux') : (mate.sex === 'f' ? 'Compagne' : 'Compagnon')) + ' : ' + mate.full : 'Seul(e)'), mate ? 'Romance ' + Math.round(mate.rom || 0) + '/100 · Relation ' + mate.disp + ' · compatibilité ' + L.tier(L.compat(pc.traits, mate.traits)) : (pc.age < 18 ? 'La romance est réservée aux adultes (18 ans et plus).' : 'Personne pour l’instant : parle, fréquente, flirte… et vois ce qui naît.')));
      const pp = L.pcPreg(S); if (pp) out.push(li(h('b', null, '🤰 Tu attends un enfant'), 'Mois ' + Math.min(9, Math.floor((abs - pp.c) / 30) + 1) + ' sur 9. La fatigue pèse davantage vers la fin.'));
      Object.values(S.npcs).forEach((n) => { const p = L.pregOf(S, n.id); if (p && p.f === 'pc' && p.told) out.push(li(h('b', null, '🤰 ' + n.full + ' attend ton enfant'), 'Mois ' + Math.min(9, Math.floor((abs - p.c) / 30) + 1) + ' sur 9.')); });
      const kids = (S.life.kids || []).map((i) => S.npcs[i]).filter(Boolean);
      out.push(h('h3', null, 'Enfants (' + kids.length + ')'));
      if (!kids.length) out.push(h('p', { class: 'mute' }, 'Aucun enfant pour l’instant.'));
      kids.forEach((k) => out.push(li(h('b', null, k.full), (k.sex === 'f' ? 'Fille' : 'Fils') + ', ' + k.age + ' an' + (k.age > 1 ? 's' : '') + (k.alive === false ? ' (décédé)' : '') + ' · ' + (k.clan !== 'aucun' ? A.CLANS[k.clan].nom : 'sans clan') + (k.mixed ? ' (sang-mêlé)' : '') + ' · ' + k.traits.join(', ') + (k.latent && k.latent.length ? ' · un trait encore à venir' : '') + (k.gen && k.gen.genie ? ' · précocité remarquable' : ''))));
      const fam = (S.cast.family || []).map((i) => S.npcs[i]).filter((n) => n && (S.life.kids || []).indexOf(n.id) < 0 && n.id !== (mate && mate.id));
      if (fam.length) { out.push(h('h3', null, 'Famille')); fam.forEach((n) => out.push(li(h('b', null, n.full), (n.rel || '') + ' · ' + n.age + ' ans' + (n.alive === false ? ' (décédé)' : '')))); }
      return h('div', null, out);
    },
    progres() {
      const PG = A.PRG; if (!PG) return h('p', { class: 'mute' }, 'Aucune voie de progression.');
      const vis = PG.visible(S);
      if (!vis.length) return h('div', null, h('h3', null, 'Progression'), h('p', { class: 'mute' }, 'Aucune voie particulière ne s’ouvre à ton personnage pour l’instant. Elles viennent avec le grade, le sang, les rencontres et les épreuves : un dôjutsu, la voie d’ermite, la bête, les sceaux, la médecine, les Huit Portes…'));
      const free = S.mode === 'free' && !S.journey;
      const how = { train: 'entraînement', shock: 'un choc', ritual: 'une épreuve', auto: 'viendra seul' };
      return h('div', null, h('h3', null, 'Voies de progression'), h('p', { class: 'mute' }, 'Chaque voie a des paliers. Les conditions en vert sont remplies ; le reste se gagne par le grade, l’entraînement, les rencontres ou les épreuves.'),
        (S.pc.rankIdx >= 6 && S.mode === 'free' && !S.journey) ? h('div', { class: 'row', style: 'margin:.4rem 0' }, h('button', { class: 'btn sm', onclick: () => { E.act(S, { t: 'prg_seek' }); after(); } }, '🔎 Chercher des reliques (archives, temples)')) : null,
        vis.map((T) => {
          const s = PG.status(S, T), n = T.stages.length, cur = s.g.st, open = !!ui.prg[T.id];
          const head = h('div', { class: 't', style: 'cursor:pointer', onclick: () => { ui.prg[T.id] = !open; renderSide(); } }, h('b', null, (T.icon || '•') + ' ' + T.nom), h('span', { class: 'tag' }, s.done ? 'accomplie' : cur + ' / ' + n));
          const kids = [head, bar('', cur, n)];
          if (!s.done) {
            const stg = s.stg;
            kids.push(h('div', { class: 'd' }, 'Prochain : ' + stg.nom + ' — ' + (how[stg.how] || '') + (stg.how === 'train' ? ' (' + Math.round(s.g.xp) + ' %)' : '')));
            if (stg.how === 'train') kids.push(bar('', s.g.xp, 100));
            if (stg.how === 'shock' && stg.hint) kids.push(h('div', { class: 'd' }, stg.hint));
            kids.push(h('div', { class: 'd' }, s.checks.length ? s.checks.map((c) => (c.ok ? '✓ ' : '✗ ') + c.txt).join(' · ') : 'Aucune condition particulière.'));
            if (free) {
              const row = [];
              if (stg.how === 'train' && s.pre) row.push(h('button', { class: 'btn sm', onclick: () => { E.act(S, { t: 'prg_do', arg: T.id }); after(); } }, 'Pratiquer'));
              if (stg.how === 'ritual' && s.ok) row.push(h('button', { class: 'btn sm', onclick: () => { E.act(S, { t: 'prg_rit', arg: T.id + '|' }); after(); } }, 'Tenter l’épreuve'));
              if (s.state === 'ready') row.push(h('button', { class: 'btn sm', onclick: () => { E.act(S, { t: 'prg_brk', arg: T.id }); after(); } }, 'Franchir le palier'));
              if (row.length) kids.push(h('div', { class: 'row', style: 'margin-top:.3rem' }, row));
            }
          }
          if (open) {
            kids.push(h('div', { class: 'd' }, T.lore));
            T.stages.forEach((stg, i) => {
              const done = i < cur, hide = T.secret && i > cur;
              kids.push(h('div', { class: 'd', style: done ? '' : 'opacity:.7' }, (done ? '✔ ' : i === cur ? '▶ ' : '○ ') + (hide ? '???' : stg.nom + (done || i === cur ? ' — ' + stg.lore : ''))));
            });
          }
          return h('div', { class: 'li' }, kids);
        }));
    },
    registre() {
      const G = A.G, POL = A.POL, V = A.VILLAGES, mj = !!S.settings.mj;
      if (!G || !S.dg || !POL) return h('p', { class: 'mute' }, 'Le registre n’est pas encore ouvert.');
      if (!regV || !V[regV]) regV = S.pc.village;
      const v = regV, own = v === S.pc.village, pol = POL.ensure(S)[v], reign = POL.reignOf(v);
      const sel = h('select', { 'aria-label': 'Village', onchange: (e) => { regV = e.target.value; regBand = null; renderSide(); } }, A.VILLAGE_IDS.map((i) => h('option', { value: i, selected: i === v }, V[i].nom)));
      const out = [h('label', null, 'Village ', sel)];
      // — Pouvoir
      const kg = POL.kageNpc(S, v), nm = (n) => (n ? n.full : '—');
      out.push(h('h3', null, 'Pouvoir à ' + V[v].court),
        h('div', { class: 'note' }, POL.REIGN_NAME[reign] + '. ' + POL.REIGN_TXT[reign] + (reign === 'heredite' ? ' Famille régnante : ' + A.CLANS[POL.dynOf(v)].nom + '.' : '')),
        h('dl', { class: 'kv' },
          h('dt', null, V[v].kage), h('dd', null, pol.vac ? 'siège vacant (' + pol.vac.reason + ')' : pol.kage === 'pc' ? 'toi' : kg ? kg.full + ', ' + kg.age + ' ans' : '—'),
          h('dt', null, 'Conseil'), h('dd', null, (pol.council || []).map((i) => S.npcs[i]).filter(Boolean).map((n) => n.full).join(', ') || '—'),
          h('dt', null, 'Légitimité'), h('dd', null, bar('', pol.legit || 0, 100)),
          h('dt', null, 'Agitation'), h('dd', null, bar('', pol.unrest || 0, 100)),
          pol.heir && (own || mj) ? [h('dt', null, 'Héritier'), h('dd', null, pol.heir === 'pc' ? 'toi' : nm(S.npcs[pol.heir]))] : null));
      if (own || mj) {
        const c = POL.candidates(S, v, 5);
        if (c.length) out.push(h('h4', null, 'Prétendants (' + (reign === 'force' ? 'puissance' : 'mérite') + ')'), c.map((n) => li(h('b', null, n.full), 'rang ' + (A.GRADES[Math.min(A.GRADES.length - 1, n.rk || 0)] || {}).nom + ' · ' + n.age + ' ans · mérite ' + POL.merit(S, n.id).total + (n.clan !== 'aucun' ? ' · ' + A.CLANS[n.clan].nom : ''))));
        if (own) { const mr = POL.merRank(S), mp = POL.merit(S, 'pc'); out.push(li(h('b', null, 'Ton mérite : ' + mr.me), 'Rang ' + mr.rank + ' sur ' + mr.of + ' · ' + Object.keys(mp.parts).map((k) => k + ' ' + Math.round(mp.parts[k])).join(' · '))); }
      }
      if ((pol.hist || []).length) out.push(h('h4', null, 'Règnes'), pol.hist.slice(0, 6).map((r) => li(h('b', null, r.nm || '—'), (r.how || '') + (r.y != null ? ' · an ' + r.y : ''))));
      // — Recensement
      const cs = G.census(S, v), mx = Math.max.apply(null, G.BANDS.map((b) => cs.bands[b[0]]).concat(1));
      out.push(h('h3', null, 'Recensement (' + cs.total + ')'), h('p', { class: 'mute' }, cs.ninja + ' shinobi, ' + cs.civ + ' civils et enfants. ' + Object.keys(cs.grades).map((g) => cs.grades[g] + ' ' + g).join(', ') + '.'));
      G.BANDS.forEach((b) => out.push(h('div', { class: 'li' }, h('div', { class: 't' }, h('span', null, G.BAND_NAME[b[0]]), h('b', null, cs.bands[b[0]])), bar('', cs.bands[b[0]], mx))));
      // — Chronique des générations
      const ql = { great: 'riche en talents', mid: 'moyenne', poor: 'pauvre en talents' };
      out.push(h('h3', null, 'Générations'), h('p', { class: 'mute' }, 'Un cycle dure 15 ans. Chaque don rare ne revient qu’après des générations d’écart, et le Mokuton une génération sur cinq.'));
      G.chron(S, v).forEach((r) => {
        const rare = r.u.filter((u) => mj || u.st === 'pc' || (u.npc && S.npcs[u.npc] && A.N.isKnown(S.npcs[u.npc]))), hid = r.u.length - rare.length;
        out.push(h('details', { class: 'li', open: r.cur }, h('summary', null, 'Années ' + r.ys[0] + '–' + r.ys[1] + ' · ' + (ql[r.q] || r.q) + (r.cur ? ' · en cours' : r.fut ? ' · à venir' : '') + (r.mok ? ' · 🌳' : '')),
          h('div', { class: 'd', style: 'margin-top:.4rem' }, r.n + ' naissance' + (r.n > 1 ? 's' : '') + ' sur ' + r.Ng + ' prévues.',
            rare.map((u) => h('div', null, '✦ ' + u.nom + (u.who ? ' — ' + u.who : '') + (u.alive === false ? ' (mort' + (u.died ? ' en ' + u.died : '') + ')' : u.st === 'pend' ? ' (pas encore né)' : ''))),
            hid > 0 ? h('div', { class: 'mute' }, hid + ' don' + (hid > 1 ? 's' : '') + ' rare' + (hid > 1 ? 's' : '') + ' encore inconnu' + (hid > 1 ? 's' : '') + '.') : null)));
      });
      // — Habitants par âge
      out.push(h('h3', null, 'Habitants'));
      G.BANDS.slice().reverse().forEach((b) => {
        const all = G.alive(S, v).filter((n) => G.band(n.age) === b[0]), known = all.filter((n) => A.N.isKnown(n) || mj).sort((a, c) => (c.rk || 0) - (a.rk || 0) || c.age - a.age);
        out.push(h('details', { class: 'li', open: regBand === b[0], ontoggle: (e) => { if (e.target.open) regBand = b[0]; } }, h('summary', null, G.BAND_NAME[b[0]] + ' · ' + all.length),
          h('div', { style: 'margin-top:.4rem' }, known.slice(0, 40).map((n) => li(h('b', null, n.full), n.age + ' ans · ' + (n.titre || n.role || '') + (n.clan !== 'aucun' ? ' · ' + A.CLANS[n.clan].nom : '') + (mj ? ' · talent ' + (n.tal || 0) + (n.uq && n.uq.length ? ' · ' + n.uq.map((u) => G.uqName(u)).join(', ') : '') + (n.jin ? ' · jinchūriki' : '') + (A.PRG && A.PRG.npcSummary(n) ? ' · ' + A.PRG.npcSummary(n) : '') : ''))),
            all.length > known.length ? h('p', { class: 'mute' }, (all.length - known.length) + ' autre' + (all.length - known.length > 1 ? 's' : '') + ' que tu n’as pas encore rencontré' + (all.length - known.length > 1 ? 's' : '') + '.') : null)));
      });
      return h('div', null, out);
    },
    codex() {
      const known = A.CODEX.filter((e) => S.codex[e.id]), locked = A.CODEX.filter((e) => !S.codex[e.id]).length, cats = {};
      known.forEach((e) => (cats[e.cat] = cats[e.cat] || []).push(e));
      return h('div', null, Object.keys(cats).sort().map((c) => [h('h3', null, c), cats[c].map((e) => h('details', { class: 'li' }, h('summary', null, e.titre + (e.secret ? ' 🔓' : '')), h('div', { class: 'd', style: 'margin-top:.4rem' }, e.texte)))]),
        h('p', { class: 'mute', style: 'margin-top:1rem' }, '🔒 ' + locked + ' entrée(s) à découvrir : demande aux gens, lis, explore.'));
    },
    journal() {
      const obj = A.STORY.objective(S), ms = S.mission;
      return h('div', null,
        obj ? [h('h3', null, 'Objectif'), h('div', { class: 'note' }, A.say(obj, A.ctx(S)))] : null,
        ms ? [h('h3', null, 'Mission en cours'), li(h('b', null, ms.o.nom + ' [rang ' + ms.o.r + ']'), ms.o.obj + ' — étape ' + (ms.stage + 1) + '/3')] : null,
        h('h3', null, 'Chronique'), S.journal.length ? S.journal.slice().reverse().slice(0, 60).map((j) => li(h('span', { class: 'mute' }, E.dateStr({ world: { year: j.y, day: j.d } })), j.t)) : h('p', { class: 'mute' }, 'Rien d’écrit pour l’instant.'));
    },
    equip() {
      const slots = A.M2.slots(S);
      const relic = A.M2.relicOf(S.pc);
      const art = relic && A.ART_ALL[relic];
      return h('div', null,
        h('h3', null, 'Les cinq emplacements'),
        h('div', { class: 'dgrid one' }, slots.map(slotCard)),
        art ? h('div', { class: 'note' }, '🏺 Artefact porté sur le personnage : ' + art.nom + ' — ' + art.lore) : h('p', { class: 'mute' }, 'Aucun artefact équipé.'),
        h('p', { class: 'mute' }, 'Armure haute, armure basse, bottes, protection de tête et arme. Les armes sont visibles sur ton sprite lorsqu’elles sont équipées. Les artefacts de clan et de village restent des objets distincts.')
      );
    },
    clans() { return A.M2.clanPanel ? A.M2.clanPanel(S, h, bar, li, direct) : h('p', { class: 'mute' }, 'Rien à signaler.'); },
    annuaire() {
      const d = A.M2.directory(S), free = S.mode === 'free' && !S.menu && !S.journey;
      return h('div', null, h('h3', null, 'Annuaire'), h('p', { class: 'mute' }, 'Les personnes que tu as rencontrées, et où les trouver à cette heure. Les habitants suivent un emploi du temps : travail, domicile, loisirs, mission.'),
        d.length ? d.map((g) => [h('h3', null, g.h + ' (' + g.people.length + ')'), g.people.map((p) => h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, p.name), p.titles.length ? h('span', { class: 'tag' }, p.titles[0]) : null), h('div', { class: 'd' }, p.sub), h('div', { class: 'd' }, (p.where.dead ? '✝ ' : '📍 ') + p.where.txt + (p.where.here ? ' — ici, avec toi' : '')), p.where.usual ? h('div', { class: 'd mute' }, 'Habituellement — ' + p.where.usual) : null, p.where.canGo ? h('button', { class: 'btn sm', disabled: !free, onclick: () => direct({ t: 'm2_goto', arg: { place: p.where.place, npc: p.id } }, true) }, '→ Aller la voir / le voir') : null))]) : h('p', { class: 'mute' }, 'Personne pour l’instant : parle aux gens autour de toi.'));
    },
    guerre() { return h('div', null, A.M2.worldPanel(S).map((s) => [h('h3', null, s.h), s.rows.map((r) => li(r[0], r[1]))])); },
    finances() { return h('div', null, A.M2.ecoPanel(S).map((s) => [h('h3', null, s.h), s.rows.map((r) => li(r[0], r[1]))]), h('p', { class: 'mute' }, 'Achats, logement et réparations : au marché, rubrique « Vie matérielle ». Les comptes de la maison : chez toi.')); },
    monde() {
      const pc = S.pc, w = A.W.ensure(S), V = A.VILLAGES, others = A.VILLAGE_IDS.filter((v) => v !== pc.village);
      const col = (l) => ({ 'en guerre': 'var(--bad,#c0392b)', hostiles: 'var(--bad,#c0392b)', tendus: 'var(--warn,#d68910)', neutres: 'inherit', amicaux: 'var(--ok,#27ae60)', 'alliés': 'var(--ok,#27ae60)' }[l]);
      const tier = A.W.postTitle ? A.W.postTitle(S) : null, T = w.team;
      return h('div', null,
        h('h3', null, 'Ma place dans le monde'),
        h('dl', { class: 'kv' }, h('dt', null, 'Statut'), h('dd', null, A.W.statusName(S)), h('dt', null, 'Village'), h('dd', null, V[pc.village].nom), h('dt', null, 'Poste'), h('dd', null, tier ? tier + ' (' + w.postXp + ' services)' : 'aucun'),
          h('dt', null, 'Équipe'), h('dd', null, T ? [T.sensei].concat(T.m).filter((i) => S.npcs[i]).map((i) => S.npcs[i].nom).join(', ') + ' · lien ' + Math.round(T.bond) : 'aucune'),
          h('dt', null, 'Élèves'), h('dd', null, (w.students || []).filter((i) => S.npcs[i]).map((i) => S.npcs[i].nom + ' (' + (S.npcs[i].lessons || 0) + '/12)').join(', ') || 'aucun'),
          h('dt', null, 'Conjoint'), h('dd', null, w.spouse && S.npcs[w.spouse] ? S.npcs[w.spouse].full : 'aucun'), h('dt', null, 'Organisation'), h('dd', null, w.org === 'aube' ? 'L’Aube Noire' : 'aucune')),
        h('h3', null, 'Relations de ' + V[pc.village].court),
        others.map((v) => { const l = A.W.label(S, pc.village, v); return h('div', { class: 'li' }, h('div', { class: 't' }, h('b', null, V[v].nom), h('span', { class: 'tag', style: 'color:' + col(l) }, l)), bar('', A.W.rel(S, pc.village, v) + 100, 200)); }),
        w.war.length ? [h('h3', null, 'Guerres en cours'), w.war.map((x) => li('⚔ ' + V[x.a].court + ' contre ' + V[x.b].court, 'Depuis ' + Math.max(1, S.world.year * 360 + S.world.day - x.since) + ' jours.'))] : null,
        h('h3', null, 'Nouvelles du monde'),
        w.news.length ? w.news.slice(0, 12).map((n) => li(n.t, 'Jour ' + n.d)) : h('p', { class: 'mute' }, 'Rien pour l’instant. Écoute les rumeurs, voyage, observe.'));
    },
    carte() {
      const POS = { kumo: [85, 70], taki: [205, 95], yuki: [470, 55], kusa: [335, 125], ame: [265, 195], iwa: [100, 175], konoha: [405, 235], suna: [90, 290], oto: [260, 310], kiri: [480, 340] };
      const cur = S.loc.village, svg = (t, a, ...k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const x in a) e.setAttribute(x, a[x]); k.forEach((c) => e.append(c)); return e; };
      const m = svg('svg', { viewBox: '0 0 560 400', class: 'map', role: 'img', 'aria-label': 'Carte du monde' });
      A.VILLAGE_IDS.forEach((v) => { if (v !== cur) m.append(svg('line', { x1: POS[cur][0], y1: POS[cur][1], x2: POS[v][0], y2: POS[v][1], stroke: 'currentColor', 'stroke-opacity': '.25', 'stroke-dasharray': '3 4' })); });
      A.VILLAGE_IDS.forEach((v) => {
        const V = A.VILLAGES[v], p = POS[v], major = V.tier === 'majeur';
        const g = svg('g', { class: 'n', tabindex: 0, role: 'button', 'aria-label': 'Voyager vers ' + V.nom }, svg('circle', { cx: p[0], cy: p[1], r: v === cur ? 13 : major ? 10 : 7, fill: V.couleur, stroke: v === cur ? '#fff' : 'none', 'stroke-width': 2 }), svg('text', { x: p[0], y: p[1] + 24, 'text-anchor': 'middle' }, V.court + (v !== cur ? ' · ' + A.dist(cur, v) + ' j' : '')));
        const go = () => { if (v === cur) return; if (S.mode !== 'free') return toast('Termine d’abord ce qui est en cours.'); ask('Voyager vers ' + V.nom + ' ?', A.dist(cur, v) + ' jours de route à travers le ' + V.pays.replace('Pays ', 'pays ') + '. Les routes ne sont pas toujours sûres.', 'Partir', () => { E.act(S, { t: 'travel', arg: v }); after(); }); };
        g.addEventListener('click', go); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') go(); });
        m.append(g);
      });
      const V = A.VILLAGES[cur];
      return h('div', null, h('p', { class: 'mute' }, 'Touche un village pour y voyager.'), m, h('h3', null, V.nom), h('p', null, V.note), h('dl', { class: 'kv' }, h('dt', null, V.kage), h('dd', null, (S.npcs[S.cast.kage] && V.id === S.pc.village ? S.npcs[S.cast.kage].full : '—')), h('dt', null, 'Clans'), h('dd', null, V.clans.map((c) => A.CLANS[c].nom).join(', '))));
    }
  };

  home();
  window.ATLAS.UI = { home, wizard, openCamp, get S() { return S; }, Store };
})();
