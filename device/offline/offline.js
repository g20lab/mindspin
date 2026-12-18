/* ======================= MindSpin offline platform (MSOFF): the page side =======================
   One shared system for every game, instrument, studio and skin (platform/offline/architecture.md):
   - registers the service worker (device/offline/sw.js) and talks to it
   - reads the versioned asset manifest (assets.json) and works out, per package, what is on the phone, what is missing and
     what has changed since it was downloaded
   - downloads, pauses, cancels, retries and removes packages (games, sounds, shared libraries, archived wheels), every file
     checked against its SHA-256; shared files are stored once and only removed when nothing installed still uses them
   - the Wi-Fi-only rule for large downloads, connection state, storage estimates and the request for persistent storage
   - backup and restore of everything a player made (zip file), which the downloads never touch
   - the Update button (a staged version is applied only when the player taps it, or at the next launch)
   User data (scores, settings, My Library, imported songs) lives in localStorage ('ms_…') and the 'mindspin' database.
   Nothing here deletes it, ever: removing or updating content only touches the 'ms-assets-v1' file store. */
const MSOFF = (() => {
const ASSETS = 'ms-assets-v1', LARGE = 8e6, AUTO = 3e6, PAR = 3;
const ev = new EventTarget(), emit = (t, d) => ev.dispatchEvent(new CustomEvent(t, { detail: d }));
const Z = { reg: null, scope: null, man: null, have: new Map(), jobs: new Map(), state: null, net: navigator.onLine, ok: false, dev: false };
const params = new URLSearchParams(location.search);
const can = () => 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext && !params.has('nosw');

/* ---- the shared key/value store (same database the service worker uses) ---- */
let dbp = null;
function db() { return dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open('mindspin-offline', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); }; } catch (e) { rej(e); } })); }
async function kv(key, val) { const d = await db();
  return new Promise((res, rej) => { const t = d.transaction('kv', val === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('kv');
    const q = val === undefined ? s.get(key) : val === null ? s.delete(key) : s.put(val, key);
    t.oncomplete = () => res(val === undefined ? q.result : val); t.onerror = () => rej(t.error); }); }
const K = n => Z.scope + '|' + n;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

/* ---- settings ---- */
const pref = { get: (k, d) => store.get('off_' + k, d), set: (k, v) => store.set('off_' + k, v) };
const wantSet = () => new Set(pref.get('want', null) || []);
const saveWant = s => pref.set('want', [...s]);
/* packages the player removed: the service worker won't quietly store their files again while they're shown online */
async function removed(add, del) { try { const r = new Set((await kv('removed')) || []); (add || []).forEach(p => r.add(p)); (del || []).forEach(p => r.delete(p)); await kv('removed', [...r]); } catch (e) {} }

/* ---- the manifest ---- */
async function manifest(fresh) {
  if (Z.man && !fresh) return Z.man;
  let m = null;
  if (Z.scope) { const a = await kv(K('active')).catch(() => null); if (a && a.man) m = a.man; }
  if (!m || fresh) { try { const r = await fetch(new URL('assets.json', Z.scope || location.href).href + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (!m || fresh === 'net') m = j; Z.latest = j; } } catch (e) {} }
  if (m) { Z.man = m; Z.root = new URL(m.root, Z.scope || location.href).href; }
  return Z.man;
}
const urlOf = f => Z.root + f.split('/').map(encodeURIComponent).join('/');
const pkgFiles = (pid, seen = new Set()) => { const p = Z.man.packages[pid]; if (!p || seen.has(pid)) return []; seen.add(pid);
  return [...p.files, ...(p.deps || []).flatMap(d => pkgFiles(d, seen))]; };
const uniq = a => [...new Set(a)];

/* what is on the phone: url → hash, read from the file store (the service worker also adds files as they're played) */
let scanning = null;
const fresh = new Map();
function scan() {   /* one at a time; the new picture replaces the old one only when complete */
  if (scanning) return scanning;
  fresh.clear();   /* files stored while the scan runs are kept: the scan's older picture must not erase them */
  scanning = (async () => { const m = new Map(); if (!('caches' in window)) return (Z.have = m);
    const c = await caches.open(ASSETS);
    for (const q of await c.keys()) { try { const r = await c.match(q); m.set(q.url, r ? r.headers.get('x-ms-h') : null); } catch (e) {} }
    fresh.forEach((h, u) => h === undefined ? m.delete(u) : m.set(u, h)); fresh.clear(); Z.have = m; return m; })().finally(() => { scanning = null; });
  return scanning;
}
/* a package's state: 'ready' (all files current), 'update' (all there, some older than this version), 'partial', 'none' */
function status(pid) {
  const fs = uniq(pkgFiles(pid)); let cur = 0, old = 0, need = 0, upd = 0, have = 0;
  fs.forEach(f => { const [h, s] = Z.man.files[f], x = Z.have.get(urlOf(f)); if (x === h) { cur++; have += s; } else if (x) { old++; upd += s; } else need += s; });
  const st = cur === fs.length ? 'ready' : cur + old === fs.length ? 'update' : cur + old ? 'partial' : 'none';
  const job = Z.jobs.get(pid);
  return { pid, st, files: fs.length, size: fs.reduce((a, f) => a + Z.man.files[f][1], 0), have, need, upd, want: wantSet().has(pid), job: job ? { done: job.done, total: job.total, state: job.state, err: job.err } : null };
}
function users(pid) { const w = wantSet(); return Object.keys(Z.man.packages).filter(p => p !== pid && (w.has(p) || p === 'core') && (Z.man.packages[p].deps || []).includes(pid)); }

/* ---- connection ---- */
function conn() { const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection; const type = c && c.type ? c.type : null;
  return { online: navigator.onLine, type, wifi: type === 'wifi' || type === 'ethernet' ? true : type === 'cellular' ? false : null, save: !!(c && c.saveData) }; }
/* the Wi-Fi rule: true = go ahead, false = wait. Only phones that report their network type (Android Chrome) are checked;
   elsewhere (iPhone) we ask rather than pretend to know. */
async function allowed(bytes, ask) {
  if (!navigator.onLine) return false;
  const wo = pref.get('wifi', false), c = conn();
  if (!wo || bytes < 1.5e6 || c.wifi === true) return true;
  return ask ? ask(bytes, c) : false;
}

/* ---- downloads ---- */
async function getFile(f, sig) {
  const [h, s] = Z.man.files[f], url = urlOf(f), u = new URL(url); u.searchParams.set('v', h); u.searchParams.set('msdl', '1');
  const r = await fetch(u.href, { cache: 'no-store', signal: sig });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = await r.arrayBuffer();
  if (!hex(await crypto.subtle.digest('SHA-256', buf)).startsWith(h)) throw new Error('damaged in transit');
  await (await caches.open(ASSETS)).put(url, new Response(buf, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'x-ms-h': h, 'content-length': String(s) } }));
  Z.have.set(url, h); if (scanning) fresh.set(url, h); return s;
}
async function netCount(n) { try { const c = (await kv('net')) || { dl: 0, rt: 0, since: Date.now() }; c.dl += n; await kv('net', c); } catch (e) {} }
/* install (or update) packages. Resumable: files already here and current are skipped. */
async function install(pids, opt = {}) {
  await manifest(); if (!Z.man) throw new Error('no manifest'); await scan();
  pids = [].concat(pids).filter(p => Z.man.packages[p]);
  const w = wantSet(); pids.forEach(p => { w.add(p); (Z.man.packages[p].deps || []).forEach(d => w.add(d)); }); saveWant(w); await removed(null, pids.flatMap(p => [p, ...(Z.man.packages[p].deps || [])]));
  const todo = uniq(pids.flatMap(p => pkgFiles(p))).filter(f => Z.have.get(urlOf(f)) !== Z.man.files[f][0]);
  const bytes = todo.reduce((a, f) => a + Z.man.files[f][1], 0);
  if (!todo.length) { pids.forEach(p => Z.jobs.delete(p)); emit('change'); return { ok: true, bytes: 0 }; }
  if (!(await allowed(bytes, opt.ask))) { emit('change'); return { ok: false, wait: true, bytes }; }
  const ctl = new AbortController(), job = { ctl, done: 0, total: bytes, state: 'run', err: 0, pids };
  pids.forEach(p => { const old = Z.jobs.get(p); if (old && old.state === 'run' && old !== job) old.ctl.abort(); Z.jobs.set(p, job); });
  emit('change'); persist();
  const q = todo.slice(); let fail = 0, got = 0;
  const worker = async () => { while (q.length && !ctl.signal.aborted) { const f = q.shift();
    for (let t = 0; t < 3; t++) { try { const s = await getFile(f, ctl.signal); job.done += s; got += s; emit('progress', job); break; }
      catch (e) { if (ctl.signal.aborted) return; if (t === 2) { fail++; job.err = fail; } else await new Promise(r => setTimeout(r, 600 * (t + 1))); } } } };
  await Promise.all(Array.from({ length: PAR }, worker));
  netCount(got);
  job.state = ctl.signal.aborted ? (job.state === 'pause' ? 'pause' : 'cancel') : fail ? 'error' : 'done';
  if (job.state === 'done' || job.state === 'cancel') pids.forEach(p => { if (Z.jobs.get(p) === job) Z.jobs.delete(p); });
  if (job.state === 'cancel') { const w2 = wantSet(); pids.forEach(p => { if (status(p).st !== 'ready') w2.delete(p); }); saveWant(w2); }
  emit('change'); return { ok: job.state === 'done', state: job.state, bytes: got, failed: fail };
}
function pause(pid) { const j = Z.jobs.get(pid); if (j && j.state === 'run') { j.state = 'pause'; j.ctl.abort(); } }
function cancel(pid) { const j = Z.jobs.get(pid); if (j) { j.state = 'cancel'; j.ctl.abort(); j.pids.forEach(p => Z.jobs.delete(p)); } const w = wantSet(); if (status(pid).st !== 'ready') { w.delete(pid); saveWant(w); } emit('change'); }
/* remove a package's files. Files another installed package still needs stay. Never touches anything the player made. */
async function remove(pid) {
  await manifest(); const p = Z.man.packages[pid]; if (!p || p.req) return { ok: false, why: 'required' };
  const by = users(pid); if (by.length) return { ok: false, why: 'used', by };
  const w = wantSet(); w.delete(pid);
  /* a shared library this package pulled in goes too, once nothing else installed needs it */
  const libs = (p.deps || []).filter(d => ![...w].some(x => x !== d && Z.man.packages[x] && (Z.man.packages[x].deps || []).includes(d)));
  libs.forEach(d => w.delete(d)); saveWant(w); await removed([pid, ...libs]);
  const keep = new Set([...w, 'core'].filter(x => Z.man.packages[x]).flatMap(x => pkgFiles(x)));
  const c = await caches.open(ASSETS); let freed = 0;
  for (const f of uniq([pid, ...libs].flatMap(x => pkgFiles(x)))) { if (keep.has(f)) continue; const u = urlOf(f); if (await c.delete(u)) { freed += Z.man.files[f][1]; Z.have.delete(u); if (scanning) fresh.set(u, undefined); } }
  emit('change'); return { ok: true, freed };
}
/* updates: wanted packages whose files changed in this version */
function updates() { if (!Z.man) return []; return [...wantSet()].filter(p => Z.man.packages[p]).map(status).filter(s => s.st === 'update' || (s.st === 'partial' && s.upd)); }
async function autoUpdate() { await scan(); const u = updates(), b = u.reduce((a, s) => a + s.upd + s.need, 0);
  if (u.length && b <= AUTO && conn().wifi !== false) return install(u.map(s => s.pid)); }

