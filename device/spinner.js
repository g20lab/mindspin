/* ===== The Master Fidget Spinner (Monday queue, Addendum 11, phase 1) =====
   One modular spinner engine: a spinner is a tree of parts (a master body, wheels on it, wheels inside those), each with its own
   angle, speed, momentum and friction. Every part spins on its own and all of them at once: grab any part with a finger (several
   fingers, several parts), flick it and it keeps going and slows down like a real bearing; tap a part's hub to stop it dead.
   Each part is an instrument: every notch it turns past plays a note of the chord the master body is on, so whatever spins,
   it stays in harmony. The master body is the conductor: each quarter turn it moves the whole spinner to the next chord.
   Four first layouts: Tri (the classic three lobes), Orbit (wheels within wheels), Hex (six wheels on a hexagon) and Twin.
   The loop pedal and saving live in a drawer that fades away while you spin and keeps recording while hidden; tap the
   handle at the bottom to bring it back. Loops save to My Library as Studio projects, so they open in the Sound Studio. */
const SPIN = (() => {
const TAU = Math.PI * 2;
/* the harmony: A minor's vi-IV-I-V, voiced so every part can only ever play chord tones */
const CHORDS = [['Am', [9, 12, 16]], ['F', [5, 9, 12]], ['C', [0, 4, 7]], ['G', [7, 11, 14]]];
const RES = [['Light', .18], ['Medium', .42], ['Heavy', .95]];
const SETS = {   /* which instrument each part plays, by role: low, mid, high, sparkle, body */
  orch: { n: 'Orchestra', low: 'cello', mid: 'brass', high: 'strings', top: 'harp', body: 'cbass' },
  chamber: { n: 'String quartet', low: 'cello', mid: 'viola', high: 'violin', top: 'harp', body: 'cbass' },
  winds: { n: 'Woodwinds', low: 'bassoon', mid: 'clarinet', high: 'flute', top: 'oboe', body: 'tuba' },
  keys: { n: 'Piano & harp', low: 'piano', mid: 'piano', high: 'harp', top: 'marim', body: 'upright' } };
const ROLE = { low: { base: 33, hue: '#d98b4f', det: 10 }, mid: { base: 45, hue: '#e8c07d', det: 12 }, high: { base: 57, hue: '#8fc6ff', det: 14 }, top: { base: 69, hue: '#c9a7ff', det: 16 }, body: { base: 21, hue: '#9aa3ad', det: 8 } };
/* layouts: x, y and r are fractions of the spinner's radius, relative to the parent's centre */
const LAYOUTS = {
  tri: { n: 'Tri', parts: [{ id: 'm', role: 'body', r: 1, shape: 'tri' },
    ...[0, 1, 2].map(i => ({ id: 'l' + i, parent: 'm', role: ['low', 'mid', 'high'][i], x: .6 * Math.cos(-Math.PI / 2 + i * TAU / 3), y: .6 * Math.sin(-Math.PI / 2 + i * TAU / 3), r: .36 })),
    { id: 'c', parent: 'm', role: 'top', x: 0, y: 0, r: .2 }] },
  orbit: { n: 'Orbit', parts: [{ id: 'm', role: 'body', r: 1, shape: 'ring' }, { id: 'a', parent: 'm', role: 'low', x: .2, y: 0, r: .66 },
    { id: 'b', parent: 'a', role: 'mid', x: .24, y: .1, r: .36 }, { id: 'c', parent: 'b', role: 'high', x: .12, y: 0, r: .17 }, { id: 'd', parent: 'm', role: 'top', x: -.78, y: 0, r: .14 }] },
  hex: { n: 'Hex', parts: [{ id: 'm', role: 'body', r: 1, shape: 'hex' },
    ...[0, 1, 2, 3, 4, 5].map(i => ({ id: 'h' + i, parent: 'm', role: ['low', 'mid', 'high', 'low', 'mid', 'high'][i], x: .66 * Math.cos(i * TAU / 6), y: .66 * Math.sin(i * TAU / 6), r: .25 })),
    { id: 'c', parent: 'm', role: 'top', x: 0, y: 0, r: .3 }] },
  twin: { n: 'Twin', parts: [{ id: 'm', role: 'body', r: 1, shape: 'bar' }, { id: 'a', parent: 'm', role: 'low', x: -.46, y: 0, r: .44 }, { id: 'b', parent: 'm', role: 'high', x: .46, y: 0, r: .44 },
    { id: 'c', parent: 'm', role: 'top', x: 0, y: 0, r: .15 }] } };
const Z = { el: null, cv: null, c: null, W: 0, H: 0, dpr: 1, cx: 0, cy: 0, R: 0, parts: [], byId: {}, lay: store.get('msp_lay', 'tri'), set: store.get('msp_set', 'orch'), res: store.get('msp_res', 1),
  chord: 0, last: 0, raf: 0, on: false, ptr: {}, drawer: true, idle: 0, flash: 0, egg: 0, mix: null,
  L: { st: 'empty', ev: [], len: 0, t0: 0, start: 0, from: 0, layer: 0, timer: 0 } };
const inst = p => SETS[Z.set][p.role];

function build() { Z.parts = LAYOUTS[Z.lay].parts.map(d => Object.assign({ a: 0, v: 0, hold: false, notch: 0, gap: 0, glow: 0, x: 0, y: 0 }, d)); Z.byId = {}; Z.parts.forEach(p => { Z.byId[p.id] = p; });
  Z.parts.forEach(p => { p.det = ROLE[p.role].det; p.notch = 0; }); Z.chord = 0; }
/* where a part is on screen: its parent's centre plus its offset, turned by the parent's own world angle */
function world(p) { if (!p.parent) return { x: Z.cx, y: Z.cy, a: p.a, r: p.r * Z.R }; const q = world(Z.byId[p.parent]), ca = Math.cos(q.a), sa = Math.sin(q.a);
  return { x: q.x + (p.x * ca - p.y * sa) * Z.R, y: q.y + (p.x * sa + p.y * ca) * Z.R, a: q.a + p.a, r: p.r * Z.R }; }
function partAt(x, y) { let best = null, br = 1e9; for (const p of Z.parts) { const w = world(p), d = Math.hypot(x - w.x, y - w.y); if (d <= w.r * (p.parent ? 1.08 : 1.02) && w.r < br) { best = p; br = w.r; } } return best; }

/* ---------- sound: every notch is a chord tone; the master's quarter turns change the chord ---------- */
function bus() { if (!Z.mix && AC) { Z.mix = AC.createGain(); Z.mix.gain.value = 1; Z.mix.connect(OUT || AC.destination); } return Z.mix; }
function noteFor(p, k) { const ch = CHORDS[Z.chord][1], n = ch.length, i = ((k % (n * 2)) + n * 2) % (n * 2); return ROLE[p.role].base + ch[i % n] + 12 * Math.floor(i / n); }
function sound(i, m, g, at) { if (!AC) return; const d = DEST; DEST = bus(); GM = g; AT0 = at || 0; try { KIT[i](m); } catch (e) {} finally { GM = 1; AT0 = 0; DEST = d; } }
function notch(p, k, dir) { const now = performance.now() / 1000;
  if (!p.parent) { const q = ((Math.floor(k / (p.det / 4)) % 4) + 4) % 4; if (q !== Z.chord) { Z.chord = q; Z.flash = 1; } }   /* the master conducts */
  const gap = /^(strings|cello|viola|violin|cbass|brass|flute|oboe|clarinet|bassoon|tuba|trombone|trumpet)$/.test(inst(p)) ? .11 : .06;
  if (now - p.gap < gap) return; p.gap = now; p.glow = 1;
  const m = noteFor(p, k), g = Math.max(.35, Math.min(1.1, Math.abs(p.v) / 7)); audioInit(); if (!AC) return; sound(inst(p), m, g);
  loopRec({ i: inst(p), m, g: +g.toFixed(2) }); if (Math.abs(p.v) > 2) haptic(); }
let hl = 0; function haptic() { const t = performance.now(); if (t - hl > 70) { hl = t; try { if (typeof HAP !== 'undefined' && HAP) HAP.click(); else if (navigator.vibrate) navigator.vibrate(4); } catch (e) {} } }
/* the Easter egg: line up every wheel's marker while they spin and the whole orchestra answers with a sweep up the chord */
function eggCheck() { const ws = Z.parts.filter(p => p.parent); if (ws.length < 3 || Z.egg > 0 || performance.now() < (Z.eggT || 0)) return;   /* rare on purpose: three or more wheels, lined up closely */
  const A = ws.map(p => ((world(p).a % TAU) + TAU) % TAU), spin = ws.every(p => Math.abs(p.v) > 1.2);
  if (spin && A.every(a => Math.min(Math.abs(a - A[0]), TAU - Math.abs(a - A[0])) < .16)) { Z.egg = 2.4; Z.eggT = performance.now() + 12000; const ch = CHORDS[Z.chord][1];
    [0, 1, 2, 3, 4, 5, 6].forEach(j => sound('harp', 57 + ch[j % 3] + 12 * Math.floor(j / 3), .8, j * .07)); sound('strings', 57 + ch[0], .9, .1); sound('cello', 45 + ch[0], .9, .1); } }

/* ---------- physics ---------- */
function step(dt) { const fr = RES[Z.res][1];
  for (const p of Z.parts) { const held = Object.values(Z.ptr).some(q => q.p === p);
    if (!held) { p.v *= Math.exp(-(fr * (p.parent ? 1 : .7) + .02 * Math.abs(p.v)) * dt); if (Math.abs(p.v) < .02) p.v = 0; p.a += p.v * dt; }
    const k = Math.floor(p.a / (TAU / p.det)); if (k !== p.notch) { const dir = Math.sign(k - p.notch), n = Math.min(4, Math.abs(k - p.notch)); for (let j = 1; j <= n; j++) notch(p, p.notch + dir * j, dir); p.notch = k; }
    p.glow = Math.max(0, p.glow - dt * 4); }
  Z.flash = Math.max(0, Z.flash - dt * 2); Z.egg = Math.max(0, Z.egg - dt); eggCheck();
  const moving = Z.parts.some(p => Math.abs(p.v) > .3); if (moving && Z.drawer && !Z.pin) { Z.idle += dt; if (Z.idle > 2.6) setDrawer(false); } }

/* ---------- touch: each finger takes the part under it; turning it turns the part; letting go flings it ---------- */
function pt(e) { const r = Z.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function down(e) { e.preventDefault(); audioInit(); const q = pt(e), p = partAt(q.x, q.y); if (!p) return; const w = world(p);
  Z.ptr[e.pointerId] = { p, ang: Math.atan2(q.y - w.y, q.x - w.x), pa: w.a - p.a, t: performance.now(), v: 0, hub: Math.hypot(q.x - w.x, q.y - w.y) < w.r * .22, moved: 0 }; try { Z.cv.setPointerCapture(e.pointerId); } catch (er) {} }
function move(e) { const s = Z.ptr[e.pointerId]; if (!s) return; const q = pt(e), w = world(s.p), ang = Math.atan2(q.y - w.y, q.x - w.x), now = performance.now();
  let d = ang - s.ang - (w.a - s.p.a - s.pa); s.pa = w.a - s.p.a; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;   /* the finger turns the wheel against its parent, however the parent itself is turning */ if (Math.hypot(q.x - w.x, q.y - w.y) < w.r * .12) d = 0;   /* too near the axle to tell which way: ignore */
  const dt = Math.max(.008, (now - s.t) / 1000); s.p.a += d; s.p.hold = false; s.v = s.v * .6 + (d / dt) * .4; s.p.v = s.v; s.ang = ang; s.t = now; s.moved += Math.abs(d); }
function up(e) { const s = Z.ptr[e.pointerId]; if (!s) return; delete Z.ptr[e.pointerId];
  if (s.moved < .08) { if (Math.abs(s.p.v) > .3) { s.p.v = 0; s.p.hold = true; setTimeout(() => { s.p.hold = false; }, 450); } return; }   /* a tap stops a spinning part dead (its hub flashes red); the rest keep going */
  s.p.v = Math.max(-40, Math.min(40, performance.now() - s.t > 90 ? 0 : s.v)); s.p.hold = false; }

/* ---------- the loop pedal (the same idea as FidgetSpin's): arm, play, tap to close the loop, tap to layer on top ---------- */
const now_ = () => AC ? AC.currentTime : 0;
function loopRec(e) { const L = Z.L; if (L.st === 'armed') { L.st = 'rec'; L.t0 = now_(); L.layer = 1; ui(); }
  if (L.st === 'rec') L.ev.push(Object.assign({ t: now_() - L.t0, l: L.layer }, e)); else if (L.st === 'dub') L.ev.push(Object.assign({ t: ((now_() - L.start) % L.len + L.len) % L.len, l: L.layer }, e)); }
function loopTick() { const L = Z.L; if (!AC || !L.len) return; const end = AC.currentTime + .12;
  for (let k = Math.floor((L.from - L.start) / L.len); L.start + k * L.len < end; k++) for (const e of L.ev) { if (L.st === 'dub' && e.l === L.layer) continue; const at = L.start + k * L.len + e.t; if (at >= L.from && at < end) sound(e.i, e.m, e.g * .9, Math.max(0, at - AC.currentTime)); }
  L.from = end; }
function loopBtn(k) { const L = Z.L; audioInit(); hap();
  if (k === 'rec') { if (L.st === 'empty') L.st = 'armed'; else if (L.st === 'armed') L.st = 'empty';
    else if (L.st === 'rec') { const len = now_() - L.t0; if (len < .5 || !L.ev.length) { L.st = 'empty'; L.ev = []; } else { L.len = len; L.st = 'play'; L.start = L.t0 + len; L.from = now_(); clearInterval(L.timer); L.timer = setInterval(loopTick, 25); } }
    else if (L.st === 'play') { if (L.layer >= 8) return MSLIB.say('That’s 8 layers. Undo one to add more.', 2000); L.layer++; L.st = 'dub'; }
    else if (L.st === 'dub') { if (!L.ev.some(e => e.l === L.layer)) L.layer--; L.st = 'play'; } }
  else if (k === 'stop') { clearInterval(L.timer); Object.assign(L, { st: 'empty', ev: [], len: 0, layer: 0, timer: 0 }); }
  else if (k === 'undo' && L.layer > 1) { L.ev = L.ev.filter(e => e.l !== L.layer); L.layer--; if (L.st === 'dub') L.st = 'play'; }
  ui(); }
async function save() { const L = Z.L, done = L.st === 'dub' ? L.layer - 1 : L.layer, ev = L.ev.filter(e => e.l <= done);
  if (!L.len || !ev.length) return MSLIB.say('Record a loop first: tap Record, spin, then tap Record again.', 2600);
  const nm = LAYOUTS[Z.lay].n + ' spinner · ' + SETS[Z.set].n, p = MSLIB.make('studio', nm, { where: 'spinner' }, { studio: { len: +L.len.toFixed(3), rate: 1, svol: 1, key: 0, minor: true, loop: null, song: null,
    ev: ev.map(e => ({ i: e.i, m: e.m, t: +e.t.toFixed(4), g: e.g, l: e.l })) } }, null);
  if (await MSLIB.put(p)) { hap(); MSLIB.say('Saved “' + nm + '” to My Library ✓ It opens in the Sound Studio too.', 2800); } }

/* ---------- drawing: brushed metal, bearings, a marker on every wheel, notches, and light on every note ---------- */
function shapePath(c, sh, r) { c.beginPath();
  if (sh === 'tri') { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, x = Math.cos(a) * r * .6, y = Math.sin(a) * r * .6; c.moveTo(x + r * .4, y); c.arc(x, y, r * .4, 0, TAU); } c.moveTo(r * .42, 0); c.arc(0, 0, r * .42, 0, TAU); }
  else if (sh === 'hex') { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * .95, Math.sin(a) * r * .95); } c.closePath(); }
  else if (sh === 'bar') { const w = r * .92, h = r * .5; c.moveTo(-w + h, -h); c.lineTo(w - h, -h); c.arc(w - h, 0, h, -Math.PI / 2, Math.PI / 2); c.lineTo(-w + h, h); c.arc(-w + h, 0, h, Math.PI / 2, Math.PI * 1.5); }
  else c.arc(0, 0, r, 0, TAU); }
