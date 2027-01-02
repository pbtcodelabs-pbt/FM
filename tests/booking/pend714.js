// 📋 FM#714: منظوری والے بل — ایپ بند / کھلنے پر بل نہ کھوئے، نمونے کے بل نہ بنیں (نقلی سرور)۔ چلائیں: node tests/booking/pend714.js
const { chromium } = require('playwright'); const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const demo = (id, n, name, min) => { const t = new Date(Date.now() - min * 60000).toISOString(); return { pending_id: id, salesman_name: 'Aslam Bhai', customer_name: n, sale_mode: 'retail', payment_method: 'cash', items: [{ variant_id: 1, name, qty: 2, unitPrice: 850 }], status: 'pending', submitted_at: t, uid: id + '|' + t }; };
fs.store.set('pendingBills', { fields: { json: { stringValue: JSON.stringify([demo(3, 'Muhammad Usman', 'Lipton Tea 1kg', 25), demo(4, 'Walk-in Customer', 'Lipton Tea 500g', 8)]) }, nextPendingId: { integerValue: '5' } }, updateTime: '2026-12-20T00:00:00.000001Z' });
const cloud = () => JSON.parse(fs.store.get('pendingBills').fields.json.stringValue).map(p => p.customer_name + ':' + p.status).sort().join(' ');
(async () => {
  const b = await chromium.launch(); let off = false; const errs = [];
  const phone = async role => {
    const ctx = await b.newContext({ viewport: { width: 412, height: 860 } });
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); if(off) return r.abort(); return fs.handle(r); });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    p.open = async () => { await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000); await p.evaluate(r => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = r; AppState.currentUser = { name: 'منشی' }; }, role); };
    await p.open(); return p; };
  const list = p => p.evaluate(() => pendingBillsData.map(x => x.customer_name + ':' + x.status).sort().join(' '));
  const pull = p => p.evaluate(async () => { await fetchPendingBillsFromCloud(true); await new Promise(r => setTimeout(r, 900)); });
  const add = (p, n) => p.evaluate(async n => { pendingBillsData.unshift({ pending_id: nextPendingId++, salesman_name: 'منشی', customer_id: 1, customer_name: n, sale_mode: 'retail', payment_method: 'credit', items: [{ variant_id: 11, name: 'آلو', qty: 2, unitPrice: 100 }], status: 'pending', submitted_at: new Date().toISOString() }); return pushPendingBillsToCloud(); }, n);
  const S = await phone('salesman'), A = await phone('admin');
  ok(await list(S) === '', 'ایپ کھلتے ہی فہرست خالی، کوئی نمونہ نہیں: ' + await list(S));
  await pull(S); await pull(A); ok(cloud() === '' && await list(A) === '', 'سرور پر پڑے نمونے صاف: ' + cloud());
  ok(await add(S, 'گاہک1') === true && cloud() === 'گاہک1:pending', 'اصل بل سرور پر');
  await S.open(); await pull(S); ok(cloud() === 'گاہک1:pending' && await list(S) === 'گاہک1:pending', 'منشی کی ایپ دوبارہ کھلی: بل سرور سے نہیں مٹا: ' + cloud());
  await pull(A); await A.open(); await pull(A); ok(cloud() === 'گاہک1:pending' && await list(A) === 'گاہک1:pending', 'ایڈمن کی ایپ دوبارہ کھلی: بل موجود: ' + cloud());
  off = true; ok(await add(S, 'گاہک2') === false, 'نیٹ بند: بل فون میں'); await S.open(); ok(/گاہک2/.test(await list(S)), 'نیٹ بند میں ایپ دوبارہ کھلی: بل فون میں موجود: ' + await list(S));
  off = false; await pull(S); ok(cloud() === 'گاہک1:pending گاہک2:pending', 'نیٹ آیا: دونوں بل سرور پر: ' + cloud());
  await pull(A); await A.evaluate(async () => { const p = pendingBillsData.find(x => x.customer_name === 'گاہک1'); p.status = 'approved'; p.approved_at = new Date().toISOString(); await pushPendingBillsToCloud(); });
  await S.open(); await pull(S); ok(/گاہک1:approved/.test(await list(S)) && /گاہک1:approved/.test(cloud()), 'منظور شدہ بل دوبارہ «منتظر» نہیں بنا: ' + await list(S));
  const ids = await A.evaluate(() => pendingBillsData.map(x => x.pending_id)); ok(new Set(ids).size === ids.length, 'ہر بل کا نمبر الگ: ' + ids);
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
