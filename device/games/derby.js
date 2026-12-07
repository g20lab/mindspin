/* ======================= 3. Home Run Derby ======================= */
const derby = (() => {
  const PZ = 17, Z0 = -1.1, Y0 = 1.3, CX = -.35, KD = .0059, KL = .0018; let f = 600, hor = 400, cxs = 200, bg = null, bgF = null, st = null;   /* your eyes: in the batter's box, beside the plate */
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * (x - CX) / d, hor - f * (y - Y0) / d, f / d]; };
  const CY = 40, CZ = -66, PH = Math.atan2(40, 66 + 100); let fo = 400;   // the overhead camera for the flight of the ball
  const PO = (x, y, z) => { const Yc = y - CY, Zc = z - CZ, zc = Zc * Math.cos(PH) - Yc * Math.sin(PH), yc = Yc * Math.cos(PH) + Zc * Math.sin(PH); return [G.W / 2 + fo * x / zc, G.H * .55 - fo * yc / zc, fo / zc]; };
  const PITCHES = [{ n: 'Fastball', mph: [88, 97], ax: [-.6, .6], ay: [1, 3] }, { n: 'Changeup', mph: [79, 85], ax: [-1.8, -.6], ay: [-2.5, -1] },
    { n: 'Curveball', mph: [73, 80], ax: [1.5, 3.5], ay: [-8, -5.5] }, { n: 'Slider', mph: [82, 88], ax: [3, 5.5], ay: [-3.5, -2] }];
  const fence = sp => 400 - 72 * Math.pow(Math.min(1, Math.abs(sp) / 45), 1.6);
  const g = { flickMin: 150, id: 'derby', n: 'Baseball', hue: '#6fcf6f', ic: 'gball', line: 'Swing for the fences, or play three innings and get on base.',
    modes: [{ n: 'Home Run Derby', tag: 'Fastballs, changeups, curves and sliders. Any swing that isn’t a home run is an out, and so is a called strike. Ten outs.', best: { fmt: b => 'Best: ' + b + ' home runs', better: (a, b) => a > b } },
      { n: 'Ballgame', tag: 'Three innings, three outs each. Real counts: four balls is a walk, three strikes and you’re out. Ground balls and line drives find holes, fly balls clear the fence; runners move up on every hit. Score as many runs as you can.', best: { fmt: b => 'Best: ' + b + ' runs in 3 innings', better: (a, b) => a > b } }],
    tag: '',
    how: { touch: 'Tap the moment the ball reaches the plate, on the ball itself. Tap under it to lift it, over it to drive it low.', motion: 'Hold the phone like a bat handle and swing it, forwards or back, when the ball arrives (the ring around the strike zone turns green when it’s time). Swing harder to hit it further. Pull the phone back towards you as you swing to lift it in the air; tip it forward to hit it on the ground. Swing early to pull it, late to go the other way.' } };
  g.lay = () => { f = Math.min(G.W * 1.25, G.H * .7); hor = G.H * .4; cxs = G.W * .3; fo = G.W * 1.15; bg = null; bgF = null; };
  g.start = () => { st = { game: G.gm === 1, inn: 1, runs: 0, bases: [0, 0, 0], balls: 0, strikes: 0, outs: 0, hr: 0, long: 0, ph: 'wait', t: 1.2, p: null, sw: null, swA: 0, ts: [.4, .48, .62][G.diff], ban: null, fl: null, last: '', pitches: 0, log: [] }; };
  function newPitch() { const k = PITCHES[(Math.random() * (st.pitches < 3 ? 2 : 4)) | 0], mph = rnd(...k.mph), V = mph * .447, strike = Math.random() < .74;
    const tx = strike ? rnd(-.19, .19) : rnd(.27, .45) * (Math.random() < .5 ? -1 : 1), ty = strike ? rnd(.55, 1.05) : (Math.random() < .5 ? rnd(.2, .42) : rnd(1.15, 1.35));
    const ax = rnd(...k.ax), ay = rnd(...k.ay), x0 = -.35, y0 = 1.78, T = PZ / V;
    return { k, mph, x: x0, y: y0, z: PZ, vx: (tx - x0) / T - .5 * ax * T, vy: (ty - y0) / T - .5 * (ay - 9.8) * T, vz: -V, ax, ay, T, t: 0, tx, ty, strike: Math.abs(tx) < .25 && ty > .48 && ty < 1.12 }; }
  function swing(how, tapY, pk) {
    if (st.sw || (st.ph !== 'pitch' && !(st.ph === 'windup' && st.t < .3))) return; st.sw = { t: st.ph === 'pitch' ? st.p.t : -1, a: 0 }; SFX.whoosh(); buzz(8);
    if (st.ph !== 'pitch') return result('whiff', 'Way too early');
    const p = st.p, tc = p.t + .15 * st.ts, e = tc - p.T, W = [.14, .105, .075][G.diff], reach = Math.abs(p.tx) < .6 && p.ty > .22 && p.ty < 1.4;
    let dy = 0; if (how === 'touch') { const ps = P3(p.tx, p.ty, 0); dy = (tapY - ps[1]) / (f * .55 / -Z0); }
    if (Math.abs(e) > W || !reach || Math.abs(dy) > .8) { st.pend = { kind: 'whiff', at: p.T, msg: !reach ? 'Couldn’t reach it' : Math.abs(dy) > .8 ? (dy > 0 ? 'Swung under it' : 'Swung over it') : e < 0 ? 'Too early' : 'Too late' }; return; }
    const q = 1 - Math.abs(e) / W, qv = 1 - Math.min(1, Math.abs(dy) / .8), pw = pk ? cl((calib('derby_m', pk.m, 520) - .55) / .7, 0, 1) : 1, Q = how === 'touch' ? q * .65 + qv * .35 : q * .62 + pw * .38;   /* motion: timing plus how hard you swing */
    const la = how === 'touch' ? 24 + dy * 48 + rnd(-5, 5) : 18 + cl((st.tyh && st.tyh.length > 16 ? st.tyh[st.tyh.length - 16] : MO.ty) * 1.3, -1, 1) * 24 + rnd(-5, 5) + (1 - q) * rnd(-10, 10),   /* pull the phone back to lift it, tip it forward for a grounder */ ev = 60 + 53 * Math.pow(Q, .85) + (p.mph - 85) * .25 + rnd(-2.5, 2.5), sp = e / W * 50 + rnd(-4, 4);
    st.pend = { kind: 'hit', at: Math.max(p.t, tc), la, ev, sp };
  }
  g.down = p => { if (G.mode === 'touch') swing('touch', p.y); };
  g.flick = pk => swing('motion', 0, pk);
  function fly(ev, la, sp) {   // the ball's flight with air drag and backspin lift; returns its path and where it lands
    const v = ev * .447, r = Math.PI / 180; let vx = v * Math.cos(la * r) * Math.sin(sp * r), vy = v * Math.sin(la * r), vz = v * Math.cos(la * r) * Math.cos(sp * r), x = 0, y = .9, z = 0, t = 0;
    const pts = [], fd = fence(sp) / 3.281; let atWall = null;
    while (y > 0 && t < 12) { const s = Math.hypot(vx, vy, vz), hs = Math.hypot(vx, vz) || 1e-6;
      vx += (-KD * s * vx - KL * s * vy * vx / hs) * .01; vz += (-KD * s * vz - KL * s * vy * vz / hs) * .01; vy += (-9.8 - KD * s * vy + KL * s * hs) * .01;
      x += vx * .01; y += vy * .01; z += vz * .01; t += .01; if (Math.round(t * 100) % 4 === 0) pts.push([x, Math.max(0, y), z]);
      if (atWall == null && Math.hypot(x, z) >= fd) atWall = y; }
    return { pts, dist: Math.round(Math.hypot(x, z) * 3.281), atWall, t }; }
  function adv(n, batter) { let r = 0; const b = st.bases; if (n === 0) { /* walk: forced runners only */ if (b[0]) { if (b[1]) { if (b[2]) r++; b[2] = 1; } b[1] = 1; } b[0] = 1; return r; }
    for (let i = 2; i >= 0; i--) if (b[i]) { b[i] = 0; if (i + n >= 3) r++; else b[i + n] = 1; } if (batter) { if (n >= 4) r++; else b[n - 1] = 1; } return r; }
  function gameResult(kind, msg, h) {   /* the Ballgame: counts, base hits and runs */
    st.ph = 'result'; st.t = 1.6; let big = '', col = '#fff', sub = '', runs = 0, outNow = false, done = false;
    if (kind === 'ball') { st.balls++; if (st.balls >= 4) { runs = adv(0); big = 'Walk'; col = '#9fd3ff'; done = true; } else { big = 'Ball ' + st.balls; col = '#9fd3ff'; } }
    else if (kind === 'take' || kind === 'whiff') { st.strikes++; SFX.glove(); if (st.strikes >= 3) { big = kind === 'take' ? 'Strike three, looking' : 'Strike three'; col = '#ffb3b3'; outNow = true; done = true; } else { big = 'Strike ' + st.strikes; col = '#ffb3b3'; sub = msg || ''; } }
    else { const fl = fly(h.ev, h.la, h.sp), foul = Math.abs(h.sp) > 45, fd = fence(h.sp), hr = !foul && h.la > 12 && fl.dist > fd && fl.atWall != null && fl.atWall > 2.6;
      st.fl = { ...fl, hr, foul, t: 0, dur: Math.min(3.2, fl.t / 1.7) + .4, h }; st.ph = 'flight'; SFX.crack(Math.min(1, h.ev / 105)); buzz(25);
      let bases = 0, what = '';
      if (foul) { if (st.strikes < 2) st.strikes++; what = 'Foul ball'; }
      else if (hr) { bases = 4; what = 'HOME RUN!'; st.hr++; st.long = Math.max(st.long, fl.dist); }
      else if (h.la < 10) { const p = h.ev > 95 ? .45 : h.ev > 82 ? .28 : .1; if (Math.random() < p) { bases = 1; what = 'Ground ball single'; } else what = 'Ground out'; }
      else if (h.la < 26) { if (fl.dist > fd * .82) { bases = Math.random() < .2 ? 3 : 2; what = bases === 3 ? 'Triple in the gap!' : 'Double off the wall'; } else if (Math.random() < .56) { bases = fl.dist > 230 ? (Math.random() < .35 ? 2 : 1) : 1; what = bases === 2 ? 'Line drive double' : 'Line drive single'; } else what = 'Lined out'; }
      else if (h.la < 50) { if (fl.dist > fd * .9) { bases = Math.random() < .6 ? 2 : 1; what = bases === 2 ? 'Off the wall, a double' : 'Single off the wall'; } else if (fl.dist < 190 && Math.random() < .2) { bases = 1; what = 'Bloop single'; } else what = 'Fly out'; }
      else what = 'Pop-up, caught';
      if (bases) { runs = adv(bases, true); done = true; } else if (!foul) { outNow = true; done = true; }
      big = what; sub = fl.dist + ' ft · ' + Math.round(h.ev) + ' mph · ' + Math.round(h.la) + '°'; col = hr ? '#ffd166' : bases ? '#7dffb0' : foul ? '#fff' : '#ffb3b3'; }
    if (outNow) st.outs++;
    if (runs) { st.runs += runs; sub = (runs === 1 ? '1 run scores' : runs + ' runs score') + (sub ? ' · ' + sub : ''); SFX.cheer(.7 + runs * .1); }
    if (done) { st.balls = 0; st.strikes = 0; }
    if (st.outs >= 3) { st.outs = 0; st.bases = [0, 0, 0]; st.inn++; sub = (sub ? sub + ' · ' : '') + (st.inn > 3 ? 'Game over' : 'Inning ' + st.inn); }
    st.res = { big, msg: sub, col, out: outNow }; st.log.push(kind); }
  function result(kind, msg, h) { if (st.game) return gameResult(kind, msg, h);
    st.ph = 'result'; st.t = 1.5; let out = true, big = msg, col = '#fff';
    if (kind === 'ball') { out = false; big = 'Ball'; col = '#9fd3ff'; }
    if (kind === 'take') { big = 'Strike'; msg = 'Called strike · out'; col = '#ffb3b3'; SFX.glove(); }
    if (kind === 'whiff') { big = 'Strike'; msg = (msg || 'Swing and a miss') + ' · out'; col = '#ffb3b3'; SFX.glove(); }
    if (kind === 'hit') { const fl = fly(h.ev, h.la, h.sp), foul = Math.abs(h.sp) > 45, hr = !foul && h.la > 12 && fl.dist > fence(h.sp) && fl.atWall != null && fl.atWall > 2.6;
      st.fl = { ...fl, hr, foul, t: 0, dur: Math.min(3.2, fl.t / 1.7) + .4, h }; st.ph = 'flight'; SFX.crack(Math.min(1, h.ev / 105)); buzz(25);
      big = hr ? 'HOME RUN!' : foul ? 'Foul ball' : h.la < 8 ? 'Ground ball' : h.la > 55 ? 'Pop-up' : fl.dist > fence(h.sp) * .88 ? 'Warning track' : h.la < 20 ? 'Line drive' : 'Fly ball';
      msg = fl.dist + ' ft · ' + Math.round(h.ev) + ' mph · ' + Math.round(h.la) + '°'; col = hr ? '#ffd166' : '#fff'; out = !hr;
      if (hr) { st.hr++; st.long = Math.max(st.long, fl.dist); } }
    if (out) st.outs++;
    st.res = { big, msg, col, out }; st.log.push(kind);
  }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); if (st.sw) st.sw.a = Math.min(1, st.sw.a + dt / .16);
    st.tyh = st.tyh || []; st.tyh.push(MO.ty); if (st.tyh.length > 40) st.tyh.shift();   /* how the bat was tipped just before the swing (the swing itself tips it) */
    if (st.ph === 'wait') { st.t -= dt; if (st.t <= 0) { if (st.game && st.inn > 3) { if (!st.ended) { st.ended = true; G.end({ head: st.runs + ' run' + (st.runs === 1 ? '' : 's') + ' in 3 innings', sub: st.hr ? st.hr + ' home run' + (st.hr === 1 ? '' : 's') + '. Longest: ' + st.long + ' ft.' : 'Pull back to lift it, tip forward for grounders that find holes.', score: st.runs }); } return; }
      if (!st.game && st.outs >= 10) { if (!st.ended) { st.ended = true; G.end({ head: st.hr + ' home run' + (st.hr === 1 ? '' : 's'), sub: st.hr ? 'Longest: ' + st.long + ' ft' : 'The fences are waiting.', score: st.hr }); } return; }
      st.ph = 'windup'; st.t = 1.15; st.sw = null; st.pend = null; st.res = null; } return; }
    if (st.ph === 'windup') { st.t -= dt; if (st.t <= 0) { st.p = newPitch(); st.pitches++; st.ph = 'pitch'; } return; }
    if (st.ph === 'pitch') { const p = st.p, h = dt * st.ts;
      p.t += h; p.vx += p.ax * h; p.vy += (p.ay - 9.8) * h; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
      if (st.pend && p.t >= st.pend.at) { const pd = st.pend; st.pend = null; return pd.kind === 'hit' ? result('hit', '', pd) : result('whiff', pd.msg); }
      if (p.z < -1.2 && !st.pend) { if (st.sw) return result('whiff'); return p.strike ? result('take') : result('ball'); } return; }
    if (st.ph === 'flight') { const fl = st.fl; fl.t += dt; if (fl.t >= fl.dur) { st.ph = 'result'; st.t = 1.6;
        if (st.game) { st.ban = mkBanner(st.res.big, st.res.col, { sub: st.res.msg, z: fl.hr ? 44 : 34, d: 1.8 }); if (fl.hr) { SFX.cheer(1.1); buzz(40); } }
        else if (fl.hr) { st.ban = mkBanner('HOME RUN!', '#ffd166', { sub: st.res.msg, d: 1.6 }); SFX.cheer(1.1); buzz(40); } else st.ban = mkBanner(st.res.big, '#fff', { sub: st.res.msg + ' · out', z: 36, d: 1.6 }); } return; }
    if (st.ph === 'result') { if (!st.fl && !st.ban && st.res) st.ban = mkBanner(st.res.big, st.res.col, { sub: st.res.msg, z: 38, d: 1.3 }); st.t -= dt; if (st.t <= 0) { st.ph = 'wait'; st.t = .5; st.fl = null; st.p = null; } }
  };
  function park() { return off(c => {
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#040814'); gr.addColorStop(1, '#16233c'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const wall = P3(0, 3, 120)[1], gl = P3(0, 0, 120)[1];
    for (let i = 0; i < 380; i++) { const x = Math.random() * G.W, y = wall - Math.random() * (wall * .45); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 75)}%,${rnd(.2, .5)})`; c.fillRect(x, y, 2, 2); }
    [.12, .88].forEach(x => { const t0 = 140; c.fillStyle = '#2a3140'; c.fillRect(G.W * x - 2, t0, 4, Math.max(0, wall - t0)); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff8e0'; c.fillRect(G.W * x - 14 + (i % 3) * 10, t0 - 6 + (i / 3 | 0) * 8, 7, 5); }
      const g2 = c.createRadialGradient(G.W * x, 22, 2, G.W * x, 22, 120); g2.addColorStop(0, 'rgba(255,248,220,.35)'); g2.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g2; c.fillRect(0, 0, G.W, 200); });
    c.fillStyle = '#123b24'; c.fillRect(0, wall, G.W, gl - wall); c.fillStyle = '#ffd166'; c.fillRect(0, wall, G.W, 1.5);
    gr = c.createLinearGradient(0, gl, 0, G.H); gr.addColorStop(0, '#1f6b35'); gr.addColorStop(1, '#2f8f48'); c.fillStyle = gr; c.fillRect(0, gl, G.W, G.H - gl);
    for (let z = 8; z < 120; z *= 1.35) { const a = P3(0, 0, z)[1], b = P3(0, 0, z * 1.17)[1]; c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(0, b, G.W, a - b); }
    const dirt = (z0, z1, w) => { c.fillStyle = '#9b6b43'; c.beginPath(); const p = [P3(-w, 0, z0), P3(w, 0, z0), P3(w * 1.5, 0, z1), P3(-w * 1.5, 0, z1)]; c.moveTo(p[0][0], p[0][1]); p.forEach(q => c.lineTo(q[0], q[1])); c.fill(); };
    dirt(16.5, 20.5, 1.6); const m = P3(0, .25, 18.4); c.fillStyle = '#a87650'; c.beginPath(); c.ellipse(m[0], m[1], m[2] * 2.7, m[2] * .55, 0, 0, TAU); c.fill();
    c.fillStyle = '#9b6b43'; c.beginPath(); const h1 = P3(-1.8, 0, -1), h2 = P3(1.8, 0, -1), h3 = P3(1.2, 0, 1.4), h4 = P3(-1.2, 0, 1.4); c.moveTo(h1[0], h1[1]); [h2, h3, h4].forEach(q => c.lineTo(q[0], q[1])); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; [[-1.1, -.6], [.3, .9]].forEach(([x0, x1]) => { const a = P3(x0, 0, -.9), b = P3(x1, 0, -.9), d = P3(x1, 0, .9), e = P3(x0, 0, .9); c.beginPath(); c.moveTo(a[0], a[1]); [b, d, e, a].forEach(q => c.lineTo(q[0], q[1])); c.stroke(); });
    c.fillStyle = '#f5f5f0'; c.beginPath(); [[-.216, 0], [.216, 0], [.216, -.216], [0, -.43], [-.216, -.216]].forEach(([x, z], i) => { const q = P3(x, 0, z + .2); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.fill();
  }); }
  function pitcher(c, k) {   // k: 0 standing → 1 release
    const base = P3(0, 0, 18.4), s = base[2], X = base[0], Y = base[1], u = s * .95;
    const lean = Math.sin(Math.min(1, k) * Math.PI) * .25, arm = k < .6 ? -2.4 + k * 1.2 : -1.7 + (k - .6) * 7.5;
    c.strokeStyle = '#e9edf2'; c.lineCap = 'round'; c.lineWidth = Math.max(2, u * .16);
    const hip = [X, Y - u * .95], sh = [X + lean * u, Y - u * 1.55];
    c.beginPath(); c.moveTo(X - u * .2, Y); c.lineTo(hip[0], hip[1]); c.lineTo(X + u * .22 + (k > .4 ? u * .25 : 0), Y - (k > .2 && k < .6 ? u * .5 : 0)); c.stroke();
    c.lineWidth = Math.max(3, u * .3); c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.stroke();
    c.lineWidth = Math.max(2, u * .12); c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(sh[0] + Math.cos(arm) * u * .7, sh[1] + Math.sin(arm) * u * .7); c.stroke();
    c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(sh[0] + u * .35, sh[1] + u * .3); c.stroke();
    c.fillStyle = '#e9edf2'; c.beginPath(); c.arc(sh[0] + lean * u * .3, sh[1] - u * .3, u * .2, 0, TAU); c.fill(); c.fillStyle = '#1d3a8a'; c.fillRect(sh[0] - u * .22, sh[1] - u * .48, u * .44, u * .12); }
  function fieldView() { return off(c => {
    const gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#040814'); gr.addColorStop(1, '#0e1a2c'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const arc = (dist, y) => { const out = []; for (let a = -45; a <= 45; a += 3) { const d = dist(a) / 3.281, r = a * Math.PI / 180; out.push(PO(d * Math.sin(r), y, d * Math.cos(r))); } return out; };
    const st_ = arc(a => fence(a) + 60, 18); c.fillStyle = '#1b2333'; c.beginPath(); const w = arc(fence, 3); c.moveTo(w[0][0], w[0][1]); st_.forEach(p => c.lineTo(p[0], p[1])); w.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.fill();
    for (let i = 0; i < 500; i++) { const a = rnd(-45, 45), d = (fence(a) + rnd(8, 58)) / 3.281, r = a * Math.PI / 180, p = PO(d * Math.sin(r), 3 + (d - fence(a) / 3.281) * .25, d * Math.cos(r)); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 70)}%,.5)`; c.fillRect(p[0], p[1], 1.6, 1.6); }
    const gF = arc(fence, 0); c.fillStyle = '#257a3d'; c.beginPath(); const hp = PO(0, 0, 0); c.moveTo(hp[0], hp[1]); gF.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    c.fillStyle = '#9b6b43'; c.beginPath(); c.moveTo(hp[0], hp[1]); arc(() => 95 * 1.0 + 60, 0).forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    c.fillStyle = '#257a3d'; c.beginPath(); [[0, 0], [19.4, 19.4], [0, 38.8], [-19.4, 19.4]].map(([x, z]) => PO(x * .78, 0, z * .78 + 4.3)).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    c.fillStyle = '#fff'; [[19.4, 19.4], [0, 38.8], [-19.4, 19.4], [0, 0]].forEach(([x, z]) => { const p = PO(x, 0, z); c.fillRect(p[0] - 2, p[1] - 1.5, 4, 3); });
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; [-1, 1].forEach(k => { const e = PO(k * fence(45) / 3.281 * Math.sin(Math.PI / 4), 0, fence(45) / 3.281 * Math.cos(Math.PI / 4)); c.beginPath(); c.moveTo(hp[0], hp[1]); c.lineTo(e[0], e[1]); c.stroke(); });
    c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); w.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    [[-45, '330'], [-22, '375'], [0, '400'], [22, '375'], [45, '330']].forEach(([a, s]) => { const d = fence(a) / 3.281, r = a * Math.PI / 180, p = PO(d * Math.sin(r), 4.5, d * Math.cos(r)); txt(c, s, p[0], p[1], { s: 10, c: '#ffd166', w: 700 }); });
  }); }
  g.draw = c => { if (!st) return;
    if (st.fl && st.ph === 'flight' || (st.fl && st.ph === 'result')) { if (!bgF || !bgF.width) bgF = fieldView(); c.drawImage(bgF, 0, 0, G.W, G.H); const fl = st.fl, k = cl((fl.t - .15) / (fl.dur - .4), 0, 1), n = Math.max(1, Math.floor(k * fl.pts.length));
      c.strokeStyle = fl.hr ? 'rgba(255,209,102,.8)' : 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < n; i++) { const p = PO(...fl.pts[i]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
      const q = fl.pts[n - 1], p = PO(...q), sh = PO(q[0], 0, q[2]); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(sh[0], sh[1], 4, 1.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 3.5, 0, TAU); c.fill();
      if (k >= 1) txt(c, fl.dist + ' ft', p[0], p[1] - 16, { s: 15, w: 800, c: fl.hr ? '#ffd166' : '#fff', sh: 1 });
    } else {
      if (!bg || !bg.width) bg = park(); c.drawImage(bg, 0, 0, G.W, G.H);
      const z1 = P3(-.216, 1.07, 0), z2 = P3(.216, .5, 0); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.strokeRect(z1[0], z1[1], z2[0] - z1[0], z2[1] - z1[1]); c.setLineDash([]);
      pitcher(c, st.ph === 'windup' ? 1 - st.t / 1.15 : st.ph === 'pitch' ? 1 : 0);
      const p = st.p; if (p && st.ph === 'pitch' && G.diff < 2 && !st.sw) { const left = (p.T - p.t) / st.ts - .15, z1 = P3(-.216, 1.07, 0), z2 = P3(.216, .5, 0), mx = (z1[0] + z2[0]) / 2, my = (z1[1] + z2[1]) / 2, R0 = Math.abs(z2[0] - z1[0]) * .75;
        if (left > -.1) { const R = R0 + Math.max(0, left) * G.W * .55, ok = Math.abs(left) < .09; c.strokeStyle = ok ? '#7dffb0' : 'rgba(255,209,102,.75)'; c.lineWidth = ok ? 5 : 3; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.stroke(); if (ok) txt(c, 'SWING!', mx, my - R - 10, { s: 18, w: 900, c: '#7dffb0', sh: 1 }); } }   /* the timing ring (Easy and Normal) */
      if (p && st.ph === 'pitch') { st.trail = st.trail || []; st.trail.push([p.x, p.y, p.z]); if (st.trail.length > 9) st.trail.shift(); st.trail.forEach((q, i) => { const [x, y, s2] = P3(...q); c.fillStyle = 'rgba(255,255,255,' + (i / 9 * .35) + ')'; c.beginPath(); c.arc(x, y, Math.max(1.5, s2 * .037), 0, TAU); c.fill(); }); } else st.trail = [];
      if (p && p.z > -1.2 && st.ph === 'pitch') { const [x, y, s] = P3(p.x, p.y, p.z), r = Math.max(2.4, s * .045), sh = P3(p.x, 0, p.z);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .35, 0, 0, TAU); c.fill();
        const gl = c.createRadialGradient(x, y, 0, x, y, r * 3); gl.addColorStop(0, 'rgba(255,255,255,.5)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
        c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (r > 4) { c.strokeStyle = '#d23'; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.arc(x - r * .9, y, r * .7, -1, 1); c.stroke(); c.beginPath(); c.arc(x + r * .9, y, r * .7, Math.PI - 1, Math.PI + 1); c.stroke(); } }
      { /* the bat: always in view, cocked and ready, and a big barrel through the zone when you swing */
        const a = st.sw ? st.sw.a : 0, ang = st.sw ? -2.6 + a * 3.4 : -2.35 + Math.sin(G.t * 2) * .03, ox = G.W * .8, oy = G.H * .98, L = G.W * .82, wB = Math.max(16, G.W * .055), wH = wB * .32;
        c.save(); c.globalAlpha = st.sw ? 1 - Math.max(0, a - .75) / .25 : .95; c.translate(ox, oy); c.rotate(ang);
        if (st.sw && a < .9) { c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, -.5, 0); c.fill(); }   /* swing blur */
        const gr = c.createLinearGradient(0, -wB, 0, wB); gr.addColorStop(0, '#e6b77a'); gr.addColorStop(.45, '#c58a4f'); gr.addColorStop(1, '#6e4220'); c.fillStyle = gr;
        c.beginPath(); c.moveTo(0, -wH); c.bezierCurveTo(L * .35, -wH, L * .5, -wB, L * .72, -wB); c.lineTo(L * .97, -wB); c.quadraticCurveTo(L * 1.02, 0, L * .97, wB); c.lineTo(L * .72, wB); c.bezierCurveTo(L * .5, wB, L * .35, wH, 0, wH); c.fill();
        c.fillStyle = '#3a2412'; c.beginPath(); c.ellipse(0, 0, wH * 1.6, wH * 1.6, 0, 0, TAU); c.fill(); c.fillStyle = '#222'; c.fillRect(L * .04, -wH * 1.05, L * .22, wH * 2.1);   /* knob and grip tape */
        [L * .08, L * .19].forEach((x, i) => { c.fillStyle = i ? '#e8e8ec' : '#1f3d8a'; c.beginPath(); c.ellipse(x, 0, wB * .62, wB * .85, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.stroke(); });   /* your batting gloves */
        c.restore(); }
      if (p && st.ph !== 'windup') txt(c, p.k.n + ' · ' + Math.round(p.mph) + ' mph', G.W / 2, 120, { s: 13, w: 700, c: 'rgba(255,255,255,.8)' });
    }
    if (st.game) { scoreHud(c, ['RUNS', st.runs, '#ffd166'], ['INNING', Math.min(3, st.inn) + ' / 3']);
      const bx = G.W / 2, by = 76, d = 11; [[d, 0], [0, -d], [-d, 0]].forEach(([x, y], i) => { c.save(); c.translate(bx + x, by + y); c.rotate(Math.PI / 4); c.fillStyle = st.bases[i] ? '#ffd166' : 'rgba(255,255,255,.15)'; c.fillRect(-5, -5, 10, 10); c.restore(); });
      txt(c, st.balls + '-' + st.strikes + ' · ' + st.outs + ' out' + (st.outs === 1 ? '' : 's'), bx, by + 26, { s: 12, w: 800, c: 'rgba(255,255,255,.85)' }); }
    else scoreHud(c, ['HOME RUNS', st.hr, '#ffd166'], ['OUTS', st.outs + ' / 10', st.outs >= 8 ? '#ff8a8a' : '#fff']);
    banner(c, st.ban); };
  g.test = { get st() { return st; }, fly, newPitch, swing };
  return g;
})();

