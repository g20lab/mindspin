/* ======================= 13. Balloon Darts ======================= */
const balloons = (() => {
  let st = null, bg = null, cols = 5, rws = 6, cw = 60, ox = 0, oy = 0;
  const HUES = [0, 30, 50, 120, 200, 260, 310];
  const g = { recentre: true, id: 'balloons', n: 'Balloon Darts', hue: '#ff7ac8', ic: 'gballoon', line: 'Pop the balloon wall at the carnival. Stars score big.',
    tag: 'A wall of balloons and fifteen darts. Every pop scores, star balloons score five times as much, and clearing the wall fills it up again.',
    how: { touch: 'Slide your finger to aim (the sight sits above your finger) and lift to throw. Your aim drifts a little, so pick your moment.', motion: 'Point the phone to aim (turn or tilt it, tip it up and down), then flick it forward to throw. Too soft and the dart drops low; too hard and it flies high.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const BD = () => [{ r: .5, sway: .5, v: .06 }, { r: .43, sway: 1, v: .12 }, { r: .36, sway: 1.6, v: .17 }][G.diff];
  g.lay = () => { cw = Math.min((G.W - 30) / cols, (G.H * .56) / rws); ox = (G.W - cw * cols) / 2; oy = Math.max(150, G.H * .19); bg = null; };
  function wall() { st.b = []; for (let r = 0; r < rws; r++) for (let c2 = 0; c2 < cols; c2++) st.b.push({ c: c2, r, h: HUES[(Math.random() * HUES.length) | 0], star: Math.random() < .1, pop: 0, ph: rnd(0, TAU) }); }
  g.start = () => { st = { darts: 15, sc: 0, pops: 0, ban: null, fly: null, stuck: [], parts: [], aim: null, over: false }; wall(); };
  const pos = b => [ox + (b.c + .5) * cw + Math.sin(G.t * 1.3 + b.ph) * 2, oy + (b.r + .5) * cw + Math.sin(G.t * 1.7 + b.ph) * 3];
  const sight = () => { const k = BD().sway, w = [(Math.sin(G.t * 1.7) * 7 + Math.sin(G.t * 3.1 + 1) * 5) * k, (Math.sin(G.t * 1.3 + 2) * 7 + Math.sin(G.t * 2.7) * 4) * k];
    if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .55 + w[0], oy + rws * cw / 2 - MO.py * G.H * .38 + w[1]]; return st.aim ? [st.aim[0] + w[0], st.aim[1] + w[1]] : null; };
  function throwAt(x, y) { if (st.fly || st.over || st.darts <= 0) return; st.darts--; st.fly = { x, y, t: 0 }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = () => { if (G.mode !== 'touch' || !st.aim) return; const s2 = sight(); throwAt(s2[0], s2[1]); st.aim = null; };
  g.flick = pk => { const r = calib('bal_m', pk.m, 500), s2 = sight(); throwAt(s2[0], s2[1] - cl((r - 1) * BD().v * G.H * .6, -60, 60)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.parts = st.parts.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.t += dt; return q.t < .7; });
    if (st.fly) { st.fly.t += dt; if (st.fly.t >= .2) { const { x, y } = st.fly; st.fly = null; const R = cw * BD().r, hit = st.b.find(b => !b.pop && Math.hypot(x - pos(b)[0], y - pos(b)[1]) < R);
        if (hit) { hit.pop = 1; const pts = hit.star ? 50 : 10; st.sc += pts; st.pops++; SFX.pop(); buzz(18); const [bx, by] = pos(hit);
          for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), v = rnd(80, 260); st.parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, h: hit.h }); }
          st.ban = mkBanner(hit.star ? '★ +50' : '+10', hit.star ? '#ffd166' : '#fff', { d: .6, z: 26, y: by - 30 });
          if (st.b.every(b => b.pop)) { SFX.cheer(1); st.darts += 5; st.ban = mkBanner('Wall cleared! +5 darts', '#ffd166', { d: 1.4, z: 26 }); setTimeout(wall, 600); } }
        else { st.stuck.push([x, y]); SFX.thud(.5); }
        if (st.darts <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.pops + ' balloons popped', score: st.sc }), 800); } } } };
  function board() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#1b0d2e'); gr.addColorStop(1, '#0a0614'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const sw = G.W / 8; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#7b2cbf'; c.beginPath(); c.moveTo(i * sw, 96); c.lineTo((i + 1) * sw, 96); c.lineTo((i + 1) * sw, oy - 16); c.quadraticCurveTo((i + .5) * sw, oy - 6, i * sw, oy - 16); c.fill(); }
    c.fillStyle = '#b08453'; rr(c, ox - 12, oy - 8, cw * cols + 24, cw * rws + 16, 10); c.fill(); c.fillStyle = 'rgba(80,50,20,.25)'; for (let i = 0; i < 400; i++) c.fillRect(rnd(ox, ox + cw * cols), rnd(oy, oy + cw * rws), 2, 2);
    c.fillStyle = '#5a3420'; c.fillRect(0, oy + cw * rws + 20, G.W, 18); }); }
  function balloon(c, b) { const [x, y] = pos(b), r = cw * .43, col = `hsl(${b.h},85%,58%)`; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + 4, y + r + 8, x, y + r + 14); c.stroke();
    const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, `hsl(${b.h},90%,82%)`); gr.addColorStop(.6, col); gr.addColorStop(1, `hsl(${b.h},80%,35%)`); c.fillStyle = gr;
    c.beginPath(); c.ellipse(x, y, r * .86, r, 0, 0, TAU); c.fill(); c.fillStyle = `hsl(${b.h},80%,35%)`; c.beginPath(); c.moveTo(x - 4, y + r + 3); c.lineTo(x + 4, y + r + 3); c.lineTo(x, y + r - 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .32, y - r * .4, r * .14, r * .24, -.5, 0, TAU); c.fill(); if (b.star) txt(c, '★', x, y + 1, { s: r * .9, w: 900, c: '#fff8c4' }); }
  function dart(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = '#c9ccd1'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(8, 12); c.stroke(); c.strokeStyle = '#2b2f36'; c.lineWidth = 4; c.beginPath(); c.moveTo(8, 12); c.lineTo(16, 24); c.stroke(); c.fillStyle = '#7dffb0'; c.beginPath(); c.moveTo(16, 24); c.lineTo(28, 26); c.lineTo(20, 34); c.fill(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = board(); c.drawImage(bg, 0, 0, G.W, G.H); st.b.forEach(b => { if (!b.pop) balloon(c, b); }); st.stuck.forEach(([x, y]) => dart(c, x, y, .8));
    st.parts.forEach(q => { c.fillStyle = `hsla(${q.h},85%,60%,${1 - q.t / .7})`; c.fillRect(q.x, q.y, 5, 3); });
    if (st.fly) { const k = st.fly.t / .2; dart(c, lerp(G.W / 2, st.fly.x, k), lerp(G.H * .95, st.fly.y, k), 2.2 - k * 1.4); }
    else { const sg = sight(); if (sg && !st.over) { c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(sg[0], sg[1], 9, 0, TAU); c.moveTo(sg[0] - 15, sg[1]); c.lineTo(sg[0] - 5, sg[1]); c.moveTo(sg[0] + 5, sg[1]); c.lineTo(sg[0] + 15, sg[1]); c.moveTo(sg[0], sg[1] - 15); c.lineTo(sg[0], sg[1] - 5); c.moveTo(sg[0], sg[1] + 5); c.lineTo(sg[0], sg[1] + 15); c.stroke(); }
      else if (!st.over) txt(c, 'Slide to aim, lift to throw', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.8)' }); }
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['DARTS', st.darts]); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwAt };
  return g;
})();


/* ======================= 14. Knock 'Em Down =======================
   The carnival can pyramids: three stacks of six on a shelf, left, centre and right, and nine balls. Point the phone at a
