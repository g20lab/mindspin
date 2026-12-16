/* ======================= 5. Bowling, in six worlds =======================
   Ten-pin bowling with real scoring, drawn in the MindSpin worlds: Pro Lanes, Neon and Toy Box for everyone, and Farm, Space
   and Penguins in Kids Mode (chick, alien and penguin pins, a shorter lane, five frames). Each world has its own scenery,
   score display, sounds and strike show. The world is chosen on the start screen and kept for every game.
   Aim by tilting the phone left or right; swing it forward to roll (harder swing, faster ball); drag a finger to move along
   the line. By touch: slide to line up, swipe up to roll. In the Neon world the floor grid beside the lane is the music
   instrument (see music.js): the squares light up as the ball passes and can be played while you aim. */
const bowl = ((GA) => {
const WNAMES = [['Pro Lanes', 'Neon', 'Jungle'], ['Farm', 'Space', 'Penguins']];
const LOOK = () => cl(store.get(KM() ? 'gkworld' : 'gworld', 0) | 0, 0, 2);
const FONTS = ['Manrope, Inter, system-ui, sans-serif', "'Chakra Petch', Inter, system-ui, sans-serif", 'Cinzel, Georgia, serif'].concat(Array(3).fill('Fredoka, ui-rounded, system-ui, sans-serif'));
let HUDY = 60; const T0 = performance.now();
/* the shared game state, with this game's own view of it: Kids Mode, the chosen world, its lettering, and a clock that keeps
   the scenery moving even while a menu is open */
const G = new Proxy(GA, { get(t, k) { if (k === 'kids') return KM(); if (k === 'look') return LOOK(); if (k === 'font') return FONTS[(KM() ? 3 : 0) + LOOK()]; if (k === 'hudY') return HUDY; if (k === 't') return (performance.now() - T0) / 1000; return t[k]; } });
const INK = '#2b2140';

/* ---------- sound: each world's own sounds and background, synthesised, through the app's audio ---------- */
let OUTB = null, AMB = null, NB = null, ambN = [], ambT = 0, ambS = 0;
function bus() { try { audioInit(); } catch (e) {} if (!AC) return false; if (!OUTB) { OUTB = AC.createGain(); OUTB.gain.value = .85; OUTB.connect(OUT || AC.destination); AMB = AC.createGain(); AMB.gain.value = 0; AMB.connect(OUTB); NB = noiseBuf(); } return true; }
function tone(type, f0, f1, dur, gain, at = 0, to = OUTB) { if (!AC || !to) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + .03); }
function hiss(type, f0, f1, dur, gain, at = 0, q = 1, to = OUTB) { if (!AC || !to) return; const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(Math.max(.0002, gain), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(to); s.start(t, Math.random() * .8); s.stop(t + dur + .03); }
const mar = (f, at = 0, v = 1, to) => { tone('sine', f, f, .45, .26 * v, at, to); tone('sine', f * 4, f * 4, .07, .07 * v, at, to); tone('triangle', f * 2, f * 2, .12, .05 * v, at, to); };
const bell = (f, at = 0, v = 1, to) => { tone('sine', f, f, .9, .14 * v, at, to); tone('sine', f * 2.76, f * 2.76, .4, .05 * v, at, to); tone('sine', f * 5.4, f * 5.4, .2, .03 * v, at, to); };
const chirp = (at = 0, v = 1, to) => { const f = rnd(2600, 3400); tone('sine', f, f * 1.25, .06, .09 * v, at, to); tone('sine', f * 1.1, f * .9, .05, .07 * v, at + .07, to); };
const snd = f => { try { if (bus()) f(); } catch (e) {} };
function ambStop() { ambN.forEach(n => { try { n.stop(); } catch (e) {} }); ambN = []; if (AMB && AC) { AMB.gain.cancelScheduledValues(AC.currentTime); AMB.gain.setValueAtTime(0, AC.currentTime); } }
function ambStart() { if (!bus()) return; ambStop(); const w = WD(); AMB.gain.setValueAtTime(0, AC.currentTime); AMB.gain.linearRampToValueAtTime(w.ambV * .8, AC.currentTime + 1.2); ambT = 0; w.amb(); }
const loopNoise = (type, f, q, g) => { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = NB; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = g; s.connect(fl); fl.connect(gn); gn.connect(AMB); s.start(); ambN.push(s); return fl; };
const pad = (fs, cut, g, wave = 'sawtooth') => { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 3; const gn = AC.createGain(); gn.gain.value = g; lp.connect(gn); gn.connect(AMB);
  fs.forEach((f, i) => { const o = AC.createOscillator(); o.type = wave; o.frequency.value = f; o.detune.value = i * 5 - 7; o.connect(lp); o.start(); ambN.push(o); });
  const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = .07; lg.gain.value = cut * .5; l.connect(lg); lg.connect(lp.frequency); l.start(); ambN.push(l); };
const PENT = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];

/* ================= bowling: the same physics and scoring as MindSpin Bowling ================= */
const INTRO = 2.4, doorK = () => st && st.intro > 0 ? cl((INTRO - st.intro) / .7, 0, 1) : 1;
let LZ = 18.29; const LW = .53, BR = .109, PR = .06, MB = 7, MPN = 1.55, CYc = 1.05, PHc = .085; let f = 600, st = null;
const NF = () => G.kids ? 5 : 10, DIFF = () => G.kids ? 0 : G.diff;
const PO = (x, y, z) => { const Yc = y - CYc, Zc = z - st.camZ, zc = Math.max(.1, Zc * Math.cos(PHc) - Yc * Math.sin(PHc)), yc = Yc * Math.cos(PHc) + Zc * Math.sin(PHc); return [G.W / 2 + f * x / zc, G.H * .43 - f * yc / zc, f / zc]; };
const seen = z => z > st.camZ + .35;
const PINS = () => { const out = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const x = (i - r / 2) * .3048, z = LZ + r * .264; out.push({ idx: out.length, x, z, vx: 0, vz: 0, up: true, gone: false, fall: 0, fd: 0, x0: x, z0: z, hit: false, wob: 0, ph: rnd(0, TAU) }); } return out; };
const P = [];   // particles, in screen space
let PROPS = [];  // scenery beside the lane, made once per game
function start() { LZ = G.kids ? 12 : 18.29; st = { aim: 0, aimH: [], rolls: [], frame: 0, roll: 0, pins: PINS(), ball: null, bx: .06, camZ: -3, ph: 'aim', t: 0, ban: null, drag: null, shake: 0, flash: 0, pop: [], sweepS: 0, marks: [] }; P.length = 0; makeProps(); }
/* the ball goes where the arrow points: a light helper nudges toward the pocket on Easy and Normal (more for kids), none on Hard,
   and the arrow already shows that nudge, so what you see is where it rolls */
function finalAng(raw) { const d = DIFF(), pocket = Math.atan2(.07 - st.bx, LZ - .2); return cl(lerp(raw, pocket, G.kids ? .45 : [.3, .12, 0][d]), -.034, .034); }
const aimAt = ms => { const t = performance.now() - ms, h = st.aimH; for (let i = h.length - 1; i >= 0; i--) if (h[i][0] <= t) return h[i][1]; return st.aim; };   /* the aim just before the swing (the swing itself tilts the phone) */
function throwBall(V, ang, spin) { if (!st || st.ph !== 'aim' || st.intro > 0) return; const d = DIFF();
  ang = finalAng(ang); spin *= G.kids ? 0 : [0, .35, 1][d];
  st.spd = V; st.ball = { x: st.bx, z: .2, vx: Math.sin(ang) * V, vz: Math.cos(ang) * V, spin, gutter: false, rot: 0, tr: [] }; st.ph = 'roll'; st.t = 0; st.hitT = null; st.standBefore = st.pins.filter(p => p.up && !p.gone).length; SF().thr(); buzz(10); }
/* gentle 14–17 mph, normal about 20, firm 22, and only a genuinely hard flick reaches 25–26 mph (11.65 m/s), the top */
function flick(pk) { if (!st || st.ph !== 'aim') return; const k = cl((pk.m - 170) / 430, 0, 1), k2 = cl((pk.m - 650) / 450, 0, 1); throwBall(6.3 + Math.sqrt(k) * 3.4 + k2 * 1.95, aimAt(250) * .03, cl(twist(pk) * 2.2, -2, 2)); }
function coll(a, ra, ma, b, rb, mb, e) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), R = ra + rb; if (d >= R || d === 0) return 0; const nx = dx / d, nz = dz / d, ov = R - d, tm = ma + mb;
  a.x -= nx * ov * mb / tm; a.z -= nz * ov * mb / tm; b.x += nx * ov * ma / tm; b.z += nz * ov * ma / tm; const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv >= 0) return 0;
  const j = -(1 + e) * rv / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vz -= j * nz / ma; b.vx += j * nx / mb; b.vz += j * nz / mb; return -rv; }
const knock = (p, imp) => { p.hit = true; p.wob = Math.min(1, p.wob + imp * .3); if (p.up && imp > .3) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); burst(p, 'hit', 5); SF().fall && SF().fall(); } };
function frames(rolls) {
  const F = []; let i = 0, tot = 0, n = NF();
  for (let f2 = 0; f2 < n; f2++) { const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2], fr = { m: [], s: null }; if (a == null) { F.push(fr); continue; }
    if (f2 < 9) { if (a === 10) { fr.m = ['X']; if (G.kids) fr.s = tot += 10; else if (b != null && c != null) fr.s = tot += 10 + b + c; i += 1; }
      else { fr.m = [a ? String(a) : '–']; if (b != null) { fr.m.push(a + b === 10 ? '/' : b ? String(b) : '–'); if (G.kids) fr.s = tot += a + b; else if (a + b === 10) { if (c != null) fr.s = tot += 10 + c; } else fr.s = tot += a + b; } i += 2; } }
    else { const r = rolls.slice(i), mk = v => v === 10 ? 'X' : v ? String(v) : '–';
      r.forEach((v, k) => { let m = mk(v); if (k === 1 && r[0] !== 10 && r[0] + v === 10) m = '/'; if (k === 2 && r[0] === 10 && r[1] !== 10 && r[1] + v === 10) m = '/'; fr.m.push(m); });
      const need = r[0] === 10 || r[0] + r[1] === 10 ? 3 : 2; if (r.length >= need) fr.s = tot += r.slice(0, need).reduce((x, y) => x + y, 0); }
    F.push(fr); }
  return F; }
function finishRoll() {
  const b = st.ball, down = st.standBefore - st.pins.filter(p => p.up && !p.gone).length; st.rolls.push(down);
  const last = st.frame === NF() - 1, tenth = last && !G.kids, r = st.roll, first = tenth ? st.rolls.slice(st.rolls.length - r - 1) : null, w = WD();
  let msg, sub = '', reset = false, next = false, big = false;
  if (down === st.standBefore && st.standBefore === 10) { msg = w.words.strike; big = true; SF().strike(); buzz(60); st.shake = 1; st.flash = 1; celebrate(70); st.marks[st.frame] = 2; }
  else if (down === st.standBefore && (r === 1 || (tenth && r === 2))) { msg = w.words.spare; SF().spare(); buzz(25); celebrate(30); st.marks[st.frame] = Math.max(st.marks[st.frame] || 0, 1); }
  else if (b.gutter && down === 0) { msg = G.kids ? 'Try again!' : 'Gutter ball'; if (G.kids) SF().yay(); else SF().gutter(); }
  else { msg = G.kids ? down + ' ' + (down === 1 ? w.words.one : w.words.many) + '!' : down + ' pin' + (down === 1 ? '' : 's'); if (G.kids && down) { SF().yay(); celebrate(14); } }
  try { const cs = curSound(); if (big) MUS.solo('strike', 10, wDef(), cs.a); else if (msg === w.words.spare) MUS.solo('spare', 0, wDef(), cs.a); else if (b.gutter && down === 0) MUS.solo('gutter', 0, wDef(), cs.v); else if (down > 0) MUS.solo('pins', down, wDef(), cs.v); } catch (e) {}
  if (!tenth) { if (r === 0 && down === 10) next = true; else if (r === 1) next = true; else st.roll = 1; }
  else { const rs = first; if (r === 0) { st.roll = 1; if (down === 10) reset = true; } else if (r === 1) { if (rs[0] === 10 || rs[0] + rs[1] === 10) { st.roll = 2; if (st.pins.every(p => !p.up || p.gone)) reset = true; } else next = true; } else next = true; }
  if (!G.kids && r === 0 && st.standBefore === 10 && down < 10 && !tenth) { const lf = st.pins.filter(p => p.up && !p.gone).map(p => p.idx); if (!lf.includes(0) && lf.length >= 2) { const xs = lf.map(i => st.pins.find(p => p.idx === i).x0); if (Math.max(...xs) - Math.min(...xs) > .5) sub = 'split'; } }
  st.pop[st.frame] = 1; st.ban = { s: msg, sub, t: 1.6, d: 1.6, big }; st.ph = 'sweep'; st.t = 1.9; if (big) { st.t = 3.4; startFx(); if (G.kids) { st.dance = 1.7; SF().jingle(); } } st.sweepS = 0; st.after = next ? 'next' : reset ? 'reset' : 'keep'; }
function step(dt) {
  if (!st) return; WD().tick(dt);
  if (st.ban) { st.ban.t -= dt; if (st.ban.t <= 0) st.ban = null; }
  st.pop = st.pop.map(v => v ? Math.max(0, v - dt * 2.5) : v); st.shake = Math.max(0, st.shake - dt * 2); st.flash = Math.max(0, st.flash - dt * 2.2);
  for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.l -= dt; if (q.l <= 0) { P.splice(i, 1); continue; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * q.drag; q.vy *= 1 - dt * q.drag * .5; q.r += q.vr * dt; }
  if (st.dance) st.dance = Math.max(0, st.dance - dt);
  if (st.fx) { st.fx.t += dt; stepFx(dt); if (st.fx.t > st.fx.dur) st.fx = null; }
  if (G.panel) return; const b = st.ball; if (st.intro > 0) { st.intro = Math.max(0, st.intro - dt); return; }
  if (G.kids && st.ph !== 'roll') st.pins.forEach(p => { p.brace = 0; p.look = (p.look || 0) * .9; });
  if (G.mode === 'motion' && st.ph === 'aim') { const tg = MO.g - MO.g0, tt = cl(Math.sign(tg) * Math.max(0, Math.abs(tg) - 2) / 12, -1, 1); st.aim = lerp(st.aim, tt, Math.min(1, dt * 9));   /* tilt the phone left or right to swing the arrow: a 2° dead zone so it rests straight, full turn at about 14° */
    st.aimH.push([performance.now(), st.aim]); if (st.aimH.length > 60) st.aimH.shift(); }
  const cap = LZ - (G.kids ? 3.4 : 5.7), tgtZ = b && st.ph === 'roll' ? Math.min(cap, b.z - 3.6) : st.ph === 'sweep' ? cap : -3; st.camZ = lerp(st.camZ, Math.max(-3, tgtZ), Math.min(1, dt * (st.ph === 'aim' ? 4 : st.ph === 'roll' ? 5 : 2.2)));
  st.pins.forEach(p => { p.wob = Math.max(0, p.wob - dt * 2); if (!p.up && !p.gone) p.fall = Math.min(1, p.fall + dt * 3.2); });
  if (st.ph === 'sweep') { st.t -= dt; const s0 = st.sweepS; st.sweepS = 1 - st.t / 1.9; if (s0 < .42 && st.sweepS >= .42) SF().sweep(); if (G.kids && s0 < .05 && st.sweepS >= .05 && st.pins.some(p => p.up && !p.gone)) SF().tease();
    if (st.t <= 0) { const a = st.after; st.ball = null; st.ph = 'aim';
      if (a === 'next') { st.frame++; st.roll = 0; st.pins = PINS(); if (st.frame >= NF()) return finish(); }
      else if (a === 'reset') st.pins = PINS(); else st.pins = st.pins.filter(p => p.up && !p.gone).map(p => Object.assign(p, { vx: 0, vz: 0, hit: false, x0: p.x, z0: p.z })); } return; }
  if (st.ph !== 'roll') return; st.t += dt; const n = 10, h = dt / n, ps = st.pins, d = DIFF();
  for (let i = 0; i < n; i++) {
    if (b.z > LZ * .6 && b.z < LZ - .2 && !b.gutter) b.vx += b.spin * h; const sp = Math.hypot(b.vx, b.vz); b.x += b.vx * h; b.z += b.vz * h; b.rot += sp * h / BR;
    if (d === 0 && Math.abs(b.x) > LW - BR && Math.sign(b.vx) === Math.sign(b.x)) { b.vx = -b.vx * .6; SF().bump(); st.bumpT = .4; st.bumpS = Math.sign(b.x); }
    if (!b.gutter && Math.abs(b.x) > LW) { b.gutter = true; b.x = Math.sign(b.x) * (LW + .07); b.vx = 0; SF().bump(); }
    ps.forEach(p => { if (p.gone) return; if (!b.gutter && b.z < LZ + 1.2) { const imp = coll(b, BR, MB, p, PR, MPN, .75); if (imp) { p.vx += rnd(-1, 1) * imp * .6; knock(p, imp); if (st.hitT == null) { st.hitT = st.t; st.shake = Math.min(1, imp / 6); SF().hit(Math.min(1, imp / 7)); burst(p, 'impact', 14); buzz(35); } } }
      p.x += p.vx * h; p.z += p.vz * h; const s2 = Math.hypot(p.vx, p.vz); if (s2 > 0) { const k = Math.max(0, s2 - 2 * h) / s2; p.vx *= k; p.vz *= k; } });
    for (let a = 0; a < ps.length; a++) for (let c = a + 1; c < ps.length; c++) { const A = ps[a], B = ps[c]; if (A.gone || B.gone) continue; const imp = coll(A, PR + (A.up ? 0 : .04), MPN, B, PR + (B.up ? 0 : .04), MPN, .7); if (imp) { knock(A, imp); knock(B, imp); if (imp > .8 && Math.random() < .3) SF().clack(); } }
    ps.forEach(p => { if (!p.gone && (p.z > LZ + 1 || Math.abs(p.x) > LW + .06 || p.z < LZ - 2)) p.gone = true; if (p.up && Math.hypot(p.x - p.x0, p.z - p.z0) > .045) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); burst(p, 'hit', 4); } });
  }
  if (st.bumpT) st.bumpT = Math.max(0, st.bumpT - dt);
  if (G.kids) ps.forEach(p => { p.look = lerp(p.look || 0, cl((b.x - p.x) * 3, -1, 1), .2); const dz = p.z - b.z; p.brace = p.up && dz < 3.5 && dz > -.5 ? cl(1 - dz / 3.5, 0, 1) : 0; });
  b.tr.push([b.x, b.z]); if (b.tr.length > 14) b.tr.shift();
  if (Math.random() < dt * 6 && b.z < LZ) SF().roll(Math.min(1, Math.hypot(b.vx, b.vz) / 9));
  const still = ps.every(p => p.gone || Math.hypot(p.vx, p.vz) < .05);
  if ((b.z > LZ + 1.1 || st.t > 6) && (still || (st.hitT != null && st.t - st.hitT > 2.6) || st.t > 8)) finishRoll();
}

/* ================= drawing helpers ================= */
function poly(c, pts, fill, stroke, lw) { const q = pts.map(p => PO(p[0], p[1], p[2])); c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.lineJoin = 'round'; c.stroke(); } }
const quad = (c, x0, x1, z0, z1, fill, stroke, lw) => poly(c, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], fill, stroke, lw);
const wall = (c, x0, x1, y0, y1, z, fill, stroke, lw) => poly(c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill, stroke, lw);
function box(c, x0, x1, y0, y1, z0, z1, front, top, side, ol, lw) {   /* a solid block beside the lane: the face toward the lane, the top, the front */
  if (x0 > 0) poly(c, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side, ol, lw); else if (x1 < 0) poly(c, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], side, ol, lw);
  if (y1 < CYc) poly(c, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], top, ol, lw);
  wall(c, x0, x1, y0, y1, z0, front, ol, lw); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function star(c, r, n = 5, k = .45) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }
function grad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function pinPath(c, W, H) { c.beginPath(); c.moveTo(-W * .55, 0); c.bezierCurveTo(-W * 1.05, -H * .2, -W * 1.05, -H * .42, -W * .42, -H * .62); c.bezierCurveTo(-W * .3, -H * .7, -W * .62, -H * .86, -W * .5, -H * .93); c.bezierCurveTo(-W * .4, -H * 1.02, W * .4, -H * 1.02, W * .5, -H * .93);
  c.bezierCurveTo(W * .62, -H * .86, W * .3, -H * .7, W * .42, -H * .62); c.bezierCurveTo(W * 1.05, -H * .42, W * 1.05, -H * .2, W * .55, 0); c.closePath(); }
function skittle(c, W, H) { c.beginPath(); c.moveTo(-W * .6, 0); c.bezierCurveTo(-W * 1.15, -H * .25, -W * 1.1, -H * .5, -W * .5, -H * .64); c.bezierCurveTo(-W * .45, -H * .7, -W * .78, -H * .8, -W * .62, -H * .92); c.bezierCurveTo(-W * .4, -H * 1.04, W * .4, -H * 1.04, W * .62, -H * .92);
  c.bezierCurveTo(W * .78, -H * .8, W * .45, -H * .7, W * .5, -H * .64); c.bezierCurveTo(W * 1.1, -H * .5, W * 1.15, -H * .25, W * .6, 0); c.closePath(); }
function eyes(c, x, y, sep, r, p, look) {   /* cartoon eyes: open and blinking while standing, dizzy X's once knocked over; they follow the ball and go wide as it comes */
  if (look == null) look = p.look || 0; const by = p.brace || 0; r *= 1 + by * .28; c.fillStyle = INK; c.strokeStyle = INK;
  if (p.up) { const blink = Math.sin(G.t * 1.7 + p.ph * 3) > .985; [-1, 1].forEach(s => { if (blink) { c.fillRect(x + s * sep - r, y, r * 2, Math.max(1, r * .45)); return; } c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + s * sep, y, r, r * 1.15, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(1, r * .25); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(x + s * sep + look * r * .35, y + r * .15 + by * r * .25, r * .58 * (1 - by * .2), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * sep + look * r * .35 + r * .2, y - r * .1 + by * r * .25, r * .2, 0, TAU); c.fill(); }); }
  else { c.lineWidth = Math.max(1.2, r * .45); c.lineCap = 'round'; [-1, 1].forEach(s => { const cx = x + s * sep; c.beginPath(); c.moveTo(cx - r * .7, y - r * .7); c.lineTo(cx + r * .7, y + r * .7); c.moveTo(cx + r * .7, y - r * .7); c.lineTo(cx - r * .7, y + r * .7); c.stroke(); }); } }
function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ================= the six worlds =================
   Each world has its own scene (bg), scenery beside the lane (env), lane colours, back wall, pins, ball, score style,
   celebration, words and sounds. Worlds 0–2 are for everyone; 3–5 are their Kids versions. */
const WORLDS = [];
const WD = () => WORLDS[G.kids ? G.look + 3 : G.look], SF = () => WD().sfx;

/* ---------- 0 · Pro Lanes: a real modern alley in daylight ---------- */
WORLDS[0] = { name: 'Pro Lanes', desc: 'A modern alley in daylight: warm wood, neighbouring lanes, real pin sounds.', page: '#efe4d6', font: 'Manrope',
  lane: { appr: '#d6a46a', l0: '#e6b678', l1: '#f0c891', deck: '#f6dcb1', gut: '#c4ccd6', gutIn: '#a9b3bf', board: 'rgba(120,70,20,.16)', arrow: 'rgba(150,60,25,.6)', foul: '#e2483d', bump: '#7fc4e8', ol: null },
  hud: { box: 'rgba(255,255,255,.9)', cur: '#ffe2d8', ink: '#2a211c', dim: 'rgba(42,33,28,.45)', tot: '#e2483d', deck: '#ff6b57' }, ban: ['#fff', '#e2483d', 'shadow'], conf: ['#ff6b57', '#ffd166', '#5ec6b8', '#7fc4e8', '#ffffff'], pk: 'puff',
  words: { strike: 'STRIKE!', spare: 'SPARE!' },
  bg(c) { c.fillStyle = grad(c, 0, G.H * .5, ['#f7efe4', '#e9d8c3']); c.fillRect(0, 0, G.W, G.H);
    const hz = G.H * .43, wy = hz - G.W * .62, wh = G.W * .36;   // a row of tall windows with sky in them, high on the back wall
    for (let i = 0; i < 4; i++) { const x = G.W * (.03 + i * .245), w = G.W * .2; c.fillStyle = grad(c, wy, wy + wh, ['#9fd3f5', '#d8efff']); c.fillRect(x, wy, w, wh);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + w * (.35 + .2 * Math.sin(i)), wy + wh * .35, w * .22, wh * .08, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(x, wy, w, wh); c.lineWidth = 2; c.beginPath(); c.moveTo(x + w / 2, wy); c.lineTo(x + w / 2, wy + wh); c.stroke(); }
    c.globalAlpha = .28; [[.08, .8], [.58, .7]].forEach(([x, w]) => { c.fillStyle = grad(c, wy, G.H * .9, ['rgba(255,250,235,.95)', 'rgba(255,250,235,0)']); c.beginPath(); c.moveTo(x * G.W, wy); c.lineTo((x + .2) * G.W, wy); c.lineTo((x + .2 + w * .45) * G.W, G.H * .9); c.lineTo((x + w * .45) * G.W, G.H * .9); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = 'rgba(42,33,28,.08)'; for (let i = 0; i < 5; i++) { const x = G.W * (.1 + i * .2); c.beginPath(); c.ellipse(x, wy - 22, 16, 5, 0, 0, TAU); c.fill(); c.fillRect(x - 1, 0, 2, wy - 24); } },
  near(c) { if (!KM()) proNear(c); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + .95, L = this.lane;   /* the neighbouring lanes, each with its own pins at the end */
    [-1, 1].forEach(s => { const xc = s * 1.72;
      quad(c, s < 0 ? -3.4 : LW + .14, s < 0 ? -LW - .14 : 3.4, zs, END, '#bfa07c');
      quad(c, xc - LW - .14, xc + LW + .14, Math.max(zs, 0), END, L.gut); quad(c, xc - LW, xc + LW, Math.max(zs, 0), END, grad(c, PO(0, 0, Math.max(zs, 0))[1], PO(0, 0, LZ)[1], ['#dcae74', '#ecc893']));
      if (zs < 0) quad(c, xc - LW - .14, xc + LW + .14, zs, 0, L.appr);
      quad(c, s * (LW + .14), s * (xc - LW - .14), Math.max(zs, 0), END, '#a9875f');
      if (seen(-1.2)) box(c, s < 0 ? xc + LW + .2 - .62 : xc - LW - .2, s < 0 ? xc + LW + .2 : xc - LW - .2 + .62, 0, .42, -1.2, -.2, '#3a3f48', '#555b66', '#2b2f36');
      for (let r = 3; r >= 0; r--) for (let i = 0; i <= r; i++) { const p = { x: xc + (i - r / 2) * .3048, z: LZ + r * .264, up: true, wob: 0, ph: 0 }; if (Math.random() < 0) p.up = false; drawPinAt(c, p, 0); } });
    if (!KM()) [-1, 1].forEach(s => poly(c, [[s * PRO_WALL, 0, Math.max(zs, 3.5)], [s * PRO_WALL, 0, END], [s * PRO_WALL, 2.4, END], [s * PRO_WALL, 2.4, Math.max(zs, 3.5)]], '#d9c7ae', 'rgba(120,90,60,.3)', 1)); },   /* side walls, panelled (the panels play) */
  back(c, x0, x1, top, bot) { c.fillStyle = grad(c, top, bot, ['#3a3f48', '#23272e']); c.fillRect(x0, top, x1 - x0, bot - top); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0, top, x1 - x0, 2);   /* a modern masking wall with a video screen over every lane */
    [[-1.72, 6], [0, 7], [1.72, 8]].forEach(([xc, n]) => { const a = PO(xc - .62, 1.4, LZ + 1.2), b = PO(xc + .62, .58, LZ + 1.2); led(c, a[0], a[1], b[0] - a[0], b[1] - a[1], xc === 0, n); }); proBackTiles(c); },
  ceil(c) { const zs = Math.max(-4, st.camZ + .3), Z1 = LZ + 2.6, Y = 3.1;   /* a light ceiling with wood slats, skylights and a pendant lamp over every lane */
    poly(c, [[-7, Y, zs], [7, Y, zs], [7, Y, Z1], [-7, Y, Z1]], '#f1e9de');
    c.strokeStyle = 'rgba(150,110,70,.22)'; for (let z = Math.ceil(zs * 2) / 2; z < Z1; z += .5) { if (!seen(z)) continue; const a = PO(-7, Y, z), b = PO(7, Y, z); c.lineWidth = Math.max(1, a[2] * .012); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (let z = 1; z < Z1 - 1.6; z += 4) { if (!seen(z)) continue; [-3.4, -1.7, 0, 1.7, 3.4].forEach(x => poly(c, [[x - .42, Y, z], [x + .42, Y, z], [x + .42, Y, z + 1.6], [x - .42, Y, z + 1.6]], '#d3edff', '#fff', 2)); }
    if (!KM()) { proCeilTiles(c); return; }   /* grown-ups: a ceiling of light tiles replaces the pendant lamps */
    for (let z = Math.max(0, Math.ceil(zs / 3) * 3); z < Z1; z += 3) { if (z < st.camZ + 2.4) continue; [-1.72, 0, 1.72].forEach(x => { const t = PO(x, Y, z), b = PO(x, 2.35, z), r = b[2] * .1; c.strokeStyle = '#6a6f78'; c.lineWidth = 1; c.beginPath(); c.moveTo(t[0], t[1]); c.lineTo(b[0], b[1]); c.stroke();
      const g = c.createRadialGradient(b[0], b[1] + r * .6, 0, b[0], b[1] + r * .6, r * 4); g.addColorStop(0, 'rgba(255,236,190,.45)'); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.fillRect(b[0] - r * 4, b[1] - r * 3.4, r * 8, r * 8);
      c.fillStyle = '#2a2f38'; c.beginPath(); c.moveTo(b[0] - r, b[1] + r * .5); c.lineTo(b[0] - r * .3, b[1] - r * .4); c.lineTo(b[0] + r * .3, b[1] - r * .4); c.lineTo(b[0] + r, b[1] + r * .5); c.closePath(); c.fill(); c.fillStyle = '#fff3d6'; c.beginPath(); c.ellipse(b[0], b[1] + r * .5, r * .85, r * .22, 0, 0, TAU); c.fill(); }); } },
  backW: 3.4, pit: '#2a211c',
  pin(c, W, H, p) { pinPath(c, W, H); const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#d5d9df'); g.addColorStop(.4, '#fff'); g.addColorStop(1, '#c3c8d0'); c.fillStyle = g; c.fill();
    c.fillStyle = '#ff6b57'; c.fillRect(-W * .36, -H * .72, W * .72, H * .035); c.fillRect(-W * .38, -H * .665, W * .76, H * .035); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-W * .35, -H * .35, W * .1, H * .14, 0, 0, TAU); c.fill(); },
  ball(c, x, y, r, ro) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#9ff0e4'); g.addColorStop(.5, '#169186'); g.addColorStop(1, '#073f3a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = Math.max(1, r * .1); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + Math.cos(ro + i * 2) * r * .4, y + Math.sin(ro * .7 + i) * r * .3, r * (.3 + i * .15), ro + i, ro + i + 1.6); c.stroke(); } holes(c, x, y, r, ro, 'rgba(0,30,28,.8)'); c.restore(); shine(c, x, y, r); },
  ambV: .5, amb() { loopNoise('lowpass', 320, .5, .06); loopNoise('bandpass', 700, .8, .022); },
  tick(dt) { if (Math.random() < dt * .09) snd(() => { const v = rnd(.05, .12), d = rnd(0, .1); hiss('lowpass', 900, 300, .5, v, d, 1, AMB); for (let i = 0; i < 6; i++) tone('triangle', rnd(700, 1300), rnd(400, 650), .06, v * .5, d + rnd(0, .3), AMB); }); },
  sfx: { thr: () => snd(() => { tone('sine', 150, 70, .14, .55); hiss('lowpass', 700, 200, .08, .35); }),
    roll: v => snd(() => hiss('lowpass', 240, 170, .2, .3 * v, 0, .7)),
    hit: v => snd(() => { tone('sine', 110, 38, .4, .95 * v); hiss('lowpass', 1600, 200, .25, 1.1 * v, 0, .6); for (let i = 0; i < 14; i++) { const d = rnd(0, .35); tone('triangle', rnd(700, 1600), rnd(350, 700), .06, .22 * v, d); hiss('bandpass', rnd(2500, 5000), null, .05, .4 * v, d, 1.5); } }),
    clack: () => snd(() => { const d = rnd(0, .05); tone('triangle', rnd(900, 1500), rnd(500, 800), .05, .16, d); hiss('highpass', 2600, null, .04, .3, d, 1); }),
    strike: () => snd(() => { hiss('bandpass', 1100, 1500, 1.6, .25, .1, .5); for (let i = 0; i < 9; i++) hiss('bandpass', rnd(1500, 3500), null, .12, .12, rnd(.1, 1), 3); [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .5, .16, .15 + i * .08)); }),
    spare: () => snd(() => { hiss('bandpass', 1100, 1400, 1, .14, .05, .5); [659, 988].forEach((f, i) => tone('triangle', f, f, .4, .15, i * .1)); }),
    gutter: () => snd(() => { tone('sine', 120, 60, .25, .4); hiss('bandpass', 700, 380, 1, .12, .15, .8); }),
    bump: () => snd(() => { tone('sine', 220, 120, .1, .35); hiss('lowpass', 500, 200, .06, .25); }),
    sweep: () => snd(() => { hiss('bandpass', 260, 140, 1, .22, 0, 2); tone('sawtooth', 55, 50, .9, .025); }),
    yay: () => snd(() => [523, 659, 784].forEach((f, i) => tone('triangle', f, f, .3, .14, i * .07))) } };

