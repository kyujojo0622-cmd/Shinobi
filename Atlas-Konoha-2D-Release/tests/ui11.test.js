const { chromium } = require('playwright');
const url = 'file:///home/claude/w/dist/Atlas-FR/JOUER.html';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [nm, vp] of [['bureau', { width: 1360, height: 840 }], ['mobile', { width: 390, height: 800 }]]) {
    const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(nm + ' pageerror ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(nm + ' console ' + m.text().slice(0, 150)); });
    await p.goto(url); await p.waitForSelector('.seals button');
    await p.click('.seals button >> nth=1'); await p.fill('[data-k=name]', 'Test');
    await p.click('text=Commencer l’aventure'); await p.waitForSelector('.choices .ch');
    const free = await p.locator('.free input').count(); if (free) errs.push(nm + ' barre libre encore là');
    // positions : menu à gauche, log au milieu, panneau à droite
    const bx = await p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width)]; }; return { acts: r('.acts'), log: r('.log'), side: r('.side') }; });
    console.log(nm, JSON.stringify(bx));
    if (nm === 'bureau' && !(bx.acts[0] < bx.log[0] && bx.log[0] < bx.side[0])) errs.push('ordre colonnes');
    const labels = await p.locator('.choices .ch .l').allInnerTexts(); console.log(nm, labels.join(' | '));
    // onglets
    for (const t of ['Social', 'Objectifs', 'Fiche', 'Relations']) {
      const btn = p.locator('[role=tab]', { hasText: t }).first(); if (!(await btn.count())) { errs.push(nm + ' onglet ' + t + ' absent'); continue; }
      await btn.click({ force: true }).catch(() => {}); await p.waitForTimeout(40);
    }
    // dossier Personnes puis retour
    const soc = p.locator('.choices .ch', { hasText: 'Personnes présentes' }); if (await soc.count()) { await soc.first().click(); await p.waitForTimeout(40); const l2 = await p.locator('.choices .ch .l').allInnerTexts(); console.log(nm, 'dossier:', l2.join(' | ')); await p.locator('.choices .ch', { hasText: 'Retour' }).first().click(); }
    // spam d'actions
    for (let i = 0; i < 40; i++) { const n = await p.locator('.choices .ch:not(.off)').count(); if (!n) break; await p.locator('.choices .ch:not(.off)').nth(Math.floor(Math.random() * n)).click(); await p.waitForTimeout(10); if (await p.locator('.modal').count()) { await p.keyboard.press('Escape'); } }
    const bad = await p.evaluate(() => /undefined|NaN|\[object/.test(document.querySelector('.log').innerText)); if (bad) errs.push(nm + ' texte suspect');
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (ov) errs.push(nm + ' débordement');
    await p.screenshot({ path: '/tmp/shot_' + nm + '.png' });
    await ctx.close();
  }
  console.log('ERREURS', errs.length ? errs : 'aucune'); await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
