/* ======================= Neon Grid: a music game in six keyboards =======================
   A screen full of glowing keys that always play in key with the beat (the shared music module, music.js). Six keyboards,
   picked along the bottom, each keeping its own music (sound pack, mix, beat and parts, riffs and held keys, loop).
   Across the top of every keyboard is the beat bar: the beat before and after this one, its name (tap to start or stop
   it), and slower and faster, so the beat can change while you play and while the loop runs.
     Squares    the all-round keyboard: beat parts, riffs, chords, drums and 24 notes, in rows by colour
     Triangles  the chord keyboard: up triangles the bright chords, down the darker ones, neighbours sharing notes; bands of
                held, rolled and bass chords
     Hexagons   the melody keyboard: each hexagon a note, its six neighbours the notes that sound best with it
     Honeycomb  hexagons of notes with triangles in every gap: those pointing up are chords, those pointing down are drums,
                so the whole screen is keys
     Crosses    joysticks: each cross is one thing, its centre and four arms variations of it. The first is the beat (centre
                on and off, up faster, down slower, left and right the beat before and after); then the parts, the drums,
                two of riffs, and a cross for each chord (centre held, up rolled, down with a bass note, left and right a
                note of it)
     Cubes      a field of cubes: on each, the top face a chord, the left face its bass note, the right face a note above
   Everywhere: slide across keys to play each one; hold a key still for about a second and it keeps going; the loop pedal,
   music switch and panel are in the top bar. Hold a keyboard's button for a second to clear it.
   Motion: tilt left or right for an octave down or up; swing for a flare and a crash; hold a key still, then tilt the top of
   the phone towards you or away to turn its section up or down (the crash is everything at once). */
