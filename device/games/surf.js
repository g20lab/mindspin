/* ======================= Surfing ======================= */
const surf = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'surf', n: 'Surfing', hue: '#36a9ff', ic: 'gsurf', line: 'Ride the wave: drop in for speed, carve to the lip for points, outrun the white water.',
    tag: 'Three waves. Dropping down the face gives you speed; climbing back up to the lip and turning scores points. Slow down too much and the breaking white water catches you; go over the lip and you wipe out.',
    how: { touch: 'Drag your finger up to climb the wave, down to drop to the bottom.', motion: 'Tip the phone back towards you to climb up the wave, forward to drop down it. Turn at the top before the lip.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wave: .5, push: .62 }, { wave: .6, push: .58 }, { wave: .7, push: .54 }][G.diff];
  g.lay = () => { bg = null; };
  function wave() { st.s = .35; st.v = .65; st.gap = .7; st.t = 0; st.ride = 0; st.top = false; st.lipT = 0; st.done = 0; }
  g.start = () => { st = { n: 1, sc: 0, x: 0, fy: null, ban: mkBanner('Wave 1 of 3', '#7fd1ff', { z: 30, d: 1.2 }), trail: [] }; wave(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fy = p.y; st.fy0 = p.y; st.s0 = st.s; }; g.move = p => { st.fy = p.y; }; g.up = () => { st.fy = null; };
  function out(msg, col) { st.done = 1.6; SFX[msg === 'Wipeout!' ? 'drop' : 'chime'](); buzz(msg === 'Wipeout!' ? 60 : 20); st.ban = mkBanner(msg, col, { z: 34, sub: 'Ride ' + st.ride.toFixed(1) + ' s', d: 1.5 }); }
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt);
    if (st.done > 0) { st.done -= dt; if (st.done <= 0) { st.n++; if (st.n > 3) { st.over = true; G.end({ head: st.sc + ' points', sub: 'Three waves ridden.', score: st.sc }); } else { wave(); st.ban = mkBanner('Wave ' + st.n + ' of 3', '#7fd1ff', { z: 30, d: 1.2 }); } } return; }
    st.t += dt; st.ride += dt; const ctl = G.mode === 'motion' ? cl(MO.ty * 1.8, -1, 1) : st.fy == null ? 0 : cl((st.fy0 - st.fy) / (G.H * .15), -1, 1);
    const ds = ctl * 1.1 * dt, s0 = st.s; st.s = cl(st.s + ds, 0, 1.05); const sd = (st.s - s0) / dt;
    st.v = cl(st.v + (-sd * .9 + (D().push - st.v) * .35) * dt, .15, 1.4); st.gap += (st.v - D().wave) * dt; st.x += st.v * dt;
    if (st.s > .7) st.top = true; if (st.top && sd < -.15) { st.top = false; const pts = Math.round(40 + st.v * 60); st.sc += pts; st.ban = mkBanner(st.s > .85 ? 'Off the lip!' : 'Top turn', '#7fd1ff', { z: 28, sub: '+' + pts, d: .9 }); SFX.whoosh(); buzz(10); }
    if (st.s >= 1) { st.lipT += dt; if (st.lipT > .25) return out('Wipeout!', '#ff9a9a'); } else st.lipT = 0;
    if (st.gap < 0) return out('Wipeout!', '#ff9a9a');
    if (st.ride > 30) { st.sc += 100; return out('Kicked out clean!', '#7dffb0'); }
    st.rd = (st.rd || 0) + dt * 10 * st.v; if (st.rd >= 1) { st.sc += Math.floor(st.rd); st.rd %= 1; } st.trail.push([st.x, st.s]); if (st.trail.length > 40) st.trail.shift(); };
  const faceY = s => G.H * (.78 - s * .42);
  function sea() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#2f78b8'); gr.addColorStop(.3, '#a9dcff'); gr.addColorStop(.31, '#2a8cc9'); gr.addColorStop(1, '#0a3e66'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(G.W * .8, G.H * .12, 26, 0, TAU); c.fill(); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = sea(); c.drawImage(bg, 0, 0, G.W, G.H); const W = G.W, H = G.H, sx = W * .62;
    /* the wave: a tall face rising from the right, curling over at the top */
    const lipY = faceY(1), botY = faceY(0); let gr = c.createLinearGradient(0, lipY, 0, botY + 40); gr.addColorStop(0, '#5fd0e8'); gr.addColorStop(.5, '#1d86b8'); gr.addColorStop(1, '#0c4f7d'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, lipY - 10); for (let x = 0; x <= W; x += 10) c.lineTo(x, lipY - 10 + Math.sin(x * .03 + st.t * 3) * 4 + (x / W) * 18); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const y = lipY + (botY - lipY) * k / 6 + 20; c.beginPath(); for (let x = 0; x <= W; x += 14) c.lineTo(x, y + Math.sin((x + st.x * 300) * .02 + k) * 3); c.stroke(); }
    c.fillStyle = '#e9fbff'; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, lipY - 14 + Math.sin(x * .05 + st.t * 5) * 3); c.lineTo(W, lipY - 4); c.lineTo(0, lipY - 4); c.fill();
    /* the white water chasing from the left */
    const fx = sx - st.gap * W * .5; gr = c.createLinearGradient(fx - 80, 0, fx + 30, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, lipY - 40, Math.max(0, fx + 30), H);
    for (let i = 0; i < 18; i++) { const yy = lipY + (i / 18) * (H - lipY), xx = fx - 10 + Math.sin(st.t * 7 + i) * 12; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(xx, yy, 14 + (i % 3) * 5, 0, TAU); c.fill(); }
    /* spray trail and the surfer */
    c.fillStyle = 'rgba(255,255,255,.55)'; st.trail.forEach(([x, s], i) => { const px = sx - (st.x - x) * W * .5; c.beginPath(); c.arc(px, faceY(s) + 6, 2 + i / 14, 0, TAU); c.fill(); });
    const y = faceY(st.s), ang = cl(-(st.trail.length > 2 ? (st.s - st.trail[st.trail.length - 3][1]) * 8 : 0), -.6, .6);
    c.save(); c.translate(sx, y); c.rotate(ang); c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(0, 4, 34, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#e84a4a'; c.fillRect(-28, 3, 56, 2);
    c.strokeStyle = '#2b2b30'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-4, -18); c.moveTo(10, 0); c.lineTo(4, -18); c.stroke();
    c.fillStyle = '#1c2a44'; rr(c, -8, -38, 16, 22, 6); c.fill(); c.strokeStyle = '#1c2a44'; c.lineWidth = 5; c.beginPath(); c.moveTo(-7, -32); c.lineTo(-22, -24); c.moveTo(7, -32); c.lineTo(22, -30); c.stroke();
    c.fillStyle = '#c98c5e'; c.beginPath(); c.arc(0, -45, 7, 0, TAU); c.fill(); c.restore();
    scoreHud(c, ['SCORE', st.sc, '#7fd1ff'], ['WAVE', Math.min(3, st.n) + ' / 3']);
    const bw = Math.min(W * .5, 220), bx = (W - bw) / 2; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, bx, 110, bw, 10, 5); c.fill(); c.fillStyle = st.gap < .25 ? '#ff5c5c' : '#7dffb0'; rr(c, bx, 110, bw * cl(st.gap / 1.2, 0, 1), 10, 5); c.fill();
    txt(c, 'Ahead of the white water', W / 2, 132, { s: 11, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

