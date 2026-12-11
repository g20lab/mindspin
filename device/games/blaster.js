/* ======================= Star Blaster: a space shooter that plays music =======================
   A Galaga-style shooter. Waves of glowing coloured pieces swoop in from the top of the screen, settle into a formation and
   take turns diving at your ship. Your ship fires on the beat by itself (tap for an extra shot). Every piece you break plays
   its note, in key with the beat, so clearing a wave plays a melody: each column is a note of the scale, each row higher.
   Special pieces: a loop (the loop circle) brings a part into the song, a chord (three lines) rings out a chord, a star gives
   you triple shots for a while. A diving piece that hits your ship costs a life.
     Arcade   three lives, endless waves, each one faster and bolder
     Blitz    two minutes, no lives to lose (a hit costs points): score as much as you can
   Steer by tilting the phone (or drag a finger). The music button picks the beat and the sound. */
const blaster = (() => {
  let st = null, bg = null;
  const NOTEC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'], SPEC = { loop: '#7dff6a', chord: '#ffe14d', star: '#ffffff' };
  const LOOPS = [{ kind: 'n', v: 'upright', pat: '0..0..4.0...7.4.', oct: -1, gain: 1 }, { kind: 'c', v: 'stab', pat: '..x...x...x...x.', gain: .4 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.9.7.4.2.', oct: 1, gain: .32 },
    { kind: 'h', v: 'shaker', pat: 'x.xxx.xxx.xxx.xx', gain: .45 }, { kind: 'c', v: 'pad', pat: 'x.......x.......', gain: .36 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .3 }, { kind: 'h', v: 'congaO', pat: 'x..x..x...x.x...', gain: .55 }];
  const D = () => [{ dive: 3.2, speed: .8, shots: 0, form: 4 }, { dive: 2.1, speed: 1, shots: .25, form: 5 }, { dive: 1.4, speed: 1.2, shots: .5, form: 5 }][KM() ? 0 : G.diff];
  const packs = () => grid.packs(), sndI = () => cl(store.get('blast_snd', 3) | 0, 0, packs().length - 1), voice = () => { const p = packs()[sndI()]; return KIT[p.v] ? p.v : 'lead'; };
  const grv = () => store.get('mus_groove', 'funk');
  const g = { music: 'always', recentre: true, id: 'blaster', n: 'Star Blaster', hue: '#3ef3ff', ic: 'gblast', line: 'Break the glowing pieces swooping down: every hit plays a note.',
    tag: 'Waves of glowing pieces swoop in and dive at your ship. Your ship fires on the beat; every piece you break plays its note, so clearing a wave plays a melody. Loops, chords and triple shots hide among them.',
    how: { touch: 'Drag a finger left and right to steer. Your ship fires on the beat by itself; tap for an extra shot.', motion: 'Tilt the phone left and right to steer. Your ship fires on the beat by itself; tap for an extra shot.' },
    best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b },
    modes: [{ n: 'Arcade', tag: 'Three lives and endless waves, each one faster. How far can you go?', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Blitz', tag: 'Two minutes and no lives to lose: a hit only costs points. Score as much as you can.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } }] };
  g.sounds = () => packs().map(p => p.n); g.sound = sndI; g.setSound = i => store.set('blast_snd', cl(i | 0, 0, packs().length - 1)); g.preview = () => { const p = packs()[sndI()]; MUS.preview(grv(), p.v, p.c); };
  /* ---------- the waves ---------- */
  function wave(n) { const W = G.W, cols = 7, rows = Math.min(5, 3 + Math.floor(n / 2)), top = 138, P = [], sp = Math.min(W * .12, 52), x0 = W / 2 - sp * (cols - 1) / 2;
    const specials = new Map([[Math.floor(Math.random() * cols * rows), 'loop'], [Math.floor(Math.random() * cols * rows), 'chord'], [Math.floor(Math.random() * cols * rows), 'star']]);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, kind = specials.get(i) || 'note', nt = c + (rows - 1 - r) * 2, side = c < cols / 2 ? -1 : 1;
      P.push({ i, kind, n: nt, col: kind === 'note' ? NOTEC[nt % 5] : SPEC[kind], shape: (r + n) % 4, hx: x0 + c * sp, hy: top + r * sp * .82, x: W / 2 + side * W * .7, y: -40, sx: W / 2 + side * W * .7, sy: -40,
        cx: W / 2 + side * W * (.1 + Math.random() * .3), cy: G.H * (.35 + Math.random() * .2), state: 'enter', t: -(r * .35 + (side < 0 ? c : cols - c) * .08), r: sp * .36, hp: 1 }); }
    st.pieces = P; st.wave = n; st.ban = mkBanner('Wave ' + n, '#3ef3ff', { z: 34, d: 1.2 }); st.diveT = D().dive * 1.5; }
  /* ---------- the stars ---------- */
  function sky() { return off(c => { const W = G.W, H = G.H, gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#02010a'); gr.addColorStop(.5, '#0b0730'); gr.addColorStop(1, '#1a0b3a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    [['rgba(140,60,255,.22)', .25, .3, .55], ['rgba(255,61,240,.14)', .8, .55, .5], ['rgba(62,243,255,.12)', .45, .8, .45]].forEach(([col, x, y, r]) => { const n2 = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); n2.addColorStop(0, col); n2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = n2; c.fillRect(0, 0, W, H); });   /* nebulae */
    const px = W * .86, py = H * .2, pr = W * .09, pg = c.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr); pg.addColorStop(0, '#ffb86b'); pg.addColorStop(1, '#5a2a6b'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();   /* a ringed planet */
    c.strokeStyle = 'rgba(255,220,180,.55)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .45, -.35, 0, TAU); c.stroke(); }); }
  const mkStars = () => [0, 1, 2].map(l => Array.from({ length: [60, 35, 18][l] }, () => ({ x: Math.random() * G.W, y: Math.random() * G.H, tw: Math.random() * 6 })));
  /* ---------- play ---------- */
  g.lay = () => { bg = null; };
  g.start = () => { st = { x: G.W / 2, tx: G.W / 2, fx: null, bullets: [], foes: [], parts: [], pieces: [], pops: [], sc: 0, lives: 3, left: 120, wave: 0, combo: 0, comboT: 0, triple: 0, inv: 0, fireT: 0, step8: -1, over: false, ban: null, stars: mkStars(), loopN: 0, hits: 0 };
    wave(1); if (G.mode === 'motion') recenter(); if (!MUS.M.on) MUS.setOn(true); MUS.ui(); if (!(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, grv()); MUS.layer(1, grv()); } };   /* a beat to shoot to */
  g.stop = () => { if (st) MUS.quit(); };
  g.down = p => { st.fx = p.x; fire(true); }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  function fire(tap) { if (!st || st.over) return; if (tap && st.tapT > 0) return; if (tap) st.tapT = .12; const y = G.H - 104, sh = st.triple > 0 ? [-.22, 0, .22] : [0];
    sh.forEach(a => st.bullets.push({ x: st.x, y, vx: Math.sin(a) * 700, vy: -Math.cos(a) * 900 })); }
  function boom(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 220; st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: .5 + Math.random() * .5, col, s: 2 + Math.random() * 4, rot: Math.random() * 6 }); } }
  function hit(p) { p.dead = true; st.hits++; const D2 = grv(); st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.2; const mult = 1 + Math.floor(st.combo / 6), pts = (p.state === 'dive' ? 25 : 10) * mult; st.sc += pts;
    MUS.hit(4 + p.n % 5, D2, voice(), Math.floor(p.n / 5), 'bl' + p.i, 1.25, true);   /* its note */
    if (p.kind === 'loop') { const sp = LOOPS[st.loopN++ % LOOPS.length], s2 = Object.assign({}, sp, { v: KIT[sp.v] ? sp.v : 'lead' }); MUS.riff('blp' + (st.loopN % 4), D2, s2); st.ban = mkBanner('Loop!', SPEC.loop, { z: 26, d: .7 }); }
    else if (p.kind === 'chord') { MUS.chordHere(KIT.pad ? 'pad' : 'stab', { roll: true, gain: 1.2, fk: 'blc' }); }
    else if (p.kind === 'star') { st.triple = 8; st.ban = mkBanner('Triple shot!', '#fff', { z: 26, d: .8 }); MUS.rise(0, 1, KIT.bell ? 'bell' : voice(), [0, 2, 4, 7], D2, 'bls'); }
    boom(p.x, p.y, p.col, 14); st.pops.push({ x: p.x, y: p.y, t: 0, s: '+' + pts, col: p.col }); buzz(6); }
  function hurt() { if (st.inv > 0) return; st.inv = 1.6; boom(st.x, G.H - 90, '#ff5d73', 30); buzz([30, 40, 30]); SFX.drop && SFX.drop(); st.combo = 0;
    if (G.gm === 1) { st.sc = Math.max(0, st.sc - 50); st.pops.push({ x: st.x, y: G.H - 120, t: 0, s: '−50', col: '#ff5d73' }); return; }
    st.lives--; if (st.lives <= 0) end(); }
  function end() { if (st.over) return; st.over = true; const sc = st.sc; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `wave ${st.wave} · ${st.hits} pieces broken`, score: sc }), 900); }
  g.step = dt => { if (!st) return; stepBanner(st, dt); const W = G.W, H = G.H, d = D();
    /* the ship */
    st.tx = G.mode === 'motion' ? W / 2 + cl(MO.tx * 1.6, -1, 1) * W * .45 : st.fx != null ? st.fx : st.tx; st.x += (cl(st.tx, 24, W - 24) - st.x) * Math.min(1, dt * 10);
    st.inv = Math.max(0, st.inv - dt); st.triple = Math.max(0, st.triple - dt); st.tapT = Math.max(0, (st.tapT || 0) - dt); st.comboT -= dt; if (st.comboT <= 0) st.combo = 0;
    if (G.gm === 1 && !st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; end(); } }
    /* firing on the beat: every eighth note (or four times a second without a beat) */
    if (B.on && AC) { const s8 = Math.floor((AC.currentTime - B.start) / (60 / B.bpm / 2)); if (s8 !== st.step8) { st.step8 = s8; fire(false); } } else { st.fireT -= dt; if (st.fireT <= 0) { st.fireT = .25; fire(false); } }
    st.bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; }); st.bullets = st.bullets.filter(b => b.y > -20 && b.x > -20 && b.x < W + 20 && !b.dead);
    /* the pieces: swoop in, hold formation (swaying), and take turns diving */
    const sway = Math.sin(G.t * .6) * W * .05; let alive = 0;
    st.pieces.forEach(p => { if (p.dead) return; alive++; p.t += dt * d.speed;
      if (p.state === 'enter') { const k = cl(p.t / 1.4, 0, 1), e = k * k * (3 - 2 * k), a = 1 - e; if (p.t < 0) return;
        p.x = a * a * p.sx + 2 * a * e * p.cx + e * e * (p.hx + sway); p.y = a * a * p.sy + 2 * a * e * p.cy + e * e * p.hy; if (k >= 1) p.state = 'form'; }
      else if (p.state === 'form') { p.x += (p.hx + sway - p.x) * Math.min(1, dt * 4); p.y += (p.hy + Math.sin(G.t * 2 + p.i) * 3 - p.y) * Math.min(1, dt * 4); }
      else if (p.state === 'dive') { p.dt += dt * d.speed; p.y += (180 + st.wave * 12) * dt * d.speed; p.x += (Math.sin(p.dt * 3 + p.i) * 160 + (st.x - p.x) * .9) * dt;
        if (d.shots && !p.shot && p.y > H * .4 && Math.random() < d.shots * dt * 3) { p.shot = true; st.foes.push({ x: p.x, y: p.y, vy: 260 }); }
        if (p.y > H + 30) { p.state = 'enter'; p.t = 0; p.sx = p.x; p.sy = -40; p.cx = p.hx; p.cy = H * .3; } }
      if (p.state !== 'enter' || p.t > 0) { for (const b of st.bullets) if (!b.dead && Math.abs(b.x - p.x) < p.r + 4 && Math.abs(b.y - p.y) < p.r + 8) { b.dead = true; hit(p); break; } }
      if (!p.dead && p.state === 'dive' && Math.hypot(p.x - st.x, p.y - (H - 92)) < p.r + 18) { p.dead = true; boom(p.x, p.y, p.col, 12); hurt(); } });
    st.diveT -= dt; if (st.diveT <= 0) { st.diveT = d.dive * (.6 + Math.random() * .8) / (1 + st.wave * .06); const f = st.pieces.filter(p => !p.dead && p.state === 'form'); if (f.length) { const p = f[(Math.random() * f.length) | 0]; p.state = 'dive'; p.dt = 0; } }
    st.foes.forEach(f => { f.y += f.vy * dt; if (!f.dead && Math.hypot(f.x - st.x, f.y - (H - 92)) < 18) { f.dead = true; hurt(); } }); st.foes = st.foes.filter(f => f.y < H + 20 && !f.dead);
    if (!alive && !st.over) { const bonus = 100 * st.wave; st.sc += bonus; st.pops.push({ x: W / 2, y: H * .45, t: 0, s: 'Wave clear +' + bonus, col: '#7dffb0' }); MUS.rise(0, 0, voice(), [0, 2, 4, 5, 7, 9], grv(), 'blw'); wave(st.wave + 1); }
    st.parts.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .97; q.vy *= .97; q.rot += dt * 6; }); st.parts = st.parts.filter(q => q.t < q.life);
    st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .8);
    st.stars.forEach((L, l) => L.forEach(s => { s.y += [18, 46, 110][l] * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } })); };
  function shape(c, p, r) { c.beginPath(); if (p.kind === 'star') { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * .45 : r; c.lineTo(p.x + Math.cos(a) * rr2, p.y + Math.sin(a) * rr2); } c.closePath(); return; }
    if (p.shape === 1) { c.moveTo(p.x, p.y - r); c.lineTo(p.x + r, p.y); c.lineTo(p.x, p.y + r); c.lineTo(p.x - r, p.y); c.closePath(); }
    else if (p.shape === 2) { for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } c.closePath(); }
    else if (p.shape === 3) c.arc(p.x, p.y, r * .92, 0, TAU); else rr(c, p.x - r * .85, p.y - r * .85, r * 1.7, r * 1.7, r * .35); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; if (!bg || !bg.width) bg = sky(); c.drawImage(bg, 0, 0, W, H);
    const live = MUS.live() && B.on && AC, ph = live ? (((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1 : .5, pulse = 1 - ph;
    st.stars.forEach((L, l) => { c.fillStyle = ['rgba(255,255,255,.45)', 'rgba(200,220,255,.7)', '#fff'][l]; L.forEach(s => { const a = .5 + .5 * Math.sin(G.t * 3 + s.tw); c.globalAlpha = (.4 + .6 * a) * (l === 2 ? .7 + pulse * .3 : 1); c.fillRect(s.x, s.y, l + 1, l === 2 ? 3 + pulse * 3 : l + 1); }); }); c.globalAlpha = 1;   /* the stars streak past, brighter on the beat */
    st.pieces.forEach(p => { if (p.dead || (p.state === 'enter' && p.t < 0)) return; const r = p.r * (1 + (p.state === 'form' ? pulse * .06 : 0)); c.save(); c.shadowColor = p.col; c.shadowBlur = 14;
      shape(c, p, r); const gg = c.createRadialGradient(p.x - r * .3, p.y - r * .3, 1, p.x, p.y, r); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, p.col); gg.addColorStop(1, p.col); c.globalAlpha = .9; c.fillStyle = gg; c.fill(); c.shadowBlur = 0; c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke();
      const ic = '#14101f'; c.strokeStyle = ic; c.fillStyle = ic; c.lineWidth = 2; c.lineCap = 'round';
      if (p.kind === 'loop') { c.beginPath(); c.arc(p.x, p.y, r * .45, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(p.x + r * .45, p.y - r * .27); c.lineTo(p.x + r * .48, p.y + r * .06); c.lineTo(p.x + r * .18, p.y - r * .03); c.stroke(); }   /* the loop circle */
      else if (p.kind === 'chord') { c.beginPath(); [-1, 0, 1].forEach(k => { c.moveTo(p.x - r * .45, p.y + k * r * .25); c.lineTo(p.x + r * .45, p.y + k * r * .25); }); c.stroke(); }
      c.restore(); });
    st.foes.forEach(f => { c.save(); c.fillStyle = '#ff5d73'; c.shadowColor = '#ff5d73'; c.shadowBlur = 10; c.beginPath(); c.arc(f.x, f.y, 5, 0, TAU); c.fill(); c.restore(); });
    c.save(); c.globalCompositeOperation = 'lighter'; st.bullets.forEach(b => { const gl = c.createLinearGradient(b.x, b.y, b.x, b.y + 22); gl.addColorStop(0, '#fff'); gl.addColorStop(.3, st.triple > 0 ? '#ffe14d' : '#3ef3ff'); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(b.x - 2, b.y, 4, 22); }); c.restore();
    st.parts.forEach(q => { c.save(); c.globalAlpha = 1 - q.t / q.life; c.fillStyle = q.col; c.translate(q.x, q.y); c.rotate(q.rot); c.fillRect(-q.s / 2, -q.s / 2, q.s, q.s); c.restore(); });
    /* the ship: a sleek fighter with a flickering engine */
    if (!(st.inv > 0 && Math.floor(G.t * 12) % 2)) { const x = st.x, y = H - 92, s = 1.15; c.save(); c.translate(x, y); c.scale(s, s);
      const fl = 10 + Math.random() * 8; let gf = c.createLinearGradient(0, 14, 0, 14 + fl); gf.addColorStop(0, '#fff'); gf.addColorStop(.4, '#ffb86b'); gf.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = gf; c.beginPath(); c.moveTo(-6, 14); c.lineTo(6, 14); c.lineTo(0, 14 + fl); c.closePath(); c.fill();
      c.shadowColor = '#3ef3ff'; c.shadowBlur = 16; c.fillStyle = '#ff3df0'; c.beginPath(); c.moveTo(0, -4); c.lineTo(22, 12); c.lineTo(16, 16); c.lineTo(0, 9); c.lineTo(-16, 16); c.lineTo(-22, 12); c.closePath(); c.fill();
      const gb = c.createLinearGradient(0, -24, 0, 16); gb.addColorStop(0, '#e9fbff'); gb.addColorStop(1, '#3ef3ff'); c.fillStyle = gb; c.beginPath(); c.moveTo(0, -24); c.lineTo(8, 10); c.lineTo(0, 15); c.lineTo(-8, 10); c.closePath(); c.fill();
      c.shadowBlur = 0; c.fillStyle = '#14101f'; c.beginPath(); c.ellipse(0, -6, 2.6, 6, 0, 0, TAU); c.fill(); if (st.triple > 0) { c.strokeStyle = 'rgba(255,225,77,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 28 + Math.sin(G.t * 10) * 2, 0, TAU); c.stroke(); } c.restore(); }
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 15, w: 900, c: q.col, sh: 1 }));
    scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#ffe14d'], G.gm === 1 ? ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff'] : ['LIVES', '♥'.repeat(Math.max(0, st.lives)), '#ff5d73']);
    if (st.combo >= 6) txt(c, '×' + (1 + Math.floor(st.combo / 6)), W / 2, 92, { s: 16, w: 900, c: '#ffe14d', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();
