/* ======================= Star Blaster: a space shooter that plays music =======================
   A Galaga-style shooter. Waves of glowing coloured pieces swoop in from the top of the screen, settle into a formation and
   take turns diving at your ship. Tap to fire; keep a finger down and it fires on the beat. Every piece you break plays
   its note, in key with the beat, so clearing a wave plays a melody: each column is a note of the scale, each row higher.
   Special pieces: a loop (the loop circle) brings a part into the song, a chord (three lines) rings out a chord, a star gives
   you triple shots for a while. A diving piece that hits your ship costs a life.
     Arcade   three lives, endless waves, each one faster and bolder
     Blitz    two minutes, no lives to lose (a hit costs points): score as much as you can
   Stages: every STAGE_LEN waves the world changes (Deep Space, Asteroid Belt, Ice Planet, Nebula Storm, then round again,
   faster). The last wave of each stage is the Mothership: a big ship covered in pieces; every piece you break plays the next
   chord of a song, and once they are all gone its core is open. The waves come in different formations (grid, V, zig-zag,
   ring, spiral), and later ones dive in pairs and loop the loop.
   Steer by tilting the phone (or drag a finger). The music button picks the beat and the sound.
   Worlds (18 Dec 2026): Classic is this game; Cosmic Odyssey, Neon Overdrive, Rhythm Galaxy, Alien Bloom and Prism Universe
   are flown INTO, on one shared engine (flight.js), and this file hands over to it when one of them is chosen. In every world
   the pieces themselves can be played with a finger (no shot needed), Free Flow plays without score or danger, and the
   keyboard's weapon secrets are three abilities with cooldowns; every other key is music. */
