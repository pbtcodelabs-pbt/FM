const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = [{ product_id: 1, name: 'آلو', serial_no: 1, variants: [{ variant_id: 11, label: 'بوری', stock: 100, purchase: 1, retail: 2, wholesale: 2, chalans: [{ chalanNo: 1, qty: 100, origQty: 100, rate: 1, ts: 1 }], nextChalanNo: 2 }] }];
const now = new Date().toISOString();
const ord = (id, cust, q, emp) => ({ id, createdAt: new Date(Date.now() - id * 1000).toISOString(), employeeName: emp || 'منشی', customer_id: id * 10, customerName: cust, items: [{ variant_id: 11, name: 'آلو', qty: q }], status: 'pending', isDraft: false, itemsTs: Date.now() - 5000 });
const O0 = [ord(1, 'احمد', 5), ord(2, 'بلال', 7), ord(3, 'چوہدری', 3)];
fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0) }, nextProductId: { integerValue: '2' }, nextVariantId: { integerValue: '12' } }, updateTime: 'u0' });
fs.store.set('advanceOrders', { fields: { json: { stringValue: JSON.stringify(O0) }, nextAdvOrderId: { integerValue: '4' }, deletedIds: { stringValue: '[]' } }, updateTime: 'a0' });
async function phone(b, role, name){
  const ctx = await b.newContext(); await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(async ([role, name]) => { localStorage.setItem('fmStk638_auto', 'go638'); localStorage.setItem('fmAo639_auto', 'go639');
    AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name };
    productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); advOrdersSyncBase = null; advanceOrdersData = []; advDeletedIds = []; await fetchAdvanceOrdersFromCloud(true); }, [role, name]);
  return p;
}
const ids = p => p.evaluate(() => advanceOrdersData.map(o => o.id + ':' + o.customerName + ':' + (o.items || []).map(i => i.qty).join('+') + ':' + o.status).sort().join(' | '));
const rsv = p => p.evaluate(() => findVariantByVariantId(11).reserved);
const sync = async (...ps) => { for(let k = 0; k < 2; k++) for(const p of ps){ await p.evaluate(async () => { await pushAdvanceOrdersToCloud(); await fetchAdvanceOrdersFromCloud(true); }); } };
const srv = () => [...fs.store.keys()].filter(k => /^ao_\d+$/.test(k)).map(k => { const d = fs.store.get(k).fields; const o = JSON.parse(d.j.stringValue || 'null'); return k + (d.del.booleanValue ? ':DEL' : ':' + (o && o.customerName)); }).sort().join(' ');
(async () => {
  const b = await chromium.launch();
  const A = await phone(b, 'admin', 'صدام'), B = await phone(b, 'munshi', 'منشی');
  ok((await ids(A)).split('|').length === 3 && (await ids(B)).split('|').length === 3, 'پرانے طریقے میں دونوں پر 3 آرڈر');
  const n = await A.evaluate(() => fmAo639.seed('t')); console.log('seed', JSON.stringify(n), JSON.stringify(await B.evaluate(() => fmAo639.report())));
  await B.waitForTimeout(3200);
  console.log('LIVE', JSON.stringify(fs.store.get('aoLive')).slice(0,300));
  console.log('B', JSON.stringify(await B.evaluate(async () => { const w = !!(window._fetchAdvanceOrdersRaw.__ao639); const r = await fetchAdvanceOrdersFromCloud(true); return { w, r, on: fmAo639.report().on, auth: _isOwnerAuth(AppState.settings.fbAuth), onl: navigator.onLine }; })));
  console.log('DBG', n, JSON.stringify(await B.evaluate(() => fmAo639.report())).slice(0,300));
  ok(n === 3 && srv() === 'ao_1:احمد ao_2:بلال ao_3:چوہدری' && await B.evaluate(() => fmAo639.report().on), 'چالو: 3 آرڈر الگ خانوں میں، منشی کا فون بھی چالو → ' + srv());
  ok(await rsv(A) === 15 && await rsv(B) === 15, 'بکنگ (reserved) دونوں پر 15: ' + await rsv(A) + '/' + await rsv(B));

  // منشی نیا آرڈر، ایڈمن نیٹ کے بغیر اسی نمبر پر نیا آرڈر — ٹکراؤ
  await A.ctx.setOffline(true);
  await B.evaluate(() => { const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: 'منشی', customer_id: 401, customerName: 'دانش', items: [{ variant_id: 11, name: 'آلو', qty: 4 }], status: 'pending', isDraft: false }); pushAdvanceOrdersToCloud(); });
  await A.evaluate(() => { const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: 'صدام', customer_id: 402, customerName: 'عرفان', items: [{ variant_id: 11, name: 'آلو', qty: 6 }], status: 'pending', isDraft: false }); pushAdvanceOrdersToCloud(); });
  await B.waitForTimeout(800); await A.ctx.setOffline(false); await sync(A, B, A, B);
  const ia = await ids(A), ib = await ids(B);
  ok(ia === ib && /دانش/.test(ia) && /عرفان/.test(ia) && ia.split('|').length === 5, 'ایک ہی نمبر پر دو نئے آرڈر: دونوں بچ گئے، دونوں فون پر 5 → ' + ia);
  ok(await rsv(A) === 25 && await rsv(B) === 25, 'بکنگ 25 دونوں پر');

  // ایک ساتھ: ایڈمن آرڈر 2 کا بل (مکمل)، منشی آرڈر 2 میں مقدار بدلے
  await Promise.all([
    A.evaluate(() => { const o = advanceOrdersData.find(x => x.id === 2); o.status = 'fulfilled'; o.fulfilledAt = new Date().toISOString(); o.fulfilledInvoiceId = 77; pushAdvanceOrdersToCloud(); }),
    B.evaluate(() => { const o = advanceOrdersData.find(x => x.id === 2); o.items[0].qty = 9; pushAdvanceOrdersToCloud(); })
  ]);
  await sync(A, B, A, B);
  const o2a = await A.evaluate(() => JSON.stringify(advanceOrdersData.find(x => x.id === 2))), o2b = await B.evaluate(() => JSON.stringify(advanceOrdersData.find(x => x.id === 2)));
  ok(o2a === o2b && JSON.parse(o2a).status === 'fulfilled' && JSON.parse(o2a).items[0].qty === 9, 'ایک ساتھ بل + مقدار: «مکمل» رہا اور منشی کی نئی مقدار 9 — دونوں فون ایک جیسے');

  // منشی آرڈر 3 حذف کرے، ایڈمن (پرانی کاپی) اسی میں ترمیم کرے — واپس زندہ نہیں
  await B.evaluate(() => { advanceOrdersData = advanceOrdersData.filter(o => o.id !== 3); _advRememberDeleted(3); pushAdvanceOrdersToCloud(); });
  await B.waitForTimeout(600);
  await A.evaluate(() => { const o = advanceOrdersData.find(x => x.id === 3); if(o){ o.note = 'ترمیم'; } pushAdvanceOrdersToCloud(); });
  await sync(A, B, A, B);
  console.log('DBG3', await ids(A), '##', await ids(B), '##', srv(), JSON.stringify(await B.evaluate(() => ({ d: advDeletedIds, lg: (fmAo639.report().log||[]).slice(-6) }))).slice(0,600));
  ok(!/چوہدری/.test(await ids(A)) && !/چوہدری/.test(await ids(B)) && /ao_3:DEL/.test(srv()), 'حذف شدہ آرڈر پرانی ترمیم سے واپس زندہ نہیں ہوا');

  // بہت سے آرڈر (پرانا 1MB ڈبہ ہوتا تو رک جاتا)
  await B.evaluate(() => { for(let i = 0; i < 300; i++){ const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: 'منشی', customer_id: 1000 + i, customerName: 'گاہک ' + i + ' ' + 'ل'.repeat(400), items: Array.from({ length: 30 }, (_, k) => ({ variant_id: 11, name: 'آلو ' + k, qty: 0.01 })), status: 'pending', isDraft: false }); } pushAdvanceOrdersToCloud(); });
  await sync(B, A, B, A);
  const ca = await A.evaluate(() => advanceOrdersData.length), cb = await B.evaluate(() => advanceOrdersData.length);
  ok(ca === cb && ca === 304, '300 بڑے آرڈر (پرانے 1MB ڈبے سے بڑے) سب ایڈمن تک: ' + ca + '/' + cb);
  ok(Math.abs(await rsv(A) - await rsv(B)) < 0.01, 'بکنگ دونوں پر برابر: ' + await rsv(A));

  // بند → پرانا ڈبہ آئینہ
  await A.evaluate(() => fmAo639.off());
  const mj = JSON.parse(fs.store.get('advanceOrders').fields.json.stringValue);
  ok(!(await A.evaluate(() => fmAo639.report().on)) && mj.length >= 4, 'بند: پرانے ڈبے میں آئینہ (' + mj.length + ' آرڈر)، پرانا طریقہ وہیں سے');
  console.log('queries', fs.flags.queries, 'commits', fs.flags.commits, 'pre-fail', fs.flags.failedPre);
  console.log('errors', A.errs.slice(0, 4), B.errs.slice(0, 4));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
