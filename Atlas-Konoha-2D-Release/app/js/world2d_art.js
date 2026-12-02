/* Atlas — Konoha 2D : habillage graphique
   Biomes par village, saisons, météo, lumière du jour, ambiance des lieux sauvages,
   personnages procéduraux, bâtiments et intérieurs. Aucune ressource externe : tout est dessiné au canvas. */
(function () {
  'use strict';
  const A = window.ATLAS; if (!A) return;
  const R = (A.W2DArt = {});
  const TAU = Math.PI * 2, CX = 2200, CY = 1850, TILE = 32, IW = 1100, IH = 760;
  R.CX = CX; R.CY = CY; R.IW = IW; R.IH = IH;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const hash = (s) => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const rand = (x, y, seed) => { let n = Math.imul(x + seed, 374761393) + Math.imul(y - seed, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  R.hash = hash; R.rand = rand;

  /* ---------- couleurs ---------- */
  const hex = (c) => { c = String(c).replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); const n = parseInt(c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mixCache = Object.create(null);
  const mix = (a, b, t) => { const k = a + b + t; if (mixCache[k]) return mixCache[k]; const x = hex(a), y = hex(b); const r = x.map((v, i) => Math.round(v + (y[i] - v) * t)); return (mixCache[k] = '#' + r.map((v) => v.toString(16).padStart(2, '0')).join('')); };
  const shade = (c, t) => t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t);
  R.mix = mix; R.shade = shade;

  /* ---------- biomes ---------- */
  const BIOMES = {
    konoha: { base: ['#78996b', '#7fa271', '#6f9065'], outer: 'forest', oc: ['#4f7a52', '#46704a'], road: '#c9b28a', plaza: '#cdbd99', wall: '#8a775d', roof: '#7a4b3c', body: '#d9c49d', prop: 'tree', sky: ['#8fc4e6', '#dcefe9'], deco: 'grass', river: true },
    suna: { base: ['#d9bb78', '#e1c586', '#cfae6b'], outer: 'desert', oc: ['#e8cf94', '#dcc080'], road: '#bf9f6c', plaza: '#e6d3a4', wall: '#b0905f', roof: '#c08a52', body: '#e2c690', prop: 'cactus', sky: ['#7dbbe0', '#f5e7c4'], deco: 'sand', flat: true },
    kiri: { base: ['#6f8c86', '#789690', '#667f7a'], outer: 'water', oc: ['#4f7b8c', '#5b8a9b'], road: '#8d9893', plaza: '#a9b3ab', wall: '#566468', roof: '#3f5a63', body: '#b8c0b5', prop: 'reed', sky: ['#9fb4bb', '#d6e0e0'], deco: 'stone', mist: .28 },
    oto: { base: ['#5d5a58', '#666260', '#555250'], outer: 'swamp', oc: ['#3e3a45', '#463f50'], road: '#6c6770', plaza: '#7d7783', wall: '#4a4650', roof: '#3a2f4a', body: '#948aa0', prop: 'deadtree', sky: ['#5b536b', '#8b7f98'], deco: 'stone', gloom: .12 },
    iwa: { base: ['#a38a6d', '#ad9475', '#9a8063'], outer: 'cliff', oc: ['#7a6450', '#6b5846'], road: '#bba47f', plaza: '#cdb994', wall: '#6e5a47', roof: '#7c5a40', body: '#cdb38a', prop: 'rock', sky: ['#88b0cf', '#e6dcc4'], deco: 'stone', flat: true },
    kumo: { base: ['#939e98', '#9da8a2', '#8a958f'], outer: 'cliff', oc: ['#b9c4c8', '#a8b4b9'], road: '#b4b9b2', plaza: '#c7cbc3', wall: '#6e777a', roof: '#5b6f86', body: '#d2d0c2', prop: 'pine', sky: ['#8aa6c2', '#dbe4ea'], deco: 'stone', snowcaps: true },
    ame: { base: ['#62787a', '#6a8183', '#5a6f71'], outer: 'water', oc: ['#47606b', '#51697a'], road: '#7d8c8e', plaza: '#93a1a2', wall: '#4e5c60', roof: '#3e4f66', body: '#aebbb8', prop: 'pylon', sky: ['#6e7f8b', '#a7b3b8'], deco: 'stone', gloom: .1 },
    kusa: { base: ['#aab96d', '#b4c378', '#a0b062'], outer: 'meadow', oc: ['#92a85a', '#8aa052'], road: '#cdb88a', plaza: '#d6c699', wall: '#8a7a58', roof: '#8b6a3f', body: '#e0cd9c', prop: 'flower', sky: ['#8ec8e8', '#eef0cf'], deco: 'grass' },
    taki: { base: ['#5fa070', '#69aa7a', '#579366'], outer: 'forest', oc: ['#3f7a55', '#376d4c'], road: '#bfae8a', plaza: '#cbbf9c', wall: '#7d7058', roof: '#476a58', body: '#d4c8a0', prop: 'tree', sky: ['#95d0e6', '#e0f2e6'], deco: 'grass', falls: true },
    yuki: { base: ['#e0e8eb', '#eaf0f2', '#d4dee2'], outer: 'snow', oc: ['#f0f5f7', '#e2eaee'], road: '#bcc6cb', plaza: '#cfd8dc', wall: '#8e9ba3', roof: '#7f93a8', body: '#e6e2d6', prop: 'snowpine', sky: ['#b7cde0', '#f1f6f9'], deco: 'snow', snowy: true }
  };
  R.BIOMES = BIOMES;
  const biomeOf = (v) => BIOMES[v] || BIOMES.konoha;
  R.biomeOf = biomeOf;

  /* ---------- saisons ---------- */
  const seasonOf = (S) => (A.season ? A.season(S.world.day) : 'printemps');
  R.seasonOf = seasonOf;
  const palCache = Object.create(null);
  function palette(v, season) {
    const k = v + '|' + season; if (palCache[k]) return palCache[k];
    const b = biomeOf(v); let base = b.base.slice(), oc = b.oc.slice(), road = b.road;
    if (season === 'hiver' && !b.snowy && v !== 'suna') { base = base.map((c) => mix(c, '#eef3f5', .55)); oc = oc.map((c) => mix(c, '#e6eef1', b.outer === 'water' ? .1 : .5)); road = mix(road, '#dfe5e6', .25); }
    else if (season === 'automne' && (b.deco === 'grass')) { base = base.map((c) => mix(c, '#b58a45', .32)); oc = oc.map((c) => mix(c, '#9b6a38', .35)); }
    else if (season === 'été' && (b.deco === 'grass')) { base = base.map((c) => mix(c, '#4f9a4f', .12)); }
    else if (season === 'printemps' && (b.deco === 'grass')) { base = base.map((c) => mix(c, '#9fcf7a', .1)); }
    return (palCache[k] = { base, oc, road, plaza: season === 'hiver' && !b.snowy ? mix(b.plaza, '#f1f4f4', .3) : b.plaza });
  }
  R.palette = palette;
  R.leafColors = (v, season) => {
    const b = biomeOf(v);
    if (b.prop === 'snowpine' || season === 'hiver') return ['#e9f1f3', '#cfdde2', '#f8fbfc'];
    if (season === 'automne' && b.deco === 'grass') return ['#b8602f', '#d98a3b', '#e9b255'];
    if (season === 'printemps' && v === 'konoha') return ['#b97e9b', '#e6a5bd', '#f1c5d5'];
    if (b.prop === 'pine') return ['#3f6a58', '#55826a', '#78a58a'];
    if (b.prop === 'deadtree') return ['#4a4350', '#625a69', '#7c7284'];
    return ['#477756', '#6d9b66', '#94b97b'];
  };

  /* ---------- lumière du jour ---------- */
  R.nightness = (h) => { h = ((h % 24) + 24) % 24; if (h < 4.5 || h >= 21.5) return 1; if (h < 7) return 1 - (h - 4.5) / 2.5; if (h < 18) return 0; if (h < 21.5) return (h - 18) / 3.5; return 1; };
  R.tint = (h) => {
    h = ((h % 24) + 24) % 24; const n = R.nightness(h);
    if (n >= .98) return { c: '#0f1a3c', a: .5, n };
    const dawn = h >= 4.5 && h < 9, dusk = h >= 17 && h < 21.5;
    if (dawn) { const w = 1 - clamp((h - 4.5) / 4.5, 0, 1); return { c: mix('#ff9a63', '#0f1a3c', n), a: .08 + w * .38, n }; }
    if (dusk) { const w = clamp((h - 17) / 4.5, 0, 1); return { c: mix('#ff7a4a', '#18204a', clamp((h - 19) / 2.5, 0, 1)), a: .06 + w * .44, n }; }
    return { c: '#000', a: 0, n: 0 };
  };

  /* ---------- sol par biome ---------- */
  function outerTile(c, b, pal, px, py, r, t, x, y, d, seed) {
    const o = b.outer;
    c.fillStyle = r > .55 ? pal.oc[0] : pal.oc[1]; c.fillRect(px, py, TILE, TILE);
    if (o === 'water') {
      const wv = Math.sin((x * 1.7 + y * .9) + t * .0016) * .5 + .5;
      c.fillStyle = 'rgba(220,240,245,' + (.04 + wv * .1).toFixed(3) + ')'; c.fillRect(px, py + 8 + wv * 10, TILE, 3);
      if (r > .93) { c.fillStyle = 'rgba(235,248,250,.35)'; c.fillRect(px + 6, py + 14, 14, 2); }
    } else if (o === 'forest') {
      c.fillStyle = 'rgba(20,50,30,.22)'; c.fillRect(px + 4, py + 4, 18, 14);
      if (r < .12) { c.fillStyle = 'rgba(180,120,70,.25)'; c.fillRect(px + 8, py + 20, 4, 3); }
    } else if (o === 'desert') {
      c.fillStyle = 'rgba(255,240,200,.18)'; c.fillRect(px, py + ((x * 3) % 17) + 4, TILE, 3);
      c.fillStyle = 'rgba(150,110,60,.14)'; c.fillRect(px, py + ((x * 3) % 17) + 7, TILE, 2);
    } else if (o === 'cliff') {
      c.fillStyle = 'rgba(30,25,20,.2)'; c.beginPath(); c.moveTo(px, py + TILE); c.lineTo(px + TILE * .5, py + 4 + r * 10); c.lineTo(px + TILE, py + TILE); c.fill();
      if (b.snowcaps && r > .55) { c.fillStyle = 'rgba(245,250,252,.55)'; c.fillRect(px + 4, py + 2, 22, 7); }
    } else if (o === 'snow') {
      if (r > .8) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(px + 8, py + 9, 3, 3); }
      c.fillStyle = 'rgba(160,185,205,.18)'; c.fillRect(px + 2, py + 20, 24, 3);
    } else if (o === 'swamp') {
      if (r > .7) { c.fillStyle = 'rgba(90,120,100,.28)'; c.beginPath(); c.ellipse(px + 16, py + 17, 11, 5, 0, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(20,10,30,.2)'; c.fillRect(px, py, TILE, 4);
    } else if (o === 'meadow') {
      c.strokeStyle = 'rgba(70,95,35,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 6, py + 24); c.lineTo(px + 4, py + 12); c.moveTo(px + 14, py + 26); c.lineTo(px + 16, py + 10); c.moveTo(px + 22, py + 22); c.lineTo(px + 25, py + 11); c.stroke();
      if (r > .86) { c.fillStyle = ['#f0d65a', '#f4f0e6', '#e49aa8'][(x + y) % 3]; c.fillRect(px + 12, py + 8, 3, 3); }
    }
  }
  function innerTile(c, b, pal, px, py, r, x, y) {
    c.fillStyle = r > .8 ? pal.base[1] : r < .1 ? pal.base[2] : pal.base[0]; c.fillRect(px, py, TILE, TILE);
    const k = b.deco;
    if (k === 'grass') {
      if (r > .65) { c.fillStyle = 'rgba(213,226,164,.2)'; c.fillRect(px + ((x * 7 + y * 3) % 24), py + ((y * 11 + x * 5) % 23), 2, 2); }
      if (r < .06) { c.fillStyle = 'rgba(43,80,55,.2)'; c.fillRect(px + 9, py + 7, 3, 2); }
      if (r > .965) { c.fillStyle = ['#f4eadb', '#f0d36a', '#e7a3bd'][(x * 3 + y) % 3]; c.fillRect(px + 10, py + 12, 3, 3); }
    } else if (k === 'sand') {
      if (r > .6) { c.strokeStyle = 'rgba(160,120,66,.22)'; c.lineWidth = 1.5; c.beginPath(); c.arc(px + 14, py + 24, 11, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      if (r < .05) { c.fillStyle = 'rgba(120,90,60,.35)'; c.fillRect(px + 12, py + 14, 4, 3); }
    } else if (k === 'stone') {
      if (r > .7) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px + 3, py + 3, 12, 8); }
      if (r < .09) { c.fillStyle = 'rgba(40,35,32,.28)'; c.fillRect(px + 8, py + 10, 5, 3); c.fillRect(px + 17, py + 20, 3, 2); }
    } else if (k === 'snow') {
      if (r > .85) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(px + ((x * 5) % 24), py + ((y * 7) % 22), 2, 2); }
      if (r < .1) { c.fillStyle = 'rgba(150,175,195,.22)'; c.fillRect(px + 4, py + 18, 20, 3); }
    }
  }
  R.innerTile = innerTile; R.outerTile = outerTile;
  R.drawGround = function (c, camX, camY, w, h, v, S, t) {
    const b = biomeOf(v), season = seasonOf(S), pal = palette(v, season), seed = hash(v);
    c.fillStyle = pal.base[0]; c.fillRect(0, 0, w, h);
    const sx = Math.floor(camX / TILE), ex = Math.ceil((camX + w) / TILE), sy = Math.floor(camY / TILE), ey = Math.ceil((camY + h) / TILE);
    const RAD = 1930;
    for (let y = sy; y <= ey; y++) for (let x = sx; x <= ex; x++) {
      const px = x * TILE - camX, py = y * TILE - camY, wx = x * TILE + 16, wy = y * TILE + 16, r = rand(x, y, seed);
      const d = Math.hypot(wx - CX, wy - CY) + (rand(x >> 1, y >> 1, seed + 5) - .5) * 70;
      if (d > RAD) outerTile(c, b, pal, px, py, r, t, x, y, d, seed);
      else {
        innerTile(c, b, pal, px, py, r, x, y);
        if (d > RAD - 70) { c.fillStyle = b.outer === 'water' ? 'rgba(214,200,150,.55)' : 'rgba(0,0,0,.05)'; c.fillRect(px, py, TILE, TILE); }
      }
    }
    // Pistes de terre et quartiers
    // Rivière (Konoha), chutes (Taki), oasis (Suna)
    if (b.river) {
      c.fillStyle = '#8db6c1'; c.beginPath(); c.moveTo(2140 - camX, -camY); c.bezierCurveTo(1900 - camX, 280 - camY, 2420 - camX, 410 - camY, 2240 - camX, 740 - camY); c.lineTo(2480 - camX, 770 - camY); c.bezierCurveTo(2660 - camX, 400 - camY, 2200 - camX, 290 - camY, 2400 - camX, -camY); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(223,244,231,.45)'; c.lineWidth = 5; c.beginPath(); c.moveTo(2190 - camX, -camY); c.bezierCurveTo(1960 - camX, 290 - camY, 2460 - camX, 400 - camY, 2315 - camX, 730 - camY); c.stroke();
    }
    if (b.falls) {
      c.fillStyle = '#9fd3e0'; c.fillRect(2000 - camX, -camY, 360, 560);
      for (let i = 0; i < 9; i++) { const xx = 2010 + i * 40; const sh = (Math.sin(t * .004 + i) + 1) * 10; c.fillStyle = 'rgba(255,255,255,' + (.22 + .12 * Math.sin(t * .006 + i * 2)).toFixed(2) + ')'; c.fillRect(xx - camX, -camY + sh, 14, 540); }
      c.fillStyle = 'rgba(235,250,252,.6)'; c.beginPath(); c.ellipse(2180 - camX, 560 - camY, 210, 46, 0, 0, TAU); c.fill();
    }
    if (v === 'suna') {
      c.fillStyle = '#7fc0c4'; c.beginPath(); c.ellipse(CX + 880 - camX, CY - 1120 - camY, 190, 105, .2, 0, TAU); c.fill();
      c.strokeStyle = '#c4dfc2'; c.lineWidth = 8; c.stroke();
    }
    drawVillageStructure(c, camX, camY, b, pal, v, S, t);
  };
  function drawVillageStructure(c, camX, camY, b, pal, v, S, t) {
    const cx = CX - camX, cy = CY - camY;
    const roadLight = shade(pal.road, .16);
    c.fillStyle = pal.plaza; c.beginPath(); c.arc(cx, cy, 410, 0, TAU); c.fill();
    c.strokeStyle = shade(pal.plaza, -.12); c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, 395, 0, TAU); c.stroke();
    // Motif de pavage sur la place centrale
    c.strokeStyle = 'rgba(90,70,50,.10)'; c.lineWidth = 2;
    for (let r = 120; r < 400; r += 70) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; c.beginPath(); c.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); c.lineTo(cx + Math.cos(a) * 395, cy + Math.sin(a) * 395); c.stroke(); }
    c.lineCap = 'round';
    [[490, 88], [1010, 62], [1510, 45]].forEach(([r, lw]) => { c.strokeStyle = pal.road; c.lineWidth = lw; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.strokeStyle = roadLight; c.globalAlpha = .55; c.lineWidth = 3; c.setLineDash([18, 20]); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
    const spokes = [-Math.PI / 2, -Math.PI / 4, 0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI, -3 * Math.PI / 4];
    spokes.forEach((a) => { c.strokeStyle = pal.road; c.lineWidth = 76; c.beginPath(); c.moveTo(cx + Math.cos(a) * 350, cy + Math.sin(a) * 350); c.lineTo(cx + Math.cos(a) * 1780, cy + Math.sin(a) * 1780); c.stroke(); c.strokeStyle = roadLight; c.globalAlpha = .5; c.lineWidth = 3; c.setLineDash([20, 24]); c.beginPath(); c.moveTo(cx + Math.cos(a) * 350, cy + Math.sin(a) * 350); c.lineTo(cx + Math.cos(a) * 1780, cy + Math.sin(a) * 1780); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; });
    // Remparts (ouverture sud)
    const wallC = b.wall;
    c.strokeStyle = wallC; c.lineWidth = 28; c.beginPath(); c.arc(cx, cy, 1810, -Math.PI / 2, Math.PI / 2 - .075); c.stroke(); c.beginPath(); c.arc(cx, cy, 1810, Math.PI / 2 + .075, Math.PI * 1.5); c.stroke();
    c.strokeStyle = shade(wallC, .28); c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 1794, -Math.PI / 2, Math.PI / 2 - .075); c.stroke(); c.beginPath(); c.arc(cx, cy, 1794, Math.PI / 2 + .075, Math.PI * 1.5); c.stroke();
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18; if (Math.abs(a - Math.PI / 2) < .3) continue; const x = cx + Math.cos(a) * 1810, y = cy + Math.sin(a) * 1810; c.fillStyle = shade(wallC, -.2); c.fillRect(x - 14, y - 19, 28, 38); c.fillStyle = shade(wallC, .3); c.fillRect(x - 10, y - 24, 20, 9); }
    if (v === 'konoha') { c.save(); c.font = 'bold 17px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(62,76,56,.58)'; c.fillText('QUARTIER ADMINISTRATIF', cx, cy - 540); c.fillText('QUARTIER MARCHAND', cx + 720, cy + 360); c.fillText('DOMAINES DES CLANS', cx - 1240, cy - 690); c.fillText('QUARTIER RÉSIDENTIEL', cx - 900, cy + 650); c.fillText('TERRAIN D’ENTRAÎNEMENT', cx + 1200, cy + 820); c.restore(); }
    else { c.save(); c.font = 'bold 26px Georgia'; c.textAlign = 'center'; c.fillStyle = 'rgba(70,60,45,.22)'; c.fillText((A.VILLAGES[v] && A.VILLAGES[v].nom || '').toUpperCase(), cx, cy + 372); c.restore(); }
    // Fontaine / puits sur la place
    const fount = R.fountain; if (fount) fount(c, cx + 250, cy + 280, t, b);
    // Lanternes en couronne autour de la place
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24, rr = 355, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; c.fillStyle = '#725f48'; c.fillRect(x - 3, y - 3, 6, 9); c.fillStyle = (i % 3 === 0 && v === 'konoha') ? '#d2a4b7' : b.prop === 'cactus' ? '#6f9a62' : b.snowy ? '#e9f1f3' : b.prop === 'deadtree' ? '#5a5260' : b.prop === 'rock' ? '#8b7a66' : '#6e966a'; c.beginPath(); c.arc(x, y - 7, 8, 0, TAU); c.fill(); }
  }
  R.fountain = function (c, x, y, t, b) {
    c.fillStyle = 'rgba(30,40,35,.22)'; c.beginPath(); c.ellipse(x + 6, y + 10, 52, 26, 0, 0, TAU); c.fill();
    c.fillStyle = '#9d9a8d'; c.beginPath(); c.ellipse(x, y, 48, 28, 0, 0, TAU); c.fill();
    c.fillStyle = b.outer === 'snow' ? '#c9e1ee' : '#7fb3c6'; c.beginPath(); c.ellipse(x, y, 40, 22, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const p = ((t * .0007 + i / 3) % 1); c.beginPath(); c.ellipse(x, y, 8 + p * 30, 4 + p * 16, 0, 0, TAU); c.globalAlpha = 1 - p; c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = '#b3b0a2'; c.fillRect(x - 5, y - 20, 10, 20); c.fillStyle = '#e3f3f8'; c.beginPath(); c.arc(x, y - 22, 6 + Math.sin(t * .01) * 1.5, 0, TAU); c.fill();
  };

  /* ---------- accessoires de décor ---------- */
  R.drawProp = function (c, kind, x, y, s, r, colors) {
    c.save();
    if (kind === 'cactus') {
      c.fillStyle = 'rgba(70,50,20,.25)'; c.beginPath(); c.ellipse(x + 5, y + 8, s * .7, s * .26, 0, 0, TAU); c.fill();
      c.fillStyle = '#5a8a55'; c.fillRect(x - 5, y - s * 1.2, 10, s * 1.2 + 6);
      c.fillRect(x - 15, y - s * .8, 10, 6); c.fillRect(x - 15, y - s * 1.1, 6, s * .4); c.fillRect(x + 5, y - s * .6, 10, 6); c.fillRect(x + 11, y - s * .95, 6, s * .4);
      c.fillStyle = '#74a86c'; c.fillRect(x - 2, y - s * 1.2, 3, s * 1.1);
    } else if (kind === 'reed') {
      c.strokeStyle = '#5c7a4a'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * 4; c.beginPath(); c.moveTo(x + ox, y + 4); c.lineTo(x + ox + Math.sin(i + r * 9) * 4, y - s * (1 + (i % 3) * .3)); c.stroke(); c.fillStyle = '#7a5b3d'; c.fillRect(x + ox - 1 + Math.sin(i + r * 9) * 4, y - s * (1 + (i % 3) * .3) - 6, 3, 8); }
    } else if (kind === 'deadtree') {
      c.strokeStyle = colors[0]; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x, y - s * 1.1); c.stroke(); c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, y - s * .5); c.lineTo(x - s * .55, y - s * .95); c.moveTo(x, y - s * .75); c.lineTo(x + s * .6, y - s * 1.2); c.moveTo(x - s * .35, y - s * .78); c.lineTo(x - s * .6, y - s * 1.3); c.stroke();
    } else if (kind === 'rock') {
      c.fillStyle = 'rgba(40,30,20,.28)'; c.beginPath(); c.ellipse(x + 6, y + 8, s * .95, s * .35, 0, 0, TAU); c.fill();
      c.fillStyle = '#8b7a66'; c.beginPath(); c.moveTo(x - s, y + 6); c.lineTo(x - s * .7, y - s * .6); c.lineTo(x - s * .1, y - s); c.lineTo(x + s * .7, y - s * .55); c.lineTo(x + s, y + 6); c.closePath(); c.fill();
      c.fillStyle = '#a89883'; c.beginPath(); c.moveTo(x - s * .7, y - s * .6); c.lineTo(x - s * .1, y - s); c.lineTo(x + s * .1, y - s * .3); c.lineTo(x - s * .5, y - s * .1); c.closePath(); c.fill();
    } else if (kind === 'pine' || kind === 'snowpine') {
      c.fillStyle = 'rgba(30,40,35,.25)'; c.beginPath(); c.ellipse(x + 6, y + 9, s * .7, s * .26, 0, 0, TAU); c.fill();
      c.fillStyle = '#5b4332'; c.fillRect(x - 3, y, 6, s * .5);
      for (let i = 0; i < 3; i++) { const yy = y - i * s * .5, ww = s * (1 - i * .24); c.fillStyle = colors[i % 3]; c.beginPath(); c.moveTo(x - ww, yy + s * .3); c.lineTo(x, yy - s * .55); c.lineTo(x + ww, yy + s * .3); c.closePath(); c.fill(); }
      if (kind === 'snowpine') { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x - s * .45, y - s * .6); c.lineTo(x, y - s * 1.55); c.lineTo(x + s * .45, y - s * .6); c.closePath(); c.fill(); }
    } else if (kind === 'flower') {
      for (let i = 0; i < 7; i++) { const ox = (rand(i, 3, Math.floor(r * 1000)) - .5) * 40, oy = (rand(i, 5, Math.floor(r * 1000)) - .5) * 20; c.strokeStyle = '#5f7f3d'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + ox, y + oy + 6); c.lineTo(x + ox, y + oy - 2); c.stroke(); c.fillStyle = ['#f0d65a', '#f4f0e6', '#e49aa8', '#b49ae0'][i % 4]; c.beginPath(); c.arc(x + ox, y + oy - 4, 3.2, 0, TAU); c.fill(); }
    } else if (kind === 'pylon') {
      c.fillStyle = 'rgba(20,30,35,.3)'; c.beginPath(); c.ellipse(x + 5, y + 8, 10, 4, 0, 0, TAU); c.fill();
      c.fillStyle = '#56636a'; c.fillRect(x - 3, y - s * 1.7, 6, s * 1.7 + 6); c.fillRect(x - 12, y - s * 1.45, 24, 4); c.fillRect(x - 8, y - s * 1.1, 16, 3);
      c.fillStyle = '#d2634a'; c.beginPath(); c.arc(x, y - s * 1.75, 3.5, 0, TAU); c.fill();
    } else {
      // arbre feuillu (sakura au printemps)
      c.fillStyle = '#263e35'; c.globalAlpha = .28; c.beginPath(); c.ellipse(x + 7, y + 11, s * .8, s * .36, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#72523a'; c.fillRect(x - 3, y + 1, 7, s * .55);
      c.fillStyle = colors[0]; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
      c.fillStyle = colors[1]; c.beginPath(); c.arc(x - s * .2, y - s * .25, s * .58, 0, TAU); c.fill();
      c.fillStyle = colors[2]; c.beginPath(); c.arc(x + s * .2, y - s * .12, s * .35, 0, TAU); c.fill();
    }
    c.restore();
  };

  /* ---------- météo (espace écran) ---------- */
  const frac = (i, k) => { let n = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503); n = Math.imul(n ^ (n >>> 15), 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967295; };
  R.drawWeather = function (c, w, h, weather, t, v, S) {
    const b = biomeOf(v), season = seasonOf(S);
    let wx = weather;
    if (wx === 'pluie' && (season === 'hiver') && (v === 'yuki' || v === 'kumo')) wx = 'neige';
    if (b.mist && wx !== 'brume') { c.fillStyle = 'rgba(205,220,222,' + b.mist * .35 + ')'; c.fillRect(0, 0, w, h); }
    if (b.gloom) { c.fillStyle = 'rgba(30,25,45,' + b.gloom + ')'; c.fillRect(0, 0, w, h); }
    if (wx === 'couvert') { c.fillStyle = 'rgba(70,82,95,.12)'; c.fillRect(0, 0, w, h); }
    if (wx === 'pluie' || wx === 'orage') {
      c.fillStyle = 'rgba(55,70,85,' + (wx === 'orage' ? .26 : .17) + ')'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(205,222,240,.55)'; c.lineWidth = 1.2; c.beginPath();
      const N = wx === 'orage' ? 190 : 130;
      for (let i = 0; i < N; i++) { const f = frac(i, 1), sx = (frac(i, 2) * (w + 80) + t * .05) % (w + 80) - 40, sy = ((frac(i, 3) * h) + t * (.55 + f * .5)) % (h + 30) - 15; c.moveTo(sx, sy); c.lineTo(sx - 5, sy + 14 + f * 6); }
      c.stroke();
      if (wx === 'orage') { const ph = t % 7300; if (ph < 90 || (ph > 220 && ph < 290)) { c.fillStyle = 'rgba(235,240,255,.28)'; c.fillRect(0, 0, w, h); } }
    } else if (wx === 'neige' || (b.snowy && wx !== 'brume')) {
      c.fillStyle = 'rgba(235,245,252,.07)'; c.fillRect(0, 0, w, h);
      const N = wx === 'neige' ? 120 : 45; c.fillStyle = 'rgba(255,255,255,.88)';
      for (let i = 0; i < N; i++) { const f = frac(i, 4), sx = (frac(i, 5) * w + Math.sin(t * .0008 + i) * 16) % w, sy = ((frac(i, 6) * h) + t * (.04 + f * .05)) % h; c.fillRect(sx, sy, 2 + f * 2, 2 + f * 2); }
    } else if (wx === 'brume') {
      c.fillStyle = 'rgba(205,215,218,.26)'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) { const gx = ((frac(i, 7) * w * 1.6 + t * (.012 + i * .004)) % (w * 1.6)) - w * .3, gy = frac(i, 8) * h; const g = c.createRadialGradient(gx, gy, 10, gx, gy, 280); g.addColorStop(0, 'rgba(230,236,238,.34)'); g.addColorStop(1, 'rgba(230,236,238,0)'); c.fillStyle = g; c.fillRect(gx - 290, gy - 290, 580, 580); }
    } else if (wx === 'sable') {
      c.fillStyle = 'rgba(205,165,95,.30)'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(235,205,140,.55)'; c.lineWidth = 1.4; c.beginPath();
      for (let i = 0; i < 100; i++) { const f = frac(i, 9), sx = ((frac(i, 10) * (w + 200)) + t * (.9 + f)) % (w + 200) - 100, sy = frac(i, 11) * h; c.moveTo(sx, sy); c.lineTo(sx - 26 - f * 20, sy + 4); } c.stroke();
    } else if (wx === 'vent') {
      const col = b.snowy || season === 'hiver' ? 'rgba(255,255,255,.85)' : v === 'suna' ? 'rgba(220,190,130,.8)' : season === 'printemps' && v === 'konoha' ? 'rgba(240,170,195,.9)' : season === 'automne' ? 'rgba(205,120,50,.9)' : 'rgba(120,170,90,.85)';
      c.fillStyle = col;
      for (let i = 0; i < 26; i++) { const f = frac(i, 12), sx = ((frac(i, 13) * (w + 100)) + t * (.28 + f * .3)) % (w + 100) - 50, sy = (frac(i, 14) * h + Math.sin(t * .003 + i) * 18 + t * .02 * f) % h; c.beginPath(); c.ellipse(sx, sy, 4, 2, t * .004 + i, 0, TAU); c.fill(); }
    }
    // Saisons : pétales/feuilles ambiants légers par temps clair
    if ((wx === 'clair') && season === 'printemps' && v === 'konoha') { c.fillStyle = 'rgba(245,185,205,.8)'; for (let i = 0; i < 14; i++) { const f = frac(i, 15), sx = ((frac(i, 16) * w) + t * .02 + Math.sin(t * .001 + i) * 20) % w, sy = (frac(i, 17) * h + t * (.03 + f * .03)) % h; c.fillRect(sx, sy, 3, 2); } }
  };
  R.drawTint = function (c, w, h, hour, lamps, scale) {
    const k = R.tint(hour); if (k.a <= .005) return;
    c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = k.a; c.fillStyle = k.c; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    if (lamps && lamps.length && k.n > .2) {
      c.globalCompositeOperation = 'screen';
      lamps.forEach((l) => { const g = c.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r); g.addColorStop(0, 'rgba(255,205,125,' + (.55 * k.n).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); });
    }
    c.restore();
  };
  // Réverbères du village (positions déterministes)
  const lampCache = Object.create(null);
  R.lamps = function (v) {
    if (lampCache[v]) return lampCache[v];
    const out = [], spokes = [-Math.PI / 2, -Math.PI / 4, 0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI, -3 * Math.PI / 4];
    spokes.forEach((a) => { for (let d = 470; d < 1750; d += 230) { [-1, 1].forEach((s) => { const nx = -Math.sin(a) * 52 * s, ny = Math.cos(a) * 52 * s; out.push({ x: CX + Math.cos(a) * d + nx, y: CY + Math.sin(a) * d + ny }); }); } });
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; out.push({ x: CX + Math.cos(a) * 395, y: CY + Math.sin(a) * 395 }); }
    return (lampCache[v] = out);
  };
  R.drawLamp = function (c, x, y, night) {
    c.fillStyle = 'rgba(20,25,22,.25)'; c.beginPath(); c.ellipse(x + 3, y + 3, 6, 2.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#4c4036'; c.fillRect(x - 1.5, y - 18, 3, 20);
    c.fillStyle = night > .3 ? '#ffd88a' : '#e9d2a2'; c.fillRect(x - 5, y - 26, 10, 9); c.strokeStyle = '#4c4036'; c.lineWidth = 1.5; c.strokeRect(x - 5, y - 26, 10, 9);
    c.fillStyle = '#7b3d36'; c.fillRect(x - 7, y - 29, 14, 4);
  };
})();

