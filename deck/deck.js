/* SpinDeck: two four-ring wheels, played together like a pair of turntables, with a loop station in the middle.
   Every ring spins on its own, with momentum. Each detent it passes plays a note from that deck's sound pack. */
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('sd_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sd_' + k, JSON.stringify(v)); } catch (e) {} } };

/* rings from the outside in: [outer radius, inner radius] as a fraction of the wheel, and detents per turn */
const RINGS = [{ r0: .97, r1: .78, n: 24 }, { r0: .78, r1: .6, n: 16 }, { r0: .6, r1: .43, n: 12 }, { r0: .43, r1: .27, n: 8 }];
const HUB = .25;
const RES = [{ n: 'Light', k: .35, c: .012 }, { n: 'Medium', k: .95, c: .03 }, { n: 'Heavy', k: 2.3, c: .07 }];
const RINGN = ['Outer', 'Second', 'Third', 'Inner'];

const S = {
  res: store.get('res', 1), bpm: store.get('bpm', 96), snap: store.get('snap', false), metro: store.get('metro', false),
  hap: store.get('hap', true), xf: store.get('xf', .5), sheet: null
};
const mkDeck = (id, pack, hub) => ({ id, pack: store.get('pack' + id, pack), rpack: store.get('rpack' + id, [null, null, null, null]),
  echo: store.get('echo' + id, false), filt: store.get('filt' + id, false), hub, hubT: 0, cv: null, ctx: null, D: 0,
  rings: RINGS.map(() => ({ a: 0, v: 0, held: 0, det: 0, last: 0, hits: new Map() })) });
const DK = { A: mkDeck('A', 0, 'kick'), B: mkDeck('B', 9, 'snare') };
const packOf = (dk, r) => dk.rpack[r] == null ? dk.pack : dk.rpack[r];

function applyMix() {
  if (!AC || !BUS.A) return; const t = AC.currentTime, x = S.xf;
  BUS.A.xf.gain.setTargetAtTime(Math.cos(x * Math.PI / 2) * 1.2, t, .02); BUS.B.xf.gain.setTargetAtTime(Math.sin(x * Math.PI / 2) * 1.2, t, .02);
  ['A', 'B'].forEach(k => { const d = DK[k], b = BUS[k];
    b.wet.gain.setTargetAtTime(d.echo ? .34 : 0, t, .05); b.dl.delayTime.setTargetAtTime(60 / S.bpm * .75, t, .05);
    b.flt.frequency.setTargetAtTime(d.filt ? 700 : 20000, t, d.filt ? .12 : .06); b.flt.Q.setTargetAtTime(d.filt ? 6 : 1, t, .1); });
}
window.applyMix = applyMix;

/* iPhone haptics: Safari has no vibrate(); clicking a hidden native switch gives a system tick (iOS 18+). */
let hapLast = 0;
const HAPEL = (() => { if (navigator.vibrate) return null; try { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', '');
  l.style.cssText = 'position:fixed;left:-60px;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none'; l.setAttribute('aria-hidden', 'true'); l.appendChild(i); document.body.appendChild(l); return l; } catch (e) { return null; } })();
function hap(ms) { if (!S.hap) return; const t = performance.now(); if (t - hapLast < 30) return; hapLast = t;
  if (navigator.vibrate) { try { navigator.vibrate(ms || 6); } catch (e) {} } else if (HAPEL) try { HAPEL.click(); } catch (e) {} }

/* ---------- playing ---------- */
function fire(dk, ri, det, dir, speed, touch) {
  const ring = dk.rings[ri], p = packOf(dk, ri), P = PACKS[p], now = performance.now();
  ring.hits.set(mod(det, RINGS[ri].n), now); if (touch) hap();
  if (!live() || VOICES > 120 || now - ring.last < (P.gap || .028) * 1000) return; ring.last = now;
  const amp = clamp(.65 + speed * .5, .55, 1.3);
  P.play(ri, det, amp, BUS[dk.id].inp, dir); loopRec({ dk: dk.id, p, r: ri, d: det, a: amp, dir });
}
function pad(k, dk) {
  audioInit(); hap(10); if (live()) KIT[k](BUS.D); loopRec({ k });
  if (dk) dk.hubT = performance.now();
  const b = document.querySelector(`.pad[data-k="${k}"]`); if (b) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
}

