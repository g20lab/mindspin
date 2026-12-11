/* ======================= The Jam frame: one keyboard around the edges of any game =======================
   The game keeps the middle of the screen. The keyboard sits round the edges in four zones:
     top     a row of loop circles, with an effect knob in each corner
     left    two narrow columns for the left thumb
     right   two narrow columns for the right thumb
     fans    a fan of keys in each bottom corner (notes outside, chords in the middle, loops inside), a knob in each corner
   A skin is a filling for the zones: Honeycomb, Triangles, Octagons, Slim bars, Pills (swipe) or Pills (brick). Every
   filling works the same way: full keys play notes (gold ones chords); the half keys against the bezel are effects, the
   half keys facing the game are effects and stairs. Effects always look the same (a pink circle with the effect's picture),
   as do stairs (blue steps), chords (three gold lines) and loops (the green loop circle). Keys are see-through outlines
   until played or held.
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
  const mini = (cx, cy, d, i) => { const k = SMALL[i % 4]; return mk(SMS[k], cx - d / 2, cy - d / 2, d, d, k, SMC[k]); };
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
  /* ---------- the fans: big keys under each thumb: an arc of effect knobs, then stairs and chords, a knob in the corner ---------- */
  function fan(kind, side, W, H, s) { const L = [], cx = side ? W : 0, cy = H - 8 * s;
    [[150, 4, 46], [94, 3, 42]].forEach(([R0, n, d0], ring) => { const R = R0 * s, d = d0 * s;
      for (let i = 0; i < n; i++) { const a = (12 + i * 66 / (n - 1)) * Math.PI / 180, px = cx + (side ? -1 : 1) * R * Math.cos(a), py = cy - R * Math.sin(a);
        const role = ring === 0 ? 'fx' : (i + side) % 2 ? 'chord' : 'rise';
        L.push(Object.assign(mk('circ', px - d / 2, py - d / 2, d, d, role, role === 'chord' ? CH : null), { knob: role === 'fx', ring, i })); } });
    return L; }
  /* ---------- the whole frame for a screen ---------- */
  function layout(si, W, H, hudY) { const sk = SKINS[((si % SKINS.length) + SKINS.length) % SKINS.length], s = Math.min(W / 390, H / 844, 1.3), K = [];
    const top = (hudY || 64) + 32, colY = top + 56 * s, colB = H - 186 * s, box = { x: 2 * s, y: colY, w: (sk.side === 'swipe' || sk.side === 'brick' ? 90 : 80) * s, h: Math.max(60, colB - colY) };
    /* the top: five loop circles between two knobs */
    const d = 28 * s, x0 = W / 2 - (5 * d + 4 * 6 * s) / 2; for (let i = 0; i < 5; i++) K.push(Object.assign(mk('circ', x0 + i * (d + 6 * s), top + 8 * s, d, d, 'loop', LP), { zone: 'top', i }));
    const side = FILL[sk.side](box, s);
    [0, 1].forEach(sd => { side.forEach((k, i) => K.push(Object.assign({}, k, { x: sd ? W - k.x - k.w : k.x, s: sd && MIR[k.s] ? MIR[k.s] : k.s, zone: sd ? 'right' : 'left', sd, i }))); fan(sk.fan, sd, W, H, s).forEach(k => K.push(Object.assign(k, { zone: 'fan', sd }))); });
    /* number the notes and chords from the bottom up in each zone, so sliding up a column climbs the scale */
    ['left', 'right', 'fan', 'top'].forEach(z => [0, 1].forEach(sd => { let n = 0, c = 0, m = 0; K.filter(k => k.zone === z && (z === 'top' || k.sd === sd)).sort((a, b) => (b.y + b.h / 2) - (a.y + a.h / 2) || a.x - b.x).forEach(k => {
      if (k.kind === 'note') { k.j = n++; k.col = k.col || NC[k.j % 5]; } else if (k.kind === 'chord') { k.j = c++; k.col = CH; } else { k.j = m++; k.col = k.col || { fx: FXP, rise: ST, loop: LP }[k.kind]; } }); }));
    K.forEach((k, i) => { k.t = 'fr'; k.id = 'fr' + k.zone[0] + (k.sd || 0) + '_' + i; k.pts = shape(k.s, k.x, k.y, k.w, k.h, k.rot); k.small = false; });
    const kn = 44 * s, kb = 38 * s;   /* the four knobs: effects with a beat ring; the skin switch at the bottom, under the game */
    const knobs = [[4 * s, top, kn, 'solo'], [W - 4 * s - kn, top, kn, 'flare'], [2 * s, H - kb - 6 * s, kb, 'swell'], [W - 2 * s - kb, H - kb - 6 * s, kb, 'sparkle']].map(([x, y, z, f], i) => ({ t: 'fr', kind: 'fx', knob: true, fx: { f }, col: FXP, id: 'frk' + i, j: i, x, y, w: z, h: z, pts: shape('circ', x, y, z, z) }));
    const pw = 132 * s, ph = 24 * s, sw = { t: 'fr', kind: 'skin', id: 'frskin', j: 0, col: '#d8d5f5', x: W / 2 - pw / 2, y: H - ph - 4 * s, w: pw, h: ph, still: true, label: sk.n }; sw.pts = shape('pill', sw.x, sw.y, pw, ph);
    return K.concat(knobs, [sw]); }
  return { SKINS, layout, use: new Set(['blaster']) };   /* the games that wear the frame in Jam mode (more as each is tried) */
})();
