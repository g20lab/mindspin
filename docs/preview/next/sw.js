/* MindSpin service worker: the console keeps working with no connection.

   Stamped at build time by device/offline/make.py. Design (platform/offline/architecture.md):
   - The console page (the "shell") is stored by content hash. One version is ACTIVE, at most one is STAGED (a downloaded,
     verified update) and one is PREVIOUS (kept so a bad update can roll back). Pointers live in IndexedDB, shared with the page.
   - A new version is staged during this worker's install: its manifest, shell and every core file are downloaded and checked
     against their SHA-256 before anything changes. A failed or interrupted install changes nothing; the browser tries again.
   - A staged version becomes active only when no MindSpin window is open (the next launch), or when the player taps Update.
     Nothing is swapped under a game or a recording.
   - Files listed in the manifest (pictures, instruments, libraries) are served from storage first and checked by hash.
     When online, anything the page fetches that the manifest knows is kept, so nothing is downloaded twice.
   - Channel 'dev' (the founder's trial builds): each launch asks current.json (under 100 bytes) which build is live; a new
     deploy is fetched (only what changed), checked and opened at once. Channel 'prod': the stored page opens instantly, and an
     update waits, staged, for the next launch or a tap on Update.
   - Anything else (museum pictures, Wikipedia, YouTube) is left to the network and simply fails quietly offline. */
const BUILD = "20261218104952", CHANNEL = "dev", MANIFEST = "37cfaf42ee56f796";
const SCOPE = self.registration.scope;                       /* e.g. https://themindspin.com/preview/next/ */
const ASSETS = 'ms-assets-v1', SHELLS = 'ms-shell-v1';
const K = n => SCOPE + '|' + n;                              /* state keys are per install location (preview, next…) */

