/* ======================= Pong ======================= */
const pong = (() => {
  let st = null, bg = null; const WIN = 7;
  const g = { recentre: true, id: 'pong', n: 'Pong', hue: '#5fffc8', ic: 'gpong', line: 'The first video game: one paddle each, first to seven.',
    tag: 'You at the bottom, the computer at the top. Get the ball past its paddle. Hit the ball with the edge of your paddle to send it at an angle. First to seven wins.',
    how: { touch: 'Slide your finger left and right to move your paddle.', motion: 'Tilt the phone left and right to move your paddle.' },
    best: { fmt: b => 'Biggest win: by ' + b, better: (a, b) => a > b } };
  const D = () => [{ cpu: .45, sp: .55, pw: .3, err: .3 }, { cpu: .7, sp: .7, pw: .24, err: .18 }, { cpu: .95, sp: .85, pw: .2, err: .08 }][G.diff];
  const pw = () => G.W * D().pw * (KM() ? 1.3 : 1), py = () => G.H * .88, cy = () => G.H * .16;
  function serve(dir) { const s = G.H * D().sp, a = rnd(-.45, .45); st.ball = { x: G.W / 2, y: G.H * .52, vx: Math.sin(a) * s, vy: Math.cos(a) * s * dir, wait: .9 }; st.aim = rnd(-1, 1) * D().err; }
  g.lay = () => { bg = null; };
  g.start = () => { st = { me: 0, cpu: 0, px: G.W / 2, cx: G.W / 2, fx: null }; serve(1); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => {};
  g.step = dt => { if (!st) return; stepBanner(st, dt); const hp = pw() / 2;
    const tx = G.mode === 'motion' ? G.W / 2 + MO.px * G.W / 2 : (st.fx == null ? st.px : st.fx); st.px = lerp(st.px, cl(tx, hp, G.W - hp), Math.min(1, dt * 16));
    const b = st.ball; if (st.over) return;
    const want = b.vy < 0 ? b.x + st.aim * hp * 2 : G.W / 2, mx = G.W * 1.4 * D().cpu * dt; st.cx = cl(st.cx + cl(want - st.cx, -mx, mx), hp, G.W - hp);
    if (b.wait > 0) { b.wait -= dt; return; }
    const r = 9, n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4) + 1, h = dt / n;
    const pad = (y, x, dir) => { if (Math.abs(b.y - y) < r + 6 && Math.abs(b.x - x) <= hp + r && Math.sign(b.vy) === -dir) { const k = cl((b.x - x) / hp, -1, 1), s = Math.min(G.H * 1.6, Math.hypot(b.vx, b.vy) * 1.06); b.vx = Math.sin(k) * s; b.vy = Math.cos(k) * s * dir; b.y = y + dir * (r + 6); return true; } return false; };
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h; if (b.x < r || b.x > G.W - r) { b.vx = -b.vx; b.x = cl(b.x, r, G.W - r); SFX.tick(.5); }
      if (pad(py(), st.px, -1)) { SFX.clack(.9); buzz(8); } if (pad(cy(), st.cx, 1)) { SFX.clack(.7); st.aim = rnd(-1, 1) * D().err; } }
    if (b.y < 0 || b.y > G.H) { const pt = b.y < 0; if (pt) { st.me++; SFX.ding(); } else { st.cpu++; SFX.groan(); } buzz(30);
      if (st.me >= WIN || st.cpu >= WIN) { st.over = true; const win = st.me > st.cpu; if (win) SFX.cheer(); setTimeout(() => G.end({ head: (win ? 'You win ' : 'You lose ') + st.me + '–' + st.cpu, sub: win ? 'Nice paddle work.' : 'Hit the ball with the edge of your paddle to beat it.', score: win ? st.me - st.cpu : 0 }), 900); }
      else { st.ban = mkBanner(pt ? 'Point!' : 'Missed', '#5fffc8', { z: 30, d: .9 }); serve(pt ? -1 : 1); } } };
  g.draw = c => { if (!st) return;
    if (!bg || !bg.width) bg = off(c => { c.fillStyle = '#040807'; c.fillRect(0, 0, G.W, G.H); c.strokeStyle = 'rgba(95,255,200,.25)'; c.setLineDash([10, 12]); c.lineWidth = 3; c.beginPath(); c.moveTo(0, G.H * .52); c.lineTo(G.W, G.H * .52); c.stroke(); c.setLineDash([]); });
    c.drawImage(bg, 0, 0, G.W, G.H); txt(c, String(st.cpu), G.W / 2, G.H * .38, { s: 72, w: 800, c: 'rgba(95,255,200,.16)' }); txt(c, String(st.me), G.W / 2, G.H * .66, { s: 72, w: 800, c: 'rgba(95,255,200,.16)' });
    const hp = pw() / 2, b = st.ball; c.shadowColor = '#5fffc8'; c.shadowBlur = 18; c.fillStyle = '#5fffc8'; c.fillRect(st.px - hp, py() - 6, hp * 2, 12); c.fillRect(st.cx - hp, cy() - 6, hp * 2, 12); c.fillRect(b.x - 9, b.y - 9, 18, 18); c.shadowBlur = 0;
    banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

