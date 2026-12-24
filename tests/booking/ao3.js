// بکنگ سرور پر: آرڈر گم / زندہ ہونے کی وہ حالتیں جو پرانی برانچ میں کھلی تھیں
const { chromium, fs, ok, ord, init, phone, auth, all, push, sync, srv, add, del } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); const O3 = ord(3, 'چوہدری', 3); O3.createdAt = new Date(Date.now() - 9 * 864e5).toISOString(); init([ord(1, 'احمد', 5), ord(2, 'بلال', 7), O3]);
  const [A, B] = await Promise.all([phone(b, 'admin', 'صدام'), phone(b, 'munshi', 'منشی')]);
  await A.evaluate(() => fmAoSrv.seed('t')); await sync(A, B);
  ok(await B.evaluate(() => fmAoSrv.report().on) && fs.store.has('aoBackup'), 'چالو، اور پرانے ڈبے کی حفاظتی نقل بنی');

  await B.ctx.setOffline(true); const x = await add(B, 'منشی والا', 4, 'منشی');
  const y = await add(A, 'صدام والا', 6, 'صدام'); await push(A); await del(A, y); await push(A);
  await B.ctx.setOffline(false); await sync(B, A);
  let a = await all(A), c = await all(B);
  ok(x === y && a === c && /منشی والا/.test(a) && !/صدام والا/.test(a), 'حذف شدہ نمبر پر بنا منشی کا نیا آرڈر گم نہیں ہوا → ' + a);

  fs.flags.loseCommitResponse = 1; const z = await add(B, 'جواب گم', 2, 'منشی'); await B.waitForTimeout(500); await del(B, z); await sync(B, A);
  ok(!/جواب گم/.test(await all(A)) && !/جواب گم/.test(await all(B)) && new RegExp(z + ':جواب گم:DEL').test(srv()), 'جواب گم + فوراً حذف: آرڈر واپس زندہ نہیں ہوا');

  const n0 = (await all(A)).split('|').length; await B.evaluate(() => { advanceOrdersData = []; saveToStorage('advanceOrders', []); }); await sync(B, A);
  ok((await all(A)).split('|').length === n0 && await all(A) === await all(B), 'منشی کے فون کی فہرست خالی ہو گئی: سرور کے آرڈر نہیں مٹے، فون پر واپس (' + n0 + ')');

  const bk = await A.evaluate(() => JSON.stringify(advanceOrdersData));
  await B.evaluate(() => { const o = advanceOrdersData.find(o => o.id === 2); o.status = 'fulfilled'; o.fulfilledAt = new Date().toISOString(); pushAdvanceOrdersToCloud(); }); await sync(B, A);
  await A.evaluate(j => { advanceOrdersData = JSON.parse(j); saveToStorage('advanceOrders', advanceOrdersData); }, bk); await sync(A, B);
  ok(/2:بلال:7:fulfilled/.test(await all(A)) && await all(A) === await all(B), 'پرانا بیک اپ لوڈ: مکمل آرڈر دوبارہ نہیں کھلا');

  // سرور پر 7 دن بعد صاف ہوا آرڈر (فون بند تھا) → روز کے پورے ملاپ میں ہٹے
  await A.evaluate(() => { const T = fmAoSrv.state(); T.S.fullAt = 1; }); fs.store.delete('ao_3'); await A.evaluate(() => fetchAdvanceOrdersFromCloud(true));
  ok(!/چوہدری/.test(await all(A)), 'سرور سے صاف ہو چکا آرڈر بند پڑے فون پر اٹکا نہیں رہتا');

  // ایک ہی لمحے کے 700 خانے: صفحہ وار سب آئیں
  const at = new Date().toISOString(); for(let i = 0; i < 700; i++){ const o = ord(2000 + i, 'گ' + i, 0.01); fs.store.set('ao_' + o.id, { fields: { j: { stringValue: JSON.stringify(o) }, del: { booleanValue: false }, by: { stringValue: 'T' }, aoAt: { timestampValue: at } }, updateTime: '2026-12-21T00:00:00.000001Z' }); }
  await A.evaluate(() => fetchAdvanceOrdersFromCloud(true));
  const cnt = await A.evaluate(() => advanceOrdersData.filter(o => o.id >= 2000).length); ok(cnt === 700, 'ایک ہی لمحے کے 700 آرڈر سب پہنچے: ' + cnt);
  await push(A); await B.ctx.setOffline(true); await A.evaluate(() => { fmAoSrv.state().S.sAt = 1; }); let rd = 0, qs = 0; const h = fs.handle;
  fs.handle = r => { if(!/runQuery/.test(r.request().url())) return h(r); if(!/aoAt/.test(r.request().postData() || '')) return h(r); qs++; const f = r.fulfill.bind(r); r.fulfill = o => { rd += JSON.parse(o.body).filter(x => x.document).length; return f(o); }; return h(r); };
  await A.evaluate(() => fetchAdvanceOrdersFromCloud(true)); await A.evaluate(() => fetchAdvanceOrdersFromCloud(true)); await A.waitForTimeout(1200); fs.handle = h; await B.ctx.setOffline(false);
  ok(qs <= 3 && rd === 0, 'کچھ نیا نہ ہو تو سرور سے کوئی آرڈر دوبارہ نہیں پڑھا جاتا (پوچھا ' + qs + '، پڑھا ' + rd + ')');

  // بلیک باکس: دوسرے فون کا آرڈر «کلاؤڈ ملاپ» لکھا جائے، صدام کا کام نہیں
  await add(B, 'بلیک باکس جانچ', 1, 'منشی'); await push(B); await A.evaluate(() => fetchAdvanceOrdersFromCloud(true)); await A.waitForTimeout(600);
  const ln = await A.evaluate(() => (JSON.parse(localStorage.getItem('fmRec621_l') || '[]')).map(s => JSON.parse(s)).filter(e => e.k === 'bk' && e.n === 'بلیک باکس جانچ'));
  ok(ln.length === 1 && ln[0].sk === 'sync', 'بلیک باکس لائن: ' + JSON.stringify(ln.map(e => [e.sk, e.x, e.s, e.by])));
  ok(await A.evaluate(() => _bkFreshen590()) === true, 'بکنگ سے پہلے تازہ سٹاک + آرڈر کا تالا چلتا ہے');
  await A.ctx.setOffline(true); ok(await A.evaluate(() => _bkFreshen590()) === false, 'نیٹ نہ ہو تو تالا بند رہتا ہے'); await A.ctx.setOffline(false);
  const k = await all(B); await B.reload(); await B.waitForTimeout(3500); await auth(B, 'munshi', 'منشی'); ok(await all(B) !== '' && await B.evaluate(() => fmAoSrv.report().on && !fmAoSrv.report().dirty.length), 'ایپ دوبارہ کھولنے پر چالو، کچھ باقی نہیں');
  console.log('errors', A.errs.slice(0, 3), B.errs.slice(0, 3)); ok(!A.errs.length && !B.errs.length, 'کوئی ایرر نہیں'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
