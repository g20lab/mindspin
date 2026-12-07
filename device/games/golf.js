/* ======================= 11. Mini Golf ======================= */
const golf = (() => {
  const R = .022; let CUP = .036, s = 300, ox = 0, oy = 0, st = null, bg = null;
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], dia = (x, y, r) => [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
  const HOLES = [
    { par: 2, out: rect(.3, .1, .7, 1.5), obs: [], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 3, out: [[.1, .15], [.9, .15], [.9, .5], [.4, .5], [.4, 1.5], [.1, 1.5]], obs: [], tee: [.25, 1.35], cup: [.75, .32] },
    { par: 2, out: rect(.2, .1, .8, 1.5), obs: [rect(.36, .72, .64, .86)], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 3, out: rect(.15, .1, .85, 1.5), obs: [rect(.15, .95, .6, 1.03), rect(.4, .5, .85, .58)], tee: [.3, 1.36], cup: [.72, .27] },
    { par: 2, out: rect(.15, .1, .85, 1.5), obs: [dia(.35, .85, .07), dia(.65, .85, .07), dia(.5, .58, .07)], tee: [.5, 1.35], cup: [.5, .25] },
    { par: 3, out: rect(.1, .1, .9, 1.5), obs: [rect(.47, .38, .53, 1.5)], tee: [.29, 1.36], cup: [.71, 1.33] },
    { par: 2, out: rect(.2, .1, .8, 1.5), obs: [rect(.2, .78, .45, .84), rect(.55, .78, .8, .84)], tee: [.5, 1.35], cup: [.5, .3] },
    { par: 2, out: [[.1, 1.5], [.9, 1.5], [.9, .9], [.6, .5], [.6, .1], [.4, .1], [.4, .5], [.1, .9]], obs: [], tee: [.5, 1.35], cup: [.5, .22] },
    { par: 3, out: rect(.25, .1, .75, 1.5), obs: [], mill: [.5, .8, .2], tee: [.5, 1.36], cup: [.5, .28] },
  ];
  const g = { recentre: true, id: 'golf', n: 'Mini Golf', hue: '#3fbf6f', ic: 'ggolf', line: 'Nine holes of putting, ending at the windmill.',
    tag: 'Nine holes: doglegs, bumpers, a narrow gate and a windmill to finish. Fewest strokes wins. Six strokes on a hole and you pick up.',
    how: { touch: 'Touch the ball and pull back like a slingshot: the further you pull, the harder the putt. Let go to putt.', motion: 'Point the phone left or right to turn your aim, then make a putting swing with the phone. A gentle swing is a gentle putt.' },
    best: { fmt: b => 'Best round: ' + b + ' strokes', better: (a, b) => a < b } };
  g.lay = () => { s = Math.min((G.W - 24), (G.H - 140) / 1.6); ox = (G.W - s) / 2; oy = 110 + (G.H - 130 - 1.6 * s) / 2; bg = null; };
  const S_ = (x, y) => [ox + x * s, oy + y * s];
  function hole(i) { st.i = i; st.h = HOLES[i]; st.b = { x: st.h.tee[0], y: st.h.tee[1], vx: 0, vy: 0 }; st.strokes = 0; st.aim = -Math.PI / 2; st.sunk = 0; st.drag = null; bg = null;
    st.segs = []; [st.h.out, ...st.h.obs].forEach(P => P.forEach((p, k) => st.segs.push([p, P[(k + 1) % P.length]]))); st.ban = mkBanner('Hole ' + (i + 1), '#c9f7d9', { sub: 'Par ' + st.h.par, d: 1.2, z: 34 }); }
  g.start = () => { CUP = [.05, .036, .03][G.diff]; st = { card: [], total: 0 }; hole(0); };
  const moving = () => Math.hypot(st.b.vx, st.b.vy) > .004;
  function putt(v, ang) { if (moving() || st.sunk || st.over) return; st.b.vx = Math.cos(ang) * v; st.b.vy = Math.sin(ang) * v; st.strokes++; SFX.clack(Math.min(1, .3 + v / 3)); buzz(10); }
  g.down = p => { if (G.mode !== 'touch' || moving()) return; const [bx, by] = S_(st.b.x, st.b.y); if (Math.hypot(p.x - bx, p.y - by) < 90) st.drag = { p, q: p }; };
  g.move = p => { if (st.drag) { st.drag.q = p; const dx = st.drag.p.x - p.x, dy = st.drag.p.y - p.y; if (Math.hypot(dx, dy) > 8) st.aim = Math.atan2(dy, dx); } };
  g.up = () => { if (!st.drag) return; const d = st.drag; st.drag = null; const dx = d.p.x - d.q.x, dy = d.p.y - d.q.y, L = Math.min(170, Math.hypot(dx, dy)); if (L < 14) return; putt(L / 170 * 2.4, Math.atan2(dy, dx)); };
  g.flick = pk => putt(cl(calib('golf_m', pk.m, 420) * 1.1, .15, 2.6), st.aim);
  function millSegs() { const m = st.h.mill; if (!m) return []; const a = G.t * 1.3; return [0, 1].map(k => { const t = a + k * Math.PI / 2; return [[m[0] - Math.cos(t) * m[2], m[1] - Math.sin(t) * m[2]], [m[0] + Math.cos(t) * m[2], m[1] + Math.sin(t) * m[2]]]; }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt); const b = st.b;
    if (G.mode === 'motion' && !moving() && !st.sunk) st.aim += MO.px * 2.4 * dt;
    if (st.sunk) { st.sunk += dt; if (st.sunk > 1.6) { st.card.push(st.strokes); st.total += st.strokes; if (st.i >= 8) { if (!st.over) { st.over = true; const par = HOLES.reduce((a, h) => a + h.par, 0), d = st.total - par;
          G.end({ head: st.total + ' strokes', sub: (d === 0 ? 'Level par' : d > 0 ? d + ' over par' : -d + ' under par') + ' · ' + st.card.join(' · '), score: st.total }); } } else hole(st.i + 1); } return; }
    const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / (R * .5))), h = dt / n, segs = st.segs.concat(millSegs());
    for (let i = 0; i < n; i++) { b.x += b.vx * h; b.y += b.vy * h;
      for (const [p, q] of segs) { const ex = q[0] - p[0], ey = q[1] - p[1], L2 = ex * ex + ey * ey, t = cl(((b.x - p[0]) * ex + (b.y - p[1]) * ey) / L2, 0, 1), cx2 = p[0] + ex * t, cy2 = p[1] + ey * t, dx = b.x - cx2, dy = b.y - cy2, d = Math.hypot(dx, dy);
        if (d < R && d > 0) { const nx = dx / d, ny = dy / d; b.x = cx2 + nx * R; b.y = cy2 + ny * R; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; if (-vn > .15) SFX.thud(Math.min(1, -vn / 2)); } } }
      const dc = Math.hypot(b.x - st.h.cup[0], b.y - st.h.cup[1]), sp = Math.hypot(b.vx, b.vy);
      if (dc < CUP) { if (sp < [1.4, 1.05, .85][G.diff]) { st.sunk = .001; b.vx = b.vy = 0; b.x = st.h.cup[0]; b.y = st.h.cup[1]; SFX.thud(.5); SFX.chime(); const d = st.strokes - st.h.par;
          st.ban = mkBanner(st.strokes === 1 ? 'HOLE IN ONE!' : d <= -2 ? 'Eagle!' : d === -1 ? 'Birdie!' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : '+' + d, d < 0 || st.strokes === 1 ? '#ffd166' : '#fff', { d: 1.4, z: st.strokes === 1 ? 34 : 40 }); if (d < 0 || st.strokes === 1) { SFX.cheer(1); buzz(40); } break; }
        else { const k = .05 * sp; b.vx += (b.x - st.h.cup[0]) / dc * k; b.vy += (b.y - st.h.cup[1]) / dc * k; } } }
    const sp = Math.hypot(b.vx, b.vy); if (sp > 0) { const k = Math.max(0, sp - (.25 + sp * .9) * dt) / sp; b.vx *= k; b.vy *= k; }
    if (!st.sunk && !moving() && st.strokes >= 6 && !st.picked) { st.picked = true; setTimeout(() => { st.picked = false; st.strokes = 6; st.sunk = .001; st.ban = mkBanner('Picked up: 6', '#ff9a9a', { d: 1.2, z: 30 }); }, 500); } };
  function course() { return off(c => { const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#13261a'); gr.addColorStop(1, '#0a140e'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${rnd(40, 90) | 0},${rnd(120, 170) | 0},${rnd(60, 100) | 0},.25)`; c.beginPath(); c.arc(rnd(0, G.W), rnd(90, G.H), rnd(4, 14), 0, TAU); c.fill(); }
    const poly = (P, fill, stroke, lw) => { c.beginPath(); P.forEach((p, i) => { const q = S_(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
    poly(st.h.out, null, '#7a4e2a', 12); poly(st.h.out, '#2e9d4a', '#a8743f', 6);
    c.save(); poly(st.h.out); c.clip(); for (let y = 0; y < 1.6; y += .1) { const a = S_(0, y), b2 = S_(1, y + .05); c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(a[0], a[1], b2[0] - a[0], b2[1] - a[1]); } c.restore();
    st.h.obs.forEach(P => poly(P, '#a8743f', '#7a4e2a', 3));
    const [tx, ty] = S_(...st.h.tee); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(tx - 16, ty - 10, 32, 20);
    const [cx2, cy2] = S_(...st.h.cup); c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(cx2, cy2, CUP * s, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.stroke(); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = course(); c.drawImage(bg, 0, 0, G.W, G.H); const b = st.b;
    if (st.h.mill) { const m = S_(st.h.mill[0], st.h.mill[1]); c.fillStyle = '#c94a3a'; c.beginPath(); c.arc(m[0], m[1], 10, 0, TAU); c.fill(); c.strokeStyle = '#f2e6d0'; c.lineWidth = 8; c.lineCap = 'round'; millSegs().forEach(([p, q]) => { const a = S_(...p), q2 = S_(...q); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q2[0], q2[1]); c.stroke(); }); }
    const [cx2, cy2] = S_(...st.h.cup); c.strokeStyle = '#ddd'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx2, cy2); c.lineTo(cx2, cy2 - 46); c.stroke(); c.fillStyle = '#ff4d4d'; c.beginPath(); c.moveTo(cx2, cy2 - 46); c.lineTo(cx2 + 24, cy2 - 39 + Math.sin(G.t * 4) * 2); c.lineTo(cx2, cy2 - 32); c.fill();
    if (!st.sunk) { const [bx, by] = S_(b.x, b.y), r = R * s;
      if (!moving()) { const pw = st.drag ? Math.min(170, Math.hypot(st.drag.p.x - st.drag.q.x, st.drag.p.y - st.drag.q.y)) / 170 : G.mode === 'motion' ? .6 : 0;
        if (pw > 0) { c.setLineDash([3, 7]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(st.aim) * (40 + pw * 160), by + Math.sin(st.aim) * (40 + pw * 160)); c.stroke(); c.setLineDash([]);
          if (st.drag) { c.fillStyle = `hsl(${120 - pw * 120},90%,55%)`; c.fillRect(G.W / 2 - 60, G.H - 34, 120 * pw, 8); c.strokeStyle = 'rgba(255,255,255,.4)'; c.strokeRect(G.W / 2 - 60, G.H - 34, 120, 8); } }
        else txt(c, 'Pull back from the ball to putt', G.W / 2, G.H - 30, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' }); }
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(bx + 2, by + 3, r, r * .8, 0, 0, TAU); c.fill(); const gr = c.createRadialGradient(bx - r * .3, by - r * .3, r * .1, bx, by, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#c8ccd2'); c.fillStyle = gr; c.beginPath(); c.arc(bx, by, Math.max(3, r), 0, TAU); c.fill(); }
    txt(c, 'Hole ' + (st.i + 1) + ' · Par ' + st.h.par, G.W / 2, 92, { s: 13, w: 800, c: 'rgba(255,255,255,.8)' });
    scoreHud(c, ['STROKES', st.strokes, '#ffd166'], ['ROUND', st.total + (st.card.length ? ' (' + (st.total - HOLES.slice(0, st.card.length).reduce((a, h) => a + h.par, 0) >= 0 ? '+' : '') + (st.total - HOLES.slice(0, st.card.length).reduce((a, h) => a + h.par, 0)) + ')' : '')]); banner(c, st.ban); };
  g.test = { get st() { return st; }, putt, hole };
  return g;
})();


