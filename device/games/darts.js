/* ======================= 8. Darts ======================= */
const darts = (() => {
  const SEG = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], RBD = .2255; let s = 1000, cx = 0, cy = 0, bg = null, st = null;
  const g = { recentre: true, id: 'darts', n: 'Darts', hue: '#ff5c5c', ic: 'gdart', line: 'Eight rounds of three darts. Aim steady, throw clean.',
    tag: 'A real board with doubles, trebles and the bull. Your aim drifts the way a real hand does, so pick your moment. Eight rounds of three darts.',
    how: { touch: 'Hold your finger on the screen and slide to aim (the sight sits above your finger). Lift to throw.', motion: 'Point the phone at the board to aim (turn or tilt it, tip it up and down), then flick it forward to throw. Too soft drops the dart low, too hard sends it high.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  g.lay = () => { s = Math.min(G.W * .47, G.H * .3) / RBD; cx = G.W / 2; cy = G.H * .45; bg = null; };
  g.start = () => { st = { round: 1, dart: 0, sc: 0, rsc: 0, stuck: [], fly: null, aim: [0, 0], touchAim: null, ban: mkBanner('Round 1', '#ffd6d6', { z: 30, d: 1 }), over: false, last: '' }; };
  function scoreAt(x, y) { const r = Math.hypot(x, y); if (r < .00635) return [50, 'Bull!']; if (r < .0159) return [25, 'Outer bull']; if (r > .170) return [0, 'Missed the board'];
    const a = (Math.atan2(x, y) * 180 / Math.PI + 360 + 9) % 360, n = SEG[Math.floor(a / 18)]; if (r > .099 && r < .107) return [n * 3, 'Treble ' + n]; if (r > .162) return [n * 2, 'Double ' + n]; return [n, String(n)]; }
  const sway = () => { const k = [.5, 1, 1.6][G.diff]; return [(Math.sin(G.t * 1.7) * .007 + Math.sin(G.t * 3.1 + 1) * .005) * k, (Math.sin(G.t * 1.3 + 2) * .007 + Math.sin(G.t * 2.7) * .004) * k]; };
  function aimPt() { const w = sway(); if (G.mode === 'motion') return [MO.px * .2 + w[0], MO.py * .2 + w[1]]; const a = st.touchAim || [0, -.3]; return [a[0] + w[0], a[1] + w[1]]; }
  function throwAt(x, y) { if (st.fly || st.over || st.wait) return; st.fly = { x, y, t: 0 }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.touchAim = [(p.x - cx) / s, (cy - (p.y - 80)) / s]; };
  g.move = p => { if (G.mode === 'touch' && st.touchAim) st.touchAim = [(p.x - cx) / s, (cy - (p.y - 80)) / s]; };
  g.up = () => { if (G.mode !== 'touch' || !st.touchAim) return; const [x, y] = aimPt(); throwAt(x + rnd(-.004, .004), y + rnd(-.006, .006)); st.touchAim = null; };
  g.flick = pk => { const r = calib('darts_m', pk.m, 500), [x, y] = aimPt(); throwAt(x + rnd(-.004, .004), y + cl((r - 1) * [.07, .12, .17][G.diff], -.15, .15)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    if (st.fly) { st.fly.t += dt; if (st.fly.t >= .22) { const { x, y } = st.fly, [pts, nm] = scoreAt(x, y); st.fly = null; st.stuck.push([x, y]); st.sc += pts; st.rsc += pts; st.dart++; st.last = nm + (pts ? ' · ' + pts : '');
        if (pts) { SFX.thud(.7); SFX.clack(.4); buzz(15); } else SFX.bounce(.4); if (pts >= 50 || nm.startsWith('Treble 20')) { SFX.cheer(.8); st.ban = mkBanner(nm.toUpperCase(), '#ffd166', { d: 1.1, z: 36 }); }
        if (st.dart >= 3) { st.wait = 1.3; if (!st.ban) st.ban = mkBanner(st.rsc === 180 ? 'ONE HUNDRED AND EIGHTY!' : 'Round ' + st.round + ': ' + st.rsc, st.rsc >= 100 ? '#ffd166' : '#fff', { d: 1.2, z: st.rsc === 180 ? 24 : 32 }); } } }
    if (st.wait) { st.wait -= dt; if (st.wait <= 0) { st.wait = 0; if (st.round >= 8) { st.over = true; G.end({ head: st.sc + ' points', sub: 'Eight rounds, twenty-four darts. Average ' + (st.sc / 8).toFixed(1) + ' a round.', score: st.sc }); }
      else { st.round++; st.dart = 0; st.rsc = 0; st.stuck = []; st.ban = mkBanner('Round ' + st.round, '#ffd6d6', { z: 30, d: .9 }); } } } };
  function board() { return off(c => { const gr = c.createRadialGradient(cx, cy, 10, cx, cy, G.H); gr.addColorStop(0, '#2a2f37'); gr.addColorStop(1, '#0b0d10'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = '#101214'; c.beginPath(); c.arc(cx, cy, RBD * s, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(cx, cy, RBD * s + 6, 0, TAU); c.fill();
    const ring = (r0, r1, cols) => { for (let i = 0; i < 20; i++) { const a0 = (i * 18 - 9 - 90) * Math.PI / 180, a1 = a0 + 18 * Math.PI / 180; c.fillStyle = cols[i % 2]; c.beginPath(); c.arc(cx, cy, r1 * s, a0, a1); c.arc(cx, cy, r0 * s, a1, a0, true); c.fill(); } };
    ring(.0159, .099, ['#141414', '#efe3c2']); ring(.099, .107, ['#d8262f', '#1c8f4a']); ring(.107, .162, ['#141414', '#efe3c2']); ring(.162, .170, ['#d8262f', '#1c8f4a']);
    c.fillStyle = '#1c8f4a'; c.beginPath(); c.arc(cx, cy, .0159 * s, 0, TAU); c.fill(); c.fillStyle = '#d8262f'; c.beginPath(); c.arc(cx, cy, .00635 * s, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(200,200,200,.6)'; c.lineWidth = 1; [.0159, .099, .107, .162, .170].forEach(r => { c.beginPath(); c.arc(cx, cy, r * s, 0, TAU); c.stroke(); });
    for (let i = 0; i < 20; i++) { const a = (i * 18 - 9 - 90) * Math.PI / 180; c.beginPath(); c.moveTo(cx + Math.cos(a) * .0159 * s, cy + Math.sin(a) * .0159 * s); c.lineTo(cx + Math.cos(a) * .170 * s, cy + Math.sin(a) * .170 * s); c.stroke();
      const b = (i * 18 - 90) * Math.PI / 180; txt(c, String(SEG[i]), cx + Math.cos(b) * .197 * s, cy + Math.sin(b) * .197 * s, { s: Math.max(10, s * .022), w: 800, c: '#f2f2f2' }); } }); }
  function dart(c, x, y, k) { const sx = cx + x * s, sy = cy - y * s; c.save(); c.translate(sx, sy); c.scale(k, k); c.strokeStyle = '#c9ccd1'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, 14); c.stroke();
    c.strokeStyle = '#2b2f36'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, 14); c.lineTo(20, 28); c.stroke(); c.fillStyle = '#ff5c5c'; c.beginPath(); c.moveTo(20, 28); c.lineTo(34, 30); c.lineTo(24, 40); c.closePath(); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(20, 28); c.lineTo(22, 44); c.lineTo(28, 36); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); st.stuck.forEach(([x, y]) => dart(c, x, y, 1));
    if (st.fly) { const k = st.fly.t / .22, sx = lerp(0, st.fly.x, k), sy = lerp(-.7, st.fly.y, k); dart(c, sx, sy, 2.4 - k * 1.4); }
    else if (!st.wait && !st.over && (G.mode === 'motion' || st.touchAim)) { const [x, y] = aimPt(), sx = cx + x * s, sy = cy - y * s; c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 9, 0, TAU); c.moveTo(sx - 16, sy); c.lineTo(sx - 5, sy); c.moveTo(sx + 5, sy); c.lineTo(sx + 16, sy); c.moveTo(sx, sy - 16); c.lineTo(sx, sy - 5); c.moveTo(sx, sy + 5); c.lineTo(sx, sy + 16); c.stroke(); }
    else if (!st.wait && !st.over) txt(c, 'Touch and slide to aim, lift to throw', G.W / 2, G.H - 44, { s: 13, w: 600, c: 'rgba(255,255,255,.7)' });
    for (let i = 0; i < 3; i++) { c.fillStyle = i < 3 - st.dart ? '#ff5c5c' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(G.W / 2 - 16 + i * 16, 104, 5, 0, TAU); c.fill(); }
    if (st.last) txt(c, st.last, G.W / 2, G.H - 70, { s: 16, w: 800, c: '#fff', sh: 1 });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['ROUND', st.round + ' / 8']); banner(c, st.ban); };
  g.test = { get st() { return st; }, scoreAt, throwAt };
  return g;
})();

