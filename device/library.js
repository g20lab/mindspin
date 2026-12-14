/* ---------- My Library (Monday queue, Addendum 15, phase 1) ----------
   One project format for every piece of music made in MindSpin, kept on this phone (IndexedDB; localStorage if that is missing).
   A project keeps the engine's own recording exactly as it was made (data.fidget / data.mus / data.band), so nothing is lost,
   plus a track list (one per recorded layer) with mute, solo and volume, an untouched original ("master") and an undo history.
   Projects play here on their own (the little player below), load into FidgetSpin, any game's music layer or Motion Band,
   and can be remixed, duplicated, exported, imported and backed up as files. Nothing leaves the phone unless you export it. */
const MSLIB = (() => {
const FMT = 'mindspin-project', BAK = 'mindspin-backup', VER = 1, DBN = 'mindspin', OS = 'projects', AS = 'audio', HMAX = 15, EMAX = 20000;
const KIND = { loop: 'Loop', soundtrack: 'Soundtrack', band: 'Band take', studio: 'Studio project' };
const TABS = [['all', 'All'], ['studio', 'Studio'], ['loop', 'Loops'], ['soundtrack', 'Soundtracks'], ['band', 'Band']];
const V = { tab: 'all', id: null, sure: '', ren: false, play: null, el: null };
const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
/* its own message line, fixed on top, so it shows over a game or Motion Band too (the app's toast sits under them) */
let sayT = 0; function say(m, ms) { let t = document.getElementById('msltoast'); if (!t) { t = document.createElement('div'); t.id = 'msltoast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => t.classList.remove('on'), ms || 2600); }
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);

/* ---- storage: IndexedDB, with a localStorage copy as the fallback (private browsing, old phones) ---- */
let dbp = null;
function idb() {
  if (dbp) return dbp;
  dbp = new Promise(res => { try { if (!window.indexedDB) return res(null); const r = indexedDB.open(DBN, 2);   /* v2 adds 'audio': imported songs, stored exactly as they came, never changed */
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains(OS)) d.createObjectStore(OS, { keyPath: 'id' }); if (!d.objectStoreNames.contains(AS)) d.createObjectStore(AS, { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); } catch (e) { res(null); } });
  return dbp;
}
const fb = { all: () => Object.values(store.get('lib_fb', {}) || {}), put: p => { const m = store.get('lib_fb', {}) || {}; m[p.id] = p; localStorage.setItem('ms_lib_fb', JSON.stringify(m)); },
  del: id => { const m = store.get('lib_fb', {}) || {}; delete m[id]; store.set('lib_fb', m); } };
function req(mode, f, os) { return idb().then(d => new Promise((res, rej) => { const t = d.transaction(os || OS, mode), q = f(t.objectStore(os || OS)); let out;
  if (q) q.onsuccess = () => { out = q.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); })); }
async function all() { const d = await idb(); const a = d ? (await req('readonly', s => s.getAll())) || [] : fb.all(); return a.sort((x, y) => y.updated - x.updated); }
async function get(id) { const d = await idb(); return d ? req('readonly', s => s.get(id)) : fb.all().find(p => p.id === id); }
async function put(p) { p.updated = Date.now(); try { const d = await idb(); if (d) await req('readwrite', s => s.put(p)); else fb.put(p); persist(); return true; }
  catch (e) { say('There’s no room left on this phone for MindSpin to save. Export or delete something in My Library first.', 4200); return false; } }
async function del(id) { const d = await idb(); if (d) await req('readwrite', s => s.delete(id)); else fb.del(id); }
/* songs: { id, name, type, size, dur, added, data }. data is the file's bytes exactly as imported (an ArrayBuffer: every browser can keep those). */
const audio = {
  put: async a => { const d = await idb(); if (!d) { say('This browser can’t keep songs on the phone (private browsing?). The song plays now but won’t be saved.', 3800); return false; }
    try { await req('readwrite', s => s.put(a), AS); persist(); return true; } catch (e) { say('There’s no room left on this phone to keep that song.', 3200); return false; } },
  get: async id => { const d = await idb(); return d ? req('readonly', s => s.get(id), AS) : null; },
  list: async () => { const d = await idb(); if (!d) return []; const a = (await req('readonly', s => s.getAll(), AS)) || []; return a.map(x => ({ id: x.id, name: x.name, dur: x.dur, size: x.size, added: x.added })).sort((x, y) => y.added - x.added); },
  del: async id => { const d = await idb(); if (d) await req('readwrite', s => s.delete(id), AS); } };
let asked = false;
function persist() { if (asked) return; asked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }

/* ---- the format ---- */
const evOf = p => p.kind === 'loop' ? p.data.fidget.ev : p.kind === 'soundtrack' ? ((p.data.mus.loop || {}).ev || []) : p.kind === 'studio' ? p.data.studio.ev : p.data.band.ev;
const layOf = (p, e) => p.kind === 'band' ? e.layer : (e.l || 1);
const lenOf = p => p.kind === 'loop' ? p.data.fidget.len : p.kind === 'soundtrack' ? ((p.data.mus.loop || {}).len || 0) : p.kind === 'studio' ? p.data.studio.len : p.data.band.bars * 16 * 15 / p.data.band.bpm;
function tracksFor(p, old) { const ls = [...new Set(evOf(p).map(e => layOf(p, e)))].sort((a, b) => a - b), keep = {}; (old || []).forEach(t => keep[t.l] = t);
  const nm = l => { if (p.kind !== 'studio') return 'Layer ' + (ls.indexOf(l) + 1); const e = evOf(p).find(x => x.l === l), n = e && typeof SAMPLES !== 'undefined' ? SAMPLES.NAMES[e.i] : ''; return (n || 'Track') + ' ' + (ls.indexOf(l) + 1); };
  return ls.map(l => Object.assign({ l, name: nm(l), mute: false, solo: false, vol: 1 }, keep[l] || {}, { l })); }
const body = p => clone({ name: p.name, tempo: p.tempo, tracks: p.tracks, data: p.data });
function make(kind, name, origin, data, tempo) { const t = Date.now();
  const p = { format: FMT, version: VER, id: uid(), kind, name, created: t, updated: t, origin, family: { parent: null, remix: false }, sound: { build: window.BUILD_ID || '', lib: 1 }, tempo: tempo || null, tracks: [], data, hist: [], redo: [] };
  p.tracks = tracksFor(p); p.master = body(p); return p; }
/* imported files are checked field by field: only known sounds and sane numbers get in */
const okKit = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(KIT, k) && typeof KIT[k] === 'function';
const okPack = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(PACKS, k) && PACKS[k] && typeof PACKS[k].play === 'function';
const okBand = k => typeof BAND !== 'undefined' && typeof k === 'string' && Object.prototype.hasOwnProperty.call(BAND.V, k);
function cleanEv(kind, a, len) { if (!Array.isArray(a)) return []; const out = [];
  for (const e of a.slice(0, EMAX)) { if (!e || typeof e !== 'object') continue;
    if (kind === 'studio') { const t = num(e.t, -1); if (!okKit(e.i) || t < 0 || (len && t > len)) continue; out.push({ i: e.i, m: Math.min(108, Math.max(12, num(e.m, 60) | 0)), t, g: Math.min(1.5, Math.max(0, num(e.g, 1))), l: Math.max(1, num(e.l, 1) | 0) }); continue; }
    if (kind === 'band') { if (!okBand(e.k)) continue; out.push({ k: e.k, v: Math.min(1, Math.max(0, num(e.v, .8))), i: e.i == null ? undefined : num(e.i, 0) | 0, p: num(e.p, 0), layer: Math.max(1, num(e.layer, 1) | 0) }); continue; }
    const t = num(e.t, -1); if (t < 0 || (len && t >= len)) continue; const l = Math.max(1, num(e.l, 1) | 0);
    const kk = kind === 'loop' ? e.k : e.v;
    if (okKit(kk)) out.push(kind === 'loop' ? { k: kk, g: num(e.g, 1), m: e.m, b: e.b ? 1 : 0, t, l } : { v: kk, g: num(e.g, 1), m: e.m, t, l });
    else if (okPack(e.p)) out.push({ p: e.p, r: num(e.r, 1), d: num(e.d, 1), a: num(e.a, .5), dir: num(e.dir, 1), t, l }); }
  return out; }
function clean(x) { if (!x || x.format !== FMT || !(num(x.version, 99) <= VER) || !KIND[x.kind] || !x.data) return null;
  const s = v => String(v == null ? '' : v).slice(0, 60), d = x.data; let data;
  if (x.kind === 'loop') { const f = d.fidget || {}, len = Math.min(120, Math.max(.4, num(f.len, 0))); data = { fidget: { len, layer: 1, ev: cleanEv('loop', f.ev, len) } }; data.fidget.layer = Math.max(1, ...data.fidget.ev.map(e => e.l)); }
  else if (x.kind === 'soundtrack') { const m = d.mus || {}, lp = m.loop || null, len = lp ? Math.min(120, Math.max(.4, num(lp.len, 0))) : 0;
    data = { mus: { mod: {}, groove: s(m.groove) || 'synthwave', tempo: num(m.tempo, 0) | 0, tempox: num(m.tempox, 0), beat: !!m.beat, mute: {}, riffs: {}, vol: {}, loop: lp ? { len, ev: cleanEv('soundtrack', lp.ev, len) } : null } };
    ['mod', 'mute', 'vol'].forEach(k => Object.keys(m[k] || {}).slice(0, 40).forEach(n => { const v = m[k][n]; if (typeof v === 'number' || typeof v === 'boolean') data.mus[k][s(n)] = v; })); }
  else if (x.kind === 'studio') { const st = d.studio || {}, len = Math.min(3600, Math.max(1, num(st.len, 16))), sg = st.song || null;
    data = { studio: { len, rate: Math.min(1.5, Math.max(.5, num(st.rate, 1))), svol: Math.min(1.5, Math.max(0, num(st.svol, 1))), key: num(st.key, 0) | 0, minor: !!st.minor,
      loop: st.loop && num(st.loop.a, -1) >= 0 && num(st.loop.b, 0) > num(st.loop.a, 0) ? { a: num(st.loop.a, 0), b: num(st.loop.b, 0) } : null,
      song: sg ? { aid: s(sg.aid), name: s(sg.name), dur: num(sg.dur, 0) } : null, ev: cleanEv('studio', st.ev, len) } }; }
  else { const b = d.band || {}; data = { band: { bpm: Math.min(160, Math.max(60, num(b.bpm, 92))), bars: [1, 2, 4].includes(b.bars) ? b.bars : 2, ev: cleanEv('band', b.ev) } }; }
  const p = make(x.kind, s(x.name) || KIND[x.kind], { where: s((x.origin || {}).where), game: s((x.origin || {}).game), gname: s((x.origin || {}).gname) }, data, null);
  p.created = num(x.created, p.created); p.tracks = tracksFor(p, (x.tracks || []).map(t => ({ l: num(t.l, 1) | 0, name: s(t.name), mute: !!t.mute, solo: !!t.solo, vol: Math.min(1.5, Math.max(0, num(t.vol, 1))) })));
  p.master = body(p); return p; }

/* ---- the mix: solo wins over mute; volume scales each sound ---- */
function mixed(p) { const tr = p.tracks, solo = tr.some(t => t.solo), T = {}; tr.forEach(t => T[t.l] = t);
  const audible = l => { const t = T[l]; return !t ? true : solo ? t.solo : !t.mute; }, vol = l => (T[l] ? T[l].vol : 1);
  return evOf(p).filter(e => audible(layOf(p, e))).map(e => { const v = vol(layOf(p, e)), o = Object.assign({}, e);
    if (p.kind === 'band') o.v = Math.min(1, e.v * v); else if (o.p) o.a = (e.a || .5) * v; else o.g = (e.g || 1) * v; return o; }); }
const mixOf = p => mixed(p);
const renum = ev => { const ls = [...new Set(ev.map(e => e.l))].sort((a, b) => a - b); return ev.map(e => Object.assign({}, e, { l: ls.indexOf(e.l) + 1 })); };

/* ---- a little player, so anything in the library can be heard from anywhere ---- */
function fire(p, e, at) { AT0 = Math.max(0, at - AC.currentTime);
  try { if (p.kind === 'studio') { GM = e.g || 1; KIT[e.i](e.m); }
    else if (p.kind === 'band') BAND.V[e.k](e.v, e.i);
    else if (e.p) PACKS[e.p].play(e.r, e.d, e.a, null, e.dir || 1);
    else { GM = (e.g || 1) * (p.kind === 'soundtrack' ? .9 : 1); KIT[p.kind === 'loop' ? e.k : e.v](e.m); } } catch (er) {} finally { AT0 = 0; GM = 1; } }
function play(p) { if (p.kind === 'studio' && typeof STUDIO !== 'undefined') { close(); return STUDIO.open(p.id); } stopPlay(); audioInit(); if (!AC) return; if (AC.state === 'suspended') AC.resume();
  const len = lenOf(p); if (!len) return say('This one has no recorded loop to play.', 2200);
  const sd = p.kind === 'band' ? 15 / p.data.band.bpm : 0, ev = mixed(p).map(e => Object.assign({}, e, { t: p.kind === 'band' ? e.p * sd : e.t }));
  const P = { id: p.id, start: AC.currentTime + .08, from: AC.currentTime + .08, len, timer: 0 }; V.play = P;
  P.timer = setInterval(() => { const end = AC.currentTime + .12;
    for (let k = Math.floor((P.from - P.start) / len); P.start + k * len < end; k++) for (const e of ev) { const at = P.start + k * len + e.t; if (at >= P.from && at < end) fire(p, e, at); }
    P.from = end; }, 25); render(); }
function stopPlay() { if (V.play) { clearInterval(V.play.timer); V.play = null; } }

/* ---- where you are: what can be saved, and where a project can be loaded ---- */
function ctx() { try { if (typeof BAND !== 'undefined' && BAND.M.on) return 'band'; } catch (e) {}
  try { const g = GAMES.G; if (g.on && g.cur && GAMES.MUS) return 'game'; } catch (e) {}
  return inFidget() ? 'fidget' : ''; }
const ctxName = () => ({ band: 'Motion Band', game: (() => { try { return GAMES.G.cur.n; } catch (e) { return 'this game'; } })(), fidget: 'FidgetSpin' }[ctx()] || '');
function canUse(p, c) { if (p.kind === 'studio') return false; return c === 'band' ? p.kind === 'band' : c === 'fidget' || c === 'game' ? p.kind !== 'band' : false; }

async function saveFrom(c, name) {
  let p = null;
  if (c === 'fidget') { const done = L.st === 'dub' ? L.layer - 1 : L.layer, ev = L.ev.filter(e => e.l <= done);
    if (!L.len || !ev.length) { say('Record a loop first, then save it.', 2400); return null; }
    p = make('loop', name || 'My loop', { where: 'fidget' }, { fidget: { len: +L.len.toFixed(4), layer: done, ev: ev.map(e => Object.assign({}, e, { t: +e.t.toFixed(4) })) } }, B.on ? { bpm: B.bpm } : null); }
  else if (c === 'game') { const MU = GAMES.MUS, sn = MU.snapshot(), g = GAMES.G.cur;
    if (!(sn.loop && sn.loop.len) && !sn.beat && !Object.keys(sn.riffs || {}).length) { say('Switch on the music and play something first, then save it.', 2600); return null; }
    p = make('soundtrack', name || (g.n + ' music'), { where: 'game', game: g.id, gname: g.n }, { mus: clone(sn) }, { groove: sn.groove, tempo: sn.tempo }); }
  else if (c === 'band') { const M = BAND.M; if (!M.ev.length) { say('Record something in Motion Band first, then save it.', 2400); return null; }
    p = make('band', name || 'Band take', { where: 'band' }, { band: { bpm: M.bpm, bars: M.bars, ev: M.ev.map(e => ({ k: e.k, v: e.v, i: e.i, p: e.p, layer: e.layer })) } }, { bpm: M.bpm }); }
  if (!p) return null;
  if (!(await put(p))) return null; hap(); say('Saved “' + p.name + '” to My Library ✓', 2400); return p; }

function useHere(p) { const c = ctx(); if (!canUse(p, c)) return say(c ? 'This one can’t play in ' + ctxName() + '.' : 'Open FidgetSpin, a game’s music, or Motion Band to play along with it.', 2800);
  stopPlay(); const ev = mixed(p);
  if (c === 'fidget') { const f = p.kind === 'loop' ? renum(ev) : renum(ev.map(e => e.p ? e : { k: e.v, g: e.g, m: e.m, b: 0, t: e.t, l: e.l }));
    if (!f.length) return say('Every track is muted.', 1800);
    loopHalt(); if (B.on) beatStop(); L.ev = f; L.len = lenOf(p); L.layer = Math.max(...f.map(e => e.l)); L.tail = null; L.beatRec = false; L.st = 'play'; loopPlay(); loopUI(); }
  else if (c === 'game') { const MU = GAMES.MUS; let sn;
    if (p.kind === 'soundtrack') { sn = clone(p.data.mus); if (sn.loop) sn.loop.ev = renum(ev); }
    else sn = { loop: { len: lenOf(p), ev: renum(ev).map(e => e.p ? e : { v: e.k, g: e.g, m: e.m, t: e.t, l: e.l }) } };
    MU.restore(sn, store.get('mus_groove', 'synthwave')); MU.setOn(true); }
  else { const M = BAND.M; M.ev = ev.map(e => Object.assign({}, e, { born: -1e9 })); M.layer = Math.max(0, ...M.ev.map(e => e.layer)); M.bpm = p.data.band.bpm; M.bars = p.data.band.bars; M.rec = false; if (BAND.ui) BAND.ui(); }
  hap(); close(); say('Playing “' + p.name + '” in ' + ctxName() + '. Record on top to add layers; the saved copy stays as it is.', 3200); }

/* ---- versions: every change can be undone; the original stays until you choose to replace it ---- */
async function change(p, f) { p.hist = (p.hist || []).concat([body(p)]).slice(-HMAX); p.redo = []; f(p); if (await put(p)) render(); }
function apply(p, b) { p.name = b.name; p.tempo = b.tempo; p.tracks = b.tracks; p.data = b.data; }
async function undo(p) { if (!(p.hist || []).length) return; p.redo = (p.redo || []).concat([body(p)]); apply(p, p.hist.pop()); await put(p); render(); }
async function redo(p) { if (!(p.redo || []).length) return; p.hist = (p.hist || []).concat([body(p)]); apply(p, p.redo.pop()); await put(p); render(); }
async function copyOf(p, name, remix) { const q = clone(p); q.id = uid(); q.name = name; q.created = Date.now(); q.family = { parent: p.id, pname: p.name, remix: !!remix }; q.hist = []; q.redo = []; q.master = body(q); return (await put(q)) ? q : null; }

/* ---- files: one project, or the whole library as a backup ---- */
const fname = s => String(s).replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 60) || 'MindSpin';
const strip = p => { const o = clone(p); delete o.hist; delete o.redo; return o; };
function download(name, obj) { const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
  try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: name }).catch(() => {}); } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