/* ---------- 1 · Neon: cosmic bowling at midnight ---------- */
WORLDS[1] = { name: 'Neon', desc: 'Cosmic bowling at midnight: a synthwave sun, a glowing grid, blacklight pins and synth sounds.', page: '#0b0620', font: 'Chakra Petch',
  lane: { appr: '#140c30', l0: '#120a2c', l1: '#1d1146', deck: '#24165a', gut: '#07040f', gutIn: '#0f0a24', board: 'rgba(120,200,255,.07)', arrow: '#3ef3ff', foul: '#ff3df0', bump: '#3ef3ff', ol: null, neon: true },
  hud: { box: 'rgba(20,10,60,.75)', cur: 'rgba(62,243,255,.22)', ink: '#fff', dim: 'rgba(200,190,255,.5)', tot: '#3ef3ff', deck: '#3ef3ff', glow: '#3ef3ff' }, ban: ['#fff', '#ff3df0', 'glow'], conf: ['#ff3df0', '#3ef3ff', '#ffe14d', '#8c6bff'], pk: 'spark',
  words: { strike: 'STRIKE!', spare: 'SPARE!' },
  bg(c) { const hz = G.H * .43; c.fillStyle = grad(c, 0, hz, ['#05020f', '#1c0b44', '#3a0f5c']); c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { const x = (i * 97.3 % 1) * G.W, y = (i * 61.7 % 1) * hz * .9, tw = .4 + .6 * Math.abs(Math.sin(G.t * 1.3 + i)); c.globalAlpha = tw * (i % 5 ? .5 : .95); const s = i % 7 ? 1.2 : 2.2; c.fillRect(x, y, s, s); } c.globalAlpha = 1;
    const sr = G.W * .36, sy = hz - G.W * .02; c.save(); c.beginPath(); c.rect(0, 0, G.W, sy); c.clip(); c.fillStyle = grad(c, sy - sr, sy, ['#ffe14d', '#ff7a3d', '#ff3df0']); c.beginPath(); c.arc(G.W / 2, sy, sr, Math.PI, 0); c.fill();
    c.fillStyle = '#1c0b44'; for (let i = 0; i < 7; i++) { const y = sy - sr * .55 + i * i * sr * .012 + i * sr * .06; c.fillRect(G.W / 2 - sr, y, sr * 2, 2 + i * 1.3); } sunGlow(c, sr, sy); c.restore();
    const px = G.W * .16, py = hz * .32, pr = G.W * .07; c.fillStyle = grad(c, py - pr, py + pr, ['#8c6bff', '#3a1b8a']); c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.strokeStyle = 'rgba(62,243,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .45, -.3, 0, TAU); c.stroke();
    c.fillStyle = '#0b0620'; c.fillRect(0, hz - 2, G.W, G.H); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + 1.2, z0 = Math.max(zs, .01);   /* a glowing grid floor that runs to the horizon */
    c.strokeStyle = 'rgba(255,61,240,.38)'; c.lineWidth = 1.2; [-1, 1].forEach(s => { [.95, 1.4, 2, 2.8, 3.9, 5.5].forEach(x => { const a = PO(s * x, 0, z0), b = PO(s * x, 0, 40); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); });
    for (let z = Math.ceil(zs / 1.5) * 1.5 + (G.t * .6) % 1.5; z < 40; z += 1.5) { if (!seen(z)) continue; [-1, 1].forEach(s => { const a = PO(s * (LW + .2), 0, z), b = PO(s * 6, 0, z); c.globalAlpha = cl(1 - z / 40, .15, .8); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); } c.globalAlpha = 1;
    drawGrid(c);
    [-1, 1].forEach(s => { for (let z = 2; z < LZ; z += 3) { if (!seen(z)) continue; const q = PO(s * 1.6, 0, z), h = q[2] * .9, on = (Math.floor(G.t * 3) + z / 3) % 3 < 1; c.fillStyle = on ? (s < 0 ? '#3ef3ff' : '#ff3df0') : 'rgba(140,107,255,.35)'; c.fillRect(q[0] - q[2] * .015, q[1] - h, q[2] * .03, h); } }); },
  back(c, x0, x1, top, bot) { c.fillStyle = '#0b0620'; c.fillRect(x0, top, x1 - x0, bot - top); [top, bot - 3].forEach((y, i) => { c.fillStyle = i ? '#3ef3ff' : '#ff3df0'; c.globalAlpha = .35; c.fillRect(x0, y - 3, x1 - x0, 9); c.globalAlpha = 1; c.fillRect(x0, y, x1 - x0, 3); });   /* a black masking wall: the lane's video screen, and equaliser bars either side */
    const a = PO(-.62, 1.4, LZ + 1.2), b = PO(.62, .58, LZ + 1.2); led(c, a[0], a[1], b[0] - a[0], b[1] - a[1], true, 7);
    [-1, 1].forEach(s => { const e0 = PO(s * .72, .62, LZ + 1.2), e1 = PO(s * 1.5, 1.36, LZ + 1.2), xa = Math.min(e0[0], e1[0]), ww = Math.abs(e1[0] - e0[0]), n = 9, bw = ww / n; for (let i = 0; i < n; i++) { const hh = (e0[1] - e1[1]) * (.25 + .75 * Math.abs(Math.sin(G.t * (2 + i * .37) + i * 1.3 + s))); c.fillStyle = i % 2 ? '#3ef3ff' : '#ff3df0'; c.fillRect(xa + i * bw + bw * .15, e0[1] - hh, bw * .7, hh); } }); },
  ceil(c) { [5, 10.5, 16].forEach((z, j) => { if (z < st.camZ + 2.4) return; const Y = 2.7, a = PO(-3.6, Y, z), b = PO(3.6, Y, z), a2 = PO(-3.6, Y - .16, z), b2 = PO(3.6, Y - .16, z);   /* lighting trusses with sweeping spotlights */
      c.strokeStyle = '#4a3a9a'; c.lineWidth = Math.max(1, a[2] * .012); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); for (let i = 0; i <= 24; i++) { const x = -3.6 + i * .3, p = PO(x, i % 2 ? Y : Y - .16, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; (z === SPOTZ ? SPOTX : [-1.5, -.5, .5, 1.5]).forEach((x, i) => { const hot = z === SPOTZ ? SPOTF[i] : 0, sw = Math.sin(G.t * .9 + i * 1.7 + j) * .7 * (1 - hot * .8), s0 = PO(x, Y - .2, z), f1 = PO(x + sw - .45, 0, z + 1.6), f2 = PO(x + sw + .45, 0, z + 1.6), col = (i + j) % 2 ? '62,243,255' : '255,61,240';
        const g = c.createLinearGradient(s0[0], s0[1], (f1[0] + f2[0]) / 2, f1[1]); g.addColorStop(0, `rgba(${col},${.32 + hot * .6})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(s0[0], s0[1]); c.lineTo(f1[0], f1[1]); c.lineTo(f2[0], f2[1]); c.closePath(); c.fill();
        c.fillStyle = hot > .1 ? '#fff' : `rgb(${col})`; c.beginPath(); c.arc(s0[0], s0[1], Math.max(1.5, s0[2] * (.05 + hot * .05)), 0, TAU); c.fill(); });
      if (z === SPOTZ) { const Y2 = SPOTY2 + .2, l = PO(-2.3, Y2, z), r2 = PO(2.3, Y2, z); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#4a3a9a'; c.lineWidth = Math.max(1, l[2] * .01); c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(r2[0], r2[1]); SPOTX2.forEach(x => { const a1 = PO(x, Y2, z), a0 = PO(x, Y - .16, z); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); }); c.stroke(); c.globalCompositeOperation = 'lighter';   /* a lower bar hung from the truss */
        SPOTX2.forEach((x, i) => { const hot = SPOTF[8 + i], sw = Math.sin(G.t * 1.1 + i * 1.3 + 2) * .6 * (1 - hot * .8), s0 = PO(x, SPOTY2, z), f1 = PO(x + sw - .35, 0, z + 1.2), f2 = PO(x + sw + .35, 0, z + 1.2), col = i % 2 ? '255,225,77' : '125,255,106';
          const g = c.createLinearGradient(s0[0], s0[1], (f1[0] + f2[0]) / 2, f1[1]); g.addColorStop(0, `rgba(${col},${.22 + hot * .6})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(s0[0], s0[1]); c.lineTo(f1[0], f1[1]); c.lineTo(f2[0], f2[1]); c.closePath(); c.fill();
          c.fillStyle = hot > .1 ? '#fff' : `rgb(${col})`; c.beginPath(); c.arc(s0[0], s0[1], Math.max(1.5, s0[2] * (.045 + hot * .05)), 0, TAU); c.fill(); }); }
      c.restore(); }); },
  near(c) { drawRacks(c); },   /* the ball racks stand in front of the lane */
  backW: 1.6, pit: '#020108',
  pin(c, W, H, p) { if (p.up) { const hg = c.createRadialGradient(0, -H * .45, 0, 0, -H * .45, H * .7); hg.addColorStop(0, 'rgba(180,160,255,.4)'); hg.addColorStop(1, 'rgba(180,160,255,0)'); c.fillStyle = hg; c.fillRect(-H * .7, -H * 1.15, H * 1.4, H * 1.4); }
    pinPath(c, W, H); const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#b7b0ff'); g.addColorStop(.4, '#fff'); g.addColorStop(1, '#9a8ff0'); c.fillStyle = g; c.fill();
    c.fillStyle = '#ff3df0'; c.fillRect(-W * .36, -H * .72, W * .72, H * .04); c.fillStyle = '#3ef3ff'; c.fillRect(-W * .38, -H * .665, W * .76, H * .04); },
  ball(c, x, y, r, ro, b) { const hg = c.createRadialGradient(x, y, r * .6, x, y, r * 2.2); hg.addColorStop(0, 'rgba(200,107,255,.45)'); hg.addColorStop(1, 'rgba(200,107,255,0)'); c.fillStyle = hg; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#c86bff'); g.addColorStop(1, '#30087a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(62,243,255,.9)'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.ellipse(x, y, r * .95, r * Math.abs(Math.cos(ro)) * .95, 0, 0, TAU); c.stroke(); holes(c, x, y, r, ro, 'rgba(20,0,50,.85)'); c.restore(); shine(c, x, y, r); },
  trail: 'glow', ambV: .55, amb() { pad([110, 164.8, 220.5, 261.6], 520, .045); },
  tick(dt) { ambT -= dt; if (ambT <= 0) { ambT = 1.6; snd(() => { const f = [440, 523.3, 659.3, 587.3][Math.random() * 4 | 0]; tone('triangle', f, f, .9, .03, 0, AMB); tone('sine', f / 2, f / 2, 1.2, .03, 0, AMB); }); } },
  sfx: { thr: () => snd(() => { tone('sawtooth', 900, 160, .18, .09); tone('sine', 90, 45, .3, .5); }),
    roll: v => snd(() => { tone('sawtooth', 52 + v * 20, 48 + v * 20, .2, .05 * v); hiss('lowpass', 200, 150, .2, .2 * v, 0, 2); }),
    hit: v => snd(() => { tone('sine', 160, 35, .6, 1 * v); hiss('lowpass', 3000, 200, .3, .7 * v, 0, .5); for (let i = 0; i < 8; i++) tone('square', rnd(800, 2400), rnd(300, 900), .07, .05 * v, rnd(0, .3)); }),
    clack: () => snd(() => tone('square', rnd(1200, 2400), rnd(600, 1000), .05, .04, rnd(0, .05))),
    strike: () => snd(() => { [440, 523.3, 659.3, 880, 1046.5, 1318.5].forEach((f, i) => { tone('sawtooth', f, f, .22, .06, .1 + i * .06); tone('sine', f, f, .4, .08, .1 + i * .06); }); tone('sine', 55, 40, 1.2, .55, .1); hiss('highpass', 4000, 9000, .9, .12, .4, .7); }),
    spare: () => snd(() => [523.3, 784, 1046.5].forEach((f, i) => { tone('sawtooth', f, f, .2, .05, i * .07); tone('sine', f, f, .35, .08, i * .07); })),
    gutter: () => snd(() => { tone('sawtooth', 420, 70, .7, .09); tone('sine', 200, 50, .7, .2); }),
    bump: () => snd(() => tone('square', 660, 990, .08, .05)),
    sweep: () => snd(() => hiss('bandpass', 300, 3000, .7, .14, 0, 4)),
    yay: () => snd(() => [659.3, 880, 1318.5].forEach((f, i) => tone('triangle', f, f, .3, .1, i * .06))) } };

/* ---------- 2 · Toy Box: a lane built across a playroom floor ---------- */
const BLK = [['#ff3d5a', 'A'], ['#5b6cff', 'B'], ['#ffd23f', 'C'], ['#3fcf8e', 'D'], ['#ff8a1f', 'E'], ['#b46bff', 'F']];
WORLDS[2] = { name: 'Toy Box', desc: 'A lane across a playroom floor: giant alphabet blocks, wooden skittles, a rubber ball and puppet-theatre curtains.', page: '#ffe9c7', font: 'Fredoka',
  lane: { appr: '#e9a86a', l0: '#ffd23f', l1: '#ffe066', deck: '#fff0a8', gut: '#5b6cff', gutIn: '#4250e0', board: 'rgba(43,33,64,.12)', arrow: '#ff3d5a', foul: INK, bump: '#ff8ad1', ol: INK, toy: true, joins: 1.5 },
  hud: { box: '#fff', cur: '#ffe066', ink: INK, dim: 'rgba(43,33,64,.5)', tot: '#ff3d5a', deck: '#ff3d5a', ol: INK }, ban: ['#ffe066', INK, 'outline'], conf: ['#ff3d5a', '#ffd23f', '#5b6cff', '#3fcf8e', '#ff8ad1'], pk: 'star',
  words: { strike: 'STRIKE!', spare: 'SPARE!' },
  bg(c) { const hz = G.H * .43; c.fillStyle = '#fff4dc'; c.fillRect(0, 0, G.W, G.H);   /* wallpaper with stripes and little stars, a window, a skirting board */
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffe2b8' : '#fff4dc'; c.fillRect(i * G.W / 12, 0, G.W / 12, hz); }
    c.fillStyle = 'rgba(255,61,90,.25)'; for (let i = 0; i < 18; i++) { c.save(); c.translate((i * 53.3 % 1) * G.W, (i * 37.7 % 1) * hz * .8 + 20); c.rotate(i); star(c, 5); c.fill(); c.restore(); }
    const wx = G.W * .64, wy = hz * .42, ww = G.W * .26, wh = hz * .34; c.fillStyle = grad(c, wy, wy + wh, ['#8ad8ff', '#d4f3ff']); c.fillRect(wx, wy, ww, wh); c.fillStyle = '#fff'; c.beginPath(); c.arc(wx + ww * .35, wy + wh * .45, ww * .12, 0, TAU); c.arc(wx + ww * .5, wy + wh * .38, ww * .15, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(wx, wy, ww, wh); c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke();
    c.fillStyle = '#e9a86a'; c.fillRect(0, hz - 8, G.W, G.H); c.fillStyle = '#fff'; c.fillRect(0, hz - 14, G.W, 8); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-2, hz - 14, G.W + 4, 8); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + 1.2;   /* wooden floor planks, then giant ABC blocks stacked beside the lane */
    [-1, 1].forEach(s => { quad(c, s < 0 ? -6 : LW + .14, s < 0 ? -LW - .14 : 6, zs, END, '#e9a86a'); c.strokeStyle = 'rgba(120,60,20,.25)'; c.lineWidth = 1; [.9, 1.4, 1.9, 2.4, 3.2, 4.2].forEach(x => { const a = PO(s * x, 0, zs), b = PO(s * x, 0, END); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); });
    PROPS.filter(q => q.k === 'blk' && q.z > st.camZ + 1.2).sort((a, b) => b.z - a.z).forEach(q => { const s = q.s, [col, ch] = BLK[q.i % BLK.length], x0 = q.x - s / 2, x1 = q.x + s / 2;
      box(c, x0, x1, q.y, q.y + s, q.z, q.z + s, col, shade(col, 1.15), shade(col, .8), INK, 2.5);
      const m = PO(q.x, q.y + s / 2, q.z); c.fillStyle = '#fff'; c.font = `700 ${m[2] * s * .7}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = Math.max(1, m[2] * .02); c.strokeStyle = INK; c.strokeText(ch, m[0], m[1]); c.fillText(ch, m[0], m[1]); }); },
  back(c, x0, x1, top, bot) { c.fillStyle = '#ff3d5a'; c.fillRect(x0, top, x1 - x0, bot - top); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x0, top, x1 - x0, bot - top);   /* a puppet-theatre stage with a chunky video screen in it */
    const a = PO(-.6, 1.4, LZ + 1.2), b = PO(.6, .66, LZ + 1.2); led(c, a[0], a[1], b[0] - a[0], b[1] - a[1], true, 7); c.strokeStyle = INK; c.lineWidth = 3; rr(c, a[0], a[1], b[0] - a[0], b[1] - a[1], Math.min(6, (b[1] - a[1]) * .12)); c.stroke();
    c.fillStyle = '#ffd23f'; const n = 9, r = (x1 - x0) / n / 2; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x0 + r + i * r * 2, bot, r, Math.PI, 0); c.fill(); c.stroke(); }
    const pb = PO(0, 0, LZ + 1.2)[1]; [-1, 1].forEach(s => { const xe = s < 0 ? x0 : x1, w = (x1 - x0) * .22; c.fillStyle = '#c41f3f'; c.beginPath(); c.moveTo(xe, top); c.quadraticCurveTo(xe - s * w * .2, (top + pb) / 2, xe - s * w * .05, pb); c.lineTo(xe - s * w, pb); c.quadraticCurveTo(xe - s * w * .4, (bot + pb) / 2, xe - s * w * .3, bot); c.lineTo(xe - s * w * .9, top); c.closePath(); c.fill(); c.stroke(); }); },
  ceil(c) { [8, 13].forEach((z, j) => { j += 1; if (z < st.camZ + 2.4) return; const pts = []; for (let i = 0; i <= 12; i++) { const x = -3 + i * .5; pts.push([x, 2.55 - Math.sin(i / 12 * Math.PI) * .4]); }   /* strings of bunting across the room */
      const P2 = pts.map(([x, y]) => PO(x, y, z)), lw = Math.max(1, P2[0][2] * .012); c.strokeStyle = INK; c.lineWidth = lw; c.beginPath(); P2.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
      for (let i = 0; i < 12; i++) { const [xa, ya] = pts[i], [xb, yb] = pts[i + 1], q1 = PO(xa + .04, ya, z), q2 = PO(xb - .04, yb, z), sw = Math.sin(G.t * 2 + i + j) * .04, q3 = PO((xa + xb) / 2 + sw, (ya + yb) / 2 - .3, z); c.fillStyle = ['#ff3d5a', '#ffd23f', '#5b6cff', '#3fcf8e', '#ff8a1f', '#b46bff'][(i + j) % 6];
        c.beginPath(); c.moveTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.lineTo(q3[0], q3[1]); c.closePath(); c.fill(); c.lineWidth = lw * .8; c.stroke(); } }); },
  backW: 1.5, pit: INK,
  pin(c, W, H, p) { W *= 1.12; skittle(c, W, H); c.fillStyle = '#fbe7c6'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(120,60,20,.08)'; c.fillRect(W * .15, -H, W, H);   /* a painted wooden skittle */
    const cols = ['#ff3d5a', '#5b6cff', '#3fcf8e']; [[.12, .07], [.24, .05], [.78, .05]].forEach(([y, h], i) => { c.fillStyle = cols[(i + p.idx) % 3]; c.fillRect(-W * 1.2, -H * (y + h), W * 2.4, H * h); }); c.fillStyle = cols[p.idx % 3]; c.beginPath(); c.arc(0, -H * .97, W * .3, 0, TAU); c.fill(); c.restore();
    skittle(c, W, H); c.strokeStyle = INK; c.lineWidth = Math.max(1.4, W * .14); c.stroke(); },
  ball(c, x, y, r, ro) { c.fillStyle = '#ff3d4a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(x + r * .4, y + r * .4, r, 0, TAU); c.fill();   /* a red rubber ball with a yellow band */
    c.strokeStyle = '#ffd23f'; c.lineWidth = r * .32; c.beginPath(); c.ellipse(x, y, r * 1.05, r * Math.abs(Math.cos(ro)) * 1.05, 0, 0, TAU); c.stroke(); c.restore(); shine(c, x, y, r); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); },
  trail: 'lines', ambV: .6, amb() {},
  tick(dt) { ambT -= dt; if (ambT <= 0) { ambT = .5; ambS = (ambS + 1) % 16; const mel = [0, 2, 4, 2, 5, 4, 2, 0, 1, 3, 5, 3, 6, 5, 3, 1]; snd(() => { mar(PENT[mel[ambS]] * 2, 0, .22, AMB); if (ambS % 4 === 0) mar(PENT[mel[ambS] % 5] / 2, 0, .25, AMB); }); } },
  sfx: { thr: () => snd(() => { tone('sine', 260, 620, .16, .35); tone('sine', 120, 60, .12, .4); }),
    roll: v => snd(() => { hiss('lowpass', 300, 200, .18, .22 * v, 0, .7); if (Math.random() < .3) tone('triangle', 1600, 1500, .02, .04 * v); }),
    hit: v => snd(() => { tone('sine', 140, 50, .3, .8 * v); for (let i = 0; i < 12; i++) { const f = rnd(500, 1300); tone('triangle', f, f * .9, .07, .2 * v, rnd(0, .35)); tone('sine', f * 2.7, null, .03, .05 * v, rnd(0, .35)); } }),
    clack: () => snd(() => { const f = rnd(600, 1200); tone('triangle', f, f * .9, .06, .14, rnd(0, .04)); }),
    strike: () => snd(() => { [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach(i => mar(PENT[i] * 2, .1 + i * .055, 1)); hiss('bandpass', 1200, 1600, 1.4, .22, .3, .5); tone('sine', 300, 900, .25, .25, .65); }),
    spare: () => snd(() => [4, 6, 8].forEach((k, i) => mar(PENT[k] * 2, i * .09, 1))),
    gutter: () => snd(() => tone('sine', 1100, 280, .75, .22)),
    bump: () => snd(() => tone('sine', 180, 520, .18, .35)),
    sweep: () => snd(() => { for (let i = 0; i < 8; i++) tone('square', 900, 700, .015, .04, i * .07); }),
    yay: () => snd(() => [5, 7, 8].forEach((k, i) => mar(PENT[k] * 2, i * .07, .9))) } };

/* ---------- 2 · Jungle: a bamboo lane through the rainforest to a stone temple ----------
   In place of Toy Box (archived below as TOYBOX, Dec 2026). Tall bamboo lines both sides of the lane; once the music is found,
   the nearest eight stalks on each side are strings: run a finger across them to strum, tap one to pluck it. The right wall
   carries the melody, the left the low notes. Orchids hanging from the canopy switch the beat's parts; gourds are the drums. */
const TOYBOX = WORLDS[2];   /* the archived Toy Box world, kept whole */
/* where the eight playable stalks stand on each side: the nearest three come down into the bottom corners, beside and behind
   the bowler, and the rest line the lane; spaced so that on screen they sit at even steps from the edge inwards */
const STP = [[.314, -2.0], [.397, -1.45], [.457, -.8], [.73, 1.3], [.72, 2.3], [.72, 3.6], [.72, 5.1], [.72, 7.0]], STX = .76, STH = 3.9;
const VIB = [new Array(8).fill(0), new Array(8).fill(0)];
/* stone pavers, laid in a running bond, each stone a slightly different grey-green */
const PAVC = ['#8d8a70', '#7f7c63', '#958f72', '#86846a', '#7a7860', '#9a957a'];
function pavers(c, x0, x1, z0, z1, tw, td) { if (z1 <= z0) return; quad(c, x0, x1, z0, z1, '#4f4c3c');
  for (let r = Math.floor(z0 / td); r * td < z1; r++) { const za = Math.max(z0, r * td), zb = Math.min(z1, (r + 1) * td); if (zb <= za || !seen(za)) continue; const off = (r & 1) * tw / 2;
    for (let x = Math.floor((x0 - off) / tw) * tw + off; x < x1; x += tw) { const xa = Math.max(x0, x + .012), xb = Math.min(x1, x + tw - .012); if (xb <= xa) continue;
      const h = Math.abs(Math.sin(r * 12.9898 + x * 78.233)) * 43758.5 % 1; quad(c, xa, xb, za + .012, zb - .012, PAVC[Math.floor(h * PAVC.length)]); } } }
/* the bamboo is segmented: each playable stalk has six joints you can press; higher up is higher in pitch, so a finger run up a
   stalk climbs the scale, and across the stalks steps along it */
const SEGN = 6, SEGC = ['#6f9a36', '#86ad3e', '#9fbd4a', '#b3c35a', '#a39a52', '#8c7a44'];   /* how hard each stalk is still ringing, left and right */
const STALKS = (() => { const out = [], R = seeded(4242); [-1, 1].forEach(s => { STP.forEach(([x, z], i) => out.push({ s, x: s * x, z, i, w: [.07, .08, .085][i] || .085, h: STH + R() * .5, play: true }));
  for (let z = 7.8; z < 18.29 + 1; z += .75 + R() * .3) out.push({ s, x: s * (STX + R() * .05), z, w: .075, h: STH + R() * .6, play: false });
  for (let z = -.4; z < 18.29 + 2; z += .5 + R() * .45) out.push({ s, x: s * (1.05 + R() * .55), z, w: .07, h: STH + .3 + R() * .8, play: false, back: true }); }); return out; })();
function stalk(c, q, lit) { if (q.z < st.camZ + .5) return; const b = PO(q.x, 0, q.z), sc = b[2], w = Math.max(1.5, q.w * sc), vib = q.play ? VIB[q.s < 0 ? 0 : 1][q.i] : 0, ph = G.t * 46 + q.i;
  const N = q.play ? SEGN * 2 : 9, pts = []; for (let k = 0; k <= N; k++) { const y = q.h * k / N, p = PO(q.x, y, q.z), off = vib * Math.sin(Math.PI * k / N) * Math.sin(ph) * w * 1.6 + Math.sin(G.t * .7 + q.z) * (k / N) * (k / N) * w * .35; pts.push([p[0] + off, p[1]]); }
  const base = q.back ? ['#3f6b2c', '#5f8f3a', '#2c4d20'] : ['#7fae3e', '#c3d96a', '#557f2a'];
  c.beginPath(); pts.forEach((p, k) => { const ww = w * (1 - k / N * .25) / 2; k ? c.lineTo(p[0] - ww, p[1]) : c.moveTo(p[0] - ww, p[1]); }); for (let k = N; k >= 0; k--) { const ww = w * (1 - k / N * .25) / 2; c.lineTo(pts[k][0] + ww, pts[k][1]); } c.closePath();
  const g = c.createLinearGradient(b[0] - w / 2, 0, b[0] + w / 2, 0); g.addColorStop(0, base[2]); g.addColorStop(.38, base[1]); g.addColorStop(1, base[0]); c.fillStyle = g; c.fill();
  if (q.play) for (let sg = 0; sg < SEGN; sg++) { const k0 = sg * 2, k1 = k0 + 2, fl = MUS.flash('bs' + q.s + q.i + '_' + sg), wa = w * (1 - k0 / N * .25) / 2, wb = w * (1 - k1 / N * .25) / 2;   /* each joint its own shade of green to brown; it flashes when played */
    c.beginPath(); c.moveTo(pts[k0][0] - wa, pts[k0][1]); c.lineTo(pts[k1][0] - wb, pts[k1][1]); c.lineTo(pts[k1][0] + wb, pts[k1][1]); c.lineTo(pts[k0][0] + wa, pts[k0][1]); c.closePath();
    c.globalAlpha = .7; c.fillStyle = SEGC[sg]; c.fill(); if (fl > .02) { c.globalAlpha = Math.min(1, fl); c.fillStyle = q.s < 0 ? '#ffd166' : '#d8ff8a'; c.fill(); } c.globalAlpha = 1;
    c.strokeStyle = '#3d5a1f'; c.lineWidth = Math.max(1.5, w * .22); c.beginPath(); c.moveTo(pts[k1][0] - wb - 1, pts[k1][1]); c.lineTo(pts[k1][0] + wb + 1, pts[k1][1]); c.stroke(); }
  if (lit > .02) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, lit); c.strokeStyle = q.s < 0 ? '#ffd166' : '#b8ff7a'; c.lineWidth = Math.max(1, w * .35); c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); }
  c.strokeStyle = q.back ? 'rgba(30,50,15,.6)' : 'rgba(60,80,20,.75)'; c.lineWidth = Math.max(1, w * .12); for (let k = 1; k < N; k += 1) { if (k % 2) continue; const p = pts[k], ww = w * (1 - k / N * .25) / 2 + 1; c.beginPath(); c.moveTo(p[0] - ww, p[1]); c.lineTo(p[0] + ww, p[1]); c.stroke(); }
  if (!q.back && sc > 60) { c.fillStyle = '#4f8a2e'; [3, 6].forEach((k, j) => { const p = pts[k], d = (j ? 1 : -1) * q.s; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + d * w * 2.2, p[1] - w * 1.2, p[0] + d * w * 3.6, p[1] + w * .4); c.quadraticCurveTo(p[0] + d * w * 2, p[1] + w * .2, p[0], p[1]); c.fill(); }); } }
const JT = [];   /* the temple's stone keys as last drawn, in screen space */
const jLive = () => !KM() && G.look === 2 && st && st.ph === 'aim' && !(st.intro > 0) && (!MUS.M.found || MUS.M.on);
/* which playable stalk is under a finger, by its drawn position: within a stalk's width (plus a little), between its foot and the top of the screen */
function stalkAt(p) { let best = null, bd = 1e9; STALKS.forEach(q => { if (!q.play || q.z < st.camZ + .5) return; const b = PO(q.x, 0, q.z), t = PO(q.x, q.h, q.z); if (p.y > b[1] + 10 || p.y < Math.max(0, t[1])) return; const k = (b[1] - p.y) / (b[1] - t[1]), x = b[0] + (t[0] - b[0]) * k, d = Math.abs(p.x - x); if (d < Math.max(14, q.w * b[2] * .8) && d < bd) { bd = d; best = q; best._seg = cl(Math.floor(k * SEGN), 0, SEGN - 1); } }); return best; }
function pluck(q, v = 1, sg = 0) { const IW = IWORLD[2], vi = jSound(); VIB[q.s < 0 ? 0 : 1][q.i] = Math.min(1.4, VIB[q.s < 0 ? 0 : 1][q.i] + v * .7);
  const n = q.i + sg * 2, d = n % 5, oc = (q.s > 0 ? 0 : -1) + Math.floor(n / 5), voice = q.s > 0 ? vi.v : vi.lo, fk = 'bs' + q.s + q.i + '_' + sg;   /* up a stalk: two scale steps a joint; across: one */
  MUS.hit(4 + d, IW.def, voice, Math.min(2, oc), fk);
  const b0 = PO(q.x, q.h * (sg + .5) / SEGN, q.z); keyLast('bb' + q.s + q.i + '_' + sg, { kind: 'n', v: voice, pat: arpPat(d), oct: Math.min(2, oc), gain: .55 }, b0[0], b0[1], 20, q.s < 0 ? '#ffd166' : '#b8ff7a'); }
function templeTouch(p) { if (!jLive()) return false; const q = JT.find(b => p.x >= b.x - 2 && p.x <= b.x + b.w + 2 && p.y >= b.y - 3 && p.y <= b.y + b.h + 3); if (!q) return false;
  const IW = IWORLD[2], vi = jSound(), cx = q.x + q.w / 2, cy = q.y + q.h / 2;
  if (q.tier === 0) { const sp = Object.assign({}, PRO_LOOPS[q.i % PRO_LOOPS.length]); if (!KIT[sp.v]) sp.v = sp.kind === 'h' ? 'shaker' : vi.v; MUS.riff('jtl' + q.i, IW.def, sp); MUS.M.flash[q.id] = 1; }
  else if (q.tier === 1) { const sh = PRO_RISE[q.i % PRO_RISE.length], d = q.i % 5; MUS.rise(d, 0, vi.v, sh, IW.def, q.id); keyLast(q.id, { kind: 'n', v: vi.v, pat: (sh.map(k => String(Math.min(9, d + k))).join('.') + '................').slice(0, 16), gain: .5 }, cx, cy, q.h, '#ffcf5a'); }
  else if (q.tier === 2) { const sp = [{}, { roll: true }, { bass: true }, { oct: 1 }, { oct: 1, roll: true }, { oct: -1, bass: true }][q.i % 6]; MUS.chordHere(vi.c, Object.assign({ gain: 1.2, fk: q.id }, sp)); keyLast(q.id, { kind: 'c', v: vi.c, oct: sp.oct || 0, pat: 'x...x...x...x...', gain: .6 }, cx, cy, q.h, '#ffcf5a'); }
  else { MUS.solo('lyric', 0, IW.def, vi.v); MUS.M.flash[q.id] = 1; }
  for (let n = 0; n < 8; n++) { const a = rnd(0, TAU), v = rnd(40, 120); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .5, L: .5, r: 0, vr: 0, sz: 2.5, k: 'spark', col: '#ffcf5a' }); }
  buzz(8); return true; }
function strumStart(p) { if (!jLive()) return false; const q = stalkAt(p); if (!q) return false; st.strum = { s: q.s, i: q.i, sg: q._seg }; pluck(q, 1, q._seg); buzz(6); return true; }
/* drag across the stalks to strum them (at the height of the finger), or up and down one stalk to run through its joints */
function strumMove(p) { const S = st.strum; if (!S) return false; const q = stalkAt(p); if (!q || q.s !== S.s) return true;
  if (q.i !== S.i) { const d = q.i > S.i ? 1 : -1; for (let i = S.i + d; i !== q.i + d; i += d) pluck(STALKS.find(k => k.play && k.s === S.s && k.i === i), .7, q._seg); S.i = q.i; S.sg = q._seg; st.hold = null; buzz(4); }
  else if (q._seg !== S.sg) { const d = q._seg > S.sg ? 1 : -1; for (let g = S.sg + d; g !== q._seg + d; g += d) pluck(q, .5, g); S.sg = q._seg; st.hold = null; buzz(4); }
  return true; }
WORLDS[2] = { name: 'Jungle', desc: 'A stone lane through the rainforest to an old temple you can play, with a waterfall and fireflies.', page: '#173a24', font: 'Cinzel',
  lane: { pavers: true, appr: '#7d7a5c', l0: '#c9a660', l1: '#e3c88a', deck: '#d9bd82', gut: '#5d5a48', gutIn: '#46442f', board: 'rgba(90,60,15,.3)', arrow: '#2f7a3c', foul: '#c0392b', bump: '#6b8e3a', ol: null, bamboo: true },
  hud: { box: 'rgba(40,38,28,.85)', cur: '#c9a64a', ink: '#f3e9c6', dim: 'rgba(243,233,198,.5)', tot: '#ffd166', deck: '#e8a33d' }, ban: ['#ffd166', '#2c4d20', 'shadow'], conf: ['#ff5a3c', '#ffd166', '#3fbf6a', '#2fa3d6', '#ff8ad1'], pk: 'leaf',
  words: { strike: 'STRIKE!', spare: 'SPARE!' },
  bg(c) { const hz = G.H * .43, W = G.W;   /* light through the canopy, layers of distant forest, a waterfall, mist on the ground */
    c.fillStyle = grad(c, 0, hz, ['#0f3320', '#2c6a3a', '#9fc77a', '#e8eab0']); c.fillRect(0, 0, W, hz + 2);
    c.save(); c.globalCompositeOperation = 'lighter'; [[.3, .18], [.55, .12], [.72, .2]].forEach(([x, w], i) => { c.globalAlpha = .07 + .03 * Math.sin(G.t * .4 + i); c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + w), 0); c.lineTo(W * (x + w * 2.4 - .1), hz); c.lineTo(W * (x - .1), hz); c.closePath(); c.fill(); }); c.restore();
    [['#2d5a33', .62, 26], ['#24502c', .72, 20], ['#1c4024', .84, 16]].forEach(([col, k, r], j) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W + r; x += r * .9) { const y = hz - hz * (1 - k) * (.7 + .3 * Math.sin(x * .05 + j * 2)) ; c.quadraticCurveTo(x - r * .45, y - r * .8, x, y); } c.lineTo(W, hz); c.closePath(); c.fill(); });
    const wx = W * .1, wy = hz * .42, ww = W * .07; c.fillStyle = grad(c, wy, hz, ['#d8f4ff', '#a7dbe9']); c.fillRect(wx, wy, ww, hz - wy); c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 8; k++) c.fillRect(wx + 2 + k * ww / 8, wy + ((G.t * 90 + k * 37) % (hz - wy)), 2, 14);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(wx + ww / 2, hz - 2, ww * 1.4, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#3d5a2a'; c.fillRect(0, hz - 2, W, G.H); c.fillStyle = grad(c, hz - 14, hz + 30, ['rgba(232,234,176,0)', 'rgba(232,234,176,.45)', 'rgba(232,234,176,0)']); c.fillRect(0, hz - 14, W, 44); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + 1.2;
    [-1, 1].forEach(s => { quad(c, s < 0 ? -7 : LW + .14, s < 0 ? -LW - .14 : 7, zs, END, '#3d5a2a'); pavers(c, s < 0 ? -1.45 : LW + .14, s < 0 ? -LW - .14 : 1.45, zs, Math.min(END, 10), .3, .34); });   /* moss, and stone pavers along the lane where the bamboo grows */
    pavers(c, -1.9, 1.9, zs, 0, .3, .32);   /* the start of the lane is paved too */
    PROPS.filter(q => q.k === 'fern' && seen(q.z)).sort((a, b) => b.z - a.z).forEach(q => { const p = PO(q.x, 0, q.z), r = p[2] * q.r; c.fillStyle = q.col; for (let k = 0; k < 7; k++) { const a = -Math.PI + (k + .5) / 7 * Math.PI; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + Math.cos(a) * r * .6, p[1] + Math.sin(a) * r * .9, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * .5); c.quadraticCurveTo(p[0] + Math.cos(a) * r * .5, p[1] + Math.sin(a) * r * .3, p[0], p[1]); c.fill(); } });
    if (KM()) { const found = MUS.M.found && MUS.live(); STALKS.filter(q => q.back).sort((a, b) => b.z - a.z).forEach(q => stalk(c, q, 0)); STALKS.filter(q => !q.back && q.z >= 1).sort((a, b) => b.z - a.z).forEach(q => this.st1(c, q, found)); return; }
    /* grown-ups: no bamboo; the lane runs between the stone walls of the temple court */
    [-1, 1].forEach(s => { poly(c, [[s * PRO_WALL, 0, Math.max(zs, 3.5)], [s * PRO_WALL, 0, END], [s * PRO_WALL, 2.4, END], [s * PRO_WALL, 2.4, Math.max(zs, 3.5)]], '#8a8569', 'rgba(50,46,32,.5)', 1);
      for (let y = .4; y < 2.4; y += .4) { const a = PO(s * PRO_WALL, y, Math.max(zs, 3.5)), b = PO(s * PRO_WALL, y, END); c.strokeStyle = 'rgba(50,46,32,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      const t0 = PO(s * PRO_WALL, 2.4, Math.max(zs, 3.5)), t1 = PO(s * PRO_WALL, 2.4, END); c.strokeStyle = 'rgba(70,120,50,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(t1[0], t1[1]); c.stroke(); }); },   /* moss along the wall tops */
  st1(c, q, found) { stalk(c, q, q.play ? Math.max(found && st.ph === 'aim' ? .18 + .08 * Math.sin(G.t * 2 + q.i) : 0, VIB[q.s < 0 ? 0 : 1][q.i]) : 0); },
  near(c) { if (!KM()) { proNear(c); return; } const found = MUS.M.found && MUS.live(); STALKS.filter(q => !q.back && q.z < 1).sort((a, b) => b.z - a.z).forEach(q => this.st1(c, q, found)); },   /* the stalks beside and behind the bowler stand in front of the lane */
  back(c, x0, x1, top, bot) { const pb = PO(0, 0, LZ + 1.2)[1], tw = (x1 - x0), cx = (x0 + x1) / 2, h = (pb - top);   /* the temple: stepped stone, a carved face, a stone screen */
    jPyramid(c, cx, top, h);
    c.fillStyle = '#6e6a52'; c.fillRect(x0 - tw * .45, top, tw * 1.9, bot - top + 2);
    const a = PO(-.6, 1.4, LZ + 1.2), b = PO(.6, .66, LZ + 1.2); led(c, a[0], a[1], b[0] - a[0], b[1] - a[1], true, 7); c.strokeStyle = '#c9a64a'; c.lineWidth = 2; c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    c.fillStyle = '#4a4838'; c.fillRect(x0 - tw * .45, bot - 3, tw * 1.9, 5); },
  ceil(c) { const W = G.W;   /* the canopy: big leaves across the top of the view, and vines */
    const sway = Math.sin(G.t * .6) * 4; c.fillStyle = '#16391f'; for (let k = 0; k < 9; k++) { const x = (k / 8) * W, y = -18 + (k % 2) * 16; c.save(); c.translate(x + sway * (k % 3 - 1), y); c.rotate((k % 2 ? .5 : -.5) + Math.sin(G.t * .8 + k) * .04); c.beginPath(); c.ellipse(0, 30, 26, 58, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = '#2d5a28'; c.lineWidth = 2.5; for (let k = 0; k < 6; k++) { const x = W * (.06 + k * .18) + (k % 2 ? 9 : -6); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + Math.sin(G.t * .7 + k) * 8, G.H * .12, x + 4, G.H * (.14 + (k % 3) * .04)); c.stroke(); } },
  backW: 1.5, pit: '#2a291e',
  pin(c, W, H, p) { pinPath(c, W, H); const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#d9c49a'); g.addColorStop(.4, '#fff4dc'); g.addColorStop(1, '#cbb58a'); c.fillStyle = g; c.fill();   /* carved wooden pins with painted bands */
    c.fillStyle = '#2f7a5a'; c.fillRect(-W * .36, -H * .72, W * .72, H * .04); c.fillStyle = '#c0392b'; c.fillRect(-W * .38, -H * .66, W * .76, H * .03); c.fillStyle = '#2f7a5a'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * W * .14 - W * .06, -H * .6); c.lineTo(k * W * .14, -H * .56); c.lineTo(k * W * .14 + W * .06, -H * .6); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-W * .35, -H * .35, W * .1, H * .14, 0, 0, TAU); c.fill(); },
  ball(c, x, y, r, ro) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#c9f7d4'); g.addColorStop(.45, '#2f9a5a'); g.addColorStop(1, '#0c3b22'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();   /* a carved jade ball */
    c.save(); c.clip(); c.strokeStyle = 'rgba(220,255,230,.22)'; c.lineWidth = Math.max(1, r * .07); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + Math.cos(ro * .8 + i * 1.7) * r * .5, y + Math.sin(ro + i) * r * .4, r * (.4 + i * .12), ro + i, ro + i + 1.2); c.stroke(); } holes(c, x, y, r, ro, 'rgba(5,30,15,.85)'); c.restore(); shine(c, x, y, r); },
  fg(c) { if (G.kids) return; for (let k = 0; k < 14; k++) { const x = ((k * 97.3 + Math.sin(G.t * .3 + k) * 40) % G.W + G.W) % G.W, y = G.H * (.32 + (k * .137 % 1) * .3) + Math.cos(G.t * .5 + k * 2) * 14, a = .35 + .65 * Math.max(0, Math.sin(G.t * 1.7 + k * 1.3)); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = '#eaff8a'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); c.globalAlpha = a * .3; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.restore(); } },
  trail: 'lines', ambV: .55, amb() { loopNoise('lowpass', 1100, .4, .05); loopNoise('bandpass', 4200, 2, .006); },
  tick(dt) { if (Math.random() < dt * .22) snd(() => { const k = Math.random(), d = rnd(0, .1); if (k < .4) chirp(d, .6, AMB); else if (k < .7) { const f = rnd(500, 750); tone('sine', f, f * 1.6, .12, .05, d, AMB); tone('sine', f * 1.5, f * .9, .15, .045, d + .14, AMB); } else for (let i = 0; i < 4; i++) tone('sine', 3800, 3700, .03, .02, d + i * .06, AMB); }); },
  sfx: { thr: () => snd(() => { tone('sine', 140, 70, .14, .5); tone('triangle', 420, 300, .05, .2); }),
    roll: v => snd(() => { hiss('lowpass', 260, 180, .2, .28 * v, 0, .7); if (Math.random() < .45) tone('triangle', 520, 480, .03, .06 * v); }),
    hit: v => snd(() => { tone('sine', 120, 45, .35, .9 * v); for (let i = 0; i < 12; i++) { const d = rnd(0, .35), f = rnd(380, 900); tone('triangle', f, f * .8, .08, .24 * v, d); tone('sine', f * 2.1, null, .04, .06 * v, d); } }),
    clack: () => snd(() => { const f = rnd(420, 800); tone('triangle', f, f * .85, .07, .16, rnd(0, .04)); }),
    strike: () => snd(() => { [90, 110, 90, 130, 90, 110, 150].forEach((f, i) => { tone('sine', f * 1.4, f, .25, .5, .05 + i * .11); hiss('lowpass', 600, 200, .08, .2, .05 + i * .11); }); [523, 659, 784, 1047].forEach((f, i) => mar(f, .85 + i * .09, .9)); }),
    spare: () => snd(() => [392, 523, 659].forEach((f, i) => mar(f, i * .09, .9))),
    gutter: () => snd(() => { hiss('bandpass', 500, 260, .9, .16, 0, .9); tone('sine', 110, 60, .3, .3); }),
    bump: () => snd(() => { tone('triangle', 300, 200, .08, .3); }),
    sweep: () => snd(() => { hiss('highpass', 2200, 900, .7, .12, 0, .8); }),
    yay: () => snd(() => [523, 659, 784].forEach((f, i) => mar(f, i * .07, .8))) } };

/* ---------- 3 · Kids Farm: baby chicks to knock over, a beach ball, a red barn ---------- */
WORLDS[3] = { name: 'Farm', desc: 'Roll the beach ball down the farm path and bowl over the baby chicks. Hay bales keep it on track.', page: '#9fdcff', font: 'Fredoka',
  lane: { appr: '#c98a4b', l0: '#e9c27a', l1: '#f3d79a', deck: '#f3d79a', gut: '#5cc8ff', gutIn: '#3aa6e6', board: 'rgba(120,70,20,.12)', arrow: '#e0453a', foul: '#4a2a12', bump: 'hay', ol: '#4a2a12', water: true },
  hud: { box: '#fff8e6', ink: '#4a2a12', tot: '#e0453a', ol: '#4a2a12', mark: 'flower' }, ban: ['#ffd23f', '#4a2a12', 'outline'], conf: ['#ff5d8f', '#ffd23f', '#ffffff', '#ff8a1f', '#b46bff'], pk: 'petal',
  words: { strike: 'STRIKE!', spare: 'SPARE!', one: 'chick', many: 'chicks' },
  bg(c) { const hz = G.H * .43; c.fillStyle = grad(c, 0, hz, ['#6cc6ff', '#c9ecff']); c.fillRect(0, 0, G.W, G.H);
    const sx = G.W * .8, sy = hz * .34, sr = G.W * .09; c.save(); c.translate(sx, sy); c.rotate(G.t * .2); c.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(sr * 1.15, -sr * .14); c.lineTo(sr * 1.6, 0); c.lineTo(sr * 1.15, sr * .14); c.fill(); } c.restore();
    c.fillStyle = '#ffd23f'; c.strokeStyle = '#4a2a12'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); c.stroke(); eyes(c, sx, sy - sr * .1, sr * .32, sr * .14, { up: true, ph: 1 }); c.lineWidth = 2.5; c.beginPath(); c.arc(sx, sy + sr * .15, sr * .35, .2 * Math.PI, .8 * Math.PI); c.stroke();
    c.fillStyle = 'rgba(255,120,120,.45)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(sx + s * sr * .55, sy + sr * .2, sr * .15, sr * .09, 0, 0, TAU); c.fill(); });
    [[.15, .2, 1], [.48, .12, .75]].forEach(([x, y, k], i) => { const cx = ((x * G.W + G.t * 8 * (i + 1)) % (G.W + 160)) - 80, cy = y * G.H, r = 20 * k * G.W / 390; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.arc(cx + r, cy - r * .5, r * 1.15, 0, TAU); c.arc(cx + r * 2.1, cy, r, 0, TAU); c.fill(); });
    [['#8fd16a', .5, .16, .9], ['#6dbb4c', .22, .1, 1.2], ['#7cc95a', .82, .12, 1]].forEach(([col, x, h, w]) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * G.W, hz + 4, G.W * .45 * w, G.H * h * .55, 0, Math.PI, 0); c.fill(); }); c.fillStyle = '#8fd16a'; c.fillRect(0, hz, G.W, G.H); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + 1.4;   /* grass with mown stripes, a white picket fence, flowers and butterflies */
    [-1, 1].forEach(s => { quad(c, s < 0 ? -8 : LW + .14, s < 0 ? -LW - .14 : 8, zs, END, '#8fd16a'); for (let z = Math.floor(zs); z < END; z += 2) quad(c, s < 0 ? -8 : LW + .14, s < 0 ? -LW - .14 : 8, Math.max(zs, z), Math.min(END, z + 1), 'rgba(255,255,255,.08)'); });
    PROPS.filter(q => q.k === 'flower' && seen(q.z)).sort((a, b) => b.z - a.z).forEach(q => { const [x, y, s] = PO(q.x, 0, q.z), r = s * .045; if (r < .6) return; c.strokeStyle = '#3f8f2c'; c.lineWidth = Math.max(1, r * .3); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - r * 2.4); c.stroke();
      c.fillStyle = q.col; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + q.z; c.beginPath(); c.arc(x + Math.cos(a) * r * .7, y - r * 2.4 + Math.sin(a) * r * .7, r * .55, 0, TAU); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y - r * 2.4, r * .45, 0, TAU); c.fill(); });
    [-1, 1].forEach(s => { const x = s * (LW + .62); for (let z = Math.ceil(Math.max(zs, -2) / .7) * .7; z < LZ + .9; z += .7) { if (!seen(z)) continue; const a = PO(x, 0, z), b = PO(x, .42, z), w = a[2] * .05;
        c.fillStyle = '#fff'; c.strokeStyle = '#4a2a12'; c.lineWidth = Math.max(1, a[2] * .008); c.beginPath(); c.moveTo(a[0] - w / 2, a[1]); c.lineTo(b[0] - w / 2, b[1] + w * .5); c.lineTo(b[0], b[1]); c.lineTo(b[0] + w / 2, b[1] + w * .5); c.lineTo(a[0] + w / 2, a[1]); c.closePath(); c.fill(); c.stroke(); }
      [.14, .32].forEach(y => { const z0 = Math.max(zs + .2, -2); poly(c, [[x, y, z0], [x, y, LZ + .9], [x, y + .05, LZ + .9], [x, y + .05, z0]], '#fff', '#4a2a12', 1); }); });
    for (let i = 0; i < 3; i++) { const z = 3 + i * 4 + Math.sin(G.t * .3 + i) * 1.5, x = (i % 2 ? 1 : -1) * (1.3 + Math.sin(G.t * .7 + i) * .4), y = .7 + Math.sin(G.t * 1.3 + i * 2) * .25; if (!seen(z)) continue; const [px, py, s] = PO(x, y, z), w = s * .09, fl = Math.abs(Math.sin(G.t * 12 + i));
      c.fillStyle = ['#ff5d8f', '#b46bff', '#ff8a1f'][i]; [-1, 1].forEach(d => { c.beginPath(); c.ellipse(px + d * w * .5 * fl, py, w * .5 * fl + 1, w * .6, 0, 0, TAU); c.fill(); }); c.fillStyle = '#4a2a12'; c.fillRect(px - 1, py - w * .5, 2, w); } },
  back(c, x0, x1, top, bot) {   /* a red barn; the pins stand in front of its open doors */
    const z = LZ + 1.25, wl = PO(-1.25, 0, z), wr = PO(1.25, 0, z), ro = PO(0, 1.75, z), eav = PO(1.25, 1.1, z), s = wl[2], ol = '#4a2a12', lw = Math.max(2, s * .02);
    c.fillStyle = '#e0453a'; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.moveTo(wl[0], wl[1]); c.lineTo(wl[0], eav[1]); c.lineTo(ro[0], ro[1]); c.lineTo(wr[0], eav[1]); c.lineTo(wr[0], wr[1]); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7a2a22'; c.beginPath(); c.moveTo(wl[0] - s * .12, eav[1] + s * .05); c.lineTo(ro[0], ro[1] - s * .1); c.lineTo(wr[0] + s * .12, eav[1] + s * .05); c.lineTo(wr[0] + s * .12, eav[1] + s * .14); c.lineTo(ro[0], ro[1] + s * .02); c.lineTo(wl[0] - s * .12, eav[1] + s * .14); c.closePath(); c.fill(); c.stroke();
    const lf = PO(0, 1.3, z); c.fillStyle = '#fff'; c.fillRect(lf[0] - s * .17, lf[1] - s * .14, s * .34, s * .28); c.fillStyle = '#4a2a12'; c.fillRect(lf[0] - s * .13, lf[1] - s * .1, s * .26, s * .2); c.fillStyle = '#ffd23f'; c.fillRect(lf[0] - s * .13, lf[1] + s * .02, s * .26, s * .08);
    const d0 = PO(-.82, 0, z), d1 = PO(.82, .62, z); c.fillStyle = '#3a1d0c'; c.fillRect(d0[0], d1[1], d1[0] - d0[0], d0[1] - d1[1]); c.strokeStyle = '#fff'; c.lineWidth = lw * 1.6; c.strokeRect(d0[0], d1[1], d1[0] - d0[0], d0[1] - d1[1]);
    [-1, 1].forEach(sd => { const dx = PO(sd * 1.15, 0, z)[0], dx2 = PO(sd * .86, 0, z)[0], y0 = d1[1], y1 = d0[1], a = Math.min(dx, dx2), w = Math.abs(dx - dx2); c.fillStyle = '#e0453a'; c.fillRect(a, y0, w, y1 - y0); c.strokeStyle = '#fff'; c.lineWidth = lw; c.strokeRect(a, y0, w, y1 - y0); c.beginPath(); c.moveTo(a, y0); c.lineTo(a + w, y1); c.moveTo(a + w, y0); c.lineTo(a, y1); c.stroke(); });
    const dk = doorK(); if (dk < 1) { const half = (d1[0] - d0[0]) / 2, wd = half * (1 - dk); [[d0[0], 1], [d1[0], -1]].forEach(([ex, sd]) => { const a = sd > 0 ? ex : ex - wd, y0 = d1[1], y1 = d0[1]; c.fillStyle = '#e0453a'; c.fillRect(a, y0, wd, y1 - y0); c.strokeStyle = '#fff'; c.lineWidth = lw * 1.2; c.strokeRect(a, y0, wd, y1 - y0); c.beginPath(); c.moveTo(a, y0); c.lineTo(a + wd, y1); c.moveTo(a + wd, y0); c.lineTo(a, y1); c.stroke(); }); } },
  noBack: true, backW: 1.25, pit: '#3a1d0c',
  pin(c, W, H, p) {   /* a fluffy baby chick, about pin size */
    W *= 1.7; const ol = '#4a2a12', lw = Math.max(1.2, W * .1), flap = p.up ? (p.wob ? Math.sin(G.t * 40) * .6 : Math.sin(G.t * 6 + p.ph) * .15) : Math.sin(G.t * 30) * .8;
    c.fillStyle = '#ff9f1c'; c.strokeStyle = ol; c.lineWidth = lw; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * W * .3, -H * .02, W * .22, H * .035, 0, 0, TAU); c.fill(); c.stroke(); });
    c.fillStyle = '#ffd93b'; c.beginPath(); c.ellipse(0, -H * .3, W * .78, H * .3, 0, 0, TAU); c.fill(); c.stroke();
    [-1, 1].forEach(s => { c.save(); c.translate(s * W * .66, -H * .34); c.rotate(s * (.4 + flap)); c.fillStyle = '#ffc800'; c.beginPath(); c.ellipse(s * W * .12, 0, W * .22, H * .12, s * .5, 0, TAU); c.fill(); c.stroke(); c.restore(); });
    c.fillStyle = '#ffd93b'; c.beginPath(); c.arc(0, -H * .72, W * .58, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-W * .08, -H * 1.0); c.quadraticCurveTo(-W * .2, -H * 1.12, -W * .02, -H * 1.1); c.moveTo(W * .02, -H * 1.0); c.quadraticCurveTo(W * .14, -H * 1.14, W * .2, -H * 1.04); c.stroke();
    eyes(c, 0, -H * .76, W * .22, W * .13, p); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(-W * .12, -H * .66); c.lineTo(W * .12, -H * .66); c.lineTo(0, -H * .58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,110,110,.5)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * W * .36, -H * .64, W * .1, W * .06, 0, 0, TAU); c.fill(); }); },
  outline: false,
  ball(c, x, y, r, ro) { const cols = ['#ff3d5a', '#fff', '#3a8cff', '#fff', '#ffd23f', '#fff'];   /* a beach ball */
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, ro + i * TAU / 6, ro + (i + 1) * TAU / 6); c.closePath(); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .2, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(x + r * .3, y + r * .3, r * .9, 0, TAU); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.beginPath(); c.arc(x + r * .5, y + r * .5, r * .95, 0, TAU); c.fill(); c.restore();
    shine(c, x, y, r); c.strokeStyle = '#4a2a12'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); },
  trail: 'lines', ambV: .55, amb() { loopNoise('bandpass', 500, .4, .025); },
  tick(dt) { ambT -= dt; if (ambT <= 0) { ambT = rnd(.6, 2.2); snd(() => { const n = 2 + (Math.random() * 3 | 0), f = rnd(2200, 3600); for (let i = 0; i < n; i++) tone('sine', f, f * rnd(1.1, 1.3), .07, .025, i * .11, AMB); }); } },
  sfx: { thr: () => snd(() => { tone('sine', 220, 520, .2, .35); tone('sine', 110, 60, .15, .35); }),
    roll: v => snd(() => hiss('lowpass', 420, 260, .18, .2 * v, 0, .7)),
    hit: v => snd(() => { tone('sine', 140, 60, .25, .6 * v); hiss('lowpass', 900, 300, .2, .4 * v); for (let i = 0; i < 9; i++) chirp(rnd(0, .45), 1.2); }),
    fall: () => snd(() => chirp(rnd(0, .1), .9)),
    clack: () => snd(() => chirp(0, .7)),
    strike: () => snd(() => { [0, 2, 4, 5, 7, 9, 11, 12].forEach((k, i) => mar(392 * Math.pow(2, k / 12), .1 + i * .06, 1)); for (let i = 0; i < 8; i++) chirp(.5 + i * .08, 1); hiss('bandpass', 1200, 1600, 1.2, .2, .3, .5); }),
    spare: () => snd(() => { [4, 6, 8].forEach((k, i) => mar(PENT[k] * 2, i * .09, 1)); chirp(.3, 1); }),
    gutter: () => snd(() => tone('sine', 900, 300, .6, .2)),
    bump: () => snd(() => { hiss('lowpass', 800, 200, .15, .35); tone('sine', 200, 140, .12, .3); }),
    sweep: () => snd(() => { hiss('bandpass', 900, 400, .5, .12, 0, 1.5); }),
    yay: () => snd(() => { [5, 7, 8].forEach((k, i) => mar(PENT[k] * 2, i * .07, .9)); chirp(.25, 1); }) } };

/* ---------- 4 · Kids Space: a glowing track between the planets, little green aliens, a planet for a ball ---------- */
WORLDS[4] = { name: 'Space', desc: 'Roll a little planet along the space track and bowl over the friendly green aliens.', page: '#1b1240', font: 'Fredoka',
  lane: { appr: '#3b2e8a', l0: '#6a54e0', l1: '#8d7bff', deck: '#a99cff', gut: '#2a1f66', gutIn: '#1b1240', board: 'rgba(255,255,255,.1)', arrow: '#7be05a', foul: '#7be05a', bump: 'tube', ol: '#b9a8ff', chev: true },
  hud: { box: '#2a1f66', ink: '#fff', tot: '#7be05a', ol: '#b9a8ff', mark: 'planet' }, ban: ['#7be05a', '#1b1240', 'outline'], conf: ['#7be05a', '#ffd23f', '#ff8ad1', '#3ef3ff', '#ffffff'], pk: 'star',
  words: { strike: 'STRIKE!', spare: 'SPARE!', one: 'alien', many: 'aliens' },
  bg(c) { const hz = G.H * .43; c.fillStyle = grad(c, 0, G.H, ['#120b33', '#2a1f66', '#3b2e8a']); c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (i * 97.3 % 1) * G.W, y = (i * 61.7 % 1) * G.H * .9; c.globalAlpha = .4 + .6 * Math.abs(Math.sin(G.t * 1.5 + i)); c.save(); c.translate(x, y); star(c, i % 6 ? 1.6 : 3.4, 4, .35); c.fill(); c.restore(); } c.globalAlpha = 1;
    const p1 = [G.W * .18, hz * .45, G.W * .12]; c.fillStyle = '#ff8ad1'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(p1[0], p1[1], p1[2], 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(p1[0] - p1[2] * .3, p1[1] - p1[2] * .25, p1[2] * .25, 0, TAU); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.beginPath(); c.ellipse(p1[0], p1[1], p1[2] * 1.7, p1[2] * .4, -.25, 0, TAU); c.stroke();
    const p2 = [G.W * .82, hz * .3, G.W * .07]; c.fillStyle = '#e8e4ff'; c.beginPath(); c.arc(p2[0], p2[1], p2[2], 0, TAU); c.fill(); c.fillStyle = 'rgba(120,100,200,.4)'; [[-.3, -.2, .25], [.3, .2, .2], [0, .4, .14]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(p2[0] + dx * p2[2], p2[1] + dy * p2[2], r * p2[2], 0, TAU); c.fill(); });
    const rt = (G.t * .12) % 1.4, rx = -60 + rt * (G.W + 120), ry = hz * (.8 - rt * .4); c.save(); c.translate(rx, ry); c.rotate(-.5 + Math.PI / 2); c.fillStyle = '#fff'; c.strokeStyle = '#1b1240'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 7, 16, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(-7, 6); c.lineTo(-12, 16); c.lineTo(-4, 12); c.moveTo(7, 6); c.lineTo(12, 16); c.lineTo(4, 12); c.fill();
    c.fillStyle = '#3ef3ff'; c.beginPath(); c.arc(0, -3, 3.5, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-4, 16); c.lineTo(0, 26 + Math.sin(G.t * 30) * 4); c.lineTo(4, 16); c.fill(); c.restore(); },
  env(c) { const zs = Math.max(-4, st.camZ + .3);   /* the track floats in space: a glowing underside, guide lights, drifting rocks */
    [-1, 1].forEach(s => { const x = s * (LW + .14); poly(c, [[x, 0, Math.max(zs, -2)], [x, 0, LZ + 1], [x * 1.05, -.25, LZ + 1], [x * 1.05, -.25, Math.max(zs, -2)]], '#1b1240', '#b9a8ff', 1.5); });
    PROPS.filter(q => q.k === 'rock' && seen(q.z)).sort((a, b) => b.z - a.z).forEach(q => { const [x, y, s] = PO(q.x, q.y + Math.sin(G.t + q.z) * .08, q.z), r = s * q.r; if (r < 1) return; c.fillStyle = '#6b5fb0'; c.strokeStyle = '#b9a8ff'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + q.z, k = .75 + .25 * Math.sin(i * 2.3 + q.z); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + r * .2, y, r * .25, 0, TAU); c.fill(); });
    [-1, 1].forEach(s => { for (let z = 0; z < LZ + 1; z += .8) { if (!seen(z)) continue; const q = PO(s * (LW + .16), .02, z), on = ((G.t * 6 - z) % 4 + 4) % 4 < 1; c.fillStyle = on ? '#7be05a' : 'rgba(185,168,255,.5)'; c.beginPath(); c.arc(q[0], q[1], Math.max(1.5, q[2] * .022), 0, TAU); c.fill(); } }); },
  back(c) { const z = LZ + 1.3, b0 = PO(0, 0, z), s = b0[2], cx = b0[0], cy = b0[1], R = s * 1.35;   /* a space station dome; the pins stand in front of its open hatch */
    c.fillStyle = '#c9d2ff'; c.strokeStyle = '#1b1240'; c.lineWidth = Math.max(2, s * .025); c.beginPath(); c.ellipse(cx, cy, R, R * .9, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(cx - R * .35, cy - R * .55, R * .25, R * .12, -.4, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 1) * Math.PI / 6, wx = cx + Math.cos(a) * R * .72, wy = cy + Math.sin(a) * R * .65; c.fillStyle = (Math.floor(G.t * 2) + i) % 3 ? '#ffd23f' : '#7be05a'; c.beginPath(); c.arc(wx, wy, s * .06, 0, TAU); c.fill(); c.stroke(); }
    const an = PO(0, 1.6, z); c.beginPath(); c.moveTo(cx, cy - R * .9); c.lineTo(an[0], an[1]); c.stroke(); c.fillStyle = Math.sin(G.t * 5) > 0 ? '#ff3d5a' : '#7a2033'; c.beginPath(); c.arc(an[0], an[1], s * .05, 0, TAU); c.fill(); c.stroke();
    const h0 = PO(-.78, 0, z), h1 = PO(.78, .6, z); c.fillStyle = '#120b33'; rr(c, h0[0], h1[1], h1[0] - h0[0], h0[1] - h1[1] + 2, s * .12); c.fill(); c.strokeStyle = '#7be05a'; c.lineWidth = Math.max(2, s * .02); c.stroke();
    const dk = doorK(); if (dk < 1) { const hh = (h0[1] - h1[1]) * (1 - dk); c.save(); rr(c, h0[0], h1[1], h1[0] - h0[0], h0[1] - h1[1] + 2, s * .12); c.clip(); c.fillStyle = '#8b93c9'; c.fillRect(h0[0], h1[1], h1[0] - h0[0], hh); c.fillStyle = '#ffd23f'; for (let i = 0; i < 6; i++) c.fillRect(h0[0] + (h1[0] - h0[0]) * (i / 6 + .03), h1[1] + hh - 6, (h1[0] - h0[0]) * .08, 4); c.restore(); } },
  noBack: true, backW: 1.35, pit: '#120b33',
  pin(c, W, H, p) {   /* a little green alien with wobbly antennae */
    W *= 1.45; const ol = '#1b1240', lw = Math.max(1.2, W * .1), wob = p.up ? Math.sin(G.t * 5 + p.ph) * .15 + (p.wob ? Math.sin(G.t * 40) * .5 : 0) : Math.sin(G.t * 25) * .9;
    c.strokeStyle = ol; c.lineWidth = lw; [-1, 1].forEach(s => { const tx = s * W * .45 + Math.sin(wob + s) * W * .25, ty = -H * 1.16; c.beginPath(); c.moveTo(s * W * .2, -H * .92); c.quadraticCurveTo(s * W * .5, -H * 1.02, tx, ty); c.stroke(); c.fillStyle = '#ff8ad1'; c.beginPath(); c.arc(tx, ty, W * .14, 0, TAU); c.fill(); c.stroke(); });
    pinPath(c, W, H); c.fillStyle = '#7be05a'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(0,80,0,.15)'; c.fillRect(W * .2, -H, W, H); c.fillStyle = '#b46bff'; c.fillRect(-W * 1.2, -H * .33, W * 2.4, H * .07); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -H * .295, W * .1, 0, TAU); c.fill(); c.restore();
    pinPath(c, W, H); c.strokeStyle = ol; c.lineWidth = lw; c.stroke();
    if (p.up) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -H * .8, W * .3, W * .34, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = ol; c.beginPath(); c.arc((st && st.ph === 'roll' && p.look != null ? p.look : Math.sin(G.t + p.ph)) * W * .08, -H * .79 + (p.brace || 0) * W * .06, W * .15 * (1 + (p.brace || 0) * .3), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(W * .05, -H * .82, W * .05, 0, TAU); c.fill(); }
    else eyes(c, 0, -H * .8, W * .14, W * .1, p);
    c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); if (p.up) c.arc(0, -H * .62, W * .14, .15 * Math.PI, .85 * Math.PI); else c.ellipse(0, -H * .6, W * .08, W * .1, 0, 0, TAU); c.stroke(); },
  outline: false,
  ball(c, x, y, r, ro) { c.fillStyle = '#3a8cff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.save(); c.clip();   /* a little blue-and-green planet with a ring */
    c.fillStyle = '#5be07a'; [[-.4, -.2, .45], [.5, .3, .35], [.1, .6, .25]].forEach(([dx, dy, k]) => { const ox = ((dx + ro * .35) % 2.4 + 2.4) % 2.4 - 1.2; c.beginPath(); c.ellipse(x + ox * r, y + dy * r, k * r, k * r * .7, .3, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(0,0,30,.2)'; c.beginPath(); c.arc(x + r * .5, y + r * .5, r, 0, TAU); c.fill(); c.restore(); shine(c, x, y, r); c.strokeStyle = '#1b1240'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    c.strokeStyle = '#ffd23f'; c.lineWidth = Math.max(2, r * .16); c.beginPath(); c.ellipse(x, y, r * 1.55, r * .38, -.25, -.15 * Math.PI, 1.1 * Math.PI, true); c.stroke(); },
  trail: 'stars', ambV: .5, amb() { pad([130.8, 196, 261.6], 700, .03, 'triangle'); },
  tick(dt) { ambT -= dt; if (ambT <= 0) { ambT = rnd(1.2, 2.6); snd(() => { const f = rnd(700, 1400); tone('square', f, f * 1.5, .12, .015, 0, AMB); tone('square', f * 1.5, f, .12, .015, .14, AMB); }); } },
  sfx: { thr: () => snd(() => { tone('sine', 300, 1200, .25, .25); tone('square', 600, 2400, .2, .04); }),
    roll: v => snd(() => tone('sine', 90 + v * 40, 80 + v * 40, .2, .15 * v)),
    hit: v => snd(() => { tone('sine', 220, 60, .35, .6 * v); for (let i = 0; i < 9; i++) { const d = rnd(0, .4), f = rnd(500, 1200); tone('square', f, f * .4, .18, .04 * v, d); } }),
    fall: () => snd(() => { const f = rnd(600, 900); tone('sine', f, f * .45, .25, .12, rnd(0, .1)); }),
    clack: () => snd(() => tone('sine', rnd(1000, 1600), rnd(400, 600), .08, .06)),
    strike: () => snd(() => { hiss('bandpass', 300, 3000, 1.1, .3, 0, 1.2); [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => { tone('triangle', f, f, .35, .12, .2 + i * .07); tone('square', f * 2, f * 2, .05, .02, .2 + i * .07); }); }),
    spare: () => snd(() => [659.3, 784, 1046.5].forEach((f, i) => tone('triangle', f, f, .3, .12, i * .08))),
    gutter: () => snd(() => tone('sine', 700, 120, .7, .2)),
    bump: () => snd(() => { tone('sine', 300, 700, .12, .2); tone('square', 600, 900, .06, .03); }),
    sweep: () => snd(() => hiss('bandpass', 2000, 300, .6, .1, 0, 3)),
    yay: () => snd(() => [784, 1046.5, 1318.5].forEach((f, i) => tone('triangle', f, f, .25, .1, i * .06))) } };

/* ---------- 5 · Kids Penguins: an ice lane, penguins to knock over, a snowball, an igloo ---------- */
WORLDS[5] = { name: 'Penguins', desc: 'Slide a snowball down the ice and bowl over the penguins. They slide away on their tummies.', page: '#cdeeff', font: 'Fredoka',
  lane: { appr: '#e8f6ff', l0: '#bfe9ff', l1: '#dff4ff', deck: '#e8f8ff', gut: '#2f7fd6', gutIn: '#1f6fd1', board: 'rgba(255,255,255,.5)', arrow: '#ff8c2a', foul: '#16324f', bump: 'snow', ol: '#16324f', ice: true },
  hud: { box: '#f4fbff', ink: '#16324f', tot: '#ff8c2a', ol: '#16324f', mark: 'fish' }, ban: ['#fff', '#1f6fd1', 'outline'], conf: ['#ffffff', '#bfe9ff', '#ff8c2a', '#7fc4ff'], pk: 'snow',
  words: { strike: 'STRIKE!', spare: 'SPARE!', one: 'penguin', many: 'penguins' },
  bg(c) { const hz = G.H * .43; c.fillStyle = grad(c, 0, hz, ['#8fd3ff', '#d9f1ff', '#ffe2ef']); c.fillRect(0, 0, G.W, G.H);
    [[.2, .2, .5], [.62, .26, .4], [.9, .18, .45]].forEach(([x, h, w]) => { const bx = x * G.W, by = hz - h * G.H, bw = w * G.W; c.fillStyle = '#9cc3e6'; c.beginPath(); c.moveTo(bx - bw / 2, hz); c.lineTo(bx, by); c.lineTo(bx + bw / 2, hz); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx - bw * .16, by + h * G.H * .32); c.lineTo(bx, by); c.lineTo(bx + bw * .16, by + h * G.H * .32); c.lineTo(bx + bw * .06, by + h * G.H * .26); c.lineTo(bx, by + h * G.H * .34); c.lineTo(bx - bw * .07, by + h * G.H * .27); c.fill(); });
    c.fillStyle = '#f4fbff'; c.fillRect(0, hz, G.W, G.H); },
  env(c) { const zs = Math.max(-4, st.camZ + .3), END = LZ + 1.4;   /* snow fields, snowbanks along the lane, snowy pine trees */
    [-1, 1].forEach(s => { quad(c, s < 0 ? -8 : LW + .14, s < 0 ? -LW - .14 : 8, zs, END, '#f4fbff'); });
    PROPS.filter(q => (q.k === 'tree' || q.k === 'bank') && seen(q.z)).sort((a, b) => b.z - a.z).forEach(q => { const [x, y, s] = PO(q.x, 0, q.z);
      if (q.k === 'bank') { const w = s * q.w, h = s * q.h; c.fillStyle = '#fff'; c.strokeStyle = '#9cc3e6'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, w, h, 0, Math.PI, 0); c.fill(); c.stroke(); c.fillStyle = 'rgba(156,195,230,.35)'; c.beginPath(); c.ellipse(x + w * .3, y, w * .6, h * .5, 0, Math.PI, 0); c.fill(); return; }
      const h = s * q.h, w = h * .42; if (h < 3) return; c.fillStyle = '#7a4a2a'; c.fillRect(x - w * .08, y - h * .15, w * .16, h * .15);
      for (let i = 0; i < 3; i++) { const yb = y - h * (.12 + i * .25), wb = w * (1 - i * .25); c.fillStyle = '#2f8f5a'; c.beginPath(); c.moveTo(x - wb, yb); c.lineTo(x, yb - h * .42); c.lineTo(x + wb, yb); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - wb * .55, yb - h * .2); c.lineTo(x, yb - h * .42); c.lineTo(x + wb * .55, yb - h * .2); c.quadraticCurveTo(x, yb - h * .14, x - wb * .55, yb - h * .2); c.fill(); } }); },
  fg(c) { c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const x = ((i * 97.3 % 1) * G.W + Math.sin(G.t * .8 + i) * 18 + G.W) % G.W, y = ((i * 61.7 % 1) * G.H + G.t * (30 + (i % 5) * 12)) % G.H, r = 1.5 + (i % 4); c.globalAlpha = .85; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.globalAlpha = 1; },
  back(c) { const z = LZ + 1.3, b0 = PO(0, 0, z), s = b0[2], cx = b0[0], cy = b0[1], R = s * 1.3, ol = '#16324f';   /* an igloo; the pins come out of its doorway */
    c.fillStyle = '#fff'; c.strokeStyle = ol; c.lineWidth = Math.max(2, s * .022); c.beginPath(); c.ellipse(cx, cy, R, R * .95, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(cx, cy, R, R * .95, 0, Math.PI, 0); c.clip(); c.strokeStyle = '#a9cde9'; c.lineWidth = Math.max(1, s * .012); for (let i = 1; i < 5; i++) { const y = cy - R * .95 * i / 5; c.beginPath(); c.moveTo(cx - R, y); c.lineTo(cx + R, y); c.stroke(); for (let k = -4; k <= 4; k++) { const x = cx + (k + (i % 2) * .5) * R * .26; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + R * .19); c.stroke(); } } c.restore();
    const d0 = PO(-.75, 0, z - .05), d1 = PO(.75, .62, z - .05); c.fillStyle = '#16324f'; c.beginPath(); c.moveTo(d0[0], d0[1]); c.lineTo(d0[0], d1[1] + (d0[1] - d1[1]) * .35); c.quadraticCurveTo(d0[0], d1[1], cx, d1[1]); c.quadraticCurveTo(d1[0], d1[1], d1[0], d1[1] + (d0[1] - d1[1]) * .35); c.lineTo(d1[0], d0[1]); c.closePath(); c.fill(); c.strokeStyle = '#a9cde9'; c.lineWidth = Math.max(3, s * .05); c.stroke();
    if (st && st.intro > 0) { c.fillStyle = `rgba(255,214,120,${.75 * st.intro / INTRO})`; c.fill(); } },
  noBack: true, backW: 1.3, pit: '#16324f',
  pin(c, W, H, p) {   /* a penguin standing about pin size */
    W *= 1.5; const ol = '#16324f', lw = Math.max(1.2, W * .1), flap = p.up ? (p.wob ? Math.sin(G.t * 40) * .6 : Math.sin(G.t * 4 + p.ph) * .12) : .9;
    c.fillStyle = '#ff8c2a'; c.strokeStyle = ol; c.lineWidth = lw; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * W * .28, -H * .01, W * .24, H * .035, 0, 0, TAU); c.fill(); c.stroke(); });
    [-1, 1].forEach(s => { c.save(); c.translate(s * W * .72, -H * .5); c.rotate(s * (.25 + flap)); c.fillStyle = '#1d2740'; c.beginPath(); c.ellipse(0, H * .12, W * .16, H * .2, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); });
    pinPath(c, W * 1.02, H); c.fillStyle = '#1d2740'; c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -H * .32, W * .62, H * .28, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-W * .16, -H * .8, W * .2, H * .1, 0, 0, TAU); c.ellipse(W * .16, -H * .8, W * .2, H * .1, 0, 0, TAU); c.fill();
    eyes(c, 0, -H * .8, W * .17, W * .1, p); c.fillStyle = '#ff8c2a'; c.beginPath(); c.moveTo(-W * .1, -H * .7); c.lineTo(W * .1, -H * .7); c.lineTo(0, -H * .63); c.closePath(); c.fill(); c.strokeStyle = ol; c.lineWidth = lw * .7; c.stroke();
    c.fillStyle = 'rgba(255,120,150,.5)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * W * .3, -H * .7, W * .08, W * .05, 0, 0, TAU); c.fill(); }); },
  outline: false, fallFlat: true,
  ball(c, x, y, r, ro) { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.7, '#eef8ff'); g.addColorStop(1, '#a9cde9'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();   /* a snowball */
    c.fillStyle = 'rgba(150,190,225,.5)'; for (let i = 0; i < 7; i++) { const a = ro + i * 2.1, k = (i * .37) % 1; c.beginPath(); c.arc(x + Math.cos(a) * r * k * .8, y + Math.sin(a * 1.3) * r * k * .8, r * .07, 0, TAU); c.fill(); }
    c.strokeStyle = '#16324f'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.save(); c.translate(x + r * .5, y - r * .55); c.rotate(G.t * 2); c.fillStyle = '#fff'; star(c, r * .22, 4, .3); c.fill(); c.restore(); },
  trail: 'snow', ambV: .5, amb() { const f = loopNoise('bandpass', 600, .6, .05); },
  tick(dt) { ambT -= dt; if (ambT <= 0) { ambT = rnd(1.5, 3); snd(() => { const f = PENT[5 + (Math.random() * 4 | 0)] * 2; bell(f, 0, .35, AMB); }); } },
  sfx: { thr: () => snd(() => { hiss('highpass', 2000, 5000, .35, .25, 0, .7); tone('sine', 200, 100, .12, .3); }),
    roll: v => snd(() => hiss('highpass', 3000, 2500, .2, .12 * v, 0, .5)),
    hit: v => snd(() => { hiss('lowpass', 2500, 300, .35, .6 * v); tone('sine', 160, 70, .25, .5 * v); for (let i = 0; i < 7; i++) { const d = rnd(0, .4), f = rnd(900, 1300); tone('sine', f, f * 1.5, .08, .1 * v, d); } }),
    fall: () => snd(() => { const f = rnd(800, 1100); tone('sine', f, f * 1.6, .07, .1, rnd(0, .1)); hiss('highpass', 3000, null, .3, .08, .1, .5); }),
    clack: () => snd(() => tone('sine', rnd(900, 1300), rnd(1400, 1800), .06, .07)),
    strike: () => snd(() => { [0, 2, 4, 7, 9, 12, 14, 16].forEach((k, i) => bell(523.3 * Math.pow(2, k / 12), .1 + i * .07, 1)); for (let i = 0; i < 16; i++) hiss('bandpass', rnd(5000, 8000), null, .08, .12, .2 + i * .05, 6); }),
    spare: () => snd(() => [659.3, 784, 1046.5].forEach((f, i) => bell(f, i * .09, 1))),
    gutter: () => snd(() => { hiss('lowpass', 800, 200, .5, .3); tone('sine', 300, 150, .3, .2, .1); }),
    bump: () => snd(() => { hiss('lowpass', 1200, 300, .2, .4); tone('sine', 180, 120, .1, .2); }),
    sweep: () => snd(() => hiss('highpass', 1500, 4000, .7, .12, 0, .5)),
    yay: () => snd(() => [784, 1046.5, 1318.5].forEach((f, i) => bell(f, i * .07, .8))) } };

/* ================= Kids: hanging score signs, scenery, ball returns ================= */
function miniHead(c, x, y, r, on) {   /* the little characters on the score sign: one per pin, faded once knocked over */
  const k = G.look; c.globalAlpha = on ? 1 : .25; c.lineWidth = 1.5;
  if (k === 0) { c.fillStyle = '#ffd93b'; c.strokeStyle = '#4a2a12'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(x - r * .3, y + r * .15); c.lineTo(x + r * .3, y + r * .15); c.lineTo(x, y + r * .55); c.fill(); }
  else if (k === 1) { c.fillStyle = '#7be05a'; c.strokeStyle = '#1b1240'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - r * .1, r * .45, 0, TAU); c.fill(); }
  else { c.fillStyle = '#1d2740'; c.strokeStyle = '#16324f'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y + r * .15, r * .65, r * .55, 0, 0, TAU); c.fill(); c.fillStyle = '#ff8c2a'; c.beginPath(); c.arc(x, y + r * .25, r * .2, 0, TAU); c.fill(); }
  if (on) { c.fillStyle = INK; [-1, 1].forEach(s2 => { c.beginPath(); c.arc(x + s2 * r * .3, y - (k === 1 ? .1 : .15) * r, r * .13, 0, TAU); c.fill(); }); } c.globalAlpha = 1; }
function kidsSign(c) { const w = WD(), H = w.hud, k = G.look, x0 = 12, sw = G.W - 24, y0 = G.hudY + 2, sh = 92, tot = st.rolls.reduce((a, b) => a + b, 0);
  if (k === 0) { c.fillStyle = '#7a4a2a'; c.strokeStyle = '#4a2a12'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, y0 - 22); c.quadraticCurveTo(G.W / 2, y0 - 6, G.W + 10, y0 - 30); c.lineTo(G.W + 10, y0 - 16); c.quadraticCurveTo(G.W / 2, y0 + 8, -10, y0 - 8); c.closePath(); c.fill(); c.stroke();   /* a tree branch with leaves, and a wooden sign on ropes */
    [[.05, -20], [.3, -12], [.62, -14], [.9, -22]].forEach(([fx, dy], i) => { const lx = G.W * fx, ly = y0 + dy; c.fillStyle = i % 2 ? '#5fb544' : '#6dc24c'; [[0, 0, 13], [12, -5, 11], [-11, -4, 10], [4, 8, 9]].forEach(([a, b, r]) => { c.beginPath(); c.arc(lx + a, ly + b, r, 0, TAU); c.fill(); c.stroke(); }); });
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; [.2, .8].forEach(fx => { c.beginPath(); c.moveTo(x0 + sw * fx, y0 - 12); c.lineTo(x0 + sw * fx, y0 + 6); c.stroke(); });
    ['#d39a5a', '#c98a4b', '#d39a5a'].forEach((col, i) => { c.fillStyle = col; rr(c, x0, y0 + i * sh / 3, sw, sh / 3 + 1, i === 0 ? 10 : 4); c.fill(); }); c.strokeStyle = '#4a2a12'; c.lineWidth = 3; rr(c, x0, y0, sw, sh, 10); c.stroke(); c.lineWidth = 1.5; [1, 2].forEach(i => { c.beginPath(); c.moveTo(x0 + 4, y0 + i * sh / 3); c.lineTo(x0 + sw - 4, y0 + i * sh / 3); c.stroke(); });
    c.fillStyle = '#4a2a12'; [[8, 8], [sw - 8, 8], [8, sh - 8], [sw - 8, sh - 8]].forEach(([a, b]) => { c.beginPath(); c.arc(x0 + a, y0 + b, 2.2, 0, TAU); c.fill(); }); }
  else if (k === 1) { c.fillStyle = '#8b93c9'; c.strokeStyle = '#1b1240'; c.lineWidth = 2.5; c.fillRect(-4, y0 - 26, G.W + 8, 12); c.strokeRect(-4, y0 - 26, G.W + 8, 12); c.fillStyle = '#ffd23f'; for (let i = 0; i < 14; i++) c.fillRect(i * G.W / 13, y0 - 23, 4, 6);   /* a space-station girder with a hologram screen */
    [.2, .8].forEach(fx => { c.fillStyle = '#5c6399'; c.fillRect(x0 + sw * fx - 3, y0 - 14, 6, 16); });
    c.save(); c.shadowColor = '#3ef3ff'; c.shadowBlur = 14; c.fillStyle = 'rgba(42,31,102,.92)'; rr(c, x0, y0, sw, sh, 14); c.fill(); c.restore(); c.strokeStyle = '#3ef3ff'; c.lineWidth = 2; rr(c, x0, y0, sw, sh, 14); c.stroke();
    c.strokeStyle = '#7be05a'; c.lineWidth = 3; [[x0 + 6, y0 + 6, 1, 1], [x0 + sw - 6, y0 + 6, -1, 1], [x0 + 6, y0 + sh - 6, 1, -1], [x0 + sw - 6, y0 + sh - 6, -1, -1]].forEach(([a, b, dx, dy]) => { c.beginPath(); c.moveTo(a, b + dy * 12); c.lineTo(a, b); c.lineTo(a + dx * 12, b); c.stroke(); });
    c.fillStyle = 'rgba(62,243,255,.07)'; for (let yy = y0 + 2; yy < y0 + sh; yy += 3) c.fillRect(x0 + 2, yy, sw - 4, 1); }
  else { c.fillStyle = '#fff'; c.strokeStyle = '#9cc3e6'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, y0 - 30); c.lineTo(G.W + 4, y0 - 30); c.lineTo(G.W + 4, y0 - 14); for (let i = 12; i >= 0; i--) { const x = i * G.W / 12; c.quadraticCurveTo(x + G.W / 24, y0 - 6, x, y0 - 14); } c.closePath(); c.fill(); c.stroke();   /* a snowy ledge, and a sign carved from ice */
    c.fillStyle = grad(c, y0, y0 + sh, ['#e8f7ff', '#bfe4fb']); rr(c, x0, y0, sw, sh, 12); c.fill(); c.strokeStyle = '#16324f'; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(x0 + 10, y0 + 6); c.lineTo(x0 + sw * .4, y0 + 6); c.lineTo(x0 + sw * .3, y0 + 16); c.lineTo(x0 + 10, y0 + 16); c.fill();
    c.fillStyle = '#dff3ff'; c.strokeStyle = '#16324f'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const ix = x0 + 20 + i * (sw - 40) / 8, ln = 8 + ((i * 7) % 5) * 3; c.beginPath(); c.moveTo(ix - 4, y0 + sh - 1); c.lineTo(ix, y0 + sh + ln); c.lineTo(ix + 4, y0 + sh - 1); c.fill(); c.stroke(); } }
  for (let i = 0; i < 5; i++) { const cx = x0 + 32 + i * 38, cy = y0 + 30, m = st.marks[i], pp = st.pop[i] || 0; c.save(); c.translate(cx, cy); c.scale(1 + pp * .6, 1 + pp * .6); c.globalAlpha = i <= st.frame || m ? 1 : .35; mark(c, H.mark, 14, m || 0, H);
    if (i === st.frame && !m) { c.strokeStyle = H.tot; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.stroke(); } c.restore(); }
  const bx = x0 + sw - 40, by = y0 + 32; c.fillStyle = k === 1 ? '#1b1240' : '#fff'; c.strokeStyle = H.ol; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 25, 0, TAU); c.fill(); c.stroke(); c.font = `700 28px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = H.tot; c.fillText(String(tot), bx, by + 1);
  for (let i = 0; i < 10; i++) miniHead(c, x0 + 24 + i * ((sw - 110) / 9), y0 + 72, 7.5, st.pins.some(p => p.idx === i && p.up && !p.gone)); }
function kidsAround(c) { const k = G.look, hz = G.H * .43;   /* extra scenery for each kids world */
  if (k === 0) { const mx = G.W * .1, my = hz - 6, h = G.W * .22; c.fillStyle = '#fff4dc'; c.strokeStyle = '#4a2a12'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx - h * .12, my); c.lineTo(mx - h * .06, my - h); c.lineTo(mx + h * .06, my - h); c.lineTo(mx + h * .12, my); c.closePath(); c.fill(); c.stroke();   /* a windmill turning on the hill */
    c.save(); c.translate(mx, my - h); c.rotate(G.t * 1.2); c.fillStyle = '#e0453a'; for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(h * .1, -h * .55); c.lineTo(-h * .05, -h * .55); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, h * .05, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  if (k === 1) { const cx = G.W * .5, cy = G.H * .02, R = G.W * .75; c.strokeStyle = '#8b93c9'; c.lineWidth = 16; c.beginPath(); c.arc(cx, cy - R * .35, R, .15 * Math.PI, .85 * Math.PI); c.stroke(); c.strokeStyle = '#1b1240'; c.lineWidth = 2; c.stroke();   /* the space station's ring overhead, a satellite drifting by */
    c.fillStyle = '#ffd23f'; for (let i = 0; i < 9; i++) { const a = .2 * Math.PI + i * .075 * Math.PI, on = (Math.floor(G.t * 3) + i) % 3 === 0; c.fillStyle = on ? '#7be05a' : '#ffd23f'; c.beginPath(); c.arc(cx + Math.cos(a) * R, cy - R * .35 + Math.sin(a) * R, 3, 0, TAU); c.fill(); }
    const sx = (G.t * 9) % (G.W + 80) - 40, sy = hz * .55 + Math.sin(G.t * .5) * 10; c.save(); c.translate(sx, sy); c.rotate(.3); c.fillStyle = '#c9d2ff'; c.strokeStyle = '#1b1240'; c.lineWidth = 1.5; c.fillRect(-5, -5, 10, 10); c.strokeRect(-5, -5, 10, 10); c.fillStyle = '#3a8cff'; c.fillRect(-20, -3, 13, 6); c.fillRect(7, -3, 13, 6); c.strokeRect(-20, -3, 13, 6); c.strokeRect(7, -3, 13, 6); c.restore(); }
  if (k === 2) { c.save(); c.globalAlpha = .35; for (let b = 0; b < 3; b++) { const col = ['#5be0a4', '#4fc3f7', '#b46bff'][b]; c.fillStyle = col; c.beginPath(); for (let x = 0; x <= G.W; x += 10) { const y = G.H * (.12 + b * .06) + Math.sin(x * .02 + G.t * .7 + b) * 14; x ? c.lineTo(x, y) : c.moveTo(x, y); } for (let x = G.W; x >= 0; x -= 10) c.lineTo(x, G.H * (.2 + b * .06) + Math.sin(x * .02 + G.t * .7 + b) * 14 + 30); c.closePath(); c.fill(); } c.restore(); } }   /* soft northern lights in the sky */
function kidsReturn(c) {   /* a wheelbarrow, a launch pad or a sled beside the approach, holding the world's balls */
  const w = WD(), k = G.look, x0 = .74, x1 = 1.08, z0 = -1.2, z1 = .5, top = .3; if (!seen(z1)) return; const zz = Math.max(z0, st.camZ + .4), ol = w.lane.ol;
  if (k === 0) { box(c, x0, x1, .12, top, zz, z1, '#e0453a', '#ff6b5b', '#b8352c', ol, 2.5); const wh = PO((x0 + x1) / 2, .12, Math.max(zz, z0) + .05); c.fillStyle = '#2b2140'; c.beginPath(); c.arc(wh[0], wh[1], wh[2] * .1, 0, TAU); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(wh[0], wh[1], wh[2] * .04, 0, TAU); c.fill(); }
  else if (k === 1) { box(c, x0, x1, 0, top, zz, z1, '#5c6399', '#8b93c9', '#3b4070', ol, 2.5); const a = PO(x0, top, zz), b = PO(x0, top, z1); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); }
  else { box(c, x0, x1, .08, top - .06, zz, z1, '#c98a4b', '#e0a868', '#a86a35', ol, 2.5); [x0 + .02, x1 - .02].forEach(x => { const a = PO(x, .02, zz), b = PO(x, .02, z1 + .12), cu = PO(x, .1, z1 + .2); c.strokeStyle = '#e0453a'; c.lineWidth = Math.max(2, a[2] * .015); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.quadraticCurveTo(cu[0], b[1], cu[0], cu[1]); c.stroke(); }); }
  for (let i = 2; i >= 0; i--) { const z = z1 - .4 - i * .38; if (!seen(z - .1)) continue; const [px, py, sc] = PO((x0 + x1) / 2, top + BR * 1.1, z), r = sc * BR * 1.25; if (r > 1) w.ball(c, px, py, r, i * 1.3 + G.t * .2, {}); } }
const giggle = (at = 0, v = 1) => { for (let i = 0; i < 5; i++) { const f = 900 + i * 110 + rnd(-40, 40); tone('square', f, f * 1.35, .05, .025 * v, at + i * .065); tone('sine', f, f * 1.35, .05, .08 * v, at + i * .065); } };
const honk = (at = 0, v = 1) => { tone('sawtooth', 330, 280, .15, .06 * v, at); tone('square', 165, 140, .15, .05 * v, at); tone('sine', 660, 560, .12, .05 * v, at); };
Object.assign(WORLDS[3].sfx, { tease: () => snd(() => { chirp(0, 1.2); chirp(.16, 1.2); chirp(.32, 1); }),
  jingle: () => snd(() => { [392, 493.9, 587.3, 784, 659.3, 784, 987.8].forEach((f, i) => mar(f, i * .11, 1)); chirp(.85, 1.2); chirp(1, 1.2); }) });
Object.assign(WORLDS[4].sfx, { tease: () => snd(() => { giggle(0); giggle(.45, .8); }), fall: () => snd(() => { const f = rnd(700, 1000); tone('sine', f, f * .4, .3, .12, rnd(0, .08)); giggle(.25, .6); }),
  jingle: () => snd(() => { [523.3, 659.3, 784, 1046.5, 784, 1046.5, 1318.5].forEach((f, i) => { tone('square', f, f, .12, .035, i * .1); tone('triangle', f, f, .22, .1, i * .1); }); hiss('bandpass', 400, 4000, .8, .12, .1, 2); }) });
Object.assign(WORLDS[5].sfx, { tease: () => snd(() => { honk(0); honk(.22); }), fall: () => snd(() => { honk(rnd(0, .08), .8); hiss('highpass', 3000, null, .35, .08, .12, .5); }),
  jingle: () => snd(() => { [784, 659.3, 784, 880, 1046.5, 880, 1046.5].forEach((f, i) => bell(f, i * .12, 1)); for (let i = 0; i < 10; i++) hiss('bandpass', rnd(5000, 8000), null, .07, .1, i * .09, 6); }) });
[0, 1, 2].forEach(i => Object.assign(WORLDS[i].sfx, { tease() {}, jingle() {} }));
WORLDS[0].sfx.fxs = () => snd(() => { [261.6, 329.6, 392, 523.3].forEach((f, i) => { tone('sine', f, f, 2, .07, i * .05); tone('triangle', f * 2, f * 2, 1.6, .03, i * .05); }); hiss('bandpass', 1100, 1500, 2.2, .25, .1, .5); });
WORLDS[1].sfx.fxs = () => snd(() => { for (let i = 0; i < 14; i++) { const f = [880, 1320, 1760, 660][i % 4]; tone('sawtooth', f * 2, f / 2, .18, .04, i * .16); tone('square', f, f * .5, .1, .02, i * .16 + .05); } tone('sine', 55, 40, 2, .5); });
WORLDS[2].sfx.fxs = () => snd(() => { tone('sine', 98, 92, 2.4, .5); tone('sine', 196 * 1.48, 196 * 1.46, 1.8, .12); hiss('bandpass', 900, 500, 1.4, .25, 0, .6); for (let i = 0; i < 10; i++) { const d = .4 + i * .13, f = rnd(1400, 2600); tone('sine', f, f * 1.4, .08, .07, d); tone('sine', f * 1.3, f * .8, .1, .06, d + .09); } });
TOYBOX.sfx.fxs = () => snd(() => { tone('sine', 200, 600, .3, .3); hiss('highpass', 1500, 500, .25, .9, .75, .7); tone('sine', 180, 60, .25, .5, .75); for (let i = 0; i < 18; i++) { const f = rnd(500, 1400); tone(i % 3 ? 'triangle' : 'sine', f, f * rnd(.8, 1.3), .08, .1, .9 + rnd(0, 1.6)); } });
WORLDS[3].sfx.fxs = () => snd(() => { [392, 493.9, 587.3, 784, 987.8, 1174.7].forEach((f, i) => mar(f, i * .12, 1)); for (let i = 0; i < 10; i++) chirp(.4 + i * .12, 1); });
WORLDS[4].sfx.fxs = () => snd(() => { hiss('lowpass', 300, 2500, 1.6, .5, 0, .7); tone('sawtooth', 60, 200, 1.6, .08); });
WORLDS[5].sfx.fxs = () => snd(() => { [0, 4, 7, 12, 16, 19, 24].forEach((k2, i) => bell(523.3 * Math.pow(2, k2 / 12), i * .1, .9)); hiss('highpass', 3000, 6000, 1.5, .12, 0, .5); for (let i = 0; i < 7; i++) hiss('lowpass', 1200, 300, .2, .25, .25 + i * .25 + 1.05, 1); });
/* ================= the strike show: something big and different in every world ================= */
const TOYC = ['#ff3d5a', '#ffd23f', '#5b6cff', '#3fcf8e', '#ff8a1f', '#b46bff'];
function startFx() { const k = G.kids ? G.look + 3 : G.look, fx = { k, t: 0, dur: k === 'toybox' ? 3.2 : 2.8, toys: [], fish: [], burst: [], birds: [] };
  if (k === 2) for (let i = 0; i < 18; i++) fx.birds.push({ d: i * .06, a: rnd(-Math.PI * .95, -Math.PI * .05), v: rnd(220, 420), s: rnd(.8, 1.3), col: [['#e8343f', '#ffd23f', '#2f6fd6'], ['#2fa3d6', '#ffd23f', '#1f5aa8'], ['#3fbf6a', '#ffd23f', '#e8343f']][i % 3], ph: rnd(0, TAU) });
  if (k === 'toybox') for (let i = 0; i < 30; i++) fx.toys.push({ x: G.W / 2 + rnd(-20, 20), y: G.H * .5, vx: rnd(-340, 340), vy: rnd(-620, -160), r: rnd(0, TAU), vr: rnd(-8, 8), s: rnd(22, 34), kind: i % 6, col: TOYC[i % 6], ch: 'ABCDEF'[i % 6] });
  if (k === 5) for (let i = 0; i < 7; i++) fx.fish.push({ d: i * .25, x0: rnd(.05, .35) * G.W * (i % 2 ? 1 : -1) + G.W * (i % 2 ? .6 : .4), s: rnd(.8, 1.2), dir: i % 2 ? -1 : 1 });
  st.fx = fx; const S = SF(); S.fxs && S.fxs(); }
function stepFx(dt) { const fx = st.fx; if (fx.k === 2 && Math.random() < dt * 30 && fx.t < 1.8) { const w = WD(); P.push({ x: rnd(0, G.W), y: -10, vx: rnd(-40, 40), vy: rnd(40, 120), g: 60, drag: .6, l: 2.2, L: 2.2, r: rnd(0, TAU), vr: rnd(-4, 4), sz: rnd(5, 9), k: 'leaf', col: ['#3fbf6a', '#7fdc6a', '#2c8a44'][Math.random() * 3 | 0] }); }
  if (fx.k === 'toybox' && fx.t > .7) fx.toys.forEach(q => { q.vy += 980 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; const fl = G.H * .86 - q.s * .5; if (q.y > fl) { q.y = fl; q.vy *= -.45; q.vx *= .8; q.vr *= .7; } if (q.x < q.s || q.x > G.W - q.s) q.vx *= -.8; });
  if (fx.k === 4 && fx.t > 1.5 && fx.burst.length < 3 && fx.t > 1.5 + fx.burst.length * .35) { const bx = G.W * (.25 + fx.burst.length * .25), by = G.H * rnd(.3, .42); fx.burst.push({ x: bx, y: by, t: fx.t }); const w = WD(); for (let i = 0; i < 26; i++) { const a = i * TAU / 26, v = rnd(160, 260); P.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 140, drag: 1.6, l: 1.2, L: 1.2, r: 0, vr: 6, sz: 5, k: 'star', col: w.conf[i % w.conf.length] }); } snd(() => { hiss('highpass', 1500, 400, .4, .4); tone('sine', 300, 80, .3, .3); }); } }
function toy(c, q) { c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = q.col; const s = q.s;
  if (q.kind === 0) { c.fillRect(-s / 2, -s / 2, s, s); c.strokeRect(-s / 2, -s / 2, s, s); c.fillStyle = '#fff'; c.font = `700 ${s * .7}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.ch, 0, 1); }
  else if (q.kind === 1) { c.beginPath(); c.arc(0, 0, s / 2, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = s * .15; c.beginPath(); c.ellipse(0, 0, s / 2, s / 6, 0, 0, TAU); c.stroke(); }
  else if (q.kind === 2) { c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(0, s * .1, s * .55, s * .35, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(s * .25, -s * .25, s * .25, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff8a1f'; c.beginPath(); c.moveTo(s * .45, -s * .3); c.lineTo(s * .7, -s * .22); c.lineTo(s * .45, -s * .14); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * .3, -s * .3, s * .05, 0, TAU); c.fill(); }
  else if (q.kind === 3) { star(c, s * .6); c.fill(); c.stroke(); }
  else if (q.kind === 4) { rr(c, -s * .6, -s * .3, s * 1.2, s * .45, 4); c.fill(); c.stroke(); c.fillStyle = '#bfe9ff'; c.fillRect(-s * .25, -s * .25, s * .45, s * .18); c.fillStyle = INK; [-.35, .35].forEach(a => { c.beginPath(); c.arc(s * a, s * .18, s * .16, 0, TAU); c.fill(); }); }
  else { c.fillStyle = '#c98a4b'; c.beginPath(); c.arc(0, 0, s * .45, 0, TAU); c.fill(); c.stroke(); [-1, 1].forEach(e => { c.beginPath(); c.arc(e * s * .35, -s * .38, s * .16, 0, TAU); c.fill(); c.stroke(); }); c.fillStyle = INK; [-1, 1].forEach(e => { c.beginPath(); c.arc(e * s * .15, -s * .08, s * .05, 0, TAU); c.fill(); }); c.beginPath(); c.arc(0, s * .1, s * .08, 0, TAU); c.fill(); }
  c.restore(); }
function drawFx(c) { const fx = st.fx, t = fx.t, k = t / fx.dur, fade = cl((fx.dur - t) / .6, 0, 1), cx = G.W / 2, cy = G.H * .34, D = Math.hypot(G.W, G.H);
  c.save();
  if (fx.k === 0) {   /* Sunlit: a big sunburst */
    const grow = 1 - Math.pow(1 - cl(t / .7, 0, 1), 3); c.globalAlpha = fade; c.translate(cx, cy); c.rotate(t * .35); for (let i = 0; i < 20; i++) { c.rotate(TAU / 20); c.fillStyle = i % 2 ? 'rgba(255,214,102,.55)' : 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(D * grow, -D * grow * .09); c.lineTo(D * grow, D * grow * .09); c.closePath(); c.fill(); }
    c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.globalAlpha = fade; const g = c.createRadialGradient(cx, cy, 0, cx, cy, G.W * .55 * grow); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,236,160,.9)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, G.W * .55 * grow, 0, TAU); c.fill();
    [[.3, 22], [.55, 12], [.8, 30], [1.05, 9]].forEach(([d, r]) => { c.fillStyle = 'rgba(255,190,120,.25)'; c.beginPath(); c.arc(cx + (cx - G.W * .1) * d * .6, cy + (G.H * .7 - cy) * d * .6, r, 0, TAU); c.fill(); });
    if (t < .05) for (let i = 0; i < 70; i++) { const a = rnd(0, TAU), v = rnd(120, 420); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, drag: 1.3, l: rnd(1.2, 2.2), L: 2.2, r: rnd(0, TAU), vr: rnd(-9, 9), sz: rnd(3, 6), k: 'conf', col: ['#ffd166', '#ffe9a8', '#fff', '#ffb347'][i % 4] }); } }
  else if (fx.k === 1) {   /* Neon: a laser show */
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade; const em = [[.08, .2], [.92, .2], [.3, .22], [.7, .22], [.5, .37], [.5, .37]], cols = ['#3ef3ff', '#ff3df0', '#7dff6a', '#ffe14d', '#3ef3ff', '#ff3df0'];
    em.forEach(([ex, ey], i) => { const sx = G.W * ex, sy = G.H * ey; for (let b = 0; b < 4; b++) { const a = Math.PI / 2 + Math.sin(t * (2.2 + i * .3) + b * .8 + i) * (1 + b * .15), L2 = D; c.strokeStyle = cols[i]; c.globalAlpha = fade * .25; c.lineWidth = 8; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * L2, sy + Math.sin(a) * L2); c.stroke(); c.globalAlpha = fade * .9; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(sx, sy, 4, 0, TAU); c.fill(); });
    for (let r = 0; r < 4; r++) { const rk = (t * 1.4 + r * .25) % 1; c.strokeStyle = cols[r]; c.globalAlpha = fade * (1 - rk) * .7; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, G.H * .6, G.W * rk * 1.2, G.H * rk * .3, 0, 0, TAU); c.stroke(); }
    if (Math.floor(t * 8) % 2 === 0 && t < 2) { c.globalAlpha = fade * .08; c.fillStyle = '#ff3df0'; c.fillRect(0, 0, G.W, G.H); } }
  else if (fx.k === 2) {   /* Jungle: the temple's eyes light up, a flock of parrots bursts out past you, leaves come down */
    const o = PO(0, 1.6, LZ + 1.4); fx.birds.forEach(b => { const tt = t - b.d; if (tt <= 0 || tt > 2.4) return; const x = o[0] + Math.cos(b.a) * b.v * tt * 1.3, y = o[1] + Math.sin(b.a) * b.v * tt * .55 - tt * tt * 30, sc = (.35 + tt * .9) * b.s, fl = Math.sin(G.t * 22 + b.ph);
      c.save(); c.globalAlpha = fade; c.translate(x, y); c.scale(sc * (Math.cos(b.a) < 0 ? -1 : 1), sc); c.fillStyle = b.col[2]; c.beginPath(); c.moveTo(-10, 2); c.lineTo(-34, 10); c.lineTo(-30, 4); c.closePath(); c.fill();
      c.fillStyle = b.col[0]; c.beginPath(); c.ellipse(0, 0, 14, 7, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(12, -3, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(14, -4, 2.2, 0, TAU); c.fill(); c.fillStyle = '#2b2140'; c.beginPath(); c.moveTo(17, -2); c.lineTo(22, 1); c.lineTo(16, 2); c.fill();
      c.fillStyle = b.col[1]; c.beginPath(); c.moveTo(-4, -2); c.lineTo(6, -2); c.lineTo(0, -2 - 18 * fl); c.closePath(); c.fill(); c.fillStyle = b.col[2]; c.beginPath(); c.moveTo(-2, -2); c.lineTo(4, -2); c.lineTo(0, -2 - 12 * fl); c.closePath(); c.fill(); c.restore(); }); }
  else if (fx.k === 'toybox') {   /* archived Toy Box show: a piñata swings in, bursts, and toys rain down */
    if (t < .75) { const drop = 1 - Math.pow(1 - cl(t / .45, 0, 1), 3), py = -60 + (G.H * .5 + 60) * drop, sw = Math.sin(t * 14) * .25 * (1 - drop * .5); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx + Math.sin(sw) * 40, py - 40); c.stroke();
      c.save(); c.translate(cx + Math.sin(sw) * 40, py); c.rotate(sw); c.scale(1.35, 1.35); if (t > .55) { const sq = Math.sin((t - .55) * 60) * .08; c.scale(1 + sq, 1 - sq); } c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.fillStyle = TOYC[i]; c.beginPath(); c.moveTo(-14, -22); c.lineTo(0, -66); c.lineTo(14, -22); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#ff8ad1'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 4; [-14, 0, 14].forEach(y => { c.beginPath(); c.moveTo(-26, y); c.lineTo(26, y); c.stroke(); }); c.restore(); }
    else { if (!fx.popped) { fx.popped = true; for (let i = 0; i < 30; i++) { const a = rnd(0, TAU), v = rnd(150, 380); P.push({ x: cx, y: G.H * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 600, drag: 1, l: rnd(.8, 1.4), L: 1.4, r: rnd(0, TAU), vr: rnd(-10, 10), sz: rnd(4, 8), k: 'conf', col: TOYC[i % 6] }); } }
      c.globalAlpha = cl((fx.dur - t) / .5, 0, 1); fx.toys.forEach(q => toy(c, q)); } }
  else if (fx.k === 3) {   /* Farm: a rainbow arcs over the barn and sunflowers pop up */
    const sweep = cl(t / .9, 0, 1), R0 = G.W * .62; c.globalAlpha = fade; c.lineCap = 'butt'; ['#ff3d5a', '#ff8a1f', '#ffd23f', '#5be07a', '#3a8cff', '#7a5cff', '#c46bff'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 11; c.beginPath(); c.arc(cx, G.H * .46, R0 - i * 11, Math.PI, Math.PI + Math.PI * sweep); c.stroke(); });
    for (let i = 0; i < 7; i++) { const fx2 = G.W * (.07 + i * .143), d = .3 + i * .1, pk = cl((t - d) / .35, 0, 1), grow = pk < 1 ? Math.sin(pk * Math.PI * .5) * 1.15 : 1, base = G.H * .9, hgt = G.H * (.16 + (i % 3) * .04) * grow; if (pk <= 0) continue;
      c.strokeStyle = '#3f8f2c'; c.lineWidth = 5; c.beginPath(); c.moveTo(fx2, base); c.lineTo(fx2, base - hgt); c.stroke(); c.save(); c.translate(fx2, base - hgt); c.rotate(Math.sin(G.t * 3 + i) * .15); c.scale(grow, grow); c.fillStyle = '#ffd23f'; c.strokeStyle = '#4a2a12'; c.lineWidth = 2;
      for (let pI = 0; pI < 12; pI++) { c.save(); c.rotate(pI * TAU / 12); c.beginPath(); c.ellipse(0, -20, 6, 12, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#7a4a2a'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.stroke(); eyes(c, 0, -2, 4.5, 2.6, { up: true, ph: i }); c.restore(); }
    if (t < .05) for (let i = 0; i < 18; i++) P.push({ x: rnd(0, G.W), y: G.H * rnd(.5, .9), vx: rnd(-60, 60), vy: rnd(-140, -60), g: -20, drag: .4, l: 2.6, L: 2.6, r: 0, vr: 0, sz: 7, k: 'bfly', col: ['#ff5d8f', '#b46bff', '#ff8a1f', '#3a8cff'][i % 4] }); }
  else if (fx.k === 4) {   /* Space: a rocket blasts off, then fireworks */
    const rk = cl(t / 1.6, 0, 1), ry = G.H * 1.05 - (G.H * 1.3) * Math.pow(rk, 1.6), rx = cx + Math.sin(rk * 6) * 6;
    if (rk < 1) { if (Math.random() < .8) P.push({ x: rx + rnd(-8, 8), y: ry + 70, vx: rnd(-50, 50), vy: rnd(40, 120), g: -30, drag: 1.5, l: 1.2, L: 1.2, r: 0, vr: 0, sz: rnd(10, 18), k: 'smoke', col: '#fff' });
      c.save(); c.translate(rx, ry); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-14, 52); c.lineTo(0, 52 + 40 + Math.sin(G.t * 40) * 12); c.lineTo(14, 52); c.fill(); c.fillStyle = '#ff8a1f'; c.beginPath(); c.moveTo(-8, 52); c.lineTo(0, 52 + 24 + Math.sin(G.t * 50) * 8); c.lineTo(8, 52); c.fill();
      c.strokeStyle = '#1b1240'; c.lineWidth = 3; c.fillStyle = '#ff3d5a'; [-1, 1].forEach(e => { c.beginPath(); c.moveTo(e * 18, 20); c.lineTo(e * 34, 56); c.lineTo(e * 14, 50); c.closePath(); c.fill(); c.stroke(); });
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(26, -20, 20, 52); c.lineTo(-20, 52); c.quadraticCurveTo(-26, -20, 0, -60); c.fill(); c.stroke(); c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(14, -42, 17, -30); c.lineTo(-17, -30); c.quadraticCurveTo(-14, -42, 0, -60); c.fill(); c.stroke();
      c.fillStyle = '#3ef3ff'; c.beginPath(); c.arc(0, -4, 10, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#7be05a'; c.beginPath(); c.arc(0, -2, 6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -3, 2.5, 0, TAU); c.fill(); c.restore(); }
    fx.burst.forEach(b => { const bk = (t - b.t) / .8; if (bk > 1) return; c.strokeStyle = '#ffd23f'; c.globalAlpha = 1 - bk; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 10 + bk * 90, 0, TAU); c.stroke(); }); }
  else if (fx.k === 5) {   /* Penguins: bright northern lights, a giant snowflake, fish leaping */
    c.globalAlpha = fade; for (let b = 0; b < 4; b++) { const col = ['#5be0a4', '#4fc3f7', '#b46bff', '#ff8ad1'][b], y0 = G.H * (.2 + b * .045); c.fillStyle = grad(c, y0 - 20, y0 + 120, [col + 'cc', col + '00']); c.beginPath(); for (let x = 0; x <= G.W; x += 8) { const y = y0 + Math.sin(x * .025 + t * 3 + b) * 22; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineTo(G.W, y0 + 140); c.lineTo(0, y0 + 140); c.closePath(); c.fill(); }
    const sg = 1 - Math.pow(1 - cl(t / .6, 0, 1), 3); c.save(); c.translate(cx, G.H * .58); c.rotate(t * .8); c.scale(sg * 1.2, sg * 1.2); c.lineCap = 'round'; for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? '#fff' : '#4f9fe0'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.lineWidth = pass ? 6 : 11; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -80); c.moveTo(0, -50); c.lineTo(-16, -66); c.moveTo(0, -50); c.lineTo(16, -66); c.moveTo(0, -28); c.lineTo(-12, -40); c.moveTo(0, -28); c.lineTo(12, -40); c.stroke(); } } c.restore();
    fx.fish.forEach(q => { const fk = (t - q.d) / 1.1; if (fk < 0 || fk > 1) return; const x = q.x0 + q.dir * fk * G.W * .45, y = G.H * .85 - Math.sin(fk * Math.PI) * G.H * .38, ang = Math.atan2(-Math.cos(fk * Math.PI) * G.H * .38 * Math.PI, q.dir * G.W * .45); c.save(); c.translate(x, y); c.rotate(ang); c.scale(q.s * q.dir, q.s); c.fillStyle = '#ff8c2a'; c.strokeStyle = '#16324f'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, 22, 12, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-18, 0); c.lineTo(-34, -12); c.lineTo(-34, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#16324f'; c.beginPath(); c.arc(11, -3, 2.5, 0, TAU); c.fill(); c.restore();
      if (fk > .97 && !q.sp) { q.sp = true; for (let i = 0; i < 10; i++) P.push({ x, y, vx: rnd(-120, 120), vy: rnd(-260, -80), g: 600, drag: .5, l: .7, L: .7, r: 0, vr: 0, sz: 3, k: 'drop', col: '#7fc4ff' }); } }); }
  c.restore(); }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), r = cl(((n >> 16) & 255) * k, 0, 255), g = cl(((n >> 8) & 255) * k, 0, 255), b = cl((n & 255) * k, 0, 255); return `rgb(${r | 0},${g | 0},${b | 0})`; };
function holes(c, x, y, r, ro, col) { c.fillStyle = col; [[0, -.45], [-.18, -.15], [.18, -.15]].forEach(([dx, dy]) => { const cs = Math.cos(ro); if (cs > -.2) { c.beginPath(); c.ellipse(x + dx * r, y + dy * r * cs, r * .1, r * .1 * Math.max(.3, cs), 0, 0, TAU); c.fill(); } }); }
function shine(c, x, y, r) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .45, r * .25, r * .14, -.6, 0, TAU); c.fill(); }
function makeProps() { const R = seeded(7 + G.look * 13 + (G.kids ? 101 : 0)), out = [], w = G.kids ? G.look + 3 : G.look;
  if (w === 2) for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1; out.push({ k: 'fern', x: s * (1.05 + R() * 3.2), z: -1.5 + R() * (LZ + 2), r: .25 + R() * .3, col: ['#2f6b30', '#3f8a3a', '#24552a'][i % 3] }); }
  if (w === 'toybox') for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = 1 + i * (LZ / 14) + R() * .6, sz = .38 + R() * .2; out.push({ k: 'blk', x: s * (1.05 + R() * .5 + sz / 2), y: 0, z, s: sz, i: i * 5 + (R() * 6 | 0) }); if (R() < .45) out.push({ k: 'blk', x: s * (1.05 + R() * .3 + sz / 2), y: sz, z: z + .05, s: sz * .8, i: i * 3 + 2 }); }
  if (w === 3) for (let i = 0; i < 70; i++) { const s = R() < .5 ? -1 : 1; out.push({ k: 'flower', x: s * (1.0 + R() * 2.6), z: -2 + R() * (LZ + 3), col: ['#ff5d8f', '#ffffff', '#b46bff', '#ff8a1f', '#ff3d5a'][i % 5] }); }
  if (w === 4) for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; out.push({ k: 'rock', x: s * (1.2 + R() * 2.2), y: -.4 + R() * 1.6, z: R() * (LZ + 4), r: .12 + R() * .22 }); }
  if (w === 5) { for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; out.push({ k: 'tree', x: s * (1.5 + R() * 2.2), z: R() * (LZ + 3), h: .9 + R() * .9 }); } for (let z = -1; z < LZ + 1; z += 1.1) [-1, 1].forEach(s => out.push({ k: 'bank', x: s * (LW + .42 + R() * .1), z: z + R() * .3, w: .32 + R() * .12, h: .18 + R() * .08 })); }
  PROPS = out; }

/* ================= particles ================= */
function burst(p, kind, n) { const [x, y, s] = PO(p.x, .15, p.z), w = WD(); for (let i = 0; i < n * (G.kids ? 1.4 : 1); i++) { const a = rnd(-Math.PI, 0), v = rnd(40, kind === 'impact' ? 260 : 140);
  P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: w.pk === 'spark' ? 0 : w.pk === 'snow' ? 120 : 420, drag: w.pk === 'spark' ? 3 : 1.2, l: rnd(.35, .8), L: .8, r: rnd(0, TAU), vr: rnd(-8, 8), sz: Math.max(2, s * rnd(.012, .03)) * (G.kids ? 1.5 : 1), k: w.pk, col: w.conf[Math.random() * w.conf.length | 0] }); } }
function celebrate(n) { const w = WD(), k = w.pk === 'spark' ? .6 : 1; for (let i = 0; i < n * (G.kids ? 1.5 : 1) * k; i++) { const side = i % 2 ? 1 : -1;
  P.push({ x: G.W / 2 + side * G.W * rnd(.15, .5), y: G.H * rnd(.15, .4), vx: -side * rnd(20, 160), vy: rnd(-420, -120), g: w.pk === 'spark' ? 120 : w.pk === 'snow' || w.pk === 'petal' ? 160 : 520, drag: 1.4, l: rnd(1.2, 2.2), L: 2.2, r: rnd(0, TAU), vr: rnd(-9, 9), sz: (w.pk === 'spark' ? rnd(2, 4) : rnd(4, 8)) * (G.kids ? 1.4 : 1), k: w.pk === 'puff' ? 'conf' : i % 3 === 0 && w.pk !== 'spark' ? 'conf' : w.pk, col: w.conf[i % w.conf.length] }); }
  if (w.pk === 'spark') for (let i = 0; i < 3; i++) P.push({ x: G.W / 2, y: G.H * .3, vx: 0, vy: 0, g: 0, drag: 0, l: .9 + i * .2, L: .9 + i * .2, r: 0, vr: 0, sz: 0, k: 'ring', col: w.conf[i] }); }
function drawP(c) { P.forEach(q => { const a = cl(q.l / q.L * 1.6, 0, 1); c.save(); c.globalAlpha = a; c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.col;
  if (q.k === 'conf') { c.scale(1, Math.abs(Math.sin(q.r * 2)) * .8 + .2); c.fillRect(-q.sz, -q.sz * .45, q.sz * 2, q.sz * .9); }
  else if (q.k === 'star') { star(c, q.sz * 1.4); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
  else if (q.k === 'bfly') { const fl = Math.abs(Math.sin(G.t * 14 + q.x)); c.rotate(-q.r); [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * q.sz * .6 * fl, 0, q.sz * .6 * fl + 1, q.sz * .8, 0, 0, TAU); c.fill(); }); c.fillStyle = INK; c.fillRect(-1, -q.sz * .6, 2, q.sz * 1.2); }
  else if (q.k === 'smoke') { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(0, 0, q.sz * (2 - a), 0, TAU); c.fill(); }
  else if (q.k === 'drop') { c.beginPath(); c.arc(0, 0, q.sz, 0, TAU); c.fill(); }
  else if (q.k === 'leaf') { c.beginPath(); c.moveTo(-q.sz * 1.3, 0); c.quadraticCurveTo(0, -q.sz * .9, q.sz * 1.3, 0); c.quadraticCurveTo(0, q.sz * .9, -q.sz * 1.3, 0); c.fill(); c.strokeStyle = 'rgba(0,40,10,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-q.sz, 0); c.lineTo(q.sz, 0); c.stroke(); }
  else if (q.k === 'petal') { c.beginPath(); c.ellipse(0, 0, q.sz * 1.2, q.sz * .55, 0, 0, TAU); c.fill(); }
  else if (q.k === 'snow') { c.strokeStyle = q.col === '#ffffff' ? '#7fc4ff' : q.col; c.lineWidth = Math.max(1.5, q.sz * .3); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-q.sz * 1.3, 0); c.lineTo(q.sz * 1.3, 0); c.stroke(); } }
  else if (q.k === 'spark') { c.globalCompositeOperation = 'lighter'; c.beginPath(); c.arc(0, 0, q.sz, 0, TAU); c.fill(); c.globalAlpha = a * .3; c.beginPath(); c.arc(0, 0, q.sz * 1.8, 0, TAU); c.fill(); }
  else if (q.k === 'ring') { const k = 1 - q.l / q.L; c.globalCompositeOperation = 'lighter'; c.strokeStyle = q.col; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(0, 0, 30 + k * G.W * .7, 0, TAU); c.stroke(); }
  else { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(0, 0, q.sz * (1.6 - a * .6), 0, TAU); c.fill(); }
  c.restore(); }); }

/* ================= the lane ================= */
function lane(c) {
  const w = WD(), L = w.lane, zs = Math.max(-4, st.camZ + .3), z0 = Math.max(zs, 0), ol = L.ol, olw = G.kids || L.toy ? 3 : 2, END = LZ + .95;
  w.bg(c); if (w.ceil && !G.kids) w.ceil(c); if (G.kids) kidsAround(c); w.env(c); if (!G.kids) ballReturn(c); else kidsReturn(c);
  if (!w.noBack) { const bw = w.backW, mk = PO(0, 1.5, LZ + 1.2), mk2 = PO(0, .45, LZ + 1.2), wl = PO(-bw, 0, LZ + 1.2), wr = PO(bw, 0, LZ + 1.2); w.back(c, wl[0], wr[0], mk[1], mk2[1]);
    const pit = PO(0, .45, LZ + 1.2), pit2 = PO(0, 0, END); c.fillStyle = w.pit; c.fillRect(wl[0], pit[1], wr[0] - wl[0], Math.max(2, pit2[1] - pit[1])); }
  else { w.back(c); poly(c, [[-LW - .14, 0, END], [LW + .14, 0, END], [LW + .14, 0, LZ + 1.25], [-LW - .14, 0, LZ + 1.25]], w.pit); }
  if (zs < 0 && L.pavers) pavers(c, -LW - .14, LW + .14, zs, 0, .3, .32);
  if (zs < 0 && !L.pavers) { quad(c, -LW - .14, LW + .14, zs, 0, L.appr, ol, olw); c.strokeStyle = L.board; c.lineWidth = 1; for (let k = -6; k <= 6; k++) { const x = k * .1, a = PO(x, 0, zs), b = PO(x, 0, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.fillStyle = L.arrow; [-.9, -2.2].forEach(z => { if (z > zs + .2) for (let k = -2; k <= 2; k++) { const q = PO(k * .13, 0, z); c.beginPath(); c.ellipse(q[0], q[1], q[2] * .022, q[2] * .007, 0, 0, TAU); c.fill(); } }); }
  [-1, 1].forEach(s => { const a = s < 0 ? -LW - .14 : LW, b = s < 0 ? -LW : LW + .14; quad(c, a, b, z0, END, L.gut, ol, olw); quad(c, s < 0 ? a + .03 : a + .02, s < 0 ? b - .02 : b - .03, z0, END, L.gutIn);
    if (L.water) for (let z = Math.ceil(z0) + (G.t * 1.5) % 1; z < END; z += 1) { if (!seen(z)) continue; const q = PO((a + b) / 2, 0, z); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(1, q[2] * .008); c.beginPath(); c.arc(q[0], q[1], q[2] * .03, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } });
  const lg = PO(0, 0, z0), lt = PO(0, 0, LZ - .4); quad(c, -LW, LW, z0, LZ - .4, grad(c, lg[1], lt[1], [L.l0, L.l1])); quad(c, -LW, LW, LZ - .4, END, L.deck);
  if (L.ice) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; PROPS.length; for (let i = 0; i < 9; i++) { const z = (i * 1.37) % LZ, x = ((i * .29) % 1 - .5) * .8; if (!seen(z)) continue; const a = PO(x, 0, z), b = PO(x + .15, 0, z + .8); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  else { c.strokeStyle = L.board; c.lineWidth = 1; for (let k = -19; k <= 19; k += L.toy || G.kids ? 6 : 3) { const x = k * .0266, a = PO(x, 0, z0), b = PO(x, 0, END); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
  if (L.joins) for (let z = L.joins; z < LZ - .4; z += L.joins) { if (!seen(z)) continue; const a = PO(-LW, 0, z), b = PO(LW, 0, z), m = PO(0, 0, z), r = m[2] * .05; c.strokeStyle = INK; c.lineWidth = Math.max(1, m[2] * .006); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0] - r, m[1]); c.arc(m[0], m[1] - r * .3, r, Math.PI, 0); c.lineTo(b[0], b[1]); c.stroke(); }
  if (L.bamboo && zs < 0) { c.strokeStyle = 'rgba(40,38,28,.35)'; c.lineWidth = 1.5; for (let z = -.5; z > zs; z -= .55) { const a = PO(-LW - .14, 0, z), b = PO(LW + .14, 0, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } [-.3, .3].forEach(x => { const a = PO(x, 0, zs), b = PO(x, 0, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); }
  if (L.bamboo) for (let z = .9; z < LZ - .4; z += 1.15) { if (!seen(z)) continue; poly(c, [[-LW, 0, z], [LW, 0, z], [LW, 0, z + .05], [-LW, 0, z + .05]], 'rgba(110,80,25,.35)'); poly(c, [[-LW, 0, z + .05], [LW, 0, z + .05], [LW, 0, z + .08], [-LW, 0, z + .08]], 'rgba(255,240,200,.35)'); }
  if (L.chev) for (let z = 1; z < LZ - .6; z += .9) { if (z < st.camZ + 1.6) continue; const on = ((G.t * 5 - z) % 5 + 5) % 5 < 1.2; poly(c, [[-.2, 0, z], [0, 0, z + .3], [.2, 0, z], [.2, 0, z + .12], [0, 0, z + .42], [-.2, 0, z + .12]], on ? '#7be05a' : 'rgba(255,255,255,.18)'); }
  if (ol) quad(c, -LW, LW, z0, END, null, ol, olw);
  if (L.neon) [[-LW - .14, '#3ef3ff'], [LW + .14, '#ff3df0'], [-LW, 'rgba(62,243,255,.4)'], [LW, 'rgba(255,61,240,.4)']].forEach(([x, col], i) => { const a = PO(x, 0, zs), b = PO(x, 0, END); c.strokeStyle = col; c.globalAlpha = i < 2 ? .25 : 1; c.lineWidth = i < 2 ? 9 : 1.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); if (i < 2) { c.globalAlpha = 1; c.lineWidth = 2.5; c.stroke(); } c.globalAlpha = 1; });
  const fl = PO(-LW, 0, 0), fr = PO(LW, 0, 0); if (seen(0)) { c.strokeStyle = L.foul; c.lineWidth = Math.max(1.5, fl[2] * (G.kids || L.toy ? .03 : .015)); c.beginPath(); c.moveTo(fl[0], fl[1]); c.lineTo(fr[0], fr[1]); c.stroke(); }
  if (st.camZ < 1.2 && !L.chev) for (let k = -3; k <= 3; k++) { const x = k * 5 * .0266, sz = L.toy || G.kids ? .05 : .03, z = G.kids ? 2.6 : 4.4; if (L.neon) c.globalAlpha = .55 + .45 * Math.sin(G.t * 3 - Math.abs(k)); poly(c, [[x, 0, z], [x - sz, 0, z + .35], [x + sz, 0, z + .35]], L.arrow, L.toy || G.kids ? ol : null, 1.5); c.globalAlpha = 1; }
  if (DIFF() === 0) bumpers(c, w);
  if (w.near && !G.kids) w.near(c);
  drawInst(c);   /* the hanging keys, in front of everything on the ground */
}
function bumpers(c, w) { const L = w.lane, z0 = Math.max(st.camZ + .3, 0), z1 = LZ - .3;
  [-1, 1].forEach(s => { const x = s * (LW + .07), lit = st.bumpT && st.bumpS === s ? st.bumpT / .4 : 0;
    if (L.bump === 'hay') { for (let z = Math.ceil(z0 / .55) * .55; z < z1; z += .55) { if (!seen(z)) continue; box(c, x - .07, x + .07, 0, .12, z, z + .5, '#f2c94c', '#ffe08a', '#d9a72e', '#4a2a12', 1.2); const m = PO(x, .06, z); c.strokeStyle = 'rgba(120,80,20,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(m[0] - m[2] * .05, m[1] - m[2] * .03); c.lineTo(m[0] + m[2] * .05, m[1] - m[2] * .03); c.moveTo(m[0] - m[2] * .05, m[1] + m[2] * .02); c.lineTo(m[0] + m[2] * .05, m[1] + m[2] * .02); c.stroke(); } return; }
    if (L.bump === 'snow') { for (let z = Math.ceil(z0 / .6) * .6; z < z1; z += .6) { if (!seen(z)) continue; const [px, py, sc] = PO(x, 0, z); c.fillStyle = '#fff'; c.strokeStyle = '#9cc3e6'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(px, py, sc * .1, sc * .1, 0, Math.PI, 0); c.fill(); c.stroke(); } return; }
    const a = PO(x, 0, z0), a2 = PO(x, .1, z0), b = PO(x, 0, z1), b2 = PO(x, .1, z1); c.fillStyle = L.bump === 'tube' ? '#ff8ad1' : L.bump; c.globalAlpha = .85 + lit * .15; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); c.lineTo(b[0], b[1]); c.closePath(); c.fill();
    c.strokeStyle = L.neon ? '#fff' : L.ol || 'rgba(0,0,0,.3)'; c.lineWidth = L.neon ? 1 : 2; c.stroke(); if (lit) { c.fillStyle = `rgba(255,255,255,${lit * .6})`; c.fill(); } c.globalAlpha = 1; }); }

/* ================= pins, ball, sweep, aim ================= */
function drawPinAt(c, p, k = 1) { const w = WD(), [x, y, s] = PO(p.x, 0, p.z), H = .38 * s * (G.kids ? 1.4 : 1), W = .06 * s * (G.kids ? 1.3 : 1); if (s < 1) return;
  let drop = 0; if (st.intro > 0 && p.up && !p.dance) { const kk = cl((INTRO - st.intro - .55 - p.idx * .07) / .4, 0, 1); if (kk <= 0) return; drop = (1 - kk) * (1 - kk) * H * 1.8; }   /* the characters hop into place one by one */
  c.save(); c.translate(x, y);
  c.fillStyle = w.lane.neon ? 'rgba(255,61,240,.25)' : 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 0, W * (G.kids ? 1.8 : 1.2), W * .4, 0, 0, TAU); c.fill();
  if (drop) { c.translate(0, -drop); }
  if (p.dance) { const ph = G.t * 9 + p.ph, kk = cl((1.7 - st.dance) / .25, 0, 1); c.scale(kk, kk); c.translate(0, -Math.abs(Math.sin(ph)) * H * .22); c.rotate(Math.sin(ph) * .22); }
  else if (!p.up) { const kf = p.fall, e = 1 - Math.pow(1 - kf, 3), side = Math.sin(p.fd) >= 0 ? 1 : -1; c.translate(0, -Math.sin(kf * Math.PI) * H * .12); if (w.fallFlat) { c.translate(side * e * H * .1, 0); c.rotate(side * e * 1.55); } else c.rotate(side * e * 1.5); }
  else if (p.wob) c.rotate(Math.sin(G.t * 40 + p.ph) * p.wob * .12);
  else if (G.kids && st.ph === 'sweep' && st.sweepS < .4) { const ph = G.t * 10 + p.ph; c.translate(0, -Math.abs(Math.sin(ph)) * H * .1); c.rotate(Math.sin(ph * .5) * .18); }   /* the ones still standing wave and tease */
  else if (G.kids && p.brace) c.scale(1 + p.brace * .08, 1 - p.brace * .12);   /* bracing as the ball comes */
  else if (G.kids && st.ph === 'aim') { const hop = Math.max(0, Math.sin(G.t * 3.2 + p.ph)); c.translate(0, -hop * hop * H * .07); c.scale(1 + hop * .05, 1 - hop * .05); }
  w.pin(c, W, H, p); c.restore(); }
function ballD(c, b) { const w = WD(), [x, y, s] = PO(b.x, BR * (G.kids ? 1.3 : 1), b.z), r = Math.max(2, s * BR * (G.kids ? 1.3 : 1)), sh = PO(b.x, 0, b.z);
  if (b.tr && b.tr.length > 3) { if (w.trail === 'glow') b.tr.forEach((t, i) => { const q = PO(t[0], BR, t[1]); c.fillStyle = `rgba(200,107,255,${i / b.tr.length * .25})`; c.beginPath(); c.arc(q[0], q[1], q[2] * BR * (i / b.tr.length), 0, TAU); c.fill(); });
    else if (w.trail === 'stars') b.tr.forEach((t, i) => { if (i % 3) return; const q = PO(t[0], BR, t[1]); c.save(); c.translate(q[0], q[1]); c.rotate(G.t * 4 + i); c.globalAlpha = i / b.tr.length; c.fillStyle = '#ffd23f'; star(c, q[2] * .05); c.fill(); c.restore(); });
    else if (w.trail === 'snow') b.tr.forEach((t, i) => { const q = PO(t[0] + Math.sin(i * 2) * .05, .02, t[1]); c.fillStyle = `rgba(255,255,255,${i / b.tr.length * .9})`; c.beginPath(); c.arc(q[0], q[1], q[2] * .03, 0, TAU); c.fill(); });
    else { c.strokeStyle = G.kids || w.lane.toy ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.6)'; c.lineCap = 'round'; [-.6, 0, .6].forEach(o => { const q0 = PO(b.tr[0][0] + o * BR, BR * (1 + o * .3), b.tr[0][1]), q1 = PO(b.x + o * BR, BR * (1 + o * .3), b.z - BR * 2); c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); }); } }
  c.fillStyle = w.lane.neon ? 'rgba(62,243,255,.3)' : 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sh[0], sh[1], r * 1.05, r * .3, 0, 0, TAU); c.fill();
  w.ball(c, x, y, r, b.rot || 0, b); }
function sweepBar(c) { const s = st.sweepS; if (s < .4 || s > .98) return; const k = Math.sin((s - .4) / .58 * Math.PI), w = WD(), z = LZ - .35, y1 = .62 - k * .5, y0 = y1 + .07, col = w.lane.neon ? 'rgba(62,243,255,.85)' : G.kids ? w.hud.tot : w.lane.toy ? '#5b6cff' : '#3a3f48';
  poly(c, [[-LW - .14, y0, z], [LW + .14, y0, z], [LW + .14, y1, z], [-LW - .14, y1, z]], col, w.lane.ol, w.lane.ol ? 2.5 : 0); }
function aim(c) { const w = WD(), ang = finalAng(G.mode === 'motion' ? st.aim * .03 : 0), X = z => st.bx + Math.tan(ang) * (z - .2);
  if (G.kids) { const tz = 2.2 + (G.t * 2.5 % 2.6), p0 = PO(st.bx, .01, .9), p1 = PO(X(tz), .01, tz), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    c.save(); c.translate(p0[0], p0[1]); c.rotate(ang); c.fillStyle = w.hud.tot; c.strokeStyle = '#fff'; c.lineWidth = 3; const ww = 15;
    c.beginPath(); c.moveTo(0, -ww * .45); c.lineTo(len - ww * 1.6, -ww * .45); c.lineTo(len - ww * 1.6, -ww); c.lineTo(len, 0); c.lineTo(len - ww * 1.6, ww); c.lineTo(len - ww * 1.6, ww * .45); c.lineTo(0, ww * .45); c.closePath(); c.globalAlpha = .92; c.fill(); c.stroke(); c.restore(); }
  else { const a = PO(st.bx, 0, .5), q = PO(X(LZ), 0, LZ), col = w.lane.neon ? '#3ef3ff' : w.lane.toy ? INK : '#e2483d'; c.fillStyle = col; c.globalAlpha = .85; c.beginPath(); c.ellipse(q[0], q[1], q[2] * .07, q[2] * .025, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.setLineDash([4, 9]); c.lineDashOffset = -G.t * 30; c.strokeStyle = w.lane.neon ? 'rgba(62,243,255,.7)' : w.lane.toy ? 'rgba(43,33,64,.55)' : 'rgba(42,33,28,.4)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]); }
  hint(c); }
function hint(c) { if ((G.look === 0 || G.look === 1 || G.look === 2) && !G.kids && MUS.live()) return;   /* in Neon and the Jungle, once the music is playing, the corner keys need the space */
  const w = WD(), y = G.H - 118, k = (G.t % 1.6) / 1.6, col = w.hud.ink === '#fff' || w.lane.neon ? '#fff' : w.hud.ink, x = G.W / 2;   /* a little animated picture of what to do */
  c.save(); c.globalAlpha = .85; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (G.mode === 'motion') { const a = -.9 + Math.sin(k * Math.PI) * 1.3; c.save(); c.translate(x - 34, y + 22); c.rotate(a); c.strokeRect(-7, -30, 14, 24); c.restore(); c.globalAlpha = .4; c.beginPath(); c.arc(x - 34, y + 22, 30, -Math.PI * .75, -Math.PI * .2); c.stroke(); }
  else { const yy = y + 20 - k * 34; c.beginPath(); c.arc(x - 34, yy, 7, 0, TAU); c.globalAlpha = 1 - k; c.fill(); c.globalAlpha = .4; c.beginPath(); c.moveTo(x - 34, y + 24); c.lineTo(x - 34, yy + 8); c.stroke(); }
  c.restore(); if (G.kids) return; c.font = `700 13px ${G.font}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.globalAlpha = .85;
  c.fillText(G.mode === 'motion' ? 'Tilt to aim · swing to roll' : 'Swipe up to roll', x - 14, y + 4); c.globalAlpha = .6; c.fillText(G.mode === 'motion' ? 'Drag to move along the line' : 'Slide to line up', x - 14, y + 22); c.globalAlpha = 1; }

/* ================= score ================= */
function mark(c, kind, r, state, H) {   /* the kids' frame markers: flowers, planets or fish, filled in for a strike or spare */
  const full = state === 2, half = state === 1, col = full ? '#ffd23f' : half ? '#ffe9a0' : 'transparent';
  c.lineWidth = 2; c.strokeStyle = H.ink;
  if (kind === 'flower') { c.fillStyle = full ? '#ff5d8f' : half ? '#ffb3cb' : 'transparent'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .45, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = full || half ? '#ffd23f' : 'transparent'; c.beginPath(); c.arc(0, 0, r * .35, 0, TAU); c.fill(); c.stroke(); }
  else if (kind === 'planet') { c.fillStyle = full ? '#7be05a' : half ? '#bff0a8' : 'transparent'; c.beginPath(); c.arc(0, 0, r * .7, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = full ? '#ffd23f' : H.ink; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * .32, -.3, 0, TAU); c.stroke(); }
  else if (kind === 'fish') { c.fillStyle = full ? '#ff8c2a' : half ? '#ffc490' : 'transparent'; c.beginPath(); c.ellipse(-r * .15, 0, r * .75, r * .45, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(r * .5, 0); c.lineTo(r * 1, -r * .4); c.lineTo(r * 1, r * .4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = H.ink; c.beginPath(); c.arc(-r * .5, -r * .08, r * .09, 0, TAU); c.fill(); }
  else { star(c, r); c.fillStyle = col; c.fill(); c.stroke(); } }
function deck(c) { const w = WD(), H = w.hud, r = 5, gap = r * 2.7, x0 = G.W - 14 - gap * 1.5 - r, y0 = G.hudY + 46 + 12 + r, pad = r + 7;
  c.fillStyle = H.box; rr(c, x0 - gap * 1.5 - pad, y0 - pad, gap * 3 + pad * 2, gap * 3 * .87 + pad * 2, 12); c.fill(); if (H.ol) { c.strokeStyle = H.ol; c.lineWidth = 2; c.stroke(); }
  for (let i = 0; i < 10; i++) { const row = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3][i], col = i - [0, 1, 3, 6][row], x = x0 + (col - row / 2) * gap, y = y0 + (3 - row) * gap * .87, upn = st.pins.some(p => p.idx === i && p.up && !p.gone);
    c.beginPath(); c.arc(x, y, r, 0, TAU); if (upn) { c.fillStyle = H.deck; c.fill(); } else { c.strokeStyle = H.dim; c.lineWidth = 1.5; c.stroke(); } } }
/* ================= the alley around the lane (regular worlds): score monitor, video walls, ball return ================= */
const SB = [
  { bez: '#1b1d22', bez2: '#4a4f58', scr: ['#17284e', '#0b1630'], ink: '#fff', dim: 'rgba(255,255,255,.5)', acc: '#ff6b57', tot: '#ffd166', cur: 'rgba(255,107,87,.3)', cell: 'rgba(255,255,255,.07)', mount: '#8a9099', led: ['#0d1830', '#1d3263'], la: '#ff6b57', lb: '#ffd166', balls: ['#169186', '#ff6b57', '#3a5bd6', '#f2b33d'], ret: ['#2a2f38', '#3d424c', '#1d2026'] },
  { bez: '#0b0620', bez2: '#3ef3ff', scr: ['#1a0c42', '#0a0520'], ink: '#efeaff', dim: 'rgba(200,190,255,.55)', acc: '#ff3df0', tot: '#3ef3ff', cur: 'rgba(255,61,240,.28)', cell: 'rgba(62,243,255,.07)', mount: '#3a2a7a', glow: true, led: ['#1a0838', '#3a0f6c'], la: '#ff3df0', lb: '#3ef3ff', balls: ['#ff3df0', '#3ef3ff', '#ffe14d', '#8c6bff'], ret: ['#140c30', '#2a1a5e', '#0b0620'] },
  { bez: '#4a4838', bez2: '#c9a64a', scr: ['#3b3a2c', '#24231a'], ink: '#f3e9c6', dim: 'rgba(243,233,198,.5)', acc: '#e8a33d', tot: '#ffd166', cur: 'rgba(201,166,74,.32)', cell: 'rgba(243,233,198,.07)', mount: '#5b3a1e', led: ['#1f2a1a', '#2f4a28'], la: '#e8a33d', lb: '#7fdc6a', balls: ['#2f9a5a', '#c0392b', '#c9a64a', '#2fa3d6'], ret: ['#4a4838', '#5d5a48', '#2f2e24'] } ];
const SB_TOY = { bez: '#d9964f', bez2: '#f2b56b', scr: ['#fffaf0', '#fff0d0'], ink: INK, dim: 'rgba(43,33,64,.45)', acc: '#ff3d5a', tot: '#5b6cff', cur: '#ffe066', cell: '#fff', mount: '#a86a35', toy: true, led: ['#2b2140', '#40315f'], la: '#ffd23f', lb: '#ff8ad1', balls: ['#ff3d5a', '#5b6cff', '#3fcf8e', '#ffd23f'], ret: ['#5b6cff', '#7d8bff', '#4250e0'] };   /* archived Toy Box scoreboard style */
function pinTri(c, x, y, r, on, a, b) { const gap = r * 2.6; for (let i = 0; i < 10; i++) { const row = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3][i], col = i - [0, 1, 3, 6][row]; c.fillStyle = on(i) ? a : b; c.beginPath(); c.arc(x + (col - row / 2) * gap, y + (1.5 - row) * gap * .87, r, 0, TAU); c.fill(); } }
function led(c, x, y, w, h, main, lane) {   /* the video screen above a lane, like a real alley's masking unit */
  if (w < 6 || h < 3) return; const S = SB[G.look], fs = h * .34, cx = x + w / 2, cy = y + h / 2; c.save(); rr(c, x, y, w, h, Math.min(6, h * .1)); c.clip(); c.fillStyle = grad(c, y, y + h, S.led); c.fillRect(x, y, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (main && h > 10) { const b = st.ban;
    if (b && b.big) { const age = 1 - b.t / b.d; c.save(); c.translate(cx, cy); c.rotate(G.t * .8); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = i % 2 ? S.la : S.lb; c.globalAlpha = .4; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * .09); c.lineTo(w, w * .09); c.fill(); } c.restore(); c.globalAlpha = 1;
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3, d = age * w * .55; c.save(); c.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .6); c.rotate(a + age * 8); c.fillStyle = '#fff'; pinPath(c, h * .045, h * .3); c.fill(); c.restore(); }
      c.font = `800 ${fs * 1.35 * (1 + Math.sin(G.t * 12) * .04)}px ${G.font}`; c.lineWidth = fs * .18; c.strokeStyle = S.la; c.strokeText('STRIKE', cx, cy); c.fillStyle = '#fff'; c.fillText('STRIKE', cx, cy); }
    else if (b) { const k = cl((1 - b.t / b.d) * 5, 0, 1); c.fillStyle = S.la; c.fillRect(x, cy - fs * .85, w * k, fs * 1.7); c.font = `800 ${fs * 1.05}px ${G.font}`; c.fillStyle = '#fff'; c.fillText(b.s.replace('!', '').toUpperCase(), cx, cy); }
    else if (st.ph === 'roll' && st.spd) { c.font = `800 ${fs * 1.3}px ${G.font}`; c.fillStyle = S.lb; c.fillText(Math.round(st.spd * 2.237) + ' MPH', cx, cy); }
    else { c.textAlign = 'left'; c.font = `800 ${fs * .85}px ${G.font}`; c.fillStyle = S.lb; c.fillText('FRAME ' + Math.min(st.frame + 1, NF()), x + w * .07, cy - fs * .5); c.font = `700 ${fs * .65}px ${G.font}`; c.fillStyle = '#fff'; c.fillText('BALL ' + (st.roll + 1), x + w * .07, cy + fs * .55);
      pinTri(c, x + w * .78, cy, h * .085, i => st.pins.some(p => p.idx === i && p.up && !p.gone), S.la, 'rgba(255,255,255,.22)'); } }
  else if (h > 8) { const R = seeded(lane * 31 + 7); c.textAlign = 'left'; c.font = `800 ${fs * .8}px ${G.font}`; c.fillStyle = S.lb; c.fillText('LANE ' + lane, x + w * .07, cy - fs * .5); c.font = `700 ${fs * .7}px ${G.font}`; c.fillStyle = '#fff'; c.fillText(String(96 + (lane * 37) % 70), x + w * .07, cy + fs * .55);
    pinTri(c, x + w * .78, cy, h * .085, () => R() > .35, S.lb, 'rgba(255,255,255,.2)'); }
  c.fillStyle = 'rgba(0,0,0,.2)'; const sp = Math.max(2, h / 28); for (let yy = y; yy < y + h; yy += sp) c.fillRect(x, yy, w, sp * .35);
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .55, y); c.lineTo(x + w * .35, y + h); c.lineTo(x, y + h); c.fill(); c.restore(); }
function ballReturn(c) {   /* the ball return beside the approach, with house balls waiting on the rack */
  const S = SB[G.look], x0 = .74, x1 = 1.06, z0 = -1.3, z1 = .5, top = .36; if (!seen(z1)) return;
  if ((G.look === 0 || G.look === 2) && !KM()) { proDraw(c); return; }   /* Pro Lanes and Jungle: two long ball returns full of balls to play, and the next lanes as keyboards */
  if (G.look === 1) return;   /* in Neon the two ball racks beside the approach take the ball return's place */
  if (G.look === 2) return;   /* in the Jungle the bamboo stands where a ball rack would */ const ol = S.toy ? INK : null;
  box(c, x0, x1, 0, top, Math.max(z0, st.camZ + .4), z1, S.ret[0], S.ret[1], S.ret[2], ol, 2.5);
  if (seen(z1 - .1)) { const hb = PO(x0, top, z1 - .05), he = PO(x1, top + .3, z1 - .05); box(c, x0 + .02, x1 - .02, top, top + .28, z1 - .32, z1, S.ret[2], S.ret[1], S.ret[0], ol, 2); }
  for (let i = 3; i >= 0; i--) { const z = z1 - .5 - i * .27; if (!seen(z - .1)) continue; const [px, py, sc] = PO((x0 + x1) / 2, top + BR * .8, z), r = sc * BR; if (r < 1) continue;
    if (S.glow) { const hg = c.createRadialGradient(px, py, r * .5, px, py, r * 2); hg.addColorStop(0, S.balls[i] + '88'); hg.addColorStop(1, S.balls[i] + '00'); c.fillStyle = hg; c.beginPath(); c.arc(px, py, r * 2, 0, TAU); c.fill(); }
    const g = c.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, S.balls[i]); g.addColorStop(1, shade(S.balls[i], .45)); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); if (ol) { c.strokeStyle = ol; c.lineWidth = 2; c.stroke(); } } }
