// 👻 FM#668: فون کا فالتو چالان (سرور پر خانہ نہیں) خود 0، سٹاک اور سرور ویسے ہی؛ نیا / نیٹ کے بغیر چالان کبھی 0 نہیں (نقلی سرور)
const { chromium, fs, ok, init, phone } = require('./lib.js');
const srv = () => { const f = fs.store.get('stockLive').fields.s.mapValue.fields, o = {}; Object.keys(f).forEach(k => o[k] = fs.num(f[k])); return o; };
const look = p => p.evaluate(() => { const v = productsData[0].variants[0]; return { st: v.stock, sum: v.chalans.reduce((a, c) => a + Number(c.qty || 0), 0), ch: v.chalans.map(c => (c.source || '') + ':' + c.qty).join(' | ') }; });
(async () => {
  const b = await chromium.launch(); init([]); const A = await phone(b, 'admin', 'صدام'), B = await phone(b, 'salesman', 'وہاب');
  await A.evaluate(() => fmStk638.seed()); await B.evaluate(async () => { await fmStk638.pull(); await fetchProductsFromCloud(true); await fmStk638.pull(); });
  const ghost = (q, i) => A.evaluate(([q, i]) => { const v = productsData[0].variants[0], ts = 1797859863495 + i; v.chalans.push({ chalanNo: 90 + i, qty: q, origQty: q, rate: 1, ratePending: false, source: 'پرانا سٹاک', ts }); fmStk638.state().exp['v11c' + ts] = q; }, [q, i]); // جیسے LIV7 پر پڑا ہے
  await ghost(90, 0); let r = await look(A), s0 = JSON.stringify(srv()); ok(r.st === 9000 && r.sum === 9090, 'خرابی بن گئی: سٹاک 9000، چالان 9090');
  await A.evaluate(() => fmStk638.pull()); r = await look(A); ok(r.st === 9000 && r.sum === 9000, 'سرور سے تازہ: خود برابر ' + JSON.stringify(r));
  ok(JSON.stringify(srv()) === s0 && await A.evaluate(() => fmStk638.state().Q.length === 0), 'سرور کا سٹاک بالکل نہیں بدلا، کچھ بھیجا نہیں گیا');
  // دوسرے فون کا نیا مال + فالتو چالان ایک ساتھ (اصل واقعہ)
  await ghost(5, 1); await B.evaluate(async () => { const v = productsData[0].variants[0]; window.addPurchaseChalan(v, 100, 3, 'منشی اندراج', {}); saveProductsLight(); await fmStk638.flush(true); await pushProductsToCloud(); });
  await A.evaluate(async () => { await fmStk638.pull(); await fetchProductsFromCloud(true); await fmStk638.pull(); }); r = await look(A); ok(r.st === 9100 && r.sum === 9100 && /منشی اندراج:100/.test(r.ch), 'دوسرے فون کا مال آیا، جوڑ برابر ' + JSON.stringify(r));
  // نیٹ کے بغیر نیا چالان: ابھی سرور پر نہیں، مگر 0 نہیں ہوتا
  await A.ctx.setOffline(true); await A.evaluate(() => { const v = productsData[0].variants[0]; window.addPurchaseChalan(v, 7, 3, 'آف لائن', {}); saveProductsLight(); fmStk638._check([]); }); await A.evaluate(() => fmStk638.pull()); r = await look(A); ok(r.st === 9107 && r.sum === 9107 && /آف لائن:7/.test(r.ch), 'نیٹ بند: نیا چالان محفوظ ' + JSON.stringify(r));
  await A.ctx.setOffline(false); await A.evaluate(async () => { await fmStk638.pull(); await fmStk638.flush(true); await pushProductsToCloud(); await fmStk638.pull(); }); await B.evaluate(async () => { await fetchProductsFromCloud(true); await fmStk638.pull(); }); r = await look(A); const q = await look(B), S = srv();
  ok(r.st === 9107 && r.sum === 9107 && q.st === 9107 && q.sum === 9107 && S.v11 === 9107, 'نیٹ آیا: دونوں فون اور سرور 9107 ' + JSON.stringify([r.sum, q.sum, S.v11]));
  ok(Object.keys(S).filter(k => /c/.test(k)).reduce((a, k) => a + S[k], 0) === 9107 && Object.values(S).every(x => x >= 0), 'سرور پر چالانوں کا جوڑ بھی 9107، کوئی منفی نہیں');
  ok(await A.evaluate(() => !document.getElementById('homeMoneyMore') && !!document.querySelector('#screen-home #hmSumBox #hmHandCap') && !document.querySelector('#screen-settings #homeMoneyPanel') && document.querySelector('#fmRepHome button').textContent.includes('تازہ ترین رپورٹ')), 'ہوم پر رپورٹ اور سمری، آنکھ کے ساتھ (FM#684)');
  ok(!A.errs.length && !B.errs.length, 'کوئی ایرر نہیں ' + A.errs.concat(B.errs).join('|')); await b.close();
})();