/* ===================== PARTIE 2 : personnages procéduraux ===================== */
(function () {
  'use strict';
  const A = window.ATLAS; if (!A || !A.W2DArt) return;
  const R = A.W2DArt, TAU = Math.PI * 2, mix = R.mix, shade = R.shade, hash = R.hash;
  const SKIN = ['#f1d2b4', '#e8c29c', '#d9a87c', '#c58e63', '#a8704a', '#85523a'];
  const HAIR = ['#1f1d24', '#2b2320', '#3d2c29', '#4a3a30', '#6b4a32', '#8a6a3f', '#c9a85a', '#8c8f98', '#a8483a'];
  const CIV = ['#7e6f9a', '#a35d58', '#5c7f8f', '#8a9a5e', '#c19a58', '#6f8f72', '#b97a8a', '#5f6c9a', '#9a7a56', '#7a5a6a'];
  const KID = ['#e2a14e', '#6ab0c7', '#d2677a', '#8cbf6a', '#b690d6', '#e6cf6a'];
  const CLAN_LOOK = {
    uchiha: { hair: '#1c1b22', collar: true, back: 'fan' },
    uzumaki: { hair: '#a8402f', back: 'spiral' },
    akimichi: { build: 1.18, back: 'shoku', hair: '#8a5a38' },
    hyuga: { eye: '#e5e2f0', hair: '#2d2420', robe: '#efe9d8' },
    aburame: { shades: true, collar: true, hood: '#58614a' },
    inuzuka: { marks: true, hood: '#8b8f93', hair: '#6a4a36' },
    nara: { pony: true, hair: '#2e2723' },
    yamanaka: { hair: '#e3c872', pony: true },
    senju: { hair: '#4a3426', long: true },
    sarutobi: { hair: '#2b2320' }
  };
  const lookCache = Object.create(null);
  R.lookOf = function (n, vcolor) {
    const key = n.id + '|' + (n.age | 0 > 17 ? 'a' : 'y') + (n.role || '') + (vcolor || '');
    if (lookCache[key]) return lookCache[key];
    const s = hash(n.id), age = Number(n.age) || 25, f = n.sex === 'f', role = n.role || 'ancien';
    const cl = CLAN_LOOK[n.clan] || {}, L = { role, age, f, seed: s };
    L.skin = SKIN[s % 6]; L.eye = cl.eye || (s % 7 === 0 ? '#3d5a4a' : '#2a2325');
    L.hair = cl.hair || HAIR[(s >> 3) % HAIR.length];
    if (!cl.hair && (s >> 5) % 23 === 0) L.hair = ['#7a5fa0', '#4b7aa8', '#c46f7a'][(s >> 9) % 3];
    if (age > 62) L.hair = ['#d9d9d6', '#b9bbbc', '#9a9ea3'][s % 3];
    const styles = f ? ['long', 'bun', 'pony', 'bob', 'twin', 'short', 'long', 'pony'] : ['spiky', 'short', 'short', 'spiky', 'pony', 'long', 'short', 'spiky'];
    L.style = styles[(s >> 4) % styles.length];
    if (cl.pony) L.style = 'pony'; if (cl.long && !f) L.style = 'long';
    if (age < 8 && f) L.style = (s % 2) ? 'twin' : 'bob';
    if (role === 'moine') L.style = 'bald'; if (role === 'ancien') L.style = (s % 3 === 0) ? 'bald' : (f ? 'bun' : 'elder');
    L.build = cl.build || (role === 'garde' ? 1.1 : 1) * (f ? .92 : 1);
    L.scale = age < 7 ? .62 : age < 11 ? .72 : age < 15 ? .84 : age < 18 ? .93 : age > 68 ? .96 : (f ? .97 : 1);
    L.stoop = age > 68; L.cane = age > 68 || (role === 'ancien' && s % 2 === 0);
    L.hood = cl.hood || null; L.shades = !!cl.shades; L.marks = !!cl.marks; L.collar = !!cl.collar; L.back = cl.back || null;
    L.glasses = !L.shades && (role === 'archiviste' || role === 'instructeur' || role === 'medecin') && s % 2 === 0;
    const vest = mix(vcolor || '#6a9a54', '#252a25', .5);
    if (role === 'ninja' || role === 'garde' || role === 'instructeur') {
      L.top = mix('#38455a', cl.robe || '#38455a', .1); L.vest = vest; L.bottom = '#2f3a4e'; L.shoe = '#2a2b33'; L.band = role === 'garde' ? '#7d3a38' : '#2c3f66'; L.pouch = true;
      if (f && s % 2) L.skirt = '#2f3a4e';
    } else if (role === 'eleve') { L.top = '#e8e3d2'; L.accent = vcolor || '#6a9a54'; L.bottom = '#46506a'; L.shoe = '#3a3a44'; if (age > 12 && s % 3 === 0) L.band = '#2c3f66'; if (f) L.skirt = '#46506a'; L.pack = true; }
    else if (role === 'enfant') { L.top = KID[s % 6]; L.bottom = age < 9 ? shade(KID[(s >> 2) % 6], -.25) : '#5a5f78'; L.shoe = '#8a6a4a'; L.shorts = true; }
    else if (role === 'marchand') { L.top = ['#b0743c', '#8a6a3f', '#a35d3a', '#7f8f5a'][s % 4]; L.bottom = '#5a4a3a'; L.shoe = '#4a3a2a'; L.apron = '#efe3c4'; L.hat = f ? null : 'straw'; if (f) L.headcloth = '#d9b8a0'; }
    else if (role === 'artisan') { L.top = ['#3f5a7a', '#5a4a3a', '#6a6f4a'][s % 3]; L.bottom = '#3a3a40'; L.shoe = '#3a2e26'; L.apron = '#6b4a38'; L.headcloth = '#dcd2b2'; L.tool = 'hammer'; }
    else if (role === 'medecin') { L.top = '#f2f1ea'; L.under = '#6fa59a'; L.bottom = '#4d7f78'; L.shoe = '#e6e6e0'; L.coat = '#f2f1ea'; L.cross = true; }
    else if (role === 'moine') { L.top = ['#c27a2c', '#7a4f2f'][s % 2]; L.bottom = L.top; L.shoe = '#4a3a2a'; L.robe = true; L.beads = true; }
    else if (role === 'noble') { L.top = ['#6a4a8f', '#8f3a4a', '#2f6a73'][s % 3]; L.bottom = L.top; L.shoe = '#2a2a30'; L.robe = true; L.obi = '#d6b55c'; L.fancy = true; }
    else if (role === 'informateur') { L.top = '#3a3a44'; L.bottom = '#2a2a30'; L.shoe = '#222'; L.cloak = '#4a4a56'; L.hood = '#4a4a56'; }
    else if (role === 'ancien') { L.top = ['#7a7a6a', '#8a6a5a', '#5f6f7a', '#85795a'][s % 4]; L.bottom = shade(L.top, -.15); L.shoe = '#4a3a2a'; L.robe = true; }
    else { L.top = CIV[s % CIV.length]; L.bottom = ['#4a4a55', '#5a4a3a', '#3f4a5a'][s % 3]; L.shoe = '#3a3228'; if (f) L.robe = s % 2 === 0; L.obi = shade(L.top, -.25); }
    if (cl.robe && (role === 'noble' || role === 'civil')) L.top = cl.robe;
    if (f && !L.skirt && !L.robe && (role === 'marchand' || role === 'artisan' || role === 'eleve' || role === 'enfant')) { L.skirt = L.bottom; }
    return (lookCache[key] = L);
  };

  /* Dessin : (x,y) = pieds. o = {dir 0 face,1 gauche,2 droite,3 dos, phase, moving, pose, t} */
  R.drawPerson = function (c, x, y, L, o) {
    const dir = o.dir | 0, moving = !!o.moving, ph = o.phase || 0, pose = o.pose || 'stand', t = o.t || 0;
    const sc = (o.scale || 1.18) * L.scale, bw = 7.2 * L.build, lean = L.stoop ? 2.5 : 0;
    c.save(); c.translate(x, y); c.scale(sc, sc);
    // ombre
    c.fillStyle = 'rgba(20,32,26,.27)'; c.beginPath(); c.ellipse(0, 1.5, 11 * L.build, 4, 0, 0, TAU); c.fill();
    if (pose === 'sleep') { drawSleeper(c, L); c.restore(); return; }
    const sw = moving ? Math.sin(ph) : 0, bob = moving ? Math.abs(Math.sin(ph)) * -1.4 : (pose === 'train' ? -Math.abs(Math.sin(t * .008)) * 2 : Math.sin(t * .0022 + L.seed) * .35);
    c.translate(0, bob);
    const side = dir === 1 || dir === 2, fx = dir === 2 ? 1 : dir === 1 ? -1 : 0;
    // éléments dans le dos
    if (dir === 3 || side) { if (L.pack) { c.fillStyle = '#7a5a3a'; c.fillRect(-5 - fx * 6, -27, 11, 13); } if (L.cloak) { c.fillStyle = L.cloak; c.fillRect(-bw - 1, -27, bw * 2 + 2, 22); } }
    // jambes
    const legW = 5.4 * Math.min(1.1, L.build), hasSkirt = L.skirt || L.robe, legTop = -14;
    const legCol = L.shorts ? L.skin : L.bottom;
    const drawLeg = (lx, ly, col) => { c.fillStyle = col; c.fillRect(lx - legW / 2, legTop + ly, legW, 13 - ly * .3); c.fillStyle = L.shoe; c.fillRect(lx - legW / 2 - .5, -2.5 + ly, legW + 1, 3.5); if (L.shorts) { c.fillStyle = L.bottom; c.fillRect(lx - legW / 2, legTop + ly, legW, 5); } };
    if (side) { const a = sw * 4.2; drawLeg(-a * fx * .9 - fx * 1, moving ? Math.max(0, -sw) * -1.2 : 0, shade(legCol, -.18)); drawLeg(a * fx * .9 - fx * 1, moving ? Math.max(0, sw) * -1.2 : 0, legCol); }
    else { const l1 = moving ? Math.max(0, sw) * -2.4 : 0, l2 = moving ? Math.max(0, -sw) * -2.4 : 0; drawLeg(-3.4, l1, legCol); drawLeg(3.4, l2, legCol); }
    // torse
    const tx = -bw - (L.f ? -.6 : 0), tw = bw * 2 + (L.f ? -1.2 : 0), ty = -28, th = 15;
    const longTop = L.robe || L.coat || L.skirt;
    c.fillStyle = L.top; if (L.cloak && !side) c.fillStyle = L.cloak;
    c.beginPath(); c.moveTo(tx + 1, ty + lean * .3); c.lineTo(tx + tw - 1, ty + lean * .3); c.lineTo(tx + tw + (longTop ? 1.5 : 0), ty + th + (longTop ? 8 : 0)); c.lineTo(tx - (longTop ? 1.5 : 0), ty + th + (longTop ? 8 : 0)); c.closePath(); c.fill();
    if (L.skirt && !L.robe) { c.fillStyle = L.skirt; c.beginPath(); c.moveTo(tx - 1, ty + th - 2); c.lineTo(tx + tw + 1, ty + th - 2); c.lineTo(tx + tw + 3, ty + th + 5); c.lineTo(tx - 3, ty + th + 5); c.closePath(); c.fill(); }
    if (L.under && !side) { c.fillStyle = L.under; c.fillRect(-2, ty + 1, 4, th); }
    if (L.vest && !L.f || L.vest) { // gilet de shinobi
      c.fillStyle = L.vest; if (dir === 3 || side) c.fillRect(tx + 1, ty + 1, tw - 2, th - 1); else { c.fillRect(tx + 1, ty + 1, 4.2, th - 1); c.fillRect(tx + tw - 5.2, ty + 1, 4.2, th - 1); }
      c.fillStyle = shade(L.vest, -.25); if (!side && dir !== 3) { c.fillRect(tx + 1.4, ty + 9, 3.4, 3); c.fillRect(tx + tw - 4.8, ty + 9, 3.4, 3); } c.fillRect(tx + 1, ty + th - 2, tw - 2, 2);
    }
    if (L.accent && dir !== 3) { c.fillStyle = L.accent; c.fillRect(tx + 1, ty + 1, tw - 2, 2.6); }
    if (L.apron) { c.fillStyle = L.apron; c.fillRect(tx + 2, ty + 5, tw - 4, th + 4); c.strokeStyle = shade(L.apron, -.25); c.lineWidth = .8; c.strokeRect(tx + 2, ty + 5, tw - 4, th + 4); }
    if (L.obi || L.robe) { c.fillStyle = L.obi || shade(L.top, -.22); c.fillRect(tx, ty + 9, tw, 3.2); }
    if (L.cross && !side) { c.fillStyle = '#c0453f'; c.fillRect(tx + tw - 5, ty + 3, 3.6, 1.2); c.fillRect(tx + tw - 3.8, ty + 1.8, 1.2, 3.6); }
    if (L.collar) { c.fillStyle = shade(L.top, -.3); c.fillRect(tx - 1, ty - 2, tw + 2, 4.5); }
    if (L.pouch) { c.fillStyle = '#8a6e4a'; c.fillRect(tx + tw - 3 + fx * 2, ty + th - 2, 5, 5); }
    if (L.beads && !side) { c.strokeStyle = '#7a4a2a'; c.lineWidth = 1.4; c.setLineDash([1.2, 1.6]); c.beginPath(); c.arc(0, ty + 2, 5, .1, Math.PI - .1); c.stroke(); c.setLineDash([]); }
    // emblème de clan dans le dos (seuls motifs établis)
    if (L.back && dir === 3) {
      c.save(); c.translate(0, ty + 7); if (L.back === 'fan') { c.fillStyle = '#b84a4a'; c.beginPath(); c.arc(0, 1, 4.4, Math.PI, TAU); c.closePath(); c.fill(); c.fillStyle = '#f2ead6'; c.fillRect(-1, 1, 2, 4); }
      else if (L.back === 'spiral') { c.strokeStyle = '#b84a4a'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 3.6, .3, 5.8); c.arc(0, 0, 1.7, 5.8, .8); c.stroke(); }
      else { c.fillStyle = '#6d3539'; c.font = 'bold 8px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('食', 0, 0); c.textBaseline = 'alphabetic'; }
      c.restore();
    }
    // bras
    const armCol = L.top, handCol = L.skin, aw = 3.8;
    const armBase = ty + 2 + lean * .3;
    const punch = pose === 'train' ? Math.sin(t * .012 + L.seed) : 0, work = pose === 'work' ? Math.sin(t * .009 + L.seed) : 0, read = pose === 'read';
    const drawArm = (ax, swing, front) => {
      let ex = ax, ey = armBase + 12 + swing * 2.2;
      if (read && front) { ey = armBase + 8; ex = ax - Math.sign(ax) * 3; }
      if (pose === 'train' && front) { ex = ax + (side ? fx * 8 * Math.max(0, punch) : 0); ey = armBase + 7 - Math.max(0, punch) * 3; }
      if (pose === 'work' && front) { ey = armBase + 7 + work * 4; ex = ax + (side ? fx * 5 : 0); }
      c.strokeStyle = armCol; c.lineWidth = aw; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, armBase + 1); c.lineTo(ex, ey - 2); c.stroke();
      c.fillStyle = handCol; c.beginPath(); c.arc(ex, ey, 2, 0, TAU); c.fill(); return [ex, ey];
    };
    let hand;
    if (side) { drawArm(-fx * 1, -sw * 2.6 * fx, false); }
    else drawArm(-bw - 1.4, sw * 1.8, false);
    if (side) hand = drawArm(fx * 1.5, sw * 2.6 * fx, true); else hand = drawArm(bw + 1.4, -sw * 1.8, true);
    // accessoire tenu
    if (L.cane && hand) { c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.beginPath(); c.moveTo(hand[0], hand[1] - 1); c.lineTo(hand[0] + .5, -0); c.stroke(); }
    if (L.tool === 'hammer' && hand) { const sw2 = pose === 'work' ? Math.sin(t * .009 + L.seed) * .7 : -.3; c.save(); c.translate(hand[0], hand[1]); c.rotate(sw2); c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -10); c.stroke(); c.fillStyle = '#7a7f84'; c.fillRect(-4, -13, 8, 5); c.restore(); }
    if ((read || L.role === 'archiviste' || L.role === 'eleve') && hand && (read || L.role === 'archiviste')) { c.fillStyle = '#e9dcb8'; c.fillRect(hand[0] - 4, hand[1] - 6, 8, 6); c.strokeStyle = '#8a6a3f'; c.lineWidth = .8; c.strokeRect(hand[0] - 4, hand[1] - 6, 8, 6); }
    if (pose === 'carry' && hand) { c.fillStyle = '#a07a4a'; c.fillRect(hand[0] - 5, hand[1] - 4, 10, 7); }
    // tête
    const hy = -35 + lean * .6, hr = L.age < 11 ? 9 : 8.2;
    const hx = side ? fx * 1.2 : 0;
    // cheveux arrière
    const hc = L.hair;
    if (!L.hood || true) {
      if (L.style === 'long' && (dir === 3 || side)) { c.fillStyle = hc; c.fillRect(hx - 7.6 - (side ? -fx * 2 : 0), hy, 15.2, 20); }
      if (L.style === 'long' && dir === 0) { c.fillStyle = hc; c.fillRect(hx - 9, hy - 2, 3.6, 20); c.fillRect(hx + 5.4, hy - 2, 3.6, 20); }
      if (L.style === 'pony' && (dir === 3 || side)) { c.fillStyle = hc; c.beginPath(); c.ellipse(hx - fx * 8, hy + 4, 3.6, 10 + Math.sin(ph) * 1.5 * (moving ? 1 : 0), -fx * .25, 0, TAU); c.fill(); }
      if (L.style === 'twin') { c.fillStyle = hc; c.beginPath(); c.ellipse(hx - 9.5, hy + 5, 3.6, 9, .15, 0, TAU); c.ellipse(hx + 9.5, hy + 5, 3.6, 9, -.15, 0, TAU); c.fill(); }
    }
    c.fillStyle = L.skin; c.beginPath(); c.ellipse(hx, hy, hr, hr * 1.05, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.07)'; c.beginPath(); c.ellipse(hx, hy + hr * .55, hr * .8, hr * .45, 0, 0, Math.PI); c.fill();
    if (side) { c.fillStyle = L.skin; c.beginPath(); c.arc(hx - fx * 6.5, hy + .5, 2, 0, TAU); c.fill(); }
    // cheveux dessus
    const hair = (ex) => {
      c.fillStyle = hc; const st = L.style;
      if (L.hood) { c.fillStyle = L.hood; c.beginPath(); c.ellipse(hx, hy - 1, hr + 1.6, hr + 1.2, 0, Math.PI * .92, Math.PI * 2.08); c.lineTo(hx + hr + 1.6, hy + 7); c.lineTo(hx - hr - 1.6, hy + 7); c.closePath(); c.fill(); if (dir === 0) { c.fillStyle = L.skin; c.beginPath(); c.ellipse(hx, hy + 2, hr - 2.2, hr - 1, 0, 0, TAU); c.fill(); } return; }
      if (st === 'bald') { c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.ellipse(hx - 2, hy - 5, 3, 1.6, -.5, 0, TAU); c.fill(); return; }
      if (st === 'elder') { c.beginPath(); c.ellipse(hx - hr + 1.4, hy + 1, 2.6, 4.6, 0, 0, TAU); c.ellipse(hx + hr - 1.4, hy + 1, 2.6, 4.6, 0, 0, TAU); c.fill(); if (dir === 3) { c.beginPath(); c.ellipse(hx, hy, hr, hr, 0, 0, TAU); c.fill(); } return; }
      if (dir === 3) { c.beginPath(); c.ellipse(hx, hy - .5, hr + .6, hr + .3, 0, 0, TAU); c.fill(); }
      else { c.beginPath(); c.ellipse(hx, hy - 1.5, hr + .6, hr * .72, 0, Math.PI, TAU); c.fill(); if (dir === 0) { c.fillRect(hx - hr - .4, hy - 2, 3.4, 6); c.fillRect(hx + hr - 3, hy - 2, 3.4, 6); } else { c.fillRect(hx - fx * (hr - 2) - 3, hy - 2, 6, 6.5); } }
      if (st === 'spiky') { c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(hx + i * 3 - 2.4, hy - hr * .6); c.lineTo(hx + i * 3 + (i % 2 ? 1.5 : -1), hy - hr - 5 - (i % 2 ? 2 : 0) + Math.abs(i) * .8); c.lineTo(hx + i * 3 + 2.4, hy - hr * .6); } c.fill(); }
      if (st === 'bun') { c.beginPath(); c.arc(hx, hy - hr - 2.2, 4.2, 0, TAU); c.fill(); }
      if (st === 'bob') { if (dir !== 3) { c.fillRect(hx - hr - .6, hy - 2, 3.6, 10); c.fillRect(hx + hr - 3, hy - 2, 3.6, 10); } }
      if (st === 'long' && dir === 0) { c.fillRect(hx - hr - .6, hy - 2, 3.4, 10); c.fillRect(hx + hr - 2.8, hy - 2, 3.4, 10); }
      if (dir === 0 && st !== 'spiky' && st !== 'bun') { c.fillRect(hx - hr * .6, hy - hr * .72, hr * 1.2 + 1, 3.6); }
    };
    hair();
    // visage
    if (dir !== 3) {
      const ex = side ? fx * 3.4 : 0, eyY = hy + 1;
      if (L.shades) { c.fillStyle = '#17171c'; if (side) c.fillRect(hx + fx * 2.2 - 3, eyY - 2, 6, 4.4); else c.fillRect(hx - 6.2, eyY - 2, 12.4, 4.4); }
      else if (side) { c.fillStyle = '#fff'; c.fillRect(hx + ex - 1.4, eyY - 1.8, 3, 3.6); c.fillStyle = L.eye; c.fillRect(hx + ex - .4 + fx * .5, eyY - 1.4, 1.8, 3); }
      else { c.fillStyle = '#fff'; c.fillRect(hx - 5, eyY - 1.8, 3.4, 3.6); c.fillRect(hx + 1.6, eyY - 1.8, 3.4, 3.6); c.fillStyle = L.eye; c.fillRect(hx - 4, eyY - 1.4, 2, 3); c.fillRect(hx + 2.6, eyY - 1.4, 2, 3); }
      c.fillStyle = shade(L.hair, -.1); if (!L.shades && L.style !== 'bald') { if (side) c.fillRect(hx + ex - 2, eyY - 3.6, 4, 1.1); else { c.fillRect(hx - 5.4, eyY - 3.6, 4, 1.1); c.fillRect(hx + 1.4, eyY - 3.6, 4, 1.1); } }
      if (L.f && L.age > 14 && !L.shades) { c.fillStyle = 'rgba(200,90,100,.55)'; c.fillRect(hx - 1.6 + ex, hy + 5.2, 3.2, 1); }
      if (L.age < 12) { c.fillStyle = 'rgba(220,120,110,.35)'; if (!side) { c.fillRect(hx - 6, hy + 3.6, 3, 2); c.fillRect(hx + 3, hy + 3.6, 3, 2); } }
      if (L.marks) { c.fillStyle = '#b0413c'; if (side) c.fillRect(hx + ex - 1, hy + 3.4, 2.6, 2); else { c.fillRect(hx - 6.2, hy + 3, 2.6, 2.4); c.fillRect(hx + 3.6, hy + 3, 2.6, 2.4); } }
      if (L.glasses) { c.strokeStyle = '#4a3f38'; c.lineWidth = 1; if (side) c.strokeRect(hx + ex - 2.2, eyY - 2.2, 4.4, 4.4); else { c.strokeRect(hx - 5.6, eyY - 2.2, 4.6, 4.4); c.strokeRect(hx + 1, eyY - 2.2, 4.6, 4.4); c.beginPath(); c.moveTo(hx - 1, eyY); c.lineTo(hx + 1, eyY); c.stroke(); } }
      if (L.age > 60 && L.style !== 'bald') { c.fillStyle = 'rgba(80,60,50,.4)'; if (!side) c.fillRect(hx - 5, hy + 5.5, 10, 1.2); }
    }
    // couvre-chef / bandeau
    if (L.band) {
      c.fillStyle = L.band; if (dir === 3) { c.fillRect(hx - hr - .5, hy - 4.2, hr * 2 + 1, 3.8); c.fillRect(hx - 3, hy - 1, 2, 8 + Math.sin(ph) * 1); c.fillRect(hx + 1, hy - 1, 2, 7 - Math.sin(ph) * 1); }
      else { c.fillRect(hx - hr - .5, hy - 4.4, hr * 2 + 1, 3.8); c.fillStyle = '#c3c7cc'; if (dir === 0) c.fillRect(hx - 3.6, hy - 4.2, 7.2, 3.4); else c.fillRect(hx + fx * 2 - 2.2, hy - 4.2, 5, 3.4); c.fillStyle = '#6a7078'; if (dir === 0) c.fillRect(hx - 1.4, hy - 3.4, 2.8, 1.8); }
    }
    if (L.headcloth) { c.fillStyle = L.headcloth; c.beginPath(); c.ellipse(hx, hy - 3, hr + .8, hr * .6, 0, Math.PI, TAU); c.fill(); c.fillRect(hx - hr - .8, hy - 3.4, hr * 2 + 1.6, 2.4); }
    if (L.hat === 'straw') { c.fillStyle = '#d9c28a'; c.beginPath(); c.ellipse(hx, hy - 5.5, hr + 7, 3.8, 0, 0, TAU); c.fill(); c.fillStyle = '#c4a96c'; c.beginPath(); c.moveTo(hx - hr + 1, hy - 5.5); c.lineTo(hx, hy - hr - 8); c.lineTo(hx + hr - 1, hy - 5.5); c.closePath(); c.fill(); }
    if (L.fancy) { c.fillStyle = '#d6b55c'; c.fillRect(hx - 3, hy - hr - 3.6, 6, 2.4); c.fillStyle = '#b84a4a'; c.fillRect(hx - 1, hy - hr - 5.6, 2, 2.4); }
    if (L.coat && L.role === 'medecin' && L.seed % 3 === 0) { c.fillStyle = '#f2f1ea'; c.fillRect(hx - 7, hy - hr - 1.8, 14, 3.4); c.fillStyle = '#c0453f'; c.fillRect(hx - 1, hy - hr - 1.4, 2, 2.6); }
    c.restore();
  };
  function drawSleeper(c, L) {
    c.save(); c.rotate(-Math.PI / 2 * .98); c.translate(-18, 0);
    c.fillStyle = L.top; c.fillRect(-7, -16, 14, 18); c.fillStyle = L.bottom; c.fillRect(-5, 2, 10, 12);
    c.fillStyle = L.skin; c.beginPath(); c.arc(0, -22, 7.5, 0, TAU); c.fill(); c.fillStyle = L.hair; c.beginPath(); c.arc(0, -24, 7.8, Math.PI, TAU); c.fill();
    c.restore(); c.fillStyle = 'rgba(230,230,245,.9)'; c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.fillText('z', 18, -32); c.font = 'bold 8px Georgia'; c.fillText('z', 25, -40);
  }
  R.drawBubble = function (c, x, y, txt, col) {
    c.save(); c.font = 'bold 13px system-ui'; c.textAlign = 'center'; const w = Math.max(22, c.measureText(txt).width + 12);
    c.fillStyle = 'rgba(250,246,232,.96)'; c.strokeStyle = col || 'rgba(60,50,40,.7)'; c.lineWidth = 1.2; c.beginPath();
    const r = 8, x0 = x - w / 2, y0 = y - 24, h = 20; c.moveTo(x0 + r, y0); c.arcTo(x0 + w, y0, x0 + w, y0 + h, r); c.arcTo(x0 + w, y0 + h, x0, y0 + h, r); c.lineTo(x + 4, y0 + h); c.lineTo(x, y0 + h + 6); c.lineTo(x - 4, y0 + h); c.arcTo(x0, y0 + h, x0, y0, r); c.arcTo(x0, y0, x0 + w, y0, r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3b3128'; c.fillText(txt, x, y0 + 14.5); c.restore();
  };
  R.emoteFor = function (a, t, night) {
    const n = a.n, act = a.activity, k = Math.floor(t / 4200 + (a.seed % 13) * .37), on = (k * 7 + a.seed) % 5 === 0 && (t % 4200) < 2400;
    if (!on && act !== 'chat') return null;
    if (act === 'chat') return (Math.floor(t / 1700) + a.seed) % 2 === 0 ? '…' : '♪';
    if (act === 'work') return { marchand: '¥', artisan: '♨', forgeron: '♨', medecin: '+', archiviste: '≡', instructeur: '!', moine: '☸' }[n.role] || '♪';
    if (act === 'play') return ['♪', '!', '♥'][(k + a.seed) % 3];
    if (act === 'patrol') return '?';
    if (act === 'train') return '!!';
    if (act === 'study') return '…';
    return ['…', '♪', '?', '☺'][(k + a.seed) % 4];
  };
})();

