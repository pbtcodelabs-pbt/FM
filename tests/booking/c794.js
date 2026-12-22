const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = [
  { product_id: 1, name: 'آلو', serial_no: 1, variants: [{ variant_id: 11, label: 'بوری', stock: 50, purchase: 100, retail: 120, wholesale: 120, chalans: [{ chalanNo: 1, qty: 30, origQty: 40, rate: 100, ts: 1001 }, { chalanNo: 2, qty: 20, origQty: 20, rate: 105, ts: 1002 }], nextChalanNo: 3 }] },
  { product_id: 2, name: 'بوٹی', serial_no: 2, variants: [{ variant_id: 21, label: 'ڈبہ', stock: 10, purchase: 50, retail: 60, wholesale: 60, chalans: [{ chalanNo: 1, qty: 10, origQty: 10, rate: 50, ts: 2001 }], nextChalanNo: 2 }] },
  { product_id: 3, name: 'پیاز', serial_no: 3, variants: [{ variant_id: 31, label: 'بوری', stock: 1, purchase: 80, retail: 90, wholesale: 90, chalans: [{ chalanNo: 1, qty: 1, origQty: 5, rate: 80, ts: 3001 }], nextChalanNo: 2 }] },
];
fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0) }, nextProductId: { integerValue: '4' }, nextVariantId: { integerValue: '32' } }, updateTime: '2026-12-20T00:00:00.000001Z' });
const live = () => { const d = fs.store.get('stockLive'); if(!d) return null; const f = d.fields.s.mapValue.fields; const o = {}; Object.keys(f).forEach(k => o[k] = fs.num(f[k])); return { on: d.fields.on.booleanValue, s: o, pk: (d.fields.pk.arrayValue.values || []).length }; };
async function phone(b, role, name){
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 } });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3500);
  await p.evaluate(async ([role, name]) => {
    AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 };
    AppState.currentRole = role; AppState.currentUser = { name };
    productsSyncBase = null; productsData = [];
    await fetchProductsFromCloud(true);
  }, [role, name]);
  return p;
}
const st = (p, vid) => p.evaluate(vid => { const v = findVariantByVariantId(vid); return v ? Math.round(v.stock * 100) / 100 : null; }, vid);
const chs = (p, vid) => p.evaluate(vid => { const v = findVariantByVariantId(vid); return (v.chalans || []).map(c => c.chalanNo + ':' + c.qty).join(' '); }, vid);
const settle = async (...ps) => { for(let i = 0; i < 3; i++){ for(const p of ps){ await p.evaluate(async () => { await fmStk638.flush(true); await fmStk638.pull(); }); } } };
const rec = p => p.evaluate(() => { const l = JSON.parse(localStorage.getItem('fmRec621_lines') || '[]'); return l.filter(x => /STOCK≠CHALAN|سٹاک 0 مگر|مگر چالانوں/.test(x)).length; });
const pair = async (p, vid) => p.evaluate(vid => { const v = findVariantByVariantId(vid); return Math.round(v.stock * 100) / 100 + '/' + Math.round((v.chalans || []).reduce((a, c) => a + (Number(c.qty) || 0), 0) * 100) / 100; }, vid);
(async () => {
  const b = await chromium.launch();
  const A = await phone(b, 'admin', 'صدام'), B = await phone(b, 'salesman', 'منشی');
  const crashes = []; await A.exposeFunction('__cr', m => crashes.push(m));
  await A.evaluate(() => { window.PBTHelp = window.PBTHelp || {}; PBTHelp.crash = function(e){ window.__cr(String(e && e.message)); }; });
  await A.evaluate(() => fmStk638.seed()); await settle(A, B);
  // 1) منشی کا چالان سرور تک پہنچ گیا، مگر صدام کے فون نے سرور کا سٹاک ابھی نہیں پڑھا — صرف پروڈکٹس
  await B.evaluate(async () => { addPurchaseChalan(findVariantByVariantId(31), 60, 80, 'منشی', {}); persistAllData(); await fmStk638.flush(true); await pushProductsToCloud(); });
  await A.evaluate(async () => { await fetchProductsFromCloud(true); });
  const p1 = await pair(A, 31);
  ok(p1 === '61/61' || p1 === '1/1', 'صدام: پروڈکٹس پہلے آئے (سرور کا سٹاک پرانا) → سٹاک اور چالان ہمیشہ برابر (FM#639: سرور پر آنے تک نیا چالان 0) ' + p1);
  await A.waitForTimeout(2500); const p1b = await pair(A, 31);
  ok(p1b === '61/61', '1.5 سیکنڈ بعد سرور سے پڑھائی کے بعد بھی ' + p1b + ' (دگنا نہیں)');
  // 2) منشی کی سٹاک والی بات ابھی سرور تک نہیں گئی (نیٹ کٹا) مگر پروڈکٹس پہنچ گئے
  await B.route('**/documents:commit**', r => r.abort());
  await B.evaluate(async () => { addPurchaseChalan(findVariantByVariantId(21), 60, 50, 'منشی', {}); persistAllData(); try{ await fmStk638.flush(true); }catch(e){} await pushProductsToCloud(); });
  await A.evaluate(async () => { await fetchProductsFromCloud(true); await fmStk638.pull(); });
  { const p2 = await pair(A, 21); ok(p2 === '70/70' || p2 === '10/10', 'منشی کا سٹاک سرور پر ابھی نہیں → صدام پر سٹاک اور چالان برابر ' + p2); }
  await B.unroute('**/documents:commit**'); await settle(B, A); await A.evaluate(async () => { await fetchProductsFromCloud(true); });
  ok(await pair(A, 21) === '70/70' && await pair(B, 21) === '70/70', 'نیٹ آنے کے بعد دونوں 70/70: ' + await pair(A, 21) + ' ' + await pair(B, 21));
  ok(await pair(A, 11) === '50/50' && await pair(B, 31) === '61/61', 'باقی سبزیاں ٹھیک');
  // 3) صدام کا بل اسی نئے چالان سے
  await A.evaluate(async () => { deductVariantStock(findVariantByVariantId(31), 5); persistAllData(); await fmStk638.flush(true); });
  await settle(A, B); await B.evaluate(async () => { await fetchProductsFromCloud(true); });
  ok(await pair(A, 31) === '56/56' && await pair(B, 31) === '56/56', 'بل کے بعد دونوں 56/56: ' + await pair(A, 31) + ' ' + await pair(B, 31));
  ok(crashes.filter(m => /STOCK≠CHALAN/.test(m)).length === 0, 'کوئی STOCK≠CHALAN کریش رپورٹ نہیں: ' + JSON.stringify(crashes));
  console.log('errors', A.errs.slice(0, 3), B.errs.slice(0, 3));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
