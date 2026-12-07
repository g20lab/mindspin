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
