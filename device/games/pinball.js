/* ======================= Pinball =======================
   One table engine (walls, flippers, pop bumpers, slingshots, rollover lanes, stand-up targets, a launch lane) and three ways
   to play it:
     Classic   three balls, scores, bonus multiplier from the top lanes, extra ball from the targets
     Musical   the same table, but everything plays: bumpers ring chords, slingshots the bass, targets climb the scale, the lanes
               play a run, the flippers a soft note. In key with the beat.
     Zen       Musical with a gate between the flippers: the ball never drains. No score, just play.
   Flippers: touch the left or right half of the screen (both at once is fine). Launch: hold, then let go (longer = harder).
   Motion: tilt the phone to lean the table and nudge the ball; flick it for a bump (too many bumps and it tilts). */
const pinball = (() => {
  let st = null, bg = null, T = null;
  const g = { music: 'always', recentre: true, id: 'pinball', n: 'Pinball', hue: '#ff5d9e', ic: 'gpin', line: 'Flip the ball into the bumpers, light the lanes, keep it alive.',
    tag: 'A full pinball table: pop bumpers, slingshots, rollover lanes and targets. Touch the left or right side to flip; hold and let go to launch.',
    how: { touch: 'Touch the left or right half of the screen to flip. Hold and let go to launch the ball (longer = harder).', motion: 'Touch left or right to flip, hold and let go to launch. Tilt the phone to lean the table; flick it for a bump.' },
    best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b },
    modes: [{ n: 'Classic', tag: 'Three balls. Light the four top lanes to raise the bonus; hit all three targets for an extra ball.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Musical', tag: 'The table is an instrument: bumpers ring chords, slingshots play the bass, targets climb the scale, lanes play a run. Three balls.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Zen', tag: 'The musical table with a gate between the flippers. The ball never drains; no score. Just play.', best: { fmt: b => 'Longest: ' + b + ' s', better: (a, b) => a > b } }] };
  g.multi = true;
  const MU = () => G.gm >= 1, ZEN = () => G.gm === 2, grv = () => store.get('mus_groove', 'funk');
  const D = () => [{ g: .9, save: 8, flip: 1.15 }, { g: 1.1, save: 4, flip: 1 }, { g: 1.3, save: 0, flip: .92 }][KM() ? 0 : G.diff];
  /* ---------- the table, laid out in 0..1 units and scaled to the screen ---------- */
  function build() { const W = G.W, y0 = Math.max(G.hudY || 64, 64) + 30, H = G.H - y0 - 6, X = u => u * W, Y = v => y0 + v * H, P = (u, v) => [X(u), Y(v)], segs = [];
    const line = (pts, o = {}) => { for (let i = 1; i < pts.length; i++) segs.push(Object.assign({ a: pts[i - 1], b: pts[i], e: .5 }, o)); };
    const arc = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; arc.push(P(.5 + Math.cos(a) * .46, .2 + Math.sin(a) * .17)); }
    line([P(.04, .96), P(.04, .2)]); line(arc); line([P(.96, .2), P(.96, .99)]);
    line([P(.86, .99), P(.86, .3)], { lane: true });   /* the launch lane's inner wall */
    const fx0 = X(.26), fx1 = X(.64), fy = Y(.865), ca = Math.cos(.6), sa = Math.sin(.6), on = (px, k) => [px + k * (ca * 12 + sa * 6), fy + sa * 12 - ca * 6];   /* the inlanes end on the flippers' top edge, so the ball rolls on */
    line([P(.04, .73), on(fx0, 1)], { e: .3 }); line([P(.86, .73), on(fx1, -1)], { e: .3 });   /* the inlanes down to the flippers */
    const sl = [[P(.12, .6), P(.21, .735)], [P(.78, .6), P(.69, .735)]]; sl.forEach(([a, b], i) => segs.push({ a, b, e: 1.1, kick: 420, sling: i }));
    line([P(.12, .6), P(.12, .69), P(.21, .735)], { e: .4 }); line([P(.78, .6), P(.78, .69), P(.69, .735)], { e: .4 });
    const gate = { a: P(.86, .3), b: P(.955, .235), e: .4, gate: true }; segs.push(gate);
    const zen = { a: P(.39, .975), b: P(.51, .975), e: .7, zen: true }; segs.push(zen);
    const bump = [[.3, .3], [.6, .3], [.45, .43]].map(([u, v], i) => ({ x: X(u), y: Y(v), r: W * .058, i, fl: 0 }));
    const lanes = [.24, .38, .52, .66].map((u, i) => ({ x: X(u), y: Y(.12), on: false, i, fl: 0 }));
    for (let i = 0; i < 5; i++) segs.push({ a: P(.17 + i * .14, .085), b: P(.17 + i * .14, .15), e: .4, post: true });   /* lane posts */
    const tg = [.38, .45, .52].map((v, i) => ({ a: P(.045, Y(v) > 0 ? v : v), b: P(.045, v + .05), x: X(.05), y: Y(v + .025), on: false, i, fl: 0 }));
    tg.forEach(t => segs.push({ a: t.a, b: t.b, e: .6, tgt: t }));
    const len = W * .155, fl = [{ x: X(.26), y: Y(.865), s: 1, a: 0, w: 0, len }, { x: X(.64), y: Y(.865), s: -1, a: 0, w: 0, len }];
    return { segs, bump, lanes, tg, fl, gate, zen, y0, H, W, br: Math.max(7, W * .022), launch: P(.91, .95), laneTop: Y(.3), drainY: Y(1.02) }; }
  const REST = .6, UP = -.45;   /* flipper angles (radians below horizontal) */
  function tip(f) { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; }
  g.lay = () => { bg = null; if (st) { T = build(); st.fl = T.fl.map((f, i) => Object.assign(f, { a: REST, held: st.fl ? st.fl[i].held : false })); } };
  g.start = () => { T = build(); bg = null; st = { sc: 0, balls: ZEN() ? 1 : 3, mult: 1, ball: null, hold: null, ptr: {}, fl: T.fl, nud: 0, tilt: 0, tilted: false, saveT: 0, pops: [], parts: [], t: 0, over: false, ban: null, combo: 0, note: 0 };
    st.fl.forEach(f => { f.a = REST; f.held = false; }); newBall(); if (!MUS.M.on) MUS.setOn(true); if (MU() && !(MUS.live() && MUS.layerOn(2))) MUS.layer(2, grv()); if (G.mode === 'motion') recenter(); };
  function newBall() { const [x, y] = T.launch; st.ball = { x, y, vx: 0, vy: 0, inLane: true }; st.saveT = D().save; st.tilted = false; st.tilt = 0; T.gate.off = true; }
  /* ---------- sound: the musical table plays; the classic table clicks and dings ---------- */
  const V = () => { const p = grid.packs()[cl(store.get('pin_snd', 0) | 0, 0, grid.packs().length - 1)]; return KIT[p.v] ? p.v : 'piano'; };
  function play(kind, i) { if (!MU()) { if (kind === 'bump') SFX.ding(.6); else if (kind === 'sling') SFX.clack(.8); else if (kind === 'tgt') SFX.tick(1); else if (kind === 'lane') SFX.beep(660 + i * 110); return; }
    const D2 = grv();
    if (kind === 'bump') MUS.chord(st.note++ % 6, D2, KIT.strings ? 'strings' : V(), 'pnb' + i, i === 2);
    else if (kind === 'sling') MUS.hit(4 + (i ? 3 : 0), D2, KIT.upright ? 'upright' : V(), -1, 'pns' + i, 1.4, true);
    else if (kind === 'tgt') MUS.hit(4 + i * 2, D2, KIT.marim ? 'marim' : V(), 1, 'pnt' + i, 1.1, true);
    else if (kind === 'lane') MUS.hit(4 + i, D2, KIT.harp ? 'harp' : V(), 1, 'pnl' + i, 1, true);
    else if (kind === 'flip') MUS.hit(4 + (i ? 2 : 0), D2, KIT.nylon ? 'nylon' : V(), 0, 'pnf' + i, .55, true);
    else if (kind === 'run') MUS.rise(0, 1, KIT.harp ? 'harp' : V(), [0, 2, 4, 5, 7, 9, 11, 12], D2, 'pnr'); }
  function score(n, x, y, col) { if (ZEN()) return; const p = n * st.mult; st.sc += p; if (x != null) st.pops.push({ x, y, t: 0, s: '+' + p, col: col || '#ffe14d' }); }
  function spark(x, y, col, n) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(60, 220); st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(.25, .5), col }); } }
  /* ---------- input: left or right half flips; in the launch lane a hold sets the power ---------- */
  function press(p, id) { if (!st || st.over) return; if (st.ball && st.ball.inLane && st.ball.vy === 0 && st.ball.y > T.laneTop + 40) { st.hold = { id, t: performance.now() }; return; }
    const side = p.x < G.W / 2 ? 0 : 1; st.ptr[id] = side; const f = st.fl[side]; if (!f.held) { f.held = true; play('flip', side); buzz(5); } }
  function release(id) { if (!st) return; if (st.hold && st.hold.id === id) { const k = cl((performance.now() - st.hold.t) / 900, .35, 1); st.ball.vy = -T.H * (1.5 + 1.1 * k); st.hold = null; SFX.whoosh(); buzz(10); return; }
    const side = st.ptr[id]; delete st.ptr[id]; if (side == null) return; if (!Object.values(st.ptr).includes(side)) st.fl[side].held = false; }
  g.down = p => press(p, 'm'); g.up = () => release('m'); g.down2 = (p, id) => press(p, id); g.up2 = (p, id) => release(id);
  g.flick = () => { if (!st || !st.ball || st.ball.inLane) return; st.ball.vy -= 160; st.ball.vx += rnd(-60, 60); st.nud += 1; buzz(20); if (st.nud > 2.4 && !ZEN()) { st.tilted = true; st.ban = mkBanner('TILT', '#ff5d73', { z: 44, d: 1.2 }); SFX.buzzer(); } };
  /* ---------- physics ---------- */
  function hitSeg(b, s, r) { const ax = s.a[0], ay = s.a[1], dx = s.b[0] - ax, dy = s.b[1] - ay, L2 = dx * dx + dy * dy, t = cl(((b.x - ax) * dx + (b.y - ay) * dy) / L2, 0, 1), px = ax + dx * t, py = ay + dy * t, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey);
    if (d >= r || d === 0) return false; const nx = ex / d, ny = ey / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * r; b.y = py + ny * r; if (vn < 0) { b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny; } if (s.kick) { b.vx += nx * s.kick; b.vy += ny * s.kick; } return { nx, ny, vn }; }
  function flipHit(b, f, dt) { const [tx, ty] = tip(f), s = { a: [f.x, f.y], b: [tx, ty], e: .25 }, r = T.br + 6, h = hitSeg(b, s, r); if (!h) return;
    const w = f.w * f.s, vfx = -w * (b.y - f.y), vfy = w * (b.x - f.x);   /* the flipper's own speed at the contact */
    const rel = (vfx * h.nx + vfy * h.ny); if (rel > 0) { b.vx += h.nx * rel * 1.05; b.vy += h.ny * rel * 1.05; } }
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); st.t += dt; st.nud = Math.max(0, st.nud - dt * .6); st.saveT = Math.max(0, st.saveT - dt);
    const d = D(), FL = 18 * d.flip;
    st.fl.forEach(f => { const want = f.held && !st.tilted ? UP : REST, prev = f.a; const sp = f.held ? FL : 9; f.a += cl(want - f.a, -sp * dt, sp * dt); f.w = (f.a - prev) / Math.max(dt, 1e-4); });
    T.zen.off = !ZEN(); T.bump.forEach(q => { q.fl = Math.max(0, q.fl - dt * 4); }); T.lanes.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3); }); T.tg.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3); });
    const b = st.ball; if (b && !(b.inLane && b.vy === 0)) { const N = cl(Math.ceil((Math.hypot(b.vx, b.vy) + T.H) * dt / (T.br * .5)), 4, 48), h = dt / N, gx = G.mode === 'motion' && !st.tilted ? cl(MO.tx, -1, 1) * T.H * .12 : 0;
      for (let k = 0; k < N; k++) { b.vy += T.H * d.g * h; b.vx += gx * h; const sp = Math.hypot(b.vx, b.vy), mx = T.H * 2.6; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } b.x += b.vx * h; b.y += b.vy * h;
        if (b.inLane && b.y < T.gate.b[1] - T.br * 1.5) { b.inLane = false; T.gate.off = false; }
        for (const s of T.segs) { if ((s.gate && (T.gate.off || b.vy < 0)) || (s.zen && T.zen.off)) continue; const hh = hitSeg(b, s, T.br); if (!hh) continue;
          if (s.kick) { play('sling', s.sling); score(10, b.x, b.y - 14); spark(b.x, b.y, '#7dffb0', 6); buzz(6); }
          else if (s.tgt && !s.tgt.on && Math.abs(hh.vn) > 60) { s.tgt.on = true; s.tgt.fl = 1; play('tgt', s.tgt.i); score(50, s.tgt.x + 20, s.tgt.y, '#3ef3ff'); spark(s.tgt.x, s.tgt.y, '#3ef3ff', 8);
            if (T.tg.every(t => t.on)) { T.tg.forEach(t => { t.on = false; }); if (MU()) MUS.solo('lyric', 0, grv(), V()); if (!ZEN()) { st.balls++; st.ban = mkBanner('Extra ball!', '#3ef3ff', { z: 34, d: 1.4 }); } } }
          else if (Math.abs(hh.vn) > 140 && !s.zen) SFX.thud && SFX.thud(.15); }
        for (const q of T.bump) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy); if (dd < q.r + T.br) { const nx = dx / dd, ny = dy / dd; b.x = q.x + nx * (q.r + T.br); b.y = q.y + ny * (q.r + T.br); const kk = T.H * .75; b.vx = nx * kk; b.vy = ny * kk;
          q.fl = 1; play('bump', q.i); score(100, q.x, q.y - q.r - 6, '#ff5d9e'); spark(q.x, q.y, '#ff8ad8', 10); buzz(8); } }
        st.fl.forEach(f => flipHit(b, f, h));
        for (const q of T.lanes) if (!q.on && Math.abs(b.x - q.x) < T.W * .05 && Math.abs(b.y - q.y) < T.br * 1.5 && b.vy > 0) { q.on = true; q.fl = 1; play('lane', q.i); score(25, q.x, q.y + 18, '#ffe14d');
          if (T.lanes.every(l => l.on)) { T.lanes.forEach(l => { l.on = false; }); st.mult = Math.min(5, st.mult + 1); play('run'); st.ban = mkBanner('Bonus ×' + st.mult, '#ffe14d', { z: 34, d: 1.2 }); } } }
      if (b.y > T.drainY) drain(); }
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }); st.parts = st.parts.filter(p => p.t < p.life); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .8); };
  function drain() { if (st.saveT > 0 && !st.tilted) { st.ban = mkBanner('Ball saved', '#7dffb0', { z: 30, d: 1 }); return newBall(); }
    st.balls--; st.mult = 1; SFX.drop && SFX.drop(); buzz([30, 40]); if (st.balls <= 0) { st.over = true; st.ball = null; const sc = st.sc; return setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: 'Three balls played.', score: sc }), 700); }
    st.ban = mkBanner(st.balls === 1 ? 'Last ball' : st.balls + ' balls left', '#fff', { z: 30, d: 1.1 }); newBall(); }
  g.stop = () => { if (st && MU()) MUS.quit(); if (st && ZEN() && st.t > 3) { /* Zen keeps its time as the score */ } };
  /* ---------- drawing ---------- */
  function scene() { const neon = MU(); return off(c => { const W = G.W, H = G.H;
    let gr = c.createLinearGradient(0, 0, 0, H); if (neon) { gr.addColorStop(0, '#120428'); gr.addColorStop(1, '#2a0a4a'); } else { gr.addColorStop(0, '#1a2c4a'); gr.addColorStop(1, '#0e1828'); } c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = neon ? .12 : .06; c.strokeStyle = neon ? '#ff3df0' : '#9cc4ff'; for (let y = T.y0; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
    c.fillStyle = neon ? 'rgba(255,61,240,.08)' : 'rgba(255,255,255,.05)'; c.beginPath(); c.arc(W * .45, T.y0 + T.H * .36, W * .28, 0, TAU); c.fill();
    const col = neon ? '#3ef3ff' : '#c9d3e0'; c.lineCap = 'round'; T.segs.forEach(s => { if (s.gate || s.zen || s.tgt) return; c.strokeStyle = s.kick ? (neon ? '#7dffb0' : '#ffb84d') : col; c.lineWidth = s.kick ? 5 : s.post ? 4 : 3.5; if (neon) { c.shadowColor = c.strokeStyle; c.shadowBlur = 10; }
      c.beginPath(); c.moveTo(s.a[0], s.a[1]); c.lineTo(s.b[0], s.b[1]); c.stroke(); }); c.shadowBlur = 0;
    txt(c, neon ? 'MUSICAL' : 'MINDSPIN', W * .45, T.y0 + T.H * .62, { s: 22, w: 900, c: neon ? 'rgba(255,61,240,.22)' : 'rgba(255,255,255,.12)' }); }); }
  g.draw = c => { if (!st || !T) return; const W = G.W, neon = MU(); if (!bg || !bg.width) bg = scene(); c.drawImage(bg, 0, 0, W, G.H);
    if (!T.gate.off) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(T.gate.a[0], T.gate.a[1]); c.lineTo(T.gate.b[0], T.gate.b[1]); c.stroke(); }
    if (!T.zen.off) { c.save(); c.strokeStyle = '#7dffb0'; c.shadowColor = '#7dffb0'; c.shadowBlur = 12; c.lineWidth = 4; c.beginPath(); c.moveTo(T.zen.a[0], T.zen.a[1]); c.lineTo(T.zen.b[0], T.zen.b[1]); c.stroke(); c.restore(); }
    T.lanes.forEach(q => { c.save(); c.fillStyle = q.on ? '#ffe14d' : 'rgba(255,225,77,.18)'; if (q.on || q.fl) { c.shadowColor = '#ffe14d'; c.shadowBlur = 14; } c.beginPath(); c.arc(q.x, q.y, 6 + q.fl * 3, 0, TAU); c.fill(); c.restore(); });
    T.tg.forEach(q => { c.save(); c.fillStyle = q.on ? '#3ef3ff' : 'rgba(62,243,255,.3)'; if (q.on || q.fl) { c.shadowColor = '#3ef3ff'; c.shadowBlur = 12; } rr(c, q.a[0], q.a[1], 9, q.b[1] - q.a[1], 3); c.fill(); c.restore(); });
    T.bump.forEach(q => { const R = q.r * (1 + q.fl * .12); c.save(); const gl = c.createRadialGradient(q.x - R * .3, q.y - R * .3, 2, q.x, q.y, R); if (neon) { gl.addColorStop(0, '#fff'); gl.addColorStop(.4, '#ff5d9e'); gl.addColorStop(1, '#5a0a40'); } else { gl.addColorStop(0, '#fff6d8'); gl.addColorStop(.45, '#e84a3a'); gl.addColorStop(1, '#6a1410'); }
      c.shadowColor = neon ? '#ff5d9e' : '#ffb84d'; c.shadowBlur = 8 + q.fl * 22; c.fillStyle = gl; c.beginPath(); c.arc(q.x, q.y, R, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; c.beginPath(); c.arc(q.x, q.y, R * .62, 0, TAU); c.stroke(); c.restore(); });
    st.fl.forEach(f => { const [tx, ty] = tip(f); c.save(); c.lineCap = 'round'; c.strokeStyle = neon ? '#ffe14d' : '#f2f4f7'; c.lineWidth = 13; if (neon) { c.shadowColor = '#ffe14d'; c.shadowBlur = 12; } c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(tx, ty); c.stroke();
      c.shadowBlur = 0; c.strokeStyle = neon ? '#ff8a3d' : '#c0392b'; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(tx, ty); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(f.x, f.y, 3.5, 0, TAU); c.fill(); c.restore(); });
    const b = st.ball; if (b) { if (st.hold) { const k = cl((performance.now() - st.hold.t) / 900, 0, 1); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(b.x - 8, b.y + 14, 16, 40); c.fillStyle = '#ff5d73'; c.fillRect(b.x - 8, b.y + 14 + 40 * (1 - k), 16, 40 * k); }
      const r = T.br, gl = c.createRadialGradient(b.x - r * .35, b.y - r * .35, 1, b.x, b.y, r); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.5, '#c8ced6'); gl.addColorStop(1, '#5c6470'); c.save(); if (neon) { c.shadowColor = '#3ef3ff'; c.shadowBlur = 14; } c.fillStyle = gl; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); c.restore();
      if (b.inLane && b.vy === 0 && !st.hold) txt(c, 'Hold, then let go', G.W * .5, T.y0 + T.H * .78, { s: 16, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); }
    c.save(); c.globalCompositeOperation = 'lighter'; st.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 2.5, 0, TAU); c.fill(); }); c.restore();
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 30, { s: 14, w: 900, c: q.col, sh: 1 }));
    if (ZEN()) scoreHud(c, ['TIME', Math.floor(st.t) + 's', '#7dffb0'], ['ZEN', '∞']); else scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#ffe14d'], ['BALLS', st.balls + (st.mult > 1 ? ' ×' + st.mult : '')]); banner(c, st.ban); };
  g.test = { get st() { return st; }, get T() { return T; }, press, release };
  return g;
})();
