   back) and flick it underarm. A ringer has to drop right over the neck. ===== */
const ringtoss = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Z0 = -.8, Y0 = 1.85, TY = .78, NH = .3;   /* standing at the counter, looking down onto the table */
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cx + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toTable = (sx, sy) => { const z = Z0 + f * (Y0 - TY) / Math.max(1, sy - hor); return [(sx - cx) * (z - Z0) / f, z]; };
  const g = { recentre: true, id: 'ringtoss', n: 'Ring Toss', hue: '#62d6c4', ic: 'grings', line: 'Ten rings, a table of bottles. Ring the gold one.',
    tag: 'Twenty bottles on the table and ten rings. A ringer has to drop right over a bottle neck: green scores 10, red 30, and the single gold bottle 100.',
    how: { touch: 'Put your finger on the table where you want the ring to land (the sight sits above it), then swipe up to toss: a quicker swipe goes further.', motion: 'Point the phone at a bottle: turn or tilt it left and right, tip it up to reach the back rows. Then flick it forward underarm. Too soft falls short, too hard goes long.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ tol: .075, err: .14, jit: .02 }, { tol: .055, err: .22, jit: .03 }, { tol: .04, err: .3, jit: .04 }][G.diff];
  g.lay = () => { f = Math.min(G.W * 1.55, G.H * .8); hor = G.H * .36; cx = G.W / 2; bg = null; };
  function table() { st.bot = []; const gold = (Math.random() * 20) | 0, reds = new Set(); while (reds.size < 4) { const r = (Math.random() * 20) | 0; if (r !== gold) reds.add(r); }
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const i = r * 5 + k; st.bot.push({ x: (k - 2) * .28, z: 2.1 + r * .38, kind: i === gold ? 'gold' : reds.has(i) ? 'red' : 'green', ring: null }); } }
  g.start = () => { st = { rings: 10, sc: 0, ringers: 0, ban: null, fly: null, flat: [], aim: null, over: false }; table(); };
  const sightTable = () => G.mode === 'motion' ? [MO.px * .78, 2.75 + MO.py * 1.1] : st.aim ? toTable(st.aim[0], st.aim[1]) : null;
  function toss(x, z, r) { if (st.fly || st.over || st.rings <= 0) return; const d = D(); st.rings--; z += cl((r - 1) * d.err * 1.8, -.6, .6) + rnd(-d.jit, d.jit); x += rnd(-d.jit, d.jit);
    st.fly = { x0: .15, y0: 1.0, z0: .2, tx: x, tz: z, t: 0, T: .65, spin: 0, hue: [180, 330, 50, 270][st.rings % 4] }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st.aim) return; const [x, z] = toTable(st.aim[0], st.aim[1]); st.aim = null; if (sw.dy > -30) return; toss(x, z, calib('rt_t', -sw.vy / G.H, 2.2)); };
  g.flick = pk => { const a = sightTable(); if (a) toss(a[0], a[1], calib('rt_m', pk.m, 460)); };
  const PTS = { green: 10, red: 30, gold: 100 };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    if (st.fly) { const b = st.fly; b.t += dt; b.spin += dt * 9; const k = Math.min(1, b.t / b.T); b.x = lerp(b.x0, b.tx, k); b.z = lerp(b.z0, b.tz, k); b.y = lerp(b.y0, TY + NH + .02, k) + Math.sin(k * Math.PI) * .55;
      if (k >= 1) { st.fly = null; const near = st.bot.map(o => [o, Math.hypot(o.x - b.x, o.z - b.z)]).sort((p1, p2) => p1[1] - p2[1])[0], tol = D().tol;
        if (near && near[1] < tol && !near[0].ring) { const o = near[0]; o.ring = { hue: b.hue, t: 0 }; const pts = PTS[o.kind]; st.sc += pts; st.ringers++; SFX.ding(o.kind === 'gold' ? 1 : .8); if (o.kind !== 'green') SFX.cheer(o.kind === 'gold' ? 1.2 : .6); buzz(30);
          st.ban = mkBanner(o.kind === 'gold' ? 'GOLD RINGER! +100' : 'Ringer! +' + pts, o.kind === 'gold' ? '#ffd166' : o.kind === 'red' ? '#ff8a8a' : '#7dffb0', { z: o.kind === 'gold' ? 30 : 32, d: 1.3, y: G.H * .2 }); }
        else { const clink = near && near[1] < .13; if (clink) { SFX.ding(.35); const o = near[0], a = Math.atan2(b.z - o.z, b.x - o.x); st.flat.push({ x: o.x + Math.cos(a) * .13, z: o.z + Math.sin(a) * .13, hue: b.hue }); st.ban = mkBanner('Clink! So close', '#fff', { z: 26, d: .9, y: G.H * .2 }); }
          else { SFX.thud(.3); st.flat.push({ x: b.x, z: b.z, hue: b.hue }); st.ban = mkBanner(b.z < 1.9 ? 'Short' : b.z > 3.4 ? 'Long' : 'Missed', '#ff9a9a', { z: 24, d: .8, y: G.H * .2 }); } }
        if (st.rings <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.ringers + ' ringer' + (st.ringers === 1 ? '' : 's') + ' from 10. ' + (st.ringers >= 3 ? 'Prize winner!' : 'Tip the phone up to reach the back rows.'), score: st.sc }), 1100); } } }
    st.bot.forEach(o => { if (o.ring && o.ring.t < 1) o.ring.t = Math.min(1, o.ring.t + dt * 3); }); };
  function stall() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#122236'); gr.addColorStop(1, '#070c14'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = P3(-1.2, 2.2, 4.1), [x1, y1] = P3(1.2, TY, 4.1); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#1d8a7c' : '#f2e9d8'; c.fillRect(x0 + (x1 - x0) * i / 12, y0, (x1 - x0) / 12 + 1, y1 - y0); }
    const q = [P3(-.9, TY, 1.8), P3(.9, TY, 1.8), P3(.9, TY, 3.9), P3(-.9, TY, 3.9)]; c.fillStyle = '#6a3b1f'; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let z = 2; z < 3.9; z += .19) { const a = P3(-.9, TY, z), b = P3(.9, TY, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const fr = P3(-.9, TY, 1.8), fr2 = P3(.9, TY - .22, 1.8); c.fillStyle = '#c8283c'; c.fillRect(fr[0], fr[1], fr2[0] - fr[0], fr2[1] - fr[1]); c.fillStyle = '#f7d46a'; c.fillRect(fr[0], fr[1], fr2[0] - fr[0], 3); c.fillStyle = '#f7d46a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(G.W * (i + .5) / 9, 104, 5, 0, TAU); c.fill(); } }); }
  function ringAt(c, x, y, z, hue, flat) { const [sx, sy, k] = P3(x, y, z), R = .085 * k; c.strokeStyle = `hsl(${hue},85%,60%)`; c.lineWidth = Math.max(2, .022 * k); c.beginPath(); c.ellipse(sx, sy, R, R * (flat ? .32 : .38), 0, 0, TAU); c.stroke(); }
  function bottle(c, o) { const [bx, by, k] = P3(o.x, TY, o.z), w = .07 * k, h = .2 * k, nw = .022 * k, nh = NH * k - h, col = o.kind === 'gold' ? '#e8b923' : o.kind === 'red' ? '#c93a3a' : '#2f8a4a';
    const gr = c.createLinearGradient(bx - w, 0, bx + w, 0); gr.addColorStop(0, col); gr.addColorStop(.35, '#ffffffaa'); gr.addColorStop(.5, col); gr.addColorStop(1, '#00000066'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx - w, by - h); c.quadraticCurveTo(bx - w, by - h - nh * .3, bx - nw, by - h - nh * .45); c.lineTo(bx - nw, by - h - nh); c.lineTo(bx + nw, by - h - nh); c.lineTo(bx + nw, by - h - nh * .45); c.quadraticCurveTo(bx + w, by - h - nh * .3, bx + w, by - h); c.lineTo(bx + w, by); c.fill();
    if (o.ring) ringAt(c, o.x, TY + NH * (1 - o.ring.t * .55), o.z, o.ring.hue); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = stall(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.flat.forEach(r => ringAt(c, r.x, TY + .01, r.z, r.hue, true));
    const a = !st.fly && !st.over ? sightTable() : null; if (a) { const [sx, sy, k] = P3(a[0], TY + NH, a[1]); c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(sx, sy, .085 * k, .085 * k * .38, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    st.bot.slice().sort((p1, p2) => p2.z - p1.z).forEach(o => bottle(c, o));
    if (st.fly) { const b = st.fly, [sx, sy, k] = P3(b.x, b.y, b.z), R = .085 * k; c.strokeStyle = `hsl(${b.hue},85%,60%)`; c.lineWidth = Math.max(2.5, .024 * k); c.beginPath(); c.ellipse(sx, sy, R, R * (.3 + .25 * Math.abs(Math.sin(b.spin))), Math.sin(b.spin) * .3, 0, TAU); c.stroke(); }
    for (let i = 0; i < st.rings; i++) { c.strokeStyle = `hsl(${[180, 330, 50, 270][i % 4]},85%,60%)`; c.lineWidth = 3; c.beginPath(); c.ellipse(24 + i * 22, G.H - 30, 8, 4, 0, 0, TAU); c.stroke(); }
    if (!st.fly && !st.over) txt(c, G.mode === 'motion' ? 'Point at a bottle (tip up for the back), flick to toss' : 'Finger on the table to aim, swipe up to toss', G.W / 2, G.H - 56, { s: KM() ? 16 : 13, w: 700, c: 'rgba(255,255,255,.85)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['RINGS', st.rings]); banner(c, st.ban); };
  g.test = { get st() { return st; }, toss, P3 };
  return g;
})();

/* ======================= 16. Archery =======================
   Ten arrows at a real target: 18 m, then 30 m, then 50 m. Tilt the phone back to draw the bow (the further back, the
   harder the draw and the flatter the arrow), point it left or right to aim, then fling it forward to loose. An arrow