function drawPart(c, p) { const w = world(p), R = w.r, hue = ROLE[p.role].hue; c.save(); c.translate(w.x, w.y); c.rotate(w.a);
  if (!p.parent) { const g = c.createRadialGradient(-R * .3, -R * .4, R * .1, 0, 0, R * 1.1); g.addColorStop(0, '#4a4e55'); g.addColorStop(.6, '#2a2d32'); g.addColorStop(1, '#16181b');
    shapePath(c, p.shape, R); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = `rgba(255,209,102,${.25 + Z.flash * .6})`; c.stroke();
    if (p.shape === 'ring') { c.beginPath(); c.arc(0, 0, R * .86, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = R * .12; c.stroke(); }
    for (let i = 0; i < p.det; i++) { const a = i * TAU / p.det; c.beginPath(); c.moveTo(Math.cos(a) * R * .97, Math.sin(a) * R * .97); c.lineTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); }
    c.restore(); return; }
  const g = c.createRadialGradient(-R * .3, -R * .35, R * .05, 0, 0, R); g.addColorStop(0, '#5a5f67'); g.addColorStop(.7, '#2b2e33'); g.addColorStop(1, '#1a1c1f');
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = g; c.fill();
  c.lineWidth = Math.max(3, R * .09); c.strokeStyle = hue; c.globalAlpha = .45 + p.glow * .55; c.stroke(); c.globalAlpha = 1;
  if (p.glow > 0) { c.beginPath(); c.arc(0, 0, R * 1.05, 0, TAU); c.strokeStyle = hue; c.globalAlpha = p.glow * .5; c.lineWidth = R * .14 * p.glow; c.stroke(); c.globalAlpha = 1; }
  for (let i = 0; i < p.det; i++) { const a = i * TAU / p.det; c.beginPath(); c.arc(Math.cos(a) * R * .78, Math.sin(a) * R * .78, Math.max(1.5, R * .045), 0, TAU); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); }
  c.beginPath(); c.moveTo(0, 0); c.lineTo(R * .7, 0); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, R * .05); c.lineCap = 'round'; c.stroke();   /* the marker: line them all up while they spin */
  c.beginPath(); c.arc(0, 0, R * .22, 0, TAU); c.fillStyle = p.hold ? '#ff6b6b' : '#c9ced6'; c.fill(); c.beginPath(); c.arc(0, 0, R * .1, 0, TAU); c.fillStyle = '#2a2d32'; c.fill();
  c.restore(); }