/* ---------- physics ---------- */
let lastT = performance.now();
function physics() {
  const now = performance.now(), dt = Math.min(50, now - lastT); lastT = now; const R = RES[S.res];
  for (const dk of Object.values(DK)) dk.rings.forEach((g, ri) => {
    if (g.held) return; const step = 360 / RINGS[ri].n;
    if (Math.abs(g.v) > .012) {
      g.a += g.v * dt; const s = Math.sign(g.v); g.v *= Math.exp(-R.k * dt / 1000); g.v -= s * Math.min(Math.abs(g.v), R.c * dt / 1000);
      cross(dk, ri, false);
    } else { g.v = 0; const tgt = Math.round(g.a / step) * step; g.a += (tgt - g.a) * Math.min(1, dt / 70); }
  });
}
function cross(dk, ri, touch) {   // detents sit half-way between resting points, so a wheel at rest never chatters
  const g = dk.rings[ri], step = 360 / RINGS[ri].n, det = Math.round(g.a / step);
  if (det === g.det) return; const dir = Math.sign(det - g.det), n = Math.abs(det - g.det);
  const speed = Math.abs(g.v) / .45;
  for (let k = Math.max(0, n - 3); k < n; k++) fire(dk, ri, g.det + dir * (k + 1), dir, speed, touch);
  g.det = det;
}

/* ---------- touch: any finger, any ring, both wheels at once ---------- */
const PTR = new Map();
function hitTest(dk, x, y) { const R = dk.D / 2, dx = x - R, dy = y - R, d = Math.hypot(dx, dy) / R;
  if (d > 1.02) return null; if (d < HUB) return { hub: true }; let ri = RINGS.findIndex(r => d <= r.r0 + .02 && d >= r.r1 - .02); if (ri < 0) ri = d > RINGS[0].r0 ? 0 : 3;
  return { ri, ang: Math.atan2(dy, dx) * 180 / Math.PI }; }
function bindWheel(dk) {
  const cv = dk.cv;
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); audioInit(); const r = cv.getBoundingClientRect(), h = hitTest(dk, e.clientX - r.left, e.clientY - r.top); if (!h) return;
    if (h.hub) { pad(dk.hub, dk); return; }
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    const g = dk.rings[h.ri]; g.held++; g.v = 0;
    PTR.set(e.pointerId, { dk, ri: h.ri, ang: h.ang, t: performance.now(), mv: performance.now() });
  });
  cv.addEventListener('pointermove', e => {
    const p = PTR.get(e.pointerId); if (!p || p.dk !== dk) return; e.preventDefault();
    const r = cv.getBoundingClientRect(), R = dk.D / 2, ang = Math.atan2(e.clientY - r.top - R, e.clientX - r.left - R) * 180 / Math.PI;
    let d = ang - p.ang; if (d > 180) d -= 360; if (d < -180) d += 360;
    const now = performance.now(), dt = Math.max(1, now - p.t), g = dk.rings[p.ri];
    g.a += d; g.v = g.v * .55 + (d / dt) * .45; g.v = clamp(g.v, -3.2, 3.2);
    p.ang = ang; p.t = now; if (Math.abs(d) > .05) p.mv = now; cross(dk, p.ri, true);
  });
  const up = e => { const p = PTR.get(e.pointerId); if (!p || p.dk !== dk) return; PTR.delete(e.pointerId);
    const g = dk.rings[p.ri]; g.held = Math.max(0, g.held - 1); if (performance.now() - p.mv > 80) g.v = 0; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
}

