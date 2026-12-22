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
(async () => {
  const b = await chromium.launch();
  const A = await phone(b, 'admin', 'صدام'), B = await phone(b, 'salesman', 'ملازم');
  ok(await st(A, 11) === 50 && await st(B, 11) === 50, 'دونوں فون پر شروع میں آلو 50');

  // --- چالو ---
  const n = await A.evaluate(() => fmStk638.seed());
  let L = live();
  ok(L && L.on && L.s.v11 === 50 && L.s.v21 === 10 && L.s.v31 === 1 && L.s.v11c1001 === 30, 'چالو: سرور پر بنیاد بنی (' + n + ' خانے) ' + JSON.stringify(L && L.s));
  await B.evaluate(() => fmStk638.pull());
  ok(await B.evaluate(() => fmStk638.report().on), 'ملازم کا فون بھی چالو دیکھتا ہے');

  // --- ایک ساتھ بکری ---
  await Promise.all([A.evaluate(() => { deductVariantStock(findVariantByVariantId(11), 3, { 1: 3 }); persistAllData(); }), B.evaluate(() => { deductVariantStock(findVariantByVariantId(11), 2, { 2: 2 }); persistAllData(); })]);
  await settle(A, B);
  L = live();
  ok(L.s.v11 === 45 && L.s.v11c1001 === 27 && L.s.v11c1002 === 18, 'ایک ساتھ بکری (3 + 2): سرور 45، چالان 27 / 18 → ' + L.s.v11 + ' ' + L.s.v11c1001 + ' ' + L.s.v11c1002);
  ok(await st(A, 11) === 45 && await st(B, 11) === 45, 'دونوں فون 45 دکھاتے ہیں: ' + await st(A, 11) + ' / ' + await st(B, 11));

  // --- پرانا ملاپ (products ڈبہ) سٹاک نہیں بگاڑتا ---
  await A.evaluate(() => pushProductsToCloud()); await B.evaluate(() => pushProductsToCloud());
  await A.evaluate(() => fetchProductsFromCloud(true)); await B.evaluate(() => fetchProductsFromCloud(true));
  await A.evaluate(() => fetchProductsFromCloud(true)); await settle(A, B);
  ok(await st(A, 11) === 45 && await st(B, 11) === 45 && live().s.v11 === 45, 'products ڈبے کے کئی ملاپ کے بعد بھی 45 (دوگنا نہیں)');
  ok(await chs(B, 11) === '1:27 2:18', 'ملازم کے فون پر چالان بھی درست: ' + await chs(B, 11));

  // --- نیٹ کے بغیر بکری ---
  await B.ctx.setOffline(true);
  await B.evaluate(() => { deductVariantStock(findVariantByVariantId(11), 4, { 1: 4 }); persistAllData(); });
  await A.evaluate(() => { deductVariantStock(findVariantByVariantId(11), 1, { 1: 1 }); persistAllData(); });
  await settle(A);
  ok(live().s.v11 === 44 && await st(B, 11) === 41, 'نیٹ کے بغیر: سرور 44 (صرف A)، ملازم کا فون 41 (اپنی تبدیلی سمیت) → ' + live().s.v11 + ' / ' + await st(B, 11));
  ok(await B.evaluate(() => fmStk638.report().q) === 1, 'ملازم کے فون پر 1 تبدیلی قطار میں');
  await B.ctx.setOffline(false); await settle(A, B);
  ok(live().s.v11 === 40 && await st(A, 11) === 40 && await st(B, 11) === 40, 'نیٹ آیا: سرور 40، دونوں فون 40 → ' + live().s.v11);

  // --- جواب گم (نیٹ ٹوٹا مگر سرور پر لکھا گیا): دوبارہ بھیجنے پر دوگنا نہیں ---
  fs.flags.loseCommitResponse = 1;
  await A.evaluate(() => { deductVariantStock(findVariantByVariantId(21), 2, { 1: 2 }); persistAllData(); });
  await A.waitForTimeout(1500); await settle(A, B); await A.waitForTimeout(500); await settle(A, B);
  ok(live().s.v21 === 8 && await st(A, 21) === 8 && await st(B, 21) === 8, 'جواب گم ہونے کے بعد بھی بوٹی 8 (دو بار نہیں کٹی) → ' + live().s.v21 + ' / ' + await st(A, 21));

  // --- نیا چالان (خریداری) ---
  await B.evaluate(() => { addPurchaseChalan(findVariantByVariantId(21), 12, 55, 'منشی اندراج', {}); persistAllData(); pushProductsToCloud(); });
  await settle(B, A); await A.evaluate(() => fetchProductsFromCloud(true)); await settle(A);
  ok(live().s.v21 === 20 && await st(A, 21) === 20, 'نیا چالان +12: سرور اور صدام کا فون 20 → ' + live().s.v21 + ' / ' + await st(A, 21));
  ok((await chs(A, 21)).split(' ').length === 2 && (await chs(A, 21)).endsWith(':12'), 'صدام کے فون پر نیا چالان پہنچا: ' + await chs(A, 21));

  // --- ایپ کی خود درستی (الماری / ریسٹور) سرور کا سٹاک نہیں بدلتی ---
  await A.evaluate(() => { window.fmVaultHealTest = function fmVaultHealTest(){ findVariantByVariantId(11).stock = 999; persistAllData(); }; fmVaultHealTest(); });
  await settle(A);
  ok(await st(A, 11) === 40 && live().s.v11 === 40, 'الماری / heal نے 999 کیا تو واپس 40 (سرور نہیں بدلا)');

  // --- آخری مال دو فونوں سے ایک ساتھ: منفی نہیں رہتا ---
  await Promise.all([A.evaluate(() => { deductVariantStock(findVariantByVariantId(31), 1, { 1: 1 }); persistAllData(); }), B.evaluate(() => { deductVariantStock(findVariantByVariantId(31), 1, { 1: 1 }); persistAllData(); })]);
  await settle(A, B); await A.waitForTimeout(300); await settle(A, B);
  ok(live().s.v31 === 0 && await st(A, 31) === 0 && await st(B, 31) === 0, 'آخری پیاز دو فون سے: سرور −1 → ایڈمن نے 0 کیا → ' + live().s.v31);

  // --- ہاتھ سے سٹاک بدلا (سٹاک ایڈجسٹمنٹ) ---
  await A.evaluate(() => { updateVariantField(1, 11, 'stock', '46'); persistAllData(); });
  await settle(A, B);
  ok(live().s.v11 === 46 && await st(B, 11) === 46, 'سٹاک ایڈجسٹمنٹ 40 → 46: سرور اور ملازم 46 → ' + live().s.v11 + ' / ' + await st(B, 11));
  ok(await A.evaluate(() => fmStk638.report().chBad.length) === 0, 'صدام کے فون پر چالانوں کا جوڑ سٹاک کے برابر');

  // --- نئی سبزی (اسی فون پر بنی) ---
  await A.evaluate(() => { productsData.push({ product_id: 9, name: 'ٹماٹر', serial_no: 9, variants: [{ variant_id: 91, label: 'پیٹی', stock: 7, purchase: 10, retail: 12, wholesale: 12, chalans: [], nextChalanNo: 1 }] }); persistAllData(); pushProductsToCloud(); });
  await settle(A, B); await B.evaluate(() => fetchProductsFromCloud(true)); await settle(B);
  ok(live().s.v91 === 7 && await st(B, 91) === 7, 'نئی سبزی ٹماٹر 7: سرور اور ملازم کا فون → ' + live().s.v91 + ' / ' + await st(B, 91));

  // --- واپسی ---
  await B.evaluate(() => { restoreVariantStock(findVariantByVariantId(11), 2, { 1: 2 }); persistAllData(); });
  await settle(A, B);
  ok(live().s.v11 === 48 && await st(A, 11) === 48, 'واپسی +2: 48 → ' + live().s.v11);

  // --- بند ---
  await A.evaluate(() => fmStk638.off()); await B.evaluate(() => fmStk638.pull());
  ok(live().on === false && !(await B.evaluate(() => fmStk638.report().on)), 'بند: سب فون پرانے طریقے پر');
  const pd = JSON.parse(fs.store.get('products').fields.json.stringValue); const v11 = pd[0].variants[0].stock;
  ok(v11 === 48, 'بند کے وقت products ڈبے میں بھی 48 (پرانا طریقہ وہیں سے چلے گا) → ' + v11);
  await B.evaluate(() => { deductVariantStock(findVariantByVariantId(11), 1, null); persistAllData(); });
  ok(await st(B, 11) === 47 && await B.evaluate(() => fmStk638.report().q) === 0, 'بند حالت میں بکری پرانے طریقے سے (قطار خالی)');

  const lg = fs.store.get([...fs.store.keys()].find(k => k.startsWith('stkLog_'))); ok(lg && lg.fields.L.arrayValue.values.length >= 8, 'کھیپوں کی لائنیں stkLog میں: ' + (lg && lg.fields.L.arrayValue.values.length));
  console.log('commits', fs.flags.commits, 'preconditionFails', fs.flags.failedPre);
  console.log('errors A:', A.errs.slice(0, 5), 'B:', B.errs.slice(0, 5));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
