const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [nm, vp] of [['d', { width: 1360, height: 900 }], ['m', { width: 390, height: 800 }]]) {
    const p = await (await b.newContext({ viewport: vp, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', (e) => errs.push(nm + ' ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(nm + ' ' + m.text()); });
    await p.goto('file:///home/claude/atlas-fr/app/index.html');
    await p.click('.seals button[aria-label*="Konohagakure"]');
    await p.fill('[data-k=name]', 'Haruka');
    await p.click('button:has-text("Commencer l’aventure")');
    await p.waitForSelector('.choices .ch');
    for (let i = 0; i < 30; i++) { const L = await p.$$('.choices .ch'); if (!L.length) break; await L[Math.floor(Math.random() * L.length)].click().catch(() => {}); await p.waitForTimeout(25); }
    if (nm === 'm') await p.click('.menu-btn').catch(() => {});
    const open = async (name) => { for (const t of await p.$$('.tabs button')) if ((await t.textContent()) === name) { await t.click(); return; } };
    await open('Registre');
    const txt = await p.textContent('.pane'); console.log(nm, txt.length, txt.slice(0, 500).replace(/\s+/g, ' '));
    if (/undefined|NaN|\[object|#/.test(txt)) console.log('BAD TOKENS', txt.match(/.{20}(undefined|NaN|\[object|#).{20}/g));
    await p.screenshot({ path: 'u9_reg_' + nm + '.png' });
    await p.selectOption('.pane select', 'oto'); await p.waitForTimeout(100);
    console.log(nm, 'oto', (await p.textContent('.pane')).slice(0, 250).replace(/\s+/g, ' '));
    const sum = await p.$$('.pane details summary'); if (sum.length > 2) await sum[sum.length - 1].click();
    await p.screenshot({ path: 'u9_reg2_' + nm + '.png', fullPage: false });
  }
  console.log('ERRS', errs); await b.close();
})();
