/* ======================= Loop Field: a whole screen of loops, played by sliding a finger =======================
   Four ways to play, picked on the start screen:
     Play         every circle is a loop (drums, percussion, bass, chords, arpeggios, tunes, a column each). Slide a finger
                  around and each circle you cross switches on or off, so moving your hand builds and changes the groove.
     Chase        one circle lights up. Keep your finger on the screen and get to it: the quicker, the more points. Reaching it
                  switches its loop on, so the song grows as you play (the oldest loops drop out to make room). 60 seconds.
     Beat Chase   like Chase, in time: a new circle lights up every two beats with a ring closing in on it. Reach it before the
                  ring closes; arrive just as it closes for the most points. Streaks multiply. 60 seconds.
     Colours      the screen is fields of colour. Each column is a note, each row an instrument: high tune, tune, arpeggio,
                  chords, bass, low bass. Move a finger to play; rest it and the note repeats with the beat.
   Only the top bar stays: music on/off, the mixer and sound packs, the loop pedal. */
const field = (() => {
  const DEF = 'funk', COLC = ['#ff4d6d', '#ff9f43', '#3ef3ff', '#ffe14d', '#c86bff', '#7dff6a'];
  const FAM = [
    [['h', 'k808', 'x...x...x...x...', 1.1], ['h', 'akick', 'x.....x...x.....', 1], ['h', 'asnare', '....x.......x...', .7], ['h', 'clap', '....x.......x..x', .6], ['h', 'chh', 'x.x.x.x.x.x.x.x.', .4],
      ['h', 'chh', 'xxxxxxxxxxxxxxxx', .25], ['h', 'open', '..x...x...x...x.', .4], ['h', 'snap', '...x..x....x..x.', .6], ['h', 'rim', '..x..x..x..x.x..', .5], ['h', 'ride', 'x.xxx.xxx.xxx.xx', .3]],
    [['h', 'shaker', 'x.x.x.x.x.x.x.x.', .5], ['h', 'tamb', '.x.x.x.x.x.x.x.x', .4], ['h', 'cow', 'x..x..x...x..x..', .4], ['h', 'clave', 'x..x..x...x.x...', .5], ['h', 'bongoH', 'x.xx.x.xx.x.x.xx', .5],
      ['h', 'congaO', 'x..x..x.....x...', .6], ['h', 'congaS', '....x.......x..x', .55], ['h', 'agogoH', 'x.x.xx.x.x.x.xx.', .4], ['h', 'guiro', 'x...x...x...x...', .4], ['h', 'tambora', 'x.....x.x.....x.', .8]],
    [['n', 'sbass', '0..0..4.0..0.4.2', 1.2, -2], ['n', 'b808', '0..0..0...0.0..4', 1.2, -1], ['n', 'upright', '0..0.4..2..0.4..', 1, -1], ['n', 'sbass', '0...2...3...4...', 1.1, -2], ['n', 'sbass', '0.5.0.5.0.5.0.5.', 1.1, -2],
      ['n', 'b808', '0.......0.......', 1.2, -1], ['n', 'upright', '0.4.7.4.0.4.7.4.', 1, -1], ['n', 'acid', '0.0.7.0.0.5.0.3.', .8, -1], ['n', 'sbass', '0..0..0.0..0..0.', 1.1, -2], ['n', 'upright', '0...0...4...4...', 1, -1]],
    [['c', 'stab', '..x...x...x...x.', .4], ['c', 'rhodes', 'x..x..x...x.x...', .45], ['c', 'pad', 'x...............', .38], ['c', 'strings', 'x.......x.......', .35], ['c', 'organ', '..x...x...x...x.', .4],
      ['c', 'piano', 'x.x...x.x...x...', .4], ['c', 'stab', '.x.x....x.x.....', .38], ['c', 'rhodes', 'x.......x...x...', .45], ['c', 'marim', 'x..x..x.x..x..x.', .35], ['c', 'kal', '.x.x.x.x.x.x.x.x', .3]],
    [['n', 'arp', '0.2.4.7.4.2.0.2.', .4, 1], ['n', 'arp', '0123012301230123', .4, 0], ['n', 'marim', '0.4.2.4.0.4.2.4.', .4, 1], ['n', 'kal', '0..2..4.2..0....', .45, 1], ['n', 'arp', '024.024.024.0245', .4, 0],
      ['n', 'steel', '4.2.0...2.4.7...', .4, 1], ['n', 'arp', '0123456789876543', .35, 0], ['n', 'bell', '.4.4.4.4.4.4.4.4', .35, 1], ['n', 'marim', '0.5.0.5.0.5.0.5.', .4, 1], ['n', 'kal', '7.5.4.2.4.5.7.9.', .4, 0]],
    [['n', 'lead', '4...5.4.2...0...', .4, 0], ['n', 'bell', '7..9..7.......4.', .32, 1], ['n', 'lead', '7.5.4.2.0.......', .4, 1], ['n', 'bell', '9.7.9.8.9.7.9.6.', .32, 1], ['n', 'reed', '7...5.4.........', .38, 0],
      ['n', 'oud', '0.1.2.4.2.1.0...', .4, 0], ['n', 'lead', '4..3..2.1..2..3.', .4, 1], ['n', 'bell', '7...5...9...6.8.', .4, 1], ['n', 'steel', '0.2.4.2.7.4.2...', .38, 1], ['n', 'lead', '9...7...5.4.2...', .38, 0]]];
  const FALL = { h: 'shaker', n: 'lead', c: 'stab' };
  const spec = (col, row) => { const f = FAM[col][row % FAM[col].length], v = KIT[f[1]] ? f[1] : FALL[f[0]]; return { kind: f[0], v, pat: f[2], gain: f[3], oct: f[4] || 0 }; };
  /* the sound packs for Colours */
  const PACKS = [{ n: 'Electric piano', v: 'rhodes', a: 'rhodes', c: 'rhodes' }, { n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab' }, { n: 'Vibes', v: 'bell', a: 'bell', c: 'pad' }, { n: 'Marimba', v: 'marim', a: 'marim', c: 'marim' },
    { n: 'Steel drums', v: 'steel', a: 'steel', c: 'steel' }, { n: 'Thumb piano', v: 'kal', a: 'kal', c: 'kal' }, { n: 'Grand piano', v: 'piano', a: 'piano', c: 'piano' }, { n: 'Strings', v: 'strings', a: 'strings', c: 'strings' },
    { n: 'Organ', v: 'organ', a: 'organ', c: 'organ' }, { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL' }, { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab' }, { n: 'Oud', v: 'oud', a: 'oud', c: 'pad' }];
  const sndI = () => cl(store.get('field_snd', 0) | 0, 0, PACKS.length - 1), ok = v => v && KIT[v];
  const pk = () => { const o = PACKS[sndI()]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : 'arp', c: ok(o.c) ? o.c : 'stab' }; };
  let st = null, box = { x: 0, y: 0, w: 0, h: 0 }, cells = [];
  const MODE = () => G.gm || 0, GAME = () => MODE() === 1 || MODE() === 2, COLS = () => MODE() === 3 ? 7 : 6;
  function lay() { const b = G.el && G.el.querySelector('.gxbar'), top = (b ? Math.round(b.getBoundingClientRect().bottom) : 56) + (GAME() ? 52 : 8);
    box = { x: 6, y: top, w: G.W - 12, h: G.H - top - 14 }; const C = COLS(), cw = box.w / C, R = MODE() === 3 ? 6 : Math.max(5, Math.floor(box.h / cw)), ch = box.h / R; cells = [];
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) cells.push({ r, k, x: box.x + k * cw, y: box.y + r * ch, w: cw, h: ch, cx: box.x + (k + .5) * cw, cy: box.y + (r + .5) * ch, rad: Math.min(cw, ch) * .42, id: 'fl' + k + '_' + r, fl: 0 }); }
  const cellAt = p => cells.find(q => p.x >= q.x && p.x < q.x + q.w && p.y >= q.y && p.y < q.y + q.h) || null;
  const inCircle = (q, p) => Math.hypot(p.x - q.cx, p.y - q.cy) < q.rad * 1.05;
  /* ---------- Play: crossing a circle switches its loop ---------- */
  const toggle = q => { const on = MUS.riff(q.id, store.get('mus_groove', DEF), spec(q.k, q.r)); q.fl = 1; st.rip.push({ x: q.cx, y: q.cy, t: 0, col: COLC[q.k] }); buzz(on ? 9 : 5); return on; };
  /* ---------- Chase and Beat Chase ---------- */
  const pickTarget = () => { const pool = cells.filter(q => !st.tgt || q.id !== st.tgt.q.id).filter(q => !st.fin || Math.hypot(q.cx - st.fin.x, q.cy - st.fin.y) > box.w * .35);
    const q = (pool.length ? pool : cells)[(Math.random() * (pool.length || cells.length)) | 0]; st.tgt = { q, t: 0, life: MODE() === 2 ? 2 * beat() : 99 }; };
  const beat = () => 60 / (B.on ? B.bpm : 100);
  function reach(q) { const t = st.tgt; if (!t || t.q.id !== q.id) return; const D = store.get('mus_groove', DEF);
    let pts; if (MODE() === 1) pts = Math.max(10, Math.round(100 * (1 - t.t / 3))); else { const left = 1 - t.t / t.life; pts = 50 + Math.round(50 * (1 - left)); }   /* Beat Chase: the later (closer to the ring closing) the better */
    st.streak = t.t < (MODE() === 1 ? 1.6 : t.life) ? st.streak + 1 : 0; const mult = 1 + Math.floor(st.streak / 5); st.score += pts * mult; st.hits++;
    if (!MUS.riffOn(q.id)) { MUS.riff(q.id, D, spec(q.k, q.r)); st.chain.push(q.id); if (st.chain.length > 8) { const old = st.chain.shift(), oq = cells.find(c => c.id === old); if (oq && MUS.riffOn(old)) MUS.riff(old, D, spec(oq.k, oq.r)); } }   /* the song grows; the oldest loop makes room */
    st.pop.push({ x: q.cx, y: q.cy, t: 0, s: '+' + pts * mult }); q.fl = 1; buzz([10, 30, 10]); try { MUS.hit(4 + st.hits % 5, D, KIT.bell ? 'bell' : 'lead', 1, q.id, 1, true); } catch (e) {} pickTarget(); }
  /* ---------- Colours: each field a note on an instrument ---------- */
  const ROWS = [['v', 2], ['v', 1], ['a', 0], ['c', 0], ['b', -1], ['s', -2]];
  function sound(q) { const D = store.get('mus_groove', DEF), s = pk(), [w, o] = ROWS[q.r] || ROWS[0]; q.fl = 1; st.notes++;
    if (w === 'c') MUS.chord(q.k % 6, D, s.c, q.id, q.k > 5);
    else MUS.hit(4 + q.k, D, w === 'b' ? (ok('upright') ? 'upright' : 'sbass') : w === 's' ? (ok('b808') ? 'b808' : 'sbass') : s[w], o, q.id, w === 'b' || w === 's' ? 1.4 : 1.1); }
  const cellCol = q => `hsl(${Math.round(q.k / 7 * 330)},${92 - q.r * 3}%,${64 - q.r * 5}%)`;
  /* ---------- fingers ---------- */
  function fdown(p, id) { if (!st || st.over) return; const q = cellAt(p); st.f[id] = { q: null, p, t: 0 }; if (id === 'p') st.fin = p; fmove(p, id); }
  function fmove(p, id) { const f = st && st.f[id]; if (!f) return; f.p = p; if (id === 'p') st.fin = p; const q = cellAt(p), m = MODE();
    if (m === 3) { if (q && q !== f.q) { f.q = q; f.t = 0; sound(q); } return; }
    const inside = q && inCircle(q, p) ? q : null; if (inside === f.q) return; f.q = inside; if (!inside) return;
    if (m === 0) toggle(inside); else { inside.fl = Math.max(inside.fl, .5); reach(inside); } }
  function fup(id) { if (st) delete st.f[id]; }
  const g = { music: 'always', id: 'field', n: 'Loop Field', hue: '#3ef3ff', ic: 'gfield', line: 'A screen full of loops. Slide a finger to build a groove, or chase the light.',
    tag: 'A whole screen of loops: drums, percussion, bass, chords, arpeggios and tunes. Slide your finger around to switch them on and off, chase the circle that lights up, or paint with fields of colour.',
    how: { touch: 'Slide a finger over the circles: each one you cross switches its loop on or off. The music button at the top changes the beat; the loop pedal records you.', motion: 'Play with your fingers: slide across the circles to switch loops on and off.' },
    best: { fmt: b => 'Most loops at once: ' + b, better: (a, b) => a > b },
    modes: [{ n: 'Play', tag: 'Slide across the circles to switch loops on and off and build your own groove.', best: { fmt: b => 'Most loops at once: ' + b, better: (a, b) => a > b } },
      { n: 'Chase', tag: 'A circle lights up: keep your finger down and get there fast. Each one you reach joins the song. 60 seconds.',
        how: { touch: 'Keep a finger on the screen and slide it to the circle that lights up. The faster, the more points; quick in a row multiplies them.', motion: 'Slide your finger to the circle that lights up.' }, best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } },
      { n: 'Beat Chase', tag: 'A circle lights up on the beat with a ring closing in. Reach it before the ring closes; just as it closes scores most. 60 seconds.',
        how: { touch: 'Slide to each lit circle before its ring closes. Arriving right as it closes scores most; streaks multiply.', motion: 'Slide your finger to each lit circle in time.' }, best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } },
      { n: 'Colours', tag: 'Fields of colour: each column a note, each row an instrument. Move to play, rest to repeat with the beat.',
        how: { touch: 'Move a finger across the colours to play. Top rows are tunes, then arpeggio, chords, bass and low bass. Rest your finger and it repeats in time.', motion: 'Play with your fingers across the colours.' }, best: { fmt: b => 'Most notes in one go: ' + b, better: (a, b) => a > b } }] };
  g.sounds = () => PACKS.map(o => o.n); g.sound = () => sndI(); g.setSound = i => store.set('field_snd', cl(i | 0, 0, PACKS.length - 1));
  g.preview = () => { const s = pk(); MUS.preview(store.get('mus_groove', DEF), s.v, s.c); };
  g.lay = () => lay();
  g.start = () => { st = { f: {}, rip: [], pop: [], tgt: null, score: 0, hits: 0, streak: 0, chain: [], left: 60, notes: 0, most: 0, over: false, fin: null }; lay(); if (!MUS.M.on) MUS.setOn(true); MUS.ui();
    const D = store.get('mus_groove', DEF); if ((MODE() === 2 || MODE() === 3) && !(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, D); MUS.layer(1, D); }   /* the beats to play in time with */
    if (GAME()) pickTarget(); };
  g.stop = () => { if (st && GAME()) MUS.quit(); };
  g.down = p => fdown(p, 'p'); g.move = p => fmove(p, 'p'); g.up = () => fup('p');
  g.multi = true; g.down2 = (p, id) => fdown(p, id); g.move2 = (p, id) => fmove(p, id); g.up2 = (p, id) => fup(id);
  g.step = dt => { if (!st) return; cells.forEach(q => { q.fl = Math.max(0, q.fl - dt * 2.5); }); st.rip.forEach(r => { r.t += dt; }); st.rip = st.rip.filter(r => r.t < .6); st.pop.forEach(r => { r.t += dt; }); st.pop = st.pop.filter(r => r.t < .9);
    if (MODE() === 0) st.most = Math.max(st.most, MUS.running());
    if (MODE() === 3) { const rep = B.on ? 60 / B.bpm / 2 : .3; for (const id in st.f) { const f = st.f[id]; if (!f.q) continue; f.t += dt; if (f.t >= rep) { f.t -= rep; sound(f.q); } } }   /* a resting finger repeats in time */
    if (!GAME() || st.over) return; st.left -= dt; const t = st.tgt; if (t) { t.t += dt; if (MODE() === 2 && t.t >= t.life) { st.streak = 0; st.miss = (st.miss || 0) + 1; pickTarget(); } }
    if (st.left <= 0) { st.over = true; st.left = 0; const sc = st.score; setTimeout(() => G.end({ head: sc + ' points', sub: st.hits + ' reached' + (st.miss ? ' · ' + st.miss + ' missed' : ''), score: sc }), 400); } };
  /* ending Play or Colours from the X counts the best */
  g.result = () => MODE() === 0 ? st && st.most : MODE() === 3 ? st && st.notes : null;
  function glyph(c, k, x, y, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    if (k === 0) { c.ellipse(x, y - s * .35, s, s * .32, 0, 0, TAU); c.moveTo(x - s, y - s * .35); c.lineTo(x - s, y + s * .4); c.ellipse(x, y + s * .4, s, s * .32, 0, Math.PI, 0, true); c.lineTo(x + s, y - s * .35); c.stroke(); }   /* a drum */
    else if (k === 1) { c.ellipse(x, y, s * .55, s * .95, .5, 0, TAU); c.stroke(); [[-.15, -.2], [.15, .1], [-.05, .35]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y + b * s, s * .12, 0, TAU); c.fill(); }); }   /* a shaker */
    else if (k === 2) { c.moveTo(x - s, y); for (let i = 0; i <= 8; i++) c.lineTo(x - s + i * s / 4, y + Math.sin(i * 1.4) * s * .5); c.stroke(); }   /* a bass line */
    else if (k === 3) { [-.5, 0, .5].forEach(d => { c.moveTo(x - s, y + d * s); c.lineTo(x + s, y + d * s); }); c.stroke(); }   /* chords */
    else if (k === 4) { c.moveTo(x - s, y + s * .6); c.lineTo(x - s * .5, y); c.lineTo(x, y - s * .6); c.lineTo(x + s * .5, y); c.lineTo(x + s, y + s * .6); c.stroke(); }   /* an arpeggio */
    else { c.ellipse(x - s * .35, y + s * .55, s * .42, s * .32, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + s * .05, y + s * .5); c.lineTo(x + s * .05, y - s); c.quadraticCurveTo(x + s * .4, y - s * .5, x + s * .8, y - s * .55); c.stroke(); }   /* a tune */
    c.restore(); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H, m = MODE();
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0322'); bg.addColorStop(1, '#2a0b4e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    let bt = 0; if (B.on && AC) { const d = 60 / B.bpm, ph = ((AC.currentTime - B.start) / d % 1 + 1) % 1; bt = Math.max(0, 1 - ph * 4); }
    if (m === 3) { cells.forEach(q => { c.save(); c.fillStyle = cellCol(q); c.globalAlpha = .62 + q.fl * .38 + bt * .05; rr(c, q.x + 2, q.y + 2, q.w - 4, q.h - 4, 14); c.fill();
        if (q.fl > .05) { c.globalAlpha = q.fl * .8; c.shadowColor = cellCol(q); c.shadowBlur = 24; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } c.restore(); });
      for (const id in st.f) { const f = st.f[id]; c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(f.p.x, f.p.y, 0, f.p.x, f.p.y, 70); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(f.p.x - 70, f.p.y - 70, 140, 140); c.restore(); } }
    else cells.forEach(q => { const on = MUS.riffOn(q.id), b = on ? MUS.riffBeat(q.id) : 0, col = COLC[q.k], r = q.rad * (1 + b * .08 + q.fl * .06), tg = st.tgt && st.tgt.q.id === q.id;
      c.save(); c.shadowColor = col; c.shadowBlur = on ? 14 + b * 16 : q.fl * 16; c.fillStyle = on ? col : 'rgba(20,14,40,.85)'; c.globalAlpha = on ? .75 + b * .25 : 1; c.beginPath(); c.arc(q.cx, q.cy, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.globalAlpha = 1;
      c.strokeStyle = col; c.lineWidth = on ? 3 : 2; c.stroke(); glyph(c, q.k, q.cx, q.cy, r * .38, on ? '#14101f' : col);
      if (tg) { const t = st.tgt, pu = .5 + .5 * Math.sin(G.t * 10); c.shadowColor = '#fff'; c.shadowBlur = 20; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(q.cx, q.cy, r + 3 + pu * 3, 0, TAU); c.stroke();
        if (m === 2) { const k = 1 - t.t / t.life; c.lineWidth = 3; c.globalAlpha = .9; c.beginPath(); c.arc(q.cx, q.cy, r + 6 + k * Math.max(W, H) * .22, 0, TAU); c.stroke(); } }   /* the ring closing in */
      c.restore(); });
    st.rip.forEach(r => { c.save(); c.globalAlpha = 1 - r.t / .6; c.strokeStyle = r.col; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y, 20 + r.t * 90, 0, TAU); c.stroke(); c.restore(); });
    st.pop.forEach(r => txt(c, r.s, r.x, r.y - r.t * 40, { s: 18, w: 900, c: `rgba(255,225,77,${1 - r.t / .9})`, sh: 1 }));
    if (GAME()) scoreHud(c, ['SCORE', st.score, '#ffe14d'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); };
  g.test = { get st() { return st; }, cells: () => cells.map(q => ({ x: q.cx, y: q.cy, id: q.id, on: MUS.riffOn(q.id) })), tgt: () => st && st.tgt && { x: st.tgt.q.cx, y: st.tgt.q.cy } };
  return g;
})();
