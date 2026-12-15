/* ======================= Pinball: "Nebula" (MindSpin's flagship table) =======================
   One full table and three ways to play it.
     Classic  real pinball: ramp, orbit, Black Hole scoop, drop-target bank, moving Comet target, three pop bumpers, slingshots,
              top lanes with lane change, skill shot, ball save, bonus multiplier, end-of-ball bonus, missions, two-ball lock and
              multiball with jackpots, a hidden Supernova. Table sounds.
     Musical  the same table played as an instrument: bumpers walk a chord progression, the ramp plays a rising run, targets climb
              the scale, missions bring the band in layer by layer, jackpots and the Supernova play a solo. In key and on the beat.
     Jam      the musical table inside the Jam frame: the full keyboard, loops, knobs and skins down the sides and across the top,
              the table between them. The keys are the flippers too: play a left key and the left flipper fires, hold it and the
              flipper holds; right keys work the right flipper. Your loops keep playing from ball to ball.
   Touch the left or right half of the table to flip. Hold, then let go, to pull and release the plunger (in Jam a side key
   launches, and the ball launches by itself after a moment). Motion: tilt the phone to lean on the table, flick it to nudge
   (too many nudges and it tilts). The engine (geometry, physics, ramp, scoop, targets, drawing helpers) is table-agnostic; a
   new table is a new build(). */