const grid = (() => {
  const DEF = 'synthwave';
  const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], RIFC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a', '#8c6bff', '#ff8a3d'];
  const NOTEC = ['#3ef3ff', '#8c6bff', '#ff3df0', '#ffe14d', '#7dff6a'], CHC = ['#ffe14d', '#ffc23d', '#ffa03a', '#ff7a3d', '#ff5a6a', '#ff4aa0'];
  const DRC = ['#ff4d6d', '#ff9f43', '#ffe14d', '#3ef3ff', '#7dff6a', '#c86bff'];
  const RIFL = [{ kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'n', v: 'b808', pat: '0..0..0...0.0..4', oct: -1, gain: 1.3 }, { kind: 'h', v: 'clap', pat: '....x.......x...', gain: .6 },
    { kind: 'h', v: 'cow', pat: 'x..x..x...x..x..', gain: .45 }, { kind: 'h', v: 'open', pat: '..x...x...x...x.', gain: .45 }, { kind: 'h', v: 'ride', pat: 'x.xxx.xxx.xxx.xx', gain: .35 }];
  const RIFT = [{ kind: 'n', a: true, pat: '0123012301230123', gain: .5 }, { kind: 'n', a: true, pat: '3.2.1.0.3.2.1.0.', oct: 1, gain: .5 }, { kind: 'n', v: 'sbass', pat: '0..0..4.0..0.4.2', oct: -2, gain: 1.3 },
    { kind: 'c', c: true, pat: '..x...x...x...x.', gain: .4 }, { kind: 'n', v: 'bell', pat: '7...5...9...6.8.', oct: 1, gain: .45 }, { kind: 'c', v: 'pad', pat: 'x...............', gain: .35 }];
  /* more riffs: parts that keep going, in time and in key, following the chords. a = the pack's running voice, c = its chord
     voice, v = its note voice; otherwise a fixed voice */
  const RIFX = [{ kind: 'n', a: true, pat: '0.5.0.5.0.5.0.5.', gain: .45 }, { kind: 'n', a: true, pat: '024.024.024.0245', gain: .45 }, { kind: 'n', v: true, pat: '4..3..2.1..2..3.', oct: 1, gain: .4 },
    { kind: 'n', a: true, pat: '.4.4.4.4.4.4.4.4', gain: .4 }, { kind: 'n', a: true, pat: '0123456789876543', gain: .35 }, { kind: 'n', f: 'sbass', pat: '0...2...3...4...', oct: -2, gain: 1.2 },
    { kind: 'n', f: 'sbass', pat: '0.5.0.5.0.5.0.5.', oct: -2, gain: 1.1 }, { kind: 'n', f: 'bell', pat: '9.7.9.8.9.7.9.6.', oct: 1, gain: .35 }, { kind: 'c', c: true, pat: '.x.x....x.x.....', gain: .35 },
    { kind: 'c', c: true, pat: 'x..x..x...x.x...', gain: .35 }, { kind: 'c', f: 'strings', pat: 'x.......x.......', gain: .3 }, { kind: 'n', v: true, pat: '7.5.4.2.0.......', oct: 1, gain: .4 },
    { kind: 'h', f: 'tamb', pat: 'xxxxxxxxxxxxxxxx', gain: .3 }, { kind: 'h', f: 'clave', pat: 'x..x..x...x.x...', gain: .5 }, { kind: 'h', f: 'bongoH', pat: 'x.xx.x.xx.x.x.xx', gain: .5 },
    { kind: 'h', f: 'rim', pat: '..x..x..x..x.x..', gain: .5 }, { kind: 'h', f: 'k808', pat: 'x......x..x.....', gain: 1.2 }, { kind: 'h', f: 'snap', pat: '....x.......x..x', gain: .6 }];
  const RXC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a', '#8c6bff', '#ff8a3d', '#ff4aa0', '#5fd0ff', '#c86bff'];
  const RIFS = { rl: null, rt: null, rx: RIFX };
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
    { n: 'Chip octaves', v: 'oct', a: 'tri', c: 'chipL', d: ['ck', 'ns', 'chh', 'clap', 'open', 'cow'] },
    /* added Dec 2026, at the end so saved picks keep their sounds */
    { n: 'Orchestra', v: 'strings', a: 'harp', c: 'strings', d: ['akick', 'asnare', 'shaker', 'clap', 'ride', 'tom'] },
    { n: 'Harp', v: 'harp', a: 'harp', c: 'harp', d: ['tk', 'bigs', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Flute', v: 'flute', a: 'harp', c: 'pad', d: ['tk', 'bigs', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Brass', v: 'brass', a: 'brass', c: 'brass', d: ['akick', 'asnare', 'chh', 'clap', 'open', 'tom'] },
    { n: 'Soul horns', v: 'brass', a: 'rhodes', c: 'brass', d: ['akick', 'asnare', 'tamb', 'clap', 'open', 'conga'] },
    { n: 'Choir', v: 'choir', a: 'bell', c: 'choir', d: ['tk', 'bigs', 'ride', 'shaker', 'open', 'conga'] },
    { n: 'Nylon guitar', v: 'nylon', a: 'nylon', c: 'nylon', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Vibes', v: 'bell', a: 'bell', c: 'pad', d: ['tk', 'bigs', 'ride', 'shaker', 'open', 'conga'] },
    /* real instruments (recorded samples, samples.js) */
    { n: 'Cello', v: 'cello', a: 'harp', c: 'strings', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Violin', v: 'violin', a: 'harp', c: 'strings', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Acoustic guitar', v: 'guitar', a: 'guitar', c: 'guitar', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Saxophone', v: 'sax', a: 'rhodes', c: 'rhodes', d: ['tk', 'bigs', 'ride', 'shaker', 'open', 'conga'] },
    { n: 'Trumpet', v: 'trumpet', a: 'brass', c: 'brass', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Clarinet', v: 'clarinet', a: 'marim', c: 'strings', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] },
    { n: 'Koto', v: 'koto', a: 'koto', c: 'koto', d: ['akick', 'asnare', 'shaker', 'snap', 'ride', 'conga'] } ];
  const ok = v => v && KIT[v];

  /* ---- the four keyboards, each with its own saved music ---- */
  const KB = [{ id: 'sq', n: 'Squares', snd: 0 }, { id: 'tri', n: 'Triangles', snd: 5 }, { id: 'hex', n: 'Hexagons', snd: 9 }, { id: 'kag', n: 'Honeycomb', snd: 3 }, { id: 'cross', n: 'Crosses', snd: 1 }, { id: 'cube', n: 'Cubes', snd: 8 }, { id: 'floor', n: 'Floor', snd: 0 }];
  const kbI = () => (EMB ? Math.max(0, KB.findIndex(k => k.id === (EMB.kb || 'hex'))) : REFLEX() ? KB.findIndex(k => k.id === 'hex') : cl(store.get('grid_kb', 0) | 0, 0, KB.length - 1));   /* set into another game, it is always the Hexagons */
  const saved = () => store.get('grid_kbs', null) || {};
  const sndI = () => { const sv = saved()[KB[kbI()].id]; return cl(sv && sv.snd != null ? sv.snd : KB[kbI()].snd, 0, SOUNDS.length - 1); };
  const cs = () => { const o = SOUNDS[sndI()]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : 'arp', c: ok(o.c) ? o.c : 'stab', d: o.d.map((x, i) => ok(x) ? x : (ok(DRUMV[i]) ? DRUMV[i] : DRUMF[i])) }; };
  function save() { if (!st || EMB || REFLEX()) return; const all = saved(); all[KB[kbI()].id] = Object.assign(MUS.snapshot(), { snd: sndI() }); try { store.set('grid_kbs', all); } catch (e) {} }
  function setSnd(i) { const all = saved(), id = KB[kbI()].id; all[id] = Object.assign(all[id] || MUS.snapshot(), { snd: cl(i | 0, 0, SOUNDS.length - 1) }); store.set('grid_kbs', all); }
  function openKb(i) { save(); store.set('grid_kb', cl(i, 0, KB.length - 1)); MUS.restore(saved()[KB[kbI()].id] || null, DEF); build(); bar(); buzz(10); }
  function clearKb() { const all = saved(); delete all[KB[kbI()].id]; store.set('grid_kbs', all); MUS.restore(null, DEF); MUS.setOn(true); build(); bar(); toast(KB[kbI()].n + ' is cleared', 1600); }

  const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };
  let EMB = null, st = null, cells = [], box = { x: 0, y: 0, w: 0, h: 0 }, tbar = { x: 0, y: 0, w: 0, h: 0 }, HIT = null;
  function lay() { if (EMB) { box = Object.assign({}, EMB.box); if (st) build(); return; } const b = G.el && G.el.querySelector('.gxbar'), top = b ? Math.round(b.getBoundingClientRect().bottom) + 10 : 64;
    box = { x: 8, y: top, w: G.W - 16, h: G.H - top - 76 }; if (st) build(); }

  /* ---- geometry: each key is a path, with its centre (cx, cy) and a size (r) for its symbol and sparks ---- */
  const rrPath = (x, y, w, h, r) => { const p = new Path2D(); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
  const polyPath = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  const shrink = (pts, k) => { const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length; return pts.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]); };
  const key = (o, path, cx, cy, r) => Object.assign({ fl: 0, path, cx, cy, r }, o);
  const CTL = () => ({ parts: [0, 1, 2, 3].map(i => ({ kind: 'part', i, col: PADC[i] })), flare: { kind: 'flare', i: 0, col: '#ffe14d' }, crash: { kind: 'crash', i: 0, col: '#ffffff' },
    rx: RIFX.map((_, i) => ({ kind: 'rx', i, col: RXC[i % RXC.length] })), rl: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'rl', i, col: RIFC[i] })), rt: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'rt', i, col: RIFC[(i + 1) % 6] })), dr: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'drum', i, col: DRC[i] })) });

  /* Squares: rows by colour, as the grid has always been */
  function laySquares() { const out = [], COLS = 6, SEP = [0, 3, 5, 6], gp = Math.max(5, Math.min(box.w, box.h) * .014);
    const unit = (box.h - SEP.length * gp * 2.2) / (7 + 4 * 1.25), rowH = r => r >= 7 ? unit * 1.25 : unit;
    const rowY = r => { let y = box.y; for (let i = 0; i < r; i++) y += rowH(i) + (SEP.includes(i) ? gp * 2.2 : 0); return y; };
    const add = (r, k, o) => { const w = (box.w - gp * (COLS - 1)) / COLS, h = rowH(r) - gp, x = box.x + k * (w + gp), y = rowY(r); out.push(key(o, rrPath(x, y, w, h, Math.min(w, h) * .18), x + w / 2, y + h / 2, Math.min(w, h) / 2)); };
    const C = CTL(); C.parts.forEach((o, k) => add(0, k, o)); add(0, 4, C.flare); add(0, 5, C.crash);
    C.rl.forEach((o, k) => add(1, k, o)); C.rt.forEach((o, k) => add(2, k, o)); C.rx.slice(0, 6).forEach((o, k) => add(3, k, o));
    for (let k = 0; k < 6; k++) add(4, k, { kind: 'chord', i: k, col: CHC[k] });
    for (let k = 0; k < 6; k++) add(5, k, { kind: 'roll', i: k, col: CHC[k] });
    C.dr.forEach((o, k) => add(6, k, o));
    for (let r = 7; r < 11; r++) for (let k = 0; k < 6; k++) { const n = (10 - r) * 6 + k; add(r, k, { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }); }
    return out; }

  /* Triangles: strips of triangles pointing up and down in turn. Up triangles are the bright chords of the key (I, IV, V),
     down the darker ones (vi, ii, iii), in the order I vi IV ii V iii along a strip, so each one shares notes with the next.
     The top two strips hold the beat parts, riffs and drums; below them, three bands: held chords, rolled chords, chords with
     a bass note; within each band the top row is an octave up and the bottom row an octave down */
  const CH = [0, 5, 3, 1, 4, 2];
  function layTriangles() { const out = [], N = 9, b = box.w * 2 / (N + 1), h = b * Math.sqrt(3) / 2, strips = Math.max(9, Math.ceil(box.h / h)), y0 = box.y;
    const C = CTL(), ctl = [].concat(C.parts, [C.flare, C.crash], C.rl, C.rt, C.rx.slice(0, 9)), body = strips - 3, per = Math.ceil(body / 3);
    let ci = 0;
    for (let r = 0; r < strips; r++) { const y = y0 + r * h; for (let k = -1; k <= N; k++) { const up = ((k + r) % 2 + 2) % 2 === 0, x = box.x + k * b / 2, edge = k < 0 || k >= N;
        const pts = up ? [[x, y + h], [x + b, y + h], [x + b / 2, y]] : [[x, y], [x + b, y], [x + b / 2, y + h]], cx = x + b / 2, cy = up ? y + h * .64 : y + h * .36;
        let o; if (r < 3) o = edge ? C.dr[(k + 1 + r) % 6] : (ctl[ci++] || C.dr[5]);
        else { /* along a strip the chords run I vi IV ii V iii; up/down follows the tiling, so pick the chord of the right kind */
          const pos = (Math.floor((k + 2) / 2) * 2 + (up ? 0 : 1)), idx = (pos + (r % 2 ? 2 : 0)) % 6, band = Math.min(2, Math.floor((r - 3) / per)), sub = (r - 3) - band * per, rowsInBand = Math.min(per, body - band * per);
          const oc = rowsInBand <= 1 ? 0 : Math.round(1 - 2 * sub / (rowsInBand - 1));
          const upIdx = idx % 2 === 0 ? idx : idx - 1, i2 = up ? upIdx : (upIdx + 1) % 6;
          o = { kind: 'tri', i: CH[i2], up, style: ['held', 'roll', 'bass'][band], oct: oc, col: up ? CHC[[0, 2, 4][i2 / 2]] : ['#8c6bff', '#3ef3ff', '#c86bff'][(i2 - 1) / 2] }; }
        out.push(key(o, polyPath(shrink(pts, .9)), cx, cy, h * .3)); } }
    return out; }

  /* Hexagons: a honeycomb of notes. Along a row each hexagon is the next note of the scale; each row up starts two notes
     higher, so every hexagon's six neighbours are notes that sound good with it. The top rows hold the parts, riffs and drums */
  function layHexes() { const out = [], COLS = 7, w = box.w / (COLS + .5), R = w / Math.sqrt(3), rowH = R * 1.5, rows = Math.ceil(box.h / rowH) + 1, y0 = box.y + R * .75;
    const C = CTL(), ctl = [].concat(C.parts, [C.flare], C.dr, C.rl, C.rt, C.rx);   /* no crash on the Hexagons */
    let ci = 0;
    for (let r = 0; r < rows; r++) { const cy = y0 + r * rowH, off = r % 2 ? w / 2 : 0; for (let k = -1; k <= COLS; k++) { const cx = box.x + w / 2 + k * w + off; if (cx + w / 2 < box.x + 3 || cx - w / 2 > box.x + box.w - 3 || cy - R > box.y + box.h) continue; const full = cx - w / 2 >= box.x - 1 && cx + w / 2 <= box.x + box.w + 1;
        const pts = []; for (let a = 0; a < 6; a++) { const t = Math.PI / 6 + a * Math.PI / 3; pts.push([cx + Math.cos(t) * R * .93, cy + Math.sin(t) * R * .93]); }
        let o; if (r < 4 && full && ci < ctl.length) o = ctl[ci++];
        else if (r === 4 && full) o = { kind: 'roll', i: ((k % 6) + 6) % 6, col: CHC[((k % 6) + 6) % 6] };   /* a row of rolled chords under the controls */
        else { const n = Math.max(0, (rows - 1 - r) * 2 + k + 1); o = { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; }
        out.push(key(o, polyPath(pts), cx, cy, R * .8)); } }
    return out; }

  /* the beat bar across the top of every keyboard: the beat before, its name (tap to start or stop it), the beat after,
     slower, the speed (tap for normal), faster */
  function layBeatBar() { const out = [], t = tbar, gp = 6, w1 = 44, wl = (t.w - 5 * gp - w1 * 4) * .62, wt = t.w - 5 * gp - w1 * 4 - wl; let x = t.x;
    [['prev', w1], ['play', wl], ['next', w1], ['slow', w1], ['tempo', wt], ['fast', w1]].forEach(([sub, w]) => { out.push(key({ kind: 'tp', sub, col: sub === 'play' ? '#ff3df0' : sub === 'tempo' ? '#3ef3ff' : '#cfc6ff' }, rrPath(x, t.y, w, t.h, 14), x + w / 2, t.y + t.h / 2, t.h / 2)); x += w + gp; });
    return out; }

  /* Honeycomb: hexagons of notes on a triangular lattice, touching at their corners, with the triangle between every three
     of them a key too: pointing up, a chord; pointing down, a drum. The top rows of hexagons are the parts and riffs */
  /* the hexagons are drawn smaller than the lattice they sit on (K of full size) and each triangle grows into the room that
     frees, with its corners cut flat where it meets the next triangle, so the shapes still fit with no gaps and the
     triangles are nearly as easy to hit as the hexagons */
  const KAG = .8;
  function truncTri(v, a) { const g = [(v[0][0] + v[1][0] + v[2][0]) / 3, (v[0][1] + v[1][1] + v[2][1]) / 3], t = (1 - KAG) * a, out = [];
    v.forEach((V, i) => { const dx = V[0] - g[0], dy = V[1] - g[1], L = Math.hypot(dx, dy), ux = -dy / L, uy = dx / L, ex = dx / L * a * .16, ey = dy / L * a * .16, p1 = [V[0] + ux * t * .55 + ex, V[1] + uy * t * .55 + ey], p2 = [V[0] - ux * t * .55 + ex, V[1] - uy * t * .55 + ey], prev = v[(i + 2) % 3];   /* corners reach a little past the meeting point and are cut short, so each still reads as a triangle; the small gap every key has absorbs the overlap */
      if (Math.hypot(p1[0] - prev[0], p1[1] - prev[1]) < Math.hypot(p2[0] - prev[0], p2[1] - prev[1])) out.push(p1, p2); else out.push(p2, p1); });
    return out; }
  function layKagome() { const out = [], a = box.w / 10.4, rh = Math.sqrt(3) * a, C = CTL(), ctl = [].concat(C.parts, [C.flare, C.crash], C.rl, C.rt, C.rx);
    const hexes = []; for (let j = -1; j * rh < box.h + rh; j++) for (let i = -1; i < 8; i++) { const cx = box.x + a + i * 2 * a + (j % 2 ? a : 0), cy = box.y + a * .9 + j * rh; hexes.push({ cx, cy, j, i }); }
    const inBox = (x, y) => x > box.x - a * .8 && x < box.x + box.w + a * .8 && y > box.y - a * .8 && y < box.y + box.h + a * .8;
    const hx = hexes.filter(h => inBox(h.cx, h.cy)).sort((p, q) => p.cy - q.cy || p.cx - q.cx);
    /* the beat controls live in the top two rows only (hexagons: parts, flare, crash, riffs; the triangles between them: more
       riffs and the drums); everything below is for playing: hexagons are notes, up triangles chords, down triangles the
       notes in between */
    const isFull = h => h.cx - a >= box.x - 1 && h.cx + a <= box.x + box.w + 1 && h.cy - a >= box.y - 1;
    const rowsF = [...new Set(hx.filter(isFull).map(h => h.j))].sort((p, q) => p - q), band = rowsF.slice(0, 2), bandY = hx.length ? box.y + a * .9 + (band[band.length - 1] | 0) * rh : box.y;
    const triTop = [].concat(C.rt, C.rx), drTop = C.dr.slice();   /* Honeycomb: the triangles in the top band carry the second set of loops and the riffs */ let ti = 0, di = 0;
    let ci = 0;
    hx.forEach(h => { const pts = []; for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3; pts.push([h.cx + Math.cos(t) * a * KAG * .95, h.cy + Math.sin(t) * a * KAG * .95]); }
      const full = isFull(h); let o; if (full && band.includes(h.j) && ci < ctl.length) o = ctl[ci++]; else if (h.cy < bandY - 2) o = drTop[di++ % drTop.length]; else { const n = Math.max(0, Math.round((box.y + box.h - h.cy) / rh)) * 2 + Math.round((h.cx - box.x) / (2 * a)); o = { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; }
      out.push(key(o, polyPath(pts), h.cx, h.cy, a * KAG * .8)); });
    hexes.forEach(h => { [[-1, 'up'], [1, 'down']].forEach(([sy, dir]) => { const v = [[h.cx + a, h.cy], [h.cx + a * .5, h.cy + sy * rh / 2], [h.cx + a * 1.5, h.cy + sy * rh / 2]], cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3;
      if (!inBox(cx, cy)) return; const col = Math.abs(Math.round((cx - box.x) / a)) % 6, up = sy < 0, top = cy < bandY;
      let o; if (top) o = up ? (triTop[ti++ % triTop.length]) : drTop[di++ % drTop.length];
      else if (up) o = Math.round((cy - box.y) / rh) % 2 ? { kind: 'roll', i: col, col: CHC[col] } : { kind: 'chord', i: col, col: CHC[col] };
      else { const n = Math.max(0, Math.round((box.y + box.h - cy) / rh * 2) + Math.round((cx - box.x) / (2 * a))); o = { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; }
      o = Object.assign({}, o); out.push(key(o, polyPath(shrink(truncTri(v, a), .86)), cx, cy, a * .38)); }); });
    return out; }

  /* Crosses: the plus-shaped tiling. Every cross is five squares, a centre and four arms; crosses sit on the lattice
     (2,1) and (-1,2) in squares, which covers the plane with no gaps. Each cross is one instrument and its arms are variations */
  function layCrosses() { const out = [], c = box.w / 7, C = CTL(), cols0 = Math.ceil(box.w / c) + 4, rows0 = Math.ceil(box.h / c) + 4, ox = box.x, oy = box.y;
    const centres = []; for (let u = -6; u < cols0; u++) for (let v = -6; v < rows0; v++) { const gx = 2 * u - v, gy = u + 2 * v; const cx = ox + (gx + .5) * c, cy = oy + (gy + .5) * c; if (cx > box.x - c * 1.5 && cx < box.x + box.w + c * 1.5 && cy > box.y - c * 1.5 && cy < box.y + box.h + c * 1.5) centres.push({ cx, cy }); }
    centres.sort((p, q) => p.cy - q.cy || p.cx - q.cx);
    const TYPES = [
      { col: '#ff3df0', c: C.flare, u: C.parts[0], r: C.parts[1], d: C.parts[2], l: C.parts[3] },
      { col: '#3ef3ff', c: C.rl[0], u: C.rl[1], r: C.rl[2], d: C.rl[3], l: C.rl[4] },
      { col: '#7dff6a', c: C.rt[0], u: C.rt[1], r: C.rt[2], d: C.rt[3], l: C.rt[4] },
      { col: '#ff8a3d', c: { kind: 'roll', i: 0 }, u: { kind: 'roll', i: 3 }, r: { kind: 'roll', i: 4 }, d: { kind: 'roll', i: 5 }, l: { kind: 'roll', i: 1 } },
      { col: '#ff4d6d', c: C.dr[0], u: C.dr[1], r: C.dr[2], d: C.dr[3], l: C.dr[4] },
      { col: '#ffe14d', c: { kind: 'tri', i: CH[0], style: 'held', oct: 0 }, u: { kind: 'tri', i: CH[2], style: 'held', oct: 0 }, r: { kind: 'tri', i: CH[4], style: 'held', oct: 0 }, d: { kind: 'tri', i: CH[1], style: 'held', oct: 0 }, l: { kind: 'tri', i: CH[3], style: 'held', oct: 0 } },
      { col: '#8c6bff', c: C.rx[0], u: C.rx[1], r: C.rx[2], d: C.rx[3], l: C.rx[4] }, { col: '#ff8a3d', c: C.rx[5], u: C.rx[6], r: C.rx[7], d: C.rx[8], l: C.rx[9] },
      { col: '#5fd0ff', c: C.rx[10], u: C.rx[11], r: C.rx[12], d: C.rx[13], l: C.rx[14] }, { col: '#ffe14d', c: C.rx[15], u: C.rx[16], r: C.rx[17], d: C.rl[5], l: C.rt[5] } ];
    const inside = (x, y) => x > box.x - c * .45 && x < box.x + box.w + c * .45 && y > box.y - c * .45 && y < box.y + box.h + c * .45, whole1 = (x, y) => x > box.x && x < box.x + box.w && y > box.y && y < box.y + box.h, ARMS = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]];
    /* the joysticks (beat, parts, drums, riffs) go on crosses that are whole on screen; the chord crosses fill the rest */
    /* only the crosses along the top are joysticks (parts, drums, chords, riffs); every cross below is part of one keyboard:
       each square is a note, a step up the scale to the right and two steps up for each square higher, like the hexagons */
    const whole = centres.filter(ctr => ARMS.every(([dx, dy]) => whole1(ctr.cx + dx * c, ctr.cy + dy * c))), topY = EMB && EMB.notesOnly ? -1e9 : whole.length ? whole[0].cy + c * 4.2 : box.y;   /* set in Loop Field: notes only, no joysticks */
    whole.filter(ctr => ctr.cy <= topY).slice(0, TYPES.length).forEach((ctr, k) => { ctr.T = TYPES[k]; });
    const gyMax = Math.floor((box.y + box.h - oy) / c), noteAt = (x, y) => { const gx = Math.round((x - ox) / c - .5), gy = Math.round((y - oy) / c - .5), n = Math.max(0, (gyMax - gy) * 2 + gx); return { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; };
    let n = 0;
    let dk = 0; centres.forEach(ctr => { if (!ctr.T && ctr.cy < topY - c) { const b0 = (dk++ * 5) % C.rx.length, X = n => C.rx[(b0 + n) % C.rx.length]; ctr.T = { col: RXC[dk % RXC.length], c: X(0), u: X(1), d: X(2), l: X(3), r: X(4) }; } });   /* the cut-off crosses above the joysticks are riffs, so nothing above them is a note */
    centres.forEach(ctr => { let T = ctr.T; if (!T) { const k0 = noteAt(ctr.cx, ctr.cy); T = { col: k0.col, notes: true, c: k0, u: noteAt(ctr.cx, ctr.cy - c), d: noteAt(ctr.cx, ctr.cy + c), l: noteAt(ctr.cx - c, ctr.cy), r: noteAt(ctr.cx + c, ctr.cy) }; }
      const cells5 = [['c', 0, 0], ['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]], vis = cells5.filter(([, dx, dy]) => inside(ctr.cx + dx * c, ctr.cy + dy * c)); if (!vis.length) return; if (!ctr.T) n++;
      const cross = new Path2D(); [[-.5, -1.5], [.5, -1.5], [.5, -.5], [1.5, -.5], [1.5, .5], [.5, .5], [.5, 1.5], [-.5, 1.5], [-.5, .5], [-1.5, .5], [-1.5, -.5], [-.5, -.5]].forEach(([x, y], i) => i ? cross.lineTo(ctr.cx + x * c, ctr.cy + y * c) : cross.moveTo(ctr.cx + x * c, ctr.cy + y * c)); cross.closePath();
      cells5.forEach(([w, dx, dy]) => { const x = ctr.cx + dx * c, y = ctr.cy + dy * c; if (!inside(x, y)) return; const o = Object.assign({}, T[w], { col: T.notes ? T[w].col : T.col, arm: T.notes ? null : w, outline: w === 'c' ? cross : null, ccol: T.col, centre: w === 'c' });   /* a cross is one colour, so it reads as one joystick */
        out.push(key(o, rrPath(x - c * .47, y - c * .47, c * .94, c * .94, c * .12), x, y, c * .4)); }); });
    return out; }

  /* Cubes: hexagons split into three faces, so the field looks like stacked cubes. On every cube the top face is a chord,
     the left face its bass note, and the right face a note above it */
  function layCubes() { const out = [], COLS = 5, w = box.w / (COLS + .5), R = w / Math.sqrt(3), rh = R * 1.5, rows = Math.ceil(box.h / rh) + 1, y0 = box.y + R * .5, C = CTL();
    const top4 = [].concat(C.parts, [C.flare, C.crash], C.rl, C.rt, C.dr, C.rx); let ci = 0, n = 0;
    for (let r = 0; r < rows; r++) for (let k = -1; k < COLS + 1; k++) { const cx = box.x + w / 2 + k * w + (r % 2 ? w / 2 : 0), cy = y0 + r * rh; if (cx - w / 2 > box.x + box.w - 2 || cx + w / 2 < box.x + 2 || cy - R > box.y + box.h) continue; const full = cx - w / 2 >= box.x - 1 && cx + w / 2 <= box.x + box.w + 1 && cy - R >= box.y - 1;
      const P = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R], t = -Math.PI / 2, v = [0, 1, 2, 3, 4, 5].map(i => P(t + i * Math.PI / 3)), m = [cx, cy];
      const faces = [['top', [v[0], v[1], m, v[5]]], ['left', [v[5], m, v[3], v[4]]], ['right', [m, v[1], v[2], v[3]]]];
      const step = n % 6, oc = Math.floor(n / 6) % 2 ? 0 : -1; n++;
      faces.forEach(([f, pts]) => { let o; if (r < 3 && full && ci < top4.length) o = Object.assign({}, top4[ci++]);
        else o = f === 'top' ? { kind: 'tri', i: CH[step], style: r % 2 ? 'roll' : 'held', oct: oc + 1, col: CHC[step] } : f === 'left' ? { kind: 'note', i: [0, 4, 2, 3, 4, 1][step], col: NOTEC[0] } : { kind: 'note', i: 10 + [0, 4, 2, 3, 4, 1][step], col: NOTEC[2] };
        o.face = f; const sp = shrink(pts, .9), gx = sp.reduce((a, q) => a + q[0], 0) / 4, gy = sp.reduce((a, q) => a + q[1], 0) / 4; out.push(key(o, polyPath(sp), gx, gy, R * .32)); }); }
    return out; }

  /* Floor: the Neon bowling keyboard on its own, a floor of keys seen in perspective that runs away to the horizon, like a
     synthesizer laid flat. Across, each key is the next note of the scale; each row further away starts two notes higher, so
     neighbours always sound well together. The keys fanning out at the sides are chords; the far row holds the beat's parts */
  function layFloor() { const out = [], R = 9, C = 8, bot = box.y + box.h, vy = box.y - box.h * 1.1, zR = (bot - vy) / (box.y - vy), cx0 = box.x + box.w / 2, P = CTL();
    /* a gentler perspective, so the near keys are less tall, and the far row (the beat's parts) gets a double share */
    const wt = j => j === R - 1 ? 2.4 : 1 + j * .07, tot = Array.from({ length: R }, (_, j) => wt(j)).reduce((a, b) => a + b, 0), zs = [1]; for (let j = 0; j < R; j++) zs.push(zs[j] + wt(j) * (zR - 1) / tot);
    const Y = z => vy + (bot - vy) / z, X = (k, z) => cx0 + (box.x + k * box.w / C - cx0) / z;
    for (let j = 0; j < R; j++) { const za = zs[j], zb = zs[j + 1], ya = Y(za), yb = Y(zb);
      for (let k = -6; k < C + 6; k++) { const pts = [[X(k, za), ya], [X(k + 1, za), ya], [X(k + 1, zb), yb], [X(k, zb), yb]];
        if (Math.max(pts[1][0], pts[2][0]) < box.x + 2 || Math.min(pts[0][0], pts[3][0]) > box.x + box.w - 2) continue;
        /* three kinds of extra keys, each in its own place: along the top, chords (harmonies); down the left, loops; down the right, rolled chords (steps) */
        let o; if (j === R - 1 && k >= 2 && k <= 5) o = Object.assign({}, P.parts[k - 2]);
        else if (k < 0) { const L = [].concat(P.rl, P.rt, P.rx); o = Object.assign({}, L[((-k - 1) * R + j) % L.length]); }
        else if (k >= C) { const m = ((k - C) * 3 + j) % 6; o = { kind: 'tri', i: CH[m], style: 'roll', oct: j > 4 ? 1 : 0, col: CHC[m] }; }
        else if (j >= R - 2) { const m = (k + (j === R - 1 ? 3 : 0)) % 6; o = { kind: 'tri', i: CH[m], style: 'held', oct: j === R - 1 ? 1 : 0, col: CHC[m] }; }
        else { const n = Math.min(24, k + j * 2); o = { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; }
        const sp = shrink(pts, .92), gx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, gy = (ya + yb) / 2; out.push(key(o, polyPath(sp), gx, gy, Math.min(Math.abs(pts[1][0] - pts[0][0]), ya - yb) * .42)); } }
    return out; }
  function build() { const id = KB[kbI()].id; cells = id === 'floor' ? layFloor() : id === 'tri' ? layTriangles() : id === 'hex' ? layHexes() : id === 'kag' ? layKagome() : id === 'cross' ? layCrosses() : id === 'cube' ? layCubes() : laySquares(); cells.forEach((q, n) => { q.uid = n; }); if (st) st.rollRoot = null; }
  function cellAt(p) { if (p.x < box.x - 2 || p.x > box.x + box.w + 2 || p.y < box.y - 2 || p.y > box.y + box.h + 2) return null; if (!HIT) HIT = document.createElement('canvas').getContext('2d'); if (KB[kbI()].id === 'floor') { for (let n = cells.length - 1; n >= 0; n--) { const q = cells[n]; if (HIT.isPointInPath(q.path, p.x, p.y) || (q.slab && HIT.isPointInPath(q.slab, p.x, p.y))) return q; } return null; } for (const q of cells) if (HIT.isPointInPath(q.path, p.x, p.y)) return q;
    let best = null, bd = 1e9; cells.forEach(q => { const d = Math.hypot(p.x - q.cx, p.y - q.cy); if (d < q.r * 1.15 && d < bd) { bd = d; best = q; } }); return best; }

  /* ---- the keyboard buttons along the bottom; a dot means that keyboard has music saved ---- */
  const KBIC = ['<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    '<path d="M2 20 L8 8 L14 20 Z"/><path d="M8 8 L14 20 L20 8 Z"/>', '<path d="M12 3 L19 7 L19 15 L12 19 L5 15 L5 7 Z"/>',
    '<path d="M8 4 L12 4 L14 8 L12 12 L8 12 L6 8 Z"/><path d="M12 12 L14 8 L18 8 L20 12 L18 16 L14 16 Z"/><path d="M12 12 L14 16 L12 20 L8 20 L6 16 L8 12 Z"/>',
    '<path d="M9 3 H15 V9 H21 V15 H15 V21 H9 V15 H3 V9 H9 Z"/>', '<path d="M12 3 L20 7.5 L12 12 L4 7.5 Z"/><path d="M4 7.5 V16.5 L12 21 V12"/><path d="M20 7.5 V16.5 L12 21"/>',
    '<path d="M8 5 H16 L21 20 H3 Z"/><path d="M5.5 12 H18.5"/><path d="M10.7 5 L9 20 M13.3 5 L15 20"/>'];
  function bar() { if (!G.el) return; if (REFLEX()) { const e = G.el.querySelector('#gxkb'); if (e) e.hidden = true; return; } let el = G.el.querySelector('#gxkb'); if (!el) { el = document.createElement('div'); el.id = 'gxkb'; G.el.appendChild(el); let hold = 0, held = false;
      ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => el.addEventListener(ev, e => e.stopPropagation()));
      el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-kb]'); held = false; clearTimeout(hold); if (b && +b.dataset.kb === kbI()) hold = setTimeout(() => { held = true; clearKb(); }, 900); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => clearTimeout(hold)));
      el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-kb]'); if (!b || held) return; if (+b.dataset.kb !== kbI()) openKb(+b.dataset.kb); }); }
    const sv = saved(); el.hidden = G.cur !== g || SIMON(); el.innerHTML = KB.map((k, i) => { const x = sv[k.id], has = x && (x.beat || Object.keys(x.riffs || {}).length || x.loop);
      return `<button data-kb="${i}" class="${i === kbI() ? 'on' : ''}" aria-label="${k.n}${has ? ', has music saved' : ''}"><svg viewBox="0 0 24 24">${KBIC[i]}</svg>${has ? '<i></i>' : ''}</button>`; }).join(''); }

  /* ---- playing ---- */
  const oct = () => G.mode === 'motion' && st && !EMB ? st.oct : 0;
  function spark(q, n = 10) { for (let k = 0; k < n; k++) { const a = rnd(0, TAU), v = rnd(70, 200); st.P.push({ x: q.cx, y: q.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .55, L: .55, col: q.col }); }
    st.rip.push({ x: q.cx, y: q.cy, t: 0, col: q.col }); if (st.rip.length > 8) st.rip.shift(); }
  const noteOct = q => Math.min(2, Math.floor(q.i / 5) - 1) + oct();   /* four octaves at most, however many keys */
  function specOf(q) { const s = cs();
    if (isRollKey(q) && st && st.rollRoot) { const r = st.rollRoot, d = r.i % 5, pat = riseOf(q).map(k => String(Math.min(9, d + k))).join('.') + '.'; return { kind: 'n', v: s.v, pat: (pat + '........').slice(0, 16), oct: Math.min(2, Math.floor(r.i / 5) - 1), gain: .5 }; }
    if (q.kind === 'drum') return { kind: 'h', v: s.d[q.i], pat: DRUMPAT[q.i], gain: q.i === 0 ? 1.5 : .8 };
    if (q.kind === 'note') return { kind: 'n', v: s.v, pat: arpPat(q.i % 5), oct: noteOct(q), gain: .5 };
    if (q.kind === 'chord') return { kind: 'c', v: s.c, deg: Math.min(5, q.i), pat: 'x.......x...x...', gain: .4 };
    if (q.kind === 'roll') return { kind: 'n', v: s.a, pat: arpPat(Math.min(5, q.i)), gain: .45 };
    if (q.kind === 'tri') return q.style === 'roll' ? { kind: 'n', v: s.a, pat: arpPat(Math.min(5, q.i)), oct: q.oct, gain: .45 } : { kind: 'c', v: s.c, deg: Math.min(5, q.i), oct: q.oct, pat: q.style === 'bass' ? 'x..x..x.x..x..x.' : 'x.......x...x...', gain: .4 };
    return null; }
  function play(q, quiet) { const s = cs(); q.fl = 1;
    if (isRollKey(q) && st.rollRoot) { const r = st.rollRoot; MUS.rise(r.i % 5, Math.min(2, Math.floor(r.i / 5) - 1) + oct(), s.v, riseOf(q), DEF, 'grise'); }
    else if (q.kind === 'tp') { tpPress(q.sub); }
    else if (q.kind === 'part') MUS.layer(q.i, DEF);
    else if (isRiff(q)) { const src = (q.kind === 'rl' ? RIFL : q.kind === 'rt' ? RIFT : RIFX)[q.i], sp = Object.assign({}, src); sp.v = src.a ? s.a : src.c ? s.c : src.v === true ? s.v : src.f || src.v; if (!ok(sp.v)) sp.v = src.kind === 'h' ? s.d[2] : 'lead'; MUS.riff('gr' + q.kind + q.i, DEF, sp); }
    else if (q.kind === 'flare') { const k = soloI(); if (k === 2) MUS.solo('flare', 0, DEF, s.a); else MUS.solo('lyric', 0, DEF, k === 1 && ok('bell') ? 'bell' : s.v); st.flash = 1; }
    else if (q.kind === 'crash') { const k = hitI();
      if (k === 0) { MUS.chordHere(ok('pad') ? 'pad' : s.c, { roll: true, gain: 1.1, fk: 'gcr' }); MUS.chordHere(s.c, { oct: 1, gain: .7, bass: true, fk: 'gcr' }); }
      else if (k === 1) MUS.hit(4, DEF, ok('sub') ? 'sub' : 'sbass', -2, 'gcr', 2);
      else if (k === 2) MUS.solo('spare', 0, DEF, s.a);
      else if (k === 3) MUS.hit(0, DEF, ok('k808') ? 'k808' : 'hk', 0, 'gcr', 1.8);
      else if (k === 4) MUS.hit(0, DEF, ok('clap') ? 'clap' : s.d[3], 0, 'gcr', 1.6);
      else { MUS.hit(0, DEF, ok('crash') ? 'crash' : 'open', 0, 'gcr', 1.4); MUS.hit(0, DEF, s.d[0], 0, 'gck', 1.6); } st.flash = .6; }
    else if (q.kind === 'chord') MUS.chord(q.i, DEF, s.c, 'gch' + q.i);
    else if (q.kind === 'roll') MUS.chord(q.i, DEF, s.a, 'gro' + q.i, true);
    else if (q.kind === 'tri') { MUS.chord(q.i, DEF, q.style === 'roll' ? s.a : s.c, 'gt' + q.i, q.style === 'roll', q.oct + oct()); if (q.style === 'bass') MUS.hit(4 + [0, 1, 2, 3, 4, 4][q.i], DEF, 'sbass', -2 + oct(), 'gtb', 1.6); }
    else if (q.kind === 'drum') MUS.hit(0, DEF, s.d[q.i], 0, 'gdr' + q.i, q.i === 0 ? 2 : 1.2);
    else if (q.kind === 'note') MUS.hit(4 + (q.i % 5), DEF, s.v, noteOct(q), 'gn' + q.i);
    st.played++; spark(q, quiet ? 5 : 10); buzz(quiet ? 4 : 8); st.dirty = true; if (rx && !quiet) rxTap(q); }
  /* the beat bar: change the beat or its speed while you play; the loop and riffs carry on in time */
  function tpPress(sub) { const cur = store.get('mus_groove', DEF), i = Math.max(0, STYLES.findIndex(x => x.id === cur));
    if (sub === 'prev' || sub === 'next') { const nx = STYLES[(i + (sub === 'next' ? 1 : STYLES.length - 1)) % STYLES.length]; MUS.setGroove(nx.id); st.tpMsg = { t: 1.6, s: nx.n }; }
    else if (sub === 'play') { const any = [0, 1, 2, 3].some(k => MUS.live() && MUS.layerOn(k)); if (any) [0, 1, 2, 3].forEach(k => { if (MUS.layerOn(k)) MUS.layer(k, cur); }); else { MUS.layer(0, cur); MUS.layer(1, cur); } }
    else { const ORDER = [3, 2, 1, 0, 4], at = ORDER.indexOf(S.tempo || 0), to = sub === 'tempo' ? 0 : ORDER[cl(at + (sub === 'fast' ? 1 : -1), 0, ORDER.length - 1)]; MUS.setTempo(to); st.tpMsg = { t: 1.2, s: TEMPO[to][0] }; } }
  const latchId = q => 'glt' + q.uid + q.kind + q.i + (q.kind === 'tri' ? q.style + q.oct : '');   /* every key keeps going on its own, even where the same note or chord appears on several keys */
  /* the stepped keys follow the note you hold: hold a note until it keeps going and every stepped key takes its colour and
     runs up from that note, each in its own shape; let that note go and they go back to their chords */
  const isRollKey = q => q.kind === 'roll' || (q.kind === 'tri' && q.style === 'roll');
  const RISE = [[0, 1, 2, 3], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 2, 4], [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 7]];
  const riseOf = q => RISE[((q.uid || 0) + (q.i || 0)) % RISE.length];
  function setRollRoot(q) { st.rollRoot = q ? { uid: q.uid, i: q.i, col: q.col } : null; cells.forEach(k => { if (!isRollKey(k)) return; if (k.col0 == null) k.col0 = k.col; k.col = q ? q.col : k.col0; }); }
  function latch(q) { const sp = specOf(q); if (!sp || !ok(sp.v)) return; const on = MUS.riff(latchId(q), DEF, sp);
    if (q.kind === 'note') { if (on) setRollRoot(q); else if (st.rollRoot && st.rollRoot.uid === q.uid) setRollRoot(null); } buzz(on ? [10, 40, 10] : 20); spark(q, 16); st.dirty = true; }
  const isRiff = q => q.kind === 'rl' || q.kind === 'rt' || q.kind === 'rx';
  const isOn = q => q.kind === 'tp' ? q.sub === 'play' && [0, 1, 2, 3].some(k => MUS.live() && MUS.layerOn(k)) : q.kind === 'part' ? MUS.live() && MUS.layerOn(q.i) : isRiff(q) ? MUS.riffOn('gr' + q.kind + q.i) : MUS.riffOn(latchId(q));
  const beatOf = q => isRiff(q) ? MUS.riffBeat('gr' + q.kind + q.i) : MUS.riffBeat(latchId(q));
  const slides = q => q.kind !== 'tp' && (q.kind === 'note' || q.kind === 'drum' || q.kind === 'chord' || q.kind === 'roll' || q.kind === 'tri');
  /* which part of the mixer a key belongs to */
  /* the solo key and the hit key (where the crash used to be) each play what the player picks in the music panel */
  const SOLOB = ['Sung phrase', 'Bells phrase', 'Fast run'], HITB = ['Chord swell', 'Bass drop', 'Riser', '808 kick', 'Clap', 'Crash'];
  const soloI = () => cl(store.get('grid_solob', 0) | 0, 0, SOLOB.length - 1), hitI = () => cl(store.get('grid_hitb', 0) | 0, 0, HITB.length - 1);
  const LABEL = { part: ['Drums', 'Bass', 'Chords', 'Tune'], flare: 'Solo', get crash() { return ['Swell', 'Drop', 'Riser', 'Kick', 'Clap', 'Crash'][hitI()]; }, drum: null };
  const SEC = { tp: 'beat', part: 'beat', rl: 'riffs', rt: 'riffs', rx: 'riffs', chord: 'chords', roll: 'chords', tri: 'chords', drum: 'drums', note: 'notes', flare: 'notes', crash: 'all' };
  const SECN = { beat: 'Beat', riffs: 'Riffs', chords: 'Chords', drums: 'Drums', notes: 'Notes', all: 'Everything' };
  const vol = k => (MUS.VOL[k] == null ? 5 : MUS.VOL[k]);

  const g = { recentre: true, music: 'always', id: 'grid', n: 'Neon Grid', hue: '#ff3df0', ic: 'ggrid', line: 'Six glowing keyboards that always play in tune.',
    tag: 'Six keyboards: squares, triangles of chords, hexagons of notes, a honeycomb with chords and drums in the gaps, crosses that work like joysticks, and a field of cubes. Each one keeps its own beat, riffs, loop and sounds.',
    how: { touch: 'Tap the keys, or slide across them to play each one. Hold a key for a second to keep it going. Pick a keyboard at the bottom; hold its button to clear it. The loop button records what you play, and the sliders button has the mix and the sound packs.', motion: 'Play the keys with your fingers. Hold a key still, then tilt the top of the phone towards you to turn that section up, or away to turn it down. Tilt left or right for an octave down or up, and swing the phone for a flare and a crash.' },
    best: { fmt: b => 'Most notes in one jam: ' + b, better: (a, b) => a > b },
    modes: [{ n: 'Jam', tag: 'Six keyboards to play freely. Each keeps its own beat, riffs, loop and sounds.', best: { fmt: b => 'Most notes in one jam: ' + b, better: (a, b) => a > b } },
      { n: 'Simon Says', tag: 'Listen, then play it back; every round adds a note. Easy is classic Simon on four pads. Normal is real tunes on a wheel of eight notes. Hard adds the chords, so what you play back is a little arrangement.',
        how: { touch: 'Listen while the pads light up, then tap them back in the same order.', motion: 'Listen while the pads light up. Then point the phone at a pad to light it and swing to play it, or just tap.' },
        best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } },
      { n: 'Reflex', tag: 'Chase the lights on the Hexagons. Hit the glowing pad and the next one lights at once; sometimes two light together, one for each thumb. Every hit plays its part, and the better you play the fuller the band gets.',
        how: { touch: 'Tap the glowing pad as fast as you can. When two glow, hit both.', motion: 'Tap the glowing pad as fast as you can. When two glow, hit both.' },
        best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } }] };
  const SIMON = () => !EMB && G.gm === 1, REFLEX = () => !EMB && G.gm === 2;
  g.sounds = () => SOUNDS.map(o => o.n);
  g.packs = () => SOUNDS;   /* the full sound panel, shared with Loop Field and the Jam games */
  g.sound = () => sndI();
  g.setSound = i => setSnd(i);
  g.preview = () => { const s = cs(); MUS.preview(DEF, s.v, s.c); };
  g.lay = () => lay();
  g.start = () => { if (SIMON()) { st = { P: [], rip: [], played: 0, flash: 0, oct: 0, mix: null }; lay(); MUS.quit(); smStart(); bar(); return; }
    sm = null; st = { P: [], rip: [], played: 0, flash: 0, oct: 0, drag: null, hold: null, mix: null, dirty: false, saveT: 0 }; lay(); build();
    if (!MUS.M.on) MUS.setOn(true); MUS.restore(saved()[KB[kbI()].id] || null, DEF); if (vol('all') < 1) { MUS.setVol('all', 5); toast('Volume was all the way down, so it is back to normal', 2600); }
    MUS.ui(); bar(); if (G.mode === 'motion') recenter(); if (REFLEX()) rxStart(); else rx = null; };
  g.stop = () => { if (sm) { clearInterval(sm.timer); sm = null; } save(); const el = G.el && G.el.querySelector('#gxkb'); if (el) el.hidden = true; };
  g.down = p => { if (SIMON()) { if (sm && sm.phase === 'play') { const q = padAt(p); if (q) smInput(q.step); } return; } if (!st) return; const q = cellAt(p); if (!q) return; play(q); st.drag = q; st.hold = slides(q) ? { q, t: performance.now() } : null;
    if (G.mode === 'motion' && !EMB) st.mix = { sec: SEC[q.kind], t: performance.now(), b0: null, v0: vol(SEC[q.kind]), on: false }; };
  g.move = p => { if (SIMON()) return; if (!st || !st.drag || (st.mix && st.mix.on)) return; const q = cellAt(p); if (q && q !== st.drag && slides(q) && slides(st.drag)) { st.drag = q; st.hold = null; play(q, true); } };
  g.up = () => { if (st) { st.drag = null; st.hold = null; st.mix = null; } };
  /* other fingers play too: each slides and holds on its own, so both thumbs and more can play at once */
  g.multi = true;
  g.down2 = (p, id) => { if (SIMON() || !st) return; const q = cellAt(p); if (!q) return; play(q); (st.fh || (st.fh = {}))[id] = { q, drag: q, t: performance.now(), hold: slides(q) }; };
  g.move2 = (p, id) => { const f = st && st.fh && st.fh[id]; if (!f) return; const q = cellAt(p); if (q && q !== f.drag && slides(q) && slides(f.drag)) { f.drag = q; f.hold = false; play(q, true); } };
  g.up2 = (p, id) => { if (st && st.fh) delete st.fh[id]; };
  /* what a swing of the phone plays, chosen in the music panel: an electronic drum or a bass drop by default, the flare's
     solo, or nothing. Never a cymbal, and only a real swing counts, not a hand moving while playing */
  const SWING = [{ n: '808 kick', v: ['k808'] }, { n: 'Electro kick', v: ['hk'] }, { n: 'Bass drop', b: 'sub' }, { n: 'Kick and clap', v: ['k808', 'clap'] }, { n: 'Snare', v: ['ds'] }, { n: 'Clap', v: ['clap'] }, { n: 'Solo', solo: true }, { n: 'Off' }];
  const swingI = () => cl(store.get('grid_swing', 0) | 0, 0, SWING.length - 1);
  g.flickMin = 380;
  g.panelRows = () => [{ title: 'Solo key', items: SOLOB, sel: soloI(), set: i => store.set('grid_solob', i) }, { title: 'Hit key', items: HITB, sel: hitI(), set: i => store.set('grid_hitb', i) },
    { title: 'Swing the phone', items: SWING.map(o => o.n), sel: swingI(), set: i => store.set('grid_swing', i) }];
  g.flick = pk => { if (SIMON()) { if (sm && sm.phase === 'play' && sm.pt && (!pk || pk.m == null || pk.m > 300)) smInput(sm.pt.step); } };
  /* the swing plays the moment it starts, so a quick flip up or down is a drum hit you can play in time */
  g.swingMin = 300;
  g.swingNow = pk => { if (SIMON() || !st) return; const o = SWING[swingI()]; if (!o.v && !o.b && !o.solo) return;
    if (o.solo) MUS.solo('flare', 0, DEF, cs().a); if (o.b) MUS.hit(4, DEF, ok(o.b) ? o.b : 'sbass', -2, 'gsw', 2, true); if (o.v) o.v.forEach(v => MUS.hit(0, DEF, ok(v) ? v : 'hk', 0, 'gsw', 1.8, true));
    st.flash = .5; buzz(12); };
  g.step = dt => { if (SIMON()) { smStep(dt); return; } if (!st) return; const t = performance.now(); if (rx) { rxStep(dt); st.hold = null; if (st.fh) for (const id in st.fh) st.fh[id].hold = false; }
    /* mixing by moving: only after a key has been held still for a moment does tilting mix, and only down to 1, never silent */
    if (st.mix && G.mode === 'motion') { const held = t - st.mix.t; if (held > 350 && st.mix.b0 == null) st.mix.b0 = MO.b;
      if (st.mix.b0 != null) { const d = MO.b - st.mix.b0; if (!st.mix.on && Math.abs(d) > 7) { st.mix.on = true; st.hold = null; buzz(10); }
        if (st.mix.on) { const v = cl(Math.round(st.mix.v0 + (d - Math.sign(d) * 7) / 3.5), 1, 10); if (v !== vol(st.mix.sec)) { MUS.setVol(st.mix.sec, v); buzz(v === 1 || v === 10 ? 30 : 5); st.dirty = true; } } } }
    if (st.hold && t - st.hold.t > 850 && !(st.mix && st.mix.on)) { latch(st.hold.q); st.hold = null; }
    if (st.fh) for (const id in st.fh) { const f = st.fh[id]; if (f.hold && t - f.t > 850) { latch(f.q); f.hold = false; } }
    if (G.mode === 'motion') { const tg = MO.g - MO.g0, o = tg > 11 ? 1 : tg < -11 ? -1 : 0; if (o !== st.oct) { st.oct = o; buzz(6); } } else st.oct = 0;
    st.saveT += dt; if (st.saveT > 2 && (st.dirty || MUS.LP.st !== 'empty')) { st.saveT = 0; st.dirty = false; save(); bar(); }   /* the keyboard's music is kept as you go */
    cells.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3); }); st.flash = Math.max(0, st.flash - dt * 1.6); if (st.tpMsg) st.tpMsg.t -= dt;
    st.rip.forEach(r => { r.t += dt; }); st.rip = st.rip.filter(r => r.t < 1.1);
    st.P.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 3; s.vy *= 1 - dt * 3; s.l -= dt; }); st.P = st.P.filter(s => s.l > 0); };

  /* ---- drawing ---- */
  function glyph(c, q, col) { const cx = q.cx, cy = q.cy, s = q.r * .42; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (q.kind === 'part') { if (q.i === 0) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); } else if (q.i === 1) { for (let k = 0; k <= 12; k++) { const x = cx - s * 1.2 + k * s * .2; c.lineTo(x, cy + Math.sin(k * .9) * s * .7); } c.stroke(); }
      else if (q.i === 2) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s, cy + k * s * .6); c.lineTo(cx + s, cy + k * s * .6); }); c.stroke(); } else { c.arc(cx - s * .35, cy + s * .55, s * .4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .55); c.lineTo(cx + s * .05, cy - s); c.lineTo(cx + s * .7, cy - s * .7); c.stroke(); } }
    else if (q.kind === 'flare') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(cx + Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55); c.lineTo(cx + Math.cos(a) * s * 1.1, cy + Math.sin(a) * s * 1.1); } c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); }
    else if (q.kind === 'crash' && hitI() !== 5) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; c.moveTo(cx + Math.cos(a) * s * .3, cy + Math.sin(a) * s * .3); c.lineTo(cx + Math.cos(a) * s * 1.05, cy + Math.sin(a) * s * 1.05); } c.stroke(); }
    else if (q.kind === 'crash') { c.ellipse(cx, cy, s * 1.2, s * .35, -.2, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + s); c.stroke(); }
    else if (q.kind === 'rl' || q.kind === 'rt' || q.kind === 'rx') { if (q.kind === 'rx') { c.arc(cx, cy, s * .18, 0, TAU); c.fill(); c.beginPath(); } c.arc(cx, cy, s * .75, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(cx + s * .75, cy - s * .45); c.lineTo(cx + s * .8, cy + s * .1); c.lineTo(cx + s * .3, cy - s * .05); c.stroke(); }
    else if (q.kind === 'chord' || (q.kind === 'tri' && q.style === 'held')) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s * .8, cy + k * s * .45); c.lineTo(cx + s * .8, cy + k * s * .45); }); c.stroke(); }
    else if (q.kind === 'roll' || (q.kind === 'tri' && q.style === 'roll')) { c.moveTo(cx - s, cy + s * .6); c.lineTo(cx - s * .35, cy + s * .6); c.lineTo(cx - s * .35, cy); c.lineTo(cx + s * .3, cy); c.lineTo(cx + s * .3, cy - s * .6); c.lineTo(cx + s, cy - s * .6); c.stroke(); }
    else if (q.kind === 'tri' && q.style === 'bass') { [-1, 0].forEach(k => { c.moveTo(cx - s * .8, cy + k * s * .45); c.lineTo(cx + s * .8, cy + k * s * .45); }); c.stroke(); c.beginPath(); c.arc(cx, cy + s * .6, s * .28, 0, TAU); c.fill(); }
    else if (q.kind === 'drum') { c.arc(cx, cy, s * (q.i === 0 ? .8 : .5), 0, TAU); q.i === 0 ? c.fill() : c.stroke(); } }
  /* the beat bar's keys: arrows, the beat's name with a play or pause sign, the speed */
  function tpGlyph(c, q, col) { const cx = q.cx, cy = q.cy, s = q.r * .5; c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (q.sub === 'prev' || q.sub === 'next') { const d = q.sub === 'next' ? 1 : -1; [-.45, .25].forEach(o => { c.moveTo(cx + (o - .25 * d) * s * d, cy - s * .55); c.lineTo(cx + (o + .45) * s * d - (d < 0 ? .7 * s * d * 0 : 0), cy); c.lineTo(cx + (o - .25 * d) * s * d, cy + s * .55); }); c.stroke(); }
    else if (q.sub === 'slow' || q.sub === 'fast') { c.moveTo(cx - s * .55, cy); c.lineTo(cx + s * .55, cy); if (q.sub === 'fast') { c.moveTo(cx, cy - s * .55); c.lineTo(cx, cy + s * .55); } c.stroke(); }
    else { const W2 = q.r * 2; c.font = '800 13px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (q.sub === 'tempo') c.fillText((TEMPO[S.tempo || 0] || TEMPO[0])[0], cx, cy + .5);
      else { const on = isOn(q), nm = (STYLES.find(x => x.id === store.get('mus_groove', DEF)) || STYLES[0]).n; c.fillText(nm, cx + 10, cy + .5); const ix = cx - c.measureText(nm).width / 2 - 6;
        if (on) { c.fillRect(ix - 6, cy - 6, 4, 12); c.fillRect(ix, cy - 6, 4, 12); } else { c.beginPath(); c.moveTo(ix - 6, cy - 7); c.lineTo(ix + 5, cy); c.lineTo(ix - 6, cy + 7); c.closePath(); c.fill(); } } } }
  g.draw = c => { if (SIMON()) { if (sm) smDraw(c); return; } if (!st) return; const W = G.W, H = G.H;
    if (EMB && !EMB.bg) { c.save(); c.fillStyle = 'rgba(10,3,34,.78)'; rr(c, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 18); c.fill(); c.restore(); } else {   /* set into another game: its own dark panel, not the whole screen */
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0322'); bg.addColorStop(.6, '#22084a'); bg.addColorStop(1, '#3a0d5e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .18; c.strokeStyle = '#ff3df0'; c.lineWidth = 1; for (let x = -W; x <= W * 2; x += 34) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .2, H * .2); c.lineTo(x, H); c.stroke(); } c.restore();
    if (st.flash > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = st.flash * .5; const fg = c.createRadialGradient(W / 2, box.y, 0, W / 2, box.y, H * .8); fg.addColorStop(0, '#fff6c0'); fg.addColorStop(1, 'rgba(255,61,240,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H); c.restore(); }
    }
    let beat = 0; if (MUS.live() && typeof B !== 'undefined' && B.on && AC) { const d = 60 / B.bpm, ph = ((AC.currentTime - B.start) / d % 1 + 1) % 1; beat = Math.max(0, 1 - ph * 4); }
    const mixing = st.mix && st.mix.on;
    c.save(); c.beginPath(); c.rect(box.x - 1, box.y - 1, box.w + 2, box.h + 2); c.clip();
    cells.forEach(q => { const on = isOn(q), bt = on ? beatOf(q) : 0; let rip = 0; st.rip.forEach(r => { const d = Math.hypot(q.cx - r.x, q.cy - r.y), w = r.t * 520; rip = Math.max(rip, Math.max(0, 1 - Math.abs(d - w) / 60) * (1 - r.t / 1.1)); });
      const lv = (vol(SEC[q.kind]) / 5) * (q.kind === 'crash' ? 1 : vol('all') / 5), dim = mixing && st.mix.sec !== 'all' && SEC[q.kind] !== st.mix.sec ? .35 : 1;
      const a = (.05 + .05 * Math.min(2, lv)) * dim + beat * .06 + rip * .25 + (on ? .35 + bt * .3 : 0) + q.fl * .7 + (q.kind === 'note' && oct() ? .06 : 0), lift = 1 + q.fl * .06;
      c.save(); c.translate(q.cx, q.cy); c.scale(lift, lift); c.translate(-q.cx, -q.cy);
      if (q.slab) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = .5; c.fillStyle = '#05010f'; c.fill(q.shadow); c.globalAlpha = 1; c.fillStyle = '#14063a'; c.fill(q.path); c.fill(q.slab); c.globalAlpha = .45 + q.fl * .4; c.fillStyle = q.col; c.fill(q.slab); c.globalAlpha = 1; }   /* the Floor's keys are solid slabs that cover the row behind */
      c.globalCompositeOperation = 'lighter'; if (on || q.fl > .05) { c.shadowColor = q.col; c.shadowBlur = 14 + q.fl * 20; }
      c.fillStyle = q.col; c.globalAlpha = Math.min(.95, a * (q.face === 'top' ? 1.5 : q.face === 'left' ? .7 : q.face === 'right' ? 1 : 1) + (q.face === 'top' ? .06 : 0)); c.fill(q.path); c.shadowBlur = 0;
      c.globalAlpha = Math.min(1, (.3 + .25 * Math.min(1.6, lv)) * dim + q.fl * .45 + (on ? .3 : 0)); c.strokeStyle = q.fl > .3 ? '#fff' : q.col; c.lineWidth = on ? 2.5 : 1.5; c.stroke(q.path);
      const gc = q.fl > .3 || on ? '#fff' : q.col; c.globalAlpha = .75 + q.fl * .25;
      if (q.kind === 'tp') { c.globalAlpha = .95; tpGlyph(c, q, q.fl > .3 || on ? '#fff' : q.col); }
      else if (q.kind !== 'note') { const nm = LABEL[q.kind] ? (q.kind === 'part' ? LABEL.part[q.i] : LABEL[q.kind]) : null, big = q.r > 16 && nm;
        glyph(c, big ? Object.assign({}, q, { cy: q.cy - q.r * .22 }) : q, gc); if (big) { c.font = `700 ${Math.max(8, Math.min(11, q.r * .38))}px Inter, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = gc; c.globalAlpha = .85; c.fillText(nm, q.cx, q.cy + q.r * .62); } }
      else if (q.home) { c.globalAlpha = .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(q.cx, q.cy + q.r * .55, 2.5, 0, TAU); c.fill(); }   /* a dot on each home note */
      c.restore(); });
    c.restore();
    /* each cross's outline, so the joysticks read as one shape */
    c.save(); c.beginPath(); c.rect(box.x - 2, box.y - 2, box.w + 4, box.h + 4); c.clip(); c.lineWidth = 3; c.lineJoin = 'round'; cells.forEach(q => { if (!q.outline) return; c.globalAlpha = .9; c.strokeStyle = q.ccol; c.shadowColor = q.ccol; c.shadowBlur = 8; c.stroke(q.outline); c.shadowBlur = 0; c.globalAlpha = .5; c.lineWidth = 2; c.beginPath(); c.arc(q.cx, q.cy, q.r * 1.05, 0, TAU); c.stroke(); c.lineWidth = 3; }); c.restore();
    if (st.tpMsg && st.tpMsg.t > 0) { c.save(); c.globalAlpha = Math.min(1, st.tpMsg.t * 2); c.font = '800 22px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(st.tpMsg.s).width + 36;
      c.fillStyle = 'rgba(10,3,34,.85)'; rr(c, W / 2 - tw / 2, box.y + 10, tw, 44, 22); c.fill(); c.fillStyle = '#fff'; c.fillText(st.tpMsg.s, W / 2, box.y + 32); c.restore(); }
    if (G.mode === 'motion' && !EMB) { const y = H - 70; [-1, 0, 1].forEach(k => { c.fillStyle = k === st.oct ? '#ffe14d' : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(W / 2 + k * 14, y, k === st.oct ? 4 : 3, 0, TAU); c.fill(); }); }
    if (mixing) { const v = vol(st.mix.sec), x = W - 34, y0 = box.y + 30, y1 = box.y + box.h - 30, fy = y1 - (y1 - y0) * v / 10;
      c.save(); c.fillStyle = 'rgba(10,3,34,.72)'; rr(c, x - 16, y0 - 24, 44, y1 - y0 + 52, 22); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, x - 4, y0, 8, y1 - y0, 4); c.fill(); const gr = c.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, '#ff3df0'); gr.addColorStop(1, '#3ef3ff'); c.fillStyle = gr; rr(c, x - 4, fy, 8, y1 - fy, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k <= 10; k++) c.fillRect(x + 8, y1 - (y1 - y0) * k / 10 - .5, k === 5 ? 9 : 5, 1);
      c.shadowColor = '#3ef3ff'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, fy, 12, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#0a0322'; c.font = '800 12px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), x, fy + .5);
      c.fillStyle = 'rgba(10,3,34,.8)'; const lbl = SECN[st.mix.sec]; c.font = '800 16px Inter, system-ui, sans-serif'; const tw = c.measureText(lbl).width + 28; rr(c, W / 2 - tw / 2, box.y - 4, tw, 32, 16); c.fill();
      c.fillStyle = '#fff'; c.fillText(lbl, W / 2, box.y + 12); c.restore(); }
    if (rx) rxDraw(c);
    c.save(); c.globalCompositeOperation = 'lighter'; st.P.forEach(s => { c.globalAlpha = Math.max(0, s.l / s.L); c.fillStyle = s.col; c.beginPath(); c.arc(s.x, s.y, 2.5, 0, TAU); c.fill(); }); c.restore(); };
  /* the Hexagons keyboard set into another game (Car Racing's Jam): the same keys, controls, sounds and solos, in a box */
  /* ---------- Reflex (Musical Reflex Grid): chase the lights on the Hexagons ----------
     One pad glows; hit it and the next glows straight away. Now and then two glow together (one per thumb). Points for speed and
     accuracy; the streak brings the band in part by part (the beat's layers), and a miss never stops the music. Short rounds. */
  let rx = null;
  const RXK = q => q.kind === 'note' || q.kind === 'roll' || q.kind === 'drum' || q.kind === 'flare';
  const rxLen = () => [60, 45, 40][G.diff];
  function rxStart() { MUS.restore(null, DEF); MUS.setOn(true); MUS.layer(2, DEF); rx = { left: rxLen(), on: false, sc: 0, hits: 0, miss: 0, streak: 0, best: 0, T: [], t0: 0, pops: [], band: 1, over: false };
    st.ban = null; rxNext(); }
  function rxNext() { const pool = cells.filter(q => RXK(q) && q.cx > box.x + 8 && q.cx < box.x + box.w - 8 && !rx.T.some(t => t.q === q)), pick = () => pool.splice((Math.random() * pool.length) | 0, 1)[0];
    const two = rx.hits > 3 && Math.random() < [.12, .22, .32][G.diff]; rx.T = []; const a = pick(); if (!a) return; rx.T.push({ q: a, hit: false });
    if (two) { const far = pool.filter(q => (q.cx < box.x + box.w / 2) !== (a.cx < box.x + box.w / 2)); const b = far.length ? far[(Math.random() * far.length) | 0] : pick(); if (b) rx.T.push({ q: b, hit: false }); }
    rx.t0 = performance.now(); }
  function rxTap(q) { if (!rx || rx.over) return; const T = rx.T.find(t => t.q === q && !t.hit);
    if (!T) { rx.miss++; rx.streak = 0; rx.pops.push({ x: q.cx, y: q.cy, t: 0, s: '·', col: 'rgba(255,255,255,.6)' }); return; }   /* a wrong pad still plays; it only costs the streak */
    if (!rx.on) { rx.on = true; } T.hit = true; const ms = performance.now() - rx.t0; rx.hits++; rx.streak++; rx.best = Math.max(rx.best, rx.streak);
    const pts = Math.max(10, Math.round(100 - ms / 12)) * (1 + Math.floor(rx.streak / 10)); rx.sc += pts; rx.pops.push({ x: q.cx, y: q.cy, t: 0, s: '+' + pts, col: q.col || '#ffe14d' });
    const lv = [0, 6, 14, 24, 36].filter(n => rx.streak >= n).length; if (lv > rx.band) { rx.band = lv; if (!(MUS.live() && MUS.layerOn([2, 0, 1, 3, 3][lv - 1]))) MUS.layer([2, 0, 1, 3, 3][lv - 1], DEF); st.flash = .8; st.ban = mkBanner(['', '', 'The beat joins', 'The bass joins', 'Full band!'][Math.min(4, lv)] || 'Full band!', '#7dffb0', { z: 26, d: 1 }); }
    if (rx.T.every(t => t.hit)) { if (rx.T.length > 1) { rx.sc += 50; rx.pops.push({ x: G.W / 2, y: box.y + 20, t: 0, s: 'Both! +50', col: '#7dffb0' }); MUS.chordHere(cs().c, { gain: .9, fk: 'rxb' }); } rxNext(); } }
  function rxStep(dt) { if (rx.over) return; rx.pops.forEach(p => { p.t += dt; }); rx.pops = rx.pops.filter(p => p.t < .8); stepBanner(st, dt);
    if (rx.on) { rx.left -= dt; if (rx.left <= 0) { rx.left = 0; rx.over = true; const acc = Math.round(100 * rx.hits / Math.max(1, rx.hits + rx.miss)); setTimeout(() => G.end({ head: rx.sc.toLocaleString('en-US') + ' points', sub: `${rx.hits} hits · ${acc}% accurate · best streak ${rx.best}`, score: rx.sc }), 500); } } }
  function rxDraw(c) { const now = performance.now(), age = (now - rx.t0) / 1000;
    rx.T.forEach(t => { if (t.hit) return; const q = t.q, R = Math.max(18, (q.r || 22)), p = .5 + .5 * Math.sin(age * 10);
      c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = '#fff'; c.shadowBlur = 24; c.strokeStyle = '#ffffff'; c.lineWidth = 4 + p * 3; c.beginPath(); c.arc(q.cx, q.cy, R * (1.05 + p * .12), 0, TAU); c.stroke();
      c.globalAlpha = .35 + p * .3; c.fillStyle = q.col || '#ffe14d'; c.beginPath(); c.arc(q.cx, q.cy, R * .9, 0, TAU); c.fill(); c.restore();
      const k = Math.min(1, age / 1.2); c.save(); c.strokeStyle = 'rgba(255,225,77,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(q.cx, q.cy, R * 1.35, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); c.stroke(); c.restore(); });
    rx.pops.forEach(p => txt(c, p.s, p.x, p.y - 10 - p.t * 40, { s: 16, w: 900, c: p.col, sh: 1 }));
    scoreHud(c, ['SCORE', rx.sc.toLocaleString('en-US'), '#ffe14d'], ['TIME', rx.on ? Math.ceil(rx.left) : rxLen(), rx.on && rx.left < 10 ? '#ff6b6b' : '#fff']);
    if (!rx.on) txt(c, 'Hit the glowing pad', G.W / 2, box.y - 18 > 70 ? box.y - 18 : G.H - 40, { s: 18, w: 800, c: '#fff', sh: 1 }); banner(c, st.ban); }
  g.embed = { start: (bx, o) => { EMB = Object.assign({ box: bx }, o || {}); st = { P: [], rip: [], played: 0, flash: 0, oct: 0, drag: null, hold: null, mix: null, dirty: false, saveT: 0 }; lay(); build(); },
    stop: () => { if (!EMB) return; EMB = null; st = null; cells = []; }, on: () => !!EMB, hit: p => !!(EMB && st && cellAt(p)), at: p => { const q = EMB && st && cellAt(p); return q ? q.uid : null; }, keys: () => cells.map(q => ({ uid: q.uid, x: q.cx, y: q.cy, r: q.r, kind: q.kind })),
    down: (p, id) => g.down2(p, id), move: (p, id) => g.move2(p, id), up: (p, id) => g.up2(p, id), step: dt => g.step(dt), draw: c => g.draw(c),
    sounds: () => g.sounds(), sound: () => g.sound(), setSound: i => g.setSound(i), preview: () => g.preview(), panelRows: () => g.panelRows() };
  g.test = { loud: (v, m = 64) => new Promise(res => { audioInit(); const an = AC.createAnalyser(); an.fftSize = 2048; const gn = AC.createGain(); gn.connect(an); DEST = gn; GM = 1; try { KIT[v](m); } catch (e) {} DEST = null; let pk = 0, sum = 0, n = 0; const buf = new Float32Array(2048);
      const iv = setInterval(() => { an.getFloatTimeDomainData(buf); let r = 0; for (const x of buf) { r += x * x; pk = Math.max(pk, Math.abs(x)); } r = Math.sqrt(r / buf.length); sum += r; n++; }, 20); setTimeout(() => { clearInterval(iv); res({ v, rms: +(sum / n).toFixed(4), pk: +pk.toFixed(3) }); }, 450); }),
    get rx() { return rx; }, rxTargets: () => rx ? rx.T.filter(t => !t.hit).map(t => [t.q.cx, t.q.cy]) : [],
    get sm() { return sm; }, smPads: () => sm ? pads().map(q => { const w = wheel(), am = (q.a0 + q.a1) / 2, rm = (q.r0 + q.r1) / 2; return { t: q.step.t, i: q.step.i, x: w.cx + Math.cos(am) * rm, y: w.cy + Math.sin(am) * rm }; }) : [], get st() { return st; }, vol, kb: () => kbI(), openKb, clearKb, saved, missing: () => [...new Set(SOUNDS.flatMap(o => [o.v, o.a, o.c, ...o.d]))].filter(x => !KIT[x]),
    cells: () => cells.map(q => ({ kind: q.kind, sub: q.sub, arm: q.arm, face: q.face, i: q.i, x: q.cx, y: q.cy, r: q.r, on: isOn(q), style: q.style, up: q.up, oct: q.oct })) };

  /* ======================= Simon Says ======================= 
     The grid plays a phrase, you play it back, and every round it grows by a note. Three levels:
       Easy          classic Simon: four big pads, the four notes of one bright chord, in a random order that grows
       Normal        eight pads around a wheel, a scale; the phrases are real tunes (old public-domain songs and our own),
                     so playing it back is playing a melody, over a soft beat
       Hard          the eight notes around the outside and four chords inside; the phrase is a whole tune with its chords,
                     harmonised, so what you play back is a little arrangement
     Finish a tune and it plays back in full with the beat as your reward, and the next tune begins. Three lives.
     Motion: point the phone at a pad to light it, swing to play it (or just tap). Kids Mode is always Easy. */
  const SC = [0, 2, 4, 5, 7, 9, 11, 12], KEY0 = 60;
  const SONGS = [
    { n: 'Twinkle, Twinkle', s: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { n: 'Ode to Joy', s: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1] },
    { n: 'Frère Jacques', s: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4] },
    { n: 'Mary Had a Little Lamb', s: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4] },
    { n: 'When the Saints', s: [0, 2, 3, 4, 0, 2, 3, 4, 0, 2, 3, 4, 2, 0, 2, 1] },
    { n: 'Neon Lullaby', s: [4, 2, 4, 7, 6, 4, 5, 4, 2, 0, 1, 2, 4, 2, 1, 0] },
    { n: 'Skyline', s: [0, 4, 7, 6, 4, 5, 4, 2, 3, 2, 1, 4, 2, 1, 0] } ];
  const CHORDS = [{ n: 'I', r: 0, t: [0, 2, 4] }, { n: 'IV', r: 3, t: [3, 5, 0] }, { n: 'V', r: 4, t: [4, 6, 1] }, { n: 'vi', r: 5, t: [5, 0, 2] }];
  const PADS = [['#3fe07a', '#ff4d5e', '#ffd84d', '#3ea8ff'], ['#ff3df0', '#ff6fb5', '#ff8a3d', '#ffe14d', '#7dff6a', '#3ef3ff', '#5fd0ff', '#8c6bff']];
  /* the chord that fits a group of notes best */
  const harm = grp => { let best = 0, bs = -1; CHORDS.forEach((c, i) => { const sc2 = grp.filter(d => c.t.includes(d % 7)).length + (i === 0 ? .5 : 0); if (sc2 > bs) { bs = sc2; best = i; } }); return best; };
  function songSteps(song, lvl) { if (lvl < 2) return song.s.map(d => ({ t: 'n', i: d }));
    const out = []; for (let k = 0; k < song.s.length; k += 4) { const grp = song.s.slice(k, k + 4); out.push({ t: 'c', i: harm(grp) }); grp.forEach(d => out.push({ t: 'n', i: d })); } return out; }
  let sm = null;
  const smLvl = () => KM() ? 0 : G.diff;
  function smVoice() { const s = cs(); return { v: s.v, c: s.c }; }
  function smNote(d, gain = .8) { const v = smVoice().v; try { GM = gain; KIT[v](KEY0 + (SC[d % 8] || 0) + 12 * Math.floor(d / 8)); } catch (e) {} finally { GM = 1; } }
  function smChord(ci, gain = .45) { const c = CHORDS[ci], v = smVoice().c; c.t.forEach(d => { try { GM = gain; KIT[v](KEY0 - 12 + SC[d]); } catch (e) {} finally { GM = 1; } }); try { GM = .9; KIT.sbass ? KIT.sbass(KEY0 - 24 + SC[c.r]) : 0; } catch (e) {} finally { GM = 1; } }
  function smPress(step, user) { audioInit(); if (!AC) return; if (step.t === 'c') smChord(step.i); else smNote(step.i); const k = padKey(step); sm.lit[k] = 1; if (user) buzz(8); }
  const padKey = step => (step.t === 'c' ? 'c' : 'n') + step.i;
  /* the soft beat under Normal and Hard: kick on the beat, a hat between, a chord pad on each bar */
  function smBeat() { if (!AC || smLvl() < 1 || !sm || sm.over) return; const d = 60 / sm.bpm / 2, end = AC.currentTime + .12;
    for (let n = Math.ceil((sm.bf - sm.b0) / d - 1e-6); sm.b0 + n * d < end; n++) { const at = sm.b0 + n * d; if (at < sm.bf) continue;
      try { AT0 = Math.max(0, at - AC.currentTime); if (n % 2 === 0) { GM = .5; (KIT.hk || KIT.akick)(); } else { GM = .25; KIT.chh(); }
        if (n % 8 === 0) { const ci = sm.chordNow || 0; GM = .18; CHORDS[ci].t.forEach(x => KIT.pad ? KIT.pad(KEY0 - 12 + SC[x]) : 0); } } catch (e) {} finally { AT0 = 0; GM = 1; } }
    sm.bf = end; }
  function smStart() { const lvl = smLvl(); sm = { lvl, score: 0, lives: 3, songI: 0, round: 0, phase: 'intro', t: 0, i: 0, seq: [], lit: {}, bpm: [96, 100, 104][lvl], over: false, msg: null, pt: null, tunes: 0 };
    audioInit(); if (AC) { sm.b0 = AC.currentTime + .1; sm.bf = sm.b0; sm.timer = setInterval(smBeat, 25); } newSong(); }
  function newSong() { const song = SONGS[sm.songI % SONGS.length]; sm.song = song;
    if (sm.lvl === 0) { sm.full = []; for (let k = 0; k < 64; k++) sm.full.push({ t: 'n', i: [0, 2, 4, 7][Math.floor(Math.random() * 4)] }); sm.msg = { s: 'Watch, then copy', t: 1.8 }; }
    else { sm.full = songSteps(song, sm.lvl); sm.msg = { s: song.n, t: 2.2 }; }
    sm.round = sm.lvl === 2 ? 2 : 1; startListen(1.6); }
  function startListen(delay = .8) { sm.phase = 'listen'; sm.i = 0; sm.t = -delay; sm.seq = sm.full.slice(0, sm.round); }
  const stepDur = () => [.55, .46, .4][sm.lvl];
  function smStep(dt) { if (!sm || sm.over) return; sm.t += dt; Object.keys(sm.lit).forEach(k => { sm.lit[k] = Math.max(0, sm.lit[k] - dt * 3); }); if (sm.msg) { sm.msg.t -= dt; if (sm.msg.t <= 0) sm.msg = null; }
    if (sm.phase === 'listen' && sm.t >= 0) { const k = Math.floor(sm.t / stepDur()); if (k > sm.i - 1 && sm.i < sm.seq.length && sm.t >= sm.i * stepDur()) { const s = sm.seq[sm.i]; if (s.t === 'c') sm.chordNow = s.i; smPress(s, false); sm.i++; }
      if (sm.i >= sm.seq.length && sm.t > sm.seq.length * stepDur() + .25) { sm.phase = 'play'; sm.i = 0; } }
    else if (sm.phase === 'good' && sm.t > .7) { if (sm.round >= sm.full.length && sm.lvl > 0) { sm.phase = 'win'; sm.t = 0; sm.i = 0; sm.score += 100 * sm.lvl; sm.tunes++; sm.msg = { s: sm.song.n + ' — complete!', t: 2.5 }; }
      else { sm.round = Math.min(sm.full.length, sm.round + (sm.lvl === 2 ? 2 : 1)); startListen(.5); } }
    else if (sm.phase === 'win') { const d = stepDur() * .8; if (sm.i < sm.full.length && sm.t >= sm.i * d + .6) { const s = sm.full[sm.i]; if (s.t === 'c') sm.chordNow = s.i; smPress(s, false); if (s.t === 'n' && sm.lvl === 2 && sm.i % 2 === 0) { try { GM = .3; KIT[smVoice().v](KEY0 + 12 + SC[s.i]); } catch (e) {} finally { GM = 1; } } sm.i++; }
      if (sm.i >= sm.full.length && sm.t > sm.full.length * d + 1.4) { sm.songI++; newSong(); } }
    else if (sm.phase === 'oops' && sm.t > 1.2) { if (sm.lives <= 0) return smEnd(); startListen(.4); }
    if (G.mode === 'motion' && sm.phase === 'play') sm.pt = padAt(pointer(), true); else sm.pt = null; }
  function smEnd() { sm.over = true; clearInterval(sm.timer); const L = ['Easy', 'Normal', 'Hard'][sm.lvl];
    G.end({ head: sm.score + ' points', sub: sm.lvl === 0 ? 'Longest run: ' + (sm.round - 1) + ' notes' : sm.tunes + ' tune' + (sm.tunes === 1 ? '' : 's') + ' completed · ' + L, score: sm.score }); }
  function smInput(step) { if (!sm || sm.phase !== 'play') return; smPress(step, true); const want = sm.seq[sm.i];
    if (want && want.t === step.t && want.i === step.i) { sm.i++; sm.score += 10 * (sm.lvl + 1); if (sm.i >= sm.seq.length) { sm.phase = 'good'; sm.t = 0; sm.score += sm.round * 5; sm.flash = 1; } }
    else { sm.lives--; sm.phase = 'oops'; sm.t = 0; sm.msg = { s: sm.lives > 0 ? 'Not quite — listen again' : 'Out of lives', t: 1.4 }; buzz([30, 40, 30]); try { [7, 4, 0].forEach((d, k) => { AT0 = k * .12; GM = .5; KIT[smVoice().v](KEY0 - 12 + SC[d]); }); } catch (e) {} finally { AT0 = 0; GM = 1; } } }
  /* the wheel: centre, radii, and which pad a point is on */
  const wheel = () => { const cx = G.W / 2, top = box.y + 60, cy = top + (G.H - top - 40) / 2, R = Math.min(G.W / 2 - 12, (G.H - top - 60) / 2); return { cx, cy, R }; };
  function pads() { const w = wheel(), lvl = sm.lvl, out = [];
    if (lvl === 0) [0, 2, 4, 7].forEach((d, k) => out.push({ step: { t: 'n', i: d }, a0: -Math.PI / 2 + k * Math.PI / 2, a1: -Math.PI / 2 + (k + 1) * Math.PI / 2, r0: w.R * .32, r1: w.R, col: PADS[0][k] }));
    else { const r0 = lvl === 2 ? w.R * .58 : w.R * .32; for (let k = 0; k < 8; k++) out.push({ step: { t: 'n', i: k }, a0: -Math.PI / 2 + (k - .5) * Math.PI / 4, a1: -Math.PI / 2 + (k + .5) * Math.PI / 4, r0, r1: w.R, col: PADS[1][k] });
      if (lvl === 2) for (let k = 0; k < 4; k++) out.push({ step: { t: 'c', i: k }, a0: -Math.PI / 2 + (k - .5) * Math.PI / 2, a1: -Math.PI / 2 + (k + .5) * Math.PI / 2, r0: w.R * .27, r1: w.R * .55, col: ['#ffffff', '#ffd84d', '#3ef3ff', '#c86bff'][k], chord: true }); }
    return out; }
  function padAt(p, motion) { const w = wheel(), dx = p.x - w.cx, dy = p.y - w.cy, r = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); 
    return pads().find(q => { if (r < q.r0 || r > q.r1 * (motion ? 1.6 : 1.03)) return false; let x = a; while (x < q.a0) x += TAU; while (x > q.a0 + TAU) x -= TAU; return x <= q.a1; }) || null; }
  const pointer = () => { const w = wheel(); return { x: w.cx + MO.px * w.R * 1.1, y: w.cy + MO.py * w.R * 1.1 }; };
  function sector(c, q, w, grow) { const r1 = q.r1 * (1 + grow), gp = .025; c.beginPath(); c.arc(w.cx, w.cy, r1, q.a0 + gp, q.a1 - gp); c.arc(w.cx, w.cy, q.r0, q.a1 - gp * (q.r1 / q.r0) * .6, q.a0 + gp * (q.r1 / q.r0) * .6, true); c.closePath(); }
  function smDraw(c) { const W = G.W, H = G.H, w = wheel(), t = performance.now() / 1000;
    const bg = c.createRadialGradient(w.cx, w.cy, 0, w.cx, w.cy, H * .8); bg.addColorStop(0, '#2a0c55'); bg.addColorStop(1, '#0a0322'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    pads().forEach(q => { const k = padKey(q.step), lit = sm.lit[k] || 0, hov = sm.pt && padKey(sm.pt.step) === k ? 1 : 0, live = sm.phase === 'play';
      c.save(); sector(c, q, w, lit * .04); c.globalCompositeOperation = 'lighter'; c.shadowColor = q.col; c.shadowBlur = lit * 40; c.fillStyle = q.col; c.globalAlpha = .16 + lit * .8 + hov * .2 + (live ? .06 : 0); c.fill(); c.shadowBlur = 0;
      c.globalAlpha = .6 + lit * .4 + hov * .4; c.strokeStyle = lit > .3 ? '#fff' : q.col; c.lineWidth = hov ? 4 : 2; c.stroke(); c.restore();
      if (q.chord) { const am = (q.a0 + q.a1) / 2, rm = (q.r0 + q.r1) / 2; c.save(); c.fillStyle = '#fff'; c.globalAlpha = .8; c.font = "800 15px Inter, system-ui, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(CHORDS[q.step.i].n, w.cx + Math.cos(am) * rm, w.cy + Math.sin(am) * rm); c.restore(); }
      else if (sm.lvl > 0 && (q.step.i === 0 || q.step.i === 7)) { const am = (q.a0 + q.a1) / 2, rm = q.r1 * .9; c.fillStyle = '#fff'; c.globalAlpha = .6; c.beginPath(); c.arc(w.cx + Math.cos(am) * rm, w.cy + Math.sin(am) * rm, 3, 0, TAU); c.fill(); c.globalAlpha = 1; } });
    /* the centre: listen (an ear of rings) or your turn (a pulsing hand dot), the round, and the lives */
    const rC = w.R * (sm.lvl === 2 ? .24 : .29); c.save(); c.fillStyle = '#0a0322'; c.beginPath(); c.arc(w.cx, w.cy, rC, 0, TAU); c.fill(); c.strokeStyle = sm.phase === 'play' ? '#7dff6a' : '#ff3df0'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(rC * .5)}px Inter, system-ui, sans-serif`; c.fillText(String(Math.max(0, sm.phase === 'play' ? sm.seq.length - sm.i : sm.seq.length)), w.cx, w.cy - rC * .08);
    c.font = '700 11px Inter, system-ui, sans-serif'; c.globalAlpha = .75; c.fillText(sm.phase === 'play' ? 'your turn' : sm.phase === 'listen' ? 'listen' : sm.phase === 'win' ? 'encore' : '', w.cx, w.cy + rC * .5); c.restore();
    c.save(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '800 20px Inter, system-ui, sans-serif'; c.fillText(String(sm.score), 16, box.y + 22);
    for (let k = 0; k < 3; k++) { c.globalAlpha = k < sm.lives ? 1 : .2; c.fillStyle = '#ff3df0'; const x = W - 24 - k * 24, y = box.y + 22; c.beginPath(); c.moveTo(x, y + 7); c.bezierCurveTo(x - 12, y - 2, x - 6, y - 11, x, y - 4); c.bezierCurveTo(x + 6, y - 11, x + 12, y - 2, x, y + 7); c.fill(); } c.restore();
    if (sm.msg) { c.save(); c.globalAlpha = Math.min(1, sm.msg.t * 2); c.font = '800 20px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(sm.msg.s).width + 36; c.fillStyle = 'rgba(10,3,34,.85)'; rr(c, W / 2 - tw / 2, box.y + 46, tw, 40, 20); c.fill(); c.fillStyle = '#fff'; c.fillText(sm.msg.s, W / 2, box.y + 66); c.restore(); }
    if (G.mode === 'motion' && sm.phase === 'play') { const p = pointer(); c.save(); c.strokeStyle = '#fff'; c.globalAlpha = .7; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 10, 0, TAU); c.stroke(); c.restore(); } }

  return g;
})();
