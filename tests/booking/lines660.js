// FM#660: بل کے ڈبوں کی لکیریں — ہر لکیر پوری سیاہ، ایک جیسی موٹی، کہیں مٹی ہوئی نہیں (نقلی ڈیٹا)
const { chromium } = require('playwright'); const fs = require('./mockfs.js'); const OUT = process.env.OUT || '/tmp', PAGE = process.env.PAGE || 'index.html';
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://127.0.0.1:8765/' + PAGE); await p.waitForTimeout(6000); await p.evaluate(() => { window.FM_A4_BILL = false; }); /* FM#676: یہ ٹیسٹ چھپے ہوئے تھرمل بل کا ہے */
  await p.evaluate(() => { AppState.currentRole = 'admin'; AppState.currentUser = { name: 'صدام' }; recoveryListData = []; invoicesData = [];
    const at = d => d + 'T12:00:00.000Z', W = [], P = [];
    const pay = (d, a, via, id) => { W.push({ type: 'receivable_collected', amount: a, date: d, via, at: at(d) }); P.push({ payment_id: id, direction: 'in', party_type: 'customer', party_id: 5, amount: a, biz_date: d, date: d, created_at: at(d), method: via, note: 'ریکوری لسٹ' }); };
    const items = [['سیب کالا کولو', 'پیٹی', 5, 2400, 30], ['کیلا', 'کریٹ', 12, 950, 20], ['مالٹا', 'توڑا', 8, 1850, 25], ['انار قندھاری', 'پیٹی', 3, 3600, 30], ['امرود', 'شاپر', 10, 480, 10]].map((x, i) => ({ variant_id: 11 + i, name: x[0], label: x[1], variant: x[1], qty: x[2], unitPrice: x[3], laborPerUnit: x[4], returnQty: i === 4 ? 2 : 0, returnAmount: i === 4 ? 960 : 0 }));
    const G = items.reduce((s, i) => s + i.qty * (i.unitPrice + i.laborPerUnit), 0) - 960;
    const mk = (id, d, g, its) => ({ invoice_id: id, invoice_no: 'Bill#' + id, customer_id: 5, customer_name: 'ٹیسٹ گاہک', customer_phone: '', items: its, grand_total: g, paid_amount: 0, prev_balance: 0, biz_date: d, date: d, created_at: at(d), discount: 0, status: 'completed', payment_method: 'Credit' });
    invoicesData = [mk(3, '2026-12-26', G, items), mk(2, '2026-12-25', 17000, [items[1]])];
    pay('2026-12-25', 8000, 'cash', 901); pay('2026-12-26', 14000, 'cash', 902); paymentsData = P;
    customersData = [{ customer_id: 5, name: 'ٹیسٹ گاہک', phone: '', wallet_balance: 0, total_receivable: 60000 + G, walletHistory: W, shortAdj: [] }]; window.ownerGateShow = () => {}; });
  // لکیر کی جانچ: ہر سیدھی لمبی لکیر کے پکسل — کتنی سیاہ قطاریں / کالم اور کوئی سلیٹی لکیر تو نہیں
  const scan = id => p.evaluate(id => { const c = document.getElementById(id), W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
    const L = (x, y) => { const i = (y * W + x) * 4; return (d[i] + d[i + 1] + d[i + 2]) / 3; }; const rows = [];
    for(let y = 0; y < H; y++){ let bl = 0, gr = 0; for(let x = 0; x < W; x++){ const v = L(x, y); if(v < 40) bl++; else if(v < 215) gr++; } rows.push([bl, gr]); }
    const thick = []; let run = 0, grey = 0; rows.forEach(([bl, gr]) => { if(bl > W * 0.42) run++; else { if(run) thick.push(run); run = 0; } if(gr > W * 0.42) grey++; });
    return { W, H, thick, grey, url: c.toDataURL() }; }, id);
  const save = (n, u) => require('fs').writeFileSync(OUT + '/' + n + '.png', Buffer.from(u.split(',')[1], 'base64'));
  const T = async (n, id, f, a) => { const e = await p.evaluate(async ([f, a]) => { try{ await (new Function('a', 'return (' + f + ')(a)'))(a); return ''; }catch(e){ return String(e && e.stack || e).slice(0, 300); } }, [f.toString(), a]); if(e) return ok(false, n + ' ' + e);
    const r = await scan(id); save(n, r.url); ok(r.thick.length >= 4 && Math.min(...r.thick) >= 2 && (n === 'a4' || !r.grey), n + ' ' + JSON.stringify([r.W, r.H, r.thick, 'سلیٹی ' + r.grey])); };
  const inv = a => { AppState.settings.printFontScale = a[1]; return renderInvoiceToCanvas(invoicesData[0], a[0]); };
  await T('b58', 'invoiceCanvas', inv, [58, 100]); await T('b80', 'invoiceCanvas', inv, [80, 100]); await T('b80big', 'invoiceCanvas', inv, [80, 130]);
  await T('a4', 'invoiceCanvas', () => { AppState.settings.printFontScale = 100; return renderInvoiceToA4Canvas(invoicesData[0]); });
  await T('adv', 'advOrderCanvas', () => renderAdvOrderToCanvas({ id: 7, order_id: 7, customerName: 'ٹیسٹ گاہک', customerPhone: '', createdAt: '2026-12-26T10:00:00Z', deliveryDate: '2026-12-27', date: '2026-12-26', items: invoicesData[0].items, charges: [], status: 'pending' }));
  await T('po', 'poCanvas', () => { suppliersData = [{ supplier_id: 1, name: 'ٹیسٹ بیوپاری', total_payable: 50000, purchaseHistory: [{ date: '2026-12-26', po_no: 'PO#1', total: 30000, items: invoicesData[0].items.map(i => ({ name: i.name, label: i.label, qty: i.qty, cost: i.unitPrice, variant_id: i.variant_id })) }] }]; currentPreviewPoSupplierId = 1; currentPreviewPoIdx = 0; return renderPoToCanvas(); });
  // رنگین تھیم: لکیریں متن کے رنگ میں، گم نہیں
  await p.evaluate(async () => { AppState.settings.receiptColorId = 'emerald'; await window.renderInvoiceToCanvas(invoicesData[0], 80); }); save('theme', (await scan('invoiceCanvas')).url); await p.evaluate(() => { AppState.settings.receiptColorId = 'crispbw'; });
  // فون کی اصل اسکرین
  await p.evaluate(() => { document.body.appendChild(document.getElementById('invoicePreviewModal')); const s = document.createElement('style'); s.textContent = 'body > *:not(#invoicePreviewModal){display:none!important}'; document.head.appendChild(s); });
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 860 }); await p.evaluate(() => openInvoicePreview(3)); await p.waitForTimeout(1200); await p.screenshot({ path: OUT + '/scr' + w + '.png' }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'اسکرین ' + w); }
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
