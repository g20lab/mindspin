/* ======================= Car Racing ======================= */
const race = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'race', n: 'Car Racing', hue: '#ff4d4d', ic: 'gcar', line: 'Hold the phone like a wheel. Race the pack, or weave through highway traffic.',
    modes: [{ n: 'Grand Prix', tag: 'Three laps against five fast rivals. Take the corners clean, overtake without touching, and finish first.',
        how: { touch: 'Press on the left or right of the screen to steer. You accelerate on your own; let go on the straights.', motion: 'Hold the phone like a steering wheel and tilt it to steer. Tip it back towards you to brake for a tight corner.' },
        best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][b], better: (a, b) => a < b } },
      { n: 'Highway', tag: 'Ninety seconds of open road and traffic. Every car you pass is a point; hitting one costs you speed.',
        how: { touch: 'Press on the left or right of the screen to steer between lanes.', motion: 'Tilt the phone like a steering wheel to change lanes. Tip it back to brake.' },
        best: { fmt: b => 'Best: ' + b + ' cars passed', better: (a, b) => a > b } },
      { n: 'Cruise', tag: 'Just you and the open road: no traffic, no laps, no clock. Go slow, go fast, see how far you go. Tap Finish when you are done.',
        how: { touch: 'Press on the left or right of the screen to steer. The car cruises on its own.', motion: 'Tilt the phone like a steering wheel. Tip it forward to speed up, back to slow down; the car keeps the speed you set.' },
        best: { fmt: b => 'Furthest: ' + (b / 1000).toFixed(1) + ' km', better: (a, b) => a > b } },
      { n: 'Joyride', tag: 'The road is the music: every lane is a note, so where you steer is what you play. Follow the bright path to score; streaks and speed multiply it. Drive as long as you like.',
        how: { touch: 'Steer with a press on the road; the car plays the notes under its wheels. Tap the dashboard and the side pads to add loops, drums, chords and solos.', motion: 'Tilt to steer: the car plays the notes under its wheels. Tip forward to speed up, back to slow down. Tap the dashboard and side pads to add to the music.' },
        best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Joyride Sprint', tag: 'Joyride against the clock: two minutes to score as much as you can on the bright path.',
        how: { touch: 'Steer onto the bright path of tiles: each one scores, streaks multiply, speed adds more. Two minutes.', motion: 'Tilt to steer onto the bright path; tip forward to go faster for more points. Two minutes.' },
        best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Bumper Karts', tag: 'Three laps in go-karts against five rivals. Rub, bump and barge your way past: knocks only nudge you sideways and hardly slow you down.',
        how: { touch: 'Press on the left or right of the screen to steer. Bump the karts out of your way.', motion: 'Tilt the phone like a steering wheel; tip it forward to push ahead up the track. Bump the karts out of your way.' },
        best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][b], better: (a, b) => a < b } },
      { n: 'Melody Roll', tag: 'A steel ball rolling down a winding road of notes. Wherever it rolls is what you play; follow the bright path to score, or just roll and listen.',
        how: { touch: 'Press where you want the ball to roll; it plays the notes under it. Tap the side pads to add loops, chords and solos.', motion: 'Tilt to roll the ball across the road; tip forward to roll faster, back to slow down. It plays the notes under it.' },
        best: { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b } },
      { n: 'Luge', tag: 'An ice run, all downhill. Gravity does the speed; you steer through the banked bends. Touch the walls and you lose time.',
        how: { touch: 'Press on the left or right of the screen to steer the sled.', motion: 'Tilt the phone to steer the sled through the bends. Keep off the walls.' },
        best: { fmt: b => 'Best: ' + (b / 100).toFixed(2) + ' s', better: (a, b) => a < b } }] };
  const D = () => [{ top: 11000, ai: .9, traffic: 18 }, { top: 12000, ai: .97, traffic: 26 }, { top: 13000, ai: 1.02, traffic: 34 }][G.diff];   /* the Grand Prix rivals drive fast */
  const COLS = ['#3a8dff', '#ffd23a', '#36c26b', '#b45cff', '#ff8a2a', '#e8e8e8'];
  const TH = { sky: ['#4a9fe8', '#cfe9ff'], hills: '#5f8f4e', grass: ['#4f9a3c', '#458a34'], road: ['#5c5f66', '#56595f'], rumble: ['#e8e8e8', '#d23b3b'], lane: '#f0f0f0', lanes: [-.33, .33] };
  const TH5 = { sky: ['#8fb8e8', '#eef6ff'], hills: '#dfe9f5', grass: ['#f4f8fc', '#e6eef7'], road: ['#bfe3f7', '#b0daf2'], rumble: ['#ffffff', '#3a7bd5'], lane: 'rgba(255,255,255,.6)', lanes: [0] };   /* Luge: ice and snow */
  const TH2 = { sky: ['#1a1440', '#ff7e5f'], hills: '#2e2a4f', grass: ['#2d3a2a', '#283526'], road: ['#3c3e46', '#383a41'], rumble: ['#ddd', '#555'], lane: '#ffd23a', lanes: [-.5, 0, .5] };
  const TH3 = Object.assign({}, TH2, { hz: .45 });   /* Jam: the horizon raised high, so the ground (and the keyboard on it) fills the screen */
  /* ---------- Joyride: the road is the keyboard, the sides stand still ----------
     The road is wider and made of note tiles instead of asphalt: eight lanes across it, lower notes on the left, higher on the
     right, flowing toward you. The car plays the tile under its wheels on each new row, in time with the beat, so steering is
     choosing the tune; each row lifts the note a step in a little figure, so driving straight plays a phrase. The road is
     straight and the camera holds still, so the keyboard beside the road (the same keys as Jam's: notes, chords, loops,
     solos, drum parts, steps) does not move at all: play it with your fingers while the car plays the road. */
  const TH4 = { sky: ['#1a1440', '#ff7e5f'], hills: '#2e2a4f', grass: ['#150f22', '#130d1f'], road: ['#0f0c16', '#0d0a13'], rumble: ['#3a3050', '#3a3050'], hz: .45 };
  const JX0 = -1, JW = .25, JN = 8, JCOL = ['#ff5d73', '#ffb86b', '#ffe14d', '#7dff6a', '#3ef3ff', '#5fd0ff', '#8c6bff', '#ff3df0'];
  /* the road is painted with a tune: a bright path of tiles snakes along it (a wave, a zigzag, steps, a swirl, changing as you
     go), and the path's tiles play the tune's notes; the tiles either side play the notes around it, so wherever you drive
     you play a melody, and following the bright path plays the tune itself */
  const TUNES = [[0, 2, 4, 2, 0, 2, 4, 7, 4, 2, 4, 7, 9, 7, 4, 2], [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2, 0], [7, 4, 2, 4, 7, 9, 7, 4, 5, 4, 2, 0, 2, 4, 2, 0], [0, 4, 7, 9, 7, 4, 2, 4, 5, 7, 5, 4, 2, 0, 2, 0]];
  const NOTEJ = ['#ff3df0', '#ff6fb5', '#ffe14d', '#7dff6a', '#3ef3ff'];
  const pathLane = gi => { const sec = Math.floor(gi / 32) % 4, k = gi % 32;
    return sec === 0 ? Math.round(3.5 + 3 * Math.sin(k * .4)) : sec === 1 ? Math.abs((k % 14) - 7) : sec === 2 ? Math.floor(k / 4) % 8 : Math.round(3.5 + 3 * Math.sin(k * .3) * Math.cos(k * .11)); };
  /* the path comes in pieces with breaks between them (3, 4, 5, 6 tiles long, then 2, 3, 5, 8...), so there is time to get ready for the next one */
  const PSEG = [[3, 2], [4, 2], [5, 3], [6, 2], [2, 3], [3, 2], [5, 2], [8, 3]], PCYC = PSEG.reduce((a, [l, g]) => a + l + g, 0);
  const pathAt = gi => { let k = gi % PCYC; for (const [l, g] of PSEG) { if (k < l) return { on: true, last: k === l - 1 }; k -= l; if (k < g) return { on: false }; k -= g; } return { on: false }; };
  /* the other tiles, for your fingers: each one a little surprise (a loop, a harmony, a run, a sparkle...) */
  const TFX = ['bassl', 'sparkle', 'comp', 'spare', 'arp', 'swell', 'pad', 'flare', 'bellm', 'rise', 'melo', 'solo', 'congas', 'strike', 'shaker', 'claps', 'tamb', 'bongo', 'cow'];
  const tileFx = (col, gi) => TFX[(col * 7 + gi * 3) % TFX.length];
  const tileNote = (col, gi) => { const tune = TUNES[Math.floor(gi / 32) % TUNES.length]; return tune[gi % tune.length] + (col - pathLane(gi)); };
  function joyTiles() { st.band = []; const K = [], N = RD.segs.length, i0 = Math.floor(st.pos / RD.L), W = G.W, H = G.H;
    for (let n = 1; n < 70; n++) { const a = RD.segs[(i0 + n) % N]; if (a.i % 3) continue; const b = RD.segs[(i0 + n + 3) % N], pa = a.p, pb = b.p;
      if (!pa || !pb || pa.n !== n || pb.n !== n + 3 || pb.hid) continue; const ya = Math.min(pa.Y1, pa.clip), yb = pb.Y1; if (ya - yb < 2 || yb > H + 40) continue; const gi = a.i / 3;
      for (let col = 0; col < JN; col++) { const o0 = JX0 + col * JW + .03, o1 = o0 + JW - .06, A = [pa.X1 + pa.W1 * o0, ya], B = [pa.X1 + pa.W1 * o1, ya], C = [pb.X1 + pb.W1 * o1, yb], Dd = [pb.X1 + pb.W1 * o0, yb];
        if (Math.max(B[0], C[0]) < 0 || Math.min(A[0], Dd[0]) > W) continue; const nt = tileNote(col, gi), on = col === pathLane(gi) && pathAt(gi).on; K.push({ id: 'jt' + col + '_' + gi, col: NOTEJ[((nt % 5) + 5) % 5], on, t: 'floor', kind: on ? 'hi' : 'fx', j: ((nt % 10) + 10) % 10, fx: on ? undefined : { f: tileFx(col, gi) }, pts: [mid(A, Dd, .08), mid(B, C, .08), mid(C, B, .08), mid(Dd, A, .08)], z: n }); }
      st.band.push({ y: ya, l: pa.X1 - pa.W1 * 1.06, r: pa.X1 + pa.W1 * 1.06 }); }
    return K.sort((p, q) => q.z - p.z); }
  function joyDraw(c) { const plain = new Map(), lit = []; for (const k of st.tiles) { if (MUS.flash(k.id) > .05) { lit.push(k); continue; } let P = plain.get(k.col); if (!P) plain.set(k.col, P = new Path2D()); k.pts.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); }
    c.save(); plain.forEach((P, col) => { c.globalAlpha = .18; c.fillStyle = col; c.fill(P); c.globalAlpha = .6; c.strokeStyle = col; c.lineWidth = 1.2; c.stroke(P); });
    st.tiles.forEach(k => { if (!k.on || MUS.flash(k.id) > .05) return; c.beginPath(); k.pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.globalAlpha = .62; c.fillStyle = k.col; c.fill(); c.globalAlpha = .9; c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.stroke(); });   /* the bright path: the tune painted on the road */
    lit.forEach(k => { const f = MUS.flash(k.id); c.beginPath(); k.pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.globalAlpha = .4 + f * .5; c.shadowColor = k.col; c.shadowBlur = 18 * f; c.fillStyle = k.col; c.fill(); c.shadowBlur = 0; c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }); c.restore(); }
  function joyPlay() { const col = Math.max(0, Math.min(JN - 1, Math.floor((st.px - JX0) / JW))), gi = Math.floor(RD.seg(st.pos + RD.L * 3).i / 3), id = 'jt' + col + '_' + gi; if (id === st.lastT) return; st.lastT = id; st.notes++;
    const Gv = store.get('mus_groove', 'funk'), pk = grid.packs()[Math.max(0, Math.min(grid.packs().length - 1, store.get('jsnd', 0) | 0))], v = KIT[pk.v] ? pk.v : 'lead', n = tileNote(col, gi) + 10, pa = pathAt(gi), hitP = pa.on && col === pathLane(gi);
    if (hitP) { MUS.hit(4 + n % 5, Gv, v, Math.floor(n / 5) - 2, id, 1.3, true); MUS.hit(4 + n % 5, Gv, KIT.bell ? 'bell' : v, Math.floor(n / 5) - 1, id, .45, true); MUS.M.flash[id] = 1;   /* the path sings: its note, with a bell an octave up */
      if (pa.last) MUS.rise(n % 5, 1, KIT.bell ? 'bell' : v, [0, 2, 4, 7], Gv, id); }   /* the end of a piece: a little flourish */
    /* the score: the bright path scores 10, a tile beside it 2; staying on the path builds a streak (every 16 in a row adds to the multiplier, up to ×3); in the breaks there is nothing to miss; speed adds more */
    if (!pa.on) return; const off2 = Math.abs(col - pathLane(gi)), sx = .5 + st.sp / D().top, mult = Math.min(3, 1 + Math.floor(st.streak / 16));
    if (!off2) { st.streak++; st.bestStreak = Math.max(st.bestStreak, st.streak); st.jsc += Math.round(10 * mult * sx); if (st.streak % 16 === 0 && st.streak <= 32) { st.ban = mkBanner('×' + (1 + st.streak / 16), '#ffe14d', { z: 40, d: .8 }); buzz([10, 30, 10]); } }
    else { if (off2 === 1) st.jsc += Math.round(2 * sx); st.streak = 0; } }
  /* the still keyboard beside the Joyride road: worked out once from the straight road's perspective, then left in place */
  let SK = null, SKW = 0;
  function sideKeys() { const W = G.W, H = G.H, HZ = H * TH4.hz, k2 = RD.camH * H / 2, sAt = y => (y - HZ) / k2, K = [], ys = [];
    for (let y = H + 30, step = (H - HZ) * .13; y > HZ + 10 && ys.length < 36; y -= step, step = Math.max(5, step * .86)) ys.push(y);   /* rows shrinking into the distance */
    for (let r = 0; r + 1 < ys.length; r++) { const ya = ys[r], yb = ys[r + 1], sa = sAt(ya), sb = sAt(yb), ha = sa * RD.rw * W / 2, hb = sb * RD.rw * W / 2;
      [-1, 1].forEach((sd, side) => { for (let l = 0; l < 12; l++) { const o0 = 1.1 + l * .57, o1 = o0 + .5, A = [W / 2 + sd * ha * o0, ya], B = [W / 2 + sd * ha * o1, ya], C = [W / 2 + sd * hb * o1, yb], Dd = [W / 2 + sd * hb * o0, yb];
        if (Math.min(A[0] * sd, Dd[0] * sd) > (sd > 0 ? W : 0) + 4 && sd > 0) break; if (sd < 0 && Math.max(A[0], Dd[0]) < -4) break; if (Math.abs(B[0] - A[0]) < 5) continue;
        const q = [mid(A, Dd, .07), mid(B, C, .07), mid(C, B, .07), mid(Dd, A, .07)];
        K.push(Object.assign(laneKey(side, l, r), { id: 'sk' + side + l + '_' + r, pts: hexQ(...q), glow: true, still: true, z: 100 - r })); } }); }
    return K.sort((p, q) => q.z - p.z); }
  const onRoad = k => { const ys = k.pts.map(q => q[1]), cy = (Math.min(...ys) + Math.max(...ys)) / 2, xs = k.pts.map(q => q[0]); let b = null, bd = 1e9; for (const e of st.band) { const d = Math.abs(e.y - cy); if (d < bd) { bd = d; b = e; } }
    return !!b && bd < 40 && Math.max(...xs) > b.l && Math.min(...xs) < b.r; };
  /* each still key slides sideways with the road at its own distance, so the keyboard stays parallel to the road through every bend (it never scrolls toward you; only the road does) */
  const roadMid = y => { const B2 = st.band.slice().sort((a, b) => b.y - a.y), W = G.W; if (!B2.length) return 0; return cAtB(B2, y, W); };
  const cAtB = (B2, y, W) => { if (y >= B2[0].y) return (B2[0].l + B2[0].r) / 2 - W / 2; for (let i = 1; i < B2.length; i++) if (y >= B2[i].y) { const a = B2[i - 1], b = B2[i], t = (y - b.y) / Math.max(1, a.y - b.y); return ((a.l + a.r) / 2 * t + (b.l + b.r) / 2 * (1 - t)) - W / 2; } const e = B2[B2.length - 1]; return (e.l + e.r) / 2 - W / 2; };
  function hugRoad(keys) { const B2 = st.band.slice().sort((a, b) => b.y - a.y); if (!B2.length) return keys; const W = G.W;
    const cAt = y => { if (y >= B2[0].y) return (B2[0].l + B2[0].r) / 2 - W / 2; for (let i = 1; i < B2.length; i++) if (y >= B2[i].y) { const a = B2[i - 1], b = B2[i], t = (y - b.y) / Math.max(1, a.y - b.y); return ((a.l + a.r) / 2 * t + (b.l + b.r) / 2 * (1 - t)) - W / 2; } const e = B2[B2.length - 1]; return (e.l + e.r) / 2 - W / 2; };
    return keys.map(k => { const ys = k.pts.map(q => q[1]), dx = cAt((Math.min(...ys) + Math.max(...ys)) / 2); return dx ? Object.assign({}, k, { pts: k.pts.map(q => [q[0] + dx, q[1]]) }) : k; }); }
  const sideBoard = () => { const key = G.W * 1e4 + G.H + TH4.hz; if (!SK || SKW !== key) { SK = sideKeys(); SKW = key; } return SK; };
  /* ---------- Joyride's thumb targets (Guitar Hero style) ----------
     While the car follows the bright path, glowing targets ride down both edges of the road in uneven runs (one, then a
     pair, a gap, three on one side, one on the other...). Tap them off with your thumbs as they pass: each plays the next
     note of a counter-melody and scores 20, more as your thumb combo grows (every 8 in a row adds ×1, up to ×3). Let one
     past and the combo starts again. */
  const TPAT = '..L...R..LL....R.L...RRR...L..R..L.L..R....LLL..R.R...L..RR...';
  const TMEL = [7, 9, 7, 4, 5, 4, 2, 4, 7, 9, 11, 9, 7, 4, 2, 0];
  const tgtSide = gi => { const ch = TPAT[gi % TPAT.length]; return ch === 'L' ? 0 : ch === 'R' ? 1 : -1; };
  const TGB = () => ({ x: G.W - 54, y: G.H - 104, w: 44, h: 40 }), tgOn = () => store.get('joy_targets', true) !== false;   /* the targets switch */
  function thumbTargets() { if (!tgOn()) return []; const K = [], N = RD.segs.length, i0 = Math.floor(st.pos / RD.L), W = G.W, H = G.H;
    for (let n = 3; n < 46; n++) { const a = RD.segs[(i0 + n) % N]; if (a.i % 3) continue; const gi = a.i / 3, sd = tgtSide(gi); if (sd < 0 || st.thit.has(gi)) continue; const p = a.p; if (!p || p.n !== n || p.hid) continue;
      const b = RD.segs[(i0 + n + 3) % N].p, y = b && b.n === n + 3 ? (Math.min(p.Y1, p.clip) + b.Y1) / 2 : p.Y1, cx = (b ? (p.X1 + b.X1) / 2 : p.X1) + (sd ? 1 : -1) * (b ? (p.W1 + b.W1) / 2 : p.W1) * 1.2, r = Math.max(7, (b ? (p.W1 + b.W1) / 2 : p.W1) * .2);
      if (cx < -r || cx > W + r || y > H + r) continue; const pts = []; for (let k = 0; k < 10; k++) { const t = k / 10 * TAU; pts.push([cx + Math.cos(t) * r * 1.5, y + Math.sin(t) * r * 1.5]); }
      K.push({ t: 'tgt', kind: 'tgt', gi, side: sd, cx, cy: y, r, id: 'tg' + gi, pts, z: n }); }
    return K; }
  function thumbHit(k) { if (!st || st.thit.has(k.gi)) return true; st.thit.add(k.gi); st.tcombo++; st.tbest = Math.max(st.tbest, st.tcombo); const m = Math.min(3, 1 + Math.floor(st.tcombo / 8)), pts = Math.round(20 * m * (.5 + st.sp / D().top));
    st.jsc += pts; st.tn++; const Gv = store.get('mus_groove', 'funk'), d = TMEL[st.tn % TMEL.length]; MUS.hit(4 + d % 5, Gv, KIT.bell ? 'bell' : 'lead', Math.floor(d / 5), 'tgx', 1.3, true); MUS.hit(4 + (d + 2) % 5, Gv, KIT.steel ? 'steel' : 'arp', 0, 'tgx', .5, true);
    st.pops.push({ x: k.cx, y: k.cy, t: 0, s: '+' + pts, col: k.side ? '#ff3df0' : '#3ef3ff' }); if (st.tcombo % 8 === 0 && st.tcombo <= 16) st.ban = mkBanner('Thumbs ×' + (1 + st.tcombo / 8), '#3ef3ff', { z: 32, d: .8 }); buzz([8, 25, 8]); return true; }
  function thumbMiss() { const cg = Math.floor(RD.seg(st.pos + RD.L * 2).i / 3); for (let g2 = st.tlast + 1; g2 < cg; g2++) if (tgtSide(g2) >= 0 && !st.thit.has(g2)) { st.tcombo = 0; } st.tlast = Math.max(st.tlast, cg - 1); if (st.thit.size > 400) st.thit = new Set([...st.thit].slice(-200)); }
  function thumbDraw(c) { st.tgts.forEach(k => { const pu = .5 + .5 * Math.sin(G.t * 8 + k.gi), col = k.side ? '#ff3df0' : '#3ef3ff'; c.save(); c.shadowColor = col; c.shadowBlur = 14 + pu * 10;
      const g2 = c.createRadialGradient(k.cx, k.cy, 0, k.cx, k.cy, k.r); g2.addColorStop(0, '#fff'); g2.addColorStop(.45, col); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.beginPath(); c.arc(k.cx, k.cy, k.r * (1 + pu * .12), 0, TAU); c.fill();
      c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = Math.max(1.5, k.r * .14); c.beginPath(); c.arc(k.cx, k.cy, k.r * 1.35, 0, TAU); c.stroke(); c.restore(); });
    st.pops.forEach(q => { const f = q.t / .7; c.save(); c.globalAlpha = 1 - f; c.strokeStyle = q.col; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 10 + f * 46, 0, TAU); c.stroke(); c.restore(); txt(c, q.s, q.x, q.y - 16 - f * 30, { s: 15, w: 900, c: q.col, sh: 1 }); }); }
  const CARW = 560;   /* Jam: every car's width, in road units (a lane is about 660) */
  g.lay = () => {};
  /* ---------- Jam: the keyboard is the ground. Keys lie on both sides of the road, bend with every curve, climb every hill and
     slide past as you drive, so the keyboard never stops changing. Every few hundred metres the keys change shape and colour.
     Tap a key, slide across them, or rest a finger on the ground and it plays each key that passes under it. No laps, no
     clock, no score: just the road, the traffic and the music. ---------- */
  /* Jam: the whole screen is a keyboard of hexagons lying on the ground, flowing past as you drive and bending with the road.
     Tip the phone back and the car stops: everything stands still and the whole screen is yours to play. Tilt forward to
     drive on. The pattern repeats every few metres, so wherever you stop the full set is in view, always in the same place
     beside the road: the beat parts, solos, fill and build-up in the first lane on the left; the loops in the first lane on the
     right; then rolled chords; then notes further out (each the next note along a lane, each lane out two notes higher). */
  const LW = .5, LG = .07, NL = 14, laneX = l => 1.22 + l * (LW + LG);
  const PAL = [['#ff3df0', '#ff6fb5', '#c86bff', '#8c6bff', '#3ef3ff', '#5fd0ff', '#ffe14d', '#7dff6a'], ['#ffb86b', '#ff7e5f', '#ffd23a', '#ff5d73', '#f4a261', '#ffe14d', '#ff9ec7', '#ffd8a8'],
    ['#3ef3ff', '#4cc9f0', '#80ed99', '#57cc99', '#6bffb8', '#a0f0ff', '#c7f9cc', '#38a3a5'], ['#c86bff', '#7b5cff', '#ff6fb5', '#b8c0ff', '#e0aaff', '#9d4edd', '#ff9ef0', '#6a4c93']];
  const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], FXL = ['solo', 'rise', 'flare'], FXR = ['bassl', 'comp', 'arp', 'congas', 'shaker', 'claps', 'pad', 'bellm', 'tamb', 'cow'], EGG = ['congas', 'bellm', 'rise', 'shaker', 'pad', 'solo', 'arp'];
  const FXCOL = { solo: '#ffe14d', flare: '#ff6fb5', rise: '#7dff6a', bassl: '#3ef3ff', comp: '#ffb86b', arp: '#c86bff', congas: '#f4a261', shaker: '#e9c46a', claps: '#4cc9f0', pad: '#a0c4ff', bellm: '#bde0fe', tamb: '#ffd6a5', cow: '#caffbf' };
  const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const roundQ = (A, B, C, D) => [mid(A, B, .14), mid(A, B, .86), mid(B, C, .14), mid(B, C, .86), mid(C, D, .14), mid(C, D, .86), mid(D, A, .14), mid(D, A, .86)];   /* a square with its corners rounded off */
  const hexQ = (A, B, C, D) => [mid(A, B, .22), mid(A, B, .78), mid(B, C), mid(D, C, .78), mid(D, C, .22), mid(A, D)];
  /* what a key is, from its side, lane and place along the road */
  /* Jam's two rows beside the road: loops (the loop circle) nearest the road, then harmonic effects (swells, sparkles, steps, runs) the car can set off as it drives over them */
  const INL = ['bassl', 'comp', 'arp', 'pad', 'bellm', 'melo', 'congas', 'shaker', 'tamb', 'bongo'], INH = ['swell', 'sparkle', 'rise', 'spare', 'strike', 'flare', 'solo'];
  function laneKey(side, l, gi, inner) { const pal = PAL[Math.floor(gi / 16) % 4], g10 = gi % 10, id = 'rk' + side + l + '_' + g10;   /* every ten rows the keys repeat */
    if (inner && l === 0) { const f = INL[(g10 + side * 5) % INL.length]; return { t: 'floor', kind: 'fx', fx: { f }, loopMark: true, col: FXCOL[f] || pal[g10 % 8], id, j: g10 }; }
    if (inner && l === 1) { const f = INH[(g10 * 3 + side) % INH.length]; return { t: 'floor', kind: 'fx', fx: { f }, egg: true, col: FXCOL[f] || pal[(g10 + 3) % 8], id, j: g10 }; }
    /* first lane: the controls (left: drums, bass, chords, tune, solo, steps, quick run; right: ten loops); then rolled chords; then notes, with a surprise loop or crescendo hidden here and there */
    if (l === 0) return { t: 'floor', side, row: l, kind: side ? 'hi' : 'low', j: g10, col: pal[(g10 + side * 3) % 8], id };   /* the car's rows: a run of notes, */
    if (l === 1) return { t: 'floor', side, row: l, kind: 'roll', j: g10 + side * 3, col: pal[(g10 + side * 3 + 4) % 8], id };   /* then rolled chords */
    const ci = (g10 * 7 + l * 3 + side * 5) % 9; if (ci === 0 || ci === 5) { const z = (g10 + l * 2) % (side ? FXR.length : 7);   /* the controls, scattered across the sides for your fingers */
      if (side) { const f = FXR[z]; return { t: 'floor', kind: 'fx', fx: { f }, col: FXCOL[f], id, j: g10 }; } return z < 4 ? { t: 'floor', kind: 'part', i: z, col: PADC[z], id, j: g10 } : { t: 'floor', kind: 'fx', fx: { f: FXL[z - 4] }, col: FXCOL[FXL[z - 4]], id, j: g10 }; }
    const n = (l - 2) * 2 + g10; if (l > 2 && (n * 3 + side * 5 + l) % 11 === 4) { const f = EGG[(n + l + side) % EGG.length]; return { t: 'floor', kind: 'fx', fx: { f }, egg: true, col: FXCOL[f], id, j: g10 }; }   /* an Easter egg */
    return { t: 'floor', side, row: l, kind: l % 4 === 1 ? 'roll' : side ? (l > 7 ? 'bell' : 'hi') : (l > 7 ? 'arp' : 'low'), j: n, col: pal[(n + side * 3) % 8], id }; }
  /* drawing hundreds of keys cheaply: the plain ones in one pass per colour; only keys that are lit, flashing or big enough to
     show a mark (the controls, chords) are drawn one by one */
  function drawKeys(c) { const plain = new Map(), one = [];
    for (const k of st.keys) { const h = k.pts[0][1] - k.pts[3][1], big = h > 13 && (k.kind === 'part' || k.kind === 'fx' || k.kind === 'roll');
      if (big || MUS.flash(k.id) > .02 || STAGE.latched(k.id) || (k.kind === 'part' && MUS.live() && MUS.layerOn(k.i)) || (k.kind === 'fx' && MUS.riffOn('jfx' + k.fx.f + 0))) { one.push(k); continue; }
      let P = plain.get(k.col); if (!P) plain.set(k.col, P = new Path2D()); k.pts.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); }
    c.save(); plain.forEach((P, col) => { c.globalAlpha = .3; c.fillStyle = col; c.fill(P); c.globalAlpha = .9; c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(P); }); c.restore();
    one.forEach(k => STAGE.panel(c, k)); }
  function roadKeys() { const K = [], N = RD.segs.length, i0 = Math.floor(st.pos / RD.L), W = G.W, H = G.H;
    for (let n = 3; n < 60; n++) { const a = RD.segs[(i0 + n) % N]; if (a.i % 3) continue; const b = RD.segs[(i0 + n + 3) % N], pa = a.p, pb = b.p;
      if (!pa || !pb || pa.n !== n || pb.n !== n + 3 || pb.hid) continue; const ya = Math.min(pa.Y1, pa.clip), yb = pb.Y1; if (ya - yb < 6 || yb > H) continue;
      const gi = a.i / 3, fa = (pa.Y1 - ya) / Math.max(1, pa.Y1 - pb.Y1);   /* fa: how much of the key a hill in front hides */
      const quad = (sd, o0, o1, gap) => { let A = [pa.X1 + sd * pa.W1 * o0, pa.Y1], B = [pa.X1 + sd * pa.W1 * o1, pa.Y1], C = [pb.X1 + sd * pb.W1 * o1, yb], D = [pb.X1 + sd * pb.W1 * o0, yb];
        if (fa > 0) { A = mid(A, D, fa); B = mid(B, C, fa); } return [mid(A, D, gap), mid(B, C, gap), mid(C, B, gap), mid(D, A, gap)]; };
      const vis = q => Math.max(...q.map(p => p[0])) > -4 && Math.min(...q.map(p => p[0])) < W + 4;
      [-1, 1].forEach((sd, side) => { const q = quad(sd, EDGE[0], EDGE[1], .07); if (vis(q)) K.push(edgeKey(side, gi, q, n));   /* the white edge line, cut into segments */
        for (let l = 0; l < NL; l++) { const o = laneX(l) - .02, q2 = quad(sd, o, o + LW + .04, .035); if (!vis(q2)) { if (Math.min(...q2.map(p => p[0] * sd)) > W * 2) break; continue; } if (Math.abs(q2[1][0] - q2[0][0]) < 5) continue;
          K.push(Object.assign(laneKey(side, l, gi, true), { pts: roundQ(...q2), glow: true, z: n }));   /* rounded square tiles, no gaps to miss */ } }); }
    return K.sort((p, q) => q.z - p.z); }
  const EDGE = [.97, 1.13];
  const edgeKey = (side, gi, pts, z) => ({ t: 'gut', side, j: gi % 15, id: 'rg' + side + '_' + (gi % 15), pts, z, lw: 1.3, glow: true, col: side ? '#ffffff' : '#fff3c4' });
  /* ---------- the Jam game: switch things on as you drive, clear them when you stop ----------
     Hold a key on the road a moment and it latches on (every copy of it further down the road lights up too); the controls
     beside the road and the keyboard across the sky switch parts and loops on. Tip the phone all the way back and the car
     stops: whatever is lit on that screen comes up as big buttons filling the screen. Switch them all off for points (the
     quicker, the more), then tilt forward and drive on. Finish ends the drive: distance, driving time, how many things you
     switched on and off, screens cleared, and points. */
  const FINB = () => ({ x: 10, y: G.H - 56, w: 96, h: 40 });
  const meters = () => Math.round(st.dist), kmTxt = m => (m / 1000).toFixed(m < 10000 ? 2 : 1) + ' km', clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  function clearOpen() { const seen = new Set(), sig = k => k.kind === 'part' ? 'p' + k.i : k.kind === 'fx' ? 'f' + k.fx.f : k.id, lit = st.keys.filter(k => k.t === 'floor').filter(k => STAGE.isOn(k) && !seen.has(sig(k)) && seen.add(sig(k)));   /* each thing once, however many copies are in view */
    if (!lit.length) return; const n = lit.length, cols = n <= 2 ? 1 : n <= 6 ? 2 : 3, rows = Math.ceil(n / cols), top = G.H * .18, bot = G.H - 90, gp = 12, w = (G.W - 24 - gp * (cols - 1)) / cols, h = Math.min(150, (bot - top - gp * (rows - 1)) / rows);
    st.clr = { t: 0, n, tiles: lit.map((k, i) => { const x = 12 + (i % cols) * (w + gp), y = top + Math.floor(i / cols) * (h + gp); return Object.assign({}, k, { pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], glow: false, tile: true }); }) }; buzz([15, 40, 15]); }
  function clearTap(p) { const c = st.clr, k = c.tiles.find(q => p.x >= q.pts[0][0] && p.x <= q.pts[1][0] && p.y >= q.pts[0][1] && p.y <= q.pts[2][1]); if (!k || !STAGE.isOn(k)) return; STAGE.off(k); buzz(10);
    if (c.tiles.every(q => !STAGE.isOn(q))) { const pts = c.n * 10 + Math.max(0, Math.round((8 - c.t) * c.n * 2)); st.pts += pts; st.cleared++; st.clr = null; st.ban = mkBanner('Cleared +' + pts, '#7dffb0', { z: 36, d: 1.1 }); SFX.chime && SFX.chime(); } }
  function joyEnd() { st.over = true; STAGE.stop(); const sc = st.jsc;
    setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `path streak ${st.bestStreak} · ${st.tn} thumb targets (best run ${st.tbest}) · ${kmTxt(meters())}`, score: sc }), 400); }
  function finish2() { const m = meters(); st.over = true; STAGE.stop(); const sc = st.pts + st.on * 5 + Math.round(m / 20);
    const best = +store.get('race_jam_best', 0) || 0, nb = sc > best; if (nb) store.set('race_jam_best', sc);   /* Jam keeps its own best, apart from the race modes' */
    setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points' + (nb ? ' · new best!' : ''), sub: `${kmTxt(m)} in ${clock(st.drive)} of driving · ${st.on} switched on, ${st.off} off · ${st.cleared} screen${st.cleared === 1 ? '' : 's'} cleared${nb ? '' : ' · best ' + best.toLocaleString('en-US')}`, score: null }), 400); }
  /* the car plays what it drives over: the edge segments, then the keys beside the road */
  function carPlays() { const ax = Math.abs(st.px), side = st.px < 0 ? 0 : 1, gi = Math.floor(RD.seg(st.pos + RD.L * 3).i / 3); let k = null;
    for (let l = 1; l >= 0; l--) if (ax >= laneX(l) - .05 && ax < laneX(l) + LW + .05) { k = laneKey(side, l, gi, true); break; }   /* the car plays the two rows beside the road */
    const edge = ax + .2 >= EDGE[0] && ax < laneX(0), D = store.get('mus_groove', 'funk');   /* skimming the white line: a harmonic loop plays while you ride it */
    if (edge !== MUS.riffOn('redge')) MUS.riff('redge', D, { kind: 'n', v: KIT.bell ? 'bell' : 'arp', pat: '0.2.4.7.9.7.4.2.', oct: 1, gain: .4 });
    if (edge) { const e = 'rg' + side + '_' + (gi % 15); if (e !== st.lastE) { st.lastE = e; MUS.M.flash[e] = 1; buzz(3); } }
    if (k && (k.kind === 'part' || (k.kind === 'fx' && !k.egg))) k = null;
    if (k && k.id !== st.lastK) { st.lastK = k.id; STAGE.play(k); buzz(7); } else if (!k) st.lastK = null; }
  g.jamAlways = () => G.gm === 3 || G.gm === 4 || G.gm === 6;   /* Joyride brings the dashboard and side pads with it */
  g.jam = { score: () => st && st.joy ? { score: st.jsc, streak: st.streak, mult: Math.min(3, 1 + Math.floor(st.streak / 16)), left: st.timed ? st.jleft : null } : null, sides: () => false, speed: () => st ? { kmh: st.sp / D().top * 240, m: st.dist } : { kmh: 0, m: 0 }, noScore: true, get moving() { return !st || (st.jam && st.sp > 60); }, dash: true, modal: () => !!(st && st.clr), mine: p => { const b = FINB(), d = DRV(), tb = TGB(); return (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) || (st && st.joy && p.x > tb.x && p.x < tb.x + tb.w && p.y > tb.y && p.y < tb.y + tb.h) || (st && st.park && G.mode !== 'motion' && p.x > d.x && p.x < d.x + d.w && p.y > d.y && p.y < d.y + d.h); },   /* its own buttons come first */   /* the Neon Keyboard's Honeycomb across the sky */   /* stopped, the keys can be held like any keyboard's */
    keys: () => st ? (st.joy ? (st.keys || []).concat(st.tiles || [], st.tgts || []) : st.jam ? st.keys || [] : []) : [], onTap: k => k.kind === 'tgt' ? thumbHit(k) : false };   /* Joyride: the road's unlit tiles (sound effects) and the thumb targets can be tapped */
  g.start = () => {
    const luge = G.gm === 7, roll = G.gm === 6, joy = G.gm === 3 || G.gm === 4 || roll, kart = G.gm === 5 || luge, jm = !!store.get('jam_race', false) && !KM() && !joy && !kart, hw = (G.gm >= 1 && !kart) || jm;   /* Joyride is its own thing, Jam switch or not */
    RD.camH = jm ? 2500 : joy ? 1600 : 1000; RD.rw = joy ? 1400 : 1000; SK = null;   /* Joyride: a wider road, seen from a little higher */   /* Jam: the camera up high, looking down the road, so the ground beside it fills the screen */
    RD.build(jm ? [[60, 0, 0], [110, 1.2, 0], [70, 0, 1200], [130, -1.6, 0], [90, 0, -1200], [110, 1.8, 0], [70, 0, 0], [130, -1.2, 800], [90, 0, -800], [100, .8, 0]]   /* Jam: a long cruise with gentle bends */
      : joy ? [[90, 0, 0], [120, 1.2, 0], [70, 0, 0], [140, -1.5, 0], [90, 0, 0], [120, 1.7, 0], [80, 0, 0], [130, -1.2, 0], [100, .8, 0]]   /* Joyride: bends but no hills, so the keyboard beside it stays level */
      : hw ? [[60, 0, 0], [80, 1.5, 0], [60, 0, 1500], [100, -2, 0], [80, 0, -1500], [100, 2.5, 0], [60, 0, 0], [100, -1.5, 1000], [80, 0, -1000]]
      : luge ? [[60, 0, -800], [90, 3, -1500], [60, -2, -1200], [110, -4, -2500], [70, 2, -1000], [100, 5, -2600], [60, 0, -800], [120, -5, -3000], [80, 3, -1500], [100, -3, -2000], [80, 0, -900]]   /* Luge: an ice run, always downhill, banked bends */
      : [[100, 0, 0], [120, 2, 0], [80, 0, 2000], [140, -3, 0], [100, 0, -2000], [80, 4, 0], [120, 0, 0], [140, -2, 1500], [80, 0, -1500], [120, 3, 0], [100, -1, 0]]);
    st = { tgts: [], thit: new Set(), tcombo: 0, tbest: 0, tn: 0, tlast: 0, pops: [], jam: jm, joy, timed: G.gm === 4, kart: G.gm === 5, luge, roll, spin: 0, jsc: 0, streak: 0, bestStreak: 0, jleft: 120, band: [], tiles: [], notes: 0, lastT: null, cs: .6, park: jm, go: false, on: 0, off: 0, dist: 0, drive: 0, pts: 0, cleared: 0, clr: null, lastE: null, cruise: G.gm === 2 || joy, lastK: null, hw, keys: [], pos: 0, sp: 0, px: 0, t: 0, lap: 1, laps: luge ? 1 : 3, steer: 0, fx: null, cars: [], passed: 0, left: 90, crash: 0, ban: jm ? null : mkBanner(joy ? (G.gm === 4 ? 'Two minutes!' : 'Joyride') : G.gm === 2 ? 'Cruise' : hw ? 'Highway' : 'Lap 1 of 3', '#ff8a8a', { z: 32, d: 1.2 }), cd: hw ? 0 : 3 };
    if (st.cruise) {} else if (hw) for (let i = 0; i < D().traffic; i++) st.cars.push({ z: (i + 1) * RD.len / (D().traffic + 1), x: [-.66, 0, .66][i % 3] + rnd(-.1, .1), sp: rnd(.35, .6) * D().top, col: COLS[i % 6], seen: false });
    else if (!luge) for (let i = 0; i < 5; i++) st.cars.push({ z: (i + 1) * RD.L * 4, x: [-.5, .5][i % 2], sp: D().top * D().ai * (1 - i * .03) * (kart ? .8 : 1), col: COLS[i], lap: 1 });
    if (G.mode === 'motion') recenter(); };
  const DRV = () => ({ x: G.W / 2 - 70, y: G.H * .62, w: 140, h: 52 });   /* the Drive button (touch play, while parked) */
  g.down = p => { if (st.jam && st.clr) return clearTap(p);
    if (st.joy) { const tb = TGB(); if (p.x > tb.x && p.x < tb.x + tb.w && p.y > tb.y && p.y < tb.y + tb.h) { store.set('joy_targets', !tgOn()); toast(tgOn() ? 'Thumb targets on' : 'Thumb targets off', 1200); buzz(8); return; } }
    if (st.jam || st.cruise) { const b = FINB(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) {   /* Finish */
      if (st.joy) return joyEnd();
      if (st.cruise) { st.over = true; return setTimeout(() => G.end({ head: kmTxt(meters()), sub: clock(st.drive) + ' of driving' + (st.joy ? ' · ' + st.notes + ' notes played' : ''), score: meters() }), 300); }
      return finish2(); } }
    if (st.jam && st.park && G.mode !== 'motion') { const b = DRV(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { st.go = true; return; } } st.fx = p.x; st.fy = p.y; }; g.move = p => { st.fx = p.x; st.fy = p.y; }; g.up = () => { st.fx = null; st.fy = null; };
  const place = () => 1 + st.cars.filter(c => (c.lap - 1) * RD.len + c.z > (st.lap - 1) * RD.len + st.pos).length;
  g.step = dt => { if (!st) return; stepBanner(st, dt); if (st.over) return;
    if (st.cd > 0) { const k = Math.ceil(st.cd); st.cd -= dt; if (Math.ceil(st.cd) !== k) { if (st.cd > 0) { SFX.beep(440); st.ban = mkBanner(String(Math.ceil(st.cd)), '#fff', { z: 60, d: .8 }); } else { SFX.beep(880); st.ban = mkBanner('GO!', '#7dffb0', { z: 60, d: .8 }); } } return; }
    st.t += dt; const top = D().top * (st.kart ? .8 : 1), s = RD.seg(st.pos); if (st.roll) st.spin += dt * st.sp / 900; if (st.luge) { const gr = -RD.grade(st.pos); st.sp = Math.min(top * 1.15, st.sp + (gr * top * .9 + top * .06) * dt); if (Math.abs(st.px) > .9) { st.px = Math.sign(st.px) * .9; st.sp *= .985; if (!st.wallT || st.wallT < st.t - .4) { st.wallT = st.t; st.walls = (st.walls || 0) + 1; SFX.thud(.5); buzz(20); } } }   /* Luge: gravity does the speed; the ice walls slow you */
    const roam = !st.jam && !st.joy; st.lead = roam ? RD.lead(st.lead || 0, dt, st.fy) : 0; const pz = st.pos + st.lead * RD.LEADZ * RD.L;   /* room to move up and down the screen */
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1));
    const brake = G.mode === 'motion' && MO.ty > .35; st.steer = lerp(st.steer, steer, Math.min(1, dt * 8));
    /* Jam: the car waits, so you can build your soundtrack first. Tilt the phone forward (or press Drive) to set off; tip it back to slow to a stop and wait again */
    if (st.jam) { const fwd = G.mode === 'motion' ? MO.ty < -.3 : st.go; if (st.park && fwd) { st.park = false; st.go = false; st.clr = null; st.ban = mkBanner('Drive', '#7dffb0', { z: 40, d: .8 }); SFX.beep(660); }
      if (!st.park && brake && st.sp < top * .06) { st.park = true; if (STAGE.active()) clearOpen(); } if (st.clr) st.clr.t += dt; }
    if (st.cruise) { if (G.mode === 'motion') st.cs = cl(st.cs + (MO.ty < -.25 ? dt * .35 : MO.ty > .25 ? -dt * .5 : 0), 0, 1); else st.cs = .65; }   /* Cruise and Joyride: tip forward to speed up, back to slow down; the car holds the speed you set */
    const off = Math.abs(st.px) > 1.05, target = st.cruise ? top * st.cs * (off ? (st.joy ? .7 : .4) : 1) : st.jam && (st.park || brake) ? 0 : brake ? top * .35 : off ? top * .35 : top;
    if (!st.luge) st.sp += (target - st.sp) * Math.min(1, dt * (st.sp < target ? .45 : 1.6)); if (st.jam && st.park && st.sp < 30) st.sp = 0;
    const sr = st.sp / top; st.px += st.steer * dt * 2.1 * Math.max(st.jam ? 0 : .25, sr) - s.c * sr * dt * .95; st.px = cl(st.px, st.jam ? -2.5 : st.joy ? -.92 : -1.6, st.jam ? 2.5 : st.joy ? .92 : 1.6); if (st.joy && st.sp > 200) joyPlay(); if (st.joy) { thumbMiss(); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .7); } if (st.timed && !st.over) { st.jleft -= dt; if (st.jleft <= 0) { st.jleft = 0; return joyEnd(); } }   /* Jam: room to drive over both rows beside the road */ if (st.jam && STAGE.active()) { if (st.sp > 300) carPlays(); else if (MUS.riffOn('redge')) MUS.riff('redge', store.get('mus_groove', 'funk'), {}); }   /* stopped: the edge loop rests */
    if (st.jam) { const n = MUS.running() - (MUS.riffOn('redge') ? 1 : 0), d = n - (st.run || 0); if (d > 0) st.on += d; else if (d < 0) st.off -= d; st.run = n; }   /* everything switched on or off, wherever */
    if (st.jam || st.cruise) { st.dist += dt * st.sp / D().top * 50; if (st.sp > 60) st.drive += dt; }   /* metres: top speed is about 180 km/h */
    st.pos += st.sp * dt; if (st.pos >= RD.len) { st.pos -= RD.len; if (!st.hw) { st.lap++; if (st.lap > st.laps) return finish(); st.ban = mkBanner(st.lap === st.laps ? 'Final lap' : 'Lap ' + st.lap + ' of 3', '#ff8a8a', { z: 32, d: 1.2 }); SFX.chime(); } }
    for (const c of st.cars) { if (c.bt > 0) c.bt -= dt; const cs = RD.seg(c.z); c.z += c.sp * dt * (!st.hw ? (1 - Math.abs(cs.c) * .04) : 1); if (c.z >= RD.len) { c.z -= RD.len; if (c.lap) c.lap++; }
      if (!st.hw) c.x = lerp(c.x, cl(-cs.c * .12 + (c.x > 0 ? .4 : -.4), -.7, .7), dt * .5);
      let d = c.z - pz; if (d < -RD.len / 2) d += RD.len; if (d > RD.len / 2) d -= RD.len;
      if (st.kart && Math.abs(d) < RD.L * .45 && Math.abs(c.x - st.px) < .4) { if (!c.bt || c.bt <= 0) { const sd = st.px > c.x ? 1 : -1; st.px += sd * .16; c.x -= sd * .2; if (d > 0 && st.sp > c.sp) { c.z += RD.L * .25; st.sp *= .95; } else st.sp *= .97; c.bt = .35; SFX.thud(.7); buzz(25); st.bumps = (st.bumps || 0) + 1; } }   /* Bumper Karts: knocks nudge you sideways and hardly slow you */
      else if (!st.kart && Math.abs(d) < RD.L * .5 && Math.abs(c.x - st.px) < (st.jam ? CARW / 1000 * .92 : .42) && st.sp > c.sp * .9) { st.sp = c.sp * .6; st.px += st.px > c.x ? .15 : -.15; SFX.thud(1); buzz(50); st.crash++; c.seen = true; }
      if (st.hw) { if (d < -RD.L * .6 && !c.seen) { c.seen = true; st.passed++; SFX.tick(.5); } if (d > RD.L * 30) c.seen = false; } }
    if (st.hw && !st.jam && !st.cruise) { st.left -= dt; if (st.left <= 0) { st.left = 0; return finish(); } }
    if (off && Math.random() < dt * 8) buzz(6); };
  function finish() { st.over = true; if (st.luge) { SFX.cheer(.8); const tt = st.t; return setTimeout(() => G.end({ head: tt.toFixed(2) + ' s', sub: st.walls ? st.walls + ' wall knock' + (st.walls === 1 ? '' : 's') + '.' : 'A clean run!', score: Math.round(tt * 100) }), 700); } const hw = G.gm === 1, p = place(); if (!hw && p === 1) SFX.cheer();
    setTimeout(() => G.end(hw ? { head: st.passed + ' cars passed', sub: st.crash ? st.crash + ' bump' + (st.crash === 1 ? '' : 's') + ' along the way.' : 'Not a scratch.', score: st.passed }
      : { head: ['', 'You won!', '2nd place', '3rd place', '4th place', '5th place', '6th place'][p], sub: 'Race time ' + st.t.toFixed(1) + ' s.', score: p }), 700); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; TH3.hz = TH4.hz = STAGE.active() && STAGE.folded() ? .115 : .45; if (st.joy) RD.camH = 1600 * (1 - TH4.hz) / .55; else if (st.jam) RD.camH = 2500 * (1 - TH3.hz) / .55;   /* the camera rises with it, so the road keeps its size */   /* the dashboard folded away: the horizon rises and the road and keys fill the screen */ RD.render(c, W, H, st.pos, st.joy ? 0 : st.px, st.joy ? TH4 : st.jam ? TH3 : st.luge ? TH5 : st.hw ? TH2 : TH);   /* Joyride: the camera holds still; the car moves across the road */
    if (st.joy) { st.tiles = joyTiles(); joyDraw(c); if (STAGE.active()) { st.keys = hugRoad(sideBoard()); drawKeys(c); } st.tgts = thumbTargets(); thumbDraw(c); }   /* the keys beside the road hug it, bending with every curve */
    if (st.jam && STAGE.active()) { st.keys = roadKeys(); drawKeys(c);
      }
    const vis = st.cars.map(k => ({ k, sp: RD.spot(st.pos, k.z, k.x, st.jam ? CARW : 340, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { k, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); (st.kart ? kartSprite : carSprite)(c, sp.x, sp.y, sp.w, k.col); c.restore(); }
    const bounce = Math.abs(st.px) > 1.05 ? Math.sin(G.t * 40) * 2 : 0; const cw = st.jam ? ((H * .92 - H * TH3.hz) / (RD.camH * H / 2)) * CARW * W / 2 : Math.min(W * .34, 150);   /* Jam: your car and the others the same size, a lane wide, so you squeeze between them */
    const carX = st.joy ? W / 2 + roadMid(H * .92) + st.px * ((H * .92 - H * TH4.hz) / (RD.camH * H / 2)) * RD.rw * W / 2 : W / 2;
    const sp0 = st.lead > .02 ? RD.spot(st.pos, st.pos + RD.L * 4.5 + st.lead * RD.LEADZ * RD.L, st.px, 340, W, H) : null;
    if (sp0) { const k = Math.min(1, st.lead * 6); (st.roll ? ballSprite : st.luge ? sledSprite : st.kart ? kartSprite : carSprite)(c, lerp(carX, sp0.x, k), lerp(H * .92, sp0.y, k) + bounce, lerp(cw, sp0.w * lerp(2.4, 1.9, st.lead), k), '#ff3b3b', st.steer * 3); } else
    (st.roll ? ballSprite : st.luge ? sledSprite : st.kart ? kartSprite : carSprite)(c, carX, H * .92 + bounce, st.joy ? ((H * .92 - H * TH4.hz) / (RD.camH * H / 2)) * 520 * W / 2 : cw, '#ff3b3b', st.steer * 3);
    const kmh = Math.round(st.sp / D().top * (G.gm === 1 ? 180 : 240));
    if (st.joy) { const tb = TGB(), on = tgOn(); c.save(); c.fillStyle = on ? 'rgba(62,243,255,.25)' : 'rgba(12,10,24,.7)'; rr(c, tb.x, tb.y, tb.w, tb.h, tb.h / 2); c.fill(); c.strokeStyle = on ? '#3ef3ff' : 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke();   /* the thumb-targets switch: a target, crossed out when off */
      const cx = tb.x + tb.w / 2, cy = tb.y + tb.h / 2; c.strokeStyle = on ? '#3ef3ff' : 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 9, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, 3.5, 0, TAU); c.fillStyle = c.strokeStyle; c.fill(); if (!on) { c.beginPath(); c.moveTo(cx - 12, cy + 12); c.lineTo(cx + 12, cy - 12); c.stroke(); } c.restore(); }
    if (st.jam || st.cruise) { const b = FINB(); c.save(); c.fillStyle = 'rgba(12,10,24,.7)'; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.stroke(); c.restore();   /* Finish, and the distance */
      txt(c, 'Finish', b.x + b.w / 2, b.y + b.h / 2 + 1, { s: 15, w: 800, c: '#fff' });
      txt(c, kmTxt(meters()), G.W - 14, G.H - 36, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1, a: 'right' });
      if (st.cruise) { if (!st.joy) scoreHud(c, ['DISTANCE', kmTxt(meters()), '#7dffb0'], ['TIME', clock(st.drive)]); banner(c, st.ban); return; } }
    if (st.jam) {
      if (st.clr) { const cl2 = st.clr, left = cl2.tiles.filter(q => STAGE.isOn(q)).length; c.save(); c.fillStyle = 'rgba(8,6,20,.9)'; c.fillRect(0, 0, W, H); c.restore();   /* the clear-up: this screen's lit keys, big */
        txt(c, left ? 'Switch these off' : 'All off', W / 2, H * .12, { s: 22, w: 900, c: '#fff' }); txt(c, `${left} of ${cl2.n} still on · ${clock(cl2.t)}`, W / 2, H * .12 + 28, { s: 14, w: 700, c: 'rgba(255,255,255,.75)' });
        cl2.tiles.forEach(q => STAGE.panel(c, q)); txt(c, 'Tilt forward to drive on', W / 2, H - 70, { s: 14, w: 700, c: 'rgba(255,255,255,.6)' }); return banner(c, st.ban); }
      if (st.park && st.sp < 1) { const b = DRV();   /* parked: how to set off */
        if (G.mode === 'motion') txt(c, 'Tilt forward to drive', W / 2, H * .62 + 26, { s: 18, w: 800, c: `rgba(255,255,255,${.7 + .3 * Math.sin(G.t * 3)})`, sh: 1 });
        else { c.save(); c.fillStyle = '#22c55e'; c.shadowColor = '#22c55e'; c.shadowBlur = 16; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.restore(); txt(c, 'Drive', W / 2, b.y + b.h / 2 + 1, { s: 19, w: 800, c: '#06210f' }); } }
      return banner(c, st.ban); }   /* Jam: nothing to count, just drive */
    if (st.luge) scoreHud(c, ['TIME', st.t.toFixed(1), '#1f5fa8'], ['SPEED', Math.round(st.sp / 50) + ' km/h', '#1f3a5f']); else if (G.gm === 0 || st.kart) scoreHud(c, ['PLACE', place() + ' / 6', '#ff8a8a'], ['LAP', Math.min(st.lap, 3) + ' / 3']); else scoreHud(c, ['PASSED', st.passed, '#ffd23a'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    txt(c, kmh + ' km/h', W / 2, 118, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

