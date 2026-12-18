/* ======================= 14. Knock 'Em Down: four ball-toss booths =======================
   Aim (point the phone, or a finger down: the sight sits above it) and pitch (flick forward, or swipe up). A soft throw drops
   low, a hard one flies high and hits harder. The ball is a real body: it flies, strikes, carries on through the stack and
   knocks pins into pins; a pin with nothing under it falls. What is in front of you changes per world:
     Classic Boardwalk  Three-Pin Knockdown: three heavy milk bottles, two and one. Find the spot low between the bottom pair
                        and all three go; hit the top one and only it falls. Six sets, three balls a set.
     Neon Nights        Five-Target Tower: five glowing blocks in a new formation every set (tower, pyramid, column, bridge).
                        Each formation has its own weak point; the more go down together, the bigger the score.
     Wild West          Single Precision: one small tin can on a fence post, further away and somewhere else every throw.
                        No stack to save you: dead centre scores most, and hits in a row multiply.
     Cosmic Carnival    Dynamic Knockdown: crystal targets ride hover platforms that slide, rise and sink at different
                        depths. The energy ball flies straight along your aim; throw ahead of them. Clear a wave for more balls.
   ===== */
const cans = (() => {
  let st = null, S = null, C = null;
  const g = { recentre: true, id: 'cans', n: 'Knock ’Em Down', hue: '#ff8f4a', ic: 'gcans', line: 'Milk bottles, a neon tower, one tin can, hovering crystals: knock them down.',
    tag: 'Four knockdown booths: three milk bottles, a glowing five-block tower, one tin can far away, crystals riding hover platforms.',
    how: { touch: 'Finger down to aim, swipe up to throw.', motion: 'Point to aim, pitch the phone forward.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  carnWorlds(g, ['Classic Boardwalk: three heavy milk bottles, two and one. Hit low between the bottom pair and all three go. Six sets.',
    'Neon Nights: five glowing blocks in a new formation every set. Each has its own weak point; knock more down together for more.',
    'Wild West: one small tin can on a fence post, somewhere new every throw. Dead centre scores most; hits in a row multiply.',
    'Cosmic Carnival: crystals ride hover platforms that slide, rise and sink. Your energy ball flies straight: throw ahead of them.']);
  const WI = () => g.world(), DI = () => G.diff, BR = .05;
  const CAMS = [{ Z0: -.6, Y0: 1.3, hor: .4, f: 1.6 }, { Z0: -.6, Y0: 1.35, hor: .42, f: 1.5 }, { Z0: -.8, Y0: 1.35, hor: .4, f: 1.7 }, { Z0: -.4, Y0: 1.35, hor: .46, f: 1.3 }];
  const ZT = [2, 2.2, 4, 4];   /* the depth the sight sits at */
  /* ---------- the pins: anything that stands and can be knocked ---------- */
  function pin(o) { return Object.assign({ st: 1, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, tip: 0, vt: 0, fl: 0, a: 1, rest: false }, o); }
  /* surfaces: where pins stand and land: { x0, x1, z0, z1, y, vx, plat } */
  function surf(p) { return st.surfs.find(s => p.x > s.x0 + (s.dx || 0) && p.x < s.x1 + (s.dx || 0) && p.z > s.z0 && p.z < s.z1 && p.y >= s.y + (s.dy || 0) - .08); }
  function knock(p, vx, vy, vz, vr, src) { if (p.st !== 1) { p.vx += vx * .5; p.vy += vy * .5; p.vz += vz * .5; return; } p.st = 2; p.vx = vx; p.vy = vy; p.vz = vz; p.vr = vr; p.vt = vz * 2.2 + rnd(-1, 1); p.fl = 1; st.down++; carnNote(st.down + 1, .7);
    const [sx, sy] = C.P(p.x, p.y + p.h / 2, p.z); W_[WI()].hitFx(p, sx, sy, src); }
  function physics(dt) {
    st.pins.forEach(p => { if (p.st !== 1) return; const s = p.on; if (s && s.plat) { p.x = p.x0 + (s.dx || 0); p.y = p.y0 + (s.dy || 0); } });
    /* support: a standing pin needs something under it */
    st.pins.forEach(p => { if (p.st !== 1 || !p.row) return; const U = st.pins.filter(q => q !== p && q.st === 1 && q.row === p.row - 1 && Math.abs(q.x - p.x) < (q.w + p.w) * .5 * .95 && Math.abs(q.z - p.z) < .15);
      const ok = U.some(q => Math.abs(q.x - p.x) < q.w * .3) || (U.some(q => q.x <= p.x + .005) && U.some(q => q.x >= p.x - .005)); if (!ok) { const side = U.length ? Math.sign(p.x - U[0].x) || 1 : (Math.random() < .5 ? -1 : 1); knock(p, side * rnd(.3, .7), 0, rnd(.1, .5), side * rnd(2, 4)); } });   /* its weight must sit over what holds it up */
    st.pins.forEach(p => { if (p.st !== 2) return; p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt; p.tip = cl(p.tip + p.vt * dt, -1.5, 1.5); p.fl = Math.max(0, p.fl - dt * 2);
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      if (sp > .8) st.pins.forEach(q => { if (q.st !== 1 || q === p) return; if (Math.abs(q.x - p.x) < (q.w + p.w) * .5 && p.y < q.y + q.h && p.y + p.h * Math.cos(p.tip) > q.y && Math.abs(q.z - p.z) < .16) knock(q, p.vx * .6 + (q.x - p.x) * 2, Math.max(0, p.vy * .3), Math.max(.4, p.vz * .6), (q.x - p.x) * 18 + rnd(-2, 2), 'chain'); });
      const s = surf(p); if (s && p.y <= s.y + (s.dy || 0) && p.vy < 0) { p.y = s.y + (s.dy || 0); if (p.vy < -1.2) { p.vy = -p.vy * .25; p.vx *= .6; p.vz *= .6; SFX.clack(.3); } else { p.vy = 0; p.vx *= .9; p.vz *= .9; p.vr *= .85; p.vt *= .8; p.rot += ((Math.round(p.rot / (Math.PI / 2)) * Math.PI / 2) - p.rot) * .2; } }
      if (p.y < (st.floorY || 0) - 2) { p.st = 3; } if (p.y < (st.floorY || 0) + .02 && !s) { if (st.floorY === -9) return; p.y = st.floorY || 0; if (p.vy < -1) { p.vy = -p.vy * .2; SFX.thud(.25); } else { p.vy = 0; p.vx *= .85; p.vz *= .85; p.vr *= .8; } } });
  }
  /* the ball in flight: through the pins */
  function ballStep(b, dt) { if (!b.free) b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.t += dt; b.spin += dt * 14;
    for (const p of st.pins) { if (p.st !== 1 || b.hits.has(p)) continue; const hw = p.w / 2 + BR, rel = b.y - p.y;
      if (Math.abs(b.x - p.x) < hw && rel > -BR && rel < p.h + BR && Math.abs(b.z - p.z) < p.w / 2 + BR) { b.hits.add(p); const off = (p.x - b.x) / hw, hgt = cl(rel / p.h, 0, 1), sp = Math.hypot(b.vx, b.vy, b.vz), pw = sp / 7 * (p.heavy ? .8 : 1);
        if (pw < (p.heavy ? .45 : .2) * [0.7, 1, 1.25][DI()]) { b.vz = -Math.abs(b.vz) * .3; b.vx += -off * 1.2; SFX.clack(.4); continue; }   /* too soft: it bounces off */
        knock(p, off * 2.2 * pw + b.vx * .25, (1 - hgt) * .8 * pw + .3, (1.8 + 1.4 * (1 - hgt)) * pw, off * 9 + rnd(-2, 2), 'ball'); b.vz *= p.heavy ? .55 : .7; b.vx -= off * 1.4; b.vy += .3; SFX.thud(.6); buzz(16); } }
    for (const s of st.surfs) if (b.vy < 0 && b.y - BR < s.y + (s.dy || 0) && b.y > s.y + (s.dy || 0) - .1 && b.x > s.x0 + (s.dx || 0) && b.x < s.x1 + (s.dx || 0) && b.z > s.z0 && b.z < s.z1) { b.vy = Math.abs(b.vy) * .35; b.vz *= .6; SFX.bounce(.4); }
    return b.z > (st.backZ || 6) || b.y < (st.floorY === -9 ? -3 : (st.floorY || 0)) || b.t > 2.5; }

  /* ---------- drawing the pins ---------- */
  function drawPin(c, p) { if (p.st === 3 || p.a <= 0) return; const [x, y, k] = C.P(p.x, p.y, p.z), w = p.w * k, h = p.h * k * Math.max(.15, Math.cos(p.tip));
    if (p.st === 1 || p.y < .05 + (p.on ? p.on.y : 0)) CARN.shadow(c, x + w * .3, C.P(p.x, p.on ? p.on.y + (p.on.dy || 0) : st.floorY || 0, p.z)[1], w * .8, w * .22, .35);
    c.save(); c.globalAlpha = p.a; c.translate(x, y); c.rotate(p.rot); W_[WI()].pinArt(c, p, w, h, k); c.restore(); }
  function sortDraw(c, extra = []) { const items = st.pins.map(p => ({ z: p.z, d: () => drawPin(c, p) })).concat(extra); items.sort((a, b) => b.z - a.z).forEach(i => i.d()); }
  function ballArt(c, b, col, glowCol) { if (b.z - C.Z0 < .3) return; const [x, y, k] = C.P(b.x, b.y, b.z), r = Math.max(2.5, BR * k);
    if (glowCol) { for (let i = 1; i < 6; i++) { const [tx, ty] = C.P(b.x - b.vx * i * .02, b.y - b.vy * i * .02, b.z - b.vz * i * .02); CARN.lamp(c, tx, ty, glowCol, r * (2.2 - i * .3), .4); } CARN.lamp(c, x, y, glowCol, r * 3, .7); }
    else { const [, sy] = C.P(b.x, 0, b.z); CARN.shadow(c, x, Math.max(y + r, sy), r * 1.2, r * .4, .25); }
    CARN.ball(c, x, y, r, col, { hi: '#fff' }); if (!glowCol) { c.strokeStyle = 'rgba(180,30,30,.8)'; c.lineWidth = Math.max(1, r * .14); c.beginPath(); c.arc(x, y, r * .75, b.spin, b.spin + 1.6); c.stroke(); } }

  /* ======== Classic Boardwalk: Three-Pin Knockdown ======== */
  const MILK = { name: 'Milk Bottles', sets: 6, per: 3,
    setup() { const PZ = 2, y0 = .95; st.surfs = [{ x0: -.42, x1: .42, z0: PZ - .22, z1: PZ + .22, y: y0 }]; st.floorY = 0; st.backZ = 3.4;
      const w = .17, h = .3, gap = .006; st.pins = [pin({ x: -(w / 2 + gap), y: y0, z: PZ, w, h, row: 0, heavy: 1 }), pin({ x: w / 2 + gap, y: y0, z: PZ, w, h, row: 0, heavy: 1 }), pin({ x: 0, y: y0 + h, z: PZ, w, h, row: 1, heavy: 1 })]; st.pins.forEach(p => p.on = st.surfs[0]); st.left = MILK.per; },
    back(c, th) { const P = C.P, a = P(-1.5, 2.6, 3.6), b = P(1.5, 0, 3.6); for (let i = 0; i < 10; i++) { const u = a[0] + (b[0] - a[0]) * i / 10; c.fillStyle = th.stripe[i % 2]; c.fillRect(u, a[1], (b[0] - a[0]) / 10 + 1, b[1] - a[1]); } c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      const t0 = P(-.42, .95, 1.78), t1 = P(.42, .95, 2.22), f = P(-.42, 0, 1.78), f2 = P(.42, .95, 1.78); let gr = c.createLinearGradient(0, t1[1], 0, t0[1]); gr.addColorStop(0, '#6a3a1a'); gr.addColorStop(1, '#a8703c'); c.fillStyle = gr; c.beginPath(); c.moveTo(t0[0], t0[1]); c.lineTo(f2[0], f2[1]); c.lineTo(t1[0], t1[1]); c.lineTo(P(-.42, .95, 2.22)[0], t1[1]); c.fill();
      gr = c.createLinearGradient(f[0], 0, f2[0], 0); gr.addColorStop(0, '#5a1018'); gr.addColorStop(.5, '#c8283c'); gr.addColorStop(1, '#5a1018'); c.fillStyle = gr; c.fillRect(f[0], f2[1], f2[0] - f[0], f[1] - f2[1]);
      c.fillStyle = th.trim; c.fillRect(f[0], f2[1], f2[0] - f[0], 4); txt(c, '★', (f[0] + f2[0]) / 2, (f2[1] + f[1]) / 2, { s: (f2[0] - f[0]) * .3, w: 900, c: '#ffd166' }); },
    pinArt(c, p, w, h) { const gr = c.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#b9b4a8'); gr.addColorStop(.3, '#ffffff'); gr.addColorStop(.6, '#ece6d8'); gr.addColorStop(1, '#8a857a'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(-w * .5, 0); c.lineTo(-w * .5, -h * .55); c.bezierCurveTo(-w * .5, -h * .78, -w * .26, -h * .82, -w * .26, -h * .92); c.lineTo(-w * .26, -h); c.lineTo(w * .26, -h); c.lineTo(w * .26, -h * .92); c.bezierCurveTo(w * .26, -h * .82, w * .5, -h * .78, w * .5, -h * .55); c.lineTo(w * .5, 0); c.closePath(); c.fill();
      c.fillStyle = '#c8283c'; c.fillRect(-w * .5, -h * .42, w, h * .14); c.fillStyle = '#7a1420'; c.fillRect(-w * .5, -h * .3, w, h * .03); c.fillStyle = '#d8d0c0'; c.fillRect(-w * .27, -h, w * .54, h * .05); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-w * .3, -h * .78, w * .08, h * .6); },
    hitFx(p, x, y) { SFX.clack(.9); CARN.fx.burst(x, y, { n: 8, cols: ['#fff', '#ffd166'], v0: 60, v1: 200, g: 400 }); },
    score() { const n = st.pins.filter(p => p.st !== 1).length, used = MILK.per - st.left; if (n === 3) return { pts: [100, 50, 25][used - 1] || 25, all: true, msg: used === 1 ? 'ONE-BALL KNOCKDOWN!' : 'All three!' }; return null; },
  };

  /* ======== Neon Nights: Five-Target Tower ======== */
  const FORMS = [
    { n: 'Tower', p: [[-.12, 0, .14, .22], [.12, 0, .14, .22], [-.12, 1, .14, .22], [.12, 1, .14, .22], [0, 2, .4, .12]] },
    { n: 'Pyramid', p: [[-.2, 0, .18, .2], [0, 0, .18, .2], [.2, 0, .18, .2], [-.1, 1, .18, .2], [.1, 1, .18, .2]] },
    { n: 'Column', p: [[0, 0, .2, .16], [0, 1, .2, .16], [0, 2, .2, .16], [0, 3, .2, .16], [0, 4, .2, .16]] },
    { n: 'Bridge', p: [[-.2, 0, .12, .3], [.2, 0, .12, .3], [0, 1, .56, .1], [-.13, 2, .14, .18], [.13, 2, .14, .18]] },
    { n: 'Steps', p: [[-.2, 0, .16, .16], [0, 0, .16, .16], [.2, 0, .16, .16], [0, 1, .16, .16], [.2, 1, .16, .16]] } ];
  const NCOL = ['#ff3df0', '#3ef3ff', '#8c6bff', '#7dff6a', '#ffe14d'];
  const TOWER = { name: 'Five-Target Tower', sets: 8, per: 2,
    setup() { const PZ = 2.2, y0 = .8, F = FORMS[st.set % FORMS.length]; st.form = F; st.surfs = [{ x0: -.5, x1: .5, z0: PZ - .25, z1: PZ + .25, y: y0 }]; st.floorY = 0; st.backZ = 3.6;
      const rowY = []; let y = y0; F.p.forEach(q => { rowY[q[1]] = rowY[q[1]] == null ? null : rowY[q[1]]; }); const hs = []; F.p.forEach(q => { hs[q[1]] = Math.max(hs[q[1]] || 0, q[3]); }); hs.forEach((h, r) => { rowY[r] = y; y += h; });
      st.pins = F.p.map((q, i) => pin({ x: q[0], y: rowY[q[1]], z: PZ, w: q[2], h: q[3], row: q[1], col: NCOL[i % 5], on: st.surfs[0] })); st.left = TOWER.per; },
    back(c, th) { const P = C.P, a = P(-1.4, 2.4, 3.8), b = P(1.4, 0, 3.8); c.fillStyle = '#080318'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      for (let i = 0; i < 9; i++) { const y = P(0, .2 + i * .25, 3.8)[1]; CARN.tube(c, [[a[0] + 8, y], [b[0] - 8, y]], i % 2 ? 'rgba(140,107,255,.5)' : 'rgba(255,61,240,.35)', .6); }
      const t0 = P(-.5, .8, 1.95), t1 = P(.5, .8, 1.95), t2 = P(.5, .8, 2.45), t3 = P(-.5, .8, 2.45), f0 = P(-.5, 0, 1.95); c.fillStyle = '#16082e'; c.beginPath(); [t0, t1, t2, t3].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
      let gr = c.createLinearGradient(0, t0[1], 0, f0[1]); gr.addColorStop(0, '#2a1050'); gr.addColorStop(1, '#0a0418'); c.fillStyle = gr; c.fillRect(t0[0], t0[1], t1[0] - t0[0], f0[1] - t0[1]);
      CARN.tube(c, [[t0[0], t0[1]], [t1[0], t1[1]]], '#3ef3ff', 2); CARN.tube(c, [[t3[0], t3[1]], [t2[0], t2[1]]], '#ff3df0', 1.2); },
    pinArt(c, p, w, h) { const col = p.col, on = p.st === 1, pulse = .5 + .5 * Math.sin(G.t * 4 + p.x * 9); CARN.lamp(c, 0, -h / 2, col, Math.max(w, h) * (1.3 + p.fl), on ? .35 + pulse * .15 : .25 + p.fl * .6);
      const gr = c.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, CARN.shade(col, .35)); gr.addColorStop(1, CARN.shade(col, -.55)); c.fillStyle = gr; c.globalAlpha *= .85; rr(c, -w / 2, -h, w, h, Math.min(w, h) * .12); c.fill(); c.globalAlpha /= .85;
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.shadowColor = col; c.shadowBlur = 10; rr(c, -w / 2, -h, w, h, Math.min(w, h) * .12); c.stroke(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w * .4, -h * .9, w * .8, h * .1); },
    hitFx(p, x, y) { SFX.ding(.35 + st.down * .08); CARN.fx.burst(x, y, { n: 12, cols: [p.col, '#fff'], v0: 80, v1: 260, g: 80 }); CARN.fx.ring(x, y, p.col, 50, .4, 2); },
    score() { const n = st.pins.filter(p => p.st !== 1).length, used = TOWER.per - st.left; if (n === 5) return { pts: used === 1 ? 150 : 100, all: true, msg: (used === 1 ? 'ONE-BALL ' : '') + st.form.n.toUpperCase() + ' DOWN!' }; return null; },
    tally: n => [0, 10, 25, 45, 70, 100][n] || 0,
  };

  /* ======== Wild West: Single Precision Target ======== */
  const SPOTS = [[0, 4, 1.05], [-.5, 5.2, 1.2], [.55, 6.2, .95], [-.3, 7.4, 1.3], [.4, 8.6, 1.1], [0, 9.8, 1.25]];
  const CAN = { name: 'Tin Can Alley', sets: 10, per: 1,
    setup() { const k = st.set % SPOTS.length, j = [.15, .3, .4][DI()], s = SPOTS[k]; const x = cl(s[0] + rnd(-j, j), -.8, .8), z = s[1] + rnd(-.3, .3) * j * 2, y0 = s[2];
      st.post = { x, z, y: y0 }; st.surfs = [{ x0: x - .07, x1: x + .07, z0: z - .07, z1: z + .07, y: y0 }]; st.floorY = 0; st.backZ = 13; st.zAim = z;
      st.pins = [pin({ x, y: y0, z, w: .085, h: .12, row: 0, on: st.surfs[0] })]; st.left = 1; },
    back(c, th) { const P = C.P;
      [[-1.6, 1], [1.6, 1]].forEach(([x]) => { for (let z = 3; z < 12; z += 1.5) { const a = P(x, 0, z), b = P(x, 1.25, z); c.fillStyle = '#5a3c20'; c.fillRect(a[0] - a[2] * .03, b[1], a[2] * .06, a[1] - b[1]); } [.5, 1.05].forEach(y => { const a = P(x, y, 3), b = P(x, y, 12); c.strokeStyle = '#6a4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); });
    },
    drawPost(c) { const P = C.P, p = st.post, [bx, by, k] = P(p.x, 0, p.z), [, ty] = P(p.x, p.y, p.z), w = Math.max(4, .09 * k); CARN.shadow(c, bx + w, by, w * 2, w * .5, .35);
      let gr = c.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); gr.addColorStop(0, '#3a2410'); gr.addColorStop(.4, '#8a6440'); gr.addColorStop(1, '#2a1808'); c.fillStyle = gr; c.fillRect(bx - w / 2, ty, w, by - ty); c.fillStyle = '#9a7448'; c.beginPath(); c.ellipse(bx, ty, w / 2, w * .18, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(42,20,8,.35)'; c.fillRect(bx - w * .15, ty, w * .08, by - ty); },
    pinArt(c, p, w, h) { const gr = c.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#5a5e66'); gr.addColorStop(.35, '#f2f4f6'); gr.addColorStop(.55, '#a8aeb6'); gr.addColorStop(1, '#3a3e44'); c.fillStyle = gr; c.fillRect(-w / 2, -h, w, h);
      c.fillStyle = '#c8283c'; c.fillRect(-w / 2, -h * .72, w, h * .44); c.fillStyle = '#f6ead2'; c.fillRect(-w * .25, -h * .62, w * .5, h * .24); c.fillStyle = '#7a8088'; c.fillRect(-w / 2, -h, w, Math.max(1, h * .07)); c.fillRect(-w / 2, -Math.max(1, h * .07), w, Math.max(1, h * .07));
      if (p.st === 1) { c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(0, -h / 2, Math.max(w, h) * 1.1, 0, TAU); c.stroke(); } },
    hitFx(p, x, y) { SFX.crack(.6); SFX.ding(.6); CARN.fx.burst(x, y, { n: 10, cols: ['#fff', '#ffd28a'], v0: 100, v1: 300, g: 500 }); },
  };

  /* ======== Cosmic Carnival: Dynamic Knockdown ======== */
  const HOVER = { name: 'Gravity Drop', sets: 5, per: 0,
    setup() { const wv = st.set, sp = [.7, 1, 1.3][DI()] * (1 + wv * .12), L = [
        [{ z: 3, y: .9, w: .7, mx: .7, my: 0, f: .55 }, { z: 4.6, y: 1.5, w: .7, mx: -.9, my: 0, f: .4 }],
        [{ z: 3.2, y: .8, w: .6, mx: .9, my: 0, f: .6 }, { z: 4.2, y: 1.4, w: .6, mx: 0, my: .4, f: .7 }, { z: 5.4, y: 1.1, w: .7, mx: -1, my: 0, f: .35 }],
        [{ z: 3, y: 1.2, w: .5, mx: 0, my: .5, f: .8 }, { z: 4.4, y: .8, w: .7, mx: 1.1, my: 0, f: .5 }, { z: 5.8, y: 1.6, w: .6, mx: -1.1, my: .2, f: .45 }],
        [{ z: 3.4, y: .9, w: .6, mx: .8, my: .3, f: .7 }, { z: 4.8, y: 1.5, w: .6, mx: -1, my: -.2, f: .55 }, { z: 6, y: .7, w: .8, mx: .6, my: .3, f: .4 }],
        [{ z: 3, y: 1, w: .5, mx: 1, my: .2, f: .9 }, { z: 4.2, y: 1.6, w: .5, mx: -1, my: .3, f: .7 }, { z: 5.4, y: .7, w: .6, mx: .9, my: -.2, f: .6 }, { z: 6.6, y: 1.3, w: .7, mx: 0, my: .5, f: .5 }]][wv % 5];
      st.surfs = L.map((q, i) => ({ x0: -q.w * .65, x1: q.w * .65, z0: q.z - .25, z1: q.z + .25, y: q.y, plat: 1, mx: q.mx, my: q.my, f: q.f * sp, ph: i * 1.7, dx: 0, dy: 0 })); st.floorY = -9; st.backZ = 12;
      st.pins = []; st.surfs.forEach((s, i) => { const n = s.x1 - s.x0 > .75 ? 3 : 2; for (let k = 0; k < n; k++) st.pins.push(pin({ x0: (k - (n - 1) / 2) * .26, y0: s.y, x: 0, y: s.y, z: (s.z0 + s.z1) / 2, w: .17, h: .26, row: 0, on: s, col: ['#7dffea', '#b48cff', '#ff7ad9'][(i + k) % 3] })); });
      if (wv > 0) st.pins.filter((p, i) => i % 3 === 0).forEach(p => st.pins.push(pin({ x0: p.x0, y0: p.y0 + p.h, x: 0, y: 0, z: p.z, w: .17, h: .2, row: 1, on: p.on, col: '#ffe14d' })));
      if (!st.balls) st.balls = [10, 9, 8][DI()]; },
    back(c, th) { const P = C.P; for (let i = 0; i < 3; i++) { const [x, y, k] = P([-1.8, 1.9, .2][i], [2.4, 1.9, 2.8][i], [9, 10, 12][i]); CARN.lamp(c, x, y, ['#b48cff', '#7dffea', '#ff7ad9'][i], k * .9, .35); } },
    plat(c, s) { const [x0, y0, k] = C.P(s.x0 + s.dx, s.y + s.dy, (s.z0 + s.z1) / 2), [x1] = C.P(s.x1 + s.dx, s.y + s.dy, (s.z0 + s.z1) / 2), th = Math.max(3, .06 * k);
      CARN.lamp(c, (x0 + x1) / 2, y0 + th * 2, '#7dffea', (x1 - x0) * .7, .35); const gr = c.createLinearGradient(0, y0, 0, y0 + th); gr.addColorStop(0, '#e8f0ff'); gr.addColorStop(1, '#5a68b0'); c.fillStyle = gr; rr(c, x0, y0, x1 - x0, th, th / 2); c.fill();
      c.fillStyle = '#7dffea'; c.globalAlpha = .6 + .4 * Math.sin(G.t * 6 + s.ph); c.fillRect(x0 + th, y0 + th * .45, x1 - x0 - th * 2, Math.max(1, th * .15)); c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const u = (G.t * 1.5 + i / 3 + s.ph) % 1; c.fillStyle = `rgba(125,255,234,${.5 * (1 - u)})`; c.beginPath(); c.ellipse((x0 + x1) / 2, y0 + th + u * k * .25, (x1 - x0) * .3 * (1 - u * .5), 2, 0, 0, TAU); c.fill(); } },
    pinArt(c, p, w, h) { const col = p.col; CARN.lamp(c, 0, -h / 2, col, Math.max(w, h) * (1.2 + p.fl), .4); c.globalAlpha *= .8; const gr = c.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, CARN.shade(col, -.5)); gr.addColorStop(.45, CARN.shade(col, .5)); gr.addColorStop(1, CARN.shade(col, -.4)); c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, -h); c.lineTo(w / 2, -h * .75); c.lineTo(w / 2, -h * .2); c.lineTo(0, 0); c.lineTo(-w / 2, -h * .2); c.lineTo(-w / 2, -h * .75); c.closePath(); c.fill(); c.globalAlpha /= .8; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(0, -h); c.lineTo(0, 0); c.stroke(); },
    hitFx(p, x, y) { SFX.ding(.5); CARN.cheer(3, x, y, false); },
  };

  const W_ = [MILK, TOWER, CAN, HOVER];
  g.lay = () => { if (!st) return; const q = CAMS[WI()]; C = CARN.cam({ f: Math.min(G.W * q.f, G.H * .8), hor: G.H * q.hor, Z0: q.Z0, Y0: q.Y0 }); S = null; };
  g.start = () => { st = { sc: 0, set: 0, down: 0, ban: null, fly: null, aim: null, sm: null, over: false, pins: [], surfs: [], streak: 0, best: 0, balls: 0, cleared: 0, t: 0 }; CARN.fx.clear(); g.lay(); W_[WI()].setup(); S = null; };
  function scene() { if (S && S.bg) S.bg.width = 0; const wi = WI(); return CARN.scene(wi, { name: W_[wi].name, cam: C, floor: [[.2, 4, 0, 3], [.2, 4, 0, 3], [-.3, 14, 0, 4], [0, 14, -1.5, 8]][wi], side: wi !== 3, back: (c, th) => W_[wi].back(c, th) }); }
  function rawAim() { if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .5, G.H * .5 - MO.py * G.H * .3]; return st.aim; }
  function aimNow() { const h = aimHeld(st); if (h) return h; const a = rawAim(); if (!a) { st.sm = null; return null; } if (!st.sm || G.mode !== 'motion') st.sm = a.slice(); return st.sm; }
  function ballsLeft() { const wi = WI(); return wi === 3 ? st.balls : (W_[wi].sets - st.set - 1) * W_[wi].per + st.left; }
  function throwAt(a, r) { if (!st || st.fly || st.over || st.wait || !a) return; const wi = WI(); if (wi === 3 ? st.balls <= 0 : st.left <= 0) return; r = cl(r, .3, 3);
    if (wi === 3) st.balls--; else st.left--; st.down = 0; st.lastHit = null;
    const h = [.25, C.Y0 - .35, C.Z0 + .5];
    if (wi === 3) { const d = (a[0] - C.cx) / C.f, e = (C.hor - a[1]) / C.f, len = Math.hypot(d, e, 1), v = 8 * cl(Math.sqrt(r), .75, 1.4); st.fly = { x: 0, y: C.Y0 - .2, z: C.Z0 + .4, vx: d / len * v, vy: e / len * v, vz: v / len, t: 0, spin: 0, hits: new Set(), free: true }; }
    else { const zT = wi === 2 ? st.zAim : ZT[wi], [tx, ty] = C.wall(a[0], a[1], zT), err = [.08, .13, .19][DI()] * (wi === 2 ? zT / 4 : 1), j = [.006, .012, .02][DI()] * (wi === 2 ? zT / 4 : 1);
      const yy = ty + cl((r - 1) * err * 2, -.45, .45) + rnd(-j, j), xx = tx + rnd(-j, j), T = .32 + zT * .06 / cl(Math.sqrt(r), .7, 1.4);
      st.fly = { x: h[0], y: h[1], z: h[2], vx: (xx - h[0]) / T, vy: (yy - h[1] + 4.9 * T * T) / T, vz: (zT - h[2]) / T, t: 0, spin: 0, hits: new Set(), pw: r }; }
    SFX.whoosh(); buzz(10); }
  g.down = p => { if (G.mode === 'touch' && st) st.aim = [p.x, p.y - 80]; };
  g.move = p => { if (G.mode === 'touch' && st && st.aim) st.aim = [p.x, p.y - 80]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st || !st.aim) return; const a = st.aim; st.aim = null; st.sm = null; if (sw.dy > -30) return; throwAt(a, calib('kd_t' + WI(), -sw.vy / G.H, 2.2)); };
  g.flick = pk => { if (st) throwAt(aimFor(st, pk), calib('kd_m' + WI(), pk.m, 480)); };
  function settled() { return st.pins.every(p => p.st !== 2 || (Math.hypot(p.vx, p.vy, p.vz) < .15 && p.y > -1) || p.y < -1.5); }
  function after() { const wi = WI(), m = W_[wi], [cx, cy] = C.P(0, 1.3, ZT[wi] + (wi === 2 ? st.zAim - ZT[2] : 0)), n = st.down;
    if (wi === 2) { const hit = n > 0, b = st.lastHit; if (hit) { st.streak++; const dev = b ? b.dev : 1, tier = dev < .25 ? 3 : dev < .6 ? 2 : 1, dist = 1 + (st.zAim - 4) / 3, pts = Math.round(tier * 10 * dist) * Math.min(5, st.streak); st.sc += pts; st.best = Math.max(st.best, st.streak);
        const [sx, sy] = C.P(st.post.x, st.post.y + .2, st.post.z); CARN.fx.text(sx, sy - 20, (tier === 3 ? 'BULLSEYE ' : tier === 2 ? 'Clean ' : '') + '+' + pts, tier === 3 ? '#ffd166' : '#fff', tier === 3 ? 26 : 20); if (st.streak > 1) st.ban = mkBanner('×' + Math.min(5, st.streak) + ' streak', '#ffb54a', { z: 26, d: 1, y: G.H * .3 }); if (tier === 3) SFX.cheer(.6); }
      else { st.streak = 0; CARN.fx.text(G.W / 2, G.H * .35, 'Missed', '#ffb0b0', 20); SFX.groan(); }
      return next(); }
    if (wi === 3) { const left = st.pins.filter(p => p.st === 1).length; if (n) { const pts = n * 20 + (n > 1 ? n * n * 10 : 0); st.sc += pts; CARN.fx.text(cx, cy, (n > 1 ? n + ' at once! ' : '') + '+' + pts, '#e8fbff', n > 1 ? 26 : 20); } else { SFX.groan(); }
      if (!left) { st.cleared++; const bonus = 100 + st.balls * 20; st.sc += bonus; st.balls += 3; st.ban = mkBanner('WAVE CLEAR +' + bonus, '#7dffea', { z: 28, d: 1.6, y: G.H * .3, sub: '+3 balls' }); SFX.chime(); const tk = st; st.wait = true; setTimeout(() => { if (st !== tk || st.over) return; st.set++; W_[3].setup(); st.wait = false; }, 1400); }
      else if (st.balls <= 0) finish(); return; }
    /* boardwalk and neon: a set of pins */
    if (wi === 1 && n) { const pts = TOWER.tally(n); st.sc += pts; CARN.fx.text(cx, cy - 40, n + ' down +' + pts, '#fff', 22); }
    const sc = m.score(); if (sc) { st.sc += sc.pts; st.ban = mkBanner(sc.msg, CARN.TH(wi).acc, { z: 28, d: 1.5, y: G.H * .3, sub: '+' + sc.pts }); SFX.cheer(1); CARN.cheer(wi, cx, cy, true); st.cleared++; return next(true); }
    if (wi === 0 && n) { st.sc += n * 5; CARN.fx.text(cx, cy - 40, '+' + n * 5, '#fff', 20); }
    if (!n) { CARN.fx.text(cx, cy - 40, 'Missed', '#ffb0b0', 20); }
    if (st.left <= 0) return next(); }
  function next(cleared) { const wi = WI(), m = W_[wi], tk = st; if (st.set + 1 >= m.sets) { st.wait = true; setTimeout(() => { if (st === tk) finish(); }, cleared ? 1500 : 900); return; }
    st.wait = true; setTimeout(() => { if (st !== tk || st.over || WI() !== wi) return; st.set++; m.setup(); st.wait = false; if (wi === 1) st.ban = mkBanner(st.form.n, '#3ef3ff', { z: 30, d: 1.1, y: G.H * .3 }); }, cleared ? 1500 : 1000); }
  function finish() { if (!st || st.over) return; st.over = true; const wi = WI(); G.end({ head: st.sc + ' points', sub: wi === 2 ? 'Longest streak ' + st.best : wi === 3 ? st.cleared + ' wave' + (st.cleared === 1 ? '' : 's') + ' cleared' : st.cleared + ' of ' + W_[wi].sets + ' cleared' + (st.cleared >= W_[wi].sets / 2 ? ' · Prize winner!' : ''), score: st.sc }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt); CARN.fx.step(dt); st.t = (st.t || 0) + dt;
    const a = rawAim(); if (a && G.mode === 'motion') { if (!st.sm) st.sm = a.slice(); const k = 1 - Math.exp(-dt * 12); st.sm[0] += (a[0] - st.sm[0]) * k; st.sm[1] += (a[1] - st.sm[1]) * k; aimLog(st, st.sm); }
    st.surfs.forEach(s => { if (s.plat) { s.dx = s.mx * Math.sin(st.t * s.f + s.ph); s.dy = s.my * Math.sin(st.t * s.f * 1.3 + s.ph); } });
    for (let i = 0; i < 4; i++) { physics(dt / 4);
      if (st.fly) { const b = st.fly, h0 = b.hits.size; if (ballStep(b, dt / 4)) { st.flyDone = b; st.fly = null; } else if (WI() === 2 && b.hits.size > h0) { const p = st.pins[0], rel = (b.y - (p.y + p.h / 2)) / (p.h / 2 + BR), relx = (b.x - p.x) / (p.w / 2 + BR); st.lastHit = { dev: Math.hypot(rel, relx) }; } } }
    if (st.flyDone && settled()) { st.flyDone = null; after(); }
    st.pins.forEach(p => { if (p.st === 2 && WI() === 3 && p.y < (p.on ? p.on.y : 0) - .6) p.a = Math.max(0, p.a - dt * 1.5); }); };
  g.draw = c => { if (!st) return; if (!S || !S.bg.width) S = scene(); c.drawImage(S.bg, 0, 0, G.W, G.H); CARN.ambient(c, S.A, G.t); const wi = WI();
    const extra = []; if (wi === 2) extra.push({ z: st.post.z + .02, d: () => CAN.drawPost(c) }); if (wi === 3) st.surfs.forEach(s => extra.push({ z: (s.z0 + s.z1) / 2 + .01, d: () => HOVER.plat(c, s) }));
    if (st.fly) extra.push({ z: st.fly.z, d: () => ballArt(c, st.fly, wi === 3 ? '#e8fbff' : wi === 1 ? '#ffe14d' : '#f4f1e8', wi === 3 ? '#7dffea' : wi === 1 ? '#ff3df0' : null) });
    sortDraw(c, extra);
    const s2 = !st.fly && !st.over && !st.wait ? aimNow() : null; if (s2) { const [sx, sy] = s2, col = ['#7dffb0', '#3ef3ff', '#ffd28a', '#7dffea'][wi]; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(sx, sy, 14, 0, TAU); c.moveTo(sx - 22, sy); c.lineTo(sx - 6, sy); c.moveTo(sx + 6, sy); c.lineTo(sx + 22, sy); c.moveTo(sx, sy - 22); c.lineTo(sx, sy - 6); c.moveTo(sx, sy + 6); c.lineTo(sx, sy + 22); c.stroke(); }
    CARN.fx.draw(c);
    const nb = Math.min(ballsLeft(), 14); for (let i = 0; i < nb; i++) { const x = 24 + i * 19, y = G.H - 32; if (wi === 3) CARN.lamp(c, x, y, '#7dffea', 12, .6); CARN.ball(c, x, y, 7, wi === 3 ? '#e8fbff' : wi === 1 ? '#ffe14d' : '#f4f1e8'); }
    scoreHud(c, ['SCORE', st.sc, CARN.TH(wi).acc], wi === 3 ? ['WAVE ' + (st.set + 1), st.balls] : ['SET ' + (st.set + 1) + '/' + W_[wi].sets, st.left]); banner(c, st.ban); };
  g.stop = () => { CARN.fx.clear(); S = null; };
  g.test = { get st() { return st; }, throwAt, get C() { return C; },
    auto() { const wi = WI(); if (!st || st.fly || st.wait || st.over) return false; let p = st.pins.find(q => q.st === 1); if (!p) return false; let tx = wi === 0 ? 0 : p.x, ty = p.y + (wi === 0 ? .12 : p.h * .4), tz = p.z;
      if (wi === 3) { const lead = (p.z - C.Z0) / 8; tx = p.x0 + p.on.mx * Math.sin((st.t + lead) * p.on.f + p.on.ph); ty = p.y0 + p.on.my * Math.sin((st.t + lead) * p.on.f * 1.3 + p.on.ph) + .1; }
      const [sx, sy] = C.P(tx, ty, wi === 3 ? tz : wi === 2 ? st.zAim : ZT[wi]); throwAt([sx, sy], 1); return true; } };
  return g;
})();
