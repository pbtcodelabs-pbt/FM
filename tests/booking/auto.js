const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = [{ product_id: 1, name: 'بوٹی', serial_no: 1, variants: [{ variant_id: 11, label: 'ڈبہ', stock: 25, purchase: 1, retail: 2, wholesale: 2, chalans: [{ chalanNo: 1, qty: 25, origQty: 25, rate: 1, ts: 1 }], nextChalanNo: 2 }] }];
fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0) }, nextProductId: { integerValue: '2' }, nextVariantId: { integerValue: '12' } }, updateTime: 'u0' });
async function phone(b, role){
  const ctx = await b.newContext(); await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(async (role) => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name: role }; productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); }, role);
  p.ctx = ctx; return p;
}
(async () => {
  const b = await chromium.launch();
  const B = await phone(b, 'salesman'); await B.waitForTimeout(30000);
  ok(!fs.store.get('stockLive'), 'ملازم کا فون خود چالو نہیں کرتا');
  const A = await phone(b, 'admin'); await A.waitForTimeout(30000);
  const L = fs.store.get('stockLive');
  ok(L && L.fields.on.booleanValue && L.fields.auto.stringValue === 'go638' && fs.num(L.fields.s.mapValue.fields.v11) === 25, 'صدام کا فون کھلتے ہی خود چالو، بوٹی 25 سرور پر');
  await B.evaluate(() => fmStk638.pull()); ok(await B.evaluate(() => fmStk638.report().on), 'ملازم کا فون بھی چالو');
  await A.evaluate(() => fmStk638.off()); const A2 = await phone(b, 'admin'); await A2.waitForTimeout(30000);
  ok(fs.store.get('stockLive').fields.on.booleanValue === false, 'ہاتھ سے بند کیا تو دوبارہ کھولنے پر خود چالو نہیں ہوا');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