const blaster = (() => {
  let st = null, bg = null;
  const NOTEC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'], SPEC = { loop: '#7dff6a', chord: '#ffe14d', star: '#ffffff' };
  const LOOPS = [{ kind: 'n', v: 'upright', pat: '0..0..4.0...7.4.', oct: -1, gain: 1 }, { kind: 'c', v: 'stab', pat: '..x...x...x...x.', gain: .4 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.9.7.4.2.', oct: 1, gain: .32 },
    { kind: 'h', v: 'shaker', pat: 'x.xxx.xxx.xxx.xx', gain: .45 }, { kind: 'c', v: 'pad', pat: 'x.......x.......', gain: .36 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .3 }, { kind: 'h', v: 'congaO', pat: 'x..x..x...x.x...', gain: .55 }];
  const STAGE_LEN = 5;   /* waves per stage, the last one is the Mothership (the founder: start with 5, may grow) */
  const STAGES = [{ n: 'Deep Space', c: '#3ef3ff' }, { n: 'Asteroid Belt', c: '#ffb86b' }, { n: 'Ice Planet', c: '#bfefff' }, { n: 'Nebula Storm', c: '#ff7af0' }];
  const FORMS = ['grid', 'v', 'zig', 'ring', 'spiral'], SONG = [0, 4, 5, 3, 0, 4, 3, 4];   /* the Mothership's song: I V vi IV I V IV V */
  const DI = () => KM() ? 0 : G.diff, stage = n => Math.floor((n - 1) / STAGE_LEN) % STAGES.length, lap = n => Math.floor((n - 1) / (STAGE_LEN * STAGES.length)), bossWave = n => (n - 1) % STAGE_LEN === STAGE_LEN - 1;
  const D = () => [{ dive: 3.2, speed: .8, shots: 0, form: 4 }, { dive: 2.1, speed: 1, shots: .25, form: 5 }, { dive: 1.4, speed: 1.2, shots: .5, form: 5 }][KM() ? 0 : G.diff];
  const packs = () => grid.packs(), sndI = () => cl(store.get('blast_snd', 3) | 0, 0, packs().length - 1), voice = () => { const p = packs()[sndI()]; return KIT[p.v] ? p.v : 'lead'; };
  const grv = () => store.get('mus_groove', 'funk');
  const g = { music: 'always', recentre: true, partsWithKeys: true, frameOpt: { noScore: true, partsOnly: true }, id: 'blaster', n: 'Star Blaster', hue: '#3ef3ff', ic: 'gblast', line: 'Break the glowing pieces swooping down: every hit plays a note.',
    tag: 'Waves of glowing pieces swoop in and dive at your ship. Tap to fire, or hold a finger down to fire on the beat; every piece you break plays its note, so clearing a wave plays a melody. Loops, chords and triple shots hide among them.',
    how: { touch: 'Drag a finger to fly: left, right, forward and back. Tap to fire; keep a finger down and it fires on the beat.', motion: 'Tilt the phone left and right to steer, away from you to fly forward and back to come down. Tap to fire; keep a finger down and it fires on the beat.' },
    best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b },
    modes: [{ n: 'Arcade', tag: 'Three lives and endless waves, each one faster. How far can you go?', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Blitz', tag: 'Two minutes and no lives to lose: a hit only costs points. Score as much as you can.', best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Free Flow', tag: 'No score, no danger, no clock: fly, tap and play.', best: { fmt: () => '', better: () => false } }], multi: true, worldKey: 'blast_world' };
  const WN = () => ['Classic'].concat(FLIGHT.IDS.map(id => FLIGHT.WORLDS[id].n)), FW = () => cl(store.get('blast_world', 0) | 0, 0, FLIGHT.IDS.length);   /* 0 Classic, then the five flight worlds */
  g.worlds = WN; g.worldNames = WN; g.world = FW; g.setWorld = i => store.set('blast_world', cl(i | 0, 0, FLIGHT.IDS.length));
  g.sounds = () => packs().map(p => p.n); g.sound = () => FW() ? FLIGHT.sound.get() : sndI(); g.setSound = i => FW() ? FLIGHT.sound.set(cl(i | 0, 0, packs().length - 1)) : store.set('blast_snd', cl(i | 0, 0, packs().length - 1)); g.preview = () => { const p = packs()[sndI()]; MUS.preview(grv(), p.v, p.c); };
  /* ---------- the waves ---------- */
  function form(kind, n, sp, top) { const W = G.W, rows = Math.min(5, 3 + Math.floor(n / 2)), out = [];
    if (kind === 'grid') for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) out.push([W / 2 + (c - 3) * sp, top + r * sp * .82]);
    else if (kind === 'zig') for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) out.push([W / 2 + (c - 3) * sp + (r % 2 ? sp * .25 : -sp * .25), top + r * sp * .8 + (c % 2) * sp * .36]);
    else if (kind === 'v') for (let l = 0; l < Math.max(2, rows - 1); l++) for (let j = -3; j <= 3; j++) out.push([W / 2 + j * sp, top + l * sp * .78 + Math.abs(j) * sp * .5]);   /* chevrons */
    else if (kind === 'ring') { const cx = W / 2, cy = top + sp * 2.1; out.push([cx, cy]); [[6, 1.2], [12, 2.4]].concat(rows > 3 ? [[16, 3.3]] : []).forEach(([k, r]) => { for (let i = 0; i < k; i++) { const a = i / k * TAU - Math.PI / 2; out.push([cx + Math.cos(a) * r * sp, cy + Math.sin(a) * r * sp * .62]); } }); }
    else { const cx = W / 2, cy = top + sp * 2, N = Math.min(30, 7 * rows); let th = 0; for (let i = 0; i < N; i++) { const r = sp * (.55 + .5 * th / Math.PI); if (r > sp * 3.4) break; out.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r * .62]); th += sp * 1.02 / r; } }
    return out; }
  function wave(n) { const W = G.W, top = 138, P = [], sp = Math.min(W * .12, 52), s0 = stage(n), k = (n - 1) % STAGE_LEN;
    st.wave = n; st.diveT = D().dive * 1.5; st.boss = null; if (s0 !== st.stg) { st.stg = s0; bg = null; }
    const head = k === 0 && n > 1 ? mkBanner(STAGES[s0].n, STAGES[s0].c, { z: 34, d: 2, sub: 'Stage ' + (Math.floor((n - 1) / STAGE_LEN) + 1) }) : null;
    if (bossWave(n)) { mother(); st.ban = mkBanner('Mothership!', '#ff5d73', { z: 38, d: 1.8 }); st.pieces = []; return; }
    const kind = n === 1 ? 'grid' : FORMS[(k + s0 * 2 + lap(n)) % FORMS.length], H0 = form(kind, n, sp, top), N = H0.length, maxY = Math.max(...H0.map(h => h[1]));
    const specials = new Map([[Math.floor(Math.random() * N), 'loop'], [Math.floor(Math.random() * N), 'chord'], [Math.floor(Math.random() * N), 'star']]), iceP = [.3, .5, .6][DI()];
    H0.forEach(([hx, hy], i) => { const kind2 = specials.get(i) || 'note', c = cl(Math.round((hx - (W / 2 - 3 * sp)) / sp), 0, 6), rB = Math.round((maxY - hy) / (sp * .8)), nt = Math.min(14, c + rB * 2), grp = Math.floor(i / 7),
      side = kind === 'ring' || kind === 'spiral' ? (grp % 2 ? 1 : -1) : hx < W / 2 ? -1 : 1, ice = s0 === 2 && kind2 === 'note' && Math.random() < iceP;
      P.push({ i, kind: kind2, n: nt, col: kind2 === 'note' ? NOTEC[nt % 5] : SPEC[kind2], shape: (Math.round((hy - top) / (sp * .8)) + n) % 4, hx, hy, x: W / 2 + side * W * .7, y: -40, sx: W / 2 + side * W * .7, sy: -40,
        cx: W / 2 + side * W * (.1 + Math.random() * .3), cy: G.H * (.35 + Math.random() * .2), state: 'enter', t: -(grp * .35 + (i % 7) * .08), r: sp * .36, hp: ice ? 2 : 1, ice }); });
    st.pieces = P; st.ban = head || mkBanner('Wave ' + n, '#3ef3ff', { z: 34, d: 1.2 }); }
  /* ---------- the Mothership: a big ship covered in pieces; each piece plays the next chord of its song, then the core opens ---------- */
  function mother() { const W = G.W, Wb = Math.min(W * .8, 360), s = Wb / 9, ky = s / 42, ch = [], hp = KM() ? 4 : [5, 8, 12][G.diff];
    [[-22, 6], [2, 8], [24, 4]].forEach(([y0, k], r) => { const y = y0 * ky * 1.25; for (let j = 0; j < k; j++) { const x = (j - (k - 1) / 2) * s; ch.push({ x, y, r: s * .42, col: NOTEC[(j + r) % 5], shape: r, n: j + r * 2 }); } });
    st.boss = { x: W / 2, y: -110, Wb, ky: ky * 1.25, ch, hp, hp0: hp, k: 0, t: 0, fireT: 2.5, spawnT: 4, fl: 0, open: false, dead: false }; }
  const bossShots = () => [{ n: 1, every: 2.4, v: 180 }, { n: 3, every: 1.6, v: 240 }, { n: 5, every: 1.1, v: 300 }][DI()];
  function bossHit(b, x, y) { const B0 = st.boss; if (!B0 || B0.dead || B0.y < 100) return false; const lx = x - B0.x, ly = y - B0.y;
    for (const q of B0.ch) if (!q.dead && Math.abs(lx - q.x) < q.r + 4 && Math.abs(ly - q.y) < q.r + 6) { q.dead = true; const D2 = grv(); st.hits++; st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.2; const pts = 20 * (1 + Math.floor(st.combo / 6)); st.sc += pts;
      MUS.chord(SONG[B0.k++ % SONG.length], D2, KIT.stab ? 'stab' : voice(), 'blb', true); boom(x, y, q.col, 16); st.pops.push({ x, y, t: 0, s: '+' + pts, col: q.col }); buzz(8);
      if (B0.ch.every(c => c.dead)) { B0.open = true; st.ban = mkBanner('Hit the core!', '#ff5d73', { z: 30, d: 1.2 }); } return true; }
    if (B0.open && Math.hypot(lx, ly - 2) < 28) { B0.hp--; B0.fl = .15; st.sc += 30; MUS.hit(4 + (B0.hp0 - B0.hp) % 5, grv(), voice(), 1 + Math.floor((B0.hp0 - B0.hp) / 5), 'blcore', 1.3, true); boom(x, y, '#ff5d73', 10); buzz(10); if (B0.hp <= 0) killBoss(); return true; }
    if (Math.abs(lx) < B0.Wb / 2 && ly > -40 * B0.ky && ly < 36 * B0.ky) { boom(x, y, '#9aa3c7', 4); return true; }   /* the hull soaks up shots */
    return false; }
  function killBoss() { const B0 = st.boss, bonus = 500 * (stage(st.wave) + 1) * (1 + lap(st.wave)); B0.dead = true; st.sc += bonus; st.flash = 1; buzz([40, 30, 60]);
    for (let i = 0; i < 9; i++) boom(B0.x + (i - 4) * B0.Wb / 9, B0.y + (Math.random() - .5) * 40, i % 2 ? '#ffe14d' : NOTEC[i % 5], 22);
    st.pieces.forEach(p => { if (!p.dead) { p.dead = true; boom(p.x, p.y, p.col, 8); } }); st.foes = [];
    st.pops.push({ x: G.W / 2, y: G.H * .45, t: 0, s: 'Mothership down! +' + bonus, col: '#7dffb0' }); st.ban = mkBanner('Mothership down!', '#7dffb0', { z: 34, d: 2 }); MUS.rise(0, 1, voice(), [0, 2, 4, 5, 7, 9, 11, 12], grv(), 'blw'); st.nextT = 2.6; }
  /* ---------- the stars ---------- */
  function sky(sI) { return off(c => { const W = G.W, H = G.H, gr = c.createLinearGradient(0, 0, 0, H), neb = (col, x, y, r) => { const n2 = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); n2.addColorStop(0, col); n2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = n2; c.fillRect(0, 0, W, H); };
    if (sI === 1) {   /* Asteroid Belt: warm dark, a far sun and a band of distant rocks */
      gr.addColorStop(0, '#050308'); gr.addColorStop(.55, '#1b120e'); gr.addColorStop(1, '#2e1a10'); c.fillStyle = gr; c.fillRect(0, 0, W, H); neb('rgba(255,150,60,.28)', .1, .15, .5); neb('rgba(255,90,40,.12)', .9, .7, .5);
      for (let i = 0; i < 70; i++) { const t = Math.random(), x = t * W, y = H * (.22 + t * .35) + (Math.random() - .5) * 60, r = 1 + Math.random() * 4; c.fillStyle = `rgba(${150 + Math.random() * 60 | 0},${110 + Math.random() * 40 | 0},90,${.25 + Math.random() * .4})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } return; }
    if (sI === 2) {   /* Ice Planet: icy blue, aurora, a huge frozen world along the bottom */
      gr.addColorStop(0, '#020818'); gr.addColorStop(.6, '#0b2a44'); gr.addColorStop(1, '#14506c'); c.fillStyle = gr; c.fillRect(0, 0, W, H); neb('rgba(90,255,200,.16)', .3, .25, .55); neb('rgba(120,160,255,.16)', .8, .4, .5);
      const R0 = W * 1.6, cy = H + R0 - H * .13, pg = c.createRadialGradient(W * .4, cy - R0, 10, W / 2, cy, R0); pg.addColorStop(0, '#e8fbff'); pg.addColorStop(.97, '#7fc3e0'); pg.addColorStop(1, '#3a7fa8'); c.fillStyle = pg; c.beginPath(); c.arc(W / 2, cy, R0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(60,120,160,.45)'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { let x = Math.random() * W, y = H * .9 + Math.random() * H * .08; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (Math.random() - .5) * 50; y += Math.random() * 14; c.lineTo(x, y); } c.stroke(); } return; }
    if (sI === 3) {   /* Nebula Storm: thick swirling clouds */
      gr.addColorStop(0, '#08020f'); gr.addColorStop(.5, '#200836'); gr.addColorStop(1, '#0a1f33'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      [['rgba(255,61,240,.3)', .2, .25, .6], ['rgba(62,243,255,.22)', .85, .35, .55], ['rgba(140,60,255,.3)', .5, .6, .6], ['rgba(255,61,140,.2)', .15, .85, .5], ['rgba(62,243,255,.18)', .7, .9, .5]].forEach(a => neb(...a)); return; }
    gr.addColorStop(0, '#02010a'); gr.addColorStop(.5, '#0b0730'); gr.addColorStop(1, '#1a0b3a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    [['rgba(140,60,255,.22)', .25, .3, .55], ['rgba(255,61,240,.14)', .8, .55, .5], ['rgba(62,243,255,.12)', .45, .8, .45]].forEach(a => neb(...a));   /* nebulae */
    const px = W * .86, py = H * .2, pr = W * .09, pg = c.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr); pg.addColorStop(0, '#ffb86b'); pg.addColorStop(1, '#5a2a6b'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();   /* a ringed planet */
    c.strokeStyle = 'rgba(255,220,180,.55)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .45, -.35, 0, TAU); c.stroke(); }); }
  const mkStars = () => [0, 1, 2].map(l => Array.from({ length: [60, 35, 18][l] }, () => ({ x: Math.random() * G.W, y: Math.random() * G.H, tw: Math.random() * 6 })));
  /* ---------- play ---------- */
  g.lay = () => { bg = null; FLIGHT.lay(); };
  g.start = () => { if (FW()) { st = null; return FLIGHT.start(FLIGHT.IDS[FW() - 1]); } FLIGHT.stop(); st = { y: G.H - 50, fy: null, stg: -1, rocks: [], rockT: 2, flash: 0, bolt: 0, boltT: 4, nextT: 0, boss: null, x: G.W / 2, tx: G.W / 2, fx: null, bullets: [], foes: [], parts: [], pieces: [], pops: [], sc: 0, lives: 3, left: 120, wave: 0, combo: 0, comboT: 0, triple: 0, inv: 0, fireT: 0, step8: -1, over: false, ban: null, stars: mkStars(), loopN: 0, hits: 0, kh: [], beam: 0, pulses: [], prizes: [], prizeT: 9, lcd: {}, found: {}, keyFireT: 0, tp: {}, rings: [], cd: {} };
    wave(1); if (G.mode === 'motion') recenter(); if (!MUS.M.on) MUS.setOn(true); MUS.ui(); if (!(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, grv()); MUS.layer(1, grv()); } };   /* a beat to shoot to */
  g.stop = () => { if (st || FLIGHT.active()) MUS.quit(); FLIGHT.stop(); };
  /* touch: a finger on a piece plays it (no shot needed); anywhere else it flies the ship and fires, as before */
  const pieceAt = (x, y) => { let b = null, bd = 1e9; for (const p of st.pieces) { if (p.dead || (p.state === 'enter' && p.t < 0)) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < Math.max(p.r * 1.35, 24) && d < bd) { b = p; bd = d; } }
    for (const q of st.prizes) { const d = Math.hypot(q.x - x, q.y - y); if (d < 30 && d < bd) { b = q; bd = d; } } return b; };
  function tapPiece(p) { if (p.k != null) { p.dead = true; prizeWin(p); return; }   /* a musical prize: touch it to win it */
    const now = performance.now(); if (now - (p.lastTap || 0) < 70) return; p.lastTap = now; MUS.hit(4 + p.n % 5, grv(), p.ice ? (KIT.bell ? 'bell' : voice()) : voice(), Math.floor(p.n / 5), 'bl' + p.i, 1, true);
    if (p.kind === 'chord') MUS.chordHere(KIT.pad ? 'pad' : 'stab', { roll: true, gain: .9, fk: 'blc' });
    p.tap = 1; st.rings.push({ x: p.x, y: p.y, r: p.r * .6, vr: 220, t: 0, life: .6, col: p.col, w: 3 }); try { hap(); } catch (e) {}
    if (G.gm !== 2 && !p.tapped) { p.tapped = true; st.sc += 5; st.pops.push({ x: p.x, y: p.y - p.r, t: 0, s: '+5 ♪', col: p.col }); } }   /* a tap counts once; breaking it later still scores the break */
  function pdown(p, id) { const q = pieceAt(p.x, p.y); if (q) { st.tp[id] = q; tapPiece(q); return true; } return false; }
  g.down = p => { if (FW()) return FLIGHT.down(p, (st0.prim = G.ptr)); st.prim = G.ptr; if (pdown(p, G.ptr)) return; st.fly = G.ptr; st.fx = p.x; st.fy = p.y; st.held = true; fire(true); };
  g.move = p => { if (FW()) return FLIGHT.move(p, st0.prim); const id = st.prim; if (st.tp[id]) { const q = pieceAt(p.x, p.y); if (q && q !== st.tp[id]) { st.tp[id] = q; tapPiece(q); } return; } st.fx = p.x; st.fy = p.y; };
  g.up = p => { if (FW()) return FLIGHT.up(p, st0.prim); const id = st.prim; if (st.tp[id]) { delete st.tp[id]; return; } st.fx = null; st.fy = null; st.held = false; };
  g.down2 = (p, id) => { if (FW()) return FLIGHT.down(p, id); if (!st || pdown(p, id)) return; fire(true); };   /* a second finger: play a piece, or fire */
  g.move2 = (p, id) => { if (FW()) return FLIGHT.move(p, id); if (st && st.tp[id]) { const q = pieceAt(p.x, p.y); if (q && q !== st.tp[id]) { st.tp[id] = q; tapPiece(q); } } };
  g.up2 = (p, id) => { if (FW()) return FLIGHT.up(p, id); if (st) delete st.tp[id]; };
  const st0 = {};
  function fire(tap) { if (!st || st.over) return; if (tap && st.tapT > 0) return; if (tap) st.tapT = .12; const y = st.y - 12, sh = st.triple > 0 ? [-.22, 0, .22] : [0];
    sh.forEach(a => st.bullets.push({ x: st.x, y, vx: Math.sin(a) * 700, vy: -Math.cos(a) * 900 })); }
  function boom(x, y, col, n) { if (n >= 10 && st.rings) st.rings.push({ x, y, r: 4, vr: 260 + n * 6, t: 0, life: .45, col, w: 3 }); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 220; st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: .5 + Math.random() * .5, col, s: 2 + Math.random() * 4, rot: Math.random() * 6 }); } }
  function hit(p) { if (p.hp > 1) { p.hp--; p.crack = true; st.sc += 5; boom(p.x, p.y, '#e8fbff', 6); MUS.hit(4 + p.n % 5, grv(), KIT.bell ? 'bell' : voice(), 1 + Math.floor(p.n / 5), 'bl' + p.i, .7, true); buzz(4); return; }   /* ice: cracks first */
    p.dead = true; st.hits++; const D2 = grv(); st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.2; const mult = 1 + Math.floor(st.combo / 6), pts = (p.state === 'dive' ? 25 : 10) * mult; st.sc += pts;
    MUS.hit(4 + p.n % 5, D2, voice(), Math.floor(p.n / 5), 'bl' + p.i, 1.25, true);   /* its note */
    if (p.kind === 'loop') { const sp = LOOPS[st.loopN++ % LOOPS.length], s2 = Object.assign({}, sp, { v: KIT[sp.v] ? sp.v : 'lead' }); MUS.riff('blp' + (st.loopN % 4), D2, s2); st.ban = mkBanner('Loop!', SPEC.loop, { z: 26, d: .7 }); }
    else if (p.kind === 'chord') { MUS.chordHere(KIT.pad ? 'pad' : 'stab', { roll: true, gain: 1.2, fk: 'blc' }); }
    else if (p.kind === 'star') { st.triple = 8; st.ban = mkBanner('Triple shot!', '#fff', { z: 26, d: .8 }); MUS.rise(0, 1, KIT.bell ? 'bell' : voice(), [0, 2, 4, 7], D2, 'bls'); }
    boom(p.x, p.y, p.col, 14); st.pops.push({ x: p.x, y: p.y, t: 0, s: '+' + pts, col: p.col }); buzz(6); }
  function hurt() { if (st.inv > 0 || G.gm === 2) return; st.inv = 1.6; boom(st.x, st.y, '#ff5d73', 30); buzz([30, 40, 30]); SFX.drop && SFX.drop(); st.combo = 0;
    if (G.gm === 1) { st.sc = Math.max(0, st.sc - 50); st.pops.push({ x: st.x, y: st.y - 28, t: 0, s: '−50', col: '#ff5d73' }); return; }
    st.lives--; if (st.lives <= 0) end(); }
  function end() { if (st.over) return; st.over = true; const sc = st.sc; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `${STAGES[stage(st.wave)].n} · wave ${st.wave} · ${st.hits} pieces broken`, score: sc }), 900); }
  g.step = dt => { if (FW()) return FLIGHT.step(dt); if (!st) return; stepBanner(st, dt); const W = G.W, H = G.H, d = Object.assign({}, D()), lp = lap(st.wave); d.speed *= 1 + lp * .15; d.dive /= 1 + lp * .15; const sI = stage(st.wave);
    st.flash = Math.max(0, st.flash - dt * 2.5); st.bolt = Math.max(0, st.bolt - dt * 3);
    /* the ship */
    st.tx = G.mode === 'motion' ? W / 2 + cl(MO.tx * 1.6, -1, 1) * W * .45 : st.fx != null ? st.fx : st.tx; st.x += (cl(st.tx, 24, W - 24) - st.x) * Math.min(1, dt * 10);
    /* forward and back: tilt the phone away to fly up the screen, back towards you to come down (or drag a finger, the ship just above it) */
    const yB = H - 50, yT = Math.max(H * .5, yB - 400), ty = G.mode === 'motion' ? yB + cl(MO.ty * 1.6, -1, 0) * (yB - yT) : st.fy != null ? cl(st.fy - 70, yT, yB) : st.y; st.y += (ty - st.y) * Math.min(1, dt * 8);
    st.inv = Math.max(0, st.inv - dt); st.triple = Math.max(0, st.triple - dt); st.tapT = Math.max(0, (st.tapT || 0) - dt); st.comboT -= dt; if (st.comboT <= 0) st.combo = 0;
    if (G.gm === 1 && !st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; end(); } }
    /* firing on the beat: every eighth note (or four times a second without a beat) */
    /* firing: a tap fires once; a finger kept down fires on the beat (every eighth note, or four times a second without a beat). No finger, no shots */
    if (!st.held) st.fireT = .25; else if (B.on && AC) { const s8 = Math.floor((AC.currentTime - B.start) / (60 / B.bpm / 2)); if (s8 !== st.step8) { st.step8 = s8; fire(false); } } else { st.fireT -= dt; if (st.fireT <= 0) { st.fireT = .25; fire(false); } }
    st.bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (!b.dead && st.boss && bossHit(b, b.x, b.y)) b.dead = true;
      if (!b.dead) for (const r of st.rocks) if (Math.hypot(b.x - r.x, b.y - r.y) < r.r) { b.dead = true; for (let k = 0; k < 5; k++) st.parts.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 260, vy: 60 + Math.random() * 160, t: 0, life: .35, col: '#ffe9b0', s: 2, rot: 0 }); break; } });   /* shots bounce off rocks */
    arsenal(dt);
    /* Asteroid Belt: rocks drift down; shots can't break them, and they hurt if they hit you */
    if (sI === 1 && !st.over) { st.rockT -= dt; if (st.rockT <= 0) { st.rockT = [2.4, 1.6, 1.15][DI()] * (st.boss ? 1.7 : 1) * (.7 + Math.random() * .6); const r = 14 + Math.random() * 18;
      st.rocks.push({ x: 20 + Math.random() * (W - 40), y: -40, vy: 50 + Math.random() * 70, vx: (Math.random() - .5) * 40, r, a: 0, va: (Math.random() - .5) * 2, pts: Array.from({ length: 9 }, () => .75 + Math.random() * .25) }); } }
    st.rocks.forEach(r => { r.y += r.vy * dt; r.x += r.vx * dt; r.a += r.va * dt; if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r + 14) { r.dead = true; boom(r.x, r.y, '#b08a6a', 16); hurt(); } }); st.rocks = st.rocks.filter(r => r.y < H + 50 && !r.dead);
    if (sI === 3) { st.boltT -= dt; if (st.boltT <= 0) { st.boltT = 3 + Math.random() * 4; st.bolt = 1; st.boltX = W * (.15 + Math.random() * .7); st.boltSeed = Math.random(); } }   /* Nebula Storm: lightning */
    /* the Mothership */
    const MB = st.boss; if (MB && !MB.dead) { MB.t += dt; MB.fl = Math.max(0, MB.fl - dt); MB.y += (180 - MB.y) * Math.min(1, dt * 1.2); MB.x = W / 2 + Math.sin(MB.t * .5 * d.speed) * Math.max(0, (W - MB.Wb) / 2 - 6);
      if (MB.y > 120) { const bs = bossShots(); MB.fireT -= dt; if (MB.fireT <= 0) { MB.fireT = bs.every; for (let k = 0; k < bs.n; k++) { const a = (k - (bs.n - 1) / 2) * .28; st.foes.push({ x: MB.x, y: MB.y + 28, vx: Math.sin(a) * bs.v, vy: Math.cos(a) * bs.v }); } }
        MB.spawnT -= dt; if (MB.spawnT <= 0) { MB.spawnT = [5, 3.5, 2.5][DI()]; const nt = (Math.random() * 10) | 0; st.pieces.push({ i: 100 + (st.hits + MB.t * 10 | 0) % 50, kind: 'note', n: nt, col: NOTEC[nt % 5], shape: nt % 4, x: MB.x, y: MB.y + 30, state: 'dive', dt: 0, t: 1, r: Math.min(W * .12, 52) * .36, hp: 1, once: true }); } } } st.bullets = st.bullets.filter(b => b.y > -20 && b.x > -20 && b.x < W + 20 && !b.dead);
    /* the pieces: swoop in, hold formation (swaying), and take turns diving */
    const sway = Math.sin(G.t * .6) * W * .05; let alive = 0;
    st.pieces.forEach(p => { if (p.dead) return; alive++; p.t += dt * d.speed;
      if (p.state === 'enter') { const k = cl(p.t / 1.4, 0, 1), e = k * k * (3 - 2 * k), a = 1 - e; if (p.t < 0) return;
        p.x = a * a * p.sx + 2 * a * e * p.cx + e * e * (p.hx + sway); p.y = a * a * p.sy + 2 * a * e * p.cy + e * e * p.hy; if (k >= 1) p.state = 'form'; }
      else if (p.state === 'form') { p.x += (p.hx + sway - p.x) * Math.min(1, dt * 4); p.y += (p.hy + Math.sin(G.t * 2 + p.i) * 3 - p.y) * Math.min(1, dt * 4); }
      else if (p.state === 'loop') { p.la += dt * 4 * d.speed; const a = p.a0 - p.ls * p.la; p.x = p.lx + Math.cos(a) * 50; p.y = p.ly + Math.sin(a) * 50; if (p.la >= TAU) p.state = 'dive'; }   /* loop the loop */
      else if (p.state === 'dive') { p.dt += dt * d.speed; p.y += (180 + st.wave * 12) * dt * d.speed; p.x += (Math.sin(p.dt * 3 + p.i) * 160 + (st.x - p.x) * .9) * dt;
        if (d.shots && !p.shot && p.y > H * .4 && Math.random() < d.shots * dt * 3) { p.shot = true; st.foes.push({ x: p.x, y: p.y, vy: 260 }); }
        if (p.loopy && !p.looped && p.y > H * .32) { p.looped = true; p.state = 'loop'; p.ls = p.x < W / 2 ? 1 : -1; p.lx = p.x + p.ls * 50; p.ly = p.y; p.la = 0; p.a0 = p.ls > 0 ? Math.PI : 0; }
        if (p.y > H + 30 && p.once) { p.dead = true; return; }
        if (p.y > H + 30) { p.state = 'enter'; p.t = 0; p.sx = p.x; p.sy = -40; p.cx = p.hx; p.cy = H * .3; } }
      if (p.state !== 'enter' || p.t > 0) { for (const b of st.bullets) if (!b.dead && Math.abs(b.x - p.x) < p.r + 4 && Math.abs(b.y - p.y) < p.r + 8) { b.dead = true; hit(p); break; } }
      if (!p.dead && (p.state === 'dive' || p.state === 'loop') && Math.hypot(p.x - st.x, p.y - st.y) < p.r + 18) { p.dead = true; boom(p.x, p.y, p.col, 12); hurt(); } });
    st.diveT -= dt; if (st.diveT <= 0) { st.diveT = d.dive * (.6 + Math.random() * .8) / (1 + st.wave * .06); const f = st.pieces.filter(p => !p.dead && p.state === 'form'); if (f.length) { const p = f[(Math.random() * f.length) | 0], late = st.wave >= 3;
      const go = q => { q.state = 'dive'; q.dt = 0; q.looped = false; q.loopy = late && Math.random() < .35; }; go(p);
      if (late && Math.random() < .45) { const q = f.filter(o => o !== p).sort((a, b) => Math.hypot(a.hx - p.hx, a.hy - p.hy) - Math.hypot(b.hx - p.hx, b.hy - p.hy))[0]; if (q) { go(q); q.loopy = p.loopy; } } } }   /* later waves dive in pairs */
    st.foes.forEach(f => { f.y += f.vy * dt; f.x += (f.vx || 0) * dt; if (!f.dead && Math.hypot(f.x - st.x, f.y - st.y) < 18) { f.dead = true; hurt(); } }); st.foes = st.foes.filter(f => f.y < H + 20 && !f.dead);
    if (st.boss) { if (st.boss.dead && !st.over) { st.nextT -= dt; if (st.nextT <= 0) wave(st.wave + 1); } }
    else if (!alive && !st.over) { const bonus = 100 * st.wave; st.sc += bonus; st.pops.push({ x: W / 2, y: H * .45, t: 0, s: 'Wave clear +' + bonus, col: '#7dffb0' }); MUS.rise(0, 0, voice(), [0, 2, 4, 5, 7, 9], grv(), 'blw'); wave(st.wave + 1); }
    st.parts.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .97; q.vy *= .97; q.rot += dt * 6; }); st.parts = st.parts.filter(q => q.t < q.life);
    st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .8); st.rings.forEach(q => { q.t += dt; q.r += q.vr * dt; }); st.rings = st.rings.filter(q => q.t < q.life); st.pieces.forEach(p => { if (p.tap) p.tap = Math.max(0, p.tap - dt * 3); });
    st.stars.forEach((L, l) => L.forEach(s => { s.y += [18, 46, 110][l] * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } })); };
  function shape(c, p, r) { c.beginPath(); if (p.kind === 'star') { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * .45 : r; c.lineTo(p.x + Math.cos(a) * rr2, p.y + Math.sin(a) * rr2); } c.closePath(); return; }
    if (p.shape === 1) { c.moveTo(p.x, p.y - r); c.lineTo(p.x + r, p.y); c.lineTo(p.x, p.y + r); c.lineTo(p.x - r, p.y); c.closePath(); }
    else if (p.shape === 2) { for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } c.closePath(); }
    else if (p.shape === 3) c.arc(p.x, p.y, r * .92, 0, TAU); else rr(c, p.x - r * .85, p.y - r * .85, r * 1.7, r * 1.7, r * .35); }
  g.draw = c => { if (FW()) return FLIGHT.draw(c); if (!st) return; const W = G.W, H = G.H; if (!bg || !bg.width) bg = sky(stage(st.wave)); c.drawImage(bg, 0, 0, W, H); const sI = stage(st.wave);
    if (sI === 3 && st.bolt > 0) { c.save(); c.globalAlpha = st.bolt * .18; c.fillStyle = '#e9d8ff'; c.fillRect(0, 0, W, H); c.globalAlpha = st.bolt; c.strokeStyle = '#f4e9ff'; c.lineWidth = 2.5; c.shadowColor = '#c86bff'; c.shadowBlur = 16;
      let x = st.boltX, y = 0, sd = st.boltSeed * 1000; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; c.beginPath(); c.moveTo(x, y); while (y < H * .55) { x += (rnd() - .5) * 60; y += 20 + rnd() * 30; c.lineTo(x, y); } c.stroke(); c.restore(); }
    const live = MUS.live() && B.on && AC, ph = live ? (((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1 : .5, pulse = 1 - ph;
    st.stars.forEach((L, l) => { c.fillStyle = ['rgba(255,255,255,.45)', 'rgba(200,220,255,.7)', '#fff'][l]; L.forEach(s => { const a = .5 + .5 * Math.sin(G.t * 3 + s.tw); c.globalAlpha = (.4 + .6 * a) * (l === 2 ? .7 + pulse * .3 : 1); c.fillRect(s.x, s.y, l + 1, l === 2 ? 3 + pulse * 3 : l + 1); }); }); c.globalAlpha = 1;   /* the stars streak past, brighter on the beat */
    st.rocks.forEach(r => { c.save(); c.translate(r.x, r.y); c.rotate(r.a); c.beginPath(); r.pts.forEach((k, j) => { const a = j / r.pts.length * TAU; c.lineTo(Math.cos(a) * r.r * k, Math.sin(a) * r.r * k); }); c.closePath();
      const rg = c.createRadialGradient(-r.r * .3, -r.r * .3, 1, 0, 0, r.r); rg.addColorStop(0, '#a88a72'); rg.addColorStop(1, '#4a3628'); c.fillStyle = rg; c.fill(); c.strokeStyle = 'rgba(255,220,180,.35)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = 'rgba(40,26,18,.55)'; c.beginPath(); c.arc(r.r * .25, r.r * .1, r.r * .22, 0, TAU); c.arc(-r.r * .3, r.r * .3, r.r * .13, 0, TAU); c.fill(); c.restore(); });
    if (st.boss) drawBoss(c, pulse);
    const gemOf = p => FLIGHT.sprite('gem', (p.kind === 'loop' ? 5 : p.kind === 'chord' ? 6 : p.kind === 'star' ? 7 : NOTEC.indexOf(p.col) < 0 ? 0 : NOTEC.indexOf(p.col)) + 8 * (p.kind === 'star' ? 4 : p.shape % 4), 128);   /* dimensional, lit pieces (shared art) */
    st.pieces.forEach(p => { if (p.dead || (p.state === 'enter' && p.t < 0)) return; const r = p.r * (1 + (p.state === 'form' ? pulse * .06 : 0) + (p.tap || 0) * .25), fa = sI === 3 ? .12 + .88 * (.5 + .5 * Math.sin(G.t * 1.4 + p.i * .9)) : 1; c.save();   /* Nebula Storm: pieces fade in and out */
      c.globalAlpha = fa; const R2 = r / .78; c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(G.t * 1.3 + p.i) * .12 + (p.tap || 0) * .6); c.drawImage(gemOf(p), -R2, -R2, R2 * 2, R2 * 2); c.restore();
      if (p.tap) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = p.tap * .7; const gw = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2); gw.addColorStop(0, p.col); gw.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gw; c.beginPath(); c.arc(p.x, p.y, r * 2.2, 0, TAU); c.fill(); c.restore(); }
      shape(c, p, r);
      if (p.ice) { c.fillStyle = 'rgba(232,251,255,' + (p.hp > 1 ? .55 : .25) + ')'; c.fill(); c.strokeStyle = '#e8fbff'; c.lineWidth = 2.2; c.stroke();   /* frost */
        if (p.crack) { c.strokeStyle = 'rgba(20,40,70,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x - r * .1, p.y - r * .8); c.lineTo(p.x + r * .15, p.y - r * .2); c.lineTo(p.x - r * .2, p.y + r * .25); c.lineTo(p.x + r * .1, p.y + r * .8); c.moveTo(p.x + r * .15, p.y - r * .2); c.lineTo(p.x + r * .7, p.y); c.stroke(); } }
      const ic = '#14101f'; c.strokeStyle = ic; c.fillStyle = ic; c.lineWidth = 2; c.lineCap = 'round';
      if (p.kind === 'loop') { c.beginPath(); c.arc(p.x, p.y, r * .45, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(p.x + r * .45, p.y - r * .27); c.lineTo(p.x + r * .48, p.y + r * .06); c.lineTo(p.x + r * .18, p.y - r * .03); c.stroke(); }   /* the loop circle */
      else if (p.kind === 'chord') { c.beginPath(); [-1, 0, 1].forEach(k => { c.moveTo(p.x - r * .45, p.y + k * r * .25); c.lineTo(p.x + r * .45, p.y + k * r * .25); }); c.stroke(); }
      c.restore(); });
    st.foes.forEach(f => { c.save(); c.fillStyle = '#ff5d73'; c.shadowColor = '#ff5d73'; c.shadowBlur = 10; c.beginPath(); c.arc(f.x, f.y, 5, 0, TAU); c.fill(); c.restore(); });
    c.save(); c.globalCompositeOperation = 'lighter'; st.bullets.forEach(b => { const gl = c.createLinearGradient(b.x, b.y, b.x, b.y + 22); gl.addColorStop(0, '#fff'); gl.addColorStop(.3, st.triple > 0 ? '#ffe14d' : '#3ef3ff'); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(b.x - 2, b.y, 4, 22); }); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; st.parts.forEach(q => { c.globalAlpha = 1 - q.t / q.life; c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.s * .7, 0, TAU); c.fill(); c.globalAlpha *= .35; c.beginPath(); c.arc(q.x, q.y, q.s * 1.8, 0, TAU); c.fill(); }); c.restore();
    /* the ship: a sleek fighter with a flickering engine */
    if (!(st.inv > 0 && Math.floor(G.t * 12) % 2)) { const x = st.x, y = st.y, R = 30, tilt = cl((st.tx - st.x) / 140, -.3, .3); c.save(); c.translate(x, y); c.rotate(tilt * .5);   /* the upgraded fighter: lit hull, canopy, wing lights, twin engines */
      c.save(); c.globalCompositeOperation = 'lighter'; [-1, 1].forEach(sd => { const fl = R * (.55 + Math.random() * .3); const gf = c.createLinearGradient(0, R * .62, 0, R * .62 + fl); gf.addColorStop(0, '#fff'); gf.addColorStop(.35, '#7af4ff'); gf.addColorStop(1, 'rgba(60,80,255,0)'); c.fillStyle = gf; c.beginPath(); c.moveTo(sd * R * .39 - R * .08, R * .62); c.lineTo(sd * R * .39 + R * .08, R * .62); c.lineTo(sd * R * .39, R * .62 + fl); c.closePath(); c.fill(); });
      const eg = c.createRadialGradient(0, R * .7, 0, 0, R * .7, R * .7); eg.addColorStop(0, 'rgba(62,243,255,.45)'); eg.addColorStop(1, 'rgba(62,243,255,0)'); c.fillStyle = eg; c.beginPath(); c.arc(0, R * .7, R * .7, 0, TAU); c.fill(); c.restore();
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 6; c.drawImage(FLIGHT.sprite('fighter', 0, 256), -R, -R, R * 2, R * 2); c.shadowBlur = 0; c.shadowOffsetY = 0;
      if (st.triple > 0) { c.strokeStyle = 'rgba(255,225,77,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R + 4 + Math.sin(G.t * 10) * 2, 0, TAU); c.stroke(); } c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; st.rings.forEach(q => { c.strokeStyle = q.col; c.globalAlpha = (1 - q.t / q.life) * .85; c.lineWidth = q.w; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke(); }); c.restore();
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 15, w: 900, c: q.col, sh: 1 }));
    if (st.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + st.flash * .5 + ')'; c.fillRect(0, 0, W, H); }
    txt(c, (st.boss ? 'MOTHERSHIP' : 'WAVE ' + ((st.wave - 1) % STAGE_LEN + 1) + '/' + (STAGE_LEN - 1)) + ' · ' + STAGES[sI].n.toUpperCase(), W / 2, 74, { s: 10, w: 800, c: STAGES[sI].c });
    arsenalDraw(c);
    if (G.gm !== 2) scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#ffe14d'], G.gm === 1 ? ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff'] : ['LIVES', '♥'.repeat(Math.max(0, st.lives)), '#ff5d73']);
    if (st.combo >= 6 && G.gm !== 2) txt(c, '×' + (1 + Math.floor(st.combo / 6)), W / 2, 92, { s: 16, w: 900, c: '#ffe14d', sh: 1 }); banner(c, st.ban); };
  function drawBoss(c, pulse) { const B0 = st.boss, w = B0.Wb; if (B0.dead) return; c.save(); c.translate(B0.x, B0.y); c.save(); c.scale(1, B0.ky);
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w * .34, -34); c.lineTo(-w * .12, -42); c.lineTo(w * .12, -42); c.lineTo(w * .34, -34); c.lineTo(w / 2, 0); c.lineTo(w * .38, 30); c.lineTo(w * .14, 38); c.lineTo(-w * .14, 38); c.lineTo(-w * .38, 30); c.closePath();
    const hg = c.createLinearGradient(0, -42, 0, 38); hg.addColorStop(0, '#463a7c'); hg.addColorStop(.5, '#1d1640'); hg.addColorStop(1, '#0d0922'); c.fillStyle = hg; c.shadowColor = B0.fl > 0 ? '#fff' : '#3ef3ff'; c.shadowBlur = 22; c.fill(); c.shadowBlur = 0;
    c.strokeStyle = 'rgba(62,243,255,.8)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,61,240,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w * .46, 4); c.lineTo(w * .46, 4); c.stroke();
    [-1, 1].forEach(sd => { c.fillStyle = Math.sin(G.t * 6) > 0 ? '#ff5d73' : '#ffe14d'; c.beginPath(); c.arc(sd * w * .44, 6, 3.5, 0, TAU); c.fill(); }); c.restore();   /* blinking wing lights */
    const cr = B0.open ? 22 + pulse * 4 : 18, cg = c.createRadialGradient(0, 2, 2, 0, 2, cr); cg.addColorStop(0, '#fff'); cg.addColorStop(.4, B0.open ? '#ff5d73' : '#7a3a6a'); cg.addColorStop(1, 'rgba(255,61,115,0)'); c.fillStyle = cg; c.beginPath(); c.arc(0, 2, cr, 0, TAU); c.fill();   /* the core */
    B0.ch.forEach(q => { if (q.dead) return; const p = { x: q.x, y: q.y, shape: q.shape, kind: 'note' }, r = q.r * (1 + pulse * .05); c.save(); c.shadowColor = q.col; c.shadowBlur = 12; shape(c, p, r);
      const gg = c.createRadialGradient(q.x - r * .3, q.y - r * .3, 1, q.x, q.y, r); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, q.col); gg.addColorStop(1, q.col); c.fillStyle = gg; c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.stroke(); c.restore(); });
    c.restore(); if (B0.open) { const bw = Math.min(200, w * .6), x0 = B0.x - bw / 2, y0 = B0.y + 42 * B0.ky + 8; c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, x0, y0, bw, 6, 3); c.fill(); c.fillStyle = '#ff5d73'; rr(c, x0, y0, bw * B0.hp / B0.hp0, 6, 3); c.fill(); } }
  /* ---------- the keyboard's weapon secrets (Jam), balanced (18 Dec 2026) ----------
     The keys are instruments first: notes and chords only play. Three keys hide an ability each, with a cooldown so they can't
     clear the screen on repeat: a stair key sweeps a pulse laser up the screen (every 8 s), an effect key sends out a sonic
     wave (every 4 s), and both thumbs at once release a nova ring (every 14 s). The green loop circles at the top can still
     be shot to bring a loop in or out, and the musical prizes still float down. In Free Flow the abilities play the pieces. */
  const inP = (x, y, pts) => { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  function discover(id, name, col) { if (st.found[id]) return; st.found[id] = true; st.ban = mkBanner(name, col, { z: 30, d: 1.4 }); buzz([10, 20, 10]); }
  const ready = (k, cd) => { if ((st.cd[k] || 0) > G.t) return false; st.cd[k] = G.t + cd; return true; };
  g.onKey = (k, slid) => { if (FW()) return FLIGHT.onKey(k, slid); if (!st || st.over || k.t !== 'fr' || k.kind === 'loop' || k.kind === 'skin' || slid) return; const now = performance.now();
    if (k.kind === 'rise' && ready('beam', 8)) { st.beam = .55; discover('beam', 'Pulse laser', '#3ef3ff'); }
    else if (k.kind === 'fx' && ready('pulse', 4)) { st.pulses.push({ x: st.x, y: st.y, r: 10, hitIds: new Set() }); discover('pulse', 'Sonic wave', '#d58bff'); }
    st.kh.push({ t: now, z: k.zone }); st.kh = st.kh.filter(e => now - e.t < 150);
    if (st.kh.some(e => e.z === 'left') && st.kh.some(e => e.z === 'right') && ready('nova', 14)) { st.pulses.push({ x: st.x, y: st.y, r: 10, hitIds: new Set(), big: true }); st.kh = []; st.flash = .4; discover('nova', 'Nova!', '#ffe14d'); MUS.rise(0, 1, voice(), [0, 4, 7, 12], grv(), 'blnova'); } };   /* both thumbs at once */
  function prizeWin(q) { const V = voice(), D2 = grv(); st.sc += 50; boom(q.x, q.y, q.col, 22); buzz([10, 30]);
    if (q.k === 0) { MUS.solo('lyric', 0, D2, V); st.pops.push({ x: q.x, y: q.y, t: 0, s: 'Solo!', col: q.col }); }
    else if (q.k === 1) { MUS.rise(0, 1, V, [0, 2, 4, 5, 7, 9, 11, 12, 14], D2, 'blpz'); st.pops.push({ x: q.x, y: q.y, t: 0, s: 'Run!', col: q.col }); }
    else if (q.k === 2) { MUS.chordHere(KIT.strings ? 'strings' : V, { gain: 1.1, fk: 'blpz', roll: true, oct: -1 }); st.pops.push({ x: q.x, y: q.y, t: 0, s: 'Swell!', col: q.col }); }
    else { MUS.riff('blpzb', D2, { kind: 'n', v: KIT.upright ? 'upright' : V, pat: '0..0..4.0...7.4.', oct: -1, gain: 1 }); st.pops.push({ x: q.x, y: q.y, t: 0, s: 'Groove!', col: q.col }); } }   /* a bass line comes in (another prize takes it out) */
  function arsenal(dt) { const W = G.W, H = G.H, jam = STAGE.active();
    /* the laser */
    if (st.beam > 0) { st.beam -= dt; st.pieces.forEach(p => { if (!p.dead && (p.state !== 'enter' || p.t > 0) && Math.abs(p.x - st.x) < p.r + 7 && p.y < st.y) hit(p); }); if (st.boss && !st.boss.dead && Math.abs(st.boss.x - st.x) < 30) bossHit(null, st.x, st.boss.y + 2); st.foes.forEach(f => { if (Math.abs(f.x - st.x) < 10 && f.y < st.y) f.dead = true; }); }
    /* pulse rings */
    st.pulses.forEach(q => { q.r += dt * (q.big ? 560 : 420); st.pieces.forEach(p => { if (p.dead || q.hitIds.has(p)) return; const d = Math.hypot(p.x - q.x, p.y - q.y); if (Math.abs(d - q.r) < p.r + 10) { q.hitIds.add(p); hit(p); } }); st.foes.forEach(f => { if (Math.abs(Math.hypot(f.x - q.x, f.y - q.y) - q.r) < 12) f.dead = true; }); }); st.pulses = st.pulses.filter(q => q.r < (q.big ? 520 : 240));
    /* shots can switch the loop circles at the top */
    if (jam) { const now = performance.now(), L = STAGE.keys().filter(k => k.t === 'fr' && k.kind === 'loop' && k.zone === 'top');
      st.bullets.forEach(b => { if (b.dead || b.y > H * .3) return; for (const k of L) if (inP(b.x, b.y, k.pts) && !(st.lcd[k.id] > now)) { b.dead = true; st.lcd[k.id] = now + 600; STAGE.play(k); boom(b.x, b.y, '#7dffb0', 10); buzz(12); if (!st.found.loop) discover('loop', 'Loop shot!', '#7dffb0'); break; } }); }
    /* musical prizes float down: shoot one for a solo, a run, a swell of strings or a triple shot */
    st.prizeT -= dt; if (st.prizeT <= 0 && !st.over) { st.prizeT = [10, 13, 16][DI()] + Math.random() * 6; const k = (Math.random() * 4) | 0; st.prizes.push({ x: W * (.15 + Math.random() * .7), y: H * .18, vy: 55 + Math.random() * 25, k, col: ['#ffe14d', '#3ef3ff', '#ff8ad8', '#7dffb0'][k], t: 0 }); }
    st.prizes.forEach(q => { q.t += dt; q.y += q.vy * dt; q.x += Math.sin(q.t * 2) * 30 * dt; for (const b of st.bullets) if (!b.dead && Math.hypot(b.x - q.x, b.y - q.y) < 22) { b.dead = true; q.dead = true; prizeWin(q); break; }
      if (!q.dead && Math.hypot(q.x - st.x, q.y - st.y) < 26) { q.dead = true; prizeWin(q); } }); st.prizes = st.prizes.filter(q => !q.dead && q.y < H + 30); }
  function arsenalDraw(c) { const H = G.H;
    if (st.beam > 0) { const a = Math.min(1, st.beam * 4); c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createLinearGradient(st.x - 10, 0, st.x + 10, 0); gl.addColorStop(0, 'rgba(62,243,255,0)'); gl.addColorStop(.5, 'rgba(220,255,255,' + a + ')'); gl.addColorStop(1, 'rgba(62,243,255,0)');
      c.fillStyle = gl; c.fillRect(st.x - 10, 0, 20, st.y - 14); c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.fillRect(st.x - 1.5, 0, 3, st.y - 14); c.restore(); }
    st.pulses.forEach(q => { c.save(); c.globalAlpha = 1 - q.r / (q.big ? 520 : 240); c.strokeStyle = '#d58bff'; c.lineWidth = 4; c.shadowColor = '#d58bff'; c.shadowBlur = 14; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke(); c.restore(); });
    st.prizes.forEach(q => { const p = 1 + Math.sin(q.t * 5) * .12; c.save(); c.translate(q.x, q.y); c.scale(p, p); c.shadowColor = q.col; c.shadowBlur = 18; c.fillStyle = 'rgba(10,8,30,.6)'; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.fill(); c.strokeStyle = q.col; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = q.col; c.beginPath(); c.ellipse(-3, 6, 5, 4, -.4, 0, TAU); c.fill(); c.fillRect(1, -9, 2.5, 15); c.beginPath(); c.moveTo(3.5, -9); c.quadraticCurveTo(10, -6, 8, 0); c.quadraticCurveTo(8, -4, 3.5, -5); c.fill(); c.restore(); }); }
  g.test = { flight: FLIGHT.test, tapPiece: p => tapPiece(p), pieceAt: (x, y) => pieceAt(x, y), get st() { return st; }, jump: n => { st.pieces = []; st.rocks = []; st.foes = []; wave(n); }, bossHit: (x, y) => bossHit(null, x, y) };
  return g;
})();
