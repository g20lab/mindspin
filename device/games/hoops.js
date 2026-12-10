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
    const v = vOf(th), pf = 1 + (Math.sqrt(cl(r, .2, 3)) - 1) * DIF().pf * [.4, .45, .9][G.diff];   /* Easy and Normal forgive a too-soft or too-hard flick */
    const ang = Math.atan2(hx - b.x, hz - b.z) + lat * (4.2 / Math.max(3.5, D)), vh = v * Math.cos(th) * pf;
    st.balls.push({ x: b.x, y: b.y, z: b.z, py: b.y, vx: vh * Math.sin(ang), vy: v * Math.sin(th) * pf, vz: vh * Math.cos(ang), t: 0, rim: false, board: false, scored: false, rot: 0, bounces: 0, sp: st.sp });
    SFX.whoosh(); buzz(8);
  }
  g.down = p => { if (p.y > G.H - 70) { spot(st.si + (p.x < G.W / 2 ? -1 : 1)); SFX.tick(.6); st.sw = null; return; } st.sw = p; };
  g.up = (p, sw) => { if (!st.sw || !st.ready || G.mode !== 'touch') return; const [bx, by, bs] = P3(st.ready.x, st.ready.y, st.ready.z);
    if (Math.hypot(st.sw.x - bx, st.sw.y - by) > bs * RB * 3.2 + 30 || sw.dy > -30 || sw.vy > -200) return; st.sw = null;
    launch(calib('hoops_t', -sw.vy / G.H, 2.6), Math.atan2(sw.vx, -sw.vy) * .4); };
  g.flickMin = 140;   /* a gentle flick of the wrist is enough to shoot (Dec 2026: it used to need a hard jerk) */
  g.flick = pk => launch(calib('hoops_m2', Math.min(pk.m, 650), 210), aimBefore(220) * .32 * [.3, .5, .85][G.diff]);   /* power is measured against your own usual flick (learnt afresh), so a normal flick is a good shot from anywhere; aim errors count less on Easy and Normal */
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