/* ---- storage ---- */
let persisted = null;
async function persist() { try { if (navigator.storage && navigator.storage.persist) { persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } } catch (e) {} return persisted; }
async function estimate() { try { return navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch (e) { return null; } }
async function userData() {   /* what the player made: counted, shown, backed up; never removed here */
  let ls = 0, keys = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ms_')) { keys++; ls += k.length + (localStorage.getItem(k) || '').length; } } } catch (e) {}
  const out = { settings: { keys, bytes: ls * 2 }, projects: 0, pbytes: 0, songs: 0, sbytes: 0 };
  try { const d = await libDB(false); if (d) {
    const ps = await all(d, 'projects'); out.projects = ps.length; out.pbytes = ps.reduce((a, p) => a + JSON.stringify(p).length, 0);
    const ss = await all(d, 'audio'); out.songs = ss.length; out.sbytes = ss.reduce((a, s) => a + ((s.data && s.data.byteLength) || s.size || 0), 0); d.close(); } } catch (e) {}
  return out;
}
/* My Library's database ('mindspin', version 2: 'projects' + 'audio'), opened read-only-ish and never upgraded from here */
function libDB(create) { return new Promise(res => { try { const r = indexedDB.open('mindspin');
  r.onupgradeneeded = () => { if (!create) { r.transaction.abort(); return; } const d = r.result; if (!d.objectStoreNames.contains('projects')) d.createObjectStore('projects', { keyPath: 'id' }); if (!d.objectStoreNames.contains('audio')) d.createObjectStore('audio', { keyPath: 'id' }); };
  r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains('projects')) { d.close(); return res(null); } res(d); }; r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } }); }
