/* ======================= 13. Balloon Darts: four booths, four kinds of aim =======================
   Aim (point the phone, or slide a finger: the sight sits above it) and throw (flick, or lift the finger). Darts are real
   bodies in flight, so a moving balloon has moved by the time the dart arrives. Per world:
     Classic Boardwalk  The Balloon Wall: a cork wall packed with still balloons, stars worth five times. Clear it to refill.
     Neon Nights        Moving Balloons: rows slide left and right, columns bob, a loop circles. Lead them; pops in a row build a combo.
     Wild West          Precision Balloons: small balloons tied on posts and lines at different distances. The dart drops on
                        its way, more the further it goes and the softer you throw: far ones need a higher aim or a harder throw.
     Cosmic Carnival    Floating Orbs: orbs drift, rise and turn at many depths. The bolt flies straight at your throw's speed;
                        nova orbs pop everything near them, shielded ones only open now and then.
   ===== */
const balloons = (() => {
  let st = null, S = null, C = null;
  const g = { recentre: true, id: 'balloons', n: 'Balloon Darts', hue: '#ff7ac8', ic: 'gballoon', line: 'A balloon wall, moving rows, far-off targets, drifting orbs.',
    tag: 'Four balloon-dart booths: a packed wall, balloons on the move, small ones far away, orbs drifting through space.',
    how: { touch: 'Slide to aim, lift to throw.', motion: 'Point to aim, flick to throw.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  carnWorlds(g, ['Classic Boardwalk: a cork wall packed with balloons. Stars score five times. Clear the wall and it fills again with more darts.',
    'Neon Nights: rows slide, columns bob, a loop circles. Your dart takes a moment to arrive: lead them. Pops in a row build a combo.',
    'Wild West: small balloons on posts and lines at different distances. Darts drop on the way: aim higher or throw harder for the far ones.',
    'Cosmic Carnival: orbs drift at every depth. Your bolt flies straight at your throw\u2019s speed. Nova orbs pop their neighbours.']);
  const WI = () => g.world(), DI = () => G.diff;
  const CAMS = [{ Z0: -.5, Y0: 1.45, hor: .5, f: 1.45 }, { Z0: -.5, Y0: 1.45, hor: .5, f: 1.45 }, { Z0: -.6, Y0: 1.4, hor: .47, f: 1.8 }, { Z0: -1, Y0: 1.5, hor: .5, f: 1.25 }];
  const BZ = [2.6, 2.8, 9, 14];   /* the backboard (or how far darts go) */
  const HUES = [0, 22, 48, 130, 200, 265, 315];
  const PALS = [null, ['#ff3df0', '#3ef3ff', '#8c6bff', '#7dff6a', '#ffe14d'], ['#d9482b', '#e8a33c', '#3d7ea6', '#7a9a3a', '#c94a7a'], ['#7dffea', '#b48cff', '#ff7ad9', '#ffe14d']];
  function rawAim() { if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .52, G.H * .5 - MO.py * G.H * .32]; return st.aim; }
  function aimNow() { const a = rawAim(); if (!a) { st.sm = null; return null; } if (!st.sm || G.mode !== 'motion') st.sm = a.slice(); return st.sm; }
  /* the sight wobbles a little on Normal and Hard, like a real arm */
  const sway = () => { const k = [0, .6, 1.1][DI()]; return [(Math.sin(G.t * 1.7) * 6 + Math.sin(G.t * 3.1 + 1) * 4) * k, (Math.sin(G.t * 1.3 + 2) * 6 + Math.sin(G.t * 2.7) * 3) * k]; };
  function sight() { const h = aimHeld(st); if (h) return h; const a = aimNow(); if (!a) return null; const w = sway(); return [a[0] + w[0], a[1] + w[1]]; }

  /* ---------- balloons ---------- */
  function bal(o) { return Object.assign({ pop: 0, ph: rnd(0, TAU), x0: o.x, y0: o.y, z0: o.z }, o); }
  function drawBalloon(c, b) { const [x, y, k] = C.P(b.x, b.y, b.z), r = b.r * k, wi = WI(); if (r < 1) return;
    if (wi === 3) { const sh = b.kind === 'shield' && !shieldOpen(b); CARN.lamp(c, x, y, b.col, r * 2.4, .45); c.globalAlpha = .82; CARN.ball(c, x, y, r, b.col, { hi: '#fff' }); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * 1.35, r * .35, b.ph + G.t * .7, 0, TAU); c.stroke();
      if (b.kind === 'nova') { c.strokeStyle = '#ffe14d'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.t; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1); c.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); c.stroke(); } }
      if (sh) { c.strokeStyle = 'rgba(180,220,255,.9)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 6 * TAU; c.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); } c.stroke(); c.fillStyle = 'rgba(160,200,255,.18)'; c.fill(); }
      if (b.pts >= 60) txt(c, String(b.pts), x, y + 1, { s: Math.max(9, r * .6), w: 800, c: '#fff' }); return; }
    if (wi !== 0) { c.strokeStyle = wi === 1 ? CARN.hexA(b.col, .5) : 'rgba(240,230,210,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + 3, y + r + 10, x + (b.tie ? 0 : 1), b.tie ? C.P(b.x, b.tie, b.z)[1] : y + r + 16); c.stroke(); }
    else { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + 4, y + r + 8, x, y + r + 12); c.stroke(); CARN.shadow(c, x + r * .3, y + r * .2, r * 1.05, r * 1.1, .28); }
    if (wi === 1) CARN.lamp(c, x, y, b.col, r * 2.6, .5 + .2 * Math.sin(G.t * 5 + b.ph));
    const col = b.col, gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r * 1.05); gr.addColorStop(0, CARN.shade(col, .65)); gr.addColorStop(.45, col); gr.addColorStop(1, CARN.shade(col, -.5)); c.fillStyle = gr;
    c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x + r * 1.15, y + r * .85, x + r * 1.05, y - r * 1.02, x, y - r); c.bezierCurveTo(x - r * 1.05, y - r * 1.02, x - r * 1.15, y + r * .85, x, y + r); c.fill();
    c.fillStyle = CARN.shade(col, -.35); c.beginPath(); c.moveTo(x - r * .14, y + r * 1.08); c.lineTo(x + r * .14, y + r * 1.08); c.lineTo(x, y + r * .92); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - r * .34, y - r * .42, r * .13, r * .24, -.5, 0, TAU); c.fill();
    if (wi === 1) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, r * .95, r, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    if (b.kind === 'star') txt(c, '★', x, y + 1, { s: r * 1.05, w: 900, c: '#fff8c4' }); else if (b.pts >= 30 && wi === 2) txt(c, String(b.pts), x, y + 1, { s: Math.max(9, r * .75), w: 800, c: '#fff' }); }
  function popFx(b, sx, sy) { const wi = WI(), r = b.r * C.P(b.x, b.y, b.z)[2];
    if (wi === 0) { CARN.fx.burst(sx, sy, { n: 14, kind: 'shred', cols: [b.col, CARN.shade(b.col, -.3)], v0: 80, v1: 260, up: 80, s0: r * .2, s1: r * .45, g: 500 }); CARN.fx.ring(sx, sy, 'rgba(255,255,255,.8)', r * 2, .25, 2); }
    else if (wi === 1) { CARN.fx.burst(sx, sy, { n: 18, cols: [b.col, '#fff'], v0: 120, v1: 340, g: 60 }); CARN.fx.ring(sx, sy, b.col, r * 3, .4, 3); }
    else if (wi === 2) { CARN.fx.burst(sx, sy, { n: 10, kind: 'shred', cols: [b.col], v0: 60, v1: 200, s0: 2, s1: 4, g: 500 }); CARN.fx.burst(sx, sy, { n: 6, kind: 'dust', cols: ['#e8d0a8'], v0: 20, v1: 60, g: -20, s0: 2, s1: 4 }); }
    else { CARN.fx.burst(sx, sy, { n: 26, kind: 'glow', cols: [b.col, '#fff'], v0: 60, v1: 300, g: 0, s0: 1.5, s1: 4 }); CARN.fx.burst(sx, sy, { n: 10, cols: ['#fff', b.col], v0: 200, v1: 420, g: 0, s0: 1.5, s1: 3 }); CARN.fx.ring(sx, sy, b.col, r * 4, .55, 3); CARN.fx.ring(sx, sy, '#fff', r * 2.2, .3, 2); } }

  /* ======== the four layouts ======== */
  function wallLayout() { st.b = []; const cols = 5, rows = 6, sx = .29, sy = .27, x0 = -(cols - 1) / 2 * sx, y0 = .55;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const star = Math.random() < .1; st.b.push(bal({ x: x0 + k * sx + (r % 2 ? .05 : -.03), y: y0 + r * sy, z: BZ[0] - .12, r: .105 + (Math.random() < .2 ? -.025 : 0), col: `hsl(${HUES[(Math.random() * HUES.length) | 0]},82%,56%)`, kind: star ? 'star' : 'n', pts: star ? 50 : 10 })); }
    st.b.forEach(b => { b.col = hslHex(b.col); }); }
  function hslHex(s) { const m = /hsl\((\d+),(\d+)%,(\d+)%\)/.exec(s); if (!m) return s; const h = +m[1] / 360, sa = +m[2] / 100, l = +m[3] / 100, f = n => { const k = (n + h * 12) % 12, a = sa * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); }
  function movingLayout() { st.b = []; const sp = [.6, .85, 1.1][DI()] * (1 + st.wave * .12), P = PALS[1], z = BZ[1] - .15;
    [[.65, .38, 6], [1.0, -.5, 5], [1.4, .62, 6]].forEach(([y, v, n], r) => { for (let i = 0; i < n; i++) st.b.push(bal({ x: -1.3 + i * 2.6 / n, y, z, r: .1, col: P[(r * 2 + i) % 5], kind: 'row', v: v * sp, pts: 10 + r * 5 })); });
    for (let i = 0; i < 2; i++) st.b.push(bal({ x: i ? .78 : -.78, y: 1.0, z: z - .05, r: .09, col: P[(i + 3) % 5], kind: 'bob', amp: .42, f: (1.4 + i * .4) * sp, pts: 25 }));
    for (let i = 0; i < 3; i++) st.b.push(bal({ x: 0, y: 1.78, z: z - .1, r: .085, col: '#ffe14d', kind: 'loop', R: .34, f: 1.2 * sp, ph: i / 3 * TAU, pts: 40 })); }
  function preciseLayout() { st.b = []; const sp = [.6, 1, 1.4][DI()];
    [[-.6, 1.1, 2.6], [.45, .9, 3], [-.15, 1.5, 3.6], [.65, 1.35, 4.1], [-.75, .85, 4.6], [.1, 1.15, 5.2], [-.4, 1.7, 5.8], [.5, .75, 6.4]].forEach(([x, y, z], i) => {
      st.b.push(bal({ x, y, z, r: [.11, .09, .075][DI()], col: PALS[2][i % 5], kind: i % 3 === 2 ? 'line' : 'post', tie: i % 3 === 2 ? null : y - .25, sway: .04 * sp, pts: Math.round(10 + (z - 2.4) * 10) })); }); }
  function floatLayout() { st.b = []; const sp = [.35, .6, .9][DI()] * (1 + st.wave * .1), P = PALS[3], n = [22, 24, 26][DI()] + st.wave * 3, cols = ['#7dffea', '#b48cff', '#ff7ad9', '#ffe14d', '#3ef3ff', '#ff9a6b'];
    for (let i = 0; i < n; i++) { const z = 2.6 + Math.pow(i / n, 1.3) * 8 + rnd(-.3, .3), big = Math.random(), kind = i % 7 === 6 ? 'nova' : st.wave && i % 5 === 2 ? 'shield' : 'n', pat = ['drift', 'rise', 'orbit', 'zig'][i % 4];
      const r = (big < .2 ? .34 : big < .55 ? .24 : .17) * (1 + (z - 2.6) * .05);
      st.b.push(bal({ x: rnd(-1.6, 1.6) * (.5 + z / 8), y: rnd(.4, 2.6), z, r, col: kind === 'nova' ? '#ffe14d' : cols[i % cols.length], kind, pat, ax: rnd(.25, .7) * (z / 6), ay: rnd(.12, .35), fx: rnd(.25, .5) * sp, fy: rnd(.3, .55) * sp, rise: rnd(-.05, .08), R: rnd(.3, .7), pts: Math.round((10 + z * 4) * (r < .2 ? 1.5 : 1)) * (kind === 'shield' ? 2 : 1) })); } }
  const shieldOpen = b => Math.sin(G.t * 1.6 + b.ph) > .35;
  function moveBalloons(dt) { const wi = WI(), t = st.t;
    st.b.forEach(b => { if (b.pop) return;
      if (wi === 0) { b.x = b.x0 + Math.sin(t * 1.3 + b.ph) * .006; b.y = b.y0 + Math.sin(t * 1.7 + b.ph) * .01; }
      else if (wi === 1) { if (b.kind === 'row') { b.x += b.v * dt; if (b.x > 1.4) b.x -= 2.8; if (b.x < -1.4) b.x += 2.8; b.y = b.y0 + Math.sin(t * 2 + b.ph) * .02; }
        else if (b.kind === 'bob') b.y = b.y0 + Math.sin(t * b.f + b.ph) * b.amp; else { const a = t * b.f + b.ph; b.x = Math.cos(a) * b.R; b.y = b.y0 + Math.sin(a) * b.R * .7; } }
      else if (wi === 2) { const w = Math.sin(t * .7) * .6 + Math.sin(t * 1.9 + b.ph) * .4; b.x = b.x0 + w * b.sway; b.y = b.y0 + Math.abs(w) * b.sway * .3; }
      else { const p = b.pat; if (p === 'orbit') { const a = t * b.fx * 1.6 + b.ph; b.x = b.x0 + Math.cos(a) * b.R; b.y = b.y0 + Math.sin(a) * b.R * .6; b.z = b.z0 + Math.sin(a) * .4; }
        else if (p === 'rise') { b.y = .3 + ((b.y0 + t * b.fy * .35) % 2.6); b.x = b.x0 + Math.sin(t * b.fx + b.ph) * b.ax * .5; }
        else if (p === 'zig') { b.x = b.x0 + (Math.abs(((t * b.fx * .5 + b.ph) % 2) - 1) - .5) * b.ax * 2.4; b.y = b.y0 + Math.sin(t * b.fy * 2 + b.ph) * b.ay * .5; }
        else { b.x = b.x0 + Math.sin(t * b.fx + b.ph) * b.ax; b.y = b.y0 + Math.sin(t * b.fy + b.ph * 1.3) * b.ay; b.z = b.z0 + Math.sin(t * b.fx * .7 + b.ph) * .5; } } }); }

  /* ---------- the dart ---------- */
  function throwAt(a, r) { if (!st || st.fly || st.over || st.darts <= 0 || !a) return; const wi = WI(); r = cl(r, .3, 3); st.darts--; st.thrown++;
    const h = [.18, C.Y0 - .35, C.Z0 + .5], d = (a[0] - C.cx) / C.f, e = (C.hor - a[1]) / C.f, len = Math.hypot(d, e, 1);
    let dart;
    if (wi === 2) { const v = 16 * cl(Math.sqrt(r), .8, 1.25); dart = { x: 0, y: C.Y0 - .05, z: C.Z0 + .4, vx: d / len * v, vy: e / len * v, vz: v / len, g: 6 }; }
    else if (wi === 3) { const v = 11 * cl(Math.sqrt(r), .8, 1.3); dart = { x: d / len * .3, y: C.Y0 + e / len * .3, z: C.Z0 + .3 / len, vx: d / len * v, vy: e / len * v, vz: v / len, g: 0 }; }   /* from the eye straight through the sight: what is under the sight is hit */
    else { const zT = BZ[wi] - .12, [tx, ty] = C.wall(a[0], a[1], zT), T = wi === 1 ? .32 : .26, err = [.05, .09, .13][DI()]; const yy = ty + cl((r - 1) * err * 2, -.3, .3);
      dart = { x: h[0], y: h[1], z: h[2], vx: (tx - h[0]) / T, vy: (yy - h[1] + 4.9 * T * T) / T, vz: (zT - h[2]) / T, g: 9.8 }; }
    Object.assign(dart, { t: 0, px: dart.x, py: dart.y, pz: dart.z }); st.fly = dart; SFX.whoosh(); buzz(8); }
  function dartStep(dt) { const d = st.fly; d.px = d.x; d.py = d.y; d.pz = d.z; d.vy -= d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.t += dt;
    for (const b of st.b) { if (b.pop) continue; /* the closest point of this step's path to the balloon */
      const sx = d.x - d.px, sy = d.y - d.py, sz = d.z - d.pz, L2 = sx * sx + sy * sy + sz * sz || 1, u = cl(((b.x - d.px) * sx + (b.y - d.py) * sy + (b.z - d.pz) * sz) / L2, 0, 1), qx = d.px + sx * u, qy = d.py + sy * u, qz = d.pz + sz * u;
      const hitR = b.r * (WI() === 3 ? [1.7, 1.4, 1.12] : [1.12, 1, .9])[DI()]; if (Math.hypot(qx - b.x, qy - b.y, qz - b.z) < hitR) { if (b.kind === 'shield' && !shieldOpen(b)) { d.vz = -Math.abs(d.vz) * .2; d.vx *= -.3; d.g = 9.8; SFX.clack(.5); continue; } return { b }; } }
    const back = BZ[WI()]; if (d.z >= back - .05 && WI() < 2) return { stuck: [d.x, d.y, back - .05] }; if (WI() === 2 && (d.y <= 0 || d.z > back)) return { stuck: d.y <= 0 ? [d.x, .01, d.z] : null }; if (d.t > 2 || d.y < -1) return { gone: 1 }; return null; }
  function pop(b, chain) { b.pop = 1; const [sx, sy] = C.P(b.x, b.y, b.z), wi = WI(); let pts = b.pts;
    if (wi === 1) { st.combo++; pts *= Math.min(5, st.combo); } st.sc += pts; st.pops++; SFX.pop(); buzz(18); popFx(b, sx, sy); CARN.fx.text(sx, sy - 24, (wi === 1 && st.combo > 1 ? '×' + Math.min(5, st.combo) + ' ' : '') + '+' + pts, b.kind === 'star' || pts >= 50 ? '#ffd166' : '#fff', pts >= 50 ? 26 : 20);
    if (b.kind === 'nova') { st.ban = mkBanner('NOVA!', '#ffe14d', { z: 32, d: 1, y: G.H * .28 }); CARN.fx.ring(sx, sy, '#ffe14d', 160, .6, 4); setTimeout(() => { if (!st) return; st.b.filter(o => !o.pop && Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < 1.3).forEach(o => pop(o, true)); refill(); }, 120); }
    if (b.kind === 'star') SFX.cheer(.5); carnNote(st.pops % 10 + (wi === 3 ? 0 : 0), wi === 3 ? 1.1 : .8); }
  function refill() { const wi = WI(), tk = st; if (st.refill || !st.b.every(b => b.pop)) return; st.refill = true; st.wave++; const add = [5, 6, 0, 6][wi]; st.darts += add; SFX.cheer(1);
    st.ban = mkBanner(wi === 2 ? 'Every one popped!' : 'Cleared! +' + add + ' darts', CARN.TH(wi).acc, { z: 28, d: 1.5, y: G.H * .3 });
    if (wi === 2) { st.sc += st.darts * 30; st.darts = 0; return; } setTimeout(() => { if (st !== tk || st.over) return; LAY[wi](); st.refill = false; }, 700); }
  const LAY = [wallLayout, movingLayout, preciseLayout, floatLayout];
  g.lay = () => { if (!st) return; const q = CAMS[WI()]; C = CARN.cam({ f: Math.min(G.W * q.f, G.H * .8), hor: G.H * q.hor, Z0: q.Z0, Y0: q.Y0 }); S = null; };
  g.start = () => { const wi = WI(); st = { darts: [15, 18, 10, 16][wi], sc: 0, pops: 0, thrown: 0, combo: 0, wave: 0, t: 0, ban: null, fly: null, stuck: [], aim: null, sm: null, over: false }; CARN.fx.clear(); g.lay(); LAY[wi](); };
  function scene() { if (S && S.bg) S.bg.width = 0; const wi = WI(); return CARN.scene(wi, { name: ['Balloon Wall', 'Balloon Rush', 'Long Shot', 'Orb Pop'][wi], cam: C, floor: [[.2, 4, 0, 3], [.2, 4, 0, 3], [-.4, 12, 0, 4], [0, 16, -1.2, 9]][wi], side: wi !== 3, back: (c, th) => back(c, th, wi) }); }
  function back(c, th, wi) { const P = C.P;
    if (wi === 0) { const a = P(-.8, 2.15, BZ[0]), b = P(.8, .3, BZ[0]); c.fillStyle = '#5a341a'; rr(c, a[0] - 10, a[1] - 10, b[0] - a[0] + 20, b[1] - a[1] + 20, 8); c.fill(); let gr = c.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, '#c49560'); gr.addColorStop(1, '#a87a48'); c.fillStyle = gr; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      for (let i = 0; i < 700; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(90,50,20,.35)' : 'rgba(255,230,190,.2)'; c.fillRect(rnd(a[0], b[0]), rnd(a[1], b[1]), rnd(1, 2.5), rnd(1, 2)); }
      c.strokeStyle = th.trim; c.lineWidth = 3; c.strokeRect(a[0] - 4, a[1] - 4, b[0] - a[0] + 8, b[1] - a[1] + 8);
      const f0 = P(-1.1, .3, 1.2), f1 = P(1.1, 0, 1.2); gr = c.createLinearGradient(0, f0[1], 0, f1[1]); gr.addColorStop(0, '#d63a48'); gr.addColorStop(1, '#6a1018'); c.fillStyle = gr; c.fillRect(f0[0], f0[1], f1[0] - f0[0], G.H); c.fillStyle = th.trim; c.fillRect(f0[0], f0[1], f1[0] - f0[0], 4); }
    else if (wi === 1) { const a = P(-1.4, 2.3, BZ[1]), b = P(1.4, .3, BZ[1]); c.fillStyle = '#07021a'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      [[.65, '#ff3df0'], [1.0, '#8c6bff'], [1.4, '#3ef3ff']].forEach(([y, col]) => { const p = P(-1.4, y - .13, BZ[1]), q = P(1.4, y - .13, BZ[1]); CARN.tube(c, [[p[0], p[1]], [q[0], q[1]]], col, 1.4); });
      const o = P(0, 1.78, BZ[1]), k = o[2]; c.strokeStyle = 'rgba(255,225,77,.35)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.ellipse(o[0], o[1], .34 * k, .34 * .7 * k, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      CARN.tube(c, [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], '#ff3df0', 2, true); }
    else if (wi === 2) { [-2, 2].forEach(x => { for (let z = 3; z < 10; z += 1.4) { const p = P(x, 0, z), q = P(x, 1.2, z); c.fillStyle = '#5a3c20'; c.fillRect(p[0] - p[2] * .03, q[1], p[2] * .06, p[1] - q[1]); } });
      const a = P(-1.6, 2.4, 9), b = P(1.6, 0, 9); for (let i = 0; i < 12; i++) { const u = a[0] + (b[0] - a[0]) * i / 12; c.fillStyle = i % 2 ? '#7a5634' : '#6a4a2c'; c.fillRect(u, a[1], (b[0] - a[0]) / 12 + 1, b[1] - a[1]); } CARN.grain(c, a[0], a[1], b[0] - a[0], b[1] - a[1], '#2a1408', 1); }
    else { for (let i = 0; i < 9; i++) { const p = P(rnd(-4, 4), rnd(.2, 3.4), rnd(10, 16)); CARN.lamp(c, p[0], p[1], ['#b48cff', '#7dffea', '#ff7ad9', '#3ef3ff', '#6a5acd'][i % 5], p[2] * rnd(1.4, 2.6), .2); }
      const gx = G.W * .3, gy = G.H * .3; for (let k = 0; k < 2; k++) for (let i = 0; i < 260; i++) { const a = i * .09 + k * Math.PI, r = 4 + i * .42; c.fillStyle = `rgba(${200 + (i % 50)},${190 + (i % 60)},255,${.5 - i / 600})`; c.fillRect(gx + Math.cos(a) * r, gy + Math.sin(a) * r * .38, 1.6, 1.6); } CARN.lamp(c, gx, gy, '#fff4d8', 30, .8);   /* a spiral galaxy */
      CARN.stars(c, 0, G.H * .2, G.W, G.H * .5, 120, 13); for (let i = 0; i < 5; i++) { const x = rnd(0, G.W), y = rnd(G.H * .55, G.H * .8), r = rnd(4, 11); CARN.ball(c, x, y, r, '#5a5068', { hi: '#a89cb8' }); } } }
  /* the post or line a Wild West balloon is tied to */
  function tieArt(c, b) { if (b.kind === 'post') { const [px, py, k] = C.P(b.x0, 0, b.z), [, ty] = C.P(b.x0, b.tie, b.z), w = Math.max(2, .035 * k); CARN.shadow(c, px + w, py, w * 2.4, w * .6, .3); c.fillStyle = '#6a4a2a'; c.fillRect(px - w / 2, ty, w, py - ty); c.fillStyle = '#8a6440'; c.fillRect(px - w / 2, ty, w * .35, py - ty); }
    else { const a = C.P(b.x0 - .6, b.y0 + .35, b.z), q = C.P(b.x0 + .6, b.y0 + .35, b.z); c.strokeStyle = 'rgba(60,36,16,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + q[0]) / 2, a[1] + 8, q[0], q[1]); c.stroke(); const [bx] = C.P(b.x, b.y, b.z); c.beginPath(); c.moveTo(bx, a[1] + 6); c.lineTo(bx, C.P(b.x, b.y + b.r, b.z)[1]); c.stroke(); } }
  function dartArt(c, x, y, k, ang, wi, a = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(ang); c.scale(k, k);
    if (wi === 3) { CARN.lamp(c, 0, 0, '#7dffea', 18, .7); c.strokeStyle = '#e8fbff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-16, 0); c.lineTo(6, 0); c.stroke(); c.restore(); return; }
    c.strokeStyle = '#c9ccd1'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, 0); c.stroke(); c.strokeStyle = wi === 2 ? '#6a4a2a' : '#2b2f36'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-7, 0); c.lineTo(-17, 0); c.stroke();
    c.fillStyle = wi === 1 ? '#ff3df0' : wi === 2 ? '#c94a2a' : '#7dffb0'; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-26, -5); c.lineTo(-23, 0); c.lineTo(-26, 5); c.fill(); c.restore(); }
  g.down = p => { if (G.mode === 'touch' && st) st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st || !st.aim) return; const s2 = sight(); st.aim = null; st.sm = null; const r = sw && sw.dy < -30 ? calib('bal_t' + WI(), -sw.vy / G.H, 2) : 1; throwAt(s2, r); };   /* a plain lift throws at normal strength; an upward swipe throws softer or harder */
  g.flick = pk => { if (st) throwAt(aimFor(st, pk), calib('bal_m' + WI(), pk.m, 500)); };
  g.step = dt => { if (!st) return; st.t += dt; stepBanner(st, dt); CARN.fx.step(dt); moveBalloons(dt);
    const a = rawAim(); if (a && G.mode === 'motion') { if (!st.sm) st.sm = a.slice(); const k = 1 - Math.exp(-dt * 12); st.sm[0] += (a[0] - st.sm[0]) * k; st.sm[1] += (a[1] - st.sm[1]) * k; aimLog(st, sight()); }
    if (st.fly) { let res = null; for (let i = 0; i < 5 && !res; i++) res = dartStep(dt / 5);
      if (res) { const d = st.fly; st.fly = null;
        if (res.b) { pop(res.b); refill(); }
        else { if (WI() === 1) st.combo = 0; if (res.stuck) { st.stuck.push({ x: res.stuck[0], y: res.stuck[1], z: res.stuck[2], ang: Math.atan2(-d.vy, Math.hypot(d.vx, d.vz)) * .4 }); if (st.stuck.length > 24) st.stuck.shift(); SFX.thud(.45); } const [sx, sy] = C.P(d.x, d.y, Math.max(d.z, C.Z0 + 1)); CARN.fx.text(sx, sy - 16, 'Missed', '#ffb0b0', 16); }
        if (st.darts <= 0 && !st.over) { st.over = true; const tk = st; setTimeout(() => st === tk && G.end({ head: st.sc + ' points', sub: st.pops + ' popped from ' + st.thrown + ' darts' + (st.pops / Math.max(1, st.thrown) > .6 ? ' · Sharp shooter!' : ''), score: st.sc }), 900); } } } };
  g.draw = c => { if (!st) return; if (!S || !S.bg.width) S = scene(); c.drawImage(S.bg, 0, 0, G.W, G.H); CARN.ambient(c, S.A, G.t); const wi = WI();
    const items = st.b.filter(b => !b.pop).map(b => ({ z: b.z, d: () => { if (wi === 2) tieArt(c, b); drawBalloon(c, b); } }));
    st.stuck.forEach(s => items.push({ z: s.z + .01, d: () => { const [x, y, k] = C.P(s.x, s.y, s.z); dartArt(c, x, y, cl(k / 260, .35, 1), Math.PI + .5 + s.ang, wi); } }));
    if (st.fly) { const d = st.fly; items.push({ z: d.z, d: () => { if (d.z - C.Z0 < .3) return; const [x, y, k] = C.P(d.x, d.y, d.z), [x2, y2] = C.P(d.x - d.vx * .02, d.y - d.vy * .02, d.z - d.vz * .02); dartArt(c, x, y, cl(k / 200, .4, 2.4), Math.atan2(y - y2, x - x2), wi); } }); }
    items.sort((p, q) => q.z - p.z).forEach(i => i.d());
    const s2 = !st.fly && !st.over ? sight() : null; if (s2) { const col = ['#7dffb0', '#3ef3ff', '#ffd28a', '#7dffea'][wi], [gx, gy] = s2; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 10, 0, TAU); c.moveTo(gx - 17, gy); c.lineTo(gx - 6, gy); c.moveTo(gx + 6, gy); c.lineTo(gx + 17, gy); c.moveTo(gx, gy - 17); c.lineTo(gx, gy - 6); c.moveTo(gx, gy + 6); c.lineTo(gx, gy + 17); c.stroke(); }
    CARN.fx.draw(c);
    for (let i = 0; i < Math.min(st.darts, 18); i++) dartArt(c, 40 + i * 17, G.H - 30, .75, -Math.PI / 2, wi);
    scoreHud(c, ['SCORE', st.sc, CARN.TH(wi).acc], [wi === 1 && st.combo > 1 ? 'COMBO ×' + Math.min(5, st.combo) : 'DARTS', st.darts]); banner(c, st.ban); };
  g.stop = () => { CARN.fx.clear(); S = null; };
  g.test = { get st() { return st; }, throwAt, get C() { return C; },
    auto() { if (!st || st.fly || st.over || st.darts <= 0) return false; const L = st.b.filter(b => !b.pop && !(b.kind === 'shield' && !shieldOpen(b))); if (!L.length) return false; const b = L[(Math.random() * L.length) | 0], wi = WI();
      const dz = b.z - C.Z0 - .4, p = C.P(b.x, b.y + (wi === 2 ? 3 * (dz / 16) ** 2 * (1 + dz / 16 * .2) : 0), b.z); throwAt([p[0], p[1]], 1); return true; } };
  return g;
})();
