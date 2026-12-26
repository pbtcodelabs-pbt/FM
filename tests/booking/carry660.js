// FM#660: «کل کے بل کا بقایا» خودکار — صرف پرچی پر، کھاتے میں دوبارہ کبھی نہیں (نقلی ڈیٹا، ایپ کے اصل بٹن / فنکشن، اصلی فائربیس کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp', PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = [], al = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { al.push(d.message()); d.accept(); });
  await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(6000);
  await p.evaluate(() => {
    pushInvoicesToCloud = pushProductsToCloud = pushCustomersToCloud = pushFinanceToCloud = pushAdvanceOrdersToCloud = async () => {}; ownerGateShow = () => {};
    uDialog = async () => true; uAlert = async () => {}; _askAdminPinForSerialMaster = async () => true; window.__prev = openInvoicePreview; openInvoicePreview = () => {}; offerCloseOrdersForDirectBill = () => {};
    AppState.settings.taxEnabled = false;
    window.start = (bal, day) => { AppState.currentRole = 'admin'; AppState.currentUser = { name: 'صدام' }; recoveryListData = []; paymentsData = []; invoicesData = []; pendingBillsData = []; advanceOrdersData = []; financeDummy.cashInHand = 0; fmCarryCashOk.clear(); Billing.cart = []; Billing.carryManual = null;
      productsData = [{ product_id: 1, name: 'مٹر', category: 'سبزی', variants: [{ variant_id: 11, label: 'شاپر', stock: 9999, reserved: 0, purchase: 10, sellLabor: 1, retail: 100, wholesale: 100, labor: 0, chalans: [{ chalanNo: '1', qty: 9999, rate: 10, purchase: 10 }] }] }];
      customersData = [{ customer_id: 5, name: 'ٹیسٹ گاہک', phone: '', wallet_balance: 0, total_receivable: bal, walletHistory: [], shortAdj: [] }]; go(day); };
    window.go = d => { window.__day = d; bizCurrentDate = () => d; bizDateKey = () => d; window.__t = window.__t || 0; };
    window.stamp = o => { o.created_at = new Date(new Date(window.__day + 'T06:00:00Z').getTime() + (++window.__t) * 1000).toISOString(); return o; };
    fmBillRecoveryGate = () => true; checkBillChalansReady = () => true; applyChalanPricingToItems = () => {}; fmBillAvail610 = () => 9999;
    window.pick = () => { const s = document.getElementById('customerSelect'); if(!s.querySelector('option[value="5"]')) s.add(new Option('ٹیسٹ گاہک', 5)); s.value = '5'; onCustomerChange(); };
    window.bill = (amt, o = {}) => { Billing.cart = []; pick(); Billing.cart = [{ variant_id: 11, name: 'مٹر', label: 'شاپر', qty: 1, unitPrice: amt, laborPerUnit: 0, priceManual: true, laborManual: true }]; if(o.role) AppState.currentRole = o.role;
      if(o.car != null){ const i = document.getElementById('carryInput'); i.value = o.car; fmCarryInput(i); } document.getElementById('amountReceivedInput').value = o.cash || ''; renderCart();
      const shown = document.getElementById('carryInput').value; const n = invoicesData.length; finalizeInvoice();
      if(o.role) return { shown }; if(invoicesData.length === n) return { shown, blocked: !!document.getElementById('fmGateDlg') }; const inv = stamp(invoicesData[0]); inv.invoice_id = 1000 + window.__t; if(inv.carry_manual) inv.carry_manual = inv.created_at; return inv; };
    window.pay = (amt, day) => { const c = customersData[0], bb = c.total_receivable; c.total_receivable -= amt; financeDummy.cashInHand += amt; const pm = stamp({ payment_id: 7000 + window.__t, direction: 'in', party_type: 'customer', party_id: 5, amount: amt, method: 'Cash', biz_date: day || window.__day, date: day || window.__day, balance_before: bb, balance_after: c.total_receivable, note: 'ریکوری لسٹ' }); paymentsData.push(pm); c.walletHistory.unshift({ type: 'receivable_collected', amount: amt, date: pm.biz_date, via: 'cash', at: pm.created_at }); };
    window.st = inv => { const c = customersData[0], r = getBillSummaryRows(inv), g = k => (r.rows.find(x => x[0] === k) || [])[1]; return { car: inv.carry_prev, gt: inv.grand_total, slip: g('آج کا بل'), old: g('سابقہ رقم'), tot: g('ٹوٹل رقم'), pay: r.finalValue, bal: c.total_receivable, cash: financeDummy.cashInHand, red: _billPayLayout(inv, 1, 1).todayShort }; };
  });
  const E = (n, r, w) => ok(Object.keys(w).every(k => r[k] === w[k]), n + ' ' + JSON.stringify(r));
  const d1 = '2026-12-27', d2 = '2026-12-28', d3 = '2026-12-29', d4 = '2026-12-30';
  const ev = (f, a) => p.evaluate(f, a);
  // مالک کی مثال: پرانا 90,000 + بل 10,000 = 1,00,000؛ گاہک 8,000 دے (2,000 کم)
  const base = `start(90000,'${d1}'); bill(10000); go('${d2}'); pay(8000);`;
  E('🔴 مالک کی مثال: 15,000 + 2,000 = 17,000 پرچی؛ کھاتہ 1,07,000 (1,09,000 نہیں)', await ev(`${base} st(bill(15000))`), { car: 2000, gt: 15000, slip: 17000, old: 98000, tot: 115000, pay: 107000, bal: 107000, cash: 8000, red: 2000 });
  for(const [r, red] of [[17000, 0], [20000, 0], [14000, 3000]]) E(`17,000 میں سے ${r} دیے ← اگلے بل پر ${red}`, await ev(`${base} bill(15000); go('${d3}'); pay(${r}); st(bill(5000))`), { car: red, slip: 5000 + red, red, bal: 107000 - r + 5000, cash: 8000 + r });
  E('کچھ نہ دیا ← پورے 17,000 چڑھے', await ev(`${base} bill(15000); go('${d3}'); st(bill(5000))`), { car: 17000, slip: 22000, red: 17000, bal: 112000 });
  E('تین دن مسلسل کمی: ہر رقم ایک ہی بار', await ev(`${base} bill(15000); go('${d3}'); pay(14000); bill(5000); go('${d4}'); pay(7000); st(bill(1000))`), { car: 1000, slip: 2000, bal: 107000 - 14000 + 5000 - 7000 + 1000 });
  E('ایک دن ناغہ: آخری بل کی کمی ہی چڑھے', await ev(`${base} bill(15000); go('${d4}'); pay(14000); st(bill(5000))`), { car: 3000, red: 3000 });
  E('ناغے والے دن وصولی بھی گنی', await ev(`${base} bill(15000); go('${d3}'); pay(10000); go('${d4}'); pay(4000); st(bill(5000))`), { car: 3000, red: 3000 });
  E('ایک دن میں دو بل: دوسرے پر دوبارہ نہیں', await ev(`${base} bill(15000); st(bill(4000))`), { car: 0, slip: 4000, bal: 111000 });
  E('دو بلوں کے اگلے دن: 15,000+4,000+2,000', await ev(`${base} bill(15000); bill(4000); go('${d3}'); pay(20000); st(bill(1000))`), { car: 1000 });
  E('وصولی بل کے بعد لکھی: اگلے دن پھر بھی درست', await ev(`start(90000,'${d1}'); bill(10000); go('${d2}'); bill(15000); pay(8000); go('${d3}'); pay(14000); st(bill(5000))`), { car: 3000, red: 3000 });
  E('وصولی بل کے بعد لکھی: لال ڈبہ خود 2,000', await ev(`start(90000,'${d1}'); bill(10000); go('${d2}'); { const i = bill(15000); pay(8000); st(i) }`), { car: 10000, red: 2000, bal: 107000, pay: 107000 });
  E('پہلا بل مٹا، دوسرا باقی: کمی گم نہیں', await ev(`${base} { const a = bill(15000); bill(4000); a.status = 'voided'; customersData[0].total_receivable -= 15000; } go('${d3}'); st(bill(1000))`), { car: 6000 });
  E('پچھلا بل مٹ جائے تو اس کی رقم نہ چڑھے', await ev(`${base} { const a = bill(15000); go('${d3}'); a.status = 'voided'; customersData[0].total_receivable -= 15000; } st(bill(1000))`), { car: 2000, bal: 93000 });
  E('کھاتہ کمی سے کم ہو تو کھاتے جتنی ہی', await ev(`start(0,'${d1}'); bill(10000); go('${d2}'); pay(8000); customersData[0].total_receivable = 500; st(bill(3000))`), { car: 500, old: 8000, bal: 3500 });
  E('نیا گاہک: خانہ 0', await ev(`start(0,'${d1}'); st(bill(3000))`), { car: 0, slip: 3000, red: 0, bal: 3000 });
  E('بل بنتے وقت پورا نقد: اگلے دن کچھ نہیں', await ev(`start(0,'${d1}'); bill(3000,{cash:3000}); go('${d2}'); st(bill(1000))`), { car: 0, red: 0 });
  E('ہاتھ سے 500 لکھا: پرچی 500، کھاتہ وہی', await ev(`${base} st(bill(15000,{car:500}))`), { car: 500, slip: 15500, bal: 107000, red: 500 });
  E('ہاتھ سے 0 لکھا: نہیں چڑھا، اگلے دن بھی صرف 15,000', await ev(`${base} { const i = bill(15000,{car:0}); go('${d3}'); const j = bill(1000); ({ a: i.carry_prev, car: j.carry_prev }) }`), { a: 0, car: 15000 });
  E('پرانی عادت: 2,000 وصولی لکھی ← ایپ پوچھے، بل نہ بنے', await ev(`${base} bill(15000,{cash:2000})`), { blocked: true, shown: '2000' });
  await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/carry_gate.png' });
  E('«نقد نہیں ملی» ← وصولی ہٹی، بل درست', await ev(() => { document.querySelector('#fmGateDlg button[data-i="0"]').click(); return st(invoicesData[0]); }), { car: 2000, bal: 107000, cash: 8000 });
  E('«ہاں نقد دی» ← وصولی درج، ڈبہ نہیں', await ev(`${base} bill(15000,{cash:2000}); document.querySelector('#fmGateDlg button[data-i="1"]').click(); st(invoicesData[0])`), { car: 2000, slip: 17000, bal: 105000, cash: 10000, red: 0 });
  E('منشی کا بل ← منظوری پر تازہ رقم', await ev(`${base} bill(15000,{role:'salesman'}); AppState.currentRole = 'admin'; pay(500); currentPendingReviewId = undefined; (() => { const p0 = pendingBillsData[0]; try{ openPendingReview(p0.pending_id); }catch(e){} for(const k of ['currentReviewPendingId','currentPendingId','reviewingPendingId']){ try{ eval(k + '=' + p0.pending_id); }catch(e){} } approvePendingBill(); const i = invoicesData[0]; return Object.assign(st(i), { n: invoicesData.length }); })()`), { n: 2, car: 1500, slip: 16500, bal: 106500 });
  const old = `start(90000,'2026-12-25'); { const i = bill(10000); delete i.carry_prev; } go('2026-12-26'); pay(8000); { const i = bill(17000,{cash:2000,car:0}); delete i.carry_prev; i.discount = 2000; i.discount_type = 'کل کے بل کا بقایا'; } go('${d1}');`;
  E('پرانے طریقے کا آخری بل (17,000 + فرضی وصولی) ← نیا خودکار 3,000', await ev(`${old} pay(14000); st(bill(5000))`), { car: 3000, red: 3000, bal: 98000 });
  E('دوسرا فون ابھی پرانے ورژن پر (carry_prev نہیں) ← دوہرا نہیں', await ev(`${base} { const i = bill(17000,{car:0}); delete i.carry_prev; delete i.carry_manual; i.discount = 2000; i.discount_type = 'کل کے بل کا بقایا'; i.cash_received_now = 2000; customersData[0].total_receivable -= 2000; } go('${d3}'); pay(14000); st(bill(5000))`), { car: 3000 });
  E('بل کی ترمیم: ریٹ بدلا، چڑھی کمی وہی', await ev(`(async () => { ${base} const i = bill(15000); openBillEdit(i.invoice_id); __be.rows[0].price = 16000; await beSave(); return st(i); })()`), { car: 2000, gt: 16000, slip: 18000, bal: 108000 });
  E('بل کی ترمیم: کل کا بقایا 2,000 ← 1,200، کھاتہ نہیں ہلا', await ev(`(async () => { ${base} const i = bill(15000); openBillEdit(i.invoice_id); __be.car = 1200; await beSave(); return st(i); })()`), { car: 1200, gt: 15000, slip: 16200, bal: 107000, red: 1200, cash: 8000 });
  E('ریکوری کارڈ: کل کی خریداری 17,000، کم 3,000', await ev(`${base} bill(15000); go('${d3}'); pay(14000); rlEntryDate = () => '${d3}'; (() => { const r = rlHistRows(customersData[0]).rows.find(x => x.d === '${d2}'); return { g: r.g, r: r.r, s: r.s }; })()`), { g: 17000, r: 14000, s: 3000 });
  E('اگلے بل پر «کل کی ادائیگی» ڈبے میں بھی 17,000', await ev(`${base} bill(15000); go('${d3}'); pay(14000); (() => { const y = getYesterdayPayInfo(bill(5000)); return { goods: y.goods, o: y.opening, total: y.total, final: y.final }; })()`), { goods: 17000, o: 98000, total: 115000, final: 107000 });
  // 300 بے ترتیب سلسلے: پرچی کا حساب، کھاتہ اور نقد ہمیشہ برابر، لائن = لال ڈبہ
  const rnd = await ev(() => { let seed = 7; const R = n => (seed = (seed * 48271) % 2147483647) % n; let bad = [], n = 0;
    for(let t = 0; t < 60; t++){ start(R(50) * 1000, '2026-12-27'); let led = customersData[0].total_receivable, cash = 0, full = null;
      for(let k = 0; k < 5; k++){ go('2026-12-' + (27 + k)); let rec = 0; if(k && R(4)){ rec = Math.min(customersData[0].total_receivable, R(25) * 1000 + 500); if(rec){ pay(rec); led -= rec; cash += rec; } }
        if(k && !R(5)){ if(full != null) full = Math.max(0, full - rec); continue; } const a = (1 + R(20)) * 1000 + 100, want = Math.max(0, (full || 0) - rec), i = bill(a), s = st(i); led += a; full = a + want; n++;
        if(s.car !== want || s.red !== want || s.bal !== led || s.cash !== cash || s.slip !== a + want || s.pay !== led || s.gt !== a) bad.push([t, k, want, led, s]); } } return { n, bad: bad.slice(0, 3), nb: bad.length }; });
  ok(rnd.nb === 0 && rnd.n > 200, 'بے ترتیب ' + rnd.n + ' بل: کھاتہ، نقد، پرچی، لال ڈبہ سب برابر ' + JSON.stringify(rnd.bad));
  // تصویریں
  await ev(`${base} Billing.cart = [{ variant_id: 11, name: 'مٹر', label: 'شاپر', qty: 15, unitPrice: 1000, laborPerUnit: 0, priceManual: true, laborManual: true }]; goTo('billing'); pick(); Billing.cart[0].unitPrice = 1000; Billing.cart[0].laborPerUnit = 0; openCartSheet(); renderCart(); { const s = document.getElementById('carryRow').closest('.cartSheet') || document.querySelector('.cartSheetBody').parentElement; s.id = s.id || 'xSheet'; document.body.appendChild(s); s.style.cssText += ';display:block!important;transform:none!important;visibility:visible!important;opacity:1!important'; const c = document.createElement('style'); c.textContent = 'body > *:not(#' + s.id + '){display:none!important}'; document.head.appendChild(c); }`);
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(500); await p.evaluate(() => { document.getElementById('carryRow').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(200); await p.screenshot({ path: OUT + '/carry_cart_' + w + '.png' }); ok(await p.evaluate(() => { const r = document.getElementById('carryRow').getBoundingClientRect(); return r.width > 100 && r.left >= 0 && r.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1 && document.getElementById('carryInput').value === '2000'; }), 'بلنگ کا خانہ ' + w); }
  await p.setViewportSize({ width: 360, height: 800 });
  const url = await ev(`(async () => { ${base} bill(15000); const i = invoicesData[0]; i.items = [{ variant_id: 11, name: 'مٹر', label: 'شاپر', qty: 15, unitPrice: 1000, laborPerUnit: 0 }]; await renderInvoiceToCanvas(i); const a = document.getElementById('invoiceCanvas').toDataURL(); await renderInvoiceToA4Canvas(i); return [a, document.getElementById('invoiceCanvas').toDataURL(), buildInvoicePlainText(i), String(i.items.length)]; })()`);
  require('fs').writeFileSync(OUT + '/carry_bill.png', Buffer.from(url[0].split(',')[1], 'base64')); require('fs').writeFileSync(OUT + '/carry_a4.png', Buffer.from(url[1].split(',')[1], 'base64'));
  ok(/baqaya\s+Rs\.2000/.test(url[2]) && /Grand Total\s+Rs\.17000/.test(url[2]) && url[3] === '1', 'متن والا پرنٹ 17,000، اصل بل کی چیزیں نہیں بدلیں');
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