const all = (d, os) => new Promise((res, rej) => { const t = d.transaction(os, 'readonly'), q = t.objectStore(os).getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); });

/* ---- backup: one .zip with everything the player made ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(entries) {   /* stored (no compression: music is already compressed), standard zip that every phone and computer opens */
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const e of entries) { const name = enc.encode(e.name), data = e.data instanceof Uint8Array ? e.data : typeof e.data === 'string' ? enc.encode(e.data) : new Uint8Array(e.data), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), name); off += 30 + name.length + data.length; }
  const cs = cen.reduce((a, x) => a + x.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
function unzip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder(); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip file');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
  for (let i = 0; i < n; i++) { if (v.getUint32(p, true) !== 0x02014b50) throw new Error('damaged zip'); const meth = v.getUint16(p + 10, true), sz = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
    const name = dec.decode(u.subarray(p + 46, p + 46 + nl)); if (meth !== 0) throw new Error('compressed zip: not a MindSpin backup');
    const ds = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true); out[name] = u.slice(ds, ds + sz); p += 46 + nl + xl + cl; }
  return out;
}
async function backup() {
  const S = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ms_') && k !== 'ms_lib_fb') S[k] = localStorage.getItem(k); }
  const entries = [{ name: 'settings.json', data: JSON.stringify(S) }]; let projects = [], songs = [];
  const d = await libDB(false); if (d) { projects = await all(d, 'projects'); songs = await all(d, 'audio'); d.close(); }
  else { try { projects = Object.values(JSON.parse(localStorage.getItem('ms_lib_fb') || '{}')); } catch (e) {} }
  entries.push({ name: 'projects.json', data: JSON.stringify({ format: 'mindspin-backup', version: 1, made: Date.now(), projects }) });
  const meta = songs.map(s => { const { data, ...m } = s; return Object.assign(m, { file: 'songs/' + s.id + '.bin' }); });
  entries.push({ name: 'songs.json', data: JSON.stringify(meta) });
  songs.forEach(s => s.data && entries.push({ name: 'songs/' + s.id + '.bin', data: s.data }));
  entries.unshift({ name: 'mindspin-backup.json', data: JSON.stringify({ format: 'mindspin-full-backup', version: 1, made: Date.now(), build: window.BUILD_ID || '', projects: projects.length, songs: songs.length, settings: Object.keys(S).length }) });
  return { blob: zip(entries), projects: projects.length, songs: songs.length, settings: Object.keys(S).length };
}
/* restore adds what is missing and never overwrites: projects and songs with new ids go in; settings only where this phone has none */
async function restore(buf) {
  const z = unzip(buf), dec = new TextDecoder(), J = n => z[n] ? JSON.parse(dec.decode(z[n])) : null;
  const head = J('mindspin-backup.json'); if (!head || head.format !== 'mindspin-full-backup') throw new Error('This isn’t a MindSpin backup.');
  let set = 0, prj = 0, sng = 0; const S = J('settings.json') || {};
  Object.entries(S).forEach(([k, v]) => { if (k.startsWith('ms_') && localStorage.getItem(k) == null) { try { localStorage.setItem(k, v); set++; } catch (e) {} } });
  const d = await libDB(true);
  if (d) {
    const putAll = (os, recs) => new Promise((res, rej) => { const t = d.transaction(os, 'readwrite'), s = t.objectStore(os); let n = 0;
      recs.forEach(r => { const g = s.get(r.id); g.onsuccess = () => { if (!g.result) { s.put(r); n++; } }; }); t.oncomplete = () => res(n); t.onerror = () => rej(t.error); });
    const P = (J('projects.json') || {}).projects || [];
    prj = await putAll('projects', P.filter(p => p && typeof p.id === 'string' && p.format === 'mindspin-project'));
    const M = J('songs.json') || []; sng = await putAll('audio', M.filter(m => m && typeof m.id === 'string' && z[m.file]).map(m => { const { file, ...r } = m; return Object.assign(r, { data: z[file].buffer }); }));
    d.close();
  }
  return { settings: set, projects: prj, songs: sng };
}

