// 🩹 FM#665 (#988) ایک بار کی درستی: صرف وہی بل، کھاتہ / نقد / باقی کا جوڑ وہی، دو فون پر بھی ایک ہی بار۔ نقلی فائربیس، نقلی نام
const { chromium, fs, ok, init, phone } = require('./lib.js');
(async () => {
  const b = await chromium.launch(); init([]); const [A, B] = await Promise.all([phone(b, 'admin', 'الف'), phone(b, 'admin', 'ب')]);
  const seed = p => p.evaluate(() => { const it = [{ variant_id: 11, name: 'آلو', label: 'بوری', qty: 1, unitPrice: 24914.5, laborPerUnit: 0 }];
    const mk = (id, o) => Object.assign({ invoice_id: id, invoice_no: 'Bill#' + id, customer_id: 11, customer_name: 'نقلی گاہک', items: it, tax_percent: 0, tax_amount: 0, wallet_applied: 0, change_given: 0, change_credited_to_wallet: 0, status: 'completed', payment_method: 'partial+credit', paid_now: 0 }, o);
    customersData = [{ customer_id: 11, name: 'نقلی گاہک', phone: '', total_receivable: 769847, wallet_balance: 0, walletHistory: [] }];
    invoicesData = [mk(1798388325250, { created_at: '2026-12-27T16:18:45.251Z', biz_date: '2026-12-27', discount: 66770, discount_type: 'کل کے بل کا بقایا', cash_received_now: 66770, grand_total: 91684.5, amount_due: 91684.5, previous_balance: 744932.5, new_balance: 770047, edited: true, edits: [{}, {}] }),
      mk(77, { created_at: '2026-12-26T16:00:00Z', biz_date: '2026-12-26', discount: 0, cash_received_now: 0, grand_total: 86790, amount_due: 86790, previous_balance: 678142.5, new_balance: 764932.5 })]; persistAllData(); });
  const st = p => p.evaluate(() => { const i = invoicesData.find(x => x.invoice_id === 1798388325250), o = invoicesData.find(x => x.invoice_id === 77), c = customersData.find(x => x.customer_id === 11), B = computeBizSummary('day:2026-12-27', true);
    return { d: i.discount, r: i.cash_received_now, g: i.grand_total, nb: i.new_balance, e: (i.edits || []).length, due: i.amount_due + o.amount_due, bal: c && c.total_receivable, cash: financeDummy.cashInHand, in: (B.inByM || {}).cash || 0, other: [o.grand_total, o.discount, o.new_balance].join() }; });
  await seed(A); await A.evaluate(() => pushInvoicesToCloud()); await A.evaluate(() => pushCustomersToCloud()); await B.evaluate(async () => { await fetchCustomersFromCloud(true); await fetchInvoicesFromCloud(true); });
  const s0 = await st(A), sb = await st(B); ok(s0.d === 66770 && sb.d === 66770 || fs.store.has('fmFix665_988'), 'شروع: دونوں فون پر پرانا بل ' + JSON.stringify(s0));
  await A.evaluate(() => { AppState.currentRole = 'salesman'; }); await A.evaluate(() => fmFix988Run()); ok((await st(A)).d === 66770, 'منشی کا فون نہیں چھیڑتا'); await A.evaluate(() => { AppState.currentRole = 'admin'; });
  await Promise.all([A, B].map(p => p.evaluate(() => fmFix988Run()))); await A.waitForTimeout(1500);
  for(let k = 0; k < 2; k++) for(const p of [A, B]) await p.evaluate(async () => { await fetchInvoicesFromCloud(true); await fmFix988Run(); });
  for(const [n, p] of [['پہلا', A], ['دوسرا', B]]){ const s = await st(p); ok(s.d === 66790 && s.r === 66790 && s.g === 91704.5 && s.nb === 769847 && s.e === 3, n + ' فون: 66,790 / نیا بقایا 769,847، ایک ہی بار ' + JSON.stringify(s));
    ok(s.bal === 769847 && s.due === s0.due && s.cash === s0.cash && s.in === s0.in + 20 /* سمری پرانے انداز کی فرضی وصولی گنتی ہے */ && s.other === s0.other, n + ' فون: کھاتہ، بلوں کا باقی جوڑ، ہاتھ کا کیش، دوسرا بل وہی'); }
  await A.evaluate(() => { localStorage.removeItem('fmFix665_988'); const i = invoicesData.find(x => x.invoice_id === 1798388325250); i.discount = i.cash_received_now = 66770; i.grand_total = 91684.5; }); await A.evaluate(() => fmFix988Run());
  ok((await A.evaluate(() => localStorage.getItem('fmFix665_988'))) === 'other', 'فون کا نشان مٹ بھی جائے تو سرور دوبارہ نہیں چلنے دیتا');
  const er = [A, B].flatMap(p => p.errs).filter(e => !/network|fetch/i.test(e)); ok(!er.length, 'کوئی ایرر نہیں ' + er.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
