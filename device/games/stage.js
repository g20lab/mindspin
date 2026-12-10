/* ======================= the Jam room: the Pro Lanes room, built around any game =======================
   In Jam mode the game is played as usual down the middle, and the room around it plays, the way Pro Lanes does:
     · the floor on both sides: four lanes of flat panels running back into the distance (left: bass notes, loops, chords,
       more loops; right: high notes, crescendos, arpeggio notes, rolled chords), with a surprise loop or crescendo among the notes
     · a segmented kerb along each edge of the play area: slide a finger along it for a scale
     · the side walls: two rows of panels (notes above; chords below, loops on the left)
     · the ceiling: light tiles, six across, notes that climb, with a few loops and crescendos hidden in it
     · the back wall: crescendos on top, chords below, two solo tiles in the middle
     · along the top: the four beat parts (drums, bass, chords, tune), then the Jam score and the Wrap up button
   Tap a panel to play it, slide across panels for a run, hold one still to keep it going. Loops (circle marks) switch on and
   off; a loop with a dot reshapes the beat itself. One room, the same in every game, so every game feels familiar; each game
   can tune where its room sits (ROOM below) and later get its own shapes and skins.
   The game itself needs no changes: wheel.js routes touches on the panels here and draws the room over the game. */
const STAGE = (() => {
  const NO = new Set(['bowl', 'grid', 'pad']);   /* bowling has its own room; the Keyboard and the Drum Pad are instruments already */
  const has = g => !!g && !NO.has(g.id);
  const ON = { has: id => !NO.has(id) };
  /* where the room sits, as parts of the screen: top of the ceiling, ceiling to back wall, back wall's foot (the floor's far
     edge at the play area), the floor's far edge at the screen side, and the play area's half-width at the bottom and at the back */
  const DEF = { top: .163, back: .2, floor: .254, outer: .35, cb: .3, ct: .25 };
  const ROOM = { archery: { cb: .41, ct: .27 }, darts: { cb: .42, ct: .42 } };   /* per-game adjustments come here as each game is fitted */
  const PROC = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#6a4c93', '#ff6fb5', '#3d5a80'];
  const PADC = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'];
  const LOOPS = [{ kind: 'c', v: 'pad', pat: 'x...............', gain: .5 }, { kind: 'n', v: 'upright', pat: '0..0.4..2..0.4..', oct: -1, gain: 1 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.4.2.0.2.', oct: 1, gain: .4 },
    { kind: 'c', v: 'rhodes', pat: '..x...x...x..x..', gain: .5 }, { kind: 'n', v: 'lead', pat: '4...5.4.2...0...', gain: .4 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .35 },
    { kind: 'c', v: 'strings', pat: 'x.......x.......', gain: .45 }, { kind: 'n', v: 'b808', pat: '0..0..0...0.0..4', oct: -1, gain: 1.2 }, { kind: 'c', v: 'organ', pat: '..x...x...x...x.', gain: .45 },
    { kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 }, { kind: 'n', v: 'rhodes', pat: '9.7...5.4...2...', gain: .4 }, { kind: 'n', v: 'sbass', pat: '0...0...0...0...', oct: -2, gain: 1 },
    { kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'h', v: 'clap', pat: '....x.......x...', gain: .7 }, { kind: 'h', v: 'tamb', pat: '.x.x.x.x.x.x.x.x', gain: .4 }, { kind: 'h', v: 'rim', pat: 'x..x..x..x..x.x.', gain: .5 }];
  const MODK = ['minor', 'harm', 'gospel', 'call', 'lift'];
  const RISE = [[0, 1, 2, 3], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 2, 1, 3, 2, 4], [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 7], [0, 1, 3, 4, 6, 7], [0, 3, 1, 4, 2, 5, 3, 6]];
  const NR = 15;   /* floor rows, far to near */
  const KIND = [['bass', 'loop', 'chord', 'loop2'], ['hi', 'rise', 'arp', 'roll']];   /* the floor lanes, from the play area outward: left side, right side */
  /* the sound packs, the same set as Pro Lanes, picked in the music panel */
  const PACKS = [{ n: 'Electric piano', v: 'rhodes', a: 'rhodes', c: 'rhodes' }, { n: 'Organ', v: 'organ', a: 'organ', c: 'organ' }, { n: 'Vibes', v: 'bell', a: 'bell', c: 'pad' }, { n: 'Synthwave', v: 'lead', a: 'arp', c: 'stab' },
    { n: 'Acid house', v: 'acid', a: 'acid', c: 'stab' }, { n: 'Arcade', v: 'chipL', a: 'chipL', c: 'chipL' }, { n: 'Dream', v: 'bell', a: 'arp', c: 'pad' }, { n: 'Grand piano', v: 'piano', a: 'piano', c: 'piano' },
    { n: 'Strings', v: 'strings', a: 'strings', c: 'strings' }, { n: 'Marimba', v: 'marim', a: 'marim', c: 'marim' }, { n: 'Steel drums', v: 'steel', a: 'steel', c: 'steel' }, { n: 'Thumb piano', v: 'kal', a: 'kal', c: 'kal' }];
  const sndI = () => Math.max(0, Math.min(PACKS.length - 1, store.get('jsnd', 0) | 0));
  const snd = () => { const o = PACKS[sndI()], ok = v => v && KIT[v]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : (ok(o.v) ? o.v : 'arp'), c: ok(o.c) ? o.c : 'stab' }; };
  const SND = { sounds: () => PACKS.map(p => p.n), sound: sndI, setSound: i => store.set('jsnd', Math.max(0, Math.min(PACKS.length - 1, i | 0))), preview: () => { const s = snd(); MUS.preview(def(), s.v, s.c); } };
  const def = () => store.get('mus_groove', 'funk');
  const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };
  let S = null;
  const enabled = g => has(g) && !KM() && !!store.get('jam_' + g.id, false);
  const active = () => !!(S && G.on && G.cur && S.gid === G.cur.id);
  function start(g) { S = { gid: g.id, keys: [], ptr: {}, latch: {}, round: 0, R: Object.assign({}, DEF, ROOM[g.id] || {}), own: g.jam || null }; G.jamStage = SND; lay();
    if (!(S.own && S.own.noScore)) JAM.attach({ id: g.id, clear: () => { MUS.quit(); if (S) S.latch = {}; } }); MUS.discover(); MUS.M.found = true; if (!MUS.M.on) MUS.setOn(true); MUS.ui(); }
  function stop() { if (S) { S = null; fxStop(); G.jamStage = null; JAM.detach(); try { MUS.ui(); } catch (e) {} } }
  /* ---------- the room's shape: a few quads, each cut into panels ---------- */
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const Q = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);   /* a point inside a quad: q = [u0v0, u1v0, u1v1, u0v1] */
  const cell = (q, u0, u1, v0, v1, gu, gv) => [Q(q, u0 + gu, v0 + gv), Q(q, u1 - gu, v0 + gv), Q(q, u1 - gu, v1 - gv), Q(q, u0 + gu, v1 - gv)];
  const steps = (n, r) => { const w = []; let s = 0; for (let i = 0; i < n; i++) { w.push(s); s += Math.pow(r, i); } w.push(s); return w.map(x => x / s); };   /* cuts that grow toward the viewer */
  function lay() { if (!S) return; if (S.own) return layOwn(); const W = G.W, H = G.H, R = S.R, cx = W / 2, top = Math.max(H * R.top, (G.hudY || 64) + 40), yC = Math.max(top + 24, H * R.back), yF = Math.max(yC + 34, H * R.floor), yO = Math.max(yF + 40, H * R.outer), ib = W * R.cb, it = W * R.ct, K = [];
    S.geo = { top, yC, yF, yO, cx, ib, it };
    const ceil = [[0, top], [W, top], [cx + it, yC], [cx - it, yC]];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const v0 = r ? .52 : 0, v1 = r ? 1 : .52;
      K.push({ t: 'ceil', r, k, j: k + r * 6, id: 'jc' + r + k, pts: cell(ceil, k / 6, (k + 1) / 6, v0, v1, .008, .05), col: PROC[(k + r * 2) % 8], kind: (k + r) % 5 === 2 ? (r ? 'rise' : 'loop') : undefined, z: 3 }); }
    [0, 1].forEach(side => { const s2 = side ? -1 : 1, X = x => side ? W - x : x;   /* the left side drawn, the right mirrored */
      const wall = [[X(0), top], [X(cx - it), yC], [X(cx - it), yF], [X(0), yO]], uc = steps(3, .72);   /* u: from the near end (screen edge) to the far end */
      for (let lv = 0; lv < 2; lv++) for (let k = 0; k < 3; k++) K.push({ t: 'wall', side, lv, j: k, id: 'jw' + side + lv + k, pts: cell(wall, uc[k], uc[k + 1], lv ? .5 : .06, lv ? .96 : .5, .012, .035), col: PROC[(k + lv * 4 + side * 2) % 8], kind: !side && lv ? 'loop' : undefined, z: 2 });
      const fl = [[X(cx - it), yF], [X(0), yO], [X(0), H], [X(cx - ib), H]], vc = steps(NR, 1.09);   /* u: from the play area outward; v: from the far end to the near */
      /* two lanes a side, so the panels lie flat like floor tiles: the inner lane notes (bass on the left, high on the right), the
         outer lane taking turns (left: chords and loops; right: arpeggio notes, rolled chords and crescendos) */
      for (let r = 0; r < 2; r++) for (let j = 0; j < NR; j++) { const u0 = .1 + r * .45, jj = NR - 1 - j;   /* jj counts from the near end */
        let kind = r ? KIND[side][[2, 1, 2, 3][jj % 4]] : KIND[side][0]; if (r === 1 && !side && jj % 4 === 1) kind = jj % 8 === 1 ? 'loop' : 'loop2';
        if (!r && jj % 4 === 3) kind = side ? 'rise' : 'loop';   /* a surprise among the notes */
        K.push({ t: 'floor', side, row: r, j: jj, id: 'jf' + side + r + '_' + jj, pts: cell(fl, u0, u0 + .45, vc[j], vc[j + 1], .01, .008), kind, col: PROC[(jj + r * 3 + side * 5) % 8], z: 1 - vc[j] }); }
      const kc = steps(11, 1.1); for (let j = 0; j < 11; j++) K.push({ t: 'gut', side, j: 10 - j, id: 'jg' + side + '_' + (10 - j), pts: cell(fl, .015, .085, kc[j], kc[j + 1], 0, .006), col: PROC[((10 - j) * 3 + side) % 8], z: 1 - kc[j] });
      void s2; });
    for (let lv = 0; lv < 2; lv++) for (let k = 0; k < 8; k++) { const x0 = cx - it + k * it / 4, y0 = lv ? yC + (yF - yC) * .5 : yC;   /* the back wall: lv 0 on top (crescendos), lv 1 below (chords, solos) */
      K.push({ t: 'back', lv, k, j: k, id: 'jb' + lv + k, pts: [[x0 + 1.5, y0 + 2], [x0 + it / 4 - 1.5, y0 + 2], [x0 + it / 4 - 1.5, y0 + (yF - yC) * .5 - 2], [x0 + 1.5, y0 + (yF - yC) * .5 - 2]], col: PROC[(k * 3 + lv) % 8], kind: lv ? (k === 3 || k === 4 ? 'solo' : 'chord') : 'rise', z: 4 }); }
    S.keys = K;
    const d = 34, y0 = (G.hudY || 64) - 15;   /* over the game's score line, so the line under it (wind, hole, round) stays in view */ S.top = PADC.map((col, i) => ({ i, col, x: 8 + i * (d + 6), y: y0, w: d, h: d })); S.stripY = y0; S.stripX = 8 + 4 * (d + 6); }
  /* a game with its own keyboard (g.jam): no room; along the top, the beat parts and then the effects bank, two rows of round buttons */
  const FX = [{ f: 'minor', m: 'minor' }, { f: 'gospel', m: 'gospel' }, { f: 'lift', m: 'lift' },
    { f: 'solo' }, { f: 'flare' }, { f: 'fill' }, { f: 'congas' }, { f: 'shaker' }, { f: 'claps' }, { f: 'rise' }];
  const FXC = { minor: '#8c6bff', gospel: '#ffb86b', lift: '#6bffb8', solo: '#ffe14d', flare: '#ff6fb5', fill: '#ff5d5d', congas: '#f4a261', shaker: '#e9c46a', claps: '#4cc9f0', rise: '#7dff6a' };
  const GROOVE = { congas: [{ kind: 'h', v: 'congaO', pat: 'x..x..x...x.x...', gain: .6 }, { kind: 'h', v: 'congaS', pat: '....x.......x..x', gain: .55 }], shaker: [{ kind: 'h', v: 'shaker', pat: 'x.xxx.xxx.xxx.xx', gain: .45 }], claps: [{ kind: 'h', v: 'clap', pat: '....x.......x...', gain: .7 }, { kind: 'h', v: 'clap', pat: '...........x....', gain: .35 }] };
  function layOwn() { const d = 38, gp = 6, y0 = (G.hudY || 64) - 15, row2 = y0 + d + 8, n2 = FX.length - 3, x2 = (G.W - (n2 * d + (n2 - 1) * gp)) / 2; S.keys = [];
    S.top = PADC.map((col, i) => ({ i, col, x: 8 + i * (d + gp), y: y0, w: d, h: d }))
      .concat(FX.slice(0, 3).map((q, k) => ({ fx: q, col: FXC[q.f], x: G.W - 8 - (3 - k) * (d + gp) + gp, y: y0, w: d, h: d })))
      .concat(FX.slice(3).map((q, k) => ({ fx: q, col: FXC[q.f], x: x2 + k * (d + gp), y: row2, w: d, h: d })));
    S.stripY = y0; S.bankB = row2 + d; }
  let fxT = []; const fxStop = () => { fxT.forEach(clearTimeout); fxT = []; };
  const fxOn = q => q.m ? MUS.modOn(q.m) : GROOVE[q.f] ? MUS.riffOn('jfx' + q.f + 0) : false;
  function fxPlay(q) { const D = def(), cs = snd(); MUS.M.flash['jfx' + q.f] = 1; JAM.press('jfx' + q.f);
    if (q.m) return MUS.modToggle(q.m);   /* a beat-changer: the song turns minor, takes a gospel turn, or lifts a key */
    if (GROOVE[q.f]) return GROOVE[q.f].forEach((sp, i) => { const s2 = Object.assign({}, sp); if (!KIT[s2.v]) s2.v = 'shaker'; MUS.riff('jfx' + q.f + i, D, s2); });   /* a percussion part joins the beat, or leaves it */
    if (q.f === 'solo') return MUS.solo('lyric', 0, D, cs.v);
    if (q.f === 'flare') return MUS.solo('flare', 0, D, cs.a);
    if (q.f === 'rise') { const sh = RISE[(Math.random() * RISE.length) | 0]; return MUS.rise((Math.random() * 5) | 0, 0, cs.v, sh, D, 'jfxrise'); }
    if (q.f === 'fill') { const bpm = B.on ? B.bpm : 110, st = 60 / bpm / 4 * 1000, seq = ['asnare', 'asnare', 'tom', 'asnare', 'tom', 'tom', 'asnare', 'akick'];   /* a drum fill: a bar's worth of snare and toms into the next bar */
      fxStop(); seq.forEach((v, i) => fxT.push(setTimeout(() => { try { MUS.hit(i === 7 ? 0 : 1, D, KIT[v] ? v : 'asnare', 0, 'jfxfill', i === 7 ? 1.3 : .8 + i * .05, true); } catch (e) {} }, i * st))); } }
  function fxIcon(c, f, cx, cy, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (f === 'minor' || f === 'gospel' || f === 'lift') { c.arc(cx, cy, s, -.4, TAU - 1.2); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .32, 0, TAU); c.fill();   /* a beat-changer: the circle with a dot */
      c.beginPath(); if (f === 'minor') { c.moveTo(cx - s * .5, cy + s * 1.25); c.lineTo(cx + s * .5, cy + s * 1.25); } else if (f === 'lift') { c.moveTo(cx - s * .4, cy - s * 1.05); c.lineTo(cx, cy - s * 1.45); c.lineTo(cx + s * .4, cy - s * 1.05); } else { c.arc(cx, cy, s * 1.35, Math.PI * 1.15, Math.PI * 1.85); } c.stroke(); }
    else if (f === 'solo') { for (let a = 0; a < 5; a++) { const t1 = -Math.PI / 2 + a * TAU / 5, t2 = t1 + TAU / 10; c.lineTo(cx + Math.cos(t1) * s, cy + Math.sin(t1) * s); c.lineTo(cx + Math.cos(t2) * s * .45, cy + Math.sin(t2) * s * .45); } c.closePath(); c.fill(); }   /* a star: a solo */
    else if (f === 'flare') { c.moveTo(cx + s * .2, cy - s); c.lineTo(cx - s * .45, cy + s * .1); c.lineTo(cx + s * .05, cy + s * .1); c.lineTo(cx - s * .2, cy + s); c.lineTo(cx + s * .5, cy - s * .15); c.lineTo(cx, cy - s * .15); c.closePath(); c.fill(); }   /* a bolt: a quick flashy run */
    else if (f === 'fill') { c.ellipse(cx, cy - s * .2, s, s * .38, 0, 0, TAU); c.moveTo(cx - s, cy - s * .2); c.lineTo(cx - s, cy + s * .5); c.moveTo(cx + s, cy - s * .2); c.lineTo(cx + s, cy + s * .5); c.stroke(); c.beginPath(); c.moveTo(cx - s * .9, cy - s * 1.2); c.lineTo(cx - s * .1, cy - s * .55); c.moveTo(cx + s * .9, cy - s * 1.2); c.lineTo(cx + s * .1, cy - s * .55); c.stroke(); }   /* a drum and two sticks */
    else if (f === 'congas') { [-1, 1].forEach(k => { c.beginPath(); c.moveTo(cx + k * s * .5 - s * .38, cy - s * .8); c.lineTo(cx + k * s * .5 + s * .38, cy - s * .8); c.lineTo(cx + k * s * .5 + s * .26, cy + s); c.lineTo(cx + k * s * .5 - s * .26, cy + s); c.closePath(); c.stroke(); }); }
    else if (f === 'shaker') { c.ellipse(cx, cy, s * .55, s * .95, .5, 0, TAU); c.stroke(); [[-.15, -.2], [.15, .1], [-.05, .35]].forEach(([dx, dy]) => { c.beginPath(); c.arc(cx + dx * s, cy + dy * s, s * .1, 0, TAU); c.fill(); }); }
    else if (f === 'claps') { [-1, 1].forEach(k => { c.beginPath(); c.ellipse(cx + k * s * .32, cy + s * .1, s * .36, s * .78, k * .35, 0, TAU); c.stroke(); }); c.beginPath(); c.moveTo(cx - s * .3, cy - s * 1.1); c.lineTo(cx - s * .15, cy - s * .8); c.moveTo(cx + s * .3, cy - s * 1.1); c.lineTo(cx + s * .15, cy - s * .8); c.stroke(); }
    else if (f === 'rise') { c.moveTo(cx - s, cy + s * .7); c.lineTo(cx - s * .33, cy + s * .7); c.lineTo(cx - s * .33, cy); c.lineTo(cx + s * .33, cy); c.lineTo(cx + s * .33, cy - s * .7); c.lineTo(cx + s, cy - s * .7); c.stroke(); }
    c.restore(); }
  /* ---------- playing ---------- */
  function loopSlot(k) { const li = (k.j + (k.kind === 'loop2' ? 6 : 0) + (k.t === 'wall' ? 0 : k.t === 'ceil' ? 3 : 1) + (k.row || 0) * 5) % 16; return li % 4 === 1 ? { mod: MODK[Math.floor(li / 4) % MODK.length] } : { li }; }
  const isLoop = k => k.kind === 'loop' || k.kind === 'loop2';
  const slides = k => !isLoop(k) && k.kind !== 'rise' && k.kind !== 'solo';
  const center = k => [(k.pts[0][0] + k.pts[2][0]) / 2, (k.pts[0][1] + k.pts[2][1]) / 2];
  function play(k, slid) { const cs = snd(), D = def(), j = k.j; MUS.M.flash[k.id] = 1; JAM.press(k.id); let spec = null;
    const SP = [{}, { roll: true }, { bass: true }, { oct: 1 }, { oct: 1, roll: true }, { oct: -1, bass: true }];
    const note = (n, v, base, gain) => { const d = n % 5, o = Math.min(2, base + Math.floor(n / 5)); MUS.hit(4 + d, D, v, o, k.id, gain || 1.2); spec = { kind: 'n', v, pat: arpPat(d), oct: o, gain: .5 }; };
    const chord = (sp, v) => { MUS.chordHere(v, Object.assign({ gain: 1.1, fk: k.id }, sp)); spec = { kind: 'c', v, oct: sp.oct || 0, pat: sp.roll ? 'x..x..x...x.x...' : 'x...x...x...x...', gain: .55 }; };
    if (isLoop(k)) { if (slid) return null; const sl = loopSlot(k); if (sl.mod) { MUS.modToggle(sl.mod); return null; } const sp = Object.assign({}, LOOPS[sl.li]); if (!KIT[sp.v]) sp.v = sp.kind === 'h' ? 'shaker' : cs.v; MUS.riff('jrl' + k.id, D, sp); return null; }
    if (k.kind === 'rise') { if (slid) return null; const sh = RISE[j % RISE.length], d = j % 5; MUS.rise(d, j % 10 >= 5 ? 1 : 0, cs.v, sh, D, k.id); return { kind: 'n', v: cs.v, pat: (sh.map(q => String(Math.min(9, d + q))).join('.') + '................').slice(0, 16), gain: .5 }; }
    if (k.kind === 'solo') { if (!slid) MUS.solo('lyric', 0, D, cs.v); return null; }
    if (k.t === 'floor') { if (k.kind === 'bass') note(j % 10, KIT.upright ? 'upright' : cs.v, -1, 1.3); else if (k.kind === 'hi') note(j % 10, cs.v, 1); else if (k.kind === 'arp') note(j % 10, cs.a, 0);
      else if (k.kind === 'chord') chord(SP[j % 6], cs.c); else if (k.kind === 'roll') chord(Object.assign({}, SP[j % 6], { roll: true }), cs.a);
      else if (k.kind === 'low') note(j % 10, cs.v, 0, 1.15); else if (k.kind === 'pad') chord(SP[j % 6], KIT.pad ? 'pad' : cs.c); else if (k.kind === 'bell') note(j % 10, KIT.bell ? 'bell' : cs.a, 1, 1); }
    else if (k.t === 'gut') note(j % 15, k.side ? cs.a : cs.v, k.side ? 1 : 0, 1.1);   /* along the kerb: a step up the scale with every segment */
    else if (k.t === 'wall') { if (!k.lv) note(k.j + k.side * 3 + 2, cs.v, 1, 1.1); else chord(SP[(k.j + k.side * 3) % 6], cs.c); }
    else if (k.t === 'ceil') note(k.k + k.r * 2, cs.a, 0, 1.1);
    else if (k.t === 'back') chord(SP[k.k % 6], KIT.pad ? 'pad' : cs.c);
    return spec; }
  const inPoly = (x, y, pts) => { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  const hit = p => { const K = S.own ? S.own.keys() : S.keys; for (let i = K.length - 1; i >= 0; i--) if (inPoly(p.x, p.y, K[i].pts)) return K[i]; return null; };
  const topHit = p => S.top.find(t => p.x >= t.x - 3 && p.x <= t.x + t.w + 3 && p.y >= t.y - 3 && p.y <= t.y + t.h + 3);
  /* touches: a panel plays at once; sliding on plays each panel crossed; holding one still for 0.75 s keeps it going (tap again to stop) */
  function down(p, id) { if (!active()) return false; if (JAM.touch(p)) { S.ptr[id] = { none: true }; return true; }
    const tp = topHit(p); if (tp && tp.fx) { fxPlay(tp.fx); S.ptr[id] = { none: true }; buzz(9); return true; } if (tp) { MUS.layer(tp.i, def()); MUS.M.flash['jl' + tp.i] = 1; JAM.press('jl' + tp.i); S.ptr[id] = { none: true }; buzz(8); return true; }
    const k = hit(p); if (!k) return false;
    if (S.latch[k.id]) { MUS.riff('jlt' + k.id, def(), S.latch[k.id]); delete S.latch[k.id]; S.ptr[id] = { none: true }; buzz(10); return true; }   /* a held key: tapping it lets it go */
    const sp = play(k, false); S.ptr[id] = { k: k.id, p0: p, at: p, moved: false, hold: sp && !(S.own && S.own.moving) ? performance.now() : 0, spec: sp }; buzz(6); return true; }
  function move(p, id) { const P = S && S.ptr[id]; if (!P || P.none) return; P.at = p; if (!P.moved && Math.hypot(p.x - P.p0.x, p.y - P.p0.y) < 16) return; P.moved = true; P.hold = 0;   /* a resting finger wobbles a little: that is a hold, not a slide */
    const k = hit(p); if (k && k.id !== P.k && slides(k)) { play(k, true); P.k = k.id; buzz(3); } }
  function up(id) { if (S) delete S.ptr[id]; }
  const owns = id => !!(S && S.ptr[id]);
  function step(dt) { if (!active()) return; JAM.tick(dt); const now = performance.now();
    /* keys that move (the road's): a finger resting on the ground plays each key that slides in under it */
    if (S.own && S.own.moving) for (const id in S.ptr) { const P = S.ptr[id]; if (P.none || !P.at) continue; const k = hit(P.at); if (k && k.id !== P.k && slides(k)) { play(k, true); P.k = k.id; } }
    for (const id in S.ptr) { const P = S.ptr[id]; if (P.hold && now - P.hold > 750) { P.hold = 0; if (MUS.riff('jlt' + P.k, def(), P.spec)) { S.latch[P.k] = P.spec; buzz(14); toast('Held: it keeps playing. Tap it to stop', 1400); } } } }
  /* ---------- drawing: dim room surfaces, then Pro Lanes panels (pale until played, lit in their colour) ---------- */
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const shade = (h, f) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) * f, g2 = ((n >> 8) & 255) * f, b = (n & 255) * f; return `rgb(${r | 0},${g2 | 0},${b | 0})`; };
  function panel(c, k) { const sl = isLoop(k) ? loopSlot(k) : null, on = sl ? (sl.mod ? MUS.modOn(sl.mod) : MUS.riffOn('jrl' + k.id)) : false, lit = !!S.latch[k.id], fl = Math.max(MUS.flash(k.id), on ? .45 + .25 * Math.sin(G.t * 6 + k.j) : 0);
    c.save(); poly(c, k.pts); if (k.glow) { c.globalAlpha = .3 + fl * .55; c.fillStyle = k.col; c.fill(); c.globalAlpha = .9; c.strokeStyle = k.col; c.lineWidth = k.lw || 1.6; c.stroke(); c.globalAlpha = 1; }   /* a glowing key (the road's): its own colour, brighter when played */
    else { c.globalAlpha = .46 + fl * .4; c.fillStyle = fl > .05 || lit ? k.col : k.t === 'ceil' ? '#fff6e2' : '#e8dccb'; c.fill(); c.globalAlpha = 1; c.strokeStyle = shade(k.col, .8); c.lineWidth = k.t === 'gut' ? 1 : 2; c.stroke(); }
    if (fl > .05 || lit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(fl * .5, lit ? .3 : 0); c.fillStyle = k.col; c.fill(); c.globalCompositeOperation = 'source-over'; }
    const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * (k.glow ? .2 : .24);
    if (r > 3 && k.t !== 'gut') { c.globalAlpha = .8; c.strokeStyle = k.glow ? 'rgba(255,255,255,.85)' : shade(k.col, .6); c.fillStyle = c.strokeStyle; c.lineWidth = Math.max(1, r * .25); c.lineCap = 'round'; c.beginPath();
      if (sl) { c.arc(mx, my, r, -.4, TAU - 1.2); c.stroke(); if (sl.mod) { c.beginPath(); c.arc(mx, my, r * .32, 0, TAU); c.fill(); } }   /* a loop: a circle; a beat-changer: a circle with a dot in it */
      else if (k.kind === 'rise') { c.moveTo(mx - r, my + r * .6); c.lineTo(mx - r * .33, my + r * .6); c.lineTo(mx - r * .33, my); c.lineTo(mx + r * .33, my); c.lineTo(mx + r * .33, my - r * .6); c.lineTo(mx + r, my - r * .6); c.stroke(); }
      else if (k.kind === 'chord' || k.kind === 'roll' || (k.t === 'wall' && k.lv)) { [-1, 0, 1].forEach(d => { c.moveTo(mx - r, my + d * r * .5); c.lineTo(mx + r, my + d * r * .5); }); c.stroke(); }
      else if (k.kind === 'solo') { c.arc(mx, my, r * .45, 0, TAU); for (let a = 0; a < 8; a++) { const t2 = a / 8 * TAU; c.moveTo(mx + Math.cos(t2) * r * .7, my + Math.sin(t2) * r * .7); c.lineTo(mx + Math.cos(t2) * r * 1.1, my + Math.sin(t2) * r * 1.1); } c.stroke(); } }
    c.restore(); }
  function topIcon(c, i, cx, cy, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    if (i === 0) { c.ellipse(cx, cy - s * .45, s, s * .35, 0, 0, TAU); c.moveTo(cx - s, cy - s * .45); c.lineTo(cx - s, cy + s * .45); c.ellipse(cx, cy + s * .45, s, s * .35, 0, Math.PI, 0, true); c.lineTo(cx + s, cy - s * .45); c.stroke(); }   /* a drum */
    else if (i === 1) { c.arc(cx, cy, s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .45, 0, TAU); c.fill(); }   /* a speaker: the low end */
    else if (i === 2) { [-1, 0, 1].forEach(k => { c.beginPath(); c.ellipse(cx - k * s * .25, cy - k * s * .6, s * .38, s * .28, -.3, 0, TAU); c.fill(); }); }   /* a chord */
    else { c.ellipse(cx - s * .35, cy + s * .55, s * .42, s * .32, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(cx + s * .05, cy + s * .5); c.lineTo(cx + s * .05, cy - s); c.quadraticCurveTo(cx + s * .4, cy - s * .5, cx + s * .8, cy - s * .55); c.stroke(); }   /* the tune */
    c.restore(); }
  function drawTop(c) { const W = G.W; c.save(); c.fillStyle = 'rgba(12,10,24,.55)'; c.fillRect(0, S.stripY - 4, W, S.bankB - S.stripY + 10); c.restore();
    S.top.forEach(t => { const on = t.fx ? fxOn(t.fx) : MUS.live() && MUS.layerOn(t.i), fl = MUS.flash(t.fx ? 'jfx' + t.fx.f : 'jl' + t.i); c.save(); c.fillStyle = on ? t.col : 'rgba(30,24,50,.9)'; c.shadowColor = t.col; c.shadowBlur = on ? 12 : fl * 14; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : t.col; c.lineWidth = on ? 2 : 1.3; c.stroke(); if (fl > .02) { c.globalAlpha = fl * .5; c.fillStyle = t.col; c.fill(); c.globalAlpha = 1; }
      if (t.fx) fxIcon(c, t.fx.f, t.x + t.w / 2, t.y + t.h / 2, 8.5, on ? '#14101f' : t.col); else topIcon(c, t.i, t.x + t.w / 2, t.y + t.h / 2, 8, on ? '#14101f' : t.col); c.restore(); }); }
  function draw(c) { if (!active()) return; if (S.own) return drawTop(c); const W = G.W, g = S.geo;
    c.save(); c.fillStyle = 'rgba(16,12,30,.42)'; poly(c, [[0, g.top], [W, g.top], [g.cx + g.it, g.yC], [g.cx - g.it, g.yC]]); c.fill();   /* the ceiling */
    c.fillStyle = 'rgba(16,12,30,.3)'; poly(c, [[0, g.top], [g.cx - g.it, g.yC], [g.cx - g.it, g.yF], [0, g.yO]]); c.fill(); poly(c, [[W, g.top], [g.cx + g.it, g.yC], [g.cx + g.it, g.yF], [W, g.yO]]); c.fill();   /* the side walls */
    c.fillStyle = 'rgba(16,12,30,.5)'; c.fillRect(g.cx - g.it, g.yC, g.it * 2, g.yF - g.yC); c.restore();   /* the back wall */
    S.keys.slice().sort((a, b) => b.z - a.z).forEach(k => panel(c, k));
    /* along the top, over the game's score line: the beat parts, then the Jam strip */
    c.save(); c.fillStyle = 'rgba(12,10,24,.88)'; c.fillRect(0, S.stripY - 4, W, 42); c.restore();
    S.top.forEach(t => { const on = MUS.live() && MUS.layerOn(t.i), fl = MUS.flash('jl' + t.i); c.save(); c.fillStyle = on ? t.col : 'rgba(30,24,50,.9)'; c.shadowColor = t.col; c.shadowBlur = on ? 12 : fl * 12; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : t.col; c.lineWidth = on ? 2 : 1.3; c.stroke(); topIcon(c, t.i, t.x + t.w / 2, t.y + t.h / 2, 8, on ? '#14101f' : t.col); c.restore(); });
    JAM.draw(c, S.stripY - 2, { x0: S.stripX, w: W - S.stripX - 8 }); }
  /* when the game's own round ends during a jam, a new round starts instead (the jam ends only after Wrap up) */
  function endRound(r) { if (!active() || JAM.wrapping) return false; S.round++; toast(`${r && r.head ? r.head + ' · ' : ''}new round, the jam goes on`, 2200); setTimeout(() => { if (active()) { G.cur.start(G); G.cur.lay && G.cur.lay(); } }, 900); return true; }
  return { panel: (c, k) => S && panel(c, k), ON, has, enabled, active, start, stop, lay, down, move, up, owns, step, draw, endRound, keys: () => (S ? S.keys : []), tops: () => (S ? S.top : []) };
})();
