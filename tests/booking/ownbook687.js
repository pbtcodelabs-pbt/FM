// 🧾 FM#687: بکنگ والے گاہک کا بل آرڈر سے بنے تو اس کی اپنی بکنگ جتنا مال ملے؛ سٹاک سے زیادہ کبھی نہیں (نقلی دکان)
const { chromium, ok, init, phone } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const p = await phone(b, 'admin', 'صدام');
  await p.evaluate(() => { openInvoicePreview = () => {}; fmBillRecoveryGate = () => true; AppState.settings.trackInventory = true; window.alert = () => {}; window.confirm = () => true; window.stop = []; const o0 = billStockOutPrompt; billStockOutPrompt = window.billStockOutPrompt = (v, a) => { stop.push(a); }; const v = findVariantByVariantId(11); [v.purchase = 1, v.sellLabor = 1, v.retail = 1]; customersData = [1, 2, 3].map(i => ({ customer_id: i, name: 'گاہک' + i, phone: '', total_receivable: 0, wallet_balance: 0, walletHistory: [], shortAdj: [] }));
    window.set = (st, L) => { const v = findVariantByVariantId(11); v.stock = st; v.chalans[0].qty = st; Billing.sourceAdvanceOrderId = null; stop.length = 0; advanceOrdersData = L.map(([i, q, x]) => Object.assign({ id: i, customer_id: i, customerName: 'گاہک' + i, status: 'pending', isDraft: false, createdAt: new Date().toISOString(), items: [{ variant_id: 11, qty: q, chalanAlloc: { 1: q } }] }, x)); recomputeReservedFromOrders(); };
    window.avail = (cid, src) => { const s = document.getElementById('customerSelect'); s.innerHTML = '<option value="' + cid + '">x</option>'; s.value = String(cid); Billing.sourceAdvanceOrderId = src || null; _bk614 = null; return fmBillAvail610(findVariantByVariantId(11)); };
    window.bill = async (cid, q, src) => { avail(cid, src); Billing.counterSale = false; Billing.saleMode = 'retail'; Billing.cart = [{ variant_id: 11, name: 'آلو', label: 'بوری', qty: q, unitPrice: 10, laborPerUnit: 0, laborManual: true, priceManual: true, chalanAlloc: { 1: q } }]; const n = invoicesData.length; finalizeInvoice(); for(let i = 0; i < 150 && invoicesData.length === n && !stop.length; i++) await new Promise(r => setTimeout(r, 20)); return invoicesData.length - n; }; });
  const E = (f, a) => p.evaluate(f, a);
  let r = await E(() => { set(10, [[1, 6], [2, 5]]); return [avail(1, null), avail(1, 1), avail(2, 2)]; }); ok(r.join() === '6,6,5', 'سٹاک 10، بکنگ 6+5: سیدھا اور آرڈر سے دونوں کو پورا حق ' + r);
  ok((await E(() => { set(11, [[1, 6], [2, 5]]); return avail(1, 1); })) === 6, 'بکنگ سٹاک کے برابر: پہلے جیسا');
  ok((await E(() => { set(4, [[1, 6], [2, 5]]); return avail(1, 1); })) === 4, 'سٹاک 4، بکنگ 6: صرف 4، سٹاک سے زیادہ نہیں');
  ok((await E(() => { set(20, [[1, 6], [2, 5]]); return avail(1, 1); })) === 15, 'آزاد مال ہو تو وہ بھی ملتا ہے، دوسرے کی بکنگ محفوظ');
  ok((await E(() => { set(10, [[1, 6], [2, 5]]); return avail(3, null); })) === 0, 'بغیر بکنگ والے کو بک مال نہیں');
  ok((await E(() => { set(10, [[1, 6, { stockPending: true }], [2, 5]]); return avail(1, 1); })) === 5, '«تصدیق باقی» والے آرڈر کا حق نہیں، صرف آزاد مال');
  r = await E(async () => { set(10, [[1, 6], [2, 5]]); const a = await bill(1, 6, 1); return [a, findVariantByVariantId(11).stock, advanceOrdersData.find(o => o.id === 1).status]; }); ok(r.join() === '1,4,fulfilled', 'اصل بل 6 کا آرڈر سے بنا، سٹاک 4 ' + r);
  r = await E(async () => { stop.length = 0; const a = await bill(2, 5, 2); return [a, stop[0], findVariantByVariantId(11).stock]; }); ok(r.join() === '0,4,4', 'دوسرے کے 5، سٹاک میں 4: رکا اور 4 بتائے، منفی نہیں ' + r);
  ok(!p.errs.length, 'کوئی ایرر نہیں ' + p.errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
