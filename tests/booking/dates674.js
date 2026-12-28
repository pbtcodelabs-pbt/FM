// FM#674 «تازہ ترین رپورٹ»: تاریخ کی فہرست + گزرے دن کی رپورٹ محفوظ (دوبارہ جمع تفریق نہیں)۔ نقلی دکان، نقلی فائربیس، اصلی کبھی نہیں
const { chromium, fs, ok, init, phone } = require('./lib.js'); const OUT = process.env.OUT || '/tmp';
(async () => {
  const b = await chromium.launch(); init([]);
  const setup = async p => { await p.evaluate(() => {
    window.ownerGateShow = () => {}; const st = document.createElement('style'); st.textContent = '#ownerGate,#loginScreen,#trialReminderToast,#uDialogOverlay,#fmDg618o{display:none!important}'; document.head.appendChild(st); document.getElementById('app').style.display = 'grid'; goTo('home');
    [fetchInvoicesFromCloud, fetchFinanceFromCloud, fetchCustomersFromCloud, fetchSuppliersFromCloud, fetchProductsFromCloud, fetchRecoveryListFromCloud, paySyncAll, extraSyncOne, pushInvoicesToCloud, pushCustomersToCloud, pushSuppliersToCloud, invSyncAll] = Array(12).fill(async () => true); window._bkFreshen590 = async () => true;
    const _D = Date; const base = new _D(); base.setHours(14, 0, 0, 0); let off = base - _D.now(); // دوپہر 2 بجے: رات 1 سے پہلے چلانے پر بھی ٹیسٹ یکساں
    window.Date = class extends _D { constructor(...a){ if(a.length) super(...a); else super(_D.now() + off); } static now(){ return _D.now() + off; } }; window.shift = h => { off += h * 36e5; };
    window.key = n => { const t = new Date(); t.setDate(t.getDate() - n); return localDateKey(t); }; window.sh = () => document.getElementById('fmDr664').shadowRoot; window.pg = () => sh().querySelector('.pg').innerText;
  }); };
  const p = await phone(b, 'admin', 'صدام حسین', { width: 360, height: 780 }); await setup(p); const E = (f, a) => p.evaluate(f, a), tap = async q => { await E(q => sh().querySelector(q).click(), q); await p.waitForTimeout(150); };
  await E(() => {
    const at = (n, h) => { const t = new Date(); t.setDate(t.getDate() - n); t.setHours(h, 5, 0, 0); return t; };
    customersData = [1, 2, 3].map(i => ({ customer_id: i, name: ['وسیم', 'جنگی', 'یوسف'][i - 1], total_receivable: 20000, wallet_balance: 0, walletHistory: [], shortAdj: [] }));
    suppliersData = [{ supplier_id: 1, name: 'ملک برادرز', total_payable: 80000, wallet_balance: 0, purchaseHistory: [] }];
    const v = productsData[0].variants[0], ch = (no, n, q, o) => ({ chalanNo: no, qty: o, origQty: q, rate: 500, ts: at(n, 5).getTime(), supplierId: 1, supplierName: 'ملک برادرز', bookedAmount: q * 500, accounted: true });
    v.chalans = [ch(1, 1, 100, 2), ch(2, 0, 60, 50)]; v.stock = 52;
    const bill = (id, c, n, q, g, o) => ({ invoice_id: id, invoice_no: 'Bill#' + id, customer_id: c, customer_name: customersData[c - 1].name, sold_by: 'صدام', items: [{ variant_id: 11, name: 'آلو', label: 'بوری', qty: q, unitPrice: g / q }], discount: 0, discount_type: '', grand_total: g, cash_received_now: 0, wallet_applied: 0, previous_balance: 20000, new_balance: 20000 + g, carry_prev: 0, carry_auto: 0, status: 'completed', created_at: at(n, 9).toISOString(), biz_date: key(n), ...o });
    invoicesData = [bill(1, 1, 1, 60, 36000), bill(2, 2, 1, 38, 22800, { carry_prev: 980, carry_auto: 800 }), bill(3, 3, 0, 10, 6000)];
    paymentsData = [{ payment_id: 1, party_type: 'supplier', party_id: 1, party_name: 'ملک برادرز', direction: 'out', amount: 10000, method: 'Cash', biz_date: key(0), date: key(0), created_at: at(0, 10).toISOString() }]; recoveryListData = []; expenseData = [{ id: 1, name: 'چائے', amount: 300, date: key(1) }]; cashPurchasesData = []; advanceOrdersData = []; financeDummy.cashInHand = 0;
  });
  const snap = () => E(() => JSON.stringify([invoicesData, paymentsData, customersData, suppliersData, productsData, expenseData])); const s0 = await snap();
  await E(() => fmDayRepOpen()); await p.waitForTimeout(2200);
  const srv = fs.store.get('dayReps'), y = await E(() => key(1)), f = 'd' + y.replace(/-/g, '');
  ok(srv && srv.fields[f] && srv.fields[f].stringValue.length < 6000, 'کل کا دن سرور پر محفوظ ہوا، سائز ' + (srv && srv.fields[f] && srv.fields[f].stringValue.length)); ok(Object.keys(srv.fields).length === 1, 'آج کا چلتا دن محفوظ نہیں ہوا');
  ok(await snap() === s0, 'بل، بقایا، سٹاک میں کچھ نہیں بدلا');
  let r = await E(() => { const z = sh().querySelector('.dt'), k = [...z.children].map(x => [x.innerText, x.getBoundingClientRect().left]); return { t: z.innerText.replace(/\s/g, ''), dayRight: k[0][1] > k[1][1], top: sh().querySelectorAll('.top0 [data-a="dates"]').length, n: sh().querySelectorAll('.top0 [data-a^="day:"]').length, w: /آج|گزشتہ کل/.test(sh().querySelector('.top0').innerText) }; });
  ok(r.dayRight && !r.top && /\d\d-\d\d-\d{4}▾$/.test(r.t) && !r.n && !r.w, 'گولی خود فہرست ہے، دن دائیں، اوپر کی پٹی میں کوئی تاریخ نہیں؛ «آج / گزشتہ کل» ختم ' + JSON.stringify(r));
  await p.screenshot({ path: OUT + '/d-top.png' });
  await tap('[data-a="dates"]'); await tap(`.dl [data-a="day:${y}"]`); let one = await E(() => pg());
  ok(/2 باقی/.test(one) && /980/.test(one) && /رپورٹ میں 1 خرابی ملی ہے/.test(one.replace(/\s+/g, ' ')), 'کل کی رپورٹ: 2 نگ باقی، سرخ بل'); ok(/60,000/.test(one) && !/80,000/.test(one), 'بیوپاری کا بقایا کل رات والا (آج کا مال اور ادائیگی نکال کر)');
  // اگلے دن کا کام اور پرانے بل کی درستی: محفوظ رپورٹ ہلنی نہیں چاہیے
  await E(() => { invoicesData[1].carry_prev = 800; invoicesData[0].grand_total = 1; productsData[0].variants[0].stock = 7; suppliersData[0].total_payable = 5; expenseData.push({ id: 2, name: 'x', amount: 999, date: key(1) }); }); await p.waitForTimeout(3300);
  ok(await E(() => pg()) === one, 'پرانا بل، سٹاک، بقایا، خرچہ بدلا: اس دن کی رپورٹ ویسی کی ویسی'); await tap('[data-a="pull"]'); await p.waitForTimeout(1500); ok(await E(() => pg()) === one, 'ریفریش پر بھی ویسی');
  // کئی دن: فہرست، پرانا دن، 30 کی حد
  await E(() => { const o = fmDayRep664.reps(), y = o[key(1)]; for(let k = 2; k <= 29; k++) o[key(k)] = Object.assign({}, y, { left: k }); }); await tap('[data-a="dates"]');
  r = await E(() => { const x = sh().querySelector('.dl'), a = [...x.children], q = x.getBoundingClientRect(), s = a.map(z => z.dataset.a); return { n: a.length, sorted: s.join() === s.slice().sort().join(), last: s[s.length - 1] === 'day:' + key(0), on: x.querySelectorAll('.on').length, inside: q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight, scroll: x.scrollHeight > x.clientHeight, side: a.every(z => z.children[0].getBoundingClientRect().left > z.children[1].getBoundingClientRect().right) }; });
  ok(r.n === 30 && r.sorted && r.last && r.on === 1 && r.inside && r.scroll && r.side, 'فہرست: ' + JSON.stringify(r)); await p.screenshot({ path: OUT + '/d-list.png' });
  await E(() => sh().querySelector('.box').click()); ok(await E(() => sh().querySelector('.dl').hidden), 'باہر ٹچ سے فہرست بند'); r = await E(() => { const x = sh(), d = x.querySelector('.dl'); x.querySelector('.dt').click(); const a = d.getBoundingClientRect(), g = x.querySelector('.dt').getBoundingClientRect(); return Math.abs(a.top - g.bottom) < 1 && Math.abs(a.left - g.left) < 1 && Math.abs(a.width - g.width) < 1 && [...d.children].every(b => b.scrollWidth <= b.clientWidth) && (() => { const m = b => [0, 1].map(k => b.children[k].getBoundingClientRect()), p = m(x.querySelector('.dt')), l = m(d.querySelector('.on')); return [0, 1].every(k => d.querySelector('.on').children[k].innerText === x.querySelector('.dt').children[k].innerText) && [0, 1].every(k => Math.abs(p[k].left - l[k].left) < 1.5 && Math.abs(p[k].width - l[k].width) < 1.5); })(); }); ok(r, 'فہرست گولی کے عین نیچے، چوڑائی برابر؛ دن اور تاریخ اسی سائز، اسی فاصلے پر'); r = await E(() => { const g = sh().querySelector('.pg'), t = q => g.querySelector(q).getBoundingClientRect().top; return t('table') < t('.cw') && t('.cw') < t('.cards') && t('.cards') < t('.sum') && t('.sum') < t('footer'); }); ok(r, 'ترتیب: بل، بیوپاری، کیش، پھر سب خلاصے'); await E(() => sh().querySelector('.dt').click());
  await tap('[data-a="dates"]'); await tap(`.dl [data-a="day:${await E(() => key(6))}"]`); r = await E(() => pg()); ok(/6 باقی/.test(r) && /اس دن کے بل/.test(r) && !/کل کے بل \(/.test(r), 'پرانا دن: اپنا ہی سٹاک، «اس دن» لکھا'); await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/d-old.png' });
  // اگلا دن: آج والا دن محفوظ، سرور پر 31واں دن خود ہٹے
  for(let k = 3; k < 34; k++) fs.store.get('dayReps').fields['d2025' + String(100 + k * 3).slice(-2).replace(/^(..)$/, '10') + String(k % 28 + 1).padStart(2, '0')] = { stringValue: 'x' };
  await E(() => shift(24)); await E(() => fmDayRep664.keep(true)); const k2 = Object.keys(fs.store.get('dayReps').fields).filter(x => /^d\d{8}$/.test(x)); ok(k2.length <= 30 && k2.includes('d' + (await E(() => key(1))).replace(/-/g, '')) && k2.includes(f), 'اگلے دن نیا دن محفوظ، سرور پر زیادہ سے زیادہ 30: ' + k2.length);
  // دوسرا فون: اپنا حساب نہیں بناتا، سرور والا ہی لیتا ہے
  const at0 = srv.fields[f].stringValue; const p2 = await phone(b, 'admin', 'صدام حسین', { width: 412, height: 860 }); await setup(p2); await p2.evaluate(() => fmDayRepOpen()); await p2.waitForTimeout(2000);
  ok(await p2.evaluate(y => !!fmDayRep664.reps()[y] && fmDayRep664.reps()[y].left === 2, y) && fs.store.get('dayReps').fields[f].stringValue === at0, 'دوسرے فون پر وہی محفوظ رپورٹ، سرور والی نہیں بدلی');
  // نیٹ / سرور خراب: ادھورا دن کبھی محفوظ نہیں
  const p3 = await phone(b, 'admin', 'صدام حسین', { width: 1366, height: 780 }); await setup(p3); r = await p3.evaluate(async () => { shift(48); const a = authFirestoreFetch; const n = Object.keys(fmDayRep664.reps()).length; authFirestoreFetch = async () => new Response('', { status: 503 }); const x = await fmDayRep664.keep(true); authFirestoreFetch = a; return [x, Object.keys(fmDayRep664.reps()).length === n]; }); ok(r[0] === false && r[1], 'سرور نہ ملے تو دن محفوظ نہیں ہوتا');
  await p3.evaluate(() => { fmDayRepOpen(); }); await p3.waitForTimeout(1500); await p3.evaluate(() => sh().querySelector('[data-a="dates"]').click()); await p3.waitForTimeout(200); await p3.screenshot({ path: OUT + '/d-pc.png' }); ok(await p3.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'کمپیوٹر: افقی اسکرول نہیں');
  ok(![p, p2, p3].some(x => x.errs.length), 'کوئی ایرر نہیں ' + [p, p2, p3].map(x => x.errs).join(' | ')); await b.close();
})();
