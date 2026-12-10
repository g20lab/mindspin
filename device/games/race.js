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
  /* ---------- Jam: the keyboard is the ground. Keys lie on both sides of the road, bend with every curve, climb every hill and
     slide past as you drive, so the keyboard never stops changing. Every few hundred metres the keys change shape and colour.
     Tap a key, slide across them, or rest a finger on the ground and it plays each key that passes under it. No laps, no
     clock, no score: just the road, the traffic and the music. ---------- */
  const LANES = [1.25, 1.83, 2.41, 2.99], LW = .52, KK = [['bass', 'chord', 'low', 'pad'], ['hi', 'arp', 'roll', 'bell']];
  const PAL = [['#ff3df0', '#ff6fb5', '#c86bff', '#8c6bff', '#3ef3ff', '#5fd0ff', '#ffe14d', '#7dff6a'], ['#ffb86b', '#ff7e5f', '#ffd23a', '#ff5d73', '#f4a261', '#ffe14d', '#ff9ec7', '#ffd8a8'],
    ['#3ef3ff', '#4cc9f0', '#80ed99', '#57cc99', '#6bffb8', '#a0f0ff', '#c7f9cc', '#38a3a5'], ['#c86bff', '#7b5cff', '#ff6fb5', '#b8c0ff', '#e0aaff', '#9d4edd', '#ff9ef0', '#6a4c93']];
  const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function shape(A, B, C, D, sh) { if (sh === 1) return [mid(A, B), mid(B, C), mid(C, D), mid(D, A)];   /* diamonds */
    if (sh === 2) return [mid(A, B, .22), mid(A, B, .78), mid(B, C), mid(D, C, .78), mid(D, C, .22), mid(A, D)];   /* hexagons */
    if (sh === 3) { const o = []; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, u = .5 + .5 * Math.cos(a), v = .5 + .5 * Math.sin(a); o.push(mid(mid(A, B, u), mid(D, C, u), 1 - v)); } return o; }   /* round pads */
    return [A, B, C, D]; }
  function roadKeys() { const K = [], N = RD.segs.length, i0 = Math.floor(st.pos / RD.L), W = G.W;
    for (let n = 4; n < 72; n++) { const a = RD.segs[(i0 + n) % N]; if (a.i % 3) continue; const b = RD.segs[(i0 + n + 3) % N], pa = a.p, pb = b.p;
      if (!pa || !pb || pa.n !== n || pb.n !== n + 3 || pb.hid) continue; const ya = Math.min(pa.Y1, pa.clip), yb = pb.Y1; if (ya - yb < 3) continue;
      const gi = a.i / 3, sec = Math.floor(gi / 16) % 4, pal = PAL[sec], fa = (pa.Y1 - ya) / Math.max(1, pa.Y1 - pb.Y1);   /* fa: how much of the key a hill in front hides */
      [-1, 1].forEach((sd, side) => LANES.forEach((o, l) => {
        const xa0 = pa.X1 + sd * pa.W1 * o, xa1 = pa.X1 + sd * pa.W1 * (o + LW), xb0 = pb.X1 + sd * pb.W1 * o, xb1 = pb.X1 + sd * pb.W1 * (o + LW);
        if (Math.max(xa0, xa1, xb0, xb1) < 0 || Math.min(xa0, xa1, xb0, xb1) > W) return;
        let A = [xa0, pa.Y1], B = [xa1, pa.Y1], C = [xb1, yb], D = [xb0, yb]; if (fa > 0) { A = mid(A, D, fa); B = mid(B, C, fa); }
        const g2 = .08; [A, B, C, D] = [mid(A, D, g2), mid(B, C, g2), mid(C, B, g2), mid(D, A, g2)];   /* a gap between rows */
        K.push({ t: 'floor', side, row: l, j: gi, kind: KK[side][l], id: 'rk' + side + l + '_' + gi, pts: shape(A, B, C, D, sec), col: pal[(gi + l * 2 + side * 3) % 8], glow: true, z: n }); })); }
    return K.sort((p, q) => q.z - p.z); }
  g.jam = { noScore: true, moving: true, kb: true, keys: () => (st && st.keys) || [] };
  g.start = () => {
    const jm = STAGE.enabled(g), hw = G.gm === 1 || jm;
    RD.build(jm ? [[60, 0, 0], [110, 1.2, 0], [70, 0, 1200], [130, -1.6, 0], [90, 0, -1200], [110, 1.8, 0], [70, 0, 0], [130, -1.2, 800], [90, 0, -800], [100, .8, 0]]   /* Jam: a long cruise with gentle bends */
      : hw ? [[60, 0, 0], [80, 1.5, 0], [60, 0, 1500], [100, -2, 0], [80, 0, -1500], [100, 2.5, 0], [60, 0, 0], [100, -1.5, 1000], [80, 0, -1000]]
      : [[100, 0, 0], [120, 2, 0], [80, 0, 2000], [140, -3, 0], [100, 0, -2000], [80, 4, 0], [120, 0, 0], [140, -2, 1500], [80, 0, -1500], [120, 3, 0], [100, -1, 0]]);
    st = { jam: jm, park: jm, go: false, hw, keys: [], pos: 0, sp: 0, px: 0, t: 0, lap: 1, laps: 3, steer: 0, fx: null, cars: [], passed: 0, left: 90, crash: 0, ban: jm ? null : mkBanner(hw ? 'Highway' : 'Lap 1 of 3', '#ff8a8a', { z: 32, d: 1.2 }), cd: hw ? 0 : 3 };
    if (hw) for (let i = 0; i < D().traffic; i++) st.cars.push({ z: (i + 1) * RD.len / (D().traffic + 1), x: [-.66, 0, .66][i % 3] + rnd(-.1, .1), sp: rnd(.35, .6) * D().top, col: COLS[i % 6], seen: false });
    else for (let i = 0; i < 5; i++) st.cars.push({ z: (i + 1) * RD.L * 4, x: [-.5, .5][i % 2], sp: D().top * D().ai * (1 - i * .03), col: COLS[i], lap: 1 });
    if (G.mode === 'motion') recenter(); };
  const DRV = () => ({ x: G.W / 2 - 70, y: G.H * .62, w: 140, h: 52 });   /* the Drive button (touch play, while parked) */
  g.down = p => { if (st.jam && st.park && G.mode !== 'motion') { const b = DRV(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { st.go = true; return; } } st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  const place = () => 1 + st.cars.filter(c => (c.lap - 1) * RD.len + c.z > (st.lap - 1) * RD.len + st.pos).length;
  g.step = dt => { if (!st) return; stepBanner(st, dt); if (st.over) return;
    if (st.cd > 0) { const k = Math.ceil(st.cd); st.cd -= dt; if (Math.ceil(st.cd) !== k) { if (st.cd > 0) { SFX.beep(440); st.ban = mkBanner(String(Math.ceil(st.cd)), '#fff', { z: 60, d: .8 }); } else { SFX.beep(880); st.ban = mkBanner('GO!', '#7dffb0', { z: 60, d: .8 }); } } return; }
    st.t += dt; const top = D().top, s = RD.seg(st.pos);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1));
    const brake = G.mode === 'motion' && MO.ty > .35; st.steer = lerp(st.steer, steer, Math.min(1, dt * 8));
    /* Jam: the car waits, so you can build your soundtrack first. Tilt the phone forward (or press Drive) to set off; tip it back to slow to a stop and wait again */
    if (st.jam) { const fwd = G.mode === 'motion' ? MO.ty < -.3 : st.go; if (st.park && fwd) { st.park = false; st.go = false; st.ban = mkBanner('Drive', '#7dffb0', { z: 40, d: .8 }); SFX.beep(660); }
      if (!st.park && brake && st.sp < top * .06) st.park = true; }
    const off = Math.abs(st.px) > 1.05, target = st.jam && (st.park || brake) ? 0 : brake ? top * .35 : off ? top * .35 : top;
    st.sp += (target - st.sp) * Math.min(1, dt * (st.sp < target ? .45 : 1.6)); if (st.jam && st.park && st.sp < 30) st.sp = 0;
    const sr = st.sp / top; st.px += st.steer * dt * 2.1 * Math.max(st.jam ? 0 : .25, sr) - s.c * sr * dt * .95; st.px = cl(st.px, -1.6, 1.6);
    st.pos += st.sp * dt; if (st.pos >= RD.len) { st.pos -= RD.len; if (!st.hw) { st.lap++; if (st.lap > st.laps) return finish(); st.ban = mkBanner(st.lap === st.laps ? 'Final lap' : 'Lap ' + st.lap + ' of 3', '#ff8a8a', { z: 32, d: 1.2 }); SFX.chime(); } }
    for (const c of st.cars) { const cs = RD.seg(c.z); c.z += c.sp * dt * (!st.hw ? (1 - Math.abs(cs.c) * .04) : 1); if (c.z >= RD.len) { c.z -= RD.len; if (c.lap) c.lap++; }
      if (!st.hw) c.x = lerp(c.x, cl(-cs.c * .12 + (c.x > 0 ? .4 : -.4), -.7, .7), dt * .5);
      let d = c.z - st.pos; if (d < -RD.len / 2) d += RD.len; if (d > RD.len / 2) d -= RD.len;
      if (Math.abs(d) < RD.L * .5 && Math.abs(c.x - st.px) < .42 && st.sp > c.sp * .9) { st.sp = c.sp * .6; st.px += st.px > c.x ? .15 : -.15; SFX.thud(1); buzz(50); st.crash++; c.seen = true; }
      if (st.hw) { if (d < -RD.L * .6 && !c.seen) { c.seen = true; st.passed++; SFX.tick(.5); } if (d > RD.L * 30) c.seen = false; } }
    if (st.hw && !st.jam) { st.left -= dt; if (st.left <= 0) { st.left = 0; return finish(); } }
    if (off && Math.random() < dt * 8) buzz(6); };
  function finish() { st.over = true; const hw = G.gm === 1, p = place(); if (!hw && p === 1) SFX.cheer();
    setTimeout(() => G.end(hw ? { head: st.passed + ' cars passed', sub: st.crash ? st.crash + ' bump' + (st.crash === 1 ? '' : 's') + ' along the way.' : 'Not a scratch.', score: st.passed }
      : { head: ['', 'You won!', '2nd place', '3rd place', '4th place', '5th place', '6th place'][p], sub: 'Race time ' + st.t.toFixed(1) + ' s.', score: p }), 700); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, st.hw ? TH2 : TH);
    if (st.jam && STAGE.active()) { st.keys = roadKeys(); st.keys.forEach(k => STAGE.panel(c, k)); }
    const vis = st.cars.map(k => ({ k, sp: RD.spot(st.pos, k.z, k.x, 340, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { k, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); carSprite(c, sp.x, sp.y, sp.w, k.col); c.restore(); }
    const bounce = Math.abs(st.px) > 1.05 ? Math.sin(G.t * 40) * 2 : 0; carSprite(c, W / 2, H * .92 + bounce, Math.min(W * .34, 150), '#ff3b3b', st.steer * 3);
    const kmh = Math.round(st.sp / D().top * (G.gm === 1 ? 180 : 240));
    if (st.jam) { if (st.park && st.sp < 1) { const b = DRV();   /* parked: how to set off */
        if (G.mode === 'motion') txt(c, 'Tilt forward to drive', W / 2, H * .62 + 26, { s: 18, w: 800, c: `rgba(255,255,255,${.7 + .3 * Math.sin(G.t * 3)})`, sh: 1 });
        else { c.save(); c.fillStyle = '#22c55e'; c.shadowColor = '#22c55e'; c.shadowBlur = 16; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.restore(); txt(c, 'Drive', W / 2, b.y + b.h / 2 + 1, { s: 19, w: 800, c: '#06210f' }); } }
      return banner(c, st.ban); }   /* Jam: nothing to count, just drive */
    if (G.gm === 0) scoreHud(c, ['PLACE', place() + ' / 6', '#ff8a8a'], ['LAP', Math.min(st.lap, 3) + ' / 3']); else scoreHud(c, ['PASSED', st.passed, '#ffd23a'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    txt(c, kmh + ' km/h', W / 2, 118, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

