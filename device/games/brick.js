/* ======================= Breakout ======================= */
const brick = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'brick', n: 'Breakout', hue: '#7c8cff', ic: 'gbrick', line: 'Bounce the ball, break the wall. The arcade classic, steered by tilting.',
    tag: 'Keep the ball in play with your paddle and break every brick. Clear the wall and a faster one appears. Where the ball hits your paddle sets its angle.',
    how: { touch: 'Slide your finger left and right to move the paddle. Tap to launch the ball.', motion: 'Tilt the phone left and right to move the paddle. Flick the phone or tap to launch the ball.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ pw: .3, sp: .55, lives: 5 }, { pw: .22, sp: .7, lives: 3 }, { pw: .16, sp: .85, lives: 3 }][G.diff];
  const COLS = ['#ff5c6c', '#ff9a4d', '#ffd24d', '#6fdc7a', '#4dc4ff', '#9a7cff'];
  function wall() { const C = 8, R = 6, top = G.H * .17, m = 12, bw = (G.W - 2 * m) / C, bh = Math.min(24, G.H * .028); st.bricks = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) st.bricks.push({ x: m + c * bw + 2, y: top + r * (bh + 4), w: bw - 4, h: bh, col: COLS[r], pts: (R - r) * 10, hp: st.lv > 2 && r === 0 ? 2 : 1 }); }
  function serve() { st.ball = { x: st.px, y: st.py - 14, vx: 0, vy: 0, stuck: true }; st.wait = 0; }
  const pw = () => G.W * D().pw * (KM() ? 1.3 : 1);
  function launch() { const b = st && st.ball; if (!b || !b.stuck || st.over) return; const s = G.H * D().sp * (1 + (st.lv - 1) * .08), a = rnd(-.5, .5); b.stuck = false; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; SFX.beep(660); }
  g.lay = () => { bg = null; if (st) { st.py = G.H * .86; if (st.bricks) wall(); } };
  g.start = () => { st = { sc: 0, lv: 1, lives: D().lives, px: G.W / 2, py: G.H * .86, fx: null, ban: mkBanner('Break the wall', '#9aa8ff', { z: 30, d: 1.2 }) }; wall(); serve(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; st.tap = p; }; g.move = p => { st.fx = p.x; }; g.up = p => { if (st.tap && Math.abs(p.x - st.tap.x) < 14) launch(); st.tap = null; };
  g.flick = () => launch();
  g.step = dt => { if (!st) return; stepBanner(st, dt); const hp = pw() / 2;
    const tx = G.mode === 'motion' ? G.W / 2 + MO.px * G.W / 2 : (st.fx == null ? st.px : st.fx); st.px = lerp(st.px, cl(tx, hp, G.W - hp), Math.min(1, dt * 16));
    const b = st.ball; if (st.over) return;
    if (b.stuck) { b.x = st.px; b.y = st.py - 14; st.wait += dt; if (st.wait > 3) launch(); return; }
    const r = 8, n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4) + 1, h = dt / n;
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); SFX.tick(.5); } if (b.x > G.W - r) { b.x = G.W - r; b.vx = -Math.abs(b.vx); SFX.tick(.5); } if (b.y < G.H * .12 + r) { b.y = G.H * .12 + r; b.vy = Math.abs(b.vy); SFX.tick(.5); }
      if (b.vy > 0 && b.y + r >= st.py - 6 && b.y + r <= st.py + 12 && Math.abs(b.x - st.px) <= hp + r) { const k = cl((b.x - st.px) / hp, -1, 1), s = Math.hypot(b.vx, b.vy) * 1.01, a = k * 1.05; b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = st.py - 6 - r; SFX.clack(.8); buzz(8); }
      for (const k of st.bricks) { if (k.dead || b.x + r < k.x || b.x - r > k.x + k.w || b.y + r < k.y || b.y - r > k.y + k.h) continue;
        const ox = Math.min(b.x + r - k.x, k.x + k.w - (b.x - r)), oy = Math.min(b.y + r - k.y, k.y + k.h - (b.y - r)); if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
        if (--k.hp <= 0) { k.dead = true; k.t = 0; st.sc += k.pts; SFX.pop(); } else SFX.clack(1); buzz(10); break; } }
    if (b.y > G.H + 20) { st.lives--; SFX.drop(); buzz(40);
      if (st.lives <= 0) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: 'You reached wall ' + st.lv + '.', score: st.sc }), 900); } else { st.ban = mkBanner(st.lives + (st.lives === 1 ? ' ball' : ' balls') + ' left', '#ff9a9a', { z: 30, d: 1 }); serve(); } }
    st.bricks.forEach(k => { if (k.dead) k.t += dt; });
    if (st.bricks.every(k => k.dead)) { st.lv++; st.sc += 100; SFX.chime(); st.ban = mkBanner('Wall ' + st.lv, '#9aa8ff', { z: 32, sub: '+100 · faster ball', d: 1.4 }); wall(); serve(); } };
  function back() { return off(c => { const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#14163a'); gr.addColorStop(1, '#06070f'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.strokeStyle = 'rgba(120,140,255,.07)'; c.lineWidth = 1; for (let x = 0; x < G.W; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, G.H); c.stroke(); } for (let y = 0; y < G.H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(G.W, y); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, G.H * .12 - 2, G.W, 2); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = back(); c.drawImage(bg, 0, 0, G.W, G.H);
    for (const k of st.bricks) { if (k.dead) { if (k.t < .25) { c.globalAlpha = 1 - k.t / .25; c.fillStyle = k.col; c.fillRect(k.x - k.t * 20, k.y - k.t * 10, k.w + k.t * 40, k.h + k.t * 20); c.globalAlpha = 1; } continue; }
      const gr = c.createLinearGradient(0, k.y, 0, k.y + k.h); gr.addColorStop(0, '#fff'); gr.addColorStop(.15, k.col); gr.addColorStop(1, k.hp > 1 ? '#3a3a44' : k.col); c.fillStyle = gr; rr(c, k.x, k.y, k.w, k.h, 4); c.fill(); }
    const hp = pw() / 2; c.shadowColor = '#9aa8ff'; c.shadowBlur = 16; c.fillStyle = '#e8ecff'; rr(c, st.px - hp, st.py - 6, hp * 2, 12, 6); c.fill();
    const b = st.ball; c.shadowColor = '#fff'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 8, 0, TAU); c.fill(); c.shadowBlur = 0;
    if (b.stuck && !st.over) txt(c, G.mode === 'motion' ? 'Flick or tap to launch' : 'Tap to launch', G.W / 2, st.py + 40, { s: 15, c: 'rgba(255,255,255,.75)' });
    scoreHud(c, ['SCORE', st.sc, '#9aa8ff'], ['BALLS', st.lives]); banner(c, st.ban); };
  g.test = { get st() { return st; }, launch };
  return g;
})();

