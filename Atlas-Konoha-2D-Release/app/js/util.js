/* Atlas GM FR — utilitaires : hasard, gabarits, français typographique */
(function () {
  'use strict';
  const G = typeof window !== 'undefined' ? window : globalThis;
  const A = (G.ATLAS = G.ATLAS || {});

  /* ---------- Hasard (graine optionnelle pour les tests) ---------- */
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  A.rng = Math.random;
  A.seed = (s) => { A.rng = s == null ? Math.random : mulberry(s); };
  A.rand = (n) => Math.floor(A.rng() * n);
  A.int = (a, b) => a + A.rand(b - a + 1);
  A.pick = (arr) => (arr && arr.length ? arr[A.rand(arr.length)] : undefined);
  A.chance = (p) => A.rng() < p;
  A.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  A.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = A.rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  A.uid = (p) => (p || 'id') + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  A.clone = (o) => JSON.parse(JSON.stringify(o));
  A.deaccent = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ōŌ]/g, 'o').replace(/[ûÛ]/g, 'u').toLowerCase();
  A.cap1 = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  A.dice = (n, f) => { let t = 0; for (let i = 0; i < n; i++) t += 1 + A.rand(f); return t; };

  /* ---------- Banques de texte pondérées (l'« Auteur ») ---------- */
  A.banks = {};
  A.missing = new Set();
  A.profile = { weights: {}, len: 'courte' }; // entraînement de l'Auteur (👍 / 👎)
  A.used = [];            // fragments utilisés pour le dernier texte
  const recent = {};      // anti-répétition par banque
  A.bank = (name, arr) => { A.banks[name] = (A.banks[name] || []).concat(arr); };
  A.resetRecent = () => { for (const k in recent) delete recent[k]; };

  A.draw = function (key, ctx, depth) {
    const bank = A.banks[key];
    if (!bank || !bank.length) { A.missing.add(key); return ''; }
    const rec = (recent[key] = recent[key] || []);
    let total = 0; const ws = [];
    for (let i = 0; i < bank.length; i++) {
      const e = bank[i];
      let w = typeof e === 'string' ? 1 : (e.w || 1);
      if (typeof e !== 'string' && e.if && !e.if(ctx || {})) w = 0;
      if (w) {
        const pw = A.profile.weights[key + '#' + i];
        if (pw) w *= pw;
        if (rec.indexOf(i) >= 0) w *= 0.12;
      }
      ws.push(w); total += w;
    }
    if (total <= 0) { // tout est filtré : on prend n'importe quoi de non conditionnel
      const idx = bank.findIndex((e) => typeof e === 'string' || !e.if);
      if (idx < 0) return '';
      ws.length = 0; bank.forEach((_, i) => ws.push(i === idx ? 1 : 0)); total = 1;
    }
    let r = A.rng() * total, idx = 0;
    for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) { idx = i; break; } }
    rec.push(idx); if (rec.length > Math.min(10, Math.ceil(bank.length / 2))) rec.shift();
    A.used.push(key + '#' + idx);
    const e = bank[idx];
    return A.expand(typeof e === 'string' ? e : e.t, ctx, (depth || 0) + 1);
  };

  function get(ctx, path) {
    let v = ctx;
    for (const k of path.split('.')) { if (v == null) return ''; v = v[k]; }
    return typeof v === 'function' ? v(ctx) : v;
  }

  A.expand = function (str, ctx, depth) {
    depth = depth || 0; if (depth > 9 || !str) return str || '';
    let s = str;
    for (let pass = 0; pass < 4; pass++) {
      const before = s;
      s = s.replace(/#([a-zA-Z0-9_.àâäéèêëîïôöùûüç]+?)(\.cap)?#/g, (m, k, cap) => { const v = A.draw(k, ctx, depth); return cap ? A.cap1(v) : v; });
      while (/\{[^{}]*\}/.test(s)) s = s.replace(/\{([^{}]*)\}/g, (m, g) => { const o = g.split('|'); return o[A.rand(o.length)]; });
      s = s.replace(/<([a-zA-Z_][\w.]*)>/g, (m, k) => { const v = get(ctx || {}, k); return v == null ? '' : String(v); });
      if (s === before || !/[#{<]/.test(s)) break;
    }
    return s;
  };

  /* ---------- Français typographique ---------- */
  const V = 'aeiouàâäéèêëîïôöùûüœæAEIOUÀÂÄÉÈÊËÎÏÔÖÙÛÜŒÆāēīōūĀĒĪŌŪ';
  const HM = '(?:homme|hommes|heure|heures|hiver|histoire|histoires|hôpital|hôte|herbe|herbes|huile|horizon|humain|humaine|humains|humeur|habitude|habitudes|hésitation|harmonie|honneur|hôtel|habitant|habitants|héritage|héritier|héritière|hypocrite|habit|habits)\\b';
  const reEl = new RegExp('(^|[^\\wÀ-ÿ’\'])(de|le|la|que|ne|se|je|De|Le|La|Que|Ne|Se|Je)\\s+(?=([' + V + ']|' + HM + '))', 'g');
  A.fr = function (t) {
    if (!t) return '';
    let s = String(t);
    s = s.replace(/(^|[^\p{L}])de les (?=\p{Lu})/gu, '$1des ').replace(/(^|[^\p{L}])de le (?=\p{Lu})/gu, '$1du ').replace(/(^|[^\p{L}])à les (?=\p{Lu})/gu, '$1aux ').replace(/(^|[^\p{L}])à le (?=\p{Lu})/gu, '$1au ')
      .replace(/(^|[^\p{L}])De le (?=\p{Lu})/gu, '$1Du ').replace(/(^|[^\p{L}])De les (?=\p{Lu})/gu, '$1Des ').replace(/(^|[^\p{L}])À le (?=\p{Lu})/gu, '$1Au ').replace(/(^|[^\p{L}])À les (?=\p{Lu})/gu, '$1Aux ');
    s = s.replace(reEl, (m, pre, w) => {
      const lw = w.toLowerCase();
      const map = { de: 'd', le: 'l', la: 'l', que: 'qu', ne: 'n', se: 's', je: 'j' };
      const out = map[lw]; return pre + (w[0] === w[0].toUpperCase() ? out.toUpperCase() : out) + "’";
    });
    s = s.replace(/\bsi il/g, "s’il").replace(/\bSi il/g, "S’il");
    s = s.replace(/'/g, '’').replace(/\.\.\./g, '…');
    s = s.replace(/[ \t]+/g, ' ').replace(/ +([,.])/g, '$1');
    s = s.replace(/\s*([?!;])(?=\s|$|["»”)])/g, ' $1').replace(/\s*:(?=\s)/g, ' :');
    s = s.replace(/«\s*/g, '« ').replace(/\s*»/g, ' »');
    s = s.replace(/(^(?:«\u00a0)?|\n\s*(?:«\u00a0)?|[.!?…]["»]?\s+(?:«\u00a0)?|: «\u00a0)([a-zàâéèêëîïôûùçœ])/g, (m, p, c) => p + c.toUpperCase());
    return s.trim();
  };

  /** Génère un texte : expansion + typographie. */
  A.say = (tpl, ctx) => A.fr(A.expand(tpl, ctx));
  /** Tire dans une banque puis typographie. */
  A.tell = (key, ctx) => A.fr(A.draw(key, ctx));

  /* Échappe le HTML puis applique *italique* et **gras** */
  A.html = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  };

  /* Contexte grammatical d'un personnage */
  A.gram = function (p) {
    const f = p && p.sex === 'f';
    return { il: f ? 'elle' : 'il', Il: f ? 'Elle' : 'Il', e: f ? 'e' : '', lui: f ? 'elle' : 'lui', gars: f ? 'fille' : 'garçon', jeune: f ? 'jeune fille' : 'jeune homme', gamin: f ? 'gamine' : 'gamin', le: f ? 'la' : 'le', Le: f ? 'La' : 'Le', son: 'son', celui: f ? 'celle' : 'celui', eux: f ? 'elle' : 'lui', ne: f ? 'née' : 'né', seul: f ? 'seule' : 'seul', ce: f ? 'cette' : 'ce', fils: f ? 'fille' : 'fils', frere: f ? 'sœur' : 'frère', pere: f ? 'mère' : 'père', maitre: f ? 'maîtresse' : 'maître', heros: f ? 'héroïne' : 'héros' };
  };
})();