function monitorFull(c) {   /* the overhead score monitor, hung from the ceiling the way real alleys do it */
  const S = SB[G.look], F = frames(st.rolls), x0 = 8, w = G.W - 16, y0 = G.hudY - 2, h = 112, r = S.toy ? 16 : 10; let tot = 0; F.forEach(f => { if (f.s != null) tot = f.s; });
  c.fillStyle = S.mount; [.2, .8].forEach(k => { const mx = x0 + w * k; if (S.toy) { c.strokeStyle = '#a86a35'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx, y0 + 6); c.stroke(); } else c.fillRect(mx - 3, 0, 6, y0 + 4); });
  c.save(); c.shadowColor = S.glow ? 'rgba(62,243,255,.35)' : 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.shadowOffsetY = S.glow ? 0 : 6; c.fillStyle = S.bez; rr(c, x0, y0, w, h, r); c.fill(); c.restore();
  if (S.toy) { c.strokeStyle = INK; c.lineWidth = 3; rr(c, x0, y0, w, h, r); c.stroke(); c.fillStyle = 'rgba(120,60,20,.25)'; for (let i = 0; i < 6; i++) c.fillRect(x0 + 10 + i * w / 6, y0 + 2, 2, 4); [[x0 + 8, y0 + 8], [x0 + w - 8, y0 + 8], [x0 + 8, y0 + h - 8], [x0 + w - 8, y0 + h - 8]].forEach(([bx, by]) => { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(bx, by, 3.5, 0, TAU); c.fill(); c.stroke(); }); }
  else { c.strokeStyle = S.bez2; c.lineWidth = S.glow ? 1.5 : 1; rr(c, x0 + .5, y0 + .5, w - 1, h - 1, r); c.stroke(); }
  const pd = S.toy ? 12 : 5, ix = x0 + pd, iy = y0 + (S.toy ? 9 : 5), iw = w - pd * 2, ih = h - (S.toy ? 18 : 10); c.save(); rr(c, ix, iy, iw, ih, Math.max(4, r - 5)); c.clip(); c.fillStyle = grad(c, iy, iy + ih, S.scr); c.fillRect(ix, iy, iw, ih); if (S.toy) { c.strokeStyle = INK; c.lineWidth = 2; }
  c.textBaseline = 'middle';
  c.fillStyle = S.acc; rr(c, ix + 6, iy + 5, 44, 15, 4); c.fill(); c.font = `800 9px ${G.font}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('LANE 7', ix + 28, iy + 13);
  c.font = `800 12px ${G.font}`; c.textAlign = 'left'; c.fillStyle = S.ink; c.fillText('YOU', ix + 58, iy + 13); c.font = `700 9px ${G.font}`; c.fillStyle = S.dim; c.fillText(['Easy', 'Normal', 'Hard'][G.diff], ix + 86, iy + 13);
  c.textAlign = 'right'; c.font = `700 8px ${G.font}`; c.fillStyle = S.dim; c.fillText('TOTAL', ix + iw - 44, iy + 13); c.font = `800 19px ${G.font}`; c.fillStyle = S.tot; c.fillText(String(tot), ix + iw - 7, iy + 13);
  const fy = iy + 24, fh = 46, cw = iw / 10;
  F.forEach((fr, i) => { const cx = ix + i * cw, pp = st.pop[i] || 0, nb = i === 9 ? 3 : 2, bs = Math.min(11, (cw - 6) / nb); c.fillStyle = i === st.frame && !G.panel ? S.cur : S.cell; rr(c, cx + 1, fy, cw - 2, fh, 4); c.fill(); if (S.toy) { c.strokeStyle = 'rgba(43,33,64,.35)'; c.lineWidth = 1; c.stroke(); }
    c.font = `700 7px ${G.font}`; c.textAlign = 'left'; c.fillStyle = S.dim; c.fillText(String(i + 1), cx + 4, fy + 7);
    const ms = i < 9 && fr.m[0] === 'X' ? ['', 'X'] : fr.m;
    for (let k = 0; k < nb; k++) { const bx = cx + cw - 2 - (nb - k) * bs, by = fy + 2; c.strokeStyle = S.dim; c.lineWidth = .8; c.strokeRect(bx + .5, by + .5, bs - 1, bs - 1); const m = ms[k]; if (!m) continue; c.font = `800 ${bs * .82}px ${G.font}`; c.textAlign = 'center'; c.fillStyle = m === 'X' ? S.acc : m === '/' ? S.tot : S.ink; c.fillText(m, bx + bs / 2, by + bs / 2 + .5); }
    if (fr.s != null) { c.save(); c.translate(cx + cw / 2, fy + fh * .66); c.scale(1 + pp * .35, 1 + pp * .35); c.font = `800 13px ${G.font}`; c.textAlign = 'center'; c.fillStyle = S.ink; c.fillText(String(fr.s), 0, 0); c.restore(); } });
  const fy2 = fy + fh + 15; c.textAlign = 'left'; c.font = `700 10px ${G.font}`; c.fillStyle = S.dim; c.fillText(st.frame < 10 ? `Frame ${st.frame + 1} · Ball ${st.roll + 1}` : 'Game over', ix + 8, fy2);
  if (st.spd) { c.textAlign = 'center'; c.fillStyle = S.ink; c.fillText('Last ball ' + Math.round(st.spd * 2.237) + ' mph', ix + iw / 2, fy2); }
  pinTri(c, ix + iw - 26, fy2, 2.6, i => st.pins.some(p => p.idx === i && p.up && !p.gone), S.acc, S.dim);
  if (S.glow) { c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = iy; yy < iy + ih; yy += 3) c.fillRect(ix, yy, iw, 1); }
  c.fillStyle = S.toy ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(ix, iy); c.lineTo(ix + iw * .45, iy); c.lineTo(ix + iw * .3, iy + ih); c.lineTo(ix, iy + ih); c.fill(); c.restore(); }
/* the overhead score monitor, hung from the ceiling the way real alleys do it. Slim in every grown-up world. (monitorFull, the older full-size board, is kept in case it's wanted back.) */
function monitor(c) {
  const S = SB[G.look], F = frames(st.rolls), x0 = 8, w = G.W - 16, y0 = G.hudY - 2, h = 62, r = S.toy ? 16 : 10; let tot = 0; F.forEach(f => { if (f.s != null) tot = f.s; });
  c.fillStyle = S.mount; [.2, .8].forEach(k => { const mx = x0 + w * k; if (S.toy) { c.strokeStyle = '#a86a35'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx, y0 + 6); c.stroke(); } else c.fillRect(mx - 3, 0, 6, y0 + 4); });
  c.save(); c.shadowColor = S.glow ? 'rgba(62,243,255,.35)' : 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.shadowOffsetY = S.glow ? 0 : 6; c.fillStyle = S.bez; rr(c, x0, y0, w, h, r); c.fill(); c.restore();
  if (S.toy) { c.strokeStyle = INK; c.lineWidth = 3; rr(c, x0, y0, w, h, r); c.stroke(); c.fillStyle = 'rgba(120,60,20,.25)'; for (let i = 0; i < 6; i++) c.fillRect(x0 + 10 + i * w / 6, y0 + 2, 2, 4); [[x0 + 8, y0 + 8], [x0 + w - 8, y0 + 8], [x0 + 8, y0 + h - 8], [x0 + w - 8, y0 + h - 8]].forEach(([bx, by]) => { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(bx, by, 3.5, 0, TAU); c.fill(); c.stroke(); }); }
  else { c.strokeStyle = S.bez2; c.lineWidth = S.glow ? 1.5 : 1; rr(c, x0 + .5, y0 + .5, w - 1, h - 1, r); c.stroke(); }
  const pd = S.toy ? 12 : 5, ix = x0 + pd, iy = y0 + (S.toy ? 9 : 5), iw = w - pd * 2, ih = h - (S.toy ? 18 : 10); c.save(); rr(c, ix, iy, iw, ih, Math.max(4, r - 5)); c.clip(); c.fillStyle = grad(c, iy, iy + ih, S.scr); c.fillRect(ix, iy, iw, ih); if (S.toy) { c.strokeStyle = INK; c.lineWidth = 2; }
  c.textBaseline = 'middle';
  /* slim on purpose: one row of frames and the total, so the lamps and the lane get the room */
  const TB = 54, fy = iy + 3, fh = ih - 6, cw = (iw - TB - 4) / 10;
  F.forEach((fr, i) => { const cx = ix + i * cw, pp = st.pop[i] || 0, nb = i === 9 ? 3 : 2, bs = Math.min(10, (cw - 5) / nb); c.fillStyle = i === st.frame && !G.panel ? S.cur : S.cell; rr(c, cx + 1, fy, cw - 2, fh, 4); c.fill(); if (S.toy) { c.strokeStyle = 'rgba(43,33,64,.35)'; c.lineWidth = 1; c.stroke(); }
    c.font = `700 7px ${G.font}`; c.textAlign = 'left'; c.fillStyle = S.dim; c.fillText(String(i + 1), cx + 3, fy + 7);
    const ms = i < 9 && fr.m[0] === 'X' ? ['', 'X'] : fr.m;
    for (let k = 0; k < nb; k++) { const bx = cx + cw - 2 - (nb - k) * bs, by = fy + 2; c.strokeStyle = S.dim; c.lineWidth = .8; c.strokeRect(bx + .5, by + .5, bs - 1, bs - 1); const m = ms[k]; if (!m) continue; c.font = `800 ${bs * .82}px ${G.font}`; c.textAlign = 'center'; c.fillStyle = m === 'X' ? S.acc : m === '/' ? S.tot : S.ink; c.fillText(m, bx + bs / 2, by + bs / 2 + .5); }
    if (fr.s != null) { c.save(); c.translate(cx + cw / 2, fy + fh * .7); c.scale(1 + pp * .35, 1 + pp * .35); c.font = `800 12px ${G.font}`; c.textAlign = 'center'; c.fillStyle = S.ink; c.fillText(String(fr.s), 0, 0); c.restore(); } });
  const tx = ix + iw - TB; c.fillStyle = S.cell; rr(c, tx, fy, TB, fh, 4); c.fill();
  c.textAlign = 'center'; c.font = `700 7px ${G.font}`; c.fillStyle = S.dim; c.fillText('TOTAL', tx + TB / 2, fy + 8); c.font = `800 18px ${G.font}`; c.fillStyle = S.tot; c.fillText(String(tot), tx + TB / 2, fy + fh * .52);
  c.font = `700 8px ${G.font}`; c.fillStyle = S.dim; c.fillText(st.spd ? Math.round(st.spd * 2.237) + ' mph' : ['Easy', 'Normal', 'Hard'][G.diff], tx + TB / 2, fy + fh - 7);
  if (S.glow) { c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = iy; yy < iy + ih; yy += 3) c.fillRect(ix, yy, iw, 1); }
  c.fillStyle = S.toy ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(ix, iy); c.lineTo(ix + iw * .45, iy); c.lineTo(ix + iw * .3, iy + ih); c.lineTo(ix, iy + ih); c.fill(); c.restore(); }
/* ---------- the strip along the top (grown-up worlds) ----------
   Where the scoreboard used to sit: the beat's four parts (drums, bass, chords, tune) as switches, a solo, a crash, and the
   score. The scoreboard comes down by itself while a ball is rolling, and the score button shows it until tapped again. */
const TOPK = [{ k: 'part', i: 0, n: 'Drums' }, { k: 'part', i: 1, n: 'Bass' }, { k: 'part', i: 2, n: 'Chords' }, { k: 'part', i: 3, n: 'Tune' }, { k: 'score', n: 'Score' }];
const TOPH = 40;   /* round icon buttons, the size of the ones in the bar above */
function topKeys() { const y0 = G.hudY - 2, d = TOPH, gp = 8, sw = 62;
  return TOPK.map((t, n) => Object.assign({}, t, t.k === 'score' ? { x: G.W - 8 - sw, y: y0, w: sw, h: d } : { x: 8 + n * (d + gp), y: y0, w: d, h: d }, { col: t.col || (t.k === 'part' ? PADC[t.i] : '#cfd5dd') })); }
function topIcon(c, t, cx, cy, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (t.k === 'part' && t.i === 0) { c.ellipse(cx, cy - s * .45, s, s * .35, 0, 0, TAU); c.moveTo(cx - s, cy - s * .45); c.lineTo(cx - s, cy + s * .45); c.ellipse(cx, cy + s * .45, s, s * .35, 0, Math.PI, 0, true); c.lineTo(cx + s, cy - s * .45); c.stroke(); }   /* a drum */
  else if (t.k === 'part' && t.i === 1) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .45, 0, TAU); c.fill(); }   /* a speaker: the low end */
  else if (t.k === 'part' && t.i === 2) { [-1, 0, 1].forEach(k => { c.beginPath(); c.ellipse(cx - k * s * .25, cy - k * s * .6, s * .38, s * .28, -.3, 0, TAU); c.fill(); }); }   /* three notes stacked: a chord */
  else if (t.k === 'part' && t.i === 3) { c.ellipse(cx - s * .35, cy + s * .55, s * .42, s * .32, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .5); c.lineTo(cx + s * .05, cy - s); c.quadraticCurveTo(cx + s * .4, cy - s * .5, cx + s * .8, cy - s * .55); c.stroke(); }   /* one note: the tune */
  else if (t.k === 'solo') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(cx + Math.cos(a) * s * .5, cy + Math.sin(a) * s * .5); c.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); } c.stroke(); c.beginPath(); c.arc(cx, cy, s * .32, 0, TAU); c.fill(); }
  else if (t.k === 'crash') { c.ellipse(cx, cy - s * .2, s * 1.1, s * .3, -.15, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx, cy - s * .2); c.lineTo(cx, cy + s); c.stroke(); }
  c.restore(); }
function topStrip(c) { const S = SB[G.look], found = MUS.M.found, off = found && !MUS.M.on, F = frames(st.rolls); let tot = 0; F.forEach(f => { if (f.s != null) tot = f.s; });
  topKeys().forEach(t => { const on = t.k === 'part' && MUS.live() && MUS.layerOn(t.i), fl = t.k === 'part' ? MUS.flash('l' + t.i) : 0;
    c.save(); c.globalAlpha = off && t.k !== 'score' ? .4 : 1; c.fillStyle = on ? t.col : 'rgba(20,16,34,.62)'; c.shadowColor = on || fl ? t.col : 'rgba(0,0,0,0)'; c.shadowBlur = on ? 12 : fl * 12; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = on ? '#fff' : t.k === 'score' ? 'rgba(255,255,255,.25)' : t.col; c.lineWidth = on ? 2 : 1.3; c.stroke();
    if (fl > .02) { c.globalAlpha = fl * .5; c.fillStyle = t.col; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.globalAlpha = 1; }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (t.k === 'score') { c.font = `800 16px ${G.font}`; c.fillStyle = '#fff'; c.fillText(String(tot), t.x + t.w / 2, t.y + t.h / 2 + 1); }
    else topIcon(c, t, t.x + t.w / 2, t.y + t.h / 2, 9, on ? '#14101f' : t.col); c.restore(); }); }
function topTouch(p) { if (G.kids || !st || st.ph !== 'aim') return false; if (st.sbOn) { const y0 = G.hudY - 2; if (p.y >= y0 && p.y <= y0 + 62) { st.sbOn = false; buzz(6); return true; } return false; }
  if (p.y > G.hudY - 2 + TOPH + 6) return false;
  const t = topKeys().find(q => p.x >= q.x - 2 && p.x <= q.x + q.w + 2 && p.y >= q.y - 4 && p.y <= q.y + q.h + 4); if (!t) return false;
  if (t.k === 'score') { st.sbOn = true; buzz(6); return true; }
  if (MUS.M.found && !MUS.M.on) return true; const cs = curSound();
  MUS.layer(t.i, wDef());
  buzz(8); return true; }
function hud(c) { const w = WD(), H = w.hud, F = frames(st.rolls), n = NF(), y0 = G.hudY;
  if (G.kids) return kidsSign(c);
  if (!G.kids) { const sb = st.sbOn || st.ph !== 'aim'; if (sb) monitor(c); else topStrip(c); if (JAMM()) JAM.draw(c, G.hudY - 2 + (sb ? 66 : TOPH + 6)); return; }
  deck(c); const bw = (G.W - 16) / n, bh = 46;
  F.forEach((fr, i) => { const x = 8 + i * bw, pp = st.pop[i] || 0; c.save(); c.translate(x + bw / 2, y0 + bh / 2); c.scale(1 + pp * .18, 1 + pp * .18); c.translate(-(x + bw / 2), -(y0 + bh / 2));
    c.fillStyle = i === st.frame && !G.panel ? H.cur : H.box; rr(c, x + 1.5, y0, bw - 3, bh, w.lane.toy ? 9 : 7); c.fill(); if (H.ol) { c.strokeStyle = H.ol; c.lineWidth = 2; c.stroke(); } else if (H.glow && i === st.frame) { c.strokeStyle = H.glow; c.lineWidth = 1.5; c.stroke(); }
    c.textBaseline = 'middle'; c.font = `700 8px ${G.font}`; c.textAlign = 'left'; c.fillStyle = H.dim; c.fillText(String(i + 1), x + 5, y0 + 9);
    c.font = `800 11px ${G.font}`; c.textAlign = 'right'; c.fillStyle = H.ink; c.fillText(fr.m.join(' '), x + bw - 5, y0 + 11);
    if (fr.s != null) { c.font = `800 14px ${G.font}`; c.textAlign = 'center'; c.fillStyle = H.tot; c.fillText(String(fr.s), x + bw / 2, y0 + 32); } c.restore(); }); }
function banner(c) { const b = st.ban; if (!b) return; const w = WD(), [fill, edge, style] = w.ban, k = cl(b.t / b.d, 0, 1), age = 1 - k, sc = age < .15 ? .5 + age / .15 * .6 : 1.1 - Math.min(.1, age - .15), a = k < .25 ? k / .25 : 1, z = (b.big ? 56 : 40) * (G.kids ? 1.15 : 1) * Math.min(1, G.W / 390);
  c.save(); c.globalAlpha = a; c.translate(G.W / 2, G.H * .3); c.scale(sc, sc); if (b.big) c.rotate(Math.sin(age * 12) * .04 * (1 - age)); c.font = `${style === 'outline' ? 700 : 800} ${z}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (style === 'outline') { c.lineWidth = z * .22; c.strokeStyle = edge; c.strokeText(b.s, 0, 0); c.fillStyle = fill; c.fillText(b.s, 0, 0); }
  else if (style === 'glow') { c.fillStyle = edge; c.globalAlpha = a * .5; for (let i = 0; i < 3; i++) c.fillText(b.s, rnd(-2, 2), rnd(-2, 2)); c.globalAlpha = a; c.fillStyle = '#fff'; c.fillText(b.s, 0, 0); c.strokeStyle = '#3ef3ff'; c.lineWidth = 1; c.strokeText(b.s, 0, 0); }
  else { c.fillStyle = edge; c.fillText(b.s, 2, 4); c.fillStyle = fill; c.fillText(b.s, 0, 0); }
  if (b.sub) { c.font = `700 18px ${G.font}`; c.fillStyle = w.lane.neon ? '#3ef3ff' : w.hud.ink; c.fillText(b.sub, 0, z * .75); } c.restore(); }
