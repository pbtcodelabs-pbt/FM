// Minimal in-memory Firestore REST mock shared by several browser contexts ("phones").
let tick = 0;
function nowUT(){ tick++; const d = new Date(Date.UTC(2026, 11, 20, 20, 0, 0) + tick); return d.toISOString().replace('Z', String(tick % 1000).padStart(3, '0') + 'Z'); }
const store = new Map(); // docId -> { fields, updateTime }
const flags = { loseCommitResponse: 0, commits: 0, failedPre: 0 };

function getPath(fields, path){
  const seg = path.split('.'); let cur = fields;
  for(let i = 0; i < seg.length - 1; i++){ const v = cur[seg[i]]; if(!v || !v.mapValue) return undefined; cur = v.mapValue.fields || {}; }
  return cur[seg[seg.length - 1]];
}
function setPath(fields, path, val){
  const seg = path.split('.'); let cur = fields;
  for(let i = 0; i < seg.length - 1; i++){ if(!cur[seg[i]] || !cur[seg[i]].mapValue) cur[seg[i]] = { mapValue: { fields: {} } }; const mv = cur[seg[i]].mapValue; if(!mv.fields) mv.fields = {}; cur = mv.fields; }
  cur[seg[seg.length - 1]] = val;
}
function num(v){ if(!v) return 0; if(v.doubleValue != null) return Number(v.doubleValue); if(v.integerValue != null) return Number(v.integerValue); return 0; }
function applyTransforms(fields, trs, reqT){
  for(const t of trs || []){
    if(t.increment){ const cur = getPath(fields, t.fieldPath); setPath(fields, t.fieldPath, { doubleValue: Math.round((num(cur) + num(t.increment)) * 1e6) / 1e6 }); }
    else if(t.appendMissingElements){ const cur = getPath(fields, t.fieldPath); const arr = (cur && cur.arrayValue && cur.arrayValue.values) || []; const have = new Set(arr.map(x => JSON.stringify(x)));
      for(const v of t.appendMissingElements.values || []) if(!have.has(JSON.stringify(v))){ arr.push(v); have.add(JSON.stringify(v)); }
      setPath(fields, t.fieldPath, { arrayValue: { values: arr } }); }
    else if(t.setToServerValue){ setPath(fields, t.fieldPath, { timestampValue: reqT || new Date().toISOString() }); }
    else if(t.removeAllFromArray){}
  }
}
function preOk(id, pre){
  if(!pre) return true; const d = store.get(id);
  if(pre.exists === true && !d) return false;
  if(pre.exists === false && d) return false;
  if(pre.updateTime && (!d || d.updateTime !== pre.updateTime)) return false;
  return true;
}
function docIdFromName(n){ const m = /documents\/shopData\/([^/?]+)$/.exec(n); return m ? decodeURIComponent(m[1]) : null; }
const clone = x => JSON.parse(JSON.stringify(x));

