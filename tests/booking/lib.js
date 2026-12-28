// دونوں نئے ٹیسٹوں کا مشترکہ حصہ (نقلی فائربیس؛ اصلی کبھی نہیں)
const { chromium } = require('playwright');
const fs = require('./mockfs.js');
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if(!c) process.exitCode = 1; };
const P0 = [{ product_id: 1, name: 'آلو', serial_no: 1, variants: [{ variant_id: 11, label: 'بوری', stock: 9000, purchase: 1, retail: 2, wholesale: 2, chalans: [{ chalanNo: 1, qty: 9000, origQty: 9000, rate: 1, ts: 1 }], nextChalanNo: 2 }] }];
const ord = (id, cust, q, emp) => ({ id, createdAt: new Date(Date.now() - 1e6 - id * 1000).toISOString(), employeeName: emp || 'منشی', customer_id: id * 10, customerName: cust, items: [{ variant_id: 11, name: 'آلو', qty: q }], status: 'pending', isDraft: false, itemsTs: Date.now() - 5000 });
const setBox = (list, next, del) => fs.store.set('advanceOrders', { fields: { json: { stringValue: JSON.stringify(list) }, nextAdvOrderId: { integerValue: String(next) }, deletedIds: { stringValue: JSON.stringify(del || []) }, updatedAt: { integerValue: String(Date.now()) } }, updateTime: 'box' + Math.random() });
const box = () => JSON.parse(fs.store.get('advanceOrders').fields.json.stringValue);
function init(list){ fs.store.clear(); fs.store.set('products', { fields: { json: { stringValue: JSON.stringify(P0) }, nextProductId: { integerValue: '2' }, nextVariantId: { integerValue: '12' } }, updateTime: 'u0' }); setBox(list, list.length + 1); }
const auth = (p, role, name) => p.evaluate(async ([role, name]) => { AppState.settings.fbAuth = { owner: true, refreshToken: 'r', idToken: 't', expiresAt: Date.now() + 1e9 }; AppState.currentRole = role; AppState.currentUser = { name }; productsSyncBase = null; productsData = []; await fetchProductsFromCloud(true); await fetchAdvanceOrdersFromCloud(true); persistAllData(); }, [role, name]);
async function phone(b, role, name, vp){
  const ctx = await b.newContext({ viewport: vp || { width: 412, height: 860 }, deviceScaleFactor: Number(process.env.DSF) || 1 }); await ctx.route('**/*', r => { const u = new URL(r.request().url()); if(u.hostname === '127.0.0.1') return r.continue(); return fs.handle(r); });
  await ctx.addInitScript(() => { localStorage.setItem('fmStk638_auto', 'go638'); localStorage.setItem('fmAoSrv_auto', 'goAo1'); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.accept()); p.ctx = ctx;
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.fmAoSrv && typeof advanceOrdersData !== 'undefined', null, { timeout: 20000 }); await p.waitForTimeout(3000);
  for(let i = 0; ; i++){ try{ await p.waitForFunction(() => window.fmAoSrv && typeof AppState !== 'undefined'); await auth(p, role, name); return p; }catch(e){ if(i > 3) throw e; await p.waitForTimeout(1500); } } // پہلی بار کھلنے پر ایپ خود ایک بار تازہ ہو سکتی ہے
}
const all = p => p.evaluate(() => advanceOrdersData.map(o => o.id + ':' + o.customerName + ':' + (o.items || []).map(i => i.qty).join('+') + ':' + o.status + (o.rt ? ':r' + o.rt : '')).sort().join(' | '));
const push = p => p.evaluate(() => pushAdvanceOrdersToCloud());
const sync = async (...ps) => { for(let k = 0; k < 3; k++) for(const p of ps) await p.evaluate(async () => { await pushAdvanceOrdersToCloud(); await fetchAdvanceOrdersFromCloud(true); }); };
const srv = () => [...fs.store.keys()].filter(k => /^ao_\d+$/.test(k)).map(k => { const f = fs.store.get(k).fields; const o = JSON.parse(f.j.stringValue || 'null'); return k.slice(3) + ':' + (o && o.customerName) + (f.del.booleanValue ? ':DEL' : ''); }).sort().join(' | ');
const add = (p, cust, q, emp) => p.evaluate(([cust, q, emp]) => { const id = takeNewAdvOrderId(); advanceOrdersData.unshift({ id, createdAt: new Date().toISOString(), employeeName: emp, customer_id: 900 + Math.floor(Math.random() * 1e6), customerName: cust, items: [{ variant_id: 11, name: 'آلو', qty: q }], status: 'pending', isDraft: false }); saveToStorage('advanceOrders', advanceOrdersData); pushAdvanceOrdersToCloud(); return id; }, [cust, q, emp]);
const del = (p, id) => p.evaluate(id => { advanceOrdersData = advanceOrdersData.filter(o => o.id !== id); _advRememberDeleted(id); saveToStorage('advanceOrders', advanceOrdersData); pushAdvanceOrdersToCloud(); }, id);
module.exports = { chromium, fs, ok, ord, setBox, box, init, auth, phone, all, push, sync, srv, add, del };