function speed(c) { if (st.ph !== 'roll' || !st.spd || st.t > 2.2) return; const w = WD(), a = cl(st.t * 4, 0, 1) * cl((2.2 - st.t) * 2, 0, 1), mph = Math.round(st.spd * 2.237), loud = G.kids || w.ban[2] === 'outline';
  c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${G.kids ? 40 : 34}px ${G.font}`; c.lineJoin = 'round';
  if (loud) { c.lineWidth = 7; c.strokeStyle = w.lane.ol || INK; c.strokeText(mph + ' mph', G.W / 2, G.H - 128); } c.fillStyle = w.lane.neon ? '#3ef3ff' : loud ? '#ffe066' : w.hud.tot; c.fillText(mph + ' mph', G.W / 2, G.H - 128);
  if (!G.kids) { c.font = `700 14px ${G.font}`; c.fillStyle = loud ? '#fff' : w.hud.ink; c.globalAlpha = a * .9; if (loud) { c.lineWidth = 4; c.strokeStyle = w.lane.ol || INK; c.strokeText(mph < 17 ? 'swing harder for more speed' : mph < 21 ? 'good pace' : mph < 25 ? 'power throw!' : 'full power!', G.W / 2, G.H - 100); } c.fillText(mph < 17 ? 'swing harder for more speed' : mph < 21 ? 'good pace' : mph < 25 ? 'power throw!' : 'full power!', G.W / 2, G.H - 100); } c.restore(); }
function draw(c) { if (!st) return; const w = WD(); c.save(); if (st.shake) c.translate(rnd(-1, 1) * st.shake * 7, rnd(-1, 1) * st.shake * 5); lane(c);
  const dancers = st.dance ? Array.from({ length: 10 }, (_, i) => { const r = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3][i], k = i - [0, 1, 3, 6][r]; return { idx: i, x: (k - r / 2) * .3048, z: LZ + r * .264, up: true, dance: true, wob: .6, ph: i * .7 }; }) : null;   /* every character comes back for a strike dance */
  const b = st.ball || (st.ph === 'aim' ? { x: st.bx, z: .2, rot: 0 } : null), items = (dancers || st.pins.filter(p => !p.gone)).map(p => ({ z: p.z, d: () => drawPinAt(c, p) }));
  if (b) items.push({ z: b.z, d: () => ballD(c, b) }); items.push({ z: LZ - .35, d: () => sweepBar(c) }); items.sort((a, q) => q.z - a.z).forEach(it => it.d());
  if (st.ph === 'aim' && !G.panel) aim(c); c.restore(); if (w.fg) w.fg(c); if (!G.kids) drawLow(c); drawLatch(c); speed(c);
  if (st.flash) { c.fillStyle = w.lane.neon ? `rgba(255,61,240,${st.flash * .25})` : `rgba(255,255,255,${st.flash * .35})`; c.fillRect(0, 0, G.W, G.H); }
  if (st.fx) drawFx(c); drawP(c); hud(c); banner(c); }


/* ---------- keep it going: hold any key for about a second and it repeats its own little part in
   time and in key with the beat (a drum keeps its beat, a note becomes an arpeggio from that note, a chord a rhythm). Do it again
   to stop it. A key that is repeating glows softly on the beat. ---------- */
let LAST = null; const LATCH = {};
const DRUMPAT = ['x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', '..x...x...x..x.x'];
const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };
const bassPat = d => { const a = d % 10; return `${a}..${a}..${a}.${a}..${a}..${a}.`; };
const wDef = () => (IWORLD[wk()] || {}).def || 'synthwave';
const JAMM = () => !KM() && G.gm === 1;   /* the Jam challenge mode */
const keyLast = (id, spec, x, y, r, col) => { LAST = { id, spec, x, y, r: r || 22, col: col || '#fff' }; if (JAMM()) JAM.press(id); };
function latchToggle(k) { if (!k.spec || !k.spec.v || !KIT[k.spec.v]) return; const on = MUS.riff('lt' + k.id, wDef(), k.spec); if (on) LATCH[k.id] = k; else delete LATCH[k.id]; buzz(on ? [10, 40, 10] : 20); }
function drawLatch(c) { if (!st || st.ph !== 'aim') return; for (const id in LATCH) { if (!MUS.riffOn('lt' + id)) { delete LATCH[id]; continue; } const k = LATCH[id], bt = MUS.riffBeat('lt' + id);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(k.x, k.y, 0, k.x, k.y, k.r * .9); g.addColorStop(0, k.col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .18 + bt * .4; c.fillStyle = g; c.beginPath(); c.arc(k.x, k.y, k.r * .9, 0, TAU); c.fill(); c.restore(); } }

/* ---------- the Neon floor grid as an instrument ----------
   Beside the lane, the grid's squares light up under the ball as it rolls. While you aim they are playable: on the left, the
   inner column switches the groove's drums, bass, chords and melody on and off, and the outer column plays drum hits; on the
   right, eight notes, always in key. Before anyone has found the music, only the left squares glow (the ball rack stands on the right); once found, the rack makes way for the notes. */
/* the same four part icons as on the Neon Grid, so the beat's switches look alike everywhere: drums, bass, chords, tune */
function partGlyph(c, i, cx, cy, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.5, s * .22); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (i === 0) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); } else if (i === 1) { for (let k = 0; k <= 12; k++) c.lineTo(cx - s * 1.2 + k * s * .2, cy + Math.sin(k * .9) * s * .7); c.stroke(); }
  else if (i === 2) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s, cy + k * s * .6); c.lineTo(cx + s, cy + k * s * .6); }); c.stroke(); } else { c.arc(cx - s * .35, cy + s * .55, s * .4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .55); c.lineTo(cx + s * .05, cy - s); c.lineTo(cx + s * .7, cy - s * .7); c.stroke(); }
  c.restore(); }
const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], NOTEC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0', '#ff6fb5', '#ffe14d', '#7dff6a'];
const XS = [.95, 1.5, 2.6], ZS = [.8, 2, 3.4, 5, 7.4];   /* sized so each square is as big as the view allows */
function cells() { const out = []; [-1, 1].forEach(s => { for (let c = 0; c < 2; c++) for (let r = 0; r < 4; r++) {
  if (c === 1 && r < 2) continue;   /* the outer squares nearest the camera fall off the screen edge, so they are left out */
    const x0 = s * XS[c], x1 = s * XS[c + 1], kind = s < 0 ? 'lo' : 'note', i = s < 0 ? (c === 0 ? r : 2 + r) : (c === 0 ? r : 2 + r);   /* Neon's floor is all notes: low ones on the left, the tune on the right */
  out.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: ZS[r], z1: ZS[r + 1], kind, i, col: kind === 'lo' ? NOTEC[(i + 5) % NOTEC.length] : kind === 'layer' ? PADC[r] : kind === 'drum' ? PADC[(r + 1) % 4] : NOTEC[i] }); } });
  /* a strip of squares right along each edge of the lane, down towards the pins: chords on the left, the tune on the right */
  const ZE = [.8, 2, 3.4, 5, 7.4, 10.2]; [-1, 1].forEach(s => { for (let r = 0; r < ZE.length - 1; r++) { const x0 = s * .69, x1 = s * .925;
    out.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: ZE[r], z1: ZE[r + 1], kind: s < 0 ? 'perc' : 'hi', i: r, col: s < 0 ? ['#ff9f43', '#ffe14d', '#7dff6a', '#3ef3ff', '#ff3df0', '#c86bff'][r] : ['#ffffff', '#c6f0ff', '#ffd6f5', '#fff3b0', '#d6ffd0', '#e0d6ff'][r] }); } });
  return out; }
/* left strip: the chord of the moment, six ways (stab, rolled, with its bass, an octave up, rolled up high, low with bass);
   right strip: the tune, an octave above the floor keys, in the same sound */
const EDGEC = [{}, { roll: true }, { bass: true }, { oct: 1 }, { oct: 1, roll: true }, { oct: -1, bass: true }],
  EDGEP = ['x.......x.......', 'x...x...x...x...', 'x..x..x...x.x...', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.', 'x...........x...'];
const CELLS = cells();
const cellPts = q => [[q.x0 + .03, 0, q.z0 + .04], [q.x1 - .03, 0, q.z0 + .04], [q.x1 - .03, 0, q.z1 - .04], [q.x0 + .03, 0, q.z1 - .04]].map(p => PO(p[0], p[1], p[2]));
/* distance from a point to a square's outline, so a finger that lands just beside a small far square still plays it */
function edgeD(x, y, pts) { let d = 1e9; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = cl(((x - ax) * vx + (y - ay) * vy) / L, 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return d; }
function inPoly(x, y, pts) { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; }
const padsLive = () => !KM() && G.look === 1 && st && st.ph === 'aim' && !(st.intro > 0);
function padTouch(p) { if (!padsLive() || (MUS.M.found && !MUS.M.on)) return false;
  let q = null, best = 22; for (const k of CELLS) { if (!seen(k.z0) || (!MUS.M.found && k.kind === 'note')) continue; const pts = cellPts(k); if (inPoly(p.x, p.y, pts)) { q = k; break; } const d = edgeD(p.x, p.y, pts); if (d < best) { best = d; q = k; } }
  if (q) {
    const cs = curSound(), m = cellPts(q), cx = (m[0][0] + m[2][0]) / 2, cy = (m[0][1] + m[2][1]) / 2;
    if (q.kind === 'perc') { const sp = EDGEC[q.i]; MUS.chordHere(cs.c, Object.assign({ gain: 1.4, fk: 'pc' + q.i }, sp)); keyLast('pc' + q.i, { kind: 'c', v: cs.c, oct: sp.oct || 0, pat: EDGEP[q.i], gain: .7 }, cx, cy, 20, q.col); }
    else if (q.kind === 'hi') { MUS.hit(4 + q.i, 'synthwave', cs.v, 1, 'ph' + q.i, 1.3); keyLast('ph' + q.i, { kind: 'n', v: cs.v, pat: arpPat(q.i), oct: 1, gain: .55 }, cx, cy, 20, q.col); }
    else if (q.kind === 'lo') { MUS.hit(4 + q.i, 'synthwave', cs.v, -1, 'pl' + q.i, 1.3); keyLast('pl' + q.i, { kind: 'n', v: cs.v, pat: arpPat(q.i), oct: -1, gain: .55 }, cx, cy, 24, q.col); }
    else if (q.kind === 'layer') MUS.layer(q.i, 'synthwave'); else MUS.hit(q.kind === 'drum' ? q.i : 4 + q.i, 'synthwave', q.kind === 'note' ? cs.v : cs.d && cs.d[q.i]);
    if (q.kind === 'drum') keyLast('gd' + q.i, { kind: 'h', v: (cs.d && cs.d[q.i]) || ['hk', 'ds', 'chh', 'clap'][q.i], pat: DRUMPAT[q.i], gain: .8 }, cx, cy, 24, q.col); else if (q.kind === 'note') keyLast('gn' + q.i, { kind: 'n', v: cs.v, pat: arpPat(q.i), gain: .5 }, cx, cy, 24, q.col); for (let k = 0; k < 8; k++) { const a = rnd(0, TAU), v = rnd(60, 160); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .5, L: .5, r: 0, vr: 0, sz: 3, k: 'spark', col: q.col }); }
    buzz(8); return true; }
  return false; }
/* Neon also has squares in the two bottom corners, under the thumbs: four bass notes on the left, eight high notes on the
   right, an octave above the side notes. The middle stays clear for the ball. */
const lowLive = () => !KM() && st && st.ph === 'aim' && !(st.intro > 0) && !st.trophy;
function lowKeys() { const W = G.W, H = G.H, y0 = H * .64, y1 = H - 74, out = [], vp = [W / 2, H * .43 - 40];
  const mk = (x0, x1, a, b, kind, i, col) => { const s = (a - vp[1]) / (b - vp[1]), cx = (x0 + x1) / 2, w1 = x1 - x0, w0 = w1 * s, cx0 = vp[0] + (cx - vp[0]) * s;
    out.push({ kind, i, col, pts: [[cx0 - w0 / 2, a], [cx0 + w0 / 2, a], [cx + w1 / 2, b], [cx - w1 / 2, b]] }); };
  const rh = (y1 - y0) / 4, rh2 = (y1 - y0 - 40) / 2;
  if (G.look !== 1) {   /* Pro Lanes and Jungle: smaller keys, three across, so there are more: twelve notes on the right, six on the left */
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) mk(W - 142 + k * 44, W - 142 + k * 44 + 40, y0 + r * rh, y0 + r * rh + rh - 6, 'hi', (3 - r) * 3 + k, NOTEC[((3 - r) * 3 + k) % NOTEC.length]);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) mk(8 + k * 44, 8 + k * 44 + 40, y0 + 40 + r * rh2, y0 + 40 + r * rh2 + rh2 - 6, 'bass', r * 3 + k, PADC[(r * 3 + k + 2) % 4]);
  } else {
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) mk(W - 142 + k * 68, W - 142 + k * 68 + 62, y0 + r * rh, y0 + r * rh + rh - 6, 'hi', (3 - r) * 2 + k, NOTEC[(3 - r) * 2 + k]);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) mk(8 + k * 68, 8 + k * 68 + 62, y0 + 40 + r * rh2, y0 + 40 + r * rh2 + rh2 - 6, 'bass', r * 2 + k, PADC[(r * 2 + k + 2) % 4]); }
  /* in Motion the ball needs no finger, so the strip between the corners under it plays too: four chords */
  if (G.mode === 'motion') { const mx0 = 146, mw = (W - 292 - 6) / 2, my0 = y0 + 52, mh = (y1 - my0) / 2; for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) mk(mx0 + k * (mw + 6), mx0 + k * (mw + 6) + mw, my0 + r * mh, my0 + r * mh + mh - 6, 'mid', r * 2 + k, ['#ffe14d', '#ff8a3d', '#7dff6a', '#3ef3ff'][r * 2 + k]); }
  return out; }
function lowTouch(p) { if (!lowLive() || (MUS.M.found && !MUS.M.on)) return false; const k = lowKeys().find(q => inPoly(p.x, p.y, q.pts)); if (!k) return false;
  const cx = (k.pts[0][0] + k.pts[2][0]) / 2, cy = (k.pts[0][1] + k.pts[2][1]) / 2, BD = G.look === 1 ? [4, 5, 0, 2] : [-1, -2, -3, 0, 2, 4];   /* Pro Lanes: kick, snare, clap on top; three bass notes below */   /* Neon: four bass notes, higher on top; Pro Lanes: kick and snare on top */   /* bottom-left: KICK, SNARE, then the bass: the chord's root and the next note up */
  /* the middle four play whatever chord the music is on, four ways, so they always fit the notes on the right */
  if (k.kind === 'mid') { const sp = [{}, { roll: true }, { bass: true }, { oct: 1 }][k.i], v = G.look === 0 ? curSound().v : curSound().c; MUS.chordHere(v, Object.assign({ gain: 1.2, fk: 'm' + k.i }, sp)); keyLast('lm' + k.i, { kind: 'c', v, oct: sp.oct || 0, pat: ['x...x...x...x...', 'x.......x.......', 'x..x..x...x.x...', '..x...x...x...x.'][k.i], gain: .6 }, cx, cy, 30, k.col); }
  else if (k.kind === 'bass' && BD[k.i] === -3) { const v = KIT.clap ? 'clap' : 'snap'; MUS.hit(1, wDef(), v, 0, 'b' + k.i, 1.5); keyLast('clap', { kind: 'h', v, pat: '....x.......x..x', gain: 1 }, cx, cy, 30, k.col); }
  else if (k.kind === 'bass' && BD[k.i] === -2) { const cs = curSound(), v = (cs.d && cs.d[1]) || (KIT.asnare ? 'asnare' : 'clap'); MUS.hit(1, wDef(), v, 0, 'b' + k.i, 1.6); keyLast('snare', { kind: 'h', v, pat: '....x.......x...', gain: 1.1 }, cx, cy, 30, k.col); }
  else if (k.kind === 'bass' && BD[k.i] < 0) { const kv = G.look === 0 && KIT.akick ? 'akick' : KIT.hk ? 'hk' : 'k808'; MUS.hit(0, wDef(), kv, 0, 'b' + k.i, 1.8); keyLast('kick', { kind: 'h', v: kv, pat: 'x...x...x...x...', gain: 1.3 }, cx, cy, 30, k.col); }
  else if (k.kind === 'bass') { const v = KIT.upright ? 'upright' : 'sbass'; MUS.hit(4 + BD[k.i], wDef(), v, -1, 'b' + k.i, 1.5); keyLast('lb' + k.i, { kind: 'n', v, pat: bassPat(BD[k.i]), oct: -1, gain: 1.1 }, cx, cy, 30, k.col); }
  else if (G.look !== 1) { const d = k.i % 5, o = 1 + Math.floor(k.i / 5) - 1; MUS.hit(4 + d, wDef(), curSound().v, o, 'h' + k.i); keyLast('lh' + k.i, { kind: 'n', v: curSound().v, pat: arpPat(d), oct: o, gain: .45 }, cx, cy, 24, k.col); }   /* twelve notes climbing the scale, five to an octave */
  else { MUS.hit(4 + k.i, wDef(), curSound().v, 1, 'h' + k.i); keyLast('lh' + k.i, { kind: 'n', v: curSound().v, pat: arpPat(k.i), oct: 1, gain: .45 }, cx, cy, 30, k.col); } for (let n = 0; n < 8; n++) { const a = rnd(0, TAU), v = rnd(60, 160); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .5, L: .5, r: 0, vr: 0, sz: 3, k: 'spark', col: k.col }); }
  buzz(8); return true; }
function drawLow(c) { if (!lowLive() || (MUS.M.found && !MUS.M.on)) return; const found = MUS.M.found; c.save(); c.globalCompositeOperation = G.look !== 1 ? 'source-over' : 'lighter';
  lowKeys().forEach((q, n) => { const fl = MUS.flash((q.kind === 'bass' ? 'b' : q.kind === 'mid' ? 'm' : 'h') + q.i), a = Math.min(.9, (!found ? .06 + .06 * (.5 + .5 * Math.sin(G.t * 2.2 + n * .7)) : .14) + fl * .7);
    c.beginPath(); q.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = q.col; c.globalAlpha = a; c.fill(); c.globalAlpha = Math.min(1, a + (found ? .45 : .15)); c.strokeStyle = q.col; c.lineWidth = 2; c.stroke(); });
  c.restore(); }
/* the Neon sun's stripes are a chord instrument: each band between the dark bars plays a chord, from home at the top down the
   scale; slide down or up the sun to run through them */
const SPOTX = [-1.75, -1.25, -.75, -.25, .25, .75, 1.25, 1.75], SPOTX2 = [-2, -1.5, -1, -.5, .5, 1, 1.5, 2], SPOTZ = 5, SPOTY = 2.5, SPOTY2 = 2.12, SPOTN = new Array(16).fill(0), SPOTF = new Array(16).fill(0);
/* two rows of lights: the top row steps up and down an arpeggio; the lower row, hung between them, answers with a tune that steps down */
const spotPts = () => SPOTX.map((x, i) => [x, SPOTY, i]).concat(SPOTX2.map((x, i) => [x, SPOTY2, 8 + i])).map(([x, y, i]) => { const p = PO(x, y, SPOTZ); return { i, x: p[0], y: p[1], r: Math.max(14, p[2] * .12) }; });
function spotTouch(p) { if (G.look !== 1 || G.kids || !padsLive() || (MUS.M.found && !MUS.M.on) || SPOTZ < st.camZ + 2.4) return false; const q = spotPts().find(k => Math.hypot(p.x - k.x, p.y - k.y) < k.r + 3); if (!q) return false;
  if (q.i >= 8) { const j = q.i - 8, n = SPOTN[q.i]++, deg = (j % 4) + 4 - [0, 1, 2, 4][n % 4], v = curSound().v; MUS.hit(4 + cl(deg, 0, 7), 'synthwave', v, j >= 4 ? 1 : 0, 's' + q.i, 1.1); SPOTF[q.i] = 1;
    keyLast('sp' + q.i, { kind: 'n', v, pat: `${(j % 4) + 4}...${(j % 4) + 3}.${(j % 4) + 2}...${j % 4}...${(j % 4) + 2}.`, oct: j >= 4 ? 1 : 0, gain: .5 }, q.x, q.y, q.r, j % 2 ? '#ffe14d' : '#7dff6a'); buzz(6); return true; }
  const n = SPOTN[q.i]++, step = [0, 2, 4, 2][n % 4] + (n % 8 >= 4 ? 1 : 0), deg = (q.i % 4) + step;   /* up and down the chord, a step further each tap */
  MUS.hit(4 + (deg % 8), 'synthwave', curSound().a, (q.i >= 4 ? 1 : 0) + Math.floor(deg / 8), 's' + q.i); SPOTF[q.i] = 1; keyLast('sp' + q.i, { kind: 'n', v: curSound().a, pat: arpPat(q.i % 4), oct: q.i >= 4 ? 1 : 0, gain: .45 }, q.x, q.y, q.r, (q.i % 2 ? '#3ef3ff' : '#ff3df0')); buzz(6); return true; }
/* ---------- Pro Lanes: the whole alley plays ----------
   A long ball return runs down each side of the lane, full of house balls: every ball is a note, low ones on the left (the
   left hand's bass line), high ones on the right. The next lane on each side is a keyboard of wooden squares: chords on the
   left, notes on the right. The lamps above and the keys at the bottom corners play as before. Hold anything to keep it going. */
const PRO_Z = [-.95, -.45, .05, .6, 1.2, 1.9, 2.7, 3.65], PRO_X = .86, PRO_END = 4.05;
const PROBC = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#6a4c93', '#ff6fb5', '#3d5a80'];
const proLive = () => !KM() && (G.look === 0 || G.look === 2) && st && st.ph === 'aim' && !(st.intro > 0) && !st.trophy;
/* the side of each ball return that faces the lane is a row of lit panels, one under each ball: chords on the left, notes on the right */
/* the next lane on each side is a grid of squares set into the wood, like Neon's floor: chords on the left lane, notes on the right */
const PRO_CELLS_GRID = (() => { const out = [], ZR = [.8, 2, 3.4, 5, 7.4], XR = [1.08, 1.62, 2.3]; [-1, 1].forEach(s => { for (let col = 0; col < 2; col++) for (let r = 0; r < 4; r++) { const a = s * XR[col], b = s * XR[col + 1], i = col * 4 + r;
  out.push({ s, x0: Math.min(a, b), x1: Math.max(a, b), z0: ZR[r], z1: ZR[r + 1], kind: s < 0 ? 'chd' : 'nt', i, col: s < 0 ? ['#ffd166', '#f4a261', '#ef476f', '#c77dff', '#4cc9f0', '#80ed99', '#ffb3c6', '#ffe066'][i] : NOTEC[i] }); } }); return out; })();
const proCellPts = q => [[q.x0 + .04, .003, q.z0 + .06], [q.x1 - .04, .003, q.z0 + .06], [q.x1 - .04, .003, q.z1 - .06], [q.x0 + .04, .003, q.z1 - .06]].map(p => PO(p[0], p[1], p[2]));
const PRO_CELLS = [];   /* the lane grids gave way to the ball racks; PRO_CELLS_GRID keeps them for later */
const PRO_H = .13;   /* the ball returns sit low, the balls just above the floor */
/* beside each return, two more racks of balls lie on rails over the next lane: on the left, loops you switch on and off
   (beats, bass lines, chord and tune riffs); on the right, crescendos that climb from the chord the music is on */
const PRO_RK = [1.3, 1.72], PRO_RZ = [-.6, -.1, .45, 1.05, 1.75, 2.55, 3.45, 4.5];
/* the loops (circle marks): most of them bring in harmony and flow that start a song for you, a few are percussion */
const PRO_LOOPS = [{ kind: 'c', v: 'pad', pat: 'x...............', gain: .5 }, { kind: 'n', v: 'upright', pat: '0..0.4..2..0.4..', oct: -1, gain: 1 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.4.2.0.2.', oct: 1, gain: .4 },
  { kind: 'c', v: 'rhodes', pat: '..x...x...x..x..', gain: .5 }, { kind: 'n', v: 'lead', pat: '4...5.4.2...0...', gain: .4 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .35 },
  { kind: 'c', v: 'strings', pat: 'x.......x.......', gain: .45 }, { kind: 'n', v: 'b808', pat: '0..0..0...0.0..4', oct: -1, gain: 1.2 }, { kind: 'c', v: 'organ', pat: '..x...x...x...x.', gain: .45 },
  { kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 }, { kind: 'n', v: 'rhodes', pat: '9.7...5.4...2...', gain: .4 }, { kind: 'n', v: 'sbass', pat: '0...0...0...0...', oct: -2, gain: 1 },
  { kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'h', v: 'clap', pat: '....x.......x...', gain: .7 }, { kind: 'h', v: 'tamb', pat: '.x.x.x.x.x.x.x.x', gain: .4 }, { kind: 'h', v: 'rim', pat: 'x..x..x..x..x.x.', gain: .5 }];
/* the Jungle's band: marimba, thumb piano, log drum, steel, oud, reed, with a few hand-drum grooves */
const JNG_LOOPS = [{ kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 }, { kind: 'n', v: 'kal', pat: '0..2..4.2..0....', oct: 1, gain: .45 }, { kind: 'n', v: 'logd', pat: '0...0.0...0.2...', oct: -1, gain: 1 },
  { kind: 'n', v: 'steel', pat: '4.2.0...2.4.7...', oct: 1, gain: .4 }, { kind: 'c', v: 'marim', pat: 'x..x..x.x..x..x.', gain: .4 }, { kind: 'n', v: 'upright', pat: '0..0..4.0..0..2.', oct: -1, gain: 1 },
  { kind: 'n', v: 'reed', pat: '7...5.4.........', gain: .35 }, { kind: 'c', v: 'pad', pat: 'x...............', gain: .45 }, { kind: 'n', v: 'oud', pat: '0.1.2.4.2.1.0...', gain: .4 },
  { kind: 'n', v: 'bell', pat: '..7...9...7...4.', oct: 1, gain: .3 }, { kind: 'c', v: 'kal', pat: '.x.x.x.x.x.x.x.x', gain: .3 }, { kind: 'n', v: 'sbass', pat: '0.......0.......', oct: -2, gain: 1 },
  { kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'h', v: 'bongoH', pat: 'x.x..x.x..x.x...', gain: .5 }, { kind: 'h', v: 'tamb', pat: '.x.x.x.x.x.x.x.x', gain: .4 }, { kind: 'h', v: 'cow', pat: 'x..x..x...x..x..', gain: .4 }];
/* one loop in four reshapes the beat itself instead: a minor turn, a gospel turn, a lift in key, harmony on every note, an answer to every phrase */
const MODK = ['minor', 'harm', 'gospel', 'call', 'lift'];
function loopSlot(k) { const j = k.j != null ? k.j : (k.k || 0) + (k.r || 0) * 6, li = (j + (k.kind === 'loop2' ? 6 : 0) + (k.t === 'wall' ? 0 : k.t === 'ceil' ? 3 : k.t === 'gourd' ? 2 : 1) + (k.row || 0) * 5) % 16;
  return li % 4 === 1 ? { mod: MODK[Math.floor(li / 4) % MODK.length] } : { li, L: G.look === 2 ? JNG_LOOPS : PRO_LOOPS }; }
const PRO_RISE = [[0, 1, 2, 3], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 2, 4], [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 7], [0, 1, 3, 4, 6, 7], [0, 3, 1, 4, 2, 5, 3, 6]];
/* (the old two-rack ball layout gave way to four lanes of balls, below) */
/* ---------- Pro Lanes, the whole room plays (Dec 2026) ----------
   Four lanes of balls run down each side of the alley to the back wall, every ball a key; the strips along the lane are cut
   into segments you slide a finger along; the side walls carry panels; track lights cross the ceiling, each bar a rolled chord
   and each spot on it a note. All of it follows the sound pack picked in the music panel. */
const PRO_ROWS = [.86, 1.24, 1.62, 2.0], PRO_BZ = (() => { const z = []; let step = .6; for (let v = -.9; v < 17.6; v += step, step *= 1.13) z.push(+v.toFixed(2)); return z; })();   /* spaced wider the further back, so they stay apart on screen */
const PRO_KIND = [['bass', 'loop', 'chord', 'loop2'], ['hi', 'rise', 'arp', 'roll']];   /* left side, right side; row 0 is the ball return */
const PRO_TRACK = [2.2, 3.8, 5.6, 7.8, 10.4, 13.6], PRO_TY = 2.7, PRO_SPOTS = 6, PRO_WALL = 2.55, PRO_GSEG = 1.1;
const PROC = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#6a4c93', '#ff6fb5', '#3d5a80'];
/* the four lanes on each side are rows of flat panels set into the floor, running back to the end of the room */
function proBalls() { const out = []; [-1, 1].forEach((s2, side) => PRO_ROWS.forEach((x, row) => PRO_BZ.forEach((z, j) => { const z1 = (PRO_BZ[j + 1] || z + 1) - .06; if (!seen(z + .02)) return; const xa = s2 * (x - .17), xb = s2 * (x + .17);
  const pts = [[Math.min(xa, xb), .004, z + .02], [Math.max(xa, xb), .004, z + .02], [Math.max(xa, xb), .004, z1], [Math.min(xa, xb), .004, z1]].map(q => PO(q[0], q[1], q[2])); if (pts[0][1] - pts[3][1] < 5) return;   /* too thin to pick: left out */
  let kind = PRO_KIND[side][row]; if (['bass', 'hi', 'arp'].includes(kind) && j % 4 === 3) kind = side ? 'rise' : 'loop';   /* a surprise among the notes */
  out.push({ t: 'ball', side, s: s2, row, j, z, pts, id: 'pb' + side + row + '_' + j, kind, col: PROC[(j + row * 3 + side * 5) % 8] }); }))); return out; }
const proGut = () => { const out = []; [-1, 1].forEach((s2, side) => { for (let k = 0; k * PRO_GSEG < 18; k++) { const z0 = k * PRO_GSEG + .05, z1 = (k + 1) * PRO_GSEG - .05; if (!seen(z0)) continue; const xa = s2 * LW, xb = s2 * (LW + .14);
  out.push({ t: 'gut', side, j: k, z: z0, id: 'pg' + side + '_' + k, col: PROC[(k * 3 + side) % 8], pts: [[xa, .004, z0], [xb, .004, z0], [xb, .004, z1], [xa, .004, z1]].map(q => PO(q[0], q[1], q[2])) }); } }); return out; };
const proWall = () => { const out = []; [-1, 1].forEach((s2, side) => [0, 1].forEach(lv => { for (let k = 0; ; k++) { const z0 = 4 + k * 1.35, z1 = z0 + 1.2; if (z0 > 18) break; if (!seen(z0)) continue; const y0 = .25 + lv * .85, y1 = y0 + .75, x = s2 * PRO_WALL;
  out.push({ t: 'wall', side, lv, j: k, z: z0, id: 'pw' + side + lv + '_' + k, col: PROC[(k + lv * 4 + side * 2) % 8], kind: !side && !lv ? 'loop' : undefined, pts: [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]].map(q => PO(q[0], q[1], q[2])) }); } })); return out; };
const PRO_CZ = (() => { const z = []; let step = .7; for (let v = 1.2; v < 17; v += step, step *= 1.14) z.push(+v.toFixed(2)); return z; })(), PRO_CY = 3.09;
/* the ceiling is a grid of light tiles, six across, running back like the floor: notes that climb across and further away */
const proCeil = () => { const out = []; PRO_CZ.forEach((z, r) => { const z1 = (PRO_CZ[r + 1] || z + 1) - .07; if (!seen(z)) return; for (let k = 0; k < 6; k++) { const xa = -2.4 + k * .8 + .04, xb = xa + .72;
  const pts = [[xa, PRO_CY, z], [xb, PRO_CY, z], [xb, PRO_CY, z1], [xa, PRO_CY, z1]].map(q => PO(q[0], q[1], q[2])); if (Math.abs(pts[3][1] - pts[0][1]) < 4) continue; out.push({ t: 'ceil', r, k, z, id: 'pc' + r + '_' + k, pts, col: PROC[(k + r * 2) % 8], kind: (k + r) % 5 === 2 ? ((r & 1) ? 'rise' : 'loop') : undefined }); } }); return out; };
/* the back wall above the screens: a row of crescendos, and below it chords that hold, with two solo tiles in the middle */
const proBack = () => { const out = [], z = LZ + 1.18; [0, 1].forEach(lv => { for (let k = 0; k < 8; k++) { const xa = -2.4 + k * .6 + .03, xb = xa + .54, y0 = lv ? 1.98 : 1.5, y1 = y0 + .42;
  out.push({ t: 'back', lv, k, z, id: 'pk' + lv + '_' + k, pts: [[xa, y1, z], [xb, y1, z], [xb, y0, z], [xa, y0, z]].map(q => PO(q[0], q[1], q[2])), col: PROC[(k * 3 + lv) % 8] }); } }); return out; };
const proTracks = () => { const out = []; PRO_TRACK.forEach((z, b) => { if (!seen(z)) return; const a = PO(-2.3, PRO_TY, z), e = PO(2.3, PRO_TY, z), th = Math.max(5, a[2] * .05);
  out.push({ t: 'bar', b, z, id: 'pt' + b, pts: [[a[0], a[1] - th / 2], [e[0], e[1] - th / 2], [e[0], e[1] + th / 2], [a[0], a[1] + th / 2]], col: '#fff3d6' });
  for (let k = 0; k < PRO_SPOTS; k++) { const x = -1.9 + k * 3.8 / (PRO_SPOTS - 1), p = PO(x, PRO_TY - .08, z); out.push({ t: 'spot', b, k, z, x: p[0], y: p[1] + th * .4, r: Math.max(6, p[2] * .07), id: 'ps' + b + '_' + k, col: PROC[(k + b * 2) % 8] }); } }); return out; };
const proKeys = () => G.look === 2 ? [].concat(jGourds(), JPY, proBalls(), proGut(), proWall()) : [].concat(proCeil(), proBack(), proBalls(), proGut(), proWall());
function proHit(p) { let best = null, bd = 1e9; proKeys().forEach(k => { if (k.pts) { if (inPoly(p.x, p.y, k.pts)) { const d = 0; if (d < bd) { bd = d; best = k; } } else { const d = edgeD(p.x, p.y, k.pts) + 4; if (d < 10 && d < bd) { bd = d; best = k; } } }
  else { const d = Math.hypot(p.x - k.x, p.y - k.y) - k.r; if (d < 8 && d < bd) { bd = d; best = k; } } }); return best; }
const proSlides = k => k && ['bass', 'hi', 'arp', 'chord', 'roll', 'note', 'note2', 'stair'].includes(k.kind) || (k && k.t === 'pyr' && k.kind !== 'solo') || (k && (k.t === 'gut' || k.t === 'spot' || k.t === 'wall' || k.t === 'ceil' || k.t === 'back'));
function proPlay(k, slid) { if (JAMM()) JAM.press(k.id); const cs = curSound(), IW = IWORLD[0], def = IW.def, cx = k.x != null ? k.x : (k.pts[0][0] + k.pts[2][0]) / 2, cy = k.y != null ? k.y : (k.pts[0][1] + k.pts[2][1]) / 2;
  if (k.t === 'gourd' && slid) return;
  const note = (n, v, base, gain) => { const d = n % 5, o = Math.min(2, base + Math.floor(n / 5)); MUS.hit(4 + d, def, v, o, k.id, gain || 1.2); if (!slid) keyLast(k.id, { kind: 'n', v, pat: arpPat(d), oct: o, gain: .5 }, cx, cy, 20, k.col); };
  const chord = (sp, v) => { MUS.chordHere(v, Object.assign({ gain: 1.1, fk: k.id }, sp)); if (!slid) keyLast(k.id, { kind: 'c', v, oct: sp.oct || 0, pat: sp.roll ? 'x..x..x...x.x...' : 'x...x...x...x...', gain: .55 }, cx, cy, 20, k.col); };
  const SP = [{}, { roll: true }, { bass: true }, { oct: 1 }, { oct: 1, roll: true }, { oct: -1, bass: true }], j = k.j != null ? k.j : (k.k || 0) + (k.r || 0) * 6;
  if (k.kind === 'loop' || k.kind === 'loop2') { if (slid) return; const sl = loopSlot(k); if (sl.mod) { MUS.modToggle(sl.mod); MUS.M.flash[k.id] = 1; return; } const sp = Object.assign({}, sl.L[sl.li]); if (!KIT[sp.v]) sp.v = sp.kind === 'h' ? 'shaker' : cs.v; MUS.riff('brl' + k.id, def, sp); MUS.M.flash[k.id] = 1; return; }
  if (k.kind === 'rise') { if (slid) return; const sh = PRO_RISE[j % PRO_RISE.length], d = j % 5; MUS.rise(d, j % 10 >= 5 ? 1 : 0, cs.v, sh, def, k.id); keyLast(k.id, { kind: 'n', v: cs.v, pat: (sh.map(q => String(Math.min(9, d + q))).join('.') + '................').slice(0, 16), gain: .5 }, cx, cy, 20, k.col); return; }
  if (k.t === 'gourd') return;   /* gourds are loops and crescendos, handled above */
  if (k.t === 'ball') {
    if (k.kind === 'bass') note(j % 10, KIT.upright ? 'upright' : cs.lo, -1, 1.3);
    else if (k.kind === 'hi') note(j % 10, cs.v, 1);
    else if (k.kind === 'arp') note(j % 10, cs.a, 0);
    else if (k.kind === 'chord') chord(SP[j % 6], cs.c);
    else if (k.kind === 'roll') chord(Object.assign({}, SP[j % 6], { roll: true }), cs.a);
    else if (k.kind === 'loop' || k.kind === 'loop2') { if (slid) return; const i = (j + (k.kind === 'loop2' ? 8 : 0)) % PRO_LOOPS.length, sp = Object.assign({}, PRO_LOOPS[i]); if (!KIT[sp.v]) sp.v = sp.kind === 'h' ? 'shaker' : cs.v; MUS.riff('brl' + k.kind + j, def, sp); MUS.M.flash[k.id] = 1; }
    else if (k.kind === 'rise') { if (slid) return; const sh = PRO_RISE[j % PRO_RISE.length], d = j % 5; MUS.rise(d, j % 10 >= 5 ? 1 : 0, cs.v, sh, def, k.id); keyLast(k.id, { kind: 'n', v: cs.v, pat: (sh.map(q => String(Math.min(9, d + q))).join('.') + '................').slice(0, 16), gain: .5 }, cx, cy, 20, k.col); } }
  else if (k.t === 'gut') note(k.j % 15, k.side ? cs.a : cs.v, k.side ? 1 : 0, 1.1);   /* along the lane: a step up the scale with every segment */
  else if (k.t === 'wall') { if (k.lv) note(k.j % 10, cs.v, 1, 1.1); else chord(SP[k.j % 6], cs.c); }
  else if (k.t === 'pyr') { if (k.kind === 'solo') { if (slid) return; MUS.solo('lyric', 0, def, cs.v); }
    else if (k.kind === 'stair') note(k.j * 2, cs.v, 0, 1.2);   /* the stairs climb the scale, two steps a stair */
    else if (k.kind === 'note') note(k.j % 10, cs.v, 0); else if (k.kind === 'note2') note(k.j % 10, cs.a, 1); else if (k.kind === 'chord') chord(SP[k.j % 6], cs.c); }
  else if (k.t === 'ceil') note(k.k + k.r * 2, cs.a, 0, 1.1);
  else if (k.t === 'back') { if (k.lv) { if (slid) return; const sh = PRO_RISE[k.k % PRO_RISE.length], d = k.k % 5; MUS.rise(d, 1, cs.v, sh, def, k.id); keyLast(k.id, { kind: 'n', v: cs.v, pat: (sh.map(q => String(Math.min(9, d + q))).join('.') + '................').slice(0, 16), oct: 1, gain: .5 }, cx, cy, 20, k.col); }
    else if (k.k === 3 || k.k === 4) { if (slid) return; MUS.solo('lyric', 0, def, cs.v); } else chord(SP[k.k % 6], KIT.pad ? 'pad' : cs.c); }
  else if (k.t === 'spot') note(k.k + k.b * 2, cs.v, 0, 1.2);   /* across a bar the scale climbs; each bar further away starts higher */
  else if (k.t === 'bar') chord({ roll: true, oct: k.b > 2 ? 1 : 0 }, cs.c);
  if (!slid) for (let n = 0; n < 7; n++) { const a = rnd(0, TAU), v = rnd(50, 140); P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .45, L: .45, r: 0, vr: 0, sz: 2.5, k: 'spark', col: k.col }); }
  if (k.t !== 'ball' || !['loop', 'loop2'].includes(k.kind)) MUS.M.flash[k.id] = 1; }
function proTouch(p) { if (!proLive() || (MUS.M.found && !MUS.M.on)) return false; const k = proHit(p); if (!k) return false; proPlay(k, false); if (proSlides(k)) st.pslide = { id: k.id, p0: { x: p.x, y: p.y }, moved: false }; buzz(7); return true; }
/* a finger sliding on: every key it crosses that plays a note or a chord sounds in turn, so a run along a row, a strip or a bar is a riff */
function proSlide(p) { const S = st.pslide; if (!S) return false; if (!S.moved) { if (Math.hypot(p.x - S.p0.x, p.y - S.p0.y) < 16) return true; S.moved = true; }   /* a resting finger wobbles a little: that is a hold, not a slide */
  const k = proHit(p); if (k && k.id !== S.id && proSlides(k)) { proPlay(k, true); S.id = k.id; st.hold = null; buzz(3); } return true; }
function proDraw(c) { const S = SB[0], found = MUS.M.found, live = proLive() && !(found && !MUS.M.on);
  if (!live) return;
  proBalls().sort((p, q) => q.z - p.z).forEach(k => proPanel(c, k, false));
  return;
  proBalls().sort((p, q) => q.z - p.z).forEach(q => { const on = (q.kind === 'loop' || q.kind === 'loop2') && MUS.riffOn('brl' + q.kind + q.j), fl = Math.max(MUS.flash(q.id), on ? .45 + .25 * Math.sin(G.t * 6 + q.j) : 0), r = q.r * (1 + fl * .15);
    if (fl > .02) glow2(c, q.x, q.y, r * 2.4, q.col, fl * .6);
    if (r < 4) { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill(); return; }
    const g = c.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .1, q.x, q.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, q.col); g.addColorStop(1, shade(q.col, .45)); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill();
    if (q.kind === 'loop' || q.kind === 'loop2') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, r * .14); c.beginPath(); c.arc(q.x, q.y, r * .5, -.4, TAU - 1.2); c.stroke(); }   /* loops wear a ring, so they read apart from notes */
    else if (q.kind === 'rise') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(q.x - r * .45, q.y + r * .3); c.lineTo(q.x - r * .15, q.y + r * .3); c.lineTo(q.x - r * .15, q.y); c.lineTo(q.x + r * .15, q.y); c.lineTo(q.x + r * .15, q.y - r * .3); c.lineTo(q.x + r * .45, q.y - r * .3); c.stroke(); }
    else { c.fillStyle = 'rgba(20,20,30,.55)'; [[0, -.42], [-.17, -.14], [.17, -.14]].forEach(([dx, dy]) => { c.beginPath(); c.arc(q.x + dx * r, q.y + dy * r, r * .09, 0, TAU); c.fill(); }); } }); }
/* one flat panel: wood-toned until played, then its colour lights it; a loop that is running pulses; a small mark tells the kinds apart */
function proPanel(c, k, on) { const sl0 = (k.kind === 'loop' || k.kind === 'loop2') ? loopSlot(k) : null; on = on || (sl0 && (sl0.mod ? MUS.modOn(sl0.mod) : MUS.riffOn('brl' + k.id))); const fl = Math.max(MUS.flash(k.id), on ? .45 + .25 * Math.sin(G.t * 6 + (k.j || 0)) : 0), lit = LATCH && LATCH[k.id];
  c.save(); c.beginPath(); k.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  const jg = G.look === 2; c.globalAlpha = jg ? .9 : .5 + fl * .4; c.fillStyle = fl > .05 || lit ? k.col : (jg ? (k.t === 'pyr' ? ((k.j + k.tier) % 2 ? '#9a9478' : '#8f896d') : '#a39d80') : k.t === 'ceil' ? '#fff6e2' : '#e8dccb'); c.fill(); c.globalAlpha = 1; c.strokeStyle = jg ? (fl > .05 || lit ? '#fff3c4' : 'rgba(46,42,28,.75)') : shade(k.col, .8); c.lineWidth = k.t === 'gut' ? 1 : jg ? 1.5 : 2; c.stroke();
  if (fl > .05 || lit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(fl * .5, lit ? .3 : 0); c.fillStyle = k.col; c.fill(); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = .75; const mx = (k.pts[0][0] + k.pts[2][0]) / 2, my = (k.pts[0][1] + k.pts[2][1]) / 2, r = Math.min(Math.abs(k.pts[1][0] - k.pts[0][0]), Math.abs(k.pts[2][1] - k.pts[0][1])) * .22;
  if (r > 3) { c.strokeStyle = G.look === 2 ? (fl > .05 || lit ? '#fff7d8' : 'rgba(46,42,28,.8)') : shade(k.col, .6); c.lineWidth = Math.max(1, r * .25); c.beginPath();
    if (k.kind === 'loop' || k.kind === 'loop2') { c.arc(mx, my, r, -.4, TAU - 1.2); if (sl0 && sl0.mod) { c.moveTo(mx + r * .32, my); c.arc(mx, my, r * .32, 0, TAU); } }   /* a beat-changer: a circle with a dot in it */
    else if (k.kind === 'rise' || (k.t === 'back' && k.lv)) { c.moveTo(mx - r, my + r * .6); c.lineTo(mx - r * .33, my + r * .6); c.lineTo(mx - r * .33, my); c.lineTo(mx + r * .33, my); c.lineTo(mx + r * .33, my - r * .6); c.lineTo(mx + r, my - r * .6); }
    else if (k.kind === 'chord' || k.kind === 'roll' || (k.t === 'wall' && !k.lv) || (k.t === 'back' && !k.lv)) { [-1, 0, 1].forEach(d => { c.moveTo(mx - r, my + d * r * .5); c.lineTo(mx + r, my + d * r * .5); }); }
    else if (k.kind === 'solo') { c.arc(mx, my, r * .45, 0, TAU); for (let a = 0; a < 8; a++) { const t2 = a / 8 * TAU; c.moveTo(mx + Math.cos(t2) * r * .7, my + Math.sin(t2) * r * .7); c.lineTo(mx + Math.cos(t2) * r * 1.1, my + Math.sin(t2) * r * 1.1); } }
    else if (k.kind === 'stair') { c.moveTo(mx - r, my + r * .3); c.lineTo(mx + r, my + r * .3); }
    if (k.t !== 'gut') c.stroke(); }
  c.restore(); }
/* drawn after the lane: the segmented strips along it and the panels on the side walls */
function proNear(c) { if (!proLive() || (MUS.M.found && !MUS.M.on)) return; [].concat(proWall(), proGut()).sort((a, b) => b.z - a.z).forEach(k => proPanel(c, k, false)); if (G.look === 2) drawJGourds(c); }
/* the ceiling: track lights in bars across the room, running away in perspective; each spot glows when it plays */
/* ---------- the Jungle temple: a stepped pyramid of playable stones ----------
   Seven steps, with a stairway up the middle. From the bottom: notes, loops, chords, crescendos, high notes, more loops, and
   the shrine on top (solos). The stairway's stones climb the scale. A loop or a crescendo hides among the note stones. */
const JPY = [], JPYK = ['note', 'loop', 'chord', 'rise', 'note2', 'loop2', 'solo'];
function jPyramid(c, cx, base, hh) { JPY.length = 0; const W = G.W, T = 7, Ht = Math.max(120, Math.min(200, base - (G.hudY + 60))), th = Ht / T, b0 = W * .94, b1 = W * .26, stw = W * .1, live = proLive() && !(MUS.M.found && !MUS.M.on);
  c.save(); c.fillStyle = 'rgba(20,30,16,.35)'; c.beginPath(); c.ellipse(cx, base + 4, b0 * .55, 10, 0, 0, TAU); c.fill(); c.restore();   /* its shadow on the ground */
  for (let k = 0; k < T; k++) { const w = b0 + (b1 - b0) * k / (T - 1), y1 = base - k * th, y0 = y1 - th + 1, sw = stw * (1 - k * .06);
    c.fillStyle = k % 2 ? '#7f7a60' : '#757055'; c.fillRect(cx - w / 2, y0 - 1, w, th + 1);   /* the step's riser */
    c.fillStyle = 'rgba(255,248,214,.18)'; c.fillRect(cx - w / 2, y0 - 1, w, 2);   /* its sunlit lip */
    if (!live) continue;
    const half = (w - sw) / 2, n = Math.max(1, Math.round(half / 40)), bw = half / n;
    [-1, 1].forEach(sd => { for (let j = 0; j < n; j++) { const x0 = sd < 0 ? cx - w / 2 + j * bw : cx + sw / 2 + j * bw, jj = sd < 0 ? j : n + j;
      let kind = JPYK[k]; if ((kind === 'note' || kind === 'note2') && jj % 4 === 3) kind = sd < 0 ? 'loop' : 'rise';   /* a surprise */
      JPY.push({ t: 'pyr', tier: k, j: jj + k * 3, kind, id: 'jy' + k + '_' + jj, z: 30, col: PROC[(jj + k * 2) % 8], pts: [[x0 + 1.5, y0 + 1.5], [x0 + bw - 1.5, y0 + 1.5], [x0 + bw - 1.5, y1 - 1], [x0 + 1.5, y1 - 1]] }); } });
    JPY.push({ t: 'pyr', tier: k, j: k, kind: 'stair', id: 'js' + k, z: 30, col: PROC[(k * 3) % 8], pts: [[cx - sw / 2 + 1, y0 + 1.5], [cx + sw / 2 - 1, y0 + 1.5], [cx + sw / 2 - 1, y1 - 1], [cx - sw / 2 + 1, y1 - 1]] }); }
  if (!live) { /* the stairs drawn plain when the music is off */ for (let k = 0; k < T; k++) { const y1 = base - k * th, sw = stw * (1 - k * .06); c.fillStyle = '#a39d80'; c.fillRect(cx - sw / 2, y1 - th + 2, sw, th - 3); } }
  JPY.forEach(q => proPanel(c, q, false));
  /* the shrine on top: a carved face whose eyes glow, brighter on a strike */
  const ty = base - T * th, ey = st.fx && st.fx.k === 2 ? Math.min(1, st.fx.t * 2) : .25 + .1 * Math.sin(G.t * 1.5), sw2 = b1 * .62;
  c.fillStyle = '#6c674e'; c.beginPath(); c.moveTo(cx - sw2 / 2, ty + 1); c.lineTo(cx - sw2 * .4, ty - th * 1.6); c.lineTo(cx + sw2 * .4, ty - th * 1.6); c.lineTo(cx + sw2 / 2, ty + 1); c.closePath(); c.fill();
  c.fillStyle = '#58533f'; c.fillRect(cx - sw2 * .46, ty - th * 1.95, sw2 * .92, th * .38);
  [-1, 1].forEach(s2 => { c.save(); c.translate(cx + s2 * sw2 * .17, ty - th * .95); glow(c, th * 1.4, '#ffcf5a', ey); c.fillStyle = `rgba(255,214,110,${.4 + ey * .6})`; c.beginPath(); c.ellipse(0, 0, sw2 * .07, th * .16, 0, 0, TAU); c.fill(); c.restore(); });
  c.fillStyle = '#3a382c'; c.fillRect(cx - sw2 * .14, ty - th * .5, sw2 * .28, th * .14);
  c.fillStyle = 'rgba(70,120,50,.55)'; [[-.42, .2], [.38, .5], [-.3, .75], [.46, .1], [-.47, .55]].forEach(([fx, fy], i) => { c.beginPath(); c.ellipse(cx + fx * b0, base - fy * Ht * .3, 14, 5, i, 0, TAU); c.fill(); }); }   /* moss */
/* Jungle: gourds hanging in a column by the left wall (to match the drums on the right) and from vines strung down both
   sides of the alley, getting smaller with distance; each is an effect: loops, beat-changers, crescendos */
const JGZ = [2.2, 3.6, 5.2, 7, 9.2, 11.8];
function jGourds() { const out = [], hR = Math.min(19, G.W * .05); for (let n = 0; n < 8; n++) { const col = n % 2, row = n >> 1; out.push({ t: 'gourd', j: n, x: G.W * (.165 - col * .115), y: G.H * .14 + row * Math.min(40, hR * 2.3), r: hR, id: 'jgl' + n, kind: n % 3 === 2 ? 'rise' : 'loop', col: PROC[n % 8] }); }
  [-1, 1].forEach((s2, side) => JGZ.forEach((z, i) => { if (!seen(z)) return; const p = PO(s2 * 1.15, 1.75 - (i % 2) * .18, z), r = Math.max(6, p[2] * .13); out.push({ t: 'gourd', j: 8 + side * 6 + i, x: p[0], y: p[1], r, z, id: 'jga' + side + '_' + i, kind: (i + side) % 3 === 1 ? 'rise' : 'loop', col: PROC[(i * 3 + side) % 8], vine: s2 }); }));
  return out; }
function drawJGourds(c) { const gs = jGourds(), live = proLive() && !(MUS.M.found && !MUS.M.on); if (!live) return;
  [-1, 1].forEach(s2 => { const a = PO(s2 * 1.15, 2.05, Math.max(st.camZ + .5, 1.4)), b = PO(s2 * 1.15, 2.05, 13); c.strokeStyle = '#2d5a28'; c.lineWidth = Math.max(1.5, a[2] * .012); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14, b[0], b[1]); c.stroke(); });   /* the vines strung down the alley */
  gs.sort((p, q) => (q.z || 0) - (p.z || 0)).forEach(q => { const sl = loopSlot(q), on = q.kind === 'loop' && (sl.mod ? MUS.modOn(sl.mod) : MUS.riffOn('brl' + q.id)), fl = Math.max(MUS.flash(q.id), on ? .55 + .25 * Math.sin(G.t * 5 + q.j) : 0, LATCH[q.id] ? .5 : 0);
    c.save(); c.translate(q.x, q.y); IDRAW[2].pad(c, { side: 1, t: G.t, i: q.j, fl, lit: on }, q.r); c.restore();
    c.save(); c.strokeStyle = 'rgba(255,247,210,.9)'; c.lineWidth = Math.max(1.2, q.r * .12); c.beginPath(); const mx = q.x, my = q.y + q.r * .2, r = q.r * .34;   /* its mark, carved into the gourd */
    if (q.kind === 'rise') { c.moveTo(mx - r, my + r * .6); c.lineTo(mx - r * .33, my + r * .6); c.lineTo(mx - r * .33, my); c.lineTo(mx + r * .33, my); c.lineTo(mx + r * .33, my - r * .6); c.lineTo(mx + r, my - r * .6); }
    else { c.arc(mx, my, r, -.4, TAU - 1.2); if (sl.mod) { c.moveTo(mx + r * .3, my); c.arc(mx, my, r * .3, 0, TAU); } } c.stroke(); c.restore(); }); }
function proCeilTiles(c) { proCeil().sort((a, b) => b.z - a.z).forEach(k => proPanel(c, k, false)); }
function proBackTiles(c) { if (!KM() && G.look === 0) proBack().forEach(k => proPanel(c, k, false)); }
function proCeilTracks(c) { const live = proLive() && !(MUS.M.found && !MUS.M.on); proTracks().sort((a, b) => b.z - a.z).forEach(k => { const fl = MUS.flash(k.id);
  if (k.t === 'bar') { c.fillStyle = '#3a3f48'; c.beginPath(); k.pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); if (fl > .02) { c.save(); c.globalAlpha = fl * .7; c.fillStyle = '#ffe9b0'; c.fill(); c.restore(); } return; }
  const r = k.r * (1 + fl * .2); if (live || fl) { const g = c.createRadialGradient(k.x, k.y, 0, k.x, k.y, r * 3.2); g.addColorStop(0, `rgba(255,236,190,${.35 + fl * .5})`); g.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = g; c.fillRect(k.x - r * 3.2, k.y - r * 3.2, r * 6.4, r * 6.4); }
  c.fillStyle = '#2a2f38'; c.beginPath(); c.arc(k.x, k.y, r, 0, TAU); c.fill(); c.fillStyle = fl > .05 ? k.col : '#fff3d6'; c.beginPath(); c.arc(k.x, k.y + r * .15, r * .62, 0, TAU); c.fill(); }); }
/* ---------- Neon's ball racks: a tower of balls on each side, like an alley's ball return ----------
   Each ball switches a repeating part on or off, in time and in key with the beat: rhythm on the left (shaker, a deep 808 bass beat,
   claps, cowbell, open hat), tunes on the right (an arpeggio up, one down, a bassline, chord stabs, high bells). */
const RACKY = [.82, 1.04, 1.26, 1.48, 1.7],   /* the balls sit high on the rack, above the floor squares, so nothing is covered */
     RACKX = .88, RACKZ = .15, RACKC = [['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a', '#8c6bff'], ['#3ef3ff', '#ff6fb5', '#ffe14d', '#c86bff', '#7dff6a']];
const RIFFS = [
  [{ kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'n', v: KIT.b808 ? 'b808' : 'sbass', pat: '0..0..0...0.0..4', oct: -1, gain: 1.3 }, { kind: 'h', v: 'clap', pat: '....x.......x...', gain: .6 }, { kind: 'h', v: 'cow', pat: 'x..x..x...x..x..', gain: .45 }, { kind: 'h', v: 'open', pat: '..x...x...x...x.', gain: .45 }],
  [{ kind: 'n', a: true, pat: '0123012301230123', gain: .5 }, { kind: 'n', a: true, pat: '3.2.1.0.3.2.1.0.', oct: 1, gain: .5 }, { kind: 'n', v: 'sbass', pat: '0..0..4.0..0.4.2', oct: -2, gain: 1.3 }, { kind: 'c', c: true, pat: '..x...x...x...x.', gain: .4 }, { kind: 'n', v: 'bell', pat: '7...5...9...6.8.', oct: 1, gain: .45 }] ];
const rackLive = () => !G.kids && G.look === 1 && st && RACKZ > st.camZ + .5;
const rackPts = () => [-1, 1].flatMap((s2, side) => RACKY.map((y, i) => { const p = PO(s2 * RACKX, y + .11, RACKZ); return { side, i, s: s2, x: p[0], y: p[1], r: Math.max(12, p[2] * .11), id: 'rk' + side + i }; }));
function rackTouch(p) { if (!rackLive() || !padsLive() || (MUS.M.found && !MUS.M.on)) return false; const q = rackPts().find(k => Math.hypot(p.x - k.x, p.y - k.y) < k.r + 8); if (!q) return false;
  const sp = Object.assign({}, RIFFS[q.side][q.i]), cs = curSound(); if (sp.a) sp.v = cs.a; if (sp.c) sp.v = cs.c; if (!sp.v || !KIT[sp.v]) sp.v = 'lead';
  MUS.riff(q.id, 'synthwave', sp); for (let n = 0; n < 10; n++) { const a = rnd(0, TAU), v = rnd(60, 170); P.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .55, L: .55, r: 0, vr: 0, sz: 3, k: 'spark', col: RACKC[q.side][q.i] }); } buzz(8); return true; }
function drawRacks(c) { if (!rackLive()) return; const found = MUS.M.found, pts = rackPts();
  [-1, 1].forEach(s2 => { const x = s2 * RACKX, a = PO(x - s2 * .13, 0, RACKZ), b = PO(x - s2 * .13, 1.86, RACKZ), a2 = PO(x + s2 * .13, 0, RACKZ), b2 = PO(x + s2 * .13, 1.86, RACKZ), lw = Math.max(1, a[2] * .007);
    c.save(); c.strokeStyle = s2 < 0 ? '#3ef3ff' : '#ff3df0'; c.shadowColor = c.strokeStyle; c.shadowBlur = 8; c.lineWidth = lw * 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]);
    RACKY.forEach(y => { const l = PO(x - s2 * .13, y - .02, RACKZ), r2 = PO(x + s2 * .13, y - .02, RACKZ); c.moveTo(l[0], l[1]); c.lineTo(r2[0], r2[1]); }); c.stroke(); c.restore(); });
  pts.forEach(q => { const on = MUS.riffOn(q.id), beat = on ? MUS.riffBeat(q.id) : 0, fl = MUS.flash(q.id), col = RACKC[q.side][q.i], r = q.r * (1 + beat * .12 + fl * .15);
    if (on || fl) glow2(c, q.x, q.y, r * (2.2 + beat), col, on ? .55 + beat * .3 : fl * .6);
    const g = c.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .1, q.x, q.y, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, col); g.addColorStop(1, '#0b0620'); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, TAU); c.fill();
    c.strokeStyle = on ? '#fff' : col; c.lineWidth = on ? 2 : 1.2; c.globalAlpha = found ? 1 : .7; c.stroke(); c.globalAlpha = 1;
    c.fillStyle = 'rgba(11,6,32,.85)'; const ro = G.t * (on ? 3 : 0) + q.i; [[0, -.42], [-.17, -.14], [.17, -.14]].forEach(([dx, dy]) => { const ca = Math.cos(ro), sa = Math.sin(ro); c.beginPath(); c.arc(q.x + (dx * ca - dy * sa) * r, q.y + (dx * sa + dy * ca) * r, r * .1, 0, TAU); c.fill(); }); }); }
const glow2 = (c, x, y, r, col, a) => { c.save(); c.translate(x, y); glow(c, r, col, a); c.restore(); };
/* ---------- the pins as an instrument: tap the pin deck and the pins ring like tuned wooden chimes, a note further each tap ---------- */
let PINN = 0;
function pinsBox() { const a = PO(-.62, 0, LZ + .1), b = PO(.62, .55, LZ + .9); return { x0: Math.min(a[0], b[0]) - 10, x1: Math.max(a[0], b[0]) + 10, y0: Math.min(a[1], b[1]) - 14, y1: Math.max(a[1], b[1]) + 8 }; }
function pinsTouch(p) { if (!padsLive() || (MUS.M.found && !MUS.M.on) || G.kids) return false; const B2 = pinsBox(); if (p.x < B2.x0 || p.x > B2.x1 || p.y < B2.y0 || p.y > B2.y1) return false;
  const n = PINN++, deg = [0, 2, 4, 7, 4, 2, 5, 9][n % 8]; MUS.hit(4 + (deg % 8), wDef(), 'marim', 1 + Math.floor(deg / 8), 'pins', 1.2); if (KIT.rim) MUS.hit(0, wDef(), 'rim', 0, 'pins2', .6);
  st.pins.forEach(q => { if (q.up && !q.gone) q.wob = Math.min(1, q.wob + .6); }); keyLast('pins', { kind: 'n', v: 'marim', pat: '0.4.2.7.4.2.0.5.', oct: 1, gain: .7 }, (B2.x0 + B2.x1) / 2, (B2.y0 + B2.y1) / 2, 34, '#ffffff'); buzz(8); return true; }
function sunBands() { const sr = G.W * .36, sy = G.H * .43 - G.W * .02, ys = [sy - sr]; for (let i = 0; i < 7; i++) { const y = sy - sr * .55 + i * i * sr * .012 + i * sr * .06; ys.push(y, y + 2 + i * 1.3); } ys.push(sy);
  const out = []; for (let k = 0; k < 8; k++) out.push({ k, y0: ys[k * 2], y1: ys[k * 2 + 1] }); return { sr, sy, b: out }; }
function sunAt(p) { const S = sunBands(), dx = p.x - G.W / 2, dy = S.sy - p.y; if (dy < -6 || dx * dx + dy * dy > (S.sr + 10) * (S.sr + 10)) return null; let best = null, bd = 1e9; S.b.forEach(q => { const d = p.y < q.y0 ? q.y0 - p.y : p.y > q.y1 ? p.y - q.y1 : 0; if (d < bd) { bd = d; best = q; } }); return best && { k: best.k, y0: best.y0, y1: best.y1, r: dx >= 0 }; }   /* every part of every band plays, the dark bars included; r is the right half */
const SUNC = ['#ffe14d', '#ffc23d', '#ffa03a', '#ff7a3d', '#ff5a6a', '#ff4aa0', '#ff3dd0', '#ff3df0'];
/* every band of the sun is its own instrument, always on the chord the beat is on now. Left half: the chord, voiced
   differently band by band; right half: a melody that walks a step further each tap. Top band: the flare. Low bands: bass */
const SUNW = new Array(8).fill(0);
const SUNB = [null,
  { l: { v: 'bell', oct: 1, gain: .4 }, r: { v: 'bell', oct: 1 } },
  { l: { v: 'pad', gain: .35 }, r: { a: true, oct: 1 } },
  { l: { c: true, gain: .45 }, r: { lead: true, oct: 0 } },
  { l: { a: true, roll: true, gain: .5 }, r: { v: 'marim', oct: 0 } },
  { l: { v: 'strings', gain: .35 }, r: { v: 'chipL', oct: 1 } },
  { l: { c: true, oct: -1, bass: true, gain: .4 }, r: { v: 'upright', oct: -1 } },
  { l: { bassOnly: true }, r: { v: 'sbass', oct: -2, loud: 2 } }];
function sunPlay(q) { const cs = curSound(), B2 = SUNB[q.k], spec = B2 && (q.r ? B2.r : B2.l), col = SUNC[q.k], x = G.W / 2 + (q.r ? 1 : -1) * 70, y = (q.y0 + q.y1) / 2;
  if (!B2) { MUS.solo('flare', 0, 'synthwave', cs.a); st.flare = 1; keyLast('flare', { kind: 'n', v: cs.a, pat: '0247024702470247', oct: 1, gain: .4 }, G.W / 2, y, 30, '#ffe14d'); }
  else if (!q.r) { const v = spec.c ? cs.c : spec.a ? cs.a : spec.v;
    if (spec.bassOnly) { MUS.hit(4, 'synthwave', KIT.b808 ? 'b808' : 'sbass', -2, 'c' + q.k, 2.2); keyLast('sl' + q.k, { kind: 'n', v: KIT.b808 ? 'b808' : 'sbass', pat: '0.......0..0....', oct: -2, gain: 1.6 }, x, y, 18, col); }
    else { MUS.chordHere(v, { roll: spec.roll, oct: spec.oct || 0, gain: spec.gain, bass: spec.bass, fk: 'c' + q.k }); keyLast('sl' + q.k, spec.roll ? { kind: 'n', v, pat: arpPat(0), oct: spec.oct || 0, gain: .45 } : { kind: 'c', v, oct: spec.oct || 0, pat: ['x.......x...x...', 'x...............', '..x...x...x...x.', 'x..x..x...x.x...', 'x.......x.......', 'x..x..x.x..x..x.', ''][q.k - 1] || 'x.......', gain: spec.gain || .4 }, x, y, 18, col); } }
  else { const v = spec.a ? cs.a : spec.lead ? cs.v : spec.v, n = SUNW[q.k]++, deg = [0, 2, 4, 2, 5, 4, 2, 1][n % 8];
    MUS.hit(4 + deg, 'synthwave', v, spec.oct || 0, 'cr' + q.k, spec.loud || 1); keyLast('sr' + q.k, { kind: 'n', v, pat: arpPat(q.k % 5), oct: spec.oct || 0, gain: spec.loud ? 1.4 : .45 }, x, y, 18, col); }
  for (let n = 0; n < 6; n++) { const a = rnd(0, TAU), v2 = rnd(60, 160); P.push({ x: G.W / 2 + (q.r ? 1 : -1) * rnd(10, 110), y, vx: Math.cos(a) * v2, vy: Math.sin(a) * v2, g: 0, drag: 3, l: .5, L: .5, r: 0, vr: 0, sz: 3, k: 'spark', col }); } }
function sunStart(p) { if (!padsLive() || (MUS.M.found && !MUS.M.on)) return false; const S = sunBands();
  if (false) { MUS.discover(); MUS.solo('flare', 0, 'synthwave', curSound().a); st.flare = 1; keyLast('flare', { kind: 'n', v: curSound().a, pat: '0247024702470247', oct: 1, gain: .4 }, G.W / 2, S.sy - S.sr * .9, 30, '#ffe14d'); buzz([10, 30, 10]); MUS.ui(true); return true; }   /* the top of the sun: a flare and a little solo */
  const q = sunAt(p); if (!q) return false; st.sun = { k: q.k, r: q.r }; sunPlay(q); buzz(8); return true; }
function sunMove(p) { const q = sunAt(p); if (q && (q.k !== st.sun.k || q.r !== st.sun.r)) { st.hold = null; st.sun.k = q.k; st.sun.r = q.r; sunPlay(q); buzz(4); } }
function sunGlow(c, sr, sy) { if (!st || KM()) return; if (st.flare > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = st.flare; const g = c.createRadialGradient(G.W / 2, sy - sr, 0, G.W / 2, sy - sr, sr * 1.6); g.addColorStop(0, '#fff6c0'); g.addColorStop(.4, 'rgba(255,225,77,.6)'); g.addColorStop(1, 'rgba(255,61,240,0)'); c.fillStyle = g; c.fillRect(0, 0, G.W, sy); c.restore(); } const S = sunBands(), found = MUS.M.found, live = padsLive() && (!found || MUS.M.on); c.save(); c.globalCompositeOperation = 'lighter';
  if (live && found) { c.globalAlpha = .5; c.fillStyle = '#1c0b44'; c.fillRect(G.W / 2 - 1, sy - sr, 2, sr); }
  S.b.forEach(q => [0, 1].forEach(side => { const fl = MUS.flash((side ? 'cr' : 'c') + q.k), a = fl * .85 + (live ? (found ? .06 : .03 + .03 * Math.sin(G.t * 2 + q.k + side)) : 0); if (a < .01) return; c.globalAlpha = a; c.fillStyle = fl > .05 ? '#fff' : SUNC[q.k]; c.fillRect(side ? G.W / 2 + 1 : G.W / 2 - sr, q.y0, sr - 1, q.y1 - q.y0);
    if (fl > .02) { const ym = (q.y0 + q.y1) / 2, h = (q.y1 - q.y0) * (1 + fl), g = c.createLinearGradient(0, 0, G.W, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, SUNC[q.k]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = fl * .75; c.fillStyle = g; c.fillRect(side ? G.W / 2 : 0, ym - h / 2, G.W / 2, h); } }));   /* a played band throws a beam of light across the sky */
  c.restore(); }
function drawGrid(c) { if (!st) return; const b = st.ball, roll = st.ph === 'roll' && b, found = MUS.M.found, on = MUS.live();
  c.save(); c.globalCompositeOperation = 'lighter';
  if (roll || st.ph === 'sweep') { const bz = b ? b.z : LZ; [-1, 1].forEach(s => { const xs = [.95, 1.4, 2, 2.8, 3.9]; for (let z = 0; z < LZ + 1; z += 1.5) { if (!seen(z)) continue; const gl = Math.max(0, 1 - Math.abs(z + .75 - bz) / 2.2) * (roll ? 1 : .4); if (gl < .03) continue;
      for (let k = 0; k < xs.length - 1; k++) { const pts = [[s * xs[k], 0, z], [s * xs[k + 1], 0, z], [s * xs[k + 1], 0, z + 1.5], [s * xs[k], 0, z + 1.5]].map(p => PO(p[0], p[1], p[2])); c.fillStyle = (s < 0 ? 'rgba(62,243,255,' : 'rgba(255,61,240,') + (gl * (.5 - k * .1)).toFixed(3) + ')'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); } } }); }
  if (st.ph === 'aim' && (!found || on)) CELLS.forEach((q, n) => { if (!seen(q.z0) || (!found && q.kind === 'note')) return; const pts = cellPts(q), fl = MUS.flash(q.kind === 'layer' ? 'l' + q.i : q.kind === 'lo' ? 'pl' + q.i : q.kind === 'perc' ? 'pc' + q.i : q.kind === 'hi' ? 'ph' + q.i : 'p' + (q.kind === 'drum' ? q.i : 4 + q.i));
    let a = !found ? .07 + .07 * (.5 + .5 * Math.sin(G.t * 2.2 + n * .7)) : q.kind === 'layer' ? (MUS.layerOn(q.i) ? .42 + .12 * Math.sin(G.t * 6) : .1) : .12; a = Math.min(.9, a + fl * .7);
    c.fillStyle = q.col; c.globalAlpha = a; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    if (found) { c.globalAlpha = Math.min(1, a + .25); c.strokeStyle = q.col; c.lineWidth = 1.5; c.stroke(); }
    if (q.kind === 'layer') { const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4, sz = Math.min(Math.abs(pts[2][1] - pts[0][1]) * .28, 14); if (sz > 3) { c.globalAlpha = .95; partGlyph(c, q.i, cx, cy, sz, MUS.layerOn(q.i) ? '#ffffff' : q.col); } } });
  c.restore(); }

/* ---------- the instrument in the other five worlds ----------
   Every world hides the same sixteen-key instrument in its own scenery, above the lane where a thumb reaches it while aiming:
   on the left, four switches for the groove's drums, bass, chords and melody, and four drum hits; on the right, eight notes in
   key. Pro Lanes: the pendant lamps over the approach. Toy Box: a mobile of hanging toys (letter blocks D B C M, toy drums,
   stars). Farm: birds on two wires. Space: planets, moons and stars. Penguins: lanterns, bells and a ledge of icicles.
   Until someone taps one they are just scenery with a little life in them; the first tap finds the music. */
const IWORLD = [
  { def: 'funk', voice: 'rhodes' }, { def: 'synthwave' }, { def: 'afrobeat', voice: 'kal' },
  { def: 'calypso', voice: 'kal' }, { def: 'chiptune', voice: 'chipL' }, { def: 'waltz', voice: 'bell' } ];
/* each world's sound sets, switched in the beat picker: what its notes play (v) and, where it has them, its low notes (lo) */
const SOUNDS = [
  /* Pro Lanes: the full set of sound packs, the same as the Neon Grid's */
  [{ n: 'Electric piano', v: 'rhodes', a: 'rhodes', c: 'rhodes' }, { n: 'Organ', v: 'organ', a: 'organ', c: 'organ' }, { n: 'Vibes', v: 'bell', a: 'bell', c: 'pad' }, { n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab' }, { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab' },
   { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL' }, { n: 'Dream', v: 'bell', a: 'arp', c: 'pad' }, { n: 'Grand piano', v: 'piano', a: 'piano', c: 'piano' }, { n: 'Strings', v: 'strings', a: 'strings', c: 'strings' },
   { n: 'Steel drums', v: 'steel', a: 'steel', c: 'strum' }, { n: 'Marimba', v: 'marim', a: 'marim', c: 'marim' }, { n: 'Thumb piano', v: 'kal', a: 'kal', c: 'kal' }, { n: 'Desert oud', v: 'oud', a: 'oud', c: 'oud' },
   { n: 'Bhangra', v: 'tumbi', a: 'tumbi', c: 'stab' }, { n: 'Reggae', v: 'reed', a: 'upright', c: 'skank' }, { n: 'Amapiano', v: 'logd', a: 'bell', c: 'pad' }, { n: 'Dubstep', v: 'wob', a: 'reese', c: 'stab' },
   { n: '808 bass', v: 'b808', a: 'sub', c: 'stab' }, { n: 'Chip octaves', v: 'oct', a: 'tri', c: 'chipL' }],
  [{ n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab', d: ['hk', 'ds', 'chh', 'clap'] }, { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab', d: ['k808', 'clap', 'chh', 'open'] },
   { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL', d: ['ck', 'ns', 'chh', 'cow'] }, { n: 'Dream', v: 'bell', a: 'arp', c: 'pad', d: ['tk', 'bigs', 'ride', 'shaker'] }],
  /* Jungle: the full set of sound packs too, the jungle's own sounds first */
  [{ n: 'Thumb piano', v: 'kal', a: 'kal', c: 'kal', lo: 'upright' }, { n: 'Marimba', v: 'marim', a: 'marim', c: 'marim' }, { n: 'Steel drums', v: 'steel', a: 'steel', c: 'strum' }, { n: 'Desert oud', v: 'oud', a: 'oud', c: 'oud' },
   { n: 'Electric piano', v: 'rhodes', a: 'rhodes', c: 'rhodes' }, { n: 'Organ', v: 'organ', a: 'organ', c: 'organ' }, { n: 'Vibes', v: 'bell', a: 'bell', c: 'pad' }, { n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab' }, { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab' },
   { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL' }, { n: 'Dream', v: 'bell', a: 'arp', c: 'pad' }, { n: 'Grand piano', v: 'piano', a: 'piano', c: 'piano' }, { n: 'Strings', v: 'strings', a: 'strings', c: 'strings' },
   { n: 'Bhangra', v: 'tumbi', a: 'tumbi', c: 'stab' }, { n: 'Reggae', v: 'reed', a: 'upright', c: 'skank' }, { n: 'Amapiano', v: 'logd', a: 'bell', c: 'pad' }, { n: 'Dubstep', v: 'wob', a: 'reese', c: 'stab' },
   { n: '808 bass', v: 'b808', a: 'sub', c: 'stab' }, { n: 'Chip octaves', v: 'oct', a: 'tri', c: 'chipL' }],
  [{ n: 'Thumb piano', v: 'kal' }, { n: 'Marimba', v: 'marim' }, { n: 'Ukulele', v: 'strum' }],
  [{ n: 'Arcade', v: 'chipL' }, { n: 'Bells', v: 'bell' }, { n: 'Synth', v: 'lead' }],
  [{ n: 'Bells', v: 'bell' }, { n: 'Marimba', v: 'marim' }, { n: 'Steel drum', v: 'steel' }] ];
const wk = () => (KM() ? 3 : 0) + G.look;
const sndI = () => cl(store.get('bsnd' + wk(), 0) | 0, 0, SOUNDS[wk()].length - 1);
const curSound = () => { const o = SOUNDS[wk()][sndI()], ok = v => v && KIT[v]; return { v: ok(o.v) ? o.v : 'lead', lo: ok(o.lo) ? o.lo : (ok(o.v) ? o.v : 'lead'), a: ok(o.a) ? o.a : (ok(o.v) ? o.v : 'arp'), c: ok(o.c) ? o.c : 'stab', d: o.d ? o.d.map(x => ok(x) ? x : null) : null }; };
const jSound = curSound;
const IU = [[.075, .185, .295, .405], [.13, .235, .335, .435]], IZC = 7;   /* the second row sits between the first, so threads and cords never cross a key */
const IV = () => KM() ? [.245, .318] : [.205, .3];
/* Pro Lanes hangs each group of lamps at its own height, so the four sets read apart: beat parts highest, then the high notes,
   the drums, and the low notes lowest */
const IVS = (side, r) => !KM() && G.look === 0 ? (side < 0 ? [.185, .29] : [.225, .325])[r] : !KM() && G.look === 2 ? [.135, .205][r] : IV()[r];   /* Jungle: the gourds hang higher, clear of the temple */   /* grown-ups' slim scoreboard leaves more room above the lane */   /* the second row sits between the first, so threads and cords never cross a key */
let IPADS = [];
/* where each key sits: placed on screen for the aiming view, then fixed in the world at that spot so it moves with the camera */
function instLay() { if (!GA.W) return; const W = GA.W, H = GA.H, ph = PHc, out = [], rp = KM() ? Math.min(W * .052, 26) : Math.min(W * .062, 30), V = IV();
  const at = (u, v) => { const zc = IZC, xc = (u * W - W / 2) * zc / f, yc = (H * .43 - v * H) * zc / f, Zc = zc * Math.cos(ph) + yc * Math.sin(ph), Yc = yc * Math.cos(ph) - zc * Math.sin(ph); return { X: xc, Y: Yc + CYc, Z: Zc - 3, r: rp * zc / f }; };
  for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { out.push(Object.assign(at(IU[r][k], IVS(-1, r)), { kind: r ? 'drum' : 'layer', i: k, side: -1, row: r, col: r ? PADC[(k + 1) % 4] : PADC[k] }));
    out.push(Object.assign(at(1 - IU[r][3 - k], IVS(1, r)), { kind: 'note', i: r * 4 + k, side: 1, row: r, col: NOTEC[r * 4 + k] })); }
  IPADS = out; }
const instLive = () => { const k = (KM() ? 3 : 0) + G.look; return k !== 0 && !!IWORLD[k] && st && st.ph === 'aim' && !(st.intro > 0) && !st.trophy; };
/* Jungle: a curtain of flowers on the left, two rows, each a note; two rows of hanging gourd drums on the right */
const JDRUM = ['akick', 'asnare', 'chh', 'clap', 'congaS', 'congaO', 'shaker', 'tamb'];
function instPts() { const jg = !KM() && G.look === 2; return IPADS.filter(q => q.Z > st.camZ + .6 && (!jg || q.side > 0)).map(q => !jg ? q : q.side < 0 ? Object.assign({}, q, { kind: 'note', i: q.row * 4 + q.i, col: NOTEC[q.row * 4 + q.i] }) : Object.assign({}, q, { kind: 'jdrum', col: PADC[(q.i + 1) % 4] })).map(q => { const p = PO(q.X, q.Y, q.Z), o = Object.assign({}, q, { x: p[0], y: p[1], R: q.r * p[2], s: p[2] });
  if (jg) { const n = q.i % 4, col = n % 2, row = q.row * 2 + (n >> 1); o.x = G.W * (.835 + col * .115); o.y = G.H * .14 + row * Math.min(40, o.R * 2.3); o.R = Math.min(o.R, 19); }   /* Jungle: the gourds hang in a column by the right wall, clear of the temple */
  return o; }); }
function instTouch(p) { if (!instLive() || (MUS.M.found && !MUS.M.on)) return false; const IW = IWORLD[(KM() ? 3 : 0) + G.look];
  let q = null, best = 1e9; instPts().forEach(k => { const d = Math.hypot(p.x - k.x, p.y - k.y); if (d < k.R * 1.3 + 10 && d < best) { best = d; q = k; } }); if (!q) return false;
  if (q.kind === 'jdrum') { const v = KIT[JDRUM[q.i]] ? JDRUM[q.i] : JDRUM[q.i % 4]; MUS.hit(0, IW.def, v, 0, 'jd' + q.i, 1.4); keyLast('jd' + q.i, { kind: 'h', v, pat: DRUMPAT[q.i % 4], gain: .8 }, q.x, q.y, q.R, q.col); buzz(8); return true; }
  if (q.kind === 'layer') MUS.layer(q.i, IW.def); else MUS.hit(q.kind === 'drum' ? q.i : 4 + q.i, IW.def, q.kind === 'note' ? curSound().v : null);
  if (q.kind === 'drum') keyLast('id' + q.i, { kind: 'h', v: ['akick', 'asnare', 'chh', 'clap'][q.i], pat: DRUMPAT[q.i], gain: .8 }, q.x, q.y, q.R, q.col); else if (q.kind === 'note') keyLast('in' + q.i, { kind: 'n', v: curSound().v, pat: arpPat(q.i), gain: .5 }, q.x, q.y, q.R, q.col);
  for (let k = 0; k < 10; k++) { const a = rnd(0, TAU), v = rnd(60, 170); P.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, drag: 3, l: .55, L: .55, r: 0, vr: 0, sz: 3, k: 'spark', col: q.col }); }
  buzz(8); return true; }
function drawInst(c) { const k = (KM() ? 3 : 0) + G.look, D = IDRAW[k]; if (!D || !st || !IPADS.length || k === 0) return;   /* Pro Lanes: the track lights took the lamps' place */ const pts = instPts(); if (!pts.length) return;
  const found = MUS.M.found, t = G.t; pts.forEach(q => { q.fl = MUS.flash(q.kind === 'jdrum' ? 'jd' + q.i : q.kind === 'layer' ? 'l' + q.i : q.kind === 'lo' ? 'pl' + q.i : q.kind === 'perc' ? 'pc' + q.i : q.kind === 'hi' ? 'ph' + q.i : 'p' + (q.kind === 'drum' ? q.i : 4 + q.i)); q.lit = q.kind === 'layer' && MUS.live() && MUS.layerOn(q.i); q.t = t; q.found = found; });
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; D.base && D.base(c, pts); pts.forEach(q => { c.save(); c.translate(q.x, q.y); const b = 1 + q.fl * .22; c.scale(b, b); D.pad(c, q, q.R); c.restore();
    if (q.fl > .05) { c.globalAlpha = q.fl * .8; c.strokeStyle = q.col; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, q.R * (1.2 + (1 - q.fl) * 1.4), 0, TAU); c.stroke(); c.globalAlpha = 1; } }); c.restore(); }
const glow = (c, r, col, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.globalAlpha = 1; };
const rowEnds = (pts, side, row) => { const r = pts.filter(q => q.side === side && q.row === row); if (!r.length) return null; r.sort((a, b) => a.x - b.x); return r; };
const LETTER = ['D', 'B', 'C', 'M'];
const IDRAW_TOY = {};   /* filled below: the archived Toy Box mobile */
const IDRAW = [
  /* 0 · Pro Lanes: pendant lamps hung over the approach. Layer lamps carry a coloured band and pour coloured light when on */
  { pad(c, q, R) { R *= .86; const top = -R * 7; c.strokeStyle = '#6a6f78'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, top); c.lineTo(0, -R * .55); c.stroke();
      const on = q.lit || q.fl > 0, lc = q.kind === 'layer' && on ? q.col : 'rgba(255,236,190,1)';
      glow(c, R * (on ? 2.6 : 1.8), lc, on ? .55 + q.fl * .3 : .28 + .06 * Math.sin(q.t * 1.3 + q.i));
      const sh = q.kind === 'drum' ? ['#cfd5dd', '#8a929c'] : q.kind === 'note' ? ['#e6b56a', '#9a6a2a'] : ['#2f3540', '#191d24'];
      const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, sh[1]); g.addColorStop(.45, sh[0]); g.addColorStop(1, sh[1]); c.fillStyle = g;
      c.beginPath(); c.moveTo(-R, R * .35); c.quadraticCurveTo(-R * .9, -R * .55, 0, -R * .62); c.quadraticCurveTo(R * .9, -R * .55, R, R * .35); c.closePath(); c.fill();
      if (q.kind === 'layer') { c.fillStyle = q.col; c.globalAlpha = q.lit ? 1 : .75; c.fillRect(-R * .92, R * .05, R * 1.84, R * .16); c.globalAlpha = 1; }
      c.fillStyle = on ? '#fffaf0' : '#fff1cf'; c.beginPath(); c.ellipse(0, R * .36, R * .82, R * .22, 0, 0, TAU); c.fill(); } },
  null,
  /* 2 · Jungle: orchids on vines switch the parts (they open and glow when on); hollow gourds are the drums */
  { pad(c, q, R) { const sw = Math.sin(q.t * 1.2 + q.i * 1.7) * .1; c.rotate(sw); c.strokeStyle = '#2d5a28'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -R * 5); c.quadraticCurveTo(R * .3, -R * 2.5, 0, -R * .7); c.stroke();
      c.fillStyle = '#3f8a3a'; c.beginPath(); c.ellipse(-R * .5, -R * 2, R * .45, R * .18, -.6, 0, TAU); c.fill();
      if (q.side < 0) { const open = q.lit ? 1 : .6 + q.fl * .4; if (q.lit || q.fl) glow(c, R * 2.3, q.col, .55); for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * TAU + .3); c.fillStyle = k % 2 ? q.col : shade(q.col, 1.2); c.beginPath(); c.ellipse(0, -R * .48 * open, R * .32, R * .55 * open, 0, 0, TAU); c.fill(); c.restore(); }
        c.fillStyle = '#ffe57a'; c.beginPath(); c.arc(0, 0, R * .2, 0, TAU); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(0, 0, R * .09, 0, TAU); c.fill(); }
      else { if (q.fl) glow(c, R * 1.9, '#ffd166', .5); const g = c.createRadialGradient(-R * .3, -R * .1, R * .1, 0, R * .1, R); g.addColorStop(0, '#f2d38a'); g.addColorStop(.6, '#c9913f'); g.addColorStop(1, '#7a4f1c'); c.fillStyle = g;
        c.beginPath(); c.ellipse(0, R * .22, R * .78, R * .66, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -R * .5, R * .32, R * .3, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(80,45,10,.6)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, R * .22, R * .78, R * .66, 0, 0, TAU); c.stroke();
        c.strokeStyle = '#2f7a5a'; c.lineWidth = R * .1; c.beginPath(); c.ellipse(0, R * .1, R * .74, R * .12, 0, 0, Math.PI); c.stroke(); c.fillStyle = '#3a2410'; c.beginPath(); c.arc(R * .2, R * .1, R * .14, 0, TAU); c.fill(); } } },
  /* 3 · Farm: birds sitting on two wires; a bird whose part is playing bobs and sings */
  { base(c, pts) { [0, 1].forEach(r => { const row = pts.filter(q => q.row === r); if (!row.length) return; const R = row[0].R, y = row[0].y + R * .85, W = GA.W;   /* a power line across the view for each row of birds */
      c.strokeStyle = '#5b4632'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, y - R * .3); c.quadraticCurveTo(W / 2, y + R * .7, W + 10, y - R * .3); c.stroke(); }); },
    pad(c, q, R) { const bob = q.lit ? Math.abs(Math.sin(q.t * 6 + q.i)) * R * .22 : 0, wing = q.fl > .1 ? -.9 : Math.sin(q.t * 2 + q.i * 2) * .08; c.translate(0, -bob);
      const body = q.kind === 'drum' ? '#a0703c' : q.kind === 'note' ? q.col : q.col; if (q.lit || q.fl) glow(c, R * 2, q.col, .4);
      c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, R * .85, R * .72, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = shade(body.length === 7 ? body : '#ffd23f', .8); c.save(); c.translate(-R * .15, R * .05); c.rotate(wing); c.beginPath(); c.ellipse(-R * .1, 0, R * .45, R * .28, -.3, 0, TAU); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(R * .38, -R * .2, R * .2, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(R * .42, -R * .2, R * .1, 0, TAU); c.fill();
      c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(R * .78, -R * .1); c.lineTo(R * 1.15, q.fl > .1 ? -R * .2 : 0); c.lineTo(R * .78, R * .1); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ff9f1c'; c.lineWidth = 2; [-.2, .2].forEach(x => { c.beginPath(); c.moveTo(R * x, R * .68); c.lineTo(R * x, R * .9); c.stroke(); });
      if (q.lit) { c.fillStyle = q.col; c.strokeStyle = INK; c.lineWidth = 1.5; const k = (q.t * .8 + q.i * .3) % 1; c.globalAlpha = 1 - k; c.font = `700 ${R * .9}px Fredoka, sans-serif`; c.fillText('♪', R * .6, -R * (1 + k * 1.4)); c.globalAlpha = 1; } } },
  /* 4 · Space: ringed planets switch the parts, little moons are the drums, and the notes are stars in a constellation */
  { base(c, pts) { const n = pts.filter(q => q.kind === 'note').sort((a, b) => a.i - b.i); if (n.length < 2) return; c.strokeStyle = 'rgba(160,200,255,.35)'; c.lineWidth = 1.2; c.setLineDash([3, 4]); c.beginPath(); n.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.stroke(); c.setLineDash([]); },
    pad(c, q, R) { const fl = Math.sin(q.t * 1.1 + q.i + q.row * 2) * R * .12; c.translate(0, fl);
      if (q.kind === 'layer') { glow(c, R * 2.1, q.col, q.lit ? .6 : .18); c.save(); c.rotate(-.35); c.strokeStyle = shade(q.col, 1.25); c.lineWidth = R * .16; c.beginPath(); c.ellipse(0, 0, R * 1.3, R * .38, 0, Math.PI, TAU); c.stroke(); c.restore();
        const g = c.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R * .8); g.addColorStop(0, '#fff'); g.addColorStop(.35, q.col); g.addColorStop(1, shade(q.col, .45)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * .78, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
        c.save(); c.rotate(-.35 + (q.lit ? q.t * 2 : 0) * 0); c.strokeStyle = shade(q.col, 1.25); c.lineWidth = R * .16; c.beginPath(); c.ellipse(0, 0, R * 1.3, R * .38, 0, 0, Math.PI); c.stroke(); c.restore(); }
      else if (q.kind === 'drum') { if (q.fl) glow(c, R * 1.8, q.col, .5); c.fillStyle = '#c9c7d6'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * .72, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#9d9ab0'; [[-.25, -.2, .18], [.25, .1, .14], [-.05, .35, .1]].forEach(([x, y, r]) => { c.beginPath(); c.arc(R * x, R * y, R * r, 0, TAU); c.fill(); }); }
      else { glow(c, R * 1.9, q.col, .35 + .15 * Math.sin(q.t * 3 + q.i)); c.rotate(q.t * .3 + q.i); star(c, R * .85); c.fillStyle = '#fffbe6'; c.fill(); c.strokeStyle = q.col; c.lineWidth = 2.5; c.stroke(); } } },
  /* 5 · Penguins: paper lanterns switch the parts, golden bells are the drums, and the notes are a ledge of icicle chimes */
  { base(c, pts) { [-1, 1].forEach(s => [0, 1].forEach(r => { const row = rowEnds(pts, s, r); if (!row) return; const R = row[0].R, x0 = row[0].x - R * 1.3, x1 = row[3].x + R * 1.3, y = row[0].y - (s > 0 ? R * 1.25 : R * 2.4);
      if (s > 0) { c.fillStyle = '#e8f6ff'; c.strokeStyle = '#7fb4d8'; c.lineWidth = 2; rr(c, x0, y - R * .45, x1 - x0, R * .5, R * .2); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (let x = x0 + R * .4; x < x1; x += R * .9) { c.beginPath(); c.arc(x, y - R * .45, R * .3, Math.PI, TAU); c.fill(); } }
      else { c.strokeStyle = '#4a5a6a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0 - R, y - R * .3); c.quadraticCurveTo((x0 + x1) / 2, y + R * .4, x1 + R, y - R * .3); c.stroke(); } })); },
    pad(c, q, R) { const sw = Math.sin(q.t * 1.4 + q.i * 1.7) * .08;
      if (q.kind === 'note') { if (q.fl || q.lit) glow(c, R * 1.8, q.col, .5); c.rotate(sw * .4); const g = c.createLinearGradient(-R * .4, 0, R * .4, 0); g.addColorStop(0, '#bfe6ff'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#8fd0f5'); c.fillStyle = g; c.strokeStyle = '#5b9cc8'; c.lineWidth = 2;
        const len = R * (1.9 - (q.i % 4) * .18); c.beginPath(); c.moveTo(-R * .42, -R * 1.05); c.lineTo(R * .42, -R * 1.05); c.lineTo(0, -R * 1.05 + len); c.closePath(); c.fill(); c.stroke(); c.fillStyle = q.col; c.globalAlpha = .55 + q.fl * .45; c.beginPath(); c.arc(0, -R * .7, R * .16, 0, TAU); c.fill(); c.globalAlpha = 1; return; }
      c.rotate(sw); c.strokeStyle = '#4a5a6a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -R * 2.1); c.lineTo(0, -R * .8); c.stroke();
      if (q.kind === 'layer') { glow(c, R * 2.2, q.col, q.lit ? .65 : .2); c.fillStyle = q.lit ? shade(q.col, 1.15) : shade(q.col, .85); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, R * .7, R * .82, 0, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.2; [-.35, 0, .35].forEach(y => { c.beginPath(); c.ellipse(0, R * y, R * .7 * Math.sqrt(1 - y * y), R * .08, 0, 0, TAU); c.stroke(); });
        c.fillStyle = '#3a3a48'; c.fillRect(-R * .35, -R * .95, R * .7, R * .16); c.fillRect(-R * .35, R * .8, R * .7, R * .16); }
      else { if (q.fl) glow(c, R * 1.8, '#ffd84d', .5); c.rotate(q.fl * Math.sin(q.t * 40) * .3); const g = c.createLinearGradient(-R * .7, 0, R * .7, 0); g.addColorStop(0, '#b8860b'); g.addColorStop(.45, '#ffe57a'); g.addColorStop(1, '#c98a0c'); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-R * .72, R * .55); c.quadraticCurveTo(-R * .6, -R * .8, 0, -R * .8); c.quadraticCurveTo(R * .6, -R * .8, R * .72, R * .55); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7a5300'; c.beginPath(); c.arc(0, R * .62, R * .16, 0, TAU); c.fill(); } } } ];

/* the archived Toy Box mobile (letter blocks, toy drums, stars), kept for if Toy Box returns */
Object.assign(IDRAW_TOY, /* 2 · Toy Box: a hanging mobile. Letter blocks switch the parts (D drums, B bass, C chords, M melody), toy drums, and stars */
  { pad(c, q, R) { const sw = Math.sin(q.t * 1.6 + q.i * 1.3 + q.row) * .12 * (q.lit ? 1.6 : 1); c.rotate(sw); c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -R * 4.5); c.lineTo(0, -R * .9); c.stroke();
      if (q.lit || q.fl) glow(c, R * 2.2, q.col, .5);
      if (q.kind === 'layer') { c.fillStyle = q.col; c.strokeStyle = INK; c.lineWidth = 2.5; rr(c, -R * .85, -R * .85, R * 1.7, R * 1.7, R * .25); c.fill(); c.stroke(); c.fillStyle = shade(q.col, 1.2); rr(c, -R * .62, -R * .62, R * 1.24, R * 1.24, R * .18); c.fill();
        c.fillStyle = INK; c.font = `700 ${R * 1.15}px Fredoka, ui-rounded, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LETTER[q.i], 0, R * .06); }
      else if (q.kind === 'drum') { c.strokeStyle = INK; c.lineWidth = 2.5; c.fillStyle = '#ff4d5e'; rr(c, -R * .85, -R * .45, R * 1.7, R * 1.05, R * .2); c.fill(); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(-R * .75 + k * R * .25, k % 2 ? R * .45 : -R * .3); c.stroke();
        c.fillStyle = '#fff6e0'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, -R * .45, R * .85, R * .3, 0, 0, TAU); c.fill(); c.stroke(); }
      else { star(c, R * 1.05); c.fillStyle = q.col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-R * .25, -R * .25, R * .18, 0, TAU); c.fill(); } } });