function draw() { const c = Z.c, W = Z.W, H = Z.H; c.setTransform(Z.dpr, 0, 0, Z.dpr, 0, 0); c.clearRect(0, 0, W, H);
  const bg = c.createRadialGradient(W / 2, H * .42, 10, W / 2, H * .42, Math.max(W, H) * .8); bg.addColorStop(0, Z.egg > 0 ? `rgba(255,209,102,${.18 * Z.egg / 2.4})` : '#24252b'); bg.addColorStop(1, '#0b0b0d'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  /* parents first, so the wheels sit on the body */
  const depth = p => (p.parent ? 1 + depth(Z.byId[p.parent]) : 0); Z.parts.slice().sort((a, b) => depth(a) - depth(b) || b.r - a.r).forEach(p => drawPart(c, p));
  c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '700 15px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(CHORDS[Z.chord][0], W / 2, Z.cy - Z.R - 14);
  const L = Z.L; if (L.st !== 'empty') { const col = L.st === 'rec' || L.st === 'dub' ? '#ff5a5a' : L.st === 'armed' ? '#ffd166' : '#5fd08a'; c.beginPath(); c.arc(W / 2, Z.cy + Z.R + 18, 6, 0, TAU); c.fillStyle = col; c.fill();
    if (L.len && (L.st === 'play' || L.st === 'dub')) { const ph = ((now_() - L.start) % L.len + L.len) % L.len / L.len; c.beginPath(); c.arc(W / 2, Z.cy + Z.R + 18, 11, -Math.PI / 2, -Math.PI / 2 + ph * TAU); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); } } }
