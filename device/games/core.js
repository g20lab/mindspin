/* ===== PlaySpin games (preview). Six full games on the Play shelf, each playable by moving the phone (tilt and flick,
   read from the motion sensors after the player allows it) or by touch. Everything is drawn on one canvas and every sound is
   synthesised by the engine's own helpers, so nothing is downloaded. ===== */
const GAMES = (() => {
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const G = { diff: 1, cur: null, on: false, raf: 0, last: 0, W: 0, H: 0, dpr: 1, cv: null, c: null, mode: 'touch', ptr: null, hist: [], el: null, t: 0, panel: false };
const MO = { seen: false, listening: false, b: 45, g: 0, b0: 45, g0: 0, tx: 0, ty: 0, px: 0, py: 0, pk: null, lastF: 0, hist: [], yaw: 0, yh: [] };
const tiltBefore = ms => { const t = performance.now() - ms, h = MO.hist; for (let i = h.length - 1; i >= 0; i--) if (h[i][0] <= t) return h[i][1]; return h.length ? h[0][1] : MO.px; };

/* ---------- sound and touch feedback ---------- */
function gsnd(f) { try { audioInit(); if (AC) { if (AC.state === 'suspended') AC.resume(); f(); } } catch (e) {} }
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 12); else if (HAP) HAP.click(); } catch (e) {} }
const SFX = {
  clack: v => gsnd(() => { tone('triangle', 1500, 900, .035, .22 * v); hiss('highpass', 3500, null, .025, .5 * v, 0, 1); }),
  thud: v => gsnd(() => { tone('sine', 170, 80, .09, .4 * v); hiss('lowpass', 900, 300, .05, .4 * v); }),
  swish: () => gsnd(() => hiss('bandpass', 700, 2600, .32, .55, 0, 1.1)),
  rim: v => gsnd(() => { tone('triangle', 520, 470, .25, .2 * v); tone('sine', 1280, 1250, .18, .09 * v); }),
  board: () => gsnd(() => { tone('sine', 120, 70, .12, .45); hiss('lowpass', 1400, 300, .08, .35); }),
  bounce: v => gsnd(() => { tone('sine', 110, 55, .1, .35 * v); hiss('lowpass', 600, 200, .05, .3 * v); }),
  horn: () => gsnd(() => [233, 294, 349].forEach(f => tone('sawtooth', f, f * .98, .8, .07))),
  cheer: (v = 1) => gsnd(() => { hiss('bandpass', 1100, 1500, 1.6, .25 * v, 0, .5); for (let i = 0; i < 7; i++) hiss('bandpass', rnd(1500, 3500), null, .12, .12 * v, rnd(0, .9), 3); }),
  groan: () => gsnd(() => hiss('bandpass', 700, 380, 1.1, .22, 0, .8)),
  buzzer: () => gsnd(() => { tone('square', 150, 140, .5, .08); tone('square', 152, 141, .5, .06); }),
  crack: v => gsnd(() => { hiss('highpass', 2200, null, .06, 1.1 * v, 0, .7); tone('triangle', 2100, 700, .05, .4 * v); tone('sine', 380, 160, .1, .35 * v); }),
  glove: () => gsnd(() => { hiss('lowpass', 1700, 300, .07, .7); tone('sine', 140, 70, .08, .45); }),
  kick: () => gsnd(() => { tone('sine', 150, 55, .1, .7); hiss('lowpass', 1000, 250, .06, .55); }),
  net: () => gsnd(() => hiss('bandpass', 500, 260, .35, .45, 0, .9)),
  post: () => gsnd(() => { tone('triangle', 880, 860, .5, .22); tone('sine', 1760, 1700, .4, .09); }),
  pins: n => gsnd(() => { for (let i = 0; i < n; i++) { const d = rnd(0, .28); tone('triangle', rnd(900, 1500), rnd(500, 800), .05, .16, d); hiss('highpass', 2600, null, .04, .3, d, 1); } }),
  roll: v => gsnd(() => hiss('lowpass', 260, 180, .16, .28 * v, 0, .7)),
  tick: v => gsnd(() => { tone('sine', 2400, 2000, .02, .14 * v); tone('sine', 3600, null, .015, .07 * v); }),
  drop: () => gsnd(() => { tone('sine', 700, 120, .45, .3); hiss('lowpass', 500, 100, .4, .25); }),
  chime: () => gsnd(() => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, null, .25, .22, i * .07))),
  whoosh: () => gsnd(() => hiss('bandpass', 400, 1800, .22, .45, 0, 1.4)),
  beep: (f = 880) => gsnd(() => tone('square', f, null, .09, .07)),
  shot: () => gsnd(() => { hiss('bandpass', 1800, 600, .06, 1, 0, .8); tone('sine', 900, 180, .07, .35); tone('sine', 120, 60, .06, .3); }),
  ding: (v = .7) => gsnd(() => { tone('triangle', 1760, null, .5, .2 * v); tone('sine', 2640, null, .35, .1 * v); }),
  strikeHit: v => gsnd(() => { tone('sine', 110, 38, .4, .95 * v); hiss('lowpass', 1600, 200, .25, 1.1 * v, 0, .6); for (let i = 0; i < 14; i++) { const d = rnd(0, .35) + (i < 4 ? 0 : .02); tone('triangle', rnd(700, 1600), rnd(350, 700), .06, .22 * v, d); hiss('bandpass', rnd(2500, 5000), null, .05, .4 * v, d, 1.5); } }),
  pop: () => gsnd(() => { hiss('highpass', 1200, null, .05, 1.2, 0, .7); tone('sine', 500, 90, .06, .4); }),
};