/* ---------- the end of a game: the score panel, or for kids a trophy first ---------- */
function finish() { if (JAMM()) { st.rolls = []; st.marks = []; toast('Ten frames done: a new game starts, the jam goes on', 2200); return; }   /* in the Jam challenge the bowling never ends the session */
  const tot = G.kids ? st.rolls.reduce((a, b) => a + b, 0) : frames(st.rolls)[9].s, strikes = st.marks.filter(m => m === 2).length, w = WD();
  if (G.kids) { st.trophy = { t: 0, n: tot >= 40 ? 3 : tot >= 25 ? 2 : 1, tot }; celebrate(60); SF().jingle(); return; }
  celebrate(40); SF().strike(); GA.end({ head: tot + ' points', sub: strikes + ' strike' + (strikes === 1 ? '' : 's') + ' · ' + w.name, score: tot }); }
function trophy(c) { const tr = st.trophy, w = WD(), t = tr.t, ol = w.hud.ol || INK, cx = G.W / 2, base = G.H * .62; c.save(); c.fillStyle = `rgba(0,0,0,${Math.min(.45, t)})`; c.fillRect(0, 0, G.W, G.H);
  const sc = Math.min(1, t * 2.5) * 1.5; c.translate(cx, base); c.scale(sc, sc); c.translate(-cx, -base); c.lineJoin = 'round';
  c.fillStyle = w.hud.tot; c.strokeStyle = ol; c.lineWidth = 3; rr(c, cx - 48, base - 18, 96, 18, 5); c.fill(); c.stroke(); c.fillStyle = '#b8860b'; rr(c, cx - 34, base - 32, 68, 14, 4); c.fill(); c.stroke();
  c.fillStyle = '#e8b923'; c.beginPath(); c.moveTo(cx - 8, base - 32); c.lineTo(cx - 6, base - 50); c.lineTo(cx + 6, base - 50); c.lineTo(cx + 8, base - 32); c.closePath(); c.fill(); c.stroke();
  const g = c.createLinearGradient(cx - 40, 0, cx + 40, 0); g.addColorStop(0, '#d49a12'); g.addColorStop(.35, '#ffe57a'); g.addColorStop(1, '#c98a0c'); c.fillStyle = g;
  c.beginPath(); c.moveTo(cx - 40, base - 96); c.lineTo(cx + 40, base - 96); c.quadraticCurveTo(cx + 38, base - 52, cx, base - 50); c.quadraticCurveTo(cx - 38, base - 52, cx - 40, base - 96); c.closePath(); c.fill(); c.stroke();
  [-1, 1].forEach(s => { c.beginPath(); c.arc(cx + s * 42, base - 80, 11, s < 0 ? Math.PI * .5 : -Math.PI * .5, s < 0 ? Math.PI * 1.5 : Math.PI * .5, s > 0); c.lineWidth = 5; c.strokeStyle = '#e8b923'; c.stroke(); c.lineWidth = 3; c.strokeStyle = ol; });
  c.save(); c.translate(cx, base - 94 - Math.abs(Math.sin(t * 5)) * 6); c.rotate(Math.sin(t * 5) * .1); w.pin(c, 15, 58, { up: true, wob: .3, ph: 1, idx: 0 }); c.restore();
  for (let i = 0; i < 3; i++) { const k = cl((t - .3 - i * .35) / .3, 0, 1), on = i < tr.n, x = cx + (i - 1) * 62, y = base - 190 + (i === 1 ? -8 : 4), s2 = on ? (k < 1 ? k * 1.25 : 1 + Math.sin(t * 4 + i) * .04) : 1; c.save(); c.translate(x, y); c.scale(s2 || .001, s2 || .001); star(c, 22); c.fillStyle = on ? '#ffd23f' : 'rgba(255,255,255,.4)'; c.fill(); c.strokeStyle = ol; c.lineWidth = 3; c.stroke(); c.restore(); }
  c.restore(); }

