/* ======================= Neon Grid: a music game in four keyboards =======================
   A screen full of glowing keys that always play in key with the beat (the shared music module, music.js). There are four
   keyboards, picked along the bottom, and each one keeps its own music: its sound pack, its mix, the beat and parts left
   playing, the riffs and held keys, and its loop. Leave a keyboard and come back, and your music is still there.
     Squares    the all-round keyboard: beat parts, riffs, chords, drums and 24 notes, in rows by colour
     Triangles  the chord keyboard: each triangle is a chord. Pointing up are the bright chords, pointing down the darker ones,
                and neighbours share notes, so sliding across makes a chord progression. Bands of rows play the chords
                held, rolled one note at a time, or with a bass note under them; within a band, higher rows are higher
     Hexagons   the melody keyboard: each hexagon is a note, and the six around it are the notes that sound best with it
     Creatures  the groove keyboard: interlocking birds (our own, drawn in the way Escher drew his), each one a beat part,
                a riff that keeps going, a drum, a flare or a crash
   Everywhere: slide across keys to play each one; hold a key still for about a second and it keeps going; the loop pedal,
   music switch and the panel (mix, sound pack, beat) sit in the top bar. Hold a keyboard's button for a second to clear it.
   Motion: tilt left or right for an octave down or up; swing for a flare and a crash; hold a key still, then tilt the top of
   the phone towards you or away to turn its section up or down (the crash is everything at once). */
