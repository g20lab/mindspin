/* ======================= Horseshoes =======================
   A sand pit on the lawn with a steel stake in the middle. Ten horseshoes: pitch each one underarm so it lands round the
   stake (a ringer, 3 points) or close to it (inside a shoe's width, 1 point). The shoe turns over in the air and skids a
   little when it lands, so aim a touch short. A clang on the stake, a chord for a ringer.
   Aim and throw just like Ring Toss: point the phone at the pit and flick it (Motion), or finger on the pit and swipe up (Touch). */
const shoes = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Z0 = 2.4, Y0 = 1.5, SZ = 7.2, SH = .38;   /* the thrower's eye; the stake is 7.2 m away and 38 cm tall */
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cx + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toGround = (sx, sy) => { const z = Z0 + f * Y0 / Math.max(1, sy - hor); return [(sx - cx) * (z - Z0) / f, z]; };
  const g = { recentre: true, id: 'shoes', n: 'Horseshoes', hue: '#c98b4a', ic: 'gshoe', line: 'Ten horseshoes, one stake. Ring it.',
    tag: 'A sand pit, a steel stake and ten horseshoes. Land one round the stake for a ringer (3 points) or within a shoe’s width for 1. The shoe skids a little when it lands, so aim a touch short.',
    how: { touch: 'Put your finger on the pit where you want the shoe to land (the sight sits above it), then swipe up to pitch: a quicker swipe goes further.', motion: 'Point the phone at the stake: turn it left and right, tip it up to throw further. Then flick it forward to pitch.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ ring: .2, close: .42, err: .12, jit: .05, skid: .12 }, { ring: .14, close: .32, err: .2, jit: .08, skid: .2 }, { ring: .1, close: .26, err: .28, jit: .12, skid: .28 }][KM() ? 0 : G.diff];
  g.lay = () => { f = Math.min(G.W * 2.6, G.H * 1.3); hor = G.H * .3; cx = G.W / 2; bg = null; };
  g.start = () => { st = { left: 10, sc: 0, ringers: 0, fly: null, down: [], aim: null, ban: null, over: false, pops: [], sp: [] }; };
  const sight = () => G.mode === 'motion' ? [MO.px * 1.1, SZ + MO.py * 2.2] : st.aim ? toGround(st.aim[0], st.aim[1]) : null;
  function pitch(x, z, r) { if (st.fly || st.over || st.left <= 0) return; const d = D(); st.left--; z += cl((r - 1) * d.err * 3, -1.6, 1.6) + rnd(-d.jit, d.jit); x += rnd(-d.jit, d.jit);
    st.fly = { x, z, x0: .25, y0: 1.0, z0: 2.9, tx: x, tz: z, t: 0, T: .9, rot: 0, yaw: rnd(-.6, .6) }; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch') st.aim = [p.x, p.y - 60]; };
  g.move = p => { if (G.mode === 'touch' && st.aim) st.aim = [p.x, p.y - 60]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st.aim) return; const [x, z] = toGround(st.aim[0], st.aim[1]); st.aim = null; if (!sw || sw.dy > -30) return; pitch(x, z, calib('hs_t', -sw.vy / G.H, 2.2)); };
  g.flick = pk => { const a = sight(); if (a) pitch(a[0], a[1], calib('hs_m', pk.m, 460)); };
  function settle(s) { const d = D(), dist = Math.hypot(s.x, s.z - SZ); let pts = 0, msg, col;
    if (dist < d.ring) { pts = 3; st.ringers++; s.ring = true; s.x = 0; s.z = SZ; msg = 'RINGER! +3'; col = '#ffd166'; SFX.ding(1); SFX.cheer(.7); if (MUS.M.on) MUS.chordHere(KIT.harp ? 'harp' : 'piano', { roll: true, gain: 1, fk: 'hs' }); buzz([20, 30, 40]); }
    else if (dist < d.close) { pts = 1; msg = 'Close +1'; col = '#7dffb0'; SFX.ding(.5); buzz(20); }
    else { msg = s.z < SZ ? 'Short' : 'Long'; col = '#ff9a9a'; SFX.thud(.4); }
    st.sc += pts; st.ban = mkBanner(msg, col, { z: pts === 3 ? 32 : 26, d: 1.1, y: G.H * .2 }); st.pops.push({ x: s.x, z: s.z, t: 0, s: Math.round(dist * 100) + ' cm' });
    for (let i = 0; i < 12; i++) st.sp.push({ x: s.x, z: s.z, vx: rnd(-.6, .6), vz: rnd(-.6, .6), vy: rnd(.4, 1.2), y: 0, t: 0 });
    if (st.left <= 0 && !st.over) { st.over = true; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.ringers + ' ringer' + (st.ringers === 1 ? '' : 's') + ' from 10 shoes.', score: st.sc }), 1300); } }
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    if (st.fly) { const b = st.fly; b.t += dt; const k = Math.min(1, b.t / b.T); b.x = lerp(b.x0, b.tx, k); b.z = lerp(b.z0, b.tz, k); b.y = lerp(b.y0, 0, k) + Math.sin(k * Math.PI) * 1.4; b.rot += dt * 7;
      if (k >= 1) { st.fly = null; const s = { x: b.x, z: b.z, yaw: b.yaw, skid: D().skid * rnd(.6, 1.2), v: 1, t: 0 };   /* it skids forward a little */
        if (Math.abs(b.x) < 1 && b.z > SZ - 1.2 && b.z < SZ + 1.2) for (let i = 0; i < 10; i++) st.sp.push({ x: b.x, z: b.z, vx: rnd(-.5, .5), vz: rnd(0, .8), vy: rnd(.3, .9), y: 0, t: 0 });
        st.down.push(s); s.moving = true; SFX.thud(.5); } }
    st.down.forEach(s => { if (!s.moving) return; s.t += dt; const step = Math.min(s.skid, dt * 1.4); s.z += step; s.skid -= step;
      if (Math.hypot(s.x, s.z - SZ) < .08 && !s.clang) { s.clang = true; SFX.post(); }   /* clang on the stake */
      if (s.skid <= 0.001) { s.moving = false; settle(s); } });
    st.sp.forEach(p => { p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y = Math.max(0, p.y + p.vy * dt); p.vy -= 4 * dt; }); st.sp = st.sp.filter(p => p.t < .6);
    st.pops.forEach(q => { q.t += dt; }); st.pops = st.pops.filter(q => q.t < 1.4); };
  function scene() { return off(c => { const W = G.W, H = G.H; let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#76b9f2'); gr.addColorStop(1, '#d9efff'); c.fillStyle = gr; c.fillRect(0, 0, W, hor);
    c.fillStyle = '#5c9a4a'; c.beginPath(); c.moveTo(0, hor); for (let x = 0; x <= W; x += 20) c.lineTo(x, hor - 14 - Math.sin(x * .03) * 8 - Math.sin(x * .11) * 4); c.lineTo(W, hor); c.fill();
    gr = c.createLinearGradient(0, hor, 0, H); gr.addColorStop(0, '#6fbf56'); gr.addColorStop(1, '#3f8f37'); c.fillStyle = gr; c.fillRect(0, hor, W, H - hor);
    c.strokeStyle = 'rgba(255,255,255,.07)'; for (let z = 1; z < 30; z += 1.2) { const y = P3(0, 0, z)[1]; c.lineWidth = Math.max(1, 30 / z); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const q = [P3(-.55, 0, SZ - 1.05), P3(.55, 0, SZ - 1.05), P3(.55, 0, SZ + 1.05), P3(-.55, 0, SZ + 1.05)];   /* the sand pit in its wooden box */
    c.fillStyle = '#7a5530'; c.beginPath(); [P3(-.65, 0, SZ - 1.15), P3(.65, 0, SZ - 1.15), P3(.65, 0, SZ + 1.15), P3(-.65, 0, SZ + 1.15)].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    gr = c.createLinearGradient(0, q[2][1], 0, q[0][1]); gr.addColorStop(0, '#e8cf98'); gr.addColorStop(1, '#d8b878'); c.fillStyle = gr; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
    c.fillStyle = 'rgba(120,90,40,.25)'; for (let i = 0; i < 160; i++) { const p = P3(rnd(-.55, .55), 0, rnd(SZ - 1.05, SZ + 1.05)); c.fillRect(p[0], p[1], 1.5, 1.5); } }); }
  function shoe(c, x, y, z, yaw, tilt, col) { const [sx, sy, k] = P3(x, y, z), R = .1 * k; c.save(); c.translate(sx, sy); c.scale(1, .38 + .62 * Math.abs(Math.sin(tilt || 0))); c.rotate(yaw || 0);
    c.strokeStyle = col || '#8d949e'; c.lineWidth = Math.max(3, .045 * k); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, R, .5, Math.PI * 2 - .5 + Math.PI * 0, false); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.arc(0, 0, R * .92, 1, Math.PI * 1.5); c.stroke(); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = scene(); c.drawImage(bg, 0, 0, G.W, G.H);
    const a = !st.fly && !st.over ? sight() : null; if (a) { const [sx, sy, k] = P3(a[0], 0, a[1]); c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(sx, sy, .12 * k, .12 * k * .32, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    const items = st.down.map(s => ({ z: s.z, d: () => shoe(c, s.x, .01, s.z, s.ring ? G.t * 0 + s.yaw : s.yaw, 0, s.ring ? '#e8b923' : null) }));
    items.push({ z: SZ, d: () => { const [bx, by, k] = P3(0, 0, SZ), [, ty] = P3(0, SH, SZ), w = Math.max(2, .025 * k); const sg = c.createLinearGradient(bx - w, 0, bx + w, 0); sg.addColorStop(0, '#5d646e'); sg.addColorStop(.4, '#e7ebef'); sg.addColorStop(1, '#3d434b'); c.fillStyle = sg; c.fillRect(bx - w / 2, ty, w, by - ty); } });
    items.sort((p, q) => q.z - p.z).forEach(o => o.d());
    st.sp.forEach(p => { const [sx, sy] = P3(p.x, p.y, p.z); c.fillStyle = 'rgba(210,180,120,' + (1 - p.t / .6) + ')'; c.fillRect(sx, sy, 2.5, 2.5); });
    if (st.fly) { const b = st.fly; const [gx, gy, gk] = P3(b.x, 0, b.z); c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(gx, gy, .1 * gk, .03 * gk, 0, 0, TAU); c.fill(); shoe(c, b.x, b.y, b.z, b.yaw + b.rot * .15, b.rot); }
    st.pops.forEach(q => { const [sx, sy] = P3(q.x, .3, q.z); txt(c, q.s, sx, sy - q.t * 20, { s: 14, w: 800, c: 'rgba(255,255,255,' + (1 - q.t / 1.4) + ')', sh: 1 }); });
    for (let i = 0; i < st.left; i++) { c.save(); c.translate(24 + i * 22, G.H - 30); c.strokeStyle = '#8d949e'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 7, .5, TAU - .5); c.stroke(); c.restore(); }
    if (!st.fly && !st.over) txt(c, G.mode === 'motion' ? 'Point at the stake (tip up to throw further), flick to pitch' : 'Finger on the pit to aim, swipe up to pitch', G.W / 2, G.H - 56, { s: KM() ? 16 : 13, w: 700, c: 'rgba(255,255,255,.9)', sh: 1 });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['SHOES', st.left]); banner(c, st.ban); };
  g.test = { get st() { return st; }, pitch, P3 };
  return g;
})();
