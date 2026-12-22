// اصل پرانا ورژن (FM#651) + نیا ورژن ایک ساتھ، سرور کا سٹاک چالو، بے ترتیب کام؛ آخر میں 360 / 412 / 1366
const { chromium, fs, ok, ord, init, phone, auth, all, sync, srv } = require('./lib.js');
const OLD = require('child_process').execSync('git show f7db5ea:index.html', { cwd: __dirname, maxBuffer: 5e7 }).toString();
(async () => {
  const b = await chromium.launch(); init([ord(1, 'احمد', 5), ord(2, 'بلال', 7), ord(3, 'چوہدری', 3)]);
  const ctx = await b.newContext(); await ctx.addInitScript(() => localStorage.setItem('fmStk638_auto', 'go638'));
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname !== '127.0.0.1') return fs.handle(r); if(/sw\.js/.test(u.pathname)) return r.fulfill({ status: 404, body: '' }); return u.pathname === '/index.html' ? r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: OLD }) : r.continue(); });
  const C = await ctx.newPage(); C.errs = []; C.ctx = ctx; C.on('pageerror', e => C.errs.push(e.message)); C.on('dialog', d => d.accept());
  const [A, B] = await Promise.all([phone(b, 'admin', 'صدام', { width: 360, height: 780 }), phone(b, 'munshi', 'منشی'), C.goto('http://127.0.0.1:8765/index.html').then(() => C.waitForTimeout(4000)).then(() => auth(C, 'munshi', 'پرانا'))]);
  ok(await C.evaluate(() => APP_BUILD_VERSION === 'FM#651' && !window.fmAoSrv), 'تیسرا فون اصل پرانا ورژن FM#651');
  await A.evaluate(() => fmStk638.seed()); await A.evaluate(() => fmAoSrv.seed('t')); const stk0 = JSON.stringify(fs.store.get('stockLive').fields.s);
  const P = [A, B, C], conv = async () => { for(let k = 0; k < 3; k++){ await sync(B, A); await A.evaluate(() => fmAoSrv.mirrorNow()); await A.waitForTimeout(400); await C.evaluate(async () => { await fetchAdvanceOrdersFromCloud(true); await pushAdvanceOrdersToCloud(); }); await A.evaluate(() => fmAoSrv.mirrorNow()); await A.waitForTimeout(400); } };
  const made = new Set(), gone = new Set(), done = new Set(); let sd = Number(process.env.SEED || 7); const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  for(let r = 0; r < 60; r++){
    const p = P[r % 3]; if(r % 7 === 3) await p.ctx.setOffline(true); if(r % 7 === 6) for(const q of P) await q.ctx.setOffline(false);
    const res = await p.evaluate(([k, w, q, r]) => { const live = advanceOrdersData.filter(o => o.status === 'pending'); let out;
      if(k < 0.5 || !live.length){ const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: AppState.currentUser.name, customer_id: 5000 + r, customerName: 'ر' + r, items: [{ variant_id: 11, name: 'آلو', qty: q }], status: 'pending', isDraft: false }); out = ['n', 'ر' + r]; }
      else { const o = live[Math.floor(w * live.length)];
        if(k < 0.7){ o.items[0].qty = q; out = ['e']; } else if(k < 0.85){ o.status = 'fulfilled'; o.fulfilledAt = new Date().toISOString(); out = ['f', o.customerName]; }
        else { advanceOrdersData = advanceOrdersData.filter(x => x !== o); _advRememberDeleted(o.id); out = ['d', o.customerName]; } }
      saveToStorage('advanceOrders', advanceOrdersData); pushAdvanceOrdersToCloud(); return out; }, [R(), R(), 1 + Math.floor(R() * 5), r]);
    if(res[0] === 'n') made.add(res[1]); if(res[0] === 'd') gone.add(res[1]); if(res[0] === 'f') done.add(res[1]);
    await p.waitForTimeout(120); if(r % 20 === 19){ for(const q of P) await q.ctx.setOffline(false); await conv(); }
  }
  for(const q of P) await q.ctx.setOffline(false); await conv(); await conv();
  const x = [await all(A), await all(B), await all(C)]; ok(x[0] === x[1], 'نئے ورژن والے دونوں فون برابر'); ok(x[0] === x[2], 'پرانا FM#651 والا فون بھی برابر');
  if(x[0] !== x[2]) console.log(x[0] + '\n' + x[2]);
  const nm = x[0].split(' | ').map(s => s.split(':')[1]), miss = [...made].filter(n => !gone.has(n) && !nm.includes(n)), dup = nm.filter((n, i) => nm.indexOf(n) !== i), zin = [...gone].filter(n => nm.includes(n)), re = x[0].split(' | ').filter(s => done.has(s.split(':')[1]) && !/fulfilled/.test(s));
  ok(!miss.length, 'کوئی آرڈر گم نہیں (بنے ' + made.size + '، حذف ' + gone.size + ')' + miss); ok(!dup.length, 'کوئی آرڈر دو بار نہیں ' + dup); ok(!zin.length, 'کوئی حذف آرڈر زندہ نہیں ' + zin); ok(!re.length, 'کوئی مکمل آرڈر دوبارہ نہیں کھلا ' + re);
  const rs = []; for(const p of P) rs.push(await p.evaluate(() => Math.round(findVariantByVariantId(11).reserved * 100) / 100)); ok(rs[0] === rs[1] && rs[1] === rs[2], 'بکنگ تینوں پر برابر ' + rs.join('/'));
  ok(JSON.stringify(fs.store.get('stockLive').fields.s) === stk0, 'سرور کا سٹاک بکنگ کے کام سے بالکل نہیں بدلا');
  for(const w of [360, 412, 1366]){ await A.setViewportSize({ width: w, height: 800 }); await A.waitForTimeout(300); ok(await A.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), w + ' چوڑائی: افقی اسکرول نہیں'); }
  ok(!A.errs.length && !B.errs.length && !C.errs.length, 'کوئی ایرر نہیں ' + JSON.stringify([A.errs, B.errs, C.errs]).slice(0, 300)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
