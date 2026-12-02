const { chromium } = require('playwright');
const url = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [nm, vp] of [['bureau', { width: 1360, height: 840 }], ['mobile', { width: 390, height: 800 }]]) {
    const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(nm + ' pageerror ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || /Content Security/i.test(m.text())) errs.push(nm + ' console ' + m.text()); });
    await p.goto(url);
    await p.waitForSelector('text=Nouvelle aventure en monde ouvert');
    const f = await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 20px Caladea'); }); if (!f) errs.push(nm + ' police');
    // 10 villages : créer, jouer 25 actions au hasard
    const vil = ['kiri','konoha','suna','oto','iwa','kumo','ame','kusa','taki','yuki'];
    let acts = 0;
    for (const v of vil) {
      await p.goto(url); await p.waitForSelector('.seals button');
      await p.click('.seals button >> nth=' + vil.indexOf(v));
      await p.fill('[data-k=name]', 'Test' + v);
      await p.click('text=Commencer l’aventure'); await p.waitForSelector('.choices .ch');
      for (let i = 0; i < 25; i++) {
        const n = await p.locator('.choices .ch').count(); if (!n) break;
        const pick = Math.floor(Math.random() * n);
        await p.locator('.choices .ch').nth(pick).click(); acts++;
        await p.waitForTimeout(15);
        if (await p.locator('.modal').count()) { await p.keyboard.press('Escape'); if (await p.locator('.modal').count()) await p.locator('.modal button').first().click(); }
      }
      // texte libre
      await p.fill('.free input', 'je vais au marché'); await p.keyboard.press('Enter'); await p.waitForTimeout(80);
      const bad = await p.evaluate(() => /undefined|NaN|\[object|null/.test(document.querySelector('.log').innerText)); if (bad) errs.push(nm + ' texte suspect ' + v);
    }
    // sauvegarde / reprise
    await p.goto(url); const has = await p.locator('text=Continuer').count(); console.log(nm, 'campagnes sauvegardées:', has); if (has < 10) errs.push(nm + ' campagnes ' + has);
    await p.click('text=Continuer >> nth=0'); await p.waitForSelector('.choices .ch');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (ov) errs.push(nm + ' débordement');
    console.log(nm, 'actions', acts);
    await ctx.close();
  }
  console.log('ERREURS', errs.length ? errs.slice(0, 10) : 'aucune'); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