async function backup() { const a = await all(); if (!a.length) return say('Nothing to back up yet.', 1800);
  download('MindSpin library ' + new Date().toISOString().slice(0, 10) + '.mindspin.json', { format: BAK, version: VER, made: Date.now(), projects: a.map(strip) }); }
function pick() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) f.text().then(importText).catch(() => say('That file couldn’t be read.', 2000)); }; inp.click(); }
async function importText(txt) { let x; try { x = JSON.parse(txt); } catch (e) { return say('That isn’t a MindSpin file.', 2000); }
  const list = x && x.format === BAK && Array.isArray(x.projects) ? x.projects : [x]; let n = 0;
  for (const raw of list.slice(0, 500)) { const p = clean(raw); if (p && await put(p)) n++; }
  say(n ? 'Added ' + n + ' to My Library. Nothing already there was changed.' : 'Nothing in that file could be added.', 2600); V.id = null; render(); return n; }
async function room() { try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); const mb = v => (v / 1048576).toFixed(v < 1048576 * 10 ? 1 : 0) + ' MB';
  return 'Using ' + ((e.usage || 0) < 104858 ? 'under 0.1 MB' : mb(e.usage)) + (e.quota ? ' of about ' + mb(e.quota) : ''); } } catch (e) {} return ''; }

