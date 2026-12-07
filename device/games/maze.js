/* ======================= 6. Marble Maze ======================= */
const maze = (() => {
  let st = null, bg = null, cs = 30, ox = 0, oy = 0;
  const g = { id: 'maze', n: 'Marble Maze', hue: '#ffd166', ic: 'gmaze', line: 'Roll a marble through ever-bigger mazes. Mind the holes.',
    tag: 'Steer the marble to the glowing goal. Each maze is bigger than the last, every clear adds time, and a hole costs you seconds.',
    how: { touch: 'Press anywhere and drag to tip the board in that direction; let go to level it.', motion: 'Tilt the phone to roll the marble. Hold the phone how you like before you start; that’s level. Tap the control chip at the top to re-level.' },
    best: { fmt: b => 'Most mazes cleared: ' + b, better: (a, b) => a > b } };
  function gen(C, R) { const w = new Uint8Array(C * R).fill(15), seen = new Uint8Array(C * R), stk = [0]; seen[0] = 1; const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (stk.length) { const i = stk[stk.length - 1], x = i % C, y = i / C | 0, opts = D.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < C && ny < R && !seen[ny * C + nx]; });
      if (!opts.length) { stk.pop(); continue; } const [dx, dy, b1, b2] = opts[(Math.random() * opts.length) | 0], j = (y + dy) * C + x + dx; w[i] &= ~b1; w[j] &= ~b2; seen[j] = 1; stk.push(j); }
    for (let k = 0; k < Math.floor(C * R * .06); k++) { const i = (Math.random() * C * R) | 0, x = i % C, y = i / C | 0; if (x < C - 1 && (w[i] & 2)) { w[i] &= ~2; w[i + 1] &= ~8; } }   // a few loops so there's more than one way round
    return w; }
  function build(lv) { const C = Math.min(12, 4 + lv), R = Math.min(19, Math.round(C * 1.55)), w = gen(C, R);
    const prev = new Int32Array(C * R).fill(-1), q = [0], seen = new Uint8Array(C * R); seen[0] = 1;
    while (q.length) { const i = q.shift(), x = i % C, y = i / C | 0; [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].forEach(([dx, dy, b]) => { if (w[i] & b) return; const j = (y + dy) * C + x + dx; if (!seen[j]) { seen[j] = 1; prev[j] = i; q.push(j); } }); }
    const path = new Set(); for (let i = C * R - 1; i >= 0; i = prev[i]) { path.add(i); if (i === 0) break; }
    const cand = []; for (let i = 1; i < C * R - 1; i++) if (!path.has(i)) cand.push(i); cand.sort(() => Math.random() - .5);
    const holes = cand.slice(0, Math.min(cand.length, Math.round((C * R * .1 + lv) * [.4, 1, 1.6][G.diff]))).map(i => ({ c: i % C, r: i / C | 0, ox: rnd(-.12, .12), oy: rnd(-.12, .12) }));
    if (lv >= [99, 3, 1][G.diff]) [...path].filter(i => i && i !== C * R - 1 && Math.random() < .08).forEach(i => { const x = i % C, y = i / C | 0, o = [[.36, 0], [-.36, 0], [0, .36], [0, -.36]].filter(([a, b2]) => (a > 0 && (w[i] & 2)) || (a < 0 && (w[i] & 8)) || (b2 > 0 && (w[i] & 4)) || (b2 < 0 && (w[i] & 1))); if (o.length) { const [a, b2] = o[0]; holes.push({ c: x, r: y, ox: a * .9, oy: b2 * .9, small: true }); } });
    return { C, R, w, holes }; }
  g.lay = () => { if (st) place(); };
  function place() { const m = st.m, top = 100, av = G.H - top - 20; cs = Math.floor(Math.min((G.W - 20) / m.C, av / m.R)); ox = (G.W - cs * m.C) / 2; oy = top + (av - cs * m.R) / 2; bg = null;
    const t = Math.max(3, cs * .14), rects = []; for (let y = 0; y < m.R; y++) for (let x = 0; x < m.C; x++) { const i = y * m.C + x, X = ox + x * cs, Y = oy + y * cs;
      if (m.w[i] & 1) rects.push([X - t / 2, Y - t / 2, cs + t, t]); if (m.w[i] & 8) rects.push([X - t / 2, Y - t / 2, t, cs + t]); if (x === m.C - 1 && (m.w[i] & 2)) rects.push([X + cs - t / 2, Y - t / 2, t, cs + t]); if (y === m.R - 1 && (m.w[i] & 4)) rects.push([X - t / 2, Y + cs - t / 2, cs + t, t]); }
    st.rects = rects; st.r = cs * .27; st.hr = cs * .31; if (!st.mb) reset(); }
  function reset() { st.mb = { x: ox + cs / 2, y: oy + cs / 2, vx: 0, vy: 0, z: 1 }; }
  function level(lv) { st.lv = lv; st.m = build(lv); st.mb = null; place(); st.lvT = 0; }
  g.start = () => { st = { left: [90, 60, 45][G.diff], cleared: 0, falls: 0, ban: mkBanner('Maze 1', '#ffd166', { z: 32, d: 1 }), joy: null, fallT: 0, lastClk: 0 }; level(1); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.joy = { a: p, b: p }; }; g.move = p => { if (st.joy) st.joy.b = p; }; g.up = () => { st.joy = null; };
  const tilt = () => { if (G.mode === 'motion') return [MO.tx, MO.ty]; if (!st.joy) return [0, 0]; let dx = (st.joy.b.x - st.joy.a.x) / 70, dy = (st.joy.b.y - st.joy.a.y) / 70; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } return [dx, dy]; };
  g.step = dt => {
    if (!st || !st.m) return; stepBanner(st, dt); const m = st.mb;
    if (!st.over) { st.left -= dt; st.lvT += dt; if (st.left <= 0) { st.left = 0; st.over = true; SFX.buzzer(); setTimeout(() => G.end({ head: st.cleared + ' maze' + (st.cleared === 1 ? '' : 's') + ' cleared', sub: st.falls ? st.falls + ' marble' + (st.falls === 1 ? '' : 's') + ' lost down holes' : 'Not a single marble lost.', score: st.cleared }), 900); } }
    if (st.over) return;
    if (st.fallT > 0) { st.fallT -= dt; m.z = Math.max(0, st.fallT / .45); if (st.fallT <= 0) { reset(); } return; }
    const [tx, ty] = tilt(), A = cs * 34; m.vx += tx * A * dt; m.vy += ty * A * dt; const fr = Math.exp(-.9 * dt); m.vx *= fr; m.vy *= fr;
    for (const hl of st.m.holes) { const hx = ox + (hl.c + .5 + hl.ox) * cs, hy = oy + (hl.r + .5 + hl.oy) * cs, d = Math.hypot(m.x - hx, m.y - hy), hr = st.hr * (hl.small ? .8 : 1);
      if (d < hr) { const k = (1 - d / hr) * cs * 30 * dt; m.vx += (hx - m.x) / (d || 1) * k; m.vy += (hy - m.y) / (d || 1) * k; if (d < hr * .55) { st.fallT = .45; st.falls++; st.left = Math.max(0, st.left - 3); SFX.drop(); buzz(40); st.ban = mkBanner('−3 s', '#ff9a9a', { z: 30, d: .9 }); return; } } }
    const sp = Math.hypot(m.vx, m.vy), mx = cs * 16; if (sp > mx) { m.vx *= mx / sp; m.vy *= mx / sp; }
    const n = Math.max(1, Math.ceil(sp * dt / (st.r * .35))), h = dt / n, r = st.r;
    for (let i = 0; i < n; i++) { m.x += m.vx * h; m.y += m.vy * h;
      for (const [x, y, w, hh] of st.rects) { const qx = cl(m.x, x, x + w), qy = cl(m.y, y, y + hh), dx = m.x - qx, dy = m.y - qy, d = Math.hypot(dx, dy); if (d >= r || d === 0) continue;
        const nx = dx / d, ny = dy / d; m.x = qx + nx * r; m.y = qy + ny * r; const vn = m.vx * nx + m.vy * ny; if (vn < 0) { m.vx -= 1.4 * vn * nx; m.vy -= 1.4 * vn * ny; if (-vn > cs * 2.5 && G.t - st.lastClk > .05) { st.lastClk = G.t; SFX.tick(Math.min(1, -vn / (cs * 12))); } } } }
    const gx = ox + (st.m.C - .5) * cs, gy = oy + (st.m.R - .5) * cs;
    if (Math.hypot(m.x - gx, m.y - gy) < cs * .32) { st.cleared++; const bonus = 12 + st.lv * 4; st.left += bonus; SFX.chime(); buzz(30); st.ban = mkBanner('Maze ' + (st.lv + 1), '#ffd166', { z: 32, sub: '+' + bonus + ' s · cleared in ' + st.lvT.toFixed(1) + ' s', d: 1.4 }); level(st.lv + 1); }
  };
  function board() { return off(c => { const m = st.m; c.fillStyle = '#120d08'; c.fillRect(0, 0, G.W, G.H);
    const W = m.C * cs, H = m.R * cs; let gr = c.createLinearGradient(ox, oy, ox + W, oy + H); gr.addColorStop(0, '#c99a5e'); gr.addColorStop(1, '#9c6c37'); c.fillStyle = gr; rr(c, ox - 8, oy - 8, W + 16, H + 16, 12); c.fill();
    c.strokeStyle = 'rgba(80,45,15,.18)'; c.lineWidth = 1; for (let y = oy; y < oy + H; y += 5) { c.beginPath(); c.moveTo(ox, y + Math.sin(y * .05) * 2); c.lineTo(ox + W, y + Math.sin(y * .05 + 2) * 2); c.stroke(); }
    m.holes.forEach(hl => { const hx = ox + (hl.c + .5 + hl.ox) * cs, hy = oy + (hl.r + .5 + hl.oy) * cs, hr = st.hr * (hl.small ? .8 : 1); const g2 = c.createRadialGradient(hx, hy - hr * .2, hr * .1, hx, hy, hr); g2.addColorStop(0, '#000'); g2.addColorStop(.8, '#1a0f05'); g2.addColorStop(1, '#5a3a18'); c.fillStyle = g2; c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(0,0,0,.28)'; st.rects.forEach(([x, y, w, h]) => c.fillRect(x + 2, y + 3, w, h));
    st.rects.forEach(([x, y, w, h]) => { const g3 = c.createLinearGradient(x, y, x + w, y + h); g3.addColorStop(0, '#f1d6a8'); g3.addColorStop(1, '#c9a06a'); c.fillStyle = g3; c.fillRect(x, y, w, h); });
    const sx = ox + cs / 2, sy = oy + cs / 2; c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, cs * .3, 0, TAU); c.stroke(); }); }
  g.draw = c => { if (!st || !st.m) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); const m = st.mb, gx = ox + (st.m.C - .5) * cs, gy = oy + (st.m.R - .5) * cs, pu = .5 + .5 * Math.sin(G.t * 5);
    const g1 = c.createRadialGradient(gx, gy, 2, gx, gy, cs * .55); g1.addColorStop(0, `rgba(120,255,170,${.75 + pu * .2})`); g1.addColorStop(1, 'rgba(120,255,170,0)'); c.fillStyle = g1; c.beginPath(); c.arc(gx, gy, cs * .55, 0, TAU); c.fill();
    c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, cs * (.26 + pu * .05), 0, TAU); c.stroke();
    const [tx, ty] = tilt(), r = st.r * m.z; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(m.x + 3 - tx * 3, m.y + 4 - ty * 3, r, r * .9, 0, 0, TAU); c.fill();
    const g2 = c.createRadialGradient(m.x - r * .35, m.y - r * .4, r * .05, m.x, m.y, r); g2.addColorStop(0, '#ffffff'); g2.addColorStop(.3, '#d7dde5'); g2.addColorStop(.85, '#6d7783'); g2.addColorStop(1, '#3b434d'); c.fillStyle = g2; c.beginPath(); c.arc(m.x, m.y, Math.max(.5, r), 0, TAU); c.fill();
    if (st.joy && G.mode === 'touch') { const a = st.joy.a; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 70, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(a.x + tx * 70, a.y + ty * 70, 14, 0, TAU); c.fill(); }
    scoreHud(c, ['CLEARED', st.cleared, '#ffd166'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, level };
  return g;
})();


