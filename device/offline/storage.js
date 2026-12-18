/* ======================= Storage & downloads (MSSTORE): the console's own storage screen =======================
   Opens from Settings. Games, Sounds, Your music, More. Every size is shown before a download; downloads show progress and can be
   paused, cancelled, resumed and retried; anything can be removed and fetched again. What the player made (music, songs,
   scores, settings) is shown apart from the replaceable game files and is never removed to make room. */
const MSSTORE = (() => {
const V = { tab: 'games', sure: null, el: null, est: null, ud: null, ask: null, diag: null, open: false, msg: '' };
const mb = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e7 ? Math.round(b / 1e6) + ' MB' : b >= 1e5 ? (b / 1e6).toFixed(1) + ' MB' : b > 0 ? Math.max(1, Math.round(b / 1e3)) + ' KB' : '0 KB';
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
const CUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>';
const ARC = { 'arc:dogspin': 'DogSpin', 'arc:stories': 'Stories', 'arc:artspin': 'ArtSpin' };
const gameOf = id => (typeof GAMES !== 'undefined' && GAMES.list || []).find(g => g.id === id);

function sections() {
  const M = MSOFF.man; if (!M) return [];
  const P = M.packages, seen = new Set(), out = [];
  const cats = (typeof ENT !== 'undefined' && ENT.cats) || [];
  cats.forEach(sh => { const ids = sh.c.map(n => n.game).filter(g => g && P['game:' + g]); ids.forEach(g => seen.add(g)); if (ids.length) out.push({ n: sh.n, hue: sh.hue, pids: ids.map(g => 'game:' + g) }); });
  const snd = Object.keys(P).filter(p => p.startsWith('game:') && !seen.has(p.slice(5))).filter(p => { const g = gameOf(p.slice(5)); return g; });
  if (snd.length) out.unshift({ n: 'Sound', hue: '#ff6b5b', pids: snd });
  return out;
}
function nameOf(pid) {
  if (pid === 'core') return 'MindSpin console';
  if (pid.startsWith('game:')) { const g = gameOf(pid.slice(5)); return g ? g.n : pid.slice(5); }
  if (pid.startsWith('snd:')) { const n = pid.slice(4); return (typeof SAMPLES !== 'undefined' && SAMPLES.NAMES[n]) || n; }
  if (pid.startsWith('col:')) { const c = typeof GAMES !== 'undefined' && GAMES.XP && GAMES.XP.get(pid.slice(4)); return c ? c.n : pid.slice(4); }   /* a FidgetSpin collection's pictures and sounds */
  if (pid === 'lib:three') return '3D engine (Pinball tables)';
  return ARC[pid] || pid;
}
function iconOf(pid) {
  if (pid.startsWith('game:')) { const g = gameOf(pid.slice(5)); return { h: g ? g.hue : '#7c8cff', s: g && typeof svgI === 'function' ? svgI(g.ic) : CUBE }; }
  if (pid.startsWith('snd:')) return { h: '#ff6b5b', s: NOTE };
  if (pid.startsWith('col:')) { const c = typeof GAMES !== 'undefined' && GAMES.XP && GAMES.XP.get(pid.slice(4)); return { h: c && c.hue || '#c9a7ff', s: CUBE }; }
  if (pid.startsWith('arc:')) return { h: '#8a8f98', s: BOOK };
  return { h: '#5b8def', s: CUBE };
}
const ring = (f, pause) => { const c = 2 * Math.PI * 15; return `<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="tr"/><circle cx="18" cy="18" r="15" class="pr" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(.02, Math.min(1, f)))}"/>${pause ? '<path d="M14 12v12M22 12v12" class="pa"/>' : '<path d="M13 13h10v10H13z" class="pa sq"/>'}</svg>`; };

function row(pid) {
  const s = MSOFF.status(pid), ic = iconOf(pid), j = s.job, by = MSOFF.users(pid);
  let sub, act;
  if (j && j.state === 'run') { sub = `Downloading ${Math.round(100 * j.done / Math.max(1, j.total))}% · ${mb(j.done)} of ${mb(j.total)}`; act = `<button class="ms-act ms-ring" data-a="pause" data-p="${pid}" aria-label="Pause">${ring(j.done / Math.max(1, j.total), true)}</button>`; }
  else if (j && j.state === 'pause') { sub = `Paused · ${mb(j.total - j.done)} to go`; act = `<button class="ms-act" data-a="get" data-p="${pid}">Resume</button><button class="ms-x" data-a="cancel" data-p="${pid}" aria-label="Cancel">✕</button>`; }
  else if (j && j.state === 'error') { sub = `Couldn’t finish (${j.err} file${j.err > 1 ? 's' : ''}) · check the connection`; act = `<button class="ms-act" data-a="get" data-p="${pid}">Retry</button>`; }
  else if (s.st === 'ready') { sub = `${mb(s.size)} · Ready offline`; act = V.sure === pid ? `<button class="ms-act sure" data-a="rm" data-p="${pid}">Remove</button>` : by.length ? `<span class="ms-ok" title="Used by ${E(by.map(nameOf).join(', '))}">✓</span>` : `<button class="ms-act ok" data-a="ask" data-p="${pid}" aria-label="Ready offline. Tap to remove">✓</button>`; }
  else if (s.st === 'update' || (s.upd && s.st === 'partial')) { sub = `Update ready · ${mb(s.upd + s.need)}`; act = `<button class="ms-act up" data-a="get" data-p="${pid}">Update</button>`; }
  else { sub = s.st === 'partial' ? `${mb(s.have)} of ${mb(s.size)} here · ${mb(s.need)} more` : `${mb(s.size)}${MSOFF.man.packages[pid].online ? ' · ' + E(MSOFF.man.packages[pid].online) : ''}`; act = `<button class="ms-act get" data-a="get" data-p="${pid}">Get <small>${mb(s.need + s.upd)}</small></button>`; }
  if (V.sure === pid) sub = `Frees ${mb(s.size)} · scores, settings and your music stay`;
  if (by.length && s.st === 'ready') sub += ` · used by ${E(by.map(nameOf).join(', '))}`;
  return `<div class="ms-row${s.st === 'ready' ? ' rd' : ''}"><i class="ms-ic" style="--h:${ic.h}">${ic.s}</i><div class="ms-m"><b>${E(nameOf(pid))}</b><small>${sub}</small></div>${act}</div>`;
}
function group(n, hue, pids) {
  const st = pids.map(p => MSOFF.status(p)), miss = st.reduce((a, s) => a + (s.st === 'ready' ? 0 : s.need + s.upd), 0), all = st.reduce((a, s) => a + s.size, 0), ready = st.filter(s => s.st === 'ready').length;
  const run = st.some(s => s.job && s.job.state === 'run');
  return `<div class="ms-grp"><div class="ms-gh" style="--h:${hue}"><span class="dot"></span><b>${E(n)}</b><small>${ready}/${pids.length} ready · ${mb(all)}</small>${miss && !run ? `<button class="ms-act get sm" data-a="getall" data-p="${pids.join(',')}">Get all <small>${mb(miss)}</small></button>` : ready === pids.length ? '<span class="ms-ok">✓</span>' : ''}</div>${pids.map(row).join('')}</div>`;
}

function meter() {
  const M = MSOFF.man; if (!M) return '';
  const sum = f => Object.keys(M.packages).filter(f).reduce((a, p) => a + MSOFF.status(p).have, 0);
  const con = sum(p => p === 'core' || p.startsWith('lib:')) + M.shell.s, gm = sum(p => p.startsWith('game:')), sn = sum(p => p.startsWith('snd:')), ar = sum(p => p.startsWith('arc:'));
  const you = V.ud ? V.ud.pbytes + V.ud.sbytes + V.ud.settings.bytes : 0, tot = con + gm + sn + ar + you;
  const quota = V.est && V.est.quota ? V.est.quota : 0, free = quota ? Math.max(0, quota - (V.est.usage || 0)) : 0, base = Math.max(tot, 1) + Math.min(free, tot * 3);
  const seg = (v, c, n) => v > 0 ? `<span style="flex:${v / base};--c:${c}" title="${n}"></span>` : '';
  return `<div class="ms-meter"><div class="ms-bar">${seg(con, '#9aa3ad', 'Console')}${seg(gm, '#7c8cff', 'Games')}${seg(sn, '#ff6b5b', 'Sounds')}${seg(ar, '#8a8f98', 'Archive')}${seg(you, '#ffd166', 'Your music')}<span class="fr" style="flex:${Math.max(0, base - tot) / base}"></span></div>
    <div class="ms-key"><span style="--c:#9aa3ad">Console ${mb(con)}</span><span style="--c:#7c8cff">Games ${mb(gm)}</span><span style="--c:#ff6b5b">Sounds ${mb(sn)}</span>${ar ? `<span style="--c:#8a8f98">Archive ${mb(ar)}</span>` : ''}<span style="--c:#ffd166">Your music ${mb(you)}</span></div>
    <p class="ms-tot"><b>MindSpin uses ${mb(tot)}</b>${quota ? ` · about ${mb(free)} more is available to it on this phone (the browser’s estimate)` : ''}</p></div>`;
}
function pill() {
  const M = MSOFF.man; if (!MSOFF.ok || !M) return `<span class="ms-pill off">Offline storage unavailable here</span>`;
  const core = MSOFF.status('core'), run = [...MSOFF._z.jobs.values()].find(j => j.state === 'run');
  if (run) return `<span class="ms-pill run">Downloading ${Math.round(100 * run.done / Math.max(1, run.total))}%</span>`;
  if (!navigator.onLine) return `<span class="ms-pill net">No connection · ${core.st === 'ready' ? 'playing from this phone' : 'some parts missing'}</span>`;
  return core.st === 'ready' ? `<span class="ms-pill ok">Console ready offline ✓</span>` : `<span class="ms-pill">Getting the console ready…</span>`;
}

function body() {
  const M = MSOFF.man;
  if (!MSOFF.ok || !M) return `<p class="ms-e">${MSOFF.can() ? 'Setting up offline storage… open this again in a moment.' : 'This browser can’t keep MindSpin for offline play. On iPhone use Safari (and add MindSpin to the Home Screen); on Android use Chrome.'}</p>`;
  if (V.tab === 'games') {
    const secs = sections(), miss = secs.flatMap(s => s.pids).map(MSOFF.status).reduce((a, s) => a + (s.st === 'ready' ? 0 : s.need + s.upd), 0);
    return `<p class="ms-lead">Every game is already inside the console and plays with no connection. Downloading a game adds its pictures and anything extra it needs (Pinball’s 3D tables).</p>${secs.map(s => group(s.n, s.hue, s.pids)).join('')}${miss ? `<button class="ms-big" data-a="getall" data-p="${secs.flatMap(s => s.pids).join(',')}">Get every game · ${mb(miss)}</button>` : ''}`;
  }
  if (V.tab === 'sounds') {
    const pids = Object.keys(M.packages).filter(p => p.startsWith('snd:')), miss = pids.map(MSOFF.status).reduce((a, s) => a + (s.st === 'ready' ? 0 : s.need + s.upd), 0);
    const orch = pids.filter(p => typeof SAMPLES !== 'undefined' && SAMPLES.ORCH && SAMPLES.ORCH.includes && SAMPLES.ORCH.includes(p.slice(4)));
    const rest = pids.filter(p => !orch.includes(p));
    return `<p class="ms-lead">Real recorded instruments for FidgetSpin, Sound Studio, Jam and every game’s music. An instrument that isn’t downloaded still plays, with its built-in voice, until it is.</p>${orch.length ? group('Orchestra', '#c9a227', orch) + group('Band & world', '#ff6b5b', rest) : group('Instruments', '#ff6b5b', pids)}${miss ? `<button class="ms-big" data-a="getall" data-p="${pids.join(',')}">Get every instrument · ${mb(miss)}</button>` : ''}`;
  }
  if (V.tab === 'you') {
    const u = V.ud;
    return `<div class="ms-you"><div class="ms-card"><b>${u ? u.projects : '…'}</b><small>saved project${u && u.projects === 1 ? '' : 's'}</small></div><div class="ms-card"><b>${u ? u.songs : '…'}</b><small>imported song${u && u.songs === 1 ? '' : 's'}</small></div><div class="ms-card"><b>${u ? mb(u.pbytes + u.sbytes + u.settings.bytes) : '…'}</b><small>in all</small></div></div>
      <p class="ms-lead strong">Your loops, recordings, compositions, imported songs, scores and settings live on this phone. MindSpin never removes them to make room, and updates never change them.</p>
      ${typeof MSLIB !== 'undefined' ? '<button class="ms-row-btn" data-a="lib">Open My Library</button>' : ''}
      <div class="ms-two"><button class="ms-big" data-a="backup">Back up everything</button><button class="ms-big alt" data-a="restore">Restore a backup</button></div>
      <p class="ms-n">A backup is one .zip file (projects, imported songs, settings and scores). Save it to Files, iCloud Drive, Google Drive or a computer. Restoring adds what’s missing and never overwrites anything already here.</p>
      <p class="ms-n">${MSOFF.persisted ? 'This phone has agreed to keep MindSpin’s storage safe from automatic clean-ups.' : 'Browsers can clear a website’s storage when a phone runs very low on space' + (/iPhone|iPad/.test(navigator.userAgent) ? ', and Safari clears a site’s storage after about a week of using Safari without opening it, unless it’s on the Home Screen' : '') + '. Add MindSpin to the Home Screen and keep a backup.'}</p>`;
  }
  /* more */
  const arcs = Object.keys(M.packages).filter(p => p.startsWith('arc:')), libs = Object.keys(M.packages).filter(p => p.startsWith('lib:'));
  const wo = MSOFF.pref.get('wifi', false), c = MSOFF.conn(), up = MSOFF.updates(), ub = up.reduce((a, s) => a + s.upd + s.need, 0);
  const ios = /iPhone|iPad/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `${version()}${!standalone ? `<div class="ms-tip"><b>Put MindSpin on your Home Screen</b><span>${ios ? 'In Safari tap Share, then “Add to Home Screen”. Open it from there: it starts like an app, works with no signal, and its storage is kept safer. (The Home Screen app keeps its own downloads, so download there.)' : 'In Chrome open the ⋮ menu, then “Install app” or “Add to Home screen”.'}</span></div>` : ''}
    <h4>Updates</h4><div class="ms-set"><div><b>${up.length ? `Updates for ${up.length} item${up.length > 1 ? 's' : ''} · ${mb(ub)}` : 'Everything you downloaded is up to date'}</b><small>You can keep playing what you have; nothing updates in the middle of a game or a recording.</small></div>${up.length ? `<button class="ms-act up" data-a="getall" data-p="${up.map(s => s.pid).join(',')}">Update</button>` : `<button class="ms-act" data-a="check">Check</button>`}</div>
    <h4>Big downloads</h4><div class="ms-set"><div><b>Only on Wi-Fi</b><small>${c.wifi === null ? 'This phone doesn’t tell websites which network it’s on, so MindSpin will ask before anything over 1.5 MB.' : c.wifi ? 'You’re on Wi-Fi now.' : 'You’re on mobile data now: big downloads will wait.'}</small></div><button class="ms-tog${wo ? ' on' : ''}" data-a="wifi" role="switch" aria-checked="${wo}"><i></i></button></div>
    <h4>Shared parts</h4>${libs.map(row).join('')}
    <h4>Archived learning wheels</h4>${arcs.map(row).join('')}
    <p class="ms-n">The console page itself (${mb(M.shell.s)}) is always kept, with the version before it, so a bad update can never leave MindSpin unable to open.</p>
    ${MSOFF.dev ? dev() : `<button class="ms-ver" data-a="devtap">Build ${E(window.BUILD_ID || M.build)}</button>`}`;
}
/* This version (18 Dec 2026): what's installed, what's newest, when it last updated, how big an update is and how far along,
   and whether everything is on this phone for offline play. One small check (about 60 bytes) when this opens online. */
const bdate = b => { const m = String(b || '').match(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/); if (!m) return String(b || '–'); const M2 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1]; return `${+m[3]} ${M2} ${m[1]} · ${m[4]}:${m[5]}`; };
const when = t => { if (!t) return '–'; const d = new Date(t); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); };
function version() {
  const M = MSOFF.man, here = window.BUILD_ID || (M && M.build), L = MSOFF.latest, st = MSOFF._z.state || {}, staged = st.staged && st.active && st.staged.build !== st.active.build ? st.staged.build : null, g = MSOFF.stg;
  if (!V.vchk && navigator.onLine) { V.vchk = true; MSOFF.check().then(() => MSOFF.refreshUpd()).then(() => MSOFF.updateSize()).then(b => { V.usz = b; render(); }); }
  let latest, act = `<button class="ms-act" data-a="check">Check for updates</button>`;
  if (g && g.total && g.done < g.total) latest = `<b>${E(bdate(g.build))}</b><small>Downloading the update · ${mb(g.done)} of ${mb(g.total)}</small><div class="ms-prog"><i style="width:${Math.round(100 * g.done / g.total)}%"></i></div>`;
  else if (staged) { latest = `<b>${E(bdate(staged))}</b><small>Downloaded and checked · opens the next time you open MindSpin${MSOFF.busy() ? ', or after you finish what’s playing' : ''}</small>`; act = `<button class="ms-act up" data-a="apply">Update now</button>`; }
  else if (!navigator.onLine) latest = `<b>Can’t check with no connection</b><small>Your installed version keeps playing offline.</small>`;
  else if (!L) latest = `<b>Checking…</b><small>&nbsp;</small>`;
  else if (L.build === here) latest = `<b>You have the latest ✓</b><small>Checked ${E(when(Date.now()))}</small>`;
  else latest = `<b>${E(bdate(L.build))}</b><small>Newer version · ${V.usz == null ? 'working out the size…' : V.usz ? mb(V.usz) + ' to download (only what changed)' : 'nothing new to download'}</small>`;
  const up = MSOFF.updated, seen = MSOFF.seen;
  const last = up ? `<b>${E(when(up.at))}</b><small>from ${E(bdate(up.from))} to ${E(bdate(up.build))}</small>` : `<b>None yet</b><small>${seen ? 'Installed here ' + E(when(seen.first || seen.at)) : '&nbsp;'}</small>`;
  /* is everything on this phone? */
  const pids = M ? Object.keys(M.packages).filter(p => !p.startsWith('arc:')) : [], S = pids.map(p => MSOFF.status(p)), core = MSOFF.status('core'), miss = S.filter(s => s.st !== 'ready'), missB = miss.reduce((a, s) => a + s.need + s.upd, 0);
  const off = !M ? `<b>–</b>` : core.st !== 'ready' ? `<b>Getting the console ready…</b>` : !miss.length ? `<b>Everything in MindSpin is on this phone ✓</b><small>All games, pictures and instruments play with no connection.</small>`
    : `<b>The console and every game play offline ✓</b><small>${miss.length} extra${miss.length > 1 ? 's' : ''} not on this phone yet (pictures, instruments) · ${mb(missB)}</small>`;
  return `<h4>This version</h4><div class="ms-vers">
    <div class="ms-vr"><span>Installed</span><div><b>${E(bdate(here))}</b><small>build ${E(here || '–')}</small></div></div>
    <div class="ms-vr"><span>Latest</span><div>${latest}</div></div>
    <div class="ms-vr"><span>Last update</span><div>${last}</div></div>
    <div class="ms-vr"><span>Offline</span><div>${off}</div></div>
    <div class="ms-two">${act}${miss.length && core.st === 'ready' ? `<button class="ms-act get" data-a="getall" data-p="${miss.map(s => s.pid).join(',')}">Get everything <small>${mb(missB)}</small></button>` : ''}</div></div>`;
}
function dev() {
  const d = V.diag; if (!d) { diagLoad(); return '<h4>Developer</h4><p class="ms-n">Reading…</p>'; }
  const T = (a, b) => `<tr><td>${a}</td><td>${E(b)}</td></tr>`, sw = d.sw || {};
  return `<h4>Developer</h4><table class="ms-dg">${T('This page', d.page)}${T('Channel', d.channel + (d.channel === 'dev' ? ' (console page from the network first)' : ' (stored page first)'))}${T('Service worker', sw.sw || (d.controlled ? '?' : 'not controlling this page'))}
    ${T('Active', sw.active ? sw.active.build + (sw.active.why ? ' · ' + sw.active.why : '') : '–')}${T('Staged', sw.staged ? sw.staged.build : '–')}${T('Previous', sw.prev ? sw.prev.build : '–')}${T('On the server', d.latest || '?')}
    ${T('Stored files', d.files + ' · ' + d.shells + ' console page(s)')}${T('Downloaded', d.net ? mb(d.net.dl) + ' by downloads, ' + mb(d.net.rt) + ' while playing, since ' + new Date(d.net.since).toLocaleDateString() : '–')}
    ${T('Storage', d.est ? mb(d.est.usage) + ' used of ' + mb(d.est.quota) : '–')}${T('Persistent', String(d.persisted))}${T('Network', (d.conn.online ? 'online' : 'offline') + (d.conn.type ? ' · ' + d.conn.type : ''))}</table>
    <div class="ms-two"><button class="ms-act" data-a="check">Check for update</button><button class="ms-act" data-a="fresh">Reload fresh</button></div>
    <div class="ms-two"><button class="ms-act" data-a="rollback">Roll back</button><button class="ms-act sure" data-a="clear">Clear downloads</button></div>
    <p class="ms-n">Clear downloads removes stored game files only; your music, scores and settings stay. Add ?nosw to the address to run without the service worker.</p>`;
}
async function diagLoad() { V.diag = await MSOFF.diag(); render(); }

