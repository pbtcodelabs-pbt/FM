// 🆔 FM#690: ہیلپ ڈیسک سے ہٹائی ہوئی FM ID والا مالک کا فون — دکان کی اصل ID پر، درخواست + «پیسے بھیج دیے» چلیں، مبارکباد صرف تاریخ بڑھنے پر (نقلی سرور)
const { chromium } = require('playwright'); const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), day = 864e5, ymd = n => { const d = new Date(Date.now() + n * day); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const S = { want: null, exp: new Date(ymd(5) + 'T23:59:59').getTime(), price: '2000', seen: [] };
  const srv = (path, q) => { S.seen.push(q.op || path); if(path === '/entclaim') return { ok: true, active: true, exp: S.exp, paidAmt: S.price, key: 'a:FM11111' };
    if(q.op === 'reg') return { ok: true, id: 'FM11111', reused: true }; const pay = { co: 'ایزی پیسہ', no: '03000000000', nm: 'نمونہ' };
    if(q.op === 'want'){ S.want = { pkg: q.pkg, at: Date.now(), amt: q.amt }; return { ok: true, pay }; } if(q.op === 'paid'){ S.want.paid = { at: Date.now(), nm: q.nm, t4: q.t4 }; return { ok: true, want: S.want, pay }; }
    if(q.op === 'wantst') return { ok: true, want: S.want, pay: S.want && pay }; return { ok: true }; };
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: Number(process.env.DSF) || 1 });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); if(u.hostname.startsWith('aio-pos-verify') && ['/aioid', '/entclaim'].includes(u.pathname)){ let q = {}; try{ q = JSON.parse(r.request().postData() || '{}'); }catch(e){} return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(srv(u.pathname, q)) }); } return fs.handle(r); });
  await ctx.addInitScript(() => { if(!localStorage.getItem('fmIdV1')) localStorage.setItem('fmIdV1', JSON.stringify({ id: 'FM22222', dev: 'Fdeadphone1', mob: '03001234567', r0: 1 })); });
  const p = await ctx.newPage(), errs = [], al = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { al.push(d.message()); d.accept(); });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  await p.evaluate(x => { AppState.currentRole = 'admin'; Object.assign(AppState.settings, { businessPhone: '03001234567', subscriptionExpiry: x, isOnFreeTrial: false, fmJoinedAsStaff: false }); delete AppState.settings.fmIdExp; ['loginScreen', 'ownerGate', 'subscriptionGateScreen'].forEach(i => { const e = document.getElementById(i); if(e) e.style.display = 'none'; }); window.dispatchEvent(new Event('online')); }, ymd(5));
  await p.waitForTimeout(3000);
  ok(await p.evaluate(() => fmIdMe().id) === 'FM11111', 'پرانی ID کی جگہ دکان کی اصل ID خود آ گئی'); ok(!(await p.$('#fmIdCele')), 'وہی پرانا پیکج جڑا: غلط «رقم مل گئی» والی مبارکباد نہیں');
  await p.evaluate(() => fmWantOpen()); await p.click('#fmWantOv [data-wp=p1p2], .fmWantIn [data-wp=p1p2]'); await p.click('.fmWantIn [data-wm="6m"]'); await p.click('#fmWantGo'); await p.waitForTimeout(700);
  ok(S.want && S.want.pkg === 'fm-p1p2-6m', 'درخواست سرور پر'); await p.click('.fmWantIn [data-py=open], .fmPayB [data-py=open]'); await p.fill('[data-py=nm]', 'صدام'); await p.fill('[data-py=t4]', '1234'); await p.click('[data-py=send]'); await p.waitForTimeout(700);
  ok(S.want.paid && S.want.paid.t4 === '1234', '«پیسے بھیج دیے» پہنچ گیا'); if(process.env.OUT) await p.screenshot({ path: process.env.OUT + '/fmid690.png' });
  S.want = null; S.exp = new Date(ymd(185) + 'T23:59:59').getTime(); S.price = '18000'; await p.evaluate(() => fmIdCheck(true)); await p.waitForTimeout(900);
  ok(await p.evaluate(() => AppState.settings.subscriptionExpiry) === ymd(185), 'پیکج لگا: فون خود چالو'); ok(!!(await p.$('#fmIdCele')), 'اب مبارکباد آئی');
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
