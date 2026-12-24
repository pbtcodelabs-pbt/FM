const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const P0 = [1,2,3,4,5].map(i => ({ product_id: i, name: 'چیز' + i, serial_no: i, variants: [{ variant_id: i * 10 + 1, label: 'x', stock: 500, purchase: 10, retail: 12, wholesale: 12, chalans: [{ chalanNo: 1, qty: 500, origQty: 500, rate: 10, ts: 9000 + i }], nextChalanNo: 2 }] }));
fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0) }, nextProductId: { integerValue: '6' }, nextVariantId: { integerValue: '60' } }, updateTime: '2026-12-20T00:00:00.000001Z' });
async function phone(b, role, name){
  const ctx = await b.newContext();
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3500);
  await p.evaluate(async ([role, name]) => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name }; productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); }, [role, name]);
  return p;
}
(async () => {
  const b = await chromium.launch();
  const ph = [await phone(b, 'admin', 'A'), await phone(b, 'salesman', 'B'), await phone(b, 'munshi', 'C')];
  await ph[0].evaluate(() => fmStk638.seed()); for(const p of ph) await p.evaluate(() => fmStk638.pull());
  let expected = { 11: 500, 21: 500, 31: 500, 41: 500, 51: 500 };
  const ops = 240;
  const jobs = ph.map((p, pi) => (async () => {
    for(let i = 0; i < ops / 3; i++){
      const vid = [11, 21, 31, 41, 51][Math.floor(Math.random() * 5)];
      const r = Math.random(); let d;
      if(pi === 1 && i === 20) await p.ctx.setOffline(true);
      if(pi === 1 && i === 50) await p.ctx.setOffline(false);
      if(r < 0.6){ d = -(1 + Math.floor(Math.random() * 3)); await p.evaluate(([vid, q]) => { deductVariantStock(findVariantByVariantId(vid), q, null); persistAllData(); }, [vid, -d]); }
      else if(r < 0.8){ d = 5; await p.evaluate(([vid]) => { addPurchaseChalan(findVariantByVariantId(vid), 5, 10, 'منشی اندراج', {}); persistAllData(); }, [vid]); }
      else if(r < 0.9){ d = 1; await p.evaluate(([vid]) => { restoreVariantStock(findVariantByVariantId(vid), 1, null); persistAllData(); }, [vid]); }
      else { d = 0; await p.evaluate(() => { pushProductsToCloud(); fetchProductsFromCloud(true); }); }
      expected[vid] += d;
      await p.waitForTimeout(Math.random() * 60);
    }
  })());
  await Promise.all(jobs);
  for(let k = 0; k < 4; k++){ for(const p of ph){ await p.evaluate(async () => { await fmStk638.flush(true); await fmStk638.pull(); }); } await ph[0].waitForTimeout(300); }
  const s = fs.store.get('stockLive').fields.s.mapValue.fields;
  let allOk = true;
  for(const vid of Object.keys(expected)){
    const sv = fs.num(s['v' + vid]); const vals = []; for(const p of ph) vals.push(await p.evaluate(v => findVariantByVariantId(v).stock, Number(vid)));
    const chSum = Object.keys(s).filter(k => k.startsWith('v' + vid + 'c')).reduce((a, k) => a + fs.num(s[k]), 0);
    const good = Math.abs(sv - expected[vid]) < 0.01 && vals.every(x => Math.abs(x - sv) < 0.01) && Math.abs(chSum - sv) < 0.01;
    if(!good) allOk = false;
    console.log((good ? '✅' : '❌') + ' v' + vid + ' متوقع ' + expected[vid] + ' سرور ' + sv + ' چالان جوڑ ' + Math.round(chSum * 100) / 100 + ' فون ' + vals.join('/'));
  }
  const q = []; for(const p of ph) q.push(await p.evaluate(() => fmStk638.report().q));
  console.log(allOk ? '✅ سب برابر' : '❌ فرق', 'قطاریں', q.join('/'), 'commits', fs.flags.commits, 'شرط ناکام (دوبارہ کوشش)', fs.flags.failedPre);
  console.log('errors', ph.map(p => p.errs.slice(0, 3)));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