function render() {
  if (!V.el || !V.open) return; const sc = V.el.querySelector('.ms-body'), top = sc ? sc.scrollTop : 0;
  const tabs = [['games', 'Games'], ['sounds', 'Sounds'], ['you', 'Your music'], ['more', 'More']];
  V.el.innerHTML = `<div class="ms-p" role="dialog" aria-label="Storage and downloads"><div class="ms-h"><div><h3>Storage</h3>${pill()}</div><button class="ms-x" data-a="x" aria-label="Close">✕</button></div>
    ${meter()}<div class="ms-tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" class="${V.tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
    <div class="ms-body">${body()}</div>${V.ask ? askHTML() : ''}</div>`;
  const nb = V.el.querySelector('.ms-body'); if (nb) nb.scrollTop = top;
}
function askHTML() { const a = V.ask; return `<div class="ms-ask"><div class="ms-askp"><b>${E(a.head)}</b><p>${E(a.text)}</p><div class="ms-two"><button class="ms-big" data-a="yes">${E(a.yes)}</button><button class="ms-big alt" data-a="no">${E(a.no)}</button></div></div></div>`; }
function confirm(head, text, yes, no) { return new Promise(res => { V.ask = { head, text, yes, no, res }; if (V.open) render(); else { open('more'); } }); }
/* the Wi-Fi rule's question (only when the phone can't tell us its network) */
const askWifi = (bytes, c) => confirm(c.wifi === false ? 'You’re on mobile data' : 'Are you on Wi-Fi?', `This download is ${mb(bytes)}. You asked for big downloads on Wi-Fi only${c.wifi === null ? ', and this phone doesn’t tell websites which network it’s on' : ''}.`, c.wifi === false ? 'Download anyway' : 'Yes, on Wi-Fi', 'Wait');

