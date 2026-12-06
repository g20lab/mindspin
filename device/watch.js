/* ===== Kids Mode · Watch (preview). Not a feed: a few hand-picked videos at a time, every one watched and approved by a
   person first. When a batch is done the ring says so and points back to the rest of MindSpin; the next batch unlocks a
   couple of days later. Parents can set a daily limit. Videos play in YouTube's own player inside MindSpin, never in the
   YouTube app. The list lives in watch.json beside the page, so new batches reach every phone without a new build. ===== */
const WATCH = (() => {
const rewheel = () => { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); commitView(true); } catch (e) {} };
Object.assign(P, { kwatch: '<rect x="3.5" y="4.5" width="17" height="12.5" rx="2.5"/><path d="M10.2 8.2v5.1l4.4-2.55z"/><path d="M8 20h8M12 17v3"/>' });
let DATA = store.get('wjson', null);
const load = () => fetch('watch.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.batches) { DATA = j; store.set('wjson', j); try { if (KIDS.on() && /^(home|k-watch)$/.test(S.frame)) rewheel(); } catch (e) {} } }).catch(() => {});
load(); document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
const review = () => !!store.get('wreview', false), age = () => store.get('wage', '3-5'), limit = () => store.get('wlimit', 0) || 0;
const seen = () => store.get('wseen', []), doneAt = () => store.get('wdone', {});
const today = () => new Date().toDateString(), todayN = () => { const d = store.get('wday', null); return d && d.d === today() ? d.n : 0; };
const batches = () => ((DATA && DATA.batches) || []).filter(b => (b.status === 'live' || (review() && b.status === 'draft')) && (!b.age || b.age === age()) && (b.videos || []).length);
const fin = b => b.videos.every(v => seen().includes(v.yt));
/* where we are: the first batch not finished, unless it hasn't unlocked yet */
function state() {
  const B = batches(), gap = ((DATA && DATA.gap) || 2) * 864e5, dn = doneAt();
  for (let i = 0; i < B.length; i++) { const b = B[i]; if (fin(b)) continue; const prev = B[i - 1], t = prev ? dn[prev.id] || 0 : 0;
    if (prev && !review() && Date.now() - t < gap) return { wait: Math.ceil((gap - (Date.now() - t)) / 864e5), last: prev }; return { b, i, n: B.length }; }
  return { all: true, last: B[B.length - 1], none: !B.length };
}
const vid = (v, b) => { const id = 'kv-' + v.yt, o = NODES[id] || { id, kind: 'kvid', bimg: 1, hue: '#ff6fa5' }; Object.assign(o, { v, b: b.id, n: v.t + (seen().includes(v.yt) ? '  ✓' : ''), parent: 'k-watch' }); NODES[id] = o;
  if (!Object.getOwnPropertyDescriptor(IMG, id)) Object.defineProperty(IMG, id, { get: () => 'https://i.ytimg.com/vi/' + o.v.yt + '/hqdefault.jpg', configurable: true }); return o; };
const msg = (id, kind, extra) => { const o = NODES[id] || { id, kind: 'kwatch', ic: 'i:' + (kind === 'done' ? 'star' : kind === 'wait' ? 'clock' : 'kwatch'), hue: '#ff6fa5' }; Object.assign(o, { w: kind, parent: 'k-watch' }, extra); NODES[id] = o; return o; };
function items() {
  const st = state();
  if (st.b) return st.b.videos.map(v => vid(v, st.b)).concat(fin(st.b) ? [] : []);
  if (st.wait) return [msg('kw-wait', 'wait', { n: 'New videos in ' + st.wait + (st.wait === 1 ? ' day' : ' days'), days: st.wait, next: st.last && st.last.next })];
  if (st.none) return [msg('kw-none', 'none', { n: 'Videos coming soon' })];
  return [msg('kw-done', 'done', { n: 'All watched!', next: st.last && st.last.next })];
}
const SHELF = { id: 'k-watch', kind: 'shelf', kid: 1, n: 'Watch', ic: 'i:kwatch', hue: '#ff6fa5', line: 'A few short videos at a time, picked by a grown-up.', parent: 'home' };
Object.defineProperty(SHELF, 'c', { get: items, enumerable: true });
NODES[SHELF.id] = SHELF;
/* ---------- cards ---------- */
const has = t => t && (t.kind === 'kvid' || t.kind === 'kwatch');
const NEXTN = { 'k-animals': 'meet the dogs', 'k-build': 'build a dog', 'k-games': 'play a game', 'k-music': 'make some music' };
function card(t) {
  if (t.kind === 'kvid') { const v = t.v, w = seen().includes(v.yt), B = batches(), b = B.find(x => x.id === t.b), k = b ? b.videos.findIndex(x => x.yt === v.yt) + 1 : 0, lim = limit(), left = lim ? Math.max(0, lim - todayN()) : -1;
    return `<div class="kcard kvidc"><img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt=""><h2>${esc(v.t)}</h2><p class="kch">${esc(v.ch || '')}${b ? ' · ' + esc(b.theme) + ' · ' + k + ' of ' + b.videos.length : ''}${w ? ' · <b>watched ✓</b>' : ''}${b && b.status === 'draft' ? ' · <em>DRAFT</em>' : ''}</p>
      ${hintL(left === 0 ? 'That’s all the videos for today. Come back tomorrow!' : 'Press Select to watch.' + (left > 0 ? ' ' + left + ' left today.' : ''))}</div>`; }
  const nx = t.next && NEXTN[t.next];
  const body = { done: ['All watched!', 'Great watching! New videos come soon.' + (nx ? ' Now press Select to ' + nx + '.' : '')], wait: [t.n, 'You watched them all. While you wait' + (nx ? ', press Select to ' + nx + '.' : ', try a game!')], none: ['Videos coming soon', 'A grown-up is picking some good ones.'] }[t.w];
  return `<div class="kcard kshelf" style="--h:#ff6fa5"><div class="kph">${svgI(t.w === 'done' ? 'star' : t.w === 'wait' ? 'clock' : 'kwatch')}</div><h2>${esc(body[0])}</h2><p class="kfact">${esc(body[1])}</p></div>`;
}
const verb = t => t.kind === 'kvid' ? 'Watch' : t.next ? 'Go' : 'OK';
function act(t) {
  if (t.kind === 'kwatch') { if (t.next && NODES[t.next]) { jumpTo(t.next, false); } return true; }
  if (t.kind !== 'kvid') return false;
  const lim = limit(); if (lim && todayN() >= lim) { boing(); toast('That’s all the videos for today!', 2000); return true; }
  play(t); return true;
}
/* ---------- the player ---------- */
let el = null, cur = null;
function play(t) {
  const v = t.v; cur = t; audioInit(); hap();
  if (!el) { el = document.createElement('div'); el.id = 'kwv'; document.body.appendChild(el);
    window.addEventListener('message', e => { if (!el || !el.classList.contains('on') || !/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; } const ps = d && d.info && d.info.playerState; if (ps === 0) ended(); }); }
  const src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.yt) + '?autoplay=1&playsinline=1&rel=0&iv_load_policy=3&fs=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
  el.innerHTML = `<button class="kwback" aria-label="Back to the wheel">‹ Back</button><div class="kwbox"><iframe src="${src}" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="kwt">${esc(v.t)}</p>`;
  const f = el.querySelector('iframe'); f.onload = () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (e) {} };
  el.querySelector('.kwback').onclick = close; el.classList.add('on');
  /* it counts as watched once it starts, so a long or boring video never blocks the next batch */
  const s = seen(); if (!s.includes(v.yt)) store.set('wseen', s.concat(v.yt)); store.set('wday', { d: today(), n: todayN() + 1 });
  const B = batches(), b = B.find(x => x.id === t.b); if (b && fin(b)) { const dn = doneAt(); if (!dn[b.id]) { dn[b.id] = Date.now(); store.set('wdone', dn); } }
}
function ended() { if (!el) return; el.querySelector('.kwt').textContent = 'The end! Back to the wheel…'; setTimeout(close, 1600); }
function close() { if (!el) return; el.classList.remove('on'); el.innerHTML = ''; cur = null; try { chimeUp && chimeUp(); } catch (e) {} S.viewId = null; rewheel(); }
/* grown-up settings */
function settingsHTML() { const L = limit(), A = age();
  return `<h3>Watch</h3><p class="note">Videos per day</p><div class="kchips" data-w="lim">${[[0, 'No limit'], [1, '1'], [2, '2'], [3, '3'], [5, '5']].map(([v, n]) => `<button data-v="${v}" class="${v === L ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="note">Age</p><div class="kchips" data-w="age">${['3-5', '6-8'].map(v => `<button data-v="${v}" class="${v === A ? 'on' : ''}">${v.replace('-', '–')}</button>`).join('')}</div>
    <label class="kreview"><input type="checkbox" data-w="rev" ${review() ? 'checked' : ''}> Show draft videos (for reviewing new batches)</label>`; }
function bindSettings(root) {
  root.querySelectorAll('[data-w="lim"] button').forEach(b => b.onclick = () => { store.set('wlimit', +b.dataset.v); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  root.querySelectorAll('[data-w="age"] button').forEach(b => b.onclick = () => { store.set('wage', b.dataset.v); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  const r = root.querySelector('[data-w="rev"]'); if (r) r.onchange = () => store.set('wreview', r.checked);
}
return { SHELF, has, card, verb, act, play, close, settingsHTML, bindSettings, state, load };
})();
window.__watch = WATCH;
