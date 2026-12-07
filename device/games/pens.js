/* ======================= 4. Penalty Shootout ======================= */
const pens = (() => {
  const GZ = 11, GW2 = 3.66, GH = 2.44, BR = .11, Z0 = -3.6, Y0 = 1.5; let f = 600, hor = 350, cxs = 200, bg = null, st = null;
  const P3 = (x, y, z) => { const d = Math.max(.05, z - Z0); return [cxs + f * x / d, hor - f * (y - Y0) / d, f / d]; };
  const toGoal = (sx, sy) => { const d = GZ - Z0; return [(sx - cxs) * d / f, Y0 + (hor - sy) * d / f]; };
  const g = { recentre: true, id: 'pens', n: 'Penalty Shootout', hue: '#5fd38d', ic: 'ggoal', line: 'Five kicks each against the computer. Score, then save.',
    modes: [
      { n: 'Shootout', tag: 'Five penalties each, then sudden death. You take one, then you go in goal for theirs.', best: { fmt: b => 'Shootouts won: ' + b, better: (a, b) => a > b } },
      { n: 'Practice shooting', tag: 'Ten penalties in a row against the keeper. Work the corners, bend it, find your power.', best: { fmt: b => 'Best: ' + b + ' goals from 10', better: (a, b) => a > b } },
      { n: 'Practice in goal', tag: 'Ten penalties to save. Watch the striker, then throw yourself at the ball: post to post, and up into the top corners.', best: { fmt: b => 'Best: ' + b + ' saves from 10', better: (a, b) => a > b } }],
    how: { touch: 'Shooting: swipe from the ball towards the goal; a faster swipe goes higher, and a curved swipe bends the ball. Saving: tap where you want to dive, as soon as the ball is struck.',
      motion: 'Shooting: point the phone where you want it to go (tip it up for height), then flick it to strike; roll your wrist as you flick to bend it, and flick too hard and it flies over. Saving: sway with the phone to shuffle across your line, then the moment it’s struck, jerk the phone to dive: tilt it left or right to throw yourself to that post, and jerk it up to jump. Up and tilted takes you into the top corner.' } };
  g.lay = () => { f = Math.min(G.W * 1.7, G.H * .95); hor = G.H * .4; cxs = G.W / 2; bg = null; };
  const KEEP = () => ({ x: 0, y: 1.25, tx: 0, ty: 1.25, go: false, t: 0 });
  g.start = () => { st = { me: [], cpu: [], turn: G.gm === 2 ? 'save' : 'shoot', prac: G.gm > 0, pn: 0, pg: 0, ph: 'aim', t: 0, ball: null, kp: KEEP(), ban: null, sh: null, run: 0, over: false, sw: null }; newKick(); };
  function newKick() { st.ph = st.turn === 'shoot' ? 'aim' : 'run'; st.t = 0; st.run = -.8; st.ball = { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, fly: false, done: false, spin: 0 }; st.kp = KEEP(); st.res = null;
    if (G.mode === 'motion') recenter();
    st.ban = mkBanner(st.turn === 'shoot' ? 'Your kick' : 'You’re in goal', st.turn === 'shoot' ? '#c9f7d9' : '#9fd3ff', { z: 30, d: 1.1, y: G.H * .25 });
    if (st.turn === 'save') { const side = Math.random() < .5 ? -1 : 1, r = Math.random(); st.aiShot = r < .1 ? { tx: rnd(-.6, .6), ty: rnd(.3, 1.6), V: rnd(14, 18) } : r < .17 ? { tx: side * rnd(3.4, 4.4), ty: rnd(1.6, 3), V: rnd(22, 26) } : { tx: side * rnd(1.3, 3.3), ty: rnd(.15, 2.2), V: rnd(19, 27) }; st.aiShot.curl = rnd(-3, 3); } }
  function strike(tx, ty, V, curl) { const b = st.ball; if (b.fly) return; const T = GZ / V; b.ax = curl; b.vx = tx / T - .5 * curl * T; b.vy = (ty - BR) / T + .5 * 9.8 * T; b.vz = V; b.fly = true; b.t = 0; st.ph = 'fly'; SFX.kick(); buzz(15);
    if (st.turn === 'shoot') { const kp = st.kp, read = Math.random() < [.28, .45, .6][G.diff], gx = read ? tx + rnd(-.9, .9) : (Math.random() < .5 ? -1 : 1) * rnd(1, 3.2), gy = read ? ty + rnd(-.5, .5) : rnd(.3, 1.9);
      Object.assign(kp, { tx: cl(gx, -3.4, 3.4), ty: cl(gy, .25, 2.3), go: true, t: -rnd(.02, .14) }); } }
  g.down = p => { st.sw = p; if (st.turn === 'save' && G.mode === 'touch' && !st.kp.go && st.ph !== 'result') { const [x, y] = toGoal(p.x, p.y); dive(x, y); } };
  g.up = (p, sw) => { if (st.turn !== 'shoot' || G.mode !== 'touch' || st.ph !== 'aim' || !st.sw) return; const [bx, by, bs] = P3(0, BR, 0);
    if (Math.hypot(st.sw.x - bx, st.sw.y - by) > bs * BR * 4 + 40 || sw.dy > -25) return; const u = -sw.vy / G.H, a = Math.atan2(sw.dx, -sw.dy);
    strike(Math.tan(cl(a, -1.2, 1.2)) * 6.2, (u - .9) * 1.3, cl(18 + u * 4.5, 17, 32), cl(sw.curve, -.4, .4) * 24); };
  g.flick = pk => { if (st.turn === 'shoot' && st.ph === 'aim') { const r = calib('pens_m', pk.m, 520), over = Math.max(0, r - 1.55) * 2.2; strike(aimBefore(200) * 4.4, cl(1.2 + MO.py * 1.6, .15, 2.6) + over, cl(20 + r * 6, 16, 32), cl(twist(pk) * 12, -9.6, 9.6)); }   /* point to aim, flick to strike, roll your wrist to bend it */
    else if (st.turn === 'save' && !st.kp.go) { const up = cl(Math.abs(pk.b) / Math.max(1, pk.m) * 1.3 - .25, 0, 1), side = cl(MO.tx * 1.35, -1, 1);   /* jerk to dive: tilt = which post, an upward jerk = how high */
      dive(st.kp.x + (side - st.kp.x / 3.7) * 3.7 * (Math.abs(side) > .12 ? 1 : 0), .45 + up * 2.05); } };
  function dive(x, y) { const kp = st.kp; if (kp.go) return; Object.assign(kp, { tx: cl(x, -3.7, 3.7), ty: cl(y, .2, 2.5), go: true, t: 0 }); SFX.whoosh(); buzz(12); }
  function rec(goal) { if (st.prac) { st.pn++; if (st.turn === 'shoot' ? goal : !goal) st.pg++; return; }
    (st.turn === 'shoot' ? st.me : st.cpu).push(goal); const m = st.me.filter(Boolean).length, c = st.cpu.filter(Boolean).length, nm = st.me.length, nc = st.cpu.length;
    let done = false; if (nm <= 5 && nc <= 5) { if (m + (5 - nm) < c || c + (5 - nc) < m) done = true; } if (nm >= 5 && nc >= 5 && nm === nc && m !== c) done = true;
    if (done) { st.over = true; st.endIn = 2; } }
  g.step = dt => {
    if (!st) return; stepBanner(st, dt); const b = st.ball, kp = st.kp;
    if (st.over) { st.endIn -= dt; if (st.endIn <= 0 && !st.ended && st.prac) { st.ended = true; const sv = st.turn === 'save'; G.end({ head: st.pg + (sv ? ' saves' : ' goals') + ' from 10', sub: sv ? (st.pg >= 5 ? 'Brick wall.' : 'React to the strike, then jerk the phone to dive.') : (st.pg >= 8 ? 'Clinical.' : 'Aim for the corners and bend it.'), score: st.pg }); }
      if (st.endIn <= 0 && !st.ended) { st.ended = true; const m = st.me.filter(Boolean).length, c = st.cpu.filter(Boolean).length, w = m > c;
      const wins = (store.get('gb_pens', 0) || 0) + (w ? 1 : 0); G.end({ head: w ? 'You win the shootout!' : 'The computer wins it', sub: m + '–' + c + (st.me.length > 5 ? ' after sudden death' : ''), score: w ? wins : null }); } }
    if (st.turn === 'save' && st.ph === 'run') { st.run += dt; if (G.mode === 'motion' && !kp.go) { kp.x = lerp(kp.x, cl(MO.tx * 1.1, -1, 1), dt * 3); kp.tx = kp.x; } if (st.run >= 1.15) { const s = st.aiShot; strike(s.tx, s.ty, s.V * [.85, 1, 1.07][G.diff], s.curl); } }
    if (kp.go) { kp.t += dt; if (kp.t > (st.turn === 'shoot' ? .12 : .05)) { const dx = kp.tx - kp.x, dy = kp.ty - kp.y, d = Math.hypot(dx, dy), mx = (st.turn === 'shoot' ? [7, 8.4, 9.6] : [13, 11.5, 10])[G.diff] * dt * Math.min(1, (kp.t + .1) * 4); if (d > 1e-3) { const k = Math.min(1, mx / d); kp.x += dx * k; kp.y += dy * k; } } }
    if (b.fly && !b.done) { const n = 4, h = dt / n; for (let i = 0; i < n; i++) { b.vx += b.ax * h; b.vy -= 9.8 * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; b.spin += h * 20;
        if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * .5; }
        if (b.z >= GZ && !b.crossed) { b.crossed = true; const ax = Math.abs(b.x), save = Math.hypot(b.x - kp.x, b.y - kp.y) < .62 || (Math.abs(b.x - kp.x * .55) < .32 && b.y < 1.9 && Math.hypot(kp.x, kp.y - 1.25) < .9);
          const post = (Math.abs(ax - GW2) < BR + .06 && b.y < GH + BR) || (Math.abs(b.y - GH) < BR + .06 && ax < GW2 + BR), inG = ax < GW2 - BR && b.y < GH - BR;
          let res; if (inG && save) res = 'save'; else if (post) res = 'post'; else if (inG) res = 'goal'; else res = 'miss';
          if (res === 'save') { b.vz = -rnd(4, 8); b.vx = (b.x - kp.x) * rnd(4, 8) + rnd(-2, 2); b.vy = rnd(1, 4); b.ax = 0; SFX.glove(); }
          if (res === 'post') { b.vz = -rnd(3, 6); b.vx = -Math.sign(b.x) * rnd(1, 4); b.ax = 0; SFX.post(); }
          if (res === 'goal') { SFX.net(); setTimeout(() => SFX.cheer(st.turn === 'shoot' ? 1 : .5), 60); }
          if (res === 'miss') SFX.groan();
          const mine = st.turn === 'shoot', good = mine ? res === 'goal' : res !== 'goal';
          st.ban = mkBanner(res === 'goal' ? 'GOAL!' : res === 'save' ? (mine ? 'Saved' : 'GREAT SAVE!') : res === 'post' ? (res === 'post' && b.y > GH - .2 ? 'Off the bar!' : 'Off the post!') : (b.y > GH ? 'Over the bar' : 'Wide'), good ? '#ffd166' : '#ff9a9a', { d: 1.5 });
          if (good) buzz(35); rec(res === 'goal'); st.ph = 'result'; st.t = 1.9; }
        if (b.crossed && b.z > GZ + 1.7 && Math.abs(b.x) < GW2 && b.y < GH) { b.z = GZ + 1.7; b.vz = 0; b.vx *= .3; }
      } }
    if (st.ph === 'result' && !st.over) { st.t -= dt; if (st.t <= 0) { if (st.prac) { if (st.pn >= 10) { st.over = true; st.endIn = .2; } else newKick(); } else { st.turn = st.turn === 'shoot' ? 'save' : 'shoot'; newKick(); } } }
  };
  function stadium() { return off(c => {
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#03060c'); gr.addColorStop(1, '#16233a'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    const top = P3(0, 9, 30)[1], bot = P3(0, 1, 26)[1];
    for (let i = 0; i < 700; i++) { const x = Math.random() * G.W, y = top + Math.random() * (bot - top); c.fillStyle = `hsla(${rnd(0, 360)},35%,${rnd(35, 75)}%,${rnd(.25, .55)})`; c.fillRect(x, y, 2, 2); }
    const ab = P3(0, 1, 16), ab2 = P3(0, 0, 16); c.fillStyle = '#0b2147'; c.fillRect(0, ab[1], G.W, ab2[1] - ab[1]); c.fillStyle = 'rgba(255,255,255,.85)';
    for (let x = -30; x < 30; x += 7) { const p = P3(x, .5, 16); txt(c, 'MINDSPIN', p[0], p[1], { s: Math.max(8, p[2] * .6), w: 900, c: 'rgba(120,200,255,.8)' }); }
    gr = c.createLinearGradient(0, ab2[1], 0, G.H); gr.addColorStop(0, '#1e6b34'); gr.addColorStop(1, '#2d9a4b'); c.fillStyle = gr; c.fillRect(0, ab2[1], G.W, G.H - ab2[1]);
    for (let z = -3; z < 16; z += 1.5) { const a = P3(0, 0, z)[1], b = P3(0, 0, z + .75)[1]; c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, b, G.W, a - b); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; const L = (pts) => { c.beginPath(); pts.forEach(([x, z], i) => { const p = P3(x, 0, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); };
    L([[-30, GZ], [30, GZ]]); L([[-9.16, GZ], [-9.16, GZ - 5.5], [9.16, GZ - 5.5], [9.16, GZ]]); L([[-20.16, GZ], [-20.16, GZ - 16.5], [20.16, GZ - 16.5], [20.16, GZ]]);
    const ps = P3(0, 0, 0); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ps[0], ps[1], ps[2] * .14, ps[2] * .04, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; const D = 1.8, top2 = 1.2;
    for (let x = -GW2; x <= GW2 + .01; x += .3) { const a = P3(x, GH, GZ), b = P3(x * .96, top2 + (GH - top2) * .3, GZ + D * .5), d = P3(x * .92, 0, GZ + D); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.stroke(); }
    for (let y = 0; y <= GH; y += .3) { const z = GZ + D * (1 - y / GH * .6), a = P3(-GW2 * .94, y, z), b = P3(GW2 * .94, y, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    const pl = P3(-GW2, 0, GZ), pr = P3(GW2, 0, GZ), bl = P3(-GW2, GH, GZ), w = Math.max(3, pl[2] * .12); c.fillStyle = '#f7f7f7';
    c.fillRect(pl[0] - w / 2, bl[1], w, pl[1] - bl[1]); c.fillRect(pr[0] - w / 2, bl[1], w, pl[1] - bl[1]); c.fillRect(pl[0] - w / 2, bl[1] - w / 2, pr[0] - pl[0] + w, w);
  }); }
  function person(c, ft, hip, sh, hd, hands, col, sk) { const L = (a, b, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    const u = Math.abs(hip[1] - hd[1]) || 20; c.lineCap = 'round'; c.strokeStyle = '#151515'; ft.forEach(fp => L(hip, fp, u * .2)); c.strokeStyle = col; L(hip, sh, u * .42);
    c.strokeStyle = col; hands.forEach(hp => L(sh, hp, u * .14)); c.fillStyle = sk; c.beginPath(); c.arc(hd[0], hd[1], u * .17, 0, TAU); c.fill(); c.fillStyle = '#f2f2f2'; hands.forEach(hp => { c.beginPath(); c.arc(hp[0], hp[1], u * .11, 0, TAU); c.fill(); }); }
  function keeper(c) { const kp = st.kp, hx = kp.x, hy = kp.y, bx = hx * .55, by = Math.min(1, .95 - Math.max(0, Math.abs(hx) - 1) * .25) + Math.max(0, hy - 1.7) * .75, lean = cl(hx / 3.5, -1, 1);
    const S = (x, y) => P3(x, y, GZ - .15), hip = S(bx, Math.max(.35, by)), sh = S(bx + lean * .55, Math.max(.75, Math.min(1.6, hy * .55 + .75))), hd = S(bx + lean * .78, Math.max(.9, Math.min(1.85, hy * .55 + 1.0)));
    const fl = S(bx - .25 - lean * .3, Math.max(0, -lean * .4)), fr = S(bx + .25 - lean * .3, Math.max(0, lean * .4) * 0), hands = [S(hx - .14, hy + .05), S(hx + .14, hy + .05)];
    person(c, [fl, fr], hip, sh, hd, hands, st.turn === 'save' ? '#36a2ff' : '#ffcf3a', '#d9a77f'); }
  function shooter(c) { if (st.turn !== 'save' || st.ph !== 'run') return; const k = cl(st.run / 1.15, 0, 1), x = lerp(-1.7, -.35, k), z = lerp(-2.3, -.3, k), S = (y) => P3(x, y, z), st_ = Math.sin(st.run * 14);
    person(c, [P3(x - .15 + st_ * .15, 0, z - .1), P3(x + .15 - st_ * .15, 0, z + .1)], S(.95), S(1.45), S(1.7), [P3(x - .45, 1.1 + st_ * .1, z), P3(x + .45, 1.1 - st_ * .1, z)], '#e04848', '#a0704e'); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = stadium(); c.drawImage(bg, 0, 0, G.W, G.H); const b = st.ball;
    const ballD = () => { const [x, y, s] = P3(b.x, b.y, b.z), r = Math.max(2, s * BR), sh = P3(b.x, 0, b.z); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sh[0], sh[1], r, r * .32, 0, 0, TAU); c.fill();
      const gr = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#b9c0c8'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.fillStyle = '#1d1f22'; for (let i = 0; i < 5; i++) { const a = b.spin + i * TAU / 5; c.beginPath(); c.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .2, 0, TAU); c.fill(); } c.beginPath(); c.arc(x, y, r * .22, 0, TAU); c.fill(); };
    const behind = b.z > GZ - .15; if (behind) ballD(); keeper(c); if (!behind) ballD(); shooter(c);
    if (st.turn === 'shoot' && st.ph === 'aim' && G.mode === 'motion') { const [rx, ry] = P3(MO.px * 4.4, cl(1.2 + MO.py * 1.6, .15, 2.6), GZ); c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); c.arc(rx, ry, 12, 0, TAU); c.moveTo(rx - 18, ry); c.lineTo(rx + 18, ry); c.moveTo(rx, ry - 18); c.lineTo(rx, ry + 18); c.stroke(); }
    if (st.ph === 'aim' && st.turn === 'shoot') txt(c, G.mode === 'motion' ? 'Aim with the phone, then flick to shoot' : 'Swipe from the ball to shoot', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    if (st.turn === 'save' && st.ph === 'run' && !st.kp.go) txt(c, G.mode === 'motion' ? 'When it’s struck, jerk the phone to dive · up to jump' : 'When it’s struck, tap where to dive', G.W / 2, G.H - 40, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    const dots = (arr, x, a) => { const n = Math.max(5, arr.length); for (let i = 0; i < n; i++) { const v = arr[i], cx2 = a === 'left' ? x + i * 14 : x - i * 14; c.beginPath(); c.arc(cx2, 92, 5, 0, TAU); c.fillStyle = v == null ? 'rgba(255,255,255,.18)' : v ? '#4cd471' : '#ff5c5c'; c.fill(); } };
    if (st.prac) scoreHud(c, [st.turn === 'save' ? 'SAVES' : 'GOALS', st.pg, '#ffd166'], ['KICK', Math.min(10, st.pn + 1) + ' / 10']);
    else { scoreHud(c, ['YOU', st.me.filter(Boolean).length, '#ffd166'], ['CPU', st.cpu.filter(Boolean).length, '#9fd3ff']); dots(st.me, 22, 'left'); dots(st.cpu, G.W - 22, 'right'); }
    banner(c, st.ban); };
  g.test = { get st() { return st; }, strike, dive };
  return g;
})();