/* ===================== PARTIE 3 : bâtiments, intérieurs, fonds de combat, lieux sauvages ===================== */
(function () {
  'use strict';
  const A = window.ATLAS; if (!A || !A.W2DArt) return;
  const R = A.W2DArt, TAU = Math.PI * 2, mix = R.mix, shade = R.shade, hash = R.hash, rand = R.rand, IW = R.IW, IH = R.IH, CX = R.CX, CY = R.CY;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- bâtiments ---------- */
  const BODY = { tower: '#a75e4f', academy: '#96704e', market: '#b66c4c', clan: '#79584a', temple: '#836548', weaponshop: '#77766b', tailor: '#a66b74', forge: '#87543e', hospital: '#d0c9b3', archive: '#9a825f', home: '#a17b58', gate: '#82674f', inn: '#a27a5c' };
  const ROOF = { tower: '#823c3a', academy: '#465f77', market: '#a94c42', clan: '#59423c', temple: '#57443b', weaponshop: '#4b4d4a', tailor: '#824b62', forge: '#55382f', hospital: '#8c9b91', archive: '#6e5943', home: '#76523f', gate: '#55453c', inn: '#744f42' };
  R.buildingColors = (k, v) => { const b = R.biomeOf(v); const keep = k === 'hospital' || k === 'tower'; return { body: mix(BODY[k] || '#9b7957', b.body, keep ? .12 : .32), roof: mix(ROOF[k] || '#644b40', b.roof, keep ? .15 : .42) }; };
  function drawLot(c, b, x, y, v, pal) {
    const k = b.kind, w = b.w, h = b.h; if (k === 'training' || k === 'gate') return;
    const lw = w + 96, lh = h + 128, lx = x - lw / 2, ly = y - h / 2 - 26;
    c.save();
    if (k === 'clan') {
      c.fillStyle = shade(pal.plaza, -.04); c.fillRect(lx - 14, ly - 8, lw + 28, lh + 24);
      c.fillStyle = 'rgba(70,95,55,.35)'; [[lx - 4, ly], [lx + lw - 38, ly], [lx - 4, ly + lh - 30], [lx + lw - 38, ly + lh - 30]].forEach(([a, bb]) => c.fillRect(a, bb, 42, 40));
      c.strokeStyle = shade(R.biomeOf(v).wall, .1); c.lineWidth = 8; c.strokeRect(lx - 14, ly - 8, lw + 28, lh + 24);
      c.fillStyle = pal.plaza; c.fillRect(x - 34, ly + lh + 12, 68, 8);
      c.fillStyle = '#4d3f36'; c.fillRect(x - 40, ly + lh + 6, 8, 22); c.fillRect(x + 32, ly + lh + 6, 8, 22); c.fillStyle = '#7b3d36'; c.fillRect(x - 46, ly + lh + 2, 92, 7);
    } else if (k === 'market') {
      c.fillStyle = '#bda98a'; c.fillRect(lx, ly, lw, lh); c.strokeStyle = 'rgba(80,60,40,.18)'; c.lineWidth = 1;
      for (let i = 0; i <= lw; i += 22) { c.beginPath(); c.moveTo(lx + i, ly); c.lineTo(lx + i, ly + lh); c.stroke(); } for (let j = 0; j <= lh; j += 22) { c.beginPath(); c.moveTo(lx, ly + j); c.lineTo(lx + lw, ly + j); c.stroke(); }
      [[lx + 18, ly + lh - 34], [lx + lw - 70, ly + lh - 34]].forEach(([a, bb], i) => { c.fillStyle = ['#c54d48', '#4d7082'][i]; c.fillRect(a, bb, 52, 14); c.fillStyle = '#6a4a38'; c.fillRect(a + 4, bb + 14, 44, 16); c.fillStyle = ['#d9a441', '#8fb26a'][i]; c.fillRect(a + 8, bb + 16, 12, 8); c.fillRect(a + 26, bb + 16, 12, 8); });
    } else if (k === 'home' || k === 'inn' || k === 'archive') {
      c.fillStyle = shade(pal.base[1], .06); c.fillRect(lx, ly + 10, lw, lh - 6); c.strokeStyle = '#7a5f45'; c.lineWidth = 4; c.setLineDash([10, 8]); c.strokeRect(lx, ly + 10, lw, lh - 6); c.setLineDash([]);
      c.fillStyle = pal.plaza; c.fillRect(x - 17, y + h / 2, 34, 72);
      [[lx + 8, ly + lh - 30], [lx + lw - 30, ly + lh - 34]].forEach(([a, bb], i) => { c.fillStyle = ['#e7a3bd', '#f0d36a'][i]; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(a + q * 6, bb + (q % 2) * 4, 3, 0, TAU); c.fill(); } });
    } else if (k === 'forge') {
      c.fillStyle = '#6a5f56'; c.fillRect(lx, ly, lw, lh); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 18; i++) c.fillRect(lx + rand(i, 1, 9) * lw, ly + rand(i, 2, 9) * lh, 6, 4);
    } else if (k === 'weaponshop' || k === 'tailor') {
      c.fillStyle = '#a98862'; c.fillRect(lx, ly + 20, lw, lh - 14); c.strokeStyle = 'rgba(60,40,25,.25)'; c.lineWidth = 1; for (let j = 0; j < lh; j += 14) { c.beginPath(); c.moveTo(lx, ly + 20 + j); c.lineTo(lx + lw, ly + 20 + j); c.stroke(); }
    } else {
      c.fillStyle = shade(pal.plaza, .05); c.fillRect(lx, ly, lw, lh); c.strokeStyle = 'rgba(80,65,45,.2)'; c.lineWidth = 2; c.strokeRect(lx + 6, ly + 6, lw - 12, lh - 12);
      for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(80,65,45,.12)'; c.fillRect(lx + 14 + i * (lw - 28) / 6, ly + 10, 3, lh - 20); }
    }
    c.restore();
  }
  R.drawBuilding = function (c, b, camX, camY, active, v, S, t) {
    const x = b.x - camX, y = b.y - camY, w = b.w, h = b.h, k = b.kind, biome = R.biomeOf(v), season = R.seasonOf(S), pal = R.palette(v, season), night = R.nightness(S.world.hour);
    const snowy = season === 'hiver' || biome.snowy;
    drawLot(c, b, x, y, v, pal);
    if (k === 'training') {
      c.fillStyle = 'rgba(34,49,35,.28)'; c.fillRect(x - w / 2 + 10, y - h / 2 + 15, w, h);
      c.fillStyle = snowy ? '#e4ecef' : mix('#a9b77f', biome.base[0], .4); c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = '#7b6644'; c.lineWidth = 8; c.strokeRect(x - w / 2, y - h / 2, w, h);
      c.fillStyle = '#b79b6c'; c.fillRect(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28);
      c.strokeStyle = '#e2d0a3'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, Math.min(w, h) * .32, 0, TAU); c.stroke();
      for (let i = 0; i < 4; i++) { const xx = x - w * .34 + i * (w * .22); c.fillStyle = '#725137'; c.fillRect(xx, y - h * .28, 8, 65); c.fillStyle = '#e3d6bc'; c.fillRect(xx - 9, y - h * .28 - 8, 26, 12); c.fillStyle = '#9a4d3f'; c.fillRect(xx - 3, y - h * .28 + 18, 14, 10); }
      c.fillStyle = 'rgba(24,39,31,.86)'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.fillText(b.name, x, y + h / 2 + 26);
      if (active) { c.strokeStyle = '#f5d17c'; c.lineWidth = 5; c.strokeRect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16); } return;
    }
    if (k === 'gate') {
      c.fillStyle = 'rgba(25,38,30,.30)'; c.fillRect(x - w / 2 + 13, y - h / 2 + 18, w, h);
      c.fillStyle = R.biomeOf(v).wall; c.fillRect(x - w / 2, y - h / 2 + 20, 56, h - 20); c.fillRect(x + w / 2 - 56, y - h / 2 + 20, 56, h - 20);
      c.fillStyle = shade(R.biomeOf(v).wall, .25); c.fillRect(x - w / 2, y - h / 2 + 14, 56, 10); c.fillRect(x + w / 2 - 56, y - h / 2 + 14, 56, 10);
      c.fillStyle = '#5a2f2a'; c.fillRect(x - w / 2 - 6, y - h / 2 - 6, w + 12, 26); c.fillStyle = '#7a3a34'; c.fillRect(x - w / 2 - 12, y - h / 2 - 12, w + 24, 10);
      c.fillStyle = '#4a3a2e'; c.fillRect(x - 24, y - h / 2 + 20, 48, h - 20); c.fillStyle = '#e9dcc0'; c.font = 'bold 18px serif'; c.textAlign = 'center'; c.fillText('門', x, y - h / 2 + 12);
      c.fillStyle = 'rgba(24,39,31,.86)'; c.font = 'bold 14px system-ui'; c.fillText(b.name, x, y + h / 2 + 26);
      if (active) { c.strokeStyle = '#f5d17c'; c.lineWidth = 5; c.strokeRect(x - w / 2 - 8, y - h / 2 - 20, w + 16, h + 26); } return;
    }
    c.fillStyle = 'rgba(25,38,30,.30)'; c.fillRect(x - w / 2 + 13, y - h / 2 + 18, w, h);
    const col = R.buildingColors(k, v), body = col.body, roof = col.roof;
    c.fillStyle = body; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = shade(body, .22); c.fillRect(x - w / 2 + 10, y - h / 2 + 18, w - 20, h - 28);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x - w / 2 + 10, y + h / 2 - 22, w - 20, 12);
    const peak = y - h / 2 - (k === 'tower' ? 70 : 44);
    if (biome.flat && k !== 'tower' && k !== 'temple') {
      c.fillStyle = roof; c.fillRect(x - w / 2 - 12, y - h / 2 - 8, w + 24, 36); c.fillStyle = shade(roof, .25); c.fillRect(x - w / 2 - 12, y - h / 2 - 8, w + 24, 8); c.fillStyle = shade(roof, -.2); c.fillRect(x - w / 2 - 12, y - h / 2 + 22, w + 24, 6);
      if (snowy) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - w / 2 - 12, y - h / 2 - 10, w + 24, 8); }
    } else {
      c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 20, y - h / 2 + 18); c.lineTo(x, peak); c.lineTo(x + w / 2 + 20, y - h / 2 + 18); c.lineTo(x + w / 2 + 10, y - h / 2 + 26); c.lineTo(x, peak + (k === 'tower' ? 22 : 17)); c.lineTo(x - w / 2 - 10, y - h / 2 + 26); c.closePath(); c.fill();
      c.fillStyle = shade(roof, .18); c.beginPath(); c.moveTo(x, peak); c.lineTo(x + w / 2 + 20, y - h / 2 + 18); c.lineTo(x + w / 2 + 10, y - h / 2 + 26); c.lineTo(x, peak + 17); c.closePath(); c.fill();
      if (snowy) { c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); const f = .62; c.moveTo(x, peak - 2); c.lineTo(x + (w / 2 + 20) * f, peak + (y - h / 2 + 18 - peak) * f); c.lineTo(x - (w / 2 + 20) * f, peak + (y - h / 2 + 18 - peak) * f); c.closePath(); c.fill(); }
    }
    // porte et fenêtres
    const lit = night > .25, win = lit ? '#ffd88a' : '#d7e4db';
    c.fillStyle = '#5b4438'; c.fillRect(x - 16, y + h / 2 - 48, 32, 48); c.fillStyle = '#b9a27a'; c.fillRect(x - 3, y + h / 2 - 23, 6, 6);
    c.fillStyle = '#8c7860'; c.fillRect(x - w / 2 + 22, y - h / 2 + 31, 30, 27); c.fillRect(x + w / 2 - 52, y - h / 2 + 31, 30, 27);
    c.fillStyle = win; c.fillRect(x - w / 2 + 25, y - h / 2 + 34, 24, 20); c.fillRect(x + w / 2 - 49, y - h / 2 + 34, 24, 20);
    if (lit) { c.fillStyle = 'rgba(255,215,130,.25)'; c.fillRect(x - w / 2 + 20, y - h / 2 + 54, 34, 10); c.fillRect(x + w / 2 - 54, y - h / 2 + 54, 34, 10); }
    c.strokeStyle = '#6e5944'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 + 37, y - h / 2 + 34); c.lineTo(x - w / 2 + 37, y - h / 2 + 54); c.moveTo(x + w / 2 - 37, y - h / 2 + 34); c.lineTo(x + w / 2 - 37, y - h / 2 + 54); c.stroke();
    if (k === 'tower') {
      c.fillStyle = '#a95a48'; c.fillRect(x - w * .27, y - h / 2 - 93, w * .54, 43); c.fillStyle = '#7d3734'; c.beginPath(); c.moveTo(x - w * .34, y - h / 2 - 50); c.lineTo(x, y - h / 2 - 100); c.lineTo(x + w * .34, y - h / 2 - 50); c.closePath(); c.fill();
      c.fillStyle = lit ? '#ffd88a' : '#d5b47c'; c.fillRect(x - 24, y - h / 2 - 82, 48, 35); c.fillStyle = '#8b3e35'; c.fillRect(x - 36, y - h / 2 - 87, 72, 9); c.fillStyle = '#f4ead1'; c.font = 'bold 24px serif'; c.textAlign = 'center'; c.fillText('火', x, y - h / 2 - 56);
      c.fillStyle = '#c9aa78'; c.fillRect(x - 58, y + h / 2 - 18, 116, 18); c.fillStyle = '#f0dec0'; c.font = 'bold 13px Georgia'; c.fillText(((A.VILLAGES[v] && A.VILLAGES[v].kage) || 'KAGE').toUpperCase(), x, y + h / 2 - 4);
      c.fillStyle = '#b73c43'; c.fillRect(x - w / 2 + 6, y - h / 2 + 62, 8, 56); c.fillRect(x + w / 2 - 14, y - h / 2 + 62, 8, 56);
    }
    if (k === 'market') { for (let i = 0; i < 3; i++) { c.fillStyle = ['#c54d48', '#e0be78', '#4d7082'][i]; c.fillRect(x - w / 2 + 18 + i * 70, y - h / 2 + 3, 54, 19); } }
    if (k === 'weaponshop' || k === 'tailor' || k === 'forge') { c.fillStyle = '#f2e6c8'; c.fillRect(x - 17, y - h / 2 - 25, 34, 22); c.fillStyle = '#3d463e'; c.font = 'bold 18px serif'; c.textAlign = 'center'; c.fillText(k === 'weaponshop' ? '武' : k === 'tailor' ? '衣' : '鍛', x, y - h / 2 - 8); }
    if (k === 'hospital') { c.fillStyle = '#f8f3e5'; c.fillRect(x - 20, y - h / 2 - 27, 40, 7); c.fillRect(x - 4, y - h / 2 - 43, 8, 38); c.fillStyle = '#c0453f'; c.fillRect(x - 3, y - h / 2 - 41, 6, 34); c.fillRect(x - 18, y - h / 2 - 26, 36, 5); }
    if (k === 'clan') { c.fillStyle = '#e6d9b5'; c.fillRect(x - 20, y - h / 2 - 23, 40, 20); c.strokeStyle = '#4d3f36'; c.strokeRect(x - 20, y - h / 2 - 23, 40, 20); }
    if (k === 'temple') { c.fillStyle = '#c9a54a'; c.beginPath(); c.arc(x, peak - 8, 6, 0, TAU); c.fill(); c.fillRect(x - 1.5, peak - 8, 3, 18); }
    if (k === 'academy') { c.fillStyle = '#d9d2bd'; c.fillRect(x - 22, y - h / 2 - 20, 44, 18); c.fillStyle = '#3a4a62'; c.font = 'bold 14px serif'; c.textAlign = 'center'; c.fillText('学', x, y - h / 2 - 6); }
    if (k === 'inn') { c.fillStyle = '#c9423e'; c.beginPath(); c.arc(x + w / 2 - 14, y - h / 2 + 70, 9, 0, TAU); c.fill(); c.fillStyle = '#f2e6c8'; c.fillRect(x + w / 2 - 17, y - h / 2 + 62, 6, 16); }
    if (k === 'forge' || k === 'home' || k === 'clan' || k === 'inn') { // cheminée + fumée
      const cxm = x + w / 2 - 34, cym = y - h / 2 - 4; c.fillStyle = '#6a5848'; c.fillRect(cxm - 6, cym - 18, 12, 22);
      if (k === 'forge' || season === 'hiver' || night > .3) for (let i = 0; i < 4; i++) { const p = ((t * .00035 + i / 4) % 1); c.fillStyle = 'rgba(230,230,228,' + (.5 * (1 - p)).toFixed(2) + ')'; c.beginPath(); c.arc(cxm + Math.sin(p * 6 + i) * 6, cym - 22 - p * 46, 5 + p * 9, 0, TAU); c.fill(); }
    }
    c.fillStyle = 'rgba(24,39,31,.86)'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,250,235,.8)'; c.fillText(b.name, x + 1, y + h / 2 + 27); c.fillStyle = 'rgba(24,39,31,.9)'; c.fillText(b.name, x, y + h / 2 + 26);
    if (active) { c.strokeStyle = '#f5d17c'; c.lineWidth = 5; c.strokeRect(x - w / 2 - 8, y - h / 2 - 48, w + 16, h + 55); }
  };

  /* ---------- intérieurs : sol, murs, décor ---------- */
  const FLOORS = {
    tower: ['planks', '#7a553c', '#6d4a34'], academy: ['planks', '#c5a577', '#b99a6c'], weaponshop: ['planks', '#8b6a4a', '#7d5e41'], tailor: ['tatami', '#cfc397', '#c5b88c'],
    forge: ['stone', '#7a6c60', '#6c6055'], hospital: ['tile', '#e4e8e1', '#d3dad4'], market: ['terra', '#b9825a', '#ad7650'], temple: ['stone', '#a79886', '#9a8b79'],
    training: ['dojo', '#b89560', '#ab8856'], clan: ['tatami', '#cdc08a', '#c2b57e'], home: ['tatami', '#cdc08a', '#c2b57e'], inn: ['planks', '#a97c52', '#9c7048'],
    archive: ['planks', '#7d5f45', '#70533b'], gate: ['stone', '#8d8070', '#807465']
  };
  R.floorSpec = (kind, placeId, v) => { const f = FLOORS[kind] || ['planks', '#b49a72', '#a88e66']; const b = R.biomeOf(v || 'konoha'); return { style: f[0], c1: mix(f[1], b.body, .12), c2: mix(f[2], b.body, .12) }; };
  R.decorFor = function (kind, placeId) {
    const d = [], v = hash(placeId || kind) % 4;
    const plant = (x, y) => d.push({ t: 'plant', x, y }), lant = (x, y) => d.push({ t: 'lantern', x, y }), rug = (x, y, w, h, c, bc) => d.push({ t: 'rug', x, y, w, h, c, bc: bc || '#d6b55c' });
    if (kind === 'tower') { rug(425, 235, 250, 420, '#8b2f35'); plant(100, 150); plant(1000, 150); plant(990, 630); lant(380, 150); lant(720, 150); d.push({ t: 'banner', x: 300, y: 12, c: '#a22f35', g: '火' }, { t: 'banner', x: 800, y: 12, c: '#a22f35', g: '火' }); }
    else if (kind === 'academy') { plant(100, 620); plant(1000, 620); d.push({ t: 'wallmap', x: 800, y: 14 }, { t: 'banner', x: 330, y: 12, c: '#3f5a7a', g: '学' }); rug(480, 640, 140, 60, '#5d6a85'); }
    else if (kind === 'weaponshop') { d.push({ t: 'wallswords', x: 300, y: 14 }, { t: 'wallswords', x: 800, y: 14 }, { t: 'crate', x: 95, y: 620 }, { t: 'crate', x: 135, y: 620 }, { t: 'barrel', x: 990, y: 620 }); rug(380, 440, 340, 60, '#6a4636'); }
    else if (kind === 'tailor') { rug(380, 440, 340, 140, '#8f5a74'); plant(1000, 620); d.push({ t: 'banner', x: 300, y: 12, c: '#8f5a74', g: '衣' }, { t: 'banner', x: 800, y: 12, c: '#4d7082', g: '衣' }); }
    else if (kind === 'forge') { d.push({ t: 'barrel', x: 100, y: 580 }, { t: 'barrel', x: 140, y: 600 }, { t: 'coal', x: 980, y: 620 }, { t: 'coal', x: 960, y: 590 }); lant(560, 130); }
    else if (kind === 'hospital') { plant(100, 620); plant(640, 620); d.push({ t: 'redcross', x: 550, y: 14 }, { t: 'curtain', x: 320, y: 120, h: 440 }, { t: 'curtain', x: 520, y: 120, h: 440 }); }
    else if (kind === 'market') { d.push({ t: 'crate', x: 100, y: 620 }, { t: 'barrel', x: 990, y: 625 }, { t: 'crate', x: 950, y: 150 }); lant(330, 130); lant(780, 130); rug(430, 570, 240, 70, '#a2563f'); }
    else if (kind === 'temple') { rug(430, 280, 240, 380, '#8e2f33', '#d9bd6a'); d.push({ t: 'candle', x: 360, y: 300 }, { t: 'candle', x: 740, y: 300 }, { t: 'candle', x: 360, y: 400 }, { t: 'candle', x: 740, y: 400 }, { t: 'pillar', x: 120, y: 200 }, { t: 'pillar', x: 980, y: 200 }, { t: 'pillar', x: 120, y: 520 }, { t: 'pillar', x: 980, y: 520 }); }
    else if (kind === 'training') { for (let i = 0; i < 6; i++) d.push({ t: 'mat', x: 130 + i * 160, y: 560 }); d.push({ t: 'banner', x: 320, y: 12, c: '#7d3a38', g: '武' }, { t: 'banner', x: 780, y: 12, c: '#2c3f66', g: '修' }); }
    else if (kind === 'clan' || kind === 'home' || kind === 'inn') {
      rug(110 + v * 12, 150, 260, 190, ['#7a4a3d', '#4f6b66', '#7b6a3f', '#5f567f'][v], '#d6b55c'); lant(90, 640); lant(1010, 130); plant(1000, 640);
      d.push({ t: 'cushion', x: 150, y: 230, c: '#a65a4e' }, { t: 'cushion', x: 250, y: 230, c: '#627d7a' }, { t: 'cushion', x: 340, y: 240, c: '#8b704d' }, { t: 'wallscroll', x: 560, y: 12 });
    } else { plant(100, 620); lant(1000, 130); }
    return d;
  };
  function paintFloor(c, fs, seed) {
    c.fillStyle = fs.c1; c.fillRect(0, 0, IW, IH);
    const st = fs.style;
    if (st === 'planks') { for (let y = 90, i = 0; y < IH; y += 22, i++) { c.fillStyle = shade(i % 2 ? fs.c1 : fs.c2, (rand(i, 3, seed) - .5) * .08); c.fillRect(0, y, IW, 22); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y + 21, IW, 1); let jx = (rand(i, 7, seed) * 220) | 0; while (jx < IW) { c.fillRect(jx, y, 1.5, 22); jx += 190 + ((rand(jx, i, seed) * 160) | 0); } c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, y, IW, 2); } }
    else if (st === 'tatami') { for (let r = 0, y = 90; y < IH; y += 96, r++) for (let x = -((r % 2) * 96); x < IW; x += 192) { c.fillStyle = shade(fs.c1, (rand(x, y, seed) - .5) * .06); c.fillRect(x, y, 192, 96); c.fillStyle = 'rgba(70,80,40,.55)'; c.fillRect(x, y, 192, 3); c.fillRect(x, y + 93, 192, 3); c.fillRect(x, y, 3, 96); c.fillRect(x + 189, y, 3, 96); c.strokeStyle = 'rgba(90,80,40,.07)'; c.lineWidth = 1; for (let q = 6; q < 90; q += 6) { c.beginPath(); c.moveTo(x + 4, y + q); c.lineTo(x + 188, y + q); c.stroke(); } } }
    else if (st === 'stone') { for (let y = 90, i = 0; y < IH; y += 64, i++) for (let x = -((i % 2) * 32); x < IW; x += 64) { c.fillStyle = shade((x / 64 + i) % 2 ? fs.c1 : fs.c2, (rand(x, y, seed) - .5) * .09); c.fillRect(x, y, 64, 64); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1.5; c.strokeRect(x + .5, y + .5, 64, 64); if (rand(x, y, seed + 3) > .85) { c.beginPath(); c.moveTo(x + 10, y + 12); c.lineTo(x + 30, y + 30); c.lineTo(x + 26, y + 50); c.stroke(); } } }
    else if (st === 'tile') { for (let y = 90; y < IH; y += 48) for (let x = 0; x < IW; x += 48) { c.fillStyle = ((x / 48 + y / 48) & 1) ? fs.c1 : fs.c2; c.fillRect(x, y, 48, 48); c.strokeStyle = 'rgba(80,100,95,.18)'; c.strokeRect(x + .5, y + .5, 48, 48); } }
    else if (st === 'terra') { for (let y = 90; y < IH; y += 56) for (let x = 0; x < IW; x += 56) { c.fillStyle = shade((x / 56 + y / 56) & 1 ? fs.c1 : fs.c2, (rand(x, y, seed) - .5) * .07); c.fillRect(x, y, 56, 56); c.strokeStyle = 'rgba(70,40,25,.28)'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 56, 56); } }
    else if (st === 'dojo') { for (let y = 90, i = 0; y < IH; y += 30, i++) { c.fillStyle = shade(i % 2 ? fs.c1 : fs.c2, (rand(i, 3, seed) - .5) * .08); c.fillRect(0, y, IW, 30); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, y + 29, IW, 1); } c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 3; c.strokeRect(150, 200, 800, 420); c.beginPath(); c.arc(550, 410, 120, 0, TAU); c.stroke(); }
    // assombrissement le long des murs
    let g = c.createLinearGradient(0, 98, 0, 190); g.addColorStop(0, 'rgba(30,20,10,.34)'); g.addColorStop(1, 'rgba(30,20,10,0)'); c.fillStyle = g; c.fillRect(0, 98, IW, 100);
    g = c.createLinearGradient(40, 0, 130, 0); g.addColorStop(0, 'rgba(30,20,10,.25)'); g.addColorStop(1, 'rgba(30,20,10,0)'); c.fillStyle = g; c.fillRect(40, 90, 100, IH - 130);
    g = c.createLinearGradient(IW - 40, 0, IW - 130, 0); g.addColorStop(0, 'rgba(30,20,10,.25)'); g.addColorStop(1, 'rgba(30,20,10,0)'); c.fillStyle = g; c.fillRect(IW - 130, 90, 90, IH - 130);
  }
  R.paintRoom = function (c, plan, kind, placeId, v) {
    const fs = R.floorSpec(kind, placeId, v), seed = hash(placeId || kind), wallB = mix('#59483b', R.biomeOf(v || 'konoha').wall, .25);
    paintFloor(c, fs, seed);
    plan.decor && plan.decor.forEach((d) => { if (d.t === 'rug') drawDecor(c, d, 0, 0, v); });
    // murs : face du mur du fond avec lambris
    c.fillStyle = wallB; c.fillRect(0, 0, IW, 82); c.fillRect(0, 0, 38, IH); c.fillRect(IW - 38, 0, 38, IH); c.fillRect(0, IH - 38, IW, 38);
    const plaster = mix(plan.accent || '#a65a4e', '#e9dfc8', .72);
    c.fillStyle = plaster; c.fillRect(38, 4, IW - 76, 52); c.fillStyle = shade(wallB, .08); c.fillRect(38, 56, IW - 76, 26);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let x = 78; x < IW - 38; x += 80) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x, 56); c.stroke(); }
    c.fillStyle = shade(wallB, -.25); c.fillRect(38, 54, IW - 76, 3); c.fillStyle = '#80684e'; c.fillRect(40, 82, IW - 80, 16); c.fillRect(40, 82, 16, IH - 122); c.fillRect(IW - 56, 82, 16, IH - 122);
    c.fillStyle = 'rgba(255,240,205,.18)'; c.fillRect(40, 82, IW - 80, 3); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(40, 96, IW - 80, 4);
    // porte : seuil + paillasson
    c.fillStyle = '#e4d6b7'; c.fillRect(IW / 2 - 75, IH - 48, 150, 44); c.strokeStyle = '#735a43'; c.lineWidth = 5; c.strokeRect(IW / 2 - 75, IH - 48, 150, 44);
    c.fillStyle = '#6a4a38'; c.fillRect(IW / 2 - 52, IH - 108, 104, 34); c.fillStyle = '#a2563f'; c.fillRect(IW / 2 - 46, IH - 102, 92, 22);
    // cloisons
    plan.partitions.forEach((q) => { if (q[1] >= 640 && q[2] >= 1000) return; c.fillStyle = "rgba(20,10,5,.22)"; if (q[2] > q[3]) c.fillRect(q[0], q[1] + q[3], q[2], 9); else c.fillRect(q[0] + q[2], q[1], 9, q[3]); c.fillStyle = mix('#6c5744', wallB, .4); c.fillRect(q[0], q[1], q[2], q[3]); c.fillStyle = 'rgba(237,218,183,.26)'; c.fillRect(q[0], q[1], q[2], 3); });
    // lambris intérieur (plinthe)
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(56, IH - 56, IW - 112, 6);
  };
  const roomCache = Object.create(null);
  R.roomCanvas = function (plan, kind, placeId, v) {
    const key = kind + '|' + placeId + '|' + v; if (roomCache[key] !== undefined) return roomCache[key];
    if (typeof document === 'undefined') return (roomCache[key] = null);
    const S = 1.5, cv = document.createElement('canvas'); cv.width = IW * S; cv.height = IH * S; const c = cv.getContext('2d'); c.scale(S, S);
    R.paintRoom(c, plan, kind, placeId, v); return (roomCache[key] = cv);
  };
  function drawDecor(c, d, t, night, v) {
    const x = d.x, y = d.y;
    if (d.t === 'rug') { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x + 4, y + 5, d.w, d.h); c.fillStyle = d.c; c.fillRect(x, y, d.w, d.h); c.strokeStyle = d.bc; c.lineWidth = 4; c.strokeRect(x + 7, y + 7, d.w - 14, d.h - 14); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1.5; c.strokeRect(x + 15, y + 15, d.w - 30, d.h - 30); }
    else if (d.t === 'cushion') { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x + 3, y + 4, 42, 42); c.fillStyle = d.c; c.fillRect(x, y, 42, 42); c.strokeStyle = shade(d.c, -.3); c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 40, 40); c.fillStyle = shade(d.c, .2); c.fillRect(x + 17, y + 17, 8, 8); }
    else if (d.t === 'plant') { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + 4, y + 18, 18, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#8a5a3f'; c.fillRect(x - 12, y, 24, 20); c.fillStyle = '#6b432e'; c.fillRect(x - 12, y, 24, 5); const sw = Math.sin(t * .002 + x) * 1.5; ['#3f7a4b', '#5a9a5e', '#2f6a42'].forEach((cc, i) => { c.fillStyle = cc; c.beginPath(); c.ellipse(x + (i - 1) * 9 + sw, y - 10 - (i === 1 ? 6 : 0), 7, 15, (i - 1) * .5, 0, TAU); c.fill(); }); }
    else if (d.t === 'lantern') { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + 3, y + 14, 12, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#4c4036'; c.fillRect(x - 2, y - 10, 4, 24); c.fillStyle = night > .2 || true ? '#ffe3a0' : '#e9d2a2'; c.fillRect(x - 9, y - 30, 18, 22); c.strokeStyle = '#7b3d36'; c.lineWidth = 2; c.strokeRect(x - 9, y - 30, 18, 22); c.fillStyle = '#7b3d36'; c.fillRect(x - 11, y - 33, 22, 5); }
    else if (d.t === 'banner') { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 3, y + 3, 40, 60); c.fillStyle = d.c; c.fillRect(x, y, 40, 60); c.fillStyle = '#d6b55c'; c.fillRect(x - 3, y - 3, 46, 5); c.fillStyle = '#f2e6c8'; c.font = 'bold 26px serif'; c.textAlign = 'center'; c.fillText(d.g || '', x + 20, y + 40); }
    else if (d.t === 'wallscroll') { c.fillStyle = '#eadfbd'; c.fillRect(x - 18, y, 36, 50); c.fillStyle = '#6a4a2f'; c.fillRect(x - 21, y - 3, 42, 4); c.fillRect(x - 21, y + 49, 42, 4); c.fillStyle = '#4a3f38'; c.font = 'bold 22px serif'; c.textAlign = 'center'; c.fillText('和', x, y + 33); }
    else if (d.t === 'wallmap') { c.fillStyle = '#d9cfa8'; c.fillRect(x - 40, y, 80, 52); c.strokeStyle = '#6a4a2f'; c.lineWidth = 3; c.strokeRect(x - 40, y, 80, 52); c.fillStyle = '#7fa76f'; c.fillRect(x - 28, y + 10, 30, 20); c.fillStyle = '#6aa3b8'; c.fillRect(x + 6, y + 18, 24, 22); }
    else if (d.t === 'wallswords') { for (let i = 0; i < 3; i++) { c.strokeStyle = '#cfd4d6'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 30 + i * 30, y + 8); c.lineTo(x - 20 + i * 30, y + 52); c.stroke(); c.strokeStyle = '#6a4a2f'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 34 + i * 30, y + 14); c.lineTo(x - 24 + i * 30, y + 14); c.stroke(); } }
    else if (d.t === 'redcross') { c.fillStyle = '#f4efe0'; c.fillRect(x - 24, y, 48, 48); c.fillStyle = '#c0453f'; c.fillRect(x - 6, y + 6, 12, 36); c.fillRect(x - 18, y + 18, 36, 12); }
    else if (d.t === 'crate') { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 3, y + 4, 34, 34); c.fillStyle = '#a07a4a'; c.fillRect(x, y, 34, 34); c.strokeStyle = '#6a4a2c'; c.lineWidth = 3; c.strokeRect(x + 1, y + 1, 32, 32); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y + 34); c.moveTo(x + 34, y); c.lineTo(x, y + 34); c.stroke(); }
    else if (d.t === 'barrel') { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 3, y + 20, 20, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#8a6240'; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.strokeStyle = '#4d3a28'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(x, y, 11, 0, TAU); c.stroke(); c.fillStyle = '#3f2f22'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
    else if (d.t === 'coal') { c.fillStyle = '#2b2a2c'; c.beginPath(); c.ellipse(x, y, 26, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#464648'; for (let i = 0; i < 6; i++) c.fillRect(x - 16 + i * 6, y - 6 + (i % 2) * 5, 5, 5); c.fillStyle = 'rgba(255,120,40,' + (.4 + .3 * Math.sin(t * .01 + x)).toFixed(2) + ')'; c.fillRect(x - 4, y - 2, 5, 4); }
    else if (d.t === 'candle') { c.fillStyle = '#d9c8a0'; c.fillRect(x - 3, y, 6, 20); c.fillStyle = '#ffd36a'; c.beginPath(); c.ellipse(x, y - 4 + Math.sin(t * .015 + x) * .8, 3, 6, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,215,120,.3)'; c.beginPath(); c.arc(x, y - 2, 12, 0, TAU); c.fill(); }
    else if (d.t === 'pillar') { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 5, y + 36, 28, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#9d3b36'; c.fillRect(x - 17, y - 36, 34, 74); c.fillStyle = '#7d2c2c'; c.fillRect(x - 17, y - 36, 8, 74); c.fillStyle = '#d6b55c'; c.fillRect(x - 19, y - 40, 38, 6); c.fillRect(x - 19, y + 34, 38, 6); }
    else if (d.t === 'mat') { c.fillStyle = '#7d9a6a'; c.fillRect(x, y, 130, 60); c.strokeStyle = '#4d6a43'; c.lineWidth = 3; c.strokeRect(x, y, 130, 60); c.beginPath(); c.moveTo(x + 65, y); c.lineTo(x + 65, y + 60); c.stroke(); }
    else if (d.t === 'curtain') { c.strokeStyle = 'rgba(200,225,220,.55)'; c.lineWidth = 6; c.setLineDash([22, 7]); c.beginPath(); c.moveTo(x, d.y); c.lineTo(x, d.y + d.h); c.stroke(); c.setLineDash([]); }
  }
  R.drawDecor = drawDecor;

  /* ---------- mobilier ---------- */
  const WOOD = { desk: ['#a37a54', '#6f5238'], counter: ['#a47a52', '#6d4f37'], table: ['#a4784f', '#68492f'], bench: ['#a58358', '#6a523a'], 'hokage-desk': ['#8a5a3c', '#4e3326'], council: ['#946f4a', '#5d4430'], teacher: ['#a67f55', '#6a4d36'], tea: ['#a8805a', '#6b4e36'] };
  function box(c, x, y, w, h, top, edge, depth) { depth = depth == null ? 7 : depth; c.fillStyle = 'rgba(15,22,18,.24)'; c.fillRect(x + 5, y + 7 + depth * .4, w, h + depth * .4); c.fillStyle = shade(edge, -.1); c.fillRect(x, y + h, w, depth); c.fillStyle = top; c.fillRect(x, y, w, h); c.strokeStyle = edge; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 3, y + 3, w - 6, 3); }
  R.drawFurn = function (c, f, t) {
    const x = f.x - f.w / 2, y = f.y - f.h / 2, w = f.w, h = f.h, ty = f.type, wood = WOOD[ty];
    if (wood) {
      box(c, x, y, w, h, wood[0], wood[1], 8); c.strokeStyle = 'rgba(60,40,25,.18)'; c.lineWidth = 1; for (let i = 8; i < h - 4; i += 9) { c.beginPath(); c.moveTo(x + 4, y + i); c.lineTo(x + w - 4, y + i); c.stroke(); }
      if (ty === 'hokage-desk') { c.fillStyle = '#e9dfc4'; c.fillRect(x + 22, y + 16, 46, 30); c.fillRect(x + 76, y + 20, 38, 26); c.fillStyle = '#b7352f'; c.beginPath(); c.moveTo(x + w - 60, y + 46); c.lineTo(x + w - 40, y + 14); c.lineTo(x + w - 20, y + 46); c.closePath(); c.fill(); c.fillStyle = '#f2ead0'; c.font = 'bold 12px serif'; c.textAlign = 'center'; c.fillText('火', x + w - 40, y + 41); c.fillStyle = '#2f2a28'; c.fillRect(x + w / 2 - 6, y + 52, 12, 10); }
      if (ty === 'desk' || ty === 'teacher') { c.fillStyle = '#e9dfc4'; c.fillRect(x + 8, y + 7, 22, 15); c.fillStyle = '#4a3f38'; c.fillRect(x + w - 24, y + 8, 4, 12); c.fillStyle = '#3a5a7a'; c.fillRect(x + w - 18, y + 8, 12, 14); }
      if (ty === 'counter') { c.fillStyle = '#e0d1a8'; c.fillRect(x + 14, y + 10, 26, 18); c.fillStyle = '#7a5b3d'; for (let i = 0; i < 5; i++) c.fillRect(x + w - 80 + i * 14, y + 14, 8, 8); c.fillStyle = '#d6b55c'; c.fillRect(x + w / 2 - 22, y + h - 18, 44, 6); }
      if (ty === 'table' || ty === 'tea' || ty === 'council') { c.fillStyle = '#ece3cf'; c.beginPath(); c.arc(x + w * .3, y + h * .5, 9, 0, TAU); c.arc(x + w * .65, y + h * .45, 9, 0, TAU); c.fill(); c.strokeStyle = '#7a5b3d'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#c58b4f'; c.beginPath(); c.arc(x + w * .3, y + h * .5, 5, 0, TAU); c.fill(); }
      if (ty === 'council') { c.fillStyle = '#5f4a36'; for (let i = 0; i < 4; i++) { c.fillRect(x - 14, y + 14 + i * 24, 12, 16); c.fillRect(x + w + 2, y + 14 + i * 24, 12, 16); } }
      if (ty === 'bench') { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + 6, y + h - 8, 8, 6); c.fillRect(x + w - 14, y + h - 8, 8, 6); }
    } else if (ty === 'rack' || ty === 'shelf') {
      box(c, x, y, w, h, '#7b6044', '#4d3b2c', 6); for (let i = 1; i < 4; i++) { c.strokeStyle = '#4d3b2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + i * h / 4); c.lineTo(x + w - 6, y + i * h / 4); c.stroke(); }
      if (ty === 'rack') { for (let i = 0; i < 6; i++) { c.strokeStyle = ['#d3d8da', '#b89a6c', '#9aa0a2'][i % 3]; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 12 + i * (w - 24) / 6, y + 6); c.lineTo(x + 16 + i * (w - 24) / 6, y + h - 6); c.stroke(); } }
      else { for (let i = 0; i < 8; i++) { c.fillStyle = ['#c9a45a', '#6f8fa0', '#a05d52', '#8aa56d'][i % 4]; c.fillRect(x + 8 + i * (w - 16) / 8, y + 6 + (i % 3) * 14, (w - 16) / 8 - 3, 11); } }
    } else if (ty === 'bed') {
      box(c, x, y, w, h, '#d9d2b8', '#6d5a46', 7); c.fillStyle = '#7fa0aa'; c.fillRect(x + 7, y + 22, w - 14, h - 29); c.fillStyle = '#f4f0e2'; c.fillRect(x + 8, y + 7, 30, 20); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 12 + i * ((w - 24) / 3), y + 30); c.lineTo(x + 12 + i * ((w - 24) / 3), y + h - 8); c.stroke(); }
    } else if (ty === 'stall') {
      box(c, x, y + 18, w, h - 18, '#a67c50', '#6b4e36', 7); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f0e4c6' : '#c54d48'; c.fillRect(x + i * (w / 6), y - 4, w / 6, 22); } c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y + 18, w, 5);
      const goods = ['#d9a441', '#8fb26a', '#c46a4a', '#6f8fa0']; for (let i = 0; i < 6; i++) { c.fillStyle = goods[i % 4]; c.beginPath(); c.arc(x + 16 + i * 22, y + h * .6, 7, 0, TAU); c.fill(); }
    } else if (ty === 'clothes') {
      box(c, x, y, w, h, '#ad8a6a', '#6d5340', 6); for (let i = 0; i < 4; i++) { c.fillStyle = ['#a94f54', '#526c83', '#d0af79', '#5c765c'][i]; c.beginPath(); c.moveTo(x + 14 + i * 22, y + 12); c.lineTo(x + 26 + i * 22, y + 12); c.lineTo(x + 28 + i * 22, y + h - 14); c.lineTo(x + 12 + i * 22, y + h - 14); c.closePath(); c.fill(); } c.strokeStyle = '#4d3b2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + 9); c.lineTo(x + w - 6, y + 9); c.stroke();
    } else if (ty === 'mirror') { box(c, x, y, w, h, '#bcd0d4', '#7a5a3a', 6); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x + 12, y + h - 10); c.lineTo(x + 34, y + 10); c.lineTo(x + 44, y + 10); c.lineTo(x + 22, y + h - 10); c.fill();
    } else if (ty === 'furnace') {
      box(c, x, y, w, h, '#5e463a', '#33271f', 10); c.fillStyle = '#241a15'; c.fillRect(x + 20, y + 28, w - 40, h - 50); const fl = 10 + Math.sin(t * .012) * 3; c.fillStyle = '#e47736'; c.beginPath(); c.arc(x + w / 2, y + h / 2 + 8, 28, 0, TAU); c.fill(); c.fillStyle = '#ffd28a'; c.beginPath(); c.arc(x + w / 2, y + h / 2 + 8, fl, 0, TAU); c.fill(); c.fillStyle = '#7a6a60'; c.fillRect(x + w / 2 - 10, y - 8, 20, 14);
    } else if (ty === 'anvil') { c.fillStyle = 'rgba(15,22,18,.26)'; c.fillRect(x + 6, y + 10, w, h); c.fillStyle = '#3d454c'; c.fillRect(x + 20, y + 20, w - 40, h - 36); c.fillStyle = '#5a646c'; c.beginPath(); c.moveTo(x + 6, y + 24); c.lineTo(x + w - 6, y + 24); c.lineTo(x + w - 26, y + 44); c.lineTo(x + 26, y + 44); c.closePath(); c.fill(); c.fillStyle = '#2a3036'; c.fillRect(x + 34, y + 44, w - 68, h - 50); if ((t % 900) < 120) { c.fillStyle = '#ffd36a'; for (let i = 0; i < 5; i++) c.fillRect(x + w / 2 + (i - 2) * 9, y + 6 - i * 3, 3, 3); }
    } else if (ty === 'dummy') { c.fillStyle = 'rgba(15,22,18,.26)'; c.beginPath(); c.ellipse(x + w / 2 + 4, y + h - 2, 28, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#7a5a3c'; c.fillRect(x + w / 2 - 4, y + 10, 8, h - 8); c.fillStyle = '#c9a77b'; c.beginPath(); c.arc(x + w / 2, y + 14, 14, 0, TAU); c.fill(); c.fillRect(x + w / 2 - 12, y + 26, 24, 22); c.strokeStyle = '#7a5a3c'; c.lineWidth = 3; c.strokeRect(x + w / 2 - 12, y + 26, 24, 22); c.fillStyle = '#b73c43'; c.beginPath(); c.arc(x + w / 2, y + 14, 4, 0, TAU); c.fill();
    } else if (ty === 'altar') { box(c, x, y, w, h, '#a9936d', '#554a3c', 9); c.fillStyle = '#d3b477'; c.fillRect(x + w / 2 - 14, y + 12, 28, 18); c.fillStyle = '#c9a54a'; c.beginPath(); c.arc(x + w / 2, y + 44, 12, 0, TAU); c.fill(); c.fillStyle = '#6a4a2f'; c.fillRect(x + 12, y + 50, 14, 8); c.fillRect(x + w - 26, y + 50, 14, 8); for (let i = 0; i < 2; i++) { c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(x + 20 + i * (w - 40), y + 14 + Math.sin(t * .01 + i) * .6, 3, 0, TAU); c.fill(); }
    } else if (ty === 'board') { box(c, x, y, w, h, '#a78f64', '#5f5848', 6); c.fillStyle = '#e9e0c8'; for (let i = 0; i < 3; i++) c.fillRect(x + 10 + i * 40, y + 10 + (i % 2) * 6, 30, h - 28 - (i % 2) * 6); c.fillStyle = '#b73c43'; for (let i = 0; i < 3; i++) c.fillRect(x + 22 + i * 40, y + 8, 4, 4);
    } else if (ty === 'weaponwall') { box(c, x, y, w, h, '#65483b', '#3d2c24', 6); for (let i = 0; i < 5; i++) { c.strokeStyle = ['#c5c0aa', '#ba8e62', '#d7d6ca', '#987c5a', '#c5c0aa'][i]; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 16 + i * (w - 32) / 5, y + 12); c.lineTo(x + 24 + i * (w - 32) / 5, y + h - 10); c.stroke(); }
    } else if (ty === 'scrolls' || ty === 'seals') { box(c, x, y, w, h, '#a88a5a', '#60472f', 6); for (let i = 0; i < 5; i++) { c.fillStyle = ['#eee0bd', '#d2b989'][i % 2]; c.fillRect(x + 10 + i * (w - 20) / 5, y + 10, (w - 20) / 5 - 4, h - 20); c.strokeStyle = '#76563d'; c.lineWidth = 1.5; c.strokeRect(x + 10 + i * (w - 20) / 5, y + 10, (w - 20) / 5 - 4, h - 20); if (ty === 'seals') { c.strokeStyle = '#b84a4a'; c.beginPath(); c.arc(x + 10 + i * (w - 20) / 5 + 14, y + h / 2, 5, 0, TAU); c.stroke(); } }
    } else if (ty === 'garden') { c.fillStyle = 'rgba(15,22,18,.2)'; c.fillRect(x + 4, y + 6, w, h); c.fillStyle = '#6b9369'; c.fillRect(x, y, w, h); c.strokeStyle = '#7a6a54'; c.lineWidth = 6; c.strokeRect(x, y, w, h); c.fillStyle = '#9a9a92'; c.beginPath(); c.ellipse(x + w * .3, y + h * .55, 18, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#7fb3c6'; c.beginPath(); c.ellipse(x + w * .3, y + h * .55, 12, 7, 0, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = ['#5d8d58', '#e7a3bd', '#f0d36a'][i % 3]; c.beginPath(); c.arc(x + 62 + i * 15, y + h / 2 + Math.sin(i * 1.7) * 14, 6, 0, TAU); c.fill(); }
    } else if (ty === 'tatami') { c.fillStyle = '#c5ad7c'; c.fillRect(x, y, w, h); c.strokeStyle = '#6b5a3a'; c.lineWidth = 5; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
    } else if (ty === 'terrarium') { box(c, x, y, w, h, '#697d5d', '#3e5745', 6); c.fillStyle = 'rgba(177,211,176,.4)'; c.fillRect(x + 8, y + 8, w - 16, h - 16); for (let i = 0; i < 7; i++) { const px = x + 18 + i * (w - 36) / 7 + Math.sin(t * .003 + i) * 4; c.fillStyle = '#2d4333'; c.beginPath(); c.arc(px, y + h / 2 + (i % 2 ? 9 : -9), 3.6, 0, TAU); c.fill(); }
    } else if (ty === 'pantry') { box(c, x, y, w, h, '#9a7349', '#5c4430', 6); for (let i = 0; i < 5; i++) { c.fillStyle = ['#d9a441', '#c46a4a', '#e0cd9c', '#8aa56d', '#b88a57'][i]; c.beginPath(); c.arc(x + 20 + i * (w - 40) / 4, y + 20 + (i % 2) * 24, 12, 0, TAU); c.fill(); }
    } else if (ty === 'flower') { box(c, x, y, w, h, '#b98599', '#70516a', 6); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e7a3bd', '#f0d36a', '#f4f0e6', '#9aa5e0'][i % 4]; c.beginPath(); c.arc(x + 18 + i * (w - 36) / 5, y + h / 2 + Math.sin(i * 2) * 14, 8, 0, TAU); c.fill(); c.fillStyle = '#4d7a4a'; c.fillRect(x + 17 + i * (w - 36) / 5, y + h / 2 + 6 + Math.sin(i * 2) * 14, 2, 14); }
    } else if (ty === 'kennel') { box(c, x, y, w, h, '#8d7052', '#5f4937', 6); for (let i = 1; i < 4; i++) { c.strokeStyle = '#594436'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + i * w / 4, y + 8); c.lineTo(x + i * w / 4, y + h - 8); c.stroke(); } c.fillStyle = '#d9d4c8'; c.beginPath(); c.arc(x + w * .38, y + h * .55, 9, 0, TAU); c.fill(); c.fillStyle = '#3a3330'; c.fillRect(x + w * .38 - 3, y + h * .55 - 3, 2, 2);
    } else if (ty === 'screens') { c.fillStyle = 'rgba(15,22,18,.2)'; c.fillRect(x + 4, y + 6, w, h); c.fillStyle = '#ddceb0'; c.fillRect(x + 6, y + 4, w - 12, h - 8); c.strokeStyle = '#856f55'; c.lineWidth = 4; c.strokeRect(x + 6, y + 4, w - 12, h - 8); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 6 + i * (w - 12) / 4, y + 4); c.lineTo(x + 6 + i * (w - 12) / 4, y + h - 4); c.stroke(); }
    } else { box(c, x, y, w, h, '#98704c', '#604734', 7); }
    if (f.label) { c.font = '11px system-ui'; c.textAlign = 'center'; const lw = c.measureText(f.label).width + 12; c.fillStyle = 'rgba(32,24,17,.62)'; c.fillRect(x + w / 2 - lw / 2, y + h + 7 + 4, lw, 17); c.fillStyle = '#f3e9d0'; c.fillText(f.label, x + w / 2, y + h + 23); }
  };

  /* ---------- fenêtres, lumière et ambiance des intérieurs (dynamique) ---------- */
  R.drawRoomLive = function (c, plan, kind, placeId, v, S, t) {
    const h = S.world.hour, n = R.nightness(h), b = R.biomeOf(v), wx = S.world.weather;
    const wins = plan.windows || [[125, 12, 100, 54], [875, 12, 100, 54]];
    wins.forEach(([x, y, w, hh]) => {
      c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
      const g = c.createLinearGradient(0, y, 0, y + hh); const sky = [mix(b.sky[0], '#0b1230', n), mix(b.sky[1], '#1b2650', n)];
      if (wx === 'pluie' || wx === 'orage' || wx === 'couvert') { sky[0] = mix(sky[0], '#6a747c', .5 * (1 - n * .6)); sky[1] = mix(sky[1], '#8a949a', .5 * (1 - n * .6)); }
      g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(x, y, w, hh);
      if (n > .5) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 7; i++) c.fillRect(x + 8 + ((i * 37) % (w - 14)), y + 5 + ((i * 17) % 22), 1.5, 1.5); c.fillStyle = '#f2efd6'; c.beginPath(); c.arc(x + w - 24, y + 16, 7, 0, TAU); c.fill(); }
      else if (n < .1 && wx !== 'pluie' && wx !== 'orage') { c.fillStyle = 'rgba(255,248,210,.9)'; c.beginPath(); c.arc(x + 22, y + 15, 7, 0, TAU); c.fill(); }
      c.fillStyle = b.outer === 'water' ? '#4f7b8c' : b.outer === 'desert' ? '#dcc080' : b.outer === 'snow' ? '#e8eff2' : '#4f7a52'; c.fillRect(x, y + hh - 14, w, 14); c.fillStyle = mix(c.fillStyle, '#000000', n * .6); c.fillRect(x, y + hh - 14, w, 14);
      if (wx === 'pluie' || wx === 'orage') { c.strokeStyle = 'rgba(210,225,240,.7)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 14; i++) { const sx = x + ((i * 29 + t * .06) % w), sy = y + ((i * 13 + t * .4) % hh); c.moveTo(sx, sy); c.lineTo(sx - 2, sy + 8); } c.stroke(); }
      if (wx === 'neige') { c.fillStyle = '#fff'; for (let i = 0; i < 14; i++) c.fillRect(x + ((i * 29 + t * .01) % w), y + ((i * 13 + t * .05) % hh), 2, 2); }
      c.restore(); c.strokeStyle = '#6a4a2f'; c.lineWidth = 5; c.strokeRect(x, y, w, hh); c.lineWidth = 3; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + hh); c.moveTo(x, y + hh / 2); c.lineTo(x + w, y + hh / 2); c.stroke();
      c.fillStyle = '#7a5a3a'; c.fillRect(x - 6, y + hh, w + 12, 6);
      // faisceau lumineux au sol
      const a = n > .5 ? .06 : (wx === 'pluie' || wx === 'orage') ? .04 : .11; c.fillStyle = n > .5 ? 'rgba(160,185,255,' + a + ')' : 'rgba(255,240,190,' + a + ')'; c.beginPath(); c.moveTo(x + 6, y + hh + 6); c.lineTo(x + w - 6, y + hh + 6); c.lineTo(x + w + 90, y + hh + 260); c.lineTo(x - 30, y + hh + 260); c.closePath(); c.fill();
    });
    plan.decor && plan.decor.forEach((d) => { if (d.t !== 'rug') drawDecor(c, d, t, n, v); });
  };
  R.drawRoomLight = function (c, plan, S, t) {
    const k = R.tint(S.world.hour), n = k.n; const lights = [];
    (plan.decor || []).forEach((d) => { if (d.t === 'lantern') lights.push({ x: d.x, y: d.y - 18, r: 190 }); else if (d.t === 'candle') lights.push({ x: d.x, y: d.y, r: 110 }); else if (d.t === 'coal') lights.push({ x: d.x, y: d.y, r: 130 }); });
    plan.furniture.forEach((f) => { if (f.type === 'furnace') lights.push({ x: f.x, y: f.y, r: 260 }); if (f.type === 'altar') lights.push({ x: f.x, y: f.y, r: 140 }); });
    const amb = clamp(.1 + n * .42, 0, .55); c.save(); c.fillStyle = 'rgba(14,18,42,' + amb.toFixed(3) + ')'; c.fillRect(0, 0, IW, IH);
    c.globalCompositeOperation = 'screen'; lights.forEach((l) => { const fl = 1 + Math.sin(t * .012 + l.x) * .04; const g = c.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r * fl); g.addColorStop(0, 'rgba(255,205,125,' + (.3 + .35 * n).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }); c.restore();
  };
})();

