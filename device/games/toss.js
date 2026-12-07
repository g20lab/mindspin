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

