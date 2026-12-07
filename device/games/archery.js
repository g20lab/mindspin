   loosed on a half-drawn bow drops low; hold a full draw too long and your arms start to shake. Watch the wind. ===== */
const archery = (() => {
  let st = null, bg = null, f = 500, hor = 300, cx = 0;
  const Y0 = 1.5, TR = .61, ENDS = [[18, 3], [30, 3], [50, 4]];
  const g = { recentre: true, id: 'archery', n: 'Archery', hue: '#e0b04a', ic: 'garrow', line: 'Draw, aim, loose. Ten arrows from 18 to 50 metres.',
    tag: 'Ten arrows at a full-size target: three at 18 m, three at 30 m, four at 50 m. Gold scores 10 and 9, red 8 and 7, blue 6 and 5, black 4 and 3, white 2 and 1. A perfect round is 100.',
    how: { touch: 'Put your finger on the bow and pull down to draw (further is a harder draw), slide left or right to aim, then let go to loose.',
      motion: 'Hold the phone up like a bow. Tilt it back towards you to draw the string (all the way back for a full draw), point it left or right to aim at the gold, then fling it forward to loose. A half-drawn bow drops the arrow low. Don’t hold a full draw too long: your arms start to shake.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wind: 0, shake: .2, hold: 4.5, span: 1.5 }, { wind: 2.2, shake: .4, hold: 3, span: 2.2 }, { wind: 4, shake: .8, hold: 2.2, span: 3 }][G.diff];
  const SPAN = () => TR * D().span;   /* the whole aiming range covers this much of the target at every distance: a small wobble is a small miss */
  g.lay = () => { hor = G.H * .38; cx = G.W / 2; bg = null; setF(); };
  const dist = () => { let n = st.n; for (const [d, k] of ENDS) { if (n < k) return d; n -= k; } return 50; };
  function setF() { if (!st) return; f = G.W * dist() * .4; }   /* the view zooms like a sight, so the target stays a good size */
  const P = (x, y, z) => [cx + f * x / z, hor - f * (y - Y0) / z, f / z];
  g.start = () => { st = { n: 0, sc: 0, xs: 0, ph: 'nock', t: 0, draw: 0, hold: 0, ax: 0, sway: [0, 0], arrows: [], fly: null, ban: null, wind: 0, last: null };
    newEnd(); nock(); setF(); };
  function newEnd() { st.wind = rnd(-1, 1) * D().wind; bg = null; }
  function nock() { st.ph = 'nock'; st.t = 0; st.draw = 0; st.hold = 0; st.ty0 = Math.min(MO.ty, st.rest == null ? MO.ty : st.rest); st.px0 = 0; }   /* rest = the most upright you've held the bow; drawing is measured from there */
  const aimRaw = () => G.mode === 'motion' ? cl(MO.tx + (MO.yaw || 0) / 28 - st.px0, -1, 1) : st.taim || 0;
  const aimX = () => st.ax || 0;   /* smoothed in step(), so the sight glides instead of jumping with every tremor */
  const drawNow = () => G.mode === 'motion' ? cl((MO.ty - st.ty0) * 1.5, 0, 1) : st.tdraw || 0;
  function loose(draw, ax) { if (st.ph !== 'nock' || st.fly) return; if (draw < .2) { st.ban = mkBanner('Draw the bow first', '#ffd166', { z: 22, d: 1, y: G.H * .2 }); return; }
    const Dm = dist(), v = 30 + 52 * draw, tof = Dm / v, drop = .5 * 9.8 * (tof * tof - Math.pow(Dm / 82, 2)) , sway = st.sway;
    const x = ax * SPAN() + st.wind * tof * .45 + sway[0] * .25, y = Y0 - drop + sway[1] * .25;
    st.fly = { x, y, Dm, t: 0, T: Math.max(.25, tof * 1.3), draw }; st.ph = 'fly'; SFX.whoosh(); buzz(15); }
  g.down = p => { if (G.mode !== 'touch' || st.ph !== 'nock') return; st.tp = p; st.tdraw = 0; };
  g.move = p => { if (G.mode !== 'touch' || !st.tp) return; st.tdraw = cl((p.y - st.tp.y) / (G.H * .25), 0, 1); st.taim = cl((p.x - st.tp.x) / (G.W * .45), -1, 1); };
  g.up = () => { if (G.mode !== 'touch' || !st.tp) return; st.tp = null; st.ax = st.taim; loose(st.tdraw, st.taim); st.tdraw = 0; };
  g.flick = pk => { if (st.ph === 'nock') loose(cl((MO.py - st.ty0) * 1.5, 0, 1), aimX()); };   /* the draw and aim from just before the fling */
  const ring = (x, y) => { const r = Math.hypot(x, y - Y0) / TR; if (r > 1) return 0; return Math.max(1, 10 - Math.floor(r * 10)); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.t += dt;
    if (st.ph === 'nock') { st.ax = lerp(st.ax || 0, aimRaw(), Math.min(1, dt * 7)); if (G.mode === 'motion' && MO.ty < st.ty0) st.ty0 = MO.ty; st.rest = st.ty0; const d = drawNow(); st.draw = lerp(st.draw, d, Math.min(1, dt * 12)); if (st.draw > .8) st.hold += dt; else st.hold = Math.max(0, st.hold - dt * 2);
      const sh = D().shake * (.15 + st.draw * .3 + Math.max(0, st.hold - D().hold) * 1.2); st.sway = [Math.sin(st.t * 2.3) * sh * .6 + Math.sin(st.t * 5.1) * sh * .3, Math.sin(st.t * 1.9 + 1) * sh * .5 + Math.sin(st.t * 4.3) * sh * .25];
      if (st.draw > .25 && Math.random() < dt * 3) SFX.tick(.15 * st.draw); }
    if (st.fly) { const a = st.fly; a.t += dt; if (a.t >= a.T) { st.fly = null; const pts = ring(a.x, a.y), X = Math.hypot(a.x, a.y - Y0) < TR * .05; st.arrows.push({ x: a.x, y: a.y, d: a.Dm, end: st.n < 3 ? 0 : st.n < 6 ? 1 : 2 }); st.n++;
        st.sc += pts; if (X) st.xs++; SFX[pts ? 'thud' : 'drop'](pts ? 1 : .6); buzz(pts >= 9 ? 40 : 15); if (pts === 10) SFX.cheer(.8);
        st.ban = mkBanner(pts ? (X ? 'X! Dead centre' : pts === 10 ? 'Ten!' : String(pts)) : 'Missed the target', pts >= 9 ? '#ffd166' : pts >= 7 ? '#ff8a6a' : pts ? '#fff' : '#ff9a9a', { z: 34, d: 1.2, y: G.H * .2 });
        st.last = { x: a.x, y: a.y, t: 1.6 };
        if (st.n >= 10) { st.ph = 'done'; setTimeout(() => G.end({ head: st.sc + ' points', sub: st.xs ? st.xs + ' X' + (st.xs === 1 ? '' : 's') + ' in the middle.' : st.sc >= 80 ? 'Olympic stuff.' : 'Full draw, then a smooth fling forward.', score: st.sc }), 1500); }
        else { st.ph = 'wait'; setTimeout(() => { const ne = st.n === 3 || st.n === 6; if (ne) { newEnd(); setF(); st.ban = mkBanner(dist() + ' metres', '#7dffb0', { z: 30, d: 1.4, y: G.H * .2, sub: Math.abs(st.wind) > .3 ? 'Wind ' + Math.abs(st.wind).toFixed(1) + ' m/s ' + (st.wind > 0 ? '→' : '←') : 'No wind' }); } nock(); }, 1300); } } }
    if (st.last) { st.last.t -= dt; if (st.last.t <= 0) st.last = null; } };
  function range() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, '#7fb8e6'); gr.addColorStop(1, '#e6f1f6'); c.fillStyle = gr; c.fillRect(0, 0, G.W, hor + 2);
    c.fillStyle = '#4c7a3e'; c.beginPath(); c.moveTo(0, hor); for (let x = 0; x <= G.W; x += 18) c.lineTo(x, hor - 14 - Math.sin(x * .03) * 8 - Math.random() * 6); c.lineTo(G.W, hor); c.fill();
    gr = c.createLinearGradient(0, hor, 0, G.H); gr.addColorStop(0, '#7fae58'); gr.addColorStop(1, '#3f7a34'); c.fillStyle = gr; c.fillRect(0, hor, G.W, G.H - hor);
    for (let z = 5; z < 80; z *= 1.3) { const y = P(0, 0, z)[1]; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, y, G.W, Math.max(1, (G.H - hor) * 2.2 / z)); } }); }
  function target(c) { const Dm = dist(), [x, y, k] = P(0, Y0, Dm), R = TR * k;
    const [lx, ly] = P(-TR * 1.1, .1, Dm), [rx2] = P(TR * 1.1, .1, Dm); c.strokeStyle = '#8a6a3a'; c.lineWidth = Math.max(2, k * .06); c.beginPath(); c.moveTo(lx, ly); c.lineTo(x - R * .6, y); c.moveTo(rx2, ly); c.lineTo(x + R * .6, y); c.stroke();   /* the stand */
    c.fillStyle = '#d8c79a'; c.beginPath(); c.arc(x, y, R * 1.12, 0, TAU); c.fill();
    const cols = ['#ffffff', '#ffffff', '#222', '#222', '#3aa0e6', '#3aa0e6', '#e33b3b', '#e33b3b', '#f5d02a', '#f5d02a'];
    for (let i = 0; i < 10; i++) { c.fillStyle = cols[i]; c.beginPath(); c.arc(x, y, R * (1 - i / 10), 0, TAU); c.fill(); c.strokeStyle = i === 2 || i === 3 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.arc(x, y, R * .05, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.stroke();
    st.arrows.forEach(a => { if (a.d !== Dm) return; const [ax, ay, ak] = P(a.x, a.y, Dm); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(ax, ay, Math.max(2, ak * .008), 0, TAU); c.fill(); c.strokeStyle = '#3b2a1a'; c.lineWidth = Math.max(1.5, ak * .006); c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + ak * .05, ay + ak * .05); c.stroke(); c.fillStyle = '#ff4f6a'; c.beginPath(); c.moveTo(ax + ak * .05, ay + ak * .05); c.lineTo(ax + ak * .075, ay + ak * .04); c.lineTo(ax + ak * .065, ay + ak * .07); c.fill(); }); }
  function bow(c) { /* first person: the bow held up in your left hand, the arrow pointing at the target, the string coming back to you as you draw */
    const d = st.ph === 'nock' ? st.draw : 0, ax = st.ph === 'nock' ? aimX() : 0, rx = G.W * .22 + ax * G.W * .05, ry = G.H * .74, L = G.H * .36, bend = 22 + d * 30;
    const top = [rx + bend * .55, ry - L * .5], bot = [rx + bend * .55, ry + L * .5], nock = [G.W * .55 + ax * G.W * .03, ry + L * .08 + d * L * .3];
    c.lineCap = 'round'; c.strokeStyle = '#5a3c22'; c.lineWidth = 8; c.beginPath(); c.moveTo(rx, ry - L * .1); c.quadraticCurveTo(rx - bend * .5, ry - L * .3, top[0], top[1]); c.moveTo(rx, ry + L * .1); c.quadraticCurveTo(rx - bend * .5, ry + L * .3, bot[0], bot[1]); c.stroke();   /* limbs */
    c.strokeStyle = '#2b2b30'; c.lineWidth = 13; c.beginPath(); c.moveTo(rx, ry - L * .13); c.lineTo(rx, ry + L * .13); c.stroke(); c.fillStyle = '#d9b08c'; c.beginPath(); c.ellipse(rx - 4, ry + L * .02, 13, 22, 0, 0, TAU); c.fill();   /* riser and your hand */
    c.strokeStyle = 'rgba(245,245,245,.95)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(nock[0], nock[1]); c.lineTo(bot[0], bot[1]); c.stroke();   /* string */
    if (st.ph === 'nock') { const tip = [rx - 6, ry - L * .02]; c.strokeStyle = '#3b2a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(nock[0], nock[1]); c.lineTo(tip[0], tip[1]); c.stroke();
      c.fillStyle = '#c0c4c8'; const a = Math.atan2(tip[1] - nock[1], tip[0] - nock[0]); c.save(); c.translate(tip[0], tip[1]); c.rotate(a); c.beginPath(); c.moveTo(12, 0); c.lineTo(-4, -6); c.lineTo(-4, 6); c.fill(); c.restore();
      c.save(); c.translate(nock[0], nock[1]); c.rotate(a); c.fillStyle = '#ff4f6a'; c.beginPath(); c.moveTo(6, 0); c.lineTo(22, -8); c.lineTo(26, 0); c.lineTo(22, 8); c.fill(); c.restore();
      c.fillStyle = '#d9b08c'; c.beginPath(); c.ellipse(nock[0] + 6, nock[1] + 8, 14, 11, .4, 0, TAU); c.fill(); }   /* your drawing hand */ }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = range(); c.drawImage(bg, 0, 0, G.W, G.H); target(c);
    if (st.fly) { const a = st.fly, k = Math.min(1, a.t / a.T), z = lerp(a.Dm * .35, a.Dm, k), [x, y, kk] = P(lerp(0, a.x, k), lerp(Y0 - .25, a.y, k) + Math.sin(k * Math.PI) * .25 * a.Dm / 30, z), L = Math.max(4, kk * .7);
      c.strokeStyle = '#3b2a1a'; c.lineWidth = Math.max(1.5, kk * .01); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + L * .3); c.stroke(); c.fillStyle = '#ff4f6a'; c.beginPath(); c.arc(x, y + L * .3, Math.max(1.5, kk * .012), 0, TAU); c.fill(); }
    if (st.ph === 'nock') { const Dm = dist(), ax = aimX(), d = st.draw, sway = st.sway, [sx, sy] = P(ax * SPAN() + sway[0] * .25, Y0 + sway[1] * .25, Dm), col = st.hold > D().hold ? '#ff6b6b' : d > .85 ? '#7dffb0' : '#ffd166';
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 16, 0, TAU); c.moveTo(sx - 26, sy); c.lineTo(sx - 8, sy); c.moveTo(sx + 8, sy); c.lineTo(sx + 26, sy); c.moveTo(sx, sy - 26); c.lineTo(sx, sy - 8); c.moveTo(sx, sy + 8); c.lineTo(sx, sy + 26); c.stroke();   /* your sight pin */
      const bw = G.W * .5, bx = G.W * .25, by = G.H * .88; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, bx - 3, by - 3, bw + 6, 14, 6); c.fill(); c.fillStyle = col; rr(c, bx, by, bw * d, 8, 4); c.fill(); txt(c, d > .85 ? 'FULL DRAW' : 'DRAW', G.W / 2, by - 10, { s: 11, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 });
      txt(c, G.mode === 'motion' ? (d < .2 ? 'Tilt the phone back to draw' : d > .85 ? 'Aim… then fling it forward' : 'Keep drawing…') : (d < .2 ? 'Finger on the bow, pull down to draw' : 'Slide to aim, let go to loose'), G.W / 2, by + 30, { s: KM() ? 16 : 13, w: 700, c: '#fff', sh: 1 }); }
    bow(c);
    if (Math.abs(st.wind) > .3) { const w = st.wind; txt(c, 'WIND ' + Math.abs(w).toFixed(1) + ' m/s', G.W / 2, 122, { s: 11, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(G.W / 2 - 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 14 * Math.sign(w), 129); c.moveTo(G.W / 2 + 22 * Math.sign(w), 134); c.lineTo(G.W / 2 + 14 * Math.sign(w), 139); c.stroke(); }
    txt(c, dist() + ' m · arrow ' + Math.min(10, st.n + 1) + ' of 10', G.W / 2, 104, { s: 12, w: 800, c: 'rgba(255,255,255,.9)', sh: 1 });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['ARROWS', 10 - st.n]); banner(c, st.ban); };
  g.test = { get st() { return st; }, loose, ring, dist };
  return g;
})();

