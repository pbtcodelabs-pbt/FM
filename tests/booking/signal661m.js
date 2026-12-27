// FM#661: منشی کا فون — نیٹ بند پر بکنگ اور وصولی «باقی» دکھیں، نیٹ آتے ہی خود پہنچیں (نقلی فائربیس؛ اصلی کبھی نہیں)
const L = require('./lib.js'), { ok, fs } = L, OUT = process.env.OUT || '/tmp';
(async () => {
  L.init([]); const b = await L.chromium.launch(); let mode = 'ok';
  const p = await L.phone(b, 'salesman', 'منشی', { width: 360, height: 780 });
  await p.ctx.unroute('**/*'); await p.ctx.route('**/*', async r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return mode === 'drop' ? r.abort('internetdisconnected') : fs.handle(r); });
  const E = (f, a) => p.evaluate(f, a), until = async (f, ms) => { const t = Date.now(); while(Date.now() - t < ms){ if(await f()) return Math.round((Date.now() - t) / 1000) || 1; await p.waitForTimeout(300); } return 0; };
  await E(() => { invoicesData = []; customersData.push({ customer_id: 501, name: 'گاہک الف', phone: '', total_receivable: 9000, wallet_balance: 0, walletHistory: [] }); document.querySelectorAll('#ownerGate').forEach(x => x.remove()); document.getElementById('loginScreen').style.display = 'none'; document.getElementById('app').style.display = 'grid'; });
  const S = () => E(() => ({ c: document.querySelector('#mobileTopbar .fmSig').className, t: document.querySelector('#mobileTopbar .fmSig').textContent, l: fmSig661.look().list }));
  await L.add(p, 'گاہک الف', 5, 'منشی'); ok(await until(() => E(() => fmSig661.look().n === 0 && fmSig661.look().bookSafe === 1), 20000), 'بکنگ محفوظ گنی گئی ' + JSON.stringify(await S()));
  mode = 'drop'; await L.add(p, 'گاہک ب', 6, 'منشی'); await E(() => { const c = customersData.find(x => x.customer_id === 501); recoveryListData.unshift({ id: 9001, customer_id: 501, customerName: c.name, amount: 700, methods: [], method: 'cash', employeeName: 'منشی', status: 'pending', createdAt: new Date().toISOString(), bizDate: bizCurrentDate() }); pushRecoveryListToCloud(); });
  await p.waitForTimeout(3800); let s = await S(); ok(/ no$/.test(s.c) && s.l.some(x => x.k === 'book') && s.l.some(x => x.k === 'rec'), 'نیٹ بند: بکنگ + وصولی باقی ' + JSON.stringify(s)); await p.screenshot({ path: OUT + '/sig-munshi.png' });
  ok(await E(() => !document.getElementById('advSyncPill600') && !document.getElementById('pbSyncPill') && !document.getElementById('fmStk638p')), 'پرانی پٹیاں نہیں');
  mode = 'ok'; const sec = await until(() => E(() => fmSig661.look().n === 0), 50000); const rl = fs.store.get('recoveryList'); ok(sec && rl && /9001/.test(rl.fields.json.stringValue), 'نیٹ آیا: ' + sec + ' سیکنڈ میں خود محفوظ، وصولی سرور پر');
  ok(await E(() => { const o = advanceOrdersData.length; return o === 2; }), 'دو ہی بکنگ (دوہری نہیں)'); await p.waitForTimeout(3300); s = await S(); ok(/ ok$/.test(s.c), 'سبز ' + s.t);
  ok(!p.errs.length, 'کوئی ایرر نہیں ' + p.errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