async function handle(route){
  const req = route.request(); const url = new URL(req.url()); const method = req.method();
  if(url.hostname === 'securetoken.googleapis.com') return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id_token: 't', refresh_token: 'r', expires_in: '360000', user_id: 'u' }) });
  if(url.hostname !== 'firestore.googleapis.com') return route.fulfill({ status: 404, body: '' });
  const path = decodeURIComponent(url.pathname);
  const json = (status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  if(path.endsWith(':commit')){
    const body = JSON.parse(req.postData() || '{}'); flags.commits++;
    for(const w of body.writes || []){ const id = docIdFromName(w.update ? w.update.name : (w.transform ? w.transform.document : w.delete)); if(!preOk(id, w.currentDocument)){ flags.failedPre++; return json(400, { error: { status: 'FAILED_PRECONDITION' } }); } }
    const results = [], reqT = new Date().toISOString(); // ایک کھیپ = ایک ہی وقت
    for(const w of body.writes || []){
      if(w.update){
        const id = docIdFromName(w.update.name); const d = store.get(id) || { fields: {} };
        let f = d.fields;
        if(w.updateMask){ for(const fp of w.updateMask.fieldPaths){ const v = getPath(w.update.fields || {}, fp); if(v === undefined) delete f[fp]; else setPath(f, fp, clone(v)); } }
        else f = clone(w.update.fields || {});
        applyTransforms(f, w.updateTransforms, reqT);
        const ut = nowUT(); store.set(id, { fields: f, updateTime: ut }); results.push({ updateTime: ut });
      } else if(w.transform){
        const id = docIdFromName(w.transform.document); const d = store.get(id) || { fields: {} };
        applyTransforms(d.fields, w.transform.fieldTransforms); const ut = nowUT(); store.set(id, { fields: d.fields, updateTime: ut }); results.push({ updateTime: ut });
      } else if(w.delete){ store.delete(docIdFromName(w.delete)); results.push({}); }
    }
    if(flags.loseCommitResponse > 0){ flags.loseCommitResponse--; return route.fulfill({ status: 503, body: 'lost' }); }
    return json(200, { writeResults: results, commitTime: nowUT() });
  }
  if(path.endsWith(':runQuery')){
    const q = (JSON.parse(req.postData() || '{}').structuredQuery) || {}; const ff = q.where && q.where.fieldFilter;
    if(!ff || ff.field.fieldPath !== 'aoAt') return json(200, []);
    const since = Date.parse(ff.value.timestampValue); const out = [];
    for(const [id, d] of store){ const v = d.fields.aoAt; if(v && Date.parse(v.timestampValue) > since) out.push({ document: { name: 'projects/p/databases/(default)/documents/shopData/' + id, fields: d.fields, updateTime: d.updateTime } }); }
    const key = x => x.document.fields.aoAt.timestampValue + '|' + x.document.name; out.sort((x, y) => key(x) < key(y) ? -1 : 1);
    if(q.startAt){ const c = q.startAt.values[0].timestampValue + '|' + q.startAt.values[1].referenceValue; while(out.length && key(out[0]) <= c) out.shift(); } // اگلا صفحہ
    flags.queries = (flags.queries || 0) + 1;
    return json(200, out.length ? out.slice(0, q.limit || 500) : [{ readTime: new Date().toISOString() }]);
  }
  if(path.endsWith(':batchGet')) return json(200, []);
  const id = docIdFromName(path);
  if(!id){ if(method === 'GET') return json(200, { documents: [] }); return json(200, {}); }
  const name = 'projects/p/databases/(default)/documents/shopData/' + id;
  if(method === 'GET'){ const d = store.get(id); if(!d) return json(404, { error: { status: 'NOT_FOUND' } }); return json(200, { name, fields: d.fields, updateTime: d.updateTime }); }
  if(method === 'DELETE'){ store.delete(id); return json(200, {}); }
  if(method === 'PATCH'){
    const pre = {}; if(url.searchParams.get('currentDocument.updateTime')) pre.updateTime = url.searchParams.get('currentDocument.updateTime');
    if(url.searchParams.get('currentDocument.exists')) pre.exists = url.searchParams.get('currentDocument.exists') === 'true';
    if(!preOk(id, pre)){ flags.failedPre++; return json(400, { error: { status: 'FAILED_PRECONDITION' } }); }
    const body = JSON.parse(req.postData() || '{}'); const mask = url.searchParams.getAll('updateMask.fieldPaths');
    const d = store.get(id) || { fields: {} }; let f = d.fields;
    if(mask.length){ for(const fp of mask){ const v = getPath(body.fields || {}, fp); if(v === undefined) delete f[fp]; else setPath(f, fp, clone(v)); } } else f = clone(body.fields || {});
    const ut = nowUT(); store.set(id, { fields: f, updateTime: ut });
    return json(200, { name, fields: f, updateTime: ut });
  }
  return json(400, {});
}
module.exports = { handle, store, flags, num };