/* ===================== PARTIE 4 : fonds de combat et lieux sauvages ===================== */
(function () {
  'use strict';
  const A = window.ATLAS; if (!A || !A.W2DArt) return;
  const R = A.W2DArt, TAU = Math.PI * 2, mix = R.mix, shade = R.shade, hash = R.hash, rand = R.rand, CX = R.CX, CY = R.CY, TILE = 32;
  const MAP_W = 4400, MAP_H = 3800;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function ridge(c, w, y0, amp, col, seed, freq, t, drift) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, y0 + amp + 60);
    for (let x = 0; x <= w; x += 12) { const u = x * freq + seed * 7.1 + (t || 0) * (drift || 0); const y = y0 - (Math.sin(u) * .5 + Math.sin(u * 2.3 + seed) * .3 + Math.sin(u * .45 + seed * 2) * .45) * amp; c.lineTo(x, y); }
    c.lineTo(w, y0 + amp + 60); c.closePath(); c.fill();
  }
  function peaks(c, w, y0, amp, col, cap, seed) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, y0 + 40); let x = -20, i = 0;
    const pts = []; while (x < w + 80) { const hh = amp * (.55 + rand(i, 3, seed) * .6); pts.push([x + 40 + rand(i, 5, seed) * 30, y0 - hh, hh]); x += 90 + rand(i, 7, seed) * 60; i++; }
    pts.forEach((p, k) => { c.lineTo(p[0] - 70, y0 + 10); c.lineTo(p[0], p[1]); }); c.lineTo(w + 100, y0 + 40); c.closePath(); c.fill();
    if (cap) { c.fillStyle = cap; pts.forEach((p) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - 22, p[1] + p[2] * .26); c.lineTo(p[0] - 8, p[1] + p[2] * .2); c.lineTo(p[0], p[1] + p[2] * .3); c.lineTo(p[0] + 10, p[1] + p[2] * .2); c.lineTo(p[0] + 24, p[1] + p[2] * .27); c.closePath(); c.fill(); }); }
  }
  /* Fond de scène de combat : suit le village, la saison, l'heure, la météo et le type de lieu. */
  R.drawBackdrop = function (c, w, h, v, where, S, t, plan) {
    const b = R.biomeOf(v), season = R.seasonOf(S), pal = R.palette(v, season), hour = S.world.hour, n = R.nightness(hour), horizon = h * .42;
    const out = { ring: '#bba47f', floor: pal.base[0] };
    if (where === 'interior') {
      const kind = plan && plan.kind || 'home', fs = R.floorSpec(kind, S.loc.place, v);
      c.fillStyle = mix('#5a4a3a', b.wall, .3); c.fillRect(0, 0, w, horizon);
      c.fillStyle = mix(plan && plan.accent || '#a65a4e', '#e9dfc8', .7); c.fillRect(0, 0, w, horizon * .68);
      c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let x = 0; x < w; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, horizon * .68); c.stroke(); }
      c.fillStyle = fs.c1; c.fillRect(0, horizon, w, h - horizon);
      c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.5; for (let y = horizon + 14, i = 0; y < h; y += 14 + i * 3, i++) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      const g = c.createLinearGradient(0, horizon, 0, horizon + 70); g.addColorStop(0, 'rgba(20,10,5,.35)'); g.addColorStop(1, 'rgba(20,10,5,0)'); c.fillStyle = g; c.fillRect(0, horizon, w, 70);
      [w * .18, w * .82].forEach((x) => { c.fillStyle = '#e9dfc8'; c.fillRect(x - 60, horizon * .12, 120, horizon * .44); c.strokeStyle = '#6a4a2f'; c.lineWidth = 6; c.strokeRect(x - 60, horizon * .12, 120, horizon * .44); });
      c.fillStyle = 'rgba(14,18,42,' + (.08 + n * .4).toFixed(2) + ')'; c.fillRect(0, 0, w, h);
      out.ring = 'rgba(240,225,190,.55)'; out.floor = fs.c2; return out;
    }
    const g = c.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, mix(b.sky[0], '#0b1230', n)); g.addColorStop(1, mix(b.sky[1], '#1d2750', n * .85)); c.fillStyle = g; c.fillRect(0, 0, w, horizon + 4);
    const tk = R.tint(hour); if (tk.a > .05 && tk.n < .95) { const gg = c.createLinearGradient(0, horizon * .4, 0, horizon); gg.addColorStop(0, 'rgba(255,150,90,0)'); gg.addColorStop(1, 'rgba(255,150,90,' + (tk.a * .8).toFixed(2) + ')'); c.fillStyle = gg; c.fillRect(0, 0, w, horizon); }
    if (n > .5) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 50; i++) c.fillRect(rand(i, 1, 5) * w, rand(i, 2, 5) * horizon * .8, 1.5, 1.5); c.fillStyle = '#f2efd6'; c.beginPath(); c.arc(w * .8, horizon * .22, 20, 0, TAU); c.fill(); c.fillStyle = 'rgba(15,26,60,.9)'; c.beginPath(); c.arc(w * .8 + 8, horizon * .22 - 4, 18, 0, TAU); c.fill(); }
    else if (n < .3) { const sx = w * (.15 + clamp((hour - 6) / 12, 0, 1) * .7), sy = horizon * (.65 - Math.sin(clamp((hour - 6) / 12, 0, 1) * Math.PI) * .45); c.fillStyle = 'rgba(255,245,200,.95)'; c.beginPath(); c.arc(sx, sy, 24, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,245,200,.25)'; c.beginPath(); c.arc(sx, sy, 44, 0, TAU); c.fill(); }
    const dark = n * .55, cm = (col) => mix(col, '#0b1230', dark);
    // nuages
    c.fillStyle = 'rgba(255,255,255,' + (.55 - n * .4).toFixed(2) + ')'; for (let i = 0; i < 5; i++) { const cx = ((rand(i, 1, 9) * w * 1.4 + t * .006 * (1 + i * .2)) % (w * 1.4)) - w * .2, cy = 30 + rand(i, 2, 9) * horizon * .45; c.beginPath(); c.ellipse(cx, cy, 70, 16, 0, 0, TAU); c.ellipse(cx + 30, cy - 8, 44, 14, 0, 0, TAU); c.ellipse(cx - 34, cy - 4, 40, 12, 0, 0, TAU); c.fill(); }
    // horizon
    if (v === 'suna' || v === 'iwa') { ridge(c, w, horizon - 6, 40, cm(mix(pal.base[0], '#b0804a', .4)), 3, .006); ridge(c, w, horizon + 6, 28, cm(pal.base[1]), 7, .01); if (v === 'iwa') peaks(c, w, horizon + 10, 120, cm('#8b6c4f'), null, 4); }
    else if (v === 'kumo' || v === 'yuki') { peaks(c, w, horizon + 10, 150, cm(v === 'yuki' ? '#9fb4c6' : '#7f8e9a'), cm('#f4f8fa'), 11); peaks(c, w, horizon + 16, 90, cm(v === 'yuki' ? '#c3d2dd' : '#9aa7b0'), cm('#ffffff'), 5); }
    else if (v === 'kiri' || v === 'ame') { c.fillStyle = cm(mix(b.oc[0], '#8aa0a8', .3)); c.fillRect(0, horizon - 4, w, 30); ridge(c, w, horizon - 2, 36, cm('#7f969c'), 5, .008); ridge(c, w, horizon + 4, 24, cm('#6a828a'), 9, .013); c.fillStyle = 'rgba(220,230,232,' + (.35).toFixed(2) + ')'; c.fillRect(0, horizon - 40, w, 70); if (v === 'ame') { [w * .2, w * .5, w * .78].forEach((x, i) => { c.fillStyle = cm('#4c5a62'); c.fillRect(x - 8, horizon - 90 - i * 14, 16, 100 + i * 14); c.fillStyle = cm('#d2634a'); c.beginPath(); c.arc(x, horizon - 92 - i * 14, 4, 0, TAU); c.fill(); }); } }
    else if (v === 'oto') { peaks(c, w, horizon + 12, 110, cm('#3a3444'), null, 21); for (let i = 0; i < 4; i++) { const x = w * (.15 + i * .24); c.fillStyle = cm('#2a2532'); c.fillRect(x - 10, horizon - 70 - (i % 2) * 20, 20, 90); c.fillStyle = 'rgba(190,150,255,' + (.5 + Math.sin(t * .006 + i) * .3).toFixed(2) + ')'; c.fillRect(x - 3, horizon - 62 - (i % 2) * 20, 6, 8); } }
    else if (v === 'taki') { peaks(c, w, horizon + 10, 120, cm('#5a7f66'), null, 13); [w * .3, w * .68].forEach((x) => { c.fillStyle = 'rgba(235,248,252,.8)'; c.fillRect(x - 12, horizon - 88, 24, 96); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,' + (.2 + .15 * Math.sin(t * .006 + i + x)).toFixed(2) + ')'; c.fillRect(x - 9 + i * 6, horizon - 88, 3, 96); } }); }
    else { ridge(c, w, horizon - 8, 60, cm(mix(pal.base[2], '#4f7a52', .4)), 2, .004); ridge(c, w, horizon + 4, 36, cm(pal.base[0]), 8, .009); if (v === 'konoha') { for (let i = 0; i < 9; i++) { const x = w * (.08 + i * .105), bh = 18 + rand(i, 3, 3) * 22; c.fillStyle = cm('#7a4b3c'); c.beginPath(); c.moveTo(x - 24, horizon + 4); c.lineTo(x, horizon - bh); c.lineTo(x + 24, horizon + 4); c.fill(); } } }
    // sol
    const gg = c.createLinearGradient(0, horizon, 0, h); gg.addColorStop(0, cm(b.outer === 'water' ? '#8b8f84' : pal.base[1])); gg.addColorStop(1, cm(shade(pal.base[2], -.18))); c.fillStyle = gg; c.fillRect(0, horizon, w, h - horizon);
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1.5; for (let y = horizon + 12, i = 0; y < h; y += 12 + i * 3, i++) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let i = 0; i < 90; i++) { const x = rand(i, 1, 33) * w, y = horizon + 10 + rand(i, 2, 33) * (h - horizon - 10); c.fillStyle = b.deco === 'snow' ? 'rgba(255,255,255,.6)' : b.deco === 'sand' ? 'rgba(120,85,45,.2)' : b.deco === 'stone' ? 'rgba(40,35,32,.2)' : 'rgba(30,70,40,.2)'; c.fillRect(x, y, 3 + rand(i, 3, 33) * 6, 2); }
    if (where === 'wild') { for (let i = 0; i < 18; i++) { const x = (i + .5) * w / 18, y = horizon + 18 + rand(i, 5, 7) * 30; R.drawProp(c, b.prop === 'cactus' || b.prop === 'rock' || b.prop === 'reed' ? b.prop : 'tree', x, y, 18 + rand(i, 6, 7) * 18, rand(i, 7, 7), R.leafColors(v, season).map((q) => mix(q, '#0b1230', dark))); } }
    out.ring = n > .5 ? 'rgba(210,200,170,.5)' : '#bba47f'; out.floor = mix(shade(pal.base[0], -.06), '#0b1230', n * .6);
    c.fillStyle = 'rgba(14,18,42,' + (n * .32).toFixed(2) + ')'; c.fillRect(0, 0, w, h); return out;
  };

  /* ---------- lieux sauvages ---------- */
  const wildCache = Object.create(null);
  const bez = (p0, p1, p2, p3, u) => { const a = 1 - u; return [a * a * a * p0[0] + 3 * a * a * u * p1[0] + 3 * a * u * u * p2[0] + u * u * u * p3[0], a * a * a * p0[1] + 3 * a * a * u * p1[1] + 3 * a * u * u * p2[1] + u * u * u * p3[1]]; };
  R.wild = function (placeId, v, tags) {
    const key = placeId + '|' + v; if (wildCache[key]) return wildCache[key];
    const seed = hash(key), tg = new Set(tags || []), b = R.biomeOf(v);
    const path = []; const P = [[CX, MAP_H + 40], [CX + 260, CY + 900], [CX - 340, CY + 140], [CX, CY - 400]], Q = [[CX, CY - 400], [CX + 240, CY - 700], [CX - 120, 700], [CX + 60, -40]];
    for (let i = 0; i <= 30; i++) path.push(bez(P[0], P[1], P[2], P[3], i / 30)); for (let i = 1; i <= 24; i++) path.push(bez(Q[0], Q[1], Q[2], Q[3], i / 24));
    const dPath = (x, y) => { let m = 1e9; for (let i = 0; i < path.length; i++) { const d = Math.hypot(path[i][0] - x, path[i][1] - y); if (d < m) m = d; } return m; };
    const stream = []; if (tg.has('eau')) { const S0 = [[-60, CY - 420], [CX * .45, CY - 540], [CX, CY - 380], [CX * 1.5, CY - 520], [MAP_W + 60, CY - 420]]; for (let i = 0; i < S0.length - 1; i++) { for (let k = 0; k < 8; k++) { const u = k / 8; stream.push([S0[i][0] + (S0[i + 1][0] - S0[i][0]) * u, S0[i][1] + (S0[i + 1][1] - S0[i][1]) * u + Math.sin(u * 3 + i) * 20]); } } stream.push([MAP_W + 60, CY - 420]); }
    const dStream = (x, y) => { let m = 1e9; for (let i = 0; i < stream.length; i++) { const d = Math.hypot(stream[i][0] - x, stream[i][1] - y); if (d < m) m = d; } return m; };
    const props = [], blockers = []; const forest = tg.has('foret') || tg.has('bois'), rocky = tg.has('roche') || tg.has('pierre');
    const N = forest ? 430 : rocky ? 460 : 190;
    for (let i = 0; i < N; i++) {
      const x = rand(i, 1, seed) * MAP_W, y = rand(i, 2, seed) * MAP_H; if (dPath(x, y) < 110) continue; if (stream.length && dStream(x, y) < 110) continue;
      let kind = b.prop, s = 14 + rand(i, 3, seed) * 16; const r = rand(i, 4, seed);
      if (rocky && r > .35) { kind = 'rock'; s = 12 + rand(i, 5, seed) * 20; } else if (forest) kind = (b.prop === 'cactus' || b.prop === 'reed' || b.prop === 'rock' || b.prop === 'flower' || b.prop === 'pylon') ? (b.prop === 'reed' ? 'reed' : 'tree') : b.prop; else if (r > .8) kind = 'flower';
      if (v === 'suna' && kind === 'tree') kind = 'cactus'; if (v === 'kumo' || v === 'yuki') { if (kind === 'tree') kind = b.prop; }
      if (tg.has('bois') && r < .1) kind = 'log';
      props.push({ kind, x, y, s, r }); if (kind === 'tree' || kind === 'pine' || kind === 'snowpine' || kind === 'deadtree') blockers.push({ x, y: y + 6, r: 12 }); else if (kind === 'rock') blockers.push({ x, y, r: s * .75 });
    }
    for (let i = 0; i < 160; i++) { const side = i % 4, u = rand(i, 9, seed), x = side === 0 ? u * MAP_W : side === 1 ? u * MAP_W : side === 2 ? 20 + rand(i, 3, seed) * 70 : MAP_W - 20 - rand(i, 3, seed) * 70, y = side === 0 ? 30 + rand(i, 4, seed) * 80 : side === 1 ? MAP_H - 30 - rand(i, 4, seed) * 70 : u * MAP_H; if (dPath(x, y) < 130) continue; const kind = b.prop === 'flower' || b.prop === 'reed' ? 'tree' : b.prop; props.push({ kind, x, y, s: 20 + rand(i, 6, seed) * 16, r: rand(i, 7, seed) }); blockers.push({ x, y: y + 6, r: 14 }); }
    props.sort((a, c2) => a.y - c2.y);
    return (wildCache[key] = { path, stream, props, blockers, tags: tg, seed, dPath });
  };
  R.drawWild = function (c, camX, camY, w, h, v, S, t, placeId, tags, villageName) {
    const wd = R.wild(placeId, v, tags), b = R.biomeOf(v), season = R.seasonOf(S), pal = R.palette(v, season), seed = wd.seed;
    const sx = Math.floor(camX / TILE), ex = Math.ceil((camX + w) / TILE), sy = Math.floor(camY / TILE), ey = Math.ceil((camY + h) / TILE);
    c.fillStyle = pal.base[0]; c.fillRect(0, 0, w, h);
    const wildPal = { base: pal.base.map((q) => mix(q, b.deco === 'grass' ? '#2f4a2e' : '#3a3a3a', .1)) };
    for (let y = sy; y <= ey; y++) for (let x = sx; x <= ex; x++) { const px = x * TILE - camX, py = y * TILE - camY, r = rand(x, y, seed); R.innerTile(c, b, wildPal, px, py, r, x, y); if (b.deco === 'grass' && r > .93) { c.strokeStyle = 'rgba(40,80,40,.5)'; c.lineWidth = 1.5; const sw = Math.sin(t * .003 + x) * 2; c.beginPath(); c.moveTo(px + 8, py + 26); c.lineTo(px + 8 + sw, py + 12); c.moveTo(px + 14, py + 27); c.lineTo(px + 16 + sw, py + 9); c.stroke(); } }
    const tg = wd.tags;
    if (tg.has('roche') || tg.has('pierre')) { c.fillStyle = 'rgba(70,60,52,.55)'; c.fillRect(-camX, -camY, MAP_W, 200); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#7a6d60' : '#8c7f70'; c.beginPath(); const x = i * 120 - camX, y = -camY; c.moveTo(x, y + 210); c.lineTo(x + 40, y + 90 + (i % 3) * 25); c.lineTo(x + 90, y + 210); c.fill(); } }
    // sentier
    c.lineCap = 'round'; c.lineJoin = 'round'; const tr = (a) => [a[0] - camX, a[1] - camY];
    const stroke = (pts, wd2, col) => { c.strokeStyle = col; c.lineWidth = wd2; c.beginPath(); pts.forEach((p, i) => { const q = tr(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); };
    stroke(wd.path, 86, shade(pal.road, -.1)); stroke(wd.path, 70, pal.road); c.setLineDash([14, 26]); stroke(wd.path, 4, shade(pal.road, -.2)); c.setLineDash([]);
    if (wd.stream.length) { stroke(wd.stream, 150, '#6f9aa8'); stroke(wd.stream, 120, '#8db6c1'); c.setLineDash([18, 34]); c.lineDashOffset = -t * .03; stroke(wd.stream, 3, 'rgba(235,248,250,.6)'); c.setLineDash([]); c.lineDashOffset = 0; const bx = CX - camX, by = CY - 390 - camY; c.fillStyle = '#8a6a4a'; c.fillRect(bx - 56, by - 96, 112, 192); c.strokeStyle = '#5a4430'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(bx - 56, by - 96 + i * 16); c.lineTo(bx + 56, by - 96 + i * 16); c.stroke(); } c.fillStyle = '#5a4430'; c.fillRect(bx - 60, by - 96, 6, 192); c.fillRect(bx + 54, by - 96, 6, 192); }
    if (tg.has('foule')) { const cx = CX + 220 - camX, cy = CY + 520 - camY; c.fillStyle = '#7a5a3a'; c.fillRect(cx, cy, 90, 46); c.strokeStyle = '#4a3622'; c.lineWidth = 3; c.strokeRect(cx, cy, 90, 46); c.fillStyle = '#e6d9b5'; c.beginPath(); c.moveTo(cx - 6, cy); c.lineTo(cx + 45, cy - 34); c.lineTo(cx + 96, cy); c.closePath(); c.fill(); c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(cx + 14, cy + 50, 12, 0, TAU); c.arc(cx + 76, cy + 50, 12, 0, TAU); c.fill(); const fx = cx - 90, fy = cy + 30; c.fillStyle = '#4a3a30'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(fx + Math.cos(i * 1.05) * 14, fy + Math.sin(i * 1.05) * 8, 5, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,150,60,' + (.7 + .3 * Math.sin(t * .02)).toFixed(2) + ')'; c.beginPath(); c.ellipse(fx, fy, 8, 11 + Math.sin(t * .02) * 2, 0, 0, TAU); c.fill(); }
    const leaf = R.leafColors(v, season), vx0 = camX - 80, vx1 = camX + w + 80, vy0 = camY - 100, vy1 = camY + h + 80;
    for (let i = 0; i < wd.props.length; i++) { const p = wd.props[i]; if (p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue; if (p.kind === 'log') { const x = p.x - camX, y = p.y - camY; c.fillStyle = '#6a4a2f'; c.fillRect(x - 24, y - 7, 48, 14); c.fillStyle = '#c9a46a'; c.beginPath(); c.ellipse(x + 24, y, 4, 7, 0, 0, TAU); c.fill(); } else R.drawProp(c, p.kind, p.x - camX, p.y - camY, p.s, p.r, leaf); }
    if (tg.has('insectes')) { const n = R.nightness(S.world.hour); c.fillStyle = n > .4 ? 'rgba(220,255,140,.9)' : 'rgba(40,40,30,.65)'; for (let i = 0; i < 40; i++) { const x = (rand(i, 1, 41) * w + Math.sin(t * .0012 * (1 + i % 3) + i) * 40 + w) % w, y = (rand(i, 2, 41) * h + Math.cos(t * .0015 + i) * 30 + h) % h; c.beginPath(); c.arc(x, y, n > .4 ? 2.2 : 1.2, 0, TAU); c.fill(); if (n > .4) { c.fillStyle = 'rgba(220,255,140,.18)'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,255,140,.9)'; } } }
    if (tg.has('brume')) { for (let i = 0; i < 6; i++) { const gx = ((rand(i, 7, 51) * w * 1.6 + t * .01 * (1 + i * .2)) % (w * 1.6)) - w * .3, gy = rand(i, 8, 51) * h; const g = c.createRadialGradient(gx, gy, 10, gx, gy, 260); g.addColorStop(0, 'rgba(225,235,238,.4)'); g.addColorStop(1, 'rgba(225,235,238,0)'); c.fillStyle = g; c.fillRect(gx - 270, gy - 270, 540, 540); } }
    // panneau de retour vers le village
    const sxp = CX - camX + 130, syp = MAP_H - 330 - camY; c.fillStyle = 'rgba(20,30,25,.25)'; c.beginPath(); c.ellipse(sxp + 4, syp + 8, 16, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#6a4a2f'; c.fillRect(sxp - 3, syp - 44, 6, 52); c.fillStyle = '#c9a46a'; c.beginPath(); c.moveTo(sxp - 52, syp - 54); c.lineTo(sxp + 36, syp - 54); c.lineTo(sxp + 52, syp - 42); c.lineTo(sxp + 36, syp - 30); c.lineTo(sxp - 52, syp - 30); c.closePath(); c.fill(); c.strokeStyle = '#6a4a2f'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#3a2e22'; c.font = 'bold 12px system-ui'; c.textAlign = 'center'; c.fillText('→ ' + (villageName || 'Village'), sxp - 4, syp - 38);
  };
  R.wildSign = (S) => ({ x: CX + 130, y: MAP_H - 290 });
})();
