const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const bk = JSON.parse(require('fs').readFileSync('/tmp/claude-0/s/930406283322/scratchpad/bk808/a.json', 'utf8'));
fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(bk.products) }, nextProductId: { integerValue: String(bk.nextProductId) }, nextVariantId: { integerValue: String(bk.nextVariantId) } }, updateTime: '2026-12-20T00:00:00.000001Z' });
async function phone(b, role, name, skipFix){
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 } });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  await ctx.addInitScript(([s]) => { localStorage.setItem('fmStk638_auto', 'go638'); if(s) localStorage.setItem('fmStk640_fix808', 'x'); }, [skipFix]);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  await p.evaluate(async ([role, name]) => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name };
    productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); }, [role, name]);
  return p;
}
const live = k => { const d = fs.store.get('stockLive'); const f = d.fields.s.mapValue.fields; return f[k] ? fs.num(f[k]) : null; };
const st = (p, vid) => p.evaluate(vid => { const v = findVariantByVariantId(vid); return Math.round(v.stock * 100) / 100 + '/' + Math.round((v.chalans || []).reduce((a, c) => a + (Number(c.qty) || 0), 0) * 100) / 100; }, vid);
const tot = p => p.evaluate(() => { let n = 0, s = 0; productsData.forEach(p => (p.variants || []).forEach(v => { if(v.stock > 0){ n++; s += v.stock; } })); return n + ' چیزیں، کل ' + Math.round(s * 100) / 100; });
(async () => {
  const b = await chromium.launch();
  const A = await phone(b, 'admin', 'صدام', true), B = await phone(b, 'salesman', 'منشی', true);
  await A.evaluate(() => fmStk638.seed());
  await B.evaluate(async () => { await fmStk638.pull(); });
  ok(await st(A, 70) === '40/40' && live('v70') === 40, 'شروع (رات کا حال): پالک 40، ' + await tot(A));
  // ایک چیز پر منشی نے نیا چالان ڈال دیا (صبح) — وہ نہیں چھیڑنی
  await B.evaluate(async () => { addPurchaseChalan(findVariantByVariantId(31), 25, 15, 'منشی', {}); persistAllData(); await fmStk638.flush(true); await pushProductsToCloud(); });
  // صدام کا فون نئے ورژن پر کھلا
  const A2 = await phone(b, 'admin', 'صدام', false); await A2.evaluate(() => fmStk638.pull());
  await A2.waitForTimeout(45000);
  const fx = await A2.evaluate(() => localStorage.getItem('fmStk640_fix808'));
  ok(!!fx, 'درستی ایک بار چلی: ' + fx);
  ok(live('v70') === 0 && live('v31') === 75 && live('v43') === 2 && live('v216') === 0, 'سرور: پالک 0، میتھی (نیا چالان والی) نہیں چھیڑی 75، ٹنڈا 2، شاپر 0');
  await B.evaluate(async () => { await fmStk638.pull(); await fetchProductsFromCloud(true); });
  ok(await st(A2, 70) === '0/0' && await st(B, 70) === '0/0' && await st(B, 43) === '2/2' && await st(B, 31) === '75/75', 'دونوں فون: پالک 0/0، ٹنڈا 2/2، میتھی 75/75');
  ok(await tot(B) === await tot(A2), 'دونوں فون پر بچا سٹاک: ' + await tot(B));
  // دوسرا ایڈمن فون / دوبارہ کھولنا — دوبارہ نہیں
  const before = JSON.stringify(fs.store.get('stockLive').fields.s);
  const A3 = await phone(b, 'admin', 'صدام', false); await A3.evaluate(() => fmStk638.pull()); await A3.waitForTimeout(45000);
  ok(JSON.stringify(fs.store.get('stockLive').fields.s) === before, 'دوسری بار کھلنے پر کچھ نہیں بدلا (منفی نہیں): ' + await A3.evaluate(() => localStorage.getItem('fmStk640_fix808')));
  ok(Object.values(fs.store.get('stockLive').fields.s.mapValue.fields).every(x => fs.num(x) >= 0), 'سرور پر کوئی منفی نہیں');
  console.log('errors', A2.errs.slice(0, 3), B.errs.slice(0, 3), A3.errs.slice(0, 3));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
