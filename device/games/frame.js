/* ======================= The Jam frame: one keyboard around the edges of any game =======================
   The game keeps the middle of the screen. The keyboard sits round the edges in four zones:
     top     two rows of loop circles (melodic loops, stepped harmonies, chords), with an effect knob in each corner
     left    the left thumb's column, from under the top all the way down, loop circles and the skin switch at its foot
     right   the right thumb's, the same, with loop circles at its foot
     (floor  square keys in perspective under each thumb, like Neon Bowling's floor: kept for trying, not used for now)
   A skin is a filling for the zones: Honeycomb, Triangles, Octagons, Slim bars, Pills (swipe) or Pills (brick). Every
   filling works the same way: full keys play notes (gold ones chords); the half keys against the bezel are effects, the
   half keys facing the game are effects and stairs. Effects always look the same (a pink circle with the effect's picture),
   as do stairs (blue steps), chords (three gold lines) and loops (the green loop circle). Keys are see-through outlines
   until played or held.
   This file only lays the keys out; STAGE (stage.js) plays them, holds them and draws them.
   Each zone takes its filling by name, so a skin could later mix them (the left of one, the fans of another). */
const FRAME = (() => {
  const NC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'], CH = '#ffe14d', LP = '#7dff6a', FXP = '#ff3df0', ST = '#3ef3ff';
  const SKINS = [{ id: 'honey', n: 'Honeycomb', side: 'honey', fan: 'hex' }, { id: 'tri', n: 'Triangles', side: 'tri', fan: 'tri' }, { id: 'oct', n: 'Octagons', side: 'oct', fan: 'oct' },
    { id: 'bars', n: 'Slim bars', side: 'bars', fan: 'bar' }, { id: 'swipe', n: 'Pills: swipe', side: 'swipe', fan: 'pill' }, { id: 'brick', n: 'Pills: brick', side: 'brick', fan: 'pill' }];
  /* ---------- shapes, as polygons (so a touch can be tested inside them) ---------- */
  function shape(s, x, y, w, h, rot) { let P;
    if (s === 'hex') P = [[w / 2, 0], [w, h / 4], [w, 3 * h / 4], [w / 2, h], [0, 3 * h / 4], [0, h / 4]];
    else if (s === 'up') P = [[w / 2, 0], [w, h], [0, h]];
    else if (s === 'down') P = [[0, 0], [w, 0], [w / 2, h]];
    else if (s === 'oct') { const a = .29 * w, b = .29 * h; P = [[a, 0], [w - a, 0], [w, b], [w, h - b], [w - a, h], [a, h], [0, h - b], [0, b]]; }
    else if (s === 'dia') P = [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]];
    else if (s === 'hexR') P = [[0, 0], [w, h / 4], [w, 3 * h / 4], [0, h]];   /* half keys: flat against an edge */
    else if (s === 'hexL') P = [[w, 0], [0, h / 4], [0, 3 * h / 4], [w, h]];
    else if (s === 'tdR') P = [[0, 0], [w, 0], [0, h]]; else if (s === 'tdL') P = [[0, 0], [w, 0], [w, h]];
    else if (s === 'tuR') P = [[0, 0], [w, h], [0, h]]; else if (s === 'tuL') P = [[w, 0], [w, h], [0, h]];
    else if (s === 'octR') { const a = .16 * w * 2, b = .29 * h; P = [[0, 0], [w - a, 0], [w, b], [w, h - b], [w - a, h], [0, h]]; }
    else if (s === 'octL') { const a = .16 * w * 2, b = .29 * h; P = [[w, 0], [a, 0], [0, b], [0, h - b], [a, h], [w, h]]; }
    else if (s === 'dR' || s === 'dL') { const r = Math.min(w, h / 2), L2 = s === 'dR'; P = L2 ? [[0, 0], [w - r, 0]] : [[w, 0], [r, 0]];
      for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; P.push(L2 ? [w - r + Math.cos(a) * r, h / 2 + Math.sin(a) * (h / 2)] : [r - Math.cos(a) * r, h / 2 + Math.sin(a) * (h / 2)]); }
      P.push(L2 ? [0, h] : [w, h]); }
    else if (s === 'circ') { P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; P.push([w / 2 + Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2]); } }
    else { const r = s === 'pill' ? Math.min(w, h) / 2 : s === 'sq' ? Math.min(w, h) * .2 : Math.min(w, h) * .22; P = [];   /* a rounded box: bars, pills, small squares */
      [[w - r, r, -Math.PI / 2], [w - r, h - r, 0], [r, h - r, Math.PI / 2], [r, r, Math.PI]].forEach(([cx, cy, a0]) => { for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); }
    const cx = w / 2, cy = h / 2, co = Math.cos(rot || 0), si = Math.sin(rot || 0), k = Math.max(.8, 1 - 3 / Math.max(8, Math.min(w, h)));   /* a small gap between neighbours */
    return P.map(([px, py]) => { const dx = (px - cx) * k, dy = (py - cy) * k; return [x + cx + dx * co - dy * si, y + cy + dx * si + dy * co]; }); }
  /* ---------- the side columns: each filling fills the box (x, y, w, h) for the left thumb; the right is its mirror ---------- */
  const mk = (s, x, y, w, h, kind, col) => ({ s, x, y, w, h, kind, col });
  /* Each column is a complete tiling from the screen edge (the bezel) to the game: a half key against the bezel (effects),
     the skin's full keys in the middle (notes, gold ones chords), and a half key facing the game (effects and stairs, the
     crescendos), so there are no tiny buttons and nothing left empty. */
  const MIR = { hexR: 'hexL', hexL: 'hexR', tdR: 'tdL', tdL: 'tdR', tuR: 'tuL', tuL: 'tuR', octR: 'octL', octL: 'octR', dR: 'dL', dL: 'dR' };
  const out = (s, x, y, w, h, n) => mk(s, x, y, w, h, 'fx');   /* against the bezel: effects */
  const inn = (s, x, y, w, h, n) => mk(s, x, y, w, h, n % 2 ? 'rise' : 'fx');   /* facing the game: effects and stairs, turn about */
  const FILL = {
    honey(b, s) { const L = [], w = b.w / 2, h = w * 1.15; let y = b.y, r = 0;
      while (y + h <= b.y + b.h) { if (r % 2 === 0) L.push(mk('hex', b.x, y, w, h, 'note'), mk('hex', b.x + w, y, w, h, 'note'));
        else L.push(out('hexR', b.x, y, w / 2, h, r), mk('hex', b.x + w / 2, y, w, h, r % 4 === 1 ? 'chord' : 'note'), inn('hexL', b.x + 1.5 * w, y, w / 2, h, (r - 1) / 2));
        r++; y += h * .75; } return L; },
    tri(b, s) { const L = [], w = b.w / 2, h = w * .9; let y = b.y, r = 0;
      while (y + h <= b.y + b.h) { const f = r % 2;   /* rows take turns: down-up-down or up-down-up */
        L.push(out(f ? 'tuR' : 'tdR', b.x, y, w / 2, h, r), mk(f ? 'down' : 'up', b.x, y, w, h, 'note'), mk(f ? 'up' : 'down', b.x + w / 2, y, w, h, r % 3 === 1 ? 'chord' : 'note'),
          mk(f ? 'down' : 'up', b.x + w, y, w, h, 'note'), inn(f ? 'tuL' : 'tdL', b.x + 1.5 * w, y, w / 2, h, r));
        r++; y += h + 2 * s; } return L; },
    oct(b, s) { const L = [], w = b.w / 2, h = w; let y = b.y, r = 0;
      while (y + h <= b.y + b.h) { if (r % 2 === 0) L.push(mk('oct', b.x, y, w, h, 'note'), mk('oct', b.x + w, y, w, h, 'note'));
        else L.push(out('octR', b.x, y, w / 2, h, r), mk('oct', b.x + w / 2, y, w, h, r % 4 === 1 ? 'chord' : 'note'), inn('octL', b.x + 1.5 * w, y, w / 2, h, (r - 1) / 2));
        r++; y += h * .72; } return L; },
    bars(b, s) { const L = [], w = b.w / 2, h = 42 * s; let y = b.y, r = 0;
      while (y + h <= b.y + b.h) { if (r % 2 === 0) L.push(mk('bar', b.x, y, w, h, 'note'), mk('bar', b.x + w, y, w, h, 'note'));
        else L.push(out('bar', b.x, y, w / 2, h, r), mk('bar', b.x + w / 2, y, w, h, r % 4 === 1 ? 'chord' : 'note'), inn('bar', b.x + 1.5 * w, y, w / 2, h, (r - 1) / 2));
        r++; y += h + 3 * s; } return L; },
    swipe(b, s) { const L = [], e = 20 * s, pw = (b.w - 2 * e) / 2, LEN = [44, 58, 72, 44, 58, 30, 72, 44];   /* pills to slide through, D-shaped effect keys at both edges */
      [0, 1].forEach(c2 => { let y = b.y, j = c2 * 3; while (true) { const h = LEN[j % LEN.length] * s; if (y + h > b.y + b.h) break; L.push(mk('pill', b.x + e + c2 * pw, y, pw, h, (j + c2) % 4 === 2 ? 'chord' : 'note')); y += h + 2 * s; j++; } });
      for (let y = b.y, n = 0; y + 46 * s <= b.y + b.h; y += 48 * s, n++) L.push(out('dR', b.x, y, e, 46 * s, n), inn('dL', b.x + b.w - e, y, e, 46 * s, n)); return L; },
    brick(b, s) { const L = [], e = 20 * s, pw = (b.w - 2 * e) / 2, LEN = [40, 56, 40, 72];   /* staggered pills like brickwork, D-shaped effect keys at both edges */
      [0, 1].forEach(c2 => { let y = b.y + (c2 ? 24 * s : 0), j = 0; while (true) { const h = LEN[(j + c2) % 4] * s; if (y + h > b.y + b.h) break; L.push(mk('pill', b.x + e + c2 * pw, y, pw, h, j % 3 === 1 ? 'chord' : 'note')); y += h + 2 * s; j++; } });
      for (let y = b.y + 23 * s, n = 0; y + 46 * s <= b.y + b.h; y += 48 * s, n++) L.push(out('dR', b.x, y, e, 46 * s, n), inn('dL', b.x + b.w - e, y, e, 46 * s, n)); return L; } };
  /* ---------- the floor: under each thumb, square keys in perspective either side of the ship's lane, like Neon Bowling's
     floor (low notes on the left, the tune on the right) ---------- */
  function floor(side, W, H, s) { const L = [], vx = W / 2, vy = H - 430 * s, yb = H - 4 * s, yt = H - 172 * s, X = (xb, y) => vx + (xb - vx) * (y - vy) / (yb - vy);
    const ys = [yt, yt + .27 * (yb - yt), yt + .6 * (yb - yt), yb], xb = side ? [W / 2 + 54 * s, W - 70 * s, W + 36 * s] : [W / 2 - 54 * s, 70 * s, -36 * s];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const g = 2.5 * s, y0 = ys[r] + g, y1 = ys[r + 1] - g, a = xb[c], b = xb[c + 1], sg = side ? 1 : -1;
      const P = [[X(a, y0) + sg * g, y0], [X(b, y0) - sg * g, y0], [X(b, y1) - sg * g, y1], [X(a, y1) + sg * g, y1]].map(([x, y]) => [cl(x, 0, W), y]);
      const xs = P.map(q => q[0]); L.push({ kind: 'note', pts: P, x: Math.min(...xs), y: y0, w: Math.max(...xs) - Math.min(...xs), h: y1 - y0, r, c }); }
    return L; }
  /* ---------- the whole frame for a screen ---------- */
  function layout(si, W, H, hudY, opt) { if (opt && opt.compact) return compact(si, W, H, opt); const sk = SKINS[((si % SKINS.length) + SKINS.length) % SKINS.length], s = Math.min(W / 390, H / 844, 1.3), K = [];
    const top = (hudY || 64) + 32, colY = top + 86 * s, colB = H - 70 * s, box = { x: 2 * s, y: colY, w: (sk.side === 'swipe' || sk.side === 'brick' ? 90 : 80) * s, h: Math.max(60, colB - colY) };
    /* the top: two rows of loop circles between the two knobs, as many as fit */
    const d = 28 * s, gp = 6 * s, room = W - 2 * (50 * s), n = Math.max(5, Math.floor((room + gp) / (d + gp))), x0 = W / 2 - (n * d + (n - 1) * gp) / 2;
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) K.push(Object.assign(mk('circ', x0 + i * (d + gp), top + 2 * s + r * (d + gp), d, d, 'loop', LP), { zone: 'top', i: i + r * n }));
    const side = FILL[sk.side](box, s);
    [0, 1].forEach(sd => { side.forEach((k, i) => K.push(Object.assign({}, k, { x: sd ? W - k.x - k.w : k.x, s: sd && MIR[k.s] ? MIR[k.s] : k.s, zone: sd ? 'right' : 'left', sd, i }))); const cd = 30 * s, cy = colB + 6 * s;   /* the foot of each side: loop circles, and on the left the skin switch under them */
      for (let r = 0; r < (sd ? 2 : 1); r++) [0, 1].forEach(c2 => { const x = box.x + box.w / 2 + (c2 ? 4 * s : -4 * s - cd); K.push(Object.assign(mk('circ', sd ? W - x - cd : x, cy + r * (cd + 4 * s), cd, cd, 'loop', LP), { zone: sd ? 'right' : 'left', sd, i: 900 + r * 2 + c2 })); }); });
    /* number the notes and chords from the bottom up in each zone, so sliding up a column climbs the scale */
    ['left', 'right', 'fan', 'top'].forEach(z => [0, 1].forEach(sd => { let n = 0, c = 0, m = 0; K.filter(k => k.zone === z && (z === 'top' || k.sd === sd)).sort((a, b) => (b.y + b.h / 2) - (a.y + a.h / 2) || a.x - b.x).forEach(k => {
      if (k.kind === 'note') { k.j = n++; k.col = k.col || NC[k.j % 5]; } else if (k.kind === 'chord') { k.j = c++; k.col = CH; } else { k.j = m++; k.col = k.col || { fx: FXP, rise: ST, loop: LP }[k.kind]; } }); }));
    K.forEach((k, i) => { k.t = 'fr'; k.id = 'fr' + k.zone[0] + (k.sd || 0) + '_' + i; if (!k.pts) k.pts = shape(k.s, k.x, k.y, k.w, k.h, k.rot); k.small = false; });
    const kn = 44 * s;   /* the two knobs: effects with a beat ring; the skin switch at the bottom, under the game */
    const knobs = [[4 * s, top + 6 * s, kn, 'solo'], [W - 4 * s - kn, top + 6 * s, kn, 'flare']].map(([x, y, z, f], i) => ({ t: 'fr', kind: 'fx', knob: true, fx: { f }, col: FXP, id: 'frk' + i, j: i, x, y, w: z, h: z, pts: shape('circ', x, y, z, z) }));
    const pw = box.w, ph = 24 * s, sw = { t: 'fr', kind: 'skin', id: 'frskin', j: 0, col: '#d8d5f5', x: box.x, y: H - ph - 4 * s, w: pw, h: ph, still: true, label: sk.n }; sw.pts = shape('pill', sw.x, sw.y, pw, ph);
    return K.concat(knobs, [sw]); }
  /* ---------- the compact frame (Pinball, founder 15 Dec): nothing across the top, so the game gets the full height. Each side column
     runs from under the top bar to the bottom: two band-part buttons at its head (left drums and bass, right chords and melody),
     the skin's keys, then at its foot two loop circles and an effect knob (and on the left, the skin switch) ---------- */
  function compact(si, W, H, opt) { const sk = SKINS[((si % SKINS.length) + SKINS.length) % SKINS.length], s = Math.min(W / 390, H / 844, 1.3), K = [];
    const bw = (sk.side === 'swipe' || sk.side === 'brick' ? 90 : 80) * s, top = (opt.top || 52) * s, pd = 34 * s, cd = 30 * s, kn = 40 * s, ph = 24 * s;
    const lg = 4 * s, L2 = 2 * cd + lg, foot = L2 + 6 * s + kn + 6 * s + ph + 6 * s, colY = top + pd + 6 * s + L2 + 8 * s, colB = H - foot - 4 * s, box = { x: 2 * s, y: colY, w: bw, h: Math.max(60, colB - colY) };
    const side = FILL[sk.side](box, s);
    [0, 1].forEach(sd => { const X = x => (sd ? W - x : x);
      side.forEach((k, i) => K.push(Object.assign({}, k, { x: sd ? W - k.x - k.w : k.x, s: sd && MIR[k.s] ? MIR[k.s] : k.s, zone: sd ? 'right' : 'left', sd, i })));
      [0, 1].forEach(c2 => { const x = box.x + box.w / 2 + (c2 ? 3 * s : -3 * s - pd), li = sd * 2 + c2; K.push(Object.assign(mk('circ', sd ? W - x - pd : x, top, pd, pd, 'part', ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'][li]), { zone: sd ? 'right' : 'left', sd, i: li, part: true })); });
      /* eight loop circles a side: two stacks of two under the band parts, two stacks of two at the foot (founder 15 Dec) */
      const loopsAt = (y0, n0) => [0, 1].forEach(r => [0, 1].forEach(c2 => { const x = box.x + box.w / 2 + (c2 ? 4 * s : -4 * s - cd); K.push(Object.assign(mk('circ', sd ? W - x - cd : x, y0 + r * (cd + lg), cd, cd, 'loop', LP), { zone: sd ? 'right' : 'left', sd, i: 900 + n0 + r * 2 + c2, li: sd * 8 + n0 + r * 2 + c2 })); }));
      loopsAt(top + pd + 6 * s, 0); loopsAt(colB + 6 * s, 4); });
    ['left', 'right'].forEach(z => [0, 1].forEach(sd => { let n = 0, c = 0, m = 0; K.filter(k => k.zone === z && k.sd === sd && !k.part).sort((a, b) => (b.y + b.h / 2) - (a.y + a.h / 2) || a.x - b.x).forEach(k => {
      if (k.kind === 'note') { k.j = n++; k.col = k.col || NC[k.j % 5]; } else if (k.kind === 'chord') { k.j = c++; k.col = CH; } else { k.j = m++; k.col = k.col || { fx: FXP, rise: ST, loop: LP }[k.kind]; } }); }));
    K.forEach((k, i) => { k.t = 'fr'; k.id = 'fr' + k.zone[0] + (k.sd || 0) + '_' + (k.part ? 'p' + k.i : i); if (!k.pts) k.pts = shape(k.s, k.x, k.y, k.w, k.h, k.rot); k.small = false; if (k.part) k.j = k.i; });
    const ky = colB + 6 * s + L2 + 6 * s, knobs = [[box.x + (box.w - kn) / 2, ky, 'solo'], [W - box.x - box.w + (box.w - kn) / 2, ky, 'flare']].map(([x, y, f], i) => ({ t: 'fr', kind: 'fx', knob: true, fx: { f }, col: FXP, id: 'frk' + i, j: i, x, y, w: kn, h: kn, zone: i ? 'right' : 'left', pts: shape('circ', x, y, kn, kn) }));
    const sw = { t: 'fr', kind: 'skin', id: 'frskin', j: 0, col: '#d8d5f5', x: box.x, y: H - ph - 4 * s, w: bw, h: ph, still: true, label: sk.n }; sw.pts = shape('pill', sw.x, sw.y, bw, ph);
    return K.concat(knobs, [sw]); }
  return { SKINS, layout };
})();