/* ---- the panel ---- */
function dom() { if (V.el) return V.el; const d = document.createElement('div'); d.id = 'msl'; document.body.appendChild(d); V.el = d;
  d.addEventListener('click', onClick); d.addEventListener('change', onChange); d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
  return d; }
const fmtD = ts => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const from = p => p.kind === 'studio' ? (p.data.studio.song ? '“' + p.data.studio.song.name + '”' : 'the Studio') : p.origin && p.origin.where === 'game' ? (p.origin.gname || 'a game') : p.origin && p.origin.where === 'band' ? 'Motion Band' : 'FidgetSpin';
async function render() { const d = dom(); if (!d.classList.contains('on')) return;
  const a = await all(), c = ctx();
  if (V.id) { const p = a.find(x => x.id === V.id); if (p) return detail(d, p, c); V.id = null; }
  const shown = a.filter(p => V.tab === 'all' || p.kind === V.tab), canSave = c && !(c === 'fidget' && !L.len);
  d.innerHTML = `<div class="mslp" role="dialog" aria-label="My Library"><div class="mslh"><h3>My Library</h3><button data-m="x" aria-label="Close">✕</button></div>
    ${canSave ? `<button class="mslsave" data-m="save">♥ Save what’s playing in ${esc(ctxName())}</button>` : ''}
    <div class="msltabs">${TABS.map(([k, n]) => `<button data-tab="${k}" class="${V.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="msll">${shown.length ? shown.map(p => `<div class="mslr${V.play && V.play.id === p.id ? ' pl' : ''}"><button class="mslpl" data-pl="${p.id}" aria-label="${V.play && V.play.id === p.id ? 'Stop' : 'Play'}">${V.play && V.play.id === p.id ? '■' : '▶'}</button>
      <button class="mslm" data-open="${p.id}"><b>${esc(p.name)}</b><small>${KIND[p.kind]} · ${esc(from(p))} · ${p.tracks.length} track${p.tracks.length === 1 ? '' : 's'}${lenOf(p) ? ' · ' + lenOf(p).toFixed(1) + ' s' : ''}${p.family && p.family.remix ? ' · remix' : ''}</small></button>
      ${p.kind === 'studio' ? `<button class="mslu" data-pl="${p.id}">Open</button>` : canUse(p, c) ? `<button class="mslu" data-use="${p.id}">Use</button>` : ''}</div>`).join('')
      : `<p class="msle">${a.length ? 'Nothing here yet.' : 'Your loops, game soundtracks and band takes live here, on this phone. Record something, then tap ♥ Save.'}</p>`}</div>
    <div class="mslf"><button data-m="backup">Back up all</button><button data-m="import">Add from a file</button></div>
    <p class="msln"><span class="mslroom"></span> Everything stays on this phone. Safari can clear a website’s saved data if it isn’t opened for about a week, so add MindSpin to your Home Screen and keep a backup file. A backup holds your projects; songs you brought in stay on the phone (keep your own copy of them).</p></div>`;
  room().then(t => { const r = d.querySelector('.mslroom'); if (r && t) r.textContent = t + '.'; }); }