/* ---- the service worker ---- */
function swMsg(m) { return new Promise(res => { const c = navigator.serviceWorker && navigator.serviceWorker.controller; if (!c) return res(null);
  const ch = new MessageChannel(); const t = setTimeout(() => res(null), 3000); ch.port1.onmessage = e => { clearTimeout(t); res(e.data); }; c.postMessage(m, [ch.port2]); }); }
async function swState() { Z.state = await swMsg({ t: 'state' }); return Z.state; }
async function check() {   /* look for a newer version: the browser fetches sw.js, a new one stages itself */
  if (!Z.reg || !navigator.onLine) return null;
  try { await Z.reg.update(); } catch (e) {}
  try { const r = await fetch(new URL('current.json', Z.scope).href + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) Z.latest = await r.json(); } catch (e) {}   /* under 100 bytes */
  return Z.latest;
}
/* is anything being played or recorded right now? an update never reloads the console under it (18 Dec 2026) */
function busy() { try {
  if (typeof GAMES !== 'undefined' && GAMES.G && GAMES.G.on) return 'game';
  if (typeof SPIN !== 'undefined' && SPIN.Z && SPIN.Z.on) return 'spinner';
  if (typeof BAND !== 'undefined' && BAND.M && (BAND.M.on || BAND.M.rec || BAND.M.play)) return 'band';
  if (typeof STUDIO !== 'undefined' && STUDIO.Z && (STUDIO.Z.play || STUDIO.Z.rec || (STUDIO.Z.el && STUDIO.Z.el.isConnected && getComputedStyle(STUDIO.Z.el).display !== 'none'))) return 'studio';
  if (typeof L !== 'undefined' && L && /^(rec|play|dub|count)/.test(L.st || '')) return 'loop';
} catch (e) {} return null; }
async function apply() { if (busy()) { toast(busy() === 'game' ? 'Finish your game first: the update waits for you.' : 'Finish your music first: the update waits for you.', 2600); return false; } const ok = await swMsg({ t: 'apply' }); location.reload(); return ok; }
/* how much a newer version costs this phone: the console page if it changed, plus the changed files of the core and of
   everything downloaded here. Reads the new manifest (about 13 KB as sent). */
