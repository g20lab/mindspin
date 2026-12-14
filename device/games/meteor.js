/* ======================= Meteor Storm: break the rocks before they hit you =======================
   A little ship in the middle of space and a storm of glowing rocks drifting through it. Shoot a rock and it breaks into
   smaller ones; the smallest shatter. Every break plays a note in key with the beat: big rocks low, small ones high, so
   breaking one rock all the way down plays a little falling-to-rising run. A gold rock gives triple shots and rings a chord.
   Steer: tilt the phone and the ship flies that way (Motion); the edges wrap round. Shoot: tap where you want the shot to
   go, or keep a finger down and the ship fires at it on the beat. In Touch the ship stays put in the middle and turns.
     Arcade   three lives, waves of rocks that grow        Blitz   two minutes, a hit only costs points */
const meteor = (() => {
  let st = null, bg = null;
  const COL = ['#3ef3ff', '#c86bff', '#ff3df0', '#7dff6a'], GOLD = '#ffe14d';
  const D = () => [{ sp: .6, n: 2, acc: 520, hp: 5 }, { sp: 1, n: 3, acc: 640, hp: 3 }, { sp: 1.35, n: 4, acc: 700, hp: 3 }][KM() ? 0 : G.diff];
  const packs = () => grid.packs(), sndI = () => cl(store.get('met_snd', 3) | 0, 0, packs().length - 1), voice = () => { const p = packs()[sndI()]; return KIT[p.v] ? p.v : 'lead'; };
  const grv = () => store.get('mus_groove', 'funk');
  const RAD = [0, 13, 24, 40];   /* by size: small, medium, big */
  const g = { music: 'always', recentre: true, id: 'meteor', n: 'Meteor Storm', hue: '#c86bff', ic: 'gmeteor', line: 'Break the glowing rocks before they hit your ship.',
    tag: 'A storm of glowing rocks drifts through space around your little ship. Shoot one and it breaks into smaller rocks, each break a note in the beat. Tilt to fly, tap to shoot.',
    how: { touch: 'Your ship stays in the middle. Tap where you want to shoot, or keep a finger down and it fires there on the beat.', motion: 'Tilt the phone to fly; the edges wrap round. Tap where you want to shoot, or keep a finger down and it fires there on the beat.' },
    best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b },
    modes: [{ n: 'Arcade', tag: 'Three lives, and every wave has more rocks.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Blitz', tag: 'Two minutes and no lives to lose: a hit only costs points.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } }] };
  g.sounds = () => packs().map(p => p.n); g.sound = sndI; g.setSound = i => store.set('met_snd', cl(i | 0, 0, packs().length - 1)); g.preview = () => { const p = packs()[sndI()]; MUS.preview(grv(), p.v, p.c); };
  /* ---------- rocks ---------- */
  function rock(size, x, y, vx, vy, gold) { const n = 9 + size * 2; return { size, x, y, vx, vy, r: RAD[size], a: Math.random() * TAU, va: rnd(-1, 1), gold: !!gold, col: gold ? GOLD : COL[(Math.random() * 3) | 0], pts: Array.from({ length: n }, () => rnd(.72, 1.05)) }; }
  function wave(n) { const d = D(), W = G.W, H = G.H, k = d.n + n - 1; st.rocks = []; st.wave = n;
    for (let i = 0; i < k; i++) { let x, y; do { x = rnd(0, W); y = rnd(0, H); } while (Math.hypot(x - st.x, y - st.y) < 170);   /* never right on top of the ship */
      const a = Math.random() * TAU, v = rnd(30, 60) * d.sp * (1 + n * .05); st.rocks.push(rock(3, x, y, Math.cos(a) * v, Math.sin(a) * v, i === 0 && n % 2 === 0)); }
    st.ban = mkBanner('Wave ' + n, '#c86bff', { z: 34, d: 1.2 }); }
  /* ---------- play ---------- */
  g.lay = () => { bg = null; };
  g.start = () => { st = { x: G.W / 2, y: G.H / 2, vx: 0, vy: 0, ang: -Math.PI / 2, aimA: -Math.PI / 2, shots: [], rocks: [], parts: [], pops: [], sc: 0, lives: 3, left: 120, wave: 0, inv: 2, triple: 0, held: null, step8: -1, fireT: 0, over: false, ban: null, stars: null, hits: 0, combo: 0, comboT: 0 };
    wave(1); if (G.mode === 'motion') recenter(); if (!MUS.M.on) MUS.setOn(true); MUS.ui(); if (!(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, grv()); MUS.layer(1, grv()); } };
  g.stop = () => { if (st) MUS.quit(); };
  function aim(p) { st.aimA = Math.atan2(p.y - st.y, p.x - st.x); }
  /* the Jam keyboard fires too (the same idea as Star Blaster): left notes shoot where you aim, right notes shoot the opposite
     way, chords fan out five, stair keys spin a ring of eight, effects a ring of sixteen */
  const shot = (a, sp) => st.shots.push({ x: st.x + Math.cos(a) * 16, y: st.y + Math.sin(a) * 16, vx: Math.cos(a) * 620 * (sp || 1) + st.vx * .5, vy: Math.sin(a) * 620 * (sp || 1) + st.vy * .5, t: 0 });
  g.onKey = (k, slid) => { if (!st || st.over || k.t !== 'fr' || k.kind === 'loop' || k.kind === 'skin') return; const a = st.aimA != null ? st.aimA : -Math.PI / 2;
    if (k.kind === 'note') shot(k.zone === 'left' ? a : a + Math.PI); else if (k.kind === 'chord') [-.4, -.2, 0, .2, .4].forEach(o => shot(a + o));
    else if (k.kind === 'rise') { if (!slid) for (let i = 0; i < 8; i++) shot(i / 8 * TAU); } else if (k.kind === 'fx') { if (!slid) for (let i = 0; i < 16; i++) shot(i / 16 * TAU, .8); } };
  function fire() { if (!st || st.over) return; const a = st.aimA, sp = st.triple > 0 ? [-.2, 0, .2] : [0]; st.ang = a;
    sp.forEach(o => st.shots.push({ x: st.x + Math.cos(a) * 16, y: st.y + Math.sin(a) * 16, vx: Math.cos(a + o) * 620 + st.vx * .5, vy: Math.sin(a + o) * 620 + st.vy * .5, t: 0 }));
    gsnd(() => tone('triangle', 1400, 700, .06, .08)); }
  g.down = p => { aim(p); st.held = p; fire(); }; g.move = p => { if (st.held) { st.held = p; aim(p); } }; g.up = () => { st.held = null; };
  function boom(x, y, col, n, v = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(40, v); st.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(.4, .9), col, s: rnd(1.5, 3.5) }); } }
  function breakRock(r, sx, sy) { r.dead = true; st.hits++; st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.2; const mult = 1 + Math.floor(st.combo / 8), pts = [0, 100, 50, 20][r.size] * mult; st.sc += pts;
    const D2 = grv(); MUS.hit(4 + ((Math.random() * 5) | 0), D2, r.size === 3 ? (KIT.upright ? 'upright' : voice()) : r.size === 2 ? voice() : (KIT.bell ? 'bell' : voice()), r.size === 3 ? -1 : r.size === 2 ? 0 : 1, 'met', 1.2, true);   /* big low, small high */
    if (r.gold) { st.triple = 8; MUS.chordHere(KIT.pad ? 'pad' : 'stab', { roll: true, gain: 1.2, fk: 'metc' }); st.ban = mkBanner('Triple shot!', GOLD, { z: 26, d: .8 }); }
    boom(r.x, r.y, r.col, 6 + r.size * 5); st.pops.push({ x: r.x, y: r.y, t: 0, s: '+' + pts, col: r.col }); buzz(r.size === 3 ? 14 : 6);
    if (r.size > 1) for (let k = 0; k < 2; k++) { const a = Math.atan2(sy, sx) + (k ? 1 : -1) * rnd(.5, 1.1), v = Math.hypot(r.vx, r.vy) * 1.25 + rnd(20, 50);
      st.rocks.push(rock(r.size - 1, r.x, r.y, Math.cos(a) * v, Math.sin(a) * v)); } }
  function hurt() { if (st.inv > 0 || st.over) return; st.inv = 2; boom(st.x, st.y, '#ff5d73', 34, 260); buzz([30, 40, 30]); st.combo = 0;
    if (G.gm === 1) { st.sc = Math.max(0, st.sc - 100); st.pops.push({ x: st.x, y: st.y - 20, t: 0, s: '−100', col: '#ff5d73' }); return; }
    st.lives--; if (st.lives <= 0) { st.over = true; const sc = st.sc; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `wave ${st.wave} · ${st.hits} rocks broken`, score: sc }), 1000); return; }
    st.x = G.W / 2; st.y = G.H / 2; st.vx = st.vy = 0; }
  const wrap = o => { const W = G.W, H = G.H, m = o.r || 6; if (o.x < -m) o.x += W + 2 * m; if (o.x > W + m) o.x -= W + 2 * m; if (o.y < -m) o.y += H + 2 * m; if (o.y > H + m) o.y -= H + 2 * m; };
  g.step = dt => { if (!st) return; stepBanner(st, dt); const d = D();
    st.inv = Math.max(0, st.inv - dt); st.triple = Math.max(0, st.triple - dt); st.comboT -= dt; if (st.comboT <= 0) st.combo = 0;
    if (G.gm === 1 && !st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; st.over = true; const sc = st.sc; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `wave ${st.wave} · ${st.hits} rocks broken`, score: sc }), 600); } }
    /* flying (Motion): the ship speeds the way the phone tilts and coasts to a stop; in Touch it stays in the middle */
    if (G.mode === 'motion' && !st.over) { st.vx += cl(MO.tx * 1.4, -1, 1) * d.acc * dt; st.vy += cl(MO.ty * 1.4, -1, 1) * d.acc * dt; const k = Math.pow(.3, dt); st.vx *= k; st.vy *= k; st.x += st.vx * dt; st.y += st.vy * dt; wrap(Object.assign(st, { r: 14 })); }
    if (!st.held) st.ang += Math.atan2(Math.sin(st.aimA - st.ang), Math.cos(st.aimA - st.ang)) * Math.min(1, dt * 10);
    /* a finger kept down fires on the beat (eighth notes), or four times a second with no beat */
    if (st.held && !st.over) { aim(st.held); if (B.on && AC) { const s8 = Math.floor((AC.currentTime - B.start) / (60 / B.bpm / 2)); if (s8 !== st.step8) { st.step8 = s8; fire(); } } else { st.fireT -= dt; if (st.fireT <= 0) { st.fireT = .25; fire(); } } }
    st.shots.forEach(s => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; wrap(s); }); st.shots = st.shots.filter(s => s.t < .9 && !s.dead);
    st.rocks.forEach(r => { r.x += r.vx * dt * d.sp; r.y += r.vy * dt * d.sp; r.a += r.va * dt; wrap(r);
      for (const s of st.shots) if (!s.dead && !r.dead && Math.hypot(s.x - r.x, s.y - r.y) < r.r + (KM() ? 6 : 2)) { s.dead = true; breakRock(r, s.vx, s.vy); }
      if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r * .85 + 10) hurt(); });
    st.rocks = st.rocks.filter(r => !r.dead);
    if (!st.rocks.length && !st.over) { const bonus = 250 * st.wave; st.sc += bonus; st.pops.push({ x: G.W / 2, y: G.H * .42, t: 0, s: 'Wave clear +' + bonus, col: '#7dffb0' }); MUS.rise(0, 0, voice(), [0, 2, 4, 5, 7, 9], grv(), 'metw'); st.inv = Math.max(st.inv, 1.5); wave(st.wave + 1); }
    st.parts.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .97; q.vy *= .97; }); st.parts = st.parts.filter(q => q.t < q.life);
    st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .8); };
  /* ---------- drawing: deep space, neon rocks ---------- */
  function sky() { return off(c => { const W = G.W, H = G.H, gr = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, '#120a2e'); gr.addColorStop(1, '#03020a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    [['rgba(200,107,255,.16)', .2, .25, .5], ['rgba(62,243,255,.10)', .85, .7, .45]].forEach(([col, x, y, r]) => { const n2 = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); n2.addColorStop(0, col); n2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = n2; c.fillRect(0, 0, W, H); });
    for (let i = 0; i < 140; i++) { c.globalAlpha = rnd(.2, .9); c.fillStyle = '#fff'; const s = Math.random() < .1 ? 2 : 1; c.fillRect(rnd(0, W), rnd(0, H), s, s); } c.globalAlpha = 1; }); }
  function drawRock(c, r) { c.save(); c.translate(r.x, r.y); c.rotate(r.a); c.beginPath(); r.pts.forEach((k, i) => { const a = i / r.pts.length * TAU; c.lineTo(Math.cos(a) * r.r * k, Math.sin(a) * r.r * k); }); c.closePath();
    c.fillStyle = r.gold ? 'rgba(80,60,10,.65)' : 'rgba(20,12,40,.75)'; c.fill(); c.shadowColor = r.col; c.shadowBlur = 14; c.strokeStyle = r.col; c.lineWidth = r.size === 3 ? 2.6 : 2; c.stroke(); c.shadowBlur = 0;
    c.globalAlpha = .35; c.lineWidth = 1; c.beginPath(); c.arc(r.r * .25, -r.r * .15, r.r * .22, 0, TAU); c.moveTo(-r.r * .2 + r.r * .12, r.r * .35); c.arc(-r.r * .2, r.r * .35, r.r * .12, 0, TAU); c.stroke(); c.restore(); }   /* craters */
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; if (!bg || !bg.width) bg = sky(); c.drawImage(bg, 0, 0, W, H);
    const live = MUS.live() && B.on && AC, pulse = live ? 1 - ((((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1) : 0;
    st.rocks.forEach(r => drawRock(c, r));
    c.save(); c.globalCompositeOperation = 'lighter'; st.shots.forEach(s => { c.fillStyle = st.triple > 0 ? GOLD : '#bff9ff'; c.beginPath(); c.arc(s.x, s.y, 2.6, 0, TAU); c.fill(); c.globalAlpha = .35; c.beginPath(); c.arc(s.x - s.vx * .012, s.y - s.vy * .012, 2, 0, TAU); c.fill(); c.globalAlpha = 1; }); c.restore();
    st.parts.forEach(q => { c.globalAlpha = 1 - q.t / q.life; c.fillStyle = q.col; c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }); c.globalAlpha = 1;
    /* the ship: a neon arrowhead, its engine glowing when it moves */
    if (!(st.inv > 0 && Math.floor(G.t * 12) % 2) && !(st.over && st.lives <= 0)) { c.save(); c.translate(st.x, st.y); c.rotate(st.ang + Math.PI / 2); const sp = Math.min(1, Math.hypot(st.vx, st.vy) / 200);
      if (sp > .1) { c.fillStyle = `rgba(255,160,80,${.4 + sp * .5})`; c.beginPath(); c.moveTo(-5, 10); c.lineTo(5, 10); c.lineTo(0, 10 + 8 + sp * 14 * Math.random()); c.closePath(); c.fill(); }
      c.shadowColor = '#3ef3ff'; c.shadowBlur = 12 + pulse * 8; c.strokeStyle = '#bff9ff'; c.fillStyle = 'rgba(62,243,255,.25)'; c.lineWidth = 2.2; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -16); c.lineTo(11, 12); c.lineTo(0, 6); c.lineTo(-11, 12); c.closePath(); c.fill(); c.stroke();
      if (st.triple > 0) { c.strokeStyle = 'rgba(255,225,77,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke(); } c.restore(); }
    if (st.held) { c.save(); c.strokeStyle = 'rgba(191,249,255,.35)'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(st.x, st.y); c.lineTo(st.held.x, st.held.y); c.stroke(); c.restore(); }   /* where the shots go */
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 15, w: 900, c: q.col, sh: 1 }));
    scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#ffe14d'], G.gm === 1 ? ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff'] : ['LIVES', '♥'.repeat(Math.max(0, st.lives)), '#ff5d73']);
    if (st.combo >= 8) txt(c, '×' + (1 + Math.floor(st.combo / 8)), W / 2, 92, { s: 16, w: 900, c: '#ffe14d', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();