async function get(pids) {
  const r = await MSOFF.install(pids.split(','), { ask: askWifi });
  if (r && r.wait) say(navigator.onLine ? 'Waiting for Wi-Fi. Nothing was downloaded.' : 'No connection right now. Try again when you’re back online.');
  else if (r && r.state === 'error') say('Some files didn’t arrive. Tap Retry to finish: what did arrive is kept.');
  else if (r && r.ok && r.bytes) say('Ready offline ✓');
}
function say(m) { if (typeof MSLIB !== 'undefined' && MSLIB.say) MSLIB.say(m, 2600); else toast(m, 2600); }

async function act(a, p, b) {
  if (a === 'x') return close();
  if (a === 'yes' || a === 'no') { const q = V.ask; V.ask = null; render(); if (q) q.res(a === 'yes'); return; }
  if (a === 'get' || a === 'getall') { V.sure = null; return get(p); }
  if (a === 'pause') return MSOFF.pause(p);
  if (a === 'cancel') return MSOFF.cancel(p);
  if (a === 'ask') { V.sure = V.sure === p ? null : p; return render(); }
  if (a === 'rm') { V.sure = null; const r = await MSOFF.remove(p); if (r.ok) say(`Removed ${nameOf(p)} · ${mb(r.freed)} freed. Get it again any time.`); else if (r.why === 'used') say(`${nameOf(p)} is used by ${r.by.map(nameOf).join(', ')}.`); return refresh(); }
  if (a === 'wifi') { MSOFF.pref.set('wifi', !MSOFF.pref.get('wifi', false)); return render(); }
  if (a === 'apply') { const ok = await MSOFF.apply(); if (ok === false) render(); return; }
  if (a === 'check') { if (!navigator.onLine) return say('No connection right now.'); say('Checking…'); const l = await MSOFF.check(); await MSOFF.refreshUpd(); V.diag = null; V.usz = await MSOFF.updateSize(); say(l && window.BUILD_ID && l.build !== window.BUILD_ID ? 'A new version is on its way: the Update button appears when it’s ready.' : 'You have the latest version.'); return render(); }
  if (a === 'lib') { close(); return MSLIB.open(); }
  if (a === 'backup') { say('Packing your backup…'); try { const r = await MSOFF.backup(); const name = 'MindSpin backup ' + new Date().toISOString().slice(0, 10) + '.zip'; share(r.blob, name); say(`Backup ready: ${r.projects} projects, ${r.songs} songs, settings and scores.`); } catch (e) { say('The backup couldn’t be made: ' + e.message); } return; }
  if (a === 'restore') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.zip,application/zip'; i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return;
      try { const r = await MSOFF.restore(await f.arrayBuffer()); say(`Restored ${r.projects} projects, ${r.songs} songs and ${r.settings} settings. Nothing already here was changed.`); V.ud = await MSOFF.userData(); render(); } catch (e) { say(e.message || 'That file couldn’t be read.'); } }; i.click(); return; }
  if (a === 'devtap') { V.taps = (V.taps || 0) + 1; if (V.taps >= 5) { MSOFF.pref.set('devmode', true); location.search.includes('dev') || history.replaceState(null, '', location.pathname + '?dev'); V.taps = 0; } return render(); }
  if (a === 'fresh') { location.href = location.pathname + '?t=' + Date.now() + (MSOFF.dev ? '&dev' : ''); return; }
  if (a === 'rollback') { const ok = await MSOFF.rollback(); if (!ok) say('There’s no earlier version stored.'); return; }
  if (a === 'clear') { if (!(await confirm('Clear downloads?', 'Removes every downloaded game file and instrument from this phone. Your music, scores and settings stay.', 'Clear', 'Keep'))) return; await MSOFF.clearFiles(); MSOFF.pref.set('want', []); say('Downloads cleared.'); return refresh(); }
}
function share(blob, name) { try { const f = new File([blob], name, { type: 'application/zip' }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: name }).catch(() => {}); } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }

