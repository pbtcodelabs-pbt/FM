// ایپ کے اصل فنکشن: منشی کا آرڈر → صدام کا بل → سٹاک ایک بار کٹے → منشی کا حذف؛ ڈویلپر پینل کی تصویر
const { chromium, fs, ok, init, phone, all, sync, srv } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const [A, B] = await Promise.all([phone(b, 'admin', 'صدام'), phone(b, 'munshi', 'منشی')]);
  for(const p of [A, B]) await p.evaluate(() => { customersData = [1, 2].map(i => ({ customer_id: i, name: 'گاہک' + i, phone: '', area: '', total_receivable: 0, wallet_balance: 0, walletHistory: [] })); const v = findVariantByVariantId(11); [v.purchase = v.purchase || 1, v.sellLabor = v.sellLabor || 1, v.retail = v.retail || 1]; });
  await A.evaluate(() => fmStk638.seed()); await A.evaluate(() => fmAoSrv.seed('t')); await B.evaluate(() => fmStk638.pull()); await sync(B, A);
  const r = await B.evaluate(async () => [await pdApplyQty(1, 6, 11, 1), await pdApplyQty(1, 8, 11, 1), await pdApplyQty(2, 5, 11, 1)].map(x => JSON.stringify(x))).catch(e => [String(e)]);
  console.log(r.join(' ').slice(0, 300)); await sync(B, A);
  console.log(await all(A)); ok((await all(A)).split(' | ').length === 2 && await all(A) === await all(B), 'منشی کے دو آرڈر (ایک کی مقدار بدلی) صدام تک');
  ok(await A.evaluate(() => findVariantByVariantId(11).reserved) === await B.evaluate(() => findVariantByVariantId(11).reserved), 'بکنگ دونوں پر برابر');
  await B.evaluate(() => { const o = advanceOrdersData.find(o => o.customer_id === 1); o.isDraft = false; o.finalSentAt = new Date().toISOString(); persistAllData(); pushAdvanceOrdersToCloud(); }); await sync(B, A);
  const q = await A.evaluate(() => { const o = advanceOrdersData.find(o => o.customer_id === 1); fulfillAdvanceOrder(o.id); const s = document.getElementById('customerSelect'); if(s) s.value = '1'; Billing.customerId = 1; Billing.cart.forEach(i => { i.unitPrice = 2; }); return o.items[0].qty; });
  await A.waitForTimeout(500); const n0 = await A.evaluate(() => invoicesData.length); const er = await A.evaluate(() => { try{ finalizeInvoice(); }catch(e){ return String(e); } return ''; }); await A.waitForTimeout(2500);
  const inv = await A.evaluate(() => invoicesData.length); if(inv === n0){ await A.screenshot({ path: process.env.SHOT2 || '/tmp/fmbill.png' }); }
  ok(inv === n0 + 1, 'صدام کا بل بنا ' + er); await A.evaluate(() => fmStk638.flush(true)); await sync(A, B);
  ok(fs.num(fs.store.get('stockLive').fields.s.mapValue.fields.v11) === 9000 - q, 'سرور کا سٹاک صرف ایک بار کٹا: 9000 − ' + q);
  ok(/گاہک1:[^|]*fulfilled/.test(await all(B)) && await all(A) === await all(B), 'منشی کے فون پر آرڈر مکمل → ' + await all(B));
  await B.evaluate(() => { AppState.currentUser = { name: 'منشی' }; deleteMyDraftOrder(advanceOrdersData.find(o => o.customer_id === 2).id); }); await sync(B, A);
  ok(!/گاہک2/.test(await all(A)) && /DEL/.test(srv()), 'منشی نے ڈرافٹ حذف کیا: صدام پر بھی ختم'); ok(await A.evaluate(() => findVariantByVariantId(11).reserved) === 0, 'بکنگ صفر');
  await A.evaluate(() => { document.querySelectorAll('body > *').forEach(e => { if(getComputedStyle(e).position === 'fixed') e.style.display = 'none'; }); fmStk638.panel(); }); await A.waitForTimeout(500); await A.evaluate(() => document.getElementById('fmAoSrvB').scrollIntoView()); await A.screenshot({ path: process.env.SHOT || '/tmp/fmao.png' });
  ok(!A.errs.length && !B.errs.length, 'کوئی ایرر نہیں ' + [A.errs, B.errs].join().slice(0, 300)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
