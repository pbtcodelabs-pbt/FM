// 📄 FM#691: «بقایا رپورٹ» — حساب ریکوری لسٹ جیسا، A4 PDF کے صفحے، ایک گاہک کی پرچی، ڈیٹا نہ بدلے (نقلی دکان)
// JSPDF=<jspdf.umd.min.js کا پتہ> ہو تو اصل PDF بھی بنتی ہے؛ تصویریں OUT میں
const { chromium, ok, init, phone } = require('./lib.js'); const FS = require('fs'), OUT = process.env.OUT || '/tmp', JS = process.env.JSPDF;
(async () => {
  const b = await chromium.launch(); init([]); const A = await phone(b, 'admin', 'Saddam Hussain', { width: 360, height: 780 });
  if(JS) await A.addScriptTag({ path: JS });
  await A.evaluate(() => { window.ownerGateShow = () => {}; document.querySelectorAll('#ownerGate').forEach(x => x.remove()); const st = document.createElement('style'); st.textContent = '#ownerGate,#loginScreen,#trialReminderToast,#uDialogOverlay,#fmDg618o,#appUpdOv{display:none!important}'; document.head.appendChild(st); document.body.classList.add('role-admin'); document.getElementById('app').style.display = 'grid';
    const T = bizDateKey(), y = new Date(T + 'T12:00:00'); y.setDate(y.getDate() - 1); const Y = localDateKey(y); window.T0 = T; window.Y0 = Y; const names = ['حاجی محمد اسلم', '8=waseem king', 'ملک ثاقب رضا سبزی والے', 'عبدالرحمن', 'Bilal Traders', 'چوہدری محمد اشرف پرویز اینڈ سنز لاہور والے'];
    customersData = []; invoicesData = []; recoveryListData = []; paymentsData = []; let iid = 1;
    const bill = (c, d, amt) => { invoicesData.push({ invoice_id: iid, invoice_no: 'Bill#' + iid++, customer_id: c.customer_id, customer_name: c.name, items: [], subtotal: amt, discount: 0, grand_total: amt, amount_due: amt, paid_now: 0, cash_received_now: 0, wallet_applied: 0, status: 'completed', created_at: d + 'T08:00:00.000Z', biz_date: d }); c.total_receivable += amt; };
    const got = (c, d, amt) => { c.walletHistory.push({ type: 'receivable_collected', amount: amt, date: d, via: 'cash', at: d + 'T09:00:00.000Z' }); c.total_receivable -= amt; };
    for(let i = 1; i <= 80; i++){ const c = { customer_id: i, name: names[i - 1] || 'گاہک نمبر ' + i, phone: i % 2 ? '0300123' + String(1000 + i) : '', wallet_balance: 0, walletHistory: [], total_receivable: i * 1000 }; customersData.push(c);
      if(i <= 30){ bill(c, Y, 10000); got(c, T, 8000); bill(c, T, 5000); } }
    customersData[2].total_receivable += 1238063; customersData[79].total_receivable = 0; // 80واں: بقایا نہیں، آج کچھ نہیں
    customersData[78].total_receivable = 0; customersData[78].wallet_balance = 700; persistAllData(); goTo('dailyRecovery'); });
  const before = await A.evaluate(() => JSON.stringify([customersData, invoicesData, recoveryListData, paymentsData]));
  await A.waitForTimeout(800); await A.screenshot({ path: OUT + '/br-0.png' });
  ok(await A.evaluate(() => [...document.querySelectorAll('#drDayBar button')].filter(x => /بقایا رپورٹ/.test(x.textContent)).length === 1 && typeof printDailyRecoveryReport === 'undefined' && typeof shareDailyRecoveryImage === 'undefined'), 'ریکوری لسٹ: ایک سبز بٹن، پرانا PDF / شیئر ختم');
  await A.click('#drDayBar button:has-text("بقایا رپورٹ")'); await A.waitForTimeout(1500); await A.screenshot({ path: OUT + '/br-1.png' });
  const R = await A.evaluate(() => { const r = fmBal691.calc(), a = r.rows.find(x => x.id === 1); return { n: r.rows.length, a: [a.open, a.bill, a.total, a.rec, a.left, a.due], t: r.t, same: r.rows.every(x => { const d = drCustomerDay(x.c, bizDateKey()); return d.openingBalance === x.open && d.finalBalance === x.left && d.todayGoods === x.bill && d.todayRecovery === x.rec; }), sum: customersData.reduce((s, c) => s + c.total_receivable, 0) }; });
  ok(R.n === 78, 'صرف بقایا یا آج والے گاہک: ' + R.n); ok(R.a.join() === '11000,5000,16000,8000,8000,7000', 'سابقہ 11,000 + آج 5,000 − وصولی 8,000 = 8,000، بل کا بقایا 7,000 — ' + R.a);
  ok(R.same && R.t.left === R.sum, 'ہر رقم ریکوری لسٹ جیسی، کل بقایا کھاتے کے برابر ' + R.t.left);
  const fit = () => A.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('#fmBalModal button,#fmBalModal b,#fmBalModal span')].every(e => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -1 && r.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 2) || getComputedStyle(e).display === 'inline'; }));
  for(const w of [360, 412, 1366]){ await A.setViewportSize({ width: w, height: 800 }); await A.waitForTimeout(200); ok(await fit(), w + ' پر کچھ کٹا یا باہر نہیں'); if(w > 1000) await A.screenshot({ path: OUT + '/br-pc.png' }); } await A.setViewportSize({ width: 360, height: 780 });
  const P = await A.evaluate(() => fmBal691.pages().map(c => c.toDataURL('image/jpeg', .85))); P.forEach((d, i) => FS.writeFileSync(OUT + '/br-p' + (i + 1) + '.jpg', Buffer.from(d.split(',')[1], 'base64'))); ok(P.length >= 2 && P.length <= 4, 'A4 صفحے: ' + P.length);
  await A.click('#fmBalTools [data-o="today"]'); ok(await A.evaluate(() => document.querySelectorAll('#fmBalBody .hd').length === 30), '«آج والے»: 30'); await A.click('#fmBalTools [data-o="all"]');
  await A.fill('#fmBalQ', 'waseem'); ok(await A.evaluate(() => document.querySelectorAll('#fmBalBody .hd').length === 1), 'نام سے تلاش'); await A.fill('#fmBalQ', '');
  await A.click('#fmBalBody [data-c="3"]'); await A.waitForTimeout(300); await A.screenshot({ path: OUT + '/br-2.png' }); ok(await A.evaluate(() => /1,248,063/.test(document.querySelector('#fmBalBody .big').textContent)), 'نام دبایا: اسی گاہک کی پرچی'); ok(await fit(), 'پرچی میں کچھ کٹا نہیں');
  FS.writeFileSync(OUT + '/br-slip.jpg', Buffer.from((await A.evaluate(() => fmBal691.slip().toDataURL('image/jpeg', .9))).split(',')[1], 'base64'));
  await A.evaluate(() => { window.SH = []; navigator.canShare = () => true; navigator.share = async o => { SH.push([o.files[0].name, o.files[0].type, o.files[0].size]); }; });
  await A.waitForTimeout(2500); await A.click('#fmBalFoot [data-g="img"]'); await A.waitForTimeout(300); ok(await A.evaluate(() => SH.length === 1 && SH[0][1] === 'image/jpeg' && SH[0][2] > 20000), 'پرچی کی تصویر شیئر: ' + JSON.stringify(await A.evaluate(() => SH)));
  await A.evaluate(() => { customersData.find(c => c.customer_id === 3).total_receivable -= 100; }); await A.click('#fmBalFoot [data-g="img"]'); await A.waitForTimeout(2000); ok(await A.evaluate(() => SH.length === 2 && /1,247,963/.test(document.querySelector('#fmBalBody .big').textContent)), 'بیچ میں بقایا بدلا: تازہ رقم ہی گئی'); await A.evaluate(() => { customersData.find(c => c.customer_id === 3).total_receivable += 100; });
  await A.click('#fmBalBack'); ok(await A.evaluate(() => document.querySelectorAll('#fmBalBody .hd').length === 78), '«سب گاہک» پر واپس');
  if(JS){ await A.waitForTimeout(4000); const n0 = await A.evaluate(() => SH.length); await A.click('#fmBalFoot [data-g="pdf"]'); await A.waitForTimeout(500); const s = await A.evaluate(() => SH[SH.length - 1]); ok(s && s[1] === 'application/pdf' && s[2] > 50000 && s[2] < 5e6 && (await A.evaluate(() => SH.length)) === n0 + 1, 'فہرست کی PDF شیئر ' + s);
    const d = await A.evaluate(async () => { const f = await fmBal691.make('pdf'); return await new Promise(y => { const r = new FileReader(); r.onload = () => y(r.result); r.readAsDataURL(f); }); }); FS.writeFileSync(OUT + '/br.pdf', Buffer.from(d.split(',')[1], 'base64')); }
  await A.evaluate(() => fmBalDay(Y0)); await A.waitForTimeout(200); ok(await A.evaluate(() => { const a = fmBal691.calc().rows.find(x => x.id === 1); return [a.open, a.bill, a.rec, a.left].join() === '1000,10000,0,11000' && /اس دن کا بل/.test(document.getElementById('fmBalBody').textContent); }), 'گزشتہ کل: اس دن کا اپنا حساب');
  await A.evaluate(() => openBalReport(null, 79)); ok(await A.evaluate(() => /ایڈوانس جمع/.test(document.getElementById('fmBalBody').textContent)), 'ایڈوانس والا گاہک: ایڈوانس الگ');
  await A.goBack(); await A.waitForTimeout(400); ok(await A.evaluate(() => !document.getElementById('fmBalModal').classList.contains('show')), 'بیک بٹن سے بند');
  ok(await A.evaluate(b4 => JSON.stringify([customersData, invoicesData, recoveryListData, paymentsData]) === b4, before), 'کوئی رقم یا ریکارڈ نہیں بدلا');
  ok(!A.errs.length, 'کوئی ایرر نہیں ' + A.errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