/* ---------- the game object the arcade runs ---------- */
const g = { recentre: true, music: true, id: 'bowl', n: 'Bowling', hue: '#c08bff', ic: 'gpin', line: 'Ten frames, ten pins, six worlds.',
  tag: 'A full game of ten frames with strikes, spares and the tenth-frame bonus, in the world you choose. Kids play five frames against chicks, aliens or penguins.',
  how: { touch: 'Slide the ball left or right to line up, then swipe up to roll. Swipe faster for speed; curve your swipe to hook the ball.', motion: 'Tilt the phone left or right to aim the arrow, then swing it forward like a bowling arm: the harder the swing, the faster the ball. Drag a finger to move along the line.' },
  best: { fmt: b => 'High score: ' + b, better: (a, b) => a > b },
  modes: [{ n: 'Bowling', tag: 'A full game of ten frames with strikes, spares and the tenth-frame bonus.', best: { fmt: b => 'High score: ' + b, better: (a, b) => a > b } },
    { n: 'Jam', tag: 'The Jam challenge: every key you play and everything you leave playing scores, in every skin. When you are ready, tap Wrap up, pick a time, and switch it all off before the clock runs out for a bonus.',
      how: { touch: 'Play the keys all around the lane and switch on loops; the more that plays, the faster the score climbs. Switch skins to build there too. Then Wrap up, pick 1 to 5 minutes, and turn everything off in time.', motion: 'Play the keys with your fingers; bowl by swinging as usual. Wrap up when you are ready and turn everything off before the clock runs out.' },
      best: { fmt: b => 'Best jam: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } }] };
g.worlds = () => WNAMES[KM() ? 1 : 0]; g.worldKey = 'gworld';
g.sounds = () => SOUNDS[wk()].map(o => o.n);
g.sound = () => sndI();
g.setSound = i => store.set('bsnd' + wk(), cl(i | 0, 0, SOUNDS[wk()].length - 1));
g.preview = () => { const cs = curSound(); MUS.preview(wDef(), cs.v, cs.c); };
g.world = () => LOOK();
/* switching world keeps the game going: same score, same frame, new scenery, sounds and score display */
g.setWorld = i => { const was = G.look, nw = cl(i | 0, 0, 2);
  if (!KM() && nw !== was && st) { try { store.set('bsong' + was, JSON.stringify(MUS.snapshot())); } catch (e) {} Object.keys(LATCH).forEach(k => delete LATCH[k]);
    let sn = null; try { sn = JSON.parse(store.get('bsong' + nw, 'null')); } catch (e) {}
    if (sn) { MUS.restore(sn, IWORLD[nw].def); Object.keys(sn.riffs || {}).forEach(id => { if (id.startsWith('lt')) LATCH[id.slice(2)] = { id: id.slice(2), spec: sn.riffs[id] }; }); }
    else { MUS.restore(null); store.set('mus_groove', IWORLD[nw].def); } }   /* every skin is its own band with its own song */
  store.set(KM() ? 'gkworld' : 'gworld', nw); if (!st) start(); else { makeProps(); P.length = 0; } instLay(); ambStart(); };
g.canSwitch = () => !!st && st.ph === 'aim' && !(st.intro > 0) && !st.trophy;
g.lay = () => { f = GA.W * 1.55; instLay(); const bar = GA.el && GA.el.querySelector('.gxbar'); HUDY = bar ? Math.round(bar.getBoundingClientRect().bottom) + 6 : 60; };
g.start = () => { start(); instLay(); st.introPending = KM(); ambStart();
  if (JAMM()) { [0, 1, 2].forEach(i => store.set('bsong' + i, null)); MUS.restore(null);   /* a jam starts from silence in every skin */
    JAM.attach({ id: 'bowl', others: () => [0, 1, 2].filter(i => i !== G.look).map(i => { try { return MUS.runningIn(JSON.parse(store.get('bsong' + i, 'null'))); } catch (e) { return 0; } }),
      clear: () => { MUS.quit(); [0, 1, 2].forEach(i => store.set('bsong' + i, null)); Object.keys(LATCH).forEach(k => delete LATCH[k]); } }); } else JAM.detach(); if (!KM() && !store.get('bsong' + G.look, null)) store.set('mus_groove', IWORLD[G.look].def); };   /* a skin's own beat until the player picks another */
g.stop = () => { ambStop(); };
g.step = dt => { if (!st) return; if (JAMM()) JAM.tick(dt); if (st.hold && performance.now() - st.hold.t > 750) { latchToggle(st.hold.k); st.hold = null; } if (st.holds) for (const id in st.holds) if (performance.now() - st.holds[id].t > 750) { latchToggle(st.holds[id].k); delete st.holds[id]; } if (st.flare) st.flare = Math.max(0, st.flare - dt * 1.4); SPOTF.forEach((v, i) => { SPOTF[i] = Math.max(0, v - dt * 2.5); }); VIB.forEach(a => a.forEach((v, i) => { a[i] = Math.max(0, v - dt * 1.6 * (v + .2)); })); if (st.trophy) { st.trophy.t += dt; if (st.trophy.t > 3.2 && !st.trophy.done) { st.trophy.done = true; GA.end({ head: 'You knocked down ' + st.trophy.tot + ' ' + WD().words.many + '!', sub: ['Good try!', 'Great bowling!', 'Superstar!'][st.trophy.n - 1], score: st.trophy.tot }); } }
  if (st.introPending) { st.introPending = false; st.intro = INTRO; SF().jingle(); }
  step(dt); };
g.draw = c => { if (!st) return; draw(c); if (st.trophy) trophy(c); };
const keysAt = p => (JAMM() && JAM.touch(p)) || topTouch(p) || rackTouch(p) || proTouch(p) || spotTouch(p) || (G.look === 1 && pinsTouch(p)) || (G.look === 1 && !G.kids && sunStart(p)) || padTouch(p) || lowTouch(p) || instTouch(p) || (KM() && strumStart(p));
/* other fingers play keys too, and each one can hold its own key until it keeps going (one thumb holds while the other plays) */
g.multi = true;
g.down2 = (p, id) => { if (!st || st.ph !== 'aim' || st.intro > 0 || st.trophy) return; LAST = null; if (keysAt(p) && LAST) (st.holds || (st.holds = {}))[id] = { k: LAST, t: performance.now() }; };
g.up2 = (p, id) => { if (st && st.holds) delete st.holds[id]; };
g.down = p => { if (!st || st.ph !== 'aim' || st.intro > 0 || st.trophy) return; LAST = null;
  if (keysAt(p)) {   /* the sun before the floor squares, so its low bands always answer */
    if (LAST) st.hold = { k: LAST, t: performance.now() };
    return; }   /* hanging keys are in front of the bamboo, so they come first */ st.drag = { p, bx: st.bx }; };
g.move = p => { if (st && st.pslide) { proSlide(p); return; } if (st && st.strum) { strumMove(p); return; } if (st && st.sun) { sunMove(p); return; } if (!st || !st.drag) return; const d = st.drag; if (Math.abs(p.y - d.p.y) < 30) st.bx = cl(d.bx + (p.x - d.p.x) / G.W * 1.1, -.44, .44); };
g.up = (p, sw) => { if (st) st.hold = null; if (st && st.pslide) { st.pslide = null; return; } if (st && st.strum) { st.strum = null; return; } if (st && st.sun) { st.sun = null; return; } if (!st || !st.drag) return; st.drag = null; if (sw.dy > -50 || sw.vy > -250) return; const u = -sw.vy / G.H;
  throwBall(cl(6 + u * 2.3, 6.3, 11.65), Math.atan2(sw.vx, -sw.vy) * [.05, .08, .11][DIFF()], cl(sw.curve, -.4, .4) * 5); };
g.flick = pk => flick(pk);
g.test = { get st() { return st; }, pro: () => proKeys().map(k => ({ t: k.t, kind: k.kind, x: k.x != null ? k.x : (k.pts[0][0] + k.pts[2][0]) / 2, y: k.y != null ? k.y : (k.pts[0][1] + k.pts[2][1]) / 2 })), world: () => WD(), parts: () => P.length, fx: () => { st.t = 3.4; startFx(); }, throwBall, frames, padTouch, po: (x, y, z) => PO(x, y, z), cells: () => CELLS.map(q => ({ q, pts: cellPts(q) })), spots: () => spotPts(), racks: () => rackPts(), pins: () => pinsBox(), latched: () => Object.keys(LATCH), sun: () => sunBands().b.map(q => ({ k: q.k, y: (q.y0 + q.y1) / 2, x: G.W / 2 })), keys: () => instPts().map(q => ({ kind: q.kind, i: q.i, x: q.x, y: q.y, R: q.R })), stalks: () => STALKS.filter(q => q.play).map(q => { const b = PO(q.x, 0, q.z), t = PO(q.x, q.h, q.z); return { s: q.s, i: q.i, x: (b[0] + t[0]) / 2 + (b[0] - t[0]) * .3, y: b[1] - (b[1] - Math.max(0, t[1])) * .2, vib: VIB[q.s < 0 ? 0 : 1][q.i] }; }) };
return g;
})(G);
