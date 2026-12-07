/* ======================= Rodeo: lasso the runaways ======================= */
const rodeo = (() => {
  let st = null, bg = null;
  const g = { recentre: true, id: 'rodeo', n: 'Rodeo', hue: '#d9973f', ic: 'glasso', line: 'Swing the lasso: catch runaway dogs, then rope the calves.',
    modes: [{ n: 'Dog Catcher', tag: 'Dogs have got loose in the park. Point at one and swing to throw your lasso; catch as many as you can in a minute. Small fast dogs dart about; big ones are slower.',
        how: { touch: 'Tap where you want the lasso to land. Lead a running dog a little.', motion: 'Point the phone where you want to throw (the ring shows where), then swing it forward to throw the lasso. Lead a running dog a little.' },
        best: { fmt: b => 'Best: ' + b + ' dogs', better: (a, b) => a > b } },
      { n: 'Calf Roping', tag: 'Calves break out of the chute and run across the arena. Rope each one before it reaches the far fence. Ten calves.',
        how: { touch: 'Tap where you want the loop to land, ahead of the calf.', motion: 'Point the phone ahead of the calf, then swing it forward to throw.' },
        best: { fmt: b => 'Best: ' + b + ' of 10 roped', better: (a, b) => a > b } }] };
  const D = () => [{ sp: .7, loop: 1.3 }, { sp: 1, loop: 1 }, { sp: 1.3, loop: .8 }][G.diff];
  const DOGC = ['#c98c4e', '#2b2b2b', '#f1e3c8', '#8a5a2b', '#d9d9d9'];
  g.lay = () => { bg = null; };
  const field = () => ({ x0: 16, y0: G.H * .17, x1: G.W - 16, y1: G.H * .8 });
  function spawn() { const f = field(), dog = G.gm === 0;
    if (dog) { const sz = rnd(.7, 1.3); st.an.push({ x: rnd(f.x0 + 30, f.x1 - 30), y: rnd(f.y0 + 30, f.y1 - 30), a: rnd(0, TAU), sp: (110 / sz) * D().sp, sz, col: DOGC[(Math.random() * 5) | 0], ph: 0, turn: rnd(.5, 1.5) }); }
    else { const L = Math.random() < .5; st.an.push({ x: L ? f.x0 - 30 : f.x1 + 30, y: rnd(f.y0 + 40, f.y1 - 40), a: L ? 0 : Math.PI, sp: rnd(90, 130) * D().sp, sz: 1.4, col: Math.random() < .5 ? '#7a4a26' : '#e9e2d6', ph: 0, calf: true }); st.sent++; } }
  g.start = () => { st = { sc: 0, left: 60, an: [], rope: null, aim: { x: G.W / 2, y: G.H / 2 }, sent: 0, gap: 0, ban: mkBanner(G.gm === 0 ? 'Catch the dogs!' : 'Calf roping', '#ffc46b', { z: 30, d: 1.2 }) };
    if (G.gm === 0) for (let i = 0; i < 5; i++) spawn(); if (G.mode === 'motion') recenter(); };
  function aimPt() { const f = field(); return G.mode === 'motion' ? { x: lerp(f.x0, f.x1, (MO.px + 1) / 2), y: lerp(f.y0, f.y1, (MO.py + 1) / 2) } : st.aim; }
  function throwAt(p) { if (st.rope || st.over) return; st.rope = { tx: p.x, ty: p.y, t: 0, T: .38 }; SFX.whoosh(); buzz(10); }
  g.down = p => { if (G.mode === 'touch') { st.aim = p; throwAt(p); } };
  g.flick = () => throwAt(aimPt());
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); const f = field(), R = 46 * D().loop * (KM() ? 1.3 : 1);
    if (G.gm === 0) { st.left -= dt; if (st.left <= 0) { st.left = 0; st.over = true; SFX.buzzer(); setTimeout(() => G.end({ head: st.sc + ' dog' + (st.sc === 1 ? '' : 's') + ' caught', sub: 'Lead the fast ones.', score: st.sc }), 800); return; } }
    else { st.gap -= dt; if (st.gap <= 0 && st.sent < 10 && !st.an.length) { spawn(); st.gap = 1; } if (st.sent >= 10 && !st.an.length && !st.rope) { st.over = true; if (st.sc >= 8) SFX.cheer(); setTimeout(() => G.end({ head: st.sc + ' of 10 roped', sub: st.sc === 10 ? 'A perfect run.' : 'Throw ahead of the calf.', score: st.sc }), 800); return; } }
    for (const a of st.an) { a.ph += dt * a.sp * .08; if (a.caught) { a.ct -= dt; continue; }
      if (!a.calf) { a.a += Math.sin(st.left * a.turn + a.sz * 9) * dt * 2.4; if (a.x < f.x0 + 20 || a.x > f.x1 - 20) a.a = Math.PI - a.a; if (a.y < f.y0 + 20 || a.y > f.y1 - 20) a.a = -a.a; }
      a.x += Math.cos(a.a) * a.sp * dt; a.y += Math.sin(a.a) * a.sp * dt; if (!a.calf) { a.x = cl(a.x, f.x0 + 18, f.x1 - 18); a.y = cl(a.y, f.y0 + 18, f.y1 - 18); }
      else if (a.x < f.x0 - 40 || a.x > f.x1 + 40) { a.gone = true; SFX.groan(); st.ban = mkBanner('Got away', '#ff9a9a', { z: 28, d: .9 }); } }
    st.an = st.an.filter(a => !a.gone && !(a.caught && a.ct <= 0));
    if (st.rope) { const r = st.rope; r.t += dt; if (r.t >= r.T && !r.done) { r.done = true; const hit = st.an.find(a => !a.caught && Math.hypot(a.x - r.tx, a.y - r.ty) < R);
        if (hit) { hit.caught = true; hit.ct = .7; st.sc++; SFX.chime(); buzz(30); st.ban = mkBanner(G.gm === 0 ? 'Caught!' : 'Roped!', '#7dffb0', { z: 30, d: .8 }); if (G.gm === 0) spawn(); } else SFX.thud(.5); }
      if (r.t >= r.T + .35) st.rope = null; } };
  function ground() { return off(c => { const f = field(); c.fillStyle = G.gm === 0 ? '#5d9a45' : '#c99a62'; c.fillRect(0, 0, G.W, G.H);
    for (let i = 0; i < 600; i++) { c.fillStyle = G.gm === 0 ? 'rgba(30,70,20,.25)' : 'rgba(120,80,40,.25)'; c.fillRect(Math.random() * G.W, Math.random() * G.H, 2, 2); }
    c.strokeStyle = G.gm === 0 ? '#e8d7b0' : '#8a5a2b'; c.lineWidth = 5; c.strokeRect(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0); if (G.gm === 1) { c.lineWidth = 2; for (let x = f.x0; x < f.x1; x += 30) { c.beginPath(); c.moveTo(x, f.y0 - 8); c.lineTo(x, f.y0); c.stroke(); } } }); }
  function animal(c, a) { const k = a.sz * (a.calf ? 1.35 : 1.2) * (KM() ? 1.2 : 1), dir = Math.cos(a.a) >= 0 ? 1 : -1, lg = Math.sin(a.ph * 6) * 5 * k; c.save(); c.translate(a.x, a.y); c.scale(dir, 1); if (a.caught) c.globalAlpha = Math.max(0, a.ct / .7);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 12 * k, 16 * k, 4 * k, 0, 0, TAU); c.fill(); c.strokeStyle = a.col; c.lineWidth = 3.5 * k; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-8 * k, 2 * k); c.lineTo(-8 * k + lg, 12 * k); c.moveTo(8 * k, 2 * k); c.lineTo(8 * k - lg, 12 * k); c.stroke();
    c.fillStyle = a.col; c.beginPath(); c.ellipse(0, 0, 13 * k, 7 * k, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(13 * k, -5 * k, 6 * k, 0, TAU); c.fill();
    if (a.calf) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-3 * k, -1 * k, 3.5 * k, 0, TAU); c.fill(); c.fillStyle = a.col; } else { c.beginPath(); c.moveTo(-12 * k, -2 * k); c.lineTo(-18 * k, -9 * k + Math.sin(a.ph * 10) * 3); c.lineWidth = 2.5 * k; c.strokeStyle = a.col; c.stroke(); }
    c.fillStyle = '#111'; c.beginPath(); c.arc(16 * k, -6 * k, 1.2 * k, 0, TAU); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = ground(); c.drawImage(bg, 0, 0, G.W, G.H); const R = 46 * D().loop * (KM() ? 1.3 : 1);
    st.an.forEach(a => animal(c, a));
    if (G.mode === 'motion' && !st.rope) { const p = aimPt(); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(p.x, p.y, R, R * .7, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (st.rope) { const r = st.rope, k = Math.min(1, r.t / r.T), sx = G.W / 2, sy = G.H * .95, x = lerp(sx, r.tx, k), y = lerp(sy, r.ty, k) - Math.sin(k * Math.PI) * 60, rad = R * (.3 + .7 * k);
      c.strokeStyle = '#d9b47a'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + x) / 2, Math.min(sy, y) - 40, x, y); c.stroke(); c.beginPath(); c.ellipse(x, y, rad, rad * .7, 0, 0, TAU); c.stroke(); }
    if (G.gm === 0) scoreHud(c, ['CAUGHT', st.sc, '#ffc46b'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); else scoreHud(c, ['ROPED', st.sc, '#ffc46b'], ['CALF', Math.min(10, st.sent) + ' / 10']);
    if (st.t0 == null) st.t0 = 0; banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt };
  return g;
})();