function dom() { if (V.el) return; V.el = document.createElement('div'); V.el.id = 'msst'; document.body.appendChild(V.el);
  V.el.addEventListener('click', e => { if (e.target === V.el) return close(); const t = e.target.closest('[data-t]'); if (t) { V.tab = t.dataset.t; V.sure = null; return render(); }
    const b = e.target.closest('[data-a]'); if (b) { e.stopPropagation(); if (typeof hap === 'function') try { hap(); } catch (x) {} act(b.dataset.a, b.dataset.p, b); } }); }
async function refresh() { if (MSOFF.ok) { await MSOFF.manifest(); await MSOFF.scan(); } V.est = await MSOFF.estimate(); V.ud = await MSOFF.userData(); render(); }
function open(tab) { dom(); V.open = true; V.vchk = false; V.usz = undefined; if (tab) V.tab = tab; V.el.classList.add('on'); render(); refresh(); }
function close() { V.open = false; V.sure = null; if (V.el) V.el.classList.remove('on'); if (V.ask) { V.ask.res(false); V.ask = null; } }
let rt = 0; const soon = () => { if (!V.open) return; cancelAnimationFrame(rt); rt = requestAnimationFrame(render); };
MSOFF.on('change', soon); MSOFF.on('progress', soon); MSOFF.on('net', soon);

