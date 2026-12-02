/* Atlas GM FR — Compression des sauvegardes (LZW par blocs, 15 bits par caractère).
   Une campagne de 700 habitants pèse près d'un mégaoctet : sans compression, le stockage du navigateur
   (≈ 5 Mo) n'en garderait que quelques-unes. Format : préfixe « §Z1§ » puis des blocs séparés par U+FFFF.
   Chaque bloc : codes LZW (0–32767) écrits tels quels comme caractères (jamais de demi-paire de substitution). */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});
  const PRE = '§Z1§', SEP = '￿', CH = 30000;

  function encBlock(u, a, b) {
    const dict = new Map(), out = []; let next = 256, w = -1;
    for (let i = a; i < b; i++) {
      const c = u[i];
      if (w < 0) { w = c; continue; }
      const k = w * 256 + c, v = dict.get(k);
      if (v !== undefined) w = v; else { out.push(w); dict.set(k, next++); w = c; }
    }
    if (w >= 0) out.push(w);
    let s = ''; for (let i = 0; i < out.length; i += 8000) s += String.fromCharCode.apply(null, out.slice(i, i + 8000));
    return s;
  }
  function decBlock(s, dst, pos) {
    const pre = new Int32Array(32768), suf = new Uint8Array(32768), fst = new Uint8Array(32768), len = new Int32Array(32768);
    for (let i = 0; i < 256; i++) { fst[i] = i; len[i] = 1; }
    let next = 256, prev = -1;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      if (prev >= 0) {
        if (c > next || next >= 32768) throw new Error('lz');
        const f = c < next ? fst[c] : fst[prev];
        pre[next] = prev; suf[next] = f; fst[next] = fst[prev]; len[next] = len[prev] + 1; next++;
      }
      if (c >= next) throw new Error('lz');
      let n = len[c], p = pos + n - 1, x = c;
      while (x >= 256) { dst[p--] = suf[x]; x = pre[x]; }
      dst[p] = x; pos += n; prev = c;
    }
    return pos;
  }
  function pack(str) {
    const u = new TextEncoder().encode(str), parts = [];
    for (let a = 0; a < u.length; a += CH) parts.push(encBlock(u, a, Math.min(u.length, a + CH)));
    return PRE + parts.join(SEP);
  }
  function isPacked(s) { return typeof s === 'string' && s.indexOf(PRE) === 0; }
  function unpack(s) {
    if (!isPacked(s)) return s;
    const blocks = s.slice(PRE.length).split(SEP), dst = new Uint8Array(blocks.length * CH + 16); let pos = 0;
    blocks.forEach((b) => { pos = decBlock(b, dst, pos); });
    return new TextDecoder().decode(dst.subarray(0, pos));
  }
  A.LZ = { pack, unpack, isPacked };
})();
