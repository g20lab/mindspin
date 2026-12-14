/* ======================= River Hop: a frog crosses the river on logs and lily pads =======================
   Rows of logs and lily pads drift left and right across a river; a frog hops from one to the next to reach the five lily
   flowers on the far bank. Every landing plays a note, climbing as the frog climbs, so a clean crossing plays a rising tune;
   filling a flower rings a chord. Halfway across there is a grassy bank to rest on.
   Hop: tap (or flick the phone forward); swipe left, right or back to hop that way. Tilt the phone to walk along a log.
   Easy is forgiving: big pads, slow water, and a splash only sends you back to the last bank. */
const river = (() => {
  let st = null, bg = null;
  const D = () => [{ sp: .55, pad: 1.35, lives: 0, sink: 0 }, { sp: 1, pad: 1, lives: 5, sink: 0 }, { sp: 1.35, pad: .85, lives: 3, sink: .18 }][KM() ? 0 : G.diff];
  const packs = () => grid.packs(), grv = () => store.get('mus_groove', 'funk'), voice = () => (KIT.marim ? 'marim' : KIT.piano ? 'piano' : 'lead');
  const ROWS = 10, REST = 5, HOMES = 5;   /* row 0 the near bank, 5 a grassy bank halfway, 9 the far bank with its flowers */
  const g = { music: 'always', recentre: true, id: 'river', n: 'River Hop', hue: '#3ddc84', ic: 'griver', line: 'Hop the frog across the river on logs and lily pads.',
    tag: 'Logs and lily pads drift across the river. Hop from one to the next and land the frog on each of the five flowers on the far bank. Every hop plays a note.',
    how: { touch: 'Tap to hop forward. Swipe left, right or back to hop that way. You ride whatever you land on.', motion: 'Flick the phone forward (or tap) to hop. Tilt left and right to walk along a log. Swipe to hop sideways or back.' },
    best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } };
  const top = () => { const tk = STAGE.active() ? STAGE.keys().filter(k => k.zone === 'top') : []; return tk.length ? Math.max(...tk.flatMap(k => k.pts.map(q => q[1]))) + 8 : Math.max(G.hudY || 64, 64) + 46; }, RH = () => (G.H - top() - 30) / ROWS, rowY = r => G.H - 30 - (r + .5) * RH(), FR = () => RH() * .34;
  function lanes(level) { const d = D(), L = []; for (let r = 1; r < ROWS - 1; r++) { if (r === REST) { L[r] = null; continue; }
      const dir = r % 2 ? 1 : -1, sp = (28 + ((r * 37) % 5) * 9) * d.sp * (1 + level * .12) * dir, log = r % 3 !== 0, W = G.W, it = [];
      if (log) { const len = RH() * rnd(2.6, 3.6) * d.pad, gap = RH() * rnd(1.6, 2.4) / d.pad; for (let x = rnd(-len, 0); x < W + len; x += len + gap) it.push({ x, w: len, kind: 'log' }); }
      else { const pr = RH() * .44 * d.pad, n = 3, gap = RH() * rnd(1.4, 2.1) / d.pad; for (let x = rnd(-pr * 6, 0); x < W + pr * 6; x += pr * 2 * n + gap) it.push({ x, w: pr * 2 * n, kind: 'pads', n, sink: Math.random() < d.sink ? rnd(0, 6) : -1 }); }
      L[r] = { sp, it, period: 0 }; } return L; }
  g.lay = () => { bg = null; };
  g.start = () => { st = { level: 0, L: null, f: null, homes: Array(HOMES).fill(false), sc: 0, lives: D().lives, best: 0, t: 0, left: 120, parts: [], pops: [], ban: mkBanner('Hop!', '#7dffb0', { z: 40, d: 1 }), p0: null, over: false, note: 0 };
    st.L = lanes(0); home(); if (G.mode === 'motion') recenter(); if (!MUS.M.on) MUS.setOn(true); };
  function home(row) { st.f = { r: row || 0, x: G.W / 2, hop: null, ride: null, sq: 0 }; st.best = Math.max(row || 0, 0); }
  const homeX = i => G.W * (i + .5) / HOMES;
  function hop(dr, dx) { const f = st.f; if (!f || f.hop || st.over) return; const r = cl(f.r + dr, 0, ROWS - 1), x = cl(f.x + dx * RH() * .9, FR(), G.W - FR());
    f.hop = { t: 0, r0: f.r, x0: f.x, r1: r, x1: x }; SFX.swish && SFX.swish(); buzz(6); }
  /* where a hop lands: on something, on a bank, or in the water */
  function land() { const f = st.f, d = D(), r = f.r;
    if (r === 0 || r === REST) { f.ride = null; note(r); return; }
    if (r === ROWS - 1) { let best = -1, bd = 1e9; for (let i = 0; i < HOMES; i++) { const dd = Math.abs(f.x - homeX(i)); if (dd < bd) { bd = dd; best = i; } }
      if (bd < G.W / HOMES * .42 * (G.diff === 0 ? 1.15 : 1) && !st.homes[best]) { st.homes[best] = true; st.sc += 100 + Math.round(st.left); burst(homeX(best), rowY(r), '#ff8ad8', 20);
        MUS.chordHere(KIT.harp ? 'harp' : voice(), { roll: true, gain: 1.1, fk: 'rvh' }); st.pops.push({ x: homeX(best), y: rowY(r) - 20, t: 0, s: '+100', col: '#ff8ad8' }); buzz([10, 20, 30]);
        if (st.homes.every(Boolean)) { st.level++; st.sc += 500; st.homes = Array(HOMES).fill(false); st.L = lanes(st.level); st.ban = mkBanner('All five! Faster now', '#7dffb0', { z: 30, d: 1.6 }); MUS.rise(0, 1, voice(), [0, 2, 4, 7, 9, 12], grv(), 'rvl'); }
        else st.ban = mkBanner('Home!', '#ff8ad8', { z: 34, d: .9 }); home(); return; }
      return splash(st.homes[best] ? 'Taken' : 'Missed the flower'); }
    const ln = st.L[r], tol = G.diff === 0 ? FR() * .9 : FR() * .45; const on = ln.it.find(o => f.x > o.x - tol && f.x < o.x + o.w + tol && !(o.kind === 'pads' && o.sunk));
    if (!on) return splash('Splash'); f.ride = ln; if (r > st.best) { st.best = r; st.sc += 10; } note(r); }
  function note(r) { const k = r % 5, o = Math.floor(r / 5); MUS.hit(4 + k, grv(), voice(), o, 'rv' + r, 1.1, true); }
  function splash(msg) { const f = st.f; burst(f.x, rowY(f.r), '#bfe6ff', 18); SFX.drop && SFX.drop(); buzz([30, 30]); st.ban = mkBanner(msg, '#9ad7ff', { z: 30, d: .9 });
    if (D().lives) { st.lives--; if (st.lives <= 0) return end(); } home(st.f.r > REST ? REST : 0); }
  function end() { if (st.over) return; st.over = true; const sc = st.sc; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: (st.level ? st.level + ' rounds of five flowers · ' : '') + st.homes.filter(Boolean).length + ' flowers this round', score: sc }), 700); }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(40, 170); st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, life: rnd(.4, .8), col }); } }
  g.down = p => { st.p0 = { x: p.x, y: p.y, t: performance.now() }; };
  g.up = p => { const s = st.p0; st.p0 = null; if (!s) return; const q = (p && p.x != null ? p : null) || s.last || s, dx = q.x - s.x, dy = q.y - s.y;
    if (Math.hypot(dx, dy) < 22) return hop(1, 0); if (Math.abs(dx) > Math.abs(dy)) return hop(0, Math.sign(dx)); hop(dy < 0 ? 1 : -1, 0); };
  g.move = p => { if (st.p0) st.p0.last = p; };
  g.flick = () => hop(1, 0);
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); st.t += dt; const W = G.W;
    if (!D().lives) { st.left -= dt; if (st.left <= 0) { st.left = 0; return end(); } }
    st.L.forEach(ln => { if (!ln) return; ln.it.forEach(o => { o.x += ln.sp * dt; const span = W + o.w * 2 + RH() * 4; if (ln.sp > 0 && o.x > W + RH()) o.x -= span; if (ln.sp < 0 && o.x + o.w < -RH()) o.x += span;
      if (o.kind === 'pads' && o.sink >= 0) { o.sink += dt; const ph = o.sink % 7; o.sunk = ph > 5.6 && ph < 6.8; o.dip = ph > 5 ? Math.min(1, (ph - 5) / .6) * (ph < 6.8 ? 1 : 0) : 0; } }); });
    const f = st.f;
    if (f.hop) { f.hop.t += dt / .2; if (f.hop.t >= 1) { f.r = f.hop.r1; f.x = f.hop.x1; f.hop = null; f.sq = 1; land(); } }
    else { if (f.ride) { f.x += f.ride.sp * dt; if (f.x < FR() * .4 || f.x > W - FR() * .4) { if (G.diff === 0) f.x = cl(f.x, FR() * .4, W - FR() * .4); else return splash('Swept away'); } }
      if (G.mode === 'motion') f.x = cl(f.x + cl(MO.tx * 2, -1, 1) * W * .35 * dt, FR(), W - FR());
      if (f.ride) { const o = f.ride.it.find(q => f.x > q.x - FR() && f.x < q.x + q.w + FR()); if (!o || (o.kind === 'pads' && o.sunk)) splash('Splash'); } }
    f.sq = Math.max(0, f.sq - dt * 5);
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }); st.parts = st.parts.filter(p => p.t < p.life);
    st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .9); };
  /* ---------- drawing ---------- */
  function scene() { return off(c => { const W = G.W, H = G.H, rh = RH();
    let gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f7a8c'); gr.addColorStop(1, '#0d4a66'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const bank = (r, col1, col2) => { const y = rowY(r) - rh / 2; const g2 = c.createLinearGradient(0, y, 0, y + rh); g2.addColorStop(0, col1); g2.addColorStop(1, col2); c.fillStyle = g2; c.fillRect(0, y, W, rh);
      c.strokeStyle = 'rgba(30,90,30,.5)'; c.lineWidth = 1.5; for (let x = 6; x < W; x += 9) { const h = 4 + (x * 7) % 6; c.beginPath(); c.moveTo(x, y + rh); c.lineTo(x + 2, y + rh - h); c.stroke(); } };
    bank(0, '#6fcf5a', '#3f9a3a'); bank(REST, '#7bd863', '#4aa244');
    const y9 = rowY(ROWS - 1) - rh / 2; c.fillStyle = '#3f9a3a'; c.fillRect(0, 0, W, y9 + rh); c.fillStyle = '#2f7d2e'; c.fillRect(0, y9 + rh - 5, W, 5);
    for (let i = 0; i < HOMES; i++) { c.fillStyle = '#1f6f8c'; c.beginPath(); c.ellipse(homeX(i), rowY(ROWS - 1) + rh * .08, W / HOMES * .36, rh * .4, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (let r = 1; r < ROWS - 1; r++) { if (r === REST) continue; const y = rowY(r); for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, y + rh * .3); c.quadraticCurveTo(x + 10, y + rh * .22, x + 20, y + rh * .3); c.stroke(); } } }); }
  function frog(c, x, y, s, sq, face) { c.save(); c.translate(x, y); c.scale(1 + sq * .15, 1 - sq * .15); c.rotate(face || 0);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, s * .55, s * .8, s * .25, 0, 0, TAU); c.fill();
    c.fillStyle = '#2fae4a'; [[-1, 1], [1, 1]].forEach(([k]) => { c.beginPath(); c.ellipse(k * s * .62, s * .32, s * .3, s * .18, k * .5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(k * s * .55, -s * .35, s * .22, s * .14, -k * .6, 0, TAU); c.fill(); });
    const bg2 = c.createRadialGradient(-s * .2, -s * .2, 1, 0, 0, s); bg2.addColorStop(0, '#8af27a'); bg2.addColorStop(1, '#2a9a40'); c.fillStyle = bg2; c.beginPath(); c.ellipse(0, 0, s * .6, s * .7, 0, 0, TAU); c.fill();
    [-1, 1].forEach(k => { c.fillStyle = '#fff'; c.beginPath(); c.arc(k * s * .28, -s * .52, s * .2, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(k * s * .28, -s * .56, s * .1, 0, TAU); c.fill(); });
    c.strokeStyle = '#1d6e2c'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -s * .2, s * .22, .3, Math.PI - .3); c.stroke(); c.restore(); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H, rh = RH(); if (!bg || !bg.width) bg = scene(); c.drawImage(bg, 0, 0, W, H);
    for (let i = 0; i < HOMES; i++) { const x = homeX(i), y = rowY(ROWS - 1) + rh * .05; c.fillStyle = '#3fae54'; c.beginPath(); c.arc(x, y, rh * .3, .4, TAU - .1); c.lineTo(x, y); c.fill();
      c.fillStyle = st.homes[i] ? '#ff8ad8' : 'rgba(255,170,220,.55)'; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + G.t * .3; c.beginPath(); c.ellipse(x + Math.cos(a) * rh * .12, y + Math.sin(a) * rh * .12, rh * .1, rh * .05, a, 0, TAU); c.fill(); }
      c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(x, y, rh * .06, 0, TAU); c.fill(); if (st.homes[i]) frog(c, x, y - rh * .05, FR() * .8, 0); }
    st.L.forEach((ln, r) => { if (!ln) return; const y = rowY(r); ln.it.forEach(o => { if (o.kind === 'log') { c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, o.x + 3, y - rh * .26 + 5, o.w, rh * .52, rh * .26); c.fill();
        const lg = c.createLinearGradient(0, y - rh * .26, 0, y + rh * .26); lg.addColorStop(0, '#b07a45'); lg.addColorStop(.5, '#8a5a2b'); lg.addColorStop(1, '#5e3b1a'); c.fillStyle = lg; rr(c, o.x, y - rh * .26, o.w, rh * .52, rh * .26); c.fill();
        c.strokeStyle = 'rgba(60,35,15,.45)'; c.lineWidth = 1.5; for (let k = rh * .5; k < o.w - rh * .3; k += rh * .7) { c.beginPath(); c.moveTo(o.x + k, y - rh * .14); c.lineTo(o.x + k + rh * .3, y - rh * .14); c.moveTo(o.x + k + rh * .2, y + rh * .1); c.lineTo(o.x + k + rh * .5, y + rh * .1); c.stroke(); }
        c.fillStyle = '#d8a86a'; c.beginPath(); c.ellipse(o.x + o.w - rh * .08, y, rh * .1, rh * .24, 0, 0, TAU); c.fill(); }
      else { const pr = o.w / (o.n * 2); for (let k = 0; k < o.n; k++) { const cx = o.x + pr + k * pr * 2, a = 1 - (o.dip || 0) * .85; c.globalAlpha = a; c.fillStyle = '#3cb54a'; c.beginPath(); c.arc(cx, y, pr * .92, .35, TAU - .05); c.lineTo(cx, y); c.fill();
          c.strokeStyle = 'rgba(20,80,30,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx - pr * .6, y - pr * .5); c.moveTo(cx, y); c.lineTo(cx - pr * .7, y + pr * .3); c.stroke(); c.globalAlpha = 1; } } }); });
    const f = st.f; let fx = f.x, fy = rowY(f.r), lift = 0; if (f.hop) { const t = f.hop.t; fx = lerp(f.hop.x0, f.hop.x1, t); fy = lerp(rowY(f.hop.r0), rowY(f.hop.r1), t); lift = Math.sin(t * Math.PI) * rh * .35; }
    frog(c, fx, fy - lift, FR(), f.sq, f.hop ? (f.hop.x1 - f.hop.x0) * .004 + (f.hop.r1 < f.hop.r0 ? Math.PI : 0) : 0);
    st.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 16, w: 900, c: q.col, sh: 1 }));
    scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#7dffb0'], D().lives ? ['FROGS', '●'.repeat(Math.max(0, st.lives)), '#7dffb0'] : ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, hop };
  return g;
})();