/* first run: a small card, once (platform/offline/architecture.md: the starter library) */
function welcome(miss, bytes) {
  if (document.getElementById('msstw')) return;
  { const gx = document.getElementById('gx'); if (gx && gx.classList.contains('on')) return setTimeout(() => welcome(miss, bytes), 20000); }   /* never over a game: wait until the player is back on the wheel */
  const w = document.createElement('div'); w.id = 'msstw'; w.setAttribute('role', 'dialog');
  w.innerHTML = `<b>Play anywhere, even with no signal</b><span>Get the games and the core instruments ready for offline: ${mb(bytes)}. Best on Wi-Fi.</span><div><button data-w="go">Get ready</button><button data-w="later">Later</button></div>`;
  document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
  const done = () => { MSOFF.pref.set('offered', true); w.classList.remove('on'); setTimeout(() => w.remove(), 400); };
  w.addEventListener('click', async e => { const b = e.target.closest('[data-w]'); if (!b) return;
    if (b.dataset.w === 'later') return done();
    b.disabled = true; const span = w.querySelector('span'), off = MSOFF.on('progress', j => { span.textContent = `Downloading ${Math.round(100 * j.done / Math.max(1, j.total))}% · ${mb(j.done)} of ${mb(j.total)}. Keep playing: it carries on in the background.`; });
    const r = await MSOFF.install(miss, { ask: askWifi });
    if (r && r.ok) { span.textContent = 'Ready offline ✓ Games and instruments now play with no connection.'; setTimeout(done, 2600); }
    else if (r && r.wait) { span.textContent = 'Waiting for Wi-Fi. You can start it any time in Settings › Storage.'; setTimeout(done, 3200); }
    else { span.textContent = 'Not everything arrived. Finish it any time in Settings › Storage.'; setTimeout(done, 3200); } });
}
/* losing the connection is news only once: everything on the phone keeps working */
let lastNet = navigator.onLine;
MSOFF.on('net', on => { if (on === lastNet) return; lastNet = on; if (!MSOFF.ok) return; toast(on ? 'Back online.' : 'No connection. Everything on this phone still plays.', 2400); });

return { open, close, welcome, render };
})();
window.MSSTORE = MSSTORE;
