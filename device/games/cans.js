   stack and pitch it forward: hit the bottom row and the whole stack comes down. ===== */
const cans = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Z0 = -1, Y0 = 1.3, SZ = 4, SY = .92, CW = .12, CH = .17, BR = .05;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cx + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toPlane = (sx, sy) => { const d = SZ - Z0; return [(sx - cx) * d / f, Y0 + (hor - sy) * d / f]; };
  const g = { recentre: true, id: 'cans', n: 'Knock ’Em Down', hue: '#ff8f4a', ic: 'gcans', line: 'Three can pyramids, nine balls. Pitch it and bring them down.',
    tag: 'Three pyramids of six cans on the shelf: left, centre and right. Nine balls. Every can off the shelf scores, and clearing a whole stack with one ball is a big bonus.',
    how: { touch: 'Put your finger down to aim (the sight sits above it), then swipe up to throw: a faster swipe throws harder and higher.', motion: 'Point the phone at a stack to aim (turn or tilt it, tip it up and down), then pitch it forward. A soft throw drops low, a hard one flies high. Aim for the bottom row.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ err: .06, jit: .02, spread: .75 }, { err: .11, jit: .035, spread: .55 }, { err: .17, jit: .05, spread: .4 }][G.diff];
  g.lay = () => { f = Math.min(G.W * 2.05, G.H * 1.1); hor = G.H * .4; cx = G.W / 2; bg = null; };
  function stack() { st.cans = []; [-.78, 0, .78].forEach((sx, si) => { [[-1, 0], [0, 0], [1, 0], [-.5, 1], [.5, 1], [0, 2]].forEach(([u, row], k) => st.cans.push({ si, row, x: sx + u * (CW + .01), y: SY + row * CH, z: SZ, alive: true, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, k, hue: [8, 200, 48][si] })); }); }
  g.start = () => { st = { balls: 9, sc: 0, ban: null, fly: null, aim: null, over: false, parts: [], cleared: [false, false, false] }; stack(); };
  const sight = () => { if (G.mode === 'motion') { const [x, y] = [MO.px * 1.25, 1.12 + MO.py * .5]; return P3(x, y, SZ); } return st.aim; };
  function throwAt(tx, ty, r) { if (st.fly || st.over || st.balls <= 0) return; const d = D(); st.balls--; ty += cl((r - 1) * d.err * 2.2, -.35, .35) + rnd(-d.jit, d.jit); tx += rnd(-d.jit, d.jit);
    st.fly = { x0: .3, y0: 1.05, z0: .2, tx, ty, t: 0, T: .5, pw: cl(r, .5, 1.6) }; SFX.whoosh(); buzz(10); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 80]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 80]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st.aim) return; const [x, y] = toPlane(st.aim[0], st.aim[1]); st.aim = null; if (sw.dy > -30) return; throwAt(x, y, calib('cans_t', -sw.vy / G.H, 2.2)); };
  g.flick = pk => { const [sx, sy] = sight(), [x, y] = toPlane(sx, sy); throwAt(x, y, calib('cans_m', pk.m, 480)); };
  function knock(c, vx, vy, vz) { if (!c.alive) return; c.alive = false; c.vx = vx; c.vy = vy; c.vz = vz; c.vr = rnd(-12, 12); st.sc += 10; SFX.clack(.7); }
  function hit(b) { const d = D(); let any = false;
    st.cans.forEach(c => { if (!c.alive) return; const dx = b.x - c.x, dy = b.y - (c.y + CH / 2); if (Math.abs(dx) < CW / 2 + BR && Math.abs(dy) < CH / 2 + BR) { knock(c, -dx * 6 + rnd(-.5, .5), rnd(.5, 2), rnd(2, 4) * b.pw); any = true; } });
    if (any) { /* the hit spreads through the stack, harder throws knock more */
      for (let pass = 0; pass < 3; pass++) st.cans.forEach(c => { if (!c.alive) return; const near = st.cans.some(o => !o.alive && o.si === c.si && o.vz > 0 && Math.hypot(o.x - c.x, o.y - c.y) < CW * 1.25); if (near && Math.random() < d.spread * b.pw) knock(c, rnd(-1.5, 1.5), rnd(0, 1.5), rnd(1, 3)); });
      SFX.thud(.8); buzz(25); }
    else { SFX.thud(.3); }
    return any; }
  function support() { /* a can with nothing under it falls */ st.cans.forEach(c => { if (!c.alive || c.row === 0) return; const below = st.cans.filter(o => o.si === c.si && o.row === c.row - 1 && Math.abs(o.x - c.x) < CW * .7); if (below.some(o => !o.alive)) knock(c, rnd(-1, 1), 0, rnd(.3, 1)); }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    st.cans.forEach(c => { if (c.alive) return; c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.rot += c.vr * dt; if (c.y < 0) { c.y = 0; c.vy = Math.abs(c.vy) * .3; c.vx *= .6; c.vz *= .5; c.vr *= .5; } });
    if (st.fly) { const b = st.fly; b.t += dt; const k = Math.min(1, b.t / b.T); b.x = lerp(b.x0, b.tx, k); b.z = lerp(b.z0, SZ, k); b.y = lerp(b.y0, b.ty, k) + Math.sin(k * Math.PI) * .35;
      if (k >= 1) { const before = st.cans.filter(c => c.alive).length, cl0 = [0, 1, 2].map(i => st.cans.some(c => c.si === i && c.alive)); hit(b); for (let i = 0; i < 3; i++) support(); st.fly = null; st.last = { x: b.x, y: b.y, t: .3 };
        const n = before - st.cans.filter(c => c.alive).length; [0, 1, 2].forEach(i => { if (cl0[i] && !st.cans.some(c => c.si === i && c.alive)) { const one = n >= 6; st.sc += one ? 100 : 30; st.ban = mkBanner(one ? 'One-ball knockdown! +100' : 'Stack cleared +30', '#ffd166', { z: one ? 22 : 26, d: 1.4, y: G.H * .2 }); SFX.cheer(one ? 1 : .6); } });
        if (!st.ban && n) st.ban = mkBanner(n + (n === 1 ? ' can' : ' cans'), '#fff', { z: 28, d: .8, y: G.H * .22 }); else if (!n) st.ban = mkBanner(b.y < SY ? 'Too low' : b.y > SY + CH * 3.4 ? 'Over the top' : 'Missed', '#ff9a9a', { z: 24, d: .8, y: G.H * .22 });
        if (st.cans.every(c => !c.alive)) { st.balls += 3; setTimeout(() => { stack(); st.ban = mkBanner('All down! New stacks, +3 balls', '#7dffb0', { z: 22, d: 1.6, y: G.H * .22 }); }, 900); }
        if (st.balls <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.cans.filter(c => !c.alive).length + ' cans down. ' + (st.sc >= 250 ? 'Win the big bear!' : 'Aim for the bottom row.'), score: st.sc }), 1300); } } }
    if (st.last) { st.last.t -= dt; if (st.last.t <= 0) st.last = null; } };
  function booth() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#24102e'); gr.addColorStop(1, '#0d0612'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = P3(-1.6, 2.4, SZ + .3), [x1, y1] = P3(1.6, 0, SZ + .3); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#c8283c' : '#f4ead6'; c.fillRect(x0 + (x1 - x0) * i / 10, y0, (x1 - x0) / 10 + 1, y1 - y0); }   /* striped back curtain */
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const [sx0, sy0] = P3(-1.4, SY, SZ - .2), [sx1, sy1] = P3(1.4, SY - .06, SZ + .2); gr = c.createLinearGradient(0, sy0, 0, sy1); gr.addColorStop(0, '#c48a52'); gr.addColorStop(1, '#7a4f2a'); c.fillStyle = gr; c.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0 + 6);   /* the shelf */
    c.fillStyle = '#3d2614'; const [a0, ay0] = P3(-1.4, SY - .06, SZ), [a1, ay1] = P3(1.4, 0, SZ); c.fillRect(a0, ay0, a1 - a0, ay1 - ay0);
    gr = c.createLinearGradient(0, ay1, 0, G.H); gr.addColorStop(0, '#2b1a10'); gr.addColorStop(1, '#5a3a22'); c.fillStyle = gr; c.fillRect(0, ay1, G.W, G.H - ay1);
    c.fillStyle = '#f7d46a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(G.W * (i + .5) / 9, 104, 5, 0, TAU); c.fill(); }   /* bulbs */ }); }
  function can(c2, cn) { const [x, y, k] = P3(cn.x, cn.y + CH / 2, cn.z), w = CW * k, h = CH * k; c2.save(); c2.translate(x, y); c2.rotate(cn.rot);
    const gr = c2.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, `hsl(${cn.hue},70%,32%)`); gr.addColorStop(.35, `hsl(${cn.hue},80%,62%)`); gr.addColorStop(1, `hsl(${cn.hue},70%,28%)`); c2.fillStyle = gr; c2.fillRect(-w / 2, -h / 2, w, h);
    c2.fillStyle = '#d8dde2'; c2.fillRect(-w / 2, -h / 2, w, h * .1); c2.fillRect(-w / 2, h / 2 - h * .1, w, h * .1); c2.fillStyle = 'rgba(255,255,255,.85)'; c2.fillRect(-w * .3, -h * .15, w * .6, h * .22); c2.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = booth(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.cans.slice().sort((a, b) => b.z - a.z).forEach(cn => can(c, cn));
    if (st.fly) { const b = st.fly, [x, y, k] = P3(b.x, b.y, b.z), r = Math.max(3, BR * k); c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#c33'; c.lineWidth = Math.max(1, r * .15); c.beginPath(); c.arc(x - r * .5, y, r * .8, -1, 1); c.stroke(); }
    const s2 = !st.fly && !st.over ? sight() : null; if (s2) { const [sx, sy] = s2; c.strokeStyle = '#7dffb0'; c.lineWidth = 2.5; c.beginPath(); c.arc(sx, sy, 14, 0, TAU); c.moveTo(sx - 22, sy); c.lineTo(sx - 6, sy); c.moveTo(sx + 6, sy); c.lineTo(sx + 22, sy); c.moveTo(sx, sy - 22); c.lineTo(sx, sy - 6); c.moveTo(sx, sy + 6); c.lineTo(sx, sy + 22); c.stroke(); }
    for (let i = 0; i < Math.min(st.balls, 12); i++) { c.fillStyle = '#f4f1e8'; c.beginPath(); c.arc(24 + i * 18, G.H - 30, 6.5, 0, TAU); c.fill(); }
    if (!st.fly && !st.over) txt(c, G.mode === 'motion' ? 'Point at a stack, then pitch the phone forward' : 'Finger down to aim, swipe up to throw', G.W / 2, G.H - 56, { s: KM() ? 16 : 13, w: 700, c: 'rgba(255,255,255,.85)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['BALLS', st.balls]); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt, P3 };
  return g;
})();

/* ======================= 15. Ring Toss =======================
   Bottles on a table, ten rings. Point the phone where you want the ring to land (left and right, tip it up to go further
