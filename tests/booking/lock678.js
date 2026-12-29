// FM#678: فنگر پرنٹ کا تالا — استعمال کے دوران بار بار نہیں، ایپ پوری بند ہو یا 15 منٹ دور رہیں تو ہاں (نقلی ڈیٹا)
const { chromium } = require('playwright'); const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 360, height: 780 } });
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : fs.handle(r); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const prep = async () => { await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(4500); await p.evaluate(() => {
    window.ownerGateShow = () => {}; document.querySelectorAll('#ownerGate').forEach(x => x.remove()); document.getElementById('app').style.display = 'block'; AppState.currentRole = 'admin'; AppState.currentUser = { name: 'T', role: 'admin' };
    _fmLockCreds = () => [{ id: 'AAAA', user: AppState.currentUser || { name: 'T', role: 'admin' } }]; navigator.credentials.get = () => new Promise(() => {});
    const real = Date.now.bind(Date); let off = 0; Date.now = () => real() + off; let vis = 'visible'; Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => vis });
    window.away = ms => { vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); off += ms; vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); return _fmLockOn; };
    window.unlock = () => { _fmLockBusy = false; _fmLockHide(); off += 5000; }; }); };
  await prep();
  ok(await p.evaluate(() => { fmLockShow('load'); return _fmLockOn; }), 'ایپ تازہ کھلی: فنگر پرنٹ مانگا');
  ok(await p.evaluate(() => { window.dispatchEvent(new Event('pagehide')); return !sessionStorage.getItem('fm_lockSeen'); }), 'تالا لگا ہو تو صفحہ تازہ کرنے سے نہیں کھلتا');
  await p.evaluate(() => unlock());
  ok(!(await p.evaluate(() => away(3000))), '3 سیکنڈ دور (واٹس ایپ): نہیں مانگا'); ok(!(await p.evaluate(() => away(5 * 60000))), '5 منٹ دور: نہیں مانگا'); ok(!(await p.evaluate(() => { for(let i = 0; i < 20; i++) if(away(60000)) return true; return false; })), '20 بار آنا جانا: ایک بار بھی نہیں');
  ok(!(await p.evaluate(() => { fmLockShow('load'); fmLockShow('pageshow'); return _fmLockOn; })), 'صفحہ تازہ ہوا (اسی استعمال میں): نہیں مانگا');
  ok(await p.evaluate(() => away(16 * 60000)), '16 منٹ دور: مانگا'); ok(await p.evaluate(() => { _fmLockSeen(); return !_fmLockFresh(); }), 'تالے کے دوران وقت تازہ نہیں ہوتا');
  await p.evaluate(() => unlock()); ok(await p.evaluate(() => { fmLockUsePin(); return !sessionStorage.getItem('fm_lockSeen') && document.getElementById('app').style.display === 'none'; }), 'پن والا راستہ: نشانی صاف، لاگ اِن صفحہ');
  await p.evaluate(() => sessionStorage.clear()); await prep(); ok(await p.evaluate(() => { fmLockShow('load'); return _fmLockOn; }), 'ایپ پوری بند کر کے کھولی: مانگا');
  ok(!errs.length, 'کوئی ایرر نہیں ' + errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
