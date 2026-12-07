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
function onOri(e) { if (e.beta == null) return; MO.seen = true; MO.b = e.beta; MO.g = e.gamma; }
function onMot(e) {
  const r = e.rotationRate; if (!r || r.alpha == null) return; MO.seen = true;
  const a = r.alpha || 0, b = r.beta || 0, g = r.gamma || 0, m = Math.hypot(a, b, g), t = performance.now();
  /* yaw: turning the phone left or right (around its long axis when held up, or its face axis when held flat), for pointing like a Wii remote */
  const dt = MO.lt ? Math.min(.1, (t - MO.lt) / 1000) : 0; MO.lt = t; if (m < 200) { const yr = Math.abs(MO.b - 90) < 45 ? g : a; MO.yaw = cl((MO.yaw || 0) - yr * dt, -40, 40);   /* both axes: a positive rate is a turn to the left */ MO.yaw *= 1 - dt * .03; }
  MO.yh.push([t, MO.yaw || 0]); if (MO.yh.length > 120) MO.yh.shift();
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
  Promise.all(ps.map(p => p.catch(() => 'denied'))).then(r => { if (r.includes('denied')) return cb(false); listen(); if (MO.seen) return cb(true); setTimeout(() => cb(MO.seen), 800); });
}
const recenter = () => { MO.b0 = MO.b; MO.g0 = MO.g; MO.tx = 0; MO.ty = 0; MO.px = 0; MO.py = 0; MO.yaw = 0; };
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

/* ======================= 1. Air Hockey ======================= */
const hockey = (() => {
  const X = 1, Y = 1.7, RP = .085, RM = .145; let GW = .36, s = 1, cx = 0, cy = 0, bg = null, st = null;
  const S_ = (x, y) => [cx + x * s, cy + y * s];
  const g = { recentre: true, id: 'hockey', n: 'Air Hockey', hue: '#4ec3ff', ic: 'gpuck', line: 'Shoot the puck past a goalie, or play a full match.',
    modes: [{ n: 'Shootout', tag: 'Ten shots at a goalie. Pick a corner, bank it off the side wall, beat the save. The goalie gets quicker and smarter on Normal and Hard.',
        how: { touch: 'Swipe the puck towards the goal: a faster swipe is a harder shot. Bounce it off the side walls to wrong-foot the goalie.', motion: 'Point the phone to aim, by turning it or tilting it (the dotted line shows the shot, walls included), then flick it forward to fire. A harder flick is a harder shot.' },
        best: { fmt: b => 'Best: ' + b + ' goals from 10', better: (a, b) => a > b } },
      { n: 'Match', tag: 'First to seven goals against the computer. Beat it and it comes back sharper next time.',
        how: { touch: 'Drag your mallet with a finger and drive the puck into the goal at the top. Your mallet stays in your half.', motion: 'Tilt to glide your mallet: tip forward to attack, back to defend, side to side to cover the goal. When the puck reaches your mallet, flick the phone to smash it.' },
        best: { fmt: b => 'Highest level beaten: ' + b, better: (a, b) => a > b } }] };
  g.lay = () => { const top = 98, bot = 22, av = G.H - top - bot; if (G.gm !== 1) { s = Math.min((G.W - 30) / (2 * X), av / (Y + 1.05)); cx = G.W / 2; cy = top + (Y + .75) * s; bg = null; return; }   /* shootout: the attacking half fills the screen */
    s = Math.min((G.W - 30) / (2 * X), av / (2 * Y + .3)); cx = G.W / 2; cy = top + av / 2; bg = null; };
  const mStart = () => { GW = .36; bg = null; const lv = cl(Math.min(8, (store.get(bkey(g), 0) || 0) + 1) + [-1, 0, 2][G.diff], 1, 10);
    st = { sc: [0, 0], lvl: lv, pk: { x: 0, y: .55, vx: 0, vy: 0 }, me: { x: 0, y: 1.3, vx: 0, vy: 0 }, ai: { x: 0, y: -1.35, vx: 0, vy: 0, tx: 0, ty: -1.35 }, react: 0, pause: .8, ban: mkBanner('Level ' + lv, '#9fe3ff', { d: 1.1, z: 34 }), trail: [], tgt: null, over: false, endIn: 0, lastHit: 0 }; };
  const toT = p => [(p.x - cx) / s, (p.y - 24 - cy) / s];   // the mallet sits just above your fingertip so you can see it
  const mDown = p => { st.tgt = toT(p); }, mMove = p => { st.tgt = toT(p); }, mUp = () => { st.tgt = null; };
  function mv(m, tx, ty, vmax, dt, y0, y1) { tx = cl(tx, -X + RM, X - RM); ty = cl(ty, y0, y1); const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), mx = vmax * dt, k = d > mx ? mx / d : 1;
    const nx = m.x + dx * k, ny = m.y + dy * k; m.vx = (nx - m.x) / dt; m.vy = (ny - m.y) / dt; m.x = nx; m.y = ny; }
  function hitM(p, m, rm) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy), R = RP + (rm || RM); if (d >= R || d === 0) return 0;
    const nx = dx / d, ny = dy / d; p.x = m.x + nx * R; p.y = m.y + ny * R; const vn = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny;
    if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; return -vn; } return 0; }
  function goal(who) { st.sc[who]++; st.pause = 1.1; st.trail = []; const pk = st.pk; Object.assign(pk, { x: 0, y: who === 0 ? -.55 : .55, vx: 0, vy: 0 });
    if (who === 0) { st.ban = mkBanner('GOAL!', '#ffb35c'); SFX.horn(); SFX.cheer(.8); buzz(30); } else { st.ban = mkBanner('CPU scores', '#7fd8ff', { z: 34 }); SFX.groan(); }
    if (st.sc[who] >= 7) { st.over = true; st.endIn = 1.5; } }
  const mStep = dt => {
    if (!st) return; const p = st.pk, me = st.me, ai = st.ai; stepBanner(st, dt);
    if (st.over) { st.endIn -= dt; if (st.endIn <= 0 && !st.ended) { st.ended = true; const won = st.sc[0] > st.sc[1];
      G.end({ head: won ? 'You win ' + st.sc[0] + '–' + st.sc[1] : 'CPU wins ' + st.sc[1] + '–' + st.sc[0], sub: won ? 'Level ' + st.lvl + ' beaten. Level ' + Math.min(8, st.lvl + 1) + ' is waiting.' : 'Level ' + st.lvl + '. Have another go.', score: won ? st.lvl : null }); } return; }
    let tx = me.x, ty = me.y;
    if (G.mode === 'motion') { me.vx = lerp(me.vx, MO.tx * 7.5, .3); me.vy = lerp(me.vy, MO.ty * 7.5, .3); tx = me.x + me.vx * dt; ty = me.y + me.vy * dt; }
    else if (st.tgt) { tx = st.tgt[0]; ty = st.tgt[1]; }
    mv(me, tx, ty, 14, dt, RM * .3, Y - RM);
    st.react -= dt;
    if (st.react <= 0) { st.react = Math.max(.03, .11 - st.lvl * .009) + Math.random() * .04; const R = RP + RM;
      if (p.y < .12 && !(p.vy > 2.2)) {
        let dx = -p.x * .7 + rnd(-.3, .3) * (1.1 - st.lvl / 9), dy = Y - p.y; const dd = Math.hypot(dx, dy); dx /= dd; dy /= dd;
        if (ai.y > p.y - R * .35) { ai.tx = p.x + (ai.x < p.x ? -1 : 1) * R * 1.25; ai.ty = p.y - R * 1.3; }
        else { const bx = p.x - dx * R * 1.05, by = p.y - dy * R * 1.05; if (Math.hypot(ai.x - bx, ai.y - by) < .1) { ai.tx = p.x + dx * .6; ai.ty = p.y + dy * .6; } else { ai.tx = bx; ai.ty = by; } }
      } else { const tt = p.vy < 0 ? cl((p.y + Y - .35) / Math.max(.3, -p.vy), 0, .6) : .15; ai.tx = cl(p.x + p.vx * tt * .7, -GW, GW) * .85; ai.ty = -Y + .32; } }
    mv(ai, ai.tx, ai.ty, 3.4 + st.lvl * .7, dt, -Y + RM, -RM * .3);
    st.trail.push([p.x, p.y]); if (st.trail.length > 10) st.trail.shift();
    if (st.pause > 0) { st.pause -= dt; return; }
    const n = 5, h = dt / n;
    for (let i = 0; i < n; i++) {
      p.x += p.vx * h; p.y += p.vy * h;
      if (p.x < -X + RP) { p.x = -X + RP; if (p.vx < 0) { if (p.vx < -.4) SFX.thud(Math.min(1, -p.vx / 4)); p.vx = -p.vx * .88; } }
      if (p.x > X - RP) { p.x = X - RP; if (p.vx > 0) { if (p.vx > .4) SFX.thud(Math.min(1, p.vx / 4)); p.vx = -p.vx * .88; } }
      for (const sg of [-1, 1]) if (sg * p.y > Y - RP) {
        if (Math.abs(p.x) < GW - RP * .3) { p.x = cl(p.x, -GW + RP, GW - RP); if (sg * p.y > Y + RP) { goal(sg < 0 ? 0 : 1); return; } }
        else { p.y = sg * (Y - RP); if (sg * p.vy > 0) { if (Math.abs(p.vy) > .4) SFX.thud(Math.min(1, Math.abs(p.vy) / 4)); p.vy = -p.vy * .88; } } }
      for (const m of [me, ai]) { const imp = hitM(p, m); if (imp > .25 && G.t - st.lastHit > .06) { st.lastHit = G.t; SFX.clack(Math.min(1, .3 + imp / 5)); if (m === me) buzz(10); } }
      p.x = cl(p.x, -X + RP, X - RP);
    }
    const fr = Math.exp(-.2 * dt); p.vx *= fr; p.vy *= fr; const sp = Math.hypot(p.vx, p.vy); if (sp > 7.5) { p.vx *= 7.5 / sp; p.vy *= 7.5 / sp; }
  };
  function table() { return off(c => {
    const bgr = c.createLinearGradient(0, 0, 0, G.H); bgr.addColorStop(0, '#0c1824'); bgr.addColorStop(1, '#04070b'); c.fillStyle = bgr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = S_(-X, -Y), [x1, y1] = S_(X, Y), rail = Math.max(9, s * .08);
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; rr(c, x0 - rail, y0 - rail, x1 - x0 + 2 * rail, y1 - y0 + 2 * rail, rail * 1.7); c.fillStyle = '#1b2129'; c.fill(); c.shadowBlur = 0;
    c.lineWidth = 2; c.strokeStyle = 'rgba(78,195,255,.6)'; c.stroke();
    rr(c, x0, y0, x1 - x0, y1 - y0, rail); const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#d9eef9'); gr.addColorStop(.5, '#f1f9ff'); gr.addColorStop(1, '#d9eef9'); c.fillStyle = gr; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(30,60,90,.16)'; const sp = .135 * s;
    for (let yy = y0 + sp / 2; yy < y1; yy += sp) for (let xx = x0 + sp / 2; xx < x1; xx += sp) { c.beginPath(); c.arc(xx, yy, 1.05, 0, TAU); c.fill(); }
    c.lineWidth = Math.max(2, s * .028); c.strokeStyle = 'rgba(220,40,60,.7)'; c.beginPath(); c.moveTo(x0, cy); c.lineTo(x1, cy); c.stroke();
    c.strokeStyle = 'rgba(30,120,220,.55)'; c.beginPath(); c.arc(cx, cy, .34 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, .05 * s, 0, TAU); c.fillStyle = 'rgba(30,120,220,.55)'; c.fill();
    [-1, 1].forEach(k => { c.beginPath(); c.arc(cx, cy + k * Y * s, .52 * s, k < 0 ? 0 : Math.PI, k < 0 ? Math.PI : TAU); c.stroke();
      [-1, 1].forEach(j => { c.beginPath(); c.arc(cx + j * .55 * s, cy + k * .95 * s, .2 * s, 0, TAU); c.strokeStyle = 'rgba(220,40,60,.28)'; c.stroke(); }); c.strokeStyle = 'rgba(30,120,220,.55)'; });
    c.restore();
    [-1, 1].forEach(k => { const yy = cy + k * Y * s; c.fillStyle = '#020304'; c.fillRect(cx - GW * s, k < 0 ? yy - rail - 1 : yy, 2 * GW * s, rail + 1);
      c.fillStyle = k < 0 ? '#33c6ff' : '#ff9a3c'; c.fillRect(cx - GW * s - 4, k < 0 ? yy - rail : yy + rail - 3, 4, 3); c.fillRect(cx + GW * s, k < 0 ? yy - rail : yy + rail - 3, 4, 3); });
    if (st && st.so) { /* shootout: a proper goal behind the far rail: red posts, a net, a goal line */
      const gx0 = cx - GW * s, gx1 = cx + GW * s, gy = cy - Y * s, d = .42 * s; c.fillStyle = 'rgba(10,14,20,.92)'; c.beginPath(); c.moveTo(gx0, gy - rail); c.lineTo(gx0 + d * .25, gy - rail - d); c.lineTo(gx1 - d * .25, gy - rail - d); c.lineTo(gx1, gy - rail); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let i = 1; i < 12; i++) { const u = i / 12; c.beginPath(); c.moveTo(lerp(gx0, gx1, u), gy - rail); c.lineTo(lerp(gx0 + d * .25, gx1 - d * .25, u), gy - rail - d); c.stroke(); }
      for (let j = 1; j < 4; j++) { const v = j / 4; c.beginPath(); c.moveTo(lerp(gx0, gx0 + d * .25, v), gy - rail - d * v); c.lineTo(lerp(gx1, gx1 - d * .25, v), gy - rail - d * v); c.stroke(); }
      c.fillStyle = '#e8283c'; c.fillRect(gx0 - 6, gy - rail - 4, 8, rail + 8); c.fillRect(gx1 - 2, gy - rail - 4, 8, rail + 8); c.fillRect(gx0 + d * .25 - 3, gy - rail - d - 3, gx1 - gx0 - d * .5 + 6, 5);
      c.strokeStyle = '#e8283c'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx0, gy + 1); c.lineTo(gx1, gy + 1); c.stroke(); c.fillStyle = 'rgba(232,40,60,.12)'; c.fillRect(gx0, gy, gx1 - gx0, .12 * s);
      txt(c, 'GOAL', cx, gy - rail - d - 12, { s: 13, w: 900, c: '#ff6b7a' }); }
  }); }
  function mallet(c, m, c1, c2, rm) { const [x, y] = S_(m.x, m.y), r = (rm || RM) * s;
    c.fillStyle = 'rgba(0,30,60,.22)'; c.beginPath(); c.ellipse(x + 3, y + 6, r, r * .92, 0, 0, TAU); c.fill();
    let gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, c1); gr.addColorStop(1, c2);
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke();
    c.beginPath(); c.arc(x, y, r * .62, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
    gr = c.createRadialGradient(x - r * .15, y - r * .2, 1, x, y, r * .4); gr.addColorStop(0, '#fff'); gr.addColorStop(1, c2); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * .38, 0, TAU); c.fill(); }
  const mDraw = c => { if (!st) return; if (!bg || !bg.width) bg = table(); c.drawImage(bg, 0, 0, G.W, G.H);
    const p = st.pk, n = st.trail.length;
    st.trail.forEach((t, i) => { const [x, y] = S_(t[0], t[1]); c.fillStyle = `rgba(30,50,70,${(i / n) * .1})`; c.beginPath(); c.arc(x, y, RP * s * (.4 + i / n * .6), 0, TAU); c.fill(); });
    const [px, py] = S_(p.x, p.y), r = RP * s; c.fillStyle = 'rgba(0,30,60,.25)'; c.beginPath(); c.ellipse(px + 2, py + 4, r, r * .9, 0, 0, TAU); c.fill();
    c.fillStyle = '#16191d'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.lineWidth = r * .22; c.strokeStyle = '#3b424b'; c.beginPath(); c.arc(px, py, r * .8, 0, TAU); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(px, py, r * .95, -2.5, -1.4); c.stroke();
    mallet(c, st.ai, '#5fd4ff', '#0a6c98'); mallet(c, st.me, '#ffb066', '#b3500a');
    scoreHud(c, ['YOU', st.sc[0], '#ffb35c'], ['CPU · LEVEL ' + st.lvl, st.sc[1], '#7fd8ff']); banner(c, st.ban); };
  /* ---- Shootout: ten shots at a goalie who reads the puck's path, walls and all ---- */
  const SO = () => [{ re: .45, sp: .8, err: .4 }, { re: .3, sp: 1.15, err: .26 }, { re: .24, sp: 1.3, err: .2 }][G.diff], RG = .1, GY = -Y + RG + .05;   /* the goalie's mallet is barely bigger than the puck */
  function soStart() { GW = .5; bg = null; st = { so: true, n: 0, goals: 0, log: [], pk: null, ai: { x: 0, y: GY, vx: 0, vy: 0 }, trail: [], ban: mkBanner('Ten shots', '#9fe3ff', { d: 1.1, z: 32 }), ph: 'aim', t: 0, aim: -Math.PI / 2 }; soNew(); }
  function soNew() { st.pk = { x: rnd(-.3, .3), y: .2, vx: 0, vy: 0 };   /* shoot from centre ice */ st.ph = 'aim'; st.t = 0; st.trail = []; st.saved = false; st.err = rnd(-1, 1) * SO().err; if (G.mode === 'motion') recenter(); }
  const soAim = () => G.mode === 'motion' ? -Math.PI / 2 + cl(MO.px, -1, 1) * .95 : st.aim;
  function soShoot(v, ang) { if (st.ph !== 'aim') return; st.pk.vx = Math.cos(ang) * v; st.pk.vy = Math.sin(ang) * v; st.ph = 'fly'; st.t = 0; st.react = SO().re; SFX.clack(1); buzz(12); }
  function fold(x) { const lo = -X + RP, hi = X - RP, w = hi - lo; let u = ((x - lo) % (2 * w) + 2 * w) % (2 * w); return lo + (u > w ? 2 * w - u : u); }
  function soEnd(res) { if (st.ph === 'done') return; st.ph = 'done'; st.t = 0; st.n++; st.log.push(res === 'goal');
    if (res === 'goal') { st.goals++; st.ban = mkBanner('GOAL!', '#ffb35c'); SFX.horn(); SFX.cheer(.8); buzz(30); } else st.ban = mkBanner(res === 'save' ? 'Saved!' : 'Missed', '#7fd8ff', { z: 36, d: 1 }); if (res !== 'goal') SFX.groan(); }
  function soStep(dt) { stepBanner(st, dt); const p = st.pk, ai = st.ai, d = SO(); st.t += dt;
    if (st.ph === 'done') { if (st.t > 1.2) { if (st.n >= 10) { if (!st.ended) { st.ended = true; G.end({ head: st.goals + ' goals from 10', sub: st.goals >= 8 ? 'The goalie wants a word.' : st.goals >= 5 ? 'Solid shooting.' : 'Try the side walls: bank shots beat goalies.', score: st.goals }); } } else soNew(); } return; }
    let tx = p.x * .35;
    if (st.ph === 'fly') { st.react -= dt; if (st.react <= 0 && p.vy < -.2) { const tt = (p.y - GY) / -p.vy; tx = fold(p.x + p.vx * tt) + st.err; } else if (st.react > 0) tx = ai.x; }
    mv(ai, cl(tx, -GW + RG * .6, GW - RG * .6), GY, d.sp, dt, GY, GY);
    if (st.ph !== 'fly') return; st.trail.push([p.x, p.y]); if (st.trail.length > 10) st.trail.shift();
    const n = 5, h = dt / n;
    for (let i = 0; i < n; i++) { p.x += p.vx * h; p.y += p.vy * h;
      if (p.x < -X + RP) { p.x = -X + RP; if (p.vx < 0) { SFX.thud(Math.min(1, -p.vx / 4)); p.vx = -p.vx * .9; } }
      if (p.x > X - RP) { p.x = X - RP; if (p.vx > 0) { SFX.thud(Math.min(1, p.vx / 4)); p.vx = -p.vx * .9; } }
      if (p.y < -Y + RP) { if (Math.abs(p.x) < GW - RP * .3) { p.x = cl(p.x, -GW + RP, GW - RP); if (p.y < -Y - RP) return soEnd('goal'); } else { p.y = -Y + RP; if (p.vy < 0) { SFX.thud(.6); p.vy = -p.vy * .85; } } }
      if (p.y > Y - RP) { p.y = Y - RP; p.vy = -Math.abs(p.vy) * .8; }
      const imp = hitM(p, ai, RG); if (imp) { st.saved = true; SFX.clack(Math.min(1, .4 + imp / 5)); } }
    const fr = Math.exp(-.25 * dt); p.vx *= fr; p.vy *= fr;
    if (st.t > 3.2 || (p.vy > 0 && p.y > .2) || Math.hypot(p.vx, p.vy) < .25) soEnd(st.saved ? 'save' : 'miss'); }
  g.down = p => { if (!st.so) return mDown(p); st.sw = p; if (st.ph === 'aim') { const [px, py] = S_(st.pk.x, st.pk.y); st.aim = Math.atan2(py - p.y, px - p.x) || st.aim; } };
  g.move = p => { if (!st.so) return mMove(p); };
  g.up = (p, sw) => { if (!st.so) return mUp(p); if (G.mode !== 'touch' || st.ph !== 'aim' || sw.dy > -25 || sw.vy > -150) return; const ang = Math.atan2(sw.vy, sw.vx); if (ang > -.2 || ang < -Math.PI + .2) return; soShoot(cl(5 * calib('ahs_t', Math.hypot(sw.vx, sw.vy) / G.H, 2.5), 2, 8.5), ang); };
  g.flick = pk => { if (st.so) return soShoot(cl(5 * calib('ahs_m', pk.m, 500), 2, 8.5), soAim());
    const p = st.pk, me = st.me; if (!p || !me) return; const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1; if (d > (RP + RM) * 2.6) return;   /* match: flick to smash the puck when it's at your mallet */
    const v = cl(7 * calib('ahm_m', pk.m, 500), 4, 13) + MO.px * 0; p.vx = dx / d * v + MO.px * 3; p.vy = dy / d * v; SFX.clack(1); buzz(18); };
  g.start = () => G.gm === 1 ? mStart() : soStart();
  g.step = dt => { if (!st) return; if (st.so) soStep(dt); else mStep(dt); };
  g.draw = c => { if (!st) return; if (!st.so) return mDraw(c); if (!bg || !bg.width) bg = table(); c.drawImage(bg, 0, 0, G.W, G.H); const p = st.pk, n = st.trail.length;
    st.trail.forEach((t, i) => { const [x, y] = S_(t[0], t[1]); c.fillStyle = `rgba(30,50,70,${(i / n) * .1})`; c.beginPath(); c.arc(x, y, RP * s * (.4 + i / n * .6), 0, TAU); c.fill(); });
    if (st.ph === 'aim' && G.mode === 'motion') { let x = p.x, y = p.y, a = soAim(), vx = Math.cos(a), vy = Math.sin(a); c.fillStyle = 'rgba(255,154,60,.7)';
      for (let i = 0; i < 46; i++) { x += vx * .06; y += vy * .06; if (x < -X + RP || x > X - RP) { vx = -vx; x = cl(x, -X + RP, X - RP); } if (y < -Y) break; if (i % 2 === 0) { const q = S_(x, y); c.globalAlpha = 1 - i / 50; c.beginPath(); c.arc(q[0], q[1], 3, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
    const [px, py] = S_(p.x, p.y), r = RP * s; c.fillStyle = 'rgba(0,30,60,.25)'; c.beginPath(); c.ellipse(px + 2, py + 4, r, r * .9, 0, 0, TAU); c.fill();
    c.fillStyle = '#16191d'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.lineWidth = r * .22; c.strokeStyle = '#3b424b'; c.beginPath(); c.arc(px, py, r * .8, 0, TAU); c.stroke();
    mallet(c, st.ai, '#5fd4ff', '#0a6c98', RG);
    if (st.ph === 'aim' && G.mode === 'touch') txt(c, 'Swipe the puck at the goal', G.W / 2, G.H - 34, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    for (let i = 0; i < 10; i++) { const v = st.log[i]; c.beginPath(); c.arc(G.W / 2 - 72 + i * 16, 104, 5, 0, TAU); c.fillStyle = v == null ? 'rgba(255,255,255,.18)' : v ? '#ffb35c' : '#5c6b7a'; c.fill(); }
    scoreHud(c, ['GOALS', st.goals, '#ffb35c'], ['SHOT', Math.min(10, st.n + 1) + ' / 10']); banner(c, st.ban); };
  g.test = { get st() { return st; }, goal, soShoot };
  return g;
})();

/* ======================= 2. Hoops ======================= */
const hoops = (() => {
  const RB = .12, RR = .23, HY = 3.05, GRAV = 9.8, Z0 = -.95, Y0 = 1.6, BACK = .39; let f = 500, f0 = 500, hor = 400, cxs = 200, bg = null, st = null;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const R = Math.PI / 180, SPOTS = [
    { n: 'Free throw', d: 4.19, a: 0, p: 2 }, { n: 'Left elbow', d: 4.8, a: -32, p: 2 }, { n: 'Right elbow', d: 4.8, a: 32, p: 2 }, { n: 'Left block', d: 2.3, a: -62, p: 2 }, { n: 'Right block', d: 2.3, a: 62, p: 2 },
    { n: 'Top of the key', d: 6.75, a: 0, p: 3 }, { n: 'Left wing', d: 6.75, a: -45, p: 3 }, { n: 'Right wing', d: 6.75, a: 45, p: 3 }, { n: 'Left corner', d: 6.75, a: -80, p: 3 }, { n: 'Right corner', d: 6.75, a: 80, p: 3 }];
  const g = { recentre: true, id: 'hoops', n: 'Hoops', hue: '#ff8a3d', ic: 'ghoop', line: 'Shoot from the free-throw line, the wings and the corners. Beat the clock.',
    tag: 'Shoot from ten real spots: free throws, elbows, the block, wings, the top of the key and both corner threes. Threes score three, swishes score extra, three in a row sets you on fire.',
    how: { touch: 'Flick the ball up towards the hoop: a faster flick throws further, an angled one aims. Tap the spot name at the bottom to move around the court.', motion: 'Hold the phone like a ball, point it at the hoop (turn or tilt it to aim), then flick it up and forward: a harder flick throws further. Tap the spot name at the bottom to move around the court.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  g.lay = () => { f0 = Math.min(G.W * 1.3, G.H * .74); hor = G.H * .5; cxs = G.W / 2; setZoom(); bg = null; };
  function setZoom() { if (!st) { f = f0; return; } f = f0 * Math.sqrt((st.sp.d + 1.25) / 4.75); }
  const DIF = () => [{ pf: .18, t: 60, move: 99 }, { pf: .3, t: 45, move: 14 }, { pf: .42, t: 40, move: 6 }][G.diff];
  /* the court is drawn around the hoop and turned so you always face it from your spot: angle 0 is straight on, ±80° the corners */
  function court() { const sp = st.sp, a = sp.a * R, hz = sp.d + .3; st.hz = hz; st.nx = Math.sin(a); st.nz = Math.cos(a); st.tx = Math.cos(a); st.tz = -Math.sin(a); }
  const C2V = (xc, zc) => [st.hx + xc * Math.cos(st.sp.a * R) + zc * Math.sin(st.sp.a * R), st.hz - xc * Math.sin(st.sp.a * R) + zc * Math.cos(st.sp.a * R)];
  function spot(i) { st.si = (i + SPOTS.length) % SPOTS.length; st.sp = SPOTS[st.si]; court(); setZoom(); bg = null; store.set('hoops_spot', st.si); }
  g.start = () => { const d = DIF(); st = { left: d.t, sc: 0, made: 0, shots: 0, streak: 0, balls: [], ready: { x: 0, y: 1.0, z: .3 }, readyIn: 0, hx: 0, net: 0, cd: 3, over: false, ban: null, sw: null }; spot(store.get('hoops_spot', 0) || 0); };
  function launch(r, lat) {
    const b = st.ready; if (!b || st.over || st.cd > 0) return; st.ready = null; st.readyIn = .32; st.shots++; st.shotSp = st.sp;
    const hx = st.hx, hz = st.hz, D = Math.hypot(hx - b.x, hz - b.z) + .05, h = HY - b.y, vOf = t => Math.sqrt(GRAV * D * D / (2 * Math.cos(t) ** 2 * (D * Math.tan(t) - h)));
    let th = 74 * R; for (let d = 50; d <= 74; d++) { const t = d * R; if (D * Math.tan(t) <= h) continue; const v0 = vOf(t), x = D - .05 - RR, tt = x / (v0 * Math.cos(t)); if (b.y + v0 * Math.sin(t) * tt - GRAV * tt * tt / 2 - HY > .2) { th = t; break; } }   /* the flattest arc that still clears the front of the rim */
    const v = vOf(th), pf = 1 + (Math.sqrt(cl(r, .2, 3)) - 1) * DIF().pf * [.45, .6, 1][G.diff];   /* Easy and Normal forgive a too-soft or too-hard flick */
    const ang = Math.atan2(hx - b.x, hz - b.z) + lat * (4.2 / Math.max(3.5, D)), vh = v * Math.cos(th) * pf;
    st.balls.push({ x: b.x, y: b.y, z: b.z, py: b.y, vx: vh * Math.sin(ang), vy: v * Math.sin(th) * pf, vz: vh * Math.cos(ang), t: 0, rim: false, board: false, scored: false, rot: 0, bounces: 0, sp: st.sp });
    SFX.whoosh(); buzz(8);
  }
  g.down = p => { if (p.y > G.H - 70) { spot(st.si + (p.x < G.W / 2 ? -1 : 1)); SFX.tick(.6); st.sw = null; return; } st.sw = p; };
  g.up = (p, sw) => { if (!st.sw || !st.ready || G.mode !== 'touch') return; const [bx, by, bs] = P3(st.ready.x, st.ready.y, st.ready.z);
    if (Math.hypot(st.sw.x - bx, st.sw.y - by) > bs * RB * 3.2 + 30 || sw.dy > -30 || sw.vy > -200) return; st.sw = null;
    launch(calib('hoops_t', -sw.vy / G.H, 2.6), Math.atan2(sw.vx, -sw.vy) * .4); };
  g.flick = pk => launch(calib('hoops_m', pk.m, 420), aimBefore(220) * .32 * [.3, .5, .85][G.diff]);   /* aim errors count less on Easy and Normal */
  function score(b) { b.scored = true; st.made++; st.streak++; let pts = b.sp.p; const sw = !b.rim && !b.board; if (sw) pts++; const fire = st.streak >= 3; if (fire) pts *= 2;
    st.sc += pts; st.net = 1; SFX.swish(); if (sw || b.sp.p === 3) SFX.cheer(.5); buzz(20);
    st.ban = mkBanner((b.sp.p === 3 ? 'THREE! ' : sw ? 'SWISH! ' : '') + '+' + pts, fire ? '#ff6b3d' : '#ffd166', { d: 1, z: 36, y: G.H * .3, sub: fire ? 'ON FIRE ×2' : st.streak === 2 ? 'One more for fire' : '' }); }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); st.net = Math.max(0, st.net - dt * 1.6);
    if (st.cd > 0) { const c0 = Math.ceil(st.cd); st.cd -= dt; if (Math.ceil(st.cd) !== c0) SFX.beep(st.cd <= 0 ? 1320 : 880); return; }
    if (!st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; st.over = true; SFX.buzzer(); } }
    if (st.over && !st.balls.length && !st.ended) { st.ended = true;
      G.end({ head: st.sc + ' points', sub: st.made + ' baskets from ' + st.shots + ' shots' + (st.shots ? ' (' + Math.round(st.made / st.shots * 100) + '%)' : ''), score: st.sc }); }
    if (!st.ready && !st.over) { st.readyIn -= dt; if (st.readyIn <= 0) st.ready = { x: 0, y: 1.0, z: .3 }; }
    const mv = DIF().move; if (st.sc >= mv) { st.hx = Math.sin(G.t * (.6 + st.sc * .006)) * Math.min(.85, (st.sc - mv + 2) * .03); }
    const hx = st.hx, hz = st.hz, n = 4, h = dt / n, bcx = hx + st.nx * BACK, bcz = hz + st.nz * BACK;
    st.balls = st.balls.filter(b => {
      for (let i = 0; i < n; i++) {
        b.py = b.y; b.vy -= GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.rot += h * 9;
        const dx = b.x - hx, dz = b.z - hz, dxz = Math.hypot(dx, dz) || 1e-6, qx = hx + dx / dxz * RR, qz = hz + dz / dxz * RR;
        const ex = b.x - qx, ey = b.y - HY, ez = b.z - qz, d = Math.hypot(ex, ey, ez), Rr = RB + .012;
        if (d < Rr) { const nx = ex / d, ny = ey / d, nz = ez / d; b.x = qx + nx * Rr; b.y = HY + ny * Rr; b.z = qz + nz * Rr; const vn = b.vx * nx + b.vy * ny + b.vz * nz;
          if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; b.vz -= 1.5 * vn * nz; b.vx *= .93; b.vz *= .93; if (-vn > .5) SFX.rim(Math.min(1, -vn / 3)); b.rim = true; } }
        const rx = b.x - bcx, rz = b.z - bcz, dn = rx * st.nx + rz * st.nz, dtn = rx * st.tx + rz * st.tz, vn = b.vx * st.nx + b.vz * st.nz;   // the backboard, turned with the court
        if (vn > 0 && dn > -RB && dn < .25 && Math.abs(dtn) < .9 + RB * .5 && b.y > 2.85 && b.y < 3.95) { b.x -= (dn + RB) * st.nx; b.z -= (dn + RB) * st.nz; b.vx -= 1.55 * vn * st.nx; b.vz -= 1.55 * vn * st.nz; b.board = true; SFX.board(); }
        if (!b.scored && b.py >= HY && b.y < HY && b.vy < 0 && Math.hypot(b.x - hx, b.z - hz) < RR - RB * .5) score(b);
        if (b.y < RB) { b.y = RB; if (b.vy < 0) { if (b.vy < -1) SFX.bounce(Math.min(1, -b.vy / 6)); b.vy = -b.vy * .55; b.vx *= .9; b.vz *= .9; b.bounces++; if (!b.scored && !b.missed) { b.missed = true; st.streak = 0; } } }
      }
      b.t += dt; return b.t < 3.6 && b.z < hz + 6 && b.z > -1.5;
    });
  };
  function arena() { return off(c => {
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#05070d'); gr.addColorStop(1, '#1a1f2e'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const fl = P3(0, 0, st.hz + 6)[1];
    for (let i = 0; i < 260; i++) { const x = Math.random() * G.W, y = fl - 8 - Math.random() * (fl * .55); c.fillStyle = `hsla(${rnd(0, 360)},40%,${rnd(30, 70)}%,${rnd(.15, .45)})`; c.beginPath(); c.arc(x, y, rnd(1.5, 3.5), 0, TAU); c.fill(); }
    [.18, .5, .82].forEach(x => { const g2 = c.createRadialGradient(G.W * x, 30, 2, G.W * x, 30, 90); g2.addColorStop(0, 'rgba(255,240,210,.35)'); g2.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g2; c.fillRect(0, 0, G.W, 160); });
    gr = c.createLinearGradient(0, fl, 0, G.H); gr.addColorStop(0, '#7a4a22'); gr.addColorStop(1, '#c98b4c'); c.fillStyle = gr; c.fillRect(0, fl, G.W, G.H - fl);
    const L = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([xc, zc], i) => { const [x, z] = C2V(xc, zc), p = P3(x, 0, Math.max(Z0 + .1, z)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); };
    c.globalAlpha = .9; const kp = [[-2.45, 1.575], [-2.45, -4.225], [2.45, -4.225], [2.45, 1.575]]; c.fillStyle = 'rgba(160,40,20,.35)'; c.beginPath(); kp.forEach(([xc, zc], i) => { const [x, z] = C2V(xc, zc), p = P3(x, 0, Math.max(Z0 + .1, z)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.fill();
    L(kp, 'rgba(255,255,255,.75)', 2); const arc = [], ft = []; for (let t = -1.35; t <= 1.351; t += .05) arc.push([Math.sin(t) * 6.75, -Math.cos(t) * 6.75]); L([[-6.6, 1.575], [-6.6, -1.41], ...arc.filter(([x]) => Math.abs(x) < 6.6), [6.6, -1.41], [6.6, 1.575]], 'rgba(255,255,255,.75)', 2);
    for (let t = 0; t <= Math.PI + .01; t += .1) ft.push([Math.cos(t) * 1.8, -4.225 - Math.sin(t) * 1.8]); L(ft, 'rgba(255,255,255,.75)', 2); L([[-8, 1.575], [8, 1.575]], 'rgba(255,255,255,.85)', 2.5); c.globalAlpha = 1;
  }); }
  function ball(c, b) { const [x, y, s] = P3(b.x, b.y, b.z), r = Math.max(2, s * RB), sh = P3(b.x, 0, b.z);
    c.fillStyle = `rgba(0,0,0,${.3 * cl(1 - b.y / 4, .2, 1)})`; c.beginPath(); c.ellipse(sh[0], sh[1], r * 1.05, r * .35, 0, 0, TAU); c.fill();
    const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#ffb070'); gr.addColorStop(.6, '#e8661c'); gr.addColorStop(1, '#8a3208');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.strokeStyle = 'rgba(30,10,0,.75)'; c.lineWidth = Math.max(1, r * .07);
    const ro = b.rot || 0; c.beginPath(); c.moveTo(x - r, y + Math.sin(ro) * r * .2); c.quadraticCurveTo(x, y + Math.sin(ro) * r * .6, x + r, y + Math.sin(ro) * r * .2); c.stroke();
    c.beginPath(); c.ellipse(x, y, Math.abs(Math.cos(ro)) * r * .55 + 1, r, 0, 0, TAU); c.stroke(); c.restore(); }
  function rim(c, front) { const hx = st.hx, hz = st.hz; c.strokeStyle = '#ff5a1f'; c.lineCap = 'round';
    for (let i = 0; i < 32; i++) { const a0 = i / 32 * TAU, a1 = (i + 1) / 32 * TAU; if ((Math.sin(a0 + .1) < 0) !== front) continue;
      const p0 = P3(hx + RR * Math.cos(a0), HY, hz + RR * Math.sin(a0)), p1 = P3(hx + RR * Math.cos(a1), HY, hz + RR * Math.sin(a1)); c.lineWidth = Math.max(2, p0[2] * .022); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); } }
  function net(c) { const hx = st.hx, hz = st.hz, sway = Math.sin(G.t * 30) * st.net * .03; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1;
    const bot = a => P3(hx + .14 * Math.cos(a) + sway, HY - .42 + st.net * .06, hz + .14 * Math.sin(a));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p0 = P3(hx + RR * Math.cos(a), HY, hz + RR * Math.sin(a)), p1 = bot(a + .5), p2 = bot(a - .5);
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.moveTo(p0[0], p0[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
    c.beginPath(); for (let i = 0; i <= 24; i++) { const p = bot(i / 24 * TAU); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
  function board(c) { const bcx = st.hx + st.nx * BACK, bcz = st.hz + st.nz * BACK, Q = (u, y) => P3(bcx + st.tx * u, y, bcz + st.tz * u), poly = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    const pl = P3(bcx + st.nx * .9, 0, bcz + st.nz * .9), pt = P3(bcx + st.nx * .9, 2.9, bcz + st.nz * .9); c.fillStyle = '#2b2f36'; c.fillRect(pt[0] - 5, pt[1], 10, pl[1] - pt[1]);
    poly([Q(-.9, 3.95), Q(.9, 3.95), Q(.9, 2.85), Q(-.9, 2.85)]); c.fillStyle = 'rgba(220,235,255,.16)'; c.fill(); c.strokeStyle = '#f4f6fa'; c.lineWidth = 3; c.stroke();
    poly([Q(-.3, 3.5), Q(.3, 3.5), Q(.3, 3.07), Q(-.3, 3.07)]); c.strokeStyle = '#ff5a1f'; c.lineWidth = 2.5; c.stroke();
    const br = P3(bcx, HY, bcz), br2 = P3(st.hx + st.nx * RR, HY, st.hz + st.nz * RR); c.strokeStyle = '#c94a18'; c.lineWidth = 3; c.beginPath(); c.moveTo(br[0], br[1]); c.lineTo(br2[0], br2[1]); c.stroke(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = arena(); c.drawImage(bg, 0, 0, G.W, G.H); const hz = st.hz;
    const sorted = st.balls.slice().sort((p, q) => q.z - p.z), behind = st.nz * 1 > .3;
    sorted.filter(b => b.z > hz + .3).forEach(b => ball(c, b)); board(c); sorted.filter(b => b.z > hz && b.z <= hz + .3).forEach(b => ball(c, b));
    rim(c, false); net(c); rim(c, true); sorted.filter(b => b.z <= hz).forEach(b => ball(c, b));
    if (st.ready) { ball(c, st.ready);
      if (G.mode === 'motion' && !st.over) { const r = st.ready, ang = Math.atan2(st.hx - r.x, hz - r.z) + MO.px * .32 * (4.2 / Math.max(3.5, hz)); c.fillStyle = 'rgba(255,255,255,.55)';
        for (let i = 1; i < 9; i++) { const d = i * .3, p = P3(r.x + Math.sin(ang) * d, r.y + d * 1.1 - d * d * .14, r.z + Math.cos(ang) * d); c.globalAlpha = 1 - i / 9; c.beginPath(); c.arc(p[0], p[1], 3, 0, TAU); c.fill(); } c.globalAlpha = 1; } }
    c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, G.W / 2 - 120, G.H - 56, 240, 38, 19); c.fill(); txt(c, '‹', G.W / 2 - 104, G.H - 37, { s: 22, w: 800, c: 'rgba(255,255,255,.7)' }); txt(c, '›', G.W / 2 + 104, G.H - 37, { s: 22, w: 800, c: 'rgba(255,255,255,.7)' });
    txt(c, st.sp.n + ' · ' + st.sp.p + ' pts', G.W / 2, G.H - 37, { s: 14, w: 800, c: st.sp.p === 3 ? '#ffd166' : '#fff' });
    scoreHud(c, ['POINTS', st.sc, '#ffd166'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    if (st.streak >= 3) txt(c, '🔥 ON FIRE', G.W / 2, 74, { s: 15, c: '#ff8a3d', w: 800 });
    if (st.cd > 0) txt(c, String(Math.ceil(st.cd)), G.W / 2, G.H * .4, { s: 72, w: 900, sh: 1 });
    banner(c, st.ban); };
  g.test = { get st() { return st; }, launch, spot, P3 };
  return g;
})();

/* ======================= 3. Home Run Derby ======================= */
const derby = (() => {
  const PZ = 17, Z0 = -1.1, Y0 = 1.3, CX = -.35, KD = .0059, KL = .0018; let f = 600, hor = 400, cxs = 200, bg = null, bgF = null, st = null;   /* your eyes: in the batter's box, beside the plate */
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * (x - CX) / d, hor - f * (y - Y0) / d, f / d]; };
  const CY = 40, CZ = -66, PH = Math.atan2(40, 66 + 100); let fo = 400;   // the overhead camera for the flight of the ball
  const PO = (x, y, z) => { const Yc = y - CY, Zc = z - CZ, zc = Zc * Math.cos(PH) - Yc * Math.sin(PH), yc = Yc * Math.cos(PH) + Zc * Math.sin(PH); return [G.W / 2 + fo * x / zc, G.H * .55 - fo * yc / zc, fo / zc]; };
  const PITCHES = [{ n: 'Fastball', mph: [88, 97], ax: [-.6, .6], ay: [1, 3] }, { n: 'Changeup', mph: [79, 85], ax: [-1.8, -.6], ay: [-2.5, -1] },
    { n: 'Curveball', mph: [73, 80], ax: [1.5, 3.5], ay: [-8, -5.5] }, { n: 'Slider', mph: [82, 88], ax: [3, 5.5], ay: [-3.5, -2] }];
  const fence = sp => 400 - 72 * Math.pow(Math.min(1, Math.abs(sp) / 45), 1.6);
  const g = { flickMin: 150, id: 'derby', n: 'Baseball', hue: '#6fcf6f', ic: 'gball', line: 'Swing for the fences, or play three innings and get on base.',
    modes: [{ n: 'Home Run Derby', tag: 'Fastballs, changeups, curves and sliders. Any swing that isn’t a home run is an out, and so is a called strike. Ten outs.', best: { fmt: b => 'Best: ' + b + ' home runs', better: (a, b) => a > b } },
      { n: 'Ballgame', tag: 'Three innings, three outs each. Real counts: four balls is a walk, three strikes and you’re out. Ground balls and line drives find holes, fly balls clear the fence; runners move up on every hit. Score as many runs as you can.', best: { fmt: b => 'Best: ' + b + ' runs in 3 innings', better: (a, b) => a > b } }],
    tag: '',
    how: { touch: 'Tap the moment the ball reaches the plate, on the ball itself. Tap under it to lift it, over it to drive it low.', motion: 'Hold the phone like a bat handle and swing it, forwards or back, when the ball arrives (the ring around the strike zone turns green when it’s time). Swing harder to hit it further. Pull the phone back towards you as you swing to lift it in the air; tip it forward to hit it on the ground. Swing early to pull it, late to go the other way.' } };
  g.lay = () => { f = Math.min(G.W * 1.25, G.H * .7); hor = G.H * .4; cxs = G.W * .3; fo = G.W * 1.15; bg = null; bgF = null; };
  g.start = () => { st = { game: G.gm === 1, inn: 1, runs: 0, bases: [0, 0, 0], balls: 0, strikes: 0, outs: 0, hr: 0, long: 0, ph: 'wait', t: 1.2, p: null, sw: null, swA: 0, ts: [.4, .48, .62][G.diff], ban: null, fl: null, last: '', pitches: 0, log: [] }; };
  function newPitch() { const k = PITCHES[(Math.random() * (st.pitches < 3 ? 2 : 4)) | 0], mph = rnd(...k.mph), V = mph * .447, strike = Math.random() < .74;
    const tx = strike ? rnd(-.19, .19) : rnd(.27, .45) * (Math.random() < .5 ? -1 : 1), ty = strike ? rnd(.55, 1.05) : (Math.random() < .5 ? rnd(.2, .42) : rnd(1.15, 1.35));
    const ax = rnd(...k.ax), ay = rnd(...k.ay), x0 = -.35, y0 = 1.78, T = PZ / V;
    return { k, mph, x: x0, y: y0, z: PZ, vx: (tx - x0) / T - .5 * ax * T, vy: (ty - y0) / T - .5 * (ay - 9.8) * T, vz: -V, ax, ay, T, t: 0, tx, ty, strike: Math.abs(tx) < .25 && ty > .48 && ty < 1.12 }; }
  function swing(how, tapY, pk) {
    if (st.sw || (st.ph !== 'pitch' && !(st.ph === 'windup' && st.t < .3))) return; st.sw = { t: st.ph === 'pitch' ? st.p.t : -1, a: 0 }; SFX.whoosh(); buzz(8);
    if (st.ph !== 'pitch') return result('whiff', 'Way too early');
    const p = st.p, tc = p.t + .15 * st.ts, e = tc - p.T, W = [.14, .105, .075][G.diff], reach = Math.abs(p.tx) < .6 && p.ty > .22 && p.ty < 1.4;
    let dy = 0; if (how === 'touch') { const ps = P3(p.tx, p.ty, 0); dy = (tapY - ps[1]) / (f * .55 / -Z0); }
    if (Math.abs(e) > W || !reach || Math.abs(dy) > .8) { st.pend = { kind: 'whiff', at: p.T, msg: !reach ? 'Couldn’t reach it' : Math.abs(dy) > .8 ? (dy > 0 ? 'Swung under it' : 'Swung over it') : e < 0 ? 'Too early' : 'Too late' }; return; }
    const q = 1 - Math.abs(e) / W, qv = 1 - Math.min(1, Math.abs(dy) / .8), pw = pk ? cl((calib('derby_m', pk.m, 520) - .55) / .7, 0, 1) : 1, Q = how === 'touch' ? q * .65 + qv * .35 : q * .62 + pw * .38;   /* motion: timing plus how hard you swing */
    const la = how === 'touch' ? 24 + dy * 48 + rnd(-5, 5) : 18 + cl((st.tyh && st.tyh.length > 16 ? st.tyh[st.tyh.length - 16] : MO.ty) * 1.3, -1, 1) * 24 + rnd(-5, 5) + (1 - q) * rnd(-10, 10),   /* pull the phone back to lift it, tip it forward for a grounder */ ev = 60 + 53 * Math.pow(Q, .85) + (p.mph - 85) * .25 + rnd(-2.5, 2.5), sp = e / W * 50 + rnd(-4, 4);
    st.pend = { kind: 'hit', at: Math.max(p.t, tc), la, ev, sp };
  }
  g.down = p => { if (G.mode === 'touch') swing('touch', p.y); };
  g.flick = pk => swing('motion', 0, pk);
  function fly(ev, la, sp) {   // the ball's flight with air drag and backspin lift; returns its path and where it lands
    const v = ev * .447, r = Math.PI / 180; let vx = v * Math.cos(la * r) * Math.sin(sp * r), vy = v * Math.sin(la * r), vz = v * Math.cos(la * r) * Math.cos(sp * r), x = 0, y = .9, z = 0, t = 0;
    const pts = [], fd = fence(sp) / 3.281; let atWall = null;
    while (y > 0 && t < 12) { const s = Math.hypot(vx, vy, vz), hs = Math.hypot(vx, vz) || 1e-6;
      vx += (-KD * s * vx - KL * s * vy * vx / hs) * .01; vz += (-KD * s * vz - KL * s * vy * vz / hs) * .01; vy += (-9.8 - KD * s * vy + KL * s * hs) * .01;
      x += vx * .01; y += vy * .01; z += vz * .01; t += .01; if (Math.round(t * 100) % 4 === 0) pts.push([x, Math.max(0, y), z]);
      if (atWall == null && Math.hypot(x, z) >= fd) atWall = y; }
    return { pts, dist: Math.round(Math.hypot(x, z) * 3.281), atWall, t }; }
  function adv(n, batter) { let r = 0; const b = st.bases; if (n === 0) { /* walk: forced runners only */ if (b[0]) { if (b[1]) { if (b[2]) r++; b[2] = 1; } b[1] = 1; } b[0] = 1; return r; }
    for (let i = 2; i >= 0; i--) if (b[i]) { b[i] = 0; if (i + n >= 3) r++; else b[i + n] = 1; } if (batter) { if (n >= 4) r++; else b[n - 1] = 1; } return r; }
  function gameResult(kind, msg, h) {   /* the Ballgame: counts, base hits and runs */
    st.ph = 'result'; st.t = 1.6; let big = '', col = '#fff', sub = '', runs = 0, outNow = false, done = false;
    if (kind === 'ball') { st.balls++; if (st.balls >= 4) { runs = adv(0); big = 'Walk'; col = '#9fd3ff'; done = true; } else { big = 'Ball ' + st.balls; col = '#9fd3ff'; } }
    else if (kind === 'take' || kind === 'whiff') { st.strikes++; SFX.glove(); if (st.strikes >= 3) { big = kind === 'take' ? 'Strike three, looking' : 'Strike three'; col = '#ffb3b3'; outNow = true; done = true; } else { big = 'Strike ' + st.strikes; col = '#ffb3b3'; sub = msg || ''; } }
    else { const fl = fly(h.ev, h.la, h.sp), foul = Math.abs(h.sp) > 45, fd = fence(h.sp), hr = !foul && h.la > 12 && fl.dist > fd && fl.atWall != null && fl.atWall > 2.6;
      st.fl = { ...fl, hr, foul, t: 0, dur: Math.min(3.2, fl.t / 1.7) + .4, h }; st.ph = 'flight'; SFX.crack(Math.min(1, h.ev / 105)); buzz(25);
      let bases = 0, what = '';
      if (foul) { if (st.strikes < 2) st.strikes++; what = 'Foul ball'; }
      else if (hr) { bases = 4; what = 'HOME RUN!'; st.hr++; st.long = Math.max(st.long, fl.dist); }
      else if (h.la < 10) { const p = h.ev > 95 ? .45 : h.ev > 82 ? .28 : .1; if (Math.random() < p) { bases = 1; what = 'Ground ball single'; } else what = 'Ground out'; }
      else if (h.la < 26) { if (fl.dist > fd * .82) { bases = Math.random() < .2 ? 3 : 2; what = bases === 3 ? 'Triple in the gap!' : 'Double off the wall'; } else if (Math.random() < .56) { bases = fl.dist > 230 ? (Math.random() < .35 ? 2 : 1) : 1; what = bases === 2 ? 'Line drive double' : 'Line drive single'; } else what = 'Lined out'; }
      else if (h.la < 50) { if (fl.dist > fd * .9) { bases = Math.random() < .6 ? 2 : 1; what = bases === 2 ? 'Off the wall, a double' : 'Single off the wall'; } else if (fl.dist < 190 && Math.random() < .2) { bases = 1; what = 'Bloop single'; } else what = 'Fly out'; }
      else what = 'Pop-up, caught';
      if (bases) { runs = adv(bases, true); done = true; } else if (!foul) { outNow = true; done = true; }
      big = what; sub = fl.dist + ' ft · ' + Math.round(h.ev) + ' mph · ' + Math.round(h.la) + '°'; col = hr ? '#ffd166' : bases ? '#7dffb0' : foul ? '#fff' : '#ffb3b3'; }
    if (outNow) st.outs++;
    if (runs) { st.runs += runs; sub = (runs === 1 ? '1 run scores' : runs + ' runs score') + (sub ? ' · ' + sub : ''); SFX.cheer(.7 + runs * .1); }
    if (done) { st.balls = 0; st.strikes = 0; }
    if (st.outs >= 3) { st.outs = 0; st.bases = [0, 0, 0]; st.inn++; sub = (sub ? sub + ' · ' : '') + (st.inn > 3 ? 'Game over' : 'Inning ' + st.inn); }
    st.res = { big, msg: sub, col, out: outNow }; st.log.push(kind); }
  function result(kind, msg, h) { if (st.game) return gameResult(kind, msg, h);
    st.ph = 'result'; st.t = 1.5; let out = true, big = msg, col = '#fff';
    if (kind === 'ball') { out = false; big = 'Ball'; col = '#9fd3ff'; }
    if (kind === 'take') { big = 'Strike'; msg = 'Called strike · out'; col = '#ffb3b3'; SFX.glove(); }
    if (kind === 'whiff') { big = 'Strike'; msg = (msg || 'Swing and a miss') + ' · out'; col = '#ffb3b3'; SFX.glove(); }
    if (kind === 'hit') { const fl = fly(h.ev, h.la, h.sp), foul = Math.abs(h.sp) > 45, hr = !foul && h.la > 12 && fl.dist > fence(h.sp) && fl.atWall != null && fl.atWall > 2.6;
      st.fl = { ...fl, hr, foul, t: 0, dur: Math.min(3.2, fl.t / 1.7) + .4, h }; st.ph = 'flight'; SFX.crack(Math.min(1, h.ev / 105)); buzz(25);
      big = hr ? 'HOME RUN!' : foul ? 'Foul ball' : h.la < 8 ? 'Ground ball' : h.la > 55 ? 'Pop-up' : fl.dist > fence(h.sp) * .88 ? 'Warning track' : h.la < 20 ? 'Line drive' : 'Fly ball';
      msg = fl.dist + ' ft · ' + Math.round(h.ev) + ' mph · ' + Math.round(h.la) + '°'; col = hr ? '#ffd166' : '#fff'; out = !hr;
      if (hr) { st.hr++; st.long = Math.max(st.long, fl.dist); } }
    if (out) st.outs++;
    st.res = { big, msg, col, out }; st.log.push(kind);
  }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); if (st.sw) st.sw.a = Math.min(1, st.sw.a + dt / .16);
    st.tyh = st.tyh || []; st.tyh.push(MO.ty); if (st.tyh.length > 40) st.tyh.shift();   /* how the bat was tipped just before the swing (the swing itself tips it) */
    if (st.ph === 'wait') { st.t -= dt; if (st.t <= 0) { if (st.game && st.inn > 3) { if (!st.ended) { st.ended = true; G.end({ head: st.runs + ' run' + (st.runs === 1 ? '' : 's') + ' in 3 innings', sub: st.hr ? st.hr + ' home run' + (st.hr === 1 ? '' : 's') + '. Longest: ' + st.long + ' ft.' : 'Pull back to lift it, tip forward for grounders that find holes.', score: st.runs }); } return; }
      if (!st.game && st.outs >= 10) { if (!st.ended) { st.ended = true; G.end({ head: st.hr + ' home run' + (st.hr === 1 ? '' : 's'), sub: st.hr ? 'Longest: ' + st.long + ' ft' : 'The fences are waiting.', score: st.hr }); } return; }
      st.ph = 'windup'; st.t = 1.15; st.sw = null; st.pend = null; st.res = null; } return; }
    if (st.ph === 'windup') { st.t -= dt; if (st.t <= 0) { st.p = newPitch(); st.pitches++; st.ph = 'pitch'; } return; }
    if (st.ph === 'pitch') { const p = st.p, h = dt * st.ts;
      p.t += h; p.vx += p.ax * h; p.vy += (p.ay - 9.8) * h; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
      if (st.pend && p.t >= st.pend.at) { const pd = st.pend; st.pend = null; return pd.kind === 'hit' ? result('hit', '', pd) : result('whiff', pd.msg); }
      if (p.z < -1.2 && !st.pend) { if (st.sw) return result('whiff'); return p.strike ? result('take') : result('ball'); } return; }
    if (st.ph === 'flight') { const fl = st.fl; fl.t += dt; if (fl.t >= fl.dur) { st.ph = 'result'; st.t = 1.6;
        if (st.game) { st.ban = mkBanner(st.res.big, st.res.col, { sub: st.res.msg, z: fl.hr ? 44 : 34, d: 1.8 }); if (fl.hr) { SFX.cheer(1.1); buzz(40); } }
        else if (fl.hr) { st.ban = mkBanner('HOME RUN!', '#ffd166', { sub: st.res.msg, d: 1.6 }); SFX.cheer(1.1); buzz(40); } else st.ban = mkBanner(st.res.big, '#fff', { sub: st.res.msg + ' · out', z: 36, d: 1.6 }); } return; }
    if (st.ph === 'result') { if (!st.fl && !st.ban && st.res) st.ban = mkBanner(st.res.big, st.res.col, { sub: st.res.msg, z: 38, d: 1.3 }); st.t -= dt; if (st.t <= 0) { st.ph = 'wait'; st.t = .5; st.fl = null; st.p = null; } }
  };
  function park() { return off(c => {
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#040814'); gr.addColorStop(1, '#16233c'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const wall = P3(0, 3, 120)[1], gl = P3(0, 0, 120)[1];
    for (let i = 0; i < 380; i++) { const x = Math.random() * G.W, y = wall - Math.random() * (wall * .45); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 75)}%,${rnd(.2, .5)})`; c.fillRect(x, y, 2, 2); }
    [.12, .88].forEach(x => { const t0 = 140; c.fillStyle = '#2a3140'; c.fillRect(G.W * x - 2, t0, 4, Math.max(0, wall - t0)); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff8e0'; c.fillRect(G.W * x - 14 + (i % 3) * 10, t0 - 6 + (i / 3 | 0) * 8, 7, 5); }
      const g2 = c.createRadialGradient(G.W * x, 22, 2, G.W * x, 22, 120); g2.addColorStop(0, 'rgba(255,248,220,.35)'); g2.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g2; c.fillRect(0, 0, G.W, 200); });
    c.fillStyle = '#123b24'; c.fillRect(0, wall, G.W, gl - wall); c.fillStyle = '#ffd166'; c.fillRect(0, wall, G.W, 1.5);
    gr = c.createLinearGradient(0, gl, 0, G.H); gr.addColorStop(0, '#1f6b35'); gr.addColorStop(1, '#2f8f48'); c.fillStyle = gr; c.fillRect(0, gl, G.W, G.H - gl);
    for (let z = 8; z < 120; z *= 1.35) { const a = P3(0, 0, z)[1], b = P3(0, 0, z * 1.17)[1]; c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(0, b, G.W, a - b); }
    const dirt = (z0, z1, w) => { c.fillStyle = '#9b6b43'; c.beginPath(); const p = [P3(-w, 0, z0), P3(w, 0, z0), P3(w * 1.5, 0, z1), P3(-w * 1.5, 0, z1)]; c.moveTo(p[0][0], p[0][1]); p.forEach(q => c.lineTo(q[0], q[1])); c.fill(); };
    dirt(16.5, 20.5, 1.6); const m = P3(0, .25, 18.4); c.fillStyle = '#a87650'; c.beginPath(); c.ellipse(m[0], m[1], m[2] * 2.7, m[2] * .55, 0, 0, TAU); c.fill();
    c.fillStyle = '#9b6b43'; c.beginPath(); const h1 = P3(-1.8, 0, -1), h2 = P3(1.8, 0, -1), h3 = P3(1.2, 0, 1.4), h4 = P3(-1.2, 0, 1.4); c.moveTo(h1[0], h1[1]); [h2, h3, h4].forEach(q => c.lineTo(q[0], q[1])); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; [[-1.1, -.6], [.3, .9]].forEach(([x0, x1]) => { const a = P3(x0, 0, -.9), b = P3(x1, 0, -.9), d = P3(x1, 0, .9), e = P3(x0, 0, .9); c.beginPath(); c.moveTo(a[0], a[1]); [b, d, e, a].forEach(q => c.lineTo(q[0], q[1])); c.stroke(); });
    c.fillStyle = '#f5f5f0'; c.beginPath(); [[-.216, 0], [.216, 0], [.216, -.216], [0, -.43], [-.216, -.216]].forEach(([x, z], i) => { const q = P3(x, 0, z + .2); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.fill();
  }); }
  function pitcher(c, k) {   // k: 0 standing → 1 release
    const base = P3(0, 0, 18.4), s = base[2], X = base[0], Y = base[1], u = s * .95;
    const lean = Math.sin(Math.min(1, k) * Math.PI) * .25, arm = k < .6 ? -2.4 + k * 1.2 : -1.7 + (k - .6) * 7.5;
    c.strokeStyle = '#e9edf2'; c.lineCap = 'round'; c.lineWidth = Math.max(2, u * .16);
    const hip = [X, Y - u * .95], sh = [X + lean * u, Y - u * 1.55];
    c.beginPath(); c.moveTo(X - u * .2, Y); c.lineTo(hip[0], hip[1]); c.lineTo(X + u * .22 + (k > .4 ? u * .25 : 0), Y - (k > .2 && k < .6 ? u * .5 : 0)); c.stroke();
    c.lineWidth = Math.max(3, u * .3); c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.stroke();
    c.lineWidth = Math.max(2, u * .12); c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(sh[0] + Math.cos(arm) * u * .7, sh[1] + Math.sin(arm) * u * .7); c.stroke();
    c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(sh[0] + u * .35, sh[1] + u * .3); c.stroke();
    c.fillStyle = '#e9edf2'; c.beginPath(); c.arc(sh[0] + lean * u * .3, sh[1] - u * .3, u * .2, 0, TAU); c.fill(); c.fillStyle = '#1d3a8a'; c.fillRect(sh[0] - u * .22, sh[1] - u * .48, u * .44, u * .12); }
  function fieldView() { return off(c => {
    const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#040814'); gr.addColorStop(1, '#0e1a2c'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const arc = (dist, y) => { const out = []; for (let a = -45; a <= 45; a += 3) { const d = dist(a) / 3.281, r = a * Math.PI / 180; out.push(PO(d * Math.sin(r), y, d * Math.cos(r))); } return out; };
    const st_ = arc(a => fence(a) + 60, 18); c.fillStyle = '#1b2333'; c.beginPath(); const w = arc(fence, 3); c.moveTo(w[0][0], w[0][1]); st_.forEach(p => c.lineTo(p[0], p[1])); w.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.fill();
    for (let i = 0; i < 500; i++) { const a = rnd(-45, 45), d = (fence(a) + rnd(8, 58)) / 3.281, r = a * Math.PI / 180, p = PO(d * Math.sin(r), 3 + (d - fence(a) / 3.281) * .25, d * Math.cos(r)); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 70)}%,.5)`; c.fillRect(p[0], p[1], 1.6, 1.6); }
    const gF = arc(fence, 0); c.fillStyle = '#257a3d'; c.beginPath(); const hp = PO(0, 0, 0); c.moveTo(hp[0], hp[1]); gF.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    c.fillStyle = '#9b6b43'; c.beginPath(); c.moveTo(hp[0], hp[1]); arc(() => 95 * 1.0 + 60, 0).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    c.fillStyle = '#257a3d'; c.beginPath(); [[0, 0], [19.4, 19.4], [0, 38.8], [-19.4, 19.4]].map(([x, z]) => PO(x * .78, 0, z * .78 + 4.3)).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    c.fillStyle = '#fff'; [[19.4, 19.4], [0, 38.8], [-19.4, 19.4], [0, 0]].forEach(([x, z]) => { const p = PO(x, 0, z); c.fillRect(p[0] - 2, p[1] - 1.5, 4, 3); });
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; [-1, 1].forEach(k => { const e = PO(k * fence(45) / 3.281 * Math.sin(Math.PI / 4), 0, fence(45) / 3.281 * Math.cos(Math.PI / 4)); c.beginPath(); c.moveTo(hp[0], hp[1]); c.lineTo(e[0], e[1]); c.stroke(); });
    c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); w.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    [[-45, '330'], [-22, '375'], [0, '400'], [22, '375'], [45, '330']].forEach(([a, s]) => { const d = fence(a) / 3.281, r = a * Math.PI / 180, p = PO(d * Math.sin(r), 4.5, d * Math.cos(r)); txt(c, s, p[0], p[1], { s: 10, c: '#ffd166', w: 700 }); });
  }); }
  g.draw = c => { if (!st) return;
    if (st.fl && st.ph === 'flight' || (st.fl && st.ph === 'result')) { if (!bgF || !bgF.width) bgF = fieldView(); c.drawImage(bgF, 0, 0, G.W, G.H); const fl = st.fl, k = cl((fl.t - .15) / (fl.dur - .4), 0, 1), n = Math.max(1, Math.floor(k * fl.pts.length));
      c.strokeStyle = fl.hr ? 'rgba(255,209,102,.8)' : 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < n; i++) { const p = PO(...fl.pts[i]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      const q = fl.pts[n - 1], p = PO(...q), sh = PO(q[0], 0, q[2]); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(sh[0], sh[1], 4, 1.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 3.5, 0, TAU); c.fill();
      if (k >= 1) txt(c, fl.dist + ' ft', p[0], p[1] - 16, { s: 15, w: 800, c: fl.hr ? '#ffd166' : '#fff', sh: 1 });
    } else {
      if (!bg || !bg.width) bg = park(); c.drawImage(bg, 0, 0, G.W, G.H);
      const z1 = P3(-.216, 1.07, 0), z2 = P3(.216, .5, 0); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.strokeRect(z1[0], z1[1], z2[0] - z1[0], z2[1] - z1[1]); c.setLineDash([]);
      pitcher(c, st.ph === 'windup' ? 1 - st.t / 1.15 : st.ph === 'pitch' ? 1 : 0);
      const p = st.p; if (p && st.ph === 'pitch' && G.diff < 2 && !st.sw) { const left = (p.T - p.t) / st.ts - .15, z1 = P3(-.216, 1.07, 0), z2 = P3(.216, .5, 0), mx = (z1[0] + z2[0]) / 2, my = (z1[1] + z2[1]) / 2, R0 = Math.abs(z2[0] - z1[0]) * .75;
        if (left > -.1) { const R = R0 + Math.max(0, left) * G.W * .55, ok = Math.abs(left) < .09; c.strokeStyle = ok ? '#7dffb0' : 'rgba(255,209,102,.75)'; c.lineWidth = ok ? 5 : 3; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.stroke(); if (ok) txt(c, 'SWING!', mx, my - R - 10, { s: 18, w: 900, c: '#7dffb0', sh: 1 }); } }   /* the timing ring (Easy and Normal) */
      if (p && st.ph === 'pitch') { st.trail = st.trail || []; st.trail.push([p.x, p.y, p.z]); if (st.trail.length > 9) st.trail.shift(); st.trail.forEach((q, i) => { const [x, y, s2] = P3(...q); c.fillStyle = 'rgba(255,255,255,' + (i / 9 * .35) + ')'; c.beginPath(); c.arc(x, y, Math.max(1.5, s2 * .037), 0, TAU); c.fill(); }); } else st.trail = [];
      if (p && p.z > -1.2 && st.ph === 'pitch') { const [x, y, s] = P3(p.x, p.y, p.z), r = Math.max(2.4, s * .045), sh = P3(p.x, 0, p.z);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .35, 0, 0, TAU); c.fill();
        const gl = c.createRadialGradient(x, y, 0, x, y, r * 3); gl.addColorStop(0, 'rgba(255,255,255,.5)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
        c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (r > 4) { c.strokeStyle = '#d23'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.arc(x - r * .9, y, r * .7, -1, 1); c.stroke(); c.beginPath(); c.arc(x + r * .9, y, r * .7, Math.PI - 1, Math.PI + 1); c.stroke(); } }
      { /* the bat: always in view, cocked and ready, and a big barrel through the zone when you swing */
        const a = st.sw ? st.sw.a : 0, ang = st.sw ? -2.6 + a * 3.4 : -2.35 + Math.sin(G.t * 2) * .03, ox = G.W * .8, oy = G.H * .98, L = G.W * .82, wB = Math.max(16, G.W * .055), wH = wB * .32;
        c.save(); c.globalAlpha = st.sw ? 1 - Math.max(0, a - .75) / .25 : .95; c.translate(ox, oy); c.rotate(ang);
        if (st.sw && a < .9) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, -.5, 0); c.fill(); }   /* swing blur */
        const gr = c.createLinearGradient(0, -wB, 0, wB); gr.addColorStop(0, '#e6b77a'); gr.addColorStop(.45, '#c58a4f'); gr.addColorStop(1, '#6e4220'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(0, -wH); c.bezierCurveTo(L * .35, -wH, L * .5, -wB, L * .72, -wB); c.lineTo(L * .97, -wB); c.quadraticCurveTo(L * 1.02, 0, L * .97, wB); c.lineTo(L * .72, wB); c.bezierCurveTo(L * .5, wB, L * .35, wH, 0, wH); c.fill();
        c.fillStyle = '#3a2412'; c.beginPath(); c.ellipse(0, 0, wH * 1.6, wH * 1.6, 0, 0, TAU); c.fill(); c.fillStyle = '#222'; c.fillRect(L * .04, -wH * 1.05, L * .22, wH * 2.1);   /* knob and grip tape */
        [L * .08, L * .19].forEach((x, i) => { c.fillStyle = i ? '#e8e8ec' : '#1f3d8a'; c.beginPath(); c.ellipse(x, 0, wB * .62, wB * .85, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.stroke(); });   /* your batting gloves */
        c.restore(); }
      if (p && st.ph !== 'windup') txt(c, p.k.n + ' · ' + Math.round(p.mph) + ' mph', G.W / 2, 120, { s: 13, w: 700, c: 'rgba(255,255,255,.8)' });
    }
    if (st.game) { scoreHud(c, ['RUNS', st.runs, '#ffd166'], ['INNING', Math.min(3, st.inn) + ' / 3']);
      const bx = G.W / 2, by = 76, d = 11; [[d, 0], [0, -d], [-d, 0]].forEach(([x, y], i) => { c.save(); c.translate(bx + x, by + y); c.rotate(Math.PI / 4); c.fillStyle = st.bases[i] ? '#ffd166' : 'rgba(255,255,255,.15)'; c.fillRect(-5, -5, 10, 10); c.restore(); });
      txt(c, st.balls + '-' + st.strikes + ' · ' + st.outs + ' out' + (st.outs === 1 ? '' : 's'), bx, by + 26, { s: 12, w: 800, c: 'rgba(255,255,255,.85)' }); }
    else scoreHud(c, ['HOME RUNS', st.hr, '#ffd166'], ['OUTS', st.outs + ' / 10', st.outs >= 8 ? '#ff8a8a' : '#fff']);
    banner(c, st.ban); };
  g.test = { get st() { return st; }, fly, newPitch, swing };
  return g;
})();

/* ======================= 4. Penalty Shootout ======================= */
const pens = (() => {
  const GZ = 11, GW2 = 3.66, GH = 2.44, BR = .11, Z0 = -3.6, Y0 = 1.5; let f = 600, hor = 350, cxs = 200, bg = null, st = null;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toGoal = (sx, sy) => { const d = GZ - Z0; return [(sx - cxs) * d / f, Y0 + (hor - sy) * d / f]; };
  const g = { recentre: true, id: 'pens', n: 'Penalty Shootout', hue: '#5fd38d', ic: 'ggoal', line: 'Five kicks each against the computer. Score, then save.',
    modes: [
      { n: 'Shootout', tag: 'Five penalties each, then sudden death. You take one, then you go in goal for theirs.', best: { fmt: b => 'Shootouts won: ' + b, better: (a, b) => a > b } },
      { n: 'Practice shooting', tag: 'Ten penalties in a row against the keeper. Work the corners, bend it, find your power.', best: { fmt: b => 'Best: ' + b + ' goals from 10', better: (a, b) => a > b } },
      { n: 'Practice in goal', tag: 'Ten penalties to save. Watch the striker, then throw yourself at the ball: post to post, and up into the top corners.', best: { fmt: b => 'Best: ' + b + ' saves from 10', better: (a, b) => a > b } }],
    how: { touch: 'Shooting: swipe from the ball towards the goal; a faster swipe goes higher, and a curved swipe bends the ball. Saving: tap where you want to dive, as soon as the ball is struck.',
      motion: 'Shooting: point the phone where you want it to go (tip it up for height), then flick it to strike; roll your wrist as you flick to bend it, and flick too hard and it flies over. Saving: sway with the phone to shuffle across your line, then the moment it’s struck, jerk the phone to dive: tilt it left or right to throw yourself to that post, and jerk it up to jump. Up and tilted takes you into the top corner.' } };
  g.lay = () => { f = Math.min(G.W * 1.7, G.H * .95); hor = G.H * .4; cxs = G.W / 2; bg = null; };
  const KEEP = () => ({ x: 0, y: 1.25, tx: 0, ty: 1.25, go: false, t: 0 });
  g.start = () => { st = { me: [], cpu: [], turn: G.gm === 2 ? 'save' : 'shoot', prac: G.gm > 0, pn: 0, pg: 0, ph: 'aim', t: 0, ball: null, kp: KEEP(), ban: null, sh: null, run: 0, over: false, sw: null }; newKick(); };
  function newKick() { st.ph = st.turn === 'shoot' ? 'aim' : 'run'; st.t = 0; st.run = -.8; st.ball = { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, fly: false, done: false, spin: 0 }; st.kp = KEEP(); st.res = null;
    if (G.mode === 'motion') recenter();
    st.ban = mkBanner(st.turn === 'shoot' ? 'Your kick' : 'You’re in goal', st.turn === 'shoot' ? '#c9f7d9' : '#9fd3ff', { z: 30, d: 1.1, y: G.H * .25 });
    if (st.turn === 'save') { const side = Math.random() < .5 ? -1 : 1, r = Math.random(); st.aiShot = r < .1 ? { tx: rnd(-.6, .6), ty: rnd(.3, 1.6), V: rnd(14, 18) } : r < .17 ? { tx: side * rnd(3.4, 4.4), ty: rnd(1.6, 3), V: rnd(22, 26) } : { tx: side * rnd(1.3, 3.3), ty: rnd(.15, 2.2), V: rnd(19, 27) }; st.aiShot.curl = rnd(-3, 3); } }
  function strike(tx, ty, V, curl) { const b = st.ball; if (b.fly) return; const T = GZ / V; b.ax = curl; b.vx = tx / T - .5 * curl * T; b.vy = (ty - BR) / T + .5 * 9.8 * T; b.vz = V; b.fly = true; b.t = 0; st.ph = 'fly'; SFX.kick(); buzz(15);
    if (st.turn === 'shoot') { const kp = st.kp, read = Math.random() < [.28, .45, .6][G.diff], gx = read ? tx + rnd(-.9, .9) : (Math.random() < .5 ? -1 : 1) * rnd(1, 3.2), gy = read ? ty + rnd(-.5, .5) : rnd(.3, 1.9);
      Object.assign(kp, { tx: cl(gx, -3.4, 3.4), ty: cl(gy, .25, 2.3), go: true, t: -rnd(.02, .14) }); } }
  g.down = p => { st.sw = p; if (st.turn === 'save' && G.mode === 'touch' && !st.kp.go && st.ph !== 'result') { const [x, y] = toGoal(p.x, p.y); dive(x, y); } };
  g.up = (p, sw) => { if (st.turn !== 'shoot' || G.mode !== 'touch' || st.ph !== 'aim' || !st.sw) return; const [bx, by, bs] = P3(0, BR, 0);
    if (Math.hypot(st.sw.x - bx, st.sw.y - by) > bs * BR * 4 + 40 || sw.dy > -25) return; const u = -sw.vy / G.H, a = Math.atan2(sw.dx, -sw.dy);
    strike(Math.tan(cl(a, -1.2, 1.2)) * 6.2, (u - .9) * 1.3, cl(18 + u * 4.5, 17, 32), cl(sw.curve, -.4, .4) * 24); };
  g.flick = pk => { if (st.turn === 'shoot' && st.ph === 'aim') { const r = calib('pens_m', pk.m, 520), over = Math.max(0, r - 1.55) * 2.2; strike(aimBefore(200) * 4.4, cl(1.2 + MO.py * 1.6, .15, 2.6) + over, cl(20 + r * 6, 16, 32), cl(twist(pk) * 12, -9.6, 9.6)); }   /* point to aim, flick to strike, roll your wrist to bend it */
    else if (st.turn === 'save' && !st.kp.go) { const up = cl(Math.abs(pk.b) / Math.max(1, pk.m) * 1.3 - .25, 0, 1), side = cl(MO.tx * 1.35, -1, 1);   /* jerk to dive: tilt = which post, an upward jerk = how high */
      dive(st.kp.x + (side - st.kp.x / 3.7) * 3.7 * (Math.abs(side) > .12 ? 1 : 0), .45 + up * 2.05); } };
  function dive(x, y) { const kp = st.kp; if (kp.go) return; Object.assign(kp, { tx: cl(x, -3.7, 3.7), ty: cl(y, .2, 2.5), go: true, t: 0 }); SFX.whoosh(); buzz(12); }
  function rec(goal) { if (st.prac) { st.pn++; if (st.turn === 'shoot' ? goal : !goal) st.pg++; return; }
    (st.turn === 'shoot' ? st.me : st.cpu).push(goal); const m = st.me.filter(Boolean).length, c = st.cpu.filter(Boolean).length, nm = st.me.length, nc = st.cpu.length;
    let done = false; if (nm <= 5 && nc <= 5) { if (m + (5 - nm) < c || c + (5 - nc) < m) done = true; } if (nm >= 5 && nc >= 5 && nm === nc && m !== c) done = true;
    if (done) { st.over = true; st.endIn = 2; } }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); const b = st.ball, kp = st.kp;
    if (st.over) { st.endIn -= dt; if (st.endIn <= 0 && !st.ended && st.prac) { st.ended = true; const sv = st.turn === 'save'; G.end({ head: st.pg + (sv ? ' saves' : ' goals') + ' from 10', sub: sv ? (st.pg >= 5 ? 'Brick wall.' : 'React to the strike, then jerk the phone to dive.') : (st.pg >= 8 ? 'Clinical.' : 'Aim for the corners and bend it.'), score: st.pg }); }
      if (st.endIn <= 0 && !st.ended) { st.ended = true; const m = st.me.filter(Boolean).length, c = st.cpu.filter(Boolean).length, w = m > c;
      const wins = (store.get('gb_pens', 0) || 0) + (w ? 1 : 0); G.end({ head: w ? 'You win the shootout!' : 'The computer wins it', sub: m + '–' + c + (st.me.length > 5 ? ' after sudden death' : ''), score: w ? wins : null }); } }
    if (st.turn === 'save' && st.ph === 'run') { st.run += dt; if (G.mode === 'motion' && !kp.go) { kp.x = lerp(kp.x, cl(MO.tx * 1.1, -1, 1), dt * 3); kp.tx = kp.x; } if (st.run >= 1.15) { const s = st.aiShot; strike(s.tx, s.ty, s.V * [.85, 1, 1.07][G.diff], s.curl); } }
    if (kp.go) { kp.t += dt; if (kp.t > (st.turn === 'shoot' ? .12 : .05)) { const dx = kp.tx - kp.x, dy = kp.ty - kp.y, d = Math.hypot(dx, dy), mx = (st.turn === 'shoot' ? [7, 8.4, 9.6] : [13, 11.5, 10])[G.diff] * dt * Math.min(1, (kp.t + .1) * 4); if (d > 1e-3) { const k = Math.min(1, mx / d); kp.x += dx * k; kp.y += dy * k; } } }
    if (b.fly && !b.done) { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { b.vx += b.ax * h; b.vy -= 9.8 * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.spin += h * 20;
        if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * .5; }
        if (b.z >= GZ && !b.crossed) { b.crossed = true; const ax = Math.abs(b.x), save = Math.hypot(b.x - kp.x, b.y - kp.y) < .62 || (Math.abs(b.x - kp.x * .55) < .32 && b.y < 1.9 && Math.hypot(kp.x, kp.y - 1.25) < .9);
          const post = (Math.abs(ax - GW2) < BR + .06 && b.y < GH + BR) || (Math.abs(b.y - GH) < BR + .06 && ax < GW2 + BR), inG = ax < GW2 - BR && b.y < GH - BR;
          let res; if (inG && save) res = 'save'; else if (post) res = 'post'; else if (inG) res = 'goal'; else res = 'miss';
          if (res === 'save') { b.vz = -rnd(4, 8); b.vx = (b.x - kp.x) * rnd(4, 8) + rnd(-2, 2); b.vy = rnd(1, 4); b.ax = 0; SFX.glove(); }
          if (res === 'post') { b.vz = -rnd(3, 6); b.vx = -Math.sign(b.x) * rnd(1, 4); b.ax = 0; SFX.post(); }
          if (res === 'goal') { SFX.net(); setTimeout(() => SFX.cheer(st.turn === 'shoot' ? 1 : .5), 60); }
          if (res === 'miss') SFX.groan();
          const mine = st.turn === 'shoot', good = mine ? res === 'goal' : res !== 'goal';
          st.ban = mkBanner(res === 'goal' ? 'GOAL!' : res === 'save' ? (mine ? 'Saved' : 'GREAT SAVE!') : res === 'post' ? (res === 'post' && b.y > GH - .2 ? 'Off the bar!' : 'Off the post!') : (b.y > GH ? 'Over the bar' : 'Wide'), good ? '#ffd166' : '#ff9a9a', { d: 1.5 });
          if (good) buzz(35); rec(res === 'goal'); st.ph = 'result'; st.t = 1.9; }
        if (b.crossed && b.z > GZ + 1.7 && Math.abs(b.x) < GW2 && b.y < GH) { b.z = GZ + 1.7; b.vz = 0; b.vx *= .3; }
      } }
    if (st.ph === 'result' && !st.over) { st.t -= dt; if (st.t <= 0) { if (st.prac) { if (st.pn >= 10) { st.over = true; st.endIn = .2; } else newKick(); } else { st.turn = st.turn === 'shoot' ? 'save' : 'shoot'; newKick(); } } }
  };
  function stadium() { return off(c => {
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#03060c'); gr.addColorStop(1, '#16233a'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const top = P3(0, 9, 30)[1], bot = P3(0, 1, 26)[1];
    for (let i = 0; i < 700; i++) { const x = Math.random() * G.W, y = top + Math.random() * (bot - top); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 75)}%,${rnd(.25, .55)})`; c.fillRect(x, y, 2, 2); }
    const ab = P3(0, 1, 16), ab2 = P3(0, 0, 16); c.fillStyle = '#0b2147'; c.fillRect(0, ab[1], G.W, ab2[1] - ab[1]); c.fillStyle = 'rgba(255,255,255,.85)';
    for (let x = -30; x < 30; x += 7) { const p = P3(x, .5, 16); txt(c, 'MINDSPIN', p[0], p[1], { s: Math.max(8, p[2] * .6), w: 900, c: 'rgba(120,200,255,.8)' }); }
    gr = c.createLinearGradient(0, ab2[1], 0, G.H); gr.addColorStop(0, '#1e6b34'); gr.addColorStop(1, '#2d9a4b'); c.fillStyle = gr; c.fillRect(0, ab2[1], G.W, G.H - ab2[1]);
    for (let z = -3; z < 16; z += 1.5) { const a = P3(0, 0, z)[1], b = P3(0, 0, z + .75)[1]; c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, b, G.W, a - b); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; const L = (pts) => { c.beginPath(); pts.forEach(([x, z], i) => { const p = P3(x, 0, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); };
    L([[-30, GZ], [30, GZ]]); L([[-9.16, GZ], [-9.16, GZ - 5.5], [9.16, GZ - 5.5], [9.16, GZ]]); L([[-20.16, GZ], [-20.16, GZ - 16.5], [20.16, GZ - 16.5], [20.16, GZ]]);
    const ps = P3(0, 0, 0); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ps[0], ps[1], ps[2] * .14, ps[2] * .04, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; const D = 1.8, top2 = 1.2;
    for (let x = -GW2; x <= GW2 + .01; x += .3) { const a = P3(x, GH, GZ), b = P3(x * .96, top2 + (GH - top2) * .3, GZ + D * .5), d = P3(x * .92, 0, GZ + D); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.stroke(); }
    for (let y = 0; y <= GH; y += .3) { const z = GZ + D * (1 - y / GH * .6), a = P3(-GW2 * .94, y, z), b = P3(GW2 * .94, y, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const pl = P3(-GW2, 0, GZ), pr = P3(GW2, 0, GZ), bl = P3(-GW2, GH, GZ), w = Math.max(3, pl[2] * .12); c.fillStyle = '#f7f7f7';
    c.fillRect(pl[0] - w / 2, bl[1], w, pl[1] - bl[1]); c.fillRect(pr[0] - w / 2, bl[1], w, pl[1] - bl[1]); c.fillRect(pl[0] - w / 2, bl[1] - w / 2, pr[0] - pl[0] + w, w);
  }); }
  function person(c, ft, hip, sh, hd, hands, col, sk) { const L = (a, b, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    const u = Math.abs(hip[1] - hd[1]) || 20; c.lineCap = 'round'; c.strokeStyle = '#151515'; ft.forEach(fp => L(hip, fp, u * .2)); c.strokeStyle = col; L(hip, sh, u * .42);
    c.strokeStyle = col; hands.forEach(hp => L(sh, hp, u * .14)); c.fillStyle = sk; c.beginPath(); c.arc(hd[0], hd[1], u * .17, 0, TAU); c.fill(); c.fillStyle = '#f2f2f2'; hands.forEach(hp => { c.beginPath(); c.arc(hp[0], hp[1], u * .11, 0, TAU); c.fill(); }); }
  function keeper(c) { const kp = st.kp, hx = kp.x, hy = kp.y, bx = hx * .55, by = Math.min(1, .95 - Math.max(0, Math.abs(hx) - 1) * .25) + Math.max(0, hy - 1.7) * .75, lean = cl(hx / 3.5, -1, 1);
    const S = (x, y) => P3(x, y, GZ - .15), hip = S(bx, Math.max(.35, by)), sh = S(bx + lean * .55, Math.max(.75, Math.min(1.6, hy * .55 + .75))), hd = S(bx + lean * .78, Math.max(.9, Math.min(1.85, hy * .55 + 1.0)));
    const fl = S(bx - .25 - lean * .3, Math.max(0, -lean * .4)), fr = S(bx + .25 - lean * .3, Math.max(0, lean * .4) * 0), hands = [S(hx - .14, hy + .05), S(hx + .14, hy + .05)];
    person(c, [fl, fr], hip, sh, hd, hands, st.turn === 'save' ? '#36a2ff' : '#ffcf3a', '#d9a77f'); }
  function shooter(c) { if (st.turn !== 'save' || st.ph !== 'run') return; const k = cl(st.run / 1.15, 0, 1), x = lerp(-1.7, -.35, k), z = lerp(-2.3, -.3, k), S = (y) => P3(x, y, z), st_ = Math.sin(st.run * 14);
    person(c, [P3(x - .15 + st_ * .15, 0, z - .1), P3(x + .15 - st_ * .15, 0, z + .1)], S(.95), S(1.45), S(1.7), [P3(x - .45, 1.1 + st_ * .1, z), P3(x + .45, 1.1 - st_ * .1, z)], '#e04848', '#a0704e'); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = stadium(); c.drawImage(bg, 0, 0, G.W, G.H); const b = st.ball;
    const ballD = () => { const [x, y, s] = P3(b.x, b.y, b.z), r = Math.max(2, s * BR), sh = P3(b.x, 0, b.z); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .32, 0, 0, TAU); c.fill();
      const gr = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#b9c0c8'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.fillStyle = '#1d1f22'; for (let i = 0; i < 5; i++) { const a = b.spin + i * TAU / 5; c.beginPath(); c.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .2, 0, TAU); c.fill(); } c.beginPath(); c.arc(x, y, r * .22, 0, TAU); c.fill(); };
    const behind = b.z > GZ - .15; if (behind) ballD(); keeper(c); if (!behind) ballD(); shooter(c);
    if (st.turn === 'shoot' && st.ph === 'aim' && G.mode === 'motion') { const [rx, ry] = P3(MO.px * 4.4, cl(1.2 + MO.py * 1.6, .15, 2.6), GZ); c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); c.arc(rx, ry, 12, 0, TAU); c.moveTo(rx - 18, ry); c.lineTo(rx + 18, ry); c.moveTo(rx, ry - 18); c.lineTo(rx, ry + 18); c.stroke(); }
    if (st.ph === 'aim' && st.turn === 'shoot') txt(c, G.mode === 'motion' ? 'Aim with the phone, then flick to shoot' : 'Swipe from the ball to shoot', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    if (st.turn === 'save' && st.ph === 'run' && !st.kp.go) txt(c, G.mode === 'motion' ? 'When it’s struck, jerk the phone to dive · up to jump' : 'When it’s struck, tap where to dive', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    const dots = (arr, x, a) => { const n = Math.max(5, arr.length); for (let i = 0; i < n; i++) { const v = arr[i], cx2 = a === 'left' ? x + i * 14 : x - i * 14; c.beginPath(); c.arc(cx2, 92, 5, 0, TAU); c.fillStyle = v == null ? 'rgba(255,255,255,.18)' : v ? '#4cd471' : '#ff5c5c'; c.fill(); } };
    if (st.prac) scoreHud(c, [st.turn === 'save' ? 'SAVES' : 'GOALS', st.pg, '#ffd166'], ['KICK', Math.min(10, st.pn + 1) + ' / 10']);
    else { scoreHud(c, ['YOU', st.me.filter(Boolean).length, '#ffd166'], ['CPU', st.cpu.filter(Boolean).length, '#9fd3ff']); dots(st.me, 22, 'left'); dots(st.cpu, G.W - 22, 'right'); }
    banner(c, st.ban); };
  g.test = { get st() { return st; }, strike, dive };
  return g;
})();

/* ======================= 5. Bowling ======================= */
const bowl = (() => {
  const LW = .53, LZ = 18.29, BR = .109, PR = .06, MB = 7, MPN = 1.55, CYc = 1.05, PHc = .085; let f = 600, st = null;
  const PO = (x, y, z) => { const Yc = y - CYc, Zc = z - st.camZ, zc = Math.max(.1, Zc * Math.cos(PHc) - Yc * Math.sin(PHc)), yc = Yc * Math.cos(PHc) + Zc * Math.sin(PHc); return [G.W / 2 + f * x / zc, G.H * .43 - f * yc / zc, f / zc]; };
  const g = { recentre: true, id: 'bowl', n: 'Bowling', hue: '#c08bff', ic: 'gpin', line: 'Ten frames, ten pins, real scoring.',
    tag: 'A full game of ten frames with strikes, spares and the tenth-frame bonus. The pocket is just right of the head pin.',
    how: { touch: 'Slide the ball left or right to line up, then swipe up to roll. Swipe faster for speed; curve your swipe to hook the ball.', motion: 'Lean the phone left or right to step along the line, turn it to aim at the pins, then swing it forward like a bowling arm. Swing harder for speed; roll your wrist as you let go to hook it.' },
    best: { fmt: b => 'High score: ' + b, better: (a, b) => a > b } };
  g.lay = () => { f = G.W * 1.55; };
  const PINS = () => { const out = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) out.push({ x: (i - r / 2) * .3048, z: LZ + r * .264, vx: 0, vz: 0, up: true, gone: false, fall: 0, fd: 0, x0: (i - r / 2) * .3048, z0: LZ + r * .264, hit: false }); return out; };
  g.start = () => { st = { rolls: [], frame: 0, roll: 0, pins: PINS(), ball: null, bx: .06, camZ: -3, ph: 'aim', t: 0, ban: null, drag: null, rolled: 0 }; };
  function throwBall(V, ang, spin) { if (st.ph !== 'aim') return; const pocket = Math.atan2(.07 - st.bx, LZ - .2); ang = cl(lerp(ang, pocket, [.7, .45, .15][G.diff]), -.03, .03); spin *= [.4, .7, 1][G.diff]; st.ball = { x: st.bx, z: .2, vx: Math.sin(ang) * V, vz: Math.cos(ang) * V, spin, gutter: false, rot: 0 }; st.ph = 'roll'; st.t = 0; st.hitT = null; st.standBefore = st.pins.filter(p => p.up && !p.gone).length; SFX.thud(.7); buzz(10); }
  g.down = p => { st.drag = { p, bx: st.bx }; };
  g.move = p => { if (!st.drag || st.ph !== 'aim') return; const d = st.drag; if (Math.abs(p.y - d.p.y) < 30) st.bx = cl(d.bx + (p.x - d.p.x) / G.W * 1.1, -.44, .44); };
  g.up = (p, sw) => { if (!st.drag || st.ph !== 'aim') return; st.drag = null; if (G.mode !== 'touch' || sw.dy > -50 || sw.vy > -250) return; const u = -sw.vy / G.H;
    throwBall(cl(5.5 + u * 1.5, 5.5, 10.5), Math.atan2(sw.vx, -sw.vy) * [.05, .08, .11][G.diff], cl(sw.curve, -.4, .4) * 5); };
  g.flick = pk => { if (st.ph !== 'aim') return; const r = calib('bowl_m', pk.m, 480); throwBall(cl(5.5 + 3.2 * r, 5.5, 10.5), yawBefore(380) * .03, cl(twist(pk) * 2.2, -2, 2)); };   /* the aim is the tilt from before the swing began; the swing itself twists the phone */
  function coll(a, ra, ma, b, rb, mb, e) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), R = ra + rb; if (d >= R || d === 0) return 0; const nx = dx / d, nz = dz / d, ov = R - d, tm = ma + mb;
    a.x -= nx * ov * mb / tm; a.z -= nz * ov * mb / tm; b.x += nx * ov * ma / tm; b.z += nz * ov * ma / tm; const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv >= 0) return 0;
    const j = -(1 + e) * rv / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vz -= j * nz / ma; b.vx += j * nx / mb; b.vz += j * nz / mb; return -rv; }
  const knock = (p, imp) => { p.hit = true; if (p.up && imp > .3) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); } };
  function frames(rolls) {   // standard ten-pin scoring: marks for each box and the running total where it is known
    const F = []; let i = 0, tot = 0;
    for (let f2 = 0; f2 < 10; f2++) { const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2], fr = { m: [], s: null }; if (a == null) { F.push(fr); continue; }
      if (f2 < 9) { if (a === 10) { fr.m = ['X']; if (b != null && c != null) fr.s = tot += 10 + b + c; i += 1; }
        else { fr.m = [a ? String(a) : '–']; if (b != null) { fr.m.push(a + b === 10 ? '/' : b ? String(b) : '–'); if (a + b === 10) { if (c != null) fr.s = tot += 10 + c; } else fr.s = tot += a + b; } i += 2; } }
      else { const r = rolls.slice(i), mk = v => v === 10 ? 'X' : v ? String(v) : '–';
        r.forEach((v, k) => { let m = mk(v); if (k === 1 && r[0] !== 10 && r[0] + v === 10) m = '/'; if (k === 2 && r[0] === 10 && r[1] !== 10 && r[1] + v === 10) m = '/'; fr.m.push(m); });
        const need = r[0] === 10 || r[0] + r[1] === 10 ? 3 : 2; if (r.length >= need) fr.s = tot += r.slice(0, need).reduce((x, y) => x + y, 0); }
      F.push(fr); }
    return F; }
  function finishRoll() {
    const down = st.standBefore - st.pins.filter(p => p.up && !p.gone).length; st.rolls.push(down); st.rolled++;
    const tenth = st.frame === 9, r = st.roll, first = tenth ? st.rolls.slice(st.rolls.length - r - 1) : null;
    let msg, col = '#fff', reset = false, next = false;
    if (down === st.standBefore && st.standBefore === 10) { msg = 'STRIKE!'; col = '#ffd166'; SFX.cheer(1.3); SFX.horn(); buzz(60); st.shake = 1; }
    else if (down === st.standBefore && (r === 1 || (tenth && r === 2))) { msg = 'SPARE!'; col = '#9fe3a0'; SFX.cheer(.6); buzz(25); }
    else if (st.ball.gutter && down === 0) { msg = 'Gutter ball'; col = '#ff9a9a'; } else msg = down + ' pin' + (down === 1 ? '' : 's');
    if (!tenth) { if (r === 0 && down === 10) next = true; else if (r === 1) next = true; else st.roll = 1; }
    else { const rs = first; if (r === 0) { st.roll = 1; if (down === 10) reset = true; } else if (r === 1) { if (rs[0] === 10 || rs[0] + rs[1] === 10) { st.roll = 2; if (st.pins.every(p => !p.up || p.gone)) reset = true; } else next = true; } else next = true; }
    if (r === 0 && st.standBefore === 10 && down < 10 && !tenth) { const lf = st.pins.filter(p => p.up && !p.gone).map(p => st.pins.indexOf(p)); if (!lf.includes(0) && lf.length >= 2) { const xs = lf.map(i => st.pins[i].x0); if (Math.max(...xs) - Math.min(...xs) > .5) msg += ' · split'; } }
    st.ban = mkBanner(msg, col, { d: 1.5, y: G.H * .3 }); st.ph = 'sweep'; st.t = 1.6; st.after = next ? 'next' : reset ? 'reset' : 'keep'; }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); const b = st.ball;
    if (G.mode === 'motion' && st.ph === 'aim' && !st.drag && Math.abs(MO.tx) > .18) st.bx = cl(st.bx + (MO.tx - Math.sign(MO.tx) * .18) * dt * .38, -.44, .44);   /* lean the phone to step along the line */
    const tgtZ = b && st.ph === 'roll' ? Math.min(10.2, b.z - 4) : st.ph === 'sweep' ? 10.2 : -3; st.camZ = lerp(st.camZ, Math.max(-3, tgtZ), Math.min(1, dt * (st.ph === 'aim' ? 4 : 2.2)));
    if (st.ph === 'sweep') { st.t -= dt; if (st.t <= 0) { const a = st.after; st.ball = null; st.ph = 'aim';
        if (a === 'next') { st.frame++; st.roll = 0; st.pins = PINS(); if (st.frame >= 10 && !st.ended) { st.ended = true; const tot = frames(st.rolls)[9].s; G.end({ head: tot + ' points', sub: st.rolls.filter((v, i) => v === 10).length + ' strikes', score: tot }); } }
        else if (a === 'reset') st.pins = PINS(); else st.pins = st.pins.filter(p => p.up && !p.gone).map(p => Object.assign(p, { vx: 0, vz: 0, hit: false, x0: p.x, z0: p.z })); } return; }
    if (st.ph !== 'roll') return; st.t += dt; const n = 10, h = dt / n, ps = st.pins;
    for (let i = 0; i < n; i++) {
      if (b.z > 11 && b.z < LZ - .2 && !b.gutter) b.vx += b.spin * h; const sp = Math.hypot(b.vx, b.vz); b.x += b.vx * h; b.z += b.vz * h; b.rot += sp * h / BR;
      if (G.diff === 0 && Math.abs(b.x) > LW - BR && Math.sign(b.vx) === Math.sign(b.x)) { b.vx = -b.vx * .6; SFX.thud(.3); }   /* Easy: bumpers in the gutters */
      if (!b.gutter && Math.abs(b.x) > LW) { b.gutter = true; b.x = Math.sign(b.x) * (LW + .07); b.vx = 0; SFX.thud(.4); }
      ps.forEach(p => { if (p.gone) return; if (!b.gutter && b.z < LZ + 1.2) { const imp = coll(b, BR, MB, p, PR, MPN, .75); if (imp) { const sd = rnd(-1, 1) * imp * .6; p.vx += sd; knock(p, imp); if (st.hitT == null) { st.hitT = st.t; st.shake = Math.min(1, imp / 6); SFX.strikeHit(Math.min(1, imp / 7)); buzz(35); } } }
        p.x += p.vx * h; p.z += p.vz * h; const s2 = Math.hypot(p.vx, p.vz); if (s2 > 0) { const k = Math.max(0, s2 - 2 * h) / s2; p.vx *= k; p.vz *= k; } });
      for (let a = 0; a < ps.length; a++) for (let c = a + 1; c < ps.length; c++) { const A = ps[a], C = ps[c]; if (A.gone || C.gone) continue; const imp = coll(A, PR + (A.up ? 0 : .04), MPN, C, PR + (C.up ? 0 : .04), MPN, .7); if (imp) { knock(A, imp); knock(C, imp); if (imp > .8 && Math.random() < .3) SFX.pins(1); } }
      ps.forEach(p => { if (!p.gone && (p.z > LZ + 1 || Math.abs(p.x) > LW + .06 || p.z < LZ - 2)) { p.gone = true; } if (p.up && Math.hypot(p.x - p.x0, p.z - p.z0) > .045) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); } });
    }
    ps.forEach(p => { if (!p.up && !p.gone) p.fall = Math.min(1, p.fall + dt * 4); });
    if (Math.random() < dt * 6 && b.z < LZ) SFX.roll(Math.min(1, Math.hypot(b.vx, b.vz) / 9));
    const still = ps.every(p => p.gone || Math.hypot(p.vx, p.vz) < .05);
    if ((b.z > LZ + 1.1 || st.t > 6) && (still || (st.hitT != null && st.t - st.hitT > 2.6) || st.t > 8)) finishRoll();
  };
  function lane(c) { const sky = c.createLinearGradient(0, 0, 0, G.H); sky.addColorStop(0, '#0a0814'); sky.addColorStop(1, '#14101f'); c.fillStyle = sky; c.fillRect(0, 0, G.W, G.H);
    const quad = (x0, x1, z0, z1, col) => { const a = PO(x0, 0, z0), b = PO(x1, 0, z0), d = PO(x1, 0, z1), e = PO(x0, 0, z1); c.fillStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); [b, d, e].forEach(q => c.lineTo(q[0], q[1])); c.fill(); };
    const zs = Math.max(-4, st.camZ + .3);
    const mk = PO(0, 1.5, LZ + 1.2), mk2 = PO(0, .45, LZ + 1.2), wl = PO(-1.6, 0, LZ + 1.2), wr = PO(1.6, 0, LZ + 1.2);
    const gr = c.createLinearGradient(0, mk[1], 0, mk2[1]); gr.addColorStop(0, '#2b1458'); gr.addColorStop(1, '#0f0a20'); c.fillStyle = gr; c.fillRect(wl[0], mk[1], wr[0] - wl[0], mk2[1] - mk[1]);
    txt(c, 'MINDSPIN LANES', mk[0], (mk[1] + mk2[1]) / 2, { s: Math.max(8, mk[2] * .16), w: 900, c: 'rgba(214,170,255,.85)' });
    c.fillStyle = '#050307'; const pit = PO(0, .45, LZ + 1.2), pit2 = PO(0, 0, LZ + .95); c.fillRect(wl[0], pit[1], wr[0] - wl[0], Math.max(2, pit2[1] - pit[1]));
    quad(-LW - .14, LW + .14, Math.max(zs, -4), LZ + .95, '#1a1a1f'); [-1, 1].forEach(s => quad(s < 0 ? -LW - .13 : LW, s < 0 ? -LW : LW + .13, Math.max(zs, 0), LZ + .95, '#2c2f36'));
    quad(-LW, LW, Math.max(zs, 0), LZ - .4, '#d9a86a'); quad(-LW, LW, LZ - .4, LZ + .95, '#e8c090'); if (zs < 0) quad(-LW - .14, LW + .14, zs, 0, '#c99a62');
    c.strokeStyle = 'rgba(110,60,20,.18)'; c.lineWidth = 1; for (let k = -19; k <= 19; k += 3) { const x = k * .0266, a = PO(x, 0, Math.max(zs, 0)), b = PO(x, 0, LZ + .95); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const fl = PO(-LW, 0, 0), fr = PO(LW, 0, 0); if (fl[2] < 4000) { c.strokeStyle = '#d33'; c.lineWidth = Math.max(1, fl[2] * .015); c.beginPath(); c.moveTo(fl[0], fl[1]); c.lineTo(fr[0], fr[1]); c.stroke(); }
    c.fillStyle = 'rgba(80,30,10,.55)'; for (let k = -3; k <= 3; k++) { const x = k * 5 * .0266, a = PO(x, 0, 4.4), b = PO(x - .03, 0, 4.75), d = PO(x + .03, 0, 4.75); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.fill(); }
    const sh = c.createLinearGradient(0, PO(0, 0, LZ + .9)[1], 0, G.H); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.07)'); c.fillStyle = sh; c.fillRect(0, 0, G.W, G.H); }
  function pin(c, p) { const [x, y, s] = PO(p.x, 0, p.z), H = .38 * s, W = .06 * s; if (s < 1) return;
    c.save(); c.translate(x, y); if (!p.up) { const k = p.fall, side = Math.sin(p.fd) >= 0 ? 1 : -1; c.rotate(side * k * 1.45); c.globalAlpha = 1 - Math.max(0, k - .7) * .3; }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, W * 1.1, W * .35, 0, 0, TAU); c.fill();
    const gr = c.createLinearGradient(-W, 0, W, 0); gr.addColorStop(0, '#cfd3da'); gr.addColorStop(.4, '#ffffff'); gr.addColorStop(1, '#b8bcc4'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(-W * .55, 0); c.bezierCurveTo(-W * 1.05, -H * .2, -W * 1.05, -H * .42, -W * .42, -H * .62); c.bezierCurveTo(-W * .3, -H * .7, -W * .62, -H * .86, -W * .5, -H * .93); c.bezierCurveTo(-W * .4, -H * 1.02, W * .4, -H * 1.02, W * .5, -H * .93);
    c.bezierCurveTo(W * .62, -H * .86, W * .3, -H * .7, W * .42, -H * .62); c.bezierCurveTo(W * 1.05, -H * .42, W * 1.05, -H * .2, W * .55, 0); c.closePath(); c.fill();
    c.fillStyle = '#d6223a'; c.fillRect(-W * .36, -H * .72, W * .72, H * .03); c.fillRect(-W * .38, -H * .67, W * .76, H * .03); c.restore(); }
  function ballD(c, b) { const [x, y, s] = PO(b.x, BR, b.z), r = Math.max(2, s * BR); c.fillStyle = 'rgba(0,0,0,.35)'; const sh = PO(b.x, 0, b.z); c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .3, 0, 0, TAU); c.fill();
    const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#e9c4ff'); gr.addColorStop(.45, '#8b3fd9'); gr.addColorStop(1, '#2d0d52'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const ro = b.rot || 0; c.fillStyle = 'rgba(10,0,20,.8)'; [[0, -.45], [-.18, -.15], [.18, -.15]].forEach(([dx, dy]) => { const yy = y + (dy * Math.cos(ro)) * r, vis = Math.cos(ro) > -.2; if (vis) { c.beginPath(); c.arc(x + dx * r, yy, r * .1, 0, TAU); c.fill(); } }); }
  g.draw = c => { if (!st) return; st.shake = Math.max(0, (st.shake || 0) - 1 / 30); c.save(); if (st.shake) c.translate(rnd(-1, 1) * st.shake * 7, rnd(-1, 1) * st.shake * 5); lane(c); const b = st.ball || (st.ph === 'aim' ? { x: st.bx, z: .2, rot: 0 } : null);
    const items = st.pins.filter(p => !p.gone).map(p => ({ z: p.z, d: () => pin(c, p) })); if (b) items.push({ z: b.z, d: () => ballD(c, b) }); items.sort((a, q) => q.z - a.z).forEach(it => it.d());
    if (st.ph === 'aim') { const a = PO(st.bx, 0, .5), q = PO(st.bx + (G.mode === 'motion' ? (MO.yaw || 0) / 28 * .03 * 18 : 0), 0, LZ); c.setLineDash([4, 8]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]);
      txt(c, G.mode === 'motion' ? 'Slide to line up · swing the phone to roll' : 'Slide to line up · swipe up to roll', G.W / 2, G.H - 36, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' }); }
    const F = frames(st.rolls), w = (G.W - 16) / 10, y0 = 52; c.font = FONT(700, 11);
    F.forEach((fr, i) => { const x = 8 + i * w; c.fillStyle = i === st.frame ? 'rgba(192,139,255,.28)' : 'rgba(255,255,255,.07)'; c.fillRect(x + 1, y0, w - 2, 44); c.strokeStyle = 'rgba(255,255,255,.18)'; c.strokeRect(x + 1, y0, w - 2, 44);
      txt(c, String(i + 1), x + 6, y0 + 8, { s: 8, a: 'left', c: 'rgba(255,255,255,.45)' }); txt(c, fr.m.join(' '), x + w - 4, y0 + 11, { s: 11, a: 'right', c: '#fff', w: 800 }); if (fr.s != null) txt(c, String(fr.s), x + w / 2, y0 + 31, { s: 13, w: 800, c: '#ffd166' }); });
    c.restore(); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwBall, frames };
  return g;
})();

/* ======================= 6. Marble Maze ======================= */
const maze = (() => {
  let st = null, bg = null, cs = 30, ox = 0, oy = 0;
  const g = { id: 'maze', n: 'Marble Maze', hue: '#ffd166', ic: 'gmaze', line: 'Roll a marble through ever-bigger mazes. Mind the holes.',
    tag: 'Steer the marble to the glowing goal. Each maze is bigger than the last, every clear adds time, and a hole costs you seconds.',
    how: { touch: 'Press anywhere and drag to tip the board in that direction; let go to level it.', motion: 'Tilt the phone to roll the marble. Hold the phone how you like before you start; that’s level. Tap the control chip at the top to re-level.' },
    best: { fmt: b => 'Most mazes cleared: ' + b, better: (a, b) => a > b } };
  function gen(C, R) { const w = new Uint8Array(C * R).fill(15), seen = new Uint8Array(C * R), stk = [0]; seen[0] = 1; const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (stk.length) { const i = stk[stk.length - 1], x = i % C, y = i / C | 0, opts = D.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < C && ny < R && !seen[ny * C + nx]; });
      if (!opts.length) { stk.pop(); continue; } const [dx, dy, b1, b2] = opts[(Math.random() * opts.length) | 0], j = (y + dy) * C + x + dx; w[i] &= ~b1; w[j] &= ~b2; seen[j] = 1; stk.push(j); }
    for (let k = 0; k < Math.floor(C * R * .06); k++) { const i = (Math.random() * C * R) | 0, x = i % C, y = i / C | 0; if (x < C - 1 && (w[i] & 2)) { w[i] &= ~2; w[i + 1] &= ~8; } }   // a few loops so there's more than one way round
    return w; }
  function build(lv) { const C = Math.min(12, 4 + lv), R = Math.min(19, Math.round(C * 1.55)), w = gen(C, R);
    const prev = new Int32Array(C * R).fill(-1), q = [0], seen = new Uint8Array(C * R); seen[0] = 1;
    while (q.length) { const i = q.shift(), x = i % C, y = i / C | 0; [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].forEach(([dx, dy, b]) => { if (w[i] & b) return; const j = (y + dy) * C + x + dx; if (!seen[j]) { seen[j] = 1; prev[j] = i; q.push(j); } }); }
    const path = new Set(); for (let i = C * R - 1; i >= 0; i = prev[i]) { path.add(i); if (i === 0) break; }
    const cand = []; for (let i = 1; i < C * R - 1; i++) if (!path.has(i)) cand.push(i); cand.sort(() => Math.random() - .5);
    const holes = cand.slice(0, Math.min(cand.length, Math.round((C * R * .1 + lv) * [.4, 1, 1.6][G.diff]))).map(i => ({ c: i % C, r: i / C | 0, ox: rnd(-.12, .12), oy: rnd(-.12, .12) }));
    if (lv >= [99, 3, 1][G.diff]) [...path].filter(i => i && i !== C * R - 1 && Math.random() < .08).forEach(i => { const x = i % C, y = i / C | 0, o = [[.36, 0], [-.36, 0], [0, .36], [0, -.36]].filter(([a, b2]) => (a > 0 && (w[i] & 2)) || (a < 0 && (w[i] & 8)) || (b2 > 0 && (w[i] & 4)) || (b2 < 0 && (w[i] & 1))); if (o.length) { const [a, b2] = o[0]; holes.push({ c: x, r: y, ox: a * .9, oy: b2 * .9, small: true }); } });
    return { C, R, w, holes }; }
  g.lay = () => { if (st) place(); };
  function place() { const m = st.m, top = 100, av = G.H - top - 20; cs = Math.floor(Math.min((G.W - 20) / m.C, av / m.R)); ox = (G.W - cs * m.C) / 2; oy = top + (av - cs * m.R) / 2; bg = null;
    const t = Math.max(3, cs * .14), rects = []; for (let y = 0; y < m.R; y++) for (let x = 0; x < m.C; x++) { const i = y * m.C + x, X = ox + x * cs, Y = oy + y * cs;
      if (m.w[i] & 1) rects.push([X - t / 2, Y - t / 2, cs + t, t]); if (m.w[i] & 8) rects.push([X - t / 2, Y - t / 2, t, cs + t]); if (x === m.C - 1 && (m.w[i] & 2)) rects.push([X + cs - t / 2, Y - t / 2, t, cs + t]); if (y === m.R - 1 && (m.w[i] & 4)) rects.push([X - t / 2, Y + cs - t / 2, cs + t, t]); }
    st.rects = rects; st.r = cs * .27; st.hr = cs * .31; if (!st.mb) reset(); }
  function reset() { st.mb = { x: ox + cs / 2, y: oy + cs / 2, vx: 0, vy: 0, z: 1 }; }
  function level(lv) { st.lv = lv; st.m = build(lv); st.mb = null; place(); st.lvT = 0; }
  g.start = () => { st = { left: [90, 60, 45][G.diff], cleared: 0, falls: 0, ban: mkBanner('Maze 1', '#ffd166', { z: 32, d: 1 }), joy: null, fallT: 0, lastClk: 0 }; level(1); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.joy = { a: p, b: p }; }; g.move = p => { if (st.joy) st.joy.b = p; }; g.up = () => { st.joy = null; };
  const tilt = () => { if (G.mode === 'motion') return [MO.tx, MO.ty]; if (!st.joy) return [0, 0]; let dx = (st.joy.b.x - st.joy.a.x) / 70, dy = (st.joy.b.y - st.joy.a.y) / 70; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } return [dx, dy]; };
  g.step = dt => {
    if (!st || !st.m) return; stepBanner(st, dt); const m = st.mb;
    if (!st.over) { st.left -= dt; st.lvT += dt; if (st.left <= 0) { st.left = 0; st.over = true; SFX.buzzer(); setTimeout(() => G.end({ head: st.cleared + ' maze' + (st.cleared === 1 ? '' : 's') + ' cleared', sub: st.falls ? st.falls + ' marble' + (st.falls === 1 ? '' : 's') + ' lost down holes' : 'Not a single marble lost.', score: st.cleared }), 900); } }
    if (st.over) return;
    if (st.fallT > 0) { st.fallT -= dt; m.z = Math.max(0, st.fallT / .45); if (st.fallT <= 0) { reset(); } return; }
    const [tx, ty] = tilt(), A = cs * 34; m.vx += tx * A * dt; m.vy += ty * A * dt; const fr = Math.exp(-.9 * dt); m.vx *= fr; m.vy *= fr;
    for (const hl of st.m.holes) { const hx = ox + (hl.c + .5 + hl.ox) * cs, hy = oy + (hl.r + .5 + hl.oy) * cs, d = Math.hypot(m.x - hx, m.y - hy), hr = st.hr * (hl.small ? .8 : 1);
      if (d < hr) { const k = (1 - d / hr) * cs * 30 * dt; m.vx += (hx - m.x) / (d || 1) * k; m.vy += (hy - m.y) / (d || 1) * k; if (d < hr * .55) { st.fallT = .45; st.falls++; st.left = Math.max(0, st.left - 3); SFX.drop(); buzz(40); st.ban = mkBanner('−3 s', '#ff9a9a', { z: 30, d: .9 }); return; } } }
    const sp = Math.hypot(m.vx, m.vy), mx = cs * 16; if (sp > mx) { m.vx *= mx / sp; m.vy *= mx / sp; }
    const n = Math.max(1, Math.ceil(sp * dt / (st.r * .35))), h = dt / n, r = st.r;
    for (let i = 0; i < n; i++) { m.x += m.vx * h; m.y += m.vy * h;
      for (const [x, y, w, hh] of st.rects) { const qx = cl(m.x, x, x + w), qy = cl(m.y, y, y + hh), dx = m.x - qx, dy = m.y - qy, d = Math.hypot(dx, dy); if (d >= r || d === 0) continue;
        const nx = dx / d, ny = dy / d; m.x = qx + nx * r; m.y = qy + ny * r; const vn = m.vx * nx + m.vy * ny; if (vn < 0) { m.vx -= 1.4 * vn * nx; m.vy -= 1.4 * vn * ny; if (-vn > cs * 2.5 && G.t - st.lastClk > .05) { st.lastClk = G.t; SFX.tick(Math.min(1, -vn / (cs * 12))); } } } }
    const gx = ox + (st.m.C - .5) * cs, gy = oy + (st.m.R - .5) * cs;
    if (Math.hypot(m.x - gx, m.y - gy) < cs * .32) { st.cleared++; const bonus = 12 + st.lv * 4; st.left += bonus; SFX.chime(); buzz(30); st.ban = mkBanner('Maze ' + (st.lv + 1), '#ffd166', { z: 32, sub: '+' + bonus + ' s · cleared in ' + st.lvT.toFixed(1) + ' s', d: 1.4 }); level(st.lv + 1); }
  };
  function board() { return off(c => { const m = st.m; c.fillStyle = '#120d08'; c.fillRect(0, 0, G.W, G.H);
    const W = m.C * cs, H = m.R * cs; let gr = c.createLinearGradient(ox, oy, ox + W, oy + H); gr.addColorStop(0, '#c99a5e'); gr.addColorStop(1, '#9c6c37'); c.fillStyle = gr; rr(c, ox - 8, oy - 8, W + 16, H + 16, 12); c.fill();
    c.strokeStyle = 'rgba(80,45,15,.18)'; c.lineWidth = 1; for (let y = oy; y < oy + H; y += 5) { c.beginPath(); c.moveTo(ox, y + Math.sin(y * .05) * 2); c.lineTo(ox + W, y + Math.sin(y * .05 + 2) * 2); c.stroke(); }
    m.holes.forEach(hl => { const hx = ox + (hl.c + .5 + hl.ox) * cs, hy = oy + (hl.r + .5 + hl.oy) * cs, hr = st.hr * (hl.small ? .8 : 1); const g2 = c.createRadialGradient(hx, hy - hr * .2, hr * .1, hx, hy, hr); g2.addColorStop(0, '#000'); g2.addColorStop(.8, '#1a0f05'); g2.addColorStop(1, '#5a3a18'); c.fillStyle = g2; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(0,0,0,.28)'; st.rects.forEach(([x, y, w, h]) => c.fillRect(x + 2, y + 3, w, h));
    st.rects.forEach(([x, y, w, h]) => { const g3 = c.createLinearGradient(x, y, x + w, y + h); g3.addColorStop(0, '#f1d6a8'); g3.addColorStop(1, '#c9a06a'); c.fillStyle = g3; c.fillRect(x, y, w, h); });
    const sx = ox + cs / 2, sy = oy + cs / 2; c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, cs * .3, 0, TAU); c.stroke(); }); }
  g.draw = c => { if (!st || !st.m) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); const m = st.mb, gx = ox + (st.m.C - .5) * cs, gy = oy + (st.m.R - .5) * cs, pu = .5 + .5 * Math.sin(G.t * 5);
    const g1 = c.createRadialGradient(gx, gy, 2, gx, gy, cs * .55); g1.addColorStop(0, `rgba(120,255,170,${.75 + pu * .2})`); g1.addColorStop(1, 'rgba(120,255,170,0)'); c.fillStyle = g1; c.beginPath(); c.arc(gx, gy, cs * .55, 0, TAU); c.fill();
    c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, cs * (.26 + pu * .05), 0, TAU); c.stroke();
    const [tx, ty] = tilt(), r = st.r * m.z; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(m.x + 3 - tx * 3, m.y + 4 - ty * 3, r, r * .9, 0, 0, TAU); c.fill();
    const g2 = c.createRadialGradient(m.x - r * .35, m.y - r * .4, r * .05, m.x, m.y, r); g2.addColorStop(0, '#ffffff'); g2.addColorStop(.3, '#d7dde5'); g2.addColorStop(.85, '#6d7783'); g2.addColorStop(1, '#3b434d'); c.fillStyle = g2; c.beginPath(); c.arc(m.x, m.y, Math.max(.5, r), 0, TAU); c.fill();
    if (st.joy && G.mode === 'touch') { const a = st.joy.a; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 70, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(a.x + tx * 70, a.y + ty * 70, 14, 0, TAU); c.fill(); }
    scoreHud(c, ['CLEARED', st.cleared, '#ffd166'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, level };
  return g;
})();


/* ======================= 7. Paper Toss ======================= */
const toss = (() => {
  const RB = .045, BR = .2, BH = .45, GRAV = 9.8, Z0 = -.7, Y0 = 1.45; let f = 500, hor = 400, cxs = 200, bg = null, st = null;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const g = { recentre: true, id: 'toss', n: 'Paper Toss', hue: '#9fd3ff', ic: 'gtoss', line: 'Flick crumpled paper into the bin. Mind the fan.',
    tag: 'Flick paper balls into the bin across the office. Tap the fan to switch the wind on, up or round the other side, and drag the bin wherever you want it. On Normal and Hard the fan comes on by itself. Three misses and you’re out.',
    how: { touch: 'Swipe the paper up towards the bin. Angle your swipe to aim into the wind.', motion: 'Point the phone to aim into the wind (turn or tilt it), then flick it forward like a gentle toss.' },
    best: { fmt: b => 'Best: ' + b + ' in the bin', better: (a, b) => a > b } };
  g.lay = () => { f = Math.min(G.W * 1.6, G.H * .9); hor = G.H * .4; cxs = G.W / 2; bg = null; };
  const READY = () => ({ x: 0, y: 1.15, z: -.15, rot: 0 });
  const FANS = [0, 1.2, 2.6, -1.2, -2.6], TD = () => [{ pf: .2, w: 0 }, { pf: .32, w: 1 }, { pf: .44, w: 1.5 }][G.diff];
  function newRound() { const lv = Math.min(4, Math.floor(st.made / 3)); if (!st.binMoved) st.dist = 2.3 + lv * .55;
    if (!st.fanSet) st.wind = TD().w && (st.made >= 2 || G.diff === 2) ? Math.round(rnd(-1, 1) * Math.min(3.4, .8 + st.made * .2) * TD().w * 10) / 10 : 0; st.ready = READY(); bg = null; }
  g.start = () => { st = { made: 0, miss: 0, balls: [], ban: null, parts: [], over: false, bx: 0, fanI: 0, hint: 4 }; newRound(); };
  function launch(r, lat) { const b = st.ready; if (!b || st.over || st.balls.length) return; st.ready = null;
    const D = Math.hypot(st.bx - b.x, st.dist - b.z), h = BH + .05 - b.y, th = 52 * Math.PI / 180, v = Math.sqrt(GRAV * D * D / (2 * Math.cos(th) ** 2 * (D * Math.tan(th) - h))), pf = 1 + (Math.sqrt(cl(r, .2, 3)) - 1) * TD().pf, vh = v * Math.cos(th) * pf, ang = Math.atan2(st.bx - b.x, st.dist - b.z) + lat;
    st.balls.push({ ...b, vx: vh * Math.sin(ang), vy: v * Math.sin(th) * pf, vz: vh * Math.cos(ang), t: 0, py: b.y, rim: false }); SFX.whoosh(); buzz(8); }
  const fanPos = () => P3(st.wind > 0 || (!st.wind && st.lastSide > 0) ? -.6 : .6, .75, 2.1), binPos = () => P3(st.bx, BH * .5, st.dist);
  g.down = p => { st.sw = null; const fp = fanPos(), bp = binPos();
    if (Math.hypot(p.x - fp[0], p.y - fp[1]) < Math.max(44, fp[2] * .3)) { st.fanSet = true; st.fanI = (FANS.indexOf(st.wind) + 1) % FANS.length; if (st.fanI < 0) st.fanI = 1; st.wind = FANS[st.fanI]; if (st.wind) st.lastSide = Math.sign(st.wind); SFX.tick(.7); st.hint = 0;
      st.ban = mkBanner(st.wind ? 'Fan ' + (Math.abs(st.wind) > 2 ? 'high' : 'low') + (st.wind > 0 ? ' →' : ' ←') : 'Fan off', '#9fd3ff', { z: 26, d: .8, y: G.H * .3 }); return; }
    if (Math.hypot(p.x - bp[0], p.y - bp[1]) < Math.max(56, bp[2] * BR * 2.2) && !st.balls.length) { st.drag = true; st.hint = 0; return; }
    st.sw = p; };
  g.move = p => { if (!st.drag) return; const sy = Math.max(hor + 6, p.y), d = f * Y0 / (sy - hor); st.dist = cl(d + Z0, 1.5, 5.5); st.bx = cl((p.x - cxs) * d / f, -1.3, 1.3); st.binMoved = true; };
  g.up = (p, sw) => { if (st.drag) { st.drag = false; SFX.thud(.3); return; } if (!st.sw || G.mode !== 'touch' || sw.dy > -30 || sw.vy > -200) return; st.sw = null; launch(calib('toss_t', -sw.vy / G.H, 2.4), Math.atan2(sw.vx, -sw.vy) * .55); };
  g.flick = pk => launch(calib('toss_m', pk.m, 480), aimBefore(220) * .5);
  function done(ok) { st.balls = []; if (ok) { st.made++; SFX.cheer(.55); buzz(25); st.ban = mkBanner(['Nice!', 'In!', 'Swish!', 'Perfect!'][st.made % 4], '#ffd166', { d: 1, z: 40, sub: st.made + ' in' }); newRound(); }
    else { st.miss++; SFX.groan(); st.ban = mkBanner('Missed', '#ff9a9a', { d: 1, z: 36, sub: (3 - st.miss) + ' miss' + (3 - st.miss === 1 ? '' : 'es') + ' left' });
      if (st.miss >= 3) { st.over = true; setTimeout(() => G.end({ head: st.made + ' in the bin', sub: st.made >= 10 ? 'Office champion.' : 'The fan wins this time.', score: st.made }), 1100); } else st.ready = READY(); } }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); const z = st.dist;
    if (Math.random() < Math.abs(st.wind) * dt * 3) st.parts.push({ x: st.wind > 0 ? -1.6 : 1.6, y: rnd(.4, 2), z: rnd(.6, z + .5), t: 0 });
    st.parts = st.parts.filter(q => { q.x += st.wind * dt * .7; q.t += dt; return q.t < 3 && Math.abs(q.x) < 1.8; });
    const n = 4, h = dt / n;
    for (const b of st.balls) for (let i = 0; i < n; i++) { if (b.in) { b.y = Math.max(RB + .02, b.y - 2 * h); continue; }
      b.py = b.y; b.vx += st.wind * h; b.vy -= GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.rot += h * 8; b.t += h;
      const dx = b.x - st.bx, dz = b.z - z, dxz = Math.hypot(dx, dz) || 1e-6, qx = st.bx + dx / dxz * BR, qz = z + dz / dxz * BR, ex = b.x - qx, ey = b.y - BH, ez = b.z - qz, d = Math.hypot(ex, ey, ez), R = RB + .012;
      if (d < R) { const nx = ex / d, ny = ey / d, nz = ez / d; b.x = qx + nx * R; b.y = BH + ny * R; b.z = qz + nz * R; const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn < 0) { b.vx -= 1.4 * vn * nx; b.vy -= 1.4 * vn * ny; b.vz -= 1.4 * vn * nz; b.rim = true; SFX.clack(.5); } }
      if (b.py >= BH && b.y < BH && b.vy < 0 && dxz < BR - RB * .4) { b.in = true; SFX.thud(.6); setTimeout(() => done(true), 450); }
      if (!b.in && b.y < BH && dxz < BR + RB && dxz > BR - RB) { b.x = st.bx + dx / dxz * (BR + RB); b.z = z + dz / dxz * (BR + RB); b.vx *= -.3; b.vz *= -.3; }
      if (b.y < RB && !b.in) { b.y = RB; b.vy = Math.abs(b.vy) * .25; b.vx *= .5; b.vz *= .5; if (!b.miss) { b.miss = true; SFX.bounce(.4); setTimeout(() => done(false), 600); } } }
  };
  function office() { return off(c => {
    const wallB = P3(0, 0, 6)[1]; let gr = c.createLinearGradient(0, 0, 0, wallB); gr.addColorStop(0, '#d8cbb5'); gr.addColorStop(1, '#bfae92'); c.fillStyle = gr; c.fillRect(0, 0, G.W, wallB);
    const w1 = P3(-1.6, 2.6, 6), w2 = P3(.2, 1.2, 6); c.fillStyle = '#9cc8ea'; c.fillRect(w1[0], w1[1], w2[0] - w1[0], w2[1] - w1[1]); c.strokeStyle = '#f2ece2'; c.lineWidth = 5; c.strokeRect(w1[0], w1[1], w2[0] - w1[0], w2[1] - w1[1]); c.beginPath(); c.moveTo((w1[0] + w2[0]) / 2, w1[1]); c.lineTo((w1[0] + w2[0]) / 2, w2[1]); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) { const q = P3(-1.4 + i * .3, rnd(1.4, 2.2), 6); c.fillRect(q[0], q[1], 10, 34); }
    const cl1 = P3(.9, 2.2, 6); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(cl1[0], cl1[1], 18, 0, TAU); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(cl1[0], cl1[1]); c.lineTo(cl1[0], cl1[1] - 12); c.moveTo(cl1[0], cl1[1]); c.lineTo(cl1[0] + 8, cl1[1]); c.stroke();
    gr = c.createLinearGradient(0, wallB, 0, G.H); gr.addColorStop(0, '#5d6670'); gr.addColorStop(1, '#7d8792'); c.fillStyle = gr; c.fillRect(0, wallB, G.W, G.H - wallB);
    c.strokeStyle = 'rgba(0,0,0,.07)'; for (let x = -3; x <= 3; x += .5) { const a = P3(x, 0, 6), b = P3(x, 0, -.5); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const d1 = P3(-1.7, .75, 1.2), d2 = P3(-.9, 0, 1.2); c.fillStyle = '#6b4a2f'; c.fillRect(d1[0] - 40, d1[1], d2[0] - d1[0] + 40, 12); c.fillStyle = '#4a321f'; c.fillRect(d2[0] - 8, d1[1], 8, d2[1] - d1[1]);
  }); }
  function bin(c, front) { const z = st.dist, seg = 28; const pts = (y, r) => { const o = []; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU; o.push(P3(st.bx + Math.cos(a) * r, y, z + Math.sin(a) * r)); } return o; };
    const top = pts(BH, BR), bot = pts(0, BR * .82), X0 = st.bx;
    if (!front) { c.fillStyle = '#1e2329'; c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); return; }
    const L = P3(X0 - BR, BH, z), R = P3(X0 + BR, BH, z), L2 = P3(X0 - BR * .82, 0, z), R2 = P3(X0 + BR * .82, 0, z); const gr = c.createLinearGradient(L[0], 0, R[0], 0); gr.addColorStop(0, '#5a6470'); gr.addColorStop(.45, '#a9b4c0'); gr.addColorStop(1, '#4a525c');
    c.fillStyle = gr; c.beginPath(); c.moveTo(L[0], L[1]); top.slice(seg / 2).forEach(p => c.lineTo(p[0], p[1])); c.lineTo(R2[0], R2[1]); bot.slice(seg / 2).reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let i = 1; i < 10; i++) { const a = Math.PI + Math.PI * i / 10, p = P3(X0 + Math.cos(a) * BR, BH, z + Math.sin(a) * BR), q = P3(X0 + Math.cos(a) * BR * .82, 0, z + Math.sin(a) * BR * .82); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    c.strokeStyle = '#d5dde6'; c.lineWidth = Math.max(2, top[0][2] * .015); c.beginPath(); top.slice(seg / 2).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  function paper(c, b) { const [x, y, s] = P3(b.x, b.y, b.z), r = Math.max(2, s * RB); const sh = P3(b.x, 0, b.z); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .3, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(b.rot || 0); c.fillStyle = '#f7f5ef'; c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, rr2 = r * (.82 + ((i * 37) % 7) / 30); i ? c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : c.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.fill();
    c.strokeStyle = 'rgba(120,120,110,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-r * .5, -r * .2); c.lineTo(r * .1, r * .1); c.lineTo(r * .4, -r * .4); c.moveTo(-r * .2, r * .5); c.lineTo(r * .2, r * .2); c.stroke(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = office(); c.drawImage(bg, 0, 0, G.W, G.H);
    const fp = fanPos(), fx = fp[0] < G.W / 2 ? -.6 : .6, fr = fp[2] * .2; { c.fillStyle = '#2b2f36'; c.fillRect(fp[0] - 3, fp[1], 6, P3(fx, 0, 2.1)[1] - fp[1]); c.fillStyle = '#2b2f36'; c.beginPath(); c.ellipse(fp[0], P3(fx, 0, 2.1)[1], fr * .6, fr * .15, 0, 0, TAU); c.fill(); c.fillStyle = '#e8edf2'; c.beginPath(); c.arc(fp[0], fp[1], fr * .18, 0, TAU); c.fill(); c.strokeStyle = '#3a3f47'; c.lineWidth = 3; c.beginPath(); c.arc(fp[0], fp[1], fr, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(200,210,220,.5)'; for (let i = 0; i < 4; i++) { const a = G.t * Math.abs(st.wind) * 9 + i * TAU / 4 + .3; c.beginPath(); c.ellipse(fp[0] + Math.cos(a) * fr * .5, fp[1] + Math.sin(a) * fr * .5, fr * .45, fr * .18, a, 0, TAU); c.fill(); } }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; st.parts.forEach(q => { const a = P3(q.x, q.y, q.z), b = P3(q.x - Math.sign(st.wind) * .25, q.y, q.z); c.globalAlpha = Math.min(1, 3 - q.t) * .7; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); c.globalAlpha = 1;
    bin(c, false); st.balls.filter(b => b.in).forEach(b => paper(c, b)); bin(c, true); st.balls.filter(b => !b.in).forEach(b => paper(c, b)); if (st.ready) paper(c, st.ready);
    const wl = st.wind ? (st.wind > 0 ? 'Wind →  ' : 'Wind ←  ') + Math.abs(st.wind).toFixed(1) : 'No wind';
    if (st.hint > 0 && !st.over) { st.hint -= 1 / 60; txt(c, 'Tap the fan for wind · drag the bin to move it', G.W / 2, G.H - 30, { s: 12, w: 600, c: 'rgba(255,255,255,.85)', sh: 1 }); } txt(c, wl, G.W / 2, 108, { s: 15, w: 800, c: st.wind ? '#9fd3ff' : 'rgba(255,255,255,.7)', sh: 1 });
    if (st.ready && G.mode === 'motion') { const a = P3(Math.sin(MO.px * .5) * 1.2, .02, st.ready.z + Math.cos(MO.px * .5) * 1.2), b = P3(0, .02, .4); c.strokeStyle = 'rgba(255,209,102,.7)'; c.setLineDash([4, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); c.setLineDash([]); }
    scoreHud(c, ['IN THE BIN', st.made, '#ffd166'], ['MISSES', st.miss + ' / 3', st.miss === 2 ? '#ff8a8a' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, launch };
  return g;
})();

/* ======================= 8. Darts ======================= */
const darts = (() => {
  const SEG = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], RBD = .2255; let s = 1000, cx = 0, cy = 0, bg = null, st = null;
  const g = { recentre: true, id: 'darts', n: 'Darts', hue: '#ff5c5c', ic: 'gdart', line: 'Eight rounds of three darts. Aim steady, throw clean.',
    tag: 'A real board with doubles, trebles and the bull. Your aim drifts the way a real hand does, so pick your moment. Eight rounds of three darts.',
    how: { touch: 'Hold your finger on the screen and slide to aim (the sight sits above your finger). Lift to throw.', motion: 'Point the phone at the board to aim (turn or tilt it, tip it up and down), then flick it forward to throw. Too soft drops the dart low, too hard sends it high.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  g.lay = () => { s = Math.min(G.W * .47, G.H * .3) / RBD; cx = G.W / 2; cy = G.H * .45; bg = null; };
  g.start = () => { st = { round: 1, dart: 0, sc: 0, rsc: 0, stuck: [], fly: null, aim: [0, 0], touchAim: null, ban: mkBanner('Round 1', '#ffd6d6', { z: 30, d: 1 }), over: false, last: '' }; };
  function scoreAt(x, y) { const r = Math.hypot(x, y); if (r < .00635) return [50, 'Bull!']; if (r < .0159) return [25, 'Outer bull']; if (r > .170) return [0, 'Missed the board'];
    const a = (Math.atan2(x, y) * 180 / Math.PI + 360 + 9) % 360, n = SEG[Math.floor(a / 18)]; if (r > .099 && r < .107) return [n * 3, 'Treble ' + n]; if (r > .162) return [n * 2, 'Double ' + n]; return [n, String(n)]; }
  const sway = () => { const k = [.5, 1, 1.6][G.diff]; return [(Math.sin(G.t * 1.7) * .007 + Math.sin(G.t * 3.1 + 1) * .005) * k, (Math.sin(G.t * 1.3 + 2) * .007 + Math.sin(G.t * 2.7) * .004) * k]; };
  function aimPt() { const w = sway(); if (G.mode === 'motion') return [MO.px * .2 + w[0], MO.py * .2 + w[1]]; const a = st.touchAim || [0, -.3]; return [a[0] + w[0], a[1] + w[1]]; }
  function throwAt(x, y) { if (st.fly || st.over || st.wait) return; st.fly = { x, y, t: 0 }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.touchAim = [(p.x - cx) / s, (cy - (p.y - 80)) / s]; };
  g.move = p => { if (G.mode === 'touch' && st.touchAim) st.touchAim = [(p.x - cx) / s, (cy - (p.y - 80)) / s]; };
  g.up = () => { if (G.mode !== 'touch' || !st.touchAim) return; const [x, y] = aimPt(); throwAt(x + rnd(-.004, .004), y + rnd(-.006, .006)); st.touchAim = null; };
  g.flick = pk => { const r = calib('darts_m', pk.m, 500), [x, y] = aimPt(); throwAt(x + rnd(-.004, .004), y + cl((r - 1) * [.07, .12, .17][G.diff], -.15, .15)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    if (st.fly) { st.fly.t += dt; if (st.fly.t >= .22) { const { x, y } = st.fly, [pts, nm] = scoreAt(x, y); st.fly = null; st.stuck.push([x, y]); st.sc += pts; st.rsc += pts; st.dart++; st.last = nm + (pts ? ' · ' + pts : '');
        if (pts) { SFX.thud(.7); SFX.clack(.4); buzz(15); } else SFX.bounce(.4); if (pts >= 50 || nm.startsWith('Treble 20')) { SFX.cheer(.8); st.ban = mkBanner(nm.toUpperCase(), '#ffd166', { d: 1.1, z: 36 }); }
        if (st.dart >= 3) { st.wait = 1.3; if (!st.ban) st.ban = mkBanner(st.rsc === 180 ? 'ONE HUNDRED AND EIGHTY!' : 'Round ' + st.round + ': ' + st.rsc, st.rsc >= 100 ? '#ffd166' : '#fff', { d: 1.2, z: st.rsc === 180 ? 24 : 32 }); } } }
    if (st.wait) { st.wait -= dt; if (st.wait <= 0) { st.wait = 0; if (st.round >= 8) { st.over = true; G.end({ head: st.sc + ' points', sub: 'Eight rounds, twenty-four darts. Average ' + (st.sc / 8).toFixed(1) + ' a round.', score: st.sc }); }
      else { st.round++; st.dart = 0; st.rsc = 0; st.stuck = []; st.ban = mkBanner('Round ' + st.round, '#ffd6d6', { z: 30, d: .9 }); } } } };
  function board() { return off(c => { const gr = c.createRadialGradient(cx, cy, 10, cx, cy, G.H); gr.addColorStop(0, '#2a2f37'); gr.addColorStop(1, '#0b0d10'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = '#101214'; c.beginPath(); c.arc(cx, cy, RBD * s, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(cx, cy, RBD * s + 6, 0, TAU); c.fill();
    const ring = (r0, r1, cols) => { for (let i = 0; i < 20; i++) { const a0 = (i * 18 - 9 - 90) * Math.PI / 180, a1 = a0 + 18 * Math.PI / 180; c.fillStyle = cols[i % 2]; c.beginPath(); c.arc(cx, cy, r1 * s, a0, a1); c.arc(cx, cy, r0 * s, a1, a0, true); c.fill(); } };
    ring(.0159, .099, ['#141414', '#efe3c2']); ring(.099, .107, ['#d8262f', '#1c8f4a']); ring(.107, .162, ['#141414', '#efe3c2']); ring(.162, .170, ['#d8262f', '#1c8f4a']);
    c.fillStyle = '#1c8f4a'; c.beginPath(); c.arc(cx, cy, .0159 * s, 0, TAU); c.fill(); c.fillStyle = '#d8262f'; c.beginPath(); c.arc(cx, cy, .00635 * s, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,200,200,.6)'; c.lineWidth = 1; [.0159, .099, .107, .162, .170].forEach(r => { c.beginPath(); c.arc(cx, cy, r * s, 0, TAU); c.stroke(); });
    for (let i = 0; i < 20; i++) { const a = (i * 18 - 9 - 90) * Math.PI / 180; c.beginPath(); c.moveTo(cx + Math.cos(a) * .0159 * s, cy + Math.sin(a) * .0159 * s); c.lineTo(cx + Math.cos(a) * .170 * s, cy + Math.sin(a) * .170 * s); c.stroke();
      const b = (i * 18 - 90) * Math.PI / 180; txt(c, String(SEG[i]), cx + Math.cos(b) * .197 * s, cy + Math.sin(b) * .197 * s, { s: Math.max(10, s * .022), w: 800, c: '#f2f2f2' }); } }); }
  function dart(c, x, y, k) { const sx = cx + x * s, sy = cy - y * s; c.save(); c.translate(sx, sy); c.scale(k, k); c.strokeStyle = '#c9ccd1'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, 14); c.stroke();
    c.strokeStyle = '#2b2f36'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 14); c.lineTo(20, 28); c.stroke(); c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(20, 28); c.lineTo(34, 30); c.lineTo(24, 40); c.closePath(); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(20, 28); c.lineTo(22, 44); c.lineTo(28, 36); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); st.stuck.forEach(([x, y]) => dart(c, x, y, 1));
    if (st.fly) { const k = st.fly.t / .22, sx = lerp(0, st.fly.x, k), sy = lerp(-.7, st.fly.y, k); dart(c, sx, sy, 2.4 - k * 1.4); }
    else if (!st.wait && !st.over && (G.mode === 'motion' || st.touchAim)) { const [x, y] = aimPt(), sx = cx + x * s, sy = cy - y * s; c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 9, 0, TAU); c.moveTo(sx - 16, sy); c.lineTo(sx - 5, sy); c.moveTo(sx + 5, sy); c.lineTo(sx + 16, sy); c.moveTo(sx, sy - 16); c.lineTo(sx, sy - 5); c.moveTo(sx, sy + 5); c.lineTo(sx, sy + 16); c.stroke(); }
    else if (!st.wait && !st.over) txt(c, 'Touch and slide to aim, lift to throw', G.W / 2, G.H - 44, { s: 13, w: 600, c: 'rgba(255,255,255,.7)' });
    for (let i = 0; i < 3; i++) { c.fillStyle = i < 3 - st.dart ? '#ff5c5c' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(G.W / 2 - 16 + i * 16, 104, 5, 0, TAU); c.fill(); }
    if (st.last) txt(c, st.last, G.W / 2, G.H - 70, { s: 16, w: 800, c: '#fff', sh: 1 });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['ROUND', st.round + ' / 8']); banner(c, st.ban); };
  g.test = { get st() { return st; }, scoreAt, throwAt };
  return g;
})();

/* ======================= 9. Skee-Ball ======================= */
const skee = (() => {
  const Z0 = -.6, Y0 = 1.1; let f = 500, hor = 300, cxs = 200, bg = null, st = null;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const BP = (u, w) => P3(u, .45 + w * .8, 2.25 + w * .55);   // a point on the sloping target board
  const RINGS = [[.07, 50], [.14, 40], [.21, 30], [.28, 20]], WC = .32, HOLES = [[-.25, .7], [.25, .7]];
  const g = { recentre: true, id: 'skee', n: 'Skee-Ball', hue: '#ffb35c', ic: 'gskee', line: 'Nine balls up the ramp and into the rings.',
    tag: 'Roll nine balls up the lane and off the ramp. The rings score 10 to 50, and the two little corner pockets are worth 100.',
    how: { touch: 'Swipe the ball up the lane. Faster goes higher up the board; angle your swipe for the corner pockets.', motion: 'Hold the phone like the ball, point it at the rings, and bowl it forward with an underarm swing. A harder swing rolls further up the board.' },
    best: { fmt: b => 'Best: ' + b, better: (a, b) => a > b } };
  g.lay = () => { f = Math.min(G.W * 1.5, G.H * .85); hor = G.H * .3; cxs = G.W / 2; bg = null; };
  g.start = () => { st = { left: 9, sc: 0, ball: null, ban: null, lights: 0, over: false, log: [] }; };
  function roll(r, lat) { if (st.ball || st.over || !st.left) return; st.left--; const k = Math.pow(cl(r, .3, 2.5), [.6, .8, 1][G.diff]), w = (k - .744) * 1.25 + rnd(-.015, .015), u = Math.tan(lat) * 3.4 + rnd(-.015, .015);
    st.ball = { t: 0, k, u: cl(u, -.6, .6), w, x0: 0, ph: 'lane' }; SFX.roll(.8); buzz(8); }
  g.down = p => { st.sw = p; };
  g.up = (p, sw) => { if (!st.sw || G.mode !== 'touch' || sw.dy > -40 || sw.vy > -200) return; st.sw = null; roll(calib('skee_t', -sw.vy / G.H, 2.3), Math.atan2(sw.vx, -sw.vy) * .22); };
  g.flick = pk => roll(calib('skee_m', pk.m, 450), aimBefore(300) * .1);
  function land(b) { let pts = 0, nm = ''; const { u, w } = b;
    if (w < -.02) { nm = 'Didn’t make the ramp'; } else if (w > .86 || Math.abs(u) > .38) { nm = 'Bounced out'; }
    else { const hole = HOLES.find(([hu, hw]) => Math.hypot(u - hu, w - hw) < .05); if (hole) { pts = 100; nm = '100!'; }
      else { const d = Math.hypot(u, w - WC), rg = RINGS.find(([r]) => d < r); pts = rg ? rg[1] : 10; nm = String(pts); } }
    b.pts = pts; st.sc += pts; st.log.push(pts); if (pts >= 50) { SFX.cheer(pts >= 100 ? 1.1 : .7); st.lights = 1.5; buzz(35); } else if (pts) SFX.clack(.6); else SFX.groan();
    st.ban = mkBanner(nm, pts >= 50 ? '#ffd166' : pts ? '#fff' : '#ff9a9a', { d: 1, z: pts >= 50 ? 44 : 32, y: G.H * .2 }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.lights = Math.max(0, st.lights - dt); const b = st.ball; if (!b) return;
    b.t += dt; const laneT = .85 / b.k;
    if (b.ph === 'lane' && b.t >= laneT) { b.ph = b.w < -.02 ? 'back' : 'air'; b.t = 0; if (b.ph === 'air') SFX.thud(.4); }
    else if (b.ph === 'air' && b.t >= .42) { b.ph = 'drop'; b.t = 0; land(b); }
    else if (b.ph === 'back' && b.t >= .9) { b.ph = 'drop'; b.t = 0; land(b); }
    else if (b.ph === 'drop' && b.t >= .8) { st.ball = null; if (!st.left && !st.over) { st.over = true; G.end({ head: st.sc + ' points', sub: st.log.join(' · '), score: st.sc }); } } };
  function cabinet() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#120a1f'); gr.addColorStop(1, '#05030a'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const quad = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); };
    quad([P3(-.7, 0, -.5), P3(.7, 0, -.5), P3(.7, .45, 2.25), P3(-.7, .45, 2.25)], '#2a1840');
    quad([P3(-.32, .02, -.5), P3(.32, .02, -.5), P3(.32, .45, 2.0), P3(-.32, .45, 2.0)], '#b8834f');
    c.strokeStyle = 'rgba(80,40,10,.25)'; for (let x = -.3; x <= .3; x += .06) { const a = P3(x, .02, -.5), b = P3(x, .45, 2.0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    quad([P3(-.32, .45, 2.0), P3(.32, .45, 2.0), P3(.32, .5, 2.25), P3(-.32, .5, 2.25)], '#8a5a30');
    quad([BP(-.4, -.05), BP(.4, -.05), BP(.4, .95), BP(-.4, .95)], '#1d2a4a');
    for (let k = RINGS.length; k >= 0; k--) { const r = k === RINGS.length ? .35 : RINGS[k][0], col = ['#ffd166', '#ff8a3d', '#e04f8f', '#7b5cff', '#2bb3c0'][k]; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, p = BP(Math.cos(a) * r, WC + Math.sin(a) * r); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.fill();
      c.fillStyle = '#0b0f1a'; c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, rr2 = (k === RINGS.length ? .35 : RINGS[k][0]) - .025, p = BP(Math.cos(a) * rr2, WC + Math.sin(a) * rr2); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.fill(); }
    c.fillStyle = '#0b0f1a'; const bh = BP(0, WC); c.beginPath(); c.ellipse(bh[0], bh[1], bh[2] * .05, bh[2] * .04, 0, 0, TAU); c.fill();
    [[.105, 50], [.175, 40], [.245, 30], [.315, 20]].forEach(([r, v]) => { const p = BP(0, WC + r); txt(c, String(v), p[0], p[1] - 2, { s: Math.max(9, p[2] * .045), w: 900, c: '#fff' }); }); const t10 = BP(0, -.02); txt(c, '10', t10[0], t10[1] - 6, { s: Math.max(9, t10[2] * .05), w: 900 });
    HOLES.forEach(([u, w]) => { const p = BP(u, w); c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(p[0], p[1], p[2] * .065, p[2] * .05, 0, 0, TAU); c.fill(); c.fillStyle = '#0b0f1a'; c.beginPath(); c.ellipse(p[0], p[1], p[2] * .045, p[2] * .035, 0, 0, TAU); c.fill(); txt(c, '100', p[0], p[1] - p[2] * .08, { s: Math.max(8, p[2] * .04), w: 900, c: '#ffd166' }); });
    c.strokeStyle = 'rgba(160,110,255,.8)'; c.lineWidth = 3; c.beginPath(); [BP(-.42, -.05), BP(-.42, .97), BP(.42, .97), BP(.42, -.05)].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = cabinet(); c.drawImage(bg, 0, 0, G.W, G.H);
    if (st.lights > 0) { c.fillStyle = `rgba(255,209,102,${(Math.sin(G.t * 30) * .5 + .5) * .18 * st.lights})`; c.fillRect(0, 0, G.W, G.H); }
    const b = st.ball; let pos = null, rad = .045;
    if (!b && st.left && !st.over) pos = P3(0, .07, .8);
    if (b) { if (b.ph === 'lane') { const k = b.t / (.85 / b.k); pos = P3(lerp(0, b.u * .75, k), lerp(.07, .5, k) + .05, lerp(.8, 2.05, k)); }
      else if (b.ph === 'air') { const k = b.t / .42, e = BP(b.u, b.w), s0 = P3(b.u * .75, .55, 2.05); pos = [lerp(s0[0], e[0], k), lerp(s0[1], e[1], k) - Math.sin(k * Math.PI) * e[2] * .25, lerp(s0[2], e[2], k)]; }
      else if (b.ph === 'back') { const k = b.t / .9, q = Math.sin(k * Math.PI); pos = P3(b.u * .6 * q, .07 + .4 * q, lerp(.8, 1.7, q)); }
      else if (b.ph === 'drop') { const e = b.w >= -.02 && b.w <= .86 ? BP(b.u, b.w) : P3(b.u, .1, 1.6); pos = [e[0], e[1] + b.t * 20, e[2]]; rad = .045 * Math.max(0, 1 - b.t / .5); } }
    if (pos && rad > 0) { const r = Math.max(2, pos[2] * rad); const gr = c.createRadialGradient(pos[0] - r * .3, pos[1] - r * .35, r * .1, pos[0], pos[1], r); gr.addColorStop(0, '#fff5e8'); gr.addColorStop(1, '#a9773f'); c.fillStyle = gr; c.beginPath(); c.arc(pos[0], pos[1], r, 0, TAU); c.fill(); }
    if (G.mode === 'motion' && !st.ball && !st.over) { const p = BP(Math.tan(MO.px * .1) * 3.4, WC); c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], 10, 0, TAU); c.stroke(); }
    for (let i = 0; i < 9; i++) { c.fillStyle = i < st.left ? '#ffb35c' : 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(G.W / 2 - 64 + i * 16, G.H - 30, 5, 0, TAU); c.fill(); }
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['BALLS', st.left]); banner(c, st.ban); };
  g.test = { get st() { return st; }, roll };
  return g;
})();

/* ======================= 10. Fishing =======================
   Five places to fish, one set of moves. Point the phone to aim and flick it forward to cast (a gentle flick lands close, a
   big one goes far). When it bites, jerk the phone up to strike; tip it back to reel and lean it against the fish's runs.
   Lake: from a dock. Fly fishing: wading a river, the fly drifts with the current and trout rise to it. Tuna, Marlin and
   Shark: off the back of a boat in open water, trolling; set the boat's speed to what your fish likes, then fight big fish
   that take line, jump and throw the hook if you don't ease off. The clock only starts once your first cast lands, so the
   first casts are practice, and Recast reels in any time. ===== */
const fish = (() => {
  let st = null, bg = null, hz = 250, F = 300, cx = 0, M = null;
  /* species: name, weight range (kg), colour, how common, strength, and for the sea: favourite trolling speed (knots), jumper */
  const MODES = [
    { n: 'Lake', scene: 'lake', time: 90, z: [3.6, 27], Z0: 2.4, line: 0,
      sp: [['Bluegill', [.1, .4], '#5f8fbf', 30, .5], ['Yellow perch', [.15, .6], '#c9b347', 24, .55], ['Rainbow trout', [.4, 2.6], '#c98aa0', 16, .8], ['Largemouth bass', [.5, 3.2], '#5c8a4a', 14, .85],
        ['Channel catfish', [1, 8], '#6b6458', 8, 1.1], ['Northern pike', [1.5, 9], '#6f8f55', 6, 1.25], ['Golden carp', [2, 7], '#e0a526', 2, 1]],
      tag: 'Ninety seconds on the lake, from the dock. Cast near the fish shadows, wait for the bite, strike, then fight it in without snapping the line. Bigger fish live further out.' },
    { n: 'Fly fishing', scene: 'river', time: 90, z: [4, 18], Z0: 2.2, line: 0,
      sp: [['Brook trout', [.2, 1.1], '#7f6a3a', 26, .7], ['Rainbow trout', [.4, 3], '#c98aa0', 24, .85], ['Brown trout', [.5, 4.5], '#9a6b35', 18, .95], ['Cutthroat trout', [.3, 2.5], '#b8794a', 14, .8],
        ['Grayling', [.2, 1.4], '#7c8a9a', 12, .7], ['Golden trout', [.3, 1.5], '#e8b33a', 3, .9]],
      tag: 'Wading a mountain river. Your fly drifts downstream with the current; trout rise to snatch it off the surface, so strike the moment you see the splash. Recast when the drift runs out.' },
    { n: 'Tuna', scene: 'sea', time: 150, z: [10, 60], Z0: 4, line: 160, boat: [3, 7.5],
      sp: [['Skipjack tuna', [2, 9], '#3f5f8a', 30, .9, 7.5], ['Albacore', [8, 28], '#4a6a8f', 22, 1, 7], ['Yellowfin tuna', [15, 95], '#3d5f99', 18, 1.25, 6.5], ['Bluefin tuna', [60, 320], '#2c4a7a', 6, 1.5, 5.5]],
      tag: 'Trolling for tuna off the back of a boat. Keep the boat around 5 to 8 knots, let your lure out into the wake, and hold on: big tuna dive deep and take line.' },
    { n: 'Marlin', scene: 'sea', time: 150, z: [12, 60], Z0: 4, line: 200, boat: [3, 9],
      sp: [['Sailfish', [22, 55], '#3a6aa0', 26, 1.1, 7, 1], ['White marlin', [25, 65], '#4a72a5', 24, 1.15, 7.5, 1], ['Striped marlin', [50, 125], '#3f62a8', 18, 1.3, 8, 1], ['Blue marlin', [90, 450], '#2a4f96', 8, 1.6, 8.5, 1]],
      tag: 'Big-game fishing. Marlin like a fast boat, 7 to 9 knots. When one jumps, ease off the line or it throws the hook. The biggest blue marlin can take every metre you have.' },
    { n: 'Shark', scene: 'sea', time: 150, z: [8, 45], Z0: 4, line: 150, boat: [1, 4],
      sp: [['Blue shark', [30, 160], '#3a5f9a', 28, 1.1, 1.5], ['Thresher shark', [80, 260], '#596b7d', 18, 1.3, 3], ['Shortfin mako', [50, 300], '#3c5a86', 14, 1.5, 5, 1], ['Hammerhead', [80, 350], '#6b7480', 12, 1.4, 1.5], ['Tiger shark', [150, 450], '#7a7f68', 6, 1.6, 1]],
      tag: 'Slow down, 0 to 3 knots, and drift a bait behind the boat. Sharks are heavy and stubborn; makos are fast and jump. Every shark is tagged and released.' }];
  const g = { id: 'fish', n: 'Fishing', hue: '#4fb3a9', ic: 'gfish', line: 'A lake, a river, and the open sea: tuna, marlin and sharks.',
    modes: MODES.map(m => ({ n: m.n, tag: m.tag,
      how: { touch: 'Drag to aim, then swipe up to cast: quick goes far, slow stays close. Tap to strike when it bites. Hold to reel; slide the opposite way to the fish when it runs.' + (m.scene === 'sea' ? ' Tap + and − to set the boat’s speed.' : '') + ' Recast any time.',
        motion: 'Hold the phone like a rod. Point it to aim, then flick it forward to cast: gentle lands close, hard goes far. When it bites, jerk the phone up. Tip it back to reel, and lean it against the fish when it runs.' + (m.scene === 'sea' ? ' Tap + and − to set the boat’s speed.' : '') + ' The clock starts when your first cast lands.' },
      best: { fmt: b => 'Best haul: ' + (b >= 100 ? Math.round(b) : b.toFixed(1)) + ' kg', better: (a, b) => a > b } })),
    tag: '', how: {}, best: { fmt: b => 'Best haul: ' + b.toFixed(1) + ' kg', better: (a, b) => a > b } };
  const AIM = .46, sea = () => M.scene === 'sea';
  g.lay = () => { M = MODES[G.gm] || MODES[0]; hz = G.H * (sea() ? .34 : .3); F = G.W * .95; cx = G.W / 2; bg = null; };
  const P = (x, z) => { const k = F / z; return [cx + x * k, hz + (G.H - hz) * (M.Z0 / z), k]; };
  const SPS = () => M.sp.map(a => ({ n: a[0], w: a[1], c: a[2], p: a[3], s: a[4], kn: a[5], jump: !!a[6] }));
  const likes = sp => !sea() ? 1 : Math.exp(-Math.pow((st.kn - sp.kn) / 1.6, 2));   /* how much this fish likes the boat's speed */
  const pickSp = z => { const L = SPS(), far = cl((z - M.z[0]) / (M.z[1] - M.z[0]), 0, 1), wt = s2 => s2.p * (1 + far * s2.s * 1.6) * (sea() ? .15 + likes(s2) : 1), t = L.reduce((a, s2) => a + wt(s2), 0); let r = Math.random() * t; return L.find(s2 => (r -= wt(s2)) < 0) || L[0]; };
  const newFish = () => { const z = rnd(M.z[0] + 1, M.z[1] - 1), sp = pickSp(z); return { sp, z, x: rnd(-.42, .42) * z, vx: rnd(-.5, .5), vz: rnd(-.4, .4), w: Math.round(rnd(...sp.w) * (1 + cl((z - M.z[0]) / (M.z[1] - M.z[0]), 0, 1) * .35) * 10) / 10, turn: rnd(1, 4), lie: rnd(0, 6) }; };
  g.start = () => { M = MODES[G.gm] || MODES[0]; st = { left: M.time, clock: false, kg: 0, catches: [], ph: 'ready', lx: 0, lz: 8, bob: 0, t: 0, hooked: null, ten: .3, slack: 0, over: 0, ban: null, nib: 0, hold: false, aimT: 0, steer: 0, run: 0,
    kn: sea() ? (M.boat[0] + M.boat[1]) / 2 : 0, wake: 0, out: 0, jump: 0, dragT: 0, casts: 0, pads: Array.from({ length: 6 }, () => [rnd(-.4, .4), rnd(5, 20)]), rocks: Array.from({ length: 5 }, () => [rnd(-.45, .45), rnd(5, 16)]) };
    st.fish = Array.from({ length: sea() ? 10 : 12 }, newFish); st.ban = mkBanner(M.n, '#7dffb0', { sub: 'Practice casts first: the clock waits', z: 30, d: 2.6, y: G.H * .2 }); };
  const aimNow = () => G.mode === 'motion' ? MO.px : st.aimT;
  function cast(r, aim) { if (st.ph !== 'ready') return; const z = cl(M.z[0] + (M.z[1] - M.z[0]) * .42 * r + rnd(-.6, .6), M.z[0], M.z[1] - .5), a = cl(aim, -1, 1) * AIM;
    st.lz = z; st.lx = Math.tan(a) * z; st.ph = 'fly'; st.t = 0; st.casts++; SFX.whoosh(); buzz(8); }
  function recast() { if (!/fly|wait|bite/.test(st.ph)) return; if (st.hooked) st.hooked.vx = 2; st.hooked = null; st.ph = 'ready'; SFX.roll(.6); st.ban = mkBanner('Reeled in', '#fff', { z: 18, d: .7, y: G.H * .2 }); }
  function strike() { if (st.ph === 'bite') { st.ph = 'fight'; st.ten = .45; st.slack = 0; st.over = 0; st.hooked.stam = 1; st.run = 0; st.rt = .6; st.jump = 0; SFX.clack(.9); SFX.thud(.8); buzz(40);
      st.ban = mkBanner(sea() ? 'Fish on! Big one' : 'Fish on!', '#7dffb0', { z: 34, d: .9, y: G.H * .2 }); }
    else if (st.ph === 'wait') recast(); }
  /* on-screen buttons: Recast, and the boat's speed at sea */
  const btns = () => { const b = []; if (/fly|wait|bite/.test(st.ph)) b.push({ k: 'recast', x: 16, y: G.H * .74, w: 104, h: 40, t: '⟲ Recast' });
    if (sea()) { b.push({ k: 'up', x: G.W - 64, y: G.H * .46, w: 50, h: 46, t: '+' }); b.push({ k: 'dn', x: G.W - 64, y: G.H * .46 + 96, w: 50, h: 46, t: '−' }); } return b; };
  const hitBtn = p => btns().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  g.down = p => { const b = hitBtn(p); if (b) { st.sw = null; if (b.k === 'recast') recast(); else { st.kn = cl(st.kn + (b.k === 'up' ? 1 : -1), 0, 10); SFX.tick(.8); } st.btn = true; return; } st.btn = false;
    st.sw = p; st.dx0 = p.x; st.a0 = st.aimT; if (G.mode === 'touch') { if (st.ph === 'bite') strike(); st.hold = true; } };
  g.move = p => { if (G.mode !== 'touch' || !st.sw || st.btn) return; const d = (p.x - st.dx0) / (G.W * .4); if (st.ph === 'ready') st.aimT = cl(st.a0 + d, -1, 1); if (st.ph === 'fight') st.steer = cl(d * 1.4, -1, 1); };
  g.up = (p, sw) => { st.hold = false; st.steer = 0; if (st.btn) { st.btn = false; return; }
    if (G.mode === 'touch' && st.ph === 'ready' && sw.dy < -40 && sw.vy < -150) cast(calib('fish_t2', -sw.vy / G.H, 2.2), cl(st.aimT + sw.dx / (G.W * .6), -1, 1)); };
  g.flick = pk => { if (st.ph === 'ready') cast(calib('fish_m3', pk.m, 480), aimBefore(260)); else if (st.ph === 'bite') strike(); else if (st.ph === 'wait' && pk.m > 380) recast(); };
  function lose(msg) { st.ph = 'ready'; st.hooked = null; SFX.groan(); buzz(60); st.ban = mkBanner(msg, '#ff9a9a', { z: 26, d: 1.5, y: G.H * .2 }); }
  function land(fh) { st.show = { fh, t: 2.6 }; st.kg += fh.w; st.catches.push(fh); st.fish[st.fish.indexOf(fh)] = newFish(); st.ph = 'ready'; st.hooked = null; SFX.chime(); if (/Golden|Blue marlin|Bluefin|Tiger/.test(fh.sp.n) || fh.w > (sea() ? 150 : 4)) SFX.cheer(1); buzz(60);
    st.ban = null; }
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.t += dt; st.wake += dt * (1 + st.kn * .5); if (st.show) { st.show.t -= dt; if (st.show.t <= 0) st.show = null; }
    if (st.clock && !st.done) { st.left -= dt; if (st.left <= 0 && st.ph !== 'fight') { st.left = 0; st.done = true; SFX.buzzer(); const best = st.catches.slice().sort((a, b) => b.w - a.w)[0];
      setTimeout(() => G.end({ head: (st.kg >= 100 ? Math.round(st.kg) : st.kg.toFixed(1)) + ' kg of fish', sub: st.catches.length ? st.catches.length + ' caught. Biggest: a ' + (best.w >= 100 ? Math.round(best.w) : best.w.toFixed(1)) + ' kg ' + best.sp.n.toLowerCase() + '.' : sea() ? 'Nothing this time. Match the boat speed to the fish you’re after.' : 'Nothing this time. Cast closer to the fish shadows.', score: Math.round(st.kg * 10) / 10 }), 800); } }
    st.fish.forEach(fh => { if (fh === st.hooked) return; fh.turn -= dt; if (fh.turn <= 0) { fh.turn = rnd(1.5, 4); fh.vx = rnd(-.7, .7); fh.vz = rnd(-.5, .5); } fh.x += fh.vx * dt; fh.z = cl(fh.z + fh.vz * dt, M.z[0] + .5, M.z[1] - .5);
      const lim = fh.z * .44; if (Math.abs(fh.x) > lim) { fh.x = Math.sign(fh.x) * lim; fh.vx = -fh.vx; } });
    if (st.ph === 'ready') st.aim = lerp(st.aim || 0, aimNow(), Math.min(1, dt * 10));
    if (st.ph === 'fly') { if (st.t > .5 + st.lz / (sea() ? 90 : 40)) { st.ph = 'wait'; st.t = 0; st.nib = 0; SFX.bounce(.5); st.splash = 1; if (!st.clock) { st.clock = true; st.ban = mkBanner('Clock’s running!', '#ffd166', { z: 22, d: 1, y: G.H * .2 }); } } return; }
    st.splash = Math.max(0, (st.splash || 0) - dt * 1.6);
    if (M.scene === 'river' && /wait|bite/.test(st.ph)) { st.lx += 1.1 * dt; if (st.lx > st.lz * .5) { st.ph = 'ready'; if (st.hooked) st.hooked = null; st.ban = mkBanner('Drift over. Recast!', '#fff', { z: 20, d: 1, y: G.H * .2 }); } }
    if (sea() && /wait|bite/.test(st.ph)) { st.lx = lerp(st.lx, 0, dt * .4); }   /* the lure tracks into the wake behind the boat */
    if (st.ph === 'wait') {
      if (!st.hooked) { const R = sea() ? 24 : M.scene === 'river' ? [2.4, 2, 1.6][G.diff] : [7, 6, 5][G.diff];
        const c = st.fish.map(fh => [fh, Math.hypot(fh.x - st.lx, fh.z - st.lz)]).filter(([, d]) => d < R).sort((a, b) => a[1] - b[1])[0];
        const rate = (sea() ? .55 * (c ? .25 + likes(c[0].sp) * 1.4 : 0) : M.scene === 'river' ? 1.7 : 1.5) * [1.15, 1, .85][G.diff];
        if (c && Math.random() < dt * rate) { st.hooked = c[0]; st.nib = M.scene === 'lake' ? (Math.random() * 2.2 | 0) : 0; st.nt = rnd(.3, .7); if (M.scene === 'river') { st.ph = 'bite'; st.t = 0; st.bob = 1; st.splash = 1; SFX.pop(); buzz(25); } } }
      else { const fh = st.hooked, dx = st.lx - fh.x, dz = st.lz - fh.z, d = Math.hypot(dx, dz), v = sea() ? 9 : 2.6; if (d > 1e-6) { fh.x += dx / d * Math.min(d, dt * v); fh.z += dz / d * Math.min(d, dt * v); }
        if (d < .5) { st.nt -= dt; if (st.nt <= 0) { if (st.nib > 0) { st.nib--; st.bob = .35; SFX.tick(.5); st.nt = rnd(.3, .7); } else { st.ph = 'bite'; st.t = 0; st.bob = 1; SFX.thud(.7); if (sea()) SFX.drop(); buzz(30); if (sea()) st.ban = mkBanner('Strike! Jerk the rod!', '#ffd166', { z: 26, d: .8, y: G.H * .2 }); } } } } }
    if (st.ph === 'bite') { st.bob = 1; if (st.t > [1.3, .85, .6][G.diff] * (M.scene === 'river' ? .8 : sea() ? 1.4 : 1)) { st.hooked.x += 2; st.hooked = null; st.ph = M.scene === 'river' ? 'wait' : 'wait'; st.ban = mkBanner(M.scene === 'river' ? 'Missed the rise' : 'Too slow, bait stolen', '#ff9a9a', { z: 22, d: 1.1, y: G.H * .2 }); } }
    st.bob = Math.max(0, st.bob - dt * 1.5);
    if (st.ph === 'fight') { const fh = st.hooked, big = sea() ? cl(Math.log10(fh.w + 1) / 2.6, .3, 1) : cl(fh.w / 6, .2, 1);
      /* runs to one side or straight out; leaning the rod against a side run tires the fish and eases the line */
      st.rt -= dt; if (st.rt <= 0) { st.rt = rnd(1, 2.6); const r = Math.random(); st.run = r < .25 ? 0 : r < .5 && sea() ? 2 : (Math.random() < .5 ? -1 : 1) * rnd(.6, 1); if (st.run) { buzz(30); SFX.thud(.5); }
        if (fh.sp.jump && Math.random() < .35 && !st.jump) { st.jump = 1.2; SFX.pop(); st.ban = mkBanner('It’s jumping! Ease off!', '#ffd166', { z: 26, d: 1, y: G.H * .2 }); } }
      const burst = .5 + .5 * Math.sin(st.t * (1.3 + fh.sp.s)) * Math.sin(st.t * .7 + 1), pull = big * fh.stam * (.45 + burst * .8) * [.75, 1, 1.25][G.diff], side = st.run === 2 ? 0 : st.run;
      const steer = G.mode === 'motion' ? cl(MO.tx * 1.4, -1, 1) : st.steer, counter = side ? cl(-steer * Math.sign(side), -1, 1) : 0;
      const u = G.mode === 'motion' ? cl(MO.ty * 1.6 + .05, 0, 1) : st.hold ? 1 : 0, boatDrag = sea() ? Math.max(0, st.kn - 3) * .05 : 0;
      const tgt = .12 + u * .55 + pull * .5 + Math.abs(side) * pull * .35 + (st.run === 2 ? pull * .3 : 0) - Math.max(0, counter) * .16 + Math.max(0, -counter) * .12 + boatDrag;
      st.ten = lerp(st.ten, tgt, Math.min(1, dt * 4)); st.u = u; st.pull = pull; st.counter = counter;
      const rate = sea() ? 4.2 : 2.6, run = st.run === 2 ? pull * 7 : 0;   /* a straight run strips line off the reel */
      const reel = (u * rate - pull * (sea() ? 3 : 2) - run) * dt * (st.ten > .12 ? 1 : 0); st.lz = cl(st.lz - reel, 2.6, sea() ? 400 : M.z[1] + 2);
      st.lx += side * pull * dt * (sea() ? 4 : 2.2) * (1 - Math.max(0, counter) * .7); st.lx = cl(st.lx, -st.lz * .5, st.lz * .5); st.lx *= 1 - dt * .15 * Math.max(0, counter);
      fh.x = st.lx; fh.z = st.lz; fh.stam = Math.max(.15, fh.stam - st.ten * dt * (.09 + Math.max(0, counter) * .08) / Math.max(.4, sea() ? big * 2.2 : fh.w / 3));
      /* the line singing off the reel: a drag that screams louder the harder the fish pulls */
      if (reel < 0 || st.ten > .75) { st.dragT -= dt; if (st.dragT <= 0) { st.dragT = .045; gsnd(() => hiss('bandpass', 2600 + st.ten * 1800, null, .05, .1 + st.ten * .2, 0, 6)); } }
      if (st.jump > 0) { st.jump -= dt; if (st.ten > .85 && Math.random() < dt * 2.2) { st.jump = 0; return lose('It threw the hook!'); } }
      if (st.ten > 1) { st.over += dt; if (Math.random() < dt * 8) SFX.tick(.6); } else st.over = Math.max(0, st.over - dt); if (st.ten < .16) st.slack += dt; else st.slack = Math.max(0, st.slack - dt);
      if (st.over > [1.4, .8, .55][G.diff] * (sea() ? 1.3 : 1)) lose('Snap! The line broke'); else if (st.slack > 2.6) lose('Slack line, it got away'); else if (sea() && st.lz > M.line) lose('Spooled! It took all your line');
      else if (st.lz < (sea() ? 6 : 3.2)) land(fh);
      if (Math.random() < dt * 5 * u) SFX.tick(.3); } };
  /* ---------- scenery ---------- */
  function lake() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#6fb6ea'); gr.addColorStop(1, '#f6dcb4'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = 'rgba(255,244,214,.95)'; c.beginPath(); c.arc(G.W * .78, hz * .42, 22, 0, TAU); c.fill();
    c.fillStyle = '#7d93a3'; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= G.W; x += 16) c.lineTo(x, hz - 26 - Math.sin(x * .018) * 16 - Math.sin(x * .05) * 5); c.lineTo(G.W, hz); c.fill();
    c.fillStyle = '#2f5a3a'; for (let x = -4; x <= G.W + 4; x += 7) { const h = 8 + Math.random() * 18; c.beginPath(); c.moveTo(x - 5, hz + 1); c.lineTo(x, hz - h); c.lineTo(x + 5, hz + 1); c.fill(); }
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#9cc9cf'); gr.addColorStop(.18, '#3f8b98'); gr.addColorStop(.6, '#1f5a6c'); gr.addColorStop(1, '#0f3343'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    c.fillStyle = 'rgba(255,240,200,.12)'; c.beginPath(); c.moveTo(G.W * .74, hz); c.lineTo(G.W * .82, hz); c.lineTo(G.W * 1.05, G.H); c.lineTo(G.W * .55, G.H); c.fill();
    const dy = G.H * .9; gr = c.createLinearGradient(0, dy, 0, G.H); gr.addColorStop(0, '#8a6440'); gr.addColorStop(1, '#5a3d22'); c.fillStyle = gr; c.beginPath(); c.moveTo(G.W * .12, dy); c.lineTo(G.W * .88, dy); c.lineTo(G.W * 1.1, G.H); c.lineTo(-G.W * .1, G.H); c.fill();
    c.strokeStyle = 'rgba(40,25,10,.45)'; c.lineWidth = 1.5; for (let i = 1; i < 9; i++) { const k = i / 9; c.beginPath(); c.moveTo(G.W * (.12 + .76 * k), dy); c.lineTo(G.W * (-.1 + 1.2 * k), G.H); c.stroke(); } }); }
  function river() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#8cc8f0'); gr.addColorStop(1, '#dff0f5'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = '#9aa8b5'; c.beginPath(); c.moveTo(0, hz * .9); c.lineTo(G.W * .25, hz * .35); c.lineTo(G.W * .45, hz * .7); c.lineTo(G.W * .7, hz * .25); c.lineTo(G.W, hz * .8); c.lineTo(G.W, hz); c.lineTo(0, hz); c.fill();
    c.fillStyle = '#eef4f8'; [[.25, .35], [.7, .25]].forEach(([x, y]) => { c.beginPath(); c.moveTo(G.W * x, hz * y); c.lineTo(G.W * x - 18, hz * y + 22); c.lineTo(G.W * x + 16, hz * y + 20); c.fill(); });
    c.fillStyle = '#244a2e'; for (let x = -4; x <= G.W + 4; x += 6) { const h = 14 + Math.random() * 30; c.beginPath(); c.moveTo(x - 5, hz + 1); c.lineTo(x, hz - h); c.lineTo(x + 5, hz + 1); c.fill(); }
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#a9d3c8'); gr.addColorStop(.3, '#4f9a8f'); gr.addColorStop(1, '#2a5f5a'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    c.fillStyle = '#7b8a5a'; c.beginPath(); c.moveTo(0, hz); c.lineTo(G.W * .12, hz); c.lineTo(-G.W * .2, G.H); c.lineTo(0, G.H); c.fill(); c.beginPath(); c.moveTo(G.W, hz); c.lineTo(G.W * .88, hz); c.lineTo(G.W * 1.2, G.H); c.lineTo(G.W, G.H); c.fill(); }); }
  function seaBg() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#3f8fd8'); gr.addColorStop(1, '#cfe8f6'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = 'rgba(255,255,255,.85)'; [[.2, .3, 40], [.62, .22, 55], [.85, .4, 30]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(G.W * x, hz * y, r, r * .35, 0, 0, TAU); c.ellipse(G.W * x + r * .5, hz * y - 6, r * .6, r * .3, 0, 0, TAU); c.fill(); });
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#2f7fb8'); gr.addColorStop(.25, '#14588f'); gr.addColorStop(1, '#062a4a'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    /* the stern of the boat */
    const dy = G.H * .88; gr = c.createLinearGradient(0, dy, 0, G.H); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(1, '#c9d2da'); c.fillStyle = gr; c.beginPath(); c.moveTo(G.W * .02, dy + 8); c.quadraticCurveTo(G.W * .5, dy - 14, G.W * .98, dy + 8); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill();
    c.fillStyle = '#2a3440'; c.fillRect(G.W * .02, dy + 6, G.W * .96, 4); c.fillStyle = '#9aa4ad'; [.22, .78].forEach(x => { c.beginPath(); c.arc(G.W * x, dy + 2, 7, 0, TAU); c.fill(); }); }); }
  function fishD(c, fh, a) { const [x, y, k] = P(fh.x, fh.z), L = (sea() ? .5 + Math.cbrt(fh.w) * .35 : .55 + fh.w * .13) * k, dir = fh === st.hooked && st.ph === 'fight' ? Math.sign(st.run === 2 ? 1 : st.run || 1) : fh.vx >= 0 ? 1 : -1;
    if (M.scene === 'river' && fh !== st.hooked && Math.sin(G.t * .8 + fh.lie) < .4) return;   /* trout hide in the current; you see them now and then */
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir, 1); c.fillStyle = fh === st.hooked && st.ph === 'fight' ? fh.sp.c : sea() ? '#031a2e' : '#0b2733'; c.beginPath(); c.ellipse(0, 0, L / 2, L / 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-L / 2 + 1, 0); c.lineTo(-L / 2 - L / 4, -L / 7 + Math.sin(G.t * 10) * L * .05); c.lineTo(-L / 2 - L / 4, L / 7 + Math.sin(G.t * 10) * L * .05); c.fill(); c.restore(); }
  /* a proper fish, drawn side-on: tuna (finlets, sickle tail), shark (tall dorsal, long upper tail), marlin and sailfish (bill), and the rest */
  function art(c, sp, x, y, L, dir, alpha) { const n = sp.n, kind = /tuna|Albacore|Skipjack/i.test(n) ? 'tuna' : /shark|mako|Hammer|Thresher/i.test(n) ? 'shark' : /marlin|Sailfish/i.test(n) ? 'marlin' : 'fish';
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(dir, 1); const H = L * (kind === 'tuna' ? .27 : kind === 'shark' ? .2 : kind === 'marlin' ? .17 : .25), top = sp.c;
    const gr = c.createLinearGradient(0, -H, 0, H); gr.addColorStop(0, top); gr.addColorStop(.48, top); gr.addColorStop(.56, '#cfd8e2'); gr.addColorStop(1, '#f2f5f8'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(L * .5, 0); c.bezierCurveTo(L * .42, -H * 1.1, -L * .15, -H * 1.1, -L * .38, -H * .18); c.lineTo(-L * .44, 0); c.lineTo(-L * .38, H * .18); c.bezierCurveTo(-L * .15, H * 1.05, L * .42, H * 1.05, L * .5, 0); c.fill();   /* body */
    c.fillStyle = top; c.beginPath();
    if (kind === 'shark') { c.moveTo(-L * .42, 0); c.lineTo(-L * .62, -H * 2.1); c.lineTo(-L * .54, -H * .1); c.lineTo(-L * .58, H * 1.1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(L * .08, -H * .85); c.lineTo(-L * .06, -H * 2.2); c.lineTo(-L * .12, -H * .8); c.fill();
      c.beginPath(); c.moveTo(L * .18, H * .6); c.lineTo(L * .02, H * 1.7); c.lineTo(-L * .02, H * .7); c.fill(); if (/Hammer/.test(n)) { c.fillRect(L * .44, -H * .9, L * .06, H * 1.8); } c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 5; i++) c.fillRect(L * (.28 - i * .03), -H * .35, 1.5, H * .7); }
    else { c.moveTo(-L * .42, 0); c.lineTo(-L * .62, -H * (kind === 'tuna' ? 1.9 : 1.6)); c.lineTo(-L * .52, 0); c.lineTo(-L * .62, H * (kind === 'tuna' ? 1.9 : 1.6)); c.closePath(); c.fill();   /* forked tail */
      if (kind === 'tuna') { c.beginPath(); c.moveTo(L * .08, -H * .85); c.lineTo(-L * .02, -H * 1.9); c.lineTo(-L * .1, -H * .85); c.fill(); c.fillStyle = /Yellowfin/.test(n) ? '#f3c623' : '#c9b23a'; for (let i = 0; i < 6; i++) { const fx = -L * (.16 + i * .035); c.beginPath(); c.moveTo(fx, -H * .62 + i * H * .06); c.lineTo(fx - L * .025, -H * .85 + i * H * .06); c.lineTo(fx - L * .03, -H * .55 + i * H * .06); c.fill(); c.beginPath(); c.moveTo(fx, H * .62 - i * H * .06); c.lineTo(fx - L * .025, H * .85 - i * H * .06); c.lineTo(fx - L * .03, H * .55 - i * H * .06); c.fill(); }
        c.fillStyle = /Yellowfin/.test(n) ? '#f3c623' : top; c.beginPath(); c.moveTo(L * .2, H * .2); c.quadraticCurveTo(L * .0, H * .5, -L * .14, H * .25); c.lineTo(L * .14, H * .1); c.fill(); }
      else if (kind === 'marlin') { c.beginPath(); c.moveTo(L * .5, -H * .1); c.lineTo(L * .82, -H * .25); c.lineTo(L * .5, H * .05); c.fill(); c.beginPath(); c.moveTo(L * .3, -H * .9); c.quadraticCurveTo(L * .2, -H * (n === 'Sailfish' ? 4 : 2.4), -L * .05, -H * .9); c.fill(); c.strokeStyle = 'rgba(160,200,255,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(L * (.25 - i * .07), -H * .8); c.lineTo(L * (.25 - i * .07), H * .3); c.stroke(); } }
      else { c.beginPath(); c.moveTo(L * .1, -H * .9); c.lineTo(-L * .05, -H * 1.5); c.lineTo(-L * .15, -H * .8); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(L * (.3 - (i % 7) * .09), -H * (.2 + (i / 7 | 0) * .35), Math.max(1, L * .012), 0, TAU); c.fill(); } } }
    c.fillStyle = '#111'; c.beginPath(); c.arc(L * .4, -H * .2, Math.max(1.5, L * .022), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(L * .405, -H * .23, Math.max(.6, L * .007), 0, TAU); c.fill(); c.restore(); }
  function leap(c, fh) { const k1 = 1 - st.jump / 1.2, [x, y, k] = P(fh.x, fh.z), L = (.9 + Math.cbrt(fh.w) * .4) * k, h = Math.sin(k1 * Math.PI) * L * 1.1;
    c.save(); c.translate(x, y - h); c.rotate(-.9 + k1 * 1.8); c.fillStyle = fh.sp.c; c.beginPath(); c.ellipse(0, 0, L / 2, L / 7, 0, 0, TAU); c.fill(); c.fillStyle = '#e9f0f6'; c.beginPath(); c.ellipse(0, L / 18, L / 2.2, L / 16, 0, 0, Math.PI); c.fill();
    c.fillStyle = fh.sp.c; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(-L * .72, -L / 5); c.lineTo(-L * .72, L / 5); c.fill(); if (/marlin|Sailfish/.test(fh.sp.n)) { c.strokeStyle = fh.sp.c; c.lineWidth = Math.max(1.5, L * .03); c.beginPath(); c.moveTo(L / 2, -2); c.lineTo(L * .85, -6); c.stroke(); }
    if (fh.sp.n === 'Sailfish') { c.beginPath(); c.moveTo(-L * .25, -L / 8); c.quadraticCurveTo(0, -L * .45, L * .25, -L / 8); c.fill(); } c.restore();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, L * .4 * k1, L * .1 * k1, 0, 0, TAU); c.stroke(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = sea() ? seaBg() : M.scene === 'river' ? river() : lake(); c.drawImage(bg, 0, 0, G.W, G.H);
    /* moving water: ripples on the lake, the current in the river, swell and wake at sea */
    if (M.scene === 'river') { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const z = 3 + (i * 7.3 % 15), u = ((i * .37 + G.t * .09) % 1) - .5, [x, y, k] = P(u * z * 1.1, z); c.beginPath(); c.moveTo(x, y); c.lineTo(x + .9 * k, y); c.stroke(); }
      st.rocks.forEach(([u, z]) => { const [x, y, k] = P(u * z, z); c.fillStyle = '#5e6a62'; c.beginPath(); c.ellipse(x, y, .5 * k, .22 * k, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x + .1 * k, y, .6 * k, .1 * k, 0, 0, Math.PI); c.stroke(); }); }
    else if (sea()) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { const z = M.Z0 + ((i * 6 + st.wake * 2.5) % 72), y = P(0, z)[1]; if (y > G.H * .88) continue; c.beginPath(); for (let x = 0; x <= G.W; x += 12) { const yy = y + Math.sin(x * .03 + i + G.t) * 2.5 * M.Z0 / z; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
      const sp = st.kn / 10, [ax, ay] = P(-1.6, M.Z0 * 1.05), [bx, by] = P(1.6, M.Z0 * 1.05), [fx2, fy2] = P(-(6 + sp * 22), 75), [gx2, gy2] = P(6 + sp * 22, 75); const wg = c.createLinearGradient(0, ay, 0, fy2); wg.addColorStop(0, 'rgba(255,255,255,' + (.08 + sp * .3) + ')'); wg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = wg; c.beginPath(); c.moveTo(ax, ay); c.lineTo(fx2, fy2); c.lineTo(gx2, gy2); c.lineTo(bx, by); c.fill();   /* the boat's wake, wider and whiter the faster you go */
      for (let i = 0; i < 14 * sp; i++) { const z = M.Z0 * 1.3 + ((i * 5.1 + st.wake * 4) % 50), [x, y, k] = P(((i * .61) % 1 - .5) * (1 + z * .15), z); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, y, Math.max(1, .5 * k), 1.5); } }
    else { c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; [3, 3.8, 4.8, 6.2, 8, 10.5, 14, 19, 25].forEach((z, i) => { const y = P(0, z)[1]; if (y > G.H * .9) return; c.beginPath(); for (let x = 0; x <= G.W; x += 10) { const yy = y + Math.sin(x * .04 + G.t * 1.6 + i) * (6 / z); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); });
      st.pads.forEach(([u, z]) => { const [x, y, k] = P(u * z, z); c.fillStyle = '#2e8f4a'; c.beginPath(); c.ellipse(x, y, .7 * k, .2 * k, 0, .35, TAU - .35); c.lineTo(x, y); c.fill(); }); }
    st.fish.slice().sort((a, b) => b.z - a.z).forEach(fh => { if (fh === st.hooked && st.jump > 0) return; fishD(c, fh, fh === st.hooked ? .9 : (sea() ? .35 : .5) + .2 * Math.sin(G.t * 1.3 + fh.z)); });
    if (st.hooked && st.jump > 0) leap(c, st.hooked);
    else if (st.ph === 'fight' && st.hooked) { const fh = st.hooked, [x, y, k] = P(fh.x, fh.z), near = cl(1 - (fh.z - (sea() ? 6 : 3)) / (sea() ? 30 : 12), 0, 1);   /* up close you see it properly */
      if (near > .05) { const L = (sea() ? 1 + Math.cbrt(fh.w) * .45 : .6 + fh.w * .16) * k * (1 + near * .6); art(c, fh.sp, x, y + L * .08, L, st.run < 0 ? -1 : 1, .35 + near * .6); c.strokeStyle = 'rgba(255,255,255,' + (.3 + near * .4) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + L * .1, L * .55, L * .08, 0, 0, TAU); c.stroke(); } }
    const aim = st.ph === 'ready' ? st.aim || 0 : st.ph === 'fight' ? (G.mode === 'motion' ? cl(MO.tx * 1.4, -1, 1) : st.steer) * .6 : Math.atan2(st.lx, st.lz) / AIM;
    const bend = st.ph === 'fight' ? st.ten * G.H * .08 : 0, hx = G.W * .62, hy = G.H + 6, tx = cx + aim * G.W * .3 + (st.ph === 'fight' ? (st.run === 2 ? 0 : st.run) * st.ten * 18 : 0), ty = G.H * .5 + bend;
    let fx = null, fy = null, fk = 0;
    if (st.ph === 'fly') { const k = Math.min(1, st.t / (.5 + st.lz / (sea() ? 90 : 40))), [ex, ey, ek] = P(st.lx, st.lz); fx = lerp(tx, ex, k); fy = lerp(ty, ey, k) - Math.sin(k * Math.PI) * G.H * (.12 + Math.min(st.lz, 30) / 140); fk = lerp(30, ek, k); }
    else if (st.ph !== 'ready') { const [ex, ey, ek] = P(st.lx, st.lz); fx = ex; fy = ey + (st.ph === 'fight' ? 0 : st.bob * ek * .12) + Math.sin(G.t * 2) * .02 * ek; fk = ek; }
    if (st.ph === 'ready' && !st.done) { const zc = (M.z[0] + M.z[1]) / 2, [ax, ay] = P(Math.tan(aim * AIM) * zc, zc); c.setLineDash([4, 7]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + ax) / 2, Math.min(ty, ay) - G.H * .14, ax, ay); c.stroke(); c.setLineDash([]);
      [[M.z[0] + 1.5, 'near'], [zc, ''], [M.z[1] - 3, 'far']].forEach(([z, l], i) => { const [x, y, k] = P(Math.tan(aim * AIM) * z, z); c.strokeStyle = 'rgba(125,255,176,' + (.85 - i * .2) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, Math.max(8, .5 * k), Math.max(3, .15 * k), 0, 0, TAU); c.stroke(); if (l) txt(c, l, x, y - Math.max(6, .15 * k) - 6, { s: 11, w: 800, c: 'rgba(125,255,176,.9)', sh: 1 }); }); }
    if (st.splash > 0 && fx != null) { const [x, y, k] = P(st.lx, st.lz); c.strokeStyle = 'rgba(255,255,255,' + st.splash * .8 + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, (1.2 - st.splash) * .9 * k, (1.2 - st.splash) * .27 * k, 0, 0, TAU); c.stroke(); }
    if (fx != null) { c.strokeStyle = st.ph === 'fight' && st.ten > .9 ? '#ff6b6b' : M.scene === 'river' ? 'rgba(255,214,140,.95)' : 'rgba(255,255,255,.85)'; c.lineWidth = M.scene === 'river' ? 1.8 : 1.2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + fx) / 2, Math.min(ty, fy) - (st.ph === 'fight' ? 0 : 20), fx, fy); c.stroke();
      if (st.ph !== 'fight') { const r = Math.max(3, fk * .07); if (M.scene === 'river') { c.fillStyle = '#c8873a'; c.beginPath(); c.arc(fx, fy, r * .7, 0, TAU); c.fill(); c.strokeStyle = '#e8d9b0'; c.lineWidth = 1; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * r * 1.4, fy + Math.sin(a) * r * .6); c.stroke(); } }
        else if (sea()) { c.fillStyle = '#ff4f9a'; c.beginPath(); c.ellipse(fx, fy, r * 1.2, r * .5, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(fx - r * 2, fy, r * 1.6, r * .4, 0, 0, TAU); c.stroke(); }
        else { c.fillStyle = '#e33'; c.beginPath(); c.arc(fx, fy - r * .6, r, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx, fy - r * .6, r, 0, Math.PI); c.fill(); } } }
    c.strokeStyle = sea() ? '#1e1e24' : '#3a2a1a'; c.lineWidth = sea() ? 9 : 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(lerp(hx, tx, .5), lerp(hy, ty, .5) + bend * .4, tx, ty); c.stroke();
    c.strokeStyle = '#c9a36a'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(lerp(hx, tx, .22), lerp(hy, ty, .22)); c.stroke();
    c.fillStyle = sea() ? '#d4af37' : '#d9d9d9'; c.beginPath(); c.arc(lerp(hx, tx, .16) + 10, lerp(hy, ty, .16), sea() ? 13 : 9, 0, TAU); c.fill();
    const hint = (t, y) => txt(c, t, G.W / 2, y || G.H * .84, { s: KM() ? 17 : 14, w: 700, c: '#fff', sh: 1 });
    if (st.ph === 'bite') txt(c, G.mode === 'motion' ? 'Jerk the phone up!' : 'Tap now!', G.W / 2, G.H * .3, { s: 28, w: 900, c: '#ffd166', sh: 1 });
    if (st.ph === 'ready' && !st.done) hint(G.mode === 'motion' ? 'Point the phone, then flick it forward to cast' : 'Drag to aim · swipe up to cast');
    if (st.ph === 'wait') hint(M.scene === 'river' ? 'Watch the fly drift… strike when a trout rises' : sea() ? 'Trolling… watch the lure' : 'Wait for the float to go under…');
    if (st.ph === 'fight') { const bw = G.W - 60, bx = 30, by = G.H * .78; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, bx - 4, by - 4, bw + 8, 22, 8); c.fill();
      c.fillStyle = 'rgba(255,107,107,.35)'; c.fillRect(bx + bw * .87, by, bw * .13, 14); c.fillStyle = 'rgba(125,255,176,.3)'; c.fillRect(bx + bw * .16, by, bw * .71, 14); c.fillStyle = 'rgba(255,209,102,.3)'; c.fillRect(bx, by, bw * .16, 14);
      c.fillStyle = '#fff'; c.fillRect(bx + cl(st.ten / 1.15, 0, 1) * bw - 2, by - 3, 4, 20); txt(c, 'LINE TENSION', G.W / 2, by - 14, { s: 10, w: 800, c: 'rgba(255,255,255,.75)' });
      if (st.run === 2) txt(c, 'It’s running! Line going out', G.W / 2, G.H * .22, { s: 17, w: 800, c: '#ffd166', sh: 1 });
      else if (st.run) { const right = st.run > 0, ok = st.counter > .3; txt(c, (right ? 'Running right → ' : '← Running left') + (ok ? '  ✓' : ''), G.W / 2, G.H * .22, { s: 17, w: 800, c: ok ? '#7dffb0' : '#ffd166', sh: 1 });
        txt(c, G.mode === 'motion' ? 'Lean the phone ' + (right ? 'left' : 'right') : 'Slide ' + (right ? 'left' : 'right'), G.W / 2, G.H * .22 + 20, { s: 13, w: 700, c: '#fff', sh: 1 }); }
      txt(c, Math.round(st.lz) + ' m' + (sea() ? ' / ' + M.line + ' m of line' : ''), fx || G.W / 2, (fy || G.H * .5) - 16, { s: 12, w: 800, sh: 1 }); hint(G.mode === 'motion' ? 'Tip the phone back to reel' : 'Hold to reel · let go to ease off', by + 36); }
    btns().forEach(b => { c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, b.x, b.y, b.w, b.h, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; rr(c, b.x, b.y, b.w, b.h, 14); c.stroke(); txt(c, b.t, b.x + b.w / 2, b.y + b.h / 2 + (b.t.length < 2 ? 9 : 5), { s: b.t.length < 2 ? 28 : 15, w: 800 }); });
    if (sea()) { const bx2 = G.W - 64; txt(c, st.kn.toFixed(0) + ' kn', bx2 + 25, G.H * .46 + 72, { s: 16, w: 900, c: '#ffd166', sh: 1 }); txt(c, 'BOAT', bx2 + 25, G.H * .46 - 10, { s: 10, w: 800, c: 'rgba(255,255,255,.8)', sh: 1 }); }
    if (st.show) { const fh = st.show.fh, a = Math.min(1, st.show.t * 2, (2.6 - st.show.t) * 6 + .3), L = G.W * (sea() ? .86 : .6) * (sea() ? cl(.65 + Math.cbrt(fh.w) / 14, .65, 1) : cl(.55 + fh.w / 12, .55, 1));   /* the catch, held up for you to see */
      c.fillStyle = 'rgba(0,10,20,' + .72 * a + ')'; c.fillRect(0, 0, G.W, G.H); const gl = c.createRadialGradient(G.W / 2, G.H * .5, 10, G.W / 2, G.H * .5, G.W * .7); gl.addColorStop(0, 'rgba(255,240,200,' + .35 * a + ')'); gl.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gl; c.fillRect(0, 0, G.W, G.H);
      c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; art(c, fh.sp, G.W / 2, G.H * .5 + Math.sin(G.t * 3) * 4, L, 1, a); c.restore();
      txt(c, fh.sp.n, G.W / 2, G.H * .5 + L * .42, { s: 24, w: 900, c: 'rgba(255,209,102,' + a + ')', sh: 1 }); txt(c, (fh.w >= 100 ? Math.round(fh.w) : fh.w.toFixed(1)) + ' kg' + (M.n === 'Shark' ? ' · tagged and released' : sea() ? ' · brought aboard' : ''), G.W / 2, G.H * .5 + L * .42 + 26, { s: 15, w: 800, c: 'rgba(255,255,255,' + a + ')', sh: 1 }); }
    scoreHud(c, ['CATCH', (st.kg >= 100 ? Math.round(st.kg) : st.kg.toFixed(1)) + ' kg', '#ffd166'], ['TIME', st.clock ? Math.ceil(st.left) : 'practice', st.clock && st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, cast, strike, recast, get M() { return M; } };
  return g;
})();

/* ======================= 11. Mini Golf ======================= */
const golf = (() => {
  const R = .022; let CUP = .036, s = 300, ox = 0, oy = 0, st = null, bg = null;
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], dia = (x, y, r) => [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
  const HOLES = [
    { par: 2, out: rect(.3, .1, .7, 1.5), obs: [], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 3, out: [[.1, .15], [.9, .15], [.9, .5], [.4, .5], [.4, 1.5], [.1, 1.5]], obs: [], tee: [.25, 1.35], cup: [.75, .32] },
    { par: 2, out: rect(.2, .1, .8, 1.5), obs: [rect(.36, .72, .64, .86)], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 3, out: rect(.15, .1, .85, 1.5), obs: [rect(.15, .95, .6, 1.03), rect(.4, .5, .85, .58)], tee: [.3, 1.36], cup: [.72, .27] },
    { par: 2, out: rect(.15, .1, .85, 1.5), obs: [dia(.35, .85, .07), dia(.65, .85, .07), dia(.5, .58, .07)], tee: [.5, 1.35], cup: [.5, .25] },
    { par: 3, out: rect(.1, .1, .9, 1.5), obs: [rect(.47, .38, .53, 1.5)], tee: [.29, 1.36], cup: [.71, 1.33] },
    { par: 2, out: rect(.2, .1, .8, 1.5), obs: [rect(.2, .78, .45, .84), rect(.55, .78, .8, .84)], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 2, out: [[.1, 1.5], [.9, 1.5], [.9, .9], [.6, .5], [.6, .1], [.4, .1], [.4, .5], [.1, .9]], obs: [], tee: [.5, 1.35], cup: [.5, .22] },
    { par: 3, out: rect(.25, .1, .75, 1.5), obs: [], mill: [.5, .8, .2], tee: [.5, 1.36], cup: [.5, .28] },
  ];
  const g = { recentre: true, id: 'golf', n: 'Mini Golf', hue: '#3fbf6f', ic: 'ggolf', line: 'Nine holes of putting, ending at the windmill.',
    tag: 'Nine holes: doglegs, bumpers, a narrow gate and a windmill to finish. Fewest strokes wins. Six strokes on a hole and you pick up.',
    how: { touch: 'Touch the ball and pull back like a slingshot: the further you pull, the harder the putt. Let go to putt.', motion: 'Point the phone left or right to turn your aim, then make a putting swing with the phone. A gentle swing is a gentle putt.' },
    best: { fmt: b => 'Best round: ' + b + ' strokes', better: (a, b) => a < b } };
  g.lay = () => { s = Math.min((G.W - 24), (G.H - 140) / 1.6); ox = (G.W - s) / 2; oy = 110 + (G.H - 130 - 1.6 * s) / 2; bg = null; };
  const S_ = (x, y) => [ox + x * s, oy + y * s];
  function hole(i) { st.i = i; st.h = HOLES[i]; st.b = { x: st.h.tee[0], y: st.h.tee[1], vx: 0, vy: 0 }; st.strokes = 0; st.aim = -Math.PI / 2; st.sunk = 0; st.drag = null; bg = null;
    st.segs = []; [st.h.out, ...st.h.obs].forEach(P => P.forEach((p, k) => st.segs.push([p, P[(k + 1) % P.length]]))); st.ban = mkBanner('Hole ' + (i + 1), '#c9f7d9', { sub: 'Par ' + st.h.par, d: 1.2, z: 34 }); }
  g.start = () => { CUP = [.05, .036, .03][G.diff]; st = { card: [], total: 0 }; hole(0); };
  const moving = () => Math.hypot(st.b.vx, st.b.vy) > .004;
  function putt(v, ang) { if (moving() || st.sunk || st.over) return; st.b.vx = Math.cos(ang) * v; st.b.vy = Math.sin(ang) * v; st.strokes++; SFX.clack(Math.min(1, .3 + v / 3)); buzz(10); }
  g.down = p => { if (G.mode !== 'touch' || moving()) return; const [bx, by] = S_(st.b.x, st.b.y); if (Math.hypot(p.x - bx, p.y - by) < 90) st.drag = { p, q: p }; };
  g.move = p => { if (st.drag) { st.drag.q = p; const dx = st.drag.p.x - p.x, dy = st.drag.p.y - p.y; if (Math.hypot(dx, dy) > 8) st.aim = Math.atan2(dy, dx); } };
  g.up = () => { if (!st.drag) return; const d = st.drag; st.drag = null; const dx = d.p.x - d.q.x, dy = d.p.y - d.q.y, L = Math.min(170, Math.hypot(dx, dy)); if (L < 14) return; putt(L / 170 * 2.4, Math.atan2(dy, dx)); };
  g.flick = pk => putt(cl(calib('golf_m', pk.m, 420) * 1.1, .15, 2.6), st.aim);
  function millSegs() { const m = st.h.mill; if (!m) return []; const a = G.t * 1.3; return [0, 1].map(k => { const t = a + k * Math.PI / 2; return [[m[0] - Math.cos(t) * m[2], m[1] - Math.sin(t) * m[2]], [m[0] + Math.cos(t) * m[2], m[1] + Math.sin(t) * m[2]]]; }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt); const b = st.b;
    if (G.mode === 'motion' && !moving() && !st.sunk) st.aim += MO.px * 2.4 * dt;
    if (st.sunk) { st.sunk += dt; if (st.sunk > 1.6) { st.card.push(st.strokes); st.total += st.strokes; if (st.i >= 8) { if (!st.over) { st.over = true; const par = HOLES.reduce((a, h) => a + h.par, 0), d = st.total - par;
          G.end({ head: st.total + ' strokes', sub: (d === 0 ? 'Level par' : d > 0 ? d + ' over par' : -d + ' under par') + ' · ' + st.card.join(' · '), score: st.total }); } } else hole(st.i + 1); } return; }
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / (R * .5))), h = dt / n, segs = st.segs.concat(millSegs());
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h;
      for (const [p, q] of segs) { const ex = q[0] - p[0], ey = q[1] - p[1], L2 = ex * ex + ey * ey, t = cl(((b.x - p[0]) * ex + (b.y - p[1]) * ey) / L2, 0, 1), cx2 = p[0] + ex * t, cy2 = p[1] + ey * t, dx = b.x - cx2, dy = b.y - cy2, d = Math.hypot(dx, dy);
        if (d < R && d > 0) { const nx = dx / d, ny = dy / d; b.x = cx2 + nx * R; b.y = cy2 + ny * R; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; if (-vn > .15) SFX.thud(Math.min(1, -vn / 2)); } } }
      const dc = Math.hypot(b.x - st.h.cup[0], b.y - st.h.cup[1]), sp = Math.hypot(b.vx, b.vy);
      if (dc < CUP) { if (sp < [1.4, 1.05, .85][G.diff]) { st.sunk = .001; b.vx = b.vy = 0; b.x = st.h.cup[0]; b.y = st.h.cup[1]; SFX.thud(.5); SFX.chime(); const d = st.strokes - st.h.par;
          st.ban = mkBanner(st.strokes === 1 ? 'HOLE IN ONE!' : d <= -2 ? 'Eagle!' : d === -1 ? 'Birdie!' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : '+' + d, d < 0 || st.strokes === 1 ? '#ffd166' : '#fff', { d: 1.4, z: st.strokes === 1 ? 34 : 40 }); if (d < 0 || st.strokes === 1) { SFX.cheer(1); buzz(40); } break; }
        else { const k = .05 * sp; b.vx += (b.x - st.h.cup[0]) / dc * k; b.vy += (b.y - st.h.cup[1]) / dc * k; } } }
    const sp = Math.hypot(b.vx, b.vy); if (sp > 0) { const k = Math.max(0, sp - (.25 + sp * .9) * dt) / sp; b.vx *= k; b.vy *= k; }
    if (!st.sunk && !moving() && st.strokes >= 6 && !st.picked) { st.picked = true; setTimeout(() => { st.picked = false; st.strokes = 6; st.sunk = .001; st.ban = mkBanner('Picked up: 6', '#ff9a9a', { d: 1.2, z: 30 }); }, 500); } };
  function course() { return off(c => { const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#13261a'); gr.addColorStop(1, '#0a140e'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${rnd(40, 90) | 0},${rnd(120, 170) | 0},${rnd(60, 100) | 0},.25)`; c.beginPath(); c.arc(rnd(0, G.W), rnd(90, G.H), rnd(4, 14), 0, TAU); c.fill(); }
    const poly = (P, fill, stroke, lw) => { c.beginPath(); P.forEach((p, i) => { const q = S_(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
    poly(st.h.out, null, '#7a4e2a', 12); poly(st.h.out, '#2e9d4a', '#a8743f', 6);
    c.save(); poly(st.h.out); c.clip(); for (let y = 0; y < 1.6; y += .1) { const a = S_(0, y), b2 = S_(1, y + .05); c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(a[0], a[1], b2[0] - a[0], b2[1] - a[1]); } c.restore();
    st.h.obs.forEach(P => poly(P, '#a8743f', '#7a4e2a', 3));
    const [tx, ty] = S_(...st.h.tee); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(tx - 16, ty - 10, 32, 20);
    const [cx2, cy2] = S_(...st.h.cup); c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(cx2, cy2, CUP * s, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.stroke(); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = course(); c.drawImage(bg, 0, 0, G.W, G.H); const b = st.b;
    if (st.h.mill) { const m = S_(st.h.mill[0], st.h.mill[1]); c.fillStyle = '#c94a3a'; c.beginPath(); c.arc(m[0], m[1], 10, 0, TAU); c.fill(); c.strokeStyle = '#f2e6d0'; c.lineWidth = 8; c.lineCap = 'round'; millSegs().forEach(([p, q]) => { const a = S_(...p), q2 = S_(...q); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q2[0], q2[1]); c.stroke(); }); }
    const [cx2, cy2] = S_(...st.h.cup); c.strokeStyle = '#ddd'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx2, cy2); c.lineTo(cx2, cy2 - 46); c.stroke(); c.fillStyle = '#ff4d4d'; c.beginPath(); c.moveTo(cx2, cy2 - 46); c.lineTo(cx2 + 24, cy2 - 39 + Math.sin(G.t * 4) * 2); c.lineTo(cx2, cy2 - 32); c.fill();
    if (!st.sunk) { const [bx, by] = S_(b.x, b.y), r = R * s;
      if (!moving()) { const pw = st.drag ? Math.min(170, Math.hypot(st.drag.p.x - st.drag.q.x, st.drag.p.y - st.drag.q.y)) / 170 : G.mode === 'motion' ? .6 : 0;
        if (pw > 0) { c.setLineDash([3, 7]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(st.aim) * (40 + pw * 160), by + Math.sin(st.aim) * (40 + pw * 160)); c.stroke(); c.setLineDash([]);
          if (st.drag) { c.fillStyle = `hsl(${120 - pw * 120},90%,55%)`; c.fillRect(G.W / 2 - 60, G.H - 34, 120 * pw, 8); c.strokeStyle = 'rgba(255,255,255,.4)'; c.strokeRect(G.W / 2 - 60, G.H - 34, 120, 8); } }
        else txt(c, 'Pull back from the ball to putt', G.W / 2, G.H - 30, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' }); }
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(bx + 2, by + 3, r, r * .8, 0, 0, TAU); c.fill(); const gr = c.createRadialGradient(bx - r * .3, by - r * .3, r * .1, bx, by, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#c8ccd2'); c.fillStyle = gr; c.beginPath(); c.arc(bx, by, Math.max(3, r), 0, TAU); c.fill(); }
    txt(c, 'Hole ' + (st.i + 1) + ' · Par ' + st.h.par, G.W / 2, 92, { s: 13, w: 800, c: 'rgba(255,255,255,.8)' });
    scoreHud(c, ['STROKES', st.strokes, '#ffd166'], ['ROUND', st.total + (st.card.length ? ' (' + (st.total - HOLES.slice(0, st.card.length).reduce((a, h) => a + h.par, 0) >= 0 ? '+' : '') + (st.total - HOLES.slice(0, st.card.length).reduce((a, h) => a + h.par, 0)) + ')' : '')]); banner(c, st.ban); };
  g.test = { get st() { return st; }, putt, hole };
  return g;
})();


/* ======================= 12. Shooting Gallery ======================= */
const gallery = (() => {
  let st = null, bg = null, rows = [];
  const g = { id: 'gallery', n: 'Shooting Gallery', hue: '#ff6b6b', ic: 'ggun', line: 'A carnival cork-gun booth: tin ducks, pop-up plates, a golden duck.',
    tag: 'The carnival booth. Three rows of tin ducks slide past, plates pop up for a moment, and now and then a golden duck races by. Forty-five seconds, limited corks.',
    how: { touch: 'Tap a target to shoot it, or slide your finger to aim (the sight sits above your finger) and lift to fire.', motion: 'Point the phone to move the sight, like a light gun: turn or tilt it left and right, tip it up and down. Flick it to fire.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const GD = () => [{ sp: .7, sway: 0, ammo: 32 }, { sp: 1, sway: .5, ammo: 26 }, { sp: 1.35, sway: 1.1, ammo: 22 }][G.diff];
  g.lay = () => { bg = null; rows = [G.H * .33, G.H * .47, G.H * .61]; };
  function duck(row, x) { return { row, x, kind: row === 1 ? 'blue' : 'duck', hit: 0, w: [40, 46, 54][row] }; }
  g.start = () => { const d = GD(); st = { left: 45, ammo: d.ammo, sc: 0, hits: 0, shots: 0, ducks: [], plates: [], gold: null, holes: [], ban: null, aim: null, rec: 0, flash: 0, over: false, pt: 1.2 };
    rows = [G.H * .33, G.H * .47, G.H * .61]; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) st.ducks.push(duck(r, i * G.W / 4.2 + rnd(0, 20))); };
  const rowV = r => [70, -110, 85][r] * GD().sp;
  const sight = () => { const k = GD().sway, w = [(Math.sin(G.t * 1.9) * 9 + Math.sin(G.t * 3.3) * 5) * k, (Math.sin(G.t * 1.4 + 1) * 8 + Math.sin(G.t * 2.9) * 4) * k];
    if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .5 + w[0], G.H * .47 - MO.py * G.H * .32 + w[1]]; return st.aim ? [st.aim[0] + w[0], st.aim[1] + w[1]] : null; };
  function fire(x, y) { if (st.over || st.ammo <= 0 || st.left <= 0) return; st.ammo--; st.shots++; st.rec = 1; SFX.shot(); buzz(14);
    const tg = [...(st.gold ? [st.gold] : []), ...st.plates.filter(p => p.up > .6 && !p.hit), ...st.ducks.filter(d => !d.hit).sort((a, b) => b.row - a.row)];
    const hit = tg.find(t => { const ty = t.kind === 'plate' ? t.y : t.kind === 'gold' ? t.y : rows[t.row] - 14; return Math.abs(x - t.x) < t.w / 2 + 3 && Math.abs(y - ty) < (t.kind === 'plate' ? t.w / 2 : t.w * .42); });
    if (hit) { hit.hit = .001; const pts = hit.kind === 'gold' ? 50 : hit.kind === 'plate' ? 25 : hit.kind === 'blue' ? 20 : 10; st.sc += pts; st.hits++; SFX.ding(hit.kind === 'gold' ? 1 : .7); if (hit.kind === 'gold') { SFX.cheer(.9); st.gold = null; }
      st.ban = mkBanner('+' + pts, hit.kind === 'gold' ? '#ffd166' : '#fff', { d: .6, z: 28, y: y - 40 }); }
    else { st.holes.push([x, y]); if (st.holes.length > 30) st.holes.shift(); }
    if (st.ammo <= 0) setTimeout(() => finish('Out of corks'), 700); }
  function finish(why) { if (st.over) return; st.over = true; SFX.buzzer(); G.end({ head: st.sc + ' points', sub: why + ' · ' + st.hits + ' hits from ' + st.shots + ' shots' + (st.shots ? ' (' + Math.round(st.hits / st.shots * 100) + '%)' : ''), score: st.sc }); }
  g.down = p => { if (G.mode === 'touch') { st.aim = [p.x, p.y]; st.p0 = p; st.moved = false; } };
  g.move = p => { if (G.mode === 'touch' && st.p0) { if (Math.hypot(p.x - st.p0.x, p.y - st.p0.y) > 10) st.moved = true; st.aim = [p.x, p.y - (st.moved ? 70 : 0)]; } };
  g.up = () => { if (G.mode !== 'touch' || !st.aim) return; const s2 = sight(); fire(s2[0], s2[1]); st.aim = null; st.p0 = null; };
  g.flick = () => { const s2 = sight(); fire(s2[0], s2[1]); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.rec = Math.max(0, st.rec - dt * 6);
    if (!st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; finish('Time'); } }
    st.ducks.forEach(d => { d.x += rowV(d.row) * dt; const span = G.W + 80; if (d.x > G.W + 40) d.x -= span; if (d.x < -40) d.x += span; if (d.hit) { d.hit += dt; if (d.hit > 2.4) d.hit = 0; } });
    st.pt -= dt; if (st.pt <= 0) { st.pt = rnd(1.4, 2.8) / GD().sp; st.plates.push({ kind: 'plate', x: rnd(40, G.W - 40), y: G.H * .2, w: 34, up: 0, life: [1.8, 1.4, 1.05][G.diff], hit: 0 }); }
    st.plates = st.plates.filter(p => { p.life -= dt; p.up = p.hit ? Math.max(0, p.up - dt * 5) : p.life > .2 ? Math.min(1, p.up + dt * 6) : Math.max(0, p.up - dt * 6); return p.life > 0 || p.up > 0; });
    if (!st.gold && Math.random() < dt * .08) st.gold = { kind: 'gold', x: -40, y: G.H * .255, w: 38, v: 260 * GD().sp };
    if (st.gold) { st.gold.x += st.gold.v * dt; if (st.gold.x > G.W + 50) st.gold = null; } };
  function booth() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#2a0f18'); gr.addColorStop(1, '#120609'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    gr = c.createLinearGradient(0, G.H * .14, 0, G.H * .7); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#0d1b2a'); c.fillStyle = gr; c.fillRect(10, G.H * .14, G.W - 20, G.H * .56);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(rnd(14, G.W - 14), rnd(G.H * .15, G.H * .27), rnd(.6, 1.6), 0, TAU); c.fill(); }
    const sw = G.W / 8; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#e63946'; c.beginPath(); c.moveTo(i * sw, 96); c.lineTo((i + 1) * sw, 96); c.lineTo((i + 1) * sw, G.H * .15); c.quadraticCurveTo((i + .5) * sw, G.H * .18, i * sw, G.H * .15); c.fill(); }
    rows.forEach((y, r) => { c.fillStyle = ['#3d5a80', '#2f4b6e', '#25405f'][r]; c.fillRect(10, y + 4, G.W - 20, 16); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(10, y + 4, G.W - 20, 2);
      c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 18; x < G.W; x += 22) { c.beginPath(); c.arc(x, y + 12, 3, 0, TAU); c.fill(); } });
    c.fillStyle = '#7a4a2a'; c.fillRect(0, G.H * .7, G.W, 22); c.fillStyle = '#5a3420'; c.fillRect(0, G.H * .7 + 22, G.W, G.H); c.fillStyle = '#ffd166'; for (let x = 12; x < G.W; x += 26) { c.beginPath(); c.arc(x, G.H * .7 + 11, 3.5, 0, TAU); c.fill(); }
    for (let x = 16; x < G.W; x += 30) { c.fillStyle = `hsl(${x * 3},90%,65%)`; c.beginPath(); c.arc(x, 99, 4, 0, TAU); c.fill(); } }); }
  function drawDuck(c, x, y, w, col, k) { c.save(); c.translate(x, y); if (k) { c.scale(1, Math.max(.05, Math.cos(Math.min(1, k * 3) * Math.PI / 2))); }
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -w * .22, w * .5, w * .26, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .32, -w * .55, w * .19, 0, TAU); c.fill();
    c.fillStyle = '#ff8c1a'; c.beginPath(); c.moveTo(w * .48, -w * .58); c.lineTo(w * .68, -w * .52); c.lineTo(w * .48, -w * .48); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .36, -w * .6, w * .035, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-w * .08, -w * .22, w * .26, w * .12, -.2, 0, TAU); c.fill(); c.fillStyle = '#555'; c.fillRect(-3, 0, 6, 6); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = booth(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.plates.forEach(p => { if (p.up <= 0) return; c.save(); c.translate(p.x, p.y + (1 - p.up) * 30); c.scale(1, p.up); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(0, 0, p.w / 2, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 0, p.w * .33, 0, TAU); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(0, 0, p.w * .17, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 0, p.w * .07, 0, TAU); c.fill(); c.restore(); });
    if (st.gold) drawDuck(c, st.gold.x, st.gold.y + 14, st.gold.w, '#ffd166', 0);
    st.ducks.forEach(d => { if (d.hit > 1.2) return; drawDuck(c, d.x, rows[d.row] + 4, d.w, d.kind === 'blue' ? '#5bc0eb' : '#f2c14e', d.hit); });
    c.fillStyle = 'rgba(0,0,0,.75)'; st.holes.forEach(([x, y]) => { if (y < G.H * .7) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); } });
    const sg = sight(), gx = sg ? sg[0] : G.W / 2, gy = sg ? sg[1] : G.H * .47, ang = Math.atan2(gy - G.H * 1.02, gx - G.W * .5);
    c.save(); c.translate(G.W * .5, G.H * 1.02 + st.rec * 14); c.rotate(ang + Math.PI / 2); c.fillStyle = '#5a3420'; c.fillRect(-12, -40, 24, 120); c.fillStyle = '#2b2f36'; c.fillRect(-5, -G.H * .2, 10, G.H * .2 - 30); c.fillStyle = '#c9a227'; c.fillRect(-7, -G.H * .2 - 6, 14, 8); c.restore();
    if (sg) { c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 11, 0, TAU); c.moveTo(gx - 18, gy); c.lineTo(gx - 6, gy); c.moveTo(gx + 6, gy); c.lineTo(gx + 18, gy); c.moveTo(gx, gy - 18); c.lineTo(gx, gy - 6); c.moveTo(gx, gy + 6); c.lineTo(gx, gy + 18); c.stroke(); }
    for (let i = 0; i < Math.min(st.ammo, 34); i++) { c.fillStyle = '#d9b27c'; c.fillRect(14 + (i % 17) * 9, G.H - 46 + (i / 17 | 0) * 14, 6, 11); }
    if (!sg && !st.over) txt(c, 'Tap a target, or slide to aim and lift to fire', G.W / 2, G.H * .76, { s: 13, w: 600, c: 'rgba(255,255,255,.8)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, fire };
  return g;
})();

/* ======================= 13. Balloon Darts ======================= */
const balloons = (() => {
  let st = null, bg = null, cols = 5, rws = 6, cw = 60, ox = 0, oy = 0;
  const HUES = [0, 30, 50, 120, 200, 260, 310];
  const g = { recentre: true, id: 'balloons', n: 'Balloon Darts', hue: '#ff7ac8', ic: 'gballoon', line: 'Pop the balloon wall at the carnival. Stars score big.',
    tag: 'A wall of balloons and fifteen darts. Every pop scores, star balloons score five times as much, and clearing the wall fills it up again.',
    how: { touch: 'Slide your finger to aim (the sight sits above your finger) and lift to throw. Your aim drifts a little, so pick your moment.', motion: 'Point the phone to aim (turn or tilt it, tip it up and down), then flick it forward to throw. Too soft and the dart drops low; too hard and it flies high.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const BD = () => [{ r: .5, sway: .5, v: .06 }, { r: .43, sway: 1, v: .12 }, { r: .36, sway: 1.6, v: .17 }][G.diff];
  g.lay = () => { cw = Math.min((G.W - 30) / cols, (G.H * .56) / rws); ox = (G.W - cw * cols) / 2; oy = Math.max(150, G.H * .19); bg = null; };
  function wall() { st.b = []; for (let r = 0; r < rws; r++) for (let c2 = 0; c2 < cols; c2++) st.b.push({ c: c2, r, h: HUES[(Math.random() * HUES.length) | 0], star: Math.random() < .1, pop: 0, ph: rnd(0, TAU) }); }
  g.start = () => { st = { darts: 15, sc: 0, pops: 0, ban: null, fly: null, stuck: [], parts: [], aim: null, over: false }; wall(); };
  const pos = b => [ox + (b.c + .5) * cw + Math.sin(G.t * 1.3 + b.ph) * 2, oy + (b.r + .5) * cw + Math.sin(G.t * 1.7 + b.ph) * 3];
  const sight = () => { const k = BD().sway, w = [(Math.sin(G.t * 1.7) * 7 + Math.sin(G.t * 3.1 + 1) * 5) * k, (Math.sin(G.t * 1.3 + 2) * 7 + Math.sin(G.t * 2.7) * 4) * k];
    if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .55 + w[0], oy + rws * cw / 2 - MO.py * G.H * .38 + w[1]]; return st.aim ? [st.aim[0] + w[0], st.aim[1] + w[1]] : null; };
  function throwAt(x, y) { if (st.fly || st.over || st.darts <= 0) return; st.darts--; st.fly = { x, y, t: 0 }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = () => { if (G.mode !== 'touch' || !st.aim) return; const s2 = sight(); throwAt(s2[0], s2[1]); st.aim = null; };
  g.flick = pk => { const r = calib('bal_m', pk.m, 500), s2 = sight(); throwAt(s2[0], s2[1] - cl((r - 1) * BD().v * G.H * .6, -60, 60)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.parts = st.parts.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.t += dt; return q.t < .7; });
    if (st.fly) { st.fly.t += dt; if (st.fly.t >= .2) { const { x, y } = st.fly; st.fly = null; const R = cw * BD().r, hit = st.b.find(b => !b.pop && Math.hypot(x - pos(b)[0], y - pos(b)[1]) < R);
        if (hit) { hit.pop = 1; const pts = hit.star ? 50 : 10; st.sc += pts; st.pops++; SFX.pop(); buzz(18); const [bx, by] = pos(hit);
          for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(80, 260); st.parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, h: hit.h }); }
          st.ban = mkBanner(hit.star ? '★ +50' : '+10', hit.star ? '#ffd166' : '#fff', { d: .6, z: 26, y: by - 30 });
          if (st.b.every(b => b.pop)) { SFX.cheer(1); st.darts += 5; st.ban = mkBanner('Wall cleared! +5 darts', '#ffd166', { d: 1.4, z: 26 }); setTimeout(wall, 600); } }
        else { st.stuck.push([x, y]); SFX.thud(.5); }
        if (st.darts <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.pops + ' balloons popped', score: st.sc }), 800); } } } };
  function board() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#1b0d2e'); gr.addColorStop(1, '#0a0614'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const sw = G.W / 8; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#7b2cbf'; c.beginPath(); c.moveTo(i * sw, 96); c.lineTo((i + 1) * sw, 96); c.lineTo((i + 1) * sw, oy - 16); c.quadraticCurveTo((i + .5) * sw, oy - 6, i * sw, oy - 16); c.fill(); }
    c.fillStyle = '#b08453'; rr(c, ox - 12, oy - 8, cw * cols + 24, cw * rws + 16, 10); c.fill(); c.fillStyle = 'rgba(80,50,20,.25)'; for (let i = 0; i < 400; i++) c.fillRect(rnd(ox, ox + cw * cols), rnd(oy, oy + cw * rws), 2, 2);
    c.fillStyle = '#5a3420'; c.fillRect(0, oy + cw * rws + 20, G.W, 18); }); }
  function balloon(c, b) { const [x, y] = pos(b), r = cw * .43, col = `hsl(${b.h},85%,58%)`; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + 4, y + r + 8, x, y + r + 14); c.stroke();
    const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, `hsl(${b.h},90%,82%)`); gr.addColorStop(.6, col); gr.addColorStop(1, `hsl(${b.h},80%,35%)`); c.fillStyle = gr;
    c.beginPath(); c.ellipse(x, y, r * .86, r, 0, 0, TAU); c.fill(); c.fillStyle = `hsl(${b.h},80%,35%)`; c.beginPath(); c.moveTo(x - 4, y + r + 3); c.lineTo(x + 4, y + r + 3); c.lineTo(x, y + r - 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .32, y - r * .4, r * .14, r * .24, -.5, 0, TAU); c.fill(); if (b.star) txt(c, '★', x, y + 1, { s: r * .9, w: 900, c: '#fff8c4' }); }
  function dart(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = '#c9ccd1'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(8, 12); c.stroke(); c.strokeStyle = '#2b2f36'; c.lineWidth = 4; c.beginPath(); c.moveTo(8, 12); c.lineTo(16, 24); c.stroke(); c.fillStyle = '#7dffb0'; c.beginPath(); c.moveTo(16, 24); c.lineTo(28, 26); c.lineTo(20, 34); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); st.b.forEach(b => { if (!b.pop) balloon(c, b); }); st.stuck.forEach(([x, y]) => dart(c, x, y, .8));
    st.parts.forEach(q => { c.fillStyle = `hsla(${q.h},85%,60%,${1 - q.t / .7})`; c.fillRect(q.x, q.y, 5, 3); });
    if (st.fly) { const k = st.fly.t / .2; dart(c, lerp(G.W / 2, st.fly.x, k), lerp(G.H * .95, st.fly.y, k), 2.2 - k * 1.4); }
    else { const sg = sight(); if (sg && !st.over) { c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(sg[0], sg[1], 9, 0, TAU); c.moveTo(sg[0] - 15, sg[1]); c.lineTo(sg[0] - 5, sg[1]); c.moveTo(sg[0] + 5, sg[1]); c.lineTo(sg[0] + 15, sg[1]); c.moveTo(sg[0], sg[1] - 15); c.lineTo(sg[0], sg[1] - 5); c.moveTo(sg[0], sg[1] + 5); c.lineTo(sg[0], sg[1] + 15); c.stroke(); }
      else if (!st.over) txt(c, 'Slide to aim, lift to throw', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.8)' }); }
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['DARTS', st.darts]); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt };
  return g;
})();


/* ======================= 14. Knock 'Em Down =======================
   The carnival can pyramids: three stacks of six on a shelf, left, centre and right, and nine balls. Point the phone at a
   stack and pitch it forward: hit the bottom row and the whole stack comes down. ===== */
const cans = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Z0 = -1, Y0 = 1.3, SZ = 4, SY = .92, CW = .12, CH = .17, BR = .05;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cx + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toPlane = (sx, sy) => { const d = SZ - Z0; return [(sx - cx) * d / f, Y0 + (hor - sy) * d / f]; };
  const g = { recentre: true, id: 'cans', n: 'Knock ’Em Down', hue: '#ff8f4a', ic: 'gcans', line: 'Three can pyramids, nine balls. Pitch it and bring them down.',
    tag: 'Three pyramids of six cans on the shelf: left, centre and right. Nine balls. Every can off the shelf scores, and clearing a whole stack with one ball is a big bonus.',
    how: { touch: 'Put your finger down to aim (the sight sits above it), then swipe up to throw: a faster swipe throws harder and higher.', motion: 'Point the phone at a stack to aim (turn or tilt it, tip it up and down), then pitch it forward. A soft throw drops low, a hard one flies high. Aim for the bottom row.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ err: .06, jit: .02, spread: .75 }, { err: .11, jit: .035, spread: .55 }, { err: .17, jit: .05, spread: .4 }][G.diff];
  g.lay = () => { f = Math.min(G.W * 2.05, G.H * 1.1); hor = G.H * .4; cx = G.W / 2; bg = null; };
  function stack() { st.cans = []; [-.78, 0, .78].forEach((sx, si) => { [[-1, 0], [0, 0], [1, 0], [-.5, 1], [.5, 1], [0, 2]].forEach(([u, row], k) => st.cans.push({ si, row, x: sx + u * (CW + .01), y: SY + row * CH, z: SZ, alive: true, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, k, hue: [8, 200, 48][si] })); }); }
  g.start = () => { st = { balls: 9, sc: 0, ban: null, fly: null, aim: null, over: false, parts: [], cleared: [false, false, false] }; stack(); };
  const sight = () => { if (G.mode === 'motion') { const [x, y] = [MO.px * 1.25, 1.12 + MO.py * .5]; return P3(x, y, SZ); } return st.aim; };
  function throwAt(tx, ty, r) { if (st.fly || st.over || st.balls <= 0) return; const d = D(); st.balls--; ty += cl((r - 1) * d.err * 2.2, -.35, .35) + rnd(-d.jit, d.jit); tx += rnd(-d.jit, d.jit);
    st.fly = { x0: .3, y0: 1.05, z0: .2, tx, ty, t: 0, T: .5, pw: cl(r, .5, 1.6) }; SFX.whoosh(); buzz(10); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 80]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 80]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st.aim) return; const [x, y] = toPlane(st.aim[0], st.aim[1]); st.aim = null; if (sw.dy > -30) return; throwAt(x, y, calib('cans_t', -sw.vy / G.H, 2.2)); };
  g.flick = pk => { const [sx, sy] = sight(), [x, y] = toPlane(sx, sy); throwAt(x, y, calib('cans_m', pk.m, 480)); };
  function knock(c, vx, vy, vz) { if (!c.alive) return; c.alive = false; c.vx = vx; c.vy = vy; c.vz = vz; c.vr = rnd(-12, 12); st.sc += 10; SFX.clack(.7); }
  function hit(b) { const d = D(); let any = false;
    st.cans.forEach(c => { if (!c.alive) return; const dx = b.x - c.x, dy = b.y - (c.y + CH / 2); if (Math.abs(dx) < CW / 2 + BR && Math.abs(dy) < CH / 2 + BR) { knock(c, -dx * 6 + rnd(-.5, .5), rnd(.5, 2), rnd(2, 4) * b.pw); any = true; } });
    if (any) { /* the hit spreads through the stack, harder throws knock more */
      for (let pass = 0; pass < 3; pass++) st.cans.forEach(c => { if (!c.alive) return; const near = st.cans.some(o => !o.alive && o.si === c.si && o.vz > 0 && Math.hypot(o.x - c.x, o.y - c.y) < CW * 1.25); if (near && Math.random() < d.spread * b.pw) knock(c, rnd(-1.5, 1.5), rnd(0, 1.5), rnd(1, 3)); });
      SFX.thud(.8); buzz(25); }
    else { SFX.thud(.3); }
    return any; }
  function support() { /* a can with nothing under it falls */ st.cans.forEach(c => { if (!c.alive || c.row === 0) return; const below = st.cans.filter(o => o.si === c.si && o.row === c.row - 1 && Math.abs(o.x - c.x) < CW * .7); if (below.some(o => !o.alive)) knock(c, rnd(-1, 1), 0, rnd(.3, 1)); }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    st.cans.forEach(c => { if (c.alive) return; c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rot += c.vr * dt; if (c.y < 0) { c.y = 0; c.vy = Math.abs(c.vy) * .3; c.vx *= .6; c.vz *= .5; c.vr *= .5; } });
    if (st.fly) { const b = st.fly; b.t += dt; const k = Math.min(1, b.t / b.T); b.x = lerp(b.x0, b.tx, k); b.z = lerp(b.z0, SZ, k); b.y = lerp(b.y0, b.ty, k) + Math.sin(k * Math.PI) * .35;
      if (k >= 1) { const before = st.cans.filter(c => c.alive).length, cl0 = [0, 1, 2].map(i => st.cans.some(c => c.si === i && c.alive)); hit(b); for (let i = 0; i < 3; i++) support(); st.fly = null; st.last = { x: b.x, y: b.y, t: .3 };
        const n = before - st.cans.filter(c => c.alive).length; [0, 1, 2].forEach(i => { if (cl0[i] && !st.cans.some(c => c.si === i && c.alive)) { const one = n >= 6; st.sc += one ? 100 : 30; st.ban = mkBanner(one ? 'One-ball knockdown! +100' : 'Stack cleared +30', '#ffd166', { z: one ? 22 : 26, d: 1.4, y: G.H * .2 }); SFX.cheer(one ? 1 : .6); } });
        if (!st.ban && n) st.ban = mkBanner(n + (n === 1 ? ' can' : ' cans'), '#fff', { z: 28, d: .8, y: G.H * .22 }); else if (!n) st.ban = mkBanner(b.y < SY ? 'Too low' : b.y > SY + CH * 3.4 ? 'Over the top' : 'Missed', '#ff9a9a', { z: 24, d: .8, y: G.H * .22 });
        if (st.cans.every(c => !c.alive)) { st.balls += 3; setTimeout(() => { stack(); st.ban = mkBanner('All down! New stacks, +3 balls', '#7dffb0', { z: 22, d: 1.6, y: G.H * .22 }); }, 900); }
        if (st.balls <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.cans.filter(c => !c.alive).length + ' cans down. ' + (st.sc >= 250 ? 'Win the big bear!' : 'Aim for the bottom row.'), score: st.sc }), 1300); } } }
    if (st.last) { st.last.t -= dt; if (st.last.t <= 0) st.last = null; } };
  function booth() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#24102e'); gr.addColorStop(1, '#0d0612'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = P3(-1.6, 2.4, SZ + .3), [x1, y1] = P3(1.6, 0, SZ + .3); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#c8283c' : '#f4ead6'; c.fillRect(x0 + (x1 - x0) * i / 10, y0, (x1 - x0) / 10 + 1, y1 - y0); }   /* striped back curtain */
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const [sx0, sy0] = P3(-1.4, SY, SZ - .2), [sx1, sy1] = P3(1.4, SY - .06, SZ + .2); gr = c.createLinearGradient(0, sy0, 0, sy1); gr.addColorStop(0, '#c48a52'); gr.addColorStop(1, '#7a4f2a'); c.fillStyle = gr; c.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0 + 6);   /* the shelf */
    c.fillStyle = '#3d2614'; const [a0, ay0] = P3(-1.4, SY - .06, SZ), [a1, ay1] = P3(1.4, 0, SZ); c.fillRect(a0, ay0, a1 - a0, ay1 - ay0);
    gr = c.createLinearGradient(0, ay1, 0, G.H); gr.addColorStop(0, '#2b1a10'); gr.addColorStop(1, '#5a3a22'); c.fillStyle = gr; c.fillRect(0, ay1, G.W, G.H - ay1);
    c.fillStyle = '#f7d46a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(G.W * (i + .5) / 9, 104, 5, 0, TAU); c.fill(); }   /* bulbs */ }); }
  function can(c2, cn) { const [x, y, k] = P3(cn.x, cn.y + CH / 2, cn.z), w = CW * k, h = CH * k; c2.save(); c2.translate(x, y); c2.rotate(cn.rot);
    const gr = c2.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, `hsl(${cn.hue},70%,32%)`); gr.addColorStop(.35, `hsl(${cn.hue},80%,62%)`); gr.addColorStop(1, `hsl(${cn.hue},70%,28%)`); c2.fillStyle = gr; c2.fillRect(-w / 2, -h / 2, w, h);
    c2.fillStyle = '#d8dde2'; c2.fillRect(-w / 2, -h / 2, w, h * .1); c2.fillRect(-w / 2, h / 2 - h * .1, w, h * .1); c2.fillStyle = 'rgba(255,255,255,.85)'; c2.fillRect(-w * .3, -h * .15, w * .6, h * .22); c2.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = booth(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.cans.slice().sort((a, b) => b.z - a.z).forEach(cn => can(c, cn));
    if (st.fly) { const b = st.fly, [x, y, k] = P3(b.x, b.y, b.z), r = Math.max(3, BR * k); c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#c33'; c.lineWidth = Math.max(1, r * .15); c.beginPath(); c.arc(x - r * .5, y, r * .8, -1, 1); c.stroke(); }
    const s2 = !st.fly && !st.over ? sight() : null; if (s2) { const [sx, sy] = s2; c.strokeStyle = '#7dffb0'; c.lineWidth = 2.5; c.beginPath(); c.arc(sx, sy, 14, 0, TAU); c.moveTo(sx - 22, sy); c.lineTo(sx - 6, sy); c.moveTo(sx + 6, sy); c.lineTo(sx + 22, sy); c.moveTo(sx, sy - 22); c.lineTo(sx, sy - 6); c.moveTo(sx, sy + 6); c.lineTo(sx, sy + 22); c.stroke(); }
    for (let i = 0; i < Math.min(st.balls, 12); i++) { c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(24 + i * 18, G.H - 30, 6.5, 0, TAU); c.fill(); }
    if (!st.fly && !st.over) txt(c, G.mode === 'motion' ? 'Point at a stack, then pitch the phone forward' : 'Finger down to aim, swipe up to throw', G.W / 2, G.H - 56, { s: KM() ? 16 : 13, w: 700, c: 'rgba(255,255,255,.85)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['BALLS', st.balls]); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt, P3 };
  return g;
})();

/* ======================= 15. Ring Toss =======================
   Bottles on a table, ten rings. Point the phone where you want the ring to land (left and right, tip it up to go further
   back) and flick it underarm. A ringer has to drop right over the neck. ===== */
const ringtoss = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Z0 = -.8, Y0 = 1.85, TY = .78, NH = .3;   /* standing at the counter, looking down onto the table */
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cx + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toTable = (sx, sy) => { const z = Z0 + f * (Y0 - TY) / Math.max(1, sy - hor); return [(sx - cx) * (z - Z0) / f, z]; };
  const g = { recentre: true, id: 'ringtoss', n: 'Ring Toss', hue: '#62d6c4', ic: 'grings', line: 'Ten rings, a table of bottles. Ring the gold one.',
    tag: 'Twenty bottles on the table and ten rings. A ringer has to drop right over a bottle neck: green scores 10, red 30, and the single gold bottle 100.',
    how: { touch: 'Put your finger on the table where you want the ring to land (the sight sits above it), then swipe up to toss: a quicker swipe goes further.', motion: 'Point the phone at a bottle: turn or tilt it left and right, tip it up to reach the back rows. Then flick it forward underarm. Too soft falls short, too hard goes long.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ tol: .075, err: .14, jit: .02 }, { tol: .055, err: .22, jit: .03 }, { tol: .04, err: .3, jit: .04 }][G.diff];
  g.lay = () => { f = Math.min(G.W * 1.55, G.H * .8); hor = G.H * .36; cx = G.W / 2; bg = null; };
  function table() { st.bot = []; const gold = (Math.random() * 20) | 0, reds = new Set(); while (reds.size < 4) { const r = (Math.random() * 20) | 0; if (r !== gold) reds.add(r); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const i = r * 5 + k; st.bot.push({ x: (k - 2) * .28, z: 2.1 + r * .38, kind: i === gold ? 'gold' : reds.has(i) ? 'red' : 'green', ring: null }); } }
  g.start = () => { st = { rings: 10, sc: 0, ringers: 0, ban: null, fly: null, flat: [], aim: null, over: false }; table(); };
  const sightTable = () => G.mode === 'motion' ? [MO.px * .78, 2.75 + MO.py * 1.1] : st.aim ? toTable(st.aim[0], st.aim[1]) : null;
  function toss(x, z, r) { if (st.fly || st.over || st.rings <= 0) return; const d = D(); st.rings--; z += cl((r - 1) * d.err * 1.8, -.6, .6) + rnd(-d.jit, d.jit); x += rnd(-d.jit, d.jit);
    st.fly = { x0: .15, y0: 1.0, z0: .2, tx: x, tz: z, t: 0, T: .65, spin: 0, hue: [180, 330, 50, 270][st.rings % 4] }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st.aim) return; const [x, z] = toTable(st.aim[0], st.aim[1]); st.aim = null; if (sw.dy > -30) return; toss(x, z, calib('rt_t', -sw.vy / G.H, 2.2)); };
  g.flick = pk => { const a = sightTable(); if (a) toss(a[0], a[1], calib('rt_m', pk.m, 460)); };
  const PTS = { green: 10, red: 30, gold: 100 };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    if (st.fly) { const b = st.fly; b.t += dt; b.spin += dt * 9; const k = Math.min(1, b.t / b.T); b.x = lerp(b.x0, b.tx, k); b.z = lerp(b.z0, b.tz, k); b.y = lerp(b.y0, TY + NH + .02, k) + Math.sin(k * Math.PI) * .55;
      if (k >= 1) { st.fly = null; const near = st.bot.map(o => [o, Math.hypot(o.x - b.x, o.z - b.z)]).sort((p1, p2) => p1[1] - p2[1])[0], tol = D().tol;
        if (near && near[1] < tol && !near[0].ring) { const o = near[0]; o.ring = { hue: b.hue, t: 0 }; const pts = PTS[o.kind]; st.sc += pts; st.ringers++; SFX.ding(o.kind === 'gold' ? 1 : .8); if (o.kind !== 'green') SFX.cheer(o.kind === 'gold' ? 1.2 : .6); buzz(30);
          st.ban = mkBanner(o.kind === 'gold' ? 'GOLD RINGER! +100' : 'Ringer! +' + pts, o.kind === 'gold' ? '#ffd166' : o.kind === 'red' ? '#ff8a8a' : '#7dffb0', { z: o.kind === 'gold' ? 30 : 32, d: 1.3, y: G.H * .2 }); }
        else { const clink = near && near[1] < .13; if (clink) { SFX.ding(.35); const o = near[0], a = Math.atan2(b.z - o.z, b.x - o.x); st.flat.push({ x: o.x + Math.cos(a) * .13, z: o.z + Math.sin(a) * .13, hue: b.hue }); st.ban = mkBanner('Clink! So close', '#fff', { z: 26, d: .9, y: G.H * .2 }); }
          else { SFX.thud(.3); st.flat.push({ x: b.x, z: b.z, hue: b.hue }); st.ban = mkBanner(b.z < 1.9 ? 'Short' : b.z > 3.4 ? 'Long' : 'Missed', '#ff9a9a', { z: 24, d: .8, y: G.H * .2 }); } }
        if (st.rings <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.ringers + ' ringer' + (st.ringers === 1 ? '' : 's') + ' from 10. ' + (st.ringers >= 3 ? 'Prize winner!' : 'Tip the phone up to reach the back rows.'), score: st.sc }), 1100); } } }
    st.bot.forEach(o => { if (o.ring && o.ring.t < 1) o.ring.t = Math.min(1, o.ring.t + dt * 3); }); };
  function stall() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#122236'); gr.addColorStop(1, '#070c14'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = P3(-1.2, 2.2, 4.1), [x1, y1] = P3(1.2, TY, 4.1); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#1d8a7c' : '#f2e9d8'; c.fillRect(x0 + (x1 - x0) * i / 12, y0, (x1 - x0) / 12 + 1, y1 - y0); }
    const q = [P3(-.9, TY, 1.8), P3(.9, TY, 1.8), P3(.9, TY, 3.9), P3(-.9, TY, 3.9)]; c.fillStyle = '#6a3b1f'; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let z = 2; z < 3.9; z += .19) { const a = P3(-.9, TY, z), b = P3(.9, TY, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const fr = P3(-.9, TY, 1.8), fr2 = P3(.9, TY - .22, 1.8); c.fillStyle = '#c8283c'; c.fillRect(fr[0], fr[1], fr2[0] - fr[0], fr2[1] - fr[1]); c.fillStyle = '#f7d46a'; c.fillRect(fr[0], fr[1], fr2[0] - fr[0], 3); c.fillStyle = '#f7d46a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(G.W * (i + .5) / 9, 104, 5, 0, TAU); c.fill(); } }); }
  function ringAt(c, x, y, z, hue, flat) { const [sx, sy, k] = P3(x, y, z), R = .085 * k; c.strokeStyle = `hsl(${hue},85%,60%)`; c.lineWidth = Math.max(2, .022 * k); c.beginPath(); c.ellipse(sx, sy, R, R * (flat ? .32 : .38), 0, 0, TAU); c.stroke(); }
  function bottle(c, o) { const [bx, by, k] = P3(o.x, TY, o.z), w = .07 * k, h = .2 * k, nw = .022 * k, nh = NH * k - h, col = o.kind === 'gold' ? '#e8b923' : o.kind === 'red' ? '#c93a3a' : '#2f8a4a';
    const gr = c.createLinearGradient(bx - w, 0, bx + w, 0); gr.addColorStop(0, col); gr.addColorStop(.35, '#ffffffaa'); gr.addColorStop(.5, col); gr.addColorStop(1, '#00000066'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx - w, by - h); c.quadraticCurveTo(bx - w, by - h - nh * .3, bx - nw, by - h - nh * .45); c.lineTo(bx - nw, by - h - nh); c.lineTo(bx + nw, by - h - nh); c.lineTo(bx + nw, by - h - nh * .45); c.quadraticCurveTo(bx + w, by - h - nh * .3, bx + w, by - h); c.lineTo(bx + w, by); c.fill();
    if (o.ring) ringAt(c, o.x, TY + NH * (1 - o.ring.t * .55), o.z, o.ring.hue); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = stall(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.flat.forEach(r => ringAt(c, r.x, TY + .01, r.z, r.hue, true));
    const a = !st.fly && !st.over ? sightTable() : null; if (a) { const [sx, sy, k] = P3(a[0], TY + NH, a[1]); c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(sx, sy, .085 * k, .085 * k * .38, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    st.bot.slice().sort((p1, p2) => p2.z - p1.z).forEach(o => bottle(c, o));
    if (st.fly) { const b = st.fly, [sx, sy, k] = P3(b.x, b.y, b.z), R = .085 * k; c.strokeStyle = `hsl(${b.hue},85%,60%)`; c.lineWidth = Math.max(2.5, .024 * k); c.beginPath(); c.ellipse(sx, sy, R, R * (.3 + .25 * Math.abs(Math.sin(b.spin))), Math.sin(b.spin) * .3, 0, TAU); c.stroke(); }
    for (let i = 0; i < st.rings; i++) { c.strokeStyle = `hsl(${[180, 330, 50, 270][i % 4]},85%,60%)`; c.lineWidth = 3; c.beginPath(); c.ellipse(24 + i * 22, G.H - 30, 8, 4, 0, 0, TAU); c.stroke(); }
    if (!st.fly && !st.over) txt(c, G.mode === 'motion' ? 'Point at a bottle (tip up for the back), flick to toss' : 'Finger on the table to aim, swipe up to toss', G.W / 2, G.H - 56, { s: KM() ? 16 : 13, w: 700, c: 'rgba(255,255,255,.85)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['RINGS', st.rings]); banner(c, st.ban); };
  g.test = { get st() { return st; }, toss, P3 };
  return g;
})();

/* ======================= 16. Archery =======================
   Ten arrows at a real target: 18 m, then 30 m, then 50 m. Tilt the phone back to draw the bow (the further back, the
   harder the draw and the flatter the arrow), point it left or right to aim, then fling it forward to loose. An arrow
   loosed on a half-drawn bow drops low; hold a full draw too long and your arms start to shake. Watch the wind. ===== */
const archery = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Y0 = 1.5, TR = .61, ENDS = [[18, 3], [30, 3], [50, 4]];
  const g = { recentre: true, id: 'archery', n: 'Archery', hue: '#e0b04a', ic: 'garrow', line: 'Draw, aim, loose. Ten arrows from 18 to 50 metres.',
    tag: 'Ten arrows at a full-size target: three at 18 m, three at 30 m, four at 50 m. Gold scores 10 and 9, red 8 and 7, blue 6 and 5, black 4 and 3, white 2 and 1. A perfect round is 100.',
    how: { touch: 'Put your finger on the bow and pull down to draw (further is a harder draw), slide left or right to aim, then let go to loose.',
      motion: 'Hold the phone up like a bow. Tilt it back towards you to draw the string (all the way back for a full draw), point it left or right to aim at the gold, then fling it forward to loose. A half-drawn bow drops the arrow low. Don’t hold a full draw too long: your arms start to shake.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wind: 0, shake: .2, hold: 4.5, span: 1.5 }, { wind: 2.2, shake: .4, hold: 3, span: 2.2 }, { wind: 4, shake: .8, hold: 2.2, span: 3 }][G.diff];
  const SPAN = () => TR * D().span;   /* the whole aiming range covers this much of the target at every distance: a small wobble is a small miss */
  g.lay = () => { hor = G.H * .38; cx = G.W / 2; bg = null; setF(); };
  const dist = () => { let n = st.n; for (const [d, k] of ENDS) { if (n < k) return d; n -= k; } return 50; };
  function setF() { if (!st) return; f = G.W * dist() * .4; }   /* the view zooms like a sight, so the target stays a good size */
  const P = (x, y, z) => [cx + f * x / z, hor - f * (y - Y0) / z, f / z];
  g.start = () => { st = { n: 0, sc: 0, xs: 0, ph: 'nock', t: 0, draw: 0, hold: 0, ax: 0, sway: [0, 0], arrows: [], fly: null, ban: null, wind: 0, last: null };
    newEnd(); nock(); setF(); };
  function newEnd() { st.wind = rnd(-1, 1) * D().wind; bg = null; }
  function nock() { st.ph = 'nock'; st.t = 0; st.draw = 0; st.hold = 0; st.ty0 = Math.min(MO.ty, st.rest == null ? MO.ty : st.rest); st.px0 = 0; }   /* rest = the most upright you've held the bow; drawing is measured from there */
  const aimRaw = () => G.mode === 'motion' ? cl(MO.tx + (MO.yaw || 0) / 28 - st.px0, -1, 1) : st.taim || 0;
  const aimX = () => st.ax || 0;   /* smoothed in step(), so the sight glides instead of jumping with every tremor */
  const drawNow = () => G.mode === 'motion' ? cl((MO.ty - st.ty0) * 1.5, 0, 1) : st.tdraw || 0;
  function loose(draw, ax) { if (st.ph !== 'nock' || st.fly) return; if (draw < .2) { st.ban = mkBanner('Draw the bow first', '#ffd166', { z: 22, d: 1, y: G.H * .2 }); return; }
    const Dm = dist(), v = 30 + 52 * draw, tof = Dm / v, drop = .5 * 9.8 * (tof * tof - Math.pow(Dm / 82, 2)) , sway = st.sway;
    const x = ax * SPAN() + st.wind * tof * .45 + sway[0] * .25, y = Y0 - drop + sway[1] * .25;
    st.fly = { x, y, Dm, t: 0, T: Math.max(.25, tof * 1.3), draw }; st.ph = 'fly'; SFX.whoosh(); buzz(15); }
  g.down = p => { if (G.mode !== 'touch' || st.ph !== 'nock') return; st.tp = p; st.tdraw = 0; };
  g.move = p => { if (G.mode !== 'touch' || !st.tp) return; st.tdraw = cl((p.y - st.tp.y) / (G.H * .25), 0, 1); st.taim = cl((p.x - st.tp.x) / (G.W * .45), -1, 1); };
  g.up = () => { if (G.mode !== 'touch' || !st.tp) return; st.tp = null; st.ax = st.taim; loose(st.tdraw, st.taim); st.tdraw = 0; };
  g.flick = pk => { if (st.ph === 'nock') loose(cl((MO.py - st.ty0) * 1.5, 0, 1), aimX()); };   /* the draw and aim from just before the fling */
  const ring = (x, y) => { const r = Math.hypot(x, y - Y0) / TR; if (r > 1) return 0; return Math.max(1, 10 - Math.floor(r * 10)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.t += dt;
    if (st.ph === 'nock') { st.ax = lerp(st.ax || 0, aimRaw(), Math.min(1, dt * 7)); if (G.mode === 'motion' && MO.ty < st.ty0) st.ty0 = MO.ty; st.rest = st.ty0; const d = drawNow(); st.draw = lerp(st.draw, d, Math.min(1, dt * 12)); if (st.draw > .8) st.hold += dt; else st.hold = Math.max(0, st.hold - dt * 2);
      const sh = D().shake * (.15 + st.draw * .3 + Math.max(0, st.hold - D().hold) * 1.2); st.sway = [Math.sin(st.t * 2.3) * sh * .6 + Math.sin(st.t * 5.1) * sh * .3, Math.sin(st.t * 1.9 + 1) * sh * .5 + Math.sin(st.t * 4.3) * sh * .25];
      if (st.draw > .25 && Math.random() < dt * 3) SFX.tick(.15 * st.draw); }
    if (st.fly) { const a = st.fly; a.t += dt; if (a.t >= a.T) { st.fly = null; const pts = ring(a.x, a.y), X = Math.hypot(a.x, a.y - Y0) < TR * .05; st.arrows.push({ x: a.x, y: a.y, d: a.Dm, end: st.n < 3 ? 0 : st.n < 6 ? 1 : 2 }); st.n++;
        st.sc += pts; if (X) st.xs++; SFX[pts ? 'thud' : 'drop'](pts ? 1 : .6); buzz(pts >= 9 ? 40 : 15); if (pts === 10) SFX.cheer(.8);
        st.ban = mkBanner(pts ? (X ? 'X! Dead centre' : pts === 10 ? 'Ten!' : String(pts)) : 'Missed the target', pts >= 9 ? '#ffd166' : pts >= 7 ? '#ff8a6a' : pts ? '#fff' : '#ff9a9a', { z: 34, d: 1.2, y: G.H * .2 });
        st.last = { x: a.x, y: a.y, t: 1.6 };
        if (st.n >= 10) { st.ph = 'done'; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.xs ? st.xs + ' X' + (st.xs === 1 ? '' : 's') + ' in the middle.' : st.sc >= 80 ? 'Olympic stuff.' : 'Full draw, then a smooth fling forward.', score: st.sc }), 1500); }
        else { st.ph = 'wait'; setTimeout(() => { const ne = st.n === 3 || st.n === 6; if (ne) { newEnd(); setF(); st.ban = mkBanner(dist() + ' metres', '#7dffb0', { z: 30, d: 1.4, y: G.H * .2, sub: Math.abs(st.wind) > .3 ? 'Wind ' + Math.abs(st.wind).toFixed(1) + ' m/s ' + (st.wind > 0 ? '→' : '←') : 'No wind' }); } nock(); }, 1300); } } }
    if (st.last) { st.last.t -= dt; if (st.last.t <= 0) st.last = null; } };
  function range() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#7fb8e6'); gr.addColorStop(1, '#e6f1f6'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hor + 2);
    c.fillStyle = '#4c7a3e'; c.beginPath(); c.moveTo(0, hor); for (let x = 0; x <= G.W; x += 18) c.lineTo(x, hor - 14 - Math.sin(x * .03) * 8 - Math.random() * 6); c.lineTo(G.W, hor); c.fill();
    gr = c.createLinearGradient(0, hor, 0, G.H); gr.addColorStop(0, '#7fae58'); gr.addColorStop(1, '#3f7a34'); c.fillStyle = gr; c.fillRect(0, hor, G.W, G.H - hor);
    for (let z = 5; z < 80; z *= 1.3) { const y = P(0, 0, z)[1]; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, y, G.W, Math.max(1, (G.H - hor) * 2.2 / z)); } }); }
  function target(c) { const Dm = dist(), [x, y, k] = P(0, Y0, Dm), R = TR * k;
    const [lx, ly] = P(-TR * 1.1, .1, Dm), [rx2] = P(TR * 1.1, .1, Dm); c.strokeStyle = '#8a6a3a'; c.lineWidth = Math.max(2, k * .06); c.beginPath(); c.moveTo(lx, ly); c.lineTo(x - R * .6, y); c.moveTo(rx2, ly); c.lineTo(x + R * .6, y); c.stroke();   /* the stand */
    c.fillStyle = '#d8c79a'; c.beginPath(); c.arc(x, y, R * 1.12, 0, TAU); c.fill();
    const cols = ['#ffffff', '#ffffff', '#222', '#222', '#3aa0e6', '#3aa0e6', '#e33b3b', '#e33b3b', '#f5d02a', '#f5d02a'];
    for (let i = 0; i < 10; i++) { c.fillStyle = cols[i]; c.beginPath(); c.arc(x, y, R * (1 - i / 10), 0, TAU); c.fill(); c.strokeStyle = i === 2 || i === 3 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(x, y, R * .05, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.stroke();
    st.arrows.forEach(a => { if (a.d !== Dm) return; const [ax, ay, ak] = P(a.x, a.y, Dm); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(ax, ay, Math.max(2, ak * .008), 0, TAU); c.fill(); c.strokeStyle = '#3b2a1a'; c.lineWidth = Math.max(1.5, ak * .006); c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + ak * .05, ay + ak * .05); c.stroke(); c.fillStyle = '#ff4f6a'; c.beginPath(); c.moveTo(ax + ak * .05, ay + ak * .05); c.lineTo(ax + ak * .075, ay + ak * .04); c.lineTo(ax + ak * .065, ay + ak * .07); c.fill(); }); }
  function bow(c) { /* first person: the bow held up in your left hand, the arrow pointing at the target, the string coming back to you as you draw */
    const d = st.ph === 'nock' ? st.draw : 0, ax = st.ph === 'nock' ? aimX() : 0, rx = G.W * .22 + ax * G.W * .05, ry = G.H * .74, L = G.H * .36, bend = 22 + d * 30;
    const top = [rx + bend * .55, ry - L * .5], bot = [rx + bend * .55, ry + L * .5], nock = [G.W * .55 + ax * G.W * .03, ry + L * .08 + d * L * .3];
    c.lineCap = 'round'; c.strokeStyle = '#5a3c22'; c.lineWidth = 8; c.beginPath(); c.moveTo(rx, ry - L * .1); c.quadraticCurveTo(rx - bend * .5, ry - L * .3, top[0], top[1]); c.moveTo(rx, ry + L * .1); c.quadraticCurveTo(rx - bend * .5, ry + L * .3, bot[0], bot[1]); c.stroke();   /* limbs */
    c.strokeStyle = '#2b2b30'; c.lineWidth = 13; c.beginPath(); c.moveTo(rx, ry - L * .13); c.lineTo(rx, ry + L * .13); c.stroke(); c.fillStyle = '#d9b08c'; c.beginPath(); c.ellipse(rx - 4, ry + L * .02, 13, 22, 0, 0, TAU); c.fill();   /* riser and your hand */
    c.strokeStyle = 'rgba(245,245,245,.95)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(nock[0], nock[1]); c.lineTo(bot[0], bot[1]); c.stroke();   /* string */
    if (st.ph === 'nock') { const tip = [rx - 6, ry - L * .02]; c.strokeStyle = '#3b2a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(nock[0], nock[1]); c.lineTo(tip[0], tip[1]); c.stroke();
      c.fillStyle = '#c0c4c8'; const a = Math.atan2(tip[1] - nock[1], tip[0] - nock[0]); c.save(); c.translate(tip[0], tip[1]); c.rotate(a); c.beginPath(); c.moveTo(12, 0); c.lineTo(-4, -6); c.lineTo(-4, 6); c.fill(); c.restore();
      c.save(); c.translate(nock[0], nock[1]); c.rotate(a); c.fillStyle = '#ff4f6a'; c.beginPath(); c.moveTo(6, 0); c.lineTo(22, -8); c.lineTo(26, 0); c.lineTo(22, 8); c.fill(); c.restore();
      c.fillStyle = '#d9b08c'; c.beginPath(); c.ellipse(nock[0] + 6, nock[1] + 8, 14, 11, .4, 0, TAU); c.fill(); }   /* your drawing hand */ }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = range(); c.drawImage(bg, 0, 0, G.W, G.H); target(c);
    if (st.fly) { const a = st.fly, k = Math.min(1, a.t / a.T), z = lerp(a.Dm * .35, a.Dm, k), [x, y, kk] = P(lerp(0, a.x, k), lerp(Y0 - .25, a.y, k) + Math.sin(k * Math.PI) * .25 * a.Dm / 30, z), L = Math.max(4, kk * .7);
      c.strokeStyle = '#3b2a1a'; c.lineWidth = Math.max(1.5, kk * .01); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + L * .3); c.stroke(); c.fillStyle = '#ff4f6a'; c.beginPath(); c.arc(x, y + L * .3, Math.max(1.5, kk * .012), 0, TAU); c.fill(); }
    if (st.ph === 'nock') { const Dm = dist(), ax = aimX(), d = st.draw, sway = st.sway, [sx, sy] = P(ax * SPAN() + sway[0] * .25, Y0 + sway[1] * .25, Dm), col = st.hold > D().hold ? '#ff6b6b' : d > .85 ? '#7dffb0' : '#ffd166';
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 16, 0, TAU); c.moveTo(sx - 26, sy); c.lineTo(sx - 8, sy); c.moveTo(sx + 8, sy); c.lineTo(sx + 26, sy); c.moveTo(sx, sy - 26); c.lineTo(sx, sy - 8); c.moveTo(sx, sy + 8); c.lineTo(sx, sy + 26); c.stroke();   /* your sight pin */
      const bw = G.W * .5, bx = G.W * .25, by = G.H * .88; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, bx - 3, by - 3, bw + 6, 14, 6); c.fill(); c.fillStyle = col; rr(c, bx, by, bw * d, 8, 4); c.fill(); txt(c, d > .85 ? 'FULL DRAW' : 'DRAW', G.W / 2, by - 10, { s: 11, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 });
      txt(c, G.mode === 'motion' ? (d < .2 ? 'Tilt the phone back to draw' : d > .85 ? 'Aim… then fling it forward' : 'Keep drawing…') : (d < .2 ? 'Finger on the bow, pull down to draw' : 'Slide to aim, let go to loose'), G.W / 2, by + 30, { s: KM() ? 16 : 13, w: 700, c: '#fff', sh: 1 }); }
    bow(c);
    if (Math.abs(st.wind) > .3) { const w = st.wind; txt(c, 'WIND ' + Math.abs(w).toFixed(1) + ' m/s', G.W / 2, 122, { s: 11, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(G.W / 2 - 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 14 * Math.sign(w), 129); c.moveTo(G.W / 2 + 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 14 * Math.sign(w), 139); c.stroke(); }
    txt(c, dist() + ' m · arrow ' + Math.min(10, st.n + 1) + ' of 10', G.W / 2, 104, { s: 12, w: 800, c: 'rgba(255,255,255,.9)', sh: 1 });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['ARROWS', 10 - st.n]); banner(c, st.ban); };
  g.test = { get st() { return st; }, loose, ring, dist };
  return g;
})();

/* ======================= Breakout ======================= */
const brick = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'brick', n: 'Breakout', hue: '#7c8cff', ic: 'gbrick', line: 'Bounce the ball, break the wall. The arcade classic, steered by tilting.',
    tag: 'Keep the ball in play with your paddle and break every brick. Clear the wall and a faster one appears. Where the ball hits your paddle sets its angle.',
    how: { touch: 'Slide your finger left and right to move the paddle. Tap to launch the ball.', motion: 'Tilt the phone left and right to move the paddle. Flick the phone or tap to launch the ball.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ pw: .3, sp: .55, lives: 5 }, { pw: .22, sp: .7, lives: 3 }, { pw: .16, sp: .85, lives: 3 }][G.diff];
  const COLS = ['#ff5c6c', '#ff9a4d', '#ffd24d', '#6fdc7a', '#4dc4ff', '#9a7cff'];
  function wall() { const C = 8, R = 6, top = G.H * .17, m = 12, bw = (G.W - 2 * m) / C, bh = Math.min(24, G.H * .028); st.bricks = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) st.bricks.push({ x: m + c * bw + 2, y: top + r * (bh + 4), w: bw - 4, h: bh, col: COLS[r], pts: (R - r) * 10, hp: st.lv > 2 && r === 0 ? 2 : 1 }); }
  function serve() { st.ball = { x: st.px, y: st.py - 14, vx: 0, vy: 0, stuck: true }; st.wait = 0; }
  const pw = () => G.W * D().pw * (KM() ? 1.3 : 1);
  function launch() { const b = st && st.ball; if (!b || !b.stuck || st.over) return; const s = G.H * D().sp * (1 + (st.lv - 1) * .08), a = rnd(-.5, .5); b.stuck = false; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; SFX.beep(660); }
  g.lay = () => { bg = null; if (st) { st.py = G.H * .86; if (st.bricks) wall(); } };
  g.start = () => { st = { sc: 0, lv: 1, lives: D().lives, px: G.W / 2, py: G.H * .86, fx: null, ban: mkBanner('Break the wall', '#9aa8ff', { z: 30, d: 1.2 }) }; wall(); serve(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; st.tap = p; }; g.move = p => { st.fx = p.x; }; g.up = p => { if (st.tap && Math.abs(p.x - st.tap.x) < 14) launch(); st.tap = null; };
  g.flick = () => launch();
  g.step = dt => { if (!st) return; stepBanner(st, dt); const hp = pw() / 2;
    const tx = G.mode === 'motion' ? G.W / 2 + MO.px * G.W / 2 : (st.fx == null ? st.px : st.fx); st.px = lerp(st.px, cl(tx, hp, G.W - hp), Math.min(1, dt * 16));
    const b = st.ball; if (st.over) return;
    if (b.stuck) { b.x = st.px; b.y = st.py - 14; st.wait += dt; if (st.wait > 3) launch(); return; }
    const r = 8, n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4) + 1, h = dt / n;
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); SFX.tick(.5); } if (b.x > G.W - r) { b.x = G.W - r; b.vx = -Math.abs(b.vx); SFX.tick(.5); } if (b.y < G.H * .12 + r) { b.y = G.H * .12 + r; b.vy = Math.abs(b.vy); SFX.tick(.5); }
      if (b.vy > 0 && b.y + r >= st.py - 6 && b.y + r <= st.py + 12 && Math.abs(b.x - st.px) <= hp + r) { const k = cl((b.x - st.px) / hp, -1, 1), s = Math.hypot(b.vx, b.vy) * 1.01, a = k * 1.05; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = st.py - 6 - r; SFX.clack(.8); buzz(8); }
      for (const k of st.bricks) { if (k.dead || b.x + r < k.x || b.x - r > k.x + k.w || b.y + r < k.y || b.y - r > k.y + k.h) continue;
        const ox = Math.min(b.x + r - k.x, k.x + k.w - (b.x - r)), oy = Math.min(b.y + r - k.y, k.y + k.h - (b.y - r)); if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
        if (--k.hp <= 0) { k.dead = true; k.t = 0; st.sc += k.pts; SFX.pop(); } else SFX.clack(1); buzz(10); break; } }
    if (b.y > G.H + 20) { st.lives--; SFX.drop(); buzz(40);
      if (st.lives <= 0) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: 'You reached wall ' + st.lv + '.', score: st.sc }), 900); } else { st.ban = mkBanner(st.lives + (st.lives === 1 ? ' ball' : ' balls') + ' left', '#ff9a9a', { z: 30, d: 1 }); serve(); } }
    st.bricks.forEach(k => { if (k.dead) k.t += dt; });
    if (st.bricks.every(k => k.dead)) { st.lv++; st.sc += 100; SFX.chime(); st.ban = mkBanner('Wall ' + st.lv, '#9aa8ff', { z: 32, sub: '+100 · faster ball', d: 1.4 }); wall(); serve(); } };
  function back() { return off(c => { const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#14163a'); gr.addColorStop(1, '#06070f'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.strokeStyle = 'rgba(120,140,255,.07)'; c.lineWidth = 1; for (let x = 0; x < G.W; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, G.H); c.stroke(); } for (let y = 0; y < G.H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, G.H * .12 - 2, G.W, 2); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = back(); c.drawImage(bg, 0, 0, G.W, G.H);
    for (const k of st.bricks) { if (k.dead) { if (k.t < .25) { c.globalAlpha = 1 - k.t / .25; c.fillStyle = k.col; c.fillRect(k.x - k.t * 20, k.y - k.t * 10, k.w + k.t * 40, k.h + k.t * 20); c.globalAlpha = 1; } continue; }
      const gr = c.createLinearGradient(0, k.y, 0, k.y + k.h); gr.addColorStop(0, '#fff'); gr.addColorStop(.15, k.col); gr.addColorStop(1, k.hp > 1 ? '#3a3a44' : k.col); c.fillStyle = gr; rr(c, k.x, k.y, k.w, k.h, 4); c.fill(); }
    const hp = pw() / 2; c.shadowColor = '#9aa8ff'; c.shadowBlur = 16; c.fillStyle = '#e8ecff'; rr(c, st.px - hp, st.py - 6, hp * 2, 12, 6); c.fill();
    const b = st.ball; c.shadowColor = '#fff'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 8, 0, TAU); c.fill(); c.shadowBlur = 0;
    if (b.stuck && !st.over) txt(c, G.mode === 'motion' ? 'Flick or tap to launch' : 'Tap to launch', G.W / 2, st.py + 40, { s: 15, c: 'rgba(255,255,255,.75)' });
    scoreHud(c, ['SCORE', st.sc, '#9aa8ff'], ['BALLS', st.lives]); banner(c, st.ban); };
  g.test = { get st() { return st; }, launch };
  return g;
})();

/* ======================= Pong ======================= */
const pong = (() => {
  let st = null, bg = null; const WIN = 7;
  const g = { recentre: true, id: 'pong', n: 'Pong', hue: '#5fffc8', ic: 'gpong', line: 'The first video game: one paddle each, first to seven.',
    tag: 'You at the bottom, the computer at the top. Get the ball past its paddle. Hit the ball with the edge of your paddle to send it at an angle. First to seven wins.',
    how: { touch: 'Slide your finger left and right to move your paddle.', motion: 'Tilt the phone left and right to move your paddle.' },
    best: { fmt: b => 'Biggest win: by ' + b, better: (a, b) => a > b } };
  const D = () => [{ cpu: .45, sp: .55, pw: .3, err: .3 }, { cpu: .7, sp: .7, pw: .24, err: .18 }, { cpu: .95, sp: .85, pw: .2, err: .08 }][G.diff];
  const pw = () => G.W * D().pw * (KM() ? 1.3 : 1), py = () => G.H * .88, cy = () => G.H * .16;
  function serve(dir) { const s = G.H * D().sp, a = rnd(-.45, .45); st.ball = { x: G.W / 2, y: G.H * .52, vx: Math.sin(a) * s, vy: Math.cos(a) * s * dir, wait: .9 }; st.aim = rnd(-1, 1) * D().err; }
  g.lay = () => { bg = null; };
  g.start = () => { st = { me: 0, cpu: 0, px: G.W / 2, cx: G.W / 2, fx: null }; serve(1); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => {};
  g.step = dt => { if (!st) return; stepBanner(st, dt); const hp = pw() / 2;
    const tx = G.mode === 'motion' ? G.W / 2 + MO.px * G.W / 2 : (st.fx == null ? st.px : st.fx); st.px = lerp(st.px, cl(tx, hp, G.W - hp), Math.min(1, dt * 16));
    const b = st.ball; if (st.over) return;
    const want = b.vy < 0 ? b.x + st.aim * hp * 2 : G.W / 2, mx = G.W * 1.4 * D().cpu * dt; st.cx = cl(st.cx + cl(want - st.cx, -mx, mx), hp, G.W - hp);
    if (b.wait > 0) { b.wait -= dt; return; }
    const r = 9, n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4) + 1, h = dt / n;
    const pad = (y, x, dir) => { if (Math.abs(b.y - y) < r + 6 && Math.abs(b.x - x) <= hp + r && Math.sign(b.vy) === -dir) { const k = cl((b.x - x) / hp, -1, 1), s = Math.min(G.H * 1.6, Math.hypot(b.vx, b.vy) * 1.06); b.vx = Math.sin(k) * s; b.vy = Math.cos(k) * s * dir; b.y = y + dir * (r + 6); return true; } return false; };
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h; if (b.x < r || b.x > G.W - r) { b.vx = -b.vx; b.x = cl(b.x, r, G.W - r); SFX.tick(.5); }
      if (pad(py(), st.px, -1)) { SFX.clack(.9); buzz(8); } if (pad(cy(), st.cx, 1)) { SFX.clack(.7); st.aim = rnd(-1, 1) * D().err; } }
    if (b.y < 0 || b.y > G.H) { const pt = b.y < 0; if (pt) { st.me++; SFX.ding(); } else { st.cpu++; SFX.groan(); } buzz(30);
      if (st.me >= WIN || st.cpu >= WIN) { st.over = true; const win = st.me > st.cpu; if (win) SFX.cheer(); setTimeout(() => G.end({ head: (win ? 'You win ' : 'You lose ') + st.me + '–' + st.cpu, sub: win ? 'Nice paddle work.' : 'Hit the ball with the edge of your paddle to beat it.', score: win ? st.me - st.cpu : 0 }), 900); }
      else { st.ban = mkBanner(pt ? 'Point!' : 'Missed', '#5fffc8', { z: 30, d: .9 }); serve(pt ? -1 : 1); } } };
  g.draw = c => { if (!st) return;
    if (!bg || !bg.width) bg = off(c => { c.fillStyle = '#040807'; c.fillRect(0, 0, G.W, G.H); c.strokeStyle = 'rgba(95,255,200,.25)'; c.setLineDash([10, 12]); c.lineWidth = 3; c.beginPath(); c.moveTo(0, G.H * .52); c.lineTo(G.W, G.H * .52); c.stroke(); c.setLineDash([]); });
    c.drawImage(bg, 0, 0, G.W, G.H); txt(c, String(st.cpu), G.W / 2, G.H * .38, { s: 72, w: 800, c: 'rgba(95,255,200,.16)' }); txt(c, String(st.me), G.W / 2, G.H * .66, { s: 72, w: 800, c: 'rgba(95,255,200,.16)' });
    const hp = pw() / 2, b = st.ball; c.shadowColor = '#5fffc8'; c.shadowBlur = 18; c.fillStyle = '#5fffc8'; c.fillRect(st.px - hp, py() - 6, hp * 2, 12); c.fillRect(st.cx - hp, cy() - 6, hp * 2, 12); c.fillRect(b.x - 9, b.y - 9, 18, 18); c.shadowBlur = 0;
    banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

/* ======================= Rocket Landing ======================= */
const rocket = (() => {
  let st = null, bg = null; const N = 5;
  const g = { recentre: true, id: 'rocket', n: 'Rocket Landing', hue: '#ff9f43', ic: 'grocket', line: 'A booster is coming home. Get the barge under it, right on the X.',
    tag: 'Five boosters drop through gusty wind. Drive the barge so each one touches down on the X. Dead centre scores 100, anywhere on the deck lands it, and a miss splashes into the sea.',
    how: { touch: 'Hold your finger where you want the barge to go. It has weight, so start moving early.', motion: 'Tilt the phone left and right to drive the barge. It has weight, so start moving early and ease off before you arrive.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wind: .35, fall: .15, deck: .42 }, { wind: .7, fall: .19, deck: .34 }, { wind: 1.1, fall: .24, deck: .28 }][G.diff];
  const sea = () => G.H * .8, dw = () => G.W * D().deck * (KM() ? 1.25 : 1);
  function drop() { st.r = { x: rnd(.25, .75) * G.W, y: G.H * .1, vx: 0, vy: G.H * D().fall, ph: rnd(0, 6), t: 0 }; st.res = null; }
  g.lay = () => { bg = null; };
  g.start = () => { st = { n: 0, sc: 0, lands: 0, bx: G.W / 2, bv: 0, fx: null, ban: mkBanner('Booster 1', '#ffb96b', { z: 30, d: 1.2 }) }; drop(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    const thr = G.mode === 'motion' ? cl(MO.tx * 2.2, -1, 1) : (st.fx == null ? 0 : cl((st.fx - st.bx) / (G.W * .2), -1, 1));
    st.bv += (thr * G.W * .9 - st.bv) * Math.min(1, dt * 1.6); st.bx += st.bv * dt; const hw = dw() / 2; if (st.bx < hw) { st.bx = hw; st.bv = 0; } if (st.bx > G.W - hw) { st.bx = G.W - hw; st.bv = 0; }
    const r = st.r;
    if (st.res) { st.res.t += dt; if (st.res.t > 1.8 && !st.over) { st.n++; if (st.n >= N) { st.over = true; G.end({ head: st.sc + ' points', sub: st.lands + ' of ' + N + ' boosters landed.', score: st.sc }); } else { st.ban = mkBanner('Booster ' + (st.n + 1), '#ffb96b', { z: 30, d: 1 }); drop(); } } return; }
    r.t += dt; const gust = Math.sin(r.t * .9 + r.ph) * .6 + Math.sin(r.t * 2.3 + r.ph * 2) * .4;
    r.vx += (gust * D().wind * G.W * .25 - r.vx) * Math.min(1, dt * 1.2); r.x = cl(r.x + r.vx * dt, G.W * .08, G.W * .92);
    const near = (sea() - r.y) / (sea() - G.H * .1); r.y += r.vy * (near < .25 ? .55 : 1) * dt;   /* the landing burn slows the last stretch */
    if (r.y >= sea() - 10) { r.y = sea() - 10; const off = Math.abs(r.x - st.bx), hw2 = dw() / 2 * .9; let pts = 0, msg = 'Splash', col = '#ff9a9a';
      if (off <= hw2) { pts = Math.round(100 - off / hw2 * 60); st.lands++; msg = off < hw2 * .1 ? 'Bullseye!' : 'Landed'; col = '#7dffb0'; SFX.thud(1); if (pts > 90) SFX.cheer(.6); } else SFX.drop();
      st.sc += pts; st.res = { t: 0, ok: pts > 0 }; buzz(pts ? 30 : 60); st.ban = mkBanner(msg, col, { z: 34, sub: pts ? '+' + pts : '', d: 1.4 }); } };
  function scene() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, sea()); gr.addColorStop(0, '#0b1a3a'); gr.addColorStop(.62, '#ff8a5c'); gr.addColorStop(1, '#ffd1a1'); c.fillStyle = gr; c.fillRect(0, 0, G.W, sea());
    gr = c.createLinearGradient(0, sea(), 0, G.H); gr.addColorStop(0, '#1f4f7a'); gr.addColorStop(1, '#08213a'); c.fillStyle = gr; c.fillRect(0, sea(), G.W, G.H - sea());
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * G.W, Math.random() * sea() * .4, 1.5, 1.5); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = scene(); c.drawImage(bg, 0, 0, G.W, G.H);
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= G.W; x += 10) c.lineTo(x, sea() + 10 + k * 18 + Math.sin(x * .04 + G.t * 2 + k) * 3); c.stroke(); }
    const hw = dw() / 2, by = sea() - 2 + Math.sin(G.t * 1.7) * 1.5;
    c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(st.bx - hw, by); c.lineTo(st.bx + hw, by); c.lineTo(st.bx + hw * .92, by + 16); c.lineTo(st.bx - hw * .92, by + 16); c.fill();
    c.fillStyle = '#5a626e'; c.fillRect(st.bx - hw, by - 6, hw * 2, 6); c.strokeStyle = '#ffd24d'; c.lineWidth = 3; c.beginPath(); c.moveTo(st.bx - 12, by - 14); c.lineTo(st.bx + 12, by - 2); c.moveTo(st.bx + 12, by - 14); c.lineTo(st.bx - 12, by - 2); c.stroke();
    if (Math.abs(st.bv) > 25) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(st.bx - Math.sign(st.bv) * (hw + 14) - 12, by + 12, 24, 3); }
    const r = st.r, L = G.H * .16, w = 14; let ry = r.y; if (st.res && !st.res.ok) ry = Math.min(r.y + st.res.t * G.H * .2, G.H + L);
    c.save(); c.translate(r.x, ry); c.rotate(st.res && st.res.ok ? 0 : cl(r.vx / (G.W * .5), -.3, .3));
    if (!st.res) { const fl = 14 + Math.random() * 10, fg = c.createLinearGradient(0, 0, 0, fl * 2); fg.addColorStop(0, '#fff6c2'); fg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, fl * 2); c.fill(); }
    c.fillStyle = '#eef1f5'; c.fillRect(-w / 2, -L, w, L); c.fillStyle = '#1d2129'; c.fillRect(-w / 2, -L, w, 6); c.fillRect(-w / 2, -14, w, 4);
    c.strokeStyle = '#9aa3ad'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -4); c.lineTo(-w / 2 - 8, 8); c.moveTo(w / 2, -4); c.lineTo(w / 2 + 8, 8); c.stroke();
    c.fillStyle = '#606873'; c.fillRect(-w / 2 - 5, -L + 8, 4, 8); c.fillRect(w / 2 + 1, -L + 8, 4, 8); c.restore();
    if (!st.res && G.diff < 2) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(r.x, sea() - 24); c.lineTo(r.x - 6, sea() - 34); c.lineTo(r.x + 6, sea() - 34); c.fill(); }
    scoreHud(c, ['SCORE', st.sc, '#ffb96b'], ['BOOSTER', Math.min(N, st.n + 1) + '/' + N]); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

/* ======================= the road: a classic arcade 3D road (segments with curve and height), shared by the racing games ======================= */
function mkRoad() {
  const R = { L: 200, rw: 1000, camH: 1000, depth: .84, draw: 150, segs: [], len: 0 };
  R.build = spec => { R.segs = []; let y = 0; for (const [n, cu, hi] of spec) { for (let i = 0; i < n; i++) { const e = k => (1 - Math.cos(Math.PI * k / n)) / 2; R.segs.push({ c: cu, y1: y + hi * e(i), y2: y + hi * e(i + 1), i: R.segs.length }); } y += hi; } R.len = R.segs.length * R.L; };
  R.seg = z => R.segs[((Math.floor(z / R.L) % R.segs.length) + R.segs.length) % R.segs.length];
  R.hAt = z => { const s = R.seg(z), f = (((z % R.L) + R.L) % R.L) / R.L; return s.y1 + (s.y2 - s.y1) * f; };
  R.grade = z => { const s = R.seg(z); return (s.y2 - s.y1) / R.L; };
  /* th: { sky: [top, bottom], grass: [a, b], road: [a, b], rumble: [a, b], lane, hills } */
  R.render = (c, W, H, pos, px, th) => {
    const N = R.segs.length, i0 = Math.floor(pos / R.L), pct = (pos % R.L) / R.L, camY = R.camH + R.hAt(pos), camX = px * R.rw;
    let gr = c.createLinearGradient(0, 0, 0, H * .62); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (th.hills) { c.fillStyle = th.hills; const sh = R.seg(pos).c * 0; c.beginPath(); c.moveTo(0, H * .5); for (let x = 0; x <= W; x += 12) c.lineTo(x, H * .5 - 30 - Math.sin((x + pos * .002) * .015) * 18 - Math.sin(x * .041) * 9 + sh); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
    let x = 0, dx = -R.segs[i0 % N].c * pct, maxy = H; const ldy = R.segs[N - 1].y2 - R.segs[0].y1;   /* a looping course that drops overall (downhill) keeps dropping past the seam */
    for (let n = 0; n < R.draw; n++) {
      const s = R.segs[(i0 + n) % N], yo = (Math.floor((i0 + n) / N) - Math.floor(i0 / N)) * ldy, z1 = Math.max(1, (n - pct) * R.L), z2 = (n + 1 - pct) * R.L, s1 = R.depth / z1, s2 = R.depth / z2;
      const X1 = W / 2 + s1 * (x - camX) * W / 2, Y1 = H / 2 - s1 * (s.y1 + yo - camY) * H / 2, W1 = s1 * R.rw * W / 2;
      const X2 = W / 2 + s2 * (x + dx - camX) * W / 2, Y2 = H / 2 - s2 * (s.y2 + yo - camY) * H / 2, W2 = s2 * R.rw * W / 2;
      s.p = { X1, Y1, W1, s: s1, n, clip: maxy }; x += dx; dx += s.c;
      if (Y2 >= maxy || Y2 >= Y1) { s.p.hid = true; continue; }
      const alt = Math.floor((i0 + n) / 3) % 2, quad = (col, a1, b1, a2, b2) => { c.fillStyle = col; c.beginPath(); c.moveTo(a1, Y1); c.lineTo(b1, Y1); c.lineTo(b2, Y2); c.lineTo(a2, Y2); c.fill(); };
      c.fillStyle = th.grass[alt]; c.fillRect(0, Y2, W, Math.min(Y1, maxy) - Y2 + 1);
      quad(th.rumble[alt], X1 - W1 * 1.12, X1 + W1 * 1.12, X2 - W2 * 1.12, X2 + W2 * 1.12);
      quad(th.road[alt], X1 - W1, X1 + W1, X2 - W2, X2 + W2);
      if (!alt && th.lane) { const lw1 = W1 * .025, lw2 = W2 * .025; for (const k of th.lanes || [0]) quad(th.lane, X1 + k * W1 - lw1, X1 + k * W1 + lw1, X2 + k * W2 - lw2, X2 + k * W2 + lw2); }
      maxy = Y2;
    }
  };
  /* a thing standing on the road at distance z and side x (-1..1 is the road), of world width w: its screen box, or null if out of view */
  R.spot = (pos, z, xo, w, W, H) => { let d = z - pos; if (d < 0) d += R.len; if (d < R.L * .5 || d > R.L * (R.draw - 2)) return null; const s = R.seg(z), p = s.p; if (!p || p.hid && p.n > 2) return null;
    const sw = p.s * w * W / 2; return { x: p.X1 + p.s * xo * R.rw * W / 2, y: p.Y1, w: sw, clip: p.clip, d }; };
  return R;
}
function carSprite(c, x, y, w, col, lean) {   // a car from behind
  const h = w * .55; c.save(); c.translate(x, y); c.rotate((lean || 0) * .04);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .55, h * .12, 0, 0, TAU); c.fill();
  c.fillStyle = '#111'; c.fillRect(-w * .48, -h * .3, w * .18, h * .3); c.fillRect(w * .3, -h * .3, w * .18, h * .3);
  c.fillStyle = col; rr(c, -w * .5, -h * .85, w, h * .62, w * .08); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -w * .5, -h * .45, w, h * .22, w * .05); c.fill();
  c.fillStyle = col; rr(c, -w * .34, -h * 1.12, w * .68, h * .36, w * .1); c.fill(); c.fillStyle = '#9fd0ff'; rr(c, -w * .28, -h * 1.06, w * .56, h * .24, w * .06); c.fill();
  c.fillStyle = '#ff3b3b'; c.fillRect(-w * .46, -h * .72, w * .16, h * .1); c.fillRect(w * .3, -h * .72, w * .16, h * .1); c.restore(); }
function riderSprite(c, x, y, w, col, pedal, lean) {   // a cyclist from behind
  c.save(); c.translate(x, y); c.rotate((lean || 0) * .12); const k = w / 40;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 14 * k, 3 * k, 0, 0, TAU); c.fill();
  c.fillStyle = '#222'; c.fillRect(-1.5 * k, -26 * k, 3 * k, 26 * k);
  const a = Math.sin(pedal) * 6 * k; c.strokeStyle = '#2b2b2b'; c.lineWidth = 4 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4 * k, -40 * k); c.lineTo(-5 * k, -22 * k + a); c.moveTo(4 * k, -40 * k); c.lineTo(5 * k, -22 * k - a); c.stroke();
  c.fillStyle = col; rr(c, -9 * k, -62 * k, 18 * k, 24 * k, 6 * k); c.fill(); c.strokeStyle = col; c.lineWidth = 3.5 * k; c.beginPath(); c.moveTo(-8 * k, -58 * k); c.lineTo(-12 * k, -44 * k); c.moveTo(8 * k, -58 * k); c.lineTo(12 * k, -44 * k); c.stroke();
  c.fillStyle = '#f0f0f0'; c.beginPath(); c.ellipse(0, -68 * k, 6.5 * k, 5.5 * k, 0, 0, TAU); c.fill(); c.restore(); }

/* ======================= Car Racing ======================= */
const race = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'race', n: 'Car Racing', hue: '#ff4d4d', ic: 'gcar', line: 'Hold the phone like a wheel. Race the pack, or weave through highway traffic.',
    modes: [{ n: 'Grand Prix', tag: 'Three laps against five rivals. Take the corners clean, overtake without touching, and finish first.',
        how: { touch: 'Press on the left or right of the screen to steer. You accelerate on your own; let go on the straights.', motion: 'Hold the phone like a steering wheel and tilt it to steer. Tip it back towards you to brake for a tight corner.' },
        best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][b], better: (a, b) => a < b } },
      { n: 'Highway', tag: 'Ninety seconds of open road and traffic. Every car you pass is a point; hitting one costs you speed.',
        how: { touch: 'Press on the left or right of the screen to steer between lanes.', motion: 'Tilt the phone like a steering wheel to change lanes. Tip it back to brake.' },
        best: { fmt: b => 'Best: ' + b + ' cars passed', better: (a, b) => a > b } }] };
  const D = () => [{ top: 11000, ai: .78, traffic: 18 }, { top: 12000, ai: .88, traffic: 26 }, { top: 13000, ai: .95, traffic: 34 }][G.diff];
  const COLS = ['#3a8dff', '#ffd23a', '#36c26b', '#b45cff', '#ff8a2a', '#e8e8e8'];
  const TH = { sky: ['#4a9fe8', '#cfe9ff'], hills: '#5f8f4e', grass: ['#4f9a3c', '#458a34'], road: ['#5c5f66', '#56595f'], rumble: ['#e8e8e8', '#d23b3b'], lane: '#f0f0f0', lanes: [-.33, .33] };
  const TH2 = { sky: ['#1a1440', '#ff7e5f'], hills: '#2e2a4f', grass: ['#2d3a2a', '#283526'], road: ['#3c3e46', '#383a41'], rumble: ['#ddd', '#555'], lane: '#ffd23a', lanes: [-.5, 0, .5] };
  g.lay = () => {};
  g.start = () => {
    const hw = G.gm === 1;
    RD.build(hw ? [[60, 0, 0], [80, 1.5, 0], [60, 0, 1500], [100, -2, 0], [80, 0, -1500], [100, 2.5, 0], [60, 0, 0], [100, -1.5, 1000], [80, 0, -1000]]
      : [[100, 0, 0], [120, 2, 0], [80, 0, 2000], [140, -3, 0], [100, 0, -2000], [80, 4, 0], [120, 0, 0], [140, -2, 1500], [80, 0, -1500], [120, 3, 0], [100, -1, 0]]);
    st = { pos: 0, sp: 0, px: 0, t: 0, lap: 1, laps: 3, steer: 0, fx: null, cars: [], passed: 0, left: 90, crash: 0, ban: mkBanner(hw ? 'Highway' : 'Lap 1 of 3', '#ff8a8a', { z: 32, d: 1.2 }), cd: hw ? 0 : 3 };
    if (hw) for (let i = 0; i < D().traffic; i++) st.cars.push({ z: (i + 1) * RD.len / (D().traffic + 1), x: [-.66, 0, .66][i % 3] + rnd(-.1, .1), sp: rnd(.35, .6) * D().top, col: COLS[i % 6], seen: false });
    else for (let i = 0; i < 5; i++) st.cars.push({ z: (i + 1) * RD.L * 4, x: [-.5, .5][i % 2], sp: D().top * D().ai * (1 - i * .03), col: COLS[i], lap: 1 });
    if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  const place = () => 1 + st.cars.filter(c => (c.lap - 1) * RD.len + c.z > (st.lap - 1) * RD.len + st.pos).length;
  g.step = dt => { if (!st) return; stepBanner(st, dt); if (st.over) return;
    if (st.cd > 0) { const k = Math.ceil(st.cd); st.cd -= dt; if (Math.ceil(st.cd) !== k) { if (st.cd > 0) { SFX.beep(440); st.ban = mkBanner(String(Math.ceil(st.cd)), '#fff', { z: 60, d: .8 }); } else { SFX.beep(880); st.ban = mkBanner('GO!', '#7dffb0', { z: 60, d: .8 }); } } return; }
    st.t += dt; const top = D().top, s = RD.seg(st.pos);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1));
    const brake = G.mode === 'motion' && MO.ty > .35; st.steer = lerp(st.steer, steer, Math.min(1, dt * 8));
    const off = Math.abs(st.px) > 1.05, target = brake ? top * .35 : off ? top * .35 : top;
    st.sp += (target - st.sp) * Math.min(1, dt * (st.sp < target ? .45 : 1.6));
    const sr = st.sp / top; st.px += st.steer * dt * 2.1 * Math.max(.25, sr) - s.c * sr * dt * .95; st.px = cl(st.px, -1.6, 1.6);
    st.pos += st.sp * dt; if (st.pos >= RD.len) { st.pos -= RD.len; if (G.gm === 0) { st.lap++; if (st.lap > st.laps) return finish(); st.ban = mkBanner(st.lap === st.laps ? 'Final lap' : 'Lap ' + st.lap + ' of 3', '#ff8a8a', { z: 32, d: 1.2 }); SFX.chime(); } }
    for (const c of st.cars) { const cs = RD.seg(c.z); c.z += c.sp * dt * (G.gm === 0 ? (1 - Math.abs(cs.c) * .04) : 1); if (c.z >= RD.len) { c.z -= RD.len; if (c.lap) c.lap++; }
      if (G.gm === 0) c.x = lerp(c.x, cl(-cs.c * .12 + (c.x > 0 ? .4 : -.4), -.7, .7), dt * .5);
      let d = c.z - st.pos; if (d < -RD.len / 2) d += RD.len; if (d > RD.len / 2) d -= RD.len;
      if (Math.abs(d) < RD.L * .5 && Math.abs(c.x - st.px) < .42 && st.sp > c.sp * .9) { st.sp = c.sp * .6; st.px += st.px > c.x ? .15 : -.15; SFX.thud(1); buzz(50); st.crash++; c.seen = true; }
      if (G.gm === 1) { if (d < -RD.L * .6 && !c.seen) { c.seen = true; st.passed++; SFX.tick(.5); } if (d > RD.L * 30) c.seen = false; } }
    if (G.gm === 1) { st.left -= dt; if (st.left <= 0) { st.left = 0; return finish(); } }
    if (off && Math.random() < dt * 8) buzz(6); };
  function finish() { st.over = true; const hw = G.gm === 1, p = place(); if (!hw && p === 1) SFX.cheer();
    setTimeout(() => G.end(hw ? { head: st.passed + ' cars passed', sub: st.crash ? st.crash + ' bump' + (st.crash === 1 ? '' : 's') + ' along the way.' : 'Not a scratch.', score: st.passed }
      : { head: ['', 'You won!', '2nd place', '3rd place', '4th place', '5th place', '6th place'][p], sub: 'Race time ' + st.t.toFixed(1) + ' s.', score: p }), 700); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, G.gm === 1 ? TH2 : TH);
    const vis = st.cars.map(k => ({ k, sp: RD.spot(st.pos, k.z, k.x, 340, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { k, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); carSprite(c, sp.x, sp.y, sp.w, k.col); c.restore(); }
    const bounce = Math.abs(st.px) > 1.05 ? Math.sin(G.t * 40) * 2 : 0; carSprite(c, W / 2, H * .92 + bounce, Math.min(W * .34, 150), '#ff3b3b', st.steer * 3);
    const kmh = Math.round(st.sp / D().top * (G.gm === 1 ? 180 : 240));
    if (G.gm === 0) scoreHud(c, ['PLACE', place() + ' / 6', '#ff8a8a'], ['LAP', Math.min(st.lap, 3) + ' / 3']); else scoreHud(c, ['PASSED', st.passed, '#ffd23a'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    txt(c, kmh + ' km/h', W / 2, 118, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

/* ======================= Cycling: a Tour stage ======================= */
const tour = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'tour', n: 'Tour Stage', hue: '#ffd23a', ic: 'gbike', line: 'A mountain stage against four riders. Spend your energy wisely.',
    tag: 'Climb, descend, and sprint for the line against four rivals. Pushing hard drains your energy bar; easing off and tucking on the descents lets it recover. Run it dry and you crawl. Win by knowing when to attack.',
    how: { touch: 'Hold your finger down to pedal hard; let go to ride steady. Slide your finger left and right to steer through the bends.', motion: 'Tilt the phone back towards you to pedal harder, forward to ease off and tuck. Tilt left and right to steer through the bends.' },
    best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th'][b], better: (a, b) => a < b } };
  const D = () => [{ ai: .86, drain: .7 }, { ai: .95, drain: 1 }, { ai: 1.02, drain: 1.25 }][G.diff];
  const TH = { sky: ['#6fb7ff', '#e8f4ff'], hills: '#7aa36a', grass: ['#8cc06a', '#80b35f'], road: ['#4b4d52', '#46484d'], rumble: ['#fff', '#2b6bd6'], lane: '#fff', lanes: [0] };
  const COLS = ['#2b6bd6', '#36c26b', '#e84a4a', '#ff8a2a'];
  g.lay = () => {};
  g.start = () => {
    RD.build([[80, 0, 0], [100, 1, 0], [240, .5, 18000], [80, -1.5, 6000], [120, 2, -12000], [160, 0, -12000], [80, 0, 0], [280, -.8, 24000], [80, 1.5, 0], [200, 0, -24000], [120, -1, 0], [120, 0, 0]]);
    RD.draw = 120; st = { pos: 0, v: 0, px: 0, E: 100, eff: .5, t: 0, ped: 0, fx: null, touch: false, riders: COLS.map((col, i) => ({ z: RD.L * (2 + i * 1.5), x: [-.45, .45, -.15, .25][i], v: 0, col, base: (1 - i * .02) * D().ai, ped: rnd(0, 6) })), ban: mkBanner('Stage start', '#ffd23a', { z: 32, d: 1.2 }) };
    if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; st.touch = true; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.touch = false; };
  const speedFor = (eff, grade) => cl(5200 * eff + 2400 - grade * 8750, 600, 11000);   /* a simple bike: effort pushes, hills pull back, descents give speed */
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); st.t += dt; const gr = RD.grade(st.pos), s = RD.seg(st.pos);
    let want = G.mode === 'motion' ? cl(.5 + MO.ty * 1.4, 0, 1) : (st.touch ? 1 : .45);
    if (st.E <= 0) want = Math.min(want, .25);   /* out of energy: you can only crawl */
    st.eff = lerp(st.eff, want, Math.min(1, dt * 3)); const tuck = st.eff < .3 && gr < 0;
    st.E = cl(st.E - (st.eff > .55 ? (st.eff - .55) * 22 * D().drain : 0) * dt + (st.eff < .45 ? (.45 - st.eff) * 14 + (gr < 0 ? 3 : 0) : 0) * dt, 0, 100);
    if (st.E <= 0 && !st.bonk) { st.bonk = true; st.ban = mkBanner('Out of energy!', '#ff9a9a', { z: 30, sub: 'Ease off to recover', d: 1.6 }); buzz(60); } if (st.E > 25) st.bonk = false;
    const target = speedFor(st.eff, gr) * (tuck ? 1.12 : 1) * (Math.abs(st.px) > 1.05 ? .5 : 1); st.v += (target - st.v) * Math.min(1, dt * .8);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1)), sr = st.v / 9000;
    st.px = cl(st.px + steer * dt * 1.8 - s.c * sr * dt * .8, -1.5, 1.5); st.pos += st.v * dt; st.ped += st.eff * dt * 9;
    for (const r of st.riders) { const rg = RD.grade(r.z), surge = .9 + .2 * Math.sin(st.t * .3 + r.ped); r.v += (speedFor(.62 * r.base * surge + (r.z > RD.len * .9 ? .2 : 0), rg) - r.v) * Math.min(1, dt * .8); r.z += r.v * dt; r.ped += dt * 6;
      if (Math.abs(r.z - st.pos) < RD.L * .4 && Math.abs(r.x - st.px) < .25) st.px += st.px > r.x ? dt * 1.5 : -dt * 1.5; }
    if (st.pos >= RD.len - RD.L * 3) { st.over = true; const p = 1 + st.riders.filter(r => r.z > st.pos).length; if (p === 1) SFX.cheer(); setTimeout(() => G.end({ head: p === 1 ? 'Stage win!' : ['', '', '2nd', '3rd', '4th', '5th'][p] + ' place', sub: 'Stage time ' + Math.floor(st.t / 60) + ':' + String(Math.floor(st.t % 60)).padStart(2, '0') + (st.E > 30 ? '. You had energy left; you could have attacked sooner.' : st.E < 5 ? '. Empty at the line: well judged.' : '.'), score: p }), 900); } };
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, TH);
    const vis = st.riders.map(r => ({ r, sp: RD.spot(st.pos, r.z, r.x, 150, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { r, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); riderSprite(c, sp.x, sp.y, sp.w, r.col, r.ped); c.restore(); }
    riderSprite(c, W / 2, H * .95, Math.min(W * .3, 130), '#ffd23a', st.ped, (st.fx != null || G.mode === 'motion') ? cl(G.mode === 'motion' ? MO.tx : (st.fx - W / 2) / W, -1, 1) : 0);
    const gr = RD.grade(st.pos) * 100 / 8, place = 1 + st.riders.filter(r => r.z > st.pos).length, left = Math.max(0, (RD.len - RD.L * 3 - st.pos) / (RD.len - RD.L * 3));
    scoreHud(c, ['PLACE', place + ' / 5', '#ffd23a'], ['TO GO', (left * 12).toFixed(1) + ' km']);
    const bw = Math.min(W * .6, 260), bx = (W - bw) / 2, by = 112; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, bx, by, bw, 14, 7); c.fill();
    c.fillStyle = st.E > 40 ? '#7dffb0' : st.E > 15 ? '#ffd23a' : '#ff5c5c'; rr(c, bx, by, bw * st.E / 100, 14, 7); c.fill(); txt(c, 'ENERGY', bx - 8, by + 7, { s: 10, a: 'right', c: 'rgba(255,255,255,.8)', sh: 1 });
    txt(c, (gr >= 0 ? '+' : '') + gr.toFixed(0) + '% ' + (gr > 2 ? 'climb' : gr < -2 ? 'descent' : 'flat') + ' · effort ' + Math.round(st.eff * 100) + '%', W / 2, by + 32, { s: 13, w: 700, c: '#fff', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

/* ======================= Skateboarding: downhill ======================= */
const skate = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'skate', n: 'Downhill Skate', hue: '#38d0c8', ic: 'gskate', line: 'Bomb the hill, carve the bends, ollie the cones, hit the ramps.',
    tag: 'Ride down an endless hill. Carve round cones and rocks or ollie over them; hit a ramp and pop an ollie for big air and trick points. Three wipeouts and it’s over.',
    how: { touch: 'Slide your finger to carve left and right. Tap to ollie.', motion: 'Tilt the phone left and right to carve. Flick it up to ollie. Tip it back towards you to drag a foot and slow down.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ top: 8200, obs: 14 }, { top: 9600, obs: 22 }, { top: 11000, obs: 30 }][G.diff];
  const TH = { sky: ['#ffb36b', '#ffe1b8'], hills: '#c58a5c', grass: ['#d9b48a', '#cfa97f'], road: ['#6b6e75', '#666970'], rumble: ['#f2f2f2', '#f2f2f2'], lane: '#ffd23a', lanes: [0] };
  g.lay = () => {};
  function lay() { st.obs = []; const n = D().obs; for (let i = 0; i < n; i++) st.obs.push({ z: RD.L * 20 + i * (RD.len - RD.L * 30) / n + rnd(0, RD.L * 4), x: rnd(-.7, .7), k: Math.random() < .28 ? 'ramp' : Math.random() < .5 ? 'cone' : 'rock', hit: false }); }
  g.start = () => { RD.build([[60, 0, -2000], [60, 2, -3000], [60, -2, -3000], [40, 0, -4000], [80, 3, -3000], [60, -3, -4000], [60, 1, -2000], [80, -1.5, -5000]]);
    st = { pos: 0, sp: 3000, px: 0, air: 0, big: 0, sc: 0, lives: 3, dist: 0, fx: null, tap: null, spin: 0, ban: mkBanner('Drop in!', '#38d0c8', { z: 32, d: 1.2 }) }; lay(); if (G.mode === 'motion') recenter(); };
  function ollie(big) { if (st.air > 0 || st.over) return; st.air = big ? 1.1 : .55; st.airT = st.air; st.big = big; SFX.clack(1); buzz(12); }
  g.down = p => { st.fx = p.x; st.tap = p; }; g.move = p => { st.fx = p.x; }; g.up = p => { if (st.tap && Math.abs(p.x - st.tap.x) < 14 && Math.abs(p.y - st.tap.y) < 14) ollie(false); st.tap = null; st.fx = null; };
  g.flick = () => ollie(false);
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); const s = RD.seg(st.pos), gr = RD.grade(st.pos);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1)), drag = G.mode === 'motion' && MO.ty > .35;
    const target = cl(D().top * (gr < 0 ? 1 : .55), 2000, D().top) * (drag ? .55 : 1) * (Math.abs(st.px) > 1.05 ? .5 : 1); st.sp += (target - st.sp) * Math.min(1, dt * .5);
    const sr = st.sp / D().top; if (st.air <= 0) st.px = cl(st.px + steer * dt * 2 - s.c * sr * dt * .9, -1.4, 1.4); st.pos += st.sp * dt; st.dist += st.sp * dt;
    if (st.pos >= RD.len) { st.pos -= RD.len; lay(); }
    if (st.air > 0) { st.air -= dt; if (st.big) st.spin += dt * 540 * (1 + Math.abs(steer)); if (st.air <= 0) { if (st.big) { const deg = Math.round(st.spin / 180) * 180, pts = 100 + deg; st.sc += pts; st.ban = mkBanner(deg >= 360 ? deg + '!' : 'Big air!', '#38d0c8', { z: 34, sub: '+' + pts, d: 1.2 }); SFX.chime(); } SFX.thud(.8); st.spin = 0; st.big = 0; } }
    for (const o of st.obs) { let d = o.z - st.pos; if (d < 0 || d > RD.L * .6 || o.hit) continue; if (Math.abs(o.x - st.px) > .3) continue;
      if (o.k === 'ramp') { o.hit = true; if (st.air <= 0) ollie(true); continue; }
      if (st.air > 0) { o.hit = true; st.sc += 25; SFX.tick(.6); continue; }
      o.hit = true; st.lives--; st.sp = 1500; SFX.crack(1); buzz(60); if (st.lives <= 0) { st.over = true; const sc = st.sc + Math.round(st.dist / 1000); setTimeout(() => G.end({ head: sc + ' points', sub: Math.round(st.dist / 1000) + ' m skated, plus tricks.', score: sc }), 900); } else st.ban = mkBanner('Wipeout!', '#ff9a9a', { z: 34, sub: st.lives + ' board' + (st.lives === 1 ? '' : 's') + ' left', d: 1.2 }); } };
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, TH);
    const vis = st.obs.map(o => ({ o, sp: RD.spot(st.pos, o.z, o.x, o.k === 'ramp' ? 260 : 120, W, H) })).filter(v => v.sp && !(v.o.hit && v.o.k !== 'ramp')).sort((a, b) => b.sp.d - a.sp.d);
    for (const { o, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); const w = sp.w;
      if (o.k === 'cone') { c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(sp.x, sp.y - w * 1.1); c.lineTo(sp.x + w * .4, sp.y); c.lineTo(sp.x - w * .4, sp.y); c.fill(); c.fillStyle = '#fff'; c.fillRect(sp.x - w * .22, sp.y - w * .55, w * .44, w * .14); }
      else if (o.k === 'rock') { c.fillStyle = '#7a6f66'; c.beginPath(); c.ellipse(sp.x, sp.y - w * .25, w * .5, w * .32, 0, 0, TAU); c.fill(); }
      else { c.fillStyle = '#c9925a'; c.beginPath(); c.moveTo(sp.x - w * .5, sp.y); c.lineTo(sp.x + w * .5, sp.y); c.lineTo(sp.x + w * .5, sp.y - w * .35); c.lineTo(sp.x - w * .5, sp.y - w * .12); c.fill(); c.fillStyle = '#ffd23a'; c.fillRect(sp.x - w * .5, sp.y - w * .14, w, w * .04); }
      c.restore(); }
    const k = Math.min(W * .32, 140), lift = st.air > 0 ? Math.sin(Math.PI * (1 - st.air / st.airT)) * (st.big ? H * .16 : H * .07) : 0, x = W / 2, y = H * .93 - lift;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, H * .935, k * .45, k * .07, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate((G.mode === 'motion' ? MO.tx : st.fx == null ? 0 : (st.fx - W / 2) / W) * .25); c.scale(Math.cos(st.spin * Math.PI / 180) || .05, 1);
    c.fillStyle = '#2b2b30'; rr(c, -k * .5, -k * .06, k, k * .08, k * .04); c.fill(); c.fillStyle = '#eee'; [-.32, .32].forEach(a => { c.beginPath(); c.arc(a * k, k * .03, k * .045, 0, TAU); c.fill(); });
    c.strokeStyle = '#26364d'; c.lineWidth = k * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-k * .18, -k * .08); c.lineTo(-k * .08, -k * .45); c.moveTo(k * .18, -k * .08); c.lineTo(k * .08, -k * .45); c.stroke();
    c.fillStyle = '#38d0c8'; rr(c, -k * .16, -k * .8, k * .32, k * .4, k * .08); c.fill(); c.strokeStyle = '#38d0c8'; c.lineWidth = k * .07; c.beginPath(); c.moveTo(-k * .15, -k * .72); c.lineTo(-k * .38, -k * .55); c.moveTo(k * .15, -k * .72); c.lineTo(k * .38, -k * .6); c.stroke();
    c.fillStyle = '#ffcf9e'; c.beginPath(); c.arc(0, -k * .9, k * .1, 0, TAU); c.fill(); c.fillStyle = '#e84a4a'; c.beginPath(); c.arc(0, -k * .93, k * .11, Math.PI, TAU); c.fill(); c.restore();
    scoreHud(c, ['SCORE', st.sc + Math.round(st.dist / 1000), '#38d0c8'], ['BOARDS', st.lives]); txt(c, Math.round(st.sp / D().top * 60) + ' km/h', W / 2, 118, { s: 15, w: 800, c: '#fff', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; }, ollie };
  return g;
})();

/* ======================= Surfing ======================= */
const surf = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'surf', n: 'Surfing', hue: '#36a9ff', ic: 'gsurf', line: 'Ride the wave: drop in for speed, carve to the lip for points, outrun the white water.',
    tag: 'Three waves. Dropping down the face gives you speed; climbing back up to the lip and turning scores points. Slow down too much and the breaking white water catches you; go over the lip and you wipe out.',
    how: { touch: 'Drag your finger up to climb the wave, down to drop to the bottom.', motion: 'Tip the phone back towards you to climb up the wave, forward to drop down it. Turn at the top before the lip.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wave: .5, push: .62 }, { wave: .6, push: .58 }, { wave: .7, push: .54 }][G.diff];
  g.lay = () => { bg = null; };
  function wave() { st.s = .35; st.v = .65; st.gap = .7; st.t = 0; st.ride = 0; st.top = false; st.lipT = 0; st.done = 0; }
  g.start = () => { st = { n: 1, sc: 0, x: 0, fy: null, ban: mkBanner('Wave 1 of 3', '#7fd1ff', { z: 30, d: 1.2 }), trail: [] }; wave(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fy = p.y; st.fy0 = p.y; st.s0 = st.s; }; g.move = p => { st.fy = p.y; }; g.up = () => { st.fy = null; };
  function out(msg, col) { st.done = 1.6; SFX[msg === 'Wipeout!' ? 'drop' : 'chime'](); buzz(msg === 'Wipeout!' ? 60 : 20); st.ban = mkBanner(msg, col, { z: 34, sub: 'Ride ' + st.ride.toFixed(1) + ' s', d: 1.5 }); }
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt);
    if (st.done > 0) { st.done -= dt; if (st.done <= 0) { st.n++; if (st.n > 3) { st.over = true; G.end({ head: st.sc + ' points', sub: 'Three waves ridden.', score: st.sc }); } else { wave(); st.ban = mkBanner('Wave ' + st.n + ' of 3', '#7fd1ff', { z: 30, d: 1.2 }); } } return; }
    st.t += dt; st.ride += dt; const ctl = G.mode === 'motion' ? cl(MO.ty * 1.8, -1, 1) : st.fy == null ? 0 : cl((st.fy0 - st.fy) / (G.H * .15), -1, 1);
    const ds = ctl * 1.1 * dt, s0 = st.s; st.s = cl(st.s + ds, 0, 1.05); const sd = (st.s - s0) / dt;
    st.v = cl(st.v + (-sd * .9 + (D().push - st.v) * .35) * dt, .15, 1.4); st.gap += (st.v - D().wave) * dt; st.x += st.v * dt;
    if (st.s > .7) st.top = true; if (st.top && sd < -.15) { st.top = false; const pts = Math.round(40 + st.v * 60); st.sc += pts; st.ban = mkBanner(st.s > .85 ? 'Off the lip!' : 'Top turn', '#7fd1ff', { z: 28, sub: '+' + pts, d: .9 }); SFX.whoosh(); buzz(10); }
    if (st.s >= 1) { st.lipT += dt; if (st.lipT > .25) return out('Wipeout!', '#ff9a9a'); } else st.lipT = 0;
    if (st.gap < 0) return out('Wipeout!', '#ff9a9a');
    if (st.ride > 30) { st.sc += 100; return out('Kicked out clean!', '#7dffb0'); }
    st.rd = (st.rd || 0) + dt * 10 * st.v; if (st.rd >= 1) { st.sc += Math.floor(st.rd); st.rd %= 1; } st.trail.push([st.x, st.s]); if (st.trail.length > 40) st.trail.shift(); };
  const faceY = s => G.H * (.78 - s * .42);
  function sea() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#2f78b8'); gr.addColorStop(.3, '#a9dcff'); gr.addColorStop(.31, '#2a8cc9'); gr.addColorStop(1, '#0a3e66'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(G.W * .8, G.H * .12, 26, 0, TAU); c.fill(); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = sea(); c.drawImage(bg, 0, 0, G.W, G.H); const W = G.W, H = G.H, sx = W * .62;
    /* the wave: a tall face rising from the right, curling over at the top */
    const lipY = faceY(1), botY = faceY(0); let gr = c.createLinearGradient(0, lipY, 0, botY + 40); gr.addColorStop(0, '#5fd0e8'); gr.addColorStop(.5, '#1d86b8'); gr.addColorStop(1, '#0c4f7d'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, lipY - 10); for (let x = 0; x <= W; x += 10) c.lineTo(x, lipY - 10 + Math.sin(x * .03 + st.t * 3) * 4 + (x / W) * 18); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const y = lipY + (botY - lipY) * k / 6 + 20; c.beginPath(); for (let x = 0; x <= W; x += 14) c.lineTo(x, y + Math.sin((x + st.x * 300) * .02 + k) * 3); c.stroke(); }
    c.fillStyle = '#e9fbff'; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, lipY - 14 + Math.sin(x * .05 + st.t * 5) * 3); c.lineTo(W, lipY - 4); c.lineTo(0, lipY - 4); c.fill();
    /* the white water chasing from the left */
    const fx = sx - st.gap * W * .5; gr = c.createLinearGradient(fx - 80, 0, fx + 30, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, lipY - 40, Math.max(0, fx + 30), H);
    for (let i = 0; i < 18; i++) { const yy = lipY + (i / 18) * (H - lipY), xx = fx - 10 + Math.sin(st.t * 7 + i) * 12; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(xx, yy, 14 + (i % 3) * 5, 0, TAU); c.fill(); }
    /* spray trail and the surfer */
    c.fillStyle = 'rgba(255,255,255,.55)'; st.trail.forEach(([x, s], i) => { const px = sx - (st.x - x) * W * .5; c.beginPath(); c.arc(px, faceY(s) + 6, 2 + i / 14, 0, TAU); c.fill(); });
    const y = faceY(st.s), ang = cl(-(st.trail.length > 2 ? (st.s - st.trail[st.trail.length - 3][1]) * 8 : 0), -.6, .6);
    c.save(); c.translate(sx, y); c.rotate(ang); c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(0, 4, 34, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#e84a4a'; c.fillRect(-28, 3, 56, 2);
    c.strokeStyle = '#2b2b30'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-4, -18); c.moveTo(10, 0); c.lineTo(4, -18); c.stroke();
    c.fillStyle = '#1c2a44'; rr(c, -8, -38, 16, 22, 6); c.fill(); c.strokeStyle = '#1c2a44'; c.lineWidth = 5; c.beginPath(); c.moveTo(-7, -32); c.lineTo(-22, -24); c.moveTo(7, -32); c.lineTo(22, -30); c.stroke();
    c.fillStyle = '#c98c5e'; c.beginPath(); c.arc(0, -45, 7, 0, TAU); c.fill(); c.restore();
    scoreHud(c, ['SCORE', st.sc, '#7fd1ff'], ['WAVE', Math.min(3, st.n) + ' / 3']);
    const bw = Math.min(W * .5, 220), bx = (W - bw) / 2; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, bx, 110, bw, 10, 5); c.fill(); c.fillStyle = st.gap < .25 ? '#ff5c5c' : '#7dffb0'; rr(c, bx, 110, bw * cl(st.gap / 1.2, 0, 1), 10, 5); c.fill();
    txt(c, 'Ahead of the white water', W / 2, 132, { s: 11, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

/* ======================= Rodeo: lasso the runaways ======================= */
const rodeo = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'rodeo', n: 'Rodeo', hue: '#d9973f', ic: 'glasso', line: 'Swing the lasso: catch runaway dogs, then rope the calves.',
    modes: [{ n: 'Dog Catcher', tag: 'Dogs have got loose in the park. Point at one and swing to throw your lasso; catch as many as you can in a minute. Small fast dogs dart about; big ones are slower.',
        how: { touch: 'Tap where you want the lasso to land. Lead a running dog a little.', motion: 'Point the phone where you want to throw (the ring shows where), then swing it forward to throw the lasso. Lead a running dog a little.' },
        best: { fmt: b => 'Best: ' + b + ' dogs', better: (a, b) => a > b } },
      { n: 'Calf Roping', tag: 'Calves break out of the chute and run across the arena. Rope each one before it reaches the far fence. Ten calves.',
        how: { touch: 'Tap where you want the loop to land, ahead of the calf.', motion: 'Point the phone ahead of the calf, then swing it forward to throw.' },
        best: { fmt: b => 'Best: ' + b + ' of 10 roped', better: (a, b) => a > b } }] };
  const D = () => [{ sp: .7, loop: 1.3 }, { sp: 1, loop: 1 }, { sp: 1.3, loop: .8 }][G.diff];
  const DOGC = ['#c98c4e', '#2b2b2b', '#f1e3c8', '#8a5a2b', '#d9d9d9'];
  g.lay = () => { bg = null; };
  const field = () => ({ x0: 16, y0: G.H * .17, x1: G.W - 16, y1: G.H * .8 });
  function spawn() { const f = field(), dog = G.gm === 0;
    if (dog) { const sz = rnd(.7, 1.3); st.an.push({ x: rnd(f.x0 + 30, f.x1 - 30), y: rnd(f.y0 + 30, f.y1 - 30), a: rnd(0, TAU), sp: (110 / sz) * D().sp, sz, col: DOGC[(Math.random() * 5) | 0], ph: 0, turn: rnd(.5, 1.5) }); }
    else { const L = Math.random() < .5; st.an.push({ x: L ? f.x0 - 30 : f.x1 + 30, y: rnd(f.y0 + 40, f.y1 - 40), a: L ? 0 : Math.PI, sp: rnd(90, 130) * D().sp, sz: 1.4, col: Math.random() < .5 ? '#7a4a26' : '#e9e2d6', ph: 0, calf: true }); st.sent++; } }
  g.start = () => { st = { sc: 0, left: 60, an: [], rope: null, aim: { x: G.W / 2, y: G.H / 2 }, sent: 0, gap: 0, ban: mkBanner(G.gm === 0 ? 'Catch the dogs!' : 'Calf roping', '#ffc46b', { z: 30, d: 1.2 }) };
    if (G.gm === 0) for (let i = 0; i < 5; i++) spawn(); if (G.mode === 'motion') recenter(); };
  function aimPt() { const f = field(); return G.mode === 'motion' ? { x: lerp(f.x0, f.x1, (MO.px + 1) / 2), y: lerp(f.y0, f.y1, (MO.py + 1) / 2) } : st.aim; }
  function throwAt(p) { if (st.rope || st.over) return; st.rope = { tx: p.x, ty: p.y, t: 0, T: .38 }; SFX.whoosh(); buzz(10); }
  g.down = p => { if (G.mode === 'touch') { st.aim = p; throwAt(p); } };
  g.flick = () => throwAt(aimPt());
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); const f = field(), R = 46 * D().loop * (KM() ? 1.3 : 1);
    if (G.gm === 0) { st.left -= dt; if (st.left <= 0) { st.left = 0; st.over = true; SFX.buzzer(); setTimeout(() => G.end({ head: st.sc + ' dog' + (st.sc === 1 ? '' : 's') + ' caught', sub: 'Lead the fast ones.', score: st.sc }), 800); return; } }
    else { st.gap -= dt; if (st.gap <= 0 && st.sent < 10 && !st.an.length) { spawn(); st.gap = 1; } if (st.sent >= 10 && !st.an.length && !st.rope) { st.over = true; if (st.sc >= 8) SFX.cheer(); setTimeout(() => G.end({ head: st.sc + ' of 10 roped', sub: st.sc === 10 ? 'A perfect run.' : 'Throw ahead of the calf.', score: st.sc }), 800); return; } }
    for (const a of st.an) { a.ph += dt * a.sp * .08; if (a.caught) { a.ct -= dt; continue; }
      if (!a.calf) { a.a += Math.sin(st.left * a.turn + a.sz * 9) * dt * 2.4; if (a.x < f.x0 + 20 || a.x > f.x1 - 20) a.a = Math.PI - a.a; if (a.y < f.y0 + 20 || a.y > f.y1 - 20) a.a = -a.a; }
      a.x += Math.cos(a.a) * a.sp * dt; a.y += Math.sin(a.a) * a.sp * dt; if (!a.calf) { a.x = cl(a.x, f.x0 + 18, f.x1 - 18); a.y = cl(a.y, f.y0 + 18, f.y1 - 18); }
      else if (a.x < f.x0 - 40 || a.x > f.x1 + 40) { a.gone = true; SFX.groan(); st.ban = mkBanner('Got away', '#ff9a9a', { z: 28, d: .9 }); } }
    st.an = st.an.filter(a => !a.gone && !(a.caught && a.ct <= 0));
    if (st.rope) { const r = st.rope; r.t += dt; if (r.t >= r.T && !r.done) { r.done = true; const hit = st.an.find(a => !a.caught && Math.hypot(a.x - r.tx, a.y - r.ty) < R);
        if (hit) { hit.caught = true; hit.ct = .7; st.sc++; SFX.chime(); buzz(30); st.ban = mkBanner(G.gm === 0 ? 'Caught!' : 'Roped!', '#7dffb0', { z: 30, d: .8 }); if (G.gm === 0) spawn(); } else SFX.thud(.5); }
      if (r.t >= r.T + .35) st.rope = null; } };
  function ground() { return off(c => { const f = field(); c.fillStyle = G.gm === 0 ? '#5d9a45' : '#c99a62'; c.fillRect(0, 0, G.W, G.H);
    for (let i = 0; i < 600; i++) { c.fillStyle = G.gm === 0 ? 'rgba(30,70,20,.25)' : 'rgba(120,80,40,.25)'; c.fillRect(Math.random() * G.W, Math.random() * G.H, 2, 2); }
    c.strokeStyle = G.gm === 0 ? '#e8d7b0' : '#8a5a2b'; c.lineWidth = 5; c.strokeRect(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0); if (G.gm === 1) { c.lineWidth = 2; for (let x = f.x0; x < f.x1; x += 30) { c.beginPath(); c.moveTo(x, f.y0 - 8); c.lineTo(x, f.y0); c.stroke(); } } }); }
  function animal(c, a) { const k = a.sz * (a.calf ? 1.35 : 1.2) * (KM() ? 1.2 : 1), dir = Math.cos(a.a) >= 0 ? 1 : -1, lg = Math.sin(a.ph * 6) * 5 * k; c.save(); c.translate(a.x, a.y); c.scale(dir, 1); if (a.caught) c.globalAlpha = Math.max(0, a.ct / .7);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 12 * k, 16 * k, 4 * k, 0, 0, TAU); c.fill(); c.strokeStyle = a.col; c.lineWidth = 3.5 * k; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-8 * k, 2 * k); c.lineTo(-8 * k + lg, 12 * k); c.moveTo(8 * k, 2 * k); c.lineTo(8 * k - lg, 12 * k); c.stroke();
    c.fillStyle = a.col; c.beginPath(); c.ellipse(0, 0, 13 * k, 7 * k, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(13 * k, -5 * k, 6 * k, 0, TAU); c.fill();
    if (a.calf) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-3 * k, -1 * k, 3.5 * k, 0, TAU); c.fill(); c.fillStyle = a.col; } else { c.beginPath(); c.moveTo(-12 * k, -2 * k); c.lineTo(-18 * k, -9 * k + Math.sin(a.ph * 10) * 3); c.lineWidth = 2.5 * k; c.strokeStyle = a.col; c.stroke(); }
    c.fillStyle = '#111'; c.beginPath(); c.arc(16 * k, -6 * k, 1.2 * k, 0, TAU); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = ground(); c.drawImage(bg, 0, 0, G.W, G.H); const R = 46 * D().loop * (KM() ? 1.3 : 1);
    st.an.forEach(a => animal(c, a));
    if (G.mode === 'motion' && !st.rope) { const p = aimPt(); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(p.x, p.y, R, R * .7, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (st.rope) { const r = st.rope, k = Math.min(1, r.t / r.T), sx = G.W / 2, sy = G.H * .95, x = lerp(sx, r.tx, k), y = lerp(sy, r.ty, k) - Math.sin(k * Math.PI) * 60, rad = R * (.3 + .7 * k);
      c.strokeStyle = '#d9b47a'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + x) / 2, Math.min(sy, y) - 40, x, y); c.stroke(); c.beginPath(); c.ellipse(x, y, rad, rad * .7, 0, 0, TAU); c.stroke(); }
    if (G.gm === 0) scoreHud(c, ['CAUGHT', st.sc, '#ffc46b'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); else scoreHud(c, ['ROPED', st.sc, '#ffc46b'], ['CALF', Math.min(10, st.sent) + ' / 10']);
    if (st.t0 == null) st.t0 = 0; banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt };
  return g;
})();

const LIST = [hoops, toss, skee, gallery, balloons, cans, ringtoss, archery, darts, derby, pens, bowl, golf, hockey, fish, maze, brick, pong, rocket, race, tour, skate, surf, rodeo];
Object.assign(P, {   // wheel icons for the games (24×24, stroked like the rest of the set)
  gcar: '<path d="M4 16v-3.5l2-4.5h12l2 4.5V16z"/><path d="M4 12.5h16"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/><path d="M8.5 9.5l1-1.5h5l1 1.5"/>',
  gbike: '<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M14 5.5h2.5"/>',
  gskate: '<path d="M3 15.5h18"/><circle cx="7" cy="18.5" r="1.6"/><circle cx="17" cy="18.5" r="1.6"/><path d="M3 15.5c0-1 .5-1.8 1.5-1.8M21 15.5c0-1-.5-1.8-1.5-1.8"/><circle cx="12" cy="4" r="1.8"/><path d="M12 6v4.5l-3 3M12 10.5l3 3M9 8l3 1 3-1"/>',
  gsurf: '<path d="M2.5 18c3-1 5.5-1 8 0s5 1 8 0 3-.5 3-.5"/><path d="M4 15c1-6 6-10.5 12.5-10.5C13 7 12 10.5 13.5 14"/><path d="M8 13.5l10-3.5"/>',
  glasso: '<ellipse cx="14" cy="8" rx="6.5" ry="4"/><path d="M8 9.5c-1.5 2-2 5-1 8.5M7 18c1 1.5 3 2 4.5 1.5"/>',
  gbrick: '<rect x="3" y="4" width="5" height="3" rx=".5"/><rect x="9.5" y="4" width="5" height="3" rx=".5"/><rect x="16" y="4" width="5" height="3" rx=".5"/><rect x="6.2" y="8.5" width="5" height="3" rx=".5"/><rect x="12.8" y="8.5" width="5" height="3" rx=".5"/><circle cx="12" cy="15" r="1.5"/><path d="M7 20h10"/>',
  gpong: '<path d="M4 5v6M20 13v6"/><rect x="10.6" y="10.6" width="2.8" height="2.8"/><path d="M12 2.5v2M12 7v2M12 15v2M12 19.5v2"/>',
  grocket: '<path d="M12 2.5c2 1.5 3 4 3 7v7H9v-7c0-3 1-5.5 3-7z"/><path d="M9 13.5l-2.5 3v2.5H9M15 13.5l2.5 3v2.5H15M10.5 19.5l1.5 2 1.5-2"/>',
  ginfo: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>', gsprout: '<path d="M12 20v-8M12 12c0-3.5-2.6-5.6-6.5-5.6 0 3.7 2.6 5.6 6.5 5.6zM12 14c0-3 2.2-4.8 5.6-4.8 0 3.2-2.2 4.8-5.6 4.8z"/>', gflame: '<path d="M12 21c3.6 0 6-2.4 6-6 0-4-3-6.2-4-9.5-1.6 2-2 3.6-1.8 5.4C10.6 10 10 8.4 10 7c-2.4 1.8-4 4.6-4 8 0 3.6 2.4 6 6 6z"/>',
  ggun: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  gballoon: '<path d="M12 3c3.6 0 6 2.8 6 6.3 0 4-3.2 7.2-6 7.2s-6-3.2-6-7.2C6 5.8 8.4 3 12 3z"/><path d="M11 16.6l1 1.4 1-1.4M12 18c0 1.5 1.5 2 0 3.5"/><path d="M9.5 7.5c.6-1 1.4-1.4 2.3-1.6"/>',
  gtoss: '<path d="M6 10h12l-1.4 10.2a1.5 1.5 0 0 1-1.5 1.3H8.9a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M5 10h14"/><circle cx="15.5" cy="4.5" r="2.4"/><path d="M14.4 3.6l1.6 1.2M16.4 3.4l-.8 2"/>',
  gdart: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.5"/><circle cx="11" cy="13" r="1.2"/><path d="M11 13l9.5-9.5M17.5 3.5h3v3"/>',
  garrow: '<circle cx="15" cy="9" r="6"/><circle cx="15" cy="9" r="2.5"/><path d="M3 21l12-12M3 21l1-4M3 21l4-1"/>',
  gcans: '<rect x="4" y="15" width="4.5" height="6" rx="1"/><rect x="9.75" y="15" width="4.5" height="6" rx="1"/><rect x="15.5" y="15" width="4.5" height="6" rx="1"/><rect x="6.9" y="8.5" width="4.5" height="6" rx="1"/><rect x="12.6" y="8.5" width="4.5" height="6" rx="1"/><circle cx="12" cy="4.5" r="2.5"/>',
  grings: '<path d="M10 3h4v4l2 3v11H8V10l2-3z"/><ellipse cx="12" cy="12" rx="7" ry="2.6"/>',
  gskee: '<path d="M3 21l6-12h6l6 12z"/><circle cx="12" cy="5.5" r="2.8"/><circle cx="12" cy="5.5" r=".9"/><circle cx="12" cy="17" r="1.6"/>',
  gfish: '<path d="M3 12c3-4.2 7.2-5.5 11.5-4.2 2.3.7 4 2.3 5 4.2-1 1.9-2.7 3.5-5 4.2C10.2 17.5 6 16.2 3 12z"/><path d="M3 12l-1.5-3M3 12l-1.5 3"/><circle cx="16" cy="11" r=".9"/>',
  ggolf: '<path d="M8 21V3l9 3.5L8 10"/><ellipse cx="11" cy="21" rx="7" ry="1.6"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  gpuck: '<ellipse cx="9" cy="15" rx="6" ry="2.6"/><path d="M3 15v1.8c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V15"/><circle cx="17.5" cy="6.5" r="3.3"/><circle cx="17.5" cy="6.5" r="1.1"/>',
  ghoop: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6 6c3 2.8 3 9.2 0 12M18 6c-3 2.8-3 9.2 0 12"/>',
  gball: '<circle cx="12" cy="12" r="8.5"/><path d="M7.2 5c1.7 1.9 2.6 4.4 2.6 7s-.9 5.1-2.6 7M16.8 5c-1.7 1.9-2.6 4.4-2.6 7s.9 5.1 2.6 7"/><path d="M8.6 7.5l1.4-.4M9.6 10.5l1.4-.1M9.6 13.5l1.4.1M8.6 16.5l1.4.4M15.4 7.5l-1.4-.4M14.4 10.5l-1.4-.1M14.4 13.5l-1.4.1M15.4 16.5l-1.4.4"/>',
  ggoal: '<path d="M2.5 18.5V6.5h19v12"/><path d="M2.5 6.5l3 3h13l3-3M5.5 9.5v9M18.5 9.5v9M9 9.5v9M12 9.5v9M15 9.5v9M5.5 13h13M5.5 16h13"/>',
  gpin: '<path d="M12 2.6c-1.5 0-2.2 1.2-2.2 2.5 0 1.4.9 2.2.9 3.2 0 1.3-3 3.7-3 7.8 0 2.7 1.6 5.3 4.3 5.3s4.3-2.6 4.3-5.3c0-4.1-3-6.5-3-7.8 0-1 .9-1.8.9-3.2 0-1.3-.7-2.5-2.2-2.5z"/><path d="M10.6 8.6h2.8"/>',
  gmaze: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M7.5 3v8.5H12M16.5 7.5V17h-5M7.5 15.5V21M12 7.5h0"/><circle cx="15" cy="12.5" r="1.4"/>' });

/* ---------- the overlay: canvas, top bar, start and finish panels ---------- */
function dom() {
  if (G.el) return; const d = document.createElement('div'); d.id = 'gx';
  d.innerHTML = '<canvas id="gxc"></canvas><div class="gxbar"><button id="gxx" aria-label="Close the game">✕</button><div id="gxt"></div><div id="gxm" role="group" aria-label="How to play"><button data-in="motion">Motion</button><button data-in="touch">Touch</button><button data-in="level" aria-label="Re-level the phone">⟲</button></div></div><div id="gxp"></div>';
  document.body.appendChild(d); G.el = d; G.cv = d.querySelector('#gxc'); G.c = G.cv.getContext('2d');
  const pt = e => { const r = G.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  G.cv.addEventListener('pointerdown', e => { e.preventDefault(); try { G.cv.setPointerCapture(e.pointerId); } catch (er) {} if (G.ptr != null) return; G.ptr = e.pointerId; const p = pt(e); G.hist = [p]; if (G.on && !G.panel && G.cur.down) G.cur.down(p); });
  G.cv.addEventListener('pointermove', e => { if (e.pointerId !== G.ptr) return; const p = pt(e); G.hist.push(p); if (G.hist.length > 40) G.hist.shift(); if (G.on && !G.panel && G.cur.move) G.cur.move(p); });
  const up = e => { if (e.pointerId !== G.ptr) return; G.ptr = null; const p = pt(e); G.hist.push(p); if (G.on && !G.panel && G.cur.up) G.cur.up(p, swipe()); };
  G.cv.addEventListener('pointerup', up); G.cv.addEventListener('pointercancel', up);
  d.querySelector('#gxx').onclick = close;
  /* the Motion | Touch switch, always on screen; ⟲ re-levels the phone in motion mode */
  d.querySelector('#gxm').onclick = e => { const b = e.target.closest('[data-in]'); if (!b) return; const k = b.dataset.in;
    if (k === 'level') { recenter(); toast('Level set. Hold the phone like this to aim straight.', 1800); return; }
    if (k === 'touch') { G.mode = 'touch'; chip(); toast('Touch controls', 1200); return; }
    if (G.mode === 'motion') { recenter(); return; }
    motionAsk(ok => { if (ok) { G.mode = 'motion'; recenter(); chip(); toast('Motion on. Hold the phone how you like; that’s straight ahead.', 2400); } else toast('Motion is blocked on this phone. Reload the page and choose Allow when it asks about motion.', 4200); }); };
  d.querySelector('#gxp').addEventListener('click', e => { const gm = e.target.closest('[data-gm]'); if (gm) { G.gm = +gm.dataset.gm; store.set('gmode_' + G.cur.id, G.gm); if (G.el.querySelector('#gxp [data-go=again]')) { G.el.querySelectorAll('#gxp [data-gm]').forEach(x => x.classList.toggle('on', x === gm)); } else intro(); return; }
    const dv = e.target.closest('[data-diff]'); if (dv) { G.diff = +dv.dataset.diff; store.set('gdiff_' + G.cur.id, G.diff); G.el.querySelectorAll('#gxp [data-diff]').forEach(x => x.classList.toggle('on', x === dv)); const bt = G.el.querySelector('#gxp .gxbest'); if (bt) bt.textContent = bestTxt(G.cur); return; }
    const b = e.target.closest('[data-go]'); if (!b) return; const go = b.dataset.go;
    if (go === 'exit') return close(); if (go === 'touch') { G.mode = 'touch'; return begin(); }
    if (go === 'motion') return motionAsk(ok => { if (ok) { G.mode = 'motion'; recenter(); begin(); } else { G.mode = 'touch'; toast('Motion sensors aren’t available on this device or were declined, so you’re playing by touch.', 3200); begin(); } });
    if (go === 'again') begin();
    if (go === 'resume') { hidePanel(); G.last = performance.now(); }
    if (go === 'ini') { const inp = G.el.querySelector('#gxini'), v = (inp.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'YOU'; store.set('ginit', v); const t = top(G.cur); if (t[G.rank]) { t[G.rank].i = v; store.set('gt_' + skey(G.cur), t); }
      const ol = G.el.querySelector('#gxp .gxtop'); if (ol) ol.outerHTML = topHTML(G.cur, G.rank); inp.blur(); inp.value = ''; inp.remove(); const box = G.el.querySelector('#gxp .gxini'); if (box) box.innerHTML = '<b>Saved as ' + esc(v) + ' at #' + (G.rank + 1) + ' ✓</b>'; SFX.chime(); } });
  d.querySelector('#gxp').addEventListener('keydown', e => e.stopPropagation(), true);
  d.querySelector('#gxp').addEventListener('click', e => { const rd = e.target.closest('[data-rdiff]'); if (!rd) return; e.stopPropagation(); G.diff = +rd.dataset.rdiff; store.set('gdiff_' + G.cur.id, G.diff); begin(); toast(G.cur.n + ' restarted on ' + DIFFN[G.diff] + '.', 1800); }, true);
  d.querySelector('#gxt').addEventListener('click', () => { if (!G.on || G.panel) return; pausePanel(); });
  addEventListener('resize', () => { if (G.on) size(); });
  document.addEventListener('visibilitychange', () => { G.last = performance.now(); });
  addEventListener('keydown', e => { if (G.on && e.key === 'Escape') close(); }, true);
}
function swipe() { const h = G.hist, a = h[0], b = h[h.length - 1]; let k = h.length - 1; while (k > 0 && b.t - h[k - 1].t < 90) k--; const r0 = h[Math.max(0, k - 1)], dt = Math.max(16, b.t - r0.t) / 1000;
  const cx = b.x - a.x, cy = b.y - a.y, L = Math.hypot(cx, cy) || 1; let cur = 0; h.forEach(p => { const s = ((p.x - a.x) * cy - (p.y - a.y) * cx) / L; if (Math.abs(s) > Math.abs(cur)) cur = s; });
  return { dx: cx, dy: cy, len: L, vx: (b.x - r0.x) / dt, vy: (b.y - r0.y) / dt, dur: (b.t - a.t) / 1000, curve: -cur / L, a, b }; }
function size() { const vw = innerWidth, vh = innerHeight, w = Math.min(vw, Math.round(vh * .62)); G.W = w; G.H = vh; G.dpr = Math.min(3, devicePixelRatio || 1);
  G.cv.width = Math.round(w * G.dpr); G.cv.height = Math.round(vh * G.dpr); G.cv.style.width = w + 'px'; G.cv.style.height = vh + 'px'; G.cur.lay && G.cur.lay(); }
function chip() { const m = G.el.querySelector('#gxm'); m.classList.toggle('mo', G.mode === 'motion'); m.classList.toggle('nomo', !canMotion()); m.querySelectorAll('[data-in]').forEach(b => b.classList.toggle('on', b.dataset.in === G.mode)); }
const DIFFN = ['Easy', 'Normal', 'Hard'], bkey = g => 'gb_' + g.id + (g.modes && G.gm ? '_m' + G.gm : '') + (G.diff === 1 ? '' : '_d' + G.diff), MD = g => g.modes ? Object.assign({}, g, g.modes[G.gm] || g.modes[0]) : g;   /* best scores are kept per difficulty */
const bestTxt = g => { const b = store.get(bkey(g), null); return (g.modes ? MD(g).n + ' · ' : '') + (G.diff === 1 ? '' : DIFFN[G.diff] + ' · ') + (b == null ? 'No score yet. Set the first one.' : MD(g).best.fmt(b)); };
const modeRow = g => g.modes ? `<div class="gxdiff gxmode" role="group" aria-label="Mode">${g.modes.map((m, i) => `<button data-gm="${i}" class="${i === G.gm ? 'on' : ''}">${esc(m.n)}</button>`).join('')}</div>` : '';
const diffRow = () => KM() ? '' : `<div class="gxdiff" role="group" aria-label="Difficulty">${DIFFN.map((n, i) => `<button data-diff="${i}" class="${i === G.diff ? 'on' : ''}">${n}</button>`).join('')}</div>`;
/* ---------- scores: every finished game goes into your history; good ones go on a Top 10 with initials ---------- */
const skey = (g, d = G.diff, m = G.gm) => g.id + (g.modes && m ? '_m' + m : '') + (d === 1 ? '' : '_d' + d);
const hist = (g, d, m) => store.get('gh_' + skey(g, d, m), []) || [], top = (g, d, m) => store.get('gt_' + skey(g, d, m), []) || [];
const when = ts => { const d = new Date(ts), n = new Date(), days = Math.floor((n - d) / 864e5); return days < 1 && d.getDate() === n.getDate() ? 'Today ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : days < 7 ? d.toLocaleDateString([], { weekday: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString(); };
function record(g, r) { const k = skey(g), h = hist(g); h.unshift({ s: r.score, h: r.head, d: Date.now(), m: G.mode }); store.set('gh_' + k, h.slice(0, 60));
  if (r.score == null || (!r.score && MD(g).best.better(1, 0))) return -1;   /* a zero is a try, not a high score */
  const t = top(g), e = { s: r.score, i: store.get('ginit', '') || 'YOU', d: Date.now() }, better = MD(g).best.better;
  let at = t.findIndex(x => better(e.s, x.s)); if (at < 0) at = t.length; if (at >= 10) return -1; t.splice(at, 0, e); store.set('gt_' + k, t.slice(0, 10)); return at; }
const fmtS = (g, s) => { const f = MD(g).best.fmt(s); return f.replace(/^(Best|Best round|Best haul|High score|Most mazes cleared|Highest level beaten|Shootouts won):\s*/i, ''); };
function topHTML(g, hi) { const t = top(g); if (!t.length) return ''; return `<ol class="gxtop">${t.map((e, i) => `<li class="${i === hi ? 'me' : ''}"><b>${i + 1}</b><span>${esc(e.i)}</span><em>${esc(fmtS(g, e.s))}</em></li>`).join('')}</ol>`; }

/* ---------- the games in the wheel: select a game and its rings hold Play, How to play, difficulty, modes, your scores, the Top 10 ---------- */
const GN = {}, KM = () => typeof KIDS !== 'undefined' && KIDS.on(), gd = id => KM() ? 0 : store.get('gdiff_' + id, 1);   /* Kids Mode: every game stays on Easy */
function node(id, kind, props, nameFn) { if (NODES[id]) return NODES[id]; const o = Object.assign({ id, kind }, props); if (nameFn) Object.defineProperty(o, 'n', { get: nameFn, enumerable: true }); NODES[id] = o; return o; }
function kids(n) {
  const g = LIST.find(x => x.id === n.game); if (!g) return [];
  const d = gd(g.id), m = store.get('gmode_' + g.id, 0) || 0, base = 'ga-' + g.id + '-';
  if (n.kind === 'game') { const out = [node(base + 'play', 'gact', { act: 'play', game: g.id, parent: n.id, ic: 'i:' + g.ic, hue: g.hue }, () => 'Play ' + (g.modes ? g.modes[store.get('gmode_' + g.id, 0) || 0].n + ' · ' : '') + DIFFN[gd(g.id)]),
      node(base + 'how', 'gact', { act: 'how', game: g.id, parent: n.id, ic: 'i:ginfo', hue: g.hue, n: 'How to play' })];
    if (!KM()) DIFFN.forEach((dn, i) => out.push(node(base + 'd' + i, 'gact', { act: 'diff', val: i, game: g.id, parent: n.id, ic: 'i:' + ['gsprout', 'leaf', 'gflame'][i], hue: g.hue }, () => dn + (gd(g.id) === i ? '  ✓' : ''))));
    (g.modes || []).forEach((md, i) => out.push(node(base + 'm' + i, 'gact', { act: 'mode', val: i, game: g.id, parent: n.id, ic: 'i:' + g.ic, hue: g.hue }, () => md.n + ((store.get('gmode_' + g.id, 0) || 0) === i ? '  ✓' : ''))));
    out.push(node(base + 'hist', 'gact', { act: 'hist', game: g.id, parent: n.id, ic: 'i:clock', hue: g.hue, n: 'My scores' }), node(base + 'top', 'gact', { act: 'top', game: g.id, parent: n.id, ic: 'i:star', hue: g.hue, n: 'Top 10' }));
    return out; }
  if (n.act === 'hist') { const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const h = hist(g, d, m), out = h.map((e, i) => node('gh-' + g.id + '-' + skey(g, d, m) + '-' + e.d, 'gact', { act: 'row', game: g.id, parent: n.id, ic: 'i:clock', hue: g.hue, row: e, n: (e.s == null ? e.h : fmtS(g, e.s)) + ' · ' + when(e.d) })); G.diff = dd; G.gm = mm; return out; }
  if (n.act === 'top') { const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const t = top(g, d, m), out = t.map((e, i) => node('gt-' + g.id + '-' + skey(g, d, m) + '-' + i + '-' + e.d, 'gact', { act: 'trow', game: g.id, parent: n.id, ic: 'i:star', hue: g.hue, row: e, rank: i + 1, n: '#' + (i + 1) + ' ' + e.i + ' · ' + fmtS(g, e.s) })); G.diff = dd; G.gm = mm; return out; }
  return [];
}
function rewheel() { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); } catch (e) {} }
function act(t) { const g = LIST.find(x => x.id === t.game); if (!g) return;
  if (t.act === 'play') return open(g.id, { direct: true });
  if (t.act === 'how') return open(g.id);
  if (t.act === 'diff') { store.set('gdiff_' + g.id, t.val); hap(); toast(g.n + ': ' + DIFFN[t.val] + '. Select Play to start.', 2200); return rewheel(); }
  if (t.act === 'mode') { store.set('gmode_' + g.id, t.val); hap(); toast(g.n + ': ' + g.modes[t.val].n, 1400); return open(g.id, { direct: true }); }   /* picking a mode starts it */
  if (t.act === 'hist' || t.act === 'top') { const k = kids(t); if (!k.length) return toast(t.act === 'hist' ? 'No games yet at this level. Select Play.' : 'The Top 10 is empty. Be the first on it.', 2600); return enter(t); }
  if (t.act === 'row' || t.act === 'trow') return toast(t.n, 2400); }
function actCard(t) { const g = LIST.find(x => x.id === t.game), d = gd(g.id), m = store.get('gmode_' + g.id, 0) || 0; const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const M = MD(g);
  let k = 'Play · ' + g.n, h = t.n, s = '', hint = '', extra = '';
  if (t.act === 'play') { s = M.tag; hint = 'Press Select to play now.'; extra = bestTxt(g); }
  else if (t.act === 'how') { s = M.tag; extra = '<b>With motion:</b> ' + esc(M.how.motion) + '<br><b>With touch:</b> ' + esc(M.how.touch); hint = 'Press Select to open the start screen.'; }
  else if (t.act === 'diff') { s = ['Gentler and more forgiving: made to be won.', 'The standard game.', 'For when Normal gets easy.'][t.val] + ' Best scores are kept separately for each level.'; hint = d === t.val ? 'This is the current level.' : 'Press Select to switch to ' + DIFFN[t.val] + '.'; }
  else if (t.act === 'mode') { s = g.modes[t.val].tag; hint = m === t.val ? 'This is the current mode.' : 'Press Select to switch.'; }
  else if (t.act === 'hist') { const hh = hist(g, d, m); s = hh.length ? hh.length + ' game' + (hh.length === 1 ? '' : 's') + ' on ' + DIFFN[d] + (g.modes ? ' · ' + g.modes[m].n : '') + '. Most recent: ' + (hh[0].s == null ? hh[0].h : fmtS(g, hh[0].s)) + ', ' + when(hh[0].d) + '.' : 'No games yet on ' + DIFFN[d] + '.'; hint = hh.length ? 'Press Select to go through them one by one.' : ''; }
  else if (t.act === 'top') { s = DIFFN[d] + (g.modes ? ' · ' + g.modes[m].n : '') + ' on this device.'; extra = topHTML(g, -1) || 'No scores yet. The first game you finish puts you on it.'; hint = top(g, d, m).length ? 'Press Select to step through the board.' : ''; }
  else if (t.act === 'row') { const e = t.row; s = (e.h || '') + ' · ' + when(e.d) + (e.m ? ' · played with ' + e.m : ''); }
  else if (t.act === 'trow') { const e = t.row; s = 'Number ' + t.rank + ' on the ' + DIFFN[d] + ' board, by ' + e.i + ', ' + when(e.d) + '.'; }
  G.diff = dd; G.gm = mm;
  return `<div class="stub" style="--h:${g.hue}"><div class="glyph">${svgI(g.ic)}</div></div><div class="card"><div class="k">${esc(k)}</div><h2>${esc(h)}</h2><div class="s">${esc(s)}</div>${extra ? `<div class="src gxcardx">${extra}</div>` : ''}${hint ? hintL(hint) : ''}</div>`; }
const verb = t => ({ play: 'Play', how: 'Open', diff: 'Set', mode: 'Set', hist: 'Enter', top: 'Enter', row: '—', trow: '—' })[t.act] || 'Open';

function panel(html) { const p = G.el.querySelector('#gxp'); p.innerHTML = html; p.classList.add('on'); G.panel = true; }
function hidePanel() { G.el.querySelector('#gxp').classList.remove('on'); G.panel = false; }
const icon = g => `<div class="gxic" style="--h:${g.hue}">${svgI(g.ic)}</div>`;
const canMotion = () => typeof DeviceMotionEvent !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
/* motion became the default; anyone who last played by touch starts on motion once, after that we remember their choice again */
if (!store.get('gpm_v2', false)) { store.set('gpm', 'motion'); store.set('gpm_v2', true); }
function intro() { const g0 = G.cur, g = MD(g0); panel(`<div class="gxcard">${icon(g)}<h2>${esc(g.n === g0.n ? g.n : g0.n)}</h2>${modeRow(g0)}<p class="gxtag">${esc(g.tag)}</p>
  <div class="gxhow"><div><b>With motion</b>${esc(g.how.motion)}</div><div><b>With touch</b>${esc(g.how.touch)}</div></div>${diffRow()}<p class="gxbest">${esc(bestTxt(g0))}</p>
  <div class="gxbtns">${canMotion() ? '<button data-go="motion" class="pri">Play with motion</button><button data-go="touch">Play with touch</button>' : '<button data-go="touch" class="pri">Play</button>'}<button data-go="exit" class="ghost">Back to the wheel</button></div></div>`); }
function begin() { hidePanel(); audioInit(); G.t = 0; size(); G.cur.start(G); G.cur.lay && G.cur.lay(); chip(); G.on = true; G.last = performance.now(); store.set('gpm', G.mode); titleBar(); }
function titleBar() { G.el.querySelector('#gxt').innerHTML = esc(G.cur.n) + ' · <u>' + DIFFN[G.diff] + '</u> ▾'; }
function pausePanel() { const g = G.cur; panel(`<div class="gxcard">${icon(g)}<h2>Paused</h2><p class="gxtag">${esc(g.n)}${g.modes ? ' · ' + esc(MD(g).n) : ''}. Pick a level to restart on it, or carry on.</p>
  ${KM() ? '' : `<div class="gxdiff" role="group" aria-label="Restart at">${DIFFN.map((n, i) => `<button data-rdiff="${i}" class="${i === G.diff ? 'on' : ''}">${n}</button>`).join('')}</div>`}
  <div class="gxbtns"><button data-go="resume" class="pri">Keep playing</button><button data-go="again">Restart</button><button data-go="exit" class="ghost">Back to the wheel</button></div></div>`); }
G.end = r => { G.lastR = r; const g = G.cur, k = bkey(g), b = store.get(k, null); let nb = false; const rank = record(g, r); G.rank = rank; if (r.score != null && !(!r.score && MD(g).best.better(1, 0)) && (b == null || MD(g).best.better(r.score, b))) { store.set(k, r.score); nb = true; }
  if (nb) SFX.chime(); const ini = store.get('ginit', '') || ''; panel(`<div class="gxcard">${icon(g)}<h2>${esc(r.head)}</h2><p class="gxtag">${esc(r.sub || '')}</p><p class="gxbest">${nb ? '<b>New best!</b> ' : ''}${esc(bestTxt(g))}</p>
  ${rank >= 0 ? `<div class="gxini"><b>You made the Top 10 at #${rank + 1}!</b><div><input id="gxini" maxlength="3" autocapitalize="characters" autocomplete="off" placeholder="ABC" value="${esc(ini)}"><button data-go="ini">Save initials</button></div></div>` : ''}${topHTML(g, rank)}${modeRow(g)}${diffRow()}
  <div class="gxbtns"><button data-go="again" class="pri">Play again</button>${canMotion() ? `<button data-go="${G.mode === 'motion' ? 'touch' : 'motion'}">Play with ${G.mode === 'motion' ? 'touch' : 'motion'}</button>` : ''}<button data-go="exit" class="ghost">Back to the wheel</button></div></div>`); };
function loop(t) { G.raf = requestAnimationFrame(loop); if (!G.el || !G.el.classList.contains('on')) return; const dt = Math.min(.034, Math.max(0, (t - G.last) / 1000)); G.last = t;
  MO.tx = lerp(MO.tx, cl((MO.g - MO.g0) / 24, -1, 1), .35); MO.ty = lerp(MO.ty, cl((MO.b - MO.b0) / 24, -1, 1), .35);
  MO.px = cl((MO.tx + (MO.yaw || 0) / 28) * 1.65, -1, 1); MO.py = cl(MO.ty * 1.65, -1, 1);   /* the pointer reaches the edges with a small turn or tilt (about 15 degrees), not a big one */   /* the pointer: where the phone points, from turning it (gyroscope) and tilting it, like a Wii remote */
  MO.hist.push([t, MO.px, MO.py]); if (MO.hist.length > 90) MO.hist.shift();
  if (G.on && !G.panel) { G.t += dt; G.cur.step(dt); } if (G.cur && G.W) { const c = G.c; c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); try { G.cur.draw(c); } catch (e) {} } }
function open(id, opt) { const g = LIST.find(x => x.id === id); if (!g) return; freeOffs(); dom(); G.el.classList.toggle('kids', KM()); noUndo(); G.cur = g; G.diff = gd(g.id); G.gm = store.get('gmode_' + g.id, 0) || 0; G.on = false; G.el.classList.add('on'); G.el.querySelector('#gxt').textContent = g.n; size(); g.start(G); g.lay && g.lay(); chip(); if (!G.raf) { G.last = performance.now(); G.raf = requestAnimationFrame(loop); }
  if (!(opt && opt.direct)) return intro();
  if (canMotion()) motionAsk(ok => { G.mode = ok ? 'motion' : 'touch'; if (ok) recenter(); begin(); if (!ok) toast('Motion is blocked, so this is touch for now. Reload and choose Allow when it asks about motion.', 4200); });   /* always motion first */ else { G.mode = 'touch'; begin(); } }   /* Play from the wheel: straight in, the way you last played */
/* iPhone shows "Undo Typing" when you shake the phone after typing in a box. Motion games are all shaking, so a text box is
   cleared and taken away as soon as it has done its job, and anything still focused is let go before a game starts. */
function noUndo() { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur(); document.querySelectorAll('#gx input, #sheet input').forEach(i => { i.value = ''; i.remove(); }); }
function close() { G.on = false; hidePanel(); if (G.el) G.el.classList.remove('on'); cancelAnimationFrame(G.raf); G.raf = 0; freeOffs(); rewheel(); }
function card(t) { const g = LIST.find(x => x.id === t.game);
  return `<div class="stub" style="--h:${g.hue}"><div class="glyph">${svgI(g.ic)}</div></div><div class="card"><div class="k">Play · game</div><h2>${esc(g.n)}</h2><div class="s">${esc(g.line)}</div>${hintL('Press Select for Play, How to play, difficulty and your scores.')}<div class="src">${esc(bestTxt(g))} · plays by motion or touch</div></div>`; }
(function mount() { const sh = NODES['sh-play']; if (!sh) return; const ns = LIST.map(g => ({ id: 'gm-' + g.id, kind: 'game', game: g.id, n: g.n, ic: 'i:' + g.ic, hue: g.hue, line: g.line, parent: sh.id }));
  ns.forEach(n => { NODES[n.id] = n; }); const at = Math.max(0, sh.c.findIndex(x => x.id === 'fidget')) + 1; sh.c.splice(at, 0, ...ns); sh.c = sh.c.filter(x => !/^cart-(quiz|story)$/.test(x.id)); sh.line = LIST.length + ' games you play by moving the phone, carnival booths included, and FidgetSpin, the wheel as an instrument.'; })();
return { open, close, card, kids, act, actCard, verb, list: LIST, G, MO };
})();
window.__gx = GAMES;   /* for the test scripts */
