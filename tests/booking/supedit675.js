// FM#675: «بیوپاری بدلیں» / «خریداری میں ترمیم» — ڈبہ یا PIN کھلا ہو اور کلاؤڈ کا ملاپ آ جائے (نقلی ڈیٹا، اصلی فائربیس کبھی نہیں)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp', PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(6000);
  await p.evaluate(() => {
    document.querySelectorAll('#ownerGate').forEach(x => x.remove()); AppState.currentRole = 'admin'; AppState.currentUser = { name: 'T' }; window.alerts = [];
    pushSuppliersToCloud = pushFinanceToCloud = pushProductsToCloud = () => {}; openSupplierProfile = renderPartyList = () => {}; uAlert = async t => { alerts.push(t); };
    _askAdminPinForSerialMaster = async () => { if(window.__pin) await window.__pin(); return true; };
    const wait = ms => new Promise(r => setTimeout(r, ms)), J = x => JSON.parse(JSON.stringify(x)), TS = new Date('2026-12-28T06:00:00').getTime(), cfg = Object.assign(_supCfg(), { dg: null, inRemote: null });
    const line = (no, v, q, c) => ({ ck: v + '_' + no + '_' + TS, variant_id: v, name: 'S' + v, label: '', chalanNo: no, qty: q, cost: c });
    const data = () => [{ supplier_id: 1, name: 'A', total_payable: 8000, wallet_balance: 0, ledgerHistory: [], purchaseHistory: [{ poId: 'D2026-12-28', isDaily: true, date: '2026-12-28', status: 'received', items: [line(1, 11, 10, 500), line(2, 12, 10, 200)], total: 7000 }, { poId: 'PO9', date: '2026-12-20', status: 'received', items: [{ variant_id: 13, name: 'P', qty: 5, cost: 200 }], total: 1000 }] }, { supplier_id: 2, name: 'B', total_payable: 3000, wallet_balance: 0, ledgerHistory: [], purchaseHistory: [] }];
    const sync = async remote => { const of = authFirestoreFetch; authFirestoreFetch = async () => ({ ok: true, status: 200, json: async () => ({ fields: { json: { stringValue: JSON.stringify(remote) } } }) }); try{ await _fetchMergedRaw(cfg); }finally{ authFirestoreFetch = of; } };
    window.T = { wait, J, sync, data, mod: f => { const d = data(); f(d); return d; },
      reset(){ const c = (no, q, r) => ({ chalanNo: no, qty: q, origQty: q, rate: r, ts: TS, supplierId: 1, supplierName: 'A', bookedSupplierId: 1, bookedAmount: q * r, accounted: true, ratePending: false });
        productsData = [{ product_id: 1, name: 'S', variants: [{ variant_id: 11, label: '', stock: 10, chalans: [c(1, 10, 500)] }, { variant_id: 12, label: '', stock: 10, chalans: [c(2, 10, 200)] }, { variant_id: 13, label: '', stock: 0, chalans: [] }] }];
        suppliersData = data(); suppliersSyncBase = data(); cashPurchasesData = []; window.__pin = null; alerts.length = 0; },
      up(){ const o = document.getElementById('uDialogOverlay'); return !!o && o.style.display === 'flex'; }, yes(){ document.getElementById('uDialogYes').click(); },
      st(asks){ const s = id => suppliersData.find(x => x.supplier_id === id) || {}; return { a: s(1).total_payable, b: s(2).total_payable, pa: (s(1).purchaseHistory || []).map(x => x.items.length + ':' + x.total).join(), pb: (s(2).purchaseHistory || []).map(x => x.items.length + ':' + x.total).join(), asks, al: alerts.join('|') }; },
      async run(go, prep, mid){ const q = go(); await wait(120); prep(); if(mid && mid[0]) await mid[0](); T.yes(); let asks = 0; for(let i = 0; i < 5; i++){ await wait(120); if(!T.up()) break; asks++; if(asks === 1 && mid && mid[1]) await mid[1](); if(asks === 2 && window.__shot) return; T.yes(); } await q; await wait(50); return T.st(asks); } };
    window.chg = i => () => supChangePurchaseSupplier(1, i); window.ed = i => () => supEditPurchase(1, i);
  });
  const E = f => p.evaluate(f); let r; const same = 'صرف ملاپ (وہی بقایا)';
  r = await E(async () => { T.reset(); return T.run(chg(0), () => { __scTo = 2; __scSel.delete(1); }); }); ok(r.a === 3000 && r.b === 8000 && r.pb === '1:5000' && r.asks === 1, 'بیوپاری بدلیں، عام: ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(chg(0), () => { __scTo = 2; __scSel.delete(1); }, [() => T.sync(T.data()), () => T.sync(T.data())]); }); ok(r.a === 3000 && r.b === 8000 && r.pa === '1:2000,1:1000' && r.pb === '1:5000' && r.asks === 1, 'بیوپاری بدلیں، ' + same + ': ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(chg(1), () => { __scTo = 2; }, [null, () => T.sync(T.data())]); }); ok(r.a === 7000 && r.b === 4000 && r.pa === '2:7000' && r.pb === '1:1000', 'پورا آرڈر منتقل، ' + same + ': ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(chg(1), () => { __scTo = 2; }, [null, () => T.sync(T.mod(d => { d[1].total_payable = 5000; }))]); }); ok(r.a === 7000 && r.b === 6000 && r.asks === 2, 'نئے بیوپاری کا بقایا بیچ میں بدلا: دوبارہ پوچھا ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(chg(1), () => { __scTo = 2; }, [null, () => T.sync(T.mod(d => { d[0].purchaseHistory.unshift({ poId: 'PO10', date: '2026-12-29', status: 'received', items: [{ variant_id: 13, name: 'P', qty: 1, cost: 50 }], total: 50 }); }))]); }); ok(r.b === 4000 && r.pb === '1:1000' && /1:50/.test(r.pa) && !/1:1000/.test(r.pa), 'بیچ میں نئی خریداری اوپر آئی: صحیح والی ہی منتقل ہوئی ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(chg(1), () => { __scTo = 2; }, [null, () => { suppliersData = T.mod(d => { d[0].purchaseHistory.splice(1, 1); d[0].total_payable = 7000; }); }]); }); ok(r.a === 7000 && r.b === 3000 && r.pb === '' && /ابھی بدل گئی/.test(r.al), 'خریداری پہلے ہی ہٹ گئی: کچھ محفوظ نہیں ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(ed(0), () => { __pe2.rate[0] = '450'; }); }); ok(r.a === 7500 && r.asks === 1, 'ترمیم 500 ← 450، عام: ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); window.__pin = () => T.sync(T.data()); return T.run(ed(0), () => { __pe2.rate[0] = '450'; }, [() => T.sync(T.data()), () => T.sync(T.data())]); }); ok(r.a === 7500 && r.asks === 1, 'ترمیم، ہر ڈبے اور PIN کے دوران ملاپ: ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); window.__pin = () => T.sync(T.data()); const x = await T.run(ed(1), () => { __pe2.rate[0] = '300'; }); x.note = suppliersData[0].ledgerHistory[0].note; return x; }); ok(r.a === 8500 && /1:1500/.test(r.pa) && /200→300/.test(r.note), 'عام آرڈر کا ریٹ 200 ← 300، PIN کے دوران ملاپ: ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); window.__pin = () => T.sync(T.data()); return T.run(ed(0), () => { __pe2.del.add(1); }); }); ok(r.a === 6000 && r.pa === '1:5000,1:1000', 'لائن ہٹائی، PIN کے دوران ملاپ: ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); return T.run(ed(1), () => { __pe2.rate[0] = '300'; }, [null, () => T.sync(T.mod(d => { d[0].total_payable = 9000; }))]); }); ok(r.a === 9500 && r.asks === 2, 'ترمیم: بقایا بیچ میں بدلا، دوبارہ پوچھا ' + JSON.stringify(r));
  r = await E(async () => { T.reset(); window.__pin = () => { suppliersData = T.mod(d => { d[0].purchaseHistory[1].items[0].cost = 250; d[0].purchaseHistory[1].total = 1250; d[0].total_payable = 8250; }); }; return T.run(ed(1), () => { __pe2.rate[0] = '300'; }); }); ok(r.a === 8250 && /ابھی بدل گئی/.test(r.al), 'دوسرے فون نے پہلے ہی ریٹ بدل دیا: اس پر دوسرا ریٹ نہیں چڑھا ' + JSON.stringify(r));
  await E(async () => { T.reset(); window.__shot = 1; await T.run(chg(1), () => { __scTo = 2; }, [null, () => T.sync(T.mod(d => { d[1].total_payable = 5000; }))]); }); await p.screenshot({ path: OUT + '/supedit.png' });
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 780 }); ok(await E(() => T.up() && document.documentElement.scrollWidth <= innerWidth + 1), 'دوبارہ پوچھنے والا ڈبہ ' + w); }
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