/* ---------- tiny IndexedDB key/value store, shared with the page (device/offline/offline.js) ---------- */
let dbp = null;
function db() {
  return dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('mindspin-offline', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); }; }));
}
async function kv(key, val) {
  const d = await db();
  return new Promise((res, rej) => { const t = d.transaction('kv', val === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('kv');
    const q = val === undefined ? s.get(key) : val === null ? s.delete(key) : s.put(val, key);
    t.oncomplete = () => res(val === undefined ? q.result : val); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
}

/* ---------- helpers ---------- */
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const digest = async buf => hex(await crypto.subtle.digest('SHA-256', buf));
const clean = u => { const x = new URL(u); x.search = ''; x.hash = ''; return x.href; };
const shellKey = h => SCOPE + '__shell/' + h;
let MAN = null, MANROOT = '', STAGEMAN = null;              /* the active manifest (and a staged one) in memory */

async function load() {
  if (MAN) return MAN;
  const a = await kv(K('active')).catch(() => null);
  if (a && a.man) { MAN = a.man; MANROOT = new URL(MAN.root, SCOPE).href; }
  const s = await kv(K('staged')).catch(() => null); STAGEMAN = s && s.man ? s.man : null;
  return MAN;
}
function expect(url) {                                        /* the hash a file should have, by the active (or staged) manifest */
  const c = clean(url);
  for (const m of [MAN, STAGEMAN]) { if (!m) continue; const root = new URL(m.root, SCOPE).href;
    if (c.startsWith(root)) { const f = m.files[decodeURI(c.slice(root.length))]; if (f) return f; } }
  return null;
}
async function fetchChecked(url, h, plain) {                  /* get one file and check its hash */
  const ok = async r => { if (!r || !r.ok) return null; const buf = await r.arrayBuffer(); return (await digest(buf)).startsWith(h) ? { buf, type: r.headers.get('content-type') } : null; };
  /* the browser's own cache first (the page may have just loaded this very file): free, and the hash says if it's right */
  let got = null; try { got = await ok(await fetch(plain || url, { cache: 'force-cache' })); } catch (e) {}
  if (!got) { const u = new URL(url); u.searchParams.set('v', h); const r = await fetch(u.href, { cache: 'no-store' });   /* past every cache */
    if (!r.ok) throw new Error(r.status + ' ' + url); got = await ok(r); if (!got) throw new Error('hash mismatch ' + url); }
  return new Response(got.buf, { status: 200, headers: { 'content-type': got.type || 'application/octet-stream', 'x-ms-h': h, 'content-length': String(got.buf.byteLength) } });
}
async function count(kind, n) { try { const c = (await kv('net')) || { dl: 0, rt: 0, since: Date.now() }; c[kind] = (c[kind] || 0) + n; await kv('net', c); } catch (e) {} }

/* ---------- install: stage this build (manifest, console page, core files), all verified ---------- */
async function stage() {
  const r = await fetch(new URL('assets.json?v=' + MANIFEST, SCOPE).href, { cache: 'no-store' });
  if (!r.ok) throw new Error('manifest ' + r.status);
  const body = await r.arrayBuffer();
  if (!(await digest(body)).startsWith(MANIFEST)) throw new Error('manifest is from another build (deploy still spreading?)');
  const man = JSON.parse(new TextDecoder().decode(body)), root = new URL(man.root, SCOPE).href;
  const shells = await caches.open(SHELLS), assets = await caches.open(ASSETS);
  /* plan first, so the Storage screen can show how much this update is and how far along it is */
  const needShell = !(await shells.match(shellKey(man.shell.h))), todo = [];
  for (const f of man.packages.core.files) { const have = await assets.match(root + f); if (!(have && have.headers.get('x-ms-h') === man.files[f][0])) todo.push(f); }
  const total = (needShell ? man.shell.s : 0) + todo.reduce((a, f) => a + man.files[f][1], 0); let done = 0;
  const say = () => tell({ t: 'stage', build: man.build, done, total });
  say();
  if (needShell) { await shells.put(shellKey(man.shell.h), await fetchChecked(SCOPE + 'index.html', man.shell.h, SCOPE)); done += man.shell.s; say(); }
  let bytes = 0;
  for (const f of todo) { await assets.put(root + f, await fetchChecked(root + f, man.files[f][0])); bytes += man.files[f][1]; done += man.files[f][1]; say(); }
  count('dl', bytes + (needShell ? man.shell.s : 0));
  const st = { build: man.build, man, at: Date.now() };
  const act = await kv(K('active')).catch(() => null);
  if (!act) await kv(K('active'), Object.assign(st, { boots: 0 }));         /* first install: this is the console */
  else if (act.build !== man.build) await kv(K('staged'), st);              /* an update: waits for the next launch or a tap */
  MAN = null; await load(); tell({ t: 'staged', build: man.build, total });
}
async function tell(m) { try { (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).forEach(c => c.postMessage(m)); } catch (e) {} }
self.addEventListener('install', e => { e.waitUntil(stage().then(() => self.skipWaiting())); });

async function promote(why) {                                  /* staged → active; the old active is kept as previous */
  const s = await kv(K('staged')); if (!s) return false;
  const a = await kv(K('active'));
  if (a) await kv(K('prev'), { build: a.build, man: a.man, at: a.at });
  await kv(K('active'), Object.assign(s, { boots: 0, why })); await kv(K('staged'), null);
  MAN = null; STAGEMAN = null; await load(); tidy(); return true;
}
async function tidy() {                                         /* drop stored console pages and files no version still uses */
  try {
    const keep = new Set(), files = new Set();
    for (const n of ['active', 'staged', 'prev']) { const v = await kv(K(n)); if (v && v.man) { keep.add(shellKey(v.man.shell.h)); } }
    const shells = await caches.open(SHELLS);
    for (const q of await shells.keys()) if (q.url.startsWith(SCOPE + '__shell/') && !keep.has(q.url)) await shells.delete(q);
    for (const n of ['active', 'staged']) { const v = await kv(K(n)); if (v && v.man) { const root = new URL(v.man.root, SCOPE).href; Object.keys(v.man.files).forEach(f => files.add(root + f)); } }
    const assets = await caches.open(ASSETS), root = MAN ? new URL(MAN.root, SCOPE).href : null;
    if (root) for (const q of await assets.keys()) if (q.url.startsWith(root) && !files.has(q.url) && !q.url.includes('/__')) await assets.delete(q);
  } catch (e) {}
}
self.addEventListener('activate', e => { e.waitUntil((async () => { await self.clients.claim(); await load(); tidy(); })()); });

/* ---------- the console page ---------- */
/* dev channel: on every launch, a tiny look at assets.json (2.5 s at most). Same build: the stored page opens, no download.
   A new build: its page and changed core files are fetched, checked and made active straight away, so the founder sees a new
   deploy on the next open without paying for anything that didn't change. No connection: the stored page opens. */
async function devFollow() {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500);
  const c = await fetch(new URL('current.json?t=' + Date.now(), SCOPE).href, { cache: 'no-store', signal: ctl.signal }); clearTimeout(t);
  if (!c.ok) return; const cur = await c.json(); await load();
  if (MAN && cur.build === MAN.build) return;
  const r = await fetch(new URL('assets.json?v=' + cur.manifest, SCOPE).href, { cache: 'no-store' }); if (!r.ok) return;
  const body = await r.arrayBuffer(); if (!(await digest(body)).startsWith(cur.manifest)) return;   /* deploy still spreading: next time */
  const man = JSON.parse(new TextDecoder().decode(body));
  const shells = await caches.open(SHELLS), assets = await caches.open(ASSETS), root = new URL(man.root, SCOPE).href;
  if (!(await shells.match(shellKey(man.shell.h)))) await shells.put(shellKey(man.shell.h), await fetchChecked(SCOPE + 'index.html', man.shell.h, SCOPE));
  for (const f of man.packages.core.files) { const url = root + f, h = man.files[f][0], have = await assets.match(url); if (!have || have.headers.get('x-ms-h') !== h) await assets.put(url, await fetchChecked(url, h)); }
  await kv(K('staged'), { build: man.build, man, at: Date.now() }); await promote('new deploy (dev channel)');
}
const isShell = u => { const x = new URL(u); return x.origin === new URL(SCOPE).origin && (x.pathname === new URL(SCOPE).pathname || x.pathname === new URL(SCOPE).pathname + 'index.html'); };
async function storedShell() {
  await load(); let a = await kv(K('active'));
  /* a version that was opened three times without ever starting is rolled back to the one before */
  if (a && a.boots >= 3) { const p = await kv(K('prev')); if (p) { await kv(K('active'), Object.assign(p, { boots: 0, why: 'rollback from ' + a.build })); await kv(K('prev'), null); MAN = null; await load(); a = await kv(K('active')); } }
  if (!a) return null;
  const r = await (await caches.open(SHELLS)).match(shellKey(a.man.shell.h));
  if (r) { a.boots = (a.boots || 0) + 1; kv(K('active'), a).catch(() => {}); }
  return r || null;
}
async function shell(e) {
  const wins = (await self.clients.matchAll({ type: 'window' })).filter(c => c.url.startsWith(SCOPE) && c.id !== e.resultingClientId);
  if (!wins.length && (await kv(K('staged')).catch(() => null))) await promote('next launch');   /* a fresh launch picks up the staged update */
  if (CHANNEL === 'dev') {   /* trial builds: ask the server which build is current (current.json, under 100 bytes); a newer one is taken at once */
    try { await devFollow(); } catch (err) {}
  }
  const s = await storedShell(); if (s) return s;
  return fetch(e.request);
}

/* ---------- files from the manifest ---------- */
/* a file is kept as it's played, unless every package it belongs to was removed by the player (removing must stick) */
let OWN = null, OWNB = null;
async function keepable(key) {
  if (!MAN) return true; const root = new URL(MAN.root, SCOPE).href; if (!key.startsWith(root)) return true;
  if (OWNB !== MAN.build) { OWN = {}; OWNB = MAN.build; for (const [pid, pk] of Object.entries(MAN.packages)) for (const f of pk.files) (OWN[f] = OWN[f] || []).push(pid); }
  const pids = OWN[decodeURI(key.slice(root.length))] || []; if (!pids.length) return true;
  const gone = new Set((await kv('removed').catch(() => null)) || []); return pids.some(p => !gone.has(p));
}
async function asset(e, f) {
  const assets = await caches.open(ASSETS), key = clean(e.request.url), have = await assets.match(key);
  if (have && have.headers.get('x-ms-h') === f[0]) return have;
  try { const r = await fetchChecked(key, f[0]); if (await keepable(key)) assets.put(key, r.clone()).then(() => count('rt', f[1])).catch(() => {}); return r; }
  catch (err) { if (have) return have; throw err; }           /* offline with an older copy: the older copy still plays */
}

self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.origin !== self.location.origin) return;             /* museums, Wikipedia, YouTube: straight to the network */
  if (u.searchParams.has('nosw') || u.searchParams.has('msdl')) return;   /* ?nosw: bypass for debugging; msdl: the page's own downloads */
  if (q.mode === 'navigate' && isShell(q.url)) return e.respondWith(shell(e));
  if (q.headers.has('range')) return;
  e.respondWith((async () => {
    await load(); const f = expect(q.url);
    if (f) { try { return await asset(e, f); } catch (err) { return new Response('', { status: 504, statusText: 'offline' }); } }
    try { return await fetch(q); }
    catch (err) { const c = await caches.match(clean(q.url)); return c || new Response('', { status: 504, statusText: 'offline' }); }
  })());
});

/* ---------- messages from the page ---------- */
self.addEventListener('message', e => {
  const m = e.data || {}, reply = v => { if (e.ports && e.ports[0]) e.ports[0].postMessage(v); };
  e.waitUntil((async () => {
    if (m.t === 'booted') { const a = await kv(K('active')); if (a && a.build === m.build) { a.boots = 0; a.ok = Date.now(); await kv(K('active'), a); } return reply(true); }
    if (m.t === 'apply') return reply(await promote('tapped Update'));
    if (m.t === 'state') { const [a, s, p] = await Promise.all(['active', 'staged', 'prev'].map(n => kv(K(n)))); const b = x => x && { build: x.build, at: x.at, ok: x.ok, why: x.why };
      return reply({ sw: BUILD, channel: CHANNEL, active: b(a), staged: b(s), prev: b(p) }); }
    if (m.t === 'rollback') { const p = await kv(K('prev')); if (!p) return reply(false); const a = await kv(K('active')); await kv(K('active'), Object.assign(p, { boots: 0, why: 'rolled back by hand' })); await kv(K('prev'), a ? { build: a.build, man: a.man, at: a.at } : null); MAN = null; await load(); return reply(true); }
    reply(null);
  })());
});