function detail(d, p, c) { const solo = p.tracks.some(t => t.solo), pl = V.play && V.play.id === p.id;
  d.innerHTML = `<div class="mslp" role="dialog" aria-label="${esc(p.name)}"><div class="mslh"><button data-m="back" aria-label="Back">‹</button>
      ${V.ren ? `<input class="msli" data-ren="1" maxlength="60" value="${esc(p.name)}">` : `<h3>${esc(p.name)}</h3><button data-m="ren" aria-label="Rename">✎</button>`}<button data-m="x" aria-label="Close">✕</button></div>
    <p class="mslmeta">${KIND[p.kind]} from ${esc(from(p))} · saved ${fmtD(p.updated)}${p.family && p.family.parent ? ' · ' + (p.family.remix ? 'remix' : 'copy') + ' of “' + esc(p.family.pname || '') + '”' : ''}</p>
    <div class="mslact"><button class="mslbig" data-pl="${p.id}">${p.kind === 'studio' ? 'Open in the Studio' : pl ? '■ Stop' : '▶ Play'}</button>${canUse(p, c) ? `<button class="mslbig use" data-use="${p.id}">Use in ${esc(ctxName())}</button>` : ''}</div>
    <h4>Tracks</h4><div class="msltr">${p.tracks.map((t, i) => { const n = evOf(p).filter(e => layOf(p, e) === t.l).length, on = solo ? t.solo : !t.mute;
      return `<div class="msltk${on ? '' : ' off'}"><b>${esc(t.name)}</b><small>${n} sound${n === 1 ? '' : 's'}</small>
        <button data-tk="mute:${i}" class="${t.mute ? 'on' : ''}" aria-label="Mute">M</button><button data-tk="solo:${i}" class="${t.solo ? 'on' : ''}" aria-label="Solo">S</button>
        <button data-tk="down:${i}" aria-label="Quieter">−</button><i>${Math.round(t.vol * 100)}%</i><button data-tk="up:${i}" aria-label="Louder">+</button>
        <button data-tk="${d.dataset.sure === 'tk' + i ? 'rm' : 'rmask'}:${i}" class="${d.dataset.sure === 'tk' + i ? 'sure' : ''}" aria-label="Remove track">${d.dataset.sure === 'tk' + i ? 'Remove?' : '✕'}</button></div>`; }).join('') || '<p class="msle">No tracks left.</p>'}</div>
    <h4>Versions</h4><div class="mslrow"><button data-m="undo" ${(p.hist || []).length ? '' : 'disabled'}>↶ Undo</button><button data-m="redo" ${(p.redo || []).length ? '' : 'disabled'}>↷ Redo</button>
      <button data-m="orig">Restore original</button><button data-m="master">Keep this as the original</button></div>
    <h4>Make more</h4><div class="mslrow"><button data-m="remix">Remix</button><button data-m="dup">Duplicate</button><button data-m="saveas">Save as…</button><button data-m="export">Export file</button>
      <button data-m="${d.dataset.sure === 'del' ? 'del' : 'delask'}" class="${d.dataset.sure === 'del' ? 'sure' : ''}">${d.dataset.sure === 'del' ? 'Delete for good?' : 'Delete'}</button></div></div>`;
  if (V.ren) setTimeout(() => { const i = d.querySelector('[data-ren]'); if (i) { i.focus(); i.select(); } }, 30); }
