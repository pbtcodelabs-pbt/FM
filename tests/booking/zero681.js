// 🧹 FM#681: «سارا سٹاک زیرو» پر جھوٹا الارم نہیں، بکنگ + سٹاک دونوں فونوں اور سرور پر صفر، پھر نیا مال چڑھے اور بک ہو (نقلی سرور)
const { chromium, ok, init, phone } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const A = await phone(b, 'admin', 'صدام'), B = await phone(b, 'munshi', 'منشی');
  for(const p of [A, B]) await p.evaluate(() => { window.al = []; window.PBTHelp = Object.assign(window.PBTHelp || {}, { crash: e => al.push(String(e && e.message || e)) }); customersData = [1, 2, 3].map(i => ({ customer_id: i, name: 'گاہک ' + i, phone: '', total_receivable: 0, wallet_balance: 0, walletHistory: [] })); saveToStorage('customers', customersData); });
  await A.evaluate(() => fmStk638.seed()); await B.evaluate(async () => { await fmStk638.pull(); await fetchProductsFromCloud(true); await fmStk638.pull(); });
  await B.evaluate(async () => { const c = productsData[0].variants[0].chalans[0].chalanNo; await pdApplyQty(1, 60, 11, c); await pdApplyQty(2, 5, 11, c); await pushAdvanceOrdersToCloud(); });
  await A.evaluate(async () => { await fetchAdvanceOrdersFromCloud(true); recomputeReservedFromOrders(); saveProductsLight(); await new Promise(r => setTimeout(r, 1500)); });
  let r = await A.evaluate(() => [advanceOrdersData.length, productsData[0].variants[0].stock]); ok(r[0] === 2 && r[1] > 0, 'زیرو سے پہلے: 2 بکنگ، سٹاک موجود ' + r);
  r = await A.evaluate(async () => { uDialog = window.uDialog = async () => true; uAlert = window.uAlert = async () => {}; _askAdminPinForSerialMaster = async () => true; al.length = 0; await zeroAllStock(); await new Promise(r => setTimeout(r, 4000)); await pushAdvanceOrdersToCloud(); const v = productsData[0].variants[0]; return { n: advanceOrdersData.length, s: v.stock, c: v.chalans.length, al: al.filter(x => /BOOKED|NEG|CHALAN|UNEXP/.test(x)) }; });
  ok(r.n === 0 && r.s === 0 && r.c === 0, 'بکنگ اور سٹاک صفر ' + JSON.stringify(r)); ok(r.al.length === 0, 'جھوٹا الارم نہیں');
  r = await B.evaluate(async () => { al.length = 0; await fetchAdvanceOrdersFromCloud(true); await fmStk638.pull(); await fetchProductsFromCloud(true); await fmStk638.pull(); await new Promise(r => setTimeout(r, 2500)); const v = productsData[0].variants[0]; return { n: advanceOrdersData.length, s: v.stock, al: al.filter(x => /BOOKED|NEG|CHALAN|UNEXP/.test(x)) }; });
  ok(r.n === 0 && r.s === 0 && !r.al.length, 'منشی کے فون پر بھی صفر، الارم نہیں ' + JSON.stringify(r));
  r = await B.evaluate(async () => { const v = productsData[0].variants[0]; window.addPurchaseChalan(v, 23, 0, 'منشی اندراج', {}); saveProductsLight(); await fmStk638.flush(true); await pushProductsToCloud(); const c = v.chalans[v.chalans.length - 1].chalanNo; window._pdFresh623 = 0; const a = await pdApplyQty(1, 20, 11, c), x = await pdApplyQty(2, 3, 11, c), y = await pdApplyQty(3, 1, 11, c); await pushAdvanceOrdersToCloud(); const o = pdBooked(11); const d = await pdApplyQty(2, 0, 11, c); return [a.ok, x.ok, y.ok, o.all, d.ok, pdBooked(11).all, v.stock, a.msg, x.msg]; });
  ok(r[0] && r[1] && !r[2] && r[3] === 23 && r[4] && r[5] === 20 && r[6] === 23, 'زیرو کے بعد: 23 چڑھے، 20 + 3 بک، 24واں نہیں، 3 مٹے تو باقی 3 ' + JSON.stringify(r));
  ok(!A.errs.length && !B.errs.length, 'کوئی ایرر نہیں ' + A.errs.concat(B.errs).join('|')); await b.close();
})();
