/* ======================= 12. Shooting Gallery: four galleries, four kinds of target =======================
   A cork-gun booth played like a light gun: point the phone (or slide a finger: the sight sits above it) and flick to fire,
   or just tap a target. Forty-five seconds and a box of corks. What comes past changes per world:
     Classic Boardwalk  The Moving Gallery: three rows of tin ducks, rabbits and stars ride chains in opposite directions and
                        flip back up after a hit; ring the bell at the top for a bonus.
     Neon Nights        Precision: one small target per lane, each at its own speed, some turning back, some speeding up.
                        Few corks; hits in a row multiply, a miss resets.
     Wild West          Pop-Up: cans, bottles and tin bandits pop up from behind barrels, crates, windows and the fence for a
                        moment only. Leave Granny's cut-out alone.
     Cosmic Carnival    Multi-Directional: drones cross at many depths, sideways, up, down, on the diagonal and in waves;
                        far ones are small and slow, near ones big and quick. Chain hits for a combo.
   ===== */
const gallery = (() => {
  let st = null, S = null;
  const g = { id: 'gallery', n: 'Shooting Gallery', hue: '#ff6b6b', ic: 'ggun', line: 'Tin ducks on chains, neon lanes, pop-up bandits, flying drones.',
    tag: 'Four cork-gun galleries: rows of tin ducks, single neon targets, pop-ups in a western town, drones in space.',
    how: { touch: 'Tap a target, or slide to aim and lift to fire.', motion: 'Point to aim, flick to fire.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  carnWorlds(g, ['Classic Boardwalk: three rows of tin ducks, rabbits and stars on chains. They flip back up after a hit. Ring the bell for a bonus.',
    'Neon Nights: one small target per lane, each at its own speed, some turning back. Few corks: hits in a row multiply, a miss resets.',
    'Wild West: cans, bottles and tin bandits pop up from behind barrels, crates and windows for a moment only. Leave Granny alone.',
    'Cosmic Carnival: drones cross at many depths, every direction. Far ones are small and slow, near ones big and fast. Chain hits.']);
  const WI = () => g.world(), DI = () => G.diff;
  const GD = () => [{ sp: .7, sway: 0, ammo: 1.3, up: 1.5 }, { sp: 1, sway: .5, ammo: 1, up: 1 }, { sp: 1.3, sway: 1, ammo: .85, up: .72 }][DI()];
  const AMMO = [30, 14, 26, 32];
  function rawAim() { if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .5, G.H * .48 - MO.py * G.H * .3]; return st.aim; }
  function sight() { const h = aimHeld(st); if (h) return h; const a = rawAim(); if (!a) { st.sm = null; return null; } if (!st.sm || G.mode !== 'motion') st.sm = a.slice(); const k = GD().sway, w = [(Math.sin(G.t * 1.9) * 7 + Math.sin(G.t * 3.3) * 4) * k, (Math.sin(G.t * 1.4 + 1) * 6 + Math.sin(G.t * 2.9) * 3) * k]; return [st.sm[0] + w[0], st.sm[1] + w[1]]; }
  const Y = f => G.H * f, X = f => G.W * f;

  /* ======== Classic Boardwalk ======== */
  const ROWS = () => [Y(.29), Y(.43), Y(.57), Y(.71)];
  const BOARD = {
    start() { st.t0 = []; const R = ROWS(); [['star', 7, 46], ['rabbit', 5, 54], ['duck', 5, 58], ['duck', 6, 44]].forEach(([k, n, w], r) => { for (let i = 0; i < n; i++) st.t0.push({ kind: k, row: r, x: i * (G.W + 100) / n, w: w * (G.W / 390), hit: 0, pts: [30, 20, 10, 15][r] }); }); st.bell = { hit: 0, sw: 0 }; },
    v: r => [120, -85, 65, -100][r] * GD().sp,
    step(dt) { const R = ROWS(), span = G.W + 100; st.t0.forEach(t => { t.x += BOARD.v(t.row) * dt; if (t.x > G.W + 50) t.x -= span; if (t.x < -50) t.x += span; if (t.hit) { t.hit += dt; if (t.hit > 2.2) t.hit = 0; } t.y = R[t.row]; }); st.bell.sw *= Math.exp(-dt * 2); st.bell.hit = Math.max(0, st.bell.hit - dt); },
    targets: () => st.t0.filter(t => !t.hit).map(t => ({ o: t, x: t.x, y: t.y - t.w * .45, r: t.w * .42 })).concat(st.bell.hit ? [] : [{ o: st.bell, x: X(.5), y: Y(.235), r: 14 * G.W / 390, bell: 1 }]),
    hit(o, x, y) { if (o === st.bell) { o.hit = 4; o.sw = 1; SFX.ding(1); SFX.chime(); st.ban = mkBanner('DING! +100', '#ffd166', { z: 30, d: 1.2, y: Y(.3) }); CARN.cheer(0, x, y, true); return 100; } o.hit = .001; SFX.ding(.6 + o.row * .1); CARN.fx.burst(x, y, { n: 8, cols: ['#fff', '#ffd166'], v0: 60, v1: 180, g: 400 }); return o.pts; },
    back(c, th) { const R = ROWS(); let gr = c.createLinearGradient(0, Y(.17), 0, Y(.77)); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#0d1b2a'); c.fillStyle = gr; c.fillRect(X(.06), Y(.17), X(.88), Y(.6));
      CARN.stars(c, X(.07), Y(.205), X(.86), Y(.08), 40, 9); for (let i = 0; i < 6; i++) { const x = X(.12 + i * .16); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(x, Y(.3), 30, 0, TAU); c.fill(); }
      R.forEach((y, r) => { gr = c.createLinearGradient(0, y + 2, 0, y + 20); gr.addColorStop(0, '#6a7f9e'); gr.addColorStop(1, '#2a3a54'); c.fillStyle = gr; c.fillRect(X(.06), y + 2, X(.88), 16); c.fillStyle = 'rgba(0,0,0,.4)'; for (let x = X(.07); x < X(.94); x += 14) { c.beginPath(); c.arc(x, y + 10, 2.6, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(X(.06), y + 2, X(.88), 1.5); });
      c.fillStyle = '#5a3420'; c.fillRect(X(.48), Y(.2), X(.04), Y(.03)); const cf = Y(.78); gr = c.createLinearGradient(0, cf, 0, cf + 30); gr.addColorStop(0, '#a8703c'); gr.addColorStop(1, '#5a3418'); c.fillStyle = gr; c.fillRect(0, cf, G.W, 26); c.fillStyle = th.trim; c.fillRect(0, cf, G.W, 3);
      gr = c.createLinearGradient(0, cf + 26, 0, G.H); gr.addColorStop(0, '#7a1420'); gr.addColorStop(1, '#3a0810'); c.fillStyle = gr; c.fillRect(0, cf + 26, G.W, G.H); },
    draw(c) { st.t0.forEach(t => { if (t.hit > 1.1) return; const k = t.hit ? Math.max(.05, Math.cos(Math.min(1, t.hit * 3) * Math.PI / 2)) : 1; c.save(); c.translate(t.x, t.y + 2); c.scale(t.row === 1 ? -1 : 1, k); tin(c, t.kind, t.w); c.restore(); });
      const bx = X(.5), by = Y(.235), r = 14 * G.W / 390; c.save(); c.translate(bx, by - r); c.rotate(Math.sin(G.t * 18) * st.bell.sw * .4); const gr = c.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#8a6a1a'); gr.addColorStop(.4, '#ffe08a'); gr.addColorStop(1, '#7a5a10'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(-r * .5, 0); c.quadraticCurveTo(-r * .6, r * 1.2, -r * 1.1, r * 1.8); c.lineTo(r * 1.1, r * 1.8); c.quadraticCurveTo(r * .6, r * 1.2, r * .5, 0); c.closePath(); c.fill(); c.restore(); if (!st.bell.hit) CARN.lamp(c, bx, by + r * .4, '#ffd98a', r * 2.5, .3 + .2 * Math.sin(G.t * 5)); },
  };
  /* painted tin targets */
  function tin(c, kind, w) { const body = kind === 'duck' ? '#f2c14e' : kind === 'rabbit' ? '#e8e2d4' : '#ff6b6b', dark = CARN.shade(body, -.45);
    c.fillStyle = '#3a3a40'; c.fillRect(-3, -2, 6, 6);
    if (kind === 'duck') { c.fillStyle = body; c.beginPath(); c.ellipse(0, -w * .24, w * .5, w * .26, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .3, -w * .58, w * .19, 0, TAU); c.fill(); c.fillStyle = '#ff8c1a'; c.beginPath(); c.moveTo(w * .46, -w * .6); c.lineTo(w * .68, -w * .54); c.lineTo(w * .46, -w * .5); c.fill();
      c.fillStyle = dark; c.beginPath(); c.ellipse(-w * .08, -w * .24, w * .26, w * .12, -.2, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .34, -w * .62, w * .035, 0, TAU); c.fill(); }
    else if (kind === 'rabbit') { c.fillStyle = body; c.beginPath(); c.ellipse(0, -w * .25, w * .34, w * .27, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .24, -w * .55, w * .17, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w * .2, -w * .9, w * .06, w * .2, -.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w * .32, -w * .88, w * .06, w * .2, .2, 0, TAU); c.fill();
      c.fillStyle = '#f4a6b8'; c.beginPath(); c.ellipse(w * .2, -w * .9, w * .025, w * .13, -.2, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-w * .34, -w * .22, w * .1, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .3, -w * .58, w * .03, 0, TAU); c.fill(); }
    else { c.fillStyle = body; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr2 = i % 2 ? w * .2 : w * .45; c.lineTo(Math.cos(a) * rr2, -w * .45 + Math.sin(a) * rr2); } c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -w * .45, w * .1, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w * .25, -w * .44, w * .25, 2); }

  /* ======== Neon Nights: Precision ======== */
  const NEON = {
    start() { st.lanes = [.21, .32, .43, .54, .65].map((f, i) => NEON.fresh({ y: Y(f), i })); st.mult = 1; },
    fresh(l) { const sp = GD().sp, gold = Math.random() < .14; return Object.assign(l, { x: rnd(X(.18), X(.82)), v: (Math.random() < .5 ? -1 : 1) * rnd(80, 150) * sp * (1 + l.i * .1), acc: Math.random() < .35 ? rnd(30, 70) * sp : 0, flip: Math.random() < .6, r: (24 - l.i * 1.6) * G.W / 390, hit: 0,
      col: gold ? '#ffd166' : ['#7dff6a', '#3ef3ff', '#8c6bff', '#ff3df0', '#ff9a3c'][l.i], gold, pts: (20 + l.i * 10) * (gold ? 3 : 1), spin: l.i % 2 === 1 || Math.random() < .3, ang: rnd(0, TAU), flash: l.flash || 0 }); },
    step(dt) { st.lanes.forEach(l => { l.flash = Math.max(0, l.flash - dt * 2); if (l.hit) { l.hit += dt; if (l.hit > .8) NEON.fresh(l); return; } if (l.spin) l.ang += dt * 2.2 * GD().sp;
      l.v += Math.sign(l.v) * l.acc * dt; if (Math.abs(l.v) > 400) l.acc = -Math.abs(l.acc); if (Math.abs(l.v) < 60) l.acc = Math.abs(l.acc); l.x += l.v * dt;
      if (l.flip) { if (l.x > X(.8)) { l.x = X(.8); l.v = -Math.abs(l.v); } if (l.x < X(.12)) { l.x = X(.12); l.v = Math.abs(l.v); } } else { if (l.x > X(.82)) l.x = X(.1); if (l.x < X(.1)) l.x = X(.82); } }); },
    face: l => l.spin ? Math.cos(l.ang) : 1,
    targets: () => st.lanes.filter(l => !l.hit && Math.abs(NEON.face(l)) > .3).map(l => ({ o: l, x: l.x, y: l.y, r: l.r * (.55 + .45 * Math.abs(NEON.face(l))) })),
    hit(o, x, y) { o.hit = .001; o.flash = 1; const pts = o.pts * st.mult; st.mult = Math.min(8, st.mult + 1); SFX.ding(.5 + o.i * .1); CARN.cheer(1, x, y, st.mult > 4 || o.gold);
      CARN.fx.burst(x, y, { n: 10, kind: 'shred', cols: ['#d8dee8', '#8a94a6', o.col], v0: 120, v1: 320, g: 600, s0: 2, s1: 4.5 }); if (o.gold) st.ban = mkBanner('JACKPOT!', '#ffd166', { z: 30, d: 1, y: Y(.16) }); return pts; },
    miss() { if (st.mult > 1) CARN.fx.text(G.W / 2, Y(.74), 'Streak lost', '#ff9adf', 16); st.mult = 1; },
    back(c, th) { const W = G.W; let gr = c.createLinearGradient(0, Y(.13), 0, Y(.76)); gr.addColorStop(0, '#0c0820'); gr.addColorStop(1, '#141030'); c.fillStyle = gr; c.fillRect(0, Y(.13), W, Y(.63));   /* the range: a deep cabinet */
      for (let i = 0; i < 26; i++) { const x = i * W / 25; c.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.2)'; c.fillRect(x, Y(.13), W / 25, Y(.63)); }   /* acoustic wall panels */
      [.21, .32, .43, .54, .65].forEach((f, i) => { const y = Y(f) + (24 - i * 1.6) * W / 390 + 16;   /* the steel track */
        gr = c.createLinearGradient(0, y - 4, 0, y + 10); gr.addColorStop(0, '#c8d0dc'); gr.addColorStop(.4, '#5a6274'); gr.addColorStop(1, '#1a1e28'); c.fillStyle = gr; c.fillRect(X(.05), y - 3, X(.82), 12);
        c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(X(.05), y + 9, X(.82), 4); for (let x = X(.06); x < X(.86); x += 22) { c.fillStyle = '#2a2e3a'; c.beginPath(); c.arc(x, y + 3, 2, 0, TAU); c.fill(); }
        const px = X(.91), col = ['#7dff6a', '#3ef3ff', '#8c6bff', '#ff3df0', '#ff9a3c'][i]; c.fillStyle = '#1a1a28'; rr(c, px - 12, y - 30, 24, 34, 4); c.fill(); c.strokeStyle = '#4a5064'; c.lineWidth = 1.5; rr(c, px - 12, y - 30, 24, 34, 4); c.stroke();   /* lane score panel */
        txt(c, String(20 + i * 10), px, y - 13, { s: 10, w: 900, c: col }); });
      gr = c.createLinearGradient(0, Y(.76), 0, G.H); gr.addColorStop(0, '#1c1830'); gr.addColorStop(1, '#07060e'); c.fillStyle = gr; c.fillRect(0, Y(.76), W, G.H);   /* the console */
      c.fillStyle = '#2a2640'; c.fillRect(0, Y(.76), W, 10); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, Y(.76), W, 1.5);
      [[.16, '#ff3df0'], [.27, '#3ef3ff'], [.73, '#ffe14d'], [.84, '#7dff6a']].forEach(([u, col]) => { const x = X(u), y = Y(.86); CARN.ball(c, x, y + 3, 15, '#0a0a12'); CARN.ball(c, x, y, 13, col, { hi: '#fff' }); });   /* arcade buttons */
      c.fillStyle = '#0a0a12'; rr(c, X(.06), Y(.93), 34, 16, 3); c.fill(); c.fillStyle = '#ff3df0'; c.fillRect(X(.06) + 14, Y(.93) + 3, 6, 10); },   /* coin slot */
    draw(c) { const t = G.t; st.lanes.forEach(l => { const ty = l.y + l.r + 16, dir = Math.sign(l.v) || 1;
      for (let x = X(.06), k = 0; x < X(.86); x += 14, k++) { const on = ((k - t * 10 * dir) % 6 + 6) % 6 < 1.2; c.fillStyle = on ? l.col : CARN.hexA(l.col, .18); c.fillRect(x, ty - 6, 6, 2); }   /* the lit track chases the carriage's way */
      const fl = l.flash; if (fl) CARN.lamp(c, X(.91), ty - 13, l.col, 40, fl);
      const k = l.hit ? Math.max(0, 1 - l.hit * 2.5) : 1, f = NEON.face(l), x = l.x, y = l.y, r = l.r;
      c.fillStyle = '#3a4050'; rr(c, x - 17, ty - 14, 34, 12, 3); c.fill(); c.fillStyle = '#8a94a6'; c.fillRect(x - 17, ty - 14, 34, 2); [-10, 10].forEach(dx => CARN.ball(c, x + dx, ty - 1, 4, '#5a6070'));   /* the carriage */
      c.strokeStyle = '#9aa4b6'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, ty - 14); c.lineTo(x, y + r * k * .6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.stroke();   /* the arm */
      if (k <= 0) return; c.save(); c.translate(x, y + r * (1 - k)); c.scale(Math.max(.06, Math.abs(f)), k); CARN.lamp(c, 0, 0, l.col, r * 2.2, .45);
      let gr = c.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#f2f5fa'); gr.addColorStop(.5, '#7a8496'); gr.addColorStop(1, '#2a2e38'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();   /* steel rim */
      const face = f >= 0; [[.86, face ? '#f6f3ea' : '#3a3f4c'], [.68, face ? l.col : '#2a2e38'], [.48, face ? '#14121e' : '#3a3f4c'], [.28, face ? l.col : '#2a2e38'], [.12, face ? '#fff' : '#555']].forEach(([u, col]) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * u, 0, TAU); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * .35, -r * .4, r * .32, r * .14, -.6, 0, TAU); c.fill(); c.fillStyle = '#5a6070'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * .93, Math.sin(a) * r * .93, 1.4, 0, TAU); c.fill(); }
      if (l.gold) { c.strokeStyle = `rgba(255,225,120,${.6 + .4 * Math.sin(t * 10)})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r * 1.12, 0, TAU); c.stroke(); } c.restore(); }); },
  };

  /* ======== Wild West: Pop-Up ======== */
  const WEST = {
    covers() { return [{ k: 'win', x: X(.28), y: Y(.33), w: X(.16) }, { k: 'win', x: X(.72), y: Y(.33), w: X(.16) }, { k: 'fence', x: X(.5), y: Y(.43), w: X(.5) }, { k: 'barrel', x: X(.2), y: Y(.62), w: X(.15) }, { k: 'crate', x: X(.5), y: Y(.64), w: X(.17) }, { k: 'barrel', x: X(.8), y: Y(.62), w: X(.15) }, { k: 'fence', x: X(.5), y: Y(.77), w: X(.8) }]; },
    start() { st.cov = WEST.covers(); st.pops = []; st.next = .6; },
    step(dt) { st.next -= dt; const busy = st.pops.length; if (st.next <= 0 && busy < 3) { st.next = rnd(.5, 1.1) / GD().sp; const free = st.cov.filter(cv => !st.pops.some(p => p.cv === cv)); if (free.length) { const cv = free[(Math.random() * free.length) | 0], roll = Math.random();
        const kind = roll < .14 ? 'granny' : cv.k === 'fence' ? (Math.random() < .5 ? 'can' : 'bottle') : roll < .6 ? 'bandit' : cv.k === 'win' ? 'bottle' : 'can';
        st.pops.push({ cv, kind, t: 0, life: (kind === 'bandit' ? 1.5 : kind === 'granny' ? 1.8 : 1.8) * GD().up, x: cv.k === 'fence' ? cv.x + rnd(-cv.w * .35, cv.w * .35) : cv.x, hit: 0, pts: kind === 'bandit' ? 30 : kind === 'bottle' ? 20 : kind === 'can' ? 15 : -40 }); SFX.tick(.5); } }
      st.pops = st.pops.filter(p => { p.t += dt; if (p.hit) { p.hit += dt; return p.hit < .6; } return p.t < p.life + .25; }); },
    up: p => { const a = Math.min(1, p.t / .16), b = Math.min(1, Math.max(0, (p.life + .25 - p.t) / .2)); return p.hit ? 1 : Math.min(a, b); },
    size: p => (p.kind === 'bandit' || p.kind === 'granny' ? 52 : p.kind === 'bottle' ? 30 : 26) * G.W / 390,
    targets: () => st.pops.filter(p => !p.hit && WEST.up(p) > .6).map(p => { const s = WEST.size(p); return { o: p, x: p.x, y: WEST.base(p.cv) - s * .5, r: s * .45 }; }),
    hit(o, x, y) { o.hit = .001; if (o.kind === 'granny') { SFX.groan(); st.ban = mkBanner('Not Granny!', '#ff9a9a', { z: 30, d: 1.1, y: Y(.3) }); buzz(60); return o.pts; } SFX.ding(o.kind === 'bandit' ? .9 : .6); if (o.kind !== 'bandit') SFX.crack(.4); CARN.cheer(2, x, y, o.kind === 'bandit'); return o.pts; },
    back(c, th) { const fy = Y(.43); let gr = c.createLinearGradient(0, Y(.2), 0, fy); gr.addColorStop(0, '#9a7448'); gr.addColorStop(1, '#6a4a2a'); c.fillStyle = gr; c.fillRect(X(.08), Y(.19), X(.84), fy - Y(.19));   /* the saloon front */
      for (let x = X(.08); x < X(.92); x += 13) { c.fillStyle = 'rgba(40,20,8,.35)'; c.fillRect(x, Y(.19), 1.5, fy - Y(.19)); } CARN.grain(c, X(.08), Y(.19), X(.84), fy - Y(.19), '#2a1408', 1);
      c.fillStyle = '#4a2e18'; c.fillRect(X(.06), Y(.185), X(.88), 8); [.28, .72].forEach(u => { const x = X(u), y = Y(.33), w = X(.16); c.fillStyle = '#1a0c04'; c.fillRect(x - w / 2, y - w * .9, w, w * .9); c.strokeStyle = '#3a2210'; c.lineWidth = 5; c.strokeRect(x - w / 2, y - w * .9, w, w * .9); c.fillStyle = 'rgba(255,190,90,.12)'; c.fillRect(x - w / 2, y - w * .9, w, w * .9); });
      c.fillStyle = '#2a1408'; c.fillRect(X(.43), Y(.25), X(.14), fy - Y(.25)); c.fillStyle = '#c9a24a'; txt(c, 'SALOON', X(.5), Y(.215), { s: 13 * G.W / 390, w: 900, c: '#2a1408' });
      gr = c.createLinearGradient(0, fy, 0, G.H); gr.addColorStop(0, '#b07a48'); gr.addColorStop(1, '#6a4426'); c.fillStyle = gr; c.fillRect(0, fy, G.W, G.H - fy); for (let i = 0; i < 500; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(60,30,10,.2)' : 'rgba(255,220,170,.12)'; c.fillRect(rnd(0, G.W), rnd(fy, G.H), 2, 1); } },
    fg(c) { const fy = Y(.43); /* the cover in front of the pop-ups: fence, barrels, crate, window sills */
      st.cov.filter(cv => cv.k === 'fence').forEach(cv => { const x0 = cv.x - cv.w / 2, x1 = cv.x + cv.w / 2, y = cv.y; c.fillStyle = '#7a5634'; c.fillRect(x0, y - 30, cv.w, 9); c.fillRect(x0, y - 12, cv.w, 9); c.fillStyle = 'rgba(255,220,170,.2)'; c.fillRect(x0, y - 30, cv.w, 2); for (let x = x0 + 4; x < x1; x += X(.08)) { c.fillStyle = '#6a4a2a'; c.fillRect(x, y - 36, 7, 40); c.fillStyle = '#8a6440'; c.fillRect(x, y - 36, 2, 40); } });
      st.cov.forEach(cv => { if (cv.k === 'barrel') CARN.barrel(c, cv.x, cv.y + cv.w * .3, cv.w * .5); else if (cv.k === 'crate') { const w = cv.w; c.fillStyle = '#9a6c40'; c.fillRect(cv.x - w / 2, cv.y - w * .55, w, w * .85); c.strokeStyle = '#5a3c20'; c.lineWidth = 3; c.strokeRect(cv.x - w / 2, cv.y - w * .55, w, w * .85); c.beginPath(); c.moveTo(cv.x - w / 2, cv.y - w * .55); c.lineTo(cv.x + w / 2, cv.y + w * .3); c.stroke(); }
        else if (cv.k === 'win') { c.fillStyle = '#5a3c20'; c.fillRect(cv.x - cv.w * .6, cv.y - 4, cv.w * 1.2, 10); } }); },
    base: cv => cv.k === 'fence' && cv.y > G.H * .7 ? cv.y - 30 : cv.k === 'win' ? cv.y - 2 : cv.k === 'fence' ? cv.y - 30 : cv.k === 'barrel' ? cv.y - cv.w : cv.y - cv.w * .55,
    draw(c) { st.pops.forEach(p => { const s = WEST.size(p), u = WEST.up(p), b = WEST.base(p.cv); c.save(); c.beginPath(); c.rect(0, 0, G.W, b); c.clip(); c.translate(p.x, b + s * (1 - u) * 1.15); if (p.hit) { c.rotate(p.hit * 3); c.globalAlpha = 1 - p.hit / .6; } cut(c, p.kind, s); c.restore(); }); },
  };
  function cut(c, kind, s) { if (kind === 'can') { const w = s * .5, h = s * .7; const gr = c.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#5a5e66'); gr.addColorStop(.35, '#f2f4f6'); gr.addColorStop(1, '#3a3e44'); c.fillStyle = gr; c.fillRect(-w / 2, -h, w, h); c.fillStyle = '#c8283c'; c.fillRect(-w / 2, -h * .7, w, h * .4); return; }
    if (kind === 'bottle') { const w = s * .34, h = s; c.fillStyle = '#5a8a3a'; c.globalAlpha *= .9; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h * .55); c.quadraticCurveTo(-w / 2, -h * .7, -w * .18, -h * .75); c.lineTo(-w * .18, -h); c.lineTo(w * .18, -h); c.lineTo(w * .18, -h * .75); c.quadraticCurveTo(w / 2, -h * .7, w / 2, -h * .55); c.lineTo(w / 2, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-w * .3, -h * .5, w * .12, h * .4); return; }
    const gr = c.createLinearGradient(-s / 2, 0, s / 2, 0); gr.addColorStop(0, '#2a2e34'); gr.addColorStop(.4, '#6a7078'); gr.addColorStop(1, '#22262c'); c.fillStyle = gr;   /* a tin cut-out on a stand */
    if (kind === 'bandit') { c.beginPath(); c.ellipse(0, -s * .3, s * .3, s * .3, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -s * .72, s * .17, 0, TAU); c.fill(); c.fillRect(-s * .36, -s * .92, s * .72, s * .06); c.fillRect(-s * .17, -s * 1.08, s * .34, s * .18);
      c.fillStyle = '#c8283c'; c.fillRect(-s * .17, -s * .7, s * .34, s * .1); c.fillStyle = '#fff'; c.beginPath(); c.arc(-s * .06, -s * .76, s * .025, 0, TAU); c.arc(s * .06, -s * .76, s * .025, 0, TAU); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); c.arc(0, -s * .3, s * .14, 0, TAU); c.stroke(); }
    else { c.fillStyle = '#d8b0c8'; c.beginPath(); c.ellipse(0, -s * .3, s * .3, s * .3, 0, 0, TAU); c.fill(); c.fillStyle = '#f4d8c0'; c.beginPath(); c.arc(0, -s * .72, s * .17, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -s * .86, s * .24, s * .1, 0, 0, TAU); c.fill();
      c.strokeStyle = '#333'; c.lineWidth = 1.5; c.beginPath(); c.arc(-s * .07, -s * .72, s * .045, 0, TAU); c.moveTo(s * .115, -s * .72); c.arc(s * .07, -s * .72, s * .045, 0, TAU); c.stroke(); c.fillStyle = '#c8283c'; c.beginPath(); c.arc(0, -s * .64, s * .03, 0, Math.PI); c.fill(); } }

  /* ======== Cosmic Carnival: Multi-Directional ======== */
  const COSMIC = {
    start() { st.dr = []; st.next = .2; st.combo = 0; st.comboT = 0; st.cruT = 6; },
    spawn() { const z = rnd(0, 1), sp = GD().sp * (.55 + z * .8) * (1 + (45 - st.left) / 100), kind = ['quad', 'quad', 'fighter', 'fighter', 'orb'][(Math.random() * 5) | 0], s = (kind === 'orb' ? 26 : kind === 'quad' ? 30 : 34) * (.75 + z * .6) * G.W / 390, dir = Math.random() < .5 ? -1 : 1;
      const pat = kind === 'orb' ? 'zig' : kind === 'quad' ? (Math.random() < .5 ? 'hover' : 'sine') : (Math.random() < .5 ? 'd' : 'h'); let x = dir > 0 ? -40 : G.W + 40, y = rnd(Y(.18), Y(.66)), vx = dir * 150 * sp, vy = 0;
      if (pat === 'd') { y = Y(.16) + rnd(0, Y(.12)); vy = 85 * sp; } if (pat === 'hover') { vx *= .7; }
      st.dr.push({ kind, pat, x, y, y0: y, vx, vy, z, s, t: 0, hit: 0, hp: 1, col: ['#7dffea', '#b48cff', '#ff7ad9', '#ffe14d'][(Math.random() * 4) | 0], pts: Math.round(45 - z * 25) }); },
    step(dt) { st.next -= dt; if (st.next <= 0 && st.dr.filter(d => d.kind !== 'cruiser').length < 8) { COSMIC.spawn(); st.next = rnd(.3, .7) / GD().sp; } st.comboT = Math.max(0, st.comboT - dt); if (!st.comboT) st.combo = 0;
      st.cruT -= dt; if (st.cruT <= 0 && !st.dr.some(d => d.kind === 'cruiser')) { st.cruT = rnd(14, 20); const dir = Math.random() < .5 ? -1 : 1; st.dr.push({ kind: 'cruiser', pat: 'h', x: dir > 0 ? -140 : G.W + 140, y: Y(.24), y0: Y(.24), vx: dir * 38, vy: 0, z: -.2, s: 130 * G.W / 390, t: 0, hit: 0, hp: 3, col: '#ffd166', pts: 150 }); }
      st.dr = st.dr.filter(d => { d.t += dt; d.fl = Math.max(0, (d.fl || 0) - dt * 4); if (d.hit) { d.hit += dt; return d.hit < .45; } d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.pat === 'sine') d.y = d.y0 + Math.sin(d.t * 2.6) * 34 * (.5 + d.z); if (d.pat === 'zig') d.y = d.y0 + (Math.abs(((d.t * 1.4) % 2) - 1) - .5) * 90; if (d.pat === 'hover') { d.y = d.y0 + Math.sin(d.t * 3) * 8; if (Math.sin(d.t * .9) > .6) d.x -= d.vx * dt * .9; }
        return d.x > -170 && d.x < G.W + 170 && d.y > Y(.1) && d.y < Y(.75); }); },
    targets: () => st.dr.filter(d => !d.hit).sort((a, b) => b.z - a.z).map(d => ({ o: d, x: d.x, y: d.y, r: d.kind === 'cruiser' ? d.s * .32 : d.s * .55 })),
    hit(o, x, y) { const big = o.kind === 'cruiser'; if (big && --o.hp > 0) { o.fl = 1; SFX.clack(.7); CARN.fx.burst(x, y, { n: 10, cols: ['#ffe14d', '#fff'], v0: 80, v1: 220, g: 0 }); CARN.fx.text(x, y - 40, 'Shields ' + o.hp, '#ffd166', 16); return 10; }
      o.hit = .001; st.combo++; st.comboT = 1.6; const pts = o.pts * Math.min(5, st.combo); SFX.ding(.5 + o.z * .4); if (big) { SFX.cheer(1); st.ban = mkBanner('CRUISER DOWN!', '#ffd166', { z: 30, d: 1.3, y: Y(.16) }); }
      CARN.fx.burst(x, y, { n: big ? 40 : 18, kind: 'shred', cols: ['#d8e0f0', '#7a86a8', o.col], v0: 100, v1: big ? 420 : 300, g: 120, s0: 2, s1: big ? 7 : 4.5 }); CARN.fx.burst(x, y, { n: big ? 30 : 14, kind: 'glow', cols: ['#fff2c0', '#ff9a4a', o.col], v0: 40, v1: 200, g: 0, s0: 2, s1: 5 });
      CARN.fx.ring(x, y, o.col, big ? 160 : 70, .5, 3); CARN.fx.ring(x, y, '#fff', big ? 90 : 40, .3, 2); if (st.combo > 2 && !big) st.ban = mkBanner('CHAIN ×' + Math.min(5, st.combo), '#7dffea', { z: 26, d: .8, y: Y(.16) }); return pts; },
    miss() { st.combo = 0; },
    back(c, th) { const W = G.W, dy = Y(.76); for (let i = 0; i < 6; i++) CARN.lamp(c, rnd(0, W), rnd(Y(.15), Y(.6)), ['#b48cff', '#ff7ad9', '#3ef3ff'][i % 3], rnd(60, 130), .16);
      const px = W * .18, py = Y(.66), pr = W * .55; let gr = c.createRadialGradient(px - pr * .3, py - pr * .5, pr * .1, px, py, pr); gr.addColorStop(0, '#d98a5a'); gr.addColorStop(.5, '#8a3e3a'); gr.addColorStop(1, '#2a0e1c'); c.fillStyle = gr; c.beginPath(); c.arc(px, py + pr * .55, pr, 0, TAU); c.fill();   /* a planet rising */
      c.strokeStyle = 'rgba(255,190,140,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(px, py + pr * .55, pr + 2, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      for (let i = 0; i < 7; i++) { const x = rnd(0, W), y = rnd(Y(.5), Y(.72)), r = rnd(5, 14); CARN.ball(c, x, y, r, '#4a4258', { hi: '#9a8cb0' }); }   /* drifting rocks */
      gr = c.createLinearGradient(0, dy, 0, G.H); gr.addColorStop(0, '#3a4468'); gr.addColorStop(.2, '#1c2238'); gr.addColorStop(1, '#090b14'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, dy + 20); c.lineTo(W * .2, dy); c.lineTo(W * .8, dy); c.lineTo(W, dy + 20); c.lineTo(W, G.H); c.lineTo(0, G.H); c.fill();   /* the station deck */
      c.strokeStyle = '#7dffea'; c.lineWidth = 2; c.shadowColor = '#7dffea'; c.shadowBlur = 10; c.beginPath(); c.moveTo(0, dy + 20); c.lineTo(W * .2, dy); c.lineTo(W * .8, dy); c.lineTo(W, dy + 20); c.stroke(); c.shadowBlur = 0;
      for (let k = 1; k < 6; k++) { const y = dy + (G.H - dy) * k / 6; c.strokeStyle = 'rgba(125,255,234,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(W / 2 + k * W * .08, dy); c.lineTo(W / 2 + k * W * .3, G.H); c.stroke(); }
      [[.12, '#ff7ad9'], [.88, '#7dffea']].forEach(([u, col]) => { c.fillStyle = 'rgba(10,14,30,.85)'; rr(c, X(u) - 26, Y(.83), 52, 30, 5); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; rr(c, X(u) - 26, Y(.83), 52, 30, 5); c.stroke(); for (let i = 0; i < 5; i++) { c.fillStyle = CARN.hexA(col, .3 + i * .12); c.fillRect(X(u) - 20 + i * 9, Y(.83) + 22 - i * 3.5, 6, 3 + i * 3.5); } }); },   /* holo consoles */
    art(c, d) { const s = d.s, t = G.t;
      if (d.kind === 'cruiser') { c.save(); c.scale(Math.sign(d.vx) || 1, 1); let gr = c.createLinearGradient(0, -s * .2, 0, s * .2); gr.addColorStop(0, '#e8ecf6'); gr.addColorStop(.5, '#7a849e'); gr.addColorStop(1, '#2a3048'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(s * .55, 0); c.lineTo(s * .3, -s * .1); c.lineTo(-s * .4, -s * .13); c.lineTo(-s * .5, -s * .06); c.lineTo(-s * .5, s * .08); c.lineTo(-s * .35, s * .14); c.lineTo(s * .3, s * .1); c.closePath(); c.fill();
        c.fillStyle = '#5a6480'; c.fillRect(-s * .2, -s * .22, s * .25, s * .1); c.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 6; i++) c.fillRect(-s * .35 + i * s * .1, -s * .03, s * .06, s * .015);
        for (let i = 0; i < 10; i++) { c.fillStyle = (i + Math.floor(t * 3)) % 4 ? '#ffe9a8' : '#7dffea'; c.fillRect(-s * .32 + i * s * .06, s * .04, s * .025, s * .02); }
        CARN.lamp(c, -s * .52, 0, '#7dffea', s * .18 * (1 + .2 * Math.sin(t * 20)), .9); if (d.fl) CARN.lamp(c, 0, 0, '#ffe14d', s * .7, d.fl * .6); c.restore(); return; }
      if (d.kind === 'quad') { const arm = s * .5; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([u, v]) => { const ax = u * arm * .8, ay = v * arm * .35; c.strokeStyle = '#4a5068'; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, 0); c.lineTo(ax, ay); c.stroke();
          c.fillStyle = 'rgba(200,220,255,.22)'; c.beginPath(); c.ellipse(ax, ay - s * .05, s * .28, s * .07, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(230,240,255,.6)'; c.lineWidth = 1; c.beginPath(); const a = t * 40 + u * v; c.moveTo(ax - Math.cos(a) * s * .26, ay - s * .05 - Math.sin(a) * s * .05); c.lineTo(ax + Math.cos(a) * s * .26, ay - s * .05 + Math.sin(a) * s * .05); c.stroke(); });
        let gr = c.createRadialGradient(-s * .1, -s * .12, 1, 0, 0, s * .32); gr.addColorStop(0, '#f2f5ff'); gr.addColorStop(.6, '#8a96b4'); gr.addColorStop(1, '#2a3048'); c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, s * .32, s * .2, 0, 0, TAU); c.fill();
        c.fillStyle = '#0a0e1a'; c.beginPath(); c.arc(0, s * .05, s * .09, 0, TAU); c.fill(); CARN.lamp(c, 0, s * .05, d.col, s * .2, .9); CARN.lamp(c, -s * .4, -s * .1, (t * 2 | 0) % 2 ? '#ff4a4a' : '#300', s * .1, .9); CARN.lamp(c, s * .4, -s * .1, (t * 2 | 0) % 2 ? '#300' : '#4aff6a', s * .1, .9); CARN.lamp(c, 0, s * .3, d.col, s * .35, .3); return; }
      if (d.kind === 'fighter') { c.save(); c.rotate(Math.atan2(d.vy, d.vx)); let gr = c.createLinearGradient(0, -s * .25, 0, s * .25); gr.addColorStop(0, '#e0e6f4'); gr.addColorStop(.5, '#6a7490'); gr.addColorStop(1, '#22283c'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(s * .55, 0); c.lineTo(-s * .1, -s * .14); c.lineTo(-s * .35, -s * .42); c.lineTo(-s * .45, -s * .38); c.lineTo(-s * .38, -s * .1); c.lineTo(-s * .45, 0); c.lineTo(-s * .38, s * .1); c.lineTo(-s * .45, s * .38); c.lineTo(-s * .35, s * .42); c.lineTo(-s * .1, s * .14); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(20,24,40,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-s * .3, 0); c.lineTo(s * .4, 0); c.stroke(); c.fillStyle = d.col; c.beginPath(); c.ellipse(s * .15, 0, s * .14, s * .06, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(s * .18, -s * .02, s * .06, s * .02, 0, 0, TAU); c.fill();
        [-.36, .36].forEach(v => { CARN.lamp(c, -s * .5, v * s * .5, '#7dffea', s * .22 * (1 + .25 * Math.sin(t * 30 + v)), .9); }); c.restore(); return; }
      c.rotate(t * 1.5); let gr = c.createRadialGradient(-s * .1, -s * .1, 1, 0, 0, s * .4); gr.addColorStop(0, '#d8deee'); gr.addColorStop(.7, '#5a6480'); gr.addColorStop(1, '#1a1e30'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, s * .4, 0, TAU); c.fill();   /* sentinel orb with an armoured band */
      c.strokeStyle = '#2a3048'; c.lineWidth = s * .1; c.beginPath(); c.ellipse(0, 0, s * .4, s * .14, 0, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; CARN.lamp(c, Math.cos(a) * s * .4, Math.sin(a) * s * .14, d.col, s * .08, .9); }
      c.rotate(-t * 1.5); c.fillStyle = '#0a0e1a'; c.beginPath(); c.arc(0, 0, s * .13, 0, TAU); c.fill(); CARN.lamp(c, 0, 0, '#ff4a6a', s * .16, .95); },
    draw(c) { st.dr.slice().sort((a, b) => a.z - b.z).forEach(d => { if (d.hit) return; c.save(); c.translate(d.x, d.y); COSMIC.art(c, d); c.restore(); }); },
  };

  const W_ = [BOARD, NEON, WEST, COSMIC];
  g.lay = () => { S = null; if (st && WI() === 2) st.cov = WEST.covers(); };
  g.start = () => { const wi = WI(); st = { left: 45, ammo: Math.round(AMMO[wi] * GD().ammo), sc: 0, hits: 0, shots: 0, ban: null, aim: null, sm: null, rec: 0, over: false, holes: [], proj: [], charge: 1 }; CARN.fx.clear(); S = null; W_[wi].start(); };
  function scene() { if (S && S.bg) S.bg.width = 0; const wi = WI(); return CARN.scene(wi, { name: '', slim: true, side: false, back: (c, th) => W_[wi].back(c, th) }); }
  function fire(x, y) { if (!st || st.over || st.ammo <= 0 || st.left <= 0) return; const wi = WI(); st.ammo--; st.shots++; st.rec = 1; st.charge = 0; SFX.shot(); buzz(14); { const m = muzzle(x, y); st.proj.push({ x0: m[0], y0: m[1], x1: x, y1: y, t: 0, T: .08 }); }
    { const m = muzzle(x, y); CARN.fx.burst(m[0], m[1], { n: 6, kind: 'smoke', cols: [wi === 3 ? '#7dffea' : 'rgba(230,230,230,1)'], v0: 20, v1: 60, g: -30, s0: 3, s1: 6 }); }
    if (wi === 3) st.beam = { x, y, t: .12 };
    const T = W_[wi].targets(), hit = T.find(t => Math.hypot(x - t.x, y - t.y) < t.r * [1.25, 1.08, 1][DI()] + 3);
    if (hit) { const pts = W_[wi].hit(hit.o, hit.x, hit.y); if (pts > 0) carnNote(st.hits % 10); st.sc = Math.max(0, st.sc + pts); if (pts > 0) st.hits++; CARN.fx.text(hit.x, hit.y - 30, (pts > 0 ? '+' : '') + pts, pts < 0 ? '#ff9a9a' : '#fff', 22); }
    else { if (W_[wi].miss) W_[wi].miss(); if (wi === 2 || wi === 0) { st.holes.push([x, y]); if (st.holes.length > 30) st.holes.shift(); } CARN.fx.burst(x, y, { n: 4, cols: ['rgba(255,255,255,.7)'], v0: 30, v1: 90, g: 200 }); }
    if (st.ammo <= 0) { const tk = st; setTimeout(() => st === tk && finish('Out of corks'), 700); } }
  function finish(why) { if (!st || st.over) return; st.over = true; SFX.buzzer(); G.end({ head: st.sc + ' points', sub: why + ' · ' + st.hits + ' hits from ' + st.shots + ' shots' + (st.shots ? ' (' + Math.round(st.hits / st.shots * 100) + '%)' : ''), score: st.sc }); }
  g.down = p => { if (G.mode === 'touch' && st) { st.aim = [p.x, p.y]; st.p0 = p; st.moved = false; } };
  g.move = p => { if (G.mode === 'touch' && st && st.p0) { if (Math.hypot(p.x - st.p0.x, p.y - st.p0.y) > 10) st.moved = true; st.aim = [p.x, p.y - (st.moved ? 70 : 0)]; } };
  g.up = () => { if (G.mode !== 'touch' || !st || !st.aim) return; const s2 = sight(); fire(s2[0], s2[1]); st.aim = null; st.p0 = null; st.sm = null; };
  g.flick = pk => { if (!st) return; const s2 = aimFor(st, pk); if (s2) fire(s2[0], s2[1]); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); CARN.fx.step(dt); st.rec = Math.max(0, st.rec - dt * 6); st.charge = Math.min(1, (st.charge || 0) + dt * 2.2); st.proj = st.proj.filter(p => (p.t += dt) < p.T); if (st.beam) { st.beam.t -= dt; if (st.beam.t <= 0) st.beam = null; }
    const a = rawAim(); if (a && G.mode === 'motion') { if (!st.sm) st.sm = a.slice(); const k = 1 - Math.exp(-dt * 14); st.sm[0] += (a[0] - st.sm[0]) * k; st.sm[1] += (a[1] - st.sm[1]) * k; aimLog(st, sight()); }
    if (!st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; finish('Time'); } } W_[WI()].step(dt); };
  /* ---------- the shooting mechanism: a mounted cork rifle (Boardwalk, Wild West) or an energy blaster (Neon, Cosmic), on a
     swivel pedestal. It turns to the sight, kicks back when it fires, flashes at the muzzle and sends a projectile to the aim ---------- */
  const PIV = () => [G.W / 2, G.H * .905], BARREL = () => G.H * .19;
  function muzzle(gx, gy) { const [px, py] = PIV(), a = Math.atan2(gy - py, gx - px), L = BARREL() - st.rec * 14; return [px + Math.cos(a) * L, py + Math.sin(a) * L]; }
  function gun(c, wi, gx, gy) { const [px, py] = PIV(), ang = Math.atan2(gy - py, gx - px), L = BARREL(), energy = wi === 1 || wi === 3, t = G.t, ch = st.charge || 0;
    /* the pedestal and swivel, fixed */
    let gr = c.createLinearGradient(px - 50, 0, px + 50, 0); gr.addColorStop(0, energy ? '#1a1c2c' : '#3a2412'); gr.addColorStop(.45, energy ? '#7a84a0' : '#a8743c'); gr.addColorStop(1, energy ? '#12141e' : '#2a180a'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(px - 56, G.H); c.lineTo(px - 30, py - 8); c.lineTo(px + 30, py - 8); c.lineTo(px + 56, G.H); c.fill(); c.fillStyle = energy ? '#c8d0e0' : '#e0b860'; [-40, 40].forEach(dx => { c.beginPath(); c.arc(px + dx, G.H - 8, 2.5, 0, TAU); c.fill(); });
    c.fillStyle = energy ? '#2a2e40' : '#5a3a1c'; c.beginPath(); c.ellipse(px, py - 8, 34, 9, 0, 0, TAU); c.fill(); c.strokeStyle = energy ? (wi === 1 ? '#ff3df0' : '#7dffea') : '#e0b860'; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(px, py - 8); c.rotate(ang + Math.PI / 2); c.translate(0, st.rec * 14);
    if (!energy) { const wood = wi === 2 ? ['#4a2a12', '#8a5a2c', '#3a200c'] : ['#6a3a18', '#b8783c', '#4a2410'];
      gr = c.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, wood[0]); gr.addColorStop(.45, wood[1]); gr.addColorStop(1, wood[2]); c.fillStyle = gr; c.beginPath(); c.moveTo(-15, 6); c.lineTo(15, 6); c.lineTo(20, 70); c.quadraticCurveTo(0, 82, -20, 70); c.closePath(); c.fill();   /* stock */
      c.strokeStyle = 'rgba(30,14,4,.35)'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-12 + k * 6, 10); c.quadraticCurveTo(-10 + k * 6, 40, -14 + k * 7, 70); c.stroke(); }
      gr = c.createLinearGradient(-13, 0, 13, 0); gr.addColorStop(0, '#2a2e36'); gr.addColorStop(.4, '#9aa2ae'); gr.addColorStop(1, '#1a1e24'); c.fillStyle = gr; rr(c, -13, -34, 26, 44, 4); c.fill();   /* receiver */
      c.fillStyle = wi === 2 ? '#c9a24a' : '#e0b860'; [[-8, -26], [8, -26], [-8, 0], [8, 0]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); }); c.strokeStyle = '#1a1e24'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 16, 8, 0, Math.PI); c.stroke();
      gr = c.createLinearGradient(-6, 0, 6, 0); gr.addColorStop(0, '#16181e'); gr.addColorStop(.4, '#7a8290'); gr.addColorStop(1, '#0e1014'); c.fillStyle = gr; c.fillRect(-5.5, -L, 11, L - 30);   /* barrel */
      c.fillStyle = wi === 2 ? '#c9a24a' : '#e0b860'; [-L + 6, -L * .55, -40].forEach(y => c.fillRect(-7, y, 14, 4)); c.fillStyle = '#1a1e24'; c.fillRect(-1.5, -L - 7, 3, 8);   /* bands, front sight */
      if (st.rec < .3) { c.fillStyle = '#d9b27c'; c.fillRect(-4.5, -L - 4, 9, 6); c.fillStyle = 'rgba(90,50,20,.4)'; c.fillRect(-4.5, -L - 4, 9, 1.5); }   /* the next cork, loaded */
      if (st.rec > .55) { CARN.lamp(c, 0, -L - 8, '#fff2c0', 26 * st.rec, .9); c.fillStyle = 'rgba(255,240,200,.9)'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, rr2 = k % 2 ? 4 : 12 * st.rec; c.lineTo(Math.cos(a) * rr2, -L - 8 + Math.sin(a) * rr2); } c.fill(); } }
    else { const col = wi === 1 ? '#ff3df0' : '#7dffea', col2 = wi === 1 ? '#3ef3ff' : '#b48cff';
      gr = c.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, '#1a1c28'); gr.addColorStop(.4, '#c8d0e0'); gr.addColorStop(.6, '#8a94aa'); gr.addColorStop(1, '#14161e'); c.fillStyle = gr; rr(c, -19, -40, 38, 70, 9); c.fill();   /* body */
      c.fillStyle = '#0c0e16'; rr(c, -11, 22, 22, 40, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-19, -14); c.lineTo(19, -14); c.moveTo(-19, 6); c.lineTo(19, 6); c.stroke();
      for (let k = 0; k < 4; k++) { c.fillStyle = (Math.floor(t * 6) + k) % 4 < ch * 4 ? col : 'rgba(255,255,255,.12)'; c.fillRect(-14 + k * 7.5, -8, 5, 4); }   /* charge meter */
      gr = c.createLinearGradient(-8, 0, 8, 0); gr.addColorStop(0, '#12141c'); gr.addColorStop(.45, '#a8b2c6'); gr.addColorStop(1, '#0e1018'); c.fillStyle = gr; c.fillRect(-7, -L, 14, L - 40);   /* barrel */
      for (let k = 0; k < 4; k++) { const y = -L + 14 + k * (L - 60) / 4, p = .35 + .65 * Math.max(0, Math.sin(t * 8 - k * 1.2)) * ch; c.strokeStyle = CARN.hexA(k % 2 ? col2 : col, p); c.lineWidth = 3; c.beginPath(); c.ellipse(0, y, 11, 3.5, 0, 0, TAU); c.stroke(); CARN.lamp(c, 0, y, k % 2 ? col2 : col, 14, p * .5); }   /* energy coils */
      [-1, 1].forEach(sg => { c.fillStyle = '#2a2e3c'; c.beginPath(); c.moveTo(sg * 7, -L * .55); c.lineTo(sg * 16, -L * .45); c.lineTo(sg * 7, -L * .35); c.fill(); });   /* vent fins */
      CARN.lamp(c, 0, -L, col, 10 + ch * 10 + st.rec * 30, .9); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -L, 3 + st.rec * 4, 0, TAU); c.fill(); }
    c.restore();
    st.proj.forEach(p => { const u = Math.min(1, p.t / p.T), x = lerp(p.x0, p.x1, u), y = lerp(p.y0, p.y1, u), x2 = lerp(p.x0, p.x1, Math.max(0, u - .25)), y2 = lerp(p.y0, p.y1, Math.max(0, u - .25));
      if (energy) { c.strokeStyle = wi === 1 ? '#ff9af0' : '#c8fff6'; c.lineWidth = 4 * (1 - u * .5); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x, y); c.stroke(); CARN.lamp(c, x, y, wi === 1 ? '#ff3df0' : '#7dffea', 16, .9); }
      else { const k = 1 - u * .6; c.fillStyle = '#d9b27c'; c.beginPath(); c.ellipse(x, y, 5 * k, 4 * k, Math.atan2(y - y2, x - x2), 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x, y); c.stroke(); } }); }
  g.draw = c => { if (!st) return; if (!S || !S.bg.width) S = scene(); c.drawImage(S.bg, 0, 0, G.W, G.H); CARN.ambient(c, S.A, G.t); const wi = WI(), m = W_[wi]; m.draw(c); if (m.fg) m.fg(c);
    c.fillStyle = 'rgba(0,0,0,.6)'; st.holes.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); });
    if (st.beam) { const b = st.beam; c.strokeStyle = `rgba(125,255,234,${b.t / .12})`; c.lineWidth = 3; c.beginPath(); { const m = muzzle(b.x, b.y); c.moveTo(m[0], m[1]); } c.lineTo(b.x, b.y); c.stroke(); CARN.lamp(c, b.x, b.y, '#7dffea', 24, b.t / .12); }
    CARN.fx.draw(c); const sg = sight(), gx = sg ? sg[0] : G.W / 2, gy = sg ? sg[1] : G.H * .47; gun(c, wi, gx, gy);
    if (sg) { const col = ['#7dffb0', '#3ef3ff', '#ffd28a', '#7dffea'][wi]; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 11, 0, TAU); c.moveTo(gx - 18, gy); c.lineTo(gx - 6, gy); c.moveTo(gx + 6, gy); c.lineTo(gx + 18, gy); c.moveTo(gx, gy - 18); c.lineTo(gx, gy - 6); c.moveTo(gx, gy + 6); c.lineTo(gx, gy + 18); c.stroke(); }
    for (let i = 0; i < Math.min(st.ammo, 34); i++) { const x = 14 + (i % 17) * 9, y = G.H - 46 + (i / 17 | 0) * 14; if (wi === 1 || wi === 3) { c.fillStyle = wi === 1 ? '#ff3df0' : '#7dffea'; c.fillRect(x + 1, y, 4, 11); } else { c.fillStyle = '#d9b27c'; c.fillRect(x, y, 6, 11); } }
    scoreHud(c, ['SCORE', st.sc, CARN.TH(wi).acc], [wi === 1 && st.mult > 1 ? 'STREAK ×' + st.mult : 'TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.stop = () => { CARN.fx.clear(); S = null; };
  g.test = { get st() { return st; }, fire, auto() { if (!st || st.over || st.ammo <= 0) return false; const T = W_[WI()].targets().filter(t => !(t.o.kind === 'granny')); if (!T.length) return false; const t = T[0]; fire(t.x, t.y); return true; } };
  return g;
})();
