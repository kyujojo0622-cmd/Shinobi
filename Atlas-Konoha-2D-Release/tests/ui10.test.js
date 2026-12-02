const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [nm, vp] of [['d', { width: 1360, height: 900 }], ['m', { width: 390, height: 800 }]]) {
    const p = await (await b.newContext({ viewport: vp, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', (e) => errs.push(nm + ' ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(nm + ' ' + m.text()); });
    await p.goto('file:///home/claude/atlas-fr/app/index.html');
    await p.click('.seals button[aria-label*="Konohagakure"]');
    await p.fill('[data-k=name]', 'Sora');
    await p.click('[data-k="c-uchiha"]');
    await p.click('button:has-text("Commencer l’aventure")');
    await p.waitForSelector('.choices .ch');
    if (nm === 'm') await p.click('.menu-btn').catch(() => {});
    const open = async (name) => { for (const t of await p.$$('.tabs button')) if ((await t.textContent()) === name) { await t.click(); return; } };
    await open('Progression');
    const txt = await p.textContent('.pane'); console.log(nm, txt.length, txt.slice(0, 600).replace(/\s+/g, ' '));
    if (/undefined|NaN|\[object|#/.test(txt)) console.log('BAD TOKENS', txt.match(/.{20}(undefined|NaN|\[object|#).{20}/g));
    const head = await p.$('.pane .li .t'); if (head) await head.click();
    await p.waitForTimeout(100);
    console.log(nm, 'open', (await p.textContent('.pane')).slice(0, 900).replace(/\s+/g, ' '));
    await p.screenshot({ path: 'u10_prg_' + nm + '.png' });
    if (nm === 'd') { // hub item + menu
      const hub = await p.$$eval('.choices .ch .l', (x) => x.map((e) => e.textContent)); console.log('hub', hub.join(' | '));
      const pr = await p.$('.choices .ch:has-text("Progression")'); if (pr) { await pr.click(); await p.waitForTimeout(100); console.log('menu', (await p.$$eval('.choices .ch .l', (x) => x.map((e) => e.textContent))).join(' | ')); await p.screenshot({ path: 'u10_menu_' + nm + '.png' }); }
    }
  }
  console.log('ERRS', errs); await b.close();
})();