function frame(t) { if (!Z.on) return; const dt = Math.min(.05, (t - (Z.last || t)) / 1000); Z.last = t; step(dt); draw(); Z.raf = requestAnimationFrame(frame); }
function lay() { const r = Z.cv.getBoundingClientRect(); Z.dpr = Math.min(2, window.devicePixelRatio || 1); Z.W = r.width; Z.H = r.height; Z.cv.width = Math.round(Z.W * Z.dpr); Z.cv.height = Math.round(Z.H * Z.dpr);
  Z.cx = Z.W / 2; Z.cy = Z.H * .42; Z.R = Math.min(Z.W * .44, Z.H * .3); }

/* ---------- the screen and its drawer ---------- */
function dom() { if (Z.el) return; const d = document.createElement('div'); d.id = 'msp';
  d.innerHTML = `<canvas></canvas><button class="mspx" data-a="close" aria-label="Close">✕</button><button class="msph" data-a="drawer" aria-label="Show the controls"><i></i><i></i><i></i></button>
    <div class="mspd"><div class="mspr mspl"></div><div class="mspr msps"></div><div class="mspr"><button data-a="res"></button><button data-a="stopall">Stop all</button></div>
      <div class="mspr mspp"><button class="msprec" data-a="rec"><i></i><span></span></button><button data-a="undo">Undo</button><button data-a="stop">Clear</button><button data-a="save">♥ Save</button></div></div>`;
  document.body.appendChild(d); Z.el = d; Z.cv = d.querySelector('canvas'); Z.c = Z.cv.getContext('2d');
  Z.cv.addEventListener('pointerdown', down); Z.cv.addEventListener('pointermove', move); Z.cv.addEventListener('pointerup', up); Z.cv.addEventListener('pointercancel', up);
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; Z.idle = 0; hap();
    if (b.dataset.lay) { Z.lay = b.dataset.lay; store.set('msp_lay', Z.lay); build(); return ui(); }
    if (b.dataset.set) { Z.set = b.dataset.set; store.set('msp_set', Z.set); Object.values(SETS[Z.set]).forEach(n => typeof n === 'string' && SAMPLES.load(n)); return ui(); }
    if (a === 'close') return close(); if (a === 'drawer') { setDrawer(!Z.drawer); Z.pin = Z.drawer; return; }
    if (a === 'res') { Z.res = (Z.res + 1) % RES.length; store.set('msp_res', Z.res); return ui(); }
    if (a === 'stopall') { Z.parts.forEach(p => { p.v = 0; }); return; }
    if (a === 'rec' || a === 'stop' || a === 'undo') return loopBtn(a); if (a === 'save') return save(); });
  window.addEventListener('resize', () => { if (Z.on) lay(); }); }