async function updateSize() { const L2 = Z.latest; if (!L2 || !L2.manifest || !Z.man || L2.build === (window.BUILD_ID || Z.man.build)) return 0;
  if (Z.usz && Z.usz.m === L2.manifest) return Z.usz.b;
  try { const r = await fetch(new URL('assets.json?v=' + L2.manifest, Z.scope).href, { cache: 'no-store' }); if (!r.ok) return null; const nm = await r.json();
    const files = new Set(), add = (pid, seen = new Set()) => { const p = nm.packages[pid]; if (!p || seen.has(pid)) return; seen.add(pid); (p.files || []).forEach(f => files.add(f)); (p.deps || []).forEach(d => add(d, seen)); };
    ['core', ...wantSet()].forEach(p => add(p)); let b = nm.shell.h !== Z.man.shell.h ? nm.shell.s : 0;
    files.forEach(f => { const o = Z.man.files[f], n = nm.files[f]; if (n && (!o || o[0] !== n[0])) b += n[1]; });
    Z.usz = { m: L2.manifest, b }; return b; } catch (e) { return null; } }
/* the Update button: the same one the preview always had (top bar), shown when a verified new version is waiting */
function updBar(on) { let b = document.getElementById('updBar');
  if (!on) { if (b) b.remove(); return; } if (b) return;
  b = document.createElement('button'); b.id = 'updBar'; b.textContent = 'Update'; b.setAttribute('aria-label', 'A new version is ready. Tap to update.');
  b.onclick = e => { e.stopPropagation(); apply(); };   /* apply() waits while a game or music is going */
  const g = document.getElementById('setBtn'); if (g) g.parentNode.insertBefore(b, g); else document.body.appendChild(b); }
async function refreshUpd() { const s = await swState(); if (!s) return; updBar(!!(s.staged && s.active && s.staged.build !== s.active.build)); emit('change'); }