/* ---------- drawing ---------- */
function sizeWheels() {
  for (const dk of Object.values(DK)) {
    const box = dk.cv.parentElement.getBoundingClientRect(), D = Math.floor(Math.min(box.width, box.height) * .97), dpr = Math.min(3, window.devicePixelRatio || 1);
    if (D < 60) continue; dk.D = D; dk.cv.style.width = dk.cv.style.height = D + 'px'; dk.cv.width = dk.cv.height = Math.round(D * dpr); dk.dpr = dpr;
  }
}
function drawWheel(dk) {
  const c = dk.ctx, D = dk.D, R = D / 2, now = performance.now(); if (!D) return;
  c.setTransform(dk.dpr, 0, 0, dk.dpr, R * dk.dpr, R * dk.dpr); c.clearRect(-R, -R, D, D);
  let gr = c.createRadialGradient(0, -R * .3, R * .1, 0, 0, R); gr.addColorStop(0, '#2b2e33'); gr.addColorStop(1, '#111214');
  c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R * .995, 0, 6.2832); c.fill();
  c.lineWidth = 2; c.strokeStyle = '#3a3d42'; c.stroke();
  RINGS.forEach((rg, ri) => {
    const g = dk.rings[ri], P = PACKS[packOf(dk, ri)], r0 = R * rg.r0, r1 = R * rg.r1, rm = (r0 + r1) / 2, step = 360 / rg.n;
    const act = clamp(Math.abs(g.v) / .6 + (g.held ? .5 : 0), 0, 1);
    c.fillStyle = ri % 2 ? '#1c1e21' : '#212327'; c.beginPath(); c.arc(0, 0, r0, 0, 6.2832); c.arc(0, 0, r1, 0, 6.2832, true); c.fill();
    if (ri === 0) { c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { c.beginPath(); c.arc(0, 0, r1 + (r0 - r1) * k / 6, 0, 6.2832); c.stroke(); } }
    if (act > .02) { c.save(); c.globalAlpha = act * .55; c.strokeStyle = P.c; c.lineWidth = 2; c.shadowColor = P.c; c.shadowBlur = 10 * act;
      c.beginPath(); c.arc(0, 0, r0 - 1, 0, 6.2832); c.stroke(); c.beginPath(); c.arc(0, 0, r1 + 1, 0, 6.2832); c.stroke(); c.restore(); }
    for (let j = 0; j < rg.n; j++) {
      const an = ((j * step + g.a) - 90) * Math.PI / 180, x = Math.cos(an) * rm, y = Math.sin(an) * rm, ht = g.hits.get(j), age = ht ? now - ht : 9e9;
      if (age < 500) { const k = 1 - age / 500; c.save(); c.globalAlpha = k; c.fillStyle = P.c; c.shadowColor = P.c; c.shadowBlur = 12 * k; c.beginPath(); c.arc(x, y, 2.4 + 3.2 * k, 0, 6.2832); c.fill(); c.restore(); }
      else { c.fillStyle = '#4d5157'; c.beginPath(); c.arc(x, y, 1.7, 0, 6.2832); c.fill(); }
    }
    const an = (g.a - 90) * Math.PI / 180, th = Math.min(.18, 9 / rm);   // the coloured marker shows how far the ring has turned
    c.strokeStyle = P.c; c.globalAlpha = .9; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r0 - 4, an - th, an + th); c.stroke(); c.globalAlpha = 1;
  });
  const hk = Math.max(0, 1 - (now - dk.hubT) / 260);
  gr = c.createRadialGradient(-R * .06, -R * .08, R * .02, 0, 0, R * HUB); gr.addColorStop(0, '#e9ebee'); gr.addColorStop(1, '#8c9097');
  c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R * HUB * (1 - hk * .05), 0, 6.2832); c.fill();
  if (hk) { c.save(); c.globalAlpha = hk; c.strokeStyle = PADC[dk.hub]; c.lineWidth = 4; c.shadowColor = PADC[dk.hub]; c.shadowBlur = 16; c.beginPath(); c.arc(0, 0, R * HUB + 3, 0, 6.2832); c.stroke(); c.restore(); }
  c.fillStyle = '#2a2c30'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${Math.round(R * .12)}px Inter,system-ui,sans-serif`; c.fillText(dk.id, 0, -R * .045);
  c.font = `600 ${Math.round(R * .055)}px Inter,system-ui,sans-serif`; c.fillStyle = '#4a4d52'; c.fillText(PADS.find(p => p[0] === dk.hub)[1], 0, R * .08);
  c.fillStyle = '#f2f3f5'; c.beginPath(); c.moveTo(-7, -R - 1); c.lineTo(7, -R - 1); c.lineTo(0, -R + 10); c.closePath(); c.fill();
}

/* ---------- loop station: record, then keep layering on top (up to 8 layers) ---------- */
const MAXL = 8;
const L = { st: 'empty', ev: [], len: 0, t0: 0, start: 0, layer: 0, from: 0, timer: 0, mute: {}, metroFrom: 0, metroAnchor: 0 };
const nowA = () => AC ? AC.currentTime : performance.now() / 1000;
const beat = () => 60 / S.bpm;
const q16 = t => S.snap ? Math.round(t / (beat() / 4)) * (beat() / 4) : t;
function loopRec(e) {
  if (L.st === 'armed') { L.st = 'rec'; L.t0 = nowA(); L.layer = 1; L.metroAnchor = L.t0; loopUI(); }
  if (L.st === 'rec') L.ev.push({ ...e, t: q16(nowA() - L.t0), l: L.layer });
  else if (L.st === 'dub') L.ev.push({ ...e, t: mod(q16(nowA() - L.start), L.len), l: L.layer });
}
function loopFire(e) {
  if (!live() || L.mute[e.l]) return;
  if (e.k) KIT[e.k](BUS.D); else PACKS[e.p].play(e.r, e.d, e.a, BUS[e.dk].inp, e.dir);
}
function tick() {   // look-ahead scheduler: every hit lands exactly on the audio clock
  if (!live()) return; const end = AC.currentTime + .12;
  if (L.len && (L.st === 'play' || L.st === 'dub')) {
    for (let k = Math.floor((L.from - L.start) / L.len); L.start + k * L.len < end; k++)
      for (const e of L.ev) { const at = L.start + k * L.len + e.t; if (at >= L.from && at < end) { AT0 = Math.max(0, at - AC.currentTime); loopFire(e); AT0 = 0; } }
    L.from = end;
  }
  if (S.metro && L.st !== 'empty' && L.st !== 'stopped') {   // metronome on the same clock
    const b = beat(), anc = L.st === 'play' || L.st === 'dub' ? L.start : L.metroAnchor;
    for (let k = Math.ceil((Math.max(L.metroFrom, AC.currentTime) - anc) / b - 1e-6); anc + k * b < end; k++) { const at = anc + k * b; if (at >= Math.max(L.metroFrom, AC.currentTime - .01)) metroClick(at, mod(k, 4) === 0); }
    L.metroFrom = end;
  }
}
setInterval(tick, 25);
function loopPlay() { audioInit(); L.start = nowA() + .05; L.from = L.start; L.metroFrom = L.start; }
function loopBtn(which) {
  audioInit(); hap(12);
  if (which === 'rec') {
    if (L.st === 'empty') { L.st = 'armed'; L.metroAnchor = nowA() + .05; L.metroFrom = 0; }
    else if (L.st === 'armed') L.st = 'empty';
    else if (L.st === 'rec') { let len = nowA() - L.t0; if (S.snap) { const bar = beat() * 4; len = Math.max(bar, Math.round(len / bar) * bar); }
      if (len < .4) { L.st = 'empty'; L.ev = []; } else { L.len = len; L.ev = L.ev.filter(e => e.t < len); L.layer = 2; L.st = 'dub'; loopPlay(); } }   // the loop closes and layer 2 starts recording straight away
    else if (L.st === 'play') { if (L.layer >= MAXL) return toast('That’s all 8 layers. Delete one to add more.'); L.layer++; L.st = 'dub'; }
    else if (L.st === 'dub') { dropEmpty(); L.st = 'play'; }
    else if (L.st === 'stopped') { L.st = 'play'; loopPlay(); }
  } else if (which === 'stop') {
    if (L.st === 'play' || L.st === 'dub') { dropEmpty(); L.st = 'stopped'; }
    else { L.st = 'empty'; L.ev = []; L.len = 0; L.layer = 0; L.mute = {}; }
  } else if (which === 'undo' && L.layer > 1) { if (L.st === 'dub') dropEmpty(); delLayer(L.layer); if (L.st === 'dub') L.st = 'play'; }
  loopUI();
}
function dropEmpty() { if (L.layer > 1 && !L.ev.some(e => e.l === L.layer)) L.layer--; }
function delLayer(n) {   // remove one layer; the ones above it move down
  if (L.layer <= 1 && n === 1) { L.ev = []; L.st = 'empty'; L.len = 0; L.layer = 0; L.mute = {}; return; }
  L.ev = L.ev.filter(e => e.l !== n).map(e => e.l > n ? { ...e, l: e.l - 1 } : e);
  const m = {}; Object.keys(L.mute).forEach(k => { k = +k; if (k < n) m[k] = L.mute[k]; else if (k > n) m[k - 1] = L.mute[k]; }); L.mute = m;
  L.layer = Math.max(1, L.layer - 1);
}
function loopUI() {
  const R = { empty: ['Record', 'tap to start'], armed: ['Ready', 'play anything'], rec: ['Recording', 'tap to loop'], play: ['Layer ' + (L.layer + 1), 'tap to add'],
    dub: ['Recording', 'layer ' + L.layer + ' · tap to keep'], stopped: ['Play', 'stopped'] }[L.st];
  const b = $('lRec'); b.dataset.st = L.st; b.innerHTML = `<i></i><b>${esc(R[0])}</b><small>${esc(R[1])}</small>`;
  const pl = L.st === 'play' || L.st === 'dub'; $('lStop').innerHTML = `<b>${pl ? '■' : '✕'}</b><small>${pl ? 'Stop' : 'Clear'}</small>`; $('lStop').disabled = L.st === 'empty';
  $('lUndo').disabled = L.layer < 2; buildLanes();
}
/* the track view: one lane per layer, with mute and delete; tap ⤢ to enlarge it */
function buildLanes() {
  const host = $('lanes'), n = Math.max(L.layer, 0), have = host.querySelectorAll('.lane').length;
  if (have !== n || host.dataset.sig !== JSON.stringify(L.mute)) {
    host.dataset.sig = JSON.stringify(L.mute);
    host.innerHTML = n ? Array.from({ length: n }, (_, i) => { const l = i + 1, cur = L.st === 'dub' && l === L.layer || L.st === 'rec';
      return `<div class="lane${cur ? ' cur' : ''}${L.mute[l] ? ' muted' : ''}"><button class="lm" data-mute="${l}" aria-label="Mute layer ${l}">${l}</button><canvas data-l="${l}"></canvas><button class="ld" data-del="${l}" aria-label="Delete layer ${l}">✕</button></div>`; }).join('')
      : '<p class="hint">Tap Record, then spin or drum. Each layer you add shows up here as its own track.</p>';
  } else host.querySelectorAll('.lane').forEach((el, i) => el.classList.toggle('cur', (L.st === 'dub' && i + 1 === L.layer) || L.st === 'rec'));
  $('lInfo').textContent = L.len ? `${L.layer} layer${L.layer === 1 ? '' : 's'} · ${L.len.toFixed(1)}s` + (S.snap ? ` · ${Math.round(L.len / beat() / 4)} bar${Math.round(L.len / beat() / 4) === 1 ? '' : 's'}` : '') : L.st === 'rec' ? 'Recording the first layer…' : 'Loop';
}
function drawLanes() {
  const rec = L.st === 'rec', span = rec ? Math.max(2, nowA() - L.t0) : L.len;
  const head = L.st === 'play' || L.st === 'dub' ? mod(nowA() - L.start, L.len) : rec ? nowA() - L.t0 : -1;
  document.querySelectorAll('#lanes canvas').forEach(cv => {
    const l = +cv.dataset.l, dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    if (S.snap && span) { c.fillStyle = 'rgba(255,255,255,.06)'; for (let t = 0; t < span; t += beat()) c.fillRect(4 + t / span * (W - 8), 0, 1, H); }
    if (span) for (const e of L.ev) { if (e.l !== l) continue;
      const x = 4 + (e.t / span) * (W - 8), y = e.k ? H * .5 : H * (.2 + e.r * .2), lit = head >= 0 && mod(head - e.t, span) < .12;
      c.globalAlpha = L.mute[l] ? .2 : lit ? 1 : .6; c.fillStyle = e.k ? PADC[e.k] : PACKS[e.p].c; c.beginPath(); c.arc(x, y, lit ? 4 : 2.4, 0, 6.2832); c.fill(); }
    c.globalAlpha = 1;
    if (head >= 0 && span) { c.fillStyle = rec || (L.st === 'dub' && l === L.layer) ? '#ff5a5a' : '#5fd08a'; c.fillRect(4 + head / span * (W - 8) - 1, 0, 2, H); }
  });
}

/* ---------- controls ---------- */
let toT = 0; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), 2400); }
function deckUI() {
  ['A', 'B'].forEach(k => { const d = DK[k], custom = d.rpack.some(x => x != null);
    $('name' + k).innerHTML = `<i style="background:${PACKS[d.pack].c}"></i>${esc(PACKS[d.pack].n)}${custom ? ' +' : ''}`;
    $('echo' + k).classList.toggle('on', d.echo); $('filt' + k).classList.toggle('on', d.filt); });
  $('bpm').textContent = S.bpm; $('snap').classList.toggle('on', S.snap); $('metro').classList.toggle('on', S.metro); $('xf').value = Math.round(S.xf * 100);
}
function packSheet(k) {
  const d = DK[k]; S.sheet = { k, tgt: S.sheet && S.sheet.k === k ? S.sheet.tgt : -1 };
  const tgt = S.sheet.tgt, cur = tgt < 0 ? d.pack : packOf(d, tgt);
  openSheet(`<h3>Deck ${k} sound</h3><div class="seg">${['All rings'].concat(RINGN).map((n, i) => `<button data-tg="${i - 1}" class="${tgt === i - 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="plist">${PACKS.map((p, i) => `<button data-p="${i}" class="${i === cur ? 'on' : ''}" style="--c:${p.c}"><i></i>${esc(p.n)}</button>`).join('')}</div>
    <p class="note">${tgt < 0 ? 'Sets every ring on this deck.' : RINGN[tgt] + ' ring only. The other rings keep their sound.'}</p>
    <h3>Hub drum</h3><div class="seg wrap">${PADS.map(p => `<button data-hub="${p[0]}" class="${d.hub === p[0] ? 'on' : ''}">${p[1]}</button>`).join('')}</div>`);
  $('sheet').querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { S.sheet.tgt = +b.dataset.tg; packSheet(k); });
  $('sheet').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = +b.dataset.p; audioInit();
    if (S.sheet.tgt < 0) { d.pack = p; d.rpack = [null, null, null, null]; } else d.rpack[S.sheet.tgt] = p === d.pack ? null : p;
    store.set('pack' + k, d.pack); store.set('rpack' + k, d.rpack); deckUI(); packSheet(k);
    if (live()) (S.sheet.tgt < 0 ? [0, 1, 2, 3] : [S.sheet.tgt]).forEach((r, i) => setTimeout(() => PACKS[packOf(d, r)].play(r, i * 2, 1, BUS[k].inp, 1), i * 110)); });
  $('sheet').querySelectorAll('[data-hub]').forEach(b => b.onclick = () => { d.hub = b.dataset.hub; store.set('hub' + k, d.hub); pad(d.hub, d); packSheet(k); });
}
function settingsSheet() {
  S.sheet = null;
  openSheet(`<h3>Spin feel</h3><div class="seg">${RES.map((r, i) => `<button data-res="${i}" class="${S.res === i ? 'on' : ''}">${r.n}</button>`).join('')}</div>
    <p class="note">Light keeps spinning like a roulette wheel. Heavy stops quickly.</p>
    <h3>Haptics</h3><div class="seg"><button data-h="1" class="${S.hap ? 'on' : ''}">On</button><button data-h="0" class="${S.hap ? '' : 'on'}">Off</button></div>
    <h3>Tempo</h3><div class="seg"><button data-bpm="-5">−5</button><button class="on">${S.bpm} BPM</button><button data-bpm="5">+5</button></div>
    <p class="note">Snap lines your hits up to the beat and makes loops whole bars. The metronome counts you in.</p>
    <p class="note">SpinDeck · Pro preview. Every sound is made live on your phone.</p>`);
  $('sheet').querySelectorAll('[data-res]').forEach(b => b.onclick = () => { S.res = +b.dataset.res; store.set('res', S.res); settingsSheet(); });
  $('sheet').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { S.hap = b.dataset.h === '1'; store.set('hap', S.hap); hap(15); settingsSheet(); });
  $('sheet').querySelectorAll('[data-bpm]').forEach(b => b.onclick = () => { setBpm(S.bpm + +b.dataset.bpm); settingsSheet(); });
}
function setBpm(v) { S.bpm = clamp(v, 60, 180); store.set('bpm', S.bpm); applyMix(); deckUI(); }
function openSheet(h) { $('sheet').innerHTML = '<div class="grab"></div>' + h; $('sheet').classList.add('on'); $('scrim').classList.add('on'); }
function closeSheet() { $('sheet').classList.remove('on'); $('scrim').classList.remove('on'); S.sheet = null; }

