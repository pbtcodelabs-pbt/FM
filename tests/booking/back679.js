// FM#679: نیٹ بند میں مٹائی ہوئی بکنگ دوسرے فون کی سیف الماری سے واپس نہ آئے؛ اپنا گم آرڈر پھر بھی واپس آئے؛ کمزور نیٹ میں ہر گاہک پر نہ رکے (نقلی ڈیٹا)
const { chromium, fs, ok, init, phone, all, sync, srv } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const [A, B] = await Promise.all([phone(b, 'admin', 'صدام'), phone(b, 'munshi', 'منشی')]);
  for(const p of [A, B]) await p.evaluate(() => { customersData = [1, 2, 3, 4, 5, 6].map(i => ({ customer_id: i, name: 'گاہک' + i, phone: '', area: '', total_receivable: 0, wallet_balance: 0, walletHistory: [] })); });
  await A.evaluate(() => fmStk638.seed()); await A.evaluate(() => fmAoSrv.seed('t')); await B.evaluate(() => fmStk638.pull()); await sync(B, A);
  // B پر آرڈر بنا، بھیجا نہیں؛ الماری کی نقل A تک پہنچی؛ B نے مٹا دیا
  const mk = (p, id, emp) => p.evaluate(([id, emp]) => { const o = { id, createdAt: new Date(Date.now() - 60000).toISOString(), employeeName: emp, customer_id: 1, customerName: 'گاہک1', items: [{ variant_id: 11, name: 'آلو', qty: 8 }], status: 'pending', isDraft: true }; advanceOrdersData.unshift(o); saveToStorage('advanceOrders', advanceOrdersData); return o; }, [id, emp]);
  const vault = (p, o) => p.evaluate(o => { svMem.set('order_' + o.id, { vid: 'order_' + o.id, k: 'order', ts: o.createdAt, u: Date.now(), snap: o }); }, o);
  const drop = (p, id) => p.evaluate(id => { _advRememberDeleted(id); advanceOrdersData = advanceOrdersData.filter(o => o.id !== id); saveToStorage('advanceOrders', advanceOrdersData); }, id);
  let o = await mk(B, 501, 'منشی'); await vault(A, o); await drop(B, 501);
  await A.evaluate(() => _advVaultHeal(true)); await sync(A, B); await sync(B, A);
  ok(!/501/.test(await all(A) + await all(B)), 'مٹائی ہوئی بکنگ صدام کے فون کی الماری سے واپس نہیں آئی: «' + await all(A) + '» «' + await all(B) + '»');
  // پرانا ورژن والا فون پھر بھی سرور پر ڈال دے
  o = await mk(B, 502, 'منشی'); await drop(B, 502); await A.evaluate(o => { advanceOrdersData.unshift(Object.assign({}, o, { restoredFromVault: 1 })); saveToStorage('advanceOrders', advanceOrdersData); }, o); await sync(A, B); await sync(B, A);
  ok(!/502/.test(await all(A) + await all(B)) && /502[^|]*DEL/.test(JSON.stringify(srv())), 'پرانے ورژن نے سرور پر واپس ڈالی: منشی کے فون نے پہچان کر سب جگہ سے مٹائی ' + JSON.stringify(srv()));
  // اپنا گم آرڈر الماری سے واپس
  o = await mk(B, 503, 'منشی'); await vault(B, o); await B.evaluate(() => { advanceOrdersData = advanceOrdersData.filter(x => x.id !== 503); }); await B.evaluate(() => _advVaultHeal(true)); await sync(B, A);
  ok(/503/.test(await all(B)) && /503/.test(await all(A)), 'مٹایا نہیں، گم ہوا آرڈر اپنے فون سے واپس آیا اور صدام تک پہنچا');
  // اسی نمبر پر کسی اور کا الگ آرڈر آئے تو نہ رکے
  await B.evaluate(() => { _advRememberDeleted(504); advDeletedWho[504] = '2020-01-01T00:00:00.000Z'; }); await mk(A, 504, 'صدام'); await sync(A, B); ok(/504/.test(await all(B)), 'اسی نمبر پر دوسرا آرڈر ہو تو آنے دیا');
  // کمزور نیٹ
  const r = await B.evaluate(async () => { let n = 0; window._bkFreshen590 = () => { n++; return new Promise(r => setTimeout(() => r(false), 1500)); }; window._pdFresh623 = 0; window._bkFreshOk379 = 0; window._pdFailAt = 0; const t = Date.now(), out = []; for(const c of [2, 3, 4, 5, 6]) out.push((await pdApplyQty(c, 2, 11, 1)).ok); return { n, ms: Date.now() - t, out, pend: advanceOrdersData.filter(o => o.customer_id >= 2 && o.customer_id <= 6).map(o => !!o.stockPending) }; });
  ok(r.n === 1 && r.ms < 4000 && r.out.every(Boolean) && r.pend.length === 5 && r.pend.every(Boolean), 'کمزور نیٹ: 5 گاہک، صرف ایک بار رکا، سب محفوظ «تصدیق باقی» ' + JSON.stringify(r));
  ok(!A.errs.length && !B.errs.length, 'کوئی ایرر نہیں ' + [A.errs, B.errs].join().slice(0, 200)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
