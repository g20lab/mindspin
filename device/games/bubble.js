/* ======================= Bubble Wrap: a whole screen of bubbles to pop =======================
   Pure fidget: press a bubble and it pops; slide a finger across and every bubble it crosses pops; use as many fingers as
   you like. In Motion, a heavy steel ball rolls around the sheet as you tilt the phone and pops whatever it rolls over.
   When the sheet is all popped, it slides away and a fresh one rolls in.
     Large, Medium, Small   one size of bubble, the way packing wrap comes        Mix   all three sizes together
     Pop Rush               thirty seconds: pop as many as you can
   Every pop plays the next note of a tune in the instrument picked (the same sound packs as every game), stepping through the
   scale so it sounds like music, landing on the beat when the beat is on.
   Three buttons at the bottom: Pop | Play (in Play the bubbles are the keys of an instrument: they don't pop; left to right
   climbs the scale, the top third an octave up, the bottom third down), the instrument, and
   the colour behind the plastic. There is no other keyboard: the bubbles are the keyboard. */
const bubble = (() => {
  let st = null, bg = null;
  const PENT = [0, 2, 4, 7, 9], hz = n => 130.81 * Math.pow(2, n / 12);
  const BGS = [['#2a3f66', '#14223f'], ['#4a2a66', '#1e1030'], ['#1f5a52', '#0c2925'], ['#6a2a4a', '#2c0f20'], ['#2a2a2e', '#08080a'], ['#dfe7f2', '#b9c7da']], bgI = () => cl(store.get('bub_bg', 0) | 0, 0, BGS.length - 1);
  const playing = () => !!store.get('bub_play', false), packs = () => grid.packs(), instI = () => cl(store.get('bub_inst', 0) | 0, 0, packs().length - 1), inst = () => { const p = packs()[instI()]; return KIT[p.v] ? p.v : 'lead'; };
  const RUSH = 4, RT = 30;
  /* the music buttons among the bubbles: loops (green, keep playing till tapped again), effects (pink), stairs (blue: a run up
     the scale) and chords (gold). All tuneful, in key with the beat. */
  const CK = ['rise', 'chord', 'loop', 'fx'], CC = { loop: '#7dff6a', fx: '#ff3df0', rise: '#3ef3ff', chord: '#ffe14d' };
  const LOOPS = [{ kind: 'c', v: 'pad', pat: 'x...............', gain: .5 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.4.2.0.2.', oct: 1, gain: .4 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .35 },
    { kind: 'c', v: 'rhodes', pat: '..x...x...x..x..', gain: .5 }, { kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 }, { kind: 'n', v: 'upright', pat: '0..0.4..2..0.4..', oct: -1, gain: 1 },
    { kind: 'c', v: 'strings', pat: 'x.......x.......', gain: .45 }, { kind: 'n', v: 'bell', pat: '0.1.2.3.4.5.6.7.', oct: 1, gain: .3 }, { kind: 'n', v: 'marim', pat: '7.6.5.4.3.2.1.0.', gain: .4 },
    { kind: 'n', v: 'rhodes', pat: '0.2.1.3.2.4.3.5.', gain: .4 }, { kind: 'c', v: 'organ', pat: '..x...x...x...x.', gain: .45 }];   /* the loud synth lead left out */
  const FXS = ['lyric', 'flare', 'swell', 'sparkle'], RISES = [[0, 1, 2, 3], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 2, 4, 7]];
  const def = () => store.get('mus_groove', 'funk');
  function ctrlPress(b) { if (!MUS.M.on) MUS.setOn(true); const D = def(), v = inst(), j = b.cj; b.fl = 1; buzz(8);
    if (b.ctrl === 'loop') { const sp = Object.assign({}, LOOPS[j % LOOPS.length]); if (!KIT[sp.v]) sp.v = v; MUS.riff('bubl' + j, D, sp); }
    else if (b.ctrl === 'fx') { const f = FXS[j % FXS.length]; if (f === 'swell') MUS.chordHere(KIT.pad ? 'pad' : 'stab', { roll: true, gain: 1.1, fk: 'bubf' }); else if (f === 'sparkle') MUS.rise((Math.random() * 5) | 0, 1, KIT.bell ? 'bell' : v, [0, 2, 4, 7, 9, 7], D, 'bubf'); else MUS.solo(f, 0, D, v); }
    else if (b.ctrl === 'rise') MUS.rise(j % 5, 0, v, RISES[j % RISES.length], D, 'bubr');
    else MUS.chordHere(KIT.stab ? 'stab' : v, { roll: j % 2 === 1, gain: 1.1, fk: 'bubc' }); }
  const ctrlOn = b => b.ctrl === 'loop' && MUS.riffOn('bubl' + b.cj);
  /* the beat along the top, the same four parts as every game: drums, bass, chords, tune */
  const PARTC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], parts = () => PARTC.map((col, i) => ({ i, col, x: 10 + i * 42, y: (G.hudY || 64) - 12, w: 36, h: 36 }));
  const g = { music: 'always', id: 'bubble', n: 'Bubble Wrap', hue: '#7fd8ff', ic: 'gbubble', multi: true, line: 'A whole screen of bubble wrap. Pop away.',
    tag: 'A sheet of bubble wrap that never runs out. Press to pop, slide to pop a row, use every finger. Tilt the phone and a steel ball rolls over the bubbles too. Pick the pop sound you like best.',
    how: { touch: 'Press a bubble to pop it, or slide a finger across to pop a whole row. Use as many fingers as you like.', motion: 'Tilt the phone to roll the steel ball over the bubbles. Your fingers pop them too: press, or slide across.' },
    modes: [{ n: 'Large', tag: 'Big fat bubbles with deep pops.' }, { n: 'Medium', tag: 'The usual bubbles.' }, { n: 'Small', tag: 'Little bubbles that crackle.' },
      { n: 'Mix', tag: 'Large, medium and small bubbles together.' },
      { n: 'Pop Rush', tag: 'Thirty seconds. Pop as many bubbles as you can.', best: { fmt: b => 'Best: ' + b + ' pops', better: (a, b) => a > b } }],
    best: { fmt: b => 'Best: ' + b + ' pops', better: (a, b) => a > b } };
  g.sounds = () => packs().map(p => p.n); g.sound = () => instI(); g.setSound = i => store.set('bub_inst', cl(i | 0, 0, packs().length - 1)); g.preview = () => { const p = packs()[instI()]; MUS.preview(def(), p.v, p.c); };   /* the same sound packs as every game */
  /* ---------- the sheet ---------- */
  const top = () => (G.hudY || 64) + 34, bot = () => G.H;   /* the bubbles fill everything under the beat buttons, right to the edges */
  const SZ = [27, 17, 10];   /* large, medium, small */
  function sheet() { const W = G.W, y0 = top(), y1 = bot(), B = [], m = G.gm === RUSH ? 1 : G.gm;
    /* the music buttons stand in two columns down each side, like the side panels of every game, the bubbles' own size
       (at most medium); the middle of the screen is all bubbles. Each side: an outer column of stairs and chords taking turns,
       an inner one of chords and stairs with a loop or an effect every other row */
    const cr = Math.min(SZ[m === 3 ? 1 : m], 17), cs = cr * 2 + 4, yTop = y0 + cr + 2, yEnd = y1 - 56 - cr; let nc = 0;
    for (let sd = 0; sd < 2; sd++) for (let col = 0; col < 2; col++) for (let i = 0, y = yTop + (col ? cs / 2 : 0); y <= yEnd; i++, y += cs) {
      const x = sd ? W - 4 - cr - col * (cs - 2) : 4 + cr + col * (cs - 2), kind = col === 0 ? (i % 2 ? 'chord' : 'rise') : (i % 4 === 1 ? (i % 8 === 1 ? 'loop' : 'fx') : i % 2 ? 'rise' : 'chord');
      B.push({ x, y, r: cr, z: 2, ctrl: kind, cj: nc++ }); }
    const xL = 8 + cr * 2 + (cs - 2) + 2, xR = W - xL;   /* the bubbles fill between the two side panels */
    if (m === 3) {   /* mix: large bubbles first, then medium, then small ones in the gaps, like real mixed wrap */
      [[0, 900], [1, 2500], [2, 6000]].forEach(([z, tries]) => { const r = SZ[z]; for (let i = 0; i < tries; i++) { const x = rnd(xL + r, xR - r), y = rnd(y0 + r, y1 + r * .4);
        if (B.every(b => Math.hypot(b.x - x, b.y - y) > b.r + r + 3)) B.push({ x, y, r, z }); } }); }
    else { const r = SZ[m], dx = r * 2 + 4, dy = dx * .866, cols = Math.max(1, Math.floor((xR - xL - dx / 2 - 2 * r) / dx) + 1), x0 = (xL + xR) / 2 - ((cols - 1) * dx + dx / 2) / 2;
      for (let row = 0, y = y0 + r; y - r <= y1; row++, y += dy) for (let c = 0; c < cols - (row % 2 ? 1 : 0) + (row % 2 ? 1 : 0); c++) { const x = x0 + c * dx + (row % 2 ? dx / 2 : 0); if (x + r > xR + 2) continue; B.push({ x, y, r, z: m }); } }
    /* each bubble's note when played: up the scale left to right, two steps higher each row up; big bubbles an octave lower, small ones higher */
    const yM = Math.max(...B.map(b => b.y)), cw = 26;
    B.forEach((b, i) => { b.popped = false; b.t = 0; b.i = i; b.ph = Math.random() * TAU; b.fl = 0;
      const col = Math.floor((b.x - 6) / (m === 3 ? 40 : b.r * 2 + 4)), row = Math.round((yM - b.y) / ((b.r * 2 + 4) * .866 || cw)); b.k = m === 3 ? Math.floor((b.x / G.W) * 7) + Math.floor((yM - b.y) / 120) * 2 : col + row * 2;
      /* Play: like a keyboard laid across the screen: left to right climbs the scale (ten notes, two octaves), the top third an octave higher, the bottom third lower */
      b.k = cl(Math.floor(b.x / G.W * 10), 0, 9); b.ob = b.y < y0 + (y1 - y0) / 3 ? 1 : b.y > y0 + (y1 - y0) * 2 / 3 ? -1 : 0; b.n = PENT[b.k % 5] + 12 * (b.ob + 1 + Math.floor(b.k / 5)); });
    return B; }
  function fresh() { st.B = sheet(); st.left = st.B.filter(b => !b.ctrl).length; st.slide = 1; }
  /* ---------- the pop ---------- */
  /* a pop: the snap of the plastic, and the next note of a tune in the instrument picked. The notes walk the scale a step or
     two at a time (never a random jump), big bubbles an octave down and small ones up, and with the beat on they land on it */
  const WALK = [1, 1, -1, 1, 2, -1, -1, 1, -2, 1, 1, -1];
  function pop(b, vel) { const r = b.r, v = Math.min(1, vel || 1), big = cl((r - 8) / 26, 0, 1);
    gsnd(() => { hiss('highpass', 2600 - big * 1200, null, .04, .55 * v, 0, .8); tone('sine', 200 - big * 90, 70, .06, .25 * v); });
    if (!MUS.M.on) MUS.setOn(true); st.wi = (st.wi + 1) % WALK.length; let w = st.walk + WALK[st.wi]; if (w < 0 || w > 9) w = st.walk - WALK[st.wi]; st.walk = w;
    MUS.hit(4 + w % 5, def(), inst(), (b.z === 0 ? -1 : b.z === 2 ? 1 : 0) + Math.floor(w / 5), 'bubn', .95 * v, !(B.on && MUS.live()));
    buzz(r > 22 ? 9 : 5); }
  /* Play: the bubble under the finger plays its note (once per touch of it); it lights up and gives a little */
  function keyAt(x, y, id) { if (!st || st.slide > .2) return; const b = st.B.find(q => !q.ctrl && Math.hypot(q.x - x, q.y - y) < q.r + 2); if (!b) { st.lastK[id] = -1; return; } if (st.lastK[id] === b.i) return; st.lastK[id] = b.i;
    if (!MUS.M.on) MUS.setOn(true); const d = ((b.k % 5) + 5) % 5, o = cl(b.ob + Math.floor(b.k / 5), -1, 2); MUS.hit(4 + d, store.get('mus_groove', 'funk'), inst(), o, 'bub' + b.i, 1.15, true); b.fl = 1; st.notes++; buzz(4); }
  function popAt(x, y, vel, id) { if (playing()) return keyAt(x, y, id || 'a'); if (!st || st.slide > .2) return; for (const b of st.B) if (!b.ctrl && !b.popped && Math.hypot(b.x - x, b.y - y) < b.r + 2) { b.popped = true; b.t = 0; st.left--; st.pops++; pop(b, vel);
      for (let i = 0; i < 5; i++) { const a = Math.random() * TAU; st.puffs.push({ x: b.x, y: b.y, vx: Math.cos(a) * rnd(30, 90), vy: Math.sin(a) * rnd(30, 90), t: 0 }); } } }
  /* the finger's path: everything along it pops, not just where the finger was sampled */
  function along(a, b, id) { if (!a) return popAt(b.x, b.y, 1, id); const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / 6)); for (let i = 1; i <= n; i++) popAt(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, .8, id); }
  /* the three buttons along the bottom: Pop | Play, the sound, the colour */
  const btns = () => { const y = G.H - 46, h = 34, W = G.W; return [{ k: 'mode', x: 10, y, w: 104, h }, { k: 'snd', x: 122, y, w: W - 122 - 58, h }, { k: 'bg', x: W - 48, y, w: 38, h }]; };
  const btnAt = p => btns().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y - 4 && p.y <= b.y + b.h + 4);
  function tapBtn(b) { st.btnF = 1;
    if (b.k === 'mode') { store.set('bub_play', !playing()); st.lastK = {}; toast(playing() ? 'Play: the bubbles are keys' : 'Pop', 900); }
    else if (b.k === 'snd') { store.set('bub_inst', (instI() + 1) % packs().length); if (!MUS.M.on) MUS.setOn(true); MUS.hit(6, def(), inst(), 0, 'bubp', 1.1, true); }
    else { store.set('bub_bg', (bgI() + 1) % BGS.length); bg = null; } buzz(6); }
  function press(p, id) { const b = btnAt(p); if (b) return tapBtn(b);
    const pt = parts().find(q => Math.hypot(p.x - q.x - q.w / 2, p.y - q.y - q.h / 2) < q.w / 2 + 4); if (pt) { if (!MUS.M.on) MUS.setOn(true); MUS.layer(pt.i, def()); buzz(8); return; }   /* a beat part on or off */
    const cb = st.B.find(q => q.ctrl && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 6); if (cb) return ctrlPress(cb); st.fing[id] = p; st.lastK[id] = -1; popAt(p.x, p.y, 1, id); }
  g.down = p => press(p, 'a'); g.move = p => { if (st.fing.a) { along(st.fing.a, p, 'a'); st.fing.a = p; } }; g.up = () => { delete st.fing.a; };
  g.down2 = (p, id) => press(p, id); g.move2 = (p, id) => { if (st.fing[id]) { along(st.fing[id], p, id); st.fing[id] = p; } }; g.up2 = (p, id) => { delete st.fing[id]; };
  g.lay = () => { bg = null; if (st) fresh(); };
  g.start = () => { st = { walk: 4, wi: 0, lastK: {}, notes: 0, B: [], pops: 0, sheets: 0, left: 0, slide: 0, puffs: [], fing: {}, ball: { x: G.W / 2, y: (top() + bot()) / 2, vx: 0, vy: 0 }, time: RT, over: false, ban: null, btnF: 0 };
    fresh(); st.slide = 0; if (G.mode === 'motion') recenter(); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.btnF = Math.max(0, st.btnF - dt * 3);
    if (st.slide > 0) st.slide = Math.max(0, st.slide - dt * 2.2);
    if (G.gm === RUSH && !st.over) { st.time -= dt; if (st.time <= 0) { st.time = 0; st.over = true; const n = st.pops; setTimeout(() => G.end({ head: n + ' pops', sub: 'in thirty seconds', score: n }), 600); } }
    /* the steel ball (Motion): rolls downhill as the phone tilts, bounces off the edges, pops what it rolls over */
    if (G.mode === 'motion') { const b = st.ball, R = 20, a = 1500; b.vx += cl(MO.tx, -1, 1) * a * dt; b.vy += cl(MO.ty, -1, 1) * a * dt; b.vx *= Math.pow(.35, dt); b.vy *= Math.pow(.35, dt);
      const px = b.x, py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .5; } if (b.x > G.W - R) { b.x = G.W - R; b.vx = -Math.abs(b.vx) * .5; }
      if (b.y < top() + R - 20) { b.y = top() + R - 20; b.vy = Math.abs(b.vy) * .5; } if (b.y > bot() - R + 10) { b.y = bot() - R + 10; b.vy = -Math.abs(b.vy) * .5; }
      if (Math.hypot(b.vx, b.vy) > 40) along({ x: px, y: py }, b, 'ball'); }
    st.B.forEach(b => { if (b.popped) b.t += dt; b.fl = Math.max(0, b.fl - dt * 2.5); });
    st.puffs.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; }); st.puffs = st.puffs.filter(q => q.t < .35);
    if (!playing() && st.left <= 0 && st.slide === 0 && !st.over) { st.sheets++; st.ban = mkBanner('Sheet ' + (st.sheets + 1), '#7fd8ff', { z: 32, d: 1 }); SFX.swish && SFX.swish(); fresh(); } };
  /* ---------- drawing: clear plastic over a soft backdrop ---------- */
  function back() { return off(c => { const W = G.W, H = G.H, gr = c.createLinearGradient(0, 0, W, H), cc = BGS[bgI()]; gr.addColorStop(0, cc[0]); gr.addColorStop(1, cc[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(200,230,255,.10)'; c.fillRect(0, top() - 4, W, H); }); }
  function drawCtrl(c, b, x, y) { const col = CC[b.ctrl], on = ctrlOn(b), r = b.r * (b.z === 2 ? 1 : .78), f = Math.max(b.fl, on ? .55 + .25 * Math.sin(G.t * 5 + b.cj) : 0);
    c.save(); c.shadowColor = col; c.shadowBlur = 8 + f * 14; c.fillStyle = f > .05 ? col : 'rgba(14,20,38,.82)'; c.globalAlpha = f > .05 ? .55 + f * .4 : 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; c.shadowBlur = 0;
    c.strokeStyle = col; c.lineWidth = 2; c.stroke(); const ic = f > .3 ? '#0e1426' : col, q = r * .45; c.strokeStyle = ic; c.fillStyle = ic; c.lineWidth = Math.max(1.6, r * .14); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (b.ctrl === 'loop') { c.arc(x, y, q, -.4, TAU - 1.2); c.stroke(); c.beginPath(); c.moveTo(x + q * .95, y - q * .55); c.lineTo(x + q * 1.05, y + q * .05); c.lineTo(x + q * .45, y - q * .1); c.stroke(); }   /* the loop circle */
    else if (b.ctrl === 'rise') { c.moveTo(x - q, y + q * .6); c.lineTo(x - q * .33, y + q * .6); c.lineTo(x - q * .33, y); c.lineTo(x + q * .33, y); c.lineTo(x + q * .33, y - q * .6); c.lineTo(x + q, y - q * .6); c.stroke(); }   /* stairs */
    else if (b.ctrl === 'chord') { [-1, 0, 1].forEach(d => { c.moveTo(x - q, y + d * q * .55); c.lineTo(x + q, y + d * q * .55); }); c.stroke(); }   /* a chord */
    else { for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4 - Math.PI / 2, L = a % 2 ? q * .5 : q * 1.05; c.lineTo(x + Math.cos(t) * L, y + Math.sin(t) * L); } c.closePath(); c.fill(); }   /* an effect: a four-point star */
    c.restore(); }
  function drawBubble(c, b, dy) { const x = b.x, y = b.y + dy, r = b.r; if (b.ctrl) return drawCtrl(c, b, x, y);
    if (b.fl > 0) { const hue = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'][((b.k % 5) + 5) % 5]; c.save(); c.globalAlpha = b.fl * .8; c.fillStyle = hue; c.shadowColor = hue; c.shadowBlur = 18; c.beginPath(); c.arc(x, y, r * (1 - b.fl * .08), 0, TAU); c.fill(); c.restore(); }   /* played: it lights up in its note's colour */
    if (!b.popped) { const sh = 1 + Math.sin(G.t * 1.3 + b.ph) * .012 - b.fl * .06;   /* a gentle shimmer; pressed in a little when played */
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + r * .12, y + r * .2, r * .95, r * .9, 0, 0, TAU); c.fill();
      const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * sh); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(.35, 'rgba(210,236,255,.28)'); gr.addColorStop(.85, 'rgba(170,210,255,.18)'); gr.addColorStop(1, 'rgba(230,245,255,.55)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * sh, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .42, r * .2, r * .11, -.6, 0, TAU); c.fill(); return; }
    const k = Math.min(1, b.t / .12);   /* popped: the plastic collapses into a creased dimple */
    c.fillStyle = `rgba(150,190,230,${.10 + .08 * k})`; c.beginPath(); c.arc(x, y, r * (1 - .1 * k), 0, TAU); c.fill();
    c.strokeStyle = 'rgba(235,245,255,.35)'; c.lineWidth = 1; c.beginPath(); const a0 = b.ph; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.1; c.moveTo(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15); c.lineTo(x + Math.cos(a + .4) * r * .75, y + Math.sin(a + .4) * r * .7); } c.stroke();
    if (b.t < .12) { c.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (1 + k * .5), 0, TAU); c.stroke(); } }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; if (!bg || !bg.width) bg = back(); c.drawImage(bg, 0, 0, W, H);
    const dy = st.slide > 0 ? st.slide * (H * .9) : 0; c.save(); c.beginPath(); c.rect(0, top() - 4, W, H); c.clip();
    st.B.forEach(b => drawBubble(c, b, dy)); c.fillStyle = 'rgba(255,255,255,.6)'; st.puffs.forEach(q => { c.globalAlpha = 1 - q.t / .35; c.beginPath(); c.arc(q.x, q.y + dy, 1.8, 0, TAU); c.fill(); }); c.globalAlpha = 1; c.restore();
    if (G.mode === 'motion') { const b = st.ball, R = 20, gr = c.createRadialGradient(b.x - R * .4, b.y - R * .4, 2, b.x, b.y, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, '#c9d2dc'); gr.addColorStop(1, '#5d6875');
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(b.x + 5, b.y + 7, R, R * .8, 0, 0, TAU); c.fill(); c.fillStyle = gr; c.beginPath(); c.arc(b.x, b.y, R, 0, TAU); c.fill(); }
    /* no score: the beat's four parts along the top instead (and the loop pedal and mixer in the bar above); Pop Rush shows its clock */
    parts().forEach(t => { const on = MUS.live() && MUS.layerOn(t.i), cx = t.x + t.w / 2, cy = t.y + t.h / 2; c.save(); c.fillStyle = on ? t.col : 'rgba(14,20,38,.85)'; c.shadowColor = t.col; c.shadowBlur = on ? 12 : 0; c.beginPath(); c.arc(cx, cy, t.w / 2, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : t.col; c.lineWidth = 1.6; c.stroke(); const ic = on ? '#0e1426' : t.col, q = 8; c.strokeStyle = ic; c.fillStyle = ic; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
      if (t.i === 0) { c.ellipse(cx, cy - q * .45, q, q * .35, 0, 0, TAU); c.moveTo(cx - q, cy - q * .45); c.lineTo(cx - q, cy + q * .45); c.ellipse(cx, cy + q * .45, q, q * .35, 0, Math.PI, 0, true); c.lineTo(cx + q, cy - q * .45); c.stroke(); }
      else if (t.i === 1) { c.arc(cx, cy, q, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, q * .45, 0, TAU); c.fill(); }
      else if (t.i === 2) { [-1, 0, 1].forEach(k => { c.moveTo(cx - q, cy + k * q * .55); c.lineTo(cx + q, cy + k * q * .55); }); c.stroke(); }
      else { c.arc(cx - q * .35, cy + q * .55, q * .42, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + q * .05, cy + q * .5); c.lineTo(cx + q * .05, cy - q); c.quadraticCurveTo(cx + q * .4, cy - q * .5, cx + q * .8, cy - q * .55); c.stroke(); } c.restore(); });
    if (G.gm === RUSH) txt(c, Math.ceil(st.time) + 's · ' + st.pops + ' pops', W - 14, (G.hudY || 64) + 6, { s: 16, w: 900, a: 'right', c: st.time < 6 ? '#ff6b6b' : '#fff', sh: 1 });
    btns().forEach(b => { c.save(); c.fillStyle = `rgba(14,20,38,${.8 + st.btnF * .15})`; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.strokeStyle = 'rgba(200,230,255,.5)'; c.lineWidth = 1.2; c.stroke(); const cy = b.y + b.h / 2 + 1;
      if (b.k === 'mode') { const on = playing(), hw = b.w / 2; c.fillStyle = '#7fd8ff'; rr(c, b.x + (on ? hw : 0) + 3, b.y + 3, hw - 6, b.h - 6, (b.h - 6) / 2); c.fill();
        txt(c, 'Pop', b.x + hw / 2, cy, { s: 13, w: 800, c: on ? '#e8f4ff' : '#0e1426' }); txt(c, 'Play', b.x + hw * 1.5, cy, { s: 13, w: 800, c: on ? '#0e1426' : '#e8f4ff' }); }
      else if (b.k === 'snd') txt(c, '♪ ' + packs()[instI()].n + '  ›', b.x + b.w / 2, cy, { s: 13, w: 800, c: '#e8f4ff' });
      else { const cc = BGS[bgI()]; c.fillStyle = cc[0]; c.beginPath(); c.arc(b.x + b.w / 2, b.y + b.h / 2, 11, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      c.restore(); });
    banner(c, st.ban); };
  g.test = { get st() { return st; }, popAll: () => st.B.forEach(b => popAt(b.x, b.y, 1)) };
  return g;
})();
