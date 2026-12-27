// 💰 سرور کا بقایا (fmBal981): دو نئے فون + (OLD=پتہ ہو تو) ایک پرانے ورژن والا فون۔ نقلی فائربیس، اصلی کبھی نہیں۔ SEED=نمبر سے بے ترتیب سلسلہ بدلتا ہے
const { chromium } = require('playwright'); const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const OLD = process.env.OLD, N = Number(process.env.N || 60); let sd = Number(process.env.SEED || 1); const rnd = n => { sd = (sd * 1103515245 + 12345) % 2147483648; return Math.floor(sd / 2147483648 * n); };
const C = [1, 2, 3].map(i => ({ customer_id: 100 + i, name: 'گاہک' + i, phone: '', total_receivable: i * 10000, wallet_balance: 0, walletHistory: [] })), SP = [1, 2].map(i => ({ supplier_id: 200 + i, name: 'بیوپاری' + i, phone: '', total_payable: i * 5000, wallet_balance: 0, ledgerHistory: [], purchaseHistory: [] }));
const put = (id, a, f) => fs.store.set(id, { fields: Object.assign({ json: { stringValue: JSON.stringify(a) } }, f), updateTime: '2026-12-20T00:00:00.00000' + id.length + 'Z' });
put('customers', C, { nextCustomerId: { integerValue: '104' } }); put('suppliers', SP, { nextSupplierId: { integerValue: '203' } });
const srv = k => { const d = fs.store.get('balLive'); return fs.num(d.fields.s.mapValue.fields[k]); }, r2 = n => Math.round(n * 100) / 100;
async function phone(b, role, url){
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 } }), net = { off: false };
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : net.off ? r.abort() : fs.handle(r); });
  await ctx.addInitScript(() => { localStorage.setItem('fmStk638_auto', 'go638'); localStorage.setItem('fmAoSrv_auto', 'goAo1'); if(!localStorage.getItem('testAuto')) localStorage.setItem('fmBal981_auto', 'goBal1'); });
  const p = await ctx.newPage(); p.errs = []; p.net = net; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept()); p.role = role; p.old = !!url;
  await p.goto(url || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(5000); await login(p); return p;
}
const login = p => p.evaluate(async role => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name: role }; if(!customersData.some(c => c.customer_id === 101)){ customersSyncBase = suppliersSyncBase = null; customersData = []; suppliersData = []; } await fetchCustomersFromCloud(true); await fetchSuppliersFromCloud(true); }, p.role);
const E = (p, f, a) => p.evaluate(f, a);
const chg = (p, id, d, push = true) => E(p, ([id, d, push]) => { const isC = id < 200, r = (isC ? customersData : suppliersData).find(x => (isC ? x.customer_id : x.supplier_id) === id), f = isC ? 'total_receivable' : 'total_payable'; r[f] = Math.round((r[f] + d) * 100) / 100; persistAllData(); if(push) return (isC ? pushCustomersToCloud() : pushSuppliersToCloud()).catch(() => 0); }, [id, d, push]);
const sync = async (...ps) => { for(let k = 0; k < 3; k++) for(const p of ps) await E(p, async () => { await pushCustomersToCloud(); await pushSuppliersToCloud(); await fetchCustomersFromCloud(true); await fetchSuppliersFromCloud(true); if(window.fmBal981){ await fmBal981.absorb(); await fmBal981.flush(true); await fmBal981.pull(); } }); };
const bal = (p, id) => E(p, id => { const isC = id < 200, r = (isC ? customersData : suppliersData).find(x => (isC ? x.customer_id : x.supplier_id) === id); return r && (isC ? r.total_receivable : r.total_payable); }, id), key = id => (id < 200 ? 'c' : 's') + id + 't';
(async () => {
  const b = await chromium.launch(), ps = await Promise.all([phone(b, 'admin'), phone(b, 'salesman'), ...(OLD ? [phone(b, 'admin', OLD)] : [])]), [A, B, O] = ps;
  ok(await bal(A, 101) === 10000 && await bal(B, 202) === 10000, 'شروع میں رقم درست');
  // چالو ہونے سے پہلے B کا نیٹ بند، 700 کا بل — نہ گیا فرق
  B.net.off = true; await chg(B, 101, 700);
  await chg(A, 102, 500); await E(A, () => fmBal981.seed()); ok(srv('c102t') === 20500 && srv('c101t') === 10000 && srv('s202t') === 10000, 'چالو: بنیاد کلاؤڈ والی');
  B.net.off = false; await sync(B, A, B); ok(srv('c101t') === 10700 && await bal(A, 101) === 10700 && await bal(B, 101) === 10700, 'چالو ہونے سے پہلے کا رکا فرق ایک ہی بار پہنچا ' + srv('c101t'));
  await Promise.all([chg(A, 101, -3000), chg(B, 101, 5000)]); await sync(A, B); ok(srv('c101t') === 12700 && await bal(A, 101) === 12700 && await bal(B, 101) === 12700, 'ایک ساتھ: ایک فون نے وصولی، دوسرے نے بل ' + srv('c101t'));
  fs.flags.loseCommitResponse = 2; await chg(A, 201, 1000); await sync(A, B); ok(srv('s201t') === 6000 && await bal(B, 201) === 6000, 'جواب دو بار گم ہوا، پھر بھی ایک ہی بار ' + srv('s201t'));
  A.net.off = true; await chg(A, 201, -400); await chg(A, 201, -600); await A.reload().catch(() => 0); await A.waitForTimeout(5000); ok(await bal(A, 201) === 5000, 'نیٹ بند، ایپ بند کر کے کھولی: رقم وہی ' + await bal(A, 201)); A.net.off = false; await login(A); await sync(A, B); ok(srv('s201t') === 5000 && await bal(B, 201) === 5000, 'نیٹ آتے ہی پہنچا ' + srv('s201t'));
  await E(A, () => { const o = JSON.parse(JSON.stringify(customersData)); o.forEach(c => c.total_receivable = 99); customersData = o; persistAllData(); }); await sync(A, B); ok(srv('c102t') === 20500 && await bal(A, 102) === 20500, 'پرانے بیک اپ کی رقم سرور کو نہیں بگاڑ سکی');
  await E(A, () => { customersData.push({ customer_id: 150, name: 'نیا', phone: '', total_receivable: 2500, wallet_balance: 0, walletHistory: [], createdAt: new Date().toISOString() }); persistAllData(); }); await sync(A, B, A); ok(srv('c150t') === 2500 && await bal(B, 150) === 2500, 'نیا گاہک، پہلا بقایا ایک ہی بار ' + srv('c150t'));
  await chg(A, 150, 0); await Promise.all([chg(A, 150, -2500), chg(B, 150, -2000)]); await sync(A, B); await A.waitForTimeout(500); await sync(A, B); ok(srv('c150t') === 0 && srv('c150w') === 2000 && await E(B, () => customersData.find(c => c.customer_id === 150).wallet_balance) === 2000, 'دونوں نے ایک ہی گاہک سے وصولی لکھی: زائد 2000 ایڈوانس میں ' + srv('c150t') + ' / ' + srv('c150w'));
  const exp = {}; [101, 102, 103, 201, 202].forEach(id => exp[id] = srv(key(id)));
  if(O){
    await sync(O); await chg(O, 101, -1200); await sync(A, B); ok(srv('c101t') === exp[101] - 1200 && await bal(B, 101) === exp[101] - 1200, 'پرانے ورژن والے فون کی وصولی پہنچی ' + srv('c101t'));
    await chg(O, 101, 300); await Promise.all([sync(A), sync(B)]); await sync(A, B, O); ok(srv('c101t') === exp[101] - 900 && await bal(O, 101) === exp[101] - 900, 'دوبارہ، دونوں فونوں نے ایک ساتھ پڑھا: ایک ہی بار ' + srv('c101t')); exp[101] -= 900;
  }
  // بے ترتیب سلسلہ: بل / وصولی، نیٹ بند، جواب گم، ملاپ آگے پیچھے
  for(let i = 0; i < N; i++){ const p = ps[rnd(ps.length)], id = [101, 102, 103, 201, 202][rnd(5)], k = rnd(12);
    if(k < 7){ const d = rnd(2) ? rnd(9000) + 0.5 : -rnd(400); exp[id] = r2(exp[id] + d); const j = chg(p, id, d, rnd(4) > 0); if(rnd(2)) await j; else { const q = ps[rnd(ps.length)], d2 = rnd(500), id2 = [101, 201][rnd(2)]; exp[id2] = r2(exp[id2] + d2); await Promise.all([j, chg(q, id2, d2)]); } }
    else if(k === 7) p.net.off = true; else if(k === 8) p.net.off = false; else if(k === 9 && !O) fs.flags.loseCommitResponse = 1; else await E(p, async () => { try{ await fetchCustomersFromCloud(true); await fetchSuppliersFromCloud(true); if(window.fmBal981) fmBal981.pull(); }catch(e){} }); }
  ps.forEach(p => p.net.off = false); fs.flags.loseCommitResponse = 0; if(O) await sync(O); await sync(A, B); await A.waitForTimeout(1500); await sync(...ps, ...ps);
  for(const id of Object.keys(exp).map(Number)){ const g = [srv(key(id))]; for(const p of ps) g.push(await bal(p, id)); ok(g.every(v => r2(v) === exp[id]), 'بے ترتیب ' + N + ' کام کے بعد ' + id + ': ہونا چاہیے ' + exp[id] + '، ملا ' + g.join(' / ')); }
  if(!O){
    ok(await E(A, () => /انتظار|باقی/.test('') || fmBal981.report().bad.length === 0 && fmBal981.report().q === 0), 'رپورٹ: فون = سرور، کچھ باقی نہیں');
    await E(A, () => { _askAdminPinForSerialMaster = async () => true; uDialog = async () => true; uAlert = async () => {}; }); B.net.off = true; await chg(B, 101, 333); await A.waitForTimeout(50); await E(A, () => fmZeroAllBalances('customers')); await sync(A); B.net.off = false; await sync(B, A, B);
    ok(srv('c101t') === 0 && srv('c102t') === 0 && await bal(B, 101) === 0 && srv('s201t') === exp[201], '«بقایا زیرو»: سب صفر، پہلے کا رکا فرق واپس نہیں آیا، بیوپاری ویسے ہی ' + srv('c101t'));
    await chg(A, 101, 4000); await sync(A, B); await E(A, () => fmBal981.off()); B.net.off = true; await chg(B, 101, 100); B.net.off = false; await E(B, () => fmBal981.pull()); for(let i = 0; i < 2; i++) for(const p of [A, B]) await E(p, async () => { await pushCustomersToCloud(); await fetchCustomersFromCloud(true); });
    ok(await bal(A, 101) === 4100 && await bal(B, 101) === 4100 && await bal(B, 202) === exp[202], 'بند کر کے پرانے طریقے پر واپسی: رقم وہی ' + await bal(A, 101) + ' / ' + await bal(B, 101));
    await chg(B, 101, 50); await E(A, () => fmBal981.seed()); await sync(A, B); ok(srv('c101t') === 4150 && await bal(B, 101) === 4150, 'دوبارہ چالو: وہی رقم ' + srv('c101t'));
    ok([...fs.store.keys()].some(k => /^balLog_\d{8}$/.test(k)), 'ہر فرق کی لائن سرور پر');
  }
  const er = ps.flatMap(p => p.errs).filter(e => !/network|fetch/i.test(e)); ok(!er.length, 'کوئی ایرر نہیں ' + er.slice(0, 3)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
