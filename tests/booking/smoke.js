const { chromium } = require('playwright');
const fs = require('./mockfs.js');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 } });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(5000);
  console.log(await p.evaluate(() => ({ ver: APP_BUILD_VERSION, has: !!window.fmStk638,
    w: ['addPurchaseChalan','deductVariantStock','restoreVariantStock','_chApplyQty','updateVariantField','saveNewProduct','saveChalanSplit','zeroAllStock','fmMasterResetAll','mergeProductsThreeWay','saveProductsLight','reconcileVariantChalans','ensureVariantChalans','_bkFreshen590','openDevSecretPanel'].map(n => n + ':' + (window[n] && window[n].__stk638 ? 'Y' : 'N')).join(' '),
    n: (productsData||[]).length, role: AppState.currentRole })));
  console.log('errors:', errs.slice(0, 8));
  await b.close();
})();
