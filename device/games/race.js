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
  const TH3 = Object.assign({}, TH2, { hz: .2 });   /* Jam: the horizon raised high, so the ground (and the keyboard on it) fills the screen */
  g.lay = () => {};
  /* ---------- Jam: the keyboard is the ground. Keys lie on both sides of the road, bend with every curve, climb every hill and
     slide past as you drive, so the keyboard never stops changing. Every few hundred metres the keys change shape and colour.
     Tap a key, slide across them, or rest a finger on the ground and it plays each key that passes under it. No laps, no
     clock, no score: just the road, the traffic and the music. ---------- */
  /* Jam: the whole screen is a keyboard of hexagons lying on the ground, flowing past as you drive and bending with the road.
     Tip the phone back and the car stops: everything stands still and the whole screen is yours to play. Tilt forward to
     drive on. The pattern repeats every few metres, so wherever you stop the full set is in view, always in the same place
     beside the road: the beat parts, solos, fill and build-up in the first lane on the left; the loops in the first lane on the
     right; then rolled chords; then notes further out (each the next note along a lane, each lane out two notes higher). */
  const LW = .5, LG = .07, NL = 14, laneX = l => 1.22 + l * (LW + LG);
  const PAL = [['#ff3df0', '#ff6fb5', '#c86bff', '#8c6bff', '#3ef3ff', '#5fd0ff', '#ffe14d', '#7dff6a'], ['#ffb86b', '#ff7e5f', '#ffd23a', '#ff5d73', '#f4a261', '#ffe14d', '#ff9ec7', '#ffd8a8'],
    ['#3ef3ff', '#4cc9f0', '#80ed99', '#57cc99', '#6bffb8', '#a0f0ff', '#c7f9cc', '#38a3a5'], ['#c86bff', '#7b5cff', '#ff6fb5', '#b8c0ff', '#e0aaff', '#9d4edd', '#ff9ef0', '#6a4c93']];
  const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], FXL = ['solo', 'fill', 'rise', 'flare'], FXR = ['bassl', 'comp', 'arp', 'congas', 'shaker', 'claps'];
  const FXCOL = { solo: '#ffe14d', flare: '#ff6fb5', fill: '#ff5d5d', rise: '#7dff6a', bassl: '#3ef3ff', comp: '#ffb86b', arp: '#c86bff', congas: '#f4a261', shaker: '#e9c46a', claps: '#4cc9f0' };
  const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const hexQ = (A, B, C, D) => [mid(A, B, .22), mid(A, B, .78), mid(B, C), mid(D, C, .78), mid(D, C, .22), mid(A, D)];
  /* what a key is, from its side, lane and place along the road */
  function laneKey(side, l, gi) { const pal = PAL[Math.floor(gi / 16) % 4], id = 'rk' + side + l + '_' + gi;
    if (l === 0 && !side) { const c = gi % 8; return c < 4 ? { t: 'floor', kind: 'part', i: c, col: PADC[c], id, j: gi } : { t: 'floor', kind: 'fx', fx: { f: FXL[c - 4] }, col: FXCOL[FXL[c - 4]], id, j: gi }; }
    if (l === 0) { const f = FXR[gi % 6]; return { t: 'floor', kind: 'fx', fx: { f }, col: FXCOL[f], id, j: gi }; }
    if (l === 1) return { t: 'floor', side, row: l, kind: 'roll', j: gi + side * 3, col: pal[(gi + side * 3) % 8], id };
    const n = (l - 2) * 2 + (gi % 10); return { t: 'floor', side, row: l, kind: l % 4 === 1 ? 'roll' : side ? (l > 7 ? 'bell' : 'hi') : (l > 7 ? 'arp' : 'low'), j: n, col: pal[(n + side * 3) % 8], id }; }
  /* drawing hundreds of keys cheaply: the plain ones in one pass per colour; only keys that are lit, flashing or big enough to
     show a mark (the controls, chords) are drawn one by one */
  function drawKeys(c) { const plain = new Map(), one = [];
    for (const k of st.keys) { const h = k.pts[0][1] - k.pts[3][1], big = h > 13 && (k.kind === 'part' || k.kind === 'fx' || k.kind === 'roll');
      if (big || MUS.flash(k.id) > .02 || (k.kind === 'part' && MUS.live() && MUS.layerOn(k.i)) || (k.kind === 'fx' && MUS.riffOn('jfx' + k.fx.f + 0))) { one.push(k); continue; }
      let P = plain.get(k.col); if (!P) plain.set(k.col, P = new Path2D()); k.pts.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); }
    c.save(); plain.forEach((P, col) => { c.globalAlpha = .3; c.fillStyle = col; c.fill(P); c.globalAlpha = .9; c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(P); }); c.restore();
    one.forEach(k => STAGE.panel(c, k)); }
  function roadKeys() { const K = [], N = RD.segs.length, i0 = Math.floor(st.pos / RD.L), W = G.W, H = G.H;
    for (let n = 3; n < 60; n++) { const a = RD.segs[(i0 + n) % N]; if (a.i % 3) continue; const b = RD.segs[(i0 + n + 3) % N], pa = a.p, pb = b.p;
      if (!pa || !pb || pa.n !== n || pb.n !== n + 3 || pb.hid) continue; const ya = Math.min(pa.Y1, pa.clip), yb = pb.Y1; if (ya - yb < 6 || yb > H) continue;
      const gi = a.i / 3, fa = (pa.Y1 - ya) / Math.max(1, pa.Y1 - pb.Y1);   /* fa: how much of the key a hill in front hides */
      const quad = (sd, o0, o1, gap) => { let A = [pa.X1 + sd * pa.W1 * o0, pa.Y1], B = [pa.X1 + sd * pa.W1 * o1, pa.Y1], C = [pb.X1 + sd * pb.W1 * o1, yb], D = [pb.X1 + sd * pb.W1 * o0, yb];
        if (fa > 0) { A = mid(A, D, fa); B = mid(B, C, fa); } return [mid(A, D, gap), mid(B, C, gap), mid(C, B, gap), mid(D, A, gap)]; };
      const vis = q => Math.max(...q.map(p => p[0])) > -4 && Math.min(...q.map(p => p[0])) < W + 4;
      [-1, 1].forEach((sd, side) => { const q = quad(sd, EDGE[0], EDGE[1], .07); if (vis(q)) K.push(edgeKey(side, gi, q, n));   /* the white edge line, cut into segments */
        for (let l = 0; l < NL; l++) { const o = laneX(l), q2 = quad(sd, o, o + LW, .07); if (!vis(q2)) { if (Math.min(...q2.map(p => p[0] * sd)) > W * 2) break; continue; } if (Math.abs(q2[1][0] - q2[0][0]) < 5) continue;
          K.push(Object.assign(laneKey(side, l, gi), { pts: hexQ(...q2), glow: true, z: n })); } }); }
    return K.sort((p, q) => q.z - p.z); }
  const EDGE = [.97, 1.13];
  const edgeKey = (side, gi, pts, z) => ({ t: 'gut', side, j: gi, id: 'rg' + side + '_' + gi, pts, z, lw: 1.3, glow: true, col: side ? '#ffffff' : '#fff3c4' });
  /* ---------- Simon Says on the road: now and then one key coming at you lights up, white and pulsing. Tap it before it
     passes, or drive over it, and it plays the next note of a tune (with its chord), so hitting them plays a melody.
     Missing one only breaks your streak. The music keyboard up top and the rest of the road play freely all the while.
     Points stay hidden unless you switch them on (the star at the bottom left). ---------- */
  const TUNE = [0, 1, 2, 4, 2, 1, 0, 2, 3, 4, 3, 2, 1, 0, 1, 2, 4, 5, 4, 2, 1, 2, 0];
  const SCB = () => ({ x: 10, y: G.H - 56, w: st && st.showSc ? 118 : 44, h: 40 }), SMB = () => ({ x: G.W - 104, y: G.H - 56, w: 94, h: 40 });   /* the points switch; the Simon Says switch */
  function tgtHit(k) { const t = st.tgt; if (!t || t.id !== k.id) return false; const d = TUNE[st.tune++ % TUNE.length], D = store.get('mus_groove', 'funk');
    MUS.hit(4 + d, D, KIT.bell ? 'bell' : 'lead', 1, k.id, 1.5, true); MUS.hit(4 + (d + 2) % 7, D, KIT.bell ? 'bell' : 'lead', 1, k.id, .7, true); if (st.tune % 4 === 1) MUS.chordHere(KIT.pad ? 'pad' : 'rhodes', { gain: .7, fk: k.id });
    MUS.M.flash[k.id] = 1; st.streak++; st.pts += 10 * (1 + Math.floor(st.streak / 4)); st.pops.push({ x: t.x, y: t.y, t: 0 }); st.tgt = null; st.tgtT = .5 + Math.random() * .8; buzz([10, 30, 10]); return true; }
  function tgtStep(dt) { if (!st.keys.length) return; const t = st.tgt;
    if (t) { const k = st.keys.find(q => q.id === t.id); t.life -= dt; if (!k || k.z < 4 || t.life <= 0) { st.tgt = null; st.streak = 0; st.tgtT = 1 + Math.random(); } else { t.x = (k.pts[0][0] + k.pts[2][0]) / 2; t.y = (k.pts[0][1] + k.pts[2][1]) / 2; } return; }
    if (!st.simon) return; st.tgtT -= dt; if (st.tgtT > 0) return; const still = st.sp < 300;
    const pool = st.keys.filter(q => q.kind !== 'part' && q.kind !== 'fx' && (still ? q.z >= 4 && q.z <= 30 : q.z >= 18 && q.z <= 40) && q.pts[0][1] > G.H * .25); if (!pool.length) return;
    const k = pool[(Math.random() * pool.length) | 0]; st.tgt = { id: k.id, x: 0, y: 0, life: still ? 3.5 : 99 }; }
  /* the car plays what it drives over: the edge segments, then the keys beside the road */
  function carPlays() { const ax = Math.abs(st.px), side = st.px < 0 ? 0 : 1, gi = Math.floor(RD.seg(st.pos + RD.L * 3).i / 3); let k = null;
    for (let l = NL - 1; l >= 1; l--) if (ax >= laneX(l) && ax < laneX(l) + LW) { k = laneKey(side, l, gi); break; }
    if (!k && ax + .26 >= EDGE[0] && ax < laneX(0)) k = { t: 'gut', side, j: gi, id: 'rg' + side + '_' + gi };
    if (k && k.id !== st.lastK) { st.lastK = k.id; if (!tgtHit(k)) STAGE.play(k); buzz(k.t === 'gut' ? 4 : 7); } else if (!k) st.lastK = null; }
  g.jam = { noScore: true, get moving() { return !st || st.sp > 60; }, bare: true,   /* stopped, the keys can be held like any keyboard's */
    keys: () => (st && st.keys) || [], onTap: k => !!st && tgtHit(k) };
  g.start = () => {
    const jm = STAGE.enabled(g), hw = G.gm === 1 || jm;
    RD.camH = jm ? 2500 : 1000;   /* Jam: the camera up high, looking down the road, so the ground beside it fills the screen */
    RD.build(jm ? [[60, 0, 0], [110, 1.2, 0], [70, 0, 1200], [130, -1.6, 0], [90, 0, -1200], [110, 1.8, 0], [70, 0, 0], [130, -1.2, 800], [90, 0, -800], [100, .8, 0]]   /* Jam: a long cruise with gentle bends */
      : hw ? [[60, 0, 0], [80, 1.5, 0], [60, 0, 1500], [100, -2, 0], [80, 0, -1500], [100, 2.5, 0], [60, 0, 0], [100, -1.5, 1000], [80, 0, -1000]]
      : [[100, 0, 0], [120, 2, 0], [80, 0, 2000], [140, -3, 0], [100, 0, -2000], [80, 4, 0], [120, 0, 0], [140, -2, 1500], [80, 0, -1500], [120, 3, 0], [100, -1, 0]]);
    st = { jam: jm, park: jm, go: false, tgt: null, tgtT: 2, tune: 0, streak: 0, pts: 0, pops: [], showSc: !!store.get('race_jsc', false), simon: !!store.get('race_simon', true), lastK: null, hw, keys: [], pos: 0, sp: 0, px: 0, t: 0, lap: 1, laps: 3, steer: 0, fx: null, cars: [], passed: 0, left: 90, crash: 0, ban: jm ? null : mkBanner(hw ? 'Highway' : 'Lap 1 of 3', '#ff8a8a', { z: 32, d: 1.2 }), cd: hw ? 0 : 3 };
    if (hw) for (let i = 0; i < D().traffic; i++) st.cars.push({ z: (i + 1) * RD.len / (D().traffic + 1), x: [-.66, 0, .66][i % 3] + rnd(-.1, .1), sp: rnd(.35, .6) * D().top, col: COLS[i % 6], seen: false });
    else for (let i = 0; i < 5; i++) st.cars.push({ z: (i + 1) * RD.L * 4, x: [-.5, .5][i % 2], sp: D().top * D().ai * (1 - i * .03), col: COLS[i], lap: 1 });
    if (G.mode === 'motion') recenter(); };
  const DRV = () => ({ x: G.W / 2 - 70, y: G.H * .62, w: 140, h: 52 });   /* the Drive button (touch play, while parked) */
  g.down = p => { if (st.jam) { const m = SMB(); if (p.x > m.x && p.x < m.x + m.w && p.y > m.y && p.y < m.y + m.h) { st.simon = !st.simon; store.set('race_simon', st.simon); st.tgt = null; st.tgtT = .8; buzz(6); return; } const b = SCB(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { st.showSc = !st.showSc; store.set('race_jsc', st.showSc); buzz(6); return; } }
    if (st.jam && st.park && G.mode !== 'motion') { const b = DRV(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { st.go = true; return; } } st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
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
    const sr = st.sp / top; st.px += st.steer * dt * 2.1 * Math.max(st.jam ? 0 : .25, sr) - s.c * sr * dt * .95; st.px = cl(st.px, -1.6, 1.6); if (st.jam && STAGE.active()) { if (st.sp > 300) carPlays(); tgtStep(dt); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .7); }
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
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, st.jam ? TH3 : st.hw ? TH2 : TH);
    if (st.jam && STAGE.active()) { st.keys = roadKeys(); drawKeys(c);
      const t = st.tgt, tk = t && st.keys.find(q => q.id === t.id); if (tk) { const pu = .5 + .5 * Math.sin(G.t * 10); c.save(); c.beginPath(); tk.pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();   /* the key to hit: white, pulsing */
        c.shadowColor = '#fff'; c.shadowBlur = 18 + pu * 14; c.fillStyle = `rgba(255,255,255,${.45 + pu * .3})`; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
      st.pops.forEach(q => { const k = q.t / .7; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 12 + k * 60, 0, TAU); c.stroke(); c.restore(); }); }
    const vis = st.cars.map(k => ({ k, sp: RD.spot(st.pos, k.z, k.x, 340, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { k, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); carSprite(c, sp.x, sp.y, sp.w, k.col); c.restore(); }
    const bounce = Math.abs(st.px) > 1.05 ? Math.sin(G.t * 40) * 2 : 0; carSprite(c, W / 2, H * .92 + bounce, Math.min(W * .34, 150), '#ff3b3b', st.steer * 3);
    const kmh = Math.round(st.sp / D().top * (G.gm === 1 ? 180 : 240));
    if (st.jam) { const sb = SCB(); c.save(); c.fillStyle = 'rgba(12,10,24,.6)'; rr(c, sb.x, sb.y, sb.w, sb.h, sb.h / 2); c.fill(); c.strokeStyle = st.showSc ? '#ffe14d' : 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke(); c.restore();   /* the points switch */
      txt(c, st.showSc ? `★ ${st.pts}${st.streak >= 4 ? ' ×' + (1 + Math.floor(st.streak / 4)) : ''}` : '★', sb.x + sb.w / 2, sb.y + sb.h / 2 + 1, { s: 15, w: 800, c: st.showSc ? '#ffe14d' : 'rgba(255,255,255,.7)' });
      { const m = SMB(); c.save(); c.fillStyle = st.simon ? 'rgba(255,255,255,.92)' : 'rgba(12,10,24,.6)'; rr(c, m.x, m.y, m.w, m.h, m.h / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.stroke(); c.restore();   /* the Simon Says switch */
        txt(c, 'Simon ' + (st.simon ? 'on' : 'off'), m.x + m.w / 2, m.y + m.h / 2 + 1, { s: 14, w: 800, c: st.simon ? '#14101f' : 'rgba(255,255,255,.75)' }); }
      if (st.park && st.sp < 1) { const b = DRV();   /* parked: how to set off */
        if (G.mode === 'motion') txt(c, 'Tilt forward to drive', W / 2, H * .62 + 26, { s: 18, w: 800, c: `rgba(255,255,255,${.7 + .3 * Math.sin(G.t * 3)})`, sh: 1 });
        else { c.save(); c.fillStyle = '#22c55e'; c.shadowColor = '#22c55e'; c.shadowBlur = 16; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.restore(); txt(c, 'Drive', W / 2, b.y + b.h / 2 + 1, { s: 19, w: 800, c: '#06210f' }); } }
      return banner(c, st.ban); }   /* Jam: nothing to count, just drive */
    if (G.gm === 0) scoreHud(c, ['PLACE', place() + ' / 6', '#ff8a8a'], ['LAP', Math.min(st.lap, 3) + ' / 3']); else scoreHud(c, ['PASSED', st.passed, '#ffd23a'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    txt(c, kmh + ' km/h', W / 2, 118, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

