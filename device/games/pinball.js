/* ======================= Pinball: five real 3D tables (MindSpin's flagship) =======================
   Nebula, Rock Arena, Deep Ocean, Dragon Volcano and Neon City (designs in pintables.js), each played three ways.
     Classic  real pinball: two ramps (a chrome wireform and a clear plastic ramp), the orbit with its spinner, the Black Hole scoop
              (two-ball lock), a 5-bank and a 3-bank of drop targets, the moving Comet behind the 5-bank, five pop bumpers round a
              spinning planet, a captive Moon ball, slingshots, top lanes with lane change and skill shot, an upper flipper fed by
              the orbit, a kickback in the left outlane, ball save, bonus multiplier, missions, multiball with jackpots, Supernova.
     Musical  the same table played as an instrument: bumpers walk a chord progression, ramps play rising runs, targets climb the
              scale, the spinner rolls an arpeggio, missions bring the band in layer by layer. In key and on the beat.
     Jam      the musical table inside the Jam frame: the side keys are the flippers (left keys = left flipper, right keys = both
              right flippers, hold a key to hold), the loops play on from ball to ball.
   The table lives in its own units (500 wide, 1000 deep). The physics is 2D on the table plane (segments, flippers with real
   swing, sub-stepping, ramp paths, scoop, drops, captive ball); a ball's height comes from the ramps. The picture is three.js
   (pinball3d.js, loaded only when Pinball opens); if WebGL can't start, the same table is drawn flat (draw2d below). */