/* ---------- motion: tilt from deviceorientation, flicks and swings from the gyroscope's rotation rate ---------- */
function onOri(e) { if (e.beta == null) return; MO.seen = true; MO.b = e.beta; MO.g = e.gamma;
  /* lat: the true sideways tilt, from the direction of gravity (degrees). Unlike gamma it stays linear and symmetric however
     upright the phone is held: gamma swells as the phone stands up (an 8° tilt reads 27° at 75°, 58° at 85°) and flips sign past
     vertical. The flight worlds steer with this; other games keep gamma (18 Dec 2026) */
  MO.lat = Math.asin(Math.max(-1, Math.min(1, Math.cos(e.beta * Math.PI / 180) * Math.sin(e.gamma * Math.PI / 180)))) * 180 / Math.PI;
  if (MO.reAfter) { MO.reAfter = false; MO.b0 = e.beta; MO.g0 = e.gamma; MO.lat0 = MO.lat; } }   /* straight ahead is set from the first real reading if motion went on before it arrived */
function onMot(e) {
  const r = e.rotationRate; if (!r || r.alpha == null) return; MO.seen = true;
  const a = r.alpha || 0, b = r.beta || 0, g = r.gamma || 0, m = Math.hypot(a, b, g), t = performance.now();
  /* yaw: turning the phone left or right (around its long axis when held up, or its face axis when held flat), for pointing like a Wii remote */
  const dt = MO.lt ? Math.min(.1, (t - MO.lt) / 1000) : 0; MO.lt = t; if (m < 200) { const yr = Math.abs(MO.b - 90) < 45 ? g : a; MO.yaw = cl((MO.yaw || 0) - yr * dt, -40, 40);   /* both axes: a positive rate is a turn to the left */ MO.yaw *= 1 - dt * .03; }
  MO.yh.push([t, MO.yaw || 0]); if (MO.yh.length > 120) MO.yh.shift();
  /* for playing drums by moving: a game with swingNow hears the swing the instant it starts, not once it has finished, and
     can be hit again quickly; the phone coming back after a flick is not a second hit */
  if (G.on && !G.panel && G.mode === 'motion' && G.cur && G.cur.swingNow) { const thr = G.cur.swingMin || 300, ax = [a, b, g].reduce((p, q) => Math.abs(q) > Math.abs(p) ? q : p, 0), sg = Math.sign(ax);
    if (!MO.swArm && m > thr) { const back = MO.swSign && sg !== MO.swSign && t - (MO.lastS || 0) < 260; if (!back && t - (MO.lastS || 0) > 130) { MO.lastS = t; MO.swSign = sg; G.cur.swingNow({ m, a, b, g }); } MO.swArm = true; }
    else if (MO.swArm && m < thr * .5) MO.swArm = false; }
  if (MO.pk) {
    if (m > MO.pk.m) Object.assign(MO.pk, { m, a, b, g });
    else if (m < MO.pk.m * .55 || t - MO.pk.t0 > 170) { const pk = MO.pk; MO.pk = null;
      if (t - MO.lastF > 420) { MO.lastF = t; if (G.on && !G.panel && G.mode === 'motion' && G.cur.flick) { /* aim with where the phone pointed just before the throw, not mid-swing */ const keep = [MO.px, MO.py], h = MO.hist, t0 = t - 240; let q = null; for (let i = h.length - 1; i >= 0; i--) if (h[i][0] <= t0) { q = h[i]; break; } if (q) { MO.px = q[1]; MO.py = q[2]; } G.cur.flick(pk); MO.px = keep[0]; MO.py = keep[1]; if (G.cur.recentre) { MO.yaw = 0; MO.yh.length = 0; } } } }   /* throwing games: straight ahead is wherever the phone points before each throw */
  } else if (m > ((G.cur && G.cur.flickMin) || 230)) MO.pk = { m, a, b, g, t0: t };
}
function listen() { if (MO.listening) return; MO.listening = true; addEventListener('deviceorientation', onOri); addEventListener('devicemotion', onMot); }
function motionAsk(cb) {
  const ps = [];
  try { if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') ps.push(DeviceMotionEvent.requestPermission());
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') ps.push(DeviceOrientationEvent.requestPermission()); } catch (e) {}
  /* on iPhone a 'granted' answer is enough: motion goes on straight away and the sensors catch up a moment later (waiting
     for the first reading used to drop people back to Touch when it was slow to arrive). Elsewhere, wait up to 1.5 s for a
     reading. Only a real 'denied' means Touch */
  Promise.all(ps.map(p => p.catch(e => 'error: ' + ((e && (e.name || e.message)) || e)))).then(r => { MO.why = r.join(', ') || 'no question asked'; if (r.some(x => x !== 'granted')) { MO.denied = true; return cb(false); } listen(); if (MO.seen || ps.length) return cb(true);
    let n = 0; const iv = setInterval(() => { if (MO.seen || ++n > 15) { clearInterval(iv); cb(MO.seen); } }, 100); });
}
const recenter = () => { if (!MO.seen) MO.reAfter = true; MO.b0 = MO.b; MO.g0 = MO.g; MO.lat0 = MO.lat || 0; MO.ltx = 0; MO.tx = 0; MO.ty = 0; MO.px = 0; MO.py = 0; MO.yaw = 0; };
/* where the phone was pointing just before a swing (the swing itself twists it) */
const yawBefore = ms => { const t = performance.now() - ms; let y = MO.yaw || 0; for (let i = MO.yh.length - 1; i >= 0; i--) if (MO.yh[i][0] <= t) { y = MO.yh[i][1]; break; } return cl(y / 28, -1, 1); };
const aimBefore = ms => tiltBefore(ms);   /* the pointer just before a swing (the swing itself twists the phone) */
/* twist: how much the wrist rolled during a swing, -1..1 (for hooks, curls and slices) */
const twist = pk => cl((Math.abs(MO.b - 90) < 45 ? pk.g : pk.a) / Math.max(1, pk.m) * 1.6, -1, 1);
/* Flick strength is measured against the player's own style: each game keeps a running estimate of a "normal" flick or swipe. */
function calib(key, v, n0) { const k = 'gcal_' + key, c = store.get(k, null) || { v: n0, n: 0 }; const r = v / c.v; c.v = c.v * (c.n < 3 ? .7 : .93) + v * (c.n < 3 ? .3 : .07); c.n++; store.set(k, c); return r; }

/* ---------- shared drawing ---------- */
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* Backgrounds are drawn once into their own canvas. iPhones cap the total memory all canvases may use, and thirteen games'
   worth of full-resolution backgrounds went over it: the next game then couldn't draw and never appeared. So backgrounds use
   at most 2x resolution, and every one is released when a game closes (each game redraws its own next time it opens). */
const OFFS = [];
function off(draw) { const d = Math.min(2, G.dpr), o = document.createElement('canvas'); o.width = Math.round(G.W * d); o.height = Math.round(G.H * d); const c = o.getContext('2d');
  if (!c) { o.width = o.height = 1; return o; } c.scale(d, d); try { draw(c); } catch (e) { console.warn('bg', e); } OFFS.push(o); return o; }
function freeOffs() { OFFS.forEach(o => { o.width = 0; o.height = 0; }); OFFS.length = 0; }
const FONT = (w, s) => `${w} ${s}px Inter, system-ui, -apple-system, sans-serif`;
function txt(c, s, x, y, o = {}) { c.font = FONT(o.w || 700, o.s || 16); c.textAlign = o.a || 'center'; c.textBaseline = o.b || 'middle'; if (o.sh) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(s, x + 1.5, y + 2); } c.fillStyle = o.c || '#fff'; c.fillText(s, x, y); }
function scoreHud(c, L, R) {   // two big scores either side of the top
  const k = KM() ? 1.35 : 1, y = KM() ? 88 : 74;   /* Kids Mode: bigger scores */
  [[L, 18, 'left'], [R, G.W - 18, 'right']].forEach(([s, x, a]) => { if (!s) return; txt(c, s[0], x, y - 14 * k, { s: 11 * k, w: 700, a, c: 'rgba(255,255,255,.7)' }); txt(c, String(s[1]), x, y + 8 * k, { s: 26 * k, w: 800, a, c: s[2] || '#fff' }); });
}
function banner(c, b) {   // a big word that pops in and fades: GOAL!, STRIKE!, HOME RUN!
  if (!b) return; const k = cl(b.t / b.d, 0, 1), age = 1 - k, sc = age < .15 ? .6 + age / .15 * .5 : 1.1 - Math.min(.1, (age - .15)), a = k < .25 ? k / .25 : 1;
  c.save(); c.globalAlpha = a; c.translate(G.W / 2, b.y || G.H * .42); c.scale(sc, sc); txt(c, b.s, 0, 0, { s: (b.z || 44) * (KM() ? 1.2 : 1), w: 900, c: b.c || '#fff', sh: 1 }); if (b.sub) txt(c, b.sub, 0, (b.z || 44) * .78, { s: 16, w: 700, c: 'rgba(255,255,255,.9)', sh: 1 }); c.restore();
}
const mkBanner = (s, c, o = {}) => Object.assign({ s, c, t: o.d || 1.4, d: o.d || 1.4 }, o);
function stepBanner(st, dt) { if (st.ban) { st.ban.t -= dt; if (st.ban.t <= 0) st.ban = null; } }

