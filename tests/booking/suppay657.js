// FM#657: بیوپاری کی ادائیگی / ادھار / بدلنا / حذف — ڈبہ کھلا ہو اور اسی دوران کلاؤڈ کا ملاپ آ جائے (نقلی ڈیٹا، اصلی فائربیس کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp', PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(6000);
  await p.evaluate(() => {
    AppState.currentRole = 'admin'; AppState.currentUser = { name: 'T' };
    pushSuppliersToCloud = pushFinanceToCloud = () => {}; openSupplierReceipt = openSupplierProfile = () => {}; renderPartyLedger = () => {}; _askAdminPinForSerialMaster = async () => { if(window.__pinHook) await window.__pinHook(); return true; };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const mk = (pay, wal) => ({ supplier_id: 74, name: 'TEST', phone: '', total_payable: pay, wallet_balance: wal || 0, ledgerHistory: [], purchaseHistory: [] });
    const cfg = Object.assign(_supCfg(), { dg: null, inRemote: null });
    // کلاؤڈ کا اصل ملاپ (_fetchMergedRaw) — remote = کلاؤڈ والا بقایا
    const sync = async remote => { const of = authFirestoreFetch; authFirestoreFetch = async () => ({ ok: true, status: 200, json: async () => ({ fields: { json: { stringValue: JSON.stringify(remote) } } }) }); try{ await _fetchMergedRaw(cfg); }finally{ authFirestoreFetch = of; } };
    const reset = (pay, wal) => { suppliersData = [mk(pay, wal)]; suppliersSyncBase = [mk(pay, wal)]; paymentsData = []; financeDummy.cashInHand = 0; window.__pinHook = null; };
    const yes = () => document.getElementById('uDialogYes').click(), up = () => { const o = document.getElementById('uDialogOverlay'); return !!o && o.style.display === 'flex'; };
    const st = asks => ({ bal: suppliersData[0] && suppliersData[0].total_payable, wal: suppliersData[0] && suppliersData[0].wallet_balance, n: paymentsData.length, sum: paymentsData.reduce((a, x) => a + x.amount, 0), cash: financeDummy.cashInHand, led: suppliersData[0] && suppliersData[0].ledgerHistory.length, asks });
    window.T = { mk, reset, sync, up, st, wait,
      run: async (go, mid) => { const q = go(); let asks = 0; for(let i = 0; i < 6; i++){ await wait(120); if(!up()) break; asks++; if(asks === 1 && mid) await mid(); yes(); } await q.catch(() => {}); await wait(60); while(up()){ yes(); await wait(60); } return st(asks); },
      pay: (a, d) => () => { openPaySupplierModal(74); document.getElementById('paySupplierAmount').value = String(a); document.getElementById('paySupplierDiscount').value = d ? String(d) : ''; return confirmPaySupplier(); },
      loan: (a, y) => () => { openSupLoanModal(74); document.getElementById('supLoanAmount').value = String(a); document.getElementById('supLoanPay').value = String(y || 0); return saveSupLoan(); } };
  });
  const E = (f, a) => p.evaluate(f, a);
  let r = await E(async () => { T.reset(1000); return T.run(T.pay(1000)); }); ok(r.bal === 0 && r.n === 1 && r.asks === 1 && r.cash === -1000, 'عام ادائیگی، ایک ہی بار پوچھا ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); return T.run(T.pay(1000), () => T.sync([T.mk(1000)])); }); ok(r.bal === 0 && r.n === 1 && r.asks === 1 && r.led === 1, 'ڈبہ کھلا، ملاپ آیا (وہی بقایا) — بقایا کم ہوا ' + JSON.stringify(r));
  r = await E(async () => { const s = T.st(0); await T.sync([T.mk(1000)]); return { bal: suppliersData[0].total_payable, led: suppliersData[0].ledgerHistory.length, n: paymentsData.length }; }); ok(r.bal === 0 && r.led === 1, 'ادائیگی کے بعد پرانا کلاؤڈ آئے تب بھی بقایا 0 رہا ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); return T.run(T.pay(400), () => T.sync([T.mk(1500)])); }); ok(r.bal === 1100 && r.n === 1 && r.asks === 2, 'بیچ میں بقایا بڑھا (1500) — دوبارہ پوچھا، 1100 ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); return T.run(T.pay(1000), () => T.sync([T.mk(0)])); }); ok(r.bal === 0 && r.wal === 1000 && r.asks === 2, 'دوسرے فون نے پہلے ہی ادا کر دیا — دوبارہ پوچھا ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); return T.run(T.pay(1300, 100), () => T.sync([T.mk(1000)])); }); ok(r.bal === 0 && r.wal === 400 && r.n === 1, 'چھوٹ + زائد رقم والٹ میں ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000, 0); return T.run(T.loan(500, 200), () => T.sync([T.mk(1000)])); }); ok(r.bal === 1300 && r.n === 2 && r.asks === 1, 'ادھار لیا + ادائیگی، ملاپ کے دوران ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); await T.run(T.pay(600)); const id = paymentsData[0].payment_id, now = JSON.parse(JSON.stringify(suppliersData)); suppliersSyncBase = JSON.parse(JSON.stringify(now)); window.__pinHook = () => T.sync(now); return T.run(() => supPmDelete(id)); }); ok(r.bal === 1000 && r.n === 0, 'حذف، PIN کے دوران ملاپ — بقایا واپس 1000 ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); await T.run(T.pay(600)); const id = paymentsData[0].payment_id, now = JSON.parse(JSON.stringify(suppliersData)); suppliersSyncBase = JSON.parse(JSON.stringify(now)); window.__pinHook = () => T.sync(now); const q = supPmEdit(id); await T.wait(120); document.getElementById('uDialogYes').click(); await T.wait(300); window.__sp.amt = '700'; await T.sync(now); document.getElementById('uDialogYes').click(); await q; await T.wait(80); const o = T.st(0); while(T.up()){ document.getElementById('uDialogYes').click(); await T.wait(60); } return o; }); ok(r.bal === 300 && r.n === 1 && r.sum === 700, 'بدلنا 600 ← 700، ملاپ کے دوران ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); return T.run(T.pay(500), async () => { suppliersData = []; }); }); ok(r.n === 0 && r.cash === 0, 'بیوپاری بیچ میں ہٹ گیا — کچھ محفوظ نہیں ' + JSON.stringify(r));
  r = await E(async () => { T.reset(1000); const q = T.pay(500)(); await T.wait(120); document.getElementById('uDialogNo').click(); await q; return T.st(1); }); ok(r.bal === 1000 && r.n === 0, '«واپس» — کچھ نہیں بدلا');
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 780 });
    await E(async () => { document.querySelectorAll('#ownerGate').forEach(x => x.remove()); T.reset(1000); T.pay(400)(); await T.wait(150); await T.sync([T.mk(1500)]); document.getElementById('uDialogYes').click(); await T.wait(300); });
    await p.screenshot({ path: OUT + '/suppay' + w + '.png' }); ok(await E(() => T.up() && document.documentElement.scrollWidth <= innerWidth + 1), 'دوبارہ پوچھنے والا ڈبہ ' + w); await E(() => document.getElementById('uDialogNo').click()); }
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
