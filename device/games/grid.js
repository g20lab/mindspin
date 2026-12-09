/* ======================= Neon Grid: a music game =======================
   The whole screen is one grid of glowing keys, everything from Neon Bowling's hidden instrument laid out in the open and
   played in key with the beat (the shared music module, music.js). Top to bottom, by colour:
     row 1   the beat's four parts (drums, bass, chords, melody) on and off, a flare that plays a little solo, and a crash
     row 2   rhythm riffs that keep going: shaker, congas, claps, cowbell, open hat, ride
     row 3   tune riffs that keep going: arpeggio up, arpeggio down, bassline, chord stabs, high bells, a slow pad
     row 4   held chords on six steps of the scale        row 5   the same chords rolled, a note at a time
     row 6   drums: kick, snare, hat, clap, open hat, tom
     rows 7–10  twenty-four notes, lowest at the bottom left, rising to the right and up
   Slide a finger across notes, chords or drums to play each one it crosses. Hold any of them for about a second and it keeps
   going as its own little part; hold again to stop. The loop pedal, music switch and sound sets sit in the top bar.
   Motion: tilt left or right to drop or lift the notes an octave; swing the phone for a flare and a crash; and mix by moving:
   hold any key and tilt the top of the phone towards you to turn its section up, away to turn it down (the crash key is
   everything at once). The same levels are in the music panel's Mix, which is how it's done by hand in Touch mode. */
