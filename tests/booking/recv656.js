// FM#656: بل کی ترمیم میں پہلے سے لگی وصولی بدلنا + ایک نگ والی رپورٹ (نقلی ڈیٹا، اصلی فائربیس کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(6000);
  // o: سابقہ، بل، بل پر نقد، (زائد والٹ)؛ later: ترمیم میں لی گئی وصولی؛ set: نئی رقمیں؛ recv: ساتھ نئی وصولی
  const run = o => p.evaluate(async o => {
    window.uDialog = async () => true; window.uAlert = async () => {}; window._askAdminPinForSerialMaster = async () => true; window.openInvoicePreview = () => {};
    try{ uDialog = window.uDialog; uAlert = window.uAlert; _askAdminPinForSerialMaster = window._askAdminPinForSerialMaster; openInvoicePreview = window.openInvoicePreview; pushInvoicesToCloud = pushProductsToCloud = pushCustomersToCloud = pushFinanceToCloud = async () => {}; }catch(e){}
    AppState.currentRole = 'admin'; AppState.currentUser = { name: 'صدام' };
    const N = v => Number(v) || 0, day = bizDateKey(), t0 = Date.now() - 6e6;
    const make = (cash, later) => { // «شروع سے صحیح لکھا ہوتا تو» والی حالت بھی اسی سے بنتی ہے
      const c = { customer_id: 5, name: 'king', phone: '', wallet_balance: 0, total_receivable: o.prev, walletHistory: [] };
      const old = { invoice_id: 1, invoice_no: 'Bill#1', customer_id: 5, items: [], grand_total: o.prev, amount_due: o.prev, paid_now: 0, cash_received_now: 0, wallet_applied: 0, previous_balance: 0, new_balance: o.prev, payment_method: 'credit', status: 'completed', created_at: new Date(t0 - 9e7).toISOString(), biz_date: '2026-01-01' };
      const due = o.prev + o.bill, used = Math.min(cash, due), exc = cash - used, rem = Math.max(0, o.bill - Math.max(0, used - o.prev));
      c.total_receivable = due - used; c.wallet_balance = exc; old.amount_due = o.prev - Math.min(o.prev, used);
      const inv = { invoice_id: 2, invoice_no: 'Bill#15/338', customer_id: 5, customer_name: 'king', items: [{ variant_id: 11, name: 'مٹر', qty: 1, unitPrice: o.bill, laborPerUnit: 0 }], discount: 0, tax_percent: 0, grand_total: o.bill, amount_due: rem, paid_now: o.bill - rem, cash_received_now: cash, change_credited_to_wallet: exc, wallet_applied: 0, previous_balance: o.prev, new_balance: c.total_receivable, payment_method: cash ? (rem ? 'partial+credit' : 'cash') : 'credit', status: 'completed', created_at: new Date(t0).toISOString(), biz_date: day };
      customersData = [c]; invoicesData = [inv, old]; paymentsData = []; recoveryListData = []; financeDummy.cashInHand = 1000 + cash;
      return { c, inv };
    };
    const state = () => { const c = customersData[0], i = invoicesData.find(x => x.invoice_id === 2); return { rcv: N(c.total_receivable), wal: N(c.wallet_balance), cash: N(financeDummy.cashInHand), dues: invoicesData.map(x => N(x.amount_due)), paid: N(i.paid_now), crn: N(i.cash_received_now), pays: paymentsData.map(x => x.amount), short: custShortThrough(c, day), after: beAfterBal652(i), dayRec: drCustomerDay(c, day).todayRecovery, lines: _beRecvLines(i).map(x => x.a) }; };
    const edit = async (ed, recv) => { openBillEdit(2); if(ed) document.querySelectorAll('.beRecvAmt').forEach((el, n) => { if(ed[n] != null){ el.value = ed[n]; el.dispatchEvent(new Event('input')); } }); if(recv) window.__be.recv = recv; await beSave(); };
    make(o.cash); if(o.later) await edit(null, o.later); const a0 = state(); await edit(o.set, o.recv); const got = state();
    make(o.set[0] != null ? o.set[0] : o.cash); const l2 = o.set[1] != null ? o.set[1] : o.later; if(l2) await edit(null, l2); if(o.recv) await edit(null, o.recv); const want = state();
    return { a0, got, want };
  }, o);
  const cases = [
    ['بل والی وصولی کم', { prev: 1000, bill: 63213, cash: 33005, set: [33000] }], ['بل والی وصولی زیادہ', { prev: 1000, bill: 63213, cash: 33005, set: [50000] }],
    ['بل والی وصولی ختم (0)', { prev: 1000, bill: 500, cash: 1200, set: [0] }], ['زائد رقم والٹ میں', { prev: 100, bill: 500, cash: 300, set: [900] }], ['والٹ والی زائد واپس', { prev: 100, bill: 500, cash: 900, set: [300] }],
    ['ترمیم والی وصولی کم', { prev: 1000, bill: 5000, cash: 2000, later: 1500, set: [null, 500] }], ['ترمیم والی وصولی ختم', { prev: 1000, bill: 5000, cash: 2000, later: 1500, set: [null, 0] }],
    ['ترمیم والی زیادہ، والٹ تک', { prev: 1000, bill: 5000, cash: 2000, later: 1500, set: [null, 6000] }], ['والٹ والی ترمیم وصولی کم', { prev: 0, bill: 1000, cash: 200, later: 2000, set: [null, 300] }],
    ['دونوں اکٹھی + نئی وصولی', { prev: 1000, bill: 5000, cash: 2000, later: 1500, set: [2500, 700], recv: 400 }]];
  for(const [n, o] of cases){ const r = await run(o), g = JSON.stringify(r.got), w = JSON.stringify(r.want); ok(g === w, n + ' = شروع سے صحیح لکھنے جیسا' + (g === w ? ` (بقایا ${r.a0.rcv} → ${r.got.rcv})` : '\n  ملا  ' + g + '\n  چاہیے ' + w)); }
  // کچھ نہ بدلنے / خالی خانے پر کچھ نہیں
  const nz = await run({ prev: 10, bill: 500, cash: 100, set: [''] }); ok(JSON.stringify(nz.a0) === JSON.stringify(nz.got), 'خالی خانہ = کوئی تبدیلی نہیں');
  // تصویر + رپورٹ (JSPDF=فائل دیں تو پرنٹ والی PDF بھی)
  if(process.env.JSPDF) await p.addScriptTag({ path: process.env.JSPDF });
  await p.evaluate(() => { setInterval(() => { const g = document.getElementById('ownerGate'); if(g) g.remove(); }, 50); });
  const setup = n => p.evaluate(n => {
    const day = new Date().toISOString(), names = [['ٹماٹر', 'ٹوکری', 26, 1100, 1200], ['ٹماٹر ٹماٹر', 'ٹوکری', 13, 1051, 1192.3], ['پالک', '', 220, 24, 26], ['کوئٹہ لہسن', 'شاپر', 11, 1801, 1845], ['گاجر فیصل آباد', '', 70, 176, 211.7], ['ادرک دیسی', 'شاپر', 9, 1401, 1394]];
    productsData = []; const items = [];
    for(let i = 0; i < n; i++){ const x = names[i % names.length]; productsData.push({ product_id: i + 1, serial_no: i + 1, name: x[0], variants: [{ variant_id: 100 + i, label: x[1], stock: i === 3 ? 4 : 0, purchase: x[3], labor: 0, retail: x[4], chalans: [{ chalanNo: 1, qty: 0, origQty: x[2], rate: x[3], ts: Date.now() }] }] }); if(i !== 4) items.push({ variant_id: 100 + i, name: x[0], qty: x[2], unitPrice: x[4], laborPerUnit: 0 }); }
    invoicesData = [{ invoice_id: 9, invoice_no: 'B9', customer_id: 5, items, grand_total: 1, status: 'completed', created_at: day }]; return fmSrCalc(toLocalDateStr(new Date()), toLocalDateStr(new Date())).rows.slice(0, 5);
  }, n);
  await p.evaluate(() => { document.getElementById('beOverlay').style.display = 'none'; document.getElementById('loginScreen').style.display = 'none'; const a = document.getElementById('fmSimpleRptModal'); document.body.appendChild(a); });
  const rows = await setup(40); ok(Math.round(rows[0].unitCost) === 1100 && Math.round(rows[0].unitSale) === 1200, 'رپورٹ: ٹماٹر ایک نگ 1100 / 1200 (منافع ' + rows[0].profit + ')'); ok(rows[4].sold === 0 && rows[4].unitCost === 176, 'جو نہیں بکا: خرید ریٹ، فروخت خالی');
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 800 }); await p.evaluate(() => openFmSimpleReport()); await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/rep' + w + '.png' }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + ' پر افقی اسکرول نہیں'); }
  const png = await p.evaluate(() => document.getElementById('fmSimpleRptCanvas').toDataURL().split(',')[1]); require('fs').writeFileSync(OUT + '/rep_full.png', Buffer.from(png, 'base64'));
  const pdf = await p.evaluate(async () => { let u = ''; const o = window.open; window.open = x => { u = x; }; if(!window.jspdf) return ''; await printFmSimpleReport(); window.open = o; const bf = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for(let i = 0; i < bf.length; i += 8192) s += String.fromCharCode(...bf.subarray(i, i + 8192)); return btoa(s); });
  if(pdf) require('fs').writeFileSync(OUT + '/rep.pdf', Buffer.from(pdf, 'base64')); console.log('pdf', pdf.length);
  await p.evaluate(() => closeFmSimpleReport()); await p.setViewportSize({ width: 360, height: 780 });
  await run({ prev: 1000, bill: 63213, cash: 33005, later: 1500, set: [33005] });
  await p.evaluate(() => { openBillEdit(2); document.getElementById('beRecvList').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/edit360.png' });
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
