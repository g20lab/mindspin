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
  const NO = new Set(['bowl', 'grid', 'pad', 'field', 'bubble']);   /* bowling has its own room; the Keyboard and the Drum Pad are instruments already */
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
  const PACKS_ = () => grid.packs();   /* the full sound panel, the same as the Neon Keyboard's */
  const sndI = () => Math.max(0, Math.min(PACKS_().length - 1, store.get('jsnd', 0) | 0));
  const snd = () => { const o = PACKS_()[sndI()], ok = v => v && KIT[v]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : (ok(o.v) ? o.v : 'arp'), c: ok(o.c) ? o.c : 'stab' }; };
  const SND = { sounds: () => PACKS_().map(p => p.n), sound: sndI, setSound: i => store.set('jsnd', Math.max(0, Math.min(PACKS_().length - 1, i | 0))), preview: () => { const s = snd(); MUS.preview(def(), s.v, s.c); } };
  const def = () => store.get('mus_groove', 'funk');
  const arpPat = d => { const a = d % 10, b = (d + 2) % 10, c2 = (d + 4) % 10; return `${a}.${b}.${c2}.${b}.${a}.${b}.${c2}.${(d + 5) % 10}.`; };
  let S = null;
  const enabled = g => has(g) && !KM() && (!!store.get('jam_' + g.id, false) || !!(g.jamAlways && g.jamAlways()));   /* a mode can bring the stage with it (Car Racing's Joyride) */
  const active = () => !!(S && G.on && G.cur && S.gid === G.cur.id);
  /* the keyboard can slide away (the ⌨ button in the top bar, founder 15 Dec): every game shares the choice. Away, the frame keys
     are not drawn or played and games that lay themselves out round the keys get the whole screen; the music keeps playing */
  const away = () => !!store.get('jam_slide', false), isFrame = () => !!(S && S.frame && !S.own);
  function slide() { store.set('jam_slide', !away()); if (G.cur && G.cur.lay) G.cur.lay(); if (typeof hap === 'function') hap(); }
  function start(g) { S = { rep: {}, gid: g.id, keys: [], ptr: {}, latch: {}, round: 0, R: Object.assign({}, DEF, ROOM[g.id] || {}), own: g.jam || null }; S.emb = S.own && S.own.embed ? S.own.embed() : null; G.jamStage = S.emb || SND; lay();
    if (!(S.own && S.own.noScore) && !(g.frameOpt && g.frameOpt.noScore)) JAM.attach({ id: g.id, clear: () => { MUS.quit(); if (S) S.latch = {}; } }); MUS.discover(); MUS.M.found = true; if (!MUS.M.on) MUS.setOn(true); MUS.ui(); }
  function stop() { if (S) { if (S.emb) S.emb.stop(); S = null; fxStop(); drumI = -1; drumMenu(false); G.jamStage = null; JAM.detach(); try { MUS.ui(); } catch (e) {} } }
  /* ---------- the room's shape: a few quads, each cut into panels ---------- */
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const Q = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);   /* a point inside a quad: q = [u0v0, u1v0, u1v1, u0v1] */
  const cell = (q, u0, u1, v0, v1, gu, gv) => [Q(q, u0 + gu, v0 + gv), Q(q, u1 - gu, v0 + gv), Q(q, u1 - gu, v1 - gv), Q(q, u0 + gu, v1 - gv)];
  const steps = (n, r) => { const w = []; let s = 0; for (let i = 0; i < n; i++) { w.push(s); s += Math.pow(r, i); } w.push(s); return w.map(x => x / s); };   /* cuts that grow toward the viewer */
  function lay() { if (!S) return; if (S.own) return layOwn(); return layFrame();   /* every game wears the side-panel frame now (founder, 11 Dec); the old room below is no longer used */ const W = G.W, H = G.H, R = S.R, cx = W / 2, top = Math.max(H * R.top, (G.hudY || 64) + 40), yC = Math.max(top + 24, H * R.back), yF = Math.max(yC + 34, H * R.floor), yO = Math.max(yF + 40, H * R.outer), ib = W * R.cb, it = W * R.ct, K = [];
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
      for (let r = 0; r < 2; r++) for (let j = 0; j < NR; j++) { const u0 = .2 + r * .4, jj = NR - 1 - j;   /* jj counts from the near end */
        let kind = r ? KIND[side][[2, 1, 2, 3][jj % 4]] : KIND[side][0]; if (r === 1 && !side && jj % 4 === 1) kind = jj % 8 === 1 ? 'loop' : 'loop2';
        if (!r && jj % 4 === 3) kind = side ? 'rise' : 'loop';   /* a surprise among the notes */
        K.push({ t: 'floor', side, row: r, j: jj, id: 'jf' + side + r + '_' + jj, pts: cell(fl, u0, u0 + .4, vc[j], vc[j + 1], .01, .008), kind, col: PROC[(jj + r * 3 + side * 5) % 8], z: 1 - vc[j] }); }
      const kc = steps(11, 1.1); for (let j = 0; j < 11; j++) K.push({ t: 'gut', side, j: 10 - j, id: 'jg' + side + '_' + (10 - j), pts: cell(fl, .01, .18, kc[j], kc[j + 1], .008, .008), col: PROC[((10 - j) * 3 + side) % 8], z: 1 - kc[j] });
      void s2; });
    for (let lv = 0; lv < 2; lv++) for (let k = 0; k < 8; k++) { const x0 = cx - it + k * it / 4, y0 = lv ? yC + (yF - yC) * .5 : yC;   /* the back wall: lv 0 on top (crescendos), lv 1 below (chords, solos) */
      K.push({ t: 'back', lv, k, j: k, id: 'jb' + lv + k, pts: [[x0 + 1.5, y0 + 2], [x0 + it / 4 - 1.5, y0 + 2], [x0 + it / 4 - 1.5, y0 + (yF - yC) * .5 - 2], [x0 + 1.5, y0 + (yF - yC) * .5 - 2]], col: PROC[(k * 3 + lv) % 8], kind: lv ? (k === 3 || k === 4 ? 'solo' : 'chord') : 'rise', z: 4 }); }
    S.keys = K;
    const d = 34, y0 = (G.hudY || 64) - 15;   /* over the game's score line, so the line under it (wind, hole, round) stays in view */ S.top = PADC.map((col, i) => ({ i, col, x: 8 + i * (d + 6), y: y0, w: d, h: d })); S.stripY = y0; S.stripX = 8 + 4 * (d + 6); }
  /* ---------- the Jam frame (frame.js): the game keeps the middle, the keyboard runs round the edges in the skin picked ---------- */
  const FRFX = ['solo', 'flare', 'sparkle', 'swell', 'strike', 'spare', 'arp', 'comp', 'bassl'];   /* tuneful ones only: no drum parts in the frame */
  /* the frame's loop circles: only tuneful parts, no drum clicks: melodies, arpeggios, chords, and stepped harmonies that
     climb or fall through the scale on the beat; two turn the song's chords (harmony, gospel) */
  const FRLOOP = [{ kind: 'c', v: 'pad', pat: 'x...............', gain: .5 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.4.2.0.2.', oct: 1, gain: .4, g: 'step' }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .35 },
    { kind: 'c', v: 'rhodes', pat: '..x...x...x..x..', gain: .5 }, { kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 }, { kind: 'n', v: 'upright', pat: '0..0.4..2..0.4..', oct: -1, gain: 1 },
    { kind: 'c', v: 'strings', pat: 'x.......x.......', gain: .45 }, { kind: 'n', v: 'lead', pat: '4...5.4.2...0...', gain: .4 }, { kind: 'n', v: 'bell', pat: '0.1.2.3.4.5.6.7.', oct: 1, gain: .3, g: 'step' },
    { kind: 'n', v: 'marim', pat: '7.6.5.4.3.2.1.0.', gain: .4, g: 'step' }, { kind: 'n', v: 'rhodes', pat: '0.2.1.3.2.4.3.5.', gain: .4, g: 'step' }, { kind: 'c', v: 'organ', pat: '..x...x...x...x.', gain: .45 },
    { mod: 'harm' }, { mod: 'gospel' }, { kind: 'n', v: 'rhodes', pat: '9.7...5.4...2...', gain: .4 }, { kind: 'n', v: 'arp', pat: '0.4.7.4.2.5.9.5.', gain: .4, g: 'step' },
    { kind: 'c', v: 'pad', pat: 'x...x...........', oct: 1, gain: .4 }, { kind: 'n', v: 'bell', pat: '0...4...7...4...', oct: 2, gain: .3 }, { kind: 'n', v: 'strings', pat: '0.......4.......', gain: .4 }, { kind: 'n', v: 'marim', pat: '0.2.4.5.7.5.4.2.', oct: 1, gain: .35, g: 'step' }];
  /* the compact frame's 16 loops (Pinball, founder 15 Dec): every one a real instrument with its own pattern, lower registers,
     levelled so each is clearly heard on its own; nothing percussive, nothing that only changes other sounds */
  const CLOOP = [{ kind: 'n', v: 'cello', pat: '0...0...4...3...', oct: -1, gain: 0.83 }, { kind: 'c', v: 'strings', pat: 'x.......x.......', gain: 0.33 },
    { kind: 'n', v: 'nylon', pat: '0.2.4.2.0.2.4.2.', gain: 1.74 }, { kind: 'c', v: 'rhodes', pat: '..x...x...x...x.', gain: 0.65 },
    { kind: 'n', v: 'upright', pat: '0.2.4.5.4.2.0...', oct: -1, gain: 1.91 }, { kind: 'n', v: 'marim', pat: '0..4..2.0..4..2.', gain: 2.59 },
    { kind: 'c', v: 'organ', pat: 'x.......x...x...', gain: 2.3 }, { kind: 'n', v: 'bassoon', pat: '4...2...0...2...', oct: -1, gain: 0.85 },
    { kind: 'n', v: 'harp', pat: '0.4.7.4.0.4.7.4.', gain: 2.14 }, { kind: 'c', v: 'brass', pat: 'x..x......x.....', gain: 0.65 },
    { kind: 'n', v: 'piano', pat: '0.4.2.4.0.4.2.4.', gain: 2.65 }, { kind: 'c', v: 'choir', pat: 'x.......x.......', gain: 0.46 },
    { kind: 'n', v: 'tuba', pat: '0.......4...2...', oct: -1, gain: 0.66 }, { kind: 'n', v: 'clarinet', pat: '2...4.5.4...2...', gain: 0.43 },
    { kind: 'c', v: 'guitar', pat: 'x.x...x.x...x...', gain: 1.8 }, { kind: 'n', v: 'trombone', pat: '0...0.2.4...2...', oct: -1, gain: 0.42 }];
  const frLoop = k => { const q = k.li != null ? CLOOP[k.li % CLOOP.length] : FRLOOP[(k.zone === 'top' ? k.j : 16 + (k.j + (k.sd || 0) * 2) % 4) % FRLOOP.length];   /* compact frames number their loops (li) */ if (q.mod) return q; const sp = Object.assign({}, q); delete sp.g; if (!KIT[sp.v]) sp.v = snd().v; return { sp, g: q.g || (q.kind === 'c' ? 'chord' : 'note') }; };
  const skinKey = () => 'jam_skin_' + S.gid;
  function layFrame() { S.frame = true; const fo = G.cur && G.cur.frameOpt || null; S.compact = !!(fo && fo.compact); S.keys = FRAME.layout(store.get(skinKey(), 0) | 0, G.W, G.H, G.hudY, fo); S.keys.forEach(k => { if (k.kind === 'fx' && !k.fx) k.fx = { f: FRFX[k.j % FRFX.length] }; });
    const d = 34, y0 = (G.hudY || 64) - 15; S.top = S.compact ? [] : PADC.map((col, i) => ({ i, col, x: 8 + i * (d + 6), y: y0, w: d, h: d })); S.stripY = S.compact ? 0 : y0; S.stripX = 8 + 4 * (d + 6); }   /* compact: the band parts live in the columns */
  function frSkin() { for (const id in S.latch) MUS.riff('jlt' + id, def(), S.latch[id]); S.latch = {}; const n = FRAME.SKINS.length, i = ((store.get(skinKey(), 0) | 0) + 1) % n; store.set(skinKey(), i); layFrame(); toast(FRAME.SKINS[i].n, 900); }
  /* a game with its own keyboard (g.jam): no room; along the top, the beat parts and then the effects bank, two rows of round buttons */
  /* first row, right: three loops that join the band and follow the chords (a bass line, offbeat chords, an arpeggio);
     second row: solos, a drum fill, percussion that joins the groove, and the build-up */
  const FX = [{ f: 'bassl' }, { f: 'comp' }, { f: 'arp' },
    { f: 'solo' }, { f: 'flare' }, { f: 'fill' }, { f: 'congas' }, { f: 'shaker' }, { f: 'claps' }, { f: 'rise' }];
  const FXC = { strike: '#ffd166', spare: '#a0f0ff', swell: '#c7f9cc', drop: '#5fd0ff', sparkle: '#fff3b0', kickhit: '#ff5d73', claphit: '#ffb86b', melo: '#ff9ef0', bongo: '#ffd166', kick4: '#ff5d73', hats: '#ffe14d', ohat: '#3ef3ff', rim: '#ffb86b', snapx: '#c86bff', toms: '#7dff6a', clavex: '#5fd0ff', ride: '#ff9ec7', pad: '#a0c4ff', bellm: '#bde0fe', tamb: '#ffd6a5', cow: '#caffbf', bassl: '#3ef3ff', comp: '#ffb86b', arp: '#c86bff', solo: '#ffe14d', flare: '#ff6fb5', fill: '#ff5d5d', congas: '#f4a261', shaker: '#e9c46a', claps: '#4cc9f0', rise: '#7dff6a' };
  const GROOVE = { bassl: () => [{ kind: 'n', v: KIT.upright ? 'upright' : 'sbass', pat: '0..0..4.0...7.4.', oct: -1, gain: 1.05 }], comp: () => [{ kind: 'c', v: snd().c, pat: '..x...x...x...x.', gain: .42 }],
    arp: () => [{ kind: 'n', v: snd().a, pat: '0.2.4.7.9.7.4.2.', oct: 1, gain: .32 }], pad: () => [{ kind: 'c', v: KIT.pad ? 'pad' : snd().c, pat: 'x.......x.......', gain: .38 }],
    melo: () => [{ kind: 'n', v: snd().v, pat: '4...5.4.2...0...', oct: 0, gain: .35 }], bongo: [{ kind: 'h', v: 'bongoH', pat: 'x.xx.x.xx.x.x.xx', gain: .5 }],
    kick4: [{ kind: 'h', v: 'k808', pat: 'x...x...x...x...', gain: 1 }], hats: [{ kind: 'h', v: 'chh', pat: 'xxxxxxxxxxxxxxxx', gain: .25 }], ohat: [{ kind: 'h', v: 'open', pat: '..x...x...x...x.', gain: .4 }], rim: [{ kind: 'h', v: 'rim', pat: '..x..x..x..x.x..', gain: .5 }],
    snapx: [{ kind: 'h', v: 'snap', pat: '....x.......x..x', gain: .6 }], toms: [{ kind: 'h', v: 'tom', pat: 'x.....x...x.x...', gain: .6 }], clavex: [{ kind: 'h', v: 'clave', pat: 'x..x..x...x.x...', gain: .5 }], ride: [{ kind: 'h', v: 'ride', pat: 'x.xxx.xxx.xxx.xx', gain: .3 }],
    bellm: () => [{ kind: 'n', v: KIT.bell ? 'bell' : snd().a, pat: '7..9..7.......4.', oct: 1, gain: .3 }], tamb: [{ kind: 'h', v: 'tamb', pat: '.x.x.x.x.x.x.x.x', gain: .4 }], cow: [{ kind: 'h', v: 'cow', pat: 'x..x..x...x..x..', gain: .4 }], congas: [{ kind: 'h', v: 'congaO', pat: 'x..x..x...x.x...', gain: .6 }, { kind: 'h', v: 'congaS', pat: '....x.......x..x', gain: .55 }], shaker: [{ kind: 'h', v: 'shaker', pat: 'x.xxx.xxx.xxx.xx', gain: .45 }], claps: [{ kind: 'h', v: 'clap', pat: '....x.......x...', gain: .7 }, { kind: 'h', v: 'clap', pat: '...........x....', gain: .35 }] };
  /* a game with its own keyboard can also have a keyboard along the top, like the Neon Keyboard's: the beat bar (the beat
     before, its name: tap to start or stop it, the beat after, slower, the speed, faster), then hexagons: the parts and the
     effects in the top row, the loops in the next, a row of rolled chords, and notes below (each the next note along a row,
     each row up two notes higher); hold a note or a chord to keep it going */
  function layKb() { const W = G.W, H = G.H, y0 = (G.hudY || 64) - 15, bh = 36, gp = 6, w1 = 42, K = [];
    const wl = (W - 16 - 5 * gp - w1 * 4) * .62, wt = W - 16 - 5 * gp - w1 * 4 - wl; let x = 8;
    [['prev', w1], ['play', wl], ['next', w1], ['slow', w1], ['tempo', wt], ['fast', w1]].forEach(([sub, w]) => { K.push({ t: 'hexk', kind: 'tp', sub, still: true, glow: true, id: 'tp' + sub, col: sub === 'play' ? '#ff3df0' : sub === 'tempo' ? '#3ef3ff' : '#cfc6ff', pts: [[x, y0], [x + w, y0], [x + w, y0 + bh], [x, y0 + bh]] }); x += w + gp; });
    const COLS = 7, w = W / (COLS + .5), R = w / Math.sqrt(3), rowH = R * 1.5, top = y0 + bh + 6, bot = H * (S.own.kbBottom || .47), rows = Math.max(4, Math.floor((bot - top - R * .5) / rowH));
    const ctl = PADC.map((col, i) => ({ kind: 'part', i, col })).concat([{ f: 'solo' }, { f: 'flare' }, { f: 'fill' }, { f: 'rise' }, { f: 'bassl' }, { f: 'comp' }, { f: 'arp' }, { f: 'congas' }, { f: 'shaker' }, { f: 'claps' }].map(q => ({ kind: 'fx', fx: q, col: FXC[q.f] })));
    let ci = 0; for (let r = 0; r < rows; r++) { const cy = top + R + r * rowH, off = r % 2 ? w / 2 : 0;
      for (let k = 0; k <= COLS; k++) { const cx = w / 2 + k * w + off - w / 4; if (cx - w / 2 < -2 || cx + w / 2 > W + 2) continue;
        const pts = []; for (let a = 0; a < 6; a++) { const t = Math.PI / 6 + a * Math.PI / 3; pts.push([cx + Math.cos(t) * R * .92, cy + Math.sin(t) * R * .92]); }
        let o; if (r < 2 && ci < ctl.length) o = ctl[ci++]; else if (r === 2) o = { kind: 'roll', j: k, col: ['#ffd166', '#f4a261', '#ef476f', '#c77dff', '#4cc9f0', '#80ed99'][k % 6] };
        else { const n = Math.max(0, (rows - 1 - r) * 2 + k); o = { kind: 'note', j: n, col: ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'][n % 5] }; }
        if (!o) continue; K.push(Object.assign({ t: 'hexk', still: true, glow: true, j: 0, id: 'kb' + r + '_' + k, pts }, o)); } }
    S.keys = K; S.top = []; S.stripY = y0; S.bankB = top + rows * rowH + R * .5; }
  function tpPress(sub) { const cur = def(), i = Math.max(0, STYLES.findIndex(q => q.id === cur));
    if (sub === 'prev' || sub === 'next') { const nx = STYLES[(i + (sub === 'next' ? 1 : STYLES.length - 1)) % STYLES.length]; MUS.setGroove(nx.id); toast(nx.n, 1200); }
    else if (sub === 'play') { const any = [0, 1, 2, 3].some(k => MUS.live() && MUS.layerOn(k)); if (any) [0, 1, 2, 3].forEach(k => { if (MUS.layerOn(k)) MUS.layer(k, cur); }); else { MUS.layer(0, cur); MUS.layer(1, cur); } }
    else { const ORDER = [3, 2, 1, 0, 4], at = ORDER.indexOf(store.get('tempo', 0) || 0), to = sub === 'tempo' ? 0 : ORDER[Math.max(0, Math.min(ORDER.length - 1, at + (sub === 'fast' ? 1 : -1)))]; MUS.setTempo(to); toast(TEMPO[to][0], 1000); } }
  /* the control strip along the top: three interlocking rows of ten diamonds, standing still while the road moves.
     Row 1, the beat: drums, bass, chords, tune, solo, drum fill, build-up, quick run, slower, faster.
     Row 2, loops that join in: bass line, offbeat chords, arpeggio, pad, bell tune, congas, shaker, claps, tambourine, cowbell.
     Row 3, chord progressions: tap one and the whole song moves to those chords; tap it again to go back to the beat's own. */
  const PROGS = [{ n: 'Pop', p: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']] }, { n: 'Doo-wop', p: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']] }, { n: 'Jazz', p: [[2, 'm'], [7, '7'], [0, 'M'], [0, 'M']] },
    { n: 'Blues', p: [[0, '7'], [5, '7'], [0, '7'], [7, '7']] }, { n: 'Minor', p: [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M']] }, { n: 'Soul', p: [[0, 'M'], [2, 'm'], [5, 'M'], [7, 'M']] },
    { n: 'Reggae', p: [[0, 'M'], [5, 'M']] }, { n: 'Spanish', p: [[9, 'm'], [7, 'M'], [5, 'M'], [4, 'M']] }, { n: 'Gospel', p: [[5, 'M'], [4, 'm'], [2, 'm'], [0, 'M']] }, { n: 'Dream', p: [[0, 'M'], [4, 'm'], [5, 'M'], [5, 'm']] }];
  const PROGC = ['#ff3df0', '#ff6fb5', '#ffb86b', '#3ef3ff', '#8c6bff', '#ffd166', '#7dff6a', '#ff5d73', '#f4a261', '#c86bff'];
  function layStrip() { const W = G.W, y0 = (G.hudY || 64) - 12, w = (W - 12) / 10.5, h = Math.min(64, w * 1.7), K = [];
    const R1 = PADC.map((col, i) => ({ kind: 'part', i, col })).concat(['solo', 'fill', 'rise', 'flare'].map(f => ({ kind: 'fx', fx: { f }, col: FXC[f] })), [{ kind: 'tp', sub: 'slow', col: '#cfc6ff' }, { kind: 'tp', sub: 'fast', col: '#cfc6ff' }]);
    const R2 = ['bassl', 'comp', 'arp', 'pad', 'bellm', 'congas', 'shaker', 'claps', 'tamb', 'cow'].map(f => ({ kind: 'fx', fx: { f }, col: FXC[f] }));
    const R3 = PROGS.map((q, i) => ({ kind: 'prog', prog: q.p, pn: q.n, col: PROGC[i] }));
    [R1, R2, R3].forEach((row, r) => row.forEach((o, k) => { const cx = 6 + w / 2 + k * w + (r % 2 ? w / 2 : 0), cy = y0 + h / 2 + r * h / 2, g2 = 1.5;
      K.push(Object.assign({ t: 'dia', still: true, glow: true, j: k, id: 'ds' + r + '_' + k, pts: [[cx, cy - h / 2 + g2], [cx + w / 2 - g2, cy], [cx, cy + h / 2 - g2], [cx - w / 2 + g2, cy]] }, o)); }));
    S.keys = K; S.top = []; S.stripY = y0; S.bankB = y0 + h * 2; }
  /* ---------- the dashboard (Car Racing's Jam and Joyride): a car's dash across the top ----------
     speedometer   the car's speed, with the distance in a little window, like a real car's
     beat lights   a ring of lights that runs round in time with the music (the beat itself is picked in the music button)
     four gauges   drums, bass, chords, tune: tap to switch on or off; the needle swings while the part plays
     Solo, run     two chrome buttons
     loops         a row of loop circles: tap to bring a loop in, again to take it out
     steps         a row of crescendos, each its own shape of steps up through the notes
     chords        a row of chords: held, then rolled
     In Joyride, still pads down both sides as well: drum parts to add onto the beat on the left; chord progressions and
     solos on the right. */
  const DLOOP = ['bassl', 'comp', 'arp', 'pad', 'bellm', 'melo', 'congas', 'shaker', 'claps', 'tamb', 'cow', 'bongo'];
  const DDRUM = ['kick4', 'hats', 'ohat', 'rim', 'snapx', 'toms', 'clavex', 'ride'];
  const DPROG = [[[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']], [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], [[2, 'm'], [7, '7'], [0, 'M'], [0, 'M']], [[0, '7'], [5, '7'], [0, '7'], [7, '7']], [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M']], [[0, 'M'], [5, 'M']]];
  const RAINB = ['#ff5d73', '#ffb86b', '#ffe14d', '#7dff6a', '#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0', '#ff9ec7', '#a0f0ff', '#caffbf'];
  /* the dashboard folds away: a handle under it folds it into a thin strip (speed, distance, score, clock) so the road and
     keys fill the screen; tap the strip to bring it back. Remembered between drives. */
  const folded = () => !!store.get('dash_fold', false);
  function layDash() { if (folded()) { const W = G.W, y0 = (G.hudY || 64) - 10; S.keys = [{ t: 'dash', kind: 'unfold', still: true, id: 'dunf', pts: [[0, y0 - 4], [W, y0 - 4], [W, y0 + 34], [0, y0 + 34]] }]; S.top = []; S.stripY = y0; S.dashTop = y0 - 4; S.bankB = y0 + 34; return; }
    const W = G.W, y0 = (G.hudY || 64) - 10, R2 = Math.min(58, W * .15), K = [], sq = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const gy = y0 + R2 + 10, lx = 10 + R2, rx = W - 10 - R2;
    K.push({ t: 'dash', kind: 'speedo', still: true, id: 'dsp', cx: lx, cy: gy, r: R2, pts: [] }, { t: 'dash', kind: 'beat', still: true, id: 'dbt', cx: rx, cy: gy, r: R2, pts: [] });
    const mx = W / 2, sr = Math.min(22, (W - 4 * R2 - 40) / 4.6);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => { const cx = mx + a * (sr + 5), cy = gy - R2 * .45 + (b > 0 ? sr * 2 + 8 : 0); K.push({ t: 'dash', kind: 'gpart', i, still: true, id: 'dg' + i, cx, cy, r: sr, col: PADC[i], pts: sq(cx - sr, cy - sr, sr * 2, sr * 2) }); });
    /* a row of chrome effect buttons right under the dials: solos, runs, a swell, a bass drop, sparkles and hits */
    const BTN = ['solo', 'flare', 'strike', 'spare', 'swell', 'drop', 'sparkle', 'kickhit', 'claphit'], bw2 = (W - 16) / BTN.length, by = gy + R2 + 18;
    BTN.forEach((f, k) => { const cx = 8 + bw2 * (k + .5); K.push({ t: 'dash', kind: 'btn', fx: { f }, still: true, id: 'db' + f, cx, cy: by, r: Math.min(13, bw2 * .38), col: FXC[f] || RAINB[k], pts: sq(cx - bw2 / 2, by - 17, bw2, 34) }); });
    const ly = by + 38, lw = (W - 16) / DLOOP.length;
    DLOOP.forEach((f, k) => { const cx = 8 + lw * (k + .5); K.push({ t: 'dash', kind: 'loopc', fx: { f }, still: true, id: 'dlp' + f, cx, cy: ly, r: Math.min(13, lw * .42), col: FXC[f] || RAINB[k], pts: sq(cx - lw / 2, ly - 16, lw, 32) }); });
    const kw = (W - 16) / 10, ks = Math.min(28, kw - 6);
    for (let k = 0; k < 10; k++) { const cx = 8 + kw * (k + .5), sy = ly + 30, cy2 = sy + ks + 6;
      K.push({ t: 'dash', kind: 'stairs', j: k, still: true, id: 'dst' + k, cx, cy: sy + ks / 2, s: ks, col: RAINB[k], pts: sq(cx - kw / 2, sy - 2, kw, ks + 4) });
      K.push({ t: 'dash', kind: 'chordk', j: k, still: true, id: 'dch' + k, cx, cy: cy2 + ks / 2, s: ks, col: RAINB[(k + 5) % 12], pts: sq(cx - kw / 2, cy2 - 2, kw, ks + 4) }); }
    S.bankB = ly + 30 + (ks + 6) * 2 + 4;
    if (S.own.sides && S.own.sides()) { const top = S.bankB + 14, bot = G.H - 70, n = 8, ph = Math.min(46, (bot - top - 6 * (n - 1)) / n), pw = 42;
      DDRUM.forEach((f, k) => { const y = top + k * (ph + 6); K.push({ t: 'dash', kind: 'side', fx: { f }, still: true, id: 'dsd' + f, cx: 6 + pw / 2, cy: y + ph / 2, w: pw, h: ph, col: RAINB[k], pts: sq(4, y, pw + 4, ph) }); });
      DPROG.map((p2, i) => ({ kind: 'sprog', prog: p2, col: RAINB[(i * 2 + 1) % 12] })).concat([{ kind: 'side', fx: { f: 'solo' }, col: FXC.solo }, { kind: 'side', fx: { f: 'flare' }, col: FXC.flare }]).forEach((o, k) => { const y = top + k * (ph + 6);
        K.push(Object.assign({ t: 'dash', still: true, id: 'dsr' + k, cx: W - 6 - pw / 2, cy: y + ph / 2, w: pw, h: ph, pts: sq(W - pw - 8, y, pw + 4, ph) }, o)); }); }
    K.push({ t: 'dash', kind: 'fold', still: true, id: 'dfold', cx: W / 2, cy: S.bankB + 12, pts: [[W / 2 - 44, S.bankB - 4], [W / 2 + 44, S.bankB - 4], [W / 2 + 44, S.bankB + 28], [W / 2 - 44, S.bankB + 28]] });   /* the handle */
    S.keys = K; S.top = []; S.stripY = y0; S.dashTop = y0 - 4; }
  function dashPress(k, p) { const D = def(), cs = snd(); MUS.M.flash[k.id] = 1;
    if (k.kind === 'fold' || k.kind === 'unfold') { store.set('dash_fold', k.kind === 'fold'); lay(); buzz(10); return; }
    if (k.kind === 'gpart') { toggled(MUS.layer(k.i, D)); MUS.M.flash['jl' + k.i] = 1; buzz(8); return; }
    if (k.kind === 'loopc' || (k.kind === 'side' && GROOVE[k.fx.f])) { const was = fxOn(k.fx); fxPlay(k.fx); toggled(fxOn(k.fx), was); buzz(10); return; }
    /* steps and chords: press again quickly and each press climbs a step higher (a crescendo); hold one and it keeps going as a loop of two notes, it and the next one up */
    if (k.kind === 'stairs' || k.kind === 'chordk') { const now = performance.now(), r = S.rep[k.id] || { t: 0, n: 0 }; r.n = now - r.t < 600 ? r.n + 1 : 0; r.t = now; S.rep[k.id] = r;
      const d = (k.j + r.n) % 10, o = (k.j >= 5 ? 1 : 0) + Math.floor((k.j % 5 + r.n) / 5);
      if (k.kind === 'stairs') { const sh = RISE[k.j % RISE.length]; MUS.rise(d % 5, Math.min(2, o), cs.v, sh, D, k.id); buzz(6); return { kind: 'n', v: cs.v, pat: `${d % 10}.${(d + 1) % 10}.`.repeat(4), oct: Math.min(1, o), gain: .45 }; }
      MUS.chord((k.j + r.n) % 6, D, k.j >= 6 ? cs.a : cs.c, k.id, k.j >= 6); buzz(6); return { kind: 'c', v: k.j >= 6 ? cs.a : cs.c, deg: (k.j + r.n) % 6, pat: 'x...x...x...x...', gain: .42 }; }
    if (k.kind === 'sprog') { const was = BMOD.prog; BMOD.prog = BMOD.prog === k.prog ? null : k.prog; if (!MUS.live()) MUS.layer(2, D); toggled(!!BMOD.prog, !!was); MUS.ui(); buzz(10); return; }
    if (k.kind === 'btn' || k.kind === 'side') { fxPlay(k.fx); buzz(8); } }
  function dashDrag() {}
  function gauge(c, k, val, ticks, red) { const { cx, cy, r } = k, A0 = Math.PI * .75, span = Math.PI * 1.5;
    c.save(); const ring = c.createLinearGradient(cx, cy - r, cx, cy + r); ring.addColorStop(0, '#e9edf2'); ring.addColorStop(.5, '#6b717c'); ring.addColorStop(1, '#c9ced6'); c.fillStyle = ring; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();   /* chrome bezel */
    const face = c.createRadialGradient(cx, cy - r * .3, r * .1, cx, cy, r * .92); face.addColorStop(0, '#24262e'); face.addColorStop(1, '#0b0c10'); c.fillStyle = face; c.beginPath(); c.arc(cx, cy, r * .9, 0, TAU); c.fill();
    if (red) { c.strokeStyle = 'rgba(255,59,78,.85)'; c.lineWidth = r * .08; c.beginPath(); c.arc(cx, cy, r * .76, A0 + span * .8, A0 + span); c.stroke(); }
    for (let i = 0; i <= ticks; i++) { const a = A0 + span * i / ticks, big = i % 2 === 0; c.strokeStyle = big ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = big ? 2 : 1; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * (big ? .66 : .72), cy + Math.sin(a) * r * (big ? .66 : .72)); c.lineTo(cx + Math.cos(a) * r * .82, cy + Math.sin(a) * r * .82); c.stroke(); }
    if (val != null) { const na = A0 + span * Math.max(0, Math.min(1, val)); c.shadowColor = '#ff3b4e'; c.shadowBlur = 8; c.strokeStyle = '#ff3b4e'; c.lineWidth = Math.max(2, r * .05); c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - Math.cos(na) * r * .12, cy - Math.sin(na) * r * .12); c.lineTo(cx + Math.cos(na) * r * .78, cy + Math.sin(na) * r * .78); c.stroke(); c.shadowBlur = 0;
      c.fillStyle = '#c9ced6'; c.beginPath(); c.arc(cx, cy, r * .09, 0, TAU); c.fill(); } c.restore(); }
  const loopMark = (c, x, y, s, col) => { c.save(); c.strokeStyle = col; c.lineWidth = Math.max(1.6, s * .2); c.lineCap = 'round'; c.beginPath(); c.arc(x, y, s * .75, -Math.PI * .1, Math.PI * 1.6); c.stroke(); c.beginPath(); c.moveTo(x + s * .75, y - s * .45); c.lineTo(x + s * .8, y + s * .1); c.lineTo(x + s * .3, y - s * .05); c.stroke(); c.restore(); };   /* the loop sign, as on the Keyboard */
  const stairMark = (c, x, y, s, col) => { c.save(); c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * .1); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .4, y + s * .25); c.lineTo(x - s * .13, y + s * .25); c.lineTo(x - s * .13, y); c.lineTo(x + s * .13, y); c.lineTo(x + s * .13, y - s * .25); c.lineTo(x + s * .4, y - s * .25); c.stroke(); c.restore(); };
  const chordMark = (c, x, y, s, col) => { c.save(); c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * .09); c.lineCap = 'round'; c.beginPath(); [-1, 0, 1].forEach(d => { c.moveTo(x - s * .32, y + d * s * .17); c.lineTo(x + s * .32, y + d * s * .17); }); c.stroke(); c.restore(); };
  function dialScore(c, bt, sco, ks) { gauge(c, bt, null, 0, false); const fill = sco.mult >= 3 ? 16 : sco.streak % 16, live = MUS.live(), ph = B.on && AC ? (((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1 : 1;
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i / 16 * TAU, x = bt.cx + Math.cos(a) * bt.r * .74, y = bt.cy + Math.sin(a) * bt.r * .74, on = i < fill, col = sco.mult >= 3 ? '#ff3df0' : sco.mult === 2 ? '#ffe14d' : '#7dffb0';   /* the streak: lights filling the ring */
      c.save(); c.fillStyle = on ? col : 'rgba(255,255,255,.12)'; if (on) { c.shadowColor = col; c.shadowBlur = 8; } c.beginPath(); c.arc(x, y, bt.r * .055, 0, TAU); c.fill(); c.restore(); }
    if (live) { c.save(); c.globalAlpha = .15 + (1 - ph) * .25; c.fillStyle = '#ff3df0'; c.beginPath(); c.arc(bt.cx, bt.cy, bt.r * .55, 0, TAU); c.fill(); c.restore(); }   /* the beat, pulsing behind the number */
    txt(c, sco.score.toLocaleString('en-US'), bt.cx, bt.cy - bt.r * .02, { s: Math.round(bt.r * (sco.score > 9999 ? .26 : .32)), w: 900, c: '#fff' });
    txt(c, sco.mult > 1 ? '×' + sco.mult : 'points', bt.cx, bt.cy + bt.r * .3, { s: 10, w: 800, c: sco.mult > 1 ? '#ffe14d' : 'rgba(255,255,255,.6)' });
    if (sco.left != null) { const t = Math.ceil(sco.left); txt(c, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, bt.cx, bt.cy + bt.r * .55, { s: 11, w: 800, c: t <= 10 ? '#ff5d73' : '#fff' }); }
    drawRest(c, ks); }
  function drawStrip(c) { const W = G.W, y = S.stripY, car = S.own.speed ? S.own.speed() : { kmh: 0, m: 0 }, sco = S.own.score ? S.own.score() : null;
    c.save(); const pg = c.createLinearGradient(0, y - 4, 0, y + 34); pg.addColorStop(0, '#22252d'); pg.addColorStop(1, '#0d0e12'); c.fillStyle = pg; rr(c, 6, y - 2, W - 12, 34, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.2; c.stroke(); c.restore();
    txt(c, `${Math.round(car.kmh)} km/h · ${(car.m / 1000).toFixed(2)} km`, 18, y + 15, { s: 13, w: 800, c: '#fff', a: 'left' });
    if (sco) txt(c, `${sco.score.toLocaleString('en-US')}${sco.mult > 1 ? ' ×' + sco.mult : ''}${sco.left != null ? ' · ' + Math.floor(Math.ceil(sco.left) / 60) + ':' + String(Math.ceil(sco.left) % 60).padStart(2, '0') : ''}`, W - 18, y + 15, { s: 13, w: 800, c: '#ffe14d', a: 'right' });
    c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2 - 8, y + 12); c.lineTo(W / 2, y + 19); c.lineTo(W / 2 + 8, y + 12); c.stroke(); c.restore(); }   /* a chevron: pull the dash back down */
  function drawDash(c) { if (folded()) return drawStrip(c); const W = G.W, top = S.dashTop, bot = S.bankB, ks = S.keys, sp = ks[0], bt = ks[1];
    /* the dash itself: a wide moulded panel with a hood over each big dial */
    c.save(); const pg = c.createLinearGradient(0, top, 0, bot); pg.addColorStop(0, '#2a2d36'); pg.addColorStop(.25, '#17191f'); pg.addColorStop(1, '#0b0c10'); c.fillStyle = pg;
    c.beginPath(); c.moveTo(0, bot + 10); c.lineTo(0, sp.cy - 4); c.quadraticCurveTo(sp.cx - sp.r * 1.1, top - 6, sp.cx, top - 6); c.quadraticCurveTo(sp.cx + sp.r * 1.2, top - 6, sp.cx + sp.r * 1.35, sp.cy - sp.r * .55);
    c.quadraticCurveTo(W / 2, sp.cy - sp.r * .85, bt.cx - bt.r * 1.35, bt.cy - bt.r * .55); c.quadraticCurveTo(bt.cx - bt.r * 1.2, top - 6, bt.cx, top - 6); c.quadraticCurveTo(bt.cx + bt.r * 1.1, top - 6, W, bt.cy - 4); c.lineTo(W, bot + 10); c.quadraticCurveTo(W / 2, bot + 26, 0, bot + 10); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    /* the speedometer: the car's speed and the distance driven */
    const car = S.own.speed ? S.own.speed() : { kmh: 0, m: 0 }; gauge(c, sp, car.kmh / 240, 12, true);
    txt(c, String(Math.round(car.kmh)), sp.cx, sp.cy + sp.r * .36, { s: Math.round(sp.r * .28), w: 800, c: '#fff' }); txt(c, 'km/h', sp.cx, sp.cy + sp.r * .58, { s: 8, w: 700, c: 'rgba(255,255,255,.6)' });
    c.save(); c.fillStyle = '#0a0b0e'; rr(c, sp.cx - sp.r * .42, sp.cy + sp.r * .68, sp.r * .84, sp.r * .24, 3); c.fill(); c.restore(); txt(c, (car.m / 1000).toFixed(2) + ' km', sp.cx, sp.cy + sp.r * .8, { s: 9, w: 800, c: '#7dffb0' });
    /* the beat lights: a ring of sixteen that runs round with the music */
    const sco = S.own.score ? S.own.score() : null; if (sco) return dialScore(c, bt, sco, ks);   /* Joyride: the right dial keeps the score */
    gauge(c, bt, null, 0, false); const n16 = B.on && AC ? Math.floor(((AC.currentTime - B.start) / (60 / B.bpm / 4)) % 16 + 16) % 16 : -1, live = MUS.live();
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i / 16 * TAU, x = bt.cx + Math.cos(a) * bt.r * .68, y = bt.cy + Math.sin(a) * bt.r * .68, on = live && n16 >= 0 && ((n16 - i + 16) % 16) < 3, head = live && i === n16;
      c.save(); c.fillStyle = on ? RAINB[i % 12] : 'rgba(255,255,255,.12)'; if (on) { c.shadowColor = RAINB[i % 12]; c.shadowBlur = head ? 14 : 6; } c.globalAlpha = head ? 1 : on ? .6 : 1; c.beginPath(); c.arc(x, y, bt.r * (i % 4 === 0 ? .085 : .06), 0, TAU); c.fill(); c.restore(); }
    const pulse = live && n16 >= 0 ? (n16 % 4 === 0 ? 1 : .3) : 0; c.save(); c.globalAlpha = .25 + pulse * .6; c.fillStyle = '#ff3df0'; c.shadowColor = '#ff3df0'; c.shadowBlur = 16 * pulse; c.beginPath(); c.arc(bt.cx, bt.cy, bt.r * .2, 0, TAU); c.fill(); c.restore();
    txt(c, live ? String(Math.round(B.bpm)) : '', bt.cx, bt.cy + bt.r * .45, { s: 10, w: 800, c: 'rgba(255,255,255,.7)' });
    drawRest(c, ks); }
  function drawRest(c, ks) { const ph = B.on && AC ? (((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1 : 0;
    ks.forEach(k => { const fl = MUS.flash(k.id);
      if (k.kind === 'fold') { c.save(); c.fillStyle = '#17191f'; rr(c, k.cx - 30, k.cy - 9, 60, 20, 10); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(k.cx - 7, k.cy + 4); c.lineTo(k.cx, k.cy - 3); c.lineTo(k.cx + 7, k.cy + 4); c.stroke(); c.restore(); }   /* the handle: fold the dash away */
      else if (k.kind === 'gpart') { const on = MUS.live() && MUS.layerOn(k.i); gauge(c, k, on ? .35 + .4 * Math.abs(Math.sin(G.t * 3 + k.i)) * (1 - ph * .5) : .02, 6, false);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = on ? .55 : .15 + fl * .5; c.fillStyle = k.col; c.beginPath(); c.arc(k.cx, k.cy, k.r * .88, 0, TAU); c.fill(); c.restore(); txt(c, ['Drums', 'Bass', 'Chords', 'Tune'][k.i], k.cx, k.cy + k.r * .5, { s: 8, w: 800, c: on ? '#fff' : 'rgba(255,255,255,.7)' }); }
      else if (k.kind === 'btn') { c.save(); const g2 = c.createRadialGradient(k.cx - 3, k.cy - 4, 1, k.cx, k.cy, k.r + 3); g2.addColorStop(0, '#e9edf2'); g2.addColorStop(1, '#5c626d'); c.fillStyle = g2; c.beginPath(); c.arc(k.cx, k.cy, k.r + 3, 0, TAU); c.fill();
        c.fillStyle = '#16181e'; c.beginPath(); c.arc(k.cx, k.cy, k.r, 0, TAU); c.fill(); c.restore(); fxIcon(c, k.fx.f, k.cx, k.cy, k.r * .55, fl > .05 ? '#fff' : k.col); }
      else if (k.kind === 'loopc') { const on = fxOn(k.fx); c.save(); c.shadowColor = k.col; c.shadowBlur = on ? 12 : fl * 12; c.fillStyle = on ? k.col : '#101218'; c.beginPath(); c.arc(k.cx, k.cy, k.r, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = k.col; c.lineWidth = 1.8; c.stroke(); c.restore(); loopMark(c, k.cx, k.cy, k.r * .62, on ? '#14101f' : k.col); }
      else if (k.kind === 'stairs' || k.kind === 'chordk') { const held = !!S.latch[k.id]; c.save(); c.fillStyle = fl > .05 || held ? k.col : '#101218'; c.globalAlpha = held ? .7 + .2 * Math.sin(G.t * 6 + k.j) : fl > .05 ? .45 + fl * .5 : 1; rr(c, k.cx - k.s / 2, k.cy - k.s / 2, k.s, k.s, 6); c.fill(); c.globalAlpha = 1; c.strokeStyle = k.col; c.lineWidth = 1.5; c.stroke(); c.restore();
        (k.kind === 'stairs' ? stairMark : chordMark)(c, k.cx, k.cy, k.s, fl > .3 ? '#fff' : k.col); }
      else if (k.kind === 'side' || k.kind === 'sprog') { const on = k.kind === 'sprog' ? BMOD.prog === k.prog : !!GROOVE[k.fx.f] && fxOn(k.fx); c.save(); c.fillStyle = on ? k.col : 'rgba(16,18,24,.85)'; c.shadowColor = k.col; c.shadowBlur = on ? 12 : fl * 12; rr(c, k.cx - k.w / 2, k.cy - k.h / 2, k.w, k.h, 10); c.fill(); c.shadowBlur = 0; c.strokeStyle = k.col; c.lineWidth = 1.8; c.stroke(); c.restore();
        const ic = on ? '#14101f' : k.col; if (k.kind === 'sprog') chordMark(c, k.cx, k.cy, k.h * .8, ic); else if (GROOVE[k.fx.f]) loopMark(c, k.cx, k.cy, Math.min(k.w, k.h) * .34, ic); else fxIcon(c, k.fx.f, k.cx, k.cy, k.h * .22, ic); } }); }
  function layOwn() { if (S.own.dash) return layDash(); if (S.own.strip) return layStrip(); if (S.own.bare) { S.keys = []; S.top = []; S.stripY = 0; S.bankB = 0; return; }   /* the game's own keys are the whole keyboard */
    if (S.emb) { const y = (G.hudY || 64) - 8; S.keys = []; S.top = []; S.stripY = y; S.bankB = G.H * (S.own.kbBottom || .475); S.emb.start({ x: 10, y, w: G.W - 20, h: S.bankB - y }, S.own.embedOpt); return; }   /* the real Hexagons keyboard across the top */
    if (S.own.kb) return layKb(); const d = 38, gp = 6, y0 = (G.hudY || 64) - 15, row2 = y0 + d + 8, n2 = FX.length - 3, x2 = (G.W - (n2 * d + (n2 - 1) * gp)) / 2; S.keys = [];
    S.top = PADC.map((col, i) => ({ i, col, x: 8 + i * (d + gp), y: y0, w: d, h: d }))
      .concat(FX.slice(0, 3).map((q, k) => ({ fx: q, col: FXC[q.f], x: G.W - 8 - (3 - k) * (d + gp) + gp, y: y0, w: d, h: d })))
      .concat(FX.slice(3).map((q, k) => ({ fx: q, col: FXC[q.f], x: x2 + k * (d + gp), y: row2, w: d, h: d })));
    S.stripY = y0; S.bankB = row2 + d; }
  let fxT = []; const fxStop = () => { fxT.forEach(clearTimeout); fxT = []; };
  const grooveOf = f => typeof GROOVE[f] === 'function' ? GROOVE[f]() : GROOVE[f];
  const fxOn = q => q.m ? MUS.modOn(q.m) : GROOVE[q.f] ? MUS.riffOn('jfx' + q.f + 0) : false;
  function fxPlay(q) { const D = def(), cs = snd(); MUS.M.flash['jfx' + q.f] = 1; JAM.press('jfx' + q.f);
    if (q.m) return MUS.modToggle(q.m);   /* a beat-changer: the song turns minor, takes a gospel turn, or lifts a key */
    if (GROOVE[q.f]) return grooveOf(q.f).forEach((sp, i) => { const s2 = Object.assign({}, sp); if (!KIT[s2.v]) s2.v = 'shaker'; MUS.riff('jfx' + q.f + i, D, s2); });   /* a percussion part joins the beat, or leaves it */
    if (q.f === 'solo') return MUS.solo('lyric', 0, D, cs.v);
    if (q.f === 'flare') return MUS.solo('flare', 0, D, cs.a);
    if (q.f === 'strike' || q.f === 'spare') return MUS.solo(q.f, 0, D, q.f === 'strike' ? cs.v : cs.a);   /* a long run, a short flourish */
    if (q.f === 'swell') { MUS.chordHere(KIT.pad ? 'pad' : cs.c, { roll: true, gain: 1.1, fk: 'jfxswell' }); return MUS.chordHere(cs.c, { oct: 1, gain: .6, fk: 'jfxswell' }); }
    if (q.f === 'drop') return MUS.hit(4, D, KIT.sub ? 'sub' : 'sbass', -2, 'jfxdrop', 2, true);
    if (q.f === 'sparkle') return MUS.rise((Math.random() * 5) | 0, 1, KIT.bell ? 'bell' : cs.a, [0, 2, 4, 7, 9, 7], D, 'jfxsparkle');
    if (q.f === 'kickhit') return MUS.hit(0, D, KIT.k808 ? 'k808' : 'akick', 0, 'jfxkick', 1.8, true);
    if (q.f === 'claphit') return MUS.hit(0, D, KIT.clap ? 'clap' : 'snap', 0, 'jfxclap', 1.6, true);
    if (q.f === 'rise') { const sh = RISE[(Math.random() * RISE.length) | 0]; return MUS.rise((Math.random() * 5) | 0, 0, cs.v, sh, D, 'jfxrise'); }   /* steps up through the notes, like the Keyboard's stepped keys */
    if (q.f === 'fill') { const bpm = B.on ? B.bpm : 110, st = 60 / bpm / 4 * 1000, seq = ['asnare', 'asnare', 'tom', 'asnare', 'tom', 'tom', 'asnare', 'akick'];   /* a drum fill: a bar's worth of snare and toms into the next bar */
      fxStop(); seq.forEach((v, i) => fxT.push(setTimeout(() => { try { MUS.hit(i === 7 ? 0 : 1, D, KIT[v] ? v : 'asnare', 0, 'jfxfill', i === 7 ? 1.3 : .8 + i * .05, true); } catch (e) {} }, i * st))); } }
  /* the build-up: starting on the next beat, a bar of snare that speeds up from quarters to thirty-seconds under notes climbing
     the chord, getting louder, and landing on the next bar with a kick and the full chord */
  function build(D, cs) { if (!AC) return; const bpm = B.on ? B.bpm : 110, sx = 60 / bpm / 4, beat = sx * 4, now = AC.currentTime, wait = B.on ? beat - (((now - B.start) % beat) + beat) % beat : 0, T = [];
    [0, 4, 8, 10, 12, 13, 14, 15, 15.5].forEach((q, i) => T.push([q, () => MUS.hit(1, D, 'asnare', 0, 'jfxrise', .55 + i * .07, true)]));
    for (let q = 0; q < 16; q += 2) T.push([q, () => MUS.hit(4 + q / 2, D, cs.v, q > 8 ? 1 : 0, 'jfxrise', .6 + q * .04, true)]);
    T.push([16, () => { MUS.hit(0, D, 'akick', 0, 'jfxrise', 1.4, true); MUS.chordHere(cs.c, { gain: 1.35, fk: 'jfxrise' }); MUS.hit(4, D, cs.v, 1, 'jfxrise', 1.1, true); }]);
    T.forEach(([q, f]) => fxT.push(setTimeout(() => { try { f(); } catch (e) {} }, (wait + q * sx) * 1000))); }
  /* the drums button: a choice of beats, each a full drum pattern that replaces the groove's own drums */
  const DRUMS = [{ n: 'Steady', k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, { n: 'Four on the floor', k: 'x...x...x...x...', s: '....x.......x...', sv: 'clap', h: '..x...x...x...x.', hv: 'ohh' },
    { n: 'Funk', k: 'x..x..x...x..x..', s: '....x..x.x..x...', h: 'xxxxxxxxxxxxxxxx', hg: .35 }, { n: 'Hip-hop', k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx' },
    { n: 'Half-time', k: 'x.........x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.' }, { n: 'One drop', k: '........x.......', s: '........x.......', sv: 'rim', h: '..x...x...x...x.' },
    { n: 'Afrobeat', k: 'x...x..x..x.x...', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', hv: 'shaker' }, { n: 'Breakbeat', k: 'x.x.......x.....', s: '....x..x.x..x..x', h: 'x.x.x.x.x.x.x.x.' },
    { n: 'Bossa', k: 'x..x..x.x..x..x.', s: 'x..x...x..x..x..', sv: 'rim', h: 'x.x.x.x.x.x.x.x.', hv: 'shaker' }, { n: 'Soft', k: 'x.......x.......', s: '....x.......x...', sv: 'rim', h: 'x.x.x.x.x.x.x.x.', hv: 'shaker', hg: .4 }];
  let drumI = -1;
  function drumSet(i) { ['k', 's', 'h'].forEach(t => { if (MUS.riffOn('jdr' + t)) MUS.riff('jdr' + t, def(), {}); }); drumI = i;
    if (i < 0) return MUS.ui(); const d = DRUMS[i], v = (x, f) => (x && KIT[x] ? x : f);
    if (MUS.live() && MUS.layerOn(0)) MUS.layer(0, def());   /* the groove's own drums step aside */
    MUS.riff('jdrk', def(), { kind: 'h', v: v('akick', 'kick'), pat: d.k, gain: .95 }); MUS.riff('jdrs', def(), { kind: 'h', v: v(d.sv, v('asnare', 'snare')), pat: d.s, gain: .75 }); MUS.riff('jdrh', def(), { kind: 'h', v: v(d.hv, v('chh', 'hat')), pat: d.h, gain: d.hg || .45 }); }
  function drumMenu(open) { const el = G.el; let m = el.querySelector('#gxdp'); if (!open) { if (m) m.classList.remove('on'); return; }
    if (!m) { m = document.createElement('div'); m.id = 'gxdp'; el.appendChild(m); m.addEventListener('pointerdown', e => e.stopPropagation());
      m.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) return drumMenu(false); const i = +b.dataset.dr; drumSet(drumI === i ? -1 : i); JAM.press('jdr' + i); MUS.M.flash.jl0 = 1; buzz(8); drumMenu(true); }); }
    m.innerHTML = `<div class="h"><b>Drums</b><span>pick a beat; tap it again to stop</span><button data-x="1" aria-label="Close">✕</button></div><div class="dl">${DRUMS.map((d, i) => `<button data-dr="${i}" class="${drumI === i ? 'on' : ''}">${d.n}</button>`).join('')}<button data-dr="-1" class="${drumI < 0 ? 'on' : ''}">No drums</button></div>`;
    m.classList.add('on'); }
  function fxIcon(c, f, cx, cy, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (f === 'bassl') { c.moveTo(cx - s, cy + s * .2); for (let k = 0; k <= 8; k++) c.lineTo(cx - s + k * s / 4, cy + s * .2 + Math.sin(k * 1.4) * s * .45 * (k % 2 ? 1 : -.4)); c.stroke(); c.beginPath(); c.arc(cx - s * .55, cy + s * .85, s * .2, 0, TAU); c.fill(); }   /* a bass line: a low wave */
    else if (f === 'comp') { [-.6, 0, .6].forEach(dx => { c.beginPath(); c.moveTo(cx + dx * s, cy - s * .75); c.lineTo(cx + dx * s, cy + s * .75); c.stroke(); [-.45, 0, .45].forEach(dy => { c.beginPath(); c.arc(cx + dx * s, cy + dy * s, s * .14, 0, TAU); c.fill(); }); }); }   /* chords on the offbeat: stacked notes */
    else if (f === 'arp') { c.moveTo(cx - s, cy + s * .6); c.lineTo(cx - s * .5, cy); c.lineTo(cx, cy - s * .6); c.lineTo(cx + s * .5, cy); c.lineTo(cx + s, cy + s * .6); c.stroke(); [-1, -.5, 0, .5, 1].forEach((dx, i) => { c.beginPath(); c.arc(cx + dx * s, cy + [.6, 0, -.6, 0, .6][i] * s, s * .14, 0, TAU); c.fill(); }); }   /* an arpeggio: notes up and down */
    else if (f === 'pad') { [-.45, 0, .45].forEach(dy => { c.moveTo(cx - s, cy + dy * s); c.bezierCurveTo(cx - s * .3, cy + dy * s - s * .3, cx + s * .3, cy + dy * s + s * .3, cx + s, cy + dy * s); }); c.stroke(); }   /* a pad: long soft waves */
    else if (f === 'bellm') { c.moveTo(cx - s * .7, cy + s * .5); c.quadraticCurveTo(cx - s * .6, cy - s * .9, cx, cy - s * .9); c.quadraticCurveTo(cx + s * .6, cy - s * .9, cx + s * .7, cy + s * .5); c.closePath(); c.stroke(); c.beginPath(); c.arc(cx, cy + s * .75, s * .18, 0, TAU); c.fill(); }   /* a bell */
    else if (f === 'tamb') { c.arc(cx, cy, s * .85, 0, TAU); c.stroke(); for (let a = 0; a < 6; a++) { c.beginPath(); c.arc(cx + Math.cos(a * TAU / 6) * s * .85, cy + Math.sin(a * TAU / 6) * s * .85, s * .16, 0, TAU); c.fill(); } }   /* a tambourine */
    else if (f === 'cow') { c.moveTo(cx - s * .5, cy - s * .8); c.lineTo(cx + s * .5, cy - s * .8); c.lineTo(cx + s * .8, cy + s * .8); c.lineTo(cx - s * .8, cy + s * .8); c.closePath(); c.stroke(); }   /* a cowbell */
    else if (f === 'minor' || f === 'gospel' || f === 'lift') { c.arc(cx, cy, s, -.4, TAU - 1.2); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .32, 0, TAU); c.fill();   /* a beat-changer: the circle with a dot */
      c.beginPath(); if (f === 'minor') { c.moveTo(cx - s * .5, cy + s * 1.25); c.lineTo(cx + s * .5, cy + s * 1.25); } else if (f === 'lift') { c.moveTo(cx - s * .4, cy - s * 1.05); c.lineTo(cx, cy - s * 1.45); c.lineTo(cx + s * .4, cy - s * 1.05); } else { c.arc(cx, cy, s * 1.35, Math.PI * 1.15, Math.PI * 1.85); } c.stroke(); }
    else if (f === 'strike') { [-1, 1].forEach(d => { c.moveTo(cx + d * s * .35 + s * .15, cy - s); c.lineTo(cx + d * s * .35 - s * .3, cy + s * .05); c.lineTo(cx + d * s * .35 + s * .05, cy + s * .05); c.lineTo(cx + d * s * .35 - s * .15, cy + s); }); c.stroke(); }   /* a double bolt: a long run */
    else if (f === 'spare') { c.arc(cx, cy, s * .55, Math.PI, 0); c.lineTo(cx + s * .55, cy + s * .5); c.stroke(); c.beginPath(); c.arc(cx + s * .55, cy + s * .55, s * .18, 0, TAU); c.fill(); }   /* a flourish */
    else if (f === 'swell') { c.moveTo(cx - s, cy + s * .5); c.quadraticCurveTo(cx, cy - s * 1.2, cx + s, cy + s * .5); c.moveTo(cx - s * .6, cy + s * .5); c.quadraticCurveTo(cx, cy - s * .5, cx + s * .6, cy + s * .5); c.stroke(); }   /* a swell */
    else if (f === 'drop') { c.moveTo(cx, cy - s); c.lineTo(cx, cy + s * .7); c.moveTo(cx - s * .55, cy + s * .15); c.lineTo(cx, cy + s * .75); c.lineTo(cx + s * .55, cy + s * .15); c.stroke(); }   /* a bass drop */
    else if (f === 'sparkle') { [[0, 0, 1], [-.6, -.55, .5], [.6, .5, .45]].forEach(([dx, dy, k]) => { c.moveTo(cx + dx * s, cy + dy * s - s * .5 * k); c.lineTo(cx + dx * s, cy + dy * s + s * .5 * k); c.moveTo(cx + dx * s - s * .5 * k, cy + dy * s); c.lineTo(cx + dx * s + s * .5 * k, cy + dy * s); }); c.stroke(); }   /* sparkles */
    else if (f === 'kickhit') { c.arc(cx, cy, s * .8, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, s * .3, 0, TAU); c.fill(); }   /* a kick drum */
    else if (f === 'claphit') { [-1, 1].forEach(k => { c.beginPath(); c.ellipse(cx + k * s * .3, cy + s * .1, s * .32, s * .7, k * .35, 0, TAU); c.stroke(); }); }   /* a clap */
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
  /* the game hears about each thing switched on or off (Car Racing counts them) */
  const toggled = (on, was) => { if (!S || !S.own || !S.own.onToggle) return; if (was && on) { S.own.onToggle(false); S.own.onToggle(true); } else S.own.onToggle(!!on); };
  const isLoop = k => k.kind === 'loop' || k.kind === 'loop2';
  const slides = k => !isLoop(k) && !['rise', 'solo', 'tp', 'part', 'fx', 'prog', 'skin', 'harm'].includes(k.kind);
  const center = k => [(k.pts[0][0] + k.pts[2][0]) / 2, (k.pts[0][1] + k.pts[2][1]) / 2];
  function play(k, slid) { const cs = snd(), D = def(), j = k.j; MUS.M.flash[k.id] = 1; JAM.press(k.id); let spec = null;
    if (G.cur && G.cur.onKey) G.cur.onKey(k, slid);   /* the game hears every key played (Star Blaster turns them into weapons) */
    const SP = [{}, { roll: true }, { bass: true }, { oct: 1 }, { oct: 1, roll: true }, { oct: -1, bass: true }];
    const note = (n, v, base, gain) => { const d = n % 5, o = Math.min(2, base + Math.floor(n / 5)); MUS.hit(4 + d, D, v, o, k.id, gain || 1.2); spec = { kind: 'n', v, pat: arpPat(d), oct: o, gain: .5 }; };
    const chord = (sp, v) => { MUS.chordHere(v, Object.assign({ gain: 1.1, fk: k.id }, sp)); spec = { kind: 'c', v, oct: sp.oct || 0, pat: sp.roll ? 'x..x..x...x.x...' : 'x...x...x...x...', gain: .55 }; };
    if (k.kind === 'tp') { if (!slid) tpPress(k.sub); return null; }
    if (k.kind === 'part') { if (!slid) { toggled(MUS.layer(k.i, D)); MUS.M.flash['jl' + k.i] = 1; } return null; }
    if (k.kind === 'prog') { if (slid) return null; const was = BMOD.prog; BMOD.prog = BMOD.prog === k.prog ? null : k.prog; if (!MUS.live()) MUS.layer(2, D); toggled(!!BMOD.prog, !!was); MUS.ui(); toast(BMOD.prog ? k.pn + ' chords' : 'Back to the beat\'s chords', 1100); return null; }
    if (k.kind === 'fx') { if (!slid) { const was = fxOn(k.fx); fxPlay(k.fx); if (GROOVE[k.fx.f]) toggled(fxOn(k.fx), was); } return null; }
    if (isLoop(k) && k.t === 'fr') { if (slid) return null; const f = frLoop(k); if (f.mod) MUS.modToggle(f.mod); else MUS.riff('jrl' + k.id, D, f.sp); return null; }
    if (isLoop(k)) { if (slid) return null; const sl = loopSlot(k); if (sl.mod) { MUS.modToggle(sl.mod); return null; } const sp = Object.assign({}, LOOPS[sl.li]); if (!KIT[sp.v]) sp.v = sp.kind === 'h' ? 'shaker' : cs.v; MUS.riff('jrl' + k.id, D, sp); return null; }
    if (k.kind === 'rise') { if (slid) return null; const sh = RISE[j % RISE.length], d = j % 5; MUS.rise(d, j % 10 >= 5 ? 1 : 0, cs.v, sh, D, k.id); return { kind: 'n', v: cs.v, pat: (sh.map(q => String(Math.min(9, d + q))).join('.') + '................').slice(0, 16), gain: .5 }; }
    if (k.kind === 'solo') { if (!slid) MUS.solo('lyric', 0, D, cs.v); return null; }
    if (k.t === 'fr') {   /* the Jam frame: notes climb each column; a held note keeps two notes going, one step apart */
      if (k.kind === 'skin') { if (!slid) frSkin(); return null; }
      if (k.kind === 'harm') { const d = k.j % 5; MUS.hit(4 + d, D, cs.v, 1, k.id, 1); MUS.hit(4 + (d + 2) % 5, D, cs.v, 1 + (d + 2 >= 5 ? 1 : 0), k.id, .9); return { kind: 'n', v: cs.v, pat: `${d}.${d + 2}.`.repeat(4), oct: 1, gain: .45 }; }
      if (k.kind === 'chord') { chord(SP[k.j % 6], k.zone === 'fan' ? cs.a : cs.c); return spec; }
      const hi = k.zone === 'right' || (k.zone === 'fan' && k.sd); note(k.j % 10, hi ? cs.a : cs.v, hi ? 1 : 0, 1.15); const a = k.j % 10; spec.pat = `${a}.${(a + 1) % 10}.`.repeat(4); return spec; }
    if (k.t === 'floor') { if (k.kind === 'bass') note(j % 10, KIT.upright ? 'upright' : cs.v, -1, 1.3); else if (k.kind === 'hi') note(j % 10, cs.v, 1); else if (k.kind === 'arp') note(j % 10, cs.a, 0);
      else if (k.kind === 'chord') chord(SP[j % 6], cs.c); else if (k.kind === 'roll') chord(Object.assign({}, SP[j % 6], { roll: true }), cs.a);
      else if (k.kind === 'low') note(j % 10, cs.v, 0, 1.15); else if (k.kind === 'pad') chord(SP[j % 6], KIT.pad ? 'pad' : cs.c); else if (k.kind === 'bell') note(j % 10, KIT.bell ? 'bell' : cs.a, 1, 1); }
    else if (k.t === 'gut') note(j % 15, k.side ? cs.a : cs.v, k.side ? 1 : 0, 1.1);   /* along the kerb: a step up the scale with every segment */
    else if (k.t === 'wall') { if (!k.lv) note(k.j + k.side * 3 + 2, cs.v, 1, 1.1); else chord(SP[(k.j + k.side * 3) % 6], cs.c); }
    else if (k.t === 'ceil') note(k.k + k.r * 2, cs.a, 0, 1.1);
    else if (k.t === 'hexk') { if (k.kind === 'roll') chord(Object.assign({}, SP[k.j % 6], { roll: true }), cs.c); else note(k.j, cs.v, 0, 1.15); }   /* the hexagon keyboard: notes up the scale, a row of rolled chords */
    else if (k.t === 'back') chord(SP[k.k % 6], KIT.pad ? 'pad' : cs.c);
    return spec; }
  const inPoly = (x, y, pts) => { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  const hit = p => { const K = S.own ? (S.own.dash ? S.own.keys() : S.own.keys().concat(S.keys)) : S.keys; for (let i = K.length - 1; i >= 0; i--) if (inPoly(p.x, p.y, K[i].pts)) return K[i];
    if (S.frame) { let best = null, bd = 14; for (const k of K) { const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]), d = Math.hypot(p.x - Math.max(Math.min(...xs), Math.min(p.x, Math.max(...xs))), p.y - Math.max(Math.min(...ys), Math.min(p.y, Math.max(...ys)))); if (d < bd) { bd = d; best = k; } } return best; }   /* the frame: a near miss still plays the key */
    if (!(S.own && S.own.moving !== undefined)) return null; let best = null, bd = 22; for (const k of K) { if (k.still) continue; const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]), d = Math.hypot(p.x - (Math.min(...xs) + Math.max(...xs)) / 2, p.y - (Math.min(...ys) + Math.max(...ys)) / 2); if (d < bd) { bd = d; best = k; } } return best; };   /* small moving keys: the nearest one within reach */
  const partsOff = () => !!(G.cur && G.cur.partsWithKeys && away());   /* a game can let the beat-parts strip go with the keyboard (the Kaleidoscope): no band, no touches, the space back to the game */
  const topHit = p => partsOff() ? null : S.top.find(t => p.x >= t.x - 3 && p.x <= t.x + t.w + 3 && p.y >= t.y - 3 && p.y <= t.y + t.h + 3);
  /* touches: a panel plays at once; sliding on plays each panel crossed; holding one still for 0.75 s keeps it going (tap again to stop) */
  function down(p, id) { if (!active()) return false; if (isFrame() && (away() || (S.sl || 0) > .3)) return false; if (S.own && ((S.own.modal && S.own.modal()) || (S.own.mine && S.own.mine(p)))) return false;   /* the game has a screen of its own up (Car Racing's clear-up) */ if (JAM.touch(p)) { S.ptr[id] = { none: true }; return true; }
    if (S.emb && S.emb.hit(p)) { S.emb.down(p, id); S.ptr[id] = { emb: true }; return true; }
    if (S.own && S.own.dash) { const dk = S.keys.find(k => k.pts.length && inPoly(p.x, p.y, k.pts)); if (dk) {
      if (S.latch[dk.id]) { MUS.riff('jlt' + dk.id, def(), S.latch[dk.id]); delete S.latch[dk.id]; toggled(false); S.ptr[id] = { none: true }; buzz(10); return true; }   /* a held step or chord: tap it to let go */
      const sp = dashPress(dk, p); S.ptr[id] = sp ? { k: dk.id, p0: p, at: p, moved: false, hold: performance.now(), spec: sp, dash: true } : { none: true }; return true; } }
    const tp = topHit(p); if (tp && tp.fx) { fxPlay(tp.fx); S.ptr[id] = { none: true }; buzz(9); return true; } if (tp && tp.i === 0 && S.own) { drumMenu(!(G.el.querySelector('#gxdp') || {}).classList?.contains('on')); S.ptr[id] = { none: true }; buzz(8); return true; } if (tp) { MUS.layer(tp.i, def()); MUS.M.flash['jl' + tp.i] = 1; JAM.press('jl' + tp.i); S.ptr[id] = { none: true }; buzz(8); return true; }
    const k = hit(p); if (!k) return false;
    if (S.latch[k.id]) { MUS.riff('jlt' + k.id, def(), S.latch[k.id]); delete S.latch[k.id]; toggled(false); S.ptr[id] = { none: true }; buzz(10); return true; }   /* a held key: tapping it lets it go */
    if (S.own && S.own.onTap && S.own.onTap(k)) { S.ptr[id] = { none: true }; buzz(12); return true; }
    const sp = play(k, false); S.ptr[id] = { k: k.id, p0: p, at: p, moved: false, hold: sp ? performance.now() : 0, spec: sp }; buzz(6); return true; }
  function move(p, id) { const P = S && S.ptr[id]; if (P && P.emb) return S.emb.move(p, id); if (P && P.drag) return dashDrag(P.drag, p); if (!P || P.none) return; P.at = p; if (!P.moved && Math.hypot(p.x - P.p0.x, p.y - P.p0.y) < (S.own && S.own.moving ? 6 : 16)) return; P.moved = true; P.hold = 0;   /* a resting finger wobbles a little: that is a hold, not a slide */
    const k = hit(p); if (k && k.id !== P.k && slides(k)) { play(k, true); P.k = k.id; buzz(3); } }
  function up(id) { if (S) { const P = S.ptr[id]; if (P && P.emb && S.emb) S.emb.up(null, id); delete S.ptr[id]; } }
  const owns = id => !!(S && S.ptr[id]);
  function step(dt) { if (!active()) return; { const to = away() ? 1 : 0, k = Math.min(1, (+dt > 0 ? +dt : .016) * 9), v = (+S.sl || 0) + (to - (+S.sl || 0)) * k; S.sl = Number.isFinite(v) && Math.abs(v - to) > .002 ? v : to; } JAM.tick(dt); if (S.emb) S.emb.step(dt); const now = performance.now();
    /* keys that move (the road's): a finger resting on the ground plays each key that slides in under it */
    if (S.own && S.own.moving) for (const id in S.ptr) { const P = S.ptr[id]; if (P.none || !P.at || P.hold) continue; const k = hit(P.at); if (k && !k.still && k.id !== P.k && slides(k)) { play(k, true); P.k = k.id; } }
    for (const id in S.ptr) { const P = S.ptr[id]; if (P.hold && now - P.hold > (S.own && S.own.moving && !P.dash ? 450 : 750)) { P.hold = 0; if (MUS.riff('jlt' + P.k, def(), P.spec)) { S.latch[P.k] = P.spec; buzz(14); toggled(true); if (!store.get('jam_holdtip')) { store.set('jam_holdtip', 1); toast('Held: it keeps playing. Tap it again to stop', 1600); } } } } }
  /* ---------- drawing: dim room surfaces, then Pro Lanes panels (pale until played, lit in their colour) ---------- */
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const shade = (h, f) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) * f, g2 = ((n >> 8) & 255) * f, b = (n & 255) * f; return `rgb(${r | 0},${g2 | 0},${b | 0})`; };
  function panel(c, k) { const sl = isLoop(k) ? loopSlot(k) : null, on = sl ? (sl.mod ? MUS.modOn(sl.mod) : MUS.riffOn('jrl' + k.id)) : false, ctlOn = k.kind === 'prog' ? BMOD.prog === k.prog : k.kind === 'part' ? MUS.live() && MUS.layerOn(k.i) : k.kind === 'fx' ? fxOn(k.fx) : k.kind === 'tp' && k.sub === 'play' ? [0, 1, 2, 3].some(i => MUS.live() && MUS.layerOn(i)) : false, lit = !!S.latch[k.id] || ctlOn, fl = Math.max(MUS.flash(k.id), MUS.flash(k.kind === 'fx' ? 'jfx' + k.fx.f : ''), on ? .45 + .25 * Math.sin(G.t * 6 + k.j) : 0);
    c.save(); poly(c, k.pts); if (k.glow) { c.globalAlpha = .3 + fl * .55; c.fillStyle = k.col; c.fill(); c.globalAlpha = .9; c.strokeStyle = k.col; c.lineWidth = k.lw || 1.6; c.stroke(); c.globalAlpha = 1; }   /* a glowing key (the road's): its own colour, brighter when played */
    else { c.globalAlpha = .46 + fl * .4; c.fillStyle = fl > .05 || lit ? k.col : k.t === 'ceil' ? '#fff6e2' : '#e8dccb'; c.fill(); c.globalAlpha = 1; c.strokeStyle = shade(k.col, .8); c.lineWidth = k.t === 'gut' ? 1 : 2; c.stroke(); }
    if (fl > .05 || lit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(fl * .5, lit ? .3 : 0); c.fillStyle = k.col; c.fill(); c.globalCompositeOperation = 'source-over'; }
    const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * (k.glow ? .2 : .24);
    if ((k.kind === 'part' || k.kind === 'fx') && r < 3) { c.restore(); return; }
    if (k.kind === 'part' || k.kind === 'fx') { const ic = lit || (k.loopMark && fxOn(k.fx)) ? '#14101f' : k.col, sz = Math.max(6, r * 1.05); if (k.loopMark) loopMark(c, mx, my, sz * .9, ic); else if (k.kind === 'fx') fxIcon(c, k.fx.f, mx, my, sz, ic);   /* a loop wears the loop circle */ else topIcon(c, k.i, mx, my, sz * .95, ic); c.restore(); return; }
    if (k.kind === 'prog') { c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = lit ? '#14101f' : '#fff'; c.font = `800 ${Math.max(8, Math.min(10, r * .7))}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.pn, mx, my + 1); c.restore(); return; }
    if (k.kind === 'tp') { c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = lit || k.sub === 'play' ? '#fff' : k.col; c.font = `800 ${k.sub === 'play' ? 13 : 16}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const nm = (STYLES.find(q => q.id === def()) || STYLES[0]).n; c.fillText({ prev: '‹', next: '›', slow: '−', fast: '+', tempo: (TEMPO[store.get('tempo', 0) || 0] || TEMPO[0])[0], play: nm }[k.sub], mx, my + 1); c.restore(); return; }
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
  function drawTop(c) { const W = G.W; if (S.own.modal && S.own.modal()) return;   /* the game's own screen covers it */
    if (S.own.dash) return drawDash(c);
    if (S.own.strip) { c.save(); c.fillStyle = 'rgba(12,10,24,.72)'; c.fillRect(0, S.stripY - 6, W, S.bankB - S.stripY + 12); c.restore(); S.keys.forEach(k => panel(c, k)); return; } if (S.own.bare) return; if (S.emb) return S.emb.draw(c); if (S.own.kb) { c.save(); c.fillStyle = 'rgba(12,10,24,.35)'; c.fillRect(0, S.stripY - 4, W, S.bankB - S.stripY + 4); c.restore(); S.keys.forEach(k => panel(c, k)); return; } c.save(); c.fillStyle = 'rgba(12,10,24,.55)'; c.fillRect(0, S.stripY - 4, W, S.bankB - S.stripY + 10); c.restore();
    S.top.forEach(t => { const on = t.fx ? fxOn(t.fx) : (t.i === 0 && drumI >= 0) || (MUS.live() && MUS.layerOn(t.i)), fl = MUS.flash(t.fx ? 'jfx' + t.fx.f : 'jl' + t.i); c.save(); c.fillStyle = on ? t.col : 'rgba(30,24,50,.9)'; c.shadowColor = t.col; c.shadowBlur = on ? 12 : fl * 14; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : t.col; c.lineWidth = on ? 2 : 1.3; c.stroke(); if (fl > .02) { c.globalAlpha = fl * .5; c.fillStyle = t.col; c.fill(); c.globalAlpha = 1; }
      if (t.fx) fxIcon(c, t.fx.f, t.x + t.w / 2, t.y + t.h / 2, 8.5, on ? '#14101f' : t.col); else topIcon(c, t.i, t.x + t.w / 2, t.y + t.h / 2, 8, on ? '#14101f' : t.col); c.restore(); }); }
  /* the frame: see-through outlines that fill with their colour when played or held; knobs with a ring of beat lights */
  function frKey(c, k) { if (k.kind === 'part') { const on = MUS.live() && MUS.layerOn(k.i), fl = MUS.flash('jl' + k.i), cx = k.x + k.w / 2, cy = k.y + k.h / 2, r = k.w / 2; c.save(); c.fillStyle = on ? k.col : 'rgba(30,24,50,.9)'; c.shadowColor = k.col; c.shadowBlur = on ? 12 : fl * 12; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : k.col; c.lineWidth = on ? 2 : 1.4; c.stroke(); topIcon(c, k.i, cx, cy, r * .5, on ? '#14101f' : k.col); c.restore(); return; }
    if (k.kind === 'skin') { c.save(); c.globalAlpha = .9; c.fillStyle = 'rgba(20,16,40,.85)'; poly(c, k.pts); c.fill(); c.strokeStyle = 'rgba(216,213,245,.5)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#e9e6ff'; const tx = '‹ ' + k.label + ' ›'; c.font = `800 ${Math.round(Math.min(k.h * .5, k.w / (tx.length * .56)))}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, k.x + k.w / 2, k.y + k.h / 2 + 1); c.restore(); return; }
    const sl = isLoop(k) ? frLoop(k) : null, on = sl ? (sl.mod ? MUS.modOn(sl.mod) : MUS.riffOn('jrl' + k.id)) : k.kind === 'fx' ? fxOn(k.fx) : false, lit = !!S.latch[k.id] || on,
      fl = Math.max(MUS.flash(k.id), k.kind === 'fx' ? MUS.flash('jfx' + k.fx.f) : 0);
    if (k.knob) return frKnob(c, k, lit, fl);
    c.save(); poly(c, k.pts); if (lit) { c.shadowColor = k.col; c.shadowBlur = 12; }
    const dim = S.compact && !lit && fl < .03 && k.kind !== 'loop';   /* Pinball: resting keys fade back so the table shows through (founder 15 Dec) */
    c.fillStyle = k.col; c.globalAlpha = lit ? .72 + .18 * Math.sin(G.t * 6 + k.j) : fl > .03 ? .15 + fl * .75 : dim ? .025 : .06; c.fill(); c.shadowBlur = 0;
    c.globalAlpha = lit || fl > .2 ? 1 : dim ? .4 : .75; c.strokeStyle = lit || fl > .4 ? '#fff' : k.col; c.lineWidth = dim ? 1.3 : 1.8; c.lineJoin = 'round'; c.stroke();
    if (k.kind !== 'note') { let mx = 0, my = 0; k.pts.forEach(q => { mx += q[0]; my += q[1]; }); mx /= k.pts.length; my /= k.pts.length; frIcon(c, k, mx, my, Math.min(k.w, k.h) * .3, lit || fl > .3); }
    c.restore(); }
  /* every kind of key wears the same picture in every skin, so it is known at a glance */
  function frIcon(c, k, x, y, r, on) { const col = on ? '#14101f' : k.col; c.globalAlpha = 1; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.5, r * .22); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (k.kind === 'fx') { c.arc(x, y, r * 1.05, 0, TAU); c.stroke(); fxIcon(c, k.fx.f, x, y, r * .55, col); }   /* an effect: a circle with its picture */
    else if (k.kind === 'rise') { c.moveTo(x - r, y + r * .6); c.lineTo(x - r * .33, y + r * .6); c.lineTo(x - r * .33, y); c.lineTo(x + r * .33, y); c.lineTo(x + r * .33, y - r * .6); c.lineTo(x + r, y - r * .6); c.stroke(); }   /* stairs */
    else if (k.kind === 'chord') { [-1, 0, 1].forEach(d => { c.moveTo(x - r, y + d * r * .5); c.lineTo(x + r, y + d * r * .5); }); c.stroke(); }   /* a chord: three lines */
    else if (k.kind === 'loop') { c.arc(x, y, r * .95, -.4, TAU - 1.2); c.stroke(); const f = frLoop(k), g = f.mod ? 'chord' : f.g, q = r * .42; c.beginPath();   /* a loop: the loop circle, with what it plays inside */
      if (g === 'step') { c.moveTo(x - q, y + q * .6); c.lineTo(x - q * .33, y + q * .6); c.lineTo(x - q * .33, y); c.lineTo(x + q * .33, y); c.lineTo(x + q * .33, y - q * .6); c.lineTo(x + q, y - q * .6); c.stroke(); }
      else if (g === 'chord') { [-1, 0, 1].forEach(d => { c.moveTo(x - q, y + d * q * .55); c.lineTo(x + q, y + d * q * .55); }); c.stroke(); }
      else { c.arc(x, y, q * .45, 0, TAU); c.fill(); } } }
  function frKnob(c, k, lit, fl) { const r = k.w / 2, cx = k.x + r, cy = k.y + r * 1.08, live = B.on && AC && MUS.live(), stp = live ? Math.floor((AC.currentTime - B.start) / (60 / B.bpm / 2)) % 8 : -1;
    c.save(); for (let i = 0; i < 8; i++) { const a = Math.PI + i * Math.PI / 7; c.globalAlpha = i <= stp ? .95 : .35; c.fillStyle = i <= stp || fl > .2 ? k.col : '#6a6390'; c.beginPath(); c.arc(cx + Math.cos(a) * r * .86, cy + Math.sin(a) * r * .86, Math.max(1.6, r * .09), 0, TAU); c.fill(); }   /* the beat lights */
    c.globalAlpha = .85; c.fillStyle = lit || fl > .1 ? k.col : 'rgba(38,33,74,.75)'; c.beginPath(); c.arc(cx, cy, r * .56, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = k.col; c.lineWidth = 2; c.stroke();
    fxIcon(c, k.fx.f, cx, cy, r * .26, lit || fl > .1 ? '#14101f' : '#fff'); c.restore(); }   /* the effect's picture in the middle of the knob */
  function drawParts(c) { const W = G.W;   /* along the top, over the game's score line: the beat parts, then the Jam strip */
    if (G.cur && G.cur.partsWithKeys) { const e = Number.isFinite(S.sl) ? S.sl : (away() ? 1 : 0); if (e > .999) return; if (e > .001) { c.save(); c.globalAlpha = 1 - e; c.translate(0, -60 * e); drawPartsNow(c); c.restore(); return; } }   /* slides up and away with the keys */
    drawPartsNow(c); }
  function drawPartsNow(c) { const W = G.W;
    c.save(); c.fillStyle = 'rgba(12,10,24,.88)'; c.fillRect(0, S.stripY - 4, G.cur && G.cur.frameOpt && G.cur.frameOpt.partsOnly ? S.stripX : W, 42); c.restore();   /* partsOnly (Star Blaster): the band ends after the parts, so the game's score and lives stay in view */
    S.top.forEach(t => { const on = MUS.live() && MUS.layerOn(t.i), fl = MUS.flash('jl' + t.i); c.save(); c.fillStyle = on ? t.col : 'rgba(30,24,50,.9)'; c.shadowColor = t.col; c.shadowBlur = on ? 12 : fl * 12; rr(c, t.x, t.y, t.w, t.h, t.h / 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = on ? '#fff' : t.col; c.lineWidth = on ? 2 : 1.3; c.stroke(); topIcon(c, t.i, t.x + t.w / 2, t.y + t.h / 2, 8, on ? '#14101f' : t.col); c.restore(); });
    JAM.draw(c, S.stripY - 2, { x0: S.stripX, w: W - S.stripX - 8 }); }
  function draw(c) { if (!active()) return; if (S.own) return drawTop(c); if (S.frame) { const sl = Number.isFinite(S.sl) ? S.sl : 0; if (sl < .999) { const L = Math.max(...S.keys.filter(k => k.zone === 'left' || (k.kind === 'skin')).flatMap(k => k.pts.map(q => q[0])), 0) + 8, Rr = G.W - Math.min(...S.keys.filter(k => k.zone === 'right').flatMap(k => k.pts.map(q => q[0])), G.W) + 8, Tp = Math.max(...S.keys.filter(k => k.zone === 'top').flatMap(k => k.pts.map(q => q[1])), 0) + 8, e = sl * sl * (3 - 2 * sl);
      S.keys.forEach(k => { const z = k.zone || (k.kind === 'skin' ? 'bottom' : (k.x || k.pts[0][0]) < G.W / 2 ? 'left' : 'right'), dx = z === 'left' ? -L * e : z === 'right' ? Rr * e : 0, dy = z === 'top' ? -Tp * e : z === 'bottom' ? 90 * e : 0; if (!dx && !dy) return frKey(c, k); c.save(); c.globalAlpha = 1 - e * .6; c.translate(dx, dy); frKey(c, k); c.restore(); }); } return S.compact ? null : drawParts(c); }   /* sliding away: each zone leaves by its own edge */ const W = G.W, g = S.geo;
    c.save(); c.fillStyle = 'rgba(16,12,30,.42)'; poly(c, [[0, g.top], [W, g.top], [g.cx + g.it, g.yC], [g.cx - g.it, g.yC]]); c.fill();   /* the ceiling */
    c.fillStyle = 'rgba(16,12,30,.3)'; poly(c, [[0, g.top], [g.cx - g.it, g.yC], [g.cx - g.it, g.yF], [0, g.yO]]); c.fill(); poly(c, [[W, g.top], [g.cx + g.it, g.yC], [g.cx + g.it, g.yF], [W, g.yO]]); c.fill();   /* the side walls */
    c.fillStyle = 'rgba(16,12,30,.5)'; c.fillRect(g.cx - g.it, g.yC, g.it * 2, g.yF - g.yC); c.restore();   /* the back wall */
    S.keys.slice().sort((a, b) => b.z - a.z).forEach(k => panel(c, k));
    drawParts(c); }
  /* when the game's own round ends during a jam, a new round starts instead (the jam ends only after Wrap up) */
  function endRound(r) { if (!active() || JAM.wrapping) return false; S.round++; toast(`${r && r.head ? r.head + ' · ' : ''}new round, the jam goes on`, 2200); setTimeout(() => { if (active()) { G.cur.start(G); G.cur.lay && G.cur.lay(); } }, 900); return true; }
  /* what is switched on, and switching it off (Car Racing's clear-up) */
  const isOnK = k => !!S && (!!S.latch[k.id] || (k.kind === 'part' && MUS.live() && MUS.layerOn(k.i)) || (k.kind === 'fx' && !!GROOVE[k.fx.f] && fxOn(k.fx)));
  function offK(k) { if (!S || !isOnK(k)) return; if (S.latch[k.id]) { MUS.riff('jlt' + k.id, def(), S.latch[k.id]); delete S.latch[k.id]; toggled(false); return; } play(k, false); }
  /* test hooks: a level meter on the loops' bus, and the instruments that exist */
  const _meter = () => { audioInit(); const a = AC.createAnalyser(); a.fftSize = 2048; MUS._bus('riffs').connect(a); return a; }, _voices = () => Object.keys(KIT);
  return { _meter, _voices, _loop: k => frLoop(k), folded, isOn: isOnK, off: offK, latched: id => !!(S && S.latch[id]), held: () => (S ? Object.values(S.ptr).filter(P => P.k).map(P => P.k).concat(Object.keys(S.latch)) : []), panel: (c, k) => S && panel(c, k), play: k => S && (MUS.M.flash[k.id] = 1, play(k, false)), ON, has, enabled, active, start, stop, lay, down, move, up, owns, step, draw, endRound, keys: () => (S ? (isFrame() && away() ? [] : S.keys) : []), away, slide, isFrame, tops: () => (S ? S.top : []) };
})();
window.__aud = () => ({ AC, OUT: typeof OUT !== 'undefined' ? OUT : null, KIT: typeof KIT !== 'undefined' ? KIT : null });   /* test hook: the audio output, for the loop meter */