const grid = (() => {
  const DEF = 'synthwave';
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

  /* ---- the four keyboards, each with its own saved music ---- */
  const KB = [{ id: 'sq', n: 'Squares', snd: 0 }, { id: 'tri', n: 'Triangles', snd: 5 }, { id: 'hex', n: 'Hexagons', snd: 9 }, { id: 'bird', n: 'Creatures', snd: 8 }];
  const kbI = () => cl(store.get('grid_kb', 0) | 0, 0, KB.length - 1);
  const saved = () => store.get('grid_kbs', null) || {};
  const sndI = () => { const sv = saved()[KB[kbI()].id]; return cl(sv && sv.snd != null ? sv.snd : KB[kbI()].snd, 0, SOUNDS.length - 1); };
  const cs = () => { const o = SOUNDS[sndI()]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : 'arp', c: ok(o.c) ? o.c : 'stab', d: o.d.map((x, i) => ok(x) ? x : (ok(DRUMV[i]) ? DRUMV[i] : DRUMF[i])) }; };
  function save() { if (!st) return; const all = saved(); all[KB[kbI()].id] = Object.assign(MUS.snapshot(), { snd: sndI() }); try { store.set('grid_kbs', all); } catch (e) {} }
  function setSnd(i) { const all = saved(), id = KB[kbI()].id; all[id] = Object.assign(all[id] || MUS.snapshot(), { snd: cl(i | 0, 0, SOUNDS.length - 1) }); store.set('grid_kbs', all); }
  function openKb(i) { save(); store.set('grid_kb', cl(i, 0, KB.length - 1)); MUS.restore(saved()[KB[kbI()].id] || null, DEF); build(); bar(); buzz(10); }
  function clearKb() { const all = saved(); delete all[KB[kbI()].id]; store.set('grid_kbs', all); MUS.restore(null, DEF); MUS.setOn(true); build(); bar(); toast(KB[kbI()].n + ' is cleared', 1600); }

  const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };
  let st = null, cells = [], box = { x: 0, y: 0, w: 0, h: 0 }, HIT = null;
  function lay() { const b = G.el && G.el.querySelector('.gxbar'), top = b ? Math.round(b.getBoundingClientRect().bottom) + 10 : 64;
    box = { x: 8, y: top, w: G.W - 16, h: G.H - top - 76 }; if (st) build(); }

  /* ---- geometry: each key is a path, with its centre (cx, cy) and a size (r) for its symbol and sparks ---- */
  const rrPath = (x, y, w, h, r) => { const p = new Path2D(); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); return p; };
  const polyPath = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  const shrink = (pts, k) => { const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length; return pts.map(q => [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]); };
  const key = (o, path, cx, cy, r) => Object.assign({ fl: 0, path, cx, cy, r }, o);
  const CTL = () => ({ parts: [0, 1, 2, 3].map(i => ({ kind: 'part', i, col: PADC[i] })), flare: { kind: 'flare', i: 0, col: '#ffe14d' }, crash: { kind: 'crash', i: 0, col: '#ffffff' },
    rl: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'rl', i, col: RIFC[i] })), rt: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'rt', i, col: RIFC[(i + 1) % 6] })), dr: [0, 1, 2, 3, 4, 5].map(i => ({ kind: 'drum', i, col: DRC[i] })) });

  /* Squares: rows by colour, as the grid has always been */
  function laySquares() { const out = [], COLS = 6, SEP = [0, 2, 4, 5], gp = Math.max(5, Math.min(box.w, box.h) * .016);
    const unit = (box.h - SEP.length * gp * 2.2) / (6 + 4 * 1.3), rowH = r => r >= 6 ? unit * 1.3 : unit;
    const rowY = r => { let y = box.y; for (let i = 0; i < r; i++) y += rowH(i) + (SEP.includes(i) ? gp * 2.2 : 0); return y; };
    const add = (r, k, o) => { const w = (box.w - gp * (COLS - 1)) / COLS, h = rowH(r) - gp, x = box.x + k * (w + gp), y = rowY(r); out.push(key(o, rrPath(x, y, w, h, Math.min(w, h) * .18), x + w / 2, y + h / 2, Math.min(w, h) / 2)); };
    const C = CTL(); C.parts.forEach((o, k) => add(0, k, o)); add(0, 4, C.flare); add(0, 5, C.crash);
    C.rl.forEach((o, k) => add(1, k, o)); C.rt.forEach((o, k) => add(2, k, o));
    for (let k = 0; k < 6; k++) add(3, k, { kind: 'chord', i: k, col: CHC[k] });
    for (let k = 0; k < 6; k++) add(4, k, { kind: 'roll', i: k, col: CHC[k] });
    C.dr.forEach((o, k) => add(5, k, o));
    for (let r = 6; r < 10; r++) for (let k = 0; k < 6; k++) { const n = (9 - r) * 6 + k; add(r, k, { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }); }
    return out; }

  /* Triangles: strips of triangles pointing up and down in turn. Up triangles are the bright chords of the key (I, IV, V),
     down the darker ones (vi, ii, iii), in the order I vi IV ii V iii along a strip, so each one shares notes with the next.
     The top two strips hold the beat parts, riffs and drums; below them, three bands: held chords, rolled chords, chords with
     a bass note; within each band the top row is an octave up and the bottom row an octave down */
  const CH = [0, 5, 3, 1, 4, 2];
  function layTriangles() { const out = [], N = 9, b = box.w * 2 / (N + 1), h = b * Math.sqrt(3) / 2, strips = Math.max(8, Math.floor(box.h / h)), y0 = box.y + (box.h - strips * h) / 2;
    const C = CTL(), ctl = [].concat(C.parts, [C.flare, C.crash], C.rl.slice(0, 3), C.rt.slice(0, 3), C.dr.slice(0, 6)), body = strips - 2, per = Math.ceil(body / 3);
    let ci = 0;
    for (let r = 0; r < strips; r++) { const y = y0 + r * h; for (let k = 0; k < N; k++) { const up = (k + r) % 2 === 0, x = box.x + k * b / 2;
        const pts = up ? [[x, y + h], [x + b, y + h], [x + b / 2, y]] : [[x, y], [x + b, y], [x + b / 2, y + h]], cx = x + b / 2, cy = up ? y + h * .64 : y + h * .36;
        let o; if (r < 2) o = ctl[ci++] || C.dr[5];
        else { /* along a strip the chords run I vi IV ii V iii; up/down follows the tiling, so pick the chord of the right kind */
          const pos = Math.floor(k / 2) * 2 + (up ? 0 : 1), idx = (pos + (r % 2 ? 2 : 0)) % 6, band = Math.min(2, Math.floor((r - 2) / per)), sub = (r - 2) - band * per, rowsInBand = Math.min(per, body - band * per);
          const oc = rowsInBand <= 1 ? 0 : Math.round(1 - 2 * sub / (rowsInBand - 1));
          const upIdx = idx % 2 === 0 ? idx : idx - 1, i2 = up ? upIdx : (upIdx + 1) % 6;
          o = { kind: 'tri', i: CH[i2], up, style: ['held', 'roll', 'bass'][band], oct: oc, col: up ? CHC[[0, 2, 4][i2 / 2]] : ['#8c6bff', '#3ef3ff', '#c86bff'][(i2 - 1) / 2] }; }
        out.push(key(o, polyPath(shrink(pts, .9)), cx, cy, h * .3)); } }
    return out; }

  /* Hexagons: a honeycomb of notes. Along a row each hexagon is the next note of the scale; each row up starts two notes
     higher, so every hexagon's six neighbours are notes that sound good with it. The top rows hold the parts, riffs and drums */
  function layHexes() { const out = [], COLS = 7, w = box.w / (COLS + .5), R = w / Math.sqrt(3), rowH = R * 1.5, rows = Math.max(7, Math.floor((box.h - R * .5) / rowH)), y0 = box.y + R + (box.h - (rows - 1) * rowH - 2 * R) / 2;
    const C = CTL(), ctl = [].concat(C.parts, [C.flare, C.crash, C.dr[0]], C.rl, [C.dr[1]], C.rt, [C.dr[2]], C.dr.slice(3));
    let ci = 0;
    for (let r = 0; r < rows; r++) { const cy = y0 + r * rowH, off = r % 2 ? w / 2 : 0; for (let k = 0; k < COLS; k++) { const cx = box.x + w / 2 + k * w + off; if (cx + w / 2 > box.x + box.w + 1) continue;
        const pts = []; for (let a = 0; a < 6; a++) { const t = Math.PI / 6 + a * Math.PI / 3; pts.push([cx + Math.cos(t) * R * .93, cy + Math.sin(t) * R * .93]); }
        let o; if (r < 3) o = ctl[ci++] || C.dr[ci % 6];
        else { const n = (rows - 1 - r) * 2 + k + 2; o = { kind: 'note', i: n, col: NOTEC[n % 5], home: n % 5 === 0 }; }
        out.push(key(o, polyPath(pts), cx, cy, R * .8)); } }
    return out; }

  /* Creatures: a square lattice whose edges are bent into wings, heads and tails, so every bird fits the birds around it.
     The bend on a tile's top edge is repeated on the bottom edge (which is the top of the tile below), and the left edge's on
     the right edge, which is what makes them lock together. Each bird is a beat part, a riff, a drum, a flare or a crash */
  function layCreatures() { const out = [], COLS = 4, ROWS = 6, sz = Math.min(box.w / (COLS + .4), box.h / (ROWS + .45)), x0 = box.x + (box.w - sz * (COLS + .36)) / 2, y0 = box.y + sz * .4 + (box.h - sz * (ROWS + .4)) / 2;
    /* one bird in a unit square, all smooth curves: the top edge lifts into a wing and dips behind it; the right edge bulges
       into a head (the left edge is the same curve, so it is the notch the next bird's head sits in); the bottom edge is the
       top edge again, so wings and bellies nest */
    const bird = new Path2D('M0 0 C .15 -.05 .25 -.45 .45 -.38 C .6 -.32 .7 .05 1 0 C 1.05 .08 1.38 .1 1.36 .3 C 1.34 .45 1.05 .45 1.02 .55 C 1 .7 .95 .85 1 1 C .7 1.05 .6 .68 .45 .62 C .25 .55 .15 .95 0 1 C -.05 .85 0 .7 .02 .55 C .05 .45 .34 .45 .36 .3 C .38 .1 .05 .08 0 0 Z');
    const C = CTL(), fns = [].concat(C.parts, C.rl, C.rt, C.dr, [C.flare, C.crash]);
    let n = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = x0 + c * sz, y = y0 + r * sz, p = new Path2D();
      p.addPath(bird, new DOMMatrix().translate(x + sz * .68, y + sz * .31).scale(sz * .96).translate(-.68, -.31));
      out.push(key(Object.assign({ bird: true, ox: x, oy: y, s: sz }, fns[n++] || C.dr[0]), p, x + sz * .62, y + sz * .42, sz * .28)); }
    return out; }

  function build() { const id = KB[kbI()].id; cells = id === 'tri' ? layTriangles() : id === 'hex' ? layHexes() : id === 'bird' ? layCreatures() : laySquares(); }
  function cellAt(p) { if (!HIT) HIT = document.createElement('canvas').getContext('2d'); for (const q of cells) if (HIT.isPointInPath(q.path, p.x, p.y)) return q;
    let best = null, bd = 1e9; cells.forEach(q => { const d = Math.hypot(p.x - q.cx, p.y - q.cy); if (d < q.r * 1.15 && d < bd) { bd = d; best = q; } }); return best; }

  /* ---- the keyboard buttons along the bottom; a dot means that keyboard has music saved ---- */
  const KBIC = ['<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    '<path d="M2 20 L8 8 L14 20 Z"/><path d="M8 8 L14 20 L20 8 Z"/>', '<path d="M12 3 L19 7 L19 15 L12 19 L5 15 L5 7 Z"/>',
    '<path d="M3 13 C6 7 10 7 12 11 C14 7 18 6 21 9 C18 11 16 14 12 15 C8 16 5 15 3 13 Z"/><circle cx="17.5" cy="9.5" r=".8"/>'];
  function bar() { if (!G.el) return; let el = G.el.querySelector('#gxkb'); if (!el) { el = document.createElement('div'); el.id = 'gxkb'; G.el.appendChild(el); let hold = 0, held = false;
      ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => el.addEventListener(ev, e => e.stopPropagation()));
      el.addEventListener('pointerdown', e => { const b = e.target.closest('[data-kb]'); held = false; clearTimeout(hold); if (b && +b.dataset.kb === kbI()) hold = setTimeout(() => { held = true; clearKb(); }, 900); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, () => clearTimeout(hold)));
      el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-kb]'); if (!b || held) return; if (+b.dataset.kb !== kbI()) openKb(+b.dataset.kb); }); }
    const sv = saved(); el.hidden = G.cur !== g; el.innerHTML = KB.map((k, i) => { const x = sv[k.id], has = x && (x.beat || Object.keys(x.riffs || {}).length || x.loop);
      return `<button data-kb="${i}" class="${i === kbI() ? 'on' : ''}" aria-label="${k.n}${has ? ', has music saved' : ''}"><svg viewBox="0 0 24 24">${KBIC[i]}</svg>${has ? '<i></i>' : ''}</button>`; }).join(''); }

  /* ---- playing ---- */
  const oct = () => G.mode === 'motion' && st ? st.oct : 0;
  function spark(q, n = 10) { for (let k = 0; k < n; k++) { const a = rnd(0, TAU), v = rnd(70, 200); st.P.push({ x: q.cx, y: q.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .55, L: .55, col: q.col }); }
    st.rip.push({ x: q.cx, y: q.cy, t: 0, col: q.col }); if (st.rip.length > 8) st.rip.shift(); }
  const noteOct = q => Math.floor(q.i / 5) - 1 + oct();
  function specOf(q) { const s = cs();
    if (q.kind === 'drum') return { kind: 'h', v: s.d[q.i], pat: DRUMPAT[q.i], gain: q.i === 0 ? 1.5 : .8 };
    if (q.kind === 'note') return { kind: 'n', v: s.v, pat: arpPat(q.i % 5), oct: noteOct(q), gain: .5 };
    if (q.kind === 'chord') return { kind: 'c', v: s.c, deg: Math.min(5, q.i), pat: 'x.......x...x...', gain: .4 };
    if (q.kind === 'roll') return { kind: 'n', v: s.a, pat: arpPat(Math.min(5, q.i)), gain: .45 };
    if (q.kind === 'tri') return q.style === 'roll' ? { kind: 'n', v: s.a, pat: arpPat(Math.min(5, q.i)), oct: q.oct, gain: .45 } : { kind: 'c', v: s.c, deg: Math.min(5, q.i), oct: q.oct, pat: q.style === 'bass' ? 'x..x..x.x..x..x.' : 'x.......x...x...', gain: .4 };
    return null; }
  function play(q, quiet) { const s = cs(); q.fl = 1;
    if (q.kind === 'part') MUS.layer(q.i, DEF);
    else if (q.kind === 'rl' || q.kind === 'rt') { const sp = Object.assign({}, (q.kind === 'rl' ? RIFL : RIFT)[q.i]); if (sp.a) sp.v = s.a; if (sp.c) sp.v = s.c; if (!ok(sp.v)) sp.v = 'lead'; MUS.riff('gr' + q.kind + q.i, DEF, sp); }
    else if (q.kind === 'flare') { MUS.solo('flare', 0, DEF, s.a); st.flash = 1; }
    else if (q.kind === 'crash') { MUS.hit(0, DEF, ok('crash') ? 'crash' : 'open', 0, 'gcr', 1.4); MUS.hit(0, DEF, s.d[0], 0, 'gck', 1.6); st.flash = .6; }
    else if (q.kind === 'chord') MUS.chord(q.i, DEF, s.c, 'gch' + q.i);
    else if (q.kind === 'roll') MUS.chord(q.i, DEF, s.a, 'gro' + q.i, true);
    else if (q.kind === 'tri') { MUS.chord(q.i, DEF, q.style === 'roll' ? s.a : s.c, 'gt' + q.i, q.style === 'roll', q.oct + oct()); if (q.style === 'bass') MUS.hit(4 + [0, 1, 2, 3, 4, 4][q.i], DEF, 'sbass', -2 + oct(), 'gtb', 1.6); }
    else if (q.kind === 'drum') MUS.hit(0, DEF, s.d[q.i], 0, 'gdr' + q.i, q.i === 0 ? 2 : 1.2);
    else if (q.kind === 'note') MUS.hit(4 + (q.i % 5), DEF, s.v, noteOct(q), 'gn' + q.i);
    st.played++; spark(q, quiet ? 5 : 10); buzz(quiet ? 4 : 8); st.dirty = true; }
  const latchId = q => 'glt' + q.kind + q.i + (q.kind === 'tri' ? q.style + q.oct : '');
  function latch(q) { const sp = specOf(q); if (!sp || !ok(sp.v)) return; const on = MUS.riff(latchId(q), DEF, sp); buzz(on ? [10, 40, 10] : 20); spark(q, 16); st.dirty = true; }
  const isOn = q => q.kind === 'part' ? MUS.live() && MUS.layerOn(q.i) : q.kind === 'rl' || q.kind === 'rt' ? MUS.riffOn('gr' + q.kind + q.i) : MUS.riffOn(latchId(q));
  const beatOf = q => q.kind === 'rl' || q.kind === 'rt' ? MUS.riffBeat('gr' + q.kind + q.i) : MUS.riffBeat(latchId(q));
  const slides = q => q.kind === 'note' || q.kind === 'drum' || q.kind === 'chord' || q.kind === 'roll' || q.kind === 'tri';
  /* which part of the mixer a key belongs to */
  const SEC = { part: 'beat', rl: 'riffs', rt: 'riffs', chord: 'chords', roll: 'chords', tri: 'chords', drum: 'drums', note: 'notes', flare: 'notes', crash: 'all' };
  const SECN = { beat: 'Beat', riffs: 'Riffs', chords: 'Chords', drums: 'Drums', notes: 'Notes', all: 'Everything' };
  const vol = k => (MUS.VOL[k] == null ? 5 : MUS.VOL[k]);

  const g = { recentre: true, music: 'always', id: 'grid', n: 'Neon Grid', hue: '#ff3df0', ic: 'ggrid', line: 'Four glowing keyboards that always play in tune.',
    tag: 'Squares, triangles of chords, a honeycomb of notes and a flock of birds. Each keyboard keeps its own beat, riffs, loop and sounds, so your music is still there when you come back.',
    how: { touch: 'Tap the keys, or slide across them to play each one. Hold a key for a second to keep it going. Pick a keyboard at the bottom; hold its button to clear it. The loop button records what you play, and the sliders button has the mix and the sound packs.', motion: 'Play the keys with your fingers. Hold a key still, then tilt the top of the phone towards you to turn that section up, or away to turn it down. Tilt left or right for an octave down or up, and swing the phone for a flare and a crash.' },
    best: { fmt: b => 'Most notes in one jam: ' + b, better: (a, b) => a > b } };
  g.sounds = () => SOUNDS.map(o => o.n);
  g.sound = () => sndI();
  g.setSound = i => setSnd(i);
  g.lay = () => lay();
  g.start = () => { st = { P: [], rip: [], played: 0, flash: 0, oct: 0, drag: null, hold: null, mix: null, dirty: false, saveT: 0 }; lay(); build();
    if (!MUS.M.on) MUS.setOn(true); MUS.restore(saved()[KB[kbI()].id] || null, DEF); if (vol('all') < 1) { MUS.setVol('all', 5); toast('Volume was all the way down, so it is back to normal', 2600); }
    MUS.ui(); bar(); if (G.mode === 'motion') recenter(); };
  g.stop = () => { save(); const el = G.el && G.el.querySelector('#gxkb'); if (el) el.hidden = true; };
  g.down = p => { if (!st) return; const q = cellAt(p); if (!q) return; play(q); st.drag = q; st.hold = slides(q) ? { q, t: performance.now() } : null;
    if (G.mode === 'motion') st.mix = { sec: SEC[q.kind], t: performance.now(), b0: null, v0: vol(SEC[q.kind]), on: false }; };
  g.move = p => { if (!st || !st.drag || (st.mix && st.mix.on)) return; const q = cellAt(p); if (q && q !== st.drag && slides(q) && slides(st.drag)) { st.drag = q; st.hold = null; play(q, true); } };
  g.up = () => { if (st) { st.drag = null; st.hold = null; st.mix = null; } };
  g.flick = () => { if (!st) return; const f = cells.find(q => q.kind === 'flare'), c = cells.find(q => q.kind === 'crash'); if (f) play(f); if (c) play(c); };
  g.step = dt => { if (!st) return; const t = performance.now();
    /* mixing by moving: only after a key has been held still for a moment does tilting mix, and only down to 1, never silent */
    if (st.mix && G.mode === 'motion') { const held = t - st.mix.t; if (held > 350 && st.mix.b0 == null) st.mix.b0 = MO.b;
      if (st.mix.b0 != null) { const d = MO.b - st.mix.b0; if (!st.mix.on && Math.abs(d) > 7) { st.mix.on = true; st.hold = null; buzz(10); }
        if (st.mix.on) { const v = cl(Math.round(st.mix.v0 + (d - Math.sign(d) * 7) / 3.5), 1, 10); if (v !== vol(st.mix.sec)) { MUS.setVol(st.mix.sec, v); buzz(v === 1 || v === 10 ? 30 : 5); st.dirty = true; } } } }
    if (st.hold && t - st.hold.t > 850 && !(st.mix && st.mix.on)) { latch(st.hold.q); st.hold = null; }
    if (G.mode === 'motion') { const tg = MO.g - MO.g0, o = tg > 11 ? 1 : tg < -11 ? -1 : 0; if (o !== st.oct) { st.oct = o; buzz(6); } } else st.oct = 0;
    st.saveT += dt; if (st.saveT > 2 && (st.dirty || MUS.LP.st !== 'empty')) { st.saveT = 0; st.dirty = false; save(); bar(); }   /* the keyboard's music is kept as you go */
    cells.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3); }); st.flash = Math.max(0, st.flash - dt * 1.6);
    st.rip.forEach(r => { r.t += dt; }); st.rip = st.rip.filter(r => r.t < 1.1);
    st.P.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 3; s.vy *= 1 - dt * 3; s.l -= dt; }); st.P = st.P.filter(s => s.l > 0); };

  /* ---- drawing ---- */
  function glyph(c, q, col) { const cx = q.cx, cy = q.cy, s = q.r * .42; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (q.kind === 'part') { if (q.i === 0) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); } else if (q.i === 1) { for (let k = 0; k <= 12; k++) { const x = cx - s * 1.2 + k * s * .2; c.lineTo(x, cy + Math.sin(k * .9) * s * .7); } c.stroke(); }
      else if (q.i === 2) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s, cy + k * s * .6); c.lineTo(cx + s, cy + k * s * .6); }); c.stroke(); } else { c.arc(cx - s * .35, cy + s * .55, s * .4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .55); c.lineTo(cx + s * .05, cy - s); c.lineTo(cx + s * .7, cy - s * .7); c.stroke(); } }
    else if (q.kind === 'flare') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.moveTo(cx + Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55); c.lineTo(cx + Math.cos(a) * s * 1.1, cy + Math.sin(a) * s * 1.1); } c.stroke(); c.beginPath(); c.arc(cx, cy, s * .35, 0, TAU); c.fill(); }
    else if (q.kind === 'crash') { c.ellipse(cx, cy, s * 1.2, s * .35, -.2, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + s); c.stroke(); }
    else if (q.kind === 'rl' || q.kind === 'rt') { c.arc(cx, cy, s * .75, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(cx + s * .75, cy - s * .45); c.lineTo(cx + s * .8, cy + s * .1); c.lineTo(cx + s * .3, cy - s * .05); c.stroke(); }
    else if (q.kind === 'chord' || (q.kind === 'tri' && q.style === 'held')) { [-1, 0, 1].forEach(k => { c.moveTo(cx - s * .8, cy + k * s * .45); c.lineTo(cx + s * .8, cy + k * s * .45); }); c.stroke(); }
    else if (q.kind === 'roll' || (q.kind === 'tri' && q.style === 'roll')) { c.moveTo(cx - s, cy + s * .6); c.lineTo(cx - s * .35, cy + s * .6); c.lineTo(cx - s * .35, cy); c.lineTo(cx + s * .3, cy); c.lineTo(cx + s * .3, cy - s * .6); c.lineTo(cx + s, cy - s * .6); c.stroke(); }
    else if (q.kind === 'tri' && q.style === 'bass') { [-1, 0].forEach(k => { c.moveTo(cx - s * .8, cy + k * s * .45); c.lineTo(cx + s * .8, cy + k * s * .45); }); c.stroke(); c.beginPath(); c.arc(cx, cy + s * .6, s * .28, 0, TAU); c.fill(); }
    else if (q.kind === 'drum') { c.arc(cx, cy, s * (q.i === 0 ? .8 : .5), 0, TAU); q.i === 0 ? c.fill() : c.stroke(); } }
  /* a creature's eye, beak and wing, over its glow */
  function birdMarks(c, q, col) { const s = q.s, x = q.ox, y = q.oy; c.save(); c.globalAlpha = .95;
    c.fillStyle = '#0a0322'; c.beginPath(); c.arc(x + s * 1.2, y + s * .24, s * .05, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * 1.21, y + s * .23, s * .02, 0, TAU); c.fill();   /* eye */
    c.fillStyle = col; c.beginPath(); c.moveTo(x + s * 1.33, y + s * .24); c.lineTo(x + s * 1.43, y + s * .3); c.lineTo(x + s * 1.32, y + s * .35); c.closePath(); c.fill();   /* beak */
    c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * .22, y + s * .18); c.quadraticCurveTo(x + s * .38, y - s * .12, x + s * .45, y - s * .3); c.stroke();   /* wing */
    c.beginPath(); c.moveTo(x + s * .1, y + s * .85); c.lineTo(x + s * .22, y + s * .7); c.moveTo(x + s * .2, y + s * .92); c.lineTo(x + s * .32, y + s * .74); c.stroke(); c.restore(); }   /* tail feathers */
  g.draw = c => { if (!st) return; const W = G.W, H = G.H;
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0322'); bg.addColorStop(.6, '#22084a'); bg.addColorStop(1, '#3a0d5e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .18; c.strokeStyle = '#ff3df0'; c.lineWidth = 1; for (let x = -W; x <= W * 2; x += 34) { c.beginPath(); c.moveTo(W / 2 + (x - W / 2) * .2, H * .2); c.lineTo(x, H); c.stroke(); } c.restore();
    if (st.flash > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = st.flash * .5; const fg = c.createRadialGradient(W / 2, box.y, 0, W / 2, box.y, H * .8); fg.addColorStop(0, '#fff6c0'); fg.addColorStop(1, 'rgba(255,61,240,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H); c.restore(); }
    let beat = 0; if (MUS.live() && typeof B !== 'undefined' && B.on && AC) { const d = 60 / B.bpm, ph = ((AC.currentTime - B.start) / d % 1 + 1) % 1; beat = Math.max(0, 1 - ph * 4); }
    const mixing = st.mix && st.mix.on;
    cells.forEach(q => { const on = isOn(q), bt = on ? beatOf(q) : 0; let rip = 0; st.rip.forEach(r => { const d = Math.hypot(q.cx - r.x, q.cy - r.y), w = r.t * 520; rip = Math.max(rip, Math.max(0, 1 - Math.abs(d - w) / 60) * (1 - r.t / 1.1)); });
      const lv = (vol(SEC[q.kind]) / 5) * (q.kind === 'crash' ? 1 : vol('all') / 5), dim = mixing && st.mix.sec !== 'all' && SEC[q.kind] !== st.mix.sec ? .35 : 1;
      const a = (.05 + .05 * Math.min(2, lv)) * dim + beat * .06 + rip * .25 + (on ? .35 + bt * .3 : 0) + q.fl * .7 + (q.kind === 'note' && oct() ? .06 : 0), lift = 1 + q.fl * .06;
      c.save(); c.translate(q.cx, q.cy); c.scale(lift, lift); c.translate(-q.cx, -q.cy); c.globalCompositeOperation = 'lighter'; if (on || q.fl > .05) { c.shadowColor = q.col; c.shadowBlur = 14 + q.fl * 20; }
      c.fillStyle = q.col; c.globalAlpha = Math.min(.95, a); c.fill(q.path); c.shadowBlur = 0;
      c.globalAlpha = Math.min(1, (.3 + .25 * Math.min(1.6, lv)) * dim + q.fl * .45 + (on ? .3 : 0)); c.strokeStyle = q.fl > .3 ? '#fff' : q.col; c.lineWidth = on ? 2.5 : 1.5; c.stroke(q.path);
      const gc = q.fl > .3 || on ? '#fff' : q.col; c.globalAlpha = .75 + q.fl * .25;
      if (q.bird) { birdMarks(c, q, gc); c.globalAlpha = .6; glyph(c, Object.assign({}, q, { cy: q.cy + q.r * .3, r: q.r * .8 }), gc); }
      else if (q.kind !== 'note') glyph(c, q, gc);
      else if (q.home) { c.globalAlpha = .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(q.cx, q.cy + q.r * .55, 2.5, 0, TAU); c.fill(); }   /* a dot on each home note */
      c.restore(); });
    if (G.mode === 'motion') { const y = H - 70; [-1, 0, 1].forEach(k => { c.fillStyle = k === st.oct ? '#ffe14d' : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(W / 2 + k * 14, y, k === st.oct ? 4 : 3, 0, TAU); c.fill(); }); }
    if (mixing) { const v = vol(st.mix.sec), x = W - 34, y0 = box.y + 30, y1 = box.y + box.h - 30, fy = y1 - (y1 - y0) * v / 10;
      c.save(); c.fillStyle = 'rgba(10,3,34,.72)'; rr(c, x - 16, y0 - 24, 44, y1 - y0 + 52, 22); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; rr(c, x - 4, y0, 8, y1 - y0, 4); c.fill(); const gr = c.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, '#ff3df0'); gr.addColorStop(1, '#3ef3ff'); c.fillStyle = gr; rr(c, x - 4, fy, 8, y1 - fy, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k <= 10; k++) c.fillRect(x + 8, y1 - (y1 - y0) * k / 10 - .5, k === 5 ? 9 : 5, 1);
      c.shadowColor = '#3ef3ff'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, fy, 12, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#0a0322'; c.font = '800 12px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), x, fy + .5);
      c.fillStyle = 'rgba(10,3,34,.8)'; const lbl = SECN[st.mix.sec]; c.font = '800 16px Inter, system-ui, sans-serif'; const tw = c.measureText(lbl).width + 28; rr(c, W / 2 - tw / 2, box.y - 4, tw, 32, 16); c.fill();
      c.fillStyle = '#fff'; c.fillText(lbl, W / 2, box.y + 12); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter'; st.P.forEach(s => { c.globalAlpha = Math.max(0, s.l / s.L); c.fillStyle = s.col; c.beginPath(); c.arc(s.x, s.y, 2.5, 0, TAU); c.fill(); }); c.restore(); };
  g.test = { get st() { return st; }, vol, kb: () => kbI(), openKb, clearKb, saved, missing: () => [...new Set(SOUNDS.flatMap(o => [o.v, o.a, o.c, ...o.d]))].filter(x => !KIT[x]),
    cells: () => cells.map(q => ({ kind: q.kind, i: q.i, x: q.cx, y: q.cy, r: q.r, on: isOn(q), style: q.style, up: q.up, oct: q.oct })) };
  return g;
})();
