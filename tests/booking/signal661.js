// FM#661: سگنل کی ڈنڈیاں (محفوظ / باقی)، نیٹ بند / لٹکا ہوا ہو تب بھی بل، خود محفوظ، دوہرا بل / ادائیگی (نقلی فائربیس؛ اصلی کبھی نہیں)
const L = require('./lib.js'), { ok, fs } = L, OUT = process.env.OUT || '/tmp';
(async () => {
  L.init([]); const b = await L.chromium.launch(); let mode = 'ok';
  const p = await L.phone(b, 'admin', 'Test Admin', { width: 360, height: 780 });
  await p.ctx.unroute('**/*'); await p.ctx.route('**/*', async r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue();
    if(mode === 'drop') return r.abort('internetdisconnected'); if(mode === 'hang') return; return fs.handle(r); });
  const E = (f, a) => p.evaluate(f, a), W = ms => p.waitForTimeout(ms);
  const shot = n => p.screenshot({ path: OUT + '/sig-' + n + '.png' });
  await E(() => {
    productsData[0].variants[0].sellLabor = 1; AppState.settings.trackInventory = true;
    customersData.push({ customer_id: 501, name: 'گاہک الف', phone: '', total_receivable: 0, wallet_balance: 0, walletHistory: [] }, { customer_id: 502, name: 'گاہک ب', phone: '', total_receivable: 5000, wallet_balance: 0, walletHistory: [] });
    suppliersData.push({ supplier_id: 74, name: 'بیوپاری ج', phone: '', total_payable: 90000, wallet_balance: 0, ledgerHistory: [], purchaseHistory: [] });
    openInvoicePreview = () => {}; openSupplierReceipt = openSupplierProfile = () => {}; try{ openCustomerReceipt = () => {}; }catch(e){}
    document.querySelectorAll('#ownerGate').forEach(x => x.remove()); document.getElementById('loginScreen').style.display = 'none'; document.getElementById('app').style.display = 'grid';
    window.__n = 0;
    window.bill = async (cid, q) => { const s = document.getElementById('customerSelect'); s.innerHTML = '<option value=""></option><option value="' + cid + '">x</option>'; s.value = cid; Billing.counterSale = false;
      Billing.cart = [{ variant_id: 11, name: 'آلو', label: 'بوری', qty: q, unitPrice: 50, chalanAlloc: null, laborPerUnit: 1 }]; const n = invoicesData.length, t = performance.now(); finalizeInvoice(); while(invoicesData.length === n && !document.getElementById('fmTwice661') && performance.now() - t < 1600) await new Promise(r => setTimeout(r, 10)); /* FM#682: سرور کا تالا */ return { add: invoicesData.length - n, ms: Math.round(performance.now() - t), left: Billing.cart.length }; };
    window.sig = () => { const e = document.querySelector('#mobileTopbar .fmSig'); return { c: e.className, t: e.textContent.replace('🔄', ''), on: e.querySelectorAll('i.on').length }; };
    window.dlg = k => { const m = document.getElementById('fmTwice661'); if(!m) return false; if(k) m.querySelector('[data-t="' + k + '"]').click(); return true; };
  });
  const srv = () => { let n = 0; for(const [k, d] of fs.store) if(/^invoices_\d/.test(k)) n += JSON.parse(d.fields.json.stringValue).length; return n; };
  const until = async (f, ms) => { const t = Date.now(); while(Date.now() - t < ms){ if(await f()) return Math.round((Date.now() - t) / 1000) || 1; await W(300); } return 0; };
  const green = () => E(() => / ok$/.test(sig().c) && !fmSig661.look().n);
  ok(await until(green, 25000), 'کھلتے ہی سب محفوظ — سبز ' + JSON.stringify(await E(() => sig())) + JSON.stringify(await E(() => fmSig661.look().list)));
  const s0 = srv(), i0 = await E(() => invoicesData.length), t0 = await E(() => fmSig661.look().todaySafe);
  let r = await E(() => bill(501, 5)); ok(r.add === 1, 'نیٹ ٹھیک: بل بنا ' + JSON.stringify(r));
  ok(await until(async () => srv() === s0 + 1 && await green(), 15000), 'بل سرور پر پہنچا، پھر سبز: ' + JSON.stringify(await E(() => sig()))); ok((await E(() => sig())).t.includes('آج کے ' + (t0 + 1) + ' بل محفوظ'), 'گنتی لکھی آئی'); await shot('green');
  mode = 'drop'; r = await E(() => bill(501, 7)); ok(r.add === 1 && r.ms < 1500, 'نیٹ بند: بل فوراً بنا ' + JSON.stringify(r)); r = await E(() => bill(502, 8)); ok(r.add === 1, 'نیٹ بند: اگلا بل بھی بنا');
  await W(4000); let s = await E(() => ({ s: sig(), l: fmSig661.look().list })); ok(/ no$/.test(s.s.c) && s.s.t.includes('؟') && s.l.find(x => x.k === 'bill').n === 2, 'سرخ + ؟ + 2 بل باقی ' + JSON.stringify(s)); ok(srv() === s0 + 1, 'سرور پر ابھی نہیں گئے'); await shot('red');
  await E(() => document.querySelector('#mobileTopbar [data-sig="card"]').click()); await W(300); await shot('card-red'); await E(() => document.querySelector('#fmSigCard [data-sig="go"]').click());
  ok(await until(() => E(() => { const t = document.getElementById('fmPkToast'); return !!t && t.style.display !== 'none' && /اگلا بل/.test(t.textContent); }), 14000), 'ریفریش: نیٹ نہیں تو صاف پیغام'); await E(() => document.querySelector('#fmSigCard [data-sig="x"]').click());
  mode = 'ok'; const sec = await until(async () => srv() === s0 + 3 && await green(), 45000); ok(sec, 'نیٹ آیا: بغیر کچھ دبائے ' + sec + ' سیکنڈ میں دونوں بل محفوظ، سبز ' + JSON.stringify(await E(() => sig())));
  // وہی بل دوبارہ
  r = await E(() => bill(502, 8)); ok(r.add === 0 && r.left === 1 && await E(() => dlg()), 'وہی بل دوبارہ: روکا اور بتایا'); await shot('twice-bill');
  await E(() => dlg('go')); await W(600); ok(await E(() => invoicesData.length) === i0 + 3, 'ریفریش دبایا: نیا بل نہیں بنا');
  await E(() => bill(502, 8)); await E(() => dlg('new')); await W(500); ok(await E(() => invoicesData.length) === i0 + 4, '«دوسرا بل ہے»: بن گیا'); r = await E(() => bill(502, 8)); ok(r.add === 0 && await E(() => dlg()), 'تیسری بار پھر پوچھا'); await E(() => { document.getElementById('fmTwice661').click(); });
  await W(200); ok(!(await E(() => dlg())) && await E(() => invoicesData.length) === i0 + 4, 'باہر چھونے سے بند، بل نہیں'); r = await E(() => bill(501, 9)); ok(r.add === 1 && !(await E(() => dlg())), 'مختلف بل پر کوئی سوال نہیں');
  // دوہری ادائیگی (بیوپاری)
  const pay = async a => { await E(a => { openPaySupplierModal(74); document.getElementById('paySupplierAmount').value = a; confirmPaySupplier(); }, a); await W(250); };
  const yes = async () => { await until(() => E(() => !!document.getElementById('uDialogYes')), 4000); for(let i = 0; i < 4; i++){ const c = await E(() => { const y = document.getElementById('uDialogYes'); if(y) y.click(); return !!y; }); if(!c) break; if(i) console.log('   دوبارہ پوچھا', i); await W(300); } }, st = () => E(() => ({ n: paymentsData.length, bal: suppliersData.find(x => x.supplier_id === 74).total_payable }));
  const a0 = await st(); await pay(30000); await yes(); let a1 = await st(); ok(a1.n === a0.n + 1 && a1.bal === 60000, 'پہلی ادائیگی ' + JSON.stringify(a1));
  await pay(30000); ok(await E(() => dlg()), 'وہی ادائیگی دوبارہ: «درخواست موصول ہو چکی ہے»'); await shot('twice-pay'); await E(() => dlg('go')); await W(400); a1 = await st(); ok(a1.n === a0.n + 1 && a1.bal === 60000, 'ریفریش: کچھ دوبارہ نہیں کٹا');
  await pay(30000); await E(() => dlg('new')); await W(300); await yes(); a1 = await st(); ok(a1.n === a0.n + 2 && a1.bal === 30000, '«دوسری ادائیگی ہے»: درج ہوئی ' + JSON.stringify(a1)); await pay(10000); ok(!(await E(() => dlg())), 'مختلف رقم پر سوال نہیں'); await E(() => { const n = document.getElementById('uDialogNo'); if(n) n.click(); closePaySupplierModal(); });
  const col = async a => { await E(a => { openCollectModal(502); document.getElementById('collectAmount').value = a; saveCollectReceivable(); }, a); await W(300); }, cb = () => E(() => customersData.find(x => x.customer_id === 502).total_receivable);
  await col(1000); const c1 = await cb(); await col(1000); ok(await E(() => dlg('go')) && await cb() === c1, 'گاہک کی وہی وصولی دوبارہ: نہیں کٹی');
  ok(await until(green, 20000), 'سب کے بعد پھر سبز ' + JSON.stringify(await E(() => fmSig661.look().list)));
  ok(await E(() => { const id = String(paymentsData[0].payment_id); const s = _payShard(paymentsData[0]); return !!(loadFromStorage(_xBaseKey(_payDef(s)), {}) || {})[id]; }), 'ادائیگیاں بھی سرور پر');
  // لٹکا ہوا نیٹ: جواب ہی نہیں آتا
  mode = 'hang'; r = await E(() => bill(501, 11)); ok(r.add === 1 && r.ms < 1500, 'لٹکا نیٹ: بل فوراً بنا ' + JSON.stringify(r)); await W(9500); ok(await E(() => fmSig661.weak()), 'لٹکا نیٹ کمزور پہچانا گیا');
  r = await E(() => new Promise(res => { window.__fmBillFreshAt = 0; const o = Date.now(); billStockOutPrompt(11, 0, null, 'آلو', { getAvail: () => { res(Date.now() - o); return 9e9; }, retry2: () => {} }); setTimeout(() => res(99999), 9000); })); ok(r < 3600, 'کمزور نیٹ پر سٹاک کی جانچ زیادہ سے زیادہ 3 سیکنڈ: ' + r + 'ms');
  r = await E(async () => { const n = invoicesData.length; await bill(502, 13); return invoicesData.length - n; }); ok(r === 1, 'لٹکا نیٹ: اگلا بل بھی بنا'); mode = 'ok';
  for(const w of [360, 412, 1366]){ await p.setViewportSize({ width: w, height: 780 }); await W(700); await E(() => { document.querySelectorAll('#fmSigCard,#fmTwice661').forEach(x => x.remove()); });
    ok(await E(() => { const v = [...document.querySelectorAll('.fmSig')].filter(e => e.offsetParent !== null || e.getClientRects().length); const q = v[0] && v[0].getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth + 1 && v.length === 1 && q.left >= 0 && q.right <= innerWidth + 1 && q.width > 150; }), 'نشان نظر آتا ہے، افقی اسکرول نہیں — ' + w); await shot('w' + w); }
  ok(!p.errs.length, 'کوئی ایرر نہیں ' + p.errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
