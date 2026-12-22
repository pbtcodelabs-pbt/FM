const { chromium } = require("playwright");
const fs = require("./mockfs.js");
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
async function fresh(b, role, name, auto){
  const ctx = await b.newContext(); await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.ctx = ctx;
  await ctx.addInitScript(([role, name, auto]) => { localStorage.setItem('fmStk638_auto', 'go638'); if(!auto) localStorage.setItem('fmAo639_auto', 'go639'); }, [role, name, auto]);
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(async ([role, name]) => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name };
    productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); advOrdersSyncBase = null; advanceOrdersData = []; advDeletedIds = []; await fetchAdvanceOrdersFromCloud(true); }, [role, name]);
  return p;
}
(async () => {
  const b = await chromium.launch();
  const B = await fresh(b, 'munshi', 'منشی', true), A = await fresh(b, 'admin', 'صدام', true);
  await B.waitForTimeout(31000);
  const L = fs.store.get('aoLive');
  ok(L && L.fields.on.booleanValue && L.fields.auto.stringValue === 'go639' && /ao_1/.test(srv()), 'خود چالو: صدام کا فون 25 سیکنڈ بعد خود چالو (go639) → ' + srv());
  ok(L && L.fields.by.stringValue === (await A.evaluate(() => localStorage.getItem('fmRec621_dev') || localStorage.getItem('fmStk638_dev') || 'X')), 'چالو صرف ایڈمن فون نے کیا');
  await B.evaluate(() => fetchAdvanceOrdersFromCloud(true)); await B.waitForTimeout(3500); await B.evaluate(() => fetchAdvanceOrdersFromCloud(true));
  ok(await B.evaluate(() => fmAo639.report().on), 'منشی کا فون خود چالو حالت میں');
  // پرانے ورژن والا فون (FM#638) پرانے ڈبے میں نیا آرڈر + ایک حذف + ایک ترمیم
  const old = JSON.parse(fs.store.get('advanceOrders').fields.json.stringValue);
  const o2 = old.find(o => o.id === 2); o2.items[0].qty = 11; const nl = old.filter(o => o.id !== 1); nl.unshift(ord(9, 'پرانا فون', 2)); nl[0].createdAt = new Date().toISOString();
  fs.store.set('advanceOrders', { fields: { json: { stringValue: JSON.stringify(nl) }, nextAdvOrderId: { integerValue: '10' }, deletedIds: { stringValue: '[1]' }, updatedAt: { integerValue: String(Date.now()) } }, updateTime: 'old1' });
  await A.evaluate(async () => { await fmAo639.push(); });
  await A.evaluate(async () => { await fmAo639.mirrorNow(); });
  await A.waitForTimeout(1500); await sync(A, B, A, B);
  const ia = await ids(A), ib = await ids(B);
  ok(ia === ib && /9:پرانا فون/.test(ia) && !/1:احمد/.test(ia) && /2:بلال:11/.test(ia), 'پرانے ورژن والے فون کا نیا آرڈر، حذف اور ترمیم بھی نئے نظام میں → ' + ia);
  // دوبارہ کھولنا: ریکارڈ قائم
  await B.reload(); await B.waitForTimeout(2500);
  await B.evaluate(async () => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = 'munshi'; AppState.currentUser = { name: 'منشی' }; await fetchAdvanceOrdersFromCloud(true); });
  ok(await ids(B) === ia && await B.evaluate(() => fmAo639.report().on), 'منشی کا فون دوبارہ کھولنے پر بھی وہی آرڈر، چالو');
  // 3 فون، بے ترتیب کام
  const C = await fresh(b, 'munshi', 'دوسرا منشی', false); await C.waitForTimeout(3500); await C.evaluate(() => fetchAdvanceOrdersFromCloud(true));
  const P = [A, B, C];
  for(let r = 0; r < 60; r++){
    const p = P[r % 3];
    await p.evaluate(seed => { const R = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; const k = R();
      const live = advanceOrdersData.filter(o => o.status === 'pending');
      if(k < 0.4 || !live.length){ const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: AppState.currentUser.name, customer_id: 5000 + Math.floor(R() * 1e6), customerName: 'ر' + id, items: [{ variant_id: 11, name: 'آلو', qty: 1 }], status: 'pending', isDraft: false }); }
      else if(k < 0.7){ const o = live[Math.floor(R() * live.length)]; o.items[0].qty = Math.round(R() * 5) + 1; }
      else if(k < 0.85){ const o = live[Math.floor(R() * live.length)]; o.status = 'fulfilled'; o.fulfilledAt = new Date().toISOString(); }
      else { const o = live[Math.floor(R() * live.length)]; advanceOrdersData = advanceOrdersData.filter(x => x !== o); _advRememberDeleted(o.id); }
      pushAdvanceOrdersToCloud(); }, r * 7 + 3);
    if(r % 5 === 4) await p.ctx.setOffline(true); if(r % 5 === 0) await p.ctx.setOffline(false);
    await p.waitForTimeout(150);
  }
  for(const p of P) await p.ctx.setOffline(false);
  await sync(A, B, C, A, B, C);
  const x = [await ids(A), await ids(B), await ids(C)];
  ok(x[0] === x[1] && x[1] === x[2], '3 فون، 60 بے ترتیب کام (نیٹ آتا جاتا): تینوں ایک جیسے (' + x[0].split('|').length + ' آرڈر)');
  const live = [...fs.store.keys()].filter(k => /^ao_\d+$/.test(k) && !fs.store.get(k).fields.del.booleanValue).length;
  ok(live === x[0].split('|').length, 'سرور کے زندہ خانے = فون کے آرڈر: ' + live);
  const rs = [await rsv(A), await rsv(B), await rsv(C)].map(v => Math.round(v * 100) / 100);
  ok(rs[0] === rs[1] && rs[1] === rs[2], 'بکنگ تینوں پر برابر: ' + rs.join('/'));
  const dup = x[0].split(' | ').map(s => s.split(':')[0]); ok(new Set(dup).size === dup.length, 'کوئی نمبر دو بار نہیں');
  console.log('errors', A.errs.slice(0, 3), B.errs.slice(0, 3), C.errs.slice(0, 3));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
