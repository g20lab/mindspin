/* ======================= The Jam frame: one keyboard around the edges of any game =======================
   The game keeps the middle of the screen. The keyboard sits round the edges in four zones:
     top     a row of loop circles, with an effect knob in each corner
     left    two narrow columns for the left thumb
     right   two narrow columns for the right thumb
     fans    a fan of keys in each bottom corner (notes outside, chords in the middle, loops inside), a knob in each corner
   A skin is a filling for the zones: Honeycomb, Triangles, Octagons, Slim bars, Pills (swipe) or Pills (brick). Every
   filling works the same way: big keys play notes (gold ones chords), the small buttons in the gaps are loops (green),
   effects (pink), stairs (blue) and harmonies (gold diamonds). Keys are see-through outlines until played or held.
   This file only lays the keys out; STAGE (stage.js) plays them, holds them and draws them.
   Each zone takes its filling by name, so a skin could later mix them (the left of one, the fans of another). */
const FRAME = (() => {
  const NC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'], CH = '#ffe14d', LP = '#7dff6a', FXP = '#ff3df0', ST = '#3ef3ff';
  const SMALL = ['loop', 'fx', 'rise', 'harm'], SMC = { loop: LP, fx: FXP, rise: ST, harm: CH }, SMS = { loop: 'circ', fx: 'circ', rise: 'sq', harm: 'dia' };
  const SKINS = [{ id: 'honey', n: 'Honeycomb', side: 'honey', fan: 'hex' }, { id: 'tri', n: 'Triangles', side: 'tri', fan: 'tri' }, { id: 'oct', n: 'Octagons', side: 'oct', fan: 'oct' },
    { id: 'bars', n: 'Slim bars', side: 'bars', fan: 'bar' }, { id: 'swipe', n: 'Pills: swipe', side: 'swipe', fan: 'pill' }, { id: 'brick', n: 'Pills: brick', side: 'brick', fan: 'pill' }];
  /* ---------- shapes, as polygons (so a touch can be tested inside them) ---------- */
  function shape(s, x, y, w, h, rot) { let P;
    if (s === 'hex') P = [[w / 2, 0], [w, h / 4], [w, 3 * h / 4], [w / 2, h], [0, 3 * h / 4], [0, h / 4]];
    else if (s === 'up') P = [[w / 2, 0], [w, h], [0, h]];
    else if (s === 'down') P = [[0, 0], [w, 0], [w / 2, h]];
    else if (s === 'oct') { const a = .29 * w, b = .29 * h; P = [[a, 0], [w - a, 0], [w, b], [w, h - b], [w - a, h], [a, h], [0, h - b], [0, b]]; }
    else if (s === 'dia') P = [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]];
    else if (s === 'circ') { P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; P.push([w / 2 + Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2]); } }
    else { const r = s === 'pill' ? Math.min(w, h) / 2 : s === 'sq' ? Math.min(w, h) * .2 : Math.min(w, h) * .22; P = [];   /* a rounded box: bars, pills, small squares */
      [[w - r, r, -Math.PI / 2], [w - r, h - r, 0], [r, h - r, Math.PI / 2], [r, r, Math.PI]].forEach(([cx, cy, a0]) => { for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); }
    const cx = w / 2, cy = h / 2, co = Math.cos(rot || 0), si = Math.sin(rot || 0);
    return P.map(([px, py]) => { const dx = px - cx, dy = py - cy; return [x + cx + dx * co - dy * si, y + cy + dx * si + dy * co]; }); }
  /* ---------- the side columns: each filling fills the box (x, y, w, h) for the left thumb; the right is its mirror ---------- */
  const mk = (s, x, y, w, h, kind, col) => ({ s, x, y, w, h, kind, col });
  const mini = (cx, cy, d, i) => { const k = SMALL[i % 4]; return mk(SMS[k], cx - d / 2, cy - d / 2, d, d, k, SMC[k]); };
  const FILL = {
    honey(b, s) { const L = [], w = 26 * s, h = 30 * s; let y = b.y, r = 0;   /* hexagons; small buttons in the gaps at the row ends */
      while (y + h <= b.y + b.h) { if (r % 2 === 0) L.push(mk('hex', b.x, y, w, h, 'note'), mk('hex', b.x + 30 * s, y, w, h, 'note'));
        else L.push(mini(b.x + 5 * s, y + h / 2, 11 * s, r), mk('hex', b.x + 15 * s, y, w, h, r % 4 === 1 ? 'chord' : 'note'), mini(b.x + 51 * s, y + h / 2, 11 * s, r + 1));
        r++; y += 24 * s; } return L; },
    tri(b, s) { const L = [], w = 30 * s, h = 26 * s; let y = b.y, r = 0;   /* three interlocking triangles a row; every third row is small buttons */
      while (y + h <= b.y + b.h) { if (r % 3 === 2) { for (let i = 0; i < 4; i++) L.push(mini(b.x + 6 * s + i * 15 * s, y + 8 * s, 10 * s, i + r)); y += 18 * s; }
        else { L.push(mk('up', b.x - 2 * s, y, w, h, 'note'), mk('down', b.x + 14 * s, y, w, h, r % 3 === 1 ? 'chord' : 'note'), mk('up', b.x + 30 * s, y, w, h, 'note')); y += 29 * s; } r++; } return L; },
    oct(b, s) { const L = [], d = 28 * s; let y = b.y, r = 0;   /* octagons; a small button in each diamond-shaped gap */
      while (y + d <= b.y + b.h) { L.push(mk('oct', b.x, y, d, d, 'note'), mk('oct', b.x + 30 * s, y, d, d, r % 3 === 2 ? 'chord' : 'note'));
        if (y + 2 * d + 3 * s <= b.y + b.h) L.push(mini(b.x + 29 * s, y + 30 * s, 12 * s, r)); r++; y += 31 * s; } return L; },
    bars(b, s) { const L = [], w = 27 * s, h = 36 * s; let y = b.y, r = 0;   /* slim bars, each with a small button inside; gold cross-bars play chords */
      while (y + h <= b.y + b.h) { if (r % 4 === 3) { L.push(mk('bar', b.x, y, 58 * s, 14 * s, 'chord')); y += 18 * s; }
        else { [0, 1].forEach(c2 => { const x = b.x + c2 * 31 * s; L.push(mk('bar', x, y, w, h - 12 * s, 'note')); L.push(mini(x + w / 2, y + h - 6 * s, 10 * s, r + c2)); }); y += 40 * s; } r++; } return L; },
    swipe(b, s) { const L = [], LEN = [30, 44, 58, 72, 44, 30, 58, 72, 30, 44];   /* pills of different lengths: tap them, or slide through */
      [0, 1].forEach(c2 => { let y = b.y, j = c2 * 3; while (true) { const h = LEN[j % LEN.length] * s; if (y + h > b.y + b.h) break; L.push(mk('pill', b.x + c2 * 31 * s, y, 27 * s, h, (j + c2) % 4 === 2 ? 'chord' : 'note')); y += h + 4 * s; j++; } }); return L; },
    brick(b, s) { const L = [], LEN = [40, 56, 40, 72];   /* staggered pills like brickwork; a small button in each gap */
      [0, 1].forEach(c2 => { let y = b.y + (c2 ? 22 * s : 0), j = 0; while (true) { const h = LEN[(j + c2) % 4] * s; if (y + h > b.y + b.h) break; const x = b.x + c2 * 31 * s;
        L.push(mk('pill', x, y, 27 * s, h, j % 3 === 1 ? 'chord' : 'note')); y += h + 2 * s; if (y + 14 * s <= b.y + b.h) { L.push(mini(x + 13.5 * s, y + 7 * s, 11 * s, j + c2)); y += 16 * s; } j++; } }); return L; } };
  /* ---------- the fans: three arcs round each bottom corner, small buttons between the keys ---------- */
  function fan(kind, side, W, H, s) { const L = [], cx = side ? W : 0, cy = H - 8 * s;
    [[160, 7, 'note', 30], [114, 6, 'chord', 28], [68, 3, 'loop', 26]].forEach(([R0, n, role, d0], ring) => { const R = R0 * s, d = d0 * s;
      for (let i = 0; i < n; i++) { const a = (10 + i * 70 / (n - 1)) * Math.PI / 180, px = cx + (side ? -1 : 1) * R * Math.cos(a), py = cy - R * Math.sin(a);
        let sh = ring === 2 ? 'circ' : kind, w = d, h = d; if (sh === 'pill' || sh === 'bar') { w = d * .7; h = d * 1.5; } if (sh === 'tri') sh = i % 2 ? 'down' : 'up';
        const rot = ['pill', 'bar', 'hex', 'oct'].includes(sh) ? (side ? -1 : 1) * (Math.PI / 2 - a) : 0;
        L.push(Object.assign(mk(sh, px - w / 2, py - h / 2, w, h, role, role === 'chord' ? CH : role === 'loop' ? LP : null), { rot, ring, i }));
        if (ring < 2 && i < n - 1) { const a2 = (10 + (i + .5) * 70 / (n - 1)) * Math.PI / 180, Rg = R - 23 * s; L.push(mini(cx + (side ? -1 : 1) * Rg * Math.cos(a2), cy - Rg * Math.sin(a2), 9 * s, i + ring)); } } });
    return L; }
  /* ---------- the whole frame for a screen ---------- */
  function layout(si, W, H, hudY) { const sk = SKINS[((si % SKINS.length) + SKINS.length) % SKINS.length], s = Math.min(W / 390, H / 844, 1.3), K = [];
    const top = (hudY || 64) + 32, colY = top + 56 * s, colB = H - 196 * s, box = { x: 4 * s, y: colY, w: 62 * s, h: Math.max(60, colB - colY) };
    /* the top: five loop circles between two knobs */
    const d = 28 * s, x0 = W / 2 - (5 * d + 4 * 6 * s) / 2; for (let i = 0; i < 5; i++) K.push(Object.assign(mk('circ', x0 + i * (d + 6 * s), top + 8 * s, d, d, 'loop', LP), { zone: 'top', i }));
    const side = FILL[sk.side](box, s);
    [0, 1].forEach(sd => { side.forEach((k, i) => K.push(Object.assign({}, k, { x: sd ? W - k.x - k.w : k.x, zone: sd ? 'right' : 'left', sd, i }))); fan(sk.fan, sd, W, H, s).forEach(k => K.push(Object.assign(k, { zone: 'fan', sd }))); });
    /* number the notes and chords from the bottom up in each zone, so sliding up a column climbs the scale */
    ['left', 'right', 'fan', 'top'].forEach(z => [0, 1].forEach(sd => { let n = 0, c = 0, m = 0; K.filter(k => k.zone === z && (z === 'top' || k.sd === sd)).sort((a, b) => (b.y + b.h / 2) - (a.y + a.h / 2) || a.x - b.x).forEach(k => {
      if (k.kind === 'note') { k.j = n++; k.col = k.col || NC[k.j % 5]; } else if (k.kind === 'chord') { k.j = c++; k.col = CH; } else k.j = m++; }); }));
    K.forEach((k, i) => { k.t = 'fr'; k.id = 'fr' + k.zone[0] + (k.sd || 0) + '_' + i; k.pts = shape(k.s, k.x, k.y, k.w, k.h, k.rot); k.small = k.w < 14 * s; });
    const kn = 44 * s, kb = 38 * s;   /* the four knobs: effects with a beat ring; the skin switch at the bottom, under the game */
    const knobs = [[4 * s, top, kn, 'solo'], [W - 4 * s - kn, top, kn, 'flare'], [2 * s, H - kb - 6 * s, kb, 'swell'], [W - 2 * s - kb, H - kb - 6 * s, kb, 'sparkle']].map(([x, y, z, f], i) => ({ t: 'fr', kind: 'fx', knob: true, fx: { f }, col: FXP, id: 'frk' + i, j: i, x, y, w: z, h: z, pts: shape('circ', x, y, z, z) }));
    const pw = 132 * s, ph = 24 * s, sw = { t: 'fr', kind: 'skin', id: 'frskin', j: 0, col: '#d8d5f5', x: W / 2 - pw / 2, y: H - ph - 4 * s, w: pw, h: ph, still: true, label: sk.n }; sw.pts = shape('pill', sw.x, sw.y, pw, ph);
    return K.concat(knobs, [sw]); }
  return { SKINS, layout, use: new Set(['blaster']) };   /* the games that wear the frame in Jam mode (more as each is tried) */
})();
