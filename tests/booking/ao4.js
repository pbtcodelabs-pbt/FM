// بکنگ سرور پر: چالو ہونے کا لمحہ، پرانے ورژن والا فون، بند کرنا
const { chromium, fs, ok, ord, setBox, box, init, phone, all, push, sync, srv, add, del } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([ord(1, 'احمد', 5), ord(2, 'بلال', 7), ord(3, 'چوہدری', 3), ord(4, 'دانش', 1)]);
  const [A, A2, B] = await Promise.all([phone(b, 'admin', 'صدام'), phone(b, 'admin', 'صدام'), phone(b, 'munshi', 'منشی')]);
  // منشی کا نیٹ بند: ایک حذف، ایک کا ریٹ بدلا، ایک نیا؛ اسی دوران صدام ایک حذف کر کے چالو کرے
  await B.ctx.setOffline(true); await del(B, 1); await B.evaluate(() => { advanceOrdersData.find(o => o.id === 2).rt = 50; saveToStorage('advanceOrders', advanceOrdersData); pushAdvanceOrdersToCloud(); }); await add(B, 'نیا منشی', 9, 'منشی');
  await del(A, 3); await push(A);
  // چالو ہوتے ہوئے بیچ میں پرانا ڈبہ بدل جائے → کچھ نہ لکھا جائے
  const h = fs.handle; let hit = 0; fs.handle = r => { if(!hit && /runQuery/.test(r.request().url())){ hit = 1; const l = box(); l.unshift(ord(8, 'بیچ والا', 2)); setBox(l, 9, [3]); } return h(r); };
  const e1 = await A.evaluate(() => fmAoSrv.seed('t').then(() => '', e => String(e.message))); fs.handle = h;
  ok(hit && /چالو نہیں ہوا/.test(e1) && !fs.store.has('aoLive') && srv() === '', 'چالو ہوتے وقت پرانا ڈبہ بدلا: کچھ آدھا نہیں لکھا گیا (' + e1 + ')');
  const two = await Promise.all([A, A2].map(p => p.evaluate(() => fmAoSrv.seed('t').then(n => 'ok' + n, e => 'رکا: ' + e.message))));
  ok(two.filter(x => /^ok/.test(x)).length === 1 && fs.store.get('aoLive').fields.on.booleanValue, 'دو ایڈمن فون ایک ساتھ: صرف ایک نے چالو کیا → ' + two.join(' / '));
  await sync(A, A2); await B.ctx.setOffline(false); await sync(B, A, A2, B);
  let a = await all(A); ok(a === await all(B) && a === await all(A2), 'تینوں فون برابر');
  ok(!/احمد/.test(a) && !/چوہدری/.test(a) && /بلال:7:pending:r50/.test(a) && /نیا منشی/.test(a) && /بیچ والا/.test(a), 'چالو ہونے سے پہلے بند پڑے فون کا حذف، ریٹ، نیا آرڈر سب درست → ' + a);

  // پرانے ورژن والا فون: پرانی کاپی + نمبر ٹکراتا نیا آرڈر، تین بار بھیجے
  await A.evaluate(() => fmAoSrv.mirrorNow()); const seen = box(); ok(seen.length === a.split('|').length, 'پرانے ڈبے میں آئینہ پورا');
  await A.evaluate(() => { advanceOrdersData.find(o => o.id === 4).rt = 77; pushAdvanceOrdersToCloud(); }); const nid = await add(A, 'صدام نیا', 3, 'صدام'); await push(A);
  const mine = ord(nid, 'پرانے فون والا', 2); mine.createdAt = new Date().toISOString();
  for(let i = 0; i < 3; i++){ setBox([mine, ...seen.map(o => o.id === 8 ? Object.assign({}, o, { items: [{ variant_id: 11, name: 'آلو', qty: 11 }], itemsTs: 4e12 }) : o)], nid + 1, [1, 3]); await A.evaluate(() => fmAoSrv.mirrorNow()); await sync(A, B); }
  a = await all(A); ok(/دانش:1:pending:r77/.test(a), 'پرانے فون کی پرانی کاپی نے صدام کا نیا ریٹ نہیں مٹایا');
  ok((a.match(/پرانے فون والا/g) || []).length === 1 && /صدام نیا/.test(a) && /بیچ والا:11/.test(a), 'پرانے فون کا نیا آرڈر ایک ہی بار، نئے نمبر پر؛ اس کی ترمیم بھی → ' + a);
  setBox(box().filter(o => o.id !== 8), 99, [1, 3, 8]); await A.evaluate(() => fmAoSrv.mirrorNow()); await sync(A, B, A2);
  ok(!/بیچ والا/.test(await all(A)) && !/بیچ والا/.test(await all(B)), 'پرانے فون کا حذف بھی سب پر'); 

  await add(B, 'بند سے پہلے', 1, 'منشی'); await push(B); await A.evaluate(() => fmAoSrv.off()); await sync(A, B, A2); await add(B, 'بند کے بعد', 1, 'منشی'); await sync(B, A, A2);
  a = await all(A); ok(a === await all(B) && a === await all(A2) && /بند سے پہلے/.test(a) && /بند کے بعد/.test(a) && /r77/.test(a) && /r50/.test(a), 'ہنگامی بند: سب پرانے طریقے پر، کوئی آرڈر / ریٹ گم نہیں');
  const n = await A.evaluate(() => fmAoSrv.seed('')); await sync(A, B, A2); ok(await all(A) === a && await all(B) === a, 'دوبارہ چالو: وہی فہرست، پرانے خانے زندہ نہیں ہوئے (' + n + ')');
  const pn = await A.evaluate(() => { fmStk638.panel(); return !!document.getElementById('fmAoSrvB'); }); ok(pn, 'ڈویلپر پینل میں بکنگ کی حالت');
  await A.screenshot({ path: process.env.SHOT || '/tmp/fmao.png' });
  ok(!A.errs.length && !B.errs.length && !A2.errs.length, 'کوئی ایرر نہیں ' + JSON.stringify([A.errs, B.errs, A2.errs]).slice(0, 300)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
