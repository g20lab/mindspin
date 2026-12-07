   first casts are practice, and Recast reels in any time. ===== */
const fish = (() => {
  let st = null, bg = null, hz = 250, F = 300, cx = 0, M = null;
  /* species: name, weight range (kg), colour, how common, strength, and for the sea: favourite trolling speed (knots), jumper */
  const MODES = [
    { n: 'Lake', scene: 'lake', time: 90, z: [3.6, 27], Z0: 2.4, line: 0,
      sp: [['Bluegill', [.1, .4], '#5f8fbf', 30, .5], ['Yellow perch', [.15, .6], '#c9b347', 24, .55], ['Rainbow trout', [.4, 2.6], '#c98aa0', 16, .8], ['Largemouth bass', [.5, 3.2], '#5c8a4a', 14, .85],
        ['Channel catfish', [1, 8], '#6b6458', 8, 1.1], ['Northern pike', [1.5, 9], '#6f8f55', 6, 1.25], ['Golden carp', [2, 7], '#e0a526', 2, 1]],
      tag: 'Ninety seconds on the lake, from the dock. Cast near the fish shadows, wait for the bite, strike, then fight it in without snapping the line. Bigger fish live further out.' },
    { n: 'Fly fishing', scene: 'river', time: 90, z: [4, 18], Z0: 2.2, line: 0,
      sp: [['Brook trout', [.2, 1.1], '#7f6a3a', 26, .7], ['Rainbow trout', [.4, 3], '#c98aa0', 24, .85], ['Brown trout', [.5, 4.5], '#9a6b35', 18, .95], ['Cutthroat trout', [.3, 2.5], '#b8794a', 14, .8],
        ['Grayling', [.2, 1.4], '#7c8a9a', 12, .7], ['Golden trout', [.3, 1.5], '#e8b33a', 3, .9]],
      tag: 'Wading a mountain river. Your fly drifts downstream with the current; trout rise to snatch it off the surface, so strike the moment you see the splash. Recast when the drift runs out.' },
    { n: 'Tuna', scene: 'sea', time: 150, z: [10, 60], Z0: 4, line: 160, boat: [3, 7.5],
      sp: [['Skipjack tuna', [2, 9], '#3f5f8a', 30, .9, 7.5], ['Albacore', [8, 28], '#4a6a8f', 22, 1, 7], ['Yellowfin tuna', [15, 95], '#3d5f99', 18, 1.25, 6.5], ['Bluefin tuna', [60, 320], '#2c4a7a', 6, 1.5, 5.5]],
      tag: 'Trolling for tuna off the back of a boat. Keep the boat around 5 to 8 knots, let your lure out into the wake, and hold on: big tuna dive deep and take line.' },
    { n: 'Marlin', scene: 'sea', time: 150, z: [12, 60], Z0: 4, line: 200, boat: [3, 9],
      sp: [['Sailfish', [22, 55], '#3a6aa0', 26, 1.1, 7, 1], ['White marlin', [25, 65], '#4a72a5', 24, 1.15, 7.5, 1], ['Striped marlin', [50, 125], '#3f62a8', 18, 1.3, 8, 1], ['Blue marlin', [90, 450], '#2a4f96', 8, 1.6, 8.5, 1]],
      tag: 'Big-game fishing. Marlin like a fast boat, 7 to 9 knots. When one jumps, ease off the line or it throws the hook. The biggest blue marlin can take every metre you have.' },
    { n: 'Shark', scene: 'sea', time: 150, z: [8, 45], Z0: 4, line: 150, boat: [1, 4],
      sp: [['Blue shark', [30, 160], '#3a5f9a', 28, 1.1, 1.5], ['Thresher shark', [80, 260], '#596b7d', 18, 1.3, 3], ['Shortfin mako', [50, 300], '#3c5a86', 14, 1.5, 5, 1], ['Hammerhead', [80, 350], '#6b7480', 12, 1.4, 1.5], ['Tiger shark', [150, 450], '#7a7f68', 6, 1.6, 1]],
      tag: 'Slow down, 0 to 3 knots, and drift a bait behind the boat. Sharks are heavy and stubborn; makos are fast and jump. Every shark is tagged and released.' }];
  const g = { id: 'fish', n: 'Fishing', hue: '#4fb3a9', ic: 'gfish', line: 'A lake, a river, and the open sea: tuna, marlin and sharks.',
    modes: MODES.map(m => ({ n: m.n, tag: m.tag,
      how: { touch: 'Drag to aim, then swipe up to cast: quick goes far, slow stays close. Tap to strike when it bites. Hold to reel; slide the opposite way to the fish when it runs.' + (m.scene === 'sea' ? ' Tap + and − to set the boat’s speed.' : '') + ' Recast any time.',
        motion: 'Hold the phone like a rod. Point it to aim, then flick it forward to cast: gentle lands close, hard goes far. When it bites, jerk the phone up. Tip it back to reel, and lean it against the fish when it runs.' + (m.scene === 'sea' ? ' Tap + and − to set the boat’s speed.' : '') + ' The clock starts when your first cast lands.' },
      best: { fmt: b => 'Best haul: ' + (b >= 100 ? Math.round(b) : b.toFixed(1)) + ' kg', better: (a, b) => a > b } })),
    tag: '', how: {}, best: { fmt: b => 'Best haul: ' + b.toFixed(1) + ' kg', better: (a, b) => a > b } };
  const AIM = .46, sea = () => M.scene === 'sea';
  g.lay = () => { M = MODES[G.gm] || MODES[0]; hz = G.H * (sea() ? .34 : .3); F = G.W * .95; cx = G.W / 2; bg = null; };
  const P = (x, z) => { const k = F / z; return [cx + x * k, hz + (G.H - hz) * (M.Z0 / z), k]; };
  const SPS = () => M.sp.map(a => ({ n: a[0], w: a[1], c: a[2], p: a[3], s: a[4], kn: a[5], jump: !!a[6] }));
  const likes = sp => !sea() ? 1 : Math.exp(-Math.pow((st.kn - sp.kn) / 1.6, 2));   /* how much this fish likes the boat's speed */
  const pickSp = z => { const L = SPS(), far = cl((z - M.z[0]) / (M.z[1] - M.z[0]), 0, 1), wt = s2 => s2.p * (1 + far * s2.s * 1.6) * (sea() ? .15 + likes(s2) : 1), t = L.reduce((a, s2) => a + wt(s2), 0); let r = Math.random() * t; return L.find(s2 => (r -= wt(s2)) < 0) || L[0]; };
  const newFish = () => { const z = rnd(M.z[0] + 1, M.z[1] - 1), sp = pickSp(z); return { sp, z, x: rnd(-.42, .42) * z, vx: rnd(-.5, .5), vz: rnd(-.4, .4), w: Math.round(rnd(...sp.w) * (1 + cl((z - M.z[0]) / (M.z[1] - M.z[0]), 0, 1) * .35) * 10) / 10, turn: rnd(1, 4), lie: rnd(0, 6) }; };
  g.start = () => { M = MODES[G.gm] || MODES[0]; st = { left: M.time, clock: false, kg: 0, catches: [], ph: 'ready', lx: 0, lz: 8, bob: 0, t: 0, hooked: null, ten: .3, slack: 0, over: 0, ban: null, nib: 0, hold: false, aimT: 0, steer: 0, run: 0,
    kn: sea() ? (M.boat[0] + M.boat[1]) / 2 : 0, wake: 0, out: 0, jump: 0, dragT: 0, casts: 0, pads: Array.from({ length: 6 }, () => [rnd(-.4, .4), rnd(5, 20)]), rocks: Array.from({ length: 5 }, () => [rnd(-.45, .45), rnd(5, 16)]) };
    st.fish = Array.from({ length: sea() ? 10 : 12 }, newFish); st.ban = mkBanner(M.n, '#7dffb0', { sub: 'Practice casts first: the clock waits', z: 30, d: 2.6, y: G.H * .2 }); };
  const aimNow = () => G.mode === 'motion' ? MO.px : st.aimT;
  function cast(r, aim) { if (st.ph !== 'ready') return; const z = cl(M.z[0] + (M.z[1] - M.z[0]) * .42 * r + rnd(-.6, .6), M.z[0], M.z[1] - .5), a = cl(aim, -1, 1) * AIM;
    st.lz = z; st.lx = Math.tan(a) * z; st.ph = 'fly'; st.t = 0; st.casts++; SFX.whoosh(); buzz(8); }
  function recast() { if (!/fly|wait|bite/.test(st.ph)) return; if (st.hooked) st.hooked.vx = 2; st.hooked = null; st.ph = 'ready'; SFX.roll(.6); st.ban = mkBanner('Reeled in', '#fff', { z: 18, d: .7, y: G.H * .2 }); }
  function strike() { if (st.ph === 'bite') { st.ph = 'fight'; st.ten = .45; st.slack = 0; st.over = 0; st.hooked.stam = 1; st.run = 0; st.rt = .6; st.jump = 0; SFX.clack(.9); SFX.thud(.8); buzz(40);
      st.ban = mkBanner(sea() ? 'Fish on! Big one' : 'Fish on!', '#7dffb0', { z: 34, d: .9, y: G.H * .2 }); }
    else if (st.ph === 'wait') recast(); }
  /* on-screen buttons: Recast, and the boat's speed at sea */
  const btns = () => { const b = []; if (/fly|wait|bite/.test(st.ph)) b.push({ k: 'recast', x: 16, y: G.H * .74, w: 104, h: 40, t: '⟲ Recast' });
    if (sea()) { b.push({ k: 'up', x: G.W - 64, y: G.H * .46, w: 50, h: 46, t: '+' }); b.push({ k: 'dn', x: G.W - 64, y: G.H * .46 + 96, w: 50, h: 46, t: '−' }); } return b; };
  const hitBtn = p => btns().find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  g.down = p => { const b = hitBtn(p); if (b) { st.sw = null; if (b.k === 'recast') recast(); else { st.kn = cl(st.kn + (b.k === 'up' ? 1 : -1), 0, 10); SFX.tick(.8); } st.btn = true; return; } st.btn = false;
    st.sw = p; st.dx0 = p.x; st.a0 = st.aimT; if (G.mode === 'touch') { if (st.ph === 'bite') strike(); st.hold = true; } };
  g.move = p => { if (G.mode !== 'touch' || !st.sw || st.btn) return; const d = (p.x - st.dx0) / (G.W * .4); if (st.ph === 'ready') st.aimT = cl(st.a0 + d, -1, 1); if (st.ph === 'fight') st.steer = cl(d * 1.4, -1, 1); };
  g.up = (p, sw) => { st.hold = false; st.steer = 0; if (st.btn) { st.btn = false; return; }
    if (G.mode === 'touch' && st.ph === 'ready' && sw.dy < -40 && sw.vy < -150) cast(calib('fish_t2', -sw.vy / G.H, 2.2), cl(st.aimT + sw.dx / (G.W * .6), -1, 1)); };
  g.flick = pk => { if (st.ph === 'ready') cast(calib('fish_m3', pk.m, 480), aimBefore(260)); else if (st.ph === 'bite') strike(); else if (st.ph === 'wait' && pk.m > 380) recast(); };
  function lose(msg) { st.ph = 'ready'; st.hooked = null; SFX.groan(); buzz(60); st.ban = mkBanner(msg, '#ff9a9a', { z: 26, d: 1.5, y: G.H * .2 }); }
  function land(fh) { st.show = { fh, t: 2.6 }; st.kg += fh.w; st.catches.push(fh); st.fish[st.fish.indexOf(fh)] = newFish(); st.ph = 'ready'; st.hooked = null; SFX.chime(); if (/Golden|Blue marlin|Bluefin|Tiger/.test(fh.sp.n) || fh.w > (sea() ? 150 : 4)) SFX.cheer(1); buzz(60);
    st.ban = null; }
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.t += dt; st.wake += dt * (1 + st.kn * .5); if (st.show) { st.show.t -= dt; if (st.show.t <= 0) st.show = null; }
    if (st.clock && !st.done) { st.left -= dt; if (st.left <= 0 && st.ph !== 'fight') { st.left = 0; st.done = true; SFX.buzzer(); const best = st.catches.slice().sort((a, b) => b.w - a.w)[0];
      setTimeout(() => G.end({ head: (st.kg >= 100 ? Math.round(st.kg) : st.kg.toFixed(1)) + ' kg of fish', sub: st.catches.length ? st.catches.length + ' caught. Biggest: a ' + (best.w >= 100 ? Math.round(best.w) : best.w.toFixed(1)) + ' kg ' + best.sp.n.toLowerCase() + '.' : sea() ? 'Nothing this time. Match the boat speed to the fish you’re after.' : 'Nothing this time. Cast closer to the fish shadows.', score: Math.round(st.kg * 10) / 10 }), 800); } }
    st.fish.forEach(fh => { if (fh === st.hooked) return; fh.turn -= dt; if (fh.turn <= 0) { fh.turn = rnd(1.5, 4); fh.vx = rnd(-.7, .7); fh.vz = rnd(-.5, .5); } fh.x += fh.vx * dt; fh.z = cl(fh.z + fh.vz * dt, M.z[0] + .5, M.z[1] - .5);
      const lim = fh.z * .44; if (Math.abs(fh.x) > lim) { fh.x = Math.sign(fh.x) * lim; fh.vx = -fh.vx; } });
    if (st.ph === 'ready') st.aim = lerp(st.aim || 0, aimNow(), Math.min(1, dt * 10));
    if (st.ph === 'fly') { if (st.t > .5 + st.lz / (sea() ? 90 : 40)) { st.ph = 'wait'; st.t = 0; st.nib = 0; SFX.bounce(.5); st.splash = 1; if (!st.clock) { st.clock = true; st.ban = mkBanner('Clock’s running!', '#ffd166', { z: 22, d: 1, y: G.H * .2 }); } } return; }
    st.splash = Math.max(0, (st.splash || 0) - dt * 1.6);
    if (M.scene === 'river' && /wait|bite/.test(st.ph)) { st.lx += 1.1 * dt; if (st.lx > st.lz * .5) { st.ph = 'ready'; if (st.hooked) st.hooked = null; st.ban = mkBanner('Drift over. Recast!', '#fff', { z: 20, d: 1, y: G.H * .2 }); } }
    if (sea() && /wait|bite/.test(st.ph)) { st.lx = lerp(st.lx, 0, dt * .4); }   /* the lure tracks into the wake behind the boat */
    if (st.ph === 'wait') {
      if (!st.hooked) { const R = sea() ? 24 : M.scene === 'river' ? [2.4, 2, 1.6][G.diff] : [7, 6, 5][G.diff];
        const c = st.fish.map(fh => [fh, Math.hypot(fh.x - st.lx, fh.z - st.lz)]).filter(([, d]) => d < R).sort((a, b) => a[1] - b[1])[0];
        const rate = (sea() ? .55 * (c ? .25 + likes(c[0].sp) * 1.4 : 0) : M.scene === 'river' ? 1.7 : 1.5) * [1.15, 1, .85][G.diff];
        if (c && Math.random() < dt * rate) { st.hooked = c[0]; st.nib = M.scene === 'lake' ? (Math.random() * 2.2 | 0) : 0; st.nt = rnd(.3, .7); if (M.scene === 'river') { st.ph = 'bite'; st.t = 0; st.bob = 1; st.splash = 1; SFX.pop(); buzz(25); } } }
      else { const fh = st.hooked, dx = st.lx - fh.x, dz = st.lz - fh.z, d = Math.hypot(dx, dz), v = sea() ? 9 : 2.6; if (d > 1e-6) { fh.x += dx / d * Math.min(d, dt * v); fh.z += dz / d * Math.min(d, dt * v); }
        if (d < .5) { st.nt -= dt; if (st.nt <= 0) { if (st.nib > 0) { st.nib--; st.bob = .35; SFX.tick(.5); st.nt = rnd(.3, .7); } else { st.ph = 'bite'; st.t = 0; st.bob = 1; SFX.thud(.7); if (sea()) SFX.drop(); buzz(30); if (sea()) st.ban = mkBanner('Strike! Jerk the rod!', '#ffd166', { z: 26, d: .8, y: G.H * .2 }); } } } } }
    if (st.ph === 'bite') { st.bob = 1; if (st.t > [1.3, .85, .6][G.diff] * (M.scene === 'river' ? .8 : sea() ? 1.4 : 1)) { st.hooked.x += 2; st.hooked = null; st.ph = M.scene === 'river' ? 'wait' : 'wait'; st.ban = mkBanner(M.scene === 'river' ? 'Missed the rise' : 'Too slow, bait stolen', '#ff9a9a', { z: 22, d: 1.1, y: G.H * .2 }); } }
    st.bob = Math.max(0, st.bob - dt * 1.5);
    if (st.ph === 'fight') { const fh = st.hooked, big = sea() ? cl(Math.log10(fh.w + 1) / 2.6, .3, 1) : cl(fh.w / 6, .2, 1);
      /* runs to one side or straight out; leaning the rod against a side run tires the fish and eases the line */
      st.rt -= dt; if (st.rt <= 0) { st.rt = rnd(1, 2.6); const r = Math.random(); st.run = r < .25 ? 0 : r < .5 && sea() ? 2 : (Math.random() < .5 ? -1 : 1) * rnd(.6, 1); if (st.run) { buzz(30); SFX.thud(.5); }
        if (fh.sp.jump && Math.random() < .35 && !st.jump) { st.jump = 1.2; SFX.pop(); st.ban = mkBanner('It’s jumping! Ease off!', '#ffd166', { z: 26, d: 1, y: G.H * .2 }); } }
      const burst = .5 + .5 * Math.sin(st.t * (1.3 + fh.sp.s)) * Math.sin(st.t * .7 + 1), pull = big * fh.stam * (.45 + burst * .8) * [.75, 1, 1.25][G.diff], side = st.run === 2 ? 0 : st.run;
      const steer = G.mode === 'motion' ? cl(MO.tx * 1.4, -1, 1) : st.steer, counter = side ? cl(-steer * Math.sign(side), -1, 1) : 0;
      const u = G.mode === 'motion' ? cl(MO.ty * 1.6 + .05, 0, 1) : st.hold ? 1 : 0, boatDrag = sea() ? Math.max(0, st.kn - 3) * .05 : 0;
      const tgt = .12 + u * .55 + pull * .5 + Math.abs(side) * pull * .35 + (st.run === 2 ? pull * .3 : 0) - Math.max(0, counter) * .16 + Math.max(0, -counter) * .12 + boatDrag;
      st.ten = lerp(st.ten, tgt, Math.min(1, dt * 4)); st.u = u; st.pull = pull; st.counter = counter;
      const rate = sea() ? 4.2 : 2.6, run = st.run === 2 ? pull * 7 : 0;   /* a straight run strips line off the reel */
      const reel = (u * rate - pull * (sea() ? 3 : 2) - run) * dt * (st.ten > .12 ? 1 : 0); st.lz = cl(st.lz - reel, 2.6, sea() ? 400 : M.z[1] + 2);
      st.lx += side * pull * dt * (sea() ? 4 : 2.2) * (1 - Math.max(0, counter) * .7); st.lx = cl(st.lx, -st.lz * .5, st.lz * .5); st.lx *= 1 - dt * .15 * Math.max(0, counter);
      fh.x = st.lx; fh.z = st.lz; fh.stam = Math.max(.15, fh.stam - st.ten * dt * (.09 + Math.max(0, counter) * .08) / Math.max(.4, sea() ? big * 2.2 : fh.w / 3));
      /* the line singing off the reel: a drag that screams louder the harder the fish pulls */
      if (reel < 0 || st.ten > .75) { st.dragT -= dt; if (st.dragT <= 0) { st.dragT = .045; gsnd(() => hiss('bandpass', 2600 + st.ten * 1800, null, .05, .1 + st.ten * .2, 0, 6)); } }
      if (st.jump > 0) { st.jump -= dt; if (st.ten > .85 && Math.random() < dt * 2.2) { st.jump = 0; return lose('It threw the hook!'); } }
      if (st.ten > 1) { st.over += dt; if (Math.random() < dt * 8) SFX.tick(.6); } else st.over = Math.max(0, st.over - dt); if (st.ten < .16) st.slack += dt; else st.slack = Math.max(0, st.slack - dt);
      if (st.over > [1.4, .8, .55][G.diff] * (sea() ? 1.3 : 1)) lose('Snap! The line broke'); else if (st.slack > 2.6) lose('Slack line, it got away'); else if (sea() && st.lz > M.line) lose('Spooled! It took all your line');
      else if (st.lz < (sea() ? 6 : 3.2)) land(fh);
      if (Math.random() < dt * 5 * u) SFX.tick(.3); } };
  /* ---------- scenery ---------- */
  function lake() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#6fb6ea'); gr.addColorStop(1, '#f6dcb4'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = 'rgba(255,244,214,.95)'; c.beginPath(); c.arc(G.W * .78, hz * .42, 22, 0, TAU); c.fill();
    c.fillStyle = '#7d93a3'; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= G.W; x += 16) c.lineTo(x, hz - 26 - Math.sin(x * .018) * 16 - Math.sin(x * .05) * 5); c.lineTo(G.W, hz); c.fill();
    c.fillStyle = '#2f5a3a'; for (let x = -4; x <= G.W + 4; x += 7) { const h = 8 + Math.random() * 18; c.beginPath(); c.moveTo(x - 5, hz + 1); c.lineTo(x, hz - h); c.lineTo(x + 5, hz + 1); c.fill(); }
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#9cc9cf'); gr.addColorStop(.18, '#3f8b98'); gr.addColorStop(.6, '#1f5a6c'); gr.addColorStop(1, '#0f3343'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    c.fillStyle = 'rgba(255,240,200,.12)'; c.beginPath(); c.moveTo(G.W * .74, hz); c.lineTo(G.W * .82, hz); c.lineTo(G.W * 1.05, G.H); c.lineTo(G.W * .55, G.H); c.fill();
    const dy = G.H * .9; gr = c.createLinearGradient(0, dy, 0, G.H); gr.addColorStop(0, '#8a6440'); gr.addColorStop(1, '#5a3d22'); c.fillStyle = gr; c.beginPath(); c.moveTo(G.W * .12, dy); c.lineTo(G.W * .88, dy); c.lineTo(G.W * 1.1, G.H); c.lineTo(-G.W * .1, G.H); c.fill();
    c.strokeStyle = 'rgba(40,25,10,.45)'; c.lineWidth = 1.5; for (let i = 1; i < 9; i++) { const k = i / 9; c.beginPath(); c.moveTo(G.W * (.12 + .76 * k), dy); c.lineTo(G.W * (-.1 + 1.2 * k), G.H); c.stroke(); } }); }
  function river() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#8cc8f0'); gr.addColorStop(1, '#dff0f5'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = '#9aa8b5'; c.beginPath(); c.moveTo(0, hz * .9); c.lineTo(G.W * .25, hz * .35); c.lineTo(G.W * .45, hz * .7); c.lineTo(G.W * .7, hz * .25); c.lineTo(G.W, hz * .8); c.lineTo(G.W, hz); c.lineTo(0, hz); c.fill();
    c.fillStyle = '#eef4f8'; [[.25, .35], [.7, .25]].forEach(([x, y]) => { c.beginPath(); c.moveTo(G.W * x, hz * y); c.lineTo(G.W * x - 18, hz * y + 22); c.lineTo(G.W * x + 16, hz * y + 20); c.fill(); });
    c.fillStyle = '#244a2e'; for (let x = -4; x <= G.W + 4; x += 6) { const h = 14 + Math.random() * 30; c.beginPath(); c.moveTo(x - 5, hz + 1); c.lineTo(x, hz - h); c.lineTo(x + 5, hz + 1); c.fill(); }
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#a9d3c8'); gr.addColorStop(.3, '#4f9a8f'); gr.addColorStop(1, '#2a5f5a'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    c.fillStyle = '#7b8a5a'; c.beginPath(); c.moveTo(0, hz); c.lineTo(G.W * .12, hz); c.lineTo(-G.W * .2, G.H); c.lineTo(0, G.H); c.fill(); c.beginPath(); c.moveTo(G.W, hz); c.lineTo(G.W * .88, hz); c.lineTo(G.W * 1.2, G.H); c.lineTo(G.W, G.H); c.fill(); }); }
  function seaBg() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#3f8fd8'); gr.addColorStop(1, '#cfe8f6'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hz + 2);
    c.fillStyle = 'rgba(255,255,255,.85)'; [[.2, .3, 40], [.62, .22, 55], [.85, .4, 30]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(G.W * x, hz * y, r, r * .35, 0, 0, TAU); c.ellipse(G.W * x + r * .5, hz * y - 6, r * .6, r * .3, 0, 0, TAU); c.fill(); });
    gr = c.createLinearGradient(0, hz, 0, G.H); gr.addColorStop(0, '#2f7fb8'); gr.addColorStop(.25, '#14588f'); gr.addColorStop(1, '#062a4a'); c.fillStyle = gr; c.fillRect(0, hz, G.W, G.H - hz);
    /* the stern of the boat */
    const dy = G.H * .88; gr = c.createLinearGradient(0, dy, 0, G.H); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(1, '#c9d2da'); c.fillStyle = gr; c.beginPath(); c.moveTo(G.W * .02, dy + 8); c.quadraticCurveTo(G.W * .5, dy - 14, G.W * .98, dy + 8); c.lineTo(G.W, G.H); c.lineTo(0, G.H); c.fill();
    c.fillStyle = '#2a3440'; c.fillRect(G.W * .02, dy + 6, G.W * .96, 4); c.fillStyle = '#9aa4ad'; [.22, .78].forEach(x => { c.beginPath(); c.arc(G.W * x, dy + 2, 7, 0, TAU); c.fill(); }); }); }
  function fishD(c, fh, a) { const [x, y, k] = P(fh.x, fh.z), L = (sea() ? .5 + Math.cbrt(fh.w) * .35 : .55 + fh.w * .13) * k, dir = fh === st.hooked && st.ph === 'fight' ? Math.sign(st.run === 2 ? 1 : st.run || 1) : fh.vx >= 0 ? 1 : -1;
    if (M.scene === 'river' && fh !== st.hooked && Math.sin(G.t * .8 + fh.lie) < .4) return;   /* trout hide in the current; you see them now and then */
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir, 1); c.fillStyle = fh === st.hooked && st.ph === 'fight' ? fh.sp.c : sea() ? '#031a2e' : '#0b2733'; c.beginPath(); c.ellipse(0, 0, L / 2, L / 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-L / 2 + 1, 0); c.lineTo(-L / 2 - L / 4, -L / 7 + Math.sin(G.t * 10) * L * .05); c.lineTo(-L / 2 - L / 4, L / 7 + Math.sin(G.t * 10) * L * .05); c.fill(); c.restore(); }
  /* a proper fish, drawn side-on: tuna (finlets, sickle tail), shark (tall dorsal, long upper tail), marlin and sailfish (bill), and the rest */
  function art(c, sp, x, y, L, dir, alpha) { const n = sp.n, kind = /tuna|Albacore|Skipjack/i.test(n) ? 'tuna' : /shark|mako|Hammer|Thresher/i.test(n) ? 'shark' : /marlin|Sailfish/i.test(n) ? 'marlin' : 'fish';
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(dir, 1); const H = L * (kind === 'tuna' ? .27 : kind === 'shark' ? .2 : kind === 'marlin' ? .17 : .25), top = sp.c;
    const gr = c.createLinearGradient(0, -H, 0, H); gr.addColorStop(0, top); gr.addColorStop(.48, top); gr.addColorStop(.56, '#cfd8e2'); gr.addColorStop(1, '#f2f5f8'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(L * .5, 0); c.bezierCurveTo(L * .42, -H * 1.1, -L * .15, -H * 1.1, -L * .38, -H * .18); c.lineTo(-L * .44, 0); c.lineTo(-L * .38, H * .18); c.bezierCurveTo(-L * .15, H * 1.05, L * .42, H * 1.05, L * .5, 0); c.fill();   /* body */
    c.fillStyle = top; c.beginPath();
    if (kind === 'shark') { c.moveTo(-L * .42, 0); c.lineTo(-L * .62, -H * 2.1); c.lineTo(-L * .54, -H * .1); c.lineTo(-L * .58, H * 1.1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(L * .08, -H * .85); c.lineTo(-L * .06, -H * 2.2); c.lineTo(-L * .12, -H * .8); c.fill();
      c.beginPath(); c.moveTo(L * .18, H * .6); c.lineTo(L * .02, H * 1.7); c.lineTo(-L * .02, H * .7); c.fill(); if (/Hammer/.test(n)) { c.fillRect(L * .44, -H * .9, L * .06, H * 1.8); } c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 5; i++) c.fillRect(L * (.28 - i * .03), -H * .35, 1.5, H * .7); }
    else { c.moveTo(-L * .42, 0); c.lineTo(-L * .62, -H * (kind === 'tuna' ? 1.9 : 1.6)); c.lineTo(-L * .52, 0); c.lineTo(-L * .62, H * (kind === 'tuna' ? 1.9 : 1.6)); c.closePath(); c.fill();   /* forked tail */
      if (kind === 'tuna') { c.beginPath(); c.moveTo(L * .08, -H * .85); c.lineTo(-L * .02, -H * 1.9); c.lineTo(-L * .1, -H * .85); c.fill(); c.fillStyle = /Yellowfin/.test(n) ? '#f3c623' : '#c9b23a'; for (let i = 0; i < 6; i++) { const fx = -L * (.16 + i * .035); c.beginPath(); c.moveTo(fx, -H * .62 + i * H * .06); c.lineTo(fx - L * .025, -H * .85 + i * H * .06); c.lineTo(fx - L * .03, -H * .55 + i * H * .06); c.fill(); c.beginPath(); c.moveTo(fx, H * .62 - i * H * .06); c.lineTo(fx - L * .025, H * .85 - i * H * .06); c.lineTo(fx - L * .03, H * .55 - i * H * .06); c.fill(); }
        c.fillStyle = /Yellowfin/.test(n) ? '#f3c623' : top; c.beginPath(); c.moveTo(L * .2, H * .2); c.quadraticCurveTo(L * .0, H * .5, -L * .14, H * .25); c.lineTo(L * .14, H * .1); c.fill(); }
      else if (kind === 'marlin') { c.beginPath(); c.moveTo(L * .5, -H * .1); c.lineTo(L * .82, -H * .25); c.lineTo(L * .5, H * .05); c.fill(); c.beginPath(); c.moveTo(L * .3, -H * .9); c.quadraticCurveTo(L * .2, -H * (n === 'Sailfish' ? 4 : 2.4), -L * .05, -H * .9); c.fill(); c.strokeStyle = 'rgba(160,200,255,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(L * (.25 - i * .07), -H * .8); c.lineTo(L * (.25 - i * .07), H * .3); c.stroke(); } }
      else { c.beginPath(); c.moveTo(L * .1, -H * .9); c.lineTo(-L * .05, -H * 1.5); c.lineTo(-L * .15, -H * .8); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(L * (.3 - (i % 7) * .09), -H * (.2 + (i / 7 | 0) * .35), Math.max(1, L * .012), 0, TAU); c.fill(); } } }
    c.fillStyle = '#111'; c.beginPath(); c.arc(L * .4, -H * .2, Math.max(1.5, L * .022), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(L * .405, -H * .23, Math.max(.6, L * .007), 0, TAU); c.fill(); c.restore(); }
  function leap(c, fh) { const k1 = 1 - st.jump / 1.2, [x, y, k] = P(fh.x, fh.z), L = (.9 + Math.cbrt(fh.w) * .4) * k, h = Math.sin(k1 * Math.PI) * L * 1.1;
    c.save(); c.translate(x, y - h); c.rotate(-.9 + k1 * 1.8); c.fillStyle = fh.sp.c; c.beginPath(); c.ellipse(0, 0, L / 2, L / 7, 0, 0, TAU); c.fill(); c.fillStyle = '#e9f0f6'; c.beginPath(); c.ellipse(0, L / 18, L / 2.2, L / 16, 0, 0, Math.PI); c.fill();
    c.fillStyle = fh.sp.c; c.beginPath(); c.moveTo(-L / 2, 0); c.lineTo(-L * .72, -L / 5); c.lineTo(-L * .72, L / 5); c.fill(); if (/marlin|Sailfish/.test(fh.sp.n)) { c.strokeStyle = fh.sp.c; c.lineWidth = Math.max(1.5, L * .03); c.beginPath(); c.moveTo(L / 2, -2); c.lineTo(L * .85, -6); c.stroke(); }
    if (fh.sp.n === 'Sailfish') { c.beginPath(); c.moveTo(-L * .25, -L / 8); c.quadraticCurveTo(0, -L * .45, L * .25, -L / 8); c.fill(); } c.restore();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, L * .4 * k1, L * .1 * k1, 0, 0, TAU); c.stroke(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = sea() ? seaBg() : M.scene === 'river' ? river() : lake(); c.drawImage(bg, 0, 0, G.W, G.H);
    /* moving water: ripples on the lake, the current in the river, swell and wake at sea */
    if (M.scene === 'river') { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const z = 3 + (i * 7.3 % 15), u = ((i * .37 + G.t * .09) % 1) - .5, [x, y, k] = P(u * z * 1.1, z); c.beginPath(); c.moveTo(x, y); c.lineTo(x + .9 * k, y); c.stroke(); }
      st.rocks.forEach(([u, z]) => { const [x, y, k] = P(u * z, z); c.fillStyle = '#5e6a62'; c.beginPath(); c.ellipse(x, y, .5 * k, .22 * k, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x + .1 * k, y, .6 * k, .1 * k, 0, 0, Math.PI); c.stroke(); }); }
    else if (sea()) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { const z = M.Z0 + ((i * 6 + st.wake * 2.5) % 72), y = P(0, z)[1]; if (y > G.H * .88) continue; c.beginPath(); for (let x = 0; x <= G.W; x += 12) { const yy = y + Math.sin(x * .03 + i + G.t) * 2.5 * M.Z0 / z; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
      const sp = st.kn / 10, [ax, ay] = P(-1.6, M.Z0 * 1.05), [bx, by] = P(1.6, M.Z0 * 1.05), [fx2, fy2] = P(-(6 + sp * 22), 75), [gx2, gy2] = P(6 + sp * 22, 75); const wg = c.createLinearGradient(0, ay, 0, fy2); wg.addColorStop(0, 'rgba(255,255,255,' + (.08 + sp * .3) + ')'); wg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = wg; c.beginPath(); c.moveTo(ax, ay); c.lineTo(fx2, fy2); c.lineTo(gx2, gy2); c.lineTo(bx, by); c.fill();   /* the boat's wake, wider and whiter the faster you go */
      for (let i = 0; i < 14 * sp; i++) { const z = M.Z0 * 1.3 + ((i * 5.1 + st.wake * 4) % 50), [x, y, k] = P(((i * .61) % 1 - .5) * (1 + z * .15), z); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, y, Math.max(1, .5 * k), 1.5); } }
    else { c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; [3, 3.8, 4.8, 6.2, 8, 10.5, 14, 19, 25].forEach((z, i) => { const y = P(0, z)[1]; if (y > G.H * .9) return; c.beginPath(); for (let x = 0; x <= G.W; x += 10) { const yy = y + Math.sin(x * .04 + G.t * 1.6 + i) * (6 / z); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); });
      st.pads.forEach(([u, z]) => { const [x, y, k] = P(u * z, z); c.fillStyle = '#2e8f4a'; c.beginPath(); c.ellipse(x, y, .7 * k, .2 * k, 0, .35, TAU - .35); c.lineTo(x, y); c.fill(); }); }
    st.fish.slice().sort((a, b) => b.z - a.z).forEach(fh => { if (fh === st.hooked && st.jump > 0) return; fishD(c, fh, fh === st.hooked ? .9 : (sea() ? .35 : .5) + .2 * Math.sin(G.t * 1.3 + fh.z)); });
    if (st.hooked && st.jump > 0) leap(c, st.hooked);
    else if (st.ph === 'fight' && st.hooked) { const fh = st.hooked, [x, y, k] = P(fh.x, fh.z), near = cl(1 - (fh.z - (sea() ? 6 : 3)) / (sea() ? 30 : 12), 0, 1);   /* up close you see it properly */
      if (near > .05) { const L = (sea() ? 1 + Math.cbrt(fh.w) * .45 : .6 + fh.w * .16) * k * (1 + near * .6); art(c, fh.sp, x, y + L * .08, L, st.run < 0 ? -1 : 1, .35 + near * .6); c.strokeStyle = 'rgba(255,255,255,' + (.3 + near * .4) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + L * .1, L * .55, L * .08, 0, 0, TAU); c.stroke(); } }
    const aim = st.ph === 'ready' ? st.aim || 0 : st.ph === 'fight' ? (G.mode === 'motion' ? cl(MO.tx * 1.4, -1, 1) : st.steer) * .6 : Math.atan2(st.lx, st.lz) / AIM;
    const bend = st.ph === 'fight' ? st.ten * G.H * .08 : 0, hx = G.W * .62, hy = G.H + 6, tx = cx + aim * G.W * .3 + (st.ph === 'fight' ? (st.run === 2 ? 0 : st.run) * st.ten * 18 : 0), ty = G.H * .5 + bend;
    let fx = null, fy = null, fk = 0;
    if (st.ph === 'fly') { const k = Math.min(1, st.t / (.5 + st.lz / (sea() ? 90 : 40))), [ex, ey, ek] = P(st.lx, st.lz); fx = lerp(tx, ex, k); fy = lerp(ty, ey, k) - Math.sin(k * Math.PI) * G.H * (.12 + Math.min(st.lz, 30) / 140); fk = lerp(30, ek, k); }
    else if (st.ph !== 'ready') { const [ex, ey, ek] = P(st.lx, st.lz); fx = ex; fy = ey + (st.ph === 'fight' ? 0 : st.bob * ek * .12) + Math.sin(G.t * 2) * .02 * ek; fk = ek; }
    if (st.ph === 'ready' && !st.done) { const zc = (M.z[0] + M.z[1]) / 2, [ax, ay] = P(Math.tan(aim * AIM) * zc, zc); c.setLineDash([4, 7]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + ax) / 2, Math.min(ty, ay) - G.H * .14, ax, ay); c.stroke(); c.setLineDash([]);
      [[M.z[0] + 1.5, 'near'], [zc, ''], [M.z[1] - 3, 'far']].forEach(([z, l], i) => { const [x, y, k] = P(Math.tan(aim * AIM) * z, z); c.strokeStyle = 'rgba(125,255,176,' + (.85 - i * .2) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, Math.max(8, .5 * k), Math.max(3, .15 * k), 0, 0, TAU); c.stroke(); if (l) txt(c, l, x, y - Math.max(6, .15 * k) - 6, { s: 11, w: 800, c: 'rgba(125,255,176,.9)', sh: 1 }); }); }
    if (st.splash > 0 && fx != null) { const [x, y, k] = P(st.lx, st.lz); c.strokeStyle = 'rgba(255,255,255,' + st.splash * .8 + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, (1.2 - st.splash) * .9 * k, (1.2 - st.splash) * .27 * k, 0, 0, TAU); c.stroke(); }
    if (fx != null) { c.strokeStyle = st.ph === 'fight' && st.ten > .9 ? '#ff6b6b' : M.scene === 'river' ? 'rgba(255,214,140,.95)' : 'rgba(255,255,255,.85)'; c.lineWidth = M.scene === 'river' ? 1.8 : 1.2; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + fx) / 2, Math.min(ty, fy) - (st.ph === 'fight' ? 0 : 20), fx, fy); c.stroke();
      if (st.ph !== 'fight') { const r = Math.max(3, fk * .07); if (M.scene === 'river') { c.fillStyle = '#c8873a'; c.beginPath(); c.arc(fx, fy, r * .7, 0, TAU); c.fill(); c.strokeStyle = '#e8d9b0'; c.lineWidth = 1; for (let a = 0; a < 6; a++) { c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * r * 1.4, fy + Math.sin(a) * r * .6); c.stroke(); } }
        else if (sea()) { c.fillStyle = '#ff4f9a'; c.beginPath(); c.ellipse(fx, fy, r * 1.2, r * .5, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(fx - r * 2, fy, r * 1.6, r * .4, 0, 0, TAU); c.stroke(); }
        else { c.fillStyle = '#e33'; c.beginPath(); c.arc(fx, fy - r * .6, r, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx, fy - r * .6, r, 0, Math.PI); c.fill(); } } }
    c.strokeStyle = sea() ? '#1e1e24' : '#3a2a1a'; c.lineWidth = sea() ? 9 : 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(lerp(hx, tx, .5), lerp(hy, ty, .5) + bend * .4, tx, ty); c.stroke();
    c.strokeStyle = '#c9a36a'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(lerp(hx, tx, .22), lerp(hy, ty, .22)); c.stroke();
    c.fillStyle = sea() ? '#d4af37' : '#d9d9d9'; c.beginPath(); c.arc(lerp(hx, tx, .16) + 10, lerp(hy, ty, .16), sea() ? 13 : 9, 0, TAU); c.fill();
    const hint = (t, y) => txt(c, t, G.W / 2, y || G.H * .84, { s: KM() ? 17 : 14, w: 700, c: '#fff', sh: 1 });
    if (st.ph === 'bite') txt(c, G.mode === 'motion' ? 'Jerk the phone up!' : 'Tap now!', G.W / 2, G.H * .3, { s: 28, w: 900, c: '#ffd166', sh: 1 });
    if (st.ph === 'ready' && !st.done) hint(G.mode === 'motion' ? 'Point the phone, then flick it forward to cast' : 'Drag to aim · swipe up to cast');
    if (st.ph === 'wait') hint(M.scene === 'river' ? 'Watch the fly drift… strike when a trout rises' : sea() ? 'Trolling… watch the lure' : 'Wait for the float to go under…');
    if (st.ph === 'fight') { const bw = G.W - 60, bx = 30, by = G.H * .78; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, bx - 4, by - 4, bw + 8, 22, 8); c.fill();
      c.fillStyle = 'rgba(255,107,107,.35)'; c.fillRect(bx + bw * .87, by, bw * .13, 14); c.fillStyle = 'rgba(125,255,176,.3)'; c.fillRect(bx + bw * .16, by, bw * .71, 14); c.fillStyle = 'rgba(255,209,102,.3)'; c.fillRect(bx, by, bw * .16, 14);
      c.fillStyle = '#fff'; c.fillRect(bx + cl(st.ten / 1.15, 0, 1) * bw - 2, by - 3, 4, 20); txt(c, 'LINE TENSION', G.W / 2, by - 14, { s: 10, w: 800, c: 'rgba(255,255,255,.75)' });
      if (st.run === 2) txt(c, 'It’s running! Line going out', G.W / 2, G.H * .22, { s: 17, w: 800, c: '#ffd166', sh: 1 });
      else if (st.run) { const right = st.run > 0, ok = st.counter > .3; txt(c, (right ? 'Running right → ' : '← Running left') + (ok ? '  ✓' : ''), G.W / 2, G.H * .22, { s: 17, w: 800, c: ok ? '#7dffb0' : '#ffd166', sh: 1 });
        txt(c, G.mode === 'motion' ? 'Lean the phone ' + (right ? 'left' : 'right') : 'Slide ' + (right ? 'left' : 'right'), G.W / 2, G.H * .22 + 20, { s: 13, w: 700, c: '#fff', sh: 1 }); }
      txt(c, Math.round(st.lz) + ' m' + (sea() ? ' / ' + M.line + ' m of line' : ''), fx || G.W / 2, (fy || G.H * .5) - 16, { s: 12, w: 800, sh: 1 }); hint(G.mode === 'motion' ? 'Tip the phone back to reel' : 'Hold to reel · let go to ease off', by + 36); }
    btns().forEach(b => { c.fillStyle = 'rgba(0,0,0,.55)'; rr(c, b.x, b.y, b.w, b.h, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; rr(c, b.x, b.y, b.w, b.h, 14); c.stroke(); txt(c, b.t, b.x + b.w / 2, b.y + b.h / 2 + (b.t.length < 2 ? 9 : 5), { s: b.t.length < 2 ? 28 : 15, w: 800 }); });
    if (sea()) { const bx2 = G.W - 64; txt(c, st.kn.toFixed(0) + ' kn', bx2 + 25, G.H * .46 + 72, { s: 16, w: 900, c: '#ffd166', sh: 1 }); txt(c, 'BOAT', bx2 + 25, G.H * .46 - 10, { s: 10, w: 800, c: 'rgba(255,255,255,.8)', sh: 1 }); }
    if (st.show) { const fh = st.show.fh, a = Math.min(1, st.show.t * 2, (2.6 - st.show.t) * 6 + .3), L = G.W * (sea() ? .86 : .6) * (sea() ? cl(.65 + Math.cbrt(fh.w) / 14, .65, 1) : cl(.55 + fh.w / 12, .55, 1));   /* the catch, held up for you to see */
      c.fillStyle = 'rgba(0,10,20,' + .72 * a + ')'; c.fillRect(0, 0, G.W, G.H); const gl = c.createRadialGradient(G.W / 2, G.H * .5, 10, G.W / 2, G.H * .5, G.W * .7); gl.addColorStop(0, 'rgba(255,240,200,' + .35 * a + ')'); gl.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gl; c.fillRect(0, 0, G.W, G.H);
      c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; art(c, fh.sp, G.W / 2, G.H * .5 + Math.sin(G.t * 3) * 4, L, 1, a); c.restore();
      txt(c, fh.sp.n, G.W / 2, G.H * .5 + L * .42, { s: 24, w: 900, c: 'rgba(255,209,102,' + a + ')', sh: 1 }); txt(c, (fh.w >= 100 ? Math.round(fh.w) : fh.w.toFixed(1)) + ' kg' + (M.n === 'Shark' ? ' · tagged and released' : sea() ? ' · brought aboard' : ''), G.W / 2, G.H * .5 + L * .42 + 26, { s: 15, w: 800, c: 'rgba(255,255,255,' + a + ')', sh: 1 }); }
    scoreHud(c, ['CATCH', (st.kg >= 100 ? Math.round(st.kg) : st.kg.toFixed(1)) + ' kg', '#ffd166'], ['TIME', st.clock ? Math.ceil(st.left) : 'practice', st.clock && st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, cast, strike, recast, get M() { return M; } };
  return g;
})();