const pinball = (() => {
  let st = null, T = null, bg = null, bgKey = '';
  const BEST = { fmt: b => 'Best: ' + b.toLocaleString('en-US') + ' points', better: (a, b) => a > b };
  const g = { music: 'always', recentre: true, id: 'pinball', n: 'Pinball', hue: '#ff5d9e', ic: 'gpin', line: 'Nebula: ramp, orbit, Black Hole, multiball. Keep the ball alive.',
    tag: 'A full pinball table: a ramp and an orbit, the Black Hole scoop, drop targets, a moving Comet and three pop bumpers. Complete the missions to lock balls and start multiball.',
    how: { touch: 'Touch the left or right half of the table to flip. Hold, then let go, to pull the plunger and launch.', motion: 'Touch left or right to flip; hold and let go to launch. Tilt the phone to lean on the table, flick it to nudge.' },
    best: BEST,
    modes: [{ n: 'Classic', tag: 'Real pinball on the Nebula table: missions, a two-ball lock, multiball and jackpots. Three balls.', best: BEST },
      { n: 'Musical', tag: 'The table is the instrument: bumpers walk the chords, the ramp plays a rising run, targets climb the scale, and every mission brings in more of the band.', best: BEST },
      { n: 'Jam', tag: 'Play the table and the keyboard at once. The keyboard is the flippers: left keys flip left, right keys flip right, hold a key to hold the flipper. Loops play on between balls.', best: BEST,
        how: { touch: 'Play the keys down the left side to work the left flipper and the right side for the right one. You can also touch the table.', motion: 'Play the keys down the sides to flip; tilt the phone to lean on the table, flick it to nudge.' } }] };
  g.multi = true; g.jamAlways = () => G.gm === 2;
  const MU = () => G.gm >= 1, JAM = () => G.gm === 2 && STAGE.active(), grv = () => store.get('mus_groove', 'funk');
  const D = () => [{ g: .95, save: 10, flip: 1.15, tilt: 3.4 }, { g: 1.12, save: 6, flip: 1, tilt: 2.6 }, { g: 1.3, save: 3, flip: .94, tilt: 2 }][KM() ? 0 : G.diff];
  const MISSIONS = [['LIGHT THE LANES', 1, 'lanes'], ['RAMP RUN', 2, 'ramp'], ['METEOR SHOWER', 1, 'drops'], ['CATCH THE COMET', 1, 'comet'], ['BLACK HOLE LOCK', 2, 'lock']];
  /* ---------- the table, in 0..1 units inside a box that fits the screen (or the space the Jam frame leaves) ---------- */
  function box() { const W = G.W, H = G.H; if (STAGE.active()) { const K = STAGE.keys().filter(k => k.t === 'fr'), xs = z => K.filter(k => k.zone === z).flatMap(k => k.pts.map(q => q[0])), ty = K.filter(k => k.zone === 'top').flatMap(k => k.pts.map(q => q[1]));
      const l = Math.max(4, ...xs('left')) + 4, r = Math.min(W - 4, ...xs('right')) - 4, y = (ty.length ? Math.max(...ty) : 90) + 6; return { x: l, y, w: r - l, h: H - 6 - y }; }
    const y = Math.max(G.hudY || 64, 64) + 26; return { x: 4, y, w: W - 8, h: H - y - 4 }; }
  function build() { const B = box(), X = u => B.x + u * B.w, Y = v => B.y + v * B.h, P = (u, v) => [X(u), Y(v)], segs = [], br = Math.max(6.5, Math.min(B.w * .026, B.h * .015));
    const wall = (pts, o = {}) => { for (let i = 1; i < pts.length; i++) segs.push(Object.assign({ a: pts[i - 1], b: pts[i], e: .45 }, o)); return pts; };
    const arcPts = (cu, cv, ru, rv, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(P(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv)); } return o; };
    const outer = wall([P(.02, .99), P(.02, .24), ...arcPts(.5, .24, .48, .2, Math.PI, Math.PI * 2, 24).slice(1), P(.98, .24), P(.98, .995)]);
    wall([P(.885, .995), P(.885, .3)]);
    const gate = { a: P(.885, .3), b: P(.97, .215), e: .35, gate: true }; segs.push(gate);
    wall([P(.115, .62), P(.115, .4), P(.16, .32)]);   /* the orbit guide on the left */
    const posts = [.345, .455, .565, .675]; posts.forEach(u => wall([P(u, .085), P(u, .145)], { post: true }));
    const fy = .875, fl0 = .3, fl1 = .6, ca = Math.cos(.6), sa = Math.sin(.6), len = B.w * .148;
    const onF = (u, k) => [X(u) + k * (ca * br * 1.4 + sa * 6), Y(fy) + sa * br * 1.4 - ca * 6];   /* the inlanes end on the flippers' top edge */
    wall([P(.115, .74), onF(fl0, 1)], { e: .25 }); wall([P(.775, .74), onF(fl1, -1)], { e: .25 });
    wall([P(.02, .78), P(.07, .78)]); wall([P(.885, .78), P(.835, .78)]);
    wall([P(.07, .78), P(.07, .9), P(.2, .97)], { e: .3 }); wall([P(.835, .78), P(.835, .9), P(.7, .97)], { e: .3 });
    [[P(.17, .63), P(.255, .76), P(.17, .72)], [P(.72, .63), P(.635, .76), P(.72, .72)]].forEach(([a, b, c2], i) => { segs.push({ a, b, e: 1.05, kick: B.h * .55, sling: i }); wall([a, c2, b], { e: .35 }); });
    const drops = [0, 1, 2].map(i => { const a = P(.79, .4 + i * .055), b = P(.79, .44 + i * .055), t = { i, down: false, a, b, fl: 0 }; segs.push({ a, b, e: .45, drop: t }); return t; });
    wall([P(.81, .38), P(.81, .575)]);
    const comet = { u0: .34, u1: .6, v: .5, w: .07, t: 0, x: X(.47), fl: 0, seg: { a: P(.43, .5), b: P(.51, .5), e: .55, comet: true } }; segs.push(comet.seg);
    const bump = [[.5, .25], [.67, .22], [.6, .35]].map(([u, v], i) => ({ x: X(u), y: Y(v), r: B.w * .055, i, fl: 0 }));
    const scoop = { x: X(.3), y: Y(.24), r: br * 1.5, fl: 0 };
    wall([P(.24, .17), P(.25, .29)]); wall([P(.36, .17), P(.355, .29)]);
    const ramp = { mouth: [X(.15), Y(.36), X(.235), Y(.44)], path: [P(.19, .4), P(.165, .27), P(.2, .13), P(.32, .07), P(.5, .055), P(.7, .08), P(.83, .17), P(.86, .32), P(.84, .5), P(.79, .66), P(.775, .735)], fl: 0 };
    const lanes = [.4, .51, .62].map((u, i) => ({ x: X(u), y: Y(.115), on: false, i, fl: 0 }));
    const lockT = [0, 1].map(i => { const a = P(.035, .46 + i * .07), b = P(.035, .5 + i * .07), t = { i, on: false, a, b, fl: 0 }; segs.push({ a, b, e: .55, stand: t }); return t; });
    const fl = [{ x: X(fl0), y: Y(fy), s: 1, a: REST, w: 0, len, held: false }, { x: X(fl1), y: Y(fy), s: -1, a: REST, w: 0, len, held: false }];
    return { B, X, Y, P, segs, outer, gate, drops, comet, bump, scoop, ramp, lanes, lockT, fl, br, jam: STAGE.active(), launch: P(.935, .955), drainY: Y(1.03) }; }
  const REST = .6, UP = -.48;
  const tip = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; };
  g.lay = () => { if (!st) return; const held = T ? T.fl.map(f => f.held) : [false, false]; T = build(); T.fl.forEach((f, i) => { f.held = held[i]; }); bg = null;
    if (waiting()) { st.balls[0].x = T.launch[0]; st.balls[0].y = T.launch[1]; } };
  g.start = () => { T = build(); bg = null; st = { sc: 0, ball: 1, balls: [], extra: 0, mult: 1, bonus: 0, plunger: null, auto: 0, ptr: {}, keyHold: [0, 0], nud: 0, tilted: false, saveT: 0, pops: [], parts: [], t: 0, over: false, ban: null, launchT: 0,
      mission: 0, mprog: 0, locks: 0, lockLit: false, mball: false, jackpot: 0, combo: { n: 0, t: -9 }, ramps: 0, comets: 0, skill: 0, skillOn: false, orbit: null, chord: 0, notes: 0, band: 0 };
    newBall(true); if (MU()) { if (!MUS.M.on) MUS.setOn(true); if (G.gm === 1 && !(MUS.live() && MUS.layerOn(2))) MUS.layer(2, grv()); } if (G.mode === 'motion') recenter(); };
  function newBall(quiet) { const [x, y] = T.launch; st.balls = [{ x, y, vx: 0, vy: 0, inLane: true, trail: [], hold: 0, ramp: null }]; st.saveT = D().save; st.tilted = false; st.nud = 0; T.gate.off = true;
    st.skill = (Math.random() * 3) | 0; st.skillOn = true; st.auto = G.gm === 2 ? 2.6 : 0; st.plunger = null; if (!quiet) say(st.ball === 3 ? 'LAST BALL' : 'BALL ' + st.ball, '#ffe14d', 34); }
  /* ---------- sound: table sounds in Classic; in Musical and Jam the table plays notes, chords and runs in key ---------- */
  const V = () => (KIT.piano ? 'piano' : 'lead'), BUMPV = () => (KIT.strings ? 'strings' : V()), RAMPV = () => (KIT.harp ? 'harp' : V()), TGTV = () => (KIT.marim ? 'marim' : V()), LOWV = () => (KIT.upright ? 'upright' : V());
  function snd(kind, i) { if (!MU()) { const f = { bump: () => SFX.ding(.55 + i * .1), sling: () => SFX.clack(.8), drop: () => SFX.tick(1), lane: () => SFX.beep(700 + i * 120), ramp: () => { SFX.whoosh(); SFX.ding(1); }, scoop: () => SFX.thud(.6), comet: () => SFX.cheer(.4), flip: () => SFX.tick(.35), jack: () => SFX.cheer(1) }[kind]; if (f) f(); return; }
    const D2 = grv();
    if (kind === 'bump') MUS.chord(st.chord++ % 4, D2, BUMPV(), 'pnb' + i, false, i === 2 ? 1 : 0);
    else if (kind === 'sling') MUS.hit(i ? 7 : 4, D2, LOWV(), -1, 'pns' + i, 1.3, true);
    else if (kind === 'drop') MUS.hit(4 + (st.notes++ % 7), D2, TGTV(), 1, 'pnt', 1.1, true);
    else if (kind === 'lane') MUS.hit(4 + i * 2, D2, RAMPV(), 1, 'pnl' + i, 1, true);
    else if (kind === 'ramp') MUS.rise(0, 1, RAMPV(), [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], D2, 'pnr');
    else if (kind === 'scoop') MUS.chordHere(BUMPV(), { gain: 1.1, fk: 'pnh', roll: true, oct: -1 });
    else if (kind === 'comet') MUS.rise(0, 0, TGTV(), [12, 7, 4, 0, 4, 7, 12], D2, 'pnc');
    else if (kind === 'flip') { if (G.gm === 1) MUS.hit(i ? 2 : 0, D2, LOWV(), -1, 'pnf' + i, .5, true); }
    else if (kind === 'jack') MUS.solo('lyric', 0, D2, KIT.sax ? 'sax' : V()); }
  function bandUp() { if (G.gm !== 1) return; const L = [0, 1, 3]; if (st.band < L.length) { const l = L[st.band++]; if (!(MUS.live() && MUS.layerOn(l))) MUS.layer(l, grv()); } }   /* Musical: each mission brings in more of the band (in Jam the band is yours) */
  function pts(n, x, y, col) { const p = Math.round(n * st.mult); st.sc += p; st.bonus += Math.round(n / 20); if (x != null) st.pops.push({ x, y, t: 0, s: p.toLocaleString('en-US'), col: col || '#ffe14d' }); }
  function spark(x, y, col, n, sp) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (sp || 220); st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(.25, .6), col }); } }
  function say(s, col, z) { st.ban = mkBanner(s, col || '#ffe14d', { z: z || 30, d: 1.3 }); }
  function combo() { st.combo.n = st.t - st.combo.t < 4 ? st.combo.n + 1 : 1; st.combo.t = st.t; if (st.combo.n >= 2) { pts(5000 * st.combo.n, T.X(.5), T.Y(.45), '#7dffb0'); say('COMBO ×' + st.combo.n, '#7dffb0'); } }
  function progress(kind) { const m = MISSIONS[st.mission]; if (!m || m[2] !== kind) return; if (++st.mprog < m[1]) return;
    const was = st.mission; st.mission++; st.mprog = 0; pts(25000, T.X(.5), T.Y(.55), '#ff8ad8'); bandUp(); spark(T.X(.47), T.Y(.79), '#ff8ad8', 30, 300); buzz([20, 30, 40]);
    say(was === 2 ? 'LOCK IS LIT' : 'MISSION COMPLETE', '#ff8ad8', 32); if (was === 2) st.lockLit = true; if (was === 3 && !st.extra) { st.extra = 1; setTimeout(() => st && say('EXTRA BALL', '#3ef3ff', 36), 1400); } }
  /* ---------- input ---------- */
  function flip(side, on) { if (!st || !T) return; const f = T.fl[side]; if (on && !f.held) { f.held = true; snd('flip', side); buzz(5); if (!st.tilted) laneChange(side); } else if (!on) f.held = false; }
  function laneChange(side) { const L = T.lanes, s = L.map(l => l.on); L.forEach((l, i) => { l.on = s[(i + (side ? 2 : 1)) % 3]; }); if (st.skillOn && waiting()) st.skill = (st.skill + (side ? 1 : 2)) % 3; }
  function waiting() { const b = st && st.balls[0]; return !!b && st.balls.length === 1 && b.inLane && b.vy === 0; }
  function press(p, id) { if (!st || st.over) return; if (waiting()) { st.plunger = { id, t: performance.now() }; return; } const side = p.x < T.B.x + T.B.w / 2 ? 0 : 1; st.ptr[id] = side; flip(side, true); }
  function release(id) { if (!st) return; if (st.plunger && st.plunger.id === id) return launch(cl((performance.now() - st.plunger.t) / 1000, .3, 1));
    const side = st.ptr[id]; delete st.ptr[id]; if (side != null && !Object.values(st.ptr).includes(side) && !st.keyHold[side]) flip(side, false); }
  function launch(k) { const b = st.balls[0]; st.plunger = null; if (!b || !b.inLane) return; b.vy = -T.B.h * (1.55 + 1.05 * k); st.launchT = st.t; SFX.whoosh(); buzz(12); }
  g.down = p => press(p, 'm'); g.up = () => release('m'); g.down2 = (p, id) => press(p, id); g.up2 = (p, id) => release(id);
  g.onKey = k => { if (!st || G.gm !== 2 || k.t !== 'fr' || (k.zone !== 'left' && k.zone !== 'right') || k.kind === 'skin') return;   /* Jam: the side keys are the flippers */
    if (waiting()) return launch(.75); const side = k.zone === 'left' ? 0 : 1; flip(side, true); st.keyHold[side] = Math.max(st.keyHold[side], .16); };
  g.flick = () => { if (!st) return; st.balls.forEach(b => { if (!b.inLane && !b.ramp && !b.hold) { b.vy -= T.B.h * .25; b.vx += rnd(-1, 1) * T.B.w * .2; } }); st.nud += 1; buzz(25);
    if (st.nud > D().tilt && !st.tilted) { st.tilted = true; T.fl.forEach(f => { f.held = false; }); say('TILT', '#ff5d73', 46); if (SFX.buzzer) SFX.buzzer(); } };
  /* ---------- physics ---------- */
  function hitSeg(b, s, r) { const ax = s.a[0], ay = s.a[1], dx = s.b[0] - ax, dy = s.b[1] - ay, L2 = dx * dx + dy * dy || 1, t = cl(((b.x - ax) * dx + (b.y - ay) * dy) / L2, 0, 1), px = ax + dx * t, py = ay + dy * t, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey);
    if (d >= r || d === 0) return null; const nx = ex / d, ny = ey / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * r; b.y = py + ny * r; if (vn < 0) { b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny; b.vx *= .985; b.vy *= .985; }
    if (s.kick && vn < -20) { b.vx += nx * s.kick; b.vy += ny * s.kick; } return { nx, ny, vn }; }
  function flipHit(b, f) { const [tx, ty] = tip(f), h = hitSeg(b, { a: [f.x, f.y], b: [tx, ty], e: .2 }, T.br + 6); if (!h) return; const w = f.w * f.s, rel = -w * (b.y - f.y) * h.nx + w * (b.x - f.x) * h.ny; if (rel > 0) { b.vx += h.nx * rel * 1.08; b.vy += h.ny * rel * 1.08; } }
  const inRect = (b, r) => b.x > r[0] && b.x < r[2] && b.y > r[1] && b.y < r[3];
  function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
  function along(P, s) { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l) { const k = s / l; return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } s -= l; }
    const n = P.length - 1; return [P[n][0], P[n][1], Math.atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0])]; }
  const addBall = (x, y, vx, vy) => st.balls.push({ x, y, vx, vy, inLane: false, trail: [], hold: 0, ramp: null });
  function stepBall(b, h, gx) { const d = D(), B = T.B;
    if (b.hold > 0) { b.hold -= h; if (b.hold <= 0) { b.vx = -B.w * .5; b.vy = B.h * .5; b.x = T.scoop.x + 2; b.y = T.scoop.y + T.scoop.r + T.br + 3; } return; }
    if (b.ramp) { b.ramp.s += b.ramp.v * h; b.ramp.v = Math.max(B.h * .9, b.ramp.v - B.h * .4 * h); const [x, y, a] = along(T.ramp.path, b.ramp.s); b.x = x; b.y = y;
      if (b.ramp.s >= plen(T.ramp.path)) { b.ramp = null; b.vx = Math.cos(a) * B.h * .5; b.vy = Math.sin(a) * B.h * .5; } return; }
    b.vy += B.h * d.g * h; b.vx += gx * h; const sp = Math.hypot(b.vx, b.vy), mx = B.h * 2.8; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } b.x += b.vx * h; b.y += b.vy * h;
    if (b.inLane && b.y < T.gate.b[1] - T.br * 1.5) { b.inLane = false; T.gate.off = false; }
    for (const s of T.segs) { if ((s.gate && (T.gate.off || b.vy < 0)) || (s.drop && s.drop.down)) continue; const hh = hitSeg(b, s, T.br); if (!hh) continue;
      if (s.kick) { if (hh.vn < -20) { snd('sling', s.sling); pts(110, b.x, b.y - 14, '#7dffb0'); spark(b.x, b.y, '#7dffb0', 6); buzz(6); T.slingFl = T.slingFl || [0, 0]; T.slingFl[s.sling] = 1; } }
      else if (s.drop && Math.abs(hh.vn) > 40) { s.drop.down = true; snd('drop', s.drop.i); pts(2500, s.drop.a[0] - 14, s.drop.a[1], '#ff9f43'); spark(s.drop.a[0], (s.drop.a[1] + s.drop.b[1]) / 2, '#ff9f43', 10); buzz(10);
        if (T.drops.every(t => t.down)) { pts(15000, T.X(.7), T.Y(.5), '#ff9f43'); say('METEOR SHOWER', '#ff9f43'); progress('drops'); if (st.mission > 3 && !st.mball) st.lockLit = true; const D0 = T.drops; setTimeout(() => D0.forEach(t => { t.down = false; }), 2500); } }
      else if (s.comet && Math.abs(hh.vn) > 40) { T.comet.fl = 1; st.comets++; snd('comet'); pts(st.mball ? 20000 : 7500, T.comet.x, T.Y(T.comet.v) - 16, '#3ef3ff'); spark(T.comet.x, T.Y(T.comet.v), '#3ef3ff', 16, 280); progress('comet'); buzz(14);
        if (st.mball && st.comets % 3 === 0) { pts(100000, T.X(.5), T.Y(.4), '#ffffff'); say('SUPERNOVA!', '#ffffff', 40); snd('jack'); spark(T.X(.5), T.Y(.4), '#ffffff', 60, 420); } }   /* hidden: three Comets in one multiball */
      else if (s.stand && Math.abs(hh.vn) > 40 && !s.stand.on) { s.stand.on = true; s.stand.fl = 1; snd('lane', s.stand.i); pts(1500, s.stand.a[0] + 20, s.stand.a[1], '#3ef3ff'); if (T.lockT.every(t => t.on)) { T.lockT.forEach(t => { t.on = false; }); st.saveT = Math.max(st.saveT, 8); say('BALL SAVE LIT', '#3ef3ff'); } } }
    for (const q of T.bump) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy) || 1; if (dd < q.r + T.br) { const nx = dx / dd, ny = dy / dd; b.x = q.x + nx * (q.r + T.br); b.y = q.y + ny * (q.r + T.br); b.vx = nx * B.h * .8; b.vy = ny * B.h * .8;
      q.fl = 1; snd('bump', q.i); pts(500, q.x, q.y - q.r - 6, '#ff5d9e'); spark(q.x, q.y, '#ff8ad8', 10); buzz(7); } }
    T.fl.forEach(f => flipHit(b, f));
    if (!b.inLane && b.vy < -B.h * .45 && inRect(b, T.ramp.mouth)) { b.ramp = { s: 0, v: Math.max(B.h * 1.3, -b.vy) }; T.ramp.fl = 1; st.ramps++; snd('ramp'); combo(); progress('ramp');
      if (st.mball) { st.jackpot++; pts(50000, T.X(.5), T.Y(.08), '#ffffff'); say('JACKPOT!', '#ffffff', 40); snd('jack'); buzz([20, 40, 60]); } else pts(10000, T.X(.2), T.Y(.32), '#3ef3ff'); }
    if (Math.hypot(b.x - T.scoop.x, b.y - T.scoop.y) < T.scoop.r && Math.hypot(b.vx, b.vy) < B.h * 2.2) { b.hold = 1.1; b.x = T.scoop.x; b.y = T.scoop.y; b.vx = b.vy = 0; T.scoop.fl = 1; snd('scoop'); pts(5000, T.scoop.x, T.scoop.y - 20, '#b48cff');
      if (st.lockLit && !st.mball) { st.locks++; progress('lock'); say('BALL ' + st.locks + ' LOCKED', '#b48cff', 32); if (st.locks >= 2) startMulti(); } else combo(); return; }
    for (const q of T.lanes) if (Math.abs(b.x - q.x) < B.w * .045 && Math.abs(b.y - q.y) < T.br * 1.6 && b.vy > 0) {
      if (st.skillOn) { st.skillOn = false; if (q.i === st.skill) { pts(25000, q.x, q.y + 20, '#ffffff'); say('SKILL SHOT!', '#ffffff', 36); spark(q.x, q.y, '#fff', 24); } }
      if (!q.on) { q.on = true; q.fl = 1; snd('lane', q.i); pts(1000, q.x, q.y + 18, '#ffe14d'); if (T.lanes.every(l => l.on)) { T.lanes.forEach(l => { l.on = false; }); st.mult = Math.min(6, st.mult + 1); say('BONUS ×' + st.mult); progress('lanes'); } } }
    if (b.x < T.X(.1) && b.y < T.Y(.4) && b.vy < 0) st.orbit = st.t;
    if (st.orbit != null && st.t - st.orbit < 1.6 && b.x > T.X(.8) && b.y < T.Y(.2)) { st.orbit = null; pts(7500, b.x - 20, b.y + 10, '#7dffb0'); say('ORBIT', '#7dffb0'); combo(); snd('lane', 2); } }
  function startMulti() { st.mball = true; st.lockLit = false; st.locks = 0; say('MULTIBALL!', '#ff5d9e', 44); snd('jack'); buzz([30, 40, 60, 80]); st.saveT = 12;
    addBall(T.scoop.x, T.scoop.y + T.scoop.r + 10, -T.B.w * .4, T.B.h * .5); setTimeout(() => st && st.mball && addBall(T.X(.5), T.Y(.05), T.B.w * .3, T.B.h * .2), 900); spark(T.scoop.x, T.scoop.y, '#ff5d9e', 50, 380); }
  g.step = dt => { if (!st || st.over || !T) return; if (T.jam !== STAGE.active()) g.lay(); stepBanner(st, dt); st.t += dt; st.nud = Math.max(0, st.nud - dt * .55); if (!waiting()) st.saveT = Math.max(0, st.saveT - dt);
    const FL = 19 * D().flip;
    if (G.gm === 2) { const H = STAGE.held(); [0, 1].forEach(s => { st.keyHold[s] = Math.max(0, st.keyHold[s] - dt); if (H.some(id => id.startsWith(s ? 'frr' : 'frl'))) st.keyHold[s] = Math.max(st.keyHold[s], .05);
      if (!st.keyHold[s] && T.fl[s].held && !Object.values(st.ptr).includes(s)) flip(s, false); }); }
    if (st.auto > 0 && waiting()) { st.auto -= dt; if (st.auto <= 0) launch(.7); }
    if (st.skillOn && !waiting() && st.t - st.launchT > 3) st.skillOn = false;
    T.fl.forEach(f => { const want = f.held && !st.tilted ? UP : REST, prev = f.a, sp = f.held ? FL : 10; f.a += cl(want - f.a, -sp * dt, sp * dt); f.w = (f.a - prev) / Math.max(dt, 1e-4); });
    const cm = T.comet; cm.t += dt * (.5 + G.diff * .15); const u = lerp(cm.u0, cm.u1, .5 + .5 * Math.sin(cm.t)); cm.x = T.X(u); cm.seg.a = [T.X(u - cm.w / 2), T.Y(cm.v)]; cm.seg.b = [T.X(u + cm.w / 2), T.Y(cm.v)];
    [T.bump, T.lanes, T.lockT].forEach(L => L.forEach(q => { q.fl = Math.max(0, q.fl - dt * 3.5); })); [T.scoop, T.ramp, T.comet].forEach(q => { q.fl = Math.max(0, q.fl - dt * 2.5); }); if (T.slingFl) T.slingFl = T.slingFl.map(v => Math.max(0, v - dt * 6));
    const gx = G.mode === 'motion' && !st.tilted ? cl(MO.tx, -1, 1) * T.B.h * .1 : 0;
    for (const b of st.balls) { if (b.inLane && b.vy === 0) continue; const N = cl(Math.ceil((Math.hypot(b.vx, b.vy) + T.B.h) * dt / (T.br * .5)), 4, 60), h = dt / N; for (let k = 0; k < N; k++) stepBall(b, h, gx);
      b.trail.push([b.x, b.y]); if (b.trail.length > 9) b.trail.shift(); }
    const gone = st.balls.filter(b => b.y > T.drainY && !b.ramp); if (gone.length) { st.balls = st.balls.filter(b => !gone.includes(b)); if (!st.balls.length) drain(); else if (st.balls.length === 1 && st.mball) { st.mball = false; say('MULTIBALL OVER', '#ff8ad8'); } }
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; }); st.parts = st.parts.filter(p => p.t < p.life); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .9); };
  function drain() { if (st.saveT > 0 && !st.tilted) { say('BALL SAVED', '#7dffb0', 34); newBall(true); st.saveT = 0; launch(.8); return; }
    const bonus = st.tilted ? 0 : st.bonus * st.mult; st.sc += bonus; st.bonus = 0; st.mult = 1; st.mball = false; if (SFX.drop) SFX.drop(); buzz([30, 40]);
    if (bonus) say('BONUS ' + bonus.toLocaleString('en-US'), '#ffe14d', 30);
    if (st.extra === 1) { st.extra = 2; setTimeout(() => st && !st.over && (say('SHOOT AGAIN', '#3ef3ff', 36), newBall(true)), 900); return; }
    st.ball++; if (st.ball > 3) { st.over = true; const sc = st.sc; return setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: st.ramps + ' ramps · ' + st.comets + ' comets · ' + Math.min(st.mission, MISSIONS.length) + ' of ' + MISSIONS.length + ' missions' + (st.jackpot ? ' · ' + st.jackpot + ' jackpots' : ''), score: sc }), 1100); }
    setTimeout(() => st && !st.over && newBall(), 900); }
  g.stop = () => { if (MU()) MUS.quit(); };
  /* ---------- drawing ---------- */
  const offset = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * d, p[1] + dx / l * d]; });
  const path = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  function rail(c, P, w, col) { c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = w + 3; c.translate(2, 3); path(c, P); c.stroke(); c.restore();
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col || '#8a93a3'; c.lineWidth = w; path(c, P); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, w * .3); c.translate(-w * .15, -w * .2); path(c, P); c.stroke(); c.restore(); }
  function insert(c, x, y, r, col, on, shape) { c.save(); c.translate(x, y); if (on) { c.shadowColor = col; c.shadowBlur = 16; } c.fillStyle = on ? col : 'rgba(255,255,255,.07)'; c.strokeStyle = on ? '#fff' : col; c.globalAlpha = on ? 1 : .55; c.lineWidth = 1.5; c.beginPath();
    if (shape === 'arrow') { c.moveTo(0, -r); c.lineTo(r * .8, r * .6); c.lineTo(0, r * .25); c.lineTo(-r * .8, r * .6); } else if (shape === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } } else c.arc(0, 0, r, 0, TAU);
    c.closePath(); c.fill(); c.stroke(); c.restore(); }
  function scene() { const neon = MU(); return off(c => { const W = G.W, H = G.H, B = T.B, X = T.X, Y = T.Y;
    c.fillStyle = '#05030c'; c.fillRect(0, 0, W, H);
    c.save(); path(c, T.outer); c.closePath(); c.clip();   /* the playfield: a deep nebula painted under glass */
    let gr = c.createLinearGradient(0, B.y, 0, B.y + B.h); gr.addColorStop(0, neon ? '#1a0838' : '#0c1630'); gr.addColorStop(.55, neon ? '#2a0b48' : '#14244a'); gr.addColorStop(1, neon ? '#120424' : '#0a1226'); c.fillStyle = gr; c.fillRect(B.x, B.y, B.w, B.h);
    [[.35, .3, .45, neon ? 'rgba(255,61,200,.22)' : 'rgba(80,150,255,.22)'], [.7, .55, .4, neon ? 'rgba(62,243,255,.14)' : 'rgba(255,120,80,.12)'], [.45, .8, .35, 'rgba(180,140,255,.12)']].forEach(([u, v, r, col]) => { const ng = c.createRadialGradient(X(u), Y(v), 2, X(u), Y(v), B.w * r); ng.addColorStop(0, col); ng.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ng; c.fillRect(B.x, B.y, B.w, B.h); });
    for (let i = 0; i < 140; i++) { c.fillStyle = 'rgba(255,255,255,' + rnd(.25, .8) + ')'; c.beginPath(); c.arc(B.x + Math.random() * B.w, B.y + Math.random() * B.h, Math.random() < .1 ? 1.4 : .7, 0, TAU); c.fill(); }
    const px = X(.47), py = Y(.66), pr = B.w * .11, pg = c.createRadialGradient(px - pr * .4, py - pr * .4, 2, px, py, pr); pg.addColorStop(0, neon ? '#ff9ad8' : '#9fd0ff'); pg.addColorStop(1, neon ? '#5a0a5a' : '#173a7a'); c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,225,160,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(px, py, pr * 1.7, pr * .45, -.3, 0, TAU); c.stroke();
    txt(c, 'NEBULA', px, py + pr * 1.12, { s: Math.round(B.w * .07), w: 900, c: 'rgba(255,255,255,.16)' });
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 10; [[.3, .87, .2, .42], [.6, .87, .79, .48], [.6, .87, .3, .26]].forEach(([a, b2, cc, dd]) => { c.beginPath(); c.moveTo(X(a), Y(b2)); c.lineTo(X(cc), Y(dd)); c.stroke(); });
    c.fillStyle = '#111622'; [[.02, .2, .3], [.885, .7, .6]].forEach(([a, b2, cc]) => { c.beginPath(); c.moveTo(X(a), Y(.9)); c.lineTo(X(b2), Y(.97)); c.lineTo(X(cc), Y(.995)); c.lineTo(X(a), Y(.995)); c.fill(); });
    c.fillStyle = 'rgba(20,24,34,.9)'; c.fillRect(X(.885), Y(.3), X(.98) - X(.885), Y(1) - Y(.3));   /* the shooter lane */
    c.restore();
    rail(c, T.outer, 5, '#9aa3b2'); rail(c, [P2(.885, .995), P2(.885, .3)], 4);
    T.segs.forEach(s => { if (s.post) rail(c, [s.a, s.b], 4, '#c9a54a'); });
    [[[.115, .62], [.115, .4], [.16, .32]], [[.115, .74], [.27, .865]], [[.775, .74], [.63, .865]], [[.07, .78], [.07, .9], [.2, .97]], [[.835, .78], [.835, .9], [.7, .97]], [[.02, .78], [.07, .78]], [[.885, .78], [.835, .78]], [[.81, .38], [.81, .575]], [[.24, .17], [.25, .29]], [[.36, .17], [.355, .29]]].forEach(L => rail(c, L.map(q => P2(q[0], q[1])), 4));
    [[.17, .63, .255, .76, .17, .72], [.72, .63, .635, .76, .72, .72]].forEach(([a, b2, cc, dd, e, f]) => { c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.shadowOffsetY = 3; const sg = c.createLinearGradient(X(a), Y(b2), X(cc), Y(dd)); sg.addColorStop(0, neon ? '#ff3df0' : '#e8453c'); sg.addColorStop(1, neon ? '#7a1a8a' : '#8a1f1a');
      c.fillStyle = sg; c.beginPath(); c.moveTo(X(a), Y(b2)); c.lineTo(X(cc), Y(dd)); c.lineTo(X(e), Y(f)); c.closePath(); c.fill(); c.restore(); });
    const sh = T.scoop, hg = c.createRadialGradient(sh.x, sh.y, 1, sh.x, sh.y, sh.r * 2.6); hg.addColorStop(0, '#000'); hg.addColorStop(.45, '#000'); hg.addColorStop(.6, 'rgba(180,140,255,.5)'); hg.addColorStop(1, 'rgba(180,140,255,0)'); c.fillStyle = hg; c.beginPath(); c.arc(sh.x, sh.y, sh.r * 2.6, 0, TAU); c.fill(); }); }
  const P2 = (u, v) => [T.X(u), T.Y(v)];
  function ball(c, b) { const r = T.br; c.save(); c.globalCompositeOperation = 'lighter'; b.trail.forEach((p, i) => { c.globalAlpha = i / b.trail.length * .25; c.fillStyle = MU() ? '#3ef3ff' : '#9cc4ff'; c.beginPath(); c.arc(p[0], p[1], r * (i / b.trail.length), 0, TAU); c.fill(); }); c.restore();
    const lift = b.ramp ? 1.25 : 1; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(b.x + r * .4 * lift, b.y + r * .55 * lift, r * lift, r * .8 * lift, 0, 0, TAU); c.fill();
    const gl = c.createRadialGradient(b.x - r * .4, b.y - r * .45, r * .1, b.x, b.y, r * lift); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.3, '#e3e8ee'); gl.addColorStop(.75, '#7d8796'); gl.addColorStop(1, '#2e343d');
    c.fillStyle = gl; c.beginPath(); c.arc(b.x, b.y, r * lift, 0, TAU); c.fill(); c.fillStyle = 'rgba(120,180,255,.35)'; c.beginPath(); c.ellipse(b.x + r * .25, b.y + r * .45, r * .45, r * .2, 0, 0, TAU); c.fill(); }
  g.draw = c => { if (!st || !T) return; const neon = MU(), key = G.gm + ':' + T.B.x + ':' + T.B.w + 'x' + T.B.h; if (!bg || !bg.width || bgKey !== key) { bg = scene(); bgKey = key; } c.drawImage(bg, 0, 0, G.W, G.H);
    const X = T.X, Y = T.Y, B = T.B, tt = st.t, blink = Math.sin(tt * 8) > 0;
    MISSIONS.forEach((m, i) => insert(c, X(.47) + (i - 2) * B.w * .065, Y(.79), B.w * .02, ['#ffe14d', '#3ef3ff', '#ff9f43', '#7dffb0', '#b48cff'][i], i < st.mission || (i === st.mission && blink), 'star'));
    insert(c, X(.2), Y(.47), B.w * .03, '#3ef3ff', st.mission === 1 || st.mball ? blink : false, 'arrow'); insert(c, X(.3), Y(.32), B.w * .028, '#b48cff', st.lockLit ? blink : false, 'arrow');
    insert(c, X(.74), Y(.47), B.w * .025, '#ff9f43', st.mission === 2 && blink, 'arrow'); insert(c, X(.08), Y(.66), B.w * .022, '#7dffb0', st.saveT > 0, 'circle');
    T.lanes.forEach(q => insert(c, q.x, q.y + T.br * 2.2, B.w * .018, '#ffe14d', q.on || q.fl > 0 || (st.skillOn && q.i === st.skill && blink), 'arrow'));
    T.drops.forEach(q => { if (q.down) { c.fillStyle = 'rgba(255,159,67,.25)'; c.fillRect(q.a[0] - 2, q.a[1], 5, q.b[1] - q.a[1]); return; } c.save(); c.shadowColor = '#ff9f43'; c.shadowBlur = 8; const tg = c.createLinearGradient(q.a[0] - 7, 0, q.a[0] + 3, 0); tg.addColorStop(0, '#ffd08a'); tg.addColorStop(1, '#c4621a'); c.fillStyle = tg; rr(c, q.a[0] - 6, q.a[1] + 1, 8, q.b[1] - q.a[1] - 2, 2); c.fill(); c.restore(); });
    T.lockT.forEach(q => { c.save(); c.shadowColor = '#3ef3ff'; c.shadowBlur = q.on ? 14 : 0; c.fillStyle = q.on ? '#3ef3ff' : '#1e5a74'; rr(c, q.a[0] - 2, q.a[1] + 1, 7, q.b[1] - q.a[1] - 2, 2); c.fill(); c.restore(); });
    const cm = T.comet, cy = Y(cm.v); c.save(); c.globalCompositeOperation = 'lighter'; const cg = c.createLinearGradient(cm.seg.a[0] - 30, 0, cm.seg.b[0], 0); cg.addColorStop(0, 'rgba(62,243,255,0)'); cg.addColorStop(1, 'rgba(62,243,255,.5)'); c.fillStyle = cg; c.fillRect(cm.seg.a[0] - 30, cy - 3, cm.seg.b[0] - cm.seg.a[0] + 30, 6); c.restore();
    c.save(); c.shadowColor = '#3ef3ff'; c.shadowBlur = 10 + cm.fl * 20; c.fillStyle = '#c9fbff'; rr(c, cm.seg.a[0], cy - 4, cm.seg.b[0] - cm.seg.a[0], 8, 4); c.fill(); c.restore();
    const sh = T.scoop; c.save(); c.translate(sh.x, sh.y); c.rotate(tt * 2); c.strokeStyle = 'rgba(180,140,255,' + (.35 + sh.fl * .6) + ')'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 0, sh.r * (1.2 + k * .45), k, k + 2.2); c.stroke(); } c.restore();
    if (T.slingFl) T.slingFl.forEach((v, i) => { if (v <= 0) return; const s = T.segs.find(q => q.sling === i); c.save(); c.strokeStyle = '#fff'; c.globalAlpha = v; c.lineWidth = 5; c.shadowColor = '#7dffb0'; c.shadowBlur = 16; path(c, [s.a, s.b]); c.stroke(); c.restore(); });
    if (!T.gate.off) rail(c, [T.gate.a, T.gate.b], 3, '#c9a54a');
    T.bump.forEach(q => { const R = q.r, f = q.fl; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(q.x + 3, q.y + 5, R * 1.05, R * .95, 0, 0, TAU); c.fill();
      c.save(); c.shadowColor = neon ? '#ff5d9e' : '#ffb84d'; c.shadowBlur = 10 + f * 28; const bd = c.createRadialGradient(q.x, q.y, R * .2, q.x, q.y, R); bd.addColorStop(0, f > .1 ? '#ffffff' : neon ? '#ff8ad8' : '#ffd27a'); bd.addColorStop(1, neon ? '#8a1a6a' : '#a8461a'); c.fillStyle = bd; c.beginPath(); c.arc(q.x, q.y, R * (1 + f * .08), 0, TAU); c.fill(); c.restore();
      const cp = c.createRadialGradient(q.x - R * .25, q.y - R * .3, 1, q.x, q.y, R * .62); cp.addColorStop(0, '#ffffff'); cp.addColorStop(.5, '#c7ced8'); cp.addColorStop(1, '#59626f'); c.fillStyle = cp; c.beginPath(); c.arc(q.x, q.y - f * 2, R * .6, 0, TAU); c.fill();
      txt(c, ['N', 'E', 'B'][q.i], q.x, q.y - f * 2 + 1, { s: Math.round(R * .55), w: 900, c: '#2a2f3a' }); });
    st.balls.filter(b => !b.ramp).forEach(b => ball(c, b));
    const RP = T.ramp.path, rw = T.br * 1.5; c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = rw * 2 + 6; c.translate(5, 8); path(c, RP); c.stroke(); c.restore();
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = neon ? 'rgba(255,61,240,' + (.22 + T.ramp.fl * .4) + ')' : 'rgba(110,190,255,' + (.2 + T.ramp.fl * .4) + ')'; c.lineWidth = rw * 2; path(c, RP); c.stroke(); c.restore();
    rail(c, offset(RP, rw), 3, '#c7ced8'); rail(c, offset(RP, -rw), 3, '#c7ced8');
    if (st.mball) { const [ax, ay] = along(RP, plen(RP) * ((tt * .6) % 1)); insert(c, ax, ay, 5, '#ffffff', true, 'circle'); }
    st.balls.filter(b => b.ramp).forEach(b => ball(c, b));
    T.fl.forEach(f => { const [tx, ty] = tip(f); c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 14; c.beginPath(); c.moveTo(f.x + 3, f.y + 5); c.lineTo(tx + 3, ty + 5); c.stroke();
      const fg = c.createLinearGradient(f.x, f.y - 7, f.x, f.y + 7); fg.addColorStop(0, '#ffffff'); fg.addColorStop(.5, '#d4d9e0'); fg.addColorStop(1, '#8b939e'); c.strokeStyle = fg; c.lineWidth = 13; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(tx, ty); c.stroke();
      c.strokeStyle = neon ? '#ff3df0' : '#e8453c'; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(tx, ty); c.stroke(); c.fillStyle = '#2a2f3a'; c.beginPath(); c.arc(f.x, f.y, 3.5, 0, TAU); c.fill(); c.restore(); });
    const [lx, ly] = T.launch, pull = st.plunger ? cl((performance.now() - st.plunger.t) / 1000, 0, 1) : 0, top = ly + T.br + 2 + pull * T.br * 2.4, bot = B.y + B.h - 2;   /* the plunger: a spring that compresses as you hold */
    c.strokeStyle = '#b8c0cc'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 10; k++) c.lineTo(lx + (k % 2 ? 5 : -5), lerp(top + 6, bot, k / 10)); c.stroke(); c.fillStyle = '#dfe4ea'; rr(c, lx - 7, top, 14, 6, 2); c.fill();
    if (st.plunger) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(lx - 16, ly - 40, 5, 60); c.fillStyle = pull > .85 ? '#ff5d73' : '#ffe14d'; c.fillRect(lx - 16, ly + 20 - 60 * pull, 5, 60 * pull); }
    c.save(); c.globalCompositeOperation = 'lighter'; st.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, 2.4, 0, TAU); c.fill(); }); c.restore();
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 34, { s: 13, w: 900, c: q.col, sh: 1 }));
    if (!st.over) { const m = MISSIONS[st.mission], line = waiting() ? (G.gm === 2 ? 'PLAY A SIDE KEY TO LAUNCH' : 'HOLD, THEN LET GO') : st.mball ? 'MULTIBALL · RAMP = JACKPOT' : m ? m[0] + (st.mprog ? '  ' + st.mprog + '/' + m[1] : '') : 'ALL MISSIONS DONE';   /* the dot-matrix panel */
      const jm = JAM(), dw = B.w * (jm ? .62 : .52), dx = X(.47) - dw / 2, dh = jm ? 36 : 20, dy = Y(.555) - (jm ? 14 : 0); c.fillStyle = 'rgba(10,6,0,.82)'; rr(c, dx, dy, dw, dh, 4); c.fill(); c.strokeStyle = 'rgba(255,170,40,.45)'; c.lineWidth = 1; c.stroke();
      if (jm) txt(c, st.sc.toLocaleString('en-US') + '  ·  BALL ' + Math.min(3, st.ball) + (st.mult > 1 ? ' ×' + st.mult : ''), X(.47), dy + 11, { s: 12, w: 900, c: '#ffe14d' });   /* in Jam the score lives on the table's own display (the frame has the top) */
      txt(c, line, X(.47), dy + dh - 9.5, { s: Math.min(jm ? 9.5 : 11, dw / line.length * 1.75), w: 800, c: '#ffb547' }); }
    if (st.saveT > 0 && Math.sin(tt * 6) > 0 && !waiting()) txt(c, 'BALL SAVE', X(.45), Y(.93), { s: 11, w: 900, c: '#7dffb0' });
    if (!JAM()) scoreHud(c, ['SCORE', st.sc.toLocaleString('en-US'), '#ffe14d'], ['BALL', Math.min(3, st.ball) + '/3' + (st.mult > 1 ? ' ×' + st.mult : '')]); banner(c, st.ban); };
  g.test = { get st() { return st; }, get T() { return T; }, press, release, flip, launch, startMulti };
  return g;
})();
