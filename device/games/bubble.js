/* ======================= Bubble Wrap: a whole screen of bubbles to pop =======================
   Pure fidget: press a bubble and it pops; slide a finger across and every bubble it crosses pops; use as many fingers as
   you like. In Motion, a heavy steel ball rolls around the sheet as you tilt the phone and pops whatever it rolls over.
   When the sheet is all popped, it slides away and a fresh one rolls in.
     Classic   the usual medium bubbles        Big     fat bubbles, deep pops        Tiny    small bubbles, crackly pops
     Mixed     bubbles of every size packed together                                Pop Rush  thirty seconds: pop as many as you can
   The pop sound is picked with the button at the bottom (Classic, Soft, Squeaky, Deep, Musical: musical pops play notes in
   key, so popping plays a tune). */
const bubble = (() => {
  let st = null, bg = null;
  const SND = ['Classic', 'Soft', 'Squeaky', 'Deep', 'Musical'], sndI = () => cl(store.get('bub_snd', 0) | 0, 0, SND.length - 1);
  const PENT = [0, 2, 4, 7, 9], hz = n => 261.63 * Math.pow(2, n / 12);
  const RUSH = 4, RT = 30;
  const g = { id: 'bubble', n: 'Bubble Wrap', hue: '#7fd8ff', ic: 'gbubble', multi: true, line: 'A whole screen of bubble wrap. Pop away.',
    tag: 'A sheet of bubble wrap that never runs out. Press to pop, slide to pop a row, use every finger. Tilt the phone and a steel ball rolls over the bubbles too. Pick the pop sound you like best.',
    how: { touch: 'Press a bubble to pop it, or slide a finger across to pop a whole row. Use as many fingers as you like.', motion: 'Tilt the phone to roll the steel ball over the bubbles. Your fingers pop them too: press, or slide across.' },
    modes: [{ n: 'Classic', tag: 'The usual bubbles, a fresh sheet whenever you finish one.' }, { n: 'Big', tag: 'Fat bubbles with deep pops.' }, { n: 'Tiny', tag: 'Little bubbles that crackle.' },
      { n: 'Mixed', tag: 'Bubbles of every size packed together.' },
      { n: 'Pop Rush', tag: 'Thirty seconds. Pop as many bubbles as you can.', best: { fmt: b => 'Best: ' + b + ' pops', better: (a, b) => a > b } }],
    best: { fmt: b => 'Best: ' + b + ' pops', better: (a, b) => a > b } };
  g.sounds = () => SND.slice(); g.sound = sndI; g.setSound = i => store.set('bub_snd', cl(i | 0, 0, SND.length - 1)); g.preview = () => pop({ r: 20, x: G.W / 2, n: 4 }, 1);
  /* ---------- the sheet ---------- */
  const top = () => (G.hudY || 64) + 36, bot = () => G.H - 58;
  function sheet() { const W = G.W, y0 = top(), y1 = bot(), B = [], m = G.gm === RUSH ? 0 : G.gm;
    if (m === 3) {   /* mixed: drop circles of random sizes, biggest first, wherever they fit */
      const tries = 2600; for (let i = 0; i < tries; i++) { const r = i < 300 ? rnd(26, 34) : i < 1200 ? rnd(15, 22) : rnd(8, 12), x = rnd(r + 4, W - r - 4), y = rnd(y0 + r, y1 - r);
        if (B.every(b => Math.hypot(b.x - x, b.y - y) > b.r + r + 3)) B.push({ x, y, r }); } }
    else { const r = [17, 27, 10][m], dx = r * 2 + 4, dy = dx * .866, cols = Math.floor((W - 8 - 2 * r - dx / 2) / dx) + 1, span = (cols - 1) * dx + dx / 2, x0 = (W - span) / 2;
      for (let row = 0, y = y0 + r; y + r <= y1; row++, y += dy) for (let c = 0; c < cols - (row % 2 ? 1 : 0); c++) B.push({ x: x0 + c * dx + (row % 2 ? dx / 2 : 0), y, r }); }
    B.forEach((b, i) => { b.popped = false; b.t = 0; b.i = i; b.n = PENT[(Math.round(b.x / 40)) % 5] + 12 * Math.max(0, 2 - Math.floor((b.r - 8) / 9)) - (b.r > 24 ? 12 : 0); b.ph = Math.random() * TAU; });
    return B; }
  function fresh() { st.B = sheet(); st.left = st.B.length; st.slide = 1; }
  /* ---------- the pop ---------- */
  function pop(b, vel) { const k = sndI(), r = b.r, v = Math.min(1, vel || 1), big = cl((r - 8) / 26, 0, 1);
    gsnd(() => {
      if (k === 0) { hiss('highpass', 2600 - big * 1400, null, .05, .9 * v, 0, .8); tone('triangle', 900 - big * 500, 300 - big * 150, .05, .35 * v); tone('sine', 220 - big * 110, 70, .07, .35 * v); }   /* a crisp snap */
      else if (k === 1) { hiss('lowpass', 1400 - big * 600, 300, .07, .7 * v, 0, .7); tone('sine', 300 - big * 140, 120, .08, .3 * v); }   /* soft */
      else if (k === 2) { tone('square', 1800 - big * 800, 2600 - big * 900, .05, .06 * v); hiss('highpass', 4000, null, .03, .5 * v, 0, 1); }   /* squeaky */
      else if (k === 3) { tone('sine', 180 - big * 90, 50, .18, .6 * v); hiss('lowpass', 700, 150, .09, .45 * v, 0, .6); }   /* deep bloop */
      else { const f = hz(b.n || 0); tone('triangle', f, f, .35, .28 * v); tone('sine', f * 2, f * 2, .2, .08 * v); hiss('highpass', 3000, null, .02, .25 * v, 0, 1); } });   /* musical: a note in key */
    buzz(r > 22 ? 9 : 5); }
  function popAt(x, y, vel) { if (!st || st.slide > .2) return; for (const b of st.B) if (!b.popped && Math.hypot(b.x - x, b.y - y) < b.r + 2) { b.popped = true; b.t = 0; st.left--; st.pops++; pop(b, vel);
      for (let i = 0; i < 5; i++) { const a = Math.random() * TAU; st.puffs.push({ x: b.x, y: b.y, vx: Math.cos(a) * rnd(30, 90), vy: Math.sin(a) * rnd(30, 90), t: 0 }); } } }
  /* the finger's path: everything along it pops, not just where the finger was sampled */
  function along(a, b) { if (!a) return popAt(b.x, b.y, 1); const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / 6)); for (let i = 1; i <= n; i++) popAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, .8); }
  const sndBtn = () => ({ x: G.W / 2 - 80, y: G.H - 46, w: 160, h: 34 });
  const inBtn = p => { const b = sndBtn(); return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; };
  function press(p, id) { if (inBtn(p)) { g.setSound((sndI() + 1) % SND.length); g.preview(); st.btnF = 1; return; } st.fing[id] = p; popAt(p.x, p.y, 1); }
  g.down = p => press(p, 'a'); g.move = p => { if (st.fing.a) { along(st.fing.a, p); st.fing.a = p; } }; g.up = () => { delete st.fing.a; };
  g.down2 = (p, id) => press(p, id); g.move2 = (p, id) => { if (st.fing[id]) { along(st.fing[id], p); st.fing[id] = p; } }; g.up2 = (p, id) => { delete st.fing[id]; };
  g.lay = () => { bg = null; if (st) fresh(); };
  g.start = () => { st = { B: [], pops: 0, sheets: 0, left: 0, slide: 0, puffs: [], fing: {}, ball: { x: G.W / 2, y: (top() + bot()) / 2, vx: 0, vy: 0 }, time: RT, over: false, ban: null, btnF: 0 };
    fresh(); st.slide = 0; if (G.mode === 'motion') recenter(); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.btnF = Math.max(0, st.btnF - dt * 3);
    if (st.slide > 0) st.slide = Math.max(0, st.slide - dt * 2.2);
    if (G.gm === RUSH && !st.over) { st.time -= dt; if (st.time <= 0) { st.time = 0; st.over = true; const n = st.pops; setTimeout(() => G.end({ head: n + ' pops', sub: 'in thirty seconds', score: n }), 600); } }
    /* the steel ball (Motion): rolls downhill as the phone tilts, bounces off the edges, pops what it rolls over */
    if (G.mode === 'motion') { const b = st.ball, R = 20, a = 1500; b.vx += cl(MO.tx, -1, 1) * a * dt; b.vy += cl(MO.ty, -1, 1) * a * dt; b.vx *= Math.pow(.35, dt); b.vy *= Math.pow(.35, dt);
      const px = b.x, py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .5; } if (b.x > G.W - R) { b.x = G.W - R; b.vx = -Math.abs(b.vx) * .5; }
      if (b.y < top() + R - 20) { b.y = top() + R - 20; b.vy = Math.abs(b.vy) * .5; } if (b.y > bot() - R + 10) { b.y = bot() - R + 10; b.vy = -Math.abs(b.vy) * .5; }
      if (Math.hypot(b.vx, b.vy) > 40) { const sp = Math.min(1, Math.hypot(b.vx, b.vy) / 600); along({ x: px, y: py }, b); void sp; } }
    st.B.forEach(b => { if (b.popped) b.t += dt; });
    st.puffs.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; }); st.puffs = st.puffs.filter(q => q.t < .35);
    if (st.left <= 0 && st.slide === 0 && !st.over) { st.sheets++; st.ban = mkBanner('Sheet ' + (st.sheets + 1), '#7fd8ff', { z: 32, d: 1 }); SFX.swish && SFX.swish(); fresh(); } };
  /* ---------- drawing: clear plastic over a soft backdrop ---------- */
  function back() { return off(c => { const W = G.W, H = G.H, gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2a3f66'); gr.addColorStop(1, '#14223f'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const y0 = top() - 12, y1 = bot() + 6; c.fillStyle = 'rgba(200,230,255,.10)'; rr(c, 4, y0, W - 8, y1 - y0, 14); c.fill(); c.strokeStyle = 'rgba(220,240,255,.25)'; c.lineWidth = 1.5; c.stroke(); }); }
  function drawBubble(c, b, dy) { const x = b.x, y = b.y + dy, r = b.r;
    if (!b.popped) { const sh = 1 + Math.sin(G.t * 1.3 + b.ph) * .012;   /* a gentle shimmer */
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + r * .12, y + r * .2, r * .95, r * .9, 0, 0, TAU); c.fill();
      const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * sh); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.35, 'rgba(210,236,255,.28)'); gr.addColorStop(.85, 'rgba(170,210,255,.18)'); gr.addColorStop(1, 'rgba(230,245,255,.55)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * sh, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .42, r * .2, r * .11, -.6, 0, TAU); c.fill(); return; }
    const k = Math.min(1, b.t / .12);   /* popped: the plastic collapses into a creased dimple */
    c.fillStyle = `rgba(150,190,230,${.10 + .08 * k})`; c.beginPath(); c.arc(x, y, r * (1 - .1 * k), 0, TAU); c.fill();
    c.strokeStyle = 'rgba(235,245,255,.35)'; c.lineWidth = 1; c.beginPath(); const a0 = b.ph; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1; c.moveTo(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15); c.lineTo(x + Math.cos(a + .4) * r * .75, y + Math.sin(a + .4) * r * .7); } c.stroke();
    if (b.t < .12) { c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (1 + k * .5), 0, TAU); c.stroke(); } }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; if (!bg || !bg.width) bg = back(); c.drawImage(bg, 0, 0, W, H);
    const dy = st.slide > 0 ? st.slide * (H * .9) : 0; c.save(); c.beginPath(); c.rect(0, top() - 14, W, bot() - top() + 22); c.clip();
    st.B.forEach(b => drawBubble(c, b, dy)); c.fillStyle = 'rgba(255,255,255,.6)'; st.puffs.forEach(q => { c.globalAlpha = 1 - q.t / .35; c.beginPath(); c.arc(q.x, q.y + dy, 1.8, 0, TAU); c.fill(); }); c.globalAlpha = 1; c.restore();
    if (G.mode === 'motion') { const b = st.ball, R = 20, gr = c.createRadialGradient(b.x - R * .4, b.y - R * .4, 2, b.x, b.y, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#c9d2dc'); gr.addColorStop(1, '#5d6875');
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 5, b.y + 7, R, R * .8, 0, 0, TAU); c.fill(); c.fillStyle = gr; c.beginPath(); c.arc(b.x, b.y, R, 0, TAU); c.fill(); }
    scoreHud(c, ['POPPED', st.pops.toLocaleString('en-US'), '#ffffff'], G.gm === RUSH ? ['TIME', Math.ceil(st.time), st.time < 6 ? '#ff6b6b' : '#fff'] : ['SHEET', st.sheets + 1, '#7fd8ff']);
    const sb = sndBtn(); c.save(); c.fillStyle = `rgba(20,30,55,${.75 + st.btnF * .2})`; rr(c, sb.x, sb.y, sb.w, sb.h, sb.h / 2); c.fill(); c.strokeStyle = 'rgba(200,230,255,.5)'; c.lineWidth = 1.2; c.stroke();
    txt(c, 'Pop: ' + SND[sndI()] + '  ›', W / 2, sb.y + sb.h / 2 + 1, { s: 14, w: 800, c: '#e8f4ff' }); c.restore(); banner(c, st.ban); };
  g.test = { get st() { return st; }, popAll: () => st.B.forEach(b => popAt(b.x, b.y, 1)) };
  return g;
})();
