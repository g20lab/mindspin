/* ======================= PINPRO: the shared engine of the MindSpin Pinball Collection (15 Dec 2026) =======================
   One engine, independently designed machines. Built from Rock Arena's proven pieces (flippers that sweep through every physics
   sub-step, difficulty-sized flipper gap, ball save, drain log, ball search, weak-plunge return, coil sound, apron dot-matrix display,
   Jam keys and Jam meter, band layers that follow the game). Rock Arena itself stays on pinrock.js for now so nothing it does regresses.
   A table is a module registered with PINPRO.def({ ... }) (see device/games/tables/): its own geometry built from the component kit
   below, its own rules (on(event)), missions, music, lamps, artwork (art) and 3D set pieces (three). Table units: 500 × 1000.
   Components: walls · posts · pop bumpers · slings · flippers (any place, any level) · drop-target banks · standups · spinners ·
   rollover lanes · ramps (paths with height, to the floor, to a hold or to the upper level) · saucers/holes · magnets · teleports
   (wormholes) · gravity wells · speed-boost lanes · toggling gates · moving targets · rotors (rings of targets or blades) ·
   an upper level (lv 1) with its own walls, pegs and flippers · outlane kickbacks · a centre post saver. */
const PINPRO = (() => {
  const TABLES = {}, W0 = 500, H0 = 1000, UP = -.48, MINI = { REST: .5, UP: -.55 };
  const DEV = () => { try { return /[?&#]fps\b/.test(location.search + location.hash) || !!store.get('dev_fps', false); } catch (e) { return false; } };
  const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || !!store.get('pin_calm', false); } catch (e) { return false; } };   /* reduced motion / effects */
  let TD = null, T = null, st = null;
  const BR = () => (store.get('pin_ball', 0) ? 18 : 14);
  const MU = () => G.gm >= 1, JAM = () => G.gm === 2 && STAGE.active(), grv = () => (G.gm === 2 ? store.get('mus_groove', TD.groove) : TD.groove);
  let REST = .6;   /* the flippers' resting angle: gentler on Easy, so a ball on a resting flipper rolls slower and you have time */
  const D = () => [{ g: .95, save: 30, flip: 1.15, tilt: 3.4 }, { g: 1.1, save: 14, flip: 1, tilt: 2.6 }, { g: 1.28, save: 6, flip: .94, tilt: 2 }][G.diff | 0];
  const along = (P, s) => PINKIT.along(P, s), plen = P => PINKIT.plen(P), hitSeg = (b, s, r) => PINKIT.hitSeg(b, s, r);
  const arc = (cx, cy, r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };

  /* ---------- the component kit: a table's build(K) calls these ---------- */
  function kit(br) {
    const T = { br, segs: [], zsegs: [], walls: [], posts: [], bump: [], slings: [], fl: [], banks: [], stands: [], spins: [], lanes: [], ramps: [], holes: [], mags: [], tele: [], wells: [], boosts: [], gates: [], movers: [], rotors: [], kicks: [], zone: null, x: {},
      launch: [477, 955], drainY: H0 + 30, lampsAt: [] };
    const K = {
      arc, H0,
      wall(pts, o = {}) { const L = o.lv ? T.zsegs : T.segs; for (let i = 1; i < pts.length; i++) L.push(Object.assign({ a: pts[i - 1], b: pts[i], e: .45 }, o)); T.walls.push({ pts, k: o.k || 'rail', lv: o.lv || 0, col: o.col }); return pts; },
      cabinet(pts) { T.outer = K.wall(pts, { k: 'outer' }); return T.outer; },
      shooter(x = 458, top = 100) { K.wall([[x, 995], [x, top]], { k: 'lane' }); T.gate = { a: [x, top], b: [496, top - 16], e: .3, gate: true, off: true }; T.segs.push(T.gate); T.shooterX = x; },
      post(x, y, r = 7, o = {}) { const p = Object.assign({ x, y, r, lv: 0, e: .6 }, o); T.posts.push(p); return p; },
      bumper(x, y, r = 22, o = {}) { const q = Object.assign({ x, y, r, i: T.bump.length, lv: 0, fl: 0, ring: 0, kick: .8, hits: 0 }, o); T.bump.push(q); return q; },
      sling(a, b, c, side, o = {}) { T.segs.push({ a, b, e: 1.05, kick: H0 * (o.kick || .55), sling: T.slings.length }); K.wall([a, c, b], { e: .35, k: 'sling' }); const s = Object.assign({ a, b, c, i: T.slings.length, side, fl: 0, style: 'tri' }, o); T.slings.push(s); return s; },
      flipper(x, y, s, len, o = {}) { const f = Object.assign({ x, y, s, side: s > 0 ? 0 : 1, len, lv: 0, mini: false, a: o.mini ? MINI.REST : REST, w: 0, held: false, i: T.fl.length }, o); f.a = f.mini ? MINI.REST : REST; T.fl.push(f); return f; },
      mainFlippers(xl = 150, xr = 325, y = 890) { const gap = 2 * br + 12 + [6, 8, 12][G.diff | 0],   /* tip to tip: the ball, both flipper tips' rubber (6 each), then room to spare: 6 / 8 / 12. (It was 11 / 16 / 24 without the tips: on Easy the ball wedged between them) */ len = (xr - xl - gap) / (2 * Math.cos(REST)); return [K.flipper(xl, y, 1, len), K.flipper(xr, y, -1, len)]; },
      inlanes(lx, rx, fl, ty = 745) { const ca = Math.cos(REST), sa = Math.sin(REST), on = (f, k) => [f.x + k * (ca * br * 1.4 + sa * 6), f.y + sa * br * 1.4 - ca * 6]; K.wall([[lx, ty], on(fl[0], 1)], { e: .25, k: 'guide' }); K.wall([[rx, ty], on(fl[1], -1)], { e: .25, k: 'guide' }); },
      /* one lower side: the inlane guide, a narrow outlane running beside it down to the drain, and the whole corner outside the outlane filled
         solid (no open space for the ball to fall through). top: the table's own shape of the side wall above the lanes, from high up down to the
         outlane. kick: a kickback at the bottom of the outlane that fires the ball back up along it. */
      lowerSide(side, o) { const f = o.f, k = side ? -1 : 1, ca = Math.cos(REST), sa = Math.sin(REST), S0 = [o.lx, o.ty], S1 = [f.x + k * (ca * br * 1.4 + sa * 6), f.y + sa * br * 1.4 - ca * 6], w = o.w || 46;
        const dx = S1[0] - S0[0], dy = S1[1] - S0[1], L = Math.hypot(dx, dy), nn = side ? [dy / L, -dx / L] : [-dy / L, dx / L];
        const O0 = [S0[0] + nn[0] * w, S0[1] + nn[1] * w], O1 = [S1[0] + nn[0] * (w + 18), S1[1] + nn[1] * (w + 18)], edge = side ? 458 : 10;
        K.wall([S0, S1], { e: .25, k: 'guide' }); const ox = side ? 46 : -46;   /* below the lane the outlane opens out, so even the large ball drops past the flipper's pivot */
        K.block([[edge, o.top[0][1]], ...o.top, O0, O1, [O1[0] + ox, O1[1] + 46], [O1[0] + ox, 995], [edge, 995]], { col: o.col, h: o.h });
        const mid = [(S1[0] + O1[0]) / 2, (S1[1] + O1[1]) / 2 + 30], out = { S0, S1, O0, O1, mid, dir: [-dx / L, -dy / L] };
        if (o.kick) K.kickback(side, mid[0], Object.assign({ y: mid[1] + 10, vx: -dx / dy, lamp: [(S0[0] + O0[0]) / 2 + (S1[0] - S0[0]) * .55, (S0[1] + O0[1]) / 2 + (S1[1] - S0[1]) * .55] }, o.kick === true ? {} : o.kick));
        return out; },
      /* a solid raised block (the shaped lower cabinet sides, islands): walls all round and a solid piece in 3D */
      block(pts, o = {}) { K.wall(pts.concat([pts[0]]), Object.assign({ k: 'block', e: .3 }, o)); (T.blocks = T.blocks || []).push(Object.assign({ pts }, o)); },
      bank(id, a, b, n, o = {}) { const tg = []; for (let i = 0; i < n; i++) { const k0 = i / n + .06 / n, k1 = (i + 1) / n - .06 / n, A = [lerp(a[0], b[0], k0), lerp(a[1], b[1], k0)], B = [lerp(a[0], b[0], k1), lerp(a[1], b[1], k1)]; const t = { i, a: A, b: B, down: false, dz: 0, fl: 0 }; tg.push(t); }
        const bk = Object.assign({ id, a, b, tg, done: 0, col: o.col || '#ffb020' }, o); tg.forEach(t => T.segs.push({ a: t.a, b: t.b, e: .45, drop: t, bank: bk })); T.banks.push(bk); return bk; },
      stand(id, a, b, o = {}) { const t = Object.assign({ id, a, b, fl: 0, lit: false, i: T.stands.length, col: '#7dffb0' }, o); T.segs.push({ a, b, e: .6, stand: t }); T.stands.push(t); return t; },
      spinner(id, a, b, o = {}) { const s = Object.assign({ id, a, b, ang: 0, w: 0, acc: 0, i: T.spins.length, col: '#e6ebf2' }, o); T.spins.push(s); return s; },
      lane(id, x, y, o = {}) { const l = Object.assign({ id, x, y, r: 14, on: false, fl: 0, i: T.lanes.filter(q => q.id === id).length, cool: 0, lv: 0 }, o); T.lanes.push(l); return l; },
      ramp(id, mouth, path, hmax, o = {}) { const r = Object.assign({ id, mouth, path, hmax, i: T.ramps.length, col: '#3ef3ff', style: 'acrylic', fl: 0, to: null, run: 0 }, o); r.len = plen(path);
        r.h = r.hf || (s => { const u = Math.min(1, Math.max(0, s / r.len)); return u < .16 ? hmax * (u / .16) ** .8 : u > .84 ? hmax * ((1 - u) / .16) ** 1.2 : hmax; }); T.ramps.push(r); return r; },
      hole(id, x, y, r = 20, o = {}) { const h = Object.assign({ id, x, y, r, lit: true, fl: 0, i: T.holes.length, hold: .8, col: '#ffd23e' }, o); T.holes.push(h); return h; },
      magnet(id, x, y, r = 40, o = {}) { const m = Object.assign({ id, x, y, r, lit: false, fl: 0 }, o); T.mags.push(m); return m; },
      teleport(id, from, to, o = {}) { const t = Object.assign({ id, from, to, lit: true, fl: 0 }, o); T.tele.push(t); return t; },
      well(id, x, y, r, k, o = {}) { const w = Object.assign({ id, x, y, r, k, on: true, fl: 0 }, o); T.wells.push(w); return w; },
      boost(id, rect, dir, o = {}) { const b = Object.assign({ id, rect, dir, k: 1.35, fl: 0, cool: 0 }, o); T.boosts.push(b); return b; },
      gate(id, a, b, o = {}) { const g = Object.assign({ id, a, b, open: false, fl: 0 }, o); const s = { a, b, e: .5, gateT: g }; T.segs.push(s); g.seg = s; T.gates.push(g); return g; },
      mover(id, p0, p1, w, speed, o = {}) { const m = Object.assign({ id, p0, p1, w, speed, u: 0, dir: 1, fl: 0, x: p0[0], y: p0[1], ang: 0 }, o); m.seg = { a: [0, 0], b: [0, 0], e: .6, mover: m, v: [0, 0] }; T.segs.push(m.seg); T.movers.push(m); return m; },
      rotor(id, x, y, R, n, o = {}) { const ro = Object.assign({ id, x, y, R, n, a: 0, w: .6, kind: 'targets', r: 13, fl: [], lit: [], hit: [], i: T.rotors.length, blade: 60 }, o); for (let k = 0; k < n; k++) { ro.fl.push(0); ro.lit.push(false); ro.hit.push(0); } T.rotors.push(ro); return ro; },
      zone(o) { T.zone = Object.assign({ walls: [], exits: [], fl: [], pegs: [], slots: [] }, o); return T.zone; },
      kickback(side, x, o = {}) { const k = Object.assign({ side, x, y: 935, lit: true, fl: 0 }, o); T.kicks.push(k); return k; },
      centrePost() { return null; },   /* retired (Dec 2026): a post between the flippers held the ball still instead of saving it */
      lamp(key, x, y, r, col, sh = 'circle', rot = 0, lv = 0) { T.lampsAt.push({ key, x, y, r, col, sh, rot, lv }); },
      T };
    return K; }

  /* ---------- state ---------- */
  function start() { const id = (PINTABLES[cl(store.get('pin_table', 0) | 0, 0, PINTABLES.length - 1)] || {}).id; TD = TABLES[id] || TABLES[Object.keys(TABLES)[0]];
    REST = [.48, .6, .6][G.diff | 0]; const K = kit(BR()); TD.build(K); T = K.T; T.td = TD;
    st = { sc: 0, dsc: 0, ball: 1, balls: [], ptr: {}, keyHold: [0, 0], nud: 0, tilted: false, saveT: 0, t: 0, over: false, ban: null, pops: [], parts: [], later: [], launchT: 0,
      mi: 0, mp: {}, mb: null, locks: 0, combo: { n: 0, t: -9, last: null }, mult: 1, bonus: 0, layers: 0, jm: 0, prize: 0, tk: false, waves: [], arcs: [], found: {}, x: {}, attract: true,
      stats: { jackpots: 0, bestCombo: 0, bigJack: 0, ramps: 0 }, fx: { all: 0, strobe: 0, shake: 0, gi: 1, dark: 0, flash: [0, 0, 0, 0], laser: 0, pulse: 0, rampRun: [], energy: .3 }, L: {}, dmd: { cur: null }, box: null, energy: .3 };
    lay(); newBall(true); if (MU() && !MUS.M.on) MUS.setOn(true); setBand(TD.band ? TD.band[0] : 1); if (TD.init) TD.init(E); beginMission(0, true);
    if (typeof PIN3D !== 'undefined') PIN3D.load(); }
  let hapL = 0; function hapt(ms) { const t = performance.now(); if (t - hapL < 70) return; hapL = t; buzz(ms); }
  const later = (s, f) => st.later.push({ t: st.t + s, f });
  const mkBall = (x, y, vx, vy, o) => Object.assign({ x, y, vx, vy, lv: 0, inLane: false, trail: [], z: 0, ramp: null, hold: null, still: 0 }, o || {});
  const locked = b => !!(b.hold && b.hold.lock), liveBalls = () => st.balls.filter(b => !locked(b));
  const waiting = () => { if (!st) return false; const L = liveBalls(), b = L[0]; return !!b && L.length === 1 && b.inLane && b.vy === 0; };
  function newBall(quiet) { const [x, y] = T.launch; st.balls = st.balls.filter(locked).concat([mkBall(x, y, 0, 0, { inLane: true })]); st.saveT = D().save; st.tilted = false; st.nud = 0; if (T.gate) T.gate.off = true; st.fx.dark = 0;
    T.kicks.forEach(k => { if ((G.diff | 0) < 2 || k.side === 0) k.lit = true; }); if (T.cpost) T.cpost.t = [1e9, 20, 0][G.diff | 0];
    st.skillOn = true; st.skill = (Math.random() * Math.max(1, T.lanes.filter(l => l.id === (TD.skillLanes || 'top')).length)) | 0; st.auto = G.gm === 2 ? 2.4 : 0; st.plunger = null; if (TD.on) TD.on('ballStart', null, null, E); if (!quiet) say(st.ball === 3 ? 'LAST BALL' : 'BALL ' + st.ball, '#ffe14d'); }
  const box = () => { const y = 50; return { x: 0, y, w: G.W, h: G.H - y - 2, jam: STAGE.active() }; };
  function lay() { if (!st) return; st.box = box(); }

  /* ---------- sound: every part plays the table's instruments through the music engine; the table can take over any event ---------- */
  const ok = v => !!(v && KIT[v]), pick = (...v) => v.find(ok) || 'piano', V = k => pick(...[].concat(TD.voices[k] || [], 'piano'));
  const sndT = {};
  function drum(v, gain, now) { if (MUS.M.on && KIT[v]) MUS.hit(0, grv(), v, 0, null, gain || 1.2, !!now); }
  function fill(n) { if (!MUS.M.on) return; const sp = typeof B !== 'undefined' && B.on ? 60 / B.bpm / 4 : .1, seq = TD.fill || ['asnare', 'asnare', 'tom', 'tom', 'asnare', 'tom', 'kick', 'crash']; for (let i = 0; i < (n || 8); i++) setTimeout(() => MUS.M.on && KIT[seq[i % seq.length]] && MUS.hit(0, grv(), seq[i % seq.length], 0, null, i === 7 ? 1.5 : 1.1, true), i * sp * 1000); }
  const SC = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
  function snd(kind, i) { const g = grv(), key = kind + (i == null ? '' : i), now = st.t; if (kind !== 'flip' && sndT[key] != null && now - sndT[key] < .055) return; sndT[key] = now;
    if (JAM() && !st.tk && tableKey(kind, i)) return;
    if (TD.sound && TD.sound(kind, i, E)) return;
    if (!MUS.M.on) { const f = { bump: () => SFX.ding(.9), sling: () => SFX.clack(.8), drop: () => SFX.tick(1), ramp: () => { SFX.whoosh(); SFX.ding(1); }, hole: () => SFX.thud(.6), jack: () => SFX.cheer(1), spin: () => SFX.tick(.5), lane: () => SFX.beep(700 + (i | 0) * 120), stand: () => SFX.ding(.6), kick: () => SFX.kick() }[kind]; if (f) f(); return; }
    const n = i | 0;
    ({ bump: () => MUS.hit(SC[n % 5] , g, V('bump'), 0, null, 1),
      sling: () => MUS.hit(n ? 4 : 0, g, V('bass'), -1, null, 1.1),
      drop: () => MUS.hit([0, 2, 4, 5, 7][n % 5], g, V('bass'), -1, null, 1.2),
      bank: () => MUS.chordHere(V('chord'), { gain: 1.1, roll: true }),
      stand: () => MUS.hit(SC[(n + 2) % 8], g, V('bell'), 1, null, .9),
      spin: () => MUS.hit(4 + [0, 2, 4, 7, 4, 2][(st.spinN = (st.spinN || 0) + 1) % 6], g, V('arp'), 1, null, .55),
      lane: () => MUS.hit(4 + n * 2, g, V('bell'), 1, null, .9),
      ramp: () => MUS.rise(0, 0, V('lead'), SC.slice(0, 8), g),
      rampEnd: () => MUS.chordHere(V('chord'), { gain: 1, roll: true }),
      hole: () => MUS.chordHere(V('chord'), { gain: 1.1, roll: true, oct: -1 }),
      tele: () => MUS.rise(0, 1, V('lead'), [0, 4, 7, 12, 16], g),
      boost: () => MUS.rise(0, 0, V('arp'), [0, 2, 4, 7, 9], g),
      rotor: () => MUS.hit(SC[(n * 2) % 8], g, V('bell'), 0, null, 1),
      mover: () => MUS.hit(7, g, V('lead'), 0, null, 1),
      well: () => MUS.hit(0, g, V('bass'), -2, null, 1.3),
      kick: () => drum('kick', 1.5, true),
      jack: () => { fill(8); MUS.solo('lyric', 0, g, V('lead')); },
      flip: () => { if (G.gm === 1) MUS.hit(n ? 2 : 0, g, V('bass'), -2, null, .35); } }[kind] || (() => {}))(); }
  function setBand(n) { if (!MU() || G.gm === 2) return; n = cl(n, 0, 4); for (let l = 0; l < 4; l++) { const want = l < n; if (!!(MUS.live() && MUS.layerOn(l)) !== want) MUS.layer(l, grv()); } st.layers = n; }
  const bandUp = () => { if ((st.layers || 0) < 4) setBand((st.layers || 0) + 1); };
  function tableKey(kind, i) { const K = STAGE.keys().filter(k => k.t === 'fr' && k.kind !== 'skin' && !k.knob); if (!K.length) return false; const notes = K.filter(k => k.kind === 'note'), chords = K.filter(k => k.kind === 'chord');
    const P = (L, n) => (L.length ? L[((n % L.length) + L.length) % L.length] : null), n = (st.kn = (st.kn || 0) + 1);
    const key = { bump: () => P(chords.length ? chords : notes, i), sling: () => P(notes, i ? 7 : 2), drop: () => P(notes, i), stand: () => P(notes, (i | 0) + 4), spin: () => P(notes, n), lane: () => P(notes, (i | 0) * 2), ramp: () => P(notes, n), rampEnd: () => P(chords.length ? chords : notes, n), hole: () => P(chords.length ? chords : notes, n), rotor: () => P(notes, i), bank: () => P(chords.length ? chords : notes, n) }[kind];
    if (!key) return false; const k = key(); if (!k) return false; st.tk = true; try { STAGE.play(k); } finally { st.tk = false; } return true; }
  const beat = () => (typeof B !== 'undefined' && B.on && AC ? (AC.currentTime - B.start) * B.bpm / 60 : -1);
  const PRIZES = [['LANES LIT', () => { T.lanes.forEach(l => { l.on = true; }); }], ['JAM BALL SAVE', () => { st.saveT = Math.max(st.saveT, 12); }], ['KICKBACKS LIT', () => { T.kicks.forEach(k => { k.lit = true; }); }], ['JAM JACKPOT 75,000', () => pts(75000, 250, 400, '#fff')]];
  function jamHit() { const bt = beat(); let w = .5; if (bt >= 0) { const ph = (bt * 2) % 1, off = Math.min(ph, 1 - ph); w = off < .14 ? 1 : off < .24 ? .5 : 0; } if (!w) return; st.jm += w;
    if (st.jm >= 12) { st.jm = 0; const P = PRIZES[st.prize++ % PRIZES.length]; P[1](); say(P[0], '#7dffb0', 30, 'BIG'); big(2); } }

  /* ---------- scoring, display, effects ---------- */
  function pts(n, x, y, col) { const p = Math.round((+n || 0) * (st.mb ? 2 : 1) * (st.x.mult || 1)); st.sc += p; st.bonus += Math.round(p / 25); if (p >= 2500) st.award = { n: p, t: st.t }; if (x != null) st.pops.push({ x, y, z: 40, t: 0, s: p.toLocaleString('en-US'), col: col || '#ffe14d' }); return p; }
  function spark(x, y, col, n, sp, z, lv) { n = RM() ? Math.ceil(n / 3) : n; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (sp || 220); st.parts.push({ x, y, z: (z || 8) + (lv ? 30 : 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(60, 320), t: 0, life: rnd(.35, .8), col }); } if (st.parts.length > 600) st.parts.splice(0, st.parts.length - 600); }
  function wave(x, y, col, r, lv) { st.waves.push({ x, y, col, r: r || 20, t: 0, lv: lv || 0 }); if (st.waves.length > 14) st.waves.shift(); }
  function arcFx(a, b, col) { st.arcs.push({ a, b, col, t: 0 }); if (st.arcs.length > 8) st.arcs.shift(); }
  const flash = (i, k) => { st.fx.flash[i] = Math.max(st.fx.flash[i], k || 1); };
  function fireworks(n) { for (let k = 0; k < (n || 4); k++) later(k * .16, () => { const x = rnd(80, 420), y = rnd(120, 560), col = TD.pal[(Math.random() * TD.pal.length) | 0]; spark(x, y, col, 40, 360, 160); wave(x, y, col, 30); }); }
  function big(laser) { if (!RM()) st.fx.laser = Math.max(st.fx.laser, laser || 2.5); fireworks(5); [0, 1, 2, 3].forEach(i => flash(i, 1.2)); st.fx.all = Math.max(st.fx.all, .6); if (TD.on) TD.on('big', null, null, E); }
  function say(s, col, z, anim) { st.dmd.cur = { s, col: col || '#ffb547', t: 0, d: anim === 'BIG' ? 2.2 : 1.5, anim: anim || 'FLASH' }; if (z) st.ban = mkBanner(s, col || '#ffe14d', { z: Math.min(z, (G.W - 24) / (s.length * .64)), d: 1.3 }); }
  function combo(shot) { const c = st.combo; if (st.t - c.t < 3.2 && c.last !== shot) c.n++; else c.n = 1; c.t = st.t; c.last = shot; if (c.n >= 2) { const m = Math.min(5, c.n); pts(5000 * m, 250, 600, '#7dffb0'); say('COMBO ×' + m, '#7dffb0'); bandUp(); st.stats.bestCombo = Math.max(st.stats.bestCombo, c.n); } return Math.min(5, c.n); }
  function jackpot(v, x, y, name) { const p = pts(v, x, y, '#ffffff'); st.stats.jackpots++; st.stats.bigJack = Math.max(st.stats.bigJack, p); say((name || 'JACKPOT') + ' ' + p.toLocaleString('en-US'), '#ffffff', 34, 'BIG'); snd('jack'); big(2.5); hapt(30); return p; }

  /* ---------- missions: the table lists them; the engine keeps the place, the display and the rewards ---------- */
  function beginMission(i, quiet) { const M = TD.missions; st.mi = i % M.length; st.mp = {}; const m = M[st.mi]; if (m.start) m.start(E); if (TD.band) setBand(Math.max(st.layers || 0, TD.band[Math.min(TD.band.length - 1, st.mi)]));
    if (!quiet) { say(m.n, TD.pal[st.mi % TD.pal.length], 32, 'BIG'); later(2.3, () => say(m.how, TD.pal[st.mi % TD.pal.length], 0, 'SCROLL')); fill(8); flash(0); flash(1); } }
  function missionDone(reward) { if (st.mp.done) return; st.mp.done = true; const m = TD.missions[st.mi]; pts(reward || 50000, 250, 500, TD.pal[st.mi % TD.pal.length]); say(m.n + ' COMPLETE', '#ffffff', 0, 'BIG'); big(1.8); bandUp(); if (TD.on) TD.on('missionDone', m, null, E);
    later(2.4, () => beginMission(st.mi + 1)); }
  const prog = (k, n, need, label) => { st.mp[k] = (st.mp[k] || 0) + (n || 1); if (label) say(label + ' ' + Math.min(st.mp[k], need) + '/' + need, TD.pal[st.mi % TD.pal.length]); return st.mp[k] >= need; };

  /* ---------- multiball and locks ---------- */
  function addBalls(n, at) { for (let k = 0; k < n; k++) later(.35 + k * .55, () => { if (!st || st.over || st.balls.length >= 5) return; const p = typeof at === 'function' ? at(k) : at || [T.launch[0], T.launch[1]];
    const b = p.inLane || (p[0] === T.launch[0] && p[1] === T.launch[1]) ? mkBall(T.launch[0], T.launch[1], 0, -H0 * 2.2, { inLane: true }) : mkBall(p[0], p[1], p[2] || rnd(-150, 150), p[3] || -500, { lv: p[4] || 0 }); if (b.inLane && T.gate) T.gate.off = true;
    st.balls.push(b); spark(b.x, b.y, '#ffffff', 20, 260, 20, b.lv); }); st.saveT = Math.max(st.saveT, 10); if (!RM()) st.fx.strobe = 2.5; flash(0); flash(1); }
  function startMB(name, n, at) { st.mb = name; addBalls(n, at); say(name.toUpperCase() + ' MULTIBALL', '#ffffff', 40, 'BIG'); big(3); snd('jack'); bandUp(); if (TD.on) TD.on('mbStart', name, null, E); }
  function lockBall(b, at, name) { b.hold = { kind: 'lock', lock: true, t: 1e9, at }; b.x = at[0]; b.y = at[1]; b.vx = b.vy = 0; st.locks++; if (!liveBalls().length) later(.8, () => { const [x, y] = T.launch; st.balls.push(mkBall(x, y, 0, 0, { inLane: true })); if (T.gate) T.gate.off = true; st.auto = 1.5; say('NEW BALL TO THE PLUNGER', '#ffd23e'); }); }
  function releaseLocks(fn) { st.balls.filter(locked).forEach((b, k) => later(k * .45, () => { b.hold = null; st.locks = Math.max(0, st.locks - 1); (fn || (bb => { bb.vy = 500; bb.vx = rnd(-200, 200); }))(b); spark(b.x, b.y, '#ffffff', 16, 240); })); }
  function holdBall(b, kind, t, then, at) { b.hold = { kind, t, then }; if (at) { b.x = at[0]; b.y = at[1]; } b.vx = b.vy = 0; }
  function toRamp(b, ri, s, v) { const R = T.ramps[ri]; b.ramp = { i: ri, s: s || 0, v: v || Math.max(H0 * 1.3, -b.vy) }; b.lv = 2; R.fl = 1; R.run = 1; }
  function toZone(b, x, y, vx, vy) { b.ramp = null; b.hold = null; b.lv = 1; b.x = x; b.y = y; b.vx = vx || 0; b.vy = vy || 0; b.z = 30; }
  function toFloor(b, x, y, vx, vy) { b.ramp = null; b.hold = null; b.lv = 0; b.z = 0; b.x = x; b.y = y; b.vx = vx || 0; b.vy = vy || 0; }

  /* ---------- input ---------- */
  const coil = up => { if (typeof gsnd !== 'function') return; gsnd(() => { if (up) { tone('sine', 150, 55, .06, .5); hiss('highpass', 3800, null, .018, .55, 0, .8); tone('triangle', 1100, 700, .022, .18); } else { hiss('bandpass', 2600, null, .015, .25, 0, 1.5); tone('sine', 110, 70, .03, .15); } }); };
  function flip(side, on) { if (!st) return; const F = T.fl.filter(f => f.side === side); if (!F.length) return; if (on && !F[0].held) { F.forEach(f => { f.held = true; }); coil(1); snd('flip', side); hapt(5); if (!st.tilted) laneChange(side); } else if (!on && F[0].held) { F.forEach(f => { f.held = false; }); coil(0); } }
  function laneChange(side) { const groups = {}; T.lanes.forEach(l => { if (l.cycle !== false) (groups[l.id] = groups[l.id] || []).push(l); }); Object.values(groups).forEach(L => { const s = L.map(l => l.on); L.forEach((l, i) => { l.on = s[(i + (side ? L.length - 1 : 1)) % L.length]; }); });
    if (st.skillOn && waiting()) { const n = Math.max(1, T.lanes.filter(l => l.id === (TD.skillLanes || 'top')).length); st.skill = (st.skill + (side ? 1 : n - 1)) % n; } }
  function ballPill() { if (st.pillR) return st.pillR; const B = st.box || box(); return { x: B.x + (B.w - 124) / 2, y: B.y + 6, w: 124, h: 30 }; }
  function press(p, id) { if (!st || st.over) return; if (waiting()) { const P = ballPill(), CR = { x: P.x + P.w + 8, y: P.y, w: 56, h: P.h };
    if (p.x > CR.x && p.x < CR.x + CR.w && p.y > CR.y && p.y < CR.y + CR.h) { store.set('pin_calm', !store.get('pin_calm', false)); say(store.get('pin_calm', false) ? 'CALM: GENTLER LIGHTS AND MOTION' : 'FULL EFFECTS', '#ffffff'); return; }   /* reduced-motion switch */
     if (p.x > P.x && p.x < P.x + P.w && p.y > P.y && p.y < P.y + P.h) { store.set('pin_ball', store.get('pin_ball', 0) ? 0 : 1); const keep = { sc: st.sc, mi: st.mi }; const K = kit(BR()); TD.build(K); T = K.T; T.td = TD; st.balls = []; newBall(true); st.sc = keep.sc; say(BR() > 14 ? 'LARGE BALL' : 'STANDARD BALL', '#ffffff'); return; }
      st.plunger = { id, t: performance.now() }; return; }
    const Bx = st.box, side = p.x < Bx.x + Bx.w / 2 ? 0 : 1; st.ptr[id] = side; flip(side, true); }
  function release(id) { if (!st) return; if (st.plunger && st.plunger.id === id) return launch(cl((performance.now() - st.plunger.t) / 1000, .3, 1));
    const side = st.ptr[id]; delete st.ptr[id]; if (side != null && !Object.values(st.ptr).includes(side) && !st.keyHold[side]) flip(side, false); }
  function launchBall(b, k) { if (b && b.inLane && b.vy === 0) { b.vy = -H0 * (1.45 + 1.15 * k); if (T.gate) T.gate.off = true; } }
  function launch(k) { const b = liveBalls()[0]; st.plunger = null; if (!b || !b.inLane) return; if (T.gate) T.gate.off = true; b.vy = -H0 * (1.45 + 1.15 * k); st.launchT = st.t; st.attract = false; st.fx.shake = .15; SFX.whoosh(); hapt(12); if (TD.on) TD.on('launch', k, b, E); }
  function onKey(k) { if (!st || st.tk || G.gm !== 2 || k.t !== 'fr' || k.kind === 'skin') return; jamHit(); if (k.zone !== 'left' && k.zone !== 'right') return; if (waiting()) { if (st.ball === 1 && st.sc === 0) return; return launch(.75); }   /* the keys play but don't launch while you're choosing a table */
    const side = k.zone === 'left' ? 0 : 1; flip(side, true); st.keyHold[side] = Math.max(st.keyHold[side], .16); }
  function flick() { if (!st) return; st.balls.forEach(b => { if (b.lv === 0 && !b.inLane && !b.ramp && !b.hold) { b.vy -= H0 * .25; b.vx += rnd(-1, 1) * 100; } }); st.nud += 1; st.fx.shake = .35; hapt(25);
    if (st.nud > D().tilt && !st.tilted) { st.tilted = true; T.fl.forEach(f => { f.held = false; }); st.fx.dark = 1; say('TILT', '#ff5d73', 46, 'BIG'); } }

  /* ---------- physics ---------- */
  const tip = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; };
  function flipHit(b, f) { const [tx, ty] = tip(f), h = hitSeg(b, { a: [f.x, f.y], b: [tx, ty], e: .2 }, T.br + (f.mini ? 4 : 6)); if (!h) return; if (!f.mini) b.ft = st.t; const w = f.w * f.s, rel = -w * (b.y - f.y) * h.nx + w * (b.x - f.x) * h.ny; if (rel > 0) { b.vx += h.nx * rel * 1.12; b.vy += h.ny * rel * 1.12; b.src = 'flipper' + f.i; } }
  function hitCircle(b, x, y, r, e) { const dx = b.x - x, dy = b.y - y, dd = Math.hypot(dx, dy) || 1; if (dd >= r + T.br) return null; const nx = dx / dd, ny = dy / dd, vn = b.vx * nx + b.vy * ny; b.x = x + nx * (r + T.br); b.y = y + ny * (r + T.br); if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } return { nx, ny, vn }; }
  const inRect = (b, r) => b.x > r[0] && b.x < r[2] && b.y > r[1] && b.y < r[3];
  const crossed = (s, x0, y0, x1, y1) => { const d = (px, py) => (s.b[0] - s.a[0]) * (py - s.a[1]) - (s.b[1] - s.a[1]) * (px - s.a[0]); const d0 = d(x0, y0), d1 = d(x1, y1); if (d0 * d1 >= 0) return 0;
    const t = d0 / (d0 - d1), px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), u = ((px - s.a[0]) * (s.b[0] - s.a[0]) + (py - s.a[1]) * (s.b[1] - s.a[1])) / (L * L); return u >= 0 && u <= 1 ? Math.sign(d1 - d0) : 0; };
  function stepBall(b, h, gx) { const px = b.x, py = b.y;
    if (b.hold) { if (b.hold.lock) { const a = b.hold.at; if (a) { b.x = a[0]; b.y = a[1]; } return; } b.hold.t -= h; if (b.hold.t <= 0 && b.hold.then) { const f = b.hold.then; b.hold = null; f(b); } return; }
    if (b.ramp) return stepRamp(b, h);
    b.vy += H0 * D().g * h; if (b.lv === 0) b.vx += gx * h;
    for (const w of T.wells) if (w.on && !(w.cd > 0) && b.lv === 0) { const dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy); if (d < w.r && d > 4) { const f = w.k * H0 * (1 - d / w.r); b.vx += dx / d * f * h; b.vy += dy / d * f * h; w.fl = Math.max(w.fl, .3); } }
    const sp = Math.hypot(b.vx, b.vy), mx = H0 * 2.8; if (sp > mx) { b.vx *= mx / sp; b.vy *= mx / sp; } b.x += b.vx * h; b.y += b.vy * h;
    if (b.lv === 1) stepZone(b, h, px, py); else stepMain(b, h, px, py); }
  function stepRamp(b, h) { const R = T.ramps[b.ramp.i], r = b.ramp; r.s += r.v * h; r.v = Math.max(H0 * .8, r.v - H0 * .35 * h); const [x, y, a] = along(R.path, cl(r.s, 0, R.len)); b.x = x; b.y = y; b.z = R.h(cl(r.s, 0, R.len));
    if (R.marks) R.marks.forEach(m => { if (!r['m' + m.s] && r.s >= m.s) { r['m' + m.s] = 1; if (TD.on) TD.on('rampMark', m, b, E); } });
    if (r.s >= R.len) { const [ex, ey] = along(R.path, R.len); b.src = 'ramp:' + R.id; snd('rampEnd', R.i); if (TD.on && TD.on('rampEnd', R, b, E) === true) return;
      if (R.to === 'zone') return toZone(b, ex, ey, Math.cos(a) * 200, Math.sin(a) * 200);
      toFloor(b, ex, ey, Math.cos(a) * H0 * .45, Math.sin(a) * H0 * .45); } }
  function stepZone(b, h, px, py) { const Z = T.zone; for (const s of T.zsegs) { const hh = hitSeg(b, s, T.br); if (hh && s.stand && Math.abs(hh.vn) > 40) standHit(s.stand, b); }
    for (const p of Z.pegs) hitCircle(b, p.x, p.y, p.r, .5);
    for (const q of T.bump) if (q.lv === 1 && hitCircle(b, q.x, q.y, q.r, 0)) bumpHit(q, b);
    T.fl.filter(f => f.lv === 1).forEach(f => flipHit(b, f));
    for (const l of T.lanes) if (l.lv === 1) laneCheck(l, b);
    for (const ex of Z.exits) if (inRect(b, ex.rect)) { if (ex.slot != null && TD.on) TD.on('slot', ex, b, E); if (ex.to) return toFloor(b, ex.to[0], ex.to[1], ex.to[2], ex.to[3]); }
    if (b.y > (Z.bottom || 1e9) || b.x < -20 || b.x > 520) toFloor(b, Z.fall ? Z.fall[0] : 100, Z.fall ? Z.fall[1] : 600, 60, 200); }
  function bumpHit(q, b) { const dx = b.x - q.x, dy = b.y - q.y, dd = Math.hypot(dx, dy) || 1; b.vx = dx / dd * H0 * q.kick; b.vy = dy / dd * H0 * q.kick; q.fl = 1; q.ring = 1; q.hits++; b.src = 'bump';
    snd('bump', q.i); pts(q.pts || 500, q.x, q.y - q.r - 6, TD.pal[0]); spark(q.x, q.y, q.col || TD.pal[0], 12, 230, 24, q.lv); wave(q.x, q.y, q.col || TD.pal[0], q.r, q.lv); hapt(7); st.fx.pulse = 1;
    const nb = T.bump.find(o => o !== q && o.fl > .3 && o.lv === q.lv); if (nb) arcFx([q.x, q.y], [nb.x, nb.y], '#ffe7a0'); if (TD.on) TD.on('bump', q, b, E); }
  function standHit(t, b) { t.fl = 1; snd('stand', t.i); pts(t.pts || 1500, b.x, b.y, t.col); wave(b.x, b.y, t.col, 14); b.src = 'stand:' + t.id; if (TD.on) TD.on('stand', t, b, E); }
  function laneCheck(l, b) { l.cool = Math.max(0, l.cool - 1 / 600); if (l.cool > 0) return; if (Math.hypot(b.x - l.x, b.y - l.y) < l.r) { l.cool = .4; if (st.skillOn && l.id === (TD.skillLanes || 'top')) { st.skillOn = false; if (l.i === st.skill) { pts(25000, l.x, l.y + 30, '#ffffff'); say('SKILL SHOT!', '#ffffff', 36, 'BIG'); big(1.5); if (TD.on) TD.on('skill', l, b, E); } }
      const was = l.on; l.on = true; l.fl = 1; snd('lane', l.i); pts(1000, l.x, l.y + 26, TD.pal[1]); if (TD.on) TD.on('lane', l, b, E);
      const grp = T.lanes.filter(q => q.id === l.id); if (!was && grp.every(q => q.on)) { if (TD.on) TD.on('lanesAll', l.id, b, E); later(.8, () => grp.forEach(q => { q.on = false; })); } } }
  function stepMain(b, h, px, py) {
    if (b.inLane && b.x < (T.shooterX || 458) - T.br - 2) { b.inLane = false; if (T.gate && !st.balls.some(q => q.inLane && q !== b)) T.gate.off = false; }
    if (b.inLane && b.vy > 0 && b.y >= T.launch[1]) { b.x = T.launch[0]; b.y = T.launch[1]; b.vx = b.vy = 0; if (!waiting()) later(.4, () => launchBall(b, .8)); return; }
    for (const s of T.segs) { if ((s.gate && (s.off || b.vy < 0)) || (s.drop && s.drop.down) || (s.gateT && (s.gateT.open || (s.gateT.oneway === 'up' ? b.vy < 0 : s.gateT.oneway && b.vy > 0)))) continue; const hh = hitSeg(b, s, T.br); if (!hh) continue;
      if (s.kick) { if (hh.vn < -20) { b.src = 'sling'; snd('sling', s.sling); pts(110, b.x, b.y - 14, TD.pal[1]); spark(b.x, b.y, TD.pal[0], 6); T.slings[s.sling].fl = 1; wave(b.x, b.y, TD.pal[0], 16); flash(2 + (s.sling % 2), .7); hapt(6); if (TD.on) TD.on('sling', T.slings[s.sling], b, E); } }
      else if (s.drop && Math.abs(hh.vn) > 40) dropHit(s.drop, s.bank, b);
      else if (s.stand && Math.abs(hh.vn) > 40) standHit(s.stand, b);
      else if (s.mover && Math.abs(hh.vn) > 30) { const m = s.mover; m.fl = 1; snd('mover', 0); pts(m.pts || 3000, b.x, b.y, TD.pal[2]); wave(b.x, b.y, TD.pal[2], 18); b.vx += s.v[0]; b.vy += s.v[1]; if (TD.on) TD.on('mover', m, b, E); }
      else if (s.gateT && Math.abs(hh.vn) > 40) { s.gateT.fl = 1; if (TD.on) TD.on('gateHit', s.gateT, b, E); } }
    for (const p of T.posts) if (p.lv === 0) hitCircle(b, p.x, p.y, p.r, p.e);
    for (const q of T.bump) if (q.lv === 0 && hitCircle(b, q.x, q.y, q.r, 0)) bumpHit(q, b);
    for (const ro of T.rotors) rotorHit(ro, b);
    T.fl.filter(f => f.lv === 0).forEach(f => flipHit(b, f));
    if (T.cpost && T.cpost.t > 0 && (T.cpost.h || 0) > .6) { const hc = hitCircle(b, T.cpost.x, T.cpost.y, T.cpost.r, .55); if (hc && hc.vn < -40) { b.vx += rnd(-40, 40); b.src = 'post'; snd('kick'); spark(T.cpost.x, T.cpost.y - 6, '#ffffff', 8, 160, 10); hapt(8); } }
    for (const R of T.ramps) if (R.mouth && !b.inLane && b.vy < -H0 * .42 && inRect(b, R.mouth) && (R.open !== false)) { toRamp(b, R.i); st.stats.ramps++; snd('ramp', R.i); const m = combo('ramp' + R.i); pts((R.pts || 10000) * m, b.x, b.y - 20, R.col); if (TD.on) TD.on('ramp', R, b, E); return; }
    const sp = Math.hypot(b.vx, b.vy);
    for (const H of T.holes) if (H.lit && Math.hypot(b.x - H.x, b.y - H.y) < H.r && sp < H0 * (H.grab || 1.7)) { H.fl = 1; b.src = 'hole:' + H.id; snd('hole', H.i); pts(H.pts || 5000, H.x, H.y - 30, H.col); spark(H.x, H.y, H.col, 24, 260); combo('hole' + H.i);
      holdBall(b, 'hole', H.hold, bb => { if (TD.on && TD.on('holeOut', H, bb, E) === true) return; const e = H.eject || [0, 600]; toFloor(bb, H.x + Math.sign(e[0]) * (H.r + T.br + 2) * Math.abs(e[0]) / (Math.hypot(e[0], e[1]) || 1), H.y + (H.r + T.br + 2) * e[1] / (Math.hypot(e[0], e[1]) || 1), e[0], e[1]); snd('kick'); }, [H.x, H.y]);
      if (TD.on) TD.on('hole', H, b, E); return; }
    for (const t of T.tele) if (t.lit && Math.hypot(b.x - t.from.x, b.y - t.from.y) < t.from.r && sp < H0 * 2) { t.fl = 1; snd('tele'); spark(t.from.x, t.from.y, '#b48cff', 30, 260); wave(t.from.x, t.from.y, '#b48cff', 26); b.src = 'tele:' + t.id;
      holdBall(b, 'tele', t.delay || .7, bb => { toFloor(bb, t.to.x, t.to.y, t.to.vx, t.to.vy); spark(t.to.x, t.to.y, '#b48cff', 30, 260); wave(t.to.x, t.to.y, '#b48cff', 26); if (TD.on) TD.on('teleOut', t, bb, E); }, [t.from.x, t.from.y]); b.lv = -1; if (TD.on) TD.on('tele', t, b, E); return; }
    for (const m of T.mags) if (m.lit && b.vy > 0 && Math.hypot(b.x - m.x, b.y - m.y) < m.r) { m.fl = 1; m.lit = false; holdBall(b, 'mag', .6, bb => { const v = m.fling || [0, -H0 * 1.7]; bb.vx = v[0]; bb.vy = v[1]; snd('kick'); if (TD.on) TD.on('magOut', m, bb, E); }, [m.x, m.y]); say(m.name || 'MAGNET', '#7dffb0'); wave(m.x, m.y, '#7d5dff', 30); if (TD.on) TD.on('mag', m, b, E); return; }
    for (const w of T.wells) if (w.on && w.core && !(w.cd > 0) && Math.hypot(b.x - w.x, b.y - w.y) < w.core && sp < H0 * 1.6) { w.fl = 1; snd('well'); b.src = 'well:' + w.id; holdBall(b, 'well', w.hold || .9, bb => { w.cd = w.cool || 2.5; const a = rnd(0, TAU), v = H0 * 1.2; if (TD.on && TD.on('wellOut', w, bb, E) === true) return; bb.vx = Math.cos(a) * v; bb.vy = -Math.abs(Math.sin(a)) * v; snd('kick'); }, [w.x, w.y]); if (TD.on) TD.on('well', w, b, E); return; }
    for (const bo of T.boosts) { bo.cool = Math.max(0, bo.cool - 1 / 600); if (bo.cool <= 0 && inRect(b, bo.rect) && (b.vx * bo.dir[0] + b.vy * bo.dir[1]) > 200) { bo.cool = .5; bo.fl = 1; const k = Math.min(bo.k, H0 * 2.6 / Math.max(1, sp)); b.vx *= k; b.vy *= k; snd('boost'); spark(b.x, b.y, '#7dffff', 10, 200); if (TD.on) TD.on('boost', bo, b, E); } }
    for (const l of T.lanes) if (l.lv === 0) laneCheck(l, b);
    for (const s of T.spins) { const c = crossed(s, px, py, b.x, b.y); if (c) { s.w += Math.min(40, sp * .025) * c; s.fl = 1; if (TD.on) TD.on('spinPass', s, b, E); } }
    for (const k of T.kicks) if (k.lit && Math.abs(b.x - k.x) < 22 && b.y > k.y - 50 && b.vy > 0) { k.lit = false; k.fl = 1; if (k.relaunch) { const [lx, ly] = T.launch; b.x = lx; b.y = ly; b.vx = b.vy = 0; b.inLane = true; b.trail.length = 0; later(.9, () => launchBall(b, .8)); } else { b.vy = -H0 * 2.15; b.vx = k.vx != null ? k.vx * H0 * 2.15 : (k.side ? -40 : 25); }   /* relaunch: where the lane can't fire the ball back into play, the save returns it to the plunger and fires it */ b.src = 'kickback'; snd('kick'); say(k.name || 'KICKBACK', '#ff5d73'); st.fx.shake = .3; wave(b.x, b.y, '#ff5d73', 24); if (TD.on) TD.on('kick', k, b, E); } }
  function dropHit(t, bk, b) { t.down = true; t.fl = 1; b.src = 'drop:' + bk.id; snd('drop', t.i); pts(bk.pts || 2500, b.x, b.y, bk.col); spark(b.x, b.y, bk.col, 10, 200, 14); wave(b.x, b.y, bk.col, 14); hapt(10); if (TD.on) TD.on('drop', bk, b, E);
    if (bk.tg.every(q => q.down)) { bk.done++; snd('bank'); pts(bk.bonus || 15000, (bk.a[0] + bk.b[0]) / 2, (bk.a[1] + bk.b[1]) / 2, '#ffffff'); bandUp(); if (TD.on) TD.on('bank', bk, b, E); later(bk.reset || 4, () => bk.tg.forEach(q => { q.down = false; q.fl = .6; })); } }
  function rotorHit(ro, b) { if (ro.kind === 'blades') { for (let k = 0; k < ro.n; k++) { const a = ro.a + k * TAU / ro.n, s = { a: [ro.x + Math.cos(a) * ro.r0, ro.y + Math.sin(a) * ro.r0], b: [ro.x + Math.cos(a) * ro.R, ro.y + Math.sin(a) * ro.R], e: .55 }, hh = hitSeg(b, s, T.br);
        if (hh) { const rr = Math.hypot(b.x - ro.x, b.y - ro.y), tv = ro.w * rr; b.vx += -Math.sin(Math.atan2(b.y - ro.y, b.x - ro.x)) * tv * .6; b.vy += Math.cos(Math.atan2(b.y - ro.y, b.x - ro.x)) * tv * .6; if (Math.abs(hh.vn) > 40) { ro.fl[k] = 1; snd('rotor', k); pts(ro.pts || 750, b.x, b.y, TD.pal[2]); if (TD.on) TD.on('rotor', { ro, k }, b, E); } } } return; }
    for (let k = 0; k < ro.n; k++) { if (ro.gone && ro.gone[k]) continue; const a = ro.a + k * TAU / ro.n, x = ro.x + Math.cos(a) * ro.R, y = ro.y + Math.sin(a) * ro.R, hc = hitCircle(b, x, y, ro.r, .6);
      if (hc && hc.vn < -40) { const tv = ro.w * ro.R; b.vx += -Math.sin(a) * tv * .5; b.vy += Math.cos(a) * tv * .5; ro.fl[k] = 1; ro.hit[k]++; snd('rotor', k); pts(ro.pts || 2000, x, y - 20, TD.pal[2]); spark(x, y, TD.pal[2], 10, 200); wave(x, y, TD.pal[2], 16); b.src = 'rotor:' + ro.id; if (TD.on) TD.on('rotor', { ro, k }, b, E); } } }
  function ballBall(a, b) { if (a.lv !== b.lv || a.hold || b.hold || a.ramp || b.ramp || a.inLane || b.inLane) return; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), r = T.br * 2; if (d >= r || !d) return; const nx = dx / d, ny = dy / d, o = (r - d) / 2;
    a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn < 0) { a.vx += vn * nx * .95; a.vy += vn * ny * .95; b.vx -= vn * nx * .95; b.vy -= vn * ny * .95; } }

  /* ---------- every frame ---------- */
  function step(dt) { if (!st || !T) return; if (st.later.length) { const due = st.later.filter(q => q.t <= st.t + dt); st.later = st.later.filter(q => q.t > st.t + dt); due.forEach(q => q.f()); } if (st.over) { st.t += dt; return; }
    stepBanner(st, dt); st.t += dt; st.nud = Math.max(0, st.nud - dt * .55); if (!waiting()) st.saveT = Math.max(0, st.saveT - dt);
    if (G.gm === 2) { const Hd = STAGE.held(); [0, 1].forEach(s => { st.keyHold[s] = Math.max(0, st.keyHold[s] - dt); if (Hd.some(id => id.startsWith(s ? 'frr' : 'frl'))) st.keyHold[s] = Math.max(st.keyHold[s], .05); if (!st.keyHold[s] && T.fl.some(f => f.side === s && f.held) && !Object.values(st.ptr).includes(s)) flip(s, false); }); }
    if (st.auto > 0 && waiting() && !(st.ball === 1 && st.sc === 0)) { st.auto -= dt; if (st.auto <= 0) launch(.7); }   /* never on the first ball, while the table row is up: you're still choosing */
    if (st.skillOn && !waiting() && st.t - st.launchT > 3.5) st.skillOn = false;
    if (T.cpost) { if (!waiting()) T.cpost.t = Math.max(0, (T.cpost.t || 0) - dt); T.cpost.h = lerp(T.cpost.h || 0, T.cpost.t > 0 ? 1 : 0, Math.min(1, dt * 10)); }
    const FL = 30 * D().flip; T.fl.forEach(f => { f.a0 = f.a; const want = f.held && !st.tilted ? (f.mini ? MINI.UP : UP) : (f.mini ? MINI.REST : REST), sp = f.held ? FL * (f.mini ? 1.2 : 1) : 10; f.a += cl(want - f.a, -sp * dt, sp * dt); f.w = (f.a - f.a0) / Math.max(dt, 1e-4); f.a1 = f.a; f.a = f.a0; });
    T.rotors.forEach(ro => { ro.a += ro.w * dt * (st.mb ? 1.6 : 1); });
    T.movers.forEach(m => { const prev = [m.x, m.y]; m.u += m.dir * m.speed * dt; if (m.u > 1) { m.u = 1; m.dir = -1; } if (m.u < 0) { m.u = 0; m.dir = 1; } const e = .5 - .5 * Math.cos(m.u * Math.PI); m.x = lerp(m.p0[0], m.p1[0], e); m.y = lerp(m.p0[1], m.p1[1], e);
      const ang = m.rot != null ? m.rot : Math.atan2(m.p1[1] - m.p0[1], m.p1[0] - m.p0[0]) + Math.PI / 2, hw = m.w / 2; m.ang = ang; m.seg.a = [m.x - Math.cos(ang) * hw, m.y - Math.sin(ang) * hw]; m.seg.b = [m.x + Math.cos(ang) * hw, m.y + Math.sin(ang) * hw]; m.seg.v = [(m.x - prev[0]) / Math.max(dt, 1e-3) * .3, (m.y - prev[1]) / Math.max(dt, 1e-3) * .3]; });
    T.spins.forEach(s => { s.ang += s.w * dt; s.w *= Math.pow(.25, dt); const turns = Math.floor(Math.abs(s.ang) / Math.PI); if (turns > s.acc) { for (let k = s.acc; k < turns && k < s.acc + 2; k++) { pts(s.pts || 150, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2 - 10, TD.pal[1]); snd('spin', s.i); if (TD.on) TD.on('spin', s, null, E); } } s.acc = turns; if (Math.abs(s.w) < .3) { s.w = 0; s.ang = Math.round(s.ang / Math.PI) * Math.PI; s.acc = Math.floor(Math.abs(s.ang) / Math.PI); } });
    if (TD.step) TD.step(dt, E);
    const N0 = Math.max(...st.balls.map(b => (b.inLane && b.vy === 0) || b.hold ? 0 : Math.hypot(b.vx, b.vy) + (b.ramp ? b.ramp.v : 0)), 0), N = cl(Math.ceil((N0 + H0) * dt / (T.br * .5)), 4, 60), h = dt / N, gx = 0;
    for (let k = 0; k < N; k++) { T.fl.forEach(f => { f.a = f.a0 + (f.a1 - f.a0) * (k + 1) / N; }); for (const b of st.balls) { if (b.inLane && b.vy === 0) continue; stepBall(b, h, gx); } for (let i = 0; i < st.balls.length; i++) for (let j = i + 1; j < st.balls.length; j++) ballBall(st.balls[i], st.balls[j]); }
    st.balls.forEach(b => { b.trail.push([b.x, b.y, b.z || 0, b.lv]); if (b.trail.length > 9) b.trail.shift();
      const slow = b.lv >= 0 && !b.inLane && !b.ramp && !b.hold && Math.hypot(b.vx, b.vy) < 30 && !T.fl.some(f => f.held && f.lv === b.lv && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 30); b.still = slow ? b.still + dt : 0;
      if (b.still > 2.5) { b.still = 0; st.searches = (st.searches || 0) + 1; (st.searchLog = st.searchLog || []).push([Math.round(b.x), Math.round(b.y), b.lv]); b.vy = -H0 * .45; b.vx = rnd(-1, 1) * 150; st.fx.shake = .2; SFX.thud(.5); } });
    const gone = st.balls.filter(b => b.y > T.drainY && b.lv === 0 && !b.ramp && !b.hold); if (gone.length) { gone.forEach(b => { const p = b.trail.find(q => q[1] > 905) || [b.x]; (st.drainLog = st.drainLog || []).push({ src: b.src || 'plunge', x: Math.round(p[0]), touched: st.t - (b.ft == null ? -99 : b.ft) < 2.5, via: p[0] < 70 ? 'leftOut' : p[0] > 405 ? 'rightOut' : 'middle' }); });
      st.balls = st.balls.filter(b => !gone.includes(b)); const live = liveBalls();
      if (!live.length && !st.balls.length) drain(); else if (!live.length) { const [x, y] = T.launch; st.balls.push(mkBall(x, y, 0, 0, { inLane: true })); if (T.gate) T.gate.off = true; st.auto = G.gm === 2 ? 1.5 : 0; } else if (live.length <= 1 && st.mb) endMulti(); }
    const dec = (q, k) => { q.fl = Math.max(0, (q.fl || 0) - dt * k); };
    T.wells.forEach(w => { if (w.cd > 0) w.cd -= dt; }); if ((G.diff | 0) === 0) { T.kicks.forEach(k => { if (k.lit) k.re = 0; else if ((k.re = (k.re || 0) + dt) > 3) { k.lit = true; k.re = 0; } }); T.mags.forEach(m => { if (/^save/.test(m.id || '')) { if (m.lit) m.re = 0; else if ((m.re = (m.re || 0) + dt) > 3) { m.lit = true; m.re = 0; } } }); }   /* Easy: the outlane saves light again a few seconds after each save */ T.bump.forEach(q => { dec(q, 3.5); q.ring = Math.max(0, q.ring - dt * 8); }); [...T.lanes, ...T.stands, ...T.ramps, ...T.holes, ...T.tele, ...T.mags, ...T.wells, ...T.boosts, ...T.gates, ...T.movers, ...T.kicks, ...T.spins].forEach(q => dec(q, 2.5)); T.slings.forEach(q => dec(q, 6));
    T.banks.forEach(bk => bk.tg.forEach(q => { dec(q, 2); q.dz = lerp(q.dz, q.down ? 1 : 0, Math.min(1, dt * 18)); })); T.rotors.forEach(ro => { for (let k = 0; k < ro.n; k++) ro.fl[k] = Math.max(0, ro.fl[k] - dt * 3); });
    T.ramps.forEach(R => { R.run = Math.max(0, (R.run || 0) - dt * .9); });
    st.parts.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 900 * dt; p.vx *= .97; p.vy *= .97; }); st.parts = st.parts.filter(p => p.t < p.life); st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < .9);
    st.dsc = st.dsc + (st.sc - st.dsc) * Math.min(1, dt * 7) + Math.sign(st.sc - st.dsc) * Math.min(Math.abs(st.sc - st.dsc), dt * 400);
    if (st.dmd.cur) { st.dmd.cur.t += dt; if (st.dmd.cur.t > st.dmd.cur.d) st.dmd.cur = null; }
    st.energy = lerp(st.energy, Math.min(1, .3 + st.mi * .1 + (st.mb ? .25 : 0)), Math.min(1, dt)); lights(dt); }
  function endMulti() { const was = st.mb; st.mb = null; st.fx.strobe = 0; say('MULTIBALL OVER', '#ff8ad8'); if (TD.on) TD.on('mbEnd', was, null, E); }
  function drain() { if (st.saveT > 0 && !st.tilted) { say('BALL SAVED', '#7dffb0', 34, 'BIG'); newBall(true); st.saveT = 0; launch(.8); return; }
    if (G.gm === 2) { say('NEW BALL', '#7dffb0'); later(.8, () => newBall(true)); return; }
    const bonus = st.tilted ? 0 : st.bonus * st.mult; st.sc += bonus; st.bonus = 0; st.mult = 1; st.mb = null; st.fx.dark = 1; hapt(40);
    say(bonus ? 'BONUS ' + bonus.toLocaleString('en-US') : 'BALL LOST', '#ffe14d', 0, 'BIG'); if (TD.on) TD.on('drain', null, null, E);
    st.ball++; if (st.ball > 3) { st.over = true; const sc = st.sc, key = 'pinpro_pb_' + TD.id, pb = store.get(key, { combo: 0, jack: 0 }); pb.combo = Math.max(pb.combo, st.stats.bestCombo); pb.jack = Math.max(pb.jack, st.stats.bigJack); store.set(key, pb);
      return later(1.3, () => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: TD.n + ' · reached ' + TD.missions[st.mi].n.toLowerCase() + ' · best combo ×' + pb.combo + ' · biggest jackpot ' + pb.jack.toLocaleString('en-US'), score: sc })); }
    later(1.1, () => { if (!st.over) newBall(); }); }
  function stop() { if (MU()) MUS.quit(); if (typeof PIN3D !== 'undefined') PIN3D.hide(true); }

  /* ---------- lamps ---------- */
  function lights(dt) { const L = st.L, t = st.t, bl = Math.sin(t * 8) > 0 ? 1 : .15, slow = .55 + .45 * Math.sin(t * 4), fx = st.fx, wt = waiting();
    fx.all = Math.max(0, fx.all - dt * 1.6); fx.strobe = Math.max(0, fx.strobe - dt); fx.shake = RM() ? 0 : Math.max(0, fx.shake - dt * 1.8); fx.dark = Math.max(0, fx.dark - dt * .7); fx.flash = fx.flash.map(v => Math.max(0, v - dt * 3.2)); fx.laser = Math.max(0, fx.laser - dt); fx.pulse = Math.max(0, fx.pulse - dt * 4);
    st.waves.forEach(w => { w.t += dt; }); st.waves = st.waves.filter(w => w.t < .7); st.arcs.forEach(a => { a.t += dt; }); st.arcs = st.arcs.filter(a => a.t < .28);
    const bt = beat(); fx.beat = bt; fx.gi = (MUS.M.on && bt >= 0 ? .72 + .38 * Math.pow(1 - (bt % 1), 3) : 1) * (1 - fx.dark * .75) * (st.tilted ? .25 : 1);
    const set = (k, v) => { L[k] = lerp(L[k] || 0, Math.max(v, fx.all > 0 ? Math.min(1, fx.all) * (Math.sin(t * 30) > 0 ? 1 : .4) : 0, fx.strobe > 0 && Math.sin(t * 22 + k.length) > .5 ? 1 : 0), Math.min(1, dt * 30)); };
    const att = st.attract && wt && st.ball === 1 && st.sc === 0;   /* attract mode: before the first plunge the machine runs its light show */
    T.lampsAt.forEach((q, i) => { if (att) { const ph = (t * 1.4 + (q.y / 1000) * 2 + (q.x / 500) * .5) % 1; set(q.key, Math.max(0, Math.sin(ph * TAU)) ** 3); } });
    T.lanes.forEach(q => set('lane:' + q.id + q.i, q.on ? 1 : st.skillOn && q.id === (TD.skillLanes || 'top') && q.i === st.skill ? bl : 0));
    T.stands.forEach(q => set('stand:' + q.id + q.i, q.lit ? 1 : 0)); T.kicks.forEach(k => set('kick' + k.side, k.lit ? 1 : 0)); set('save', st.saveT > 0 ? (st.saveT < 2 ? bl : 1) : 0);
    T.holes.forEach(h => set('hole:' + h.id, h.lit ? slow : 0)); T.ramps.forEach(R => set('ramp:' + R.id, R.lit ? bl : .15)); T.tele.forEach(tq => set('tele:' + tq.id, tq.lit ? slow : 0)); T.mags.forEach(m => set('mag:' + m.id, m.lit ? slow : 0));
    TD.missions.forEach((m, k) => set('mi' + k, k < st.mi ? 1 : k === st.mi ? bl : 0));
    if (TD.lights) TD.lights(set, { bl, slow, t, att }, E); if (att && st.t % 6 < dt) say(TD.n.toUpperCase(), TD.pal[0]); }

  /* ---------- the apron display: 160×40 amber dots (shared look with Rock Arena) ---------- */
  let dC = null, dM = null, dMk = '', dB = null; const DW = 160, DH = 40, DF = 'Inter, system-ui, sans-serif';
  function fitFont(d, s, w, max, wt) { let z = max; d.font = wt + ' ' + z + 'px ' + DF; while (z > 7 && d.measureText(s).width > w) { z--; d.font = wt + ' ' + z + 'px ' + DF; } return z; }
  function wrap2(s) { if (s.length <= 14) return [s]; const w = s.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best[2]) best = [a, b, m]; } return best ? [best[0], best[1]] : [s]; }
  function dmd(c, R) { const W = DW, H = DH; if (!dC) { dC = document.createElement('canvas'); dC.width = W; dC.height = H; } const d = dC.getContext('2d'); d.fillStyle = '#000'; d.fillRect(0, 0, W, H); d.textBaseline = 'middle'; d.textAlign = 'center'; d.fillStyle = '#fff'; const cur = st.dmd.cur;
    if (cur) { const k = cur.t / cur.d, L = wrap2(cur.s); if (cur.anim === 'BIG') { const r = 30 + k * 120; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + st.t * 1.5; d.fillRect(80 + Math.cos(a) * r, 20 + Math.sin(a) * r * .3, 2, 2); } }
      const sc = cur.anim === 'BIG' ? Math.min(1, .5 + k * 8) : 1, ox = cur.anim === 'SCROLL' && L.length === 1 ? Math.max(0, 160 * (.35 - k)) : 0; d.save(); d.translate(80 + ox, 20); d.scale(sc, sc);
      if (L.length === 1) { fitFont(d, L[0], W - 8, 24, '900'); d.fillText(L[0], 0, 1); } else { const z = Math.min(fitFont(d, L[0], W - 8, 17, '900'), fitFont(d, L[1], W - 8, 17, '900')); d.font = '900 ' + z + 'px ' + DF; d.fillText(L[0], 0, -9); d.fillText(L[1], 0, 10); } d.restore(); }
    else { const s = Math.round(st.dsc).toLocaleString('en-US'), aw = st.award && st.t - st.award.t < 1.4 ? '+' + st.award.n.toLocaleString('en-US') : '';
      if (aw) { const z = fitFont(d, s, 100, 22, '900'); d.textAlign = 'left'; d.fillText(s, 4, 13); d.textAlign = 'right'; d.font = '800 ' + Math.min(13, z) + 'px ' + DF; d.fillText(aw, W - 3, 13); d.textAlign = 'center'; } else { fitFont(d, s, W - 8, 22, '900'); d.fillText(s, 80, 13); }
      if (G.gm === 2 && !waiting()) { d.font = '800 10px ' + DF; d.textAlign = 'left'; d.fillText('JAM', 4, 32); for (let i = 0; i < 12; i++) { d.globalAlpha = i < st.jm ? 1 : .22; d.fillRect(30 + i * 10.4, 28, 8, 8); } d.globalAlpha = 1; d.textAlign = 'center'; }
      else { const line = waiting() ? (G.gm === 2 && STAGE.keys().length ? 'SIDE KEY TO LAUNCH' : 'HOLD, THEN LET GO') : TD.missions[st.mi].n + (TD.status ? ' ' + TD.status(E) : ''), full = (G.gm === 2 ? 'JAM' : 'BALL ' + Math.min(3, st.ball)) + ' · ' + line; fitFont(d, full, W - 6, 11, '800'); d.fillText(full, 80, 32); } }
    const img = d.getImageData(0, 0, W, H), px = img.data, tint = TD.dmd || [1, .64, .12]; for (let i = 0; i < px.length; i += 4) { const v = px[i] > 110 ? 255 : px[i] > 45 ? 150 : 26; px[i] = v * tint[0]; px[i + 1] = v * tint[1]; px[i + 2] = v * tint[2]; px[i + 3] = 255; } d.putImageData(img, 0, 0);
    c.save(); c.fillStyle = '#0a0500'; rr(c, R.x - 3, R.y - 3, R.w + 6, R.h + 6, 6); c.fill(); c.imageSmoothingEnabled = false; c.drawImage(dC, R.x, R.y, R.w, R.h); c.imageSmoothingEnabled = true;
    const mk = Math.round(R.w) + 'x' + Math.round(R.h); if (dMk !== mk) { dMk = mk; const dp = Math.min(2, G.dpr || 1); dM = document.createElement('canvas'); dM.width = Math.round(R.w * dp); dM.height = Math.round(R.h * dp); const q = dM.getContext('2d'), sx = dM.width / W, sy = dM.height / H;
      q.fillStyle = '#0a0500'; q.fillRect(0, 0, dM.width, dM.height); q.globalCompositeOperation = 'destination-out'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { q.beginPath(); q.arc((x + .5) * sx, (y + .5) * sy, Math.min(sx, sy) * .47, 0, TAU); q.fill(); } }
    c.drawImage(dM, R.x, R.y, R.w, R.h); c.restore(); }

  /* ---------- drawing: 3D (PINPRO3D on PIN3D's renderer), a flat table otherwise ---------- */
  function draw(c) { if (!st || !T) return; const Bx = st.box || box(); let v3 = false;
    if (typeof PIN3D !== 'undefined' && PIN3D.ok() && typeof PINPRO3D !== 'undefined') v3 = PIN3D.frame(T, st, Bx, { mu: MU(), pro: true, waiting: waiting(), plunge: st.plunger ? cl((performance.now() - st.plunger.t) / 1000, 0, 1) : 0 });
    if (!v3) flat(c, Bx);
    const k0 = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k0) / 2, oy = Bx.y + (Bx.h - H0 * k0) / 2, toScr = v3 ? (x, y, z) => PIN3D.project(x, y, z) : (x, y) => [ox + x * k0, oy + y * k0];
    st.pops.forEach(q => { const p = toScr(q.x, q.y, q.z || 40); if (p) txt(c, q.s, p[0], p[1] - q.t * 34, { s: 13, w: 900, c: q.col, sh: 1 }); });
    const wt = waiting(); st.pillR = { x: Bx.x + (Bx.w - 124) / 2, y: Bx.y + 6, w: 124, h: 30 };
    if (v3) { const now = performance.now(); if (!dB) { dB = document.createElement('canvas'); dB.width = 640; dB.height = 160; } if (!st.dmdT || now - st.dmdT > 50) { st.dmdT = now; const q = dB.getContext('2d'); q.clearRect(0, 0, 640, 160); dmd(q, { x: 3, y: 3, w: 634, h: 154 }); st.dmdCv = dB; st.dmdVer = (st.dmdVer || 0) + 1; } }
    else dmd(c, { x: Bx.x + (Bx.w - 160) / 2, y: Bx.y + Bx.h - 46, w: 160, h: 40 });
    if (wt) { const P = ballPill(), big2 = BR() > 14; c.save(); c.fillStyle = 'rgba(10,6,14,.78)'; rr(c, P.x, P.y, P.w, P.h, P.h / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = TD.pal[1]; rr(c, P.x + (big2 ? P.w / 2 : 0) + 2, P.y + 2, P.w / 2 - 4, P.h - 4, (P.h - 4) / 2); c.fill(); txt(c, 'Std ball', P.x + P.w / 4, P.y + P.h / 2 + 4, { s: 11, w: 800, c: big2 ? '#fff' : '#1a0b16' }); txt(c, 'Large', P.x + P.w * .75, P.y + P.h / 2 + 4, { s: 11, w: 800, c: big2 ? '#1a0b16' : '#fff' });
      const calm = !!store.get('pin_calm', false), CR = { x: P.x + P.w + 8, y: P.y, w: 56, h: P.h }; c.fillStyle = calm ? TD.pal[1] : 'rgba(10,6,14,.78)'; rr(c, CR.x, CR.y, CR.w, CR.h, CR.h / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke(); txt(c, 'Calm', CR.x + CR.w / 2, CR.y + CR.h / 2 + 4, { s: 11, w: 800, c: calm ? '#1a0b16' : '#fff' }); c.restore();
      if (st.plunger) { const pull = cl((performance.now() - st.plunger.t) / 1000, 0, 1), x = Bx.x + Bx.w - 14, y = Bx.y + Bx.h - 160; c.fillStyle = 'rgba(255,255,255,.15)'; rr(c, x, y, 6, 90, 3); c.fill(); c.fillStyle = pull > .85 ? '#ff5d73' : '#ffe14d'; rr(c, x, y + 90 - 90 * pull, 6, 90 * pull, 3); c.fill(); } }
    const now2 = performance.now(); if (st.fpsT) { const f = 1000 / Math.max(1, now2 - st.fpsT); st.fps = st.fps ? lerp(st.fps, f, .05) : f; } st.fpsT = now2;
    if (st.fps && DEV()) { const f = Math.round(st.fps), q = typeof PIN3D !== 'undefined' && PIN3D.Q ? PIN3D.Q.k : 1; txt(c, f + ' fps' + (v3 && q < .99 ? ' · ' + Math.round(q * 100) + '% res' : ''), Bx.x + 8, Bx.y + Bx.h - 8, { s: 10, w: 700, c: f >= 55 ? 'rgba(125,255,176,.55)' : f >= 40 ? 'rgba(255,225,77,.6)' : 'rgba(255,93,115,.7)', a: 'left' }); }
    banner(c, st.ban); }
  function flat(c, Bx) { const k = Math.min(Bx.w / W0, Bx.h / H0), ox = Bx.x + (Bx.w - W0 * k) / 2, oy = Bx.y + (Bx.h - H0 * k) / 2; c.save(); c.translate(ox, oy); c.scale(k, k);
    const P = pts2 => { c.beginPath(); pts2.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
    if (T.outer) { P(T.outer); c.closePath(); c.fillStyle = TD.flatBg || '#120a1a'; c.fill(); }
    c.lineCap = c.lineJoin = 'round'; T.walls.forEach(w => { c.strokeStyle = w.lv ? TD.pal[1] : '#aeb6c2'; c.lineWidth = w.k === 'outer' ? 8 : 5; P(w.pts); c.stroke(); });
    T.ramps.forEach(R => { c.strokeStyle = R.col + '55'; c.lineWidth = 30; P(R.path); c.stroke(); });
    T.bump.forEach(q => { c.fillStyle = q.fl > .1 ? '#fff' : TD.pal[0]; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); }); T.posts.forEach(p => { c.fillStyle = '#ddd'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); });
    T.rotors.forEach(ro => { for (let kk = 0; kk < ro.n; kk++) { const a = ro.a + kk * TAU / ro.n; c.fillStyle = TD.pal[2]; c.beginPath(); c.arc(ro.x + Math.cos(a) * ro.R, ro.y + Math.sin(a) * ro.R, ro.kind === 'blades' ? 5 : ro.r, 0, TAU); c.fill(); } });
    T.holes.forEach(hq => { c.fillStyle = '#000'; c.beginPath(); c.arc(hq.x, hq.y, hq.r, 0, TAU); c.fill(); });
    st.balls.forEach(b => { c.fillStyle = '#e3e8ee'; c.beginPath(); c.arc(b.x, b.y, T.br, 0, TAU); c.fill(); });
    T.fl.forEach(f => { const [tx, ty] = tip(f); c.strokeStyle = '#e8ecf2'; c.lineWidth = f.mini ? 9 : 15; P([[f.x, f.y], [tx, ty]]); c.stroke(); });
    c.restore(); }

  /* ---------- what a table's rules can use ---------- */
  const E = { get st() { return st; }, get T() { return T; }, pts, say, big, spark, wave, arcFx, flash, fireworks, combo, jackpot, later, snd, fill, drum, setBand, bandUp, missionDone, prog, beginMission, startMB, addBalls, lockBall, releaseLocks, holdBall, toRamp, toZone, toFloor, liveBalls, hapt,
    V, MUS: () => MUS, grv, H0, RM };
  return { def: d => { TABLES[d.id] = d; }, tables: TABLES, start, step, draw, lay, stop, flick, onKey, down: p => press(p, 'm'), up: () => release('m'), down2: (p, id) => press(p, id), up2: (p, id) => release(id), waiting,
    canSwitch: () => !!st && !st.over && st.ball === 1 && st.sc === 0 && waiting(), test: { get st() { return st; }, get T() { return T; }, get TD() { return TD; }, press, release, flip, launch, waiting, beginMission, missionDone, E } };
})();