async function init() {
  if (!can()) { Z.ok = false; emit('change'); return; }
  try {
    Z.reg = await navigator.serviceWorker.register(new URL('sw.js', location.href.split(/[?#]/)[0]).href);
    Z.scope = Z.reg.scope; Z.ok = true;
    navigator.serviceWorker.addEventListener('controllerchange', () => { refreshUpd(); });
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 4000); });
    await manifest(); Z.dev = Z.man ? Z.man.channel === 'dev' : false;
    swMsg({ t: 'booted', build: window.BUILD_ID || '' });
    try { const b = window.BUILD_ID || '', seen = await kv(K('seen')).catch(() => null);   /* this version started: if it's new here, that was a successful update */
      if (b && (!seen || seen.build !== b)) { const pv = seen ? null : await kv(K('prev')).catch(() => null);   /* a version from before this record existed: the service worker's kept PREVIOUS says what it was */
        const from = seen && seen.build || pv && pv.build !== b && pv.build; if (from) await kv(K('updated'), { build: b, from, at: Date.now() }); await kv(K('seen'), { build: b, at: Date.now(), first: seen ? seen.first || seen.at : Date.now() }); }
      Z.seen = await kv(K('seen')).catch(() => null); Z.updated = await kv(K('updated')).catch(() => null); } catch (e) {}
    navigator.serviceWorker.addEventListener('message', e => { const m = e.data || {}; if (m.t === 'stage') { Z.stg = m; emit('change'); } else if (m.t === 'staged') { Z.stg = null; refreshUpd(); } });
    await scan(); Z.ready = true; emit('change');
    setTimeout(() => scan().then(() => emit('change')), 2500);   /* the worker may still be tidying up after an update: look again */
    refreshUpd(); setInterval(refreshUpd, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) check().then(refreshUpd); });
    setTimeout(() => { if (navigator.onLine) check().then(() => { refreshUpd(); autoUpdate(); }); }, 9000);
    offer();
  } catch (e) { console.warn('offline', e); Z.ok = false; emit('change'); }
}
/* first run: offer the starter library once, without getting in the way */
function offer() {
  if (pref.get('offered', false) || !Z.man) return;
  const miss = Z.man.starter.filter(p => status(p).st !== 'ready'), b = miss.reduce((a, p) => a + status(p).need + status(p).upd, 0);
  if (!miss.length) { pref.set('offered', true); return; }
  setTimeout(() => { if (typeof window.MSSTORE !== 'undefined') MSSTORE.welcome(miss, b); }, 7000);
}
function onNet() { Z.net = navigator.onLine; emit('net', Z.net); emit('change'); if (Z.net) setTimeout(() => check().then(refreshUpd), 1500); }
window.addEventListener('online', onNet); window.addEventListener('offline', onNet);

/* the old preview update check (dogspin.js) steps aside when the service worker handles updates */
const handlesUpdates = () => !!(Z.ok && navigator.serviceWorker && navigator.serviceWorker.controller);
setTimeout(init, 400);

/* diagnostics (developer mode) */
async function diag() {
  const st = await swState(), net = await kv('net').catch(() => null), est = await estimate();
  let shells = 0; try { shells = (await (await caches.open('ms-shell-v1')).keys()).length; } catch (e) {}
  return { page: window.BUILD_ID || '', sw: st, channel: Z.man && Z.man.channel, manifest: Z.man && Z.man.build, latest: Z.latest && Z.latest.build, files: Z.have.size,
    shells, net, est, persisted, conn: conn(), controlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller), scope: Z.scope };
}
async function clearFiles() { await caches.delete(ASSETS); Z.have.clear(); emit('change'); }   /* developer mode only: never user data */
async function rollback() { const ok = await swMsg({ t: 'rollback' }); if (ok) location.reload(); return ok; }

return { busy, updateSize, get stg() { return Z.stg; }, get latest() { return Z.latest; }, get seen() { return Z.seen; }, get updated() { return Z.updated; }, init, manifest, scan, status, install, pause, cancel, remove, users, updates, autoUpdate, check, apply, refreshUpd, persist, estimate, userData,
  backup, restore, zip, unzip, conn, allowed, pref, wantSet, diag, clearFiles, rollback, handlesUpdates, can, on: (t, f) => ev.addEventListener(t, e => f(e.detail)),
  get ok() { return Z.ok; }, get ready() { return !!Z.ready; }, get man() { return Z.man; }, get dev() { return Z.dev || params.has('dev'); }, get online() { return navigator.onLine; }, get persisted() { return persisted; },
  LARGE, _z: Z };
})();
window.MSOFF = MSOFF;
/* test hook (the automated offline tests reach the sampler and My Library, which live inside the engine's scope) */
window.__off = { get SAMPLES() { return typeof SAMPLES !== 'undefined' ? SAMPLES : null; }, get MSLIB() { return typeof MSLIB !== 'undefined' ? MSLIB : null; },
  audio: () => { try { audioInit(); } catch (e) {} return typeof AC !== 'undefined' && !!AC; } };