async function onClick(e) { const d = V.el; if (e.target === d) return close();
  const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation(); hap();
  const sure = d.dataset.sure; d.dataset.sure = '';
  if (b.dataset.tab) { V.tab = b.dataset.tab; return render(); }
  if (b.dataset.open) { V.id = b.dataset.open; V.ren = false; return render(); }
  if (b.dataset.pl) { const p = await get(b.dataset.pl); if (V.play && V.play.id === p.id) { stopPlay(); return render(); } return play(p); }
  if (b.dataset.use) return useHere(await get(b.dataset.use));
  const m = b.dataset.m, p = V.id ? await get(V.id) : null;
  if (m === 'x') return close(); if (m === 'back') { V.id = null; V.ren = false; return render(); }
  if (m === 'save') { const q = await saveFrom(ctx()); if (q) { V.id = q.id; } return render(); }
  if (m === 'backup') return backup(); if (m === 'import') return pick();
  if (!p) return;
  if (b.dataset.tk) { const [k, i] = b.dataset.tk.split(':'), n = +i;
    if (k === 'rmask') { d.dataset.sure = 'tk' + n; return render(); }
    return change(p, q => { const t = q.tracks[n]; if (!t) return;
      if (k === 'mute') t.mute = !t.mute; else if (k === 'solo') t.solo = !t.solo; else if (k === 'up') t.vol = Math.min(1.5, +(t.vol + .1).toFixed(2)); else if (k === 'down') t.vol = Math.max(0, +(t.vol - .1).toFixed(2));
      else if (k === 'rm') { const l = t.l, keep = e => layOf(q, e) !== l;
        if (q.kind === 'loop') q.data.fidget.ev = q.data.fidget.ev.filter(keep); else if (q.kind === 'studio') q.data.studio.ev = q.data.studio.ev.filter(keep); else if (q.kind === 'soundtrack') q.data.mus.loop.ev = q.data.mus.loop.ev.filter(keep); else q.data.band.ev = q.data.band.ev.filter(keep);
        q.tracks.splice(n, 1); } }).then(() => { if (V.play && V.play.id === p.id) get(p.id).then(play); }); }
  if (m === 'ren') { V.ren = true; return render(); }
  if (m === 'undo') return undo(p); if (m === 'redo') return redo(p);
  if (m === 'orig') return change(p, q => apply(q, clone(q.master))).then(() => say('Back to the original.', 1600));
  if (m === 'master') { p.master = body(p); await put(p); return say('This version is now the original. Restore brings you back here.', 2600); }
  if (m === 'remix') { const q = await copyOf(p, p.name + ' remix', true); if (!q) return; V.id = q.id; if (canUse(q, ctx())) return useHere(q); say('Remix made. The original is untouched.', 2200); return render(); }
  if (m === 'dup') { const q = await copyOf(p, p.name + ' copy', false); if (q) { V.id = q.id; say('Copied.', 1400); render(); } return; }
  if (m === 'saveas') { const nm = (prompt('Save as', p.name + ' 2') || '').trim(); if (!nm) return; const q = await copyOf(p, nm.slice(0, 60), false); if (q) { V.id = q.id; render(); } return; }
  if (m === 'export') return download(fname(p.name) + '.mindspin.json', strip(p));
  if (m === 'delask') { d.dataset.sure = 'del'; return render(); }
  if (m === 'del' && sure === 'del') { if (V.play && V.play.id === p.id) stopPlay(); await del(p.id); V.id = null; say('Deleted.', 1400); return render(); } }
