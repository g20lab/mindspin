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
  const ROWS = () => [Y(.33), Y(.46), Y(.59)];
  const BOARD = {
    start() { st.t0 = []; const R = ROWS(); [['star', 7, 46], ['rabbit', 5, 54], ['duck', 5, 58]].forEach(([k, n, w], r) => { for (let i = 0; i < n; i++) st.t0.push({ kind: k, row: r, x: i * (G.W + 100) / n, w: w * (G.W / 390), hit: 0, pts: [30, 20, 10][r] }); }); st.bell = { hit: 0, sw: 0 }; },
    v: r => [120, -85, 65][r] * GD().sp,
    step(dt) { const R = ROWS(), span = G.W + 100; st.t0.forEach(t => { t.x += BOARD.v(t.row) * dt; if (t.x > G.W + 50) t.x -= span; if (t.x < -50) t.x += span; if (t.hit) { t.hit += dt; if (t.hit > 2.2) t.hit = 0; } t.y = R[t.row]; }); st.bell.sw *= Math.exp(-dt * 2); st.bell.hit = Math.max(0, st.bell.hit - dt); },
    targets: () => st.t0.filter(t => !t.hit).map(t => ({ o: t, x: t.x, y: t.y - t.w * .45, r: t.w * .42 })).concat(st.bell.hit ? [] : [{ o: st.bell, x: X(.5), y: Y(.235), r: 14 * G.W / 390, bell: 1 }]),
    hit(o, x, y) { if (o === st.bell) { o.hit = 4; o.sw = 1; SFX.ding(1); SFX.chime(); st.ban = mkBanner('DING! +100', '#ffd166', { z: 30, d: 1.2, y: Y(.3) }); CARN.cheer(0, x, y, true); return 100; } o.hit = .001; SFX.ding(.6 + o.row * .1); CARN.fx.burst(x, y, { n: 8, cols: ['#fff', '#ffd166'], v0: 60, v1: 180, g: 400 }); return o.pts; },
    back(c, th) { const R = ROWS(); let gr = c.createLinearGradient(0, Y(.2), 0, Y(.7)); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#0d1b2a'); c.fillStyle = gr; c.fillRect(X(.06), Y(.2), X(.88), Y(.5));
      CARN.stars(c, X(.07), Y(.205), X(.86), Y(.08), 40, 9); for (let i = 0; i < 6; i++) { const x = X(.12 + i * .16); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(x, Y(.3), 30, 0, TAU); c.fill(); }
      R.forEach((y, r) => { gr = c.createLinearGradient(0, y + 2, 0, y + 20); gr.addColorStop(0, '#6a7f9e'); gr.addColorStop(1, '#2a3a54'); c.fillStyle = gr; c.fillRect(X(.06), y + 2, X(.88), 16); c.fillStyle = 'rgba(0,0,0,.4)'; for (let x = X(.07); x < X(.94); x += 14) { c.beginPath(); c.arc(x, y + 10, 2.6, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(X(.06), y + 2, X(.88), 1.5); });
      c.fillStyle = '#5a3420'; c.fillRect(X(.48), Y(.2), X(.04), Y(.03)); const cf = Y(.72); gr = c.createLinearGradient(0, cf, 0, cf + 30); gr.addColorStop(0, '#a8703c'); gr.addColorStop(1, '#5a3418'); c.fillStyle = gr; c.fillRect(0, cf, G.W, 26); c.fillStyle = th.trim; c.fillRect(0, cf, G.W, 3);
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
    start() { st.lanes = [Y(.27), Y(.37), Y(.47), Y(.57)].map((y, i) => NEON.fresh({ y, i })); st.mult = 1; },
    fresh(l) { const sp = GD().sp; return Object.assign(l, { x: rnd(X(.15), X(.85)), v: (Math.random() < .5 ? -1 : 1) * rnd(90, 170) * sp * (1 + l.i * .12), acc: Math.random() < .35 ? rnd(30, 70) * sp : 0, flip: Math.random() < .5, r: (18 - l.i * 2) * G.W / 390, hit: 0, col: ['#7dff6a', '#3ef3ff', '#8c6bff', '#ff3df0'][l.i], pts: 20 + l.i * 10 }); },
    step(dt) { st.lanes.forEach(l => { if (l.hit) { l.hit += dt; if (l.hit > .7) NEON.fresh(l); return; } l.v += Math.sign(l.v) * l.acc * dt; if (Math.abs(l.v) > 420) l.acc = -Math.abs(l.acc); if (Math.abs(l.v) < 60) l.acc = Math.abs(l.acc); l.x += l.v * dt;
      if (l.flip) { if (l.x > X(.9)) { l.x = X(.9); l.v = -Math.abs(l.v); } if (l.x < X(.1)) { l.x = X(.1); l.v = Math.abs(l.v); } } else { if (l.x > X(.97)) l.x = X(.03); if (l.x < X(.03)) l.x = X(.97); } }); },
    targets: () => st.lanes.filter(l => !l.hit).map(l => ({ o: l, x: l.x, y: l.y, r: l.r })),
    hit(o, x, y) { o.hit = .001; const pts = o.pts * st.mult; st.mult = Math.min(8, st.mult + 1); SFX.ding(.5 + o.i * .12); CARN.cheer(1, x, y, st.mult > 4); return pts; },
    miss() { if (st.mult > 1) CARN.fx.text(G.W / 2, Y(.68), 'Streak lost', '#ff9adf', 16); st.mult = 1; },
    back(c, th) { c.fillStyle = 'rgba(8,3,24,.92)'; c.fillRect(X(.04), Y(.2), X(.92), Y(.44)); st.lanes.forEach(l => { CARN.tube(c, [[X(.06), l.y + l.r + 8], [X(.94), l.y + l.r + 8]], l.col, 1.1); c.fillStyle = CARN.hexA(l.col, .06); c.fillRect(X(.04), l.y - l.r - 6, X(.92), l.r * 2 + 12); });
      CARN.tube(c, [[X(.04), Y(.2)], [X(.96), Y(.2)], [X(.96), Y(.64)], [X(.04), Y(.64)]], '#ff3df0', 2, true); },
    draw(c) { st.lanes.forEach(l => { const k = l.hit ? 1 + l.hit * 2 : 1, a = l.hit ? 1 - l.hit / .7 : 1; c.globalAlpha = Math.max(0, a); CARN.lamp(c, l.x, l.y, l.col, l.r * 2.6 * k, .7);
      [1, .66, .33].forEach((f, i) => { c.strokeStyle = i % 2 ? '#fff' : l.col; c.lineWidth = 2.5; c.beginPath(); c.arc(l.x, l.y, l.r * f * k, 0, TAU); c.stroke(); }); c.fillStyle = '#fff'; c.beginPath(); c.arc(l.x, l.y, 2.5, 0, TAU); c.fill();
      if (!l.hit) { c.strokeStyle = CARN.hexA(l.col, .3); c.lineWidth = 2; c.beginPath(); c.moveTo(l.x - Math.sign(l.v) * l.r * 1.4, l.y); c.lineTo(l.x - Math.sign(l.v) * (l.r * 1.4 + Math.abs(l.v) * .12), l.y); c.stroke(); } c.globalAlpha = 1; }); },
  };

  /* ======== Wild West: Pop-Up ======== */
  const WEST = {
    covers() { return [{ k: 'win', x: X(.28), y: Y(.33), w: X(.16) }, { k: 'win', x: X(.72), y: Y(.33), w: X(.16) }, { k: 'fence', x: X(.5), y: Y(.43), w: X(.5) }, { k: 'barrel', x: X(.2), y: Y(.6), w: X(.14) }, { k: 'crate', x: X(.5), y: Y(.62), w: X(.16) }, { k: 'barrel', x: X(.8), y: Y(.6), w: X(.14) }]; },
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
      c.fillStyle = '#7a5634'; c.fillRect(X(.25), fy - 30, X(.5), 9); c.fillRect(X(.25), fy - 12, X(.5), 9); for (let x = X(.26); x < X(.75); x += X(.08)) { c.fillStyle = '#6a4a2a'; c.fillRect(x, fy - 36, 7, 36); c.fillStyle = '#8a6440'; c.fillRect(x, fy - 36, 2, 36); }
      st.cov.forEach(cv => { if (cv.k === 'barrel') CARN.barrel(c, cv.x, cv.y + cv.w * .3, cv.w * .5); else if (cv.k === 'crate') { const w = cv.w; c.fillStyle = '#9a6c40'; c.fillRect(cv.x - w / 2, cv.y - w * .55, w, w * .85); c.strokeStyle = '#5a3c20'; c.lineWidth = 3; c.strokeRect(cv.x - w / 2, cv.y - w * .55, w, w * .85); c.beginPath(); c.moveTo(cv.x - w / 2, cv.y - w * .55); c.lineTo(cv.x + w / 2, cv.y + w * .3); c.stroke(); }
        else if (cv.k === 'win') { c.fillStyle = '#5a3c20'; c.fillRect(cv.x - cv.w * .6, cv.y - 4, cv.w * 1.2, 10); } }); },
    base: cv => cv.k === 'win' ? cv.y - 2 : cv.k === 'fence' ? cv.y - 30 : cv.k === 'barrel' ? cv.y - cv.w : cv.y - cv.w * .55,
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
    start() { st.dr = []; st.next = .3; st.combo = 0; st.comboT = 0; },
    spawn() { const z = rnd(0, 1), sp = GD().sp * (.6 + z * .9) * (1 + (45 - st.left) / 90), s = (24 + z * 30) * G.W / 390, kind = ['h', 'h', 'v', 'd', 'sine', 'zig'][(Math.random() * 6) | 0], dir = Math.random() < .5 ? -1 : 1;
      let x, y, vx, vy; if (kind === 'v') { x = rnd(X(.15), X(.85)); y = dir > 0 ? Y(.17) : Y(.7); vx = 0; vy = dir * 130 * sp; } else if (kind === 'd') { x = dir > 0 ? -30 : G.W + 30; y = Y(.2) + rnd(0, Y(.1)); vx = dir * 150 * sp; vy = 90 * sp; } else { x = dir > 0 ? -30 : G.W + 30; y = rnd(Y(.22), Y(.62)); vx = dir * 160 * sp; vy = 0; }
      st.dr.push({ kind, x, y, y0: y, vx, vy, z, s, t: 0, hit: 0, col: ['#7dffea', '#b48cff', '#ff7ad9', '#ffe14d'][(Math.random() * 4) | 0], pts: Math.round(40 - z * 25) }); },
    step(dt) { st.next -= dt; if (st.next <= 0 && st.dr.length < 7) { COSMIC.spawn(); st.next = rnd(.35, .8) / GD().sp; } st.comboT = Math.max(0, st.comboT - dt); if (!st.comboT) st.combo = 0;
      st.dr = st.dr.filter(d => { d.t += dt; if (d.hit) { d.hit += dt; return d.hit < .5; } d.x += d.vx * dt; d.y += d.vy * dt; if (d.kind === 'sine') d.y = d.y0 + Math.sin(d.t * 3) * 40 * (.5 + d.z); if (d.kind === 'zig') { d.y = d.y0 + ((d.t * 1.6) % 2 < 1 ? 1 : -1) * 0 + (Math.abs(((d.t * 1.6) % 2) - 1) - .5) * 80; }
        return d.x > -60 && d.x < G.W + 60 && d.y > Y(.12) && d.y < Y(.76); }); },
    targets: () => st.dr.filter(d => !d.hit).sort((a, b) => b.z - a.z).map(d => ({ o: d, x: d.x, y: d.y, r: d.s * .55 })),
    hit(o, x, y) { o.hit = .001; st.combo++; st.comboT = 1.6; const pts = o.pts * Math.min(5, st.combo); SFX.ding(.5 + o.z * .4); CARN.cheer(3, x, y, st.combo > 2); if (st.combo > 2) st.ban = mkBanner('CHAIN ×' + Math.min(5, st.combo), '#7dffea', { z: 26, d: .8, y: Y(.3) }); return pts; },
    miss() { st.combo = 0; },
    back(c, th) { for (let i = 0; i < 5; i++) { const y = Y(.2 + i * .12); c.strokeStyle = `rgba(125,255,234,${.05 + i * .02})`; c.lineWidth = 1; c.beginPath(); c.moveTo(X(.05), y); c.lineTo(X(.95), y); c.stroke(); } },
    draw(c) { st.dr.slice().sort((a, b) => a.z - b.z).forEach(d => { const s = d.s, a = d.hit ? 1 - d.hit / .5 : 1; c.save(); c.globalAlpha = Math.max(0, a); c.translate(d.x, d.y); if (d.hit) c.scale(1 + d.hit * 2, 1 + d.hit * 2); c.rotate(Math.atan2(d.vy, d.vx || 1) * .15);
      CARN.lamp(c, 0, 0, d.col, s * 1.6, .5); const gr = c.createLinearGradient(0, -s * .3, 0, s * .3); gr.addColorStop(0, '#f2f5ff'); gr.addColorStop(1, '#5a68b0'); c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, s * .6, s * .2, 0, 0, TAU); c.fill();
      c.fillStyle = CARN.hexA(d.col, .85); c.beginPath(); c.ellipse(0, -s * .12, s * .26, s * .2, 0, Math.PI, 0); c.fill(); for (let i = 0; i < 5; i++) { const u = (i - 2) / 2.5; CARN.lamp(c, u * s * .45, s * .05, i % 2 ? d.col : '#fff', s * .14, .5 + .5 * Math.sin(G.t * 8 + i)); }
      c.restore(); }); },
  };

  const W_ = [BOARD, NEON, WEST, COSMIC];
  g.lay = () => { S = null; if (st && WI() === 2) st.cov = WEST.covers(); };
  g.start = () => { const wi = WI(); st = { left: 45, ammo: Math.round(AMMO[wi] * GD().ammo), sc: 0, hits: 0, shots: 0, ban: null, aim: null, sm: null, rec: 0, over: false, holes: [] }; CARN.fx.clear(); S = null; W_[wi].start(); };
  function scene() { if (S && S.bg) S.bg.width = 0; const wi = WI(); return CARN.scene(wi, { name: ['Shooting Gallery', 'Precision Range', 'Pop-Up Town', 'Drone Range'][wi], side: wi === 1, back: (c, th) => W_[wi].back(c, th) }); }
  function fire(x, y) { if (!st || st.over || st.ammo <= 0 || st.left <= 0) return; const wi = WI(); st.ammo--; st.shots++; st.rec = 1; SFX.shot(); buzz(14);
    CARN.fx.burst(G.W / 2, G.H * .93, { n: 5, kind: 'smoke', cols: [wi === 3 ? '#7dffea' : 'rgba(230,230,230,1)'], v0: 20, v1: 60, g: -30, s0: 3, s1: 6 });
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
  g.step = dt => { if (!st) return; stepBanner(st, dt); CARN.fx.step(dt); st.rec = Math.max(0, st.rec - dt * 6); if (st.beam) { st.beam.t -= dt; if (st.beam.t <= 0) st.beam = null; }
    const a = rawAim(); if (a && G.mode === 'motion') { if (!st.sm) st.sm = a.slice(); const k = 1 - Math.exp(-dt * 14); st.sm[0] += (a[0] - st.sm[0]) * k; st.sm[1] += (a[1] - st.sm[1]) * k; aimLog(st, sight()); }
    if (!st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; finish('Time'); } } W_[WI()].step(dt); };
  function gun(c, wi, gx, gy) { const ang = Math.atan2(gy - G.H * 1.02, gx - G.W * .5); c.save(); c.translate(G.W * .5, G.H * 1.02 + st.rec * 14); c.rotate(ang + Math.PI / 2); const L = G.H * .2;
    if (wi === 1 || wi === 3) { const col = wi === 1 ? '#ff3df0' : '#7dffea'; c.fillStyle = '#1a1430'; rr(c, -14, -40, 28, 130, 10); c.fill(); c.fillStyle = '#2a2448'; rr(c, -7, -L, 14, L - 30, 5); c.fill(); CARN.lamp(c, 0, -L, col, 16 + st.rec * 20, .9); c.fillStyle = col; c.fillRect(-2, -L + 4, 4, L - 40); }
    else { c.fillStyle = wi === 2 ? '#6a4426' : '#5a3420'; c.fillRect(-12, -40, 24, 120); c.fillStyle = '#2b2f36'; c.fillRect(-5, -L, 10, L - 30); c.fillStyle = '#c9a227'; c.fillRect(-7, -L - 6, 14, 8); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-4, -L, 2, L - 30); }
    c.restore(); }
  g.draw = c => { if (!st) return; if (!S || !S.bg.width) S = scene(); c.drawImage(S.bg, 0, 0, G.W, G.H); CARN.ambient(c, S.A, G.t); const wi = WI(), m = W_[wi]; m.draw(c); if (m.fg) m.fg(c);
    c.fillStyle = 'rgba(0,0,0,.6)'; st.holes.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); });
    if (st.beam) { const b = st.beam; c.strokeStyle = `rgba(125,255,234,${b.t / .12})`; c.lineWidth = 3; c.beginPath(); c.moveTo(G.W / 2, G.H * .82); c.lineTo(b.x, b.y); c.stroke(); CARN.lamp(c, b.x, b.y, '#7dffea', 24, b.t / .12); }
    CARN.fx.draw(c); const sg = sight(), gx = sg ? sg[0] : G.W / 2, gy = sg ? sg[1] : G.H * .47; gun(c, wi, gx, gy);
    if (sg) { const col = ['#7dffb0', '#3ef3ff', '#ffd28a', '#7dffea'][wi]; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 11, 0, TAU); c.moveTo(gx - 18, gy); c.lineTo(gx - 6, gy); c.moveTo(gx + 6, gy); c.lineTo(gx + 18, gy); c.moveTo(gx, gy - 18); c.lineTo(gx, gy - 6); c.moveTo(gx, gy + 6); c.lineTo(gx, gy + 18); c.stroke(); }
    for (let i = 0; i < Math.min(st.ammo, 34); i++) { const x = 14 + (i % 17) * 9, y = G.H - 46 + (i / 17 | 0) * 14; if (wi === 1 || wi === 3) { c.fillStyle = wi === 1 ? '#ff3df0' : '#7dffea'; c.fillRect(x + 1, y, 4, 11); } else { c.fillStyle = '#d9b27c'; c.fillRect(x, y, 6, 11); } }
    scoreHud(c, ['SCORE', st.sc, CARN.TH(wi).acc], [wi === 1 && st.mult > 1 ? 'STREAK ×' + st.mult : 'TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.stop = () => { CARN.fx.clear(); S = null; };
  g.test = { get st() { return st; }, fire, auto() { if (!st || st.over || st.ammo <= 0) return false; const T = W_[WI()].targets().filter(t => !(t.o.kind === 'granny')); if (!T.length) return false; const t = T[0]; fire(t.x, t.y); return true; } };
  return g;
})();
