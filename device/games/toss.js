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
  g.start = () => { CARN.fx.clear(); st = { made: 0, miss: 0, balls: [], ban: null, parts: [], over: false, bx: 0, fanI: 0, hint: 4 }; newRound(); };
  function launch(r, lat) { const b = st.ready; if (!b || st.over || st.balls.length) return; st.ready = null;
    const D = Math.hypot(st.bx - b.x, st.dist - b.z), h = BH + .05 - b.y, th = 52 * Math.PI / 180, v = Math.sqrt(GRAV * D * D / (2 * Math.cos(th) ** 2 * (D * Math.tan(th) - h))), pf = 1 + (Math.sqrt(cl(r, .2, 3)) - 1) * TD().pf, vh = v * Math.cos(th) * pf, ang = Math.atan2(st.bx - b.x, st.dist - b.z) + lat;
    st.balls.push({ ...b, vx: vh * Math.sin(ang), vy: v * Math.sin(th) * pf, vz: vh * Math.cos(ang), t: 0, py: b.y, rim: false, ra: rnd(0, 6), rb: rnd(0, 6), wa: rnd(5, 9), wb: rnd(-4, 4), trail: [] }); SFX.whoosh(); buzz(8); }
  const fanPos = () => P3(st.wind > 0 || (!st.wind && st.lastSide > 0) ? -.6 : .6, .75, 2.1), binPos = () => P3(st.bx, BH * .5, st.dist);
  g.down = p => { st.sw = null; const fp = fanPos(), bp = binPos();
    if (Math.hypot(p.x - fp[0], p.y - fp[1]) < Math.max(44, fp[2] * .3)) { st.fanSet = true; st.fanI = (FANS.indexOf(st.wind) + 1) % FANS.length; if (st.fanI < 0) st.fanI = 1; st.wind = FANS[st.fanI]; if (st.wind) st.lastSide = Math.sign(st.wind); SFX.tick(.7); st.hint = 0;
      st.ban = mkBanner(st.wind ? 'Fan ' + (Math.abs(st.wind) > 2 ? 'high' : 'low') + (st.wind > 0 ? ' →' : ' ←') : 'Fan off', '#9fd3ff', { z: 26, d: .8, y: G.H * .3 }); return; }
    if (Math.hypot(p.x - bp[0], p.y - bp[1]) < Math.max(56, bp[2] * BR * 2.2) && !st.balls.length) { st.drag = true; st.hint = 0; return; }
    st.sw = p; };
  g.move = p => { if (!st.drag) return; const sy = Math.max(hor + 6, p.y), d = f * Y0 / (sy - hor); st.dist = cl(d + Z0, 1.5, 5.5); st.bx = cl((p.x - cxs) * d / f, -1.3, 1.3); st.binMoved = true; };
  g.up = (p, sw) => { if (st.drag) { st.drag = false; SFX.thud(.3); return; } if (!st.sw || G.mode !== 'touch' || sw.dy > -30 || sw.vy > -200) return; st.sw = null; launch(calib('toss_t', -sw.vy / G.H, 2.4), Math.atan2(sw.vx, -sw.vy) * .55); };
  g.flick = pk => { const a = aimFor(st, pk); launch(calib('toss_m', pk.m, 480), (a ? a[0] / (G.W * .5) : MO.px) * .5); };   /* the aim from just before the flick began */
  function done(ok) { st.balls = []; if (ok) { st.made++; SFX.cheer(.55); buzz(25); st.ban = mkBanner(['Nice!', 'In!', 'Swish!', 'Perfect!'][st.made % 4], '#ffd166', { d: 1, z: 40, sub: st.made + ' in' }); newRound(); }
    else { st.miss++; SFX.groan(); st.ban = mkBanner('Missed', '#ff9a9a', { d: 1, z: 36, sub: (3 - st.miss) + ' miss' + (3 - st.miss === 1 ? '' : 'es') + ' left' });
      if (st.miss >= 3) { st.over = true; setTimeout(() => G.end({ head: st.made + ' in the bin', sub: st.made >= 10 ? 'Office champion.' : 'The fan wins this time.', score: st.made }), 1100); } else st.ready = READY(); } }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); CARN.fx.step(dt); st.wob = Math.max(0, (st.wob || 0) - dt * 1.6); if (G.mode === 'motion') aimLog(st, [MO.px * G.W * .5, MO.py * G.H * .3]); const z = st.dist;
    if (Math.random() < Math.abs(st.wind) * dt * 3) st.parts.push({ x: st.wind > 0 ? -1.6 : 1.6, y: rnd(.4, 2), z: rnd(.6, z + .5), t: 0 });
    st.parts = st.parts.filter(q => { q.x += st.wind * dt * .7; q.t += dt; return q.t < 3 && Math.abs(q.x) < 1.8; });
    const n = 4, h = dt / n;
    for (const b of st.balls) for (let i = 0; i < n; i++) { if (b.in) { b.y = Math.max(RB + .02, b.y - 2 * h); continue; }
      b.py = b.y; b.vx += st.wind * h; b.vy -= GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.rot += h * 8; b.ra += b.wa * h; b.rb += b.wb * h; b.t += h; if (i === 0) { b.trail.push([b.x, b.y, b.z]); if (b.trail.length > 9) b.trail.shift(); }
      const dx = b.x - st.bx, dz = b.z - z, dxz = Math.hypot(dx, dz) || 1e-6, qx = st.bx + dx / dxz * BR, qz = z + dz / dxz * BR, ex = b.x - qx, ey = b.y - BH, ez = b.z - qz, d = Math.hypot(ex, ey, ez), R = RB + .012;
      if (d < R) { const nx = ex / d, ny = ey / d, nz = ez / d; b.x = qx + nx * R; b.y = BH + ny * R; b.z = qz + nz * R; const vn = b.vx * nx + b.vy * ny + b.vz * nz; if (vn < 0) { b.vx -= 1.4 * vn * nx; b.vy -= 1.4 * vn * ny; b.vz -= 1.4 * vn * nz; b.rim = true; b.wa = -b.wa * 1.3; st.wob = .6; SFX.clack(.5); SFX.rim(.5); } }
      if (b.py >= BH && b.y < BH && b.vy < 0 && dxz < BR - RB * .4) { b.in = true; SFX.thud(.6); st.wob = 1; const [sx, sy] = P3(st.bx, BH, z); CARN.fx.burst(sx, sy, { n: 18, kind: 'confetti', cols: ['#ffd166', '#9fd3ff', '#ff8fb0', '#fff'], up: 200, v0: 60, v1: 220, g: 380, s0: 2, s1: 4 }); CARN.fx.ring(sx, sy, '#ffd166', 70, .45, 3); carnNote(Math.min(9, st.made + 2)); setTimeout(() => done(true), 450); }
      if (!b.in && b.y < BH && dxz < BR + RB && dxz > BR - RB) { b.x = st.bx + dx / dxz * (BR + RB); b.z = z + dz / dxz * (BR + RB); b.vx *= -.3; b.vz *= -.3; }
      if (b.y < RB && !b.in) { b.y = RB; b.vy = Math.abs(b.vy) * .32; b.vx *= .62; b.vz *= .62; b.wa *= .6; if (Math.abs(b.vy) > .4) SFX.bounce(.25); if (!b.miss) { b.miss = true; SFX.bounce(.4); setTimeout(() => done(false), 600); } } }
  };
  /* ---------- the office: drawn once ---------- */
  function office() { return off(c => { const W = G.W, H = G.H, wallB = P3(0, 0, 6)[1];
    let gr = c.createLinearGradient(0, 0, 0, wallB); gr.addColorStop(0, '#e9dfcc'); gr.addColorStop(.7, '#d6c7ad'); gr.addColorStop(1, '#c2b293'); c.fillStyle = gr; c.fillRect(0, 0, W, wallB);
    for (let x = 0; x < W; x += 6) { c.fillStyle = `rgba(120,100,70,${.03 + ((x * 7) % 5) * .006})`; c.fillRect(x, 0, 3, wallB); }   /* wallpaper stripes */
    const wb = P3(0, .9, 6)[1]; gr = c.createLinearGradient(0, wb, 0, wallB); gr.addColorStop(0, '#7a5a3c'); gr.addColorStop(1, '#5a3e26'); c.fillStyle = gr; c.fillRect(0, wb, W, wallB - wb); c.fillStyle = '#8f6c48'; c.fillRect(0, wb, W, 4);   /* wainscot */
    for (let x = P3(-3, 0, 6)[0]; x < W; x += (P3(.6, 0, 6)[0] - P3(0, 0, 6)[0])) { c.strokeStyle = 'rgba(30,18,8,.35)'; c.lineWidth = 2; c.strokeRect(x + 6, wb + 8, (P3(.6, 0, 6)[0] - P3(0, 0, 6)[0]) - 12, wallB - wb - 16); }
    const w1 = P3(-1.7, 2.75, 6), w2 = P3(.3, 1.15, 6), ww = w2[0] - w1[0], wh = w2[1] - w1[1];   /* the window: dusk sky and a city */
    gr = c.createLinearGradient(0, w1[1], 0, w2[1]); gr.addColorStop(0, '#3a5c9a'); gr.addColorStop(.6, '#e8a27a'); gr.addColorStop(1, '#f6d29a'); c.fillStyle = gr; c.fillRect(w1[0], w1[1], ww, wh);
    for (let i = 0; i < 14; i++) { const bx = w1[0] + i * ww / 14, bh = wh * (.25 + ((i * 47) % 40) / 100); c.fillStyle = i % 2 ? '#2e3550' : '#3a4060'; c.fillRect(bx, w2[1] - bh, ww / 14 + 1, bh); for (let yy = w2[1] - bh + 4; yy < w2[1] - 3; yy += 6) for (let xx = bx + 2; xx < bx + ww / 14 - 2; xx += 4) if ((xx * 3 + yy * 7 + i) % 4 === 0) { c.fillStyle = 'rgba(255,220,140,.75)'; c.fillRect(xx, yy, 1.5, 2); } }
    c.fillStyle = 'rgba(240,235,225,.55)'; for (let y = w1[1]; y < w1[1] + wh * .42; y += 5) c.fillRect(w1[0], y, ww, 2.5);   /* blinds half down */
    c.strokeStyle = '#f4efe6'; c.lineWidth = 6; c.strokeRect(w1[0], w1[1], ww, wh); c.lineWidth = 3; c.beginPath(); c.moveTo(w1[0] + ww / 2, w1[1]); c.lineTo(w1[0] + ww / 2, w2[1]); c.stroke(); c.fillStyle = '#e4ddd0'; c.fillRect(w1[0] - 8, w2[1], ww + 16, 7);
    const cl1 = P3(1.05, 2.25, 6); CARN.shadow(c, cl1[0] + 3, cl1[1] + 3, 20, 20, .25); c.fillStyle = '#2b2f36'; c.beginPath(); c.arc(cl1[0], cl1[1], 19, 0, TAU); c.fill(); c.fillStyle = '#f8f5ee'; c.beginPath(); c.arc(cl1[0], cl1[1], 16, 0, TAU); c.fill();
    c.strokeStyle = '#222'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(cl1[0] + Math.cos(a) * 13, cl1[1] + Math.sin(a) * 13); c.lineTo(cl1[0] + Math.cos(a) * 15, cl1[1] + Math.sin(a) * 15); c.stroke(); }
    const pf = P3(.75, 1.95, 6); c.fillStyle = '#5a3e26'; c.fillRect(pf[0] - 4, pf[1] + 20, 60, 44); gr = c.createLinearGradient(0, pf[1] + 24, 0, pf[1] + 60); gr.addColorStop(0, '#7ab0c8'); gr.addColorStop(1, '#5a8a4a'); c.fillStyle = gr; c.fillRect(pf[0], pf[1] + 24, 52, 36);   /* a framed landscape */
    gr = c.createLinearGradient(0, wallB, 0, H); gr.addColorStop(0, '#4c5560'); gr.addColorStop(1, '#6e7884'); c.fillStyle = gr; c.fillRect(0, wallB, W, H - wallB);   /* carpet */
    for (let i = 0; i < 2600; i++) { const x = rnd(-3, 3), z = rnd(-.4, 6), p = P3(x, 0, z); c.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)'; c.fillRect(p[0], p[1], 1.4, 1.4); }
    for (let x = -3; x <= 3; x += .6) { const a = P3(x, 0, 6), b = P3(x, 0, -.5); c.strokeStyle = 'rgba(0,0,0,.06)'; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.fillStyle = '#3a2a1c'; const bb = P3(-3, .08, 5.98), bb2 = P3(3, 0, 5.98); c.fillRect(0, bb[1], W, bb2[1] - bb[1]);   /* skirting board */
    gr = c.createRadialGradient(W * .3, 0, 10, W * .3, 0, H * .8); gr.addColorStop(0, 'rgba(255,240,200,.28)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);   /* ceiling light */
    const cab = [P3(1.25, 1.05, 4.8), P3(1.9, 0, 4.8)]; gr = c.createLinearGradient(cab[0][0], 0, cab[1][0], 0); gr.addColorStop(0, '#8a929c'); gr.addColorStop(1, '#5e6670'); c.fillStyle = gr; c.fillRect(cab[0][0], cab[0][1], cab[1][0] - cab[0][0], cab[1][1] - cab[0][1]);   /* filing cabinet */
    for (let k = 1; k < 3; k++) { const y = cab[0][1] + (cab[1][1] - cab[0][1]) * k / 3; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(cab[0][0], y, cab[1][0] - cab[0][0], 2); c.fillStyle = '#d0d6dc'; c.fillRect((cab[0][0] + cab[1][0]) / 2 - 8, y - 14, 16, 4); }
    const pot = P3(-1.5, 0, 4.4), pk = pot[2]; c.fillStyle = '#b5552e'; c.beginPath(); c.moveTo(pot[0] - pk * .14, pot[1] - pk * .3); c.lineTo(pot[0] + pk * .14, pot[1] - pk * .3); c.lineTo(pot[0] + pk * .1, pot[1]); c.lineTo(pot[0] - pk * .1, pot[1]); c.fill();   /* a plant */
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3; c.fillStyle = i % 2 ? '#2f7a3a' : '#3f9a4a'; c.beginPath(); c.ellipse(pot[0] + Math.cos(a) * pk * .2, pot[1] - pk * .3 + Math.sin(a) * pk * .25, pk * .05, pk * .17, a + Math.PI / 2, 0, TAU); c.fill(); }
    const d1 = P3(-1.9, .74, .8), d2 = P3(-.75, .74, .8), d3 = P3(-.75, 0, .8);   /* the desk you throw from, laptop and mug on it */
    gr = c.createLinearGradient(0, d1[1] - 20, 0, d1[1] + 10); gr.addColorStop(0, '#8a5e3a'); gr.addColorStop(1, '#5e3e24'); c.fillStyle = gr; c.fillRect(0, d1[1] - 18, d2[0], 22); c.fillStyle = '#4a301c'; c.fillRect(d2[0] - 14, d1[1] + 4, 14, d3[1] - d1[1]);
    c.fillStyle = '#c8ccd2'; c.fillRect(d2[0] - 120, d1[1] - 24, 70, 8); c.fillStyle = '#2b2f36'; c.fillRect(d2[0] - 116, d1[1] - 70, 62, 46); c.fillStyle = '#4a7ab0'; c.fillRect(d2[0] - 112, d1[1] - 66, 54, 38);
    c.fillStyle = '#e8e2d6'; c.fillRect(d2[0] - 40, d1[1] - 42, 20, 24); c.strokeStyle = '#e8e2d6'; c.lineWidth = 3; c.beginPath(); c.arc(d2[0] - 18, d1[1] - 31, 6, -1.2, 1.2); c.stroke(); }); }
  /* ---------- the bin: a wire-mesh office basket ---------- */
  function ring(y, r, n = 36) { const o = [], z = st.dist; for (let i = 0; i <= n; i++) { const a = i / n * TAU; o.push(P3(st.bx + Math.cos(a) * r, y, z + Math.sin(a) * r)); } return o; }
  function path(c, P) { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }
  function bin(c, front) { const z = st.dist, X0 = st.bx, wob = Math.sin(G.t * 30) * (st.wob || 0) * .012, top = ring(BH, BR), bot = ring(0, BR * .8), n = top.length - 1;
    if (!front) { const s0 = P3(X0, 0, z); CARN.shadow(c, s0[0] + s0[2] * .05, s0[1], s0[2] * BR * 1.25, s0[2] * BR * .4, .4);
      const gr = c.createLinearGradient(0, top[0][1] - 30, 0, bot[0][1]); gr.addColorStop(0, '#141820'); gr.addColorStop(1, '#2a303a'); c.fillStyle = gr; path(c, top); c.fill();   /* the inside, dark */
      c.strokeStyle = 'rgba(140,150,165,.55)'; c.lineWidth = 1; for (let i = 0; i < 18; i++) { const a = Math.PI * i / 18, p = P3(X0 + Math.cos(a) * BR, BH, z + Math.sin(a) * BR), q = P3(X0 + Math.cos(a) * BR * .8, 0, z + Math.sin(a) * BR * .8); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }   /* the far wall's mesh, seen through */
      c.strokeStyle = '#8a95a2'; c.lineWidth = Math.max(1.5, top[0][2] * .012); path(c, top.slice(0, n / 2 + 1)); c.stroke(); return; }
    c.save(); c.translate(0, 0); const L = P3(X0 - BR, BH, z), R = P3(X0 + BR, BH, z);
    c.fillStyle = 'rgba(70,80,95,.35)'; c.beginPath(); top.slice(n / 2).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); bot.slice(n / 2).reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();   /* see-through mesh */
    for (let i = 0; i <= 26; i++) { const a = Math.PI + Math.PI * i / 26, lit = .35 + .65 * Math.max(0, Math.sin(a + Math.PI * .65)), p = P3(X0 + Math.cos(a) * BR + wob, BH, z + Math.sin(a) * BR), q = P3(X0 + Math.cos(a) * BR * .8, 0, z + Math.sin(a) * BR * .8); c.strokeStyle = `rgba(${170 + lit * 80 | 0},${180 + lit * 70 | 0},${195 + lit * 60 | 0},.85)`; c.lineWidth = Math.max(1, p[2] * .006); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    [.25, .5, .75].forEach(u => { const pr = ring(BH * u, BR * (.8 + .2 * u)); c.strokeStyle = 'rgba(190,200,212,.7)'; c.lineWidth = Math.max(1, pr[0][2] * .007); path(c, pr.slice(n / 2)); c.stroke(); });
    const bt = bot.slice(n / 2); c.strokeStyle = '#6a7482'; c.lineWidth = Math.max(2, bt[0][2] * .018); path(c, bt); c.stroke();
    const tf = top.slice(n / 2); c.strokeStyle = '#4a525e'; c.lineWidth = Math.max(3, top[0][2] * .03); path(c, tf); c.stroke(); c.strokeStyle = '#e8eef5'; c.lineWidth = Math.max(1.5, top[0][2] * .012); path(c, tf); c.stroke();   /* the rolled rim, lit on top */
    c.restore(); }
  /* ---------- crumpled paper: a jagged faceted ball, turned in 3D and lit from the window ---------- */
  const MESH = (() => { const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const mid = {}, m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] != null) return mid[k]; const v = V[a].map((x, i) => (x + V[b][i]) / 2), l = Math.hypot(...v); V.push(v.map(x => x / l)); return mid[k] = V.length - 1; };
    F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
    return { F, V: V.map((v, i) => { const k = .72 + ((i * 2654435761) % 1000) / 1000 * .38; return v.map(x => x * k); }) }; })();
  function paper(c, b) { const [x, y, s] = P3(b.x, b.y, b.z), r = Math.max(2.5, s * RB * 1.08); const sh = P3(b.x, 0, b.z); CARN.shadow(c, sh[0], sh[1], r * 1.2, r * .36, cl(.45 - b.y * .1, .08, .45));
    const ca = Math.cos(b.ra || 0), sa = Math.sin(b.ra || 0), cb = Math.cos(b.rb || 0), sb = Math.sin(b.rb || 0), L = [-.45, -.6, .66];
    const P = MESH.V.map(([vx, vy, vz]) => { const y1 = vy * ca - vz * sa, z1 = vy * sa + vz * ca, x2 = vx * cb + z1 * sb, z2 = -vx * sb + z1 * cb; return [x + x2 * r, y + y1 * r, z2]; });
    const faces = MESH.F.map(f => { const [a, b2, d] = f.map(i => P[i]), ux = b2[0] - a[0], uy = b2[1] - a[1], uz = (b2[2] - a[2]) * r, vx = d[0] - a[0], vy = d[1] - a[1], vz = (d[2] - a[2]) * r, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
      return { f, z: (a[2] + b2[2] + d[2]) / 3, nz: nz / nl, lit: (nx * L[0] + ny * L[1] + nz * L[2]) / nl }; });
    faces.filter(q => q.nz < 0).sort((p, q) => p.z - q.z).forEach(q => { const l = cl(-q.lit, 0, 1), v = 150 + l * 105 | 0; c.fillStyle = `rgb(${v},${v - 2},${v - 10})`; c.strokeStyle = `rgba(110,105,95,${.25 + (1 - l) * .3})`; c.lineWidth = .7; c.beginPath(); q.f.forEach((i, k) => k ? c.lineTo(P[i][0], P[i][1]) : c.moveTo(P[i][0], P[i][1])); c.closePath(); c.fill(); c.stroke(); });
    c.fillStyle = 'rgba(80,110,170,.35)'; c.fillRect(x - r * .3, y + Math.sin(b.ra || 0) * r * .3, r * .5, .8); }   /* a ruled line of the page showing */
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = office(); c.drawImage(bg, 0, 0, G.W, G.H);
    const fp = fanPos(), fx = fp[0] < G.W / 2 ? -.6 : .6, fr = fp[2] * .2, fb = P3(fx, 0, 2.1)[1];   /* the desk fan */
    CARN.shadow(c, fp[0], fb, fr * .9, fr * .22, .35); let gr = c.createLinearGradient(fp[0] - 4, 0, fp[0] + 4, 0); gr.addColorStop(0, '#1e2228'); gr.addColorStop(.5, '#5a626e'); gr.addColorStop(1, '#1e2228'); c.fillStyle = gr; c.fillRect(fp[0] - 4, fp[1], 8, fb - fp[1]);
    c.fillStyle = '#2b2f36'; c.beginPath(); c.ellipse(fp[0], fb, fr * .6, fr * .16, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.ellipse(fp[0], fb - 2, fr * .5, fr * .08, 0, Math.PI, TAU); c.fill();
    c.fillStyle = 'rgba(210,220,232,.55)'; for (let i = 0; i < 4; i++) { const a = G.t * Math.abs(st.wind) * 9 + i * TAU / 4 + .3; c.beginPath(); c.ellipse(fp[0] + Math.cos(a) * fr * .5, fp[1] + Math.sin(a) * fr * .5, fr * .45, fr * .17, a, 0, TAU); c.fill(); }
    gr = c.createRadialGradient(fp[0] - fr * .3, fp[1] - fr * .3, 1, fp[0], fp[1], fr * .2); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8a929c'); c.fillStyle = gr; c.beginPath(); c.arc(fp[0], fp[1], fr * .18, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(40,45,52,.9)'; c.lineWidth = 2.5; c.beginPath(); c.arc(fp[0], fp[1], fr, 0, TAU); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(fp[0], fp[1]); c.lineTo(fp[0] + Math.cos(a) * fr, fp[1] + Math.sin(a) * fr); c.stroke(); }
    if (st.wind) CARN.lamp(c, fp[0], fp[1], '#cfe8ff', fr * 1.8, .18);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; st.parts.forEach(q => { const a = P3(q.x, q.y, q.z), b = P3(q.x - Math.sign(st.wind) * .25, q.y, q.z); c.globalAlpha = Math.min(1, 3 - q.t) * .7; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); c.globalAlpha = 1;
    st.balls.forEach(b => { if (b.in) return; b.trail.forEach((q, i) => { const [tx, ty, tk] = P3(q[0], q[1], q[2]); c.fillStyle = `rgba(255,255,255,${i / b.trail.length * .22})`; c.beginPath(); c.arc(tx, ty, Math.max(1, tk * RB * .6), 0, TAU); c.fill(); }); });
    bin(c, false); st.balls.filter(b => b.in).forEach(b => paper(c, b)); bin(c, true); st.balls.filter(b => !b.in).sort((p, q) => q.z - p.z).forEach(b => paper(c, b)); if (st.ready) paper(c, Object.assign(st.ready, { ra: G.t * .4, rb: G.t * .25 }));
    CARN.fx.draw(c);
    const wl = st.wind ? (st.wind > 0 ? 'Wind →  ' : 'Wind ←  ') + Math.abs(st.wind).toFixed(1) : 'No wind'; txt(c, wl, G.W / 2, 108, { s: 15, w: 800, c: st.wind ? '#9fd3ff' : 'rgba(255,255,255,.7)', sh: 1 });
    if (st.ready && G.mode === 'motion') { const ax = aimHeld(st) ? aimHeld(st)[0] / (G.W * .5) : MO.px, a = P3(Math.sin(ax * .5) * 1.2, .02, st.ready.z + Math.cos(ax * .5) * 1.2), b = P3(0, .02, .4); c.strokeStyle = 'rgba(255,209,102,.7)'; c.setLineDash([4, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); c.setLineDash([]); }
    scoreHud(c, ['IN THE BIN', st.made, '#ffd166'], ['MISSES', st.miss + ' / 3', st.miss === 2 ? '#ff8a8a' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, launch };
  return g;
})();