async function onChange(e) { if (!e.target.dataset.ren || !V.id) return; const p = await get(V.id), nm = e.target.value.trim().slice(0, 60); V.ren = false;
  if (p && nm && nm !== p.name) return change(p, q => { q.name = nm; }); render(); }

function open(tab) { V.tab = tab || V.tab; V.id = null; V.ren = false; const d = dom(); d.dataset.sure = ''; d.classList.add('on'); migrate().then(render); }
function close() { stopPlay(); if (V.el) V.el.classList.remove('on'); }

/* the old My Sounds list (localStorage 'ms_loops') is copied in once; the old list itself is left exactly as it was */
let mig = null;
function migrate() { if (mig) return mig; mig = (async () => { if (store.get('lib_mig1', false)) return; const old = store.get('loops', []) || [];
  for (const x of old.slice().reverse()) { if (!x || !Array.isArray(x.ev) || !x.len) continue;
    const p = make('loop', String(x.n || 'My loop').slice(0, 60), { where: 'fidget' }, { fidget: { len: x.len, layer: x.layer || 1, ev: x.ev.map(e => Object.assign({}, e)) } }, null);
    p.id = 'loop-' + x.id; p.created = p.updated = x.d || Date.now(); const d = await idb(); try { if (d) await req('readwrite', s => s.put(p)); else fb.put(p); } catch (e) { return; } }
  store.set('lib_mig1', 1); })(); return mig; }

return { open, close, saveFrom, all, get, put, del, importText, clean, make, migrate, ctx, play, stopPlay, change, body, tracksFor, mixOf, audio, say, download, FMT, VER };
})();
window.__lib = MSLIB;   /* for the test scripts */