function setDrawer(v) { Z.drawer = v; Z.idle = 0; if (!v) Z.pin = false; if (Z.el) Z.el.classList.toggle('hid', !v); }
function ui() { if (!Z.el) return; const q = s => Z.el.querySelector(s), L = Z.L;
  q('.mspl').innerHTML = Object.entries(LAYOUTS).map(([k, l]) => `<button data-lay="${k}" class="${k === Z.lay ? 'on' : ''}">${l.n}</button>`).join('');
  q('.msps').innerHTML = Object.entries(SETS).map(([k, s]) => `<button data-set="${k}" class="${k === Z.set ? 'on' : ''}">${s.n}</button>`).join('');
  q('[data-a=res]').textContent = 'Resistance: ' + RES[Z.res][0];
  const R = { empty: 'Record', armed: 'Spin to start', rec: 'Recording · tap to loop', play: 'Layer on top', dub: 'Recording layer ' + L.layer }[L.st];
  q('.msprec span').textContent = R; q('.msprec').dataset.st = L.st; q('[data-a=undo]').disabled = L.layer < 2; q('[data-a=stop]').disabled = L.st === 'empty'; }
function open() { dom(); Z.el.classList.add('on'); Z.on = true; audioInit(); build(); lay(); setDrawer(true); Z.pin = false; Object.values(SETS[Z.set]).forEach(n => typeof n === 'string' && SAMPLES.load(n)); ui();
  Z.last = 0; cancelAnimationFrame(Z.raf); Z.raf = requestAnimationFrame(frame); }
