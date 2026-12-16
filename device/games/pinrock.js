/* ======================= Rock Arena: MindSpin's flagship pinball machine (founder approved the design, 15 Dec 2026) =======================
   A stadium concert you play. Its own geometry, mechanics, rules and music; it reuses only engines (physics primitives from
   pinball.js through PINKIT, the 3D renderer through PIN3D, the music engine MUS, the Jam frame STAGE).
   Four levels:  −1 two tunnels under the table · 0 the stage floor · 1 the drum riser (own walls, drums, cymbals, two mini flippers)
                 and the rotating stage deck (magnet locks) · 2 the Guitar Neck and Light Rig ramps.
   Five flippers: two at the bottom, the upper right (fed by the right orbit), two mini flippers on the riser.
   A game is one concert of 8 stages (Soundcheck → Stadium Takeover). Pinball.js hands every call to this file when the Rock
   Arena table is picked, so the other tables are untouched. Table units: 500 across, 1000 down; ball radius 14 or 18. */
const PINROCK = (() => {
  const DEV = () => { try { return /[?&#]fps\b/.test(location.search + location.hash) || !!store.get('dev_fps', false); } catch (e) { return false; } };   /* the fps counter: developer mode only (add ?fps to the link) */
  const W0 = 500, H0 = 1000, UP = -.48, mini = { REST: .5, UP: -.55 };
  let T = null, st = null;
  const BR = () => (store.get('pin_ball', 0) ? 18 : 14);
  const MU = () => G.gm >= 1, JAM = () => G.gm === 2 && STAGE.active(), grv = () => (G.gm === 2 ? store.get('mus_groove', 'rock') : 'rock');
  let REST = .6;   /* gentler on Easy (see PINPRO) */
  const D = () => [{ g: .95, save: 30, flip: 1.15, tilt: 3.4, door: .55, hurry: 35 }, { g: 1.1, save: 14, flip: 1, tilt: 2.6, door: .4, hurry: 26 }, { g: 1.28, save: 6, flip: .94, tilt: 2, door: .3, hurry: 18 }][G.diff | 0];
  const STAGES = [['SOUNDCHECK', 'Spell R-O-C-K and hit the 3 amps'], ['OPENING ACT', '4 ramp shots'], ['DRUM SOLO', 'On the riser: 20 drum hits and crash the cymbals'], ['GUITAR SOLO', 'Climb all 26 frets on the Guitar Neck'],
    ['BATTLE OF THE BANDS', 'Alternate left and right shots'], ['HEADLINER', 'Lock 3 balls on the stage'], ['ENCORE', 'Hit the Spotlight before the crowd stops'], ['STADIUM TAKEOVER', 'Every shot is a jackpot']];
  const SCOL = ['#3ef3ff', '#7dffb0', '#ffd23e', '#ff9f43', '#ff5d73', '#ff5df0', '#b48cff', '#ffffff'];

  /* ---------- the table ---------- */
  function arc(cx, cy, r, a0, a1, n) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
  function build() { REST = [.48, .6, .6][G.diff | 0]; const br = BR(), segs = [], rseg = [], walls = [];
    const wall = (pts, o = {}, L = segs) => { for (let i = 1; i < pts.length; i++) L.push(Object.assign({ a: pts[i - 1], b: pts[i], e: .45 }, o)); walls.push({ pts, k: o.k || 'rail', lv: L === rseg ? 1 : 0 }); return pts; };
    const outer = wall([[10, 995], [10, 90], ...arc(90, 90, 80, Math.PI, Math.PI * 1.5, 10).slice(1), [446, 10], ...arc(446, 60, 50, -Math.PI / 2, 0, 8).slice(1), [496, 995]], { k: 'outer' });
    wall([[458, 995], [458, 100]], { k: 'lane' }); const gate = { a: [458, 100], b: [496, 84], e: .3, gate: true }; segs.push(gate);
    wall([[416, 460], [416, 160]]);
    wall([[458, 465], [440, 505]], { k: 'guide', e: .25 });                /* the orbit exit tips the ball onto the middle of the upper flipper */                                           /* right orbit wall: the lane above the upper flipper */
    [270, 310, 350, 390].forEach(x => wall([[x, 60], [x, 110]], { k: 'post' }));   /* Count-In lane posts */
    const riserP = [[60, 300], [60, 110], [105, 55], [200, 55], [200, 290], [175, 322], [85, 322]];
    wall([...riserP, riserP[0]], { k: 'riser' });                            /* the riser's footprint on the stage floor */
    wall([[60, 300], [60, 560]]); wall([[10, 600], [70, 650]], { e: .3 });   /* left orbit lane, and its exit onto the inlane */
    const stack = [[375, 460], [375, 342], [416, 318], [416, 460]];   /* its top slopes so a ball never rests on it */ wall(stack, { k: 'stack' });   /* the speaker stack's left and top faces */
    const cone = { a: [375, 460], b: [416, 460], e: .6, cone: true }; segs.push(cone);   /* its front: the speaker cone, behind the AMP targets */
    /* the drum riser (level 1): own walls, open between the mini flippers (the riser drain), open on the right (the Fill Lane) */
    wall([[76, 284], [60, 246], [60, 110], [105, 55], [200, 55], [200, 140]], { k: 'riserIn' }, rseg); wall([[200, 195], [200, 246], [184, 284]], { k: 'riserIn' }, rseg);   /* the walls end on the mini flippers' pivots */
    const cym = [[115, 135], [140, 160], [165, 185]].map(([x0, x1], i) => { const t = { a: [x0, 60], b: [x1, 60], i, fl: 0, hit: false }; rseg.push({ a: t.a, b: t.b, e: .7, cym: t }); return t; });
    const drums = [[130, 218, 19, 'kick'], [88, 150, 12, 'snare'], [172, 150, 12, 'tom']].map(([x, y, r, n], i) => ({ x, y, r, n, i, fl: 0, lv: 1 }));
    /* main flippers, upper right, riser minis */
    const FLEN = (175 - (2 * br + 12 + [6, 8, 12][G.diff | 0])) / (2 * Math.cos(REST));   /* gap at rest = ball + 11 / 16 / 24 (Easy / Normal / Hard) */
    const F = (x, y, s, side, len, lv, m) => ({ x, y, s, side, len, lv, mini: !!m, a: m ? mini.REST : REST, w: 0, held: false });
    const fl = [F(150, 890, 1, 0, FLEN, 0), F(325, 890, -1, 1, FLEN, 0), F(446, 578, -1, 1, 64, 0), F(80, 292, 1, 0, 30, 1, 1), F(180, 292, -1, 1, 30, 1, 1)];
    const ca = Math.cos(REST), sa = Math.sin(REST), onF = (f, k) => [f.x + k * (ca * br * 1.4 + sa * 6), f.y + sa * br * 1.4 - ca * 6];
    wall([[55, 745], onF(fl[0], 1)], { e: .25, k: 'guide' }); wall([[420, 745], onF(fl[1], -1)], { e: .25, k: 'guide' });
    const slings = [[[95, 645], [135, 775], [95, 735]], [[380, 645], [340, 775], [380, 735]]].map(([a, b, c], i) => { segs.push({ a, b, e: 1.05, kick: H0 * .55, sling: i }); wall([a, c, b], { e: .35, k: 'sling' }); return { a, b, c, i, fl: 0 }; });
    const bump = [[340, 150, 22], [400, 175, 20], [365, 255, 22]].map(([x, y, r], i) => ({ x, y, r, i, fl: 0, ring: 0, lv: 0 }));   /* the Mosh Pit */
    const amp = [0, 1, 2].map(i => { const a = [350 + i * 21, 494 - i * 7.5], b = [366 + i * 21, 488 - i * 7.5], t = { i, down: false, a, b, fl: 0, dz: 0 }; segs.push({ a, b, e: .45, amp: t }); return t; });
    const vox = [[[200, 548], [218, 540]], [[204, 574], [222, 566]]].map(([a, b], i) => { const t = { a, b, i, fl: 0, lit: false }; segs.push({ a, b, e: .6, vox: t }); return t; });
    const keys = [[[332, 540], [350, 548]], [[328, 566], [346, 574]]].map(([a, b], i) => { const t = { a, b, i, fl: 0, lit: false }; segs.push({ a, b, e: .6, keyt: t }); return t; });
    const spot = { x0: 225, x1: 325, y: 470, w: 34, x: 275, t: 0, fl: 0, seg: { a: [258, 470], b: [292, 470], e: .6, spot: true } }; segs.push(spot.seg);
    const stage = { x: 275, y: 360, r: 58, a: Math.PI / 2, w: .35, aim: null, fl: 0, locks: [] };
    const lanes = [290, 330, 370, 406].map((x, i) => ({ x, y: 85, i, on: false, fl: 0 }));
    const rock = [[32, 800], [75, 800], [400, 800], [442, 800]].map(([x, y], i) => ({ x, y, i, on: false, fl: 0 }));
    const H = (s, n) => s < .18 ? n * (s / .18) ** .8 : s > .82 ? n * ((1 - s) / .18) ** 1.3 : n;
    const R = (id, name, kind, mouth, hmax, col, path) => { const r = { id, name, kind, mouth, hmax, col, path, fl: 0 }; r.len = PINKIT.plen(path); r.h = s => H(s / r.len, hmax); return r; };
    const ramps = [R(0, 'GUITAR NECK', 'neck', [360, 575, 410, 640], 90, '#ffb02e', [[385, 610], [395, 470], [405, 290], [385, 110], [300, 38], [180, 32], [70, 38], [30, 100], [26, 300], [28, 480], [42, 640], [75, 745]]),
      R(1, 'LIGHT RIG', 'rig', [110, 540, 165, 610], 130, '#3ef3ff', [[138, 575], [150, 455], [185, 305], [235, 175], [300, 105], [370, 110], [442, 200], [448, 360], [440, 560], [400, 745]]),
      R(2, 'STAGE', 'stageR', [250, 520, 300, 585], 16, '#ffd23e', [[275, 560], [275, 470], [275, 420]]),
      R(3, 'FILL LANE', 'fill', null, 30, '#ffb46a', [[200, 168], [218, 185], [236, 210]])];
    ramps[3].h = s => 30 * (1 - s / ramps[3].len);
    const neck = ramps[0]; neck.fretS = []; for (let i = 0; i < 26; i++) neck.fretS.push(neck.len * (.42 + i * .021));   /* the 26 lit frets down the neck */
    neck.popS = (() => { let best = 0, bd = 1e9; for (let s = 0; s < neck.len; s += 4) { const [x, y] = PINKIT.along(neck.path, s); const d = Math.hypot(x - 398, y - 395); if (d < bd) { bd = d; best = s; } } return best; })();
    const rig = ramps[1]; rig.divS = (() => { let best = 0, bd = 1e9; for (let s = 0; s < rig.len * .5; s += 4) { const [x, y] = PINKIT.along(rig.path, s); const d = Math.hypot(x - 190, y - 285); if (d < bd) { bd = d; best = s; } } return best; })();
    const holes = { pyro: { x: 100, y: 470, r: 20, fl: 0 }, trap: { x: 275, y: 625, r: 20, fl: 0, open: false }, magnet: { x: 240, y: 740, r: 58, fl: 0 } };
    const spin = { x0: 10, x1: 60, y: 480, a: 0, w: 0, acc: 0 };
    return { br, segs, rseg, walls, outer, gate, cone, cym, drums, fl, slings, bump, amp, vox, keys, spot, stage, lanes, rock, ramps, holes, spin, launch: [477, 955], drainY: H0 + 30, riserP, stack,
      kick: { x: 32, y: 935, fl: 0 }, encore: { x: 442, y: 935, fl: 0 } }; }

  /* ---------- state ---------- */
  function start() { T = build(); const d = D();
    st = { sc: 0, ball: 1, balls: [], extra: 0, ptr: {}, keyHold: [0, 0], nud: 0, tilted: false, saveT: 0, t: 0, over: false, ban: null, pops: [], parts: [], later: [], launchT: 0,
      stage: 0, tour: 1, sp: {}, mb: null, locks: 0, combo: { n: 0, t: -9, last: null }, mult: 1, bonus: 0, kickLit: true, roadie: false, encoreLit: false, riserLit: false, doorT: 0,
      skill: 0, skillOn: false, superSkill: false, spins: 0, ballSpins: 0, orbitRow: 0, dives: 0, found: {}, layers: 0, jm: 0, prize: 0, tk: false, waves: [], arcs: [], stats: { ramps: 0, jackpots: 0, bestCombo: 0, bigJack: 0 },
      fx: { all: 0, strobe: 0, shake: 0, gi: 1, dark: 0, flash: [0, 0, 0, 0], laser: 0, sweep: 0, pyro: 0, smoke: 0, fret: 0, rampRun: [0, 0, 0], crowd: 0 }, L: {}, dmd: { cur: null }, box: null, jam: false };
    beginStage(0, true); lay(); newBall(true); if (MU()) { if (!MUS.M.on) MUS.setOn(true); } setBand(1);
    if (G.mode === 'motion') recenter(); if (typeof PIN3D !== 'undefined') PIN3D.load(); }
  let hapL = 0; function hapt(ms) { const t = performance.now(); if (t - hapL < 70) return; hapL = t; buzz(ms); }
  const later = (s, f) => st.later.push({ t: st.t + s, f });
  function newBall(quiet) { const [x, y] = T.launch; st.balls = [mkBall(x, y, 0, 0, { inLane: true })]; st.saveT = D().save; st.mic = 0;   /* the mic-stand post is retired: it held the ball between the flippers */ if ((G.diff | 0) < 2) st.encoreLit = true; st.tilted = false; st.nud = 0; T.gate.off = true; st.fx.dark = 0; st.ballSpins = 0;
    st.skill = (Math.random() * 4) | 0; st.skillOn = true; st.auto = G.gm === 2 ? 2.4 : 0; st.plunger = null; if (!quiet) say(st.ball === 3 ? 'LAST BALL' : 'BALL ' + st.ball, '#ffe14d', 0, 'BALL'); }
  const mkBall = (x, y, vx, vy, o) => Object.assign({ x, y, vx, vy, lv: 0, inLane: false, trail: [], z: 0, ramp: null, hold: null, still: 0 }, o || {});
  const locked = b => !!(b.hold && b.hold.kind === 'stage' && b.hold.t > 1e8), liveBalls = () => st.balls.filter(b => !locked(b));
  const waiting = () => { if (!st) return false; const L = liveBalls(), b = L[0]; return !!b && L.length === 1 && b.inLane && b.vy === 0; };

  /* ---------- the box on screen, the display (shared look with the other tables) ---------- */
  /* the table takes the whole screen under the top bar, with the keyboard shown or hidden (founder 15 Dec: game, not text). The keys lie over its edges */
  const box = () => { const y = 50; return { x: 0, y, w: G.W, h: G.H - y - 2, jam: STAGE.active() }; };
  function lay() { if (!st) return; st.box = box(); st.jam = STAGE.active(); }

  /* ---------- sound: the music engine plays the band; every part has its instrument ---------- */
  const ok = v => !!(v && KIT[v]), pick = (...v) => v.find(ok) || 'piano';
  const V = { gtr: () => pick('guitar', 'nylon', 'piano'), bass: () => pick('cbass', 'upright', 'cello'), keys: () => pick('organ', 'rhodes', 'piano'), vox: () => pick('choir', 'strings'), brass: () => pick('brass', 'trumpet', 'strings'), kick: () => pick('kick', 'k808'), snare: () => pick('asnare', 'ds'), tom: () => pick('tom', 'kick'), crash: () => pick('crash', 'open'), ride: () => pick('ride', 'open') };
  function drum(v, gain, now) { if (MUS.M.on) MUS.hit(0, grv(), v, 0, null, gain || 1.2, !!now); else SFX.clack && SFX.clack(.6); }
  function fill(n) { if (!MUS.M.on) return; const sp = typeof B !== 'undefined' && B.on ? 60 / B.bpm / 4 : .1, seq = [V.snare(), V.snare(), V.tom(), V.tom(), V.snare(), V.tom(), V.kick(), V.crash()]; for (let i = 0; i < (n || 8); i++) setTimeout(() => MUS.M.on && MUS.hit(0, grv(), seq[i % seq.length], 0, null, i === 7 ? 1.5 : 1.1, true), i * sp * 1000); }
  const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
  const sndT = {}; function snd(kind, i) { const g = grv(), mu = MUS.M.on, key = kind + (i == null ? '' : i), now = st.t; if (kind !== 'flip' && sndT[key] != null && now - sndT[key] < .055) return; sndT[key] = now;
    if (JAM() && !st.tk && tableKey(kind, i)) return;
    if (!mu) { const f = { drum: () => SFX.ding(.5 + i * .1), mosh: () => SFX.ding(.9), sling: () => SFX.clack(.8), amp: () => SFX.tick(1), ramp: () => { SFX.whoosh(); SFX.ding(1); }, stage: () => SFX.thud(.6), spot: () => SFX.cheer(.4), jack: () => SFX.cheer(1), spin: () => SFX.tick(.5), cym: () => SFX.rim(.8), lane: () => SFX.beep(700 + i * 120), kick: () => SFX.kick(), flip: () => SFX.tick(.3), vuk: () => SFX.thud(.8) }[kind]; if (f) f(); return; }
    if (kind === 'drum') { drum([V.kick(), V.snare(), V.tom()][i], 1.4); st.sp.drumRow = (st.sp.drumRow || 0) + 1; if (st.sp.drumRow % 3 === 0) fill(4); }   /* three quick hits: a fill */
    else if (kind === 'cym') drum(V.crash(), 1.3);
    else if (kind === 'mosh') { drum(i === 1 ? V.ride() : V.crash(), 1); if (i === 2) MUS.hit(0, g, V.vox(), 0, null, .5); }
    else if (kind === 'sling') MUS.hit(i ? 7 : 4, g, V.gtr(), -1, null, 1.2, false);
    else if (kind === 'neckpass') { const n = Math.min(12, 3 + (st.sp.frets || 0) / 3); MUS.rise(0, 0, V.gtr(), scale.slice(0, n | 0), g); }
    else if (kind === 'solo') MUS.solo('lyric', 0, g, V.gtr());
    else if (kind === 'rig') { MUS.chord(st.chordI = ((st.chordI || 0) + 1) % 4, g, V.gtr(), null, false, 0); drum(V.crash(), 1.1); }
    else if (kind === 'stage') MUS.chordHere(V.vox(), { gain: 1.1, roll: true });
    else if (kind === 'spin') MUS.hit(4 + [0, 2, 4, 7, 4, 2][(st.spinN = (st.spinN || 0) + 1) % 6], g, V.gtr(), 1, null, .55, false);
    else if (kind === 'amp') { MUS.hit([0, 4, 7][i], g, V.bass(), -1, null, 1.4); }
    else if (kind === 'cone') { MUS.chordHere(V.brass(), { gain: 1.2, roll: false, oct: -1 }); drum(V.kick(), 1.6); }
    else if (kind === 'keyst') MUS.chordHere(V.keys(), { gain: 1, roll: true });
    else if (kind === 'vox') MUS.chordHere(V.vox(), { gain: 1, roll: true, oct: 1 });
    else if (kind === 'lane') MUS.hit(4 + i * 2, g, V.keys(), 1, null, .9);
    else if (kind === 'spot') MUS.rise(0, 1, V.brass(), [0, 4, 7, 12], g);
    else if (kind === 'vuk') drum(V.tom(), 1.3, true);
    else if (kind === 'kick') drum(V.kick(), 1.6, true);
    else if (kind === 'jack') { fill(8); MUS.solo('lyric', 0, g, V.gtr()); }
    else if (kind === 'flip' && G.gm === 1) MUS.hit(i ? 2 : 0, g, V.bass(), -2, null, .35); }
  /* the band: layers come in as the concert goes on (drums, bass, chords, melody) */
  function setBand(n) { if (!MU() || G.gm === 2) return; n = cl(n, 0, 4); for (let l = 0; l < 4; l++) { const want = l < n; if (!!(MUS.live() && MUS.layerOn(l)) !== want) MUS.layer(l, grv()); } st.layers = n; }
  function bandUp() { if (st.layers < 4) setBand(st.layers + 1); }
  /* Soundcheck: drums, then the bass comes in with the amps; Opening Act adds the guitar chords; Headliner on adds the melody.
     A new tour leg keeps the full band. Combos can bring layers in early; nothing ever takes a layer away mid-show */
  const BASE = [1, 3, 3, 3, 3, 4, 4, 4]; function stageBand(i) { if (!st) return; if (i === 0) return; setBand(Math.max(st.layers || 0, BASE[i])); }
  /* Jam: the table plays your keys; keys on the beat fill the Jam meter */
  function tableKey(kind, i) { const K = STAGE.keys().filter(k => k.t === 'fr' && k.kind !== 'skin' && !k.knob); if (!K.length) return false; const notes = K.filter(k => k.kind === 'note'), chords = K.filter(k => k.kind === 'chord'), loops = K.filter(k => k.kind === 'loop' && k.zone === 'top');
    const P = (L, n) => (L.length ? L[((n % L.length) + L.length) % L.length] : null), n = (st.kn = (st.kn || 0) + 1);
    const key = { mosh: () => P(chords.length ? chords : notes, i), sling: () => P(notes, i ? 7 : 2), amp: () => P(notes, i), cym: () => P(notes, 9 + i), neckpass: () => P(notes, n), rig: () => P(chords.length ? chords : notes, n), stage: () => P(loops, n), spot: () => P(notes, n), lane: () => P(notes, i * 2), keyst: () => P(chords.length ? chords : notes, n), vox: () => P(notes, n + 3) }[kind];
    if (!key) return false; const k = key(); if (!k) return false; st.tk = true; try { STAGE.play(k); } finally { st.tk = false; } return kind !== 'drum'; }
  const beat = () => (typeof B !== 'undefined' && B.on && AC ? (AC.currentTime - B.start) * B.bpm / 60 : -1);
  const PRIZES = [['ROCK LANES LIT', () => { T.rock.forEach(r => { r.on = true; }); }], ['JAM BALL SAVE', () => { st.saveT = Math.max(st.saveT, 12); }], ['STAGE DOOR OPEN', () => { st.doorT = 15; }], ['KICKBACK LIT', () => { st.kickLit = true; }], ['JAM JACKPOT 75,000', () => { pts(75000, 250, 400, '#fff'); }]];
  function jamHit() { const bt = beat(); let w = .5; if (bt >= 0) { const ph = (bt * 2) % 1, off = Math.min(ph, 1 - ph); w = off < .14 ? 1 : off < .24 ? .5 : 0; } if (!w) return; st.jm += w; st.jmShow = .4;
    if (st.jm >= 12) { st.jm = 0; const P = PRIZES[st.prize++ % PRIZES.length]; P[1](); say(P[0], '#7dffb0', 30, 'BIG'); big(2); } }

  /* ---------- scoring, display, effects ---------- */
  function pts(n, x, y, col) { const p = Math.round((+n || 0) * st.tour * (st.mb ? 2 : 1)); st.sc += p; if (p >= 2500) st.award = { n: p, t: st.t }; st.bonus += Math.round(n / 25); if (x != null) st.pops.push({ x, y, z: 40, t: 0, s: p.toLocaleString('en-US'), col: col || '#ffe14d' }); return p; }
  function spark(x, y, col, n, sp, z, lv) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (sp || 220); st.parts.push({ x, y, z: (z || 8) + (lv ? 30 : 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(60, 320), t: 0, life: rnd(.35, .8), col }); } }
  function wave(x, y, col, r, lv) { st.waves.push({ x, y, col, r: r || 20, t: 0, lv: lv || 0 }); if (st.waves.length > 14) st.waves.shift(); }
  function arcFx(a, b, col) { st.arcs.push({ a, b, col, t: 0 }); if (st.arcs.length > 8) st.arcs.shift(); }
  const flash = (i, k) => { st.fx.flash[i] = Math.max(st.fx.flash[i], k || 1); };
  function fireworks(n) { for (let k = 0; k < (n || 4); k++) later(k * .16, () => { const x = rnd(80, 420), y = rnd(120, 560), col = SCOL[(Math.random() * 8) | 0]; spark(x, y, col, 40, 360, 160); wave(x, y, col, 30); }); }
  function big(laser) { st.fx.laser = Math.max(st.fx.laser, laser || 2.5); fireworks(5); [0, 1, 2, 3].forEach(i => flash(i, 1.2)); st.fx.pyro = 1; st.fx.smoke = 1; st.fx.crowd = 1; }
  function say(s, col, z, anim) { st.dmd.cur = { s, col: col || '#ffb547', t: 0, d: anim === 'BIG' ? 2.2 : 1.5, anim: anim || 'FLASH' }; if (z) st.ban = mkBanner(s, col || '#ffe14d', { z: Math.min(z, (G.W - 24) / (s.length * .64)), d: 1.3 }); }
  function combo(shot) { const c = st.combo; if (st.t - c.t < 3.2 && c.last !== shot) c.n++; else c.n = 1; c.t = st.t; c.last = shot; if (c.n >= 2) { const m = Math.min(5, c.n); pts(5000 * m, 250, 600, '#7dffb0'); say('COMBO ×' + m, '#7dffb0'); bandUp(); st.stats.bestCombo = Math.max(st.stats.bestCombo, c.n); } return Math.min(5, c.n); }

  /* ---------- the concert: 8 stages ---------- */
  function beginStage(i, quiet) { st.stage = i; st.sp = {}; const S = st.sp;
    if (i === 0) { T.rock.forEach(r => { r.on = false; }); S.amps = [false, false, false]; }
    if (i === 2) { st.riserLit = true; S.drums = 0; S.cym = [false, false, false]; S.t = null; T.cym.forEach(c => { c.hit = false; }); }
    if (i === 3) S.frets = 0;
    if (i === 4) { S.you = 0; S.rival = 0; S.side = -1; addBalls(1, 'stage'); st.mb = 'battle'; }
    if (i === 5) { st.locks = 0; S.jack = 0; }
    if (i === 6) { S.left = D().hurry; S.val = 250000; T.holes.trap.open = true; st.fx.crowd = 1; }
    if (i === 7) { addBalls(3, 'all'); st.mb = 'takeover'; S.jack = 0; S.t = st.t; st.saveT = 15; big(4); }
    stageBand(i);
    if (!quiet) { say(STAGES[i][0], SCOL[i], 34, 'BIG'); later(2.3, () => say(STAGES[i][1], SCOL[i], 0, 'SCROLL')); fill(8); flash(0); flash(1); st.fx.sweep = 1; } }
  function completeStage(reward) { if (st.sp.done) return; st.sp.done = true; const i = st.stage; pts(reward || 25000, 250, 500, SCOL[i]); say(STAGES[i][0] + ' COMPLETE', SCOL[i], 0, 'BIG'); big(1.6); bandUp(); spark(250, 820, SCOL[i], 40, 320);
    if (i === 7) { st.tour++; later(2, () => { say('TOUR LEG ' + st.tour, '#ffffff', 36, 'BIG'); beginStage(0); }); return; }
    later(2.2, () => beginStage(i + 1)); }
  function shot(kind, b) { const S = st.sp, i = st.stage, side = { rig: 0, pyro: 0, orbit: 0, vox: 0, neck: 1, mosh: 1, amp: 1, keyst: 1, cone: 1, stage: 1 }[kind];
    if (i === 1 && (kind === 'neck' || kind === 'rig')) { S.ramps = (S.ramps || 0) + 1; say('RAMP ' + S.ramps + '/4', SCOL[1]); if (S.ramps >= 4) { st.doorT = 12; completeStage(40000); } }
    if (i === 4 && side != null) { if (side !== S.side) { S.you++; S.side = side; pts(15000, b.x, b.y, '#ff5d73'); say('YOU ' + S.you + ' · RIVAL ' + S.rival, '#ff5d73'); } else { S.rival++; say('RIVAL ' + S.rival + ' · YOU ' + S.you, '#7d9bff'); }
      if (S.you >= 6) { st.mb = st.balls.length > 1 ? 'battle-won' : null; completeStage(120000); } else if (S.rival >= 6) { S.you = S.rival = 0; say('REMATCH', '#7d9bff', 30, 'BIG'); } }
    if (i === 7) { S.jack++; const v = pts(25000 * (1 + S.jack / 4), b.x, b.y, '#ffffff'); st.stats.jackpots++; st.stats.bigJack = Math.max(st.stats.bigJack, v); say('JACKPOT ' + v.toLocaleString('en-US'), '#ffffff'); flash(kind === 'rig' ? 0 : 1, 1); st.fx.laser = Math.max(st.fx.laser, 1); } }
  function addBalls(n, from) { for (let k = 0; k < n; k++) later(.35 + k * .55, () => { if (!st || st.over || st.balls.length >= 4) return; const b = from === 'riser' ? mkBall(100, 250, 200, -200, { lv: 1 }) : from === 'stage' ? mkBall(T.stage.x, T.stage.y + T.stage.r + T.br + 4, rnd(-200, 200), 700) : k % 2 ? mkBall(100, 250, 200, -200, { lv: 1 }) : mkBall(T.stage.x, T.stage.y + T.stage.r + T.br + 4, rnd(-250, 250), 650);
    st.balls.push(b); spark(b.x, b.y, '#ffffff', 20, 260, 20, b.lv); }); st.saveT = Math.max(st.saveT, 10); st.fx.strobe = 3; flash(0); flash(1); }

  /* ---------- input ---------- */
  const coil = up => { if (typeof gsnd !== 'function') return; gsnd(() => { if (up) { tone('sine', 150, 55, .06, .5); hiss('highpass', 3800, null, .018, .55, 0, .8); tone('triangle', 1100, 700, .022, .18); } else { hiss('bandpass', 2600, null, .015, .25, 0, 1.5); tone('sine', 110, 70, .03, .15); } }); };   /* a real flipper coil: clack-thunk up, tick down */
  function flip(side, on) { if (!st) return; const F = T.fl.filter(f => f.side === side); if (on && !F[0].held) { F.forEach(f => { f.held = true; }); coil(1); snd('flip', side); hapt(5); if (!st.tilted) laneChange(side); } else if (!on && F[0].held) { F.forEach(f => { f.held = false; }); coil(0); } }
  function laneChange(side) { const L = T.lanes, s = L.map(l => l.on); L.forEach((l, i) => { l.on = s[(i + (side ? 3 : 1)) % 4]; }); const R = T.rock, r = R.map(l => l.on); R.forEach((l, i) => { l.on = r[(i + (side ? 3 : 1)) % 4]; }); if (st.skillOn && waiting()) st.skill = (st.skill + (side ? 1 : 3)) % 4; }
  function ballPill() { if (st.pillR) return st.pillR; const B = st.box || box(); return { x: B.x + B.w - 132, y: B.y + 8, w: 124, h: 30 }; }
  function press(p, id) { if (!st || st.over) return; if (waiting()) { const P = ballPill(); if (p.x > P.x && p.x < P.x + P.w && p.y > P.y && p.y < P.y + P.h) { store.set('pin_ball', store.get('pin_ball', 0) ? 0 : 1); const sc = st.sc; T = build(); st.balls = []; newBall(true); st.sc = sc; say(BR() > 14 ? 'LARGE BALL' : 'STANDARD BALL', '#ffffff'); return; }
      st.plunger = { id, t: performance.now() }; st.superSkill = T.fl[0].held; return; }
    const Bx = st.box, side = p.x < Bx.x + Bx.w / 2 ? 0 : 1; st.ptr[id] = side; flip(side, true); }
  function release(id) { if (!st) return; if (st.plunger && st.plunger.id === id) return launch(cl((performance.now() - st.plunger.t) / 1000, .3, 1));
    const side = st.ptr[id]; delete st.ptr[id]; if (side != null && !Object.values(st.ptr).includes(side) && !st.keyHold[side]) flip(side, false); }
  function launchBall(b, k) { if (b && b.inLane && b.vy === 0) { b.vy = -H0 * (1.45 + 1.15 * k); T.gate.off = true; } }
  function launch(k) { const b = liveBalls()[0]; st.plunger = null; if (!b || !b.inLane) return; T.gate.off = true; b.vy = -H0 * (1.45 + 1.15 * k); st.launchT = st.t; st.superSkill = st.superSkill || (T.fl[0].held && k > .7); st.fx.shake = .15; SFX.whoosh(); hapt(12); }
  function onKey(k) { if (!st || st.tk || G.gm !== 2 || k.t !== 'fr' || k.kind === 'skin') return; jamHit(); if (k.zone !== 'left' && k.zone !== 'right') return; if (waiting()) { if (st.ball === 1 && st.sc === 0) return; return launch(.75); }   /* the keys play but don't launch while you're choosing a table */
    const side = k.zone === 'left' ? 0 : 1; flip(side, true); st.keyHold[side] = Math.max(st.keyHold[side], .16); }
  function flick() { if (!st) return; st.balls.forEach(b => { if (b.lv === 0 && !b.inLane && !b.ramp && !b.hold) { b.vy -= H0 * .25; b.vx += rnd(-1, 1) * 100; } }); st.nud += 1; st.fx.shake = .35; hapt(25);
    if (st.nud > D().tilt && !st.tilted) { st.tilted = true; T.fl.forEach(f => { f.held = false; }); st.fx.dark = 1; say('TILT', '#ff5d73', 46, 'BIG'); } }

  /* ---------- physics ---------- */
  const tip = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; };
  function flipHit(b, f) { const [tx, ty] = tip(f), h = PINKIT.hitSeg(b, { a: [f.x, f.y], b: [tx, ty], e: .2 }, T.br + (f.mini ? 4 : 6)); if (!h) return; if (!f.mini) b.ft = st.t; const w = f.w * f.s, rel = -w * (b.y - f.y) * h.nx + w * (b.x - f.x) * h.ny; if (rel > 0) { b.vx += h.nx * rel * 1.12; b.vy += h.ny * rel * 1.12; b.src = f.mini ? 'mini' : f.y < 700 ? 'upperFlipper' : 'flipper'; } }
  function hitCircle(b, x, y, r, e) { const dx = b.x - x, dy = b.y - y, dd = Math.hypot(dx, dy) || 1; if (dd >= r + T.br) return null; const nx = dx / dd, ny = dy / dd, vn = b.vx * nx + b.vy * ny; b.x = x + nx * (r + T.br); b.y = y + ny * (r + T.br); if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } return { nx, ny, vn }; }
  const inRect = (b, r) => b.x > r[0] && b.x < r[2] && b.y > r[1] && b.y < r[3];
  function toRamp(b, i, s, v) { b.ramp = { i, s: s || 0, v: v || Math.max(H0 * 1.3, -b.vy), back: false }; b.lv = 2; T.ramps[i].fl = 1; st.fx.rampRun[Math.min(2, i)] = 1; }
  function holdBall(b, kind, t, then, at) { b.hold = { kind, t, then }; if (at) { b.x = at[0]; b.y = at[1]; } b.vx = b.vy = 0; }
  function stepBall(b, h, gx) { const d = D(), py0 = b.y;
    if (b.hold) { b.hold.t -= h; if (b.hold.kind === 'stage' && b.hold.lock != null) { const L = T.stage, a = L.a + b.hold.lock * TAU / 3 + .6; b.x = L.x + Math.cos(a) * L.r * .55; b.y = L.y + Math.sin(a) * L.r * .55; } if (b.hold.t <= 0 && b.hold.then) { const f = b.hold.then; b.hold = null; f(b); } return; }
    if (b.ramp) return stepRamp(b, h);
    b.vy += H0 * d.g * h; if (b.lv === 0) b.vx += gx * h; const sp = Math.hypot(b.vx, b.vy), mx = H0 * 2.8; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } b.x += b.vx * h; b.y += b.vy * h;
    return b.lv === 1 ? stepRiser(b, h) : stepMain(b, h, py0); }
  function stepRamp(b, h) { const R = T.ramps[b.ramp.i], r = b.ramp; r.s += (r.back ? -1 : 1) * r.v * h; r.v = Math.max(H0 * .8, r.v - H0 * .35 * h); const [x, y, a] = PINKIT.along(R.path, cl(r.s, 0, R.len)); b.x = x; b.y = y; b.z = R.h(cl(r.s, 0, R.len)) + (R.kind === 'fill' ? 0 : 0);
    if (R.kind === 'neck') { const n = R.fretS.filter(fs => fs <= r.s).length; if (n > (r.lit || 0)) { r.lit = n; st.fx.fret = n; } }
    if (R.kind === 'rig' && !r.div && r.s >= R.divS && st.riserLit) { r.div = true; b.ramp = null; b.lv = 1; b.z = 30; b.x = 185; b.y = 222; b.vx = -10; b.vy = 90; say('TO THE DRUM RISER', '#ffd23e'); snd('vuk'); spark(b.x, b.y, '#ffd23e', 14, 200, 40, 1); return; }
    if (R.kind === 'stageR') { if (!r.back && r.s >= R.len) { if (doorOpen()) { b.ramp = null; return stageEnter(b); } r.back = true; r.v = H0 * .7; T.stage.fl = .5; SFX.thud(.4); } if (r.back && r.s <= 0) { b.src = 'stageRampBack'; b.ramp = null; b.lv = 0; b.z = 0; b.x = 275; b.y = 590; b.vx = (Math.random() < .5 ? -1 : 1) * 260; b.vy = 140;   /* rolls off to one side, not straight down the middle */ } return; }
    if (r.s >= R.len) { b.src = 'rampEnd:' + R.kind; b.ramp = null; b.lv = 0; b.z = 0; b.vx = Math.cos(a) * H0 * .45; b.vy = Math.sin(a) * H0 * .45; if (R.kind === 'fill') { b.vx = 220; b.vy = 180; } } }
  function stepRiser(b, h) { for (const s of T.rseg) { const hh = PINKIT.hitSeg(b, s, T.br); if (hh && s.cym && Math.abs(hh.vn) > 40) cymHit(s.cym, b); }
    for (const q of T.drums) if (hitCircle(b, q.x, q.y, q.r, 0)) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy) || 1; b.vx = dx / dd * H0 * .75; b.vy = dy / dd * H0 * .75; drumHit(q, b); }
    T.fl.filter(f => f.lv === 1).forEach(f => flipHit(b, f));
    if (b.x > 200 - T.br * .4 && b.y > 140 && b.y < 195) { toRamp(b, 3, 0, H0); b.vx = 0; snd('lane', 3); spark(200, 168, '#ffb46a', 10, 160, 40); return; }   /* the Fill Lane back to the stage floor */
    if (b.y > 318 && b.x > 85 && b.x < 175) { holdBall(b, 'drain', .8, bb => { bb.src = 'riserDrain'; bb.lv = 0; bb.z = 0; bb.x = 75; bb.y = 722; bb.vx = 70; bb.vy = 140; snd('vuk'); }); b.lv = -1; say('RISER DRAIN', '#b48cff'); } }   /* riser drain: the tunnel back to the left inlane */
  function stepMain(b, h, py0) { const B0 = { w: W0, h: H0 };
    if (b.inLane && b.x < 458 - T.br - 2) { b.inLane = false; if (!st.balls.some(q => q.inLane && q !== b)) T.gate.off = false; }
    if (b.inLane && b.vy > 0 && b.y >= T.launch[1]) { b.x = T.launch[0]; b.y = T.launch[1]; b.vx = b.vy = 0; if (!waiting()) later(.4, () => launchBall(b, .8)); return; }   /* a weak plunge rolls back to the plunger */
    for (const s of T.segs) { if ((s.gate && (T.gate.off || b.vy < 0)) || (s.amp && s.amp.down)) continue; const hh = PINKIT.hitSeg(b, s, T.br); if (!hh) continue;
      if (s.kick) { if (hh.vn < -20) { b.src = 'sling'; snd('sling', s.sling); pts(110, b.x, b.y - 14, '#7dffb0'); spark(b.x, b.y, '#ff7a5a', 6); T.slings[s.sling].fl = 1; wave(b.x, b.y, '#ff3a2a', 16); flash(2 + s.sling, .7); hapt(6); } }
      else if (s.amp && Math.abs(hh.vn) > 40) ampHit(s.amp, b);
      else if (s.cone && Math.abs(hh.vn) > 40) coneHit(b);
      else if (s.vox && Math.abs(hh.vn) > 40) standup(s.vox, 'vox', b);
      else if (s.keyt && Math.abs(hh.vn) > 40) standup(s.keyt, 'keyst', b);
      else if (s.spot && Math.abs(hh.vn) > 40) spotHit(b); }
    for (const q of T.bump) if (hitCircle(b, q.x, q.y, q.r, 0)) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy) || 1; b.vx = dx / dd * H0 * .8; b.vy = dy / dd * H0 * .8; moshHit(q, b); }
    const L = T.stage; if (Math.hypot(b.x - L.x, b.y - L.y) < L.r + T.br) hitCircle(b, L.x, L.y, L.r, .4);   /* the stage's rim */
    T.fl.filter(f => f.lv === 0).forEach(f => flipHit(b, f));
    if (st.mic > 0 && T.micH > .6) { const hc = hitCircle(b, 237.5, 962, 7, .55); if (hc && hc.vn < -40) { b.vx += rnd(-40, 40); b.src = 'micStand'; snd('vuk'); spark(237, 955, '#ffffff', 8, 160, 10); hapt(8); st.micHits = (st.micHits || 0) + 1; } }   /* the mic stand: the ball bounces back up onto the flippers */
    for (const R of T.ramps) if (R.mouth && !b.inLane && b.vy < -H0 * .42 && inRect(b, R.mouth)) { toRamp(b, R.id); return rampShot(R, b); }
    const H2 = T.holes, sp = Math.hypot(b.vx, b.vy);
    if (Math.hypot(b.x - H2.pyro.x, b.y - H2.pyro.y) < H2.pyro.r && sp < H0 * 1.7) return pyroPit(b);
    if (H2.trap.open && Math.hypot(b.x - H2.trap.x, b.y - H2.trap.y) < H2.trap.r && sp < H0 * 1.9) return trapdoor(b);
    if ((st.roadie || st.mb === 'feedback') && b.vy > 0 && Math.hypot(b.x - H2.magnet.x, b.y - H2.magnet.y) < H2.magnet.r && b.y < H2.magnet.y + 30) return roadie(b);
    for (const q of T.lanes) if (Math.abs(b.x - q.x) < 16 && Math.abs(b.y - q.y) < T.br * 1.6 && b.vy > 0) laneHit(q, b);
    for (const q of T.rock) if (Math.abs(b.x - q.x) < 18 && Math.abs(b.y - q.y) < 10 && b.vy > 0 && !q.on) { q.on = true; q.fl = 1; snd('lane', q.i); pts(1000, q.x, q.y - 20, '#ffd23e'); if (T.rock.every(r => r.on)) { st.mult = Math.min(6, st.mult + 1); say('ROCK! BONUS ×' + st.mult, '#ffd23e'); later(.8, () => T.rock.forEach(r => { r.on = false; })); if (st.stage === 0) { st.sp.rock = true; soundcheck(); } } }
    const S2 = T.spin; if (b.x > S2.x0 && b.x < S2.x1 && (py0 - S2.y) * (b.y - S2.y) < 0) S2.w += Math.abs(b.vy) * .02 * (b.vy < 0 ? 1 : -1);
    /* the left orbit: up the left lane, round the top, down the right lane onto the upper flipper (or the riser gate on a super skill shot) */
    if (st.superSkill && st.t - st.launchT < 6 && b.x < 70 && b.y < 150) { { st.superSkill = false; b.lv = 1; b.z = 30; b.x = 115; b.y = 85; b.vx = 160; b.vy = 120; pts(75000, 115, 85, '#ffffff'); say('SUPER SKILL SHOT!', '#ffffff', 36, 'BIG'); big(2); snd('jack'); return; } }
    if (b.x < 60 && b.y < 300 && b.vy < 0) st.orbit = { t: st.t };
    if (st.orbit && st.t - st.orbit.t < 2.5 && b.x > 416 && b.y > 150 && b.y < 400) { st.orbit = null; orbitShot(b); }
    if (st.kickLit && b.x < 55 && b.y > 880 && b.vy > 0) { b.src = 'kickback'; st.kickLit = false; b.vy = -H0 * 2.2; b.vx = 25; T.kick.fl = 1; snd('kick'); say('STAGE DIVE KICKBACK', '#ff5d73'); st.fx.shake = .3; st.dives++; if (st.dives === 3 && !st.found.dive) secret('dive', 'STAGE DIVE!'); wave(b.x, b.y, '#ff5d73', 24); }
    if (st.encoreLit && b.x > 420 && b.x < 458 && b.y > 880 && b.vy > 0) { st.encoreLit = false; b.vy = -H0 * 2.1; b.vx = -40; T.encore.fl = 1; snd('kick'); say('ENCORE SAVE', '#7d9bff'); wave(b.x, b.y, '#7d9bff', 24); } }
  /* the hits */
  function drumHit(q, b) { b.src = 'drum'; q.fl = 1; snd('drum', q.i); pts(700, q.x, q.y - 30, '#ff5d73'); spark(q.x, q.y, '#ffd9a0', 10, 220, 40, 1); wave(q.x, q.y, '#ff3a2a', q.r, 1); hapt(7); st.fx.crowd = Math.max(st.fx.crowd, .4);
    if (st.stage === 2) { const S = st.sp; if (S.t == null) { S.t = st.t; S.time = 0; say('DRUM SOLO: ' + soloT() + ' SECONDS ON THE RISER', '#ffd23e'); } S.drums++; if (S.drums % 5 === 0) say('DRUMS ' + S.drums + '/20', '#ffd23e'); checkDrumSolo(); } }
  function cymHit(c, b) { c.fl = 1; snd('cym', c.i); pts(2000, (c.a[0] + c.b[0]) / 2, 70, '#ffd23e'); spark(b.x, b.y, '#ffd23e', 12, 240, 50, 1); if (st.stage === 2) { st.sp.cym[c.i] = true; c.hit = true; checkDrumSolo(); } }
  const soloT = () => [60, 45, 30][G.diff | 0];
  function checkDrumSolo() { const S = st.sp; if (S.done) return; if (S.t != null && S.time > soloT()) { S.t = null; S.drums = 0; S.cym = [false, false, false]; T.cym.forEach(c => { c.hit = false; }); say('TIME! TRY AGAIN ON THE RISER', '#ff9f43'); return; } if (S.drums >= 20 && S.cym.filter(Boolean).length >= [1, 2, 3][G.diff | 0]) { completeStage(60000); addBalls(1, 'riser'); st.mb = 'drums'; say('DRUM BATTLE MULTIBALL', '#ffd23e', 34, 'BIG'); } }
  function moshHit(q, b) { b.src = 'mosh'; q.fl = 1; q.ring = 1; snd('mosh', q.i); pts(500, q.x, q.y - q.r - 6, '#ffd23e'); spark(q.x, q.y, '#ffd23e', 12, 230, 24); wave(q.x, q.y, '#ffb020', q.r); const nb = T.bump.find(o => o !== q && o.fl > .3); arcFx([q.x, q.y], nb ? [nb.x, nb.y] : [T.stage.x, T.stage.y], '#ffe7a0'); hapt(7); st.fx.crowd = Math.max(st.fx.crowd, .5); shot('mosh', b); }
  function ampHit(t, b) { b.src = 'amp'; t.down = true; t.fl = 1; snd('amp', t.i); pts(2500, b.x, b.y, '#ff9f43'); spark(b.x, b.y, '#ff9f43', 10, 200, 14); wave(b.x, b.y, '#ff9f43', 14); hapt(10); shot('amp', b);
    if (st.stage === 0) { st.sp.amps[t.i] = true; if ((st.layers || 0) < 2) { setBand(2); say('BASS IN', '#ff9f43'); } soundcheck(); }
    if (T.amp.every(q => q.down)) { st.kickLit = true; say('AMPS DOWN · KICKBACK LIT · CRANK THE SPEAKER', '#ff9f43'); later(6, () => T.amp.forEach(q => { q.down = false; q.fl = .6; })); } }
  function coneHit(b) { b.src = 'cone'; T.stack.fl = 1; snd('cone'); pts(20000, 398, 470, '#ffffff'); say('CRANK IT!', '#ffffff', 34, 'BIG'); bandUp(); st.fx.shake = .4; wave(398, 470, '#ffffff', 30); flash(3, 1.2); st.fx.crowd = 1; shot('cone', b); }
  function standup(t, kind, b) { b.src = kind; t.fl = 1; t.lit = true; snd(kind, t.i); pts(1500, b.x, b.y, kind === 'vox' ? '#7dffb0' : '#7d9bff'); wave(b.x, b.y, kind === 'vox' ? '#7dffb0' : '#7d9bff', 14); shot(kind, b);
    const set = kind === 'vox' ? T.vox : T.keys; if (set.every(q => q.lit)) { set.forEach(q => { q.lit = false; }); if (kind === 'vox') { st.roadie = true; say('ROADIE GRAB LIT', '#7dffb0'); } else { st.encoreLit = true; say('ENCORE SAVE LIT', '#7d9bff'); } bandUp(); } }
  function spotHit(b) { b.src = 'spot'; T.spot.fl = 1; snd('spot'); pts(5000, T.spot.x, T.spot.y - 20, '#3ef3ff'); wave(T.spot.x, T.spot.y, '#3ef3ff', 24); arcFx([T.spot.x, T.spot.y], [T.stage.x, T.stage.y], '#9ff8ff'); st.doorT = Math.max(st.doorT, 10 * (1 + D().door)); if ((G.diff | 0) > 0) { st.mic = Math.max(st.mic || 0, [0, 15, 10][G.diff | 0]); } say((G.diff | 0) > 0 ? 'MIC STAND UP · DOOR OPEN' : 'STAGE DOOR OPEN', '#3ef3ff'); flash(1, .8);
    if (st.stage === 6) { const v = pts(st.sp.val, T.spot.x, T.spot.y - 30, '#ffffff'); st.stats.bigJack = Math.max(st.stats.bigJack, v); st.stats.jackpots++; say('SUPER JACKPOT ' + v.toLocaleString('en-US'), '#ffffff', 40, 'BIG'); snd('jack'); big(3.5); st.fx.strobe = 2; completeStage(50000); } }
  function laneHit(q, b) { if (st.skillOn) { st.skillOn = false; if (q.i === st.skill) { pts(25000, q.x, q.y + 30, '#ffffff'); say('SKILL SHOT!', '#ffffff', 36, 'BIG'); big(1.5); } }
    if (!q.on) { q.on = true; q.fl = 1; snd('lane', q.i); pts(1000, q.x, q.y + 26, '#ffd23e'); if (T.lanes.every(l => l.on)) { T.lanes.forEach(l => { l.on = false; }); st.doorT = Math.max(st.doorT, 8); letter(); say('COUNT-IN · DOOR OPEN · LETTER LIT', '#ffd23e'); bandUp(); } } }
  function letter() { const nx = T.rock.find(r => !r.on); if (!nx) return; nx.on = true; nx.fl = 1; snd('lane', nx.i); if (T.rock.every(r => r.on)) { st.mult = Math.min(6, st.mult + 1); say('ROCK! BONUS ×' + st.mult, '#ffd23e'); later(.8, () => T.rock.forEach(r => { r.on = false; })); if (st.stage === 0) { st.sp.rock = true; soundcheck(); } } }
  function soundcheck() { const S = st.sp; if (S.rock && S.amps.every(Boolean)) completeStage(30000); else if (S.amps.every(Boolean) && !S.rock) say('NOW SPELL R-O-C-K', '#3ef3ff'); }
  function rampShot(R, b) { st.stats.ramps++; const m = combo(R.kind); if (st.stage === 0 && R.kind !== 'stageR') letter();   /* in Soundcheck every ramp lights a letter */
    if (R.kind === 'neck') { const S = st.sp; snd('neckpass'); flash(1); st.fx.fret = 0; pts(10000 * m, b.x, b.y - 20, R.col); if (st.stage === 3) { S.frets = Math.min(26, S.frets + 6 + (m > 1 ? 3 : 0)); say('FRETS ' + S.frets + '/26', '#ffb02e'); if (S.frets >= 26) { snd('solo'); const v = pts(75000, 200, 200, '#ffffff'); st.stats.bigJack = Math.max(st.stats.bigJack, v); say('GUITAR HERO JACKPOT', '#ffffff', 36, 'BIG'); completeStage(40000); } } else say(R.name, R.col); shot('neck', b); }
    else if (R.kind === 'rig') { snd('rig'); flash(0); pts(10000 * m, b.x, b.y - 20, R.col); say(R.name, R.col); shot('rig', b); }
    else if (R.kind === 'stageR') { /* decided at the top: through the door, or back down */ } }
  const doorOpen = () => { const L = T.stage, fa = ((L.a % TAU) + TAU) % TAU, d = Math.abs(fa - Math.PI / 2); return st.doorT > 0 || st.mb === 'takeover' || (st.mb === 'headliner') || Math.min(d, TAU - d) < D().door; };
  function stageEnter(b) { const L = T.stage; L.fl = 1; snd('stage'); wave(L.x, L.y, '#ffd23e', L.r); spark(L.x, L.y, '#ffd23e', 24, 280, 30, 1); pts(10000 * combo('stage'), L.x, L.y - 40, '#ffd23e'); shot('stage', b); st.fx.crowd = 1;
    if (st.stage === 5 && st.mb !== 'headliner') { const n = st.locks++; holdBall(b, 'stage', 1e9, null); b.hold.lock = n; b.lv = 1; say('BALL ' + (n + 1) + ' LOCKED ON STAGE', '#ff5df0', 30, 'BIG'); flash(0); flash(1);
      if (st.locks >= 3) { later(1.2, () => { st.mb = 'headliner'; st.hj = 0; say('HEADLINER MULTIBALL!', '#ff5df0', 44, 'BIG'); big(4); st.fx.strobe = 4; snd('jack'); st.saveT = 12; st.balls.filter(q => q.hold && q.hold.kind === 'stage').forEach((q, k) => later(k * .5, () => releaseStage(q))); }); }
      else if (!st.balls.some(q => !q.hold)) later(.8, () => { const [x, y] = T.launch; st.balls.push(mkBall(x, y, 0, 0, { inLane: true })); T.gate.off = true; st.auto = 1.5; say('NEW BALL TO THE PLUNGER', '#ff5df0'); }); return; }
    if (st.mb === 'headliner') { st.hj = (st.hj || 0) + 1; const v = pts(50000 * st.hj, L.x, L.y - 50, '#ffffff'); st.stats.jackpots++; st.stats.bigJack = Math.max(st.stats.bigJack, v); say('HEADLINER JACKPOT', '#ffffff', 36, 'BIG'); snd('jack'); big(2.5); if (st.hj >= 3 && st.stage === 5) completeStage(100000); }
    holdBall(b, 'stage', 1.1, releaseStage); b.hold.lock = 0; b.lv = 1; }
  function releaseStage(b) { const L = T.stage; b.src = 'stageRelease'; b.hold = null; b.lv = 0; b.z = 0; const a = L.a; b.x = L.x + Math.cos(a) * (L.r + T.br + 3); b.y = L.y + Math.sin(a) * (L.r + T.br + 3); const side = (st.relN = (st.relN || 0) + 1) % 2, tx = side ? 395 : 80, ty = 700, d = Math.hypot(tx - b.x, ty - b.y) || 1; b.vx = (tx - b.x) / d * 650; b.vy = (ty - b.y) / d * 650;   /* out of the door towards an inlane, left and right in turn */ wave(b.x, b.y, '#7d5dff', 20); snd('vuk'); }
  function pyroPit(b) { const H2 = T.holes.pyro; H2.fl = 1; snd('vuk'); pts(5000 * combo('pyro'), H2.x, H2.y - 30, '#ff8a1a'); shot('pyro', b); st.fx.pyro = Math.max(st.fx.pyro, .8); spark(H2.x, H2.y, '#ff8a1a', 30, 300, 60);
    holdBall(b, 'pyro', .8, bb => { if (true) { bb.lv = 1; bb.z = 30; bb.x = 100; bb.y = 262; bb.vx = 60; bb.vy = -420; say('PYRO KICKER · TO THE RISER', '#ff8a1a'); } else { bb.lv = 0; bb.x = H2.x + 26; bb.y = H2.y + 10; bb.vx = 400; bb.vy = 300; say('PYRO PIT', '#ff8a1a'); } snd('kick'); }, [H2.x, H2.y]); }
  function trapdoor(b) { const H2 = T.holes.trap; H2.fl = 1; if (!st.found.backstage) secret('backstage', 'BACKSTAGE PASS!'); pts(25000, H2.x, H2.y - 30, '#b48cff'); say('BACKSTAGE PASS', '#b48cff', 30, 'BIG'); spark(H2.x, H2.y, '#b48cff', 30, 260);
    holdBall(b, 'tunnel', 1.1, bb => { T.stack.fl = 1; snd('vuk'); spark(398, 395, '#b48cff', 24, 260, 120); toRamp(bb, 0, T.ramps[0].popS, H0 * 1.4); say('AMP POP!', '#b48cff'); }, [H2.x, H2.y]); b.lv = -1; if (st.stage !== 6) later(4, () => { H2.open = false; }); }
  function roadie(b) { const H2 = T.holes.magnet; H2.fl = 1; st.roadie = false; say('ROADIE GRAB!', '#7dffb0', 30, 'BIG'); wave(H2.x, H2.y, '#7d5dff', 30); holdBall(b, 'magnet', .7, bb => { bb.src = 'roadie'; bb.vx = 330; bb.vy = -H0 * 1.65;   /* up the right side towards the Guitar Neck */ snd('kick'); }, [H2.x, H2.y]); }
  function orbitShot(b) { st.orbitRow++; pts(7500 * combo('orbit'), b.x, b.y, '#7dffb0'); say('CROWD SURF', '#7dffb0'); snd('lane', 2); shot('orbit', b); st.fx.crowd = 1; if (st.orbitRow >= 5 && !st.found.surf) secret('surf', 'CROWD SURF CHAMPION'); }
  function secret(id, name) { st.found[id] = true; pts(50000, 250, 400, '#ffffff'); say(name, '#ffffff', 36, 'BIG'); big(2); }
  function ballBall(a, b) { if (a.lv !== b.lv || a.hold || b.hold || a.ramp || b.ramp || a.inLane || b.inLane) return; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), r = T.br * 2; if (d >= r || !d) return; const nx = dx / d, ny = dy / d, o = (r - d) / 2;
    a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn < 0) { a.vx += vn * nx * .95; a.vy += vn * ny * .95; b.vx -= vn * nx * .95; b.vy -= vn * ny * .95; } }

  /* ---------- every frame ---------- */
  function step(dt) { if (!st || !T) return; if (st.later.length) { const due = st.later.filter(q => q.t <= st.t + dt); st.later = st.later.filter(q => q.t > st.t + dt); due.forEach(q => q.f()); } if (st.over) { st.t += dt; return; }
    if (st.jam !== STAGE.active()) lay(); stepBanner(st, dt); st.t += dt; st.nud = Math.max(0, st.nud - dt * .55); if (!waiting()) st.saveT = Math.max(0, st.saveT - dt); st.doorT = Math.max(0, st.doorT - dt); if (!waiting()) st.mic = Math.max(0, (st.mic || 0) - dt); T.micH = lerp(T.micH || 0, st.mic > 0 ? 1 : 0, Math.min(1, dt * 10));
    if (G.gm === 2) { const Hd = STAGE.held(); [0, 1].forEach(s => { st.keyHold[s] = Math.max(0, st.keyHold[s] - dt); if (Hd.some(id => id.startsWith(s ? 'frr' : 'frl'))) st.keyHold[s] = Math.max(st.keyHold[s], .05); if (!st.keyHold[s] && T.fl.some(f => f.side === s && f.held) && !Object.values(st.ptr).includes(s)) flip(s, false); }); }
    if (st.auto > 0 && waiting() && !(st.ball === 1 && st.sc === 0)) { st.auto -= dt; if (st.auto <= 0) launch(.7); }   /* never on the first ball, while the table row is up: you're still choosing */
    if (st.skillOn && !waiting() && st.t - st.launchT > 3.5) st.skillOn = false;
    const FL = 30 * D().flip; T.fl.forEach(f => { f.a0 = f.a; const want = f.held && !st.tilted ? (f.mini ? mini.UP : UP) : (f.mini ? mini.REST : REST), prev = f.a, sp = f.held ? FL * (f.mini ? 1.2 : 1) : 10; f.a += cl(want - f.a, -sp * dt, sp * dt); f.w = (f.a - prev) / Math.max(dt, 1e-4); f.a1 = f.a; f.a = f.a0; });
    const L = T.stage; if (st.doorT > 0 || st.stage === 5) { const want = Math.PI / 2, da = ((want - L.a) % TAU + TAU * 1.5) % TAU - Math.PI; L.a += cl(da, -2 * dt, 2 * dt); } else L.a += L.w * dt * (st.mb ? 2.5 : 1);   /* the stage turns; when the door is lit it swings round to face you */
    const sp = T.spot; sp.t += dt * (.6 + G.diff * .15); sp.x = lerp(sp.x0, sp.x1, .5 + .5 * Math.sin(sp.t)); sp.seg.a = [sp.x - sp.w / 2, sp.y]; sp.seg.b = [sp.x + sp.w / 2, sp.y];
    const sn = T.spin; sn.a += sn.w * dt; sn.w *= Math.pow(.25, dt); const turns = Math.floor(Math.abs(sn.a) / Math.PI); if (turns > sn.acc) { for (let k = sn.acc; k < turns && k < sn.acc + 2; k++) { pts(150, 35, sn.y - 10, '#7dffb0'); snd('spin'); } st.spins += turns - sn.acc; st.ballSpins += turns - sn.acc; if (st.ballSpins >= 100 && !st.found.string) secret('string', 'BROKEN STRING!'); } sn.acc = turns; if (Math.abs(sn.w) < .3) { sn.w = 0; sn.a = Math.round(sn.a / Math.PI) * Math.PI; sn.acc = Math.floor(Math.abs(sn.a) / Math.PI); }
    if (st.stage === 6 && !st.sp.done) { st.sp.left -= dt; st.sp.val = Math.max(50000, Math.round(250000 * st.sp.left / D().hurry / 1000) * 1000); if (st.sp.left <= 0) { say('THE CROWD WENT HOME', '#b48cff', 30, 'BIG'); T.holes.trap.open = false; completeStage(10000); } }
    if (st.stage === 2 && st.sp.t != null && !st.sp.done) { if (st.balls.some(b => b.lv === 1 && !b.hold)) st.sp.time = (st.sp.time || 0) + dt; checkDrumSolo(); }   /* the solo clock runs only while a ball is on the riser */
    const gx = G.mode === 'motion' && !st.tilted ? cl(MO.tx, -1, 1) * H0 * .1 : 0, N0 = Math.max(...st.balls.map(b => (b.inLane && b.vy === 0) || b.hold ? 0 : Math.hypot(b.vx, b.vy) + (b.ramp ? b.ramp.v : 0)), 0), N = cl(Math.ceil((N0 + H0) * dt / (T.br * .5)), 4, 60), h = dt / N;
    for (let k = 0; k < N; k++) { T.fl.forEach(f => { f.a = f.a0 + (f.a1 - f.a0) * (k + 1) / N; }); for (const b of st.balls) {   /* the flippers sweep through each sub-step, so a fast flip can't jump over the ball */ if (b.inLane && b.vy === 0) continue; stepBall(b, h, gx); } for (let i = 0; i < st.balls.length; i++) for (let j = i + 1; j < st.balls.length; j++) ballBall(st.balls[i], st.balls[j]); }
    st.balls.forEach(b => { b.trail.push([b.x, b.y, b.z || 0, b.lv]); if (b.trail.length > 9) b.trail.shift();
      const slow = b.lv >= 0 && !b.inLane && !b.ramp && !b.hold && Math.hypot(b.vx, b.vy) < 30 && !T.fl.some(f => f.held && f.lv === b.lv && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 30); b.still = slow ? b.still + dt : 0;
      if (b.still > 2.5) { b.still = 0; st.searches = (st.searches || 0) + 1; st.searchAt = [Math.round(b.x), Math.round(b.y), b.lv]; (st.searchLog = st.searchLog || []).push(st.searchAt); b.vy = -H0 * .45; b.vx = rnd(-1, 1) * 150; st.fx.shake = .2; SFX.thud(.5); } });
    const gone = st.balls.filter(b => b.y > T.drainY && b.lv === 0 && !b.ramp && !b.hold); if (gone.length) { gone.forEach(b => { const p = b.trail.find(q => q[1] > 905) || [b.x]; (st.drainLog = st.drainLog || []).push({ src: b.src || 'plunge', x: Math.round(p[0]), touched: st.t - (b.ft == null ? -99 : b.ft) < 2.5, via: p[0] < 70 ? 'leftOut' : p[0] > 405 ? 'rightOut' : 'middle' }); }); st.balls = st.balls.filter(b => !gone.includes(b)); const live = liveBalls();
      if (!live.length && !st.balls.length) drain(); else if (!live.length) { const [x, y] = T.launch; st.balls.push(mkBall(x, y, 0, 0, { inLane: true })); T.gate.off = true; st.auto = G.gm === 2 ? 1.5 : 0; say('NEW BALL · THE STAGE HOLDS YOURS', '#ff5df0'); } else if (live.length <= 1 && st.mb) endMulti(); }
    const dec = (q, k) => { q.fl = Math.max(0, (q.fl || 0) - dt * k); }; [...T.bump, ...T.drums].forEach(q => { dec(q, 3.5); q.ring = Math.max(0, (q.ring || 0) - dt * 8); }); [...T.lanes, ...T.rock, ...T.cym, ...T.vox, ...T.keys, T.spot, T.stage, T.kick, T.encore, T.stack, ...T.ramps, ...Object.values(T.holes)].forEach(q => dec(q, 2.5)); T.slings.forEach(q => dec(q, 6)); T.amp.forEach(q => { dec(q, 2); q.dz = lerp(q.dz, q.down ? 1 : 0, Math.min(1, dt * 18)); });
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 900 * dt; p.vx *= .97; p.vy *= .97; }); st.parts = st.parts.filter(p => p.t < p.life); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .9);
    st.dsc = st.dsc == null ? st.sc : st.dsc + (st.sc - st.dsc) * Math.min(1, dt * 7) + Math.sign(st.sc - st.dsc) * Math.min(Math.abs(st.sc - st.dsc), dt * 400);   /* the score rolls up */
    if (st.dmd.cur) { st.dmd.cur.t += dt; if (st.dmd.cur.t > st.dmd.cur.d) st.dmd.cur = null; }
    st.energy = lerp(st.energy || .3, Math.min(1, .3 + st.stage * .1 + (st.mb ? .25 : 0) + (st.tour - 1) * .1), Math.min(1, dt));
    lights(dt); }
  function endMulti() { const was = st.mb; st.mb = null; st.fx.strobe = 0; say('MULTIBALL OVER', '#ff8ad8');
    if (was === 'battle' && st.stage === 4) say('KEEP ALTERNATING: ' + st.sp.you + ' – ' + st.sp.rival, '#ff5d73');
    if (was === 'headliner' && st.stage === 5) completeStage(st.hj ? 60000 : 20000);
    if (was === 'takeover' && st.stage === 7) completeStage(250000); }
  function drain() { if (st.saveT > 0 && !st.tilted) { say('BALL SAVED', '#7dffb0', 34, 'BIG'); newBall(true); st.saveT = 0; launch(.8); return; }
    if (G.gm === 2) { say('ROADIES BRING A NEW BALL', '#7dffb0'); later(.8, () => newBall(true)); return; }   /* Jam: no game over; Wrap up ends the show */
    const bonus = st.tilted ? 0 : st.bonus * st.mult; st.sc += bonus; st.bonus = 0; st.mult = 1; st.mb = null; st.fx.dark = 1; st.kickLit = true; st.orbitRow = 0; hapt([30, 40]);
    say(bonus ? 'BONUS ' + bonus.toLocaleString('en-US') : 'BALL LOST', '#ffe14d', 0, 'BIG');
    st.ball++; if (st.ball > 3) { st.over = true; const sc = st.sc, pb = store.get('rock_pb', { combo: 0, jack: 0 }); pb.combo = Math.max(pb.combo, st.stats.bestCombo); pb.jack = Math.max(pb.jack, st.stats.bigJack); store.set('rock_pb', pb);
      return later(1.3, () => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: 'Rock Arena · reached ' + STAGES[st.stage][0].toLowerCase() + ' · best combo ×' + pb.combo + ' · biggest jackpot ' + pb.jack.toLocaleString('en-US'), score: sc })); }
    later(1.1, () => { if (!st.over) newBall(); }); }
  function stop() { if (MU()) MUS.quit(); if (typeof PIN3D !== 'undefined') PIN3D.hide(true); }

  /* ---------- lamps: every light's brightness, from the rules and the light show ---------- */
  function lights(dt) { const L = st.L, t = st.t, bl = Math.sin(t * 8) > 0 ? 1 : .15, slow = .55 + .45 * Math.sin(t * 4), fx = st.fx, S = st.sp, i = st.stage, wt = waiting();
    fx.all = Math.max(0, fx.all - dt * 1.6); fx.strobe = Math.max(0, fx.strobe - dt); fx.shake = Math.max(0, fx.shake - dt * 1.8); fx.rampRun = fx.rampRun.map(v => Math.max(0, v - dt * .9)); fx.dark = Math.max(0, fx.dark - dt * .7); fx.flash = fx.flash.map(v => Math.max(0, v - dt * 3.2));
    fx.laser = Math.max(0, fx.laser - dt); fx.sweep = Math.max(0, fx.sweep - dt * .8); fx.pyro = Math.max(0, fx.pyro - dt * 1.2); fx.smoke = Math.max(0, fx.smoke - dt * .25); fx.crowd = Math.max(0, fx.crowd - dt * .5);
    st.waves.forEach(w => { w.t += dt; }); st.waves = st.waves.filter(w => w.t < .7); st.arcs.forEach(a => { a.t += dt; }); st.arcs = st.arcs.filter(a => a.t < .28); st.jmShow = Math.max(0, (st.jmShow || 0) - dt);
    const bt = beat(); fx.gi = (MUS.M.on && bt >= 0 ? .72 + .38 * Math.pow(1 - (bt % 1), 3) : 1) * (1 - fx.dark * .75) * (st.tilted ? .25 : 1); fx.beat = bt;
    const set = (k, v) => { L[k] = lerp(L[k] || 0, Math.max(v, fx.all > 0 ? Math.min(1, fx.all) * (Math.sin(t * 30) > 0 ? 1 : .4) : 0, fx.strobe > 0 && Math.sin(t * 22 + k.length) > .5 ? 1 : 0), Math.min(1, dt * 30)); };
    SCOL.forEach((c, k) => set('set' + k, k < i ? 1 : k === i ? bl : (wt ? Math.max(0, Math.sin(t * 5 - k)) ** 6 : 0)));
    set('neck', i === 3 || i === 1 || st.mb === 'takeover' ? slow : .12); set('rig', i === 1 || st.riserLit || st.mb === 'takeover' ? slow : .12); set('stage', doorOpen() ? bl : .12); set('pyro', st.riserLit ? slow : .12); set('orbit', st.orbit ? bl : .12);
    set('trap', T.holes.trap.open ? bl : 0); set('kick', st.kickLit ? 1 : 0); set('encore', st.encoreLit ? 1 : 0); set('roadie', st.roadie ? slow : 0); set('save', st.saveT > 0 ? (st.saveT < 2 ? bl : 1) : 0); set('spot', i === 6 ? bl : .2);
    T.lanes.forEach(q => set('lane' + q.i, q.on ? 1 : st.skillOn && q.i === st.skill ? bl : 0)); T.rock.forEach(q => set('rock' + q.i, q.on ? 1 : 0)); T.amp.forEach(q => set('amp' + q.i, q.down ? 1 : 0)); T.vox.forEach(q => set('vox' + q.i, q.lit ? 1 : 0)); T.keys.forEach(q => set('keys' + q.i, q.lit ? 1 : 0));
    T.cym.forEach(q => set('cym' + q.i, q.hit ? 1 : i === 2 ? slow * .6 : 0)); [0, 1, 2].forEach(k => set('lock' + k, st.locks > k ? 1 : i === 5 ? bl * .6 : 0)); set('frets', i === 3 ? (S.frets || 0) / 26 : 0); }

  /* ---------- the dot-matrix display and the backglass ---------- */
  let dC = null, dM = null, dMk = '', dB = null;
  /* the dot-matrix display: 160×40 amber dots (the off dots glow faintly, like a real one). Text is solid, never flickering; long
     messages wrap to two big lines; the score rolls up so every award is seen, and the last big award shows beside the score */
  const DW = 160, DH = 40, DF = 'Inter, system-ui, sans-serif';
  function fitFont(d, s, w, max, wt) { let z = max; d.font = wt + ' ' + z + 'px ' + DF; while (z > 7 && d.measureText(s).width > w) { z--; d.font = wt + ' ' + z + 'px ' + DF; } return z; }
  function wrap2(s) { if (s.length <= 14) return [s]; const w = s.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best[2]) best = [a, b, m]; } return best ? [best[0], best[1]] : [s]; }
  function dmd(c, R) { const W = DW, H = DH; if (!dC) { dC = document.createElement('canvas'); dC.width = W; dC.height = H; } const d = dC.getContext('2d'); d.fillStyle = '#000'; d.fillRect(0, 0, W, H); d.textBaseline = 'middle'; d.textAlign = 'center'; d.fillStyle = '#fff'; const cur = st.dmd.cur;
    if (cur) { const k = cur.t / cur.d, L = wrap2(cur.s);
      if (cur.anim === 'BIG') { const r = 30 + k * 120; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + st.t * 1.5; d.fillRect(80 + Math.cos(a) * r, 20 + Math.sin(a) * r * .3, 2, 2); } }
      const sc = cur.anim === 'BIG' ? Math.min(1, .5 + k * 8) : 1, ox = cur.anim === 'SCROLL' && L.length === 1 ? Math.max(0, 160 * (.35 - k)) : 0; d.save(); d.translate(80 + ox, 20); d.scale(sc, sc);
      if (L.length === 1) { fitFont(d, L[0], W - 8, 24, '900'); d.fillText(L[0], 0, 1); } else { const z = Math.min(fitFont(d, L[0], W - 8, 17, '900'), fitFont(d, L[1], W - 8, 17, '900')); d.font = '900 ' + z + 'px ' + DF; d.fillText(L[0], 0, -9); d.fillText(L[1], 0, 10); } d.restore(); }
    else { const s = Math.round(st.dsc).toLocaleString('en-US'), aw = st.award && st.t - st.award.t < 1.4 ? '+' + st.award.n.toLocaleString('en-US') : '';
      if (aw) { const z = fitFont(d, s, 100, 22, '900'); d.textAlign = 'left'; d.fillText(s, 4, 13); d.textAlign = 'right'; d.font = '800 ' + Math.min(13, z) + 'px ' + DF; d.fillText(aw, W - 3, 13); d.textAlign = 'center'; }
      else { fitFont(d, s, W - 8, 22, '900'); d.fillText(s, 80, 13); }
      const line = waiting() ? (G.gm === 2 && STAGE.keys().length ? 'SIDE KEY TO LAUNCH' : 'HOLD, THEN LET GO') : (st.stage + 1) + '. ' + STAGES[st.stage][0] + (st.stage === 6 ? ' ' + Math.ceil(st.sp.left) + 's' : ''),
        full = (G.gm === 2 ? 'JAM' : 'BALL ' + Math.min(3, st.ball)) + (st.tour > 1 ? ' · LEG ' + st.tour : '') + ' · ' + line;
      if (G.gm === 2 && !waiting()) { d.font = '800 10px ' + DF; d.textAlign = 'left'; d.fillText('JAM', 4, 32); for (let i = 0; i < 12; i++) { d.globalAlpha = i < st.jm ? 1 : .22; d.fillRect(30 + i * 10.4, 28, 8, 8); } d.globalAlpha = 1; d.textAlign = 'center'; }   /* the Jam meter */
      else { fitFont(d, full, W - 6, 11, '800'); d.fillText(full, 80, 32); } }
    const img = d.getImageData(0, 0, W, H), px = img.data; for (let i = 0; i < px.length; i += 4) { const v = px[i] > 110 ? 255 : px[i] > 45 ? 150 : 26; px[i] = v; px[i + 1] = v * .64; px[i + 2] = v * .12; px[i + 3] = 255; } d.putImageData(img, 0, 0);
    c.save(); c.fillStyle = '#0a0500'; rr(c, R.x - 3, R.y - 3, R.w + 6, R.h + 6, 6); c.fill(); c.strokeStyle = 'rgba(255,170,40,.45)'; c.lineWidth = 1; c.stroke(); c.imageSmoothingEnabled = false; c.drawImage(dC, R.x, R.y, R.w, R.h); c.imageSmoothingEnabled = true;
    const mk = Math.round(R.w) + 'x' + Math.round(R.h); if (dMk !== mk) { dMk = mk; const dp = Math.min(2, G.dpr || 1); dM = document.createElement('canvas'); dM.width = Math.round(R.w * dp); dM.height = Math.round(R.h * dp); const q = dM.getContext('2d'), sx = dM.width / W, sy = dM.height / H;
      q.fillStyle = '#0a0500'; q.fillRect(0, 0, dM.width, dM.height); q.globalCompositeOperation = 'destination-out'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { q.beginPath(); q.arc((x + .5) * sx, (y + .5) * sy, Math.min(sx, sy) * .47, 0, TAU); q.fill(); } }
    c.drawImage(dM, R.x, R.y, R.w, R.h); c.restore(); }
  function backglass(c, x, y, w, h) { const t = st.t, gi = st.fx.gi; c.save(); rr(c, x, y, w, h, 8); c.clip(); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a0608'); gr.addColorStop(1, '#0c0204'); c.fillStyle = gr; c.fillRect(x, y, w, h);
    for (let i = 0; i < 9; i++) { const bx = x + w * (i + .5) / 9, hh = h * (.25 + .5 * Math.abs(Math.sin(t * (2 + i * .3) + i))) * gi; const g2 = c.createLinearGradient(bx, y + h, bx, y + h - hh); g2.addColorStop(0, 'rgba(255,60,40,.5)'); g2.addColorStop(1, 'rgba(255,210,60,0)'); c.fillStyle = g2; c.fillRect(bx - 6, y + h - hh, 12, hh); }
    /* laid out from the bottom up (the display sits at the bottom, drawn by draw()): the Jam meter, then the title if there is room */
    let top = y + h - (st.dmdH || 30) - 12; const fz = (s, mx, wt) => { c.font = wt + ' ' + mx + 'px ' + DF; let z = mx; while (z > 7 && c.measureText(s).width > w - 16) { z -= .5; c.font = wt + ' ' + z + 'px ' + DF; } return z; };
    if (G.gm === 2 && top - y <= 40 && top - y > 14) { const n = 12, x0 = x + 44, bw = (w - 54) / n, by = top - 13; txt(c, 'JAM', x + 24, by + 4.5, { s: 10, w: 900, c: '#fff' });   /* small phones: the meter on one line */
      for (let i = 0; i < n; i++) { const on = i < st.jm; c.fillStyle = on ? (i < 4 ? '#3ef3ff' : i < 8 ? '#ff5df0' : '#ffe14d') : 'rgba(255,255,255,.14)'; rr(c, x0 + i * bw, by, bw - 3, 9, 3); c.fill(); } top = by - 4; }
    else if (G.gm === 2 && top - y > 40) { const n = 12, bw = (w - 28) / n, nx = 'NEXT: ' + PRIZES[st.prize % PRIZES.length][0], hd = 'JAM METER · PLAY ON THE BEAT';
      txt(c, nx, x + w / 2, top - 7, { s: fz(nx, 10, 800), w: 800, c: '#7dffb0' }); const by = top - 24;
      for (let i = 0; i < n; i++) { const on = i < st.jm; c.fillStyle = on ? (i < 4 ? '#3ef3ff' : i < 8 ? '#ff5df0' : '#ffe14d') : 'rgba(255,255,255,.14)'; rr(c, x + 14 + i * bw, by, bw - 3, 9, 3); c.fill(); }
      txt(c, hd, x + w / 2, by - 9, { s: fz(hd, 10, 800), w: 800, c: '#fff' }); top = by - 18; }
    const room = top - y; if (room > 34) { const fs = Math.min(30, w / 7.4, room * .48); c.save(); c.shadowColor = '#ff3a2a'; c.shadowBlur = 14 + 10 * st.fx.all; txt(c, 'ROCK ARENA', x + w / 2, y + Math.max(fs * .62 + 4, room * .42), { s: fs, w: 900, c: '#ffd23e' }); c.restore();
      if (room > fs + 22) txt(c, (st.stage + 1) + '. ' + STAGES[st.stage][0], x + w / 2, y + Math.max(fs * .62 + 4, room * .42) + fs * .78, { s: 10.5, w: 800, c: SCOL[st.stage] }); }
    c.restore(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; rr(c, x, y, w, h, 8); c.stroke(); }

  /* ---------- drawing: 3D when ready, a flat table otherwise; then pops, display, ball-size switch, banners ---------- */
  function draw(c) { if (!st || !T) return; const Bx = st.box || box(); let v3 = false;
    if (typeof PIN3D !== 'undefined' && PIN3D.ok() && typeof PINROCK3D !== 'undefined') v3 = PIN3D.frame(T, st, Bx, { mu: MU(), rock: true, waiting: waiting(), plunge: st.plunger ? cl((performance.now() - st.plunger.t) / 1000, 0, 1) : 0 });
    if (!v3) flat(c, Bx);
    const k0 = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k0) / 2, oy = Bx.y + (Bx.h - H0 * k0) / 2, toScr = v3 ? (x, y, z) => PIN3D.project(x, y, z) : (x, y) => [ox + x * k0, oy + y * k0];
    st.pops.forEach(q => { const p = toScr(q.x, q.y, q.z || 40); if (p) txt(c, q.s, p[0], p[1] - q.t * 34, { s: 13, w: 900, c: q.col, sh: 1 }); });
    const wt = waiting(); st.pillR = { x: Bx.x + (Bx.w - 124) / 2, y: Bx.y + 6, w: 124, h: 30 };
    if (v3) { const now = performance.now(); if (!dB) { dB = document.createElement('canvas'); dB.width = 640; dB.height = 160; } if (!st.dmdT || now - st.dmdT > 50) { st.dmdT = now; const q = dB.getContext('2d'); q.clearRect(0, 0, 640, 160); dmd(q, { x: 3, y: 3, w: 634, h: 154 }); st.dmdCv = dB; st.dmdVer = (st.dmdVer || 0) + 1; } }   /* the apron's dot-matrix display */
    else { const dh = 40, dw = 160; dmd(c, { x: Bx.x + (Bx.w - dw) / 2, y: Bx.y + Bx.h - dh - 6, w: dw, h: dh }); }
    if (wt) { const P = ballPill(), big2 = BR() > 14; c.save(); c.fillStyle = 'rgba(10,6,14,.78)'; rr(c, P.x, P.y, P.w, P.h, P.h / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#ffd23e'; rr(c, P.x + (big2 ? P.w / 2 : 0) + 2, P.y + 2, P.w / 2 - 4, P.h - 4, (P.h - 4) / 2); c.fill(); txt(c, P.w < 116 ? 'Std' : 'Std ball', P.x + P.w / 4, P.y + P.h / 2 + 4, { s: 11, w: 800, c: big2 ? '#fff' : '#1a0b16' }); txt(c, 'Large', P.x + P.w * .75, P.y + P.h / 2 + 4, { s: 11, w: 800, c: big2 ? '#1a0b16' : '#fff' }); c.restore();
      if (st.plunger) { const pull = cl((performance.now() - st.plunger.t) / 1000, 0, 1), x = Bx.x + Bx.w - 14, y = Bx.y + Bx.h - 160; c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, x, y, 6, 90, 3); c.fill(); c.fillStyle = pull > .85 ? '#ff5d73' : '#ffe14d'; rr(c, x, y + 90 - 90 * pull, 6, 90 * pull, 3); c.fill(); } }
    const now = performance.now(); if (st.fpsT) { const f = 1000 / Math.max(1, now - st.fpsT); st.fps = st.fps ? lerp(st.fps, f, .05) : f; } st.fpsT = now;   /* the real frame rate on this phone */
    if (st.fps && DEV()) { const f = Math.round(st.fps), q = typeof PIN3D !== 'undefined' && PIN3D.Q ? PIN3D.Q.k : 1; txt(c, f + ' fps' + (v3 && q < .99 ? ' · ' + Math.round(q * 100) + '% res' : ''), Bx.x + 8, Bx.y + Bx.h - 8, { s: 10, w: 700, c: f >= 55 ? 'rgba(125,255,176,.55)' : f >= 40 ? 'rgba(255,225,77,.6)' : 'rgba(255,93,115,.7)', a: 'left' }); }
    banner(c, st.ban); }
  function flat(c, Bx) { const k = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k) / 2, oy = Bx.y + (Bx.h - H0 * k) / 2; c.save(); c.translate(ox, oy); c.scale(k, k);
    const P = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
    P(T.outer); c.closePath(); const gr = c.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, '#24101a'); gr.addColorStop(1, '#0c0508'); c.fillStyle = gr; c.fill();
    P([...T.riserP, T.riserP[0]]); c.fillStyle = '#4a2010'; c.fill(); c.beginPath(); c.arc(T.stage.x, T.stage.y, T.stage.r, 0, TAU); c.fillStyle = '#5a3a1a'; c.fill(); c.strokeStyle = '#ffd23e'; c.lineWidth = 4; c.stroke();
    c.lineCap = c.lineJoin = 'round'; T.walls.forEach(w => { c.strokeStyle = w.lv ? '#ff9a3e' : '#aeb6c2'; c.lineWidth = w.k === 'outer' ? 8 : 5; P(w.pts); c.stroke(); });
    T.ramps.forEach(R => { c.strokeStyle = R.kind === 'neck' ? 'rgba(255,176,46,.35)' : R.kind === 'rig' ? 'rgba(62,243,255,.3)' : 'rgba(255,210,62,.3)'; c.lineWidth = 30; P(R.path); c.stroke(); });
    [...T.bump, ...T.drums].forEach(q => { c.fillStyle = q.fl > .1 ? '#fff' : q.lv ? '#d4202a' : '#ffb020'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); });
    T.amp.forEach(q => { if (q.down) return; c.strokeStyle = '#ff8c2a'; c.lineWidth = 8; P([q.a, q.b]); c.stroke(); }); c.strokeStyle = '#c9fbff'; c.lineWidth = 8; P([T.spot.seg.a, T.spot.seg.b]); c.stroke();
    T.slings.forEach(s => { c.fillStyle = '#ff2e2e'; P([s.a, s.b, s.c]); c.closePath(); c.fill(); });
    Object.values(T.holes).forEach(hq => { c.fillStyle = '#000'; c.beginPath(); c.arc(hq.x, hq.y, hq.r, 0, TAU); c.fill(); });
    st.balls.forEach(b => { const r = T.br * (1 + (b.z || 0) / 160); c.fillStyle = '#e3e8ee'; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); });
    T.fl.forEach(f => { const [tx, ty] = tip(f); c.strokeStyle = '#e8ecf2'; c.lineWidth = f.mini ? 9 : 15; P([[f.x, f.y], [tx, ty]]); c.stroke(); c.strokeStyle = '#e8453c'; c.lineWidth = f.mini ? 3 : 5; c.stroke(); });
    c.restore(); }
  return { start, step, draw, lay, stop, flick, onKey, down: p => press(p, 'm'), up: () => release('m'), down2: (p, id) => press(p, id), up2: (p, id) => release(id), waiting, canSwitch: () => !!st && !st.over && st.ball === 1 && st.sc === 0 && waiting(),
    test: { get st() { return st; }, get T() { return T; }, press, release, flip, launch, waiting, beginStage, completeStage, STAGES } };
})();
