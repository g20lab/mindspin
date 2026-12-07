/* ======================= 5. Bowling ======================= */
const bowl = (() => {
  const LW = .53, LZ = 18.29, BR = .109, PR = .06, MB = 7, MPN = 1.55, CYc = 1.05, PHc = .085; let f = 600, st = null;
  const PO = (x, y, z) => { const Yc = y - CYc, Zc = z - st.camZ, zc = Math.max(.1, Zc * Math.cos(PHc) - Yc * Math.sin(PHc)), yc = Yc * Math.cos(PHc) + Zc * Math.sin(PHc); return [G.W / 2 + f * x / zc, G.H * .43 - f * yc / zc, f / zc]; };
  const g = { recentre: true, id: 'bowl', n: 'Bowling', hue: '#c08bff', ic: 'gpin', line: 'Ten frames, ten pins, real scoring.',
    tag: 'A full game of ten frames with strikes, spares and the tenth-frame bonus. The pocket is just right of the head pin.',
    how: { touch: 'Slide the ball left or right to line up, then swipe up to roll. Swipe faster for speed; curve your swipe to hook the ball.', motion: 'Lean the phone left or right to step along the line, turn it to aim at the pins, then swing it forward like a bowling arm. Swing harder for speed; roll your wrist as you let go to hook it.' },
    best: { fmt: b => 'High score: ' + b, better: (a, b) => a > b } };
  g.lay = () => { f = G.W * 1.55; };
  const PINS = () => { const out = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) out.push({ x: (i - r / 2) * .3048, z: LZ + r * .264, vx: 0, vz: 0, up: true, gone: false, fall: 0, fd: 0, x0: (i - r / 2) * .3048, z0: LZ + r * .264, hit: false }); return out; };
  g.start = () => { st = { rolls: [], frame: 0, roll: 0, pins: PINS(), ball: null, bx: .06, camZ: -3, ph: 'aim', t: 0, ban: null, drag: null, rolled: 0 }; };
  function throwBall(V, ang, spin) { if (st.ph !== 'aim') return; const pocket = Math.atan2(.07 - st.bx, LZ - .2); ang = cl(lerp(ang, pocket, [.7, .45, .15][G.diff]), -.03, .03); spin *= [.4, .7, 1][G.diff]; st.ball = { x: st.bx, z: .2, vx: Math.sin(ang) * V, vz: Math.cos(ang) * V, spin, gutter: false, rot: 0 }; st.ph = 'roll'; st.t = 0; st.hitT = null; st.standBefore = st.pins.filter(p => p.up && !p.gone).length; SFX.thud(.7); buzz(10); }
  g.down = p => { st.drag = { p, bx: st.bx }; };
  g.move = p => { if (!st.drag || st.ph !== 'aim') return; const d = st.drag; if (Math.abs(p.y - d.p.y) < 30) st.bx = cl(d.bx + (p.x - d.p.x) / G.W * 1.1, -.44, .44); };
  g.up = (p, sw) => { if (!st.drag || st.ph !== 'aim') return; st.drag = null; if (G.mode !== 'touch' || sw.dy > -50 || sw.vy > -250) return; const u = -sw.vy / G.H;
    throwBall(cl(5.5 + u * 1.5, 5.5, 10.5), Math.atan2(sw.vx, -sw.vy) * [.05, .08, .11][G.diff], cl(sw.curve, -.4, .4) * 5); };
  g.flick = pk => { if (st.ph !== 'aim') return; const r = calib('bowl_m', pk.m, 480); throwBall(cl(5.5 + 3.2 * r, 5.5, 10.5), yawBefore(380) * .03, cl(twist(pk) * 2.2, -2, 2)); };   /* the aim is the tilt from before the swing began; the swing itself twists the phone */
  function coll(a, ra, ma, b, rb, mb, e) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), R = ra + rb; if (d >= R || d === 0) return 0; const nx = dx / d, nz = dz / d, ov = R - d, tm = ma + mb;
    a.x -= nx * ov * mb / tm; a.z -= nz * ov * mb / tm; b.x += nx * ov * ma / tm; b.z += nz * ov * ma / tm; const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv >= 0) return 0;
    const j = -(1 + e) * rv / (1 / ma + 1 / mb); a.vx -= j * nx / ma; a.vz -= j * nz / ma; b.vx += j * nx / mb; b.vz += j * nz / mb; return -rv; }
  const knock = (p, imp) => { p.hit = true; if (p.up && imp > .3) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); } };
  function frames(rolls) {   // standard ten-pin scoring: marks for each box and the running total where it is known
    const F = []; let i = 0, tot = 0;
    for (let f2 = 0; f2 < 10; f2++) { const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2], fr = { m: [], s: null }; if (a == null) { F.push(fr); continue; }
      if (f2 < 9) { if (a === 10) { fr.m = ['X']; if (b != null && c != null) fr.s = tot += 10 + b + c; i += 1; }
        else { fr.m = [a ? String(a) : '–']; if (b != null) { fr.m.push(a + b === 10 ? '/' : b ? String(b) : '–'); if (a + b === 10) { if (c != null) fr.s = tot += 10 + c; } else fr.s = tot += a + b; } i += 2; } }
      else { const r = rolls.slice(i), mk = v => v === 10 ? 'X' : v ? String(v) : '–';
        r.forEach((v, k) => { let m = mk(v); if (k === 1 && r[0] !== 10 && r[0] + v === 10) m = '/'; if (k === 2 && r[0] === 10 && r[1] !== 10 && r[1] + v === 10) m = '/'; fr.m.push(m); });
        const need = r[0] === 10 || r[0] + r[1] === 10 ? 3 : 2; if (r.length >= need) fr.s = tot += r.slice(0, need).reduce((x, y) => x + y, 0); }
      F.push(fr); }
    return F; }
  function finishRoll() {
    const down = st.standBefore - st.pins.filter(p => p.up && !p.gone).length; st.rolls.push(down); st.rolled++;
    const tenth = st.frame === 9, r = st.roll, first = tenth ? st.rolls.slice(st.rolls.length - r - 1) : null;
    let msg, col = '#fff', reset = false, next = false;
    if (down === st.standBefore && st.standBefore === 10) { msg = 'STRIKE!'; col = '#ffd166'; SFX.cheer(1.3); SFX.horn(); buzz(60); st.shake = 1; }
    else if (down === st.standBefore && (r === 1 || (tenth && r === 2))) { msg = 'SPARE!'; col = '#9fe3a0'; SFX.cheer(.6); buzz(25); }
    else if (st.ball.gutter && down === 0) { msg = 'Gutter ball'; col = '#ff9a9a'; } else msg = down + ' pin' + (down === 1 ? '' : 's');
    if (!tenth) { if (r === 0 && down === 10) next = true; else if (r === 1) next = true; else st.roll = 1; }
    else { const rs = first; if (r === 0) { st.roll = 1; if (down === 10) reset = true; } else if (r === 1) { if (rs[0] === 10 || rs[0] + rs[1] === 10) { st.roll = 2; if (st.pins.every(p => !p.up || p.gone)) reset = true; } else next = true; } else next = true; }
    if (r === 0 && st.standBefore === 10 && down < 10 && !tenth) { const lf = st.pins.filter(p => p.up && !p.gone).map(p => st.pins.indexOf(p)); if (!lf.includes(0) && lf.length >= 2) { const xs = lf.map(i => st.pins[i].x0); if (Math.max(...xs) - Math.min(...xs) > .5) msg += ' · split'; } }
    st.ban = mkBanner(msg, col, { d: 1.5, y: G.H * .3 }); st.ph = 'sweep'; st.t = 1.6; st.after = next ? 'next' : reset ? 'reset' : 'keep'; }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); const b = st.ball;
    if (G.mode === 'motion' && st.ph === 'aim' && !st.drag && Math.abs(MO.tx) > .18) st.bx = cl(st.bx + (MO.tx - Math.sign(MO.tx) * .18) * dt * .38, -.44, .44);   /* lean the phone to step along the line */
    const tgtZ = b && st.ph === 'roll' ? Math.min(10.2, b.z - 4) : st.ph === 'sweep' ? 10.2 : -3; st.camZ = lerp(st.camZ, Math.max(-3, tgtZ), Math.min(1, dt * (st.ph === 'aim' ? 4 : 2.2)));
    if (st.ph === 'sweep') { st.t -= dt; if (st.t <= 0) { const a = st.after; st.ball = null; st.ph = 'aim';
        if (a === 'next') { st.frame++; st.roll = 0; st.pins = PINS(); if (st.frame >= 10 && !st.ended) { st.ended = true; const tot = frames(st.rolls)[9].s; G.end({ head: tot + ' points', sub: st.rolls.filter((v, i) => v === 10).length + ' strikes', score: tot }); } }
        else if (a === 'reset') st.pins = PINS(); else st.pins = st.pins.filter(p => p.up && !p.gone).map(p => Object.assign(p, { vx: 0, vz: 0, hit: false, x0: p.x, z0: p.z })); } return; }
    if (st.ph !== 'roll') return; st.t += dt; const n = 10, h = dt / n, ps = st.pins;
    for (let i = 0; i < n; i++) {
      if (b.z > 11 && b.z < LZ - .2 && !b.gutter) b.vx += b.spin * h; const sp = Math.hypot(b.vx, b.vz); b.x += b.vx * h; b.z += b.vz * h; b.rot += sp * h / BR;
      if (G.diff === 0 && Math.abs(b.x) > LW - BR && Math.sign(b.vx) === Math.sign(b.x)) { b.vx = -b.vx * .6; SFX.thud(.3); }   /* Easy: bumpers in the gutters */
      if (!b.gutter && Math.abs(b.x) > LW) { b.gutter = true; b.x = Math.sign(b.x) * (LW + .07); b.vx = 0; SFX.thud(.4); }
      ps.forEach(p => { if (p.gone) return; if (!b.gutter && b.z < LZ + 1.2) { const imp = coll(b, BR, MB, p, PR, MPN, .75); if (imp) { const sd = rnd(-1, 1) * imp * .6; p.vx += sd; knock(p, imp); if (st.hitT == null) { st.hitT = st.t; st.shake = Math.min(1, imp / 6); SFX.strikeHit(Math.min(1, imp / 7)); buzz(35); } } }
        p.x += p.vx * h; p.z += p.vz * h; const s2 = Math.hypot(p.vx, p.vz); if (s2 > 0) { const k = Math.max(0, s2 - 2 * h) / s2; p.vx *= k; p.vz *= k; } });
      for (let a = 0; a < ps.length; a++) for (let c = a + 1; c < ps.length; c++) { const A = ps[a], C = ps[c]; if (A.gone || C.gone) continue; const imp = coll(A, PR + (A.up ? 0 : .04), MPN, C, PR + (C.up ? 0 : .04), MPN, .7); if (imp) { knock(A, imp); knock(C, imp); if (imp > .8 && Math.random() < .3) SFX.pins(1); } }
      ps.forEach(p => { if (!p.gone && (p.z > LZ + 1 || Math.abs(p.x) > LW + .06 || p.z < LZ - 2)) { p.gone = true; } if (p.up && Math.hypot(p.x - p.x0, p.z - p.z0) > .045) { p.up = false; p.fd = Math.atan2(p.vx, p.vz); } });
    }
    ps.forEach(p => { if (!p.up && !p.gone) p.fall = Math.min(1, p.fall + dt * 4); });
    if (Math.random() < dt * 6 && b.z < LZ) SFX.roll(Math.min(1, Math.hypot(b.vx, b.vz) / 9));
    const still = ps.every(p => p.gone || Math.hypot(p.vx, p.vz) < .05);
    if ((b.z > LZ + 1.1 || st.t > 6) && (still || (st.hitT != null && st.t - st.hitT > 2.6) || st.t > 8)) finishRoll();
  };
  function lane(c) { const sky = c.createLinearGradient(0, 0, 0, G.H); sky.addColorStop(0, '#0a0814'); sky.addColorStop(1, '#14101f'); c.fillStyle = sky; c.fillRect(0, 0, G.W, G.H);
    const quad = (x0, x1, z0, z1, col) => { const a = PO(x0, 0, z0), b = PO(x1, 0, z0), d = PO(x1, 0, z1), e = PO(x0, 0, z1); c.fillStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); [b, d, e].forEach(q => c.lineTo(q[0], q[1])); c.fill(); };
    const zs = Math.max(-4, st.camZ + .3);
    const mk = PO(0, 1.5, LZ + 1.2), mk2 = PO(0, .45, LZ + 1.2), wl = PO(-1.6, 0, LZ + 1.2), wr = PO(1.6, 0, LZ + 1.2);
    const gr = c.createLinearGradient(0, mk[1], 0, mk2[1]); gr.addColorStop(0, '#2b1458'); gr.addColorStop(1, '#0f0a20'); c.fillStyle = gr; c.fillRect(wl[0], mk[1], wr[0] - wl[0], mk2[1] - mk[1]);
    txt(c, 'MINDSPIN LANES', mk[0], (mk[1] + mk2[1]) / 2, { s: Math.max(8, mk[2] * .16), w: 900, c: 'rgba(214,170,255,.85)' });
    c.fillStyle = '#050307'; const pit = PO(0, .45, LZ + 1.2), pit2 = PO(0, 0, LZ + .95); c.fillRect(wl[0], pit[1], wr[0] - wl[0], Math.max(2, pit2[1] - pit[1]));
    quad(-LW - .14, LW + .14, Math.max(zs, -4), LZ + .95, '#1a1a1f'); [-1, 1].forEach(s => quad(s < 0 ? -LW - .13 : LW, s < 0 ? -LW : LW + .13, Math.max(zs, 0), LZ + .95, '#2c2f36'));
    quad(-LW, LW, Math.max(zs, 0), LZ - .4, '#d9a86a'); quad(-LW, LW, LZ - .4, LZ + .95, '#e8c090'); if (zs < 0) quad(-LW - .14, LW + .14, zs, 0, '#c99a62');
    c.strokeStyle = 'rgba(110,60,20,.18)'; c.lineWidth = 1; for (let k = -19; k <= 19; k += 3) { const x = k * .0266, a = PO(x, 0, Math.max(zs, 0)), b = PO(x, 0, LZ + .95); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const fl = PO(-LW, 0, 0), fr = PO(LW, 0, 0); if (fl[2] < 4000) { c.strokeStyle = '#d33'; c.lineWidth = Math.max(1, fl[2] * .015); c.beginPath(); c.moveTo(fl[0], fl[1]); c.lineTo(fr[0], fr[1]); c.stroke(); }
    c.fillStyle = 'rgba(80,30,10,.55)'; for (let k = -3; k <= 3; k++) { const x = k * 5 * .0266, a = PO(x, 0, 4.4), b = PO(x - .03, 0, 4.75), d = PO(x + .03, 0, 4.75); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.fill(); }
    const sh = c.createLinearGradient(0, PO(0, 0, LZ + .9)[1], 0, G.H); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.07)'); c.fillStyle = sh; c.fillRect(0, 0, G.W, G.H); }
  function pin(c, p) { const [x, y, s] = PO(p.x, 0, p.z), H = .38 * s, W = .06 * s; if (s < 1) return;
    c.save(); c.translate(x, y); if (!p.up) { const k = p.fall, side = Math.sin(p.fd) >= 0 ? 1 : -1; c.rotate(side * k * 1.45); c.globalAlpha = 1 - Math.max(0, k - .7) * .3; }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 0, W * 1.1, W * .35, 0, 0, TAU); c.fill();
    const gr = c.createLinearGradient(-W, 0, W, 0); gr.addColorStop(0, '#cfd3da'); gr.addColorStop(.4, '#ffffff'); gr.addColorStop(1, '#b8bcc4'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(-W * .55, 0); c.bezierCurveTo(-W * 1.05, -H * .2, -W * 1.05, -H * .42, -W * .42, -H * .62); c.bezierCurveTo(-W * .3, -H * .7, -W * .62, -H * .86, -W * .5, -H * .93); c.bezierCurveTo(-W * .4, -H * 1.02, W * .4, -H * 1.02, W * .5, -H * .93);
    c.bezierCurveTo(W * .62, -H * .86, W * .3, -H * .7, W * .42, -H * .62); c.bezierCurveTo(W * 1.05, -H * .42, W * 1.05, -H * .2, W * .55, 0); c.closePath(); c.fill();
    c.fillStyle = '#d6223a'; c.fillRect(-W * .36, -H * .72, W * .72, H * .03); c.fillRect(-W * .38, -H * .67, W * .76, H * .03); c.restore(); }
  function ballD(c, b) { const [x, y, s] = PO(b.x, BR, b.z), r = Math.max(2, s * BR); c.fillStyle = 'rgba(0,0,0,.35)'; const sh = PO(b.x, 0, b.z); c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .3, 0, 0, TAU); c.fill();
    const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#e9c4ff'); gr.addColorStop(.45, '#8b3fd9'); gr.addColorStop(1, '#2d0d52'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const ro = b.rot || 0; c.fillStyle = 'rgba(10,0,20,.8)'; [[0, -.45], [-.18, -.15], [.18, -.15]].forEach(([dx, dy]) => { const yy = y + (dy * Math.cos(ro)) * r, vis = Math.cos(ro) > -.2; if (vis) { c.beginPath(); c.arc(x + dx * r, yy, r * .1, 0, TAU); c.fill(); } }); }
  g.draw = c => { if (!st) return; st.shake = Math.max(0, (st.shake || 0) - 1 / 30); c.save(); if (st.shake) c.translate(rnd(-1, 1) * st.shake * 7, rnd(-1, 1) * st.shake * 5); lane(c); const b = st.ball || (st.ph === 'aim' ? { x: st.bx, z: .2, rot: 0 } : null);
    const items = st.pins.filter(p => !p.gone).map(p => ({ z: p.z, d: () => pin(c, p) })); if (b) items.push({ z: b.z, d: () => ballD(c, b) }); items.sort((a, q) => q.z - a.z).forEach(it => it.d());
    if (st.ph === 'aim') { const a = PO(st.bx, 0, .5), q = PO(st.bx + (G.mode === 'motion' ? (MO.yaw || 0) / 28 * .03 * 18 : 0), 0, LZ); c.setLineDash([4, 8]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]);
      txt(c, G.mode === 'motion' ? 'Slide to line up · swing the phone to roll' : 'Slide to line up · swipe up to roll', G.W / 2, G.H - 36, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' }); }
    const F = frames(st.rolls), w = (G.W - 16) / 10, y0 = 52; c.font = FONT(700, 11);
    F.forEach((fr, i) => { const x = 8 + i * w; c.fillStyle = i === st.frame ? 'rgba(192,139,255,.28)' : 'rgba(255,255,255,.07)'; c.fillRect(x + 1, y0, w - 2, 44); c.strokeStyle = 'rgba(255,255,255,.18)'; c.strokeRect(x + 1, y0, w - 2, 44);
      txt(c, String(i + 1), x + 6, y0 + 8, { s: 8, a: 'left', c: 'rgba(255,255,255,.45)' }); txt(c, fr.m.join(' '), x + w - 4, y0 + 11, { s: 11, a: 'right', c: '#fff', w: 800 }); if (fr.s != null) txt(c, String(fr.s), x + w / 2, y0 + 31, { s: 13, w: 800, c: '#ffd166' }); });
    c.restore(); banner(c, st.ban); };
  g.test = { get st() { return st; }, throwBall, frames };
  return g;
})();