const pinball = (() => {
  let st = null, T = null;
  const W0 = 500, H0 = 1000;
  const BEST = { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b };
  const g = { touchOnly: true, frameOpt: { compact: true, noScore: true, top: 52 }, music: 'always', recentre: true, id: 'pinball',   /* Jam: the compact keyboard (no top rows, no Jam score or wrap-up), founder 15 Dec */
    n: 'Pinball', hue: '#ff5d9e', ic: 'gpinball', line: 'Ten real 3D tables, each its own game.',
    tag: 'Five full 3D pinball tables, each with its own flippers, bumpers, ramps, toys, lights and music. Complete the missions to lock balls and start multiball. Pick a table below.',
    how: { touch: 'Touch the left or right half of the table to flip (each side works all the flippers on that side). Hold, then let go, to pull the plunger and launch.', motion: 'Touch left or right to flip; hold and let go to launch. Tilt the phone to lean on the table, flick it to nudge.' },
    best: BEST,
    modes: [{ n: 'Classic', tag: 'Real pinball: missions, a two-ball lock, multiball and jackpots. Three balls.', best: BEST },
      { n: 'Musical', tag: 'The table is the instrument: bumpers walk the chords, the ramps play rising runs, targets climb the scale, the spinner rolls an arpeggio, and every mission brings in more of the band.', best: BEST },
      { n: 'Jam', tag: 'Play the table and the keyboard at once. The keyboard is the flippers: left keys flip left, right keys flip both right flippers, hold a key to hold. Loops play on between balls.', best: BEST,
        how: { touch: 'Play the keys down the left side to work the left flipper and the right side for the right ones. You can also touch the table.', motion: 'Play the keys down the sides to flip; tilt the phone to lean on the table, flick it to nudge.' } }] };
  g.multi = true; g.jamAlways = () => G.gm === 2;
  /* the tables, picked like a game's worlds: on the start card, or along the bottom before the first ball is launched */
  g.worlds = () => PINTABLES.map(t => t.short); g.worldNames = () => PINTABLES.map(t => t.n); g.worldKey = 'pin_table'; g.world = () => cl(store.get('pin_table', 0) | 0, 0, PINTABLES.length - 1);
  g.setWorld = i => { const was = RK; store.set('pin_table', cl(i | 0, 0, PINTABLES.length - 1)); if (st || was) { if (was && was.stop) was.stop(); g.start(G); } };
  g.canSwitch = () => !!st && !st.over && st.ball === 1 && st.sc === 0 && waiting();
  const MU = () => G.gm >= 1, JAM = () => G.gm === 2 && STAGE.active(), grv = () => (G.gm === 2 || !T ? store.get('mus_groove', 'funk') : T.def.groove);   /* Musical plays the table's own music; in Jam the band is yours */
  const D = () => [{ g: .95, save: 10, flip: 1.15, tilt: 3.4 }, { g: 1.12, save: 6, flip: 1, tilt: 2.6 }, { g: 1.3, save: 3, flip: .94, tilt: 2 }][KM() ? 0 : G.diff];
  const MKIND = [[3, 'ramp'], [1, 'drops'], [1, 'lanes'], [1, 'comet'], [2, 'lock']];   /* easiest first: ramps come often, the lanes take aim */
  let MISSIONS = MKIND.map(([n, k], i) => [PINTABLES[0].words.missions[i], n, k]);
  const MCOL = ['#3ef3ff', '#ff9f43', '#ffe14d', '#7dffb0', '#b48cff'];
  const REST = .6, UP = -.48;

  /* ---------- the table, built from its design in pintables.js (in table units: 500 wide, 1000 deep) ---------- */
  let TI = 0; const TD = () => PINTABLES[TI];
  function build() { const d = TD(), th = d.theme, wd = d.words, B = { x: 0, y: 0, w: W0, h: H0 }, X = u => u * W0, Y = v => v * H0, P = (u, v) => [X(u), Y(v)], segs = [], walls = [], br = 14;
    const wall = (pts, o = {}) => { for (let i = 1; i < pts.length; i++) segs.push(Object.assign({ a: pts[i - 1], b: pts[i], e: .45 }, o)); walls.push({ pts, k: o.k || 'rail' }); return pts; };
    const arcPts = (cu, cv, ru, rv, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(P(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv)); } return o; };
    /* the cabinet every table shares: outer wall and arch, the shooter lane and its one-way gate */
    const outer = wall([P(.02, .995), P(.02, .24), ...arcPts(.5, .24, .48, .2, Math.PI, Math.PI * 2, 32).slice(1), P(.98, .24), P(.98, .995)], { k: 'outer' });
    wall([P(.90, .995), P(.90, .30)], { k: 'lane' });
    const gate = { a: P(.90, .30), b: P(.975, .215), e: .35, gate: true }; segs.push(gate);
    d.walls.forEach(w => wall(w.p.map(q => P(q[0], q[1])), { e: w.e != null ? w.e : .45, k: w.k || 'rail' }));
    d.posts.forEach(u => wall([P(u, .085), P(u, .145)], { k: 'post', post: true }));   /* top lane posts */
    const ca = Math.cos(REST), sa = Math.sin(REST);
    const fl = d.flippers.map(([u, v, s2, side, len], i) => ({ x: X(u), y: Y(v), s: s2, side, len, up: i >= 2, a: REST, w: 0, held: false }));
    const onF = (f, k) => [f.x + k * (ca * br * 1.4 + sa * 6), f.y + sa * br * 1.4 - ca * 6];   /* the inlanes end on the flippers' top edge */
    wall([P(.115, .75), onF(fl[0], 1)], { e: .25, k: 'guide' }); wall([P(.805, .75), onF(fl[1], -1)], { e: .25, k: 'guide' });
    const slings = [[P(.17, .645), P(.255, .775), P(.17, .735)], [P(.75, .645), P(.665, .775), P(.75, .735)]].map(([a, b, c2], i) => { segs.push({ a, b, e: 1.05, kick: B.h * .55, sling: i }); wall([a, c2, b], { e: .35, k: 'sling' }); return { a, b, c: c2, i, fl: 0 }; });
    const bank = (o, id) => { const out = []; for (let i = 0; i < o.n; i++) { const t0 = i / o.n, t1 = (i + o.f) / o.n, a = P(lerp(o.a[0], o.b[0], t0), lerp(o.a[1], o.b[1], t0)), b = P(lerp(o.a[0], o.b[0], t1), lerp(o.a[1], o.b[1], t1)), t = { i, bank: id, down: false, a, b, fl: 0, dz: 0, face: o.face }; segs.push({ a, b, e: .45, drop: t }); out.push(t); } return out; };
    const drops5 = bank(d.bank5, 5), drops3 = bank(d.bank3, 3);
    const cd = d.comet, comet = { u0: cd.u0, u1: cd.u1, v: cd.v, w: cd.w, t: 0, x: X((cd.u0 + cd.u1) / 2), fl: 0, seg: { a: P(cd.u0, cd.v), b: P(cd.u0 + cd.w, cd.v), e: .55, comet: true } }; segs.push(comet.seg);
    const bump = d.bumpers.map(([u, v, r], i) => ({ x: X(u), y: Y(v), r, i, fl: 0, ring: 0, kc: null }));
    const planet = { x: X(d.toy[0]), y: Y(d.toy[1]), r: d.toy[2], a: 0, w: .4, fl: 0 };
    const scoop = { x: X(d.scoop[0]), y: Y(d.scoop[1]), r: br * 1.5, fl: 0, spin: 0, eject: d.eject || [.35, .55] };
    /* the captive ball: a short clear channel, the ball inside it, a target at its top, a peaked roof so nothing rests on it */
    const cp = d.captive, cw = .03; wall([P(cp.u - cw, cp.bot), P(cp.u - cw, cp.top)], { k: 'clear' }); wall([P(cp.u + cw, cp.bot), P(cp.u + cw, cp.top)], { k: 'clear' });
    const moonT = { a: P(cp.u - cw, cp.top), b: P(cp.u + cw, cp.top), fl: 0 }; wall([P(cp.u - cw, cp.top), P(cp.u, cp.top - .018), P(cp.u + cw, cp.top)], { e: .35, k: 'roof' });
    const cap = { x: X(cp.u), y: Y(cp.rest), y0: Y(cp.rest), yTop: Y(cp.top) + br + 2, vy: 0, r: br };
    const spin = { x0: X(d.spinner.u0), x1: X(d.spinner.u1), y: Y(d.spinner.v), a: 0, w: 0, acc: 0 };
    const kick = { x: X(d.kick.u), y: Y(d.kick.v), fl: 0, zone: [X(.105), Y(.885)] };
    const H = (s, n) => s < .2 ? n * (s / .2) ** .8 : s > .8 ? n * ((1 - s) / .2) ** 1.4 : n;   /* ramp height along its length */
    const ramps = d.ramps.map((r, id) => { const R = { id, name: wd.ramps[id], kind: r.kind, mouth: [X(r.mouth[0]), Y(r.mouth[1]), X(r.mouth[2]), Y(r.mouth[3])], hmax: r.hmax, col: r.kind === 'wire' ? th.wire : th.plastic, path: r.path.map(q => P(q[0], q[1])), fl: 0 };
      R.len = plen(R.path); R.h = s => H(s / R.len, R.hmax); return R; });
    const lanes = d.lanes.map((u, i) => ({ x: X(u), y: Y(.115), on: false, i, fl: 0 }));
    /* the inserts (lamps under the playfield), placed by each shot, and the printed labels beside them */
    const ins = [], labels = [], I = (u, v, r, col, sh, key, rot) => { ins.push({ x: X(u), y: Y(v), r, col, sh, key, rot: rot || 0 }); return ins.length - 1; }, L = (txt, u, v, col, rot) => labels.push([txt, u, v, col, rot || 0]);
    const mc = (d.ins && d.ins.missions) || [.46, .815]; MCOL.forEach((col, i) => I(mc[0] + (i - 2) * .05, mc[1], 11, col, 'star', 'm' + i));
    [2, 3, 4, 5, 6].forEach((n, i) => I(.39 + i * .035, .705, 7, '#ffe14d', 'circle', 'x' + n));
    ramps.forEach((R, i) => { const u = (R.mouth[0] + R.mouth[2]) / 2 / W0, v = R.mouth[3] / H0 + .028; I(u, v, 13, R.col, 'arrow', i ? 'rampR' : 'rampL'); L(wd.rampLab[i], u, v + .036, R.col); });
    I(d.scoop[0] + .008, d.scoop[1] + .14, 13, '#b48cff', 'arrow', 'scoop'); L(wd.scoop, d.scoop[0] + .008, d.scoop[1] + .215, '#c9f');
    I(.06, d.spinner.v + .06, 11, '#7dffb0', 'arrow', 'orbit'); L(wd.orbit, .06, d.spinner.v + .02, '#9fc', -Math.PI / 2);
    I((cd.u0 + cd.u1) / 2, cd.v + .11, 12, '#3ef3ff', 'arrow', 'comet'); L(wd.comet, (cd.u0 + cd.u1) / 2, cd.v + .142, '#7ff');
    const b3 = d.bank3, bc = [(b3.a[0] + b3.b[0]) / 2, (b3.a[1] + b3.b[1]) / 2]; I(bc[0] + b3.face[0] * .05, bc[1] + b3.face[1] * .05, 11, '#ff9f43', 'arrow', 'bank3', Math.atan2(b3.face[0], -b3.face[1]));
    const mu0 = Math.min(.62, Math.max(.2, cp.u - .075)); [0, 1, 2, 3].forEach(i => I(mu0 + i * .03 - .045, cp.bot + .02, 8, '#e8f0ff', 'circle', 'moon' + i)); L(wd.moon, mu0, cp.bot + .047, '#eef');
    I(d.kick.u, d.kick.v - .075, 11, '#ff5d73', 'circle', 'kick'); L('KICK', d.kick.u, d.kick.v - .045, '#f99'); I(.46, .955, 12, '#7dffb0', 'circle', 'save'); L('SHOOT AGAIN', .46, .985, '#9fc');
    I(d.scoop[0] - .02, d.scoop[1] + .185, 7, '#b48cff', 'circle', 'lock0'); I(d.scoop[0] + .03, d.scoop[1] + .185, 7, '#b48cff', 'circle', 'lock1');
    lanes.forEach(q => I(q.x / W0, .158, 8, '#ffe14d', 'arrow', 'lane' + q.i));
    [[drops5, d.bank5, 'd5'], [drops3, d.bank3, 'd3']].forEach(([D3, o, k]) => D3.forEach((q, i) => I((q.a[0] + q.b[0]) / 2 / W0 + o.face[0] * .025, (q.a[1] + q.b[1]) / 2 / H0 + o.face[1] * .025, 6, '#ff9f43', 'circle', k + i)));
    I(.46, .655, 16, '#ff5d9e', 'star', 'jack');
    return { B, X, Y, P, segs, walls, outer, gate, fl, slings, drops5, drops3, comet, bump, planet, scoop, cap, moonT, spin, kick, ramps, lanes, ins, labels, br, launch: P(.94, .955), drainY: Y(1.03),
      def: d, words: wd, theme: th, title: wd.title, orb: { lx: X(.10), rx0: X(.80), rx1: X(.90) } }; }
  const tip = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; };
  function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
  function along(P, s) { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l) { const k = s / l; return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } s -= l; }
    const n = P.length - 1; return [P[n][0], P[n][1], Math.atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0])]; }

  /* ---------- where the table sits on screen (the 3D view and the flat view both use it) ---------- */
  const DMDH = () => JAM() ? 30 : 54;
  function box() { const W = G.W, H = G.H; if (STAGE.active()) { const K = STAGE.keys().filter(k => k.t === 'fr'), xs = z => K.filter(k => k.zone === z).flatMap(k => k.pts.map(q => q[0])), ty = K.filter(k => k.zone === 'top').flatMap(k => k.pts.map(q => q[1]));
      const l = Math.max(4, ...xs('left')) + 4, r = Math.min(W - 4, ...xs('right')) - 4, y = (ty.length ? Math.max(...ty) : 52 * Math.min(W / 390, H / 844, 1.3)) + 6; return { x: l, y, w: r - l, h: H - 4 - y, jam: true, dmd: { x: l, y, w: r - l, h: DMDH() } }; }
    const y = Math.max(G.hudY || 64, 64) - 12, dw = Math.min(W - 24, 4 * DMDH() + 40); return { x: 0, y: y + DMDH() + 6, w: W, h: H - y - DMDH() - 6, dmd: { x: (W - dw) / 2, y, w: dw, h: DMDH() } }; }
  g.lay = () => { if (!st) return; st.box = box(); st.jam = STAGE.active(); };
  g.start = () => { TI = cl(store.get('pin_table', 0) | 0, 0, PINTABLES.length - 1); T = build(); MISSIONS = MKIND.map(([n, k], i) => [T.words.missions[i], n, k]); st = { sc: 0, ball: 1, balls: [], extra: 0, mult: 1, bonus: 0, plunger: null, auto: 0, ptr: {}, keyHold: [0, 0], nud: 0, tilted: false, saveT: 0, pops: [], parts: [], t: 0, over: false, ban: null, launchT: 0,
      mission: 0, mprog: 0, locks: 0, lockLit: false, mball: false, jackpot: 0, combo: { n: 0, t: -9 }, ramps: 0, comets: 0, skill: 0, skillOn: false, orbit: null, chord: 0, notes: 0, band: 0, moon: 0, kickLit: true, spins: 0,
      L: new Float32Array(T.ins.length), fx: { all: 0, strobe: 0, chase: 0, cluster: 0, rampRun: [0, 0], shake: 0, gi: 1, dark: 0, flash: [0, 0, 0, 0], laser: 0, sweep: 0 }, waves: [], arcs: [], jm: 0, prize: 0, tk: false, loopI: 0, keyN: 0, dmd: { q: [], cur: null }, box: null, jam: false, later: [] };
    g.lay(); newBall(true); if (MU()) { if (!MUS.M.on) MUS.setOn(true); if (G.gm === 1 && !(MUS.live() && MUS.layerOn(2))) MUS.layer(2, grv()); } if (G.mode === 'motion') recenter();
    if (typeof PIN3D !== 'undefined') PIN3D.load(T); };
  function newBall(quiet) { const [x, y] = T.launch; st.balls = [{ x, y, vx: 0, vy: 0, inLane: true, trail: [], hold: 0, ramp: null, z: 0 }]; st.saveT = D().save; st.tilted = false; st.nud = 0; T.gate.off = true; st.fx.dark = 0;
    st.skill = (Math.random() * 3) | 0; st.skillOn = true; st.auto = G.gm === 2 ? 2.6 : 0; st.plunger = null; if (!quiet) say(st.ball === 3 ? 'LAST BALL' : 'BALL ' + st.ball, '#ffe14d', 0, 'BALL'); }

  /* ---------- sound: table sounds in Classic; in Musical and Jam the table plays notes, chords and runs in key ---------- */
  const V = () => (KIT.piano ? 'piano' : 'lead'), TV = k => { const v = T && T.def.voices[k]; return v && KIT[v] ? v : null; }, BUMPV = () => TV('bump') || (KIT.strings ? 'strings' : V()), RAMPV = () => TV('ramp') || (KIT.harp ? 'harp' : V()), TGTV = () => TV('tgt') || (KIT.marim ? 'marim' : V()), LOWV = () => TV('low') || (KIT.upright ? 'upright' : V());   /* each table has its own band of real instruments */
  let spinNote = 0;
  /* Jam: the table plays YOUR keyboard. Each toy plays one of the frame's keys (it lights up as if you pressed it): bumpers and the
     planet play chords, targets climb the notes, the ramps play the rising keys, the Black Hole switches one of your loops on or off */
  const KP = () => STAGE.keys().filter(k => k.t === 'fr' && k.kind !== 'skin' && !k.knob);
  function tableKey(kind, i) { const K = KP(); if (!K.length) return false; const by = f => K.filter(f), notes = by(k => k.kind === 'note'), chords = by(k => k.kind === 'chord'), rises = by(k => k.kind === 'rise' || k.kind === 'harm'), loops = by(k => k.kind === 'loop' && k.zone === 'top');
    const pick = (L, n) => L.length ? L[((n % L.length) + L.length) % L.length] : null, nx = () => st.keyN++;
    const k = { bump: () => pick(chords.length ? chords : notes, i), planet: () => pick(chords.length ? chords : notes, st.chord++), sling: () => pick(notes, i ? 7 : 2), drop: () => pick(notes, nx()), lane: () => pick(notes, i * 2 + 4), cap: () => pick(notes, nx()),
      moon: () => pick(rises.length ? rises : notes, nx()), comet: () => pick(rises.length ? rises : notes, nx()), ramp: () => pick(rises.length ? rises : notes, i || 0), spin: () => (st.spins % 2 ? null : pick(notes, nx())), kick: () => pick(notes, 0),
      scoop: () => pick(loops, st.loopI++) }[kind]; if (!k) return false; const key = k(); if (!key) return false;
    st.tk = true; try { STAGE.play(key); } finally { st.tk = false; } if (kind === 'bump' && T.bump[i]) T.bump[i].kc = key.col || null; return true; }
  /* Jam: keys played in time with the beat fill the Jam meter; a full meter wins the next prize */
  const PRIZES = [['LANES LIT · BONUS UP', () => { T.lanes.forEach(l => { l.on = false; }); st.mult = Math.min(6, st.mult + 1); }], ['JAM BALL SAVE', () => { st.saveT = Math.max(st.saveT, 12); }],
    ['LOCK IS LIT', () => { st.lockLit = true; }], ['KICKBACK LIT', () => { st.kickLit = true; }], ['JAM JACKPOT 50,000', () => { pts(50000, T.X(.46), T.Y(.4), '#ffffff'); }]];
  function jamHit() { const bt = beat(); let w = .5; if (bt >= 0) { const ph = (bt * 2) % 1, off = Math.min(ph, 1 - ph); w = off < .14 ? 1 : off < .24 ? .5 : 0; } if (!w) return; st.jm += w; st.jmShow = .4;   /* on the beat or the off-beat counts; near it counts half */
    if (st.jm >= 12) { st.jm = 0; const P = PRIZES[st.prize++ % PRIZES.length]; P[1](); say(P[0], '#7dffb0', 34, 'BIG'); big(2); st.fx.sweep = 1; } }
  function snd(kind, i) { if (JAM() && !st.tk && tableKey(kind, i)) return; if (!MU()) { const f = { bump: () => SFX.ding(.5 + i * .08), sling: () => SFX.clack(.8), drop: () => SFX.tick(1), lane: () => SFX.beep(700 + i * 120), ramp: () => { SFX.whoosh(); SFX.ding(1); }, scoop: () => SFX.thud(.6), comet: () => SFX.cheer(.4), flip: () => SFX.tick(.35), jack: () => SFX.cheer(1),
        spin: () => SFX.tick(.5), planet: () => SFX.rim(.7), moon: () => SFX.post(), kick: () => SFX.kick(), cap: () => SFX.clack(1) }[kind]; if (f) f(); return; }
    const D2 = grv();
    if (kind === 'bump') MUS.chord(st.chord++ % 4, D2, BUMPV(), 'pnb' + i, false, i === 4 ? 1 : 0);
    else if (kind === 'sling') MUS.hit(i ? 7 : 4, D2, LOWV(), -1, 'pns' + i, 1.3, true);
    else if (kind === 'drop') MUS.hit(4 + (st.notes++ % 7), D2, TGTV(), 1, 'pnt', 1.1, true);
    else if (kind === 'lane') MUS.hit(4 + i * 2, D2, RAMPV(), 1, 'pnl' + i, 1, true);
    else if (kind === 'ramp') MUS.rise(0, 1, RAMPV(), i ? [0, 4, 7, 11, 12, 16, 19, 23, 24] : [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], D2, 'pnr' + (i || 0));
    else if (kind === 'scoop') MUS.chordHere(BUMPV(), { gain: 1.1, fk: 'pnh', roll: true, oct: -1 });
    else if (kind === 'comet') MUS.rise(0, 0, TGTV(), [12, 7, 4, 0, 4, 7, 12], D2, 'pnc');
    else if (kind === 'flip') { if (G.gm === 1) MUS.hit(i ? 2 : 0, D2, LOWV(), -1, 'pnf' + i, .5, true); }
    else if (kind === 'spin') MUS.hit(2 + ([0, 2, 4, 7, 9, 7, 4, 2][spinNote++ % 8]), D2, KIT.harp ? 'harp' : TGTV(), 1, 'pnsp', .55, true);
    else if (kind === 'planet') MUS.chordHere(KIT.harp ? 'harp' : BUMPV(), { gain: .9, fk: 'pnp', roll: true });
    else if (kind === 'moon') MUS.hit(11, D2, KIT.bell ? 'bell' : TGTV(), 1, 'pnm', 1.1, true);
    else if (kind === 'cap') MUS.hit(7, D2, TGTV(), 1, 'pnq', .8, true);
    else if (kind === 'kick') MUS.hit(0, D2, LOWV(), -1, 'pnk', 1.4, true);
    else if (kind === 'jack') MUS.solo('lyric', 0, D2, TV('solo') || (KIT.sax ? 'sax' : V())); }
  function bandUp() { if (G.gm !== 1) return; const L = [0, 1, 3]; if (st.band < L.length) { const l = L[st.band++]; if (!(MUS.live() && MUS.layerOn(l))) MUS.layer(l, grv()); } }   /* Musical: each mission brings in more of the band (in Jam the band is yours) */

  /* ---------- scoring, the display, light-show cues ---------- */
  function pts(n, x, y, col) { const p = Math.round(n * st.mult); st.sc += p; st.bonus += Math.round(n / 20); if (x != null) st.pops.push({ x, y, z: 30, t: 0, s: p.toLocaleString('en-US'), col: col || '#ffe14d' }); }
  function spark(x, y, col, n, sp, z) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (sp || 220); st.parts.push({ x, y, z: z || 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(40, 260), t: 0, life: rnd(.3, .7), col }); } }
  /* effects the 3D view draws: shockwave rings on the playfield, lightning between toys, the four flasher domes, laser sweeps */
  function wave(x, y, col, r) { st.waves.push({ x, y, col, r: r || 20, t: 0 }); if (st.waves.length > 14) st.waves.shift(); }
  function arc(a, b, col) { st.arcs.push({ a, b, col, t: 0, seed: Math.random() * 1e4 }); if (st.arcs.length > 8) st.arcs.shift(); }
  const flash = (i, k) => { st.fx.flash[i] = Math.max(st.fx.flash[i], k || 1); };
  function fireworks(n) { for (let k = 0; k < (n || 4); k++) later(k * .18, () => { const x = T.X(rnd(.15, .8)), y = T.Y(rnd(.15, .6)), col = ['#ff5df0', '#3ef3ff', '#ffe14d', '#7dffb0', '#ffffff'][(Math.random() * 5) | 0]; spark(x, y, col, 40, 340, 140); wave(x, y, col, 30); }); }
  function big(laser) { st.fx.laser = Math.max(st.fx.laser, laser || 2.5); fireworks(5); [0, 1, 2, 3].forEach(i => flash(i, 1.2)); }
  /* say: the dot-matrix display shows it (anim: BALL, BIG, FLASH, SCROLL); the biggest moments also flash across the table */
  function say(s, col, z, anim) { st.dmd.q.length = 0; st.dmd.cur = { s, col: col || '#ffb547', t: 0, d: anim === 'BIG' ? 2.2 : 1.6, anim: anim || 'FLASH' }; if (z) st.ban = mkBanner(s, col || '#ffe14d', { z: Math.min(z, (G.W - 24) / (s.length * .64)), d: 1.3 }); }   /* long words shrink to fit the screen */
  function combo() { st.combo.n = st.t - st.combo.t < 4 ? st.combo.n + 1 : 1; st.combo.t = st.t; if (st.combo.n >= 2) { pts(5000 * st.combo.n, T.X(.46), T.Y(.6), '#7dffb0'); say('COMBO ×' + st.combo.n, '#7dffb0'); } }
  function progress(kind) { const m = MISSIONS[st.mission]; if (!m || m[2] !== kind) return; if (++st.mprog < m[1]) return;
    const was = st.mission; st.mission++; st.mprog = 0; pts(25000, T.X(.46), T.Y(.75), '#ff8ad8'); bandUp(); spark(T.X(.46), T.Y(.815), '#ff8ad8', 30, 300); buzz([20, 30, 40]); st.fx.all = Math.max(st.fx.all, .5); st.fx.sweep = 1; fireworks(3); flash(0); flash(1);
    const nx = MISSIONS[st.mission]; if (nx && nx[2] === 'lock') st.lockLit = true; say(st.lockLit && nx ? 'LOCK IS LIT' : 'MISSION COMPLETE', '#ff8ad8', 0, 'BIG'); if (m[2] === 'lanes' && !st.extra) { st.extra = 1; later(1.4, () => say('EXTRA BALL', '#3ef3ff', 36, 'BIG')); } }

  /* ---------- input ---------- */
  function flip(side, on) { if (!st || !T) return; const F = T.fl.filter(f => f.side === side); if (on && !F[0].held) { F.forEach(f => { f.held = true; }); snd('flip', side); buzz(5); if (!st.tilted) laneChange(side); } else if (!on) F.forEach(f => { f.held = false; }); }
  function laneChange(side) { const L = T.lanes, s = L.map(l => l.on); L.forEach((l, i) => { l.on = s[(i + (side ? 2 : 1)) % 3]; }); if (st.skillOn && waiting()) st.skill = (st.skill + (side ? 1 : 2)) % 3; }
  function waiting() { const b = st && st.balls[0]; return !!b && st.balls.length === 1 && b.inLane && b.vy === 0; }
  function press(p, id) { if (!st || st.over) return; if (waiting()) { st.plunger = { id, t: performance.now() }; return; } const B = st.box || box(), side = p.x < B.x + B.w / 2 ? 0 : 1; st.ptr[id] = side; flip(side, true); }
  function release(id) { if (!st) return; if (st.plunger && st.plunger.id === id) return launch(cl((performance.now() - st.plunger.t) / 1000, .3, 1));
    const side = st.ptr[id]; delete st.ptr[id]; if (side != null && !Object.values(st.ptr).includes(side) && !st.keyHold[side]) flip(side, false); }
  function launch(k) { const b = st.balls[0]; st.plunger = null; if (!b || !b.inLane) return; b.vy = -T.B.h * (1.55 + 1.05 * k); st.launchT = st.t; st.fx.shake = Math.max(st.fx.shake, .15); SFX.whoosh(); buzz(12); }
  g.down = p => press(p, 'm'); g.up = () => release('m'); g.down2 = (p, id) => press(p, id); g.up2 = (p, id) => release(id);
  g.onKey = k => { if (!st || st.tk || G.gm !== 2 || k.t !== 'fr' || k.kind === 'skin') return; jamHit(); if (k.zone !== 'left' && k.zone !== 'right') return;   /* Jam: the side keys are the flippers; every key you play feeds the Jam meter */
    if (waiting()) return launch(.75); const side = k.zone === 'left' ? 0 : 1; flip(side, true); st.keyHold[side] = Math.max(st.keyHold[side], .16); };
  g.flick = () => { if (!st) return; st.balls.forEach(b => { if (!b.inLane && !b.ramp && !b.hold) { b.vy -= T.B.h * .25; b.vx += rnd(-1, 1) * T.B.w * .2; } }); st.nud += 1; st.fx.shake = Math.max(st.fx.shake, .35); buzz(25);
    if (st.nud > D().tilt && !st.tilted) { st.tilted = true; T.fl.forEach(f => { f.held = false; }); st.fx.dark = 1; say('TILT', '#ff5d73', 46, 'BIG'); if (SFX.buzzer) SFX.buzzer(); } };

  /* ---------- physics ---------- */
  function hitSeg(b, s, r) { const ax = s.a[0], ay = s.a[1], dx = s.b[0] - ax, dy = s.b[1] - ay, L2 = dx * dx + dy * dy || 1, t = cl(((b.x - ax) * dx + (b.y - ay) * dy) / L2, 0, 1), px = ax + dx * t, py = ay + dy * t, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey);
    if (d >= r || d === 0) return null; const nx = ex / d, ny = ey / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * r; b.y = py + ny * r; if (vn < 0) { b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny; b.vx *= .985; b.vy *= .985; }
    if (s.kick && vn < -20) { b.vx += nx * s.kick; b.vy += ny * s.kick; } return { nx, ny, vn }; }
  function flipHit(b, f) { const [tx, ty] = tip(f), h = hitSeg(b, { a: [f.x, f.y], b: [tx, ty], e: .2 }, T.br + 6); if (!h) return; const w = f.w * f.s, rel = -w * (b.y - f.y) * h.nx + w * (b.x - f.x) * h.ny; if (rel > 0) { b.vx += h.nx * rel * 1.08; b.vy += h.ny * rel * 1.08; } }
  const inRect = (b, r) => b.x > r[0] && b.x < r[2] && b.y > r[1] && b.y < r[3];
  const addBall = (x, y, vx, vy) => st.balls.push({ x, y, vx, vy, inLane: false, trail: [], hold: 0, ramp: null, z: 0 });
  function hitCircle(b, x, y, r, e) { const dx = b.x - x, dy = b.y - y, dd = Math.hypot(dx, dy) || 1; if (dd >= r + T.br) return null; const nx = dx / dd, ny = dy / dd, vn = b.vx * nx + b.vy * ny; b.x = x + nx * (r + T.br); b.y = y + ny * (r + T.br);
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } return { nx, ny, vn }; }
  function stepBall(b, h, gx) { const d = D(), B = T.B, py0 = b.y;
    if (b.hold > 0) { b.hold -= h; if (b.hold <= 0) { b.vx = B.w * T.scoop.eject[0]; b.vy = B.h * T.scoop.eject[1]; b.x = T.scoop.x + Math.sign(T.scoop.eject[0]) * 2; b.y = T.scoop.y + T.scoop.r + T.br + 3; st.fx.shake = Math.max(st.fx.shake, .2); } return; }   /* the Black Hole spits the ball out toward the bumpers */
    if (b.ramp) { const R = T.ramps[b.ramp.i]; b.ramp.s += b.ramp.v * h; b.ramp.v = Math.max(B.h * .9, b.ramp.v - B.h * .4 * h); const [x, y, a] = along(R.path, b.ramp.s); b.x = x; b.y = y; b.z = R.h(b.ramp.s);
      if (b.ramp.s >= R.len) { b.ramp = null; b.z = 0; b.vx = Math.cos(a) * B.h * .45; b.vy = Math.sin(a) * B.h * .45; } return; }
    b.vy += B.h * d.g * h; b.vx += gx * h; const sp = Math.hypot(b.vx, b.vy), mx = B.h * 2.8; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } b.x += b.vx * h; b.y += b.vy * h;
    if (b.inLane && b.y < T.gate.b[1] - T.br * 1.5) { b.inLane = false; T.gate.off = false; }
    for (const s of T.segs) { if ((s.gate && (T.gate.off || b.vy < 0)) || (s.drop && s.drop.down)) continue; const hh = hitSeg(b, s, T.br); if (!hh) continue;
      if (s.kick) { if (hh.vn < -20) { snd('sling', s.sling); pts(110, b.x, b.y - 14, '#7dffb0'); spark(b.x, b.y, '#7dffb0', 6); buzz(6); T.slings[s.sling].fl = 1; wave(b.x, b.y, MU() ? '#ff5df0' : '#ff7a5a', 16); flash(2 + s.sling, .8); } }
      else if (s.drop && Math.abs(hh.vn) > 40) dropHit(s.drop);
      else if (s.comet && Math.abs(hh.vn) > 40) { T.comet.fl = 1; st.comets++; snd('comet'); pts(st.mball ? 20000 : 7500, T.comet.x, T.Y(T.comet.v) - 16, '#3ef3ff'); spark(T.comet.x, T.Y(T.comet.v), '#3ef3ff', 16, 280); wave(T.comet.x, T.Y(T.comet.v), '#3ef3ff', 24); arc([T.comet.x, T.Y(T.comet.v)], [T.planet.x, T.planet.y], '#3ef3ff'); progress('comet'); buzz(14); say(T.words.comet + '!', '#3ef3ff');
        if (st.mball && st.comets % 3 === 0) { pts(100000, T.X(.46), T.Y(.4), '#ffffff'); say(T.words.supernova, '#ffffff', 40, 'BIG'); st.fx.all = 1.4; st.fx.shake = .6; big(3.5); snd('jack'); spark(T.X(.46), T.Y(.4), '#ffffff', 60, 420); } } }   /* hidden: three Comets in one multiball */
    for (const q of T.bump) if (hitCircle(b, q.x, q.y, q.r, 0)) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy) || 1; b.vx = dx / dd * B.h * .8; b.vy = dy / dd * B.h * .8;
      q.fl = 1; q.ring = 1; st.fx.cluster = 1; snd('bump', q.i); pts(500, q.x, q.y - q.r - 6, '#ff5d9e'); spark(q.x, q.y, q.kc || (MU() ? T.theme.glowN : T.theme.glow), 12, 230, 24); buzz(7);
      wave(q.x, q.y, q.kc || (MU() ? '#ff5df0' : '#ffb84d'), q.r); const nb = T.bump.filter(o => o !== q && o.fl > .3)[0]; arc([q.x, q.y], nb ? [nb.x, nb.y] : [T.planet.x, T.planet.y], q.kc || (MU() ? '#ff9af0' : '#9fd8ff')); }   /* a second bumper still lit: lightning jumps between them */
    const pl = T.planet, ph = hitCircle(b, pl.x, pl.y, pl.r, .55); if (ph && ph.vn < -30) { pl.w += cl(-ph.vn / 160, 1, 7) * (b.vx * ph.ny - b.vy * ph.nx > 0 ? 1 : -1); pl.fl = 1; snd('planet'); pts(1000, pl.x, pl.y - 30, '#ffd27a'); wave(pl.x, pl.y, '#ffd27a', pl.r); spark(pl.x, pl.y, '#ffd27a', 8, 200, 28); b.vx += ph.nx * 120; b.vy += ph.ny * 120; }
    const cp = T.cap, ch = hitCircle(b, cp.x, cp.y, cp.r, .25); if (ch && ch.vn < -30 && ch.ny > .3) { cp.vy = Math.min(cp.vy, -Math.abs(ch.vn) * 1.05); snd('cap'); pts(250, cp.x, cp.y + 20, '#e8f0ff'); }
    T.fl.forEach(f => flipHit(b, f));
    for (const R of T.ramps) if (!b.inLane && b.vy < -B.h * .45 && inRect(b, R.mouth)) { b.ramp = { i: R.id, s: 0, v: Math.max(B.h * 1.3, -b.vy) }; R.fl = 1; st.ramps++; st.fx.rampRun[R.id] = 1; snd('ramp', R.id); flash(R.id, 1); combo(); progress('ramp');
      if (st.mball) { st.jackpot++; pts(50000, T.X(.46), T.Y(.08), '#ffffff'); say('JACKPOT!', '#ffffff', 40, 'BIG'); st.fx.all = 1.2; st.fx.shake = .5; big(2.5); snd('jack'); buzz([20, 40, 60]); } else { pts(10000, b.x, b.y - 20, R.col); say(R.name, R.col); } return; }
    if (Math.hypot(b.x - T.scoop.x, b.y - T.scoop.y) < T.scoop.r && Math.hypot(b.vx, b.vy) < B.h * 2.2) { b.hold = 1.1; b.x = T.scoop.x; b.y = T.scoop.y; b.vx = b.vy = 0; T.scoop.fl = 1; snd('scoop'); pts(5000, T.scoop.x, T.scoop.y - 20, '#b48cff'); st.fx.shake = Math.max(st.fx.shake, .15); wave(T.scoop.x, T.scoop.y, '#b48cff', 30); flash(0, 1);
      if (st.lockLit && !st.mball) { st.locks++; progress('lock'); say('BALL ' + st.locks + ' LOCKED', '#b48cff', 0, 'BIG'); if (st.locks >= 2) startMulti(); } else { combo(); say(T.words.scoop, '#b48cff'); } return; }
    for (const q of T.lanes) if (Math.abs(b.x - q.x) < B.w * .045 && Math.abs(b.y - q.y) < T.br * 1.6 && b.vy > 0) {
      if (st.skillOn) { st.skillOn = false; if (q.i === st.skill) { pts(25000, q.x, q.y + 20, '#ffffff'); say('SKILL SHOT!', '#ffffff', 36, 'BIG'); st.fx.all = .8; big(1.5); spark(q.x, q.y, '#fff', 24); } }
      if (!q.on) { q.on = true; q.fl = 1; snd('lane', q.i); pts(1000, q.x, q.y + 18, '#ffe14d'); if (T.lanes.every(l => l.on)) { T.lanes.forEach(l => { l.on = false; }); st.mult = Math.min(6, st.mult + 1); say('BONUS ×' + st.mult, '#ffe14d'); progress('lanes'); } } }
    const sp2 = T.spin; if (b.x > sp2.x0 && b.x < sp2.x1 && (py0 - sp2.y) * (b.y - sp2.y) < 0) { sp2.w += Math.abs(b.vy) * .02 * (b.vy < 0 ? 1 : -1); }   /* the spinner turns as the ball goes through */
    if (st.kickLit && b.x < T.kick.zone[0] && b.y > T.kick.zone[1] && b.vy > 0) { st.kickLit = false; b.vy = -B.h * 2.25; b.vx = 30; T.kick.fl = 1; snd('kick'); say('KICKBACK', '#ff5d73'); st.fx.shake = .3; wave(b.x, b.y, '#ff5d73', 24); flash(2, 1); buzz([15, 20]); }
    const O = T.orb; if (b.x < O.lx && b.y < T.Y(.5) && b.vy < 0) st.orbit = { t: st.t, d: 0 };
    if (b.x > O.rx0 && b.x < O.rx1 && b.y < T.Y(.5) && b.y > T.Y(.3) && b.vy < 0 && !b.inLane) st.orbit = { t: st.t, d: 1 };
    if (st.orbit && st.t - st.orbit.t < 2 && ((st.orbit.d === 0 && b.x > O.rx0 && b.y < T.Y(.3)) || (st.orbit.d === 1 && b.x < O.lx && b.y > T.Y(.36) && b.vy > 0))) { st.orbit = null; pts(7500, b.x, b.y + 10, '#7dffb0'); say(T.words.orbit, '#7dffb0'); combo(); snd('lane', 2); } }
  function dropHit(t) { t.down = true; t.fl = 1; snd('drop', t.i); const mx = (t.a[0] + t.b[0]) / 2, my = (t.a[1] + t.b[1]) / 2; pts(t.bank === 5 ? 2500 : 2000, mx, my, '#ff9f43'); spark(mx, my, '#ff9f43', 10, 200, 14); wave(mx, my, '#ff9f43', 14); buzz(10);
    const bank = t.bank === 5 ? T.drops5 : T.drops3; if (!bank.every(q => q.down)) return;
    if (t.bank === 5) { pts(15000, T.X(.46), T.Y(.5), '#ff9f43'); say(T.words.bank5, '#ff9f43', 0, 'BIG'); st.fx.all = Math.max(st.fx.all, .6); for (let k = 0; k < 6; k++) later(k * .12, () => { const x = T.X(rnd(.2, .75)); spark(x, T.Y(.05), '#ff9f43', 14, 160, 220); wave(x, T.Y(rnd(.3, .7)), '#ff9f43', 18); }); progress('drops'); if (st.mission >= MISSIONS.length && !st.mball) { st.lockLit = true; say('LOCK IS LIT', '#b48cff'); } }
    else { pts(10000, T.X(.7), T.Y(.42), '#ff9f43'); if (!st.kickLit) { st.kickLit = true; say('KICKBACK LIT', '#ff5d73'); } else { st.saveT = Math.max(st.saveT, 6); say('BALL SAVE LIT', '#7dffb0'); } }
    later(2.6, () => bank.forEach(q => { q.down = false; q.fl = .6; })); }
  function capStep(h) { const c = T.cap; c.vy += T.B.h * D().g * h; c.y += c.vy * h;   /* the captive ball rolls back down its channel; hitting the top scores MOON */
    if (c.y < c.yTop) { c.y = c.yTop; if (c.vy < -150) { st.moon++; T.moonT.fl = 1; snd('moon'); pts(5000, c.x, c.yTop - 10, '#e8f0ff'); spark(c.x, c.yTop - 12, '#e8f0ff', 12, 200, 14); if (st.moon % 4 === 0) { pts(25000, c.x, c.y, '#ffffff'); st.saveT = Math.max(st.saveT, 10); say('4 × ' + T.words.moon + ' · BALL SAVE', '#e8f0ff', 0, 'BIG'); st.fx.all = .5; st.fx.sweep = 1; } else say(T.words.moon + ' ' + (st.moon % 4) + '/4', '#e8f0ff'); } c.vy = -c.vy * .35; }
    if (c.y > c.y0) { c.y = c.y0; c.vy = c.vy > 60 ? -c.vy * .3 : 0; } }
  function ballBall(a, b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), r = T.br * 2; if (d >= r || d === 0 || a.ramp || b.ramp || a.hold || b.hold || a.inLane || b.inLane) return; const nx = dx / d, ny = dy / d, o = (r - d) / 2;
    a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn < 0) { a.vx += vn * nx * .95; a.vy += vn * ny * .95; b.vx -= vn * nx * .95; b.vy -= vn * ny * .95; } }
  function startMulti() { st.mball = true; st.lockLit = false; st.locks = 0; say('MULTIBALL!', '#ff5d9e', 44, 'BIG'); snd('jack'); buzz([30, 40, 60, 80]); st.saveT = 12; st.fx.strobe = 3; st.fx.shake = .6; big(4);
    addBall(T.scoop.x, T.scoop.y + T.scoop.r + 10, T.B.w * .3, T.B.h * .5); later(.9, () => st.mball && addBall(T.X(.52), T.Y(.06), -T.B.w * .3, T.B.h * .2)); spark(T.scoop.x, T.scoop.y, '#ff5d9e', 50, 380); }
  g.step = dt => { if (!st || !T) return; if (st.later.length) { const due = st.later.filter(q => q.t <= st.t + dt); st.later = st.later.filter(q => q.t > st.t + dt); due.forEach(q => q.f()); } if (st.over) { st.t += dt; return; } if (st.jam !== STAGE.active()) g.lay(); stepBanner(st, dt); st.t += dt; st.nud = Math.max(0, st.nud - dt * .55); if (!waiting()) st.saveT = Math.max(0, st.saveT - dt);
    const FL = 19 * D().flip;
    if (G.gm === 2) { const H = STAGE.held(); [0, 1].forEach(s => { st.keyHold[s] = Math.max(0, st.keyHold[s] - dt); if (H.some(id => id.startsWith(s ? 'frr' : 'frl'))) st.keyHold[s] = Math.max(st.keyHold[s], .05);
      if (!st.keyHold[s] && T.fl.some(f => f.side === s && f.held) && !Object.values(st.ptr).includes(s)) flip(s, false); }); }
    if (st.auto > 0 && waiting()) { st.auto -= dt; if (st.auto <= 0) launch(.7); }
    if (st.skillOn && !waiting() && st.t - st.launchT > 3) st.skillOn = false;
    T.fl.forEach(f => { const want = f.held && !st.tilted ? UP : REST, prev = f.a, sp = f.held ? FL : 10; f.a += cl(want - f.a, -sp * dt, sp * dt); f.w = (f.a - prev) / Math.max(dt, 1e-4); });
    const cm = T.comet; cm.t += dt * (.5 + G.diff * .15); const u = lerp(cm.u0, cm.u1, .5 + .5 * Math.sin(cm.t)); cm.x = T.X(u); cm.seg.a = [T.X(u - cm.w / 2), T.Y(cm.v)]; cm.seg.b = [T.X(u + cm.w / 2), T.Y(cm.v)];
    const decay = (q, k) => { q.fl = Math.max(0, q.fl - dt * k); }; T.bump.forEach(q => { decay(q, 3.5); q.ring = Math.max(0, q.ring - dt * 8); }); T.lanes.forEach(q => decay(q, 3.5)); [T.scoop, T.comet, T.planet, T.moonT, T.kick, ...T.ramps].forEach(q => decay(q, 2.5)); T.slings.forEach(q => decay(q, 6)); [...T.drops5, ...T.drops3].forEach(q => { decay(q, 2); q.dz = lerp(q.dz, q.down ? 1 : 0, Math.min(1, dt * 18)); });
    const pl = T.planet; pl.w = lerp(pl.w, Math.sign(pl.w || 1) * .4, Math.min(1, dt * .5)); pl.a += pl.w * dt; T.scoop.spin += dt * (2 + T.scoop.fl * 8);
    const sp = T.spin; sp.a += sp.w * dt; sp.w *= Math.pow(.25, dt); const turns = Math.floor(Math.abs(sp.a) / Math.PI); if (turns > sp.acc) { for (let k = sp.acc; k < turns && k < sp.acc + 3; k++) { pts(150, T.X(.06), sp.y - 10, '#7dffb0'); snd('spin'); } st.spins += turns - sp.acc; } sp.acc = turns; if (Math.abs(sp.w) < .3) { sp.w = 0; sp.a = Math.round(sp.a / Math.PI) * Math.PI; sp.acc = Math.floor(Math.abs(sp.a) / Math.PI); }
    const gx = G.mode === 'motion' && !st.tilted ? cl(MO.tx, -1, 1) * T.B.h * .1 : 0;
    const N0 = Math.max(...st.balls.map(b => b.inLane && b.vy === 0 ? 0 : Math.hypot(b.vx, b.vy)), 0), N = cl(Math.ceil((N0 + T.B.h) * dt / (T.br * .5)), 4, 60), h = dt / N;
    for (let k = 0; k < N; k++) { for (const b of st.balls) { if (b.inLane && b.vy === 0) continue; stepBall(b, h, gx); } capStep(h); for (let i = 0; i < st.balls.length; i++) for (let j = i + 1; j < st.balls.length; j++) ballBall(st.balls[i], st.balls[j]); }
    st.balls.forEach(b => { b.trail.push([b.x, b.y, b.z]); if (b.trail.length > 9) b.trail.shift();
      /* ball search, like a real machine: a ball sitting still anywhere but on a held flipper gets a kick after a few seconds */
      const slow = !b.inLane && !b.ramp && !b.hold && Math.hypot(b.vx, b.vy) < 30 && !T.fl.some(f => f.held && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 30); b.still = slow ? (b.still || 0) + dt : 0;
      if (b.still > 2.5) { b.still = 0; st.searches = (st.searches || 0) + 1; st.searchAt = [Math.round(b.x), Math.round(b.y)]; b.vy = -T.B.h * .45; b.vx = rnd(-1, 1) * 150; st.fx.shake = .2; SFX.thud(.5); } });
    const gone = st.balls.filter(b => b.y > T.drainY && !b.ramp); if (gone.length) { st.balls = st.balls.filter(b => !gone.includes(b)); if (!st.balls.length) drain(); else if (st.balls.length === 1 && st.mball) { st.mball = false; st.fx.strobe = 0; say('MULTIBALL OVER', '#ff8ad8'); } }
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 900 * dt; p.vx *= .97; p.vy *= .97; }); st.parts = st.parts.filter(p => p.t < p.life); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .9);
    if (st.dmd.cur) { st.dmd.cur.t += dt; if (st.dmd.cur.t > st.dmd.cur.d) st.dmd.cur = null; }
    lamps(dt); };
  function later(s, f) { st.later.push({ t: st.t + s, f }); }
  function drain() { if (st.saveT > 0 && !st.tilted) { say('BALL SAVED', '#7dffb0', 34, 'BIG'); newBall(true); st.saveT = 0; launch(.8); return; }
    const bonus = st.tilted ? 0 : st.bonus * st.mult; st.sc += bonus; st.bonus = 0; st.mult = 1; st.mball = false; st.fx.strobe = 0; st.fx.dark = 1; if (SFX.drop) SFX.drop(); buzz([30, 40]);
    say(bonus ? 'BONUS ' + bonus.toLocaleString('en-US') : 'BALL LOST', '#ffe14d', 0, 'BIG'); st.kickLit = true;
    if (st.extra === 1) { st.extra = 2; later(1.1, () => { say('SHOOT AGAIN', '#3ef3ff', 36, 'BIG'); newBall(true); }); return; }
    st.ball++; if (st.ball > 3) { st.over = true; const sc = st.sc; return later(1.3, () => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: T.def.n + ' · ' + st.ramps + ' ramps · ' + st.comets + ' comets · ' + Math.min(st.mission, MISSIONS.length) + ' of ' + MISSIONS.length + ' missions' + (st.jackpot ? ' · ' + st.jackpot + ' jackpots' : ''), score: sc })); }
    later(1.1, () => { if (!st.over) newBall(); }); }
  g.stop = () => { if (MU()) MUS.quit(); if (typeof PIN3D !== 'undefined') PIN3D.hide(true); };

  /* ---------- the light show: every insert's brightness, every frame ---------- */
  function beat() { return typeof B !== 'undefined' && B.on && AC ? (AC.currentTime - B.start) * B.bpm / 60 : -1; }
  function lamps(dt) { const L = st.L, t = st.t, bl = Math.sin(t * 8) > 0 ? 1 : .15, slow = .55 + .45 * Math.sin(t * 4), fx = st.fx, wt = waiting();
    fx.all = Math.max(0, fx.all - dt * 1.6); fx.cluster = Math.max(0, fx.cluster - dt * 4); fx.strobe = Math.max(0, fx.strobe - dt); fx.shake = Math.max(0, fx.shake - dt * 1.8); fx.rampRun = fx.rampRun.map(v => Math.max(0, v - dt * .9)); fx.dark = Math.max(0, fx.dark - dt * .7); fx.flash = fx.flash.map(v => Math.max(0, v - dt * 3.2)); fx.laser = Math.max(0, fx.laser - dt); fx.sweep = Math.max(0, fx.sweep - dt * .8);
    st.waves.forEach(w => { w.t += dt; }); st.waves = st.waves.filter(w => w.t < .7); st.arcs.forEach(a => { a.t += dt; }); st.arcs = st.arcs.filter(a => a.t < .28); st.jmShow = Math.max(0, (st.jmShow || 0) - dt);
    const bt = beat(); fx.gi = (MU() && bt >= 0 ? .72 + .38 * Math.pow(1 - (bt % 1), 3) : 1) * (1 - fx.dark * .75) * (st.tilted ? .25 : 1);   /* Musical and Jam: the lights breathe with the beat */
    T.ins.forEach((q, i) => { const k = q.key; let v = 0;
      if (k[0] === 'm' && k.length === 2) { const n = +k[1]; v = n < st.mission ? 1 : n === st.mission ? bl : 0; }
      else if (k[0] === 'x') v = st.mult >= +k[1] ? 1 : 0;
      else if (k === 'rampL' || k === 'rampR') { const id = k === 'rampL' ? 0 : 1; v = st.mball ? bl : MISSIONS[st.mission] && MISSIONS[st.mission][2] === 'ramp' ? slow : .12; v = Math.max(v, T.ramps[id].fl); }
      else if (k === 'scoop') v = st.lockLit ? bl : Math.max(.12, T.scoop.fl);
      else if (k === 'orbit') v = st.orbit && st.t - st.orbit.t < 2 ? bl : .12;
      else if (k === 'comet') v = st.mball || (MISSIONS[st.mission] && MISSIONS[st.mission][2] === 'comet') ? bl : Math.max(.12, T.comet.fl);
      else if (k === 'bank3') v = T.drops3.some(q2 => q2.down) ? slow : .12;
      else if (k.startsWith('moon')) v = (st.moon % 4) > +k[4] ? 1 : (st.moon % 4) === +k[4] ? slow * .5 : 0;
      else if (k === 'kick') v = st.kickLit ? 1 : 0;
      else if (k === 'save') v = st.saveT > 0 ? (st.saveT < 2 ? bl : 1) : 0;
      else if (k.startsWith('lock')) v = st.locks > +k[4] ? 1 : st.lockLit ? bl : 0;
      else if (k.startsWith('lane')) { const q2 = T.lanes[+k[4]]; v = q2.on ? 1 : (st.skillOn && q2.i === st.skill) ? bl : Math.max(0, q2.fl); }
      else if (k.startsWith('d5')) v = T.drops5[+k[2]].down ? 1 : 0; else if (k.startsWith('d3')) v = T.drops3[+k[2]].down ? 1 : 0;
      else if (k === 'jack') v = st.mball ? bl : 0;
      if (wt && !st.over) v = Math.max(v, Math.max(0, Math.sin(t * 6 - q.y / 60)) ** 6);   /* waiting at the plunger: the attract chase runs up the table */
      if (fx.all > 0) v = Math.max(v, Math.min(1, fx.all * 1.2) * (Math.sin(t * 30) > 0 ? 1 : .4));
      if (fx.strobe > 0) v = Math.max(v, Math.sin(t * 22 + q.x * .05) > .5 ? 1 : 0);
      if (fx.sweep > 0) v = Math.max(v, Math.max(0, 1 - Math.abs(q.y - (1 - fx.sweep) * 1150 + 80) / 70));   /* a bright bar sweeps down the table */
      for (let r = 0; r < 2; r++) if (fx.rampRun[r] > 0) { const R = T.ramps[r], d = Math.hypot(q.x - R.mouth[0], q.y - R.mouth[1]); v = Math.max(v, Math.max(0, 1 - Math.abs(d / 380 - (1 - fx.rampRun[r]) * 1.6)) * fx.rampRun[r]); }
      L[i] = lerp(L[i], v, Math.min(1, dt * 30)); }); }

  /* ---------- the dot-matrix display (both views): score and ball, or the latest event with its animation ---------- */
  /* the backglass: a lit panel over the table (Jam, where the table is narrower than the space) with the title and the display */
  function backglass(c, x, y, w, h) { const neon = MU(), t = st.t, gi = st.fx.gi; c.save(); rr(c, x, y, w, h, 8); c.clip();
    const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, neon ? '#2a0640' : '#0a1a44'); gr.addColorStop(1, neon ? '#12021f' : '#050b20'); c.fillStyle = gr; c.fillRect(x, y, w, h);
    for (let i = 0; i < 40; i++) { const sx = x + ((i * 97.3) % w), sy = y + ((i * 53.7) % h); c.fillStyle = 'rgba(255,255,255,' + (.25 + .5 * Math.abs(Math.sin(t * 1.3 + i))) * gi + ')'; c.fillRect(sx, sy, 1.5, 1.5); }
    const ty = y + Math.min(h * .32, h - 70), fs = Math.min(34, w / 6.5); if (h > 90) { c.save(); c.shadowColor = neon ? '#ff3df0' : '#3ef3ff'; c.shadowBlur = 14 + 10 * st.fx.all; txt(c, T.title, x + w / 2, ty, { s: Math.min(fs, w / (T.title.length * .7)), w: 900, c: neon ? '#ffb3f2' : '#bdf6ff' }); c.restore();
      const n = 9; for (let i = 0; i < n; i++) { const a = i / (n - 1), on = (Math.floor(t * 6) + i) % 3 === 0 || st.fx.all > .2; c.fillStyle = on ? (neon ? '#ff5df0' : '#ffe14d') : 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x + 14 + a * (w - 28), ty + fs * .75, 2.6, 0, TAU); c.fill(); } }
    if (G.gm === 2) { const n = 12, bw = (w - 28) / n, by = y + h - 64 - Math.min(30, h * .12); txt(c, 'JAM METER · PLAY ON THE BEAT', x + w / 2, by - 9, { s: 9, w: 800, c: 'rgba(255,255,255,.7)' });
      for (let i = 0; i < n; i++) { const on = i < st.jm; c.fillStyle = on ? (i < 4 ? '#3ef3ff' : i < 8 ? '#ff5df0' : '#ffe14d') : 'rgba(255,255,255,.1)'; if (on && st.jmShow > 0) { c.shadowColor = c.fillStyle; c.shadowBlur = 10; } rr(c, x + 14 + i * bw, by, bw - 3, 8, 3); c.fill(); c.shadowBlur = 0; }
      txt(c, 'NEXT: ' + PRIZES[st.prize % PRIZES.length][0], x + w / 2, by + 19, { s: 8.5, w: 700, c: 'rgba(125,255,176,.8)' }); }
    c.restore(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; rr(c, x, y, w, h, 8); c.stroke(); }
  let dmdC = null, dmdMask = null, dmdMaskK = '';
  function dmd(c, R) { const W = 128, H = 32; if (!dmdC) { dmdC = document.createElement('canvas'); dmdC.width = W; dmdC.height = H; } const d = dmdC.getContext('2d'); d.fillStyle = '#000'; d.fillRect(0, 0, W, H); d.textBaseline = 'middle'; d.textAlign = 'center';
    const cur = st.dmd.cur, t = st.t, amber = '#ffa31a', m = MISSIONS[st.mission];
    if (cur) { const k = cur.t / cur.d; d.fillStyle = cur.anim === 'FLASH' ? amber : (Math.sin(cur.t * 18) > -.3 ? amber : '#5a3400');
      if (cur.anim === 'BIG') { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 2, r = 10 + k * 90; d.fillRect(64 + Math.cos(a) * r, 16 + Math.sin(a) * r * .35, 2, 2); } }
      const sz = cur.s.length > 14 ? 11 : cur.s.length > 10 ? 13 : 16, sc = cur.anim === 'BIG' ? Math.min(1, k * 6) : 1; d.save(); d.translate(64, 16); d.scale(sc, sc); d.font = '900 ' + sz + 'px Inter, system-ui, sans-serif'; d.fillText(cur.s, 0, 1); d.restore(); }
    else { d.fillStyle = amber; d.font = '900 15px Inter, system-ui, sans-serif'; d.fillText(st.sc.toLocaleString('en-US'), 64, 11);
      d.font = '700 8px Inter, system-ui, sans-serif'; const line = waiting() ? (G.gm === 2 && STAGE.keys().length ? 'SIDE KEY TO LAUNCH' : 'HOLD, THEN LET GO') : st.mball ? 'MULTIBALL · RAMPS = JACKPOT' : m ? m[0] + (st.mprog ? ' ' + st.mprog + '/' + m[1] : '') : 'ALL MISSIONS DONE';
      d.fillText('BALL ' + Math.min(3, st.ball) + (st.mult > 1 ? ' ×' + st.mult : '') + '  ·  ' + line, 64, 26); }
    const img = d.getImageData(0, 0, W, H), px = img.data; for (let i = 0; i < px.length; i += 4) { const v = px[i] > 90 ? 255 : px[i] > 30 ? 110 : 0; px[i] = v; px[i + 1] = v * .62; px[i + 2] = v * .1; px[i + 3] = 255; } d.putImageData(img, 0, 0);
    c.save(); c.fillStyle = '#0d0700'; rr(c, R.x - 3, R.y - 3, R.w + 6, R.h + 6, 6); c.fill(); c.strokeStyle = 'rgba(255,170,40,.35)'; c.lineWidth = 1; c.stroke();
    c.imageSmoothingEnabled = false; c.drawImage(dmdC, R.x, R.y, R.w, R.h); c.imageSmoothingEnabled = true;
    const mk = Math.round(R.w) + 'x' + Math.round(R.h); if (dmdMaskK !== mk) { dmdMaskK = mk; const dp = Math.min(2, G.dpr); dmdMask = document.createElement('canvas'); dmdMask.width = Math.round(R.w * dp); dmdMask.height = Math.round(R.h * dp); const q = dmdMask.getContext('2d'), sx = dmdMask.width / W, sy = dmdMask.height / H;
      q.fillStyle = '#0d0700'; q.fillRect(0, 0, dmdMask.width, dmdMask.height); q.globalCompositeOperation = 'destination-out'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { q.beginPath(); q.arc((x + .5) * sx, (y + .5) * sy, Math.min(sx, sy) * .42, 0, TAU); q.fill(); } }
    c.drawImage(dmdMask, R.x, R.y, R.w, R.h); c.restore(); }

  /* ---------- drawing: the 3D table when WebGL is up, the flat table otherwise; then the display, pops and banners on top ---------- */
  g.draw = c => { if (!st || !T) return; const Bx = st.box || box(); let v3 = false;
    if (typeof PIN3D !== 'undefined' && PIN3D.ok()) v3 = PIN3D.frame(T, st, Bx, { mu: MU(), waiting: waiting(), plunge: st.plunger ? cl((performance.now() - st.plunger.t) / 1000, 0, 1) : 0 });
    if (!v3) draw2d(c, Bx);
    const toScr = v3 ? (x, y, z) => PIN3D.project(x, y, z) : (x, y) => { const k = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k) / 2, oy = Bx.y + (Bx.h - H0 * k) / 2; return [ox + x * k, oy + y * k]; };
    st.pops.forEach(q => { const p = toScr(q.x, q.y, q.z || 30); if (p) txt(c, q.s, p[0], p[1] - q.t * 34, { s: 13, w: 900, c: q.col, sh: 1 }); });
    let R = Bx.dmd; if (Bx.jam) { const k2 = Math.min(Bx.w / W0, Bx.h / H0), top = v3 ? PIN3D.top() : Bx.y + Bx.h - H0 * k2, free = (top || Bx.y) - Bx.y - 6;   /* Jam: the space over the table becomes the backglass */
      if (free > 40) { backglass(c, Bx.x, Bx.y, Bx.w, free); const dh = Math.min(48, Math.max(26, free * .34)), dw = Math.min(Bx.w - 12, dh * 4); R = { x: Bx.x + (Bx.w - dw) / 2, y: Bx.y + free - dh - 8, w: dw, h: dh }; } }
    dmd(c, R); if (st.plunger) { const pull = cl((performance.now() - st.plunger.t) / 1000, 0, 1), x = Bx.x + Bx.w - 14, y = Bx.y + Bx.h - 110; c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, x, y, 6, 90, 3); c.fill(); c.fillStyle = pull > .85 ? '#ff5d73' : '#ffe14d'; rr(c, x, y + 90 - 90 * pull, 6, 90 * pull, 3); c.fill(); }
    if (st.saveT > 0 && Math.sin(st.t * 6) > 0 && !waiting()) txt(c, 'BALL SAVE', Bx.x + Bx.w / 2, Bx.y + Bx.h - 14, { s: 11, w: 900, c: '#7dffb0' });
    banner(c, st.ban); };
  /* the flat table (no WebGL): the same table, drawn top-down to fit the box */
  const path = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  const offset = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * d, p[1] + dx / l * d]; });
  function rail(c, P, w, col) { c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = w + 3; c.translate(2, 3); path(c, P); c.stroke(); c.restore();
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col || '#8a93a3'; c.lineWidth = w; path(c, P); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(1, w * .3); c.translate(-w * .15, -w * .2); path(c, P); c.stroke(); c.restore(); }
  function lamp(c, q, v) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); const r = q.r; if (v > .3) { c.shadowColor = q.col; c.shadowBlur = 18 * v; } c.globalAlpha = .35 + .65 * Math.min(1, v); c.fillStyle = v > .2 ? q.col : 'rgba(255,255,255,.08)'; c.strokeStyle = q.col; c.lineWidth = 1.5; c.beginPath();
    if (q.sh === 'arrow') { c.moveTo(0, -r); c.lineTo(r * .8, r * .6); c.lineTo(0, r * .25); c.lineTo(-r * .8, r * .6); } else if (q.sh === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } } else c.arc(0, 0, r, 0, TAU);
    c.closePath(); c.fill(); c.stroke(); c.restore(); }
  function draw2d(c, Bx) { const k = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k) / 2, oy = Bx.y + (Bx.h - H0 * k) / 2, neon = MU(), gi = st.fx.gi;
    c.save(); c.translate(ox, oy); c.scale(k, k);
    path(c, T.outer); c.closePath(); const gr = c.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, neon ? '#1a0838' : '#0c1630'); gr.addColorStop(.6, neon ? '#2a0b48' : '#14244a'); gr.addColorStop(1, neon ? '#120424' : '#0a1226'); c.fillStyle = gr; c.globalAlpha = .55 + .45 * gi; c.fill(); c.globalAlpha = 1;
    T.ins.forEach((q, i) => lamp(c, q, st.L[i]));
    T.walls.forEach(w => rail(c, w.pts, w.k === 'outer' ? 8 : w.k === 'post' ? 6 : 5, w.k === 'post' ? '#c9a54a' : w.k === 'clear' ? 'rgba(200,230,255,.6)' : '#9aa3b2'));
    T.slings.forEach(s => { c.fillStyle = neon ? '#ff3df0' : '#e8453c'; path(c, [s.a, s.b, s.c]); c.closePath(); c.fill(); c.strokeStyle = s.fl ? '#fff' : '#f4f4f4'; c.lineWidth = 4; path(c, [s.a, s.b]); c.stroke(); });
    if (!T.gate.off) rail(c, [T.gate.a, T.gate.b], 4, '#c9a54a');
    [...T.drops5, ...T.drops3].forEach(q => { if (q.down) return; c.fillStyle = '#ff9f43'; c.strokeStyle = '#ffd08a'; c.lineWidth = 8; path(c, [q.a, q.b]); c.stroke(); });
    const cm = T.comet; c.strokeStyle = '#c9fbff'; c.lineWidth = 9; c.lineCap = 'round'; path(c, [cm.seg.a, cm.seg.b]); c.stroke();
    c.strokeStyle = '#e8f0ff'; c.lineWidth = 6; path(c, [T.moonT.a, T.moonT.b]); c.stroke();
    const sh = T.scoop; c.fillStyle = '#000'; c.beginPath(); c.arc(sh.x, sh.y, sh.r * 1.2, 0, TAU); c.fill(); c.strokeStyle = 'rgba(180,140,255,.8)'; c.lineWidth = 3; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(sh.x, sh.y, sh.r * (1.3 + j * .4), sh.spin + j, sh.spin + j + 2.2); c.stroke(); }
    T.bump.forEach(q => { c.fillStyle = q.fl > .1 ? '#fff' : neon ? '#ff5d9e' : '#ffb84d'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.fillStyle = '#d7dde5'; c.beginPath(); c.arc(q.x, q.y, q.r * .6, 0, TAU); c.fill(); });
    const pl = T.planet; c.fillStyle = '#5a7bd8'; c.beginPath(); c.arc(pl.x, pl.y, pl.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,225,160,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(pl.x, pl.y, pl.r * 1.6, pl.r * .45, pl.a, 0, TAU); c.stroke();
    const sp = T.spin; c.strokeStyle = '#e6ebf2'; c.lineWidth = 3 + 5 * Math.abs(Math.cos(sp.a)); path(c, [[sp.x0, sp.y], [sp.x1, sp.y]]); c.stroke();
    T.ramps.forEach(R => { c.strokeStyle = R.kind === 'wire' ? 'rgba(110,190,255,.25)' : 'rgba(255,93,240,.25)'; c.lineWidth = 34; c.lineCap = c.lineJoin = 'round'; path(c, R.path); c.stroke(); rail(c, offset(R.path, 16), 3, '#c7ced8'); rail(c, offset(R.path, -16), 3, '#c7ced8'); });
    const ballD = b => { const r = T.br * (1 + b.z / 120); const gl = c.createRadialGradient(b.x - r * .4, b.y - r * .45, r * .1, b.x, b.y, r); gl.addColorStop(0, '#fff'); gl.addColorStop(.3, '#e3e8ee'); gl.addColorStop(.75, '#7d8796'); gl.addColorStop(1, '#2e343d'); c.fillStyle = gl; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); };
    ballD({ x: T.cap.x, y: T.cap.y, z: 0 }); st.balls.forEach(ballD);
    T.fl.forEach(f => { const [tx, ty] = tip(f); c.lineCap = 'round'; c.strokeStyle = '#e8ecf2'; c.lineWidth = 15; path(c, [[f.x, f.y], [tx, ty]]); c.stroke(); c.strokeStyle = neon ? '#ff3df0' : '#e8453c'; c.lineWidth = 5; c.stroke(); });
    c.globalCompositeOperation = 'lighter'; st.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fill(); }); c.restore(); }
  /* Rock Arena runs its own table engine (pinrock.js): while that table is picked, every call goes to it; the other tables are untouched */
  let RK = false; Object.assign(PINKIT, { hitSeg, along, plen, box });
  const base = {}; ['start', 'step', 'draw', 'down', 'up', 'down2', 'up2', 'onKey', 'flick', 'stop', 'lay', 'canSwitch'].forEach(k => { base[k] = g[k]; g[k] = (...a) => (RK ? (RK[k] ? RK[k](...a) : undefined) : base[k] && base[k](...a)); });
  g.start = (...a) => { TI = cl(store.get('pin_table', 0) | 0, 0, PINTABLES.length - 1); const en = PINTABLES[TI].engine; RK = en === 'rock' ? PINROCK : en === 'pro' ? PINPRO : null; if (RK) { st = null; T = null; return RK.start(); } return base.start(...a); };   /* Rock Arena and the Collection tables run their own engines */
  g.test = { get rock() { return RK === PINROCK ? PINROCK.test : null; }, get pro() { return RK === PINPRO ? PINPRO.test : null; }, get st() { return st; }, get T() { return T; }, press, release, flip, launch, startMulti, waiting, box: () => st && st.box, get v3() { return typeof PIN3D !== 'undefined' ? PIN3D : null; } };
  return g;
})();