function close() { Z.on = false; cancelAnimationFrame(Z.raf); clearInterval(Z.L.timer); Z.L.timer = 0; Object.assign(Z.L, { st: 'empty', ev: [], len: 0, layer: 0 }); if (Z.el) Z.el.classList.remove('on'); try { fillRings(0, RG.map(r => Math.round(r.pos))); } catch (e) {} }

/* ---------- on the Sound shelf, after the Studio ---------- */
Object.assign(P, { gmspin: '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="5.5" r="3"/><circle cx="6.4" cy="15.3" r="3"/><circle cx="17.6" cy="15.3" r="3"/><path d="M12 8.5v1.3M8.9 13.8l1.2-.7M15.1 13.8l-1.2-.7"/>' });
const NODE = { id: 'snd-mspin', kind: 'mspin', n: 'Master Spinner', ic: 'i:gmspin', hue: '#e8c07d', line: 'A spinner of spinners: every wheel spins on its own and plays its own instrument, all in harmony. Flick, stop, layer a loop.' };
{ const sh = NODES['sh-sound']; if (sh) { NODE.parent = sh.id; NODES[NODE.id] = NODE; const i = sh.c.findIndex(x => x.id === 'snd-studio'); sh.c.splice(i < 0 ? 1 : i + 1, 0, NODE); } }
const oh = BAND.has, oa = BAND.act, oc = BAND.card;
BAND.has = t => oh(t) || !!(t && t.kind === 'mspin'); BAND.act = t => t && t.kind === 'mspin' ? (open(), true) : oa(t);
BAND.card = t => t && t.kind === 'mspin' ? `<div class="stub" style="--h:${NODE.hue}"><div class="glyph">${svgI('gmspin')}</div></div><div class="card"><div class="k">Sound · spinner</div><h2>${esc(NODE.n)}</h2><div class="s">${esc(NODE.line)}</div>${hintL('Press Select to spin.')}<div class="src">Tri, Orbit, Hex and Twin · orchestra, string quartet, woodwinds, piano and harp</div></div>` : oc(t);
return { open, close, Z, step, world, partAt, notch, loopBtn, save, LAYOUTS, SETS, build };
})();
window.__mspin = SPIN;   /* for the test scripts */