const grid = (() => {
  const COLS = 6, ROWS = 10, DEF = 'synthwave';
  const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], RIFC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a', '#8c6bff', '#ff8a3d'];
  const NOTEC = ['#3ef3ff', '#8c6bff', '#ff3df0', '#ffe14d', '#7dff6a'], CHC = ['#ffe14d', '#ffc23d', '#ffa03a', '#ff7a3d', '#ff5a6a', '#ff4aa0'];
  const DRC = ['#ff4d6d', '#ff9f43', '#ffe14d', '#3ef3ff', '#7dff6a', '#c86bff'];
  const RIFL = [{ kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'h', v: 'conga', pat: '..x..x.x..x...x.', gain: .9 }, { kind: 'h', v: 'clap', pat: '....x.......x...', gain: .6 },
    { kind: 'h', v: 'cow', pat: 'x..x..x...x..x..', gain: .45 }, { kind: 'h', v: 'open', pat: '..x...x...x...x.', gain: .45 }, { kind: 'h', v: 'ride', pat: 'x.xxx.xxx.xxx.xx', gain: .35 }];
  const RIFT = [{ kind: 'n', a: true, pat: '0123012301230123', gain: .5 }, { kind: 'n', a: true, pat: '3.2.1.0.3.2.1.0.', oct: 1, gain: .5 }, { kind: 'n', v: 'sbass', pat: '0..0..4.0..0.4.2', oct: -2, gain: 1.3 },
    { kind: 'c', c: true, pat: '..x...x...x...x.', gain: .4 }, { kind: 'n', v: 'bell', pat: '7...5...9...6.8.', oct: 1, gain: .45 }, { kind: 'c', v: 'pad', pat: 'x...............', gain: .35 }];
  const DRUMV = ['k808', 'ds', 'chh', 'clap', 'open', 'tom'], DRUMF = ['hk', 'asnare', 'chh', 'clap', 'open', 'conga'];
  const DRUMPAT = ['x...x...x...x...', '....x.......x...', 'x.x.x.x.x.x.x.x.', '....x..x....x...', '..x...x...x...x.', 'x.....x...x.....'];
  /* the sound packs: what the notes (v), the running parts (a), the chords (c) and the six drums (d) play. Any voice this
     build doesn't have falls back to a close one, so every pack always sounds. */
  const SOUNDS = [
    { n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab', d: ['hk', 'ds', 'chh', 'clap', 'open', 'tom'] },
    { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab', d: ['k808', 'clap', 'chh', 'snap', 'open', 'cow'] },
    { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL', d: ['ck', 'ns', 'chh', 'clap', 'open', 'cow'] },
    { n: 'Dream', v: 'bell', a: 'arp', c: 'pad', d: ['tk', 'bigs', 'ride', 'shaker', 'open', 'conga'] },
    { n: 'Grand piano', v: 'piano', a: 'piano', c: 'piano', d: ['akick', 'asnare', 'chh', 'snap', 'ride', 'tom'] },
    { n: 'Electric piano', v: 'rhodes', a: 'rhodes', c: 'rhodes', d: ['akick', 'asnare', 'chh', 'snap', 'open', 'conga'] },
    { n: 'Organ', v: 'organ', a: 'organ', c: 'organ', d: ['akick', 'asnare', 'tamb', 'clap', 'ride', 'tom'] },
    { n: 'Strings', v: 'strings', a: 'strings', c: 'strings', d: ['akick', 'asnare', 'shaker', 'clap', 'ride', 'tom'] },
    { n: 'Steel drums', v: 'steel', a: 'steel', c: 'strum', d: ['akick', 'clave', 'shaker', 'congaS', 'congaO', 'cow'] },
    { n: 'Marimba', v: 'marim', a: 'marim', c: 'marim', d: ['akick', 'clave', 'shaker', 'bongoH', 'bongoL', 'guiro'] },
    { n: 'Thumb piano', v: 'kal', a: 'kal', c: 'kal', d: ['akick', 'cajonS', 'shaker', 'clap', 'cajonB', 'conga'] },
    { n: 'Desert oud', v: 'oud', a: 'oud', c: 'oud', d: ['doum', 'tek', 'tamb', 'ka', 'doum', 'tek'] },
    { n: 'Bhangra', v: 'tumbi', a: 'tumbi', c: 'stab', d: ['dholL', 'dholH', 'chh', 'clap', 'open', 'dholL'] },
    { n: 'Reggae', v: 'reed', a: 'upright', c: 'skank', d: ['akick', 'rim', 'chh', 'snap', 'open', 'tom'] },
    { n: 'Amapiano', v: 'logd', a: 'bell', c: 'pad', d: ['k808', 'shaker', 'chh', 'clap', 'open', 'logd'] },
    { n: 'Dubstep', v: 'wob', a: 'reese', c: 'stab', d: ['k808', 'snap', 'chh', 'clap', 'open', 'tom'] },
    { n: '808 bass', v: 'b808', a: 'sub', c: 'stab', d: ['k808', 'clap', 'chh', 'snap', 'open', 'cow'] },
    { n: 'Chip octaves', v: 'oct', a: 'tri', c: 'chipL', d: ['ck', 'ns', 'chh', 'clap', 'open', 'cow'] } ];
  const ok = v => v && KIT[v];
  const sndI = () => cl(store.get('gridsnd', 0) | 0, 0, SOUNDS.length - 1);
  const cs = () => { const o = SOUNDS[sndI()]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : 'arp', c: ok(o.c) ? o.c : 'stab', d: o.d.map((x, i) => ok(x) ? x : (ok(DRUMV[i]) ? DRUMV[i] : DRUMF[i])) }; };
  const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };

  let st = null, cells = [], box = { x: 0, y: 0, w: 0, h: 0 }, T0 = performance.now();
  const now = () => (performance.now() - T0) / 1000;
  /* the keys, by row */
  function build() { const out = [], add = (r, k, kind, i, col) => out.push({ r, k, kind, i, col, fl: 0 });
    for (let k = 0; k < 4; k++) add(0, k, 'part', k, PADC[k]); add(0, 4, 'flare', 0, '#ffe14d'); add(0, 5, 'crash', 0, '#ffffff');
    for (let k = 0; k < 6; k++) add(1, k, 'rl', k, RIFC[k]);
    for (let k = 0; k < 6; k++) add(2, k, 'rt', k, RIFC[(k + 1) % 6]);
    for (let k = 0; k < 6; k++) add(3, k, 'chord', k, CHC[k]);
    for (let k = 0; k < 6; k++) add(4, k, 'roll', k, CHC[k]);
    for (let k = 0; k < 6; k++) add(5, k, 'drum', k, DRC[k]);
    for (let r = 6; r < 10; r++) for (let k = 0; k < 6; k++) { const n = (9 - r) * 6 + k; add(r, k, 'note', n, NOTEC[n % 5]); }
    return out; }
  const G2 = () => G;
  function lay() { const bar = G.el && G.el.querySelector('.gxbar'), top = bar ? Math.round(bar.getBoundingClientRect().bottom) + 10 : 64, bot = 22, side = 8;
    box = { x: side, y: top, w: G.W - side * 2, h: G.H - top - bot }; }
  const gap = () => Math.max(5, Math.min(box.w, box.h) * .016);
  /* each row's height: the note rows are a touch taller, where thumbs spend most time */
  const SEP = [0, 2, 4, 5];   /* a wider gap after these rows, between the sections */
  const rowH = r => { const unit = (box.h - SEP.length * gap() * 2.2) / (6 + 4 * 1.3); return r >= 6 ? unit * 1.3 : unit; };
  const rowY = r => { let y = box.y; for (let i = 0; i < r; i++) y += rowH(i) + (SEP.includes(i) ? gap() * 2.2 : 0); return y; };
  function rect(q) { const gp = gap(), w = (box.w - gp * (COLS - 1)) / COLS, h = rowH(q.r) - gp; return { x: box.x + q.k * (w + gp), y: rowY(q.r), w, h }; }
  function cellAt(p) { for (const q of cells) { const R = rect(q); if (p.x >= R.x - 2 && p.x <= R.x + R.w + 2 && p.y >= R.y - 2 && p.y <= R.y + R.h + 2) return q; } return null; }

  /* playing a key */
  const oct = () => G.mode === 'motion' && st ? st.oct : 0;
  function spark(q, n = 10) { const R = rect(q), cx = R.x + R.w / 2, cy = R.y + R.h / 2; for (let k = 0; k < n; k++) { const a = rnd(0, TAU), v = rnd(70, 200); st.P.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .55, L: .55, col: q.col }); }
    st.rip.push({ x: cx, y: cy, t: 0, col: q.col }); if (st.rip.length > 8) st.rip.shift(); }
  function specOf(q) { const s = cs();
    if (q.kind === 'drum') return { kind: 'h', v: s.d[q.i], pat: DRUMPAT[q.i], gain: q.i === 0 ? 1.5 : .8 };
    if (q.kind === 'note') return { kind: 'n', v: s.v, pat: arpPat(q.i % 5), oct: Math.floor(q.i / 5) - 1 + oct(), gain: .5 };
    if (q.kind === 'chord') return { kind: 'c', v: s.c, deg: Math.min(5, q.i), pat: 'x.......x...x...', gain: .4 };
    if (q.kind === 'roll') return { kind: 'n', v: s.a, pat: arpPat(Math.min(5, q.i)), gain: .45 };
    return null; }
  function play(q, quiet) { const s = cs(); q.fl = 1;
    if (q.kind === 'part') MUS.layer(q.i, DEF);
    else if (q.kind === 'rl' || q.kind === 'rt') { const sp = Object.assign({}, (q.kind === 'rl' ? RIFL : RIFT)[q.i]); if (sp.a) sp.v = s.a; if (sp.c) sp.v = s.c; if (!ok(sp.v)) sp.v = 'lead'; MUS.riff('gr' + q.kind + q.i, DEF, sp); }
    else if (q.kind === 'flare') { MUS.solo('flare', 0, DEF, s.a); st.flash = 1; }
    else if (q.kind === 'crash') { MUS.hit(0, DEF, ok('crash') ? 'crash' : 'open', 0, 'gcr', 1.4); MUS.hit(0, DEF, s.d[0], 0, 'gck', 1.6); st.flash = .6; }
    else if (q.kind === 'chord') MUS.chord(q.i, DEF, s.c, 'gch' + q.i);
    else if (q.kind === 'roll') MUS.chord(q.i, DEF, s.a, 'gro' + q.i, true);
    else if (q.kind === 'drum') MUS.hit(0, DEF, s.d[q.i], 0, 'gdr' + q.i, q.i === 0 ? 2 : 1.2);
    else if (q.kind === 'note') MUS.hit(4 + (q.i % 5), DEF, s.v, Math.floor(q.i / 5) - 1 + oct(), 'gn' + q.i);
    st.played++; spark(q, quiet ? 5 : 10); buzz(quiet ? 4 : 8); }
  const latchId = q => 'glt' + q.kind + q.i;
  function latch(q) { const sp = specOf(q); if (!sp || !ok(sp.v)) return; const on = MUS.riff(latchId(q), DEF, sp); buzz(on ? [10, 40, 10] : 20); spark(q, 16); }
  const isOn = q => q.kind === 'part' ? MUS.live() && MUS.layerOn(q.i) : q.kind === 'rl' || q.kind === 'rt' ? MUS.riffOn('gr' + q.kind + q.i) : MUS.riffOn(latchId(q));
  const beatOf = q => q.kind === 'rl' || q.kind === 'rt' ? MUS.riffBeat('gr' + q.kind + q.i) : MUS.riffBeat(latchId(q));
  /* which part of the mixer a key belongs to */
  const SEC = { part: 'beat', rl: 'riffs', rt: 'riffs', chord: 'chords', roll: 'chords', drum: 'drums', note: 'notes', flare: 'notes', crash: 'all' };
  const SECN = { beat: 'Beat', riffs: 'Riffs', chords: 'Chords', drums: 'Drums', notes: 'Notes', all: 'Everything' };
  const vol = k => (MUS.VOL[k] == null ? 5 : MUS.VOL[k]);
  const slides = q => q.kind === 'note' || q.kind === 'drum' || q.kind === 'chord' || q.kind === 'roll';

  const g = { recentre: true, music: 'always', id: 'grid', n: 'Neon Grid', hue: '#ff3df0', ic: 'ggrid', line: 'A screen full of glowing keys that always play in tune.',
    tag: 'Turn on a beat, add riffs that keep going, play chords and notes over the top, and loop what you play. Everything is in key, so nothing sounds wrong.',
    how: { touch: 'Tap the keys. Slide across the notes, chords or drums to play each one. Hold a key for a second to keep it going. The loop button records what you play, and the sliders button has a mixer.', motion: 'Play the keys with your fingers. Hold any key and tilt the top of the phone towards you to turn that section up, or away to turn it down. Tilt left or right for an octave down or up, and swing the phone for a flare and a crash.' },
    best: { fmt: b => 'Most notes in one jam: ' + b, better: (a, b) => a > b } };
  g.sounds = () => SOUNDS.map(o => o.n);
  g.sound = () => sndI();
  g.setSound = i => store.set('gridsnd', cl(i | 0, 0, SOUNDS.length - 1));
  g.lay = () => lay();
  g.start = () => { cells = build(); st = { P: [], rip: [], played: 0, flash: 0, oct: 0, drag: null, hold: null }; lay(); if (!MUS.M.on) MUS.setOn(true); if (vol('all') < 1) { MUS.setVol('all', 5); toast('Volume was all the way down, so it is back to normal', 2600); } MUS.ui(); if (G.mode === 'motion') recenter(); };
  g.stop = () => { const b = store.get('best_grid', 0) | 0; if (st && st.played > b) store.set('best_grid', st.played); };
  g.down = p => { if (!st) return; const q = cellAt(p); if (!q) return; play(q); st.drag = q; st.hold = slides(q) ? { q, t: performance.now() } : null;
    if (G.mode === 'motion') st.mix = { sec: SEC[q.kind], t: performance.now(), b0: null, v0: vol(SEC[q.kind]), on: false }; };
  g.move = p => { if (!st || !st.drag || (st.mix && st.mix.on)) return; const q = cellAt(p); if (q && q !== st.drag && slides(q) && slides(st.drag)) { st.drag = q; st.hold = null; play(q, true); } };
  g.up = () => { if (st) { st.drag = null; st.hold = null; st.mix = null; } };
  g.flick = () => { if (!st) return; const f = cells.find(q => q.kind === 'flare'), c = cells.find(q => q.kind === 'crash'); if (f) play(f); if (c) play(c); };
  g.step = dt => { if (!st) return; const t = performance.now();
    /* mixing by moving: once a held key's phone has tilted a few degrees, that section's volume follows the tilt (a step per 3.5°) */
    /* only after the key has been held still for a moment does tilting mix; a hand moving while playing never does. By motion
       a section goes down to 1, never silent (silence is a deliberate choice, made with the sliders) */
    if (st.mix && G.mode === 'motion') { const held = t - st.mix.t; if (held > 350 && st.mix.b0 == null) st.mix.b0 = MO.b;
      if (st.mix.b0 != null) { const d = MO.b - st.mix.b0; if (!st.mix.on && Math.abs(d) > 7) { st.mix.on = true; st.hold = null; buzz(10); }
        if (st.mix.on) { const v = cl(Math.round(st.mix.v0 + (d - Math.sign(d) * 7) / 3.5), 1, 10); if (v !== vol(st.mix.sec)) { MUS.setVol(st.mix.sec, v); buzz(v === 1 || v === 10 ? 30 : 5); } } } }
    if (st.hold && t - st.hold.t > 850 && !(st.mix && st.mix.on)) { latch(st.hold.q); st.hold = null; }
    if (G.mode === 'motion') { const tg = MO.g - MO.g0, o = tg > 11 ? 1 : tg < -11 ? -1 : 0; if (o !== st.oct) { st.oct = o; buzz(6); } } else st.oct = 0;
    cells.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3); }); st.flash = Math.max(0, st.flash - dt * 1.6);
    st.rip.forEach(r => { r.t += dt; }); st.rip = st.rip.filter(r => r.t < 1.1);
    st.P.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 3; s.vy *= 1 - dt * 3; s.l -= dt; }); st.P = st.P.filter(s => s.l > 0); };

  /* drawing */
  function glyph(c, q, R, col) { const cx = R.x + R.w / 2, cy = R.y + R.h / 2, s = Math.min(R.w, R.h) * .2; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (q.kind === 'part') { if (q.i === 0) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); } else if (q.i === 1) { for (let k = 0; k <= 12; k++) { const x = cx - s * 1.2 + k * s * .2; c.lineTo(x, cy + Math.sin(k * .9) * s * .7); } c.stroke(); }
      else if (q.i === 2) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s, cy + k * s * .6); c.lineTo(cx + s, cy + k * s * .6); }); c.stroke(); } else { c.arc(cx - s * .35, cy + s * .55, s * .4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .55); c.lineTo(cx + s * .05, cy - s); c.lineTo(cx + s * .7, cy - s * .7); c.stroke(); } }
    else if (q.kind === 'flare') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(cx + Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55); c.lineTo(cx + Math.cos(a) * s * 1.1, cy + Math.sin(a) * s * 1.1); } c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); }
    else if (q.kind === 'crash') { c.ellipse(cx, cy, s * 1.2, s * .35, -.2, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + s); c.stroke(); }
    else if (q.kind === 'rl' || q.kind === 'rt') { c.arc(cx, cy, s * .75, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(cx + s * .75, cy - s * .45); c.lineTo(cx + s * .8, cy + s * .1); c.lineTo(cx + s * .3, cy - s * .05); c.stroke(); }
    else if (q.kind === 'chord') { [-1, 0, 1].forEach(k => { c.moveTo(cx - s * .8, cy + k * s * .45); c.lineTo(cx + s * .8, cy + k * s * .45); }); c.stroke(); }
    else if (q.kind === 'roll') { c.moveTo(cx - s, cy + s * .6); c.lineTo(cx - s * .35, cy + s * .6); c.lineTo(cx - s * .35, cy); c.lineTo(cx + s * .3, cy); c.lineTo(cx + s * .3, cy - s * .6); c.lineTo(cx + s, cy - s * .6); c.stroke(); }
    else if (q.kind === 'drum') { c.arc(cx, cy, s * (q.i === 0 ? .8 : .5), 0, TAU); q.i === 0 ? c.fill() : c.stroke(); } }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H, t = now();
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0322'); bg.addColorStop(.6, '#22084a'); bg.addColorStop(1, '#3a0d5e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .18; c.strokeStyle = '#ff3df0'; c.lineWidth = 1; for (let x = -W; x <= W * 2; x += 34) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .2, H * .2); c.lineTo(x, H); c.stroke(); } c.restore();
    if (st.flash > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = st.flash * .5; const fg = c.createRadialGradient(W / 2, box.y, 0, W / 2, box.y, H * .8); fg.addColorStop(0, '#fff6c0'); fg.addColorStop(1, 'rgba(255,61,240,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H); c.restore(); }
    /* the beat: every key breathes a little on each beat while the music plays */
    let beat = 0; if (MUS.live() && typeof B !== 'undefined' && B.on && AC) { const d = 60 / B.bpm, ph = ((AC.currentTime - B.start) / d % 1 + 1) % 1; beat = Math.max(0, 1 - ph * 4); }
    cells.forEach(q => { const R = rect(q), on = isOn(q), bt = on ? beatOf(q) : 0; let rip = 0; st.rip.forEach(r => { const d = Math.hypot(R.x + R.w / 2 - r.x, R.y + R.h / 2 - r.y), w = r.t * 520; rip = Math.max(rip, Math.max(0, 1 - Math.abs(d - w) / 60) * (1 - r.t / 1.1)); });
      const lift = q.fl * .06, x = R.x - R.w * lift / 2, y = R.y - R.h * lift / 2, w = R.w * (1 + lift), h = R.h * (1 + lift), rad = Math.min(w, h) * .18;
      const isNote = q.kind === 'note', o = isNote ? oct() : 0, lv = (vol(SEC[q.kind]) / 5) * (q.kind === 'crash' ? 1 : vol('all') / 5), mixing = st.mix && st.mix.on, dim = mixing && st.mix.sec !== 'all' && SEC[q.kind] !== st.mix.sec ? .35 : 1, a = (.05 + .05 * Math.min(2, lv)) * dim + beat * .06 + rip * .25 + (on ? .35 + bt * .3 : 0) + q.fl * .7 + (isNote && o ? .06 : 0);
      c.save(); c.globalCompositeOperation = 'lighter'; if (on || q.fl > .05) { c.shadowColor = q.col; c.shadowBlur = 14 + q.fl * 20; }
      rr(c, x, y, w, h, rad); c.fillStyle = q.col; c.globalAlpha = Math.min(.95, a); c.fill(); c.shadowBlur = 0;
      c.globalAlpha = Math.min(1, (.3 + .25 * Math.min(1.6, lv)) * dim + q.fl * .45 + (on ? .3 : 0)); c.strokeStyle = q.fl > .3 ? '#fff' : q.col; c.lineWidth = on ? 2.5 : 1.5; c.stroke();
      if (!isNote) { c.globalAlpha = .75 + q.fl * .25; glyph(c, q, { x, y, w, h }, q.fl > .3 || on ? '#fff' : q.col); }
      else if (q.i % 5 === 0) { c.globalAlpha = .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w / 2, y + h - 9, 2.5, 0, TAU); c.fill(); }   /* a dot on each home note */
      c.restore(); });
    /* the octave tilt, when playing by motion: three small marks under the grid */
    if (G.mode === 'motion') { const y = H - 12; [-1, 0, 1].forEach(k => { c.fillStyle = k === st.oct ? '#ffe14d' : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(W / 2 + k * 14, y, k === st.oct ? 4 : 3, 0, TAU); c.fill(); }); }
    if (st.mix && st.mix.on) { const v = vol(st.mix.sec), x = W - 34, y0 = box.y + 30, y1 = H - 60, fy = y1 - (y1 - y0) * v / 10;
      c.save(); c.fillStyle = 'rgba(10,3,34,.72)'; rr(c, x - 16, y0 - 24, 44, y1 - y0 + 52, 22); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, x - 4, y0, 8, y1 - y0, 4); c.fill(); const gr = c.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, '#ff3df0'); gr.addColorStop(1, '#3ef3ff'); c.fillStyle = gr; rr(c, x - 4, fy, 8, y1 - fy, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k <= 10; k++) c.fillRect(x + 8, y1 - (y1 - y0) * k / 10 - .5, k === 5 ? 9 : 5, 1);
      c.shadowColor = '#3ef3ff'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, fy, 12, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#0a0322'; c.font = '800 12px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), x, fy + .5);
      c.fillStyle = 'rgba(10,3,34,.8)'; const lbl = SECN[st.mix.sec]; c.font = '800 16px Inter, system-ui, sans-serif'; const tw = c.measureText(lbl).width + 28; rr(c, W / 2 - tw / 2, box.y - 4, tw, 32, 16); c.fill();
      c.fillStyle = '#fff'; c.fillText(lbl, W / 2, box.y + 12); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; st.P.forEach(s => { c.globalAlpha = Math.max(0, s.l / s.L); c.fillStyle = s.col; c.beginPath(); c.arc(s.x, s.y, 2.5, 0, TAU); c.fill(); }); c.restore(); };
  g.test = { get st() { return st; }, vol, missing: () => [...new Set(SOUNDS.flatMap(o => [o.v, o.a, o.c, ...o.d]))].filter(x => !KIT[x]), cells: () => cells.map(q => { const R = rect(q); return { kind: q.kind, i: q.i, x: R.x + R.w / 2, y: R.y + R.h / 2, w: R.w, h: R.h, on: isOn(q) }; }) };
  return g;
})();
