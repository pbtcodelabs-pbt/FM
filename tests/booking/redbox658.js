// FM#658 / FM#659: لال ڈبہ = کل کا پورا بل (چڑھائی گئی کمی سمیت) − آج کی وصولی؛ پورا / زیادہ دیا تو ڈبہ نہیں (نقلی ڈیٹا، اصلی فائربیس کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp', PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(6000);
  // دن: [تاریخ، بل (کرائے سمیت)، کرایہ، بل پر نقد، الگ وصولی، ترمیم والی وصولی، ہاتھ کا لال ڈبہ]
  await p.evaluate(() => { window.mk = (days, old) => {
    AppState.currentRole = 'admin'; AppState.currentUser = { name: 'صدام' }; recoveryListData = []; paymentsData = []; invoicesData = [];
    let bal = old || 0; const c = { customer_id: 5, name: 'ٹیسٹ گاہک', phone: '', wallet_balance: 0, walletHistory: [], shortAdj: [] };
    days.forEach(([d, bill, kir, cash, rec, edit, adj, typ], i) => { const at = d + 'T12:00:0' + i + '.000Z';
      if(rec){ c.walletHistory.push({ type: 'receivable_collected', amount: rec, date: d, via: 'cash', at }); paymentsData.push({ payment_id: 900 + i, direction: 'in', party_type: 'customer', party_id: 5, amount: rec, biz_date: d, date: d, created_at: at, method: 'Cash', note: 'ریکوری لسٹ' }); bal -= rec; }
      if(bill){ const pv = bal; bal += bill - (cash || 0); invoicesData.unshift({ invoice_id: 100 + i, invoice_no: 'Bill#' + (i + 1), customer_id: 5, customer_name: c.name, customer_phone: '', items: [{ variant_id: 11, name: 'مٹر شاپر', variant: 'شاپر', qty: 1, unitPrice: bill - (kir || 0), laborPerUnit: 0, lineTotal: bill - (kir || 0) }], subtotal: bill - (kir || 0), discount: kir || 0, discount_type: typ || 'کل کے بل کا بقایا', tax_percent: 0, tax_amount: 0, grand_total: bill, amount_due: bill, paid_now: 0, cash_received_now: cash || 0, wallet_applied: 0, change_given: 0, previous_balance: pv, new_balance: bal, payment_method: 'partial+credit', status: 'completed', created_at: at, biz_date: d, sold_by: 'صدام' }); }
      if(edit){ c.walletHistory.push({ type: 'receivable_collected', amount: edit, date: d, via: 'cash', at }); paymentsData.push({ payment_id: 950 + i, inv_id: 100 + i, direction: 'in', party_type: 'customer', party_id: 5, amount: edit, biz_date: d, date: d, created_at: at, method: 'Cash', note: '✏️ بل Bill#' + (i + 1) + ' کی ترمیم میں وصولی' }); bal -= edit; }
      if(adj != null) c.shortAdj.push({ date: d, after: adj, at }); });
    c.total_receivable = bal; customersData = [c]; return c; };
    window.red = (c, D) => { const inv = invoicesData.find(i => invDay(i) === D); const l = _billPayLayout(inv, 1); return { red: l.todayShort, h: l.shortH, tot: custShortThrough(c, D, D), card: rlRedBoxShort(c, D), bal: c.total_receivable }; }; });
  const layName = await p.evaluate(() => typeof _billPayLayout); if(layName !== 'function'){ console.log('_billPayLayout', layName); process.exit(1); }
  const T = async (n, days, D, want, old) => { const r = await p.evaluate(([days, D, old]) => { const c = mk(days, old); return red(c, D); }, [days, D, old]); ok(r.red === want.red && (want.red > 0) === (r.h > 0) && r.card === want.red, n + ' ' + JSON.stringify(r)); };
  const d24 = '2026-12-24', d25 = '2026-12-25', d26 = '2026-12-26', d27 = '2026-12-27';
  await T('بل 10,000 — دیے 8,000 = ڈبہ 2,000', [[d24, 10000], [d25, 17000, 2000, 2000, 8000]], d25, { red: 2000 }, 50000);
  const nx = r => [[d24, 10000], [d25, 17000, 2000, 2000, 8000], [d26, 9000, 0, 0, r]];
  await T('🔴 بل 15,000 + 2,000 = 17,000 — دیے 17,000 = ڈبہ نہیں', nx(17000), d26, { red: 0 }, 50000);
  await T('🔴 17,000 — دیے 20,000 = ڈبہ نہیں، زائد سابقہ بقایا میں', nx(20000), d26, { red: 0 }, 50000);
  await T('🔴 17,000 — دیے 14,000 = ڈبہ 3,000', nx(14000), d26, { red: 3000 }, 50000);
  await T('17,000 — کچھ نہ دیا = ڈبہ 17,000', nx(0), d26, { red: 17000 }, 50000);
  await T('زائد 3,000 دینے کے بعد اگلے بل 9,000 پر 7,000 دیے = 2,000', nx(20000).concat([[d27, 5000, 0, 0, 7000]]), d27, { red: 2000 }, 50000);
  await T('کمی 3,000 پھر چڑھائی: 12,000 — دیے 12,000 = ڈبہ نہیں', [[d24, 10000], [d25, 17000, 2000, 2000, 8000], [d26, 12000, 3000, 3000, 14000], [d27, 5000, 0, 0, 12000]], d27, { red: 0 }, 50000);
  await T('پرانا نام «ریڑھی/رکشہ» بھی وہی', [[d24, 10000], [d25, 17000, 2000, 2000, 8000, 0, null, 'ریڑھی/رکشہ'], [d26, 9000, 0, 0, 14000]], d26, { red: 3000 }, 50000);
  await T('چڑھائی گئی رقم بل کی ترمیم میں لکھی', [[d24, 10000], [d25, 17000, 2000, 0, 8000, 2000], [d26, 9000, 0, 0, 14000]], d26, { red: 3000 }, 50000);
  await T('پرانی جمع کمی ریکارڈ میں کم ہو تب بھی پورا بل', [[d25, 17000, 2000, 2000], [d26, 9000, 0, 0, 14000]], d26, { red: 3000 }, 50000);
  await T('بائیک کا کرایہ بل پر ہی ملا = کل کے بل سے کم', [[d24, 10000], [d25, 15500, 500, 500, 10000, 0, null, 'بائیک'], [d26, 9000, 0, 0, 15000]], d26, { red: 0 }, 50000);
  await T('پرانی کمی چڑھائی نہیں، کل کا بل پورا دیا = ڈبہ نہیں (0 والا ڈبہ بھی نہیں)', [[d24, 10000], [d25, 8000, 0, 0, 7000], [d26, 9000, 0, 0, 8000]], d26, { red: 0 }, 50000);
  await T('بل بنتے وقت پورا نقد = اگلے دن ڈبہ نہیں', [[d25, 8000, 0, 8000], [d26, 9000]], d26, { red: 0 }, 50000);
  await T('ہاتھ سے لکھی رقم اسی بل پر دکھے', [[d24, 10000], [d25, 8000, 0, 0, 7000, 0, 4000]], d25, { red: 4000 }, 50000);
  await T('پرانا بل (24 دسمبر) پہلے والے حساب پر', [['2026-12-22', 10000], ['2026-12-23', 8000, 0, 0, 15000], [d24, 9000, 0, 0, 2000]], d24, { red: 1000 }, 50000);
  const hist = await p.evaluate(([a, b2, c2]) => { const c = mk([[a, 10000], [b2, 17000, 2000, 2000, 8000], [c2, 9000, 0, 0, 14000]], 50000); rlEntryDate = () => c2; const H = rlHistRows(c); return H.rows.filter(x => x.g).map(x => [x.d, x.g, x.r, x.s]).concat([[H.today.r]]); }, [d24, d25, d26]);
  ok(JSON.stringify(hist) === JSON.stringify([[d25, 17000, 14000, 3000], [d24, 10000, 10000, 0], [14000]]), 'ریکوری کارڈ: کل کی خریداری 17,000، وصولی 14,000، کم 3,000 ' + JSON.stringify(hist));
  ok(await p.evaluate(() => { const o = Array.from(document.querySelectorAll('#extraChargeTypeSelect option')).map(x => x.value); return o.length === 2 && !o.some(x => /ریڑھی|رکشہ|بقایا/.test(x)) && !!document.getElementById('carryInput'); }), 'فہرست میں صرف بائیک / کوچ، کل کا بقایا الگ خودکار خانے میں (FM#660)');
  // بل کی تصویر
  await p.evaluate(() => { window.ownerGateShow = () => {}; document.body.appendChild(document.getElementById('invoicePreviewModal')); const s = document.createElement('style'); s.textContent = 'body > *:not(#invoicePreviewModal){display:none!important}'; document.head.appendChild(s); });
  const day = r => [[d24, 10000], [d25, 17000, 2000, 2000, 8000], [d26, 9000, 0, 0, r]];
  for(const [w, n, days, D] of [[360, 'a', day(0), d25], [360, 'b', day(20000), d26], [412, 'c', day(14000), d26], [1366, 'd', day(14000), d26]]){
    await p.setViewportSize({ width: w, height: 800 }); await p.evaluate(([days, D]) => { mk(days, 50000); openInvoicePreview(invoicesData.find(i => invDay(i) === D).invoice_id); }, [days, D]); await p.waitForTimeout(1500);
    const u = await p.evaluate(() => { const v = document.getElementById('invPrevFallback') ? null : document.querySelector('#invoicePreviewModal canvas'); return v ? v.toDataURL() : ''; });
    if(u) require('fs').writeFileSync(OUT + '/bill_' + n + '.png', Buffer.from(u.split(',')[1], 'base64')); ok(!!u && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'بل کھلا ' + w); await p.screenshot({ path: OUT + '/billscr_' + n + '.png' }); }
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