function init() {
  ['A', 'B'].forEach(k => { const dk = DK[k]; dk.hub = store.get('hub' + k, dk.hub); dk.cv = $('wheel' + k); dk.ctx = dk.cv.getContext('2d'); bindWheel(dk);
    $('name' + k).onclick = () => packSheet(k);
    $('echo' + k).onclick = () => { audioInit(); dk.echo = !dk.echo; store.set('echo' + k, dk.echo); applyMix(); deckUI(); hap(8); };
    $('filt' + k).onclick = () => { audioInit(); dk.filt = !dk.filt; store.set('filt' + k, dk.filt); applyMix(); deckUI(); hap(8); }; });
  $('pads').innerHTML = PADS.map(p => `<button class="pad" data-k="${p[0]}" style="--c:${p[2]}">${p[1]}</button>`).join('');
  $('pads').querySelectorAll('.pad').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); pad(b.dataset.k); }));
  $('lRec').onclick = () => loopBtn('rec'); $('lStop').onclick = () => loopBtn('stop'); $('lUndo').onclick = () => loopBtn('undo');
  $('lanes').addEventListener('click', e => { const m = e.target.closest('[data-mute]'), d = e.target.closest('[data-del]');
    if (m) { const l = +m.dataset.mute; L.mute[l] = !L.mute[l]; hap(8); loopUI(); }
    if (d) { delLayer(+d.dataset.del); if (L.st === 'dub' && L.layer < 2) L.st = 'play'; hap(12); loopUI(); } });
  $('expand').onclick = () => { document.body.classList.toggle('bigtracks'); $('expand').textContent = document.body.classList.contains('bigtracks') ? '⤡' : '⤢'; setTimeout(sizeWheels, 30); };
  $('snap').onclick = () => { S.snap = !S.snap; store.set('snap', S.snap); deckUI(); loopUI(); toast(S.snap ? 'Snap on: hits land on the beat, loops are whole bars.' : 'Snap off: free timing.'); };
  $('metro').onclick = () => { audioInit(); S.metro = !S.metro; store.set('metro', S.metro); L.metroFrom = 0; deckUI(); };
  $('bpmDn').onclick = () => setBpm(S.bpm - 2); $('bpmUp').onclick = () => setBpm(S.bpm + 2);
  $('xf').oninput = e => { audioInit(); S.xf = e.target.value / 100; store.set('xf', S.xf); applyMix(); };
  $('xf').ondblclick = () => { S.xf = .5; applyMix(); deckUI(); };
  $('gear').onclick = settingsSheet; $('scrim').onclick = closeSheet;
  ['touchstart', 'pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, audioInit, { passive: true, capture: true }));
  document.addEventListener('gesturestart', e => e.preventDefault());
  window.addEventListener('resize', () => setTimeout(sizeWheels, 60)); window.addEventListener('orientationchange', () => setTimeout(sizeWheels, 250));
  sizeWheels(); deckUI(); loopUI();
  (function frame() { physics(); drawWheel(DK.A); drawWheel(DK.B); drawLanes(); requestAnimationFrame(frame); })();
}
init();
window.__sd = { S, DK, L, PACKS, loopBtn, pad, fire, sizeWheels, setBpm, RINGS };
