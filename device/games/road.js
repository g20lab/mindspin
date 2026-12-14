/* ======================= the road: a classic arcade 3D road (segments with curve and height), shared by the racing games ======================= */
function mkRoad() {
  const R = { L: 200, rw: 1000, camH: 1000, depth: .84, draw: 150, segs: [], len: 0 };
  R.build = spec => { R.segs = []; let y = 0; for (const [n, cu, hi] of spec) { for (let i = 0; i < n; i++) { const e = k => (1 - Math.cos(Math.PI * k / n)) / 2; R.segs.push({ c: cu, y1: y + hi * e(i), y2: y + hi * e(i + 1), i: R.segs.length }); } y += hi; } R.len = R.segs.length * R.L; };
  R.seg = z => R.segs[((Math.floor(z / R.L) % R.segs.length) + R.segs.length) % R.segs.length];
  R.hAt = z => { const s = R.seg(z), f = (((z % R.L) + R.L) % R.L) / R.L; return s.y1 + (s.y2 - s.y1) * f; };
  R.grade = z => { const s = R.seg(z); return (s.y2 - s.y1) / R.L; };
  /* th: { sky: [top, bottom], grass: [a, b], road: [a, b], rumble: [a, b], lane, hills } */
  R.render = (c, W, H, pos, px, th) => {
    const N = R.segs.length, i0 = Math.floor(pos / R.L), pct = (pos % R.L) / R.L, camY = R.camH + R.hAt(pos), camX = px * R.rw;
    const HZ = H * (th.hz || .5);   /* where the horizon sits (half way down unless a game raises it) */
    let gr = c.createLinearGradient(0, 0, 0, HZ * 1.24); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (th.hills) { c.fillStyle = th.hills; const sh = R.seg(pos).c * 0; c.beginPath(); c.moveTo(0, HZ); for (let x = 0; x <= W; x += 12) c.lineTo(x, HZ - 30 - Math.sin((x + pos * .002) * .015) * 18 - Math.sin(x * .041) * 9 + sh); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
    let x = 0, dx = -R.segs[i0 % N].c * pct, maxy = H; const ldy = R.segs[N - 1].y2 - R.segs[0].y1;   /* a looping course that drops overall (downhill) keeps dropping past the seam */
    for (let n = 0; n < R.draw; n++) {
      const s = R.segs[(i0 + n) % N], yo = (Math.floor((i0 + n) / N) - Math.floor(i0 / N)) * ldy, z1 = Math.max(1, (n - pct) * R.L), z2 = (n + 1 - pct) * R.L, s1 = R.depth / z1, s2 = R.depth / z2;
      const X1 = W / 2 + s1 * (x - camX) * W / 2, Y1 = HZ - s1 * (s.y1 + yo - camY) * H / 2, W1 = s1 * R.rw * W / 2;
      const X2 = W / 2 + s2 * (x + dx - camX) * W / 2, Y2 = HZ - s2 * (s.y2 + yo - camY) * H / 2, W2 = s2 * R.rw * W / 2;
      s.p = { X1, Y1, W1, s: s1, n, clip: maxy }; x += dx; dx += s.c;
      if (Y2 >= maxy || Y2 >= Y1) { s.p.hid = true; continue; }
      const alt = Math.floor((i0 + n) / 3) % 2, quad = (col, a1, b1, a2, b2) => { c.fillStyle = col; c.beginPath(); c.moveTo(a1, Y1); c.lineTo(b1, Y1); c.lineTo(b2, Y2); c.lineTo(a2, Y2); c.fill(); };
      c.fillStyle = th.grass[alt]; c.fillRect(0, Y2, W, Math.min(Y1, maxy) - Y2 + 1);
      quad(th.rumble[alt], X1 - W1 * 1.12, X1 + W1 * 1.12, X2 - W2 * 1.12, X2 + W2 * 1.12);
      quad(th.road[alt], X1 - W1, X1 + W1, X2 - W2, X2 + W2);
      if (!alt && th.lane) { const lw1 = W1 * .025, lw2 = W2 * .025; for (const k of th.lanes || [0]) quad(th.lane, X1 + k * W1 - lw1, X1 + k * W1 + lw1, X2 + k * W2 - lw2, X2 + k * W2 + lw2); }
      maxy = Y2;
    }
  };
  /* a thing standing on the road at distance z and side x (-1..1 is the road), of world width w: its screen box, or null if out of view */
  R.spot = (pos, z, xo, w, W, H) => { let d = z - pos; if (d < 0) d += R.len; if (d < R.L * .5 || d > R.L * (R.draw - 2)) return null; const s = R.seg(z), p = s.p; if (!p || p.hid && p.n > 2) return null;
    const sw = p.s * w * W / 2; return { x: p.X1 + p.s * xo * R.rw * W / 2, y: p.Y1, w: sw, clip: p.clip, d }; };
  /* Room to move: how far up the screen the player has pushed (0 = home at the bottom, 1 = far up the road). Tilt forward to push
     ahead, back to drop back; in touch, hold your finger higher up the screen. Shared by every game on this road. */
  R.lead = (cur, dt, fy) => { const want = G.mode === 'motion' ? cl((-MO.ty - .08) * 2.2, 0, 1) : (fy == null ? cur : cl((G.H * .78 - fy) / (G.H * .38), 0, 1));
    return cur + (want - cur) * Math.min(1, dt * 2.2); };
  R.LEADZ = 4;   /* at full lead the player is this many segments ahead of the camera */
  return R;
}
function carSprite(c, x, y, w, col, lean) {   // a car from behind
  const h = w * .55; c.save(); c.translate(x, y); c.rotate((lean || 0) * .04);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .55, h * .12, 0, 0, TAU); c.fill();
  c.fillStyle = '#111'; c.fillRect(-w * .48, -h * .3, w * .18, h * .3); c.fillRect(w * .3, -h * .3, w * .18, h * .3);
  c.fillStyle = col; rr(c, -w * .5, -h * .85, w, h * .62, w * .08); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -w * .5, -h * .45, w, h * .22, w * .05); c.fill();
  c.fillStyle = col; rr(c, -w * .34, -h * 1.12, w * .68, h * .36, w * .1); c.fill(); c.fillStyle = '#9fd0ff'; rr(c, -w * .28, -h * 1.06, w * .56, h * .24, w * .06); c.fill();
  c.fillStyle = '#ff3b3b'; c.fillRect(-w * .46, -h * .72, w * .16, h * .1); c.fillRect(w * .3, -h * .72, w * .16, h * .1); c.restore(); }
function sledSprite(c, x, y, w, col, lean) {   // a luge sled from behind: runners, a rider lying back, feet first
  const h = w * .45; c.save(); c.translate(x, y); c.rotate((lean || 0) * .05);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, w * .4, h * .1, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c9d3df'; c.lineWidth = Math.max(2, w * .03); [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * w * .26, -h * .05); c.lineTo(k * w * .26, -h * .35); c.stroke(); });
  c.fillStyle = '#2b5fd9'; rr(c, -w * .3, -h * .45, w * .6, h * .25, w * .05); c.fill();
  c.fillStyle = '#ff3b3b'; rr(c, -w * .2, -h * .95, w * .4, h * .55, w * .1); c.fill();
  c.fillStyle = '#f5f5f5'; c.beginPath(); c.arc(0, -h * 1.05, w * .14, 0, TAU); c.fill(); c.fillStyle = 'rgba(40,60,90,.8)'; c.fillRect(-w * .11, -h * 1.08, w * .22, h * .1); c.restore(); }
function ballSprite(c, x, y, w, col, lean) {   // Melody Roll's steel ball: a shine, a shadow, and bands that roll with it
  const r = w * .4, sp = (G.cur && G.cur.test && G.cur.test.st && G.cur.test.st.spin) || 0; c.save(); c.translate(x, y - r);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, r * .95, r * 1.1, r * .25, 0, 0, TAU); c.fill();
  const gl = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); gl.addColorStop(0, '#ffffff'); gl.addColorStop(.35, '#cfd6df'); gl.addColorStop(.8, '#6c7684'); gl.addColorStop(1, '#3a414c');
  c.fillStyle = gl; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(62,243,255,.55)'; c.lineWidth = r * .12; for (let k = 0; k < 3; k++) { const yy = ((sp * r * 2 + k * r * .9) % (r * 2.7)) - r * 1.35; c.beginPath(); c.ellipse(0, yy, r, r * .22, 0, 0, TAU); c.stroke(); } c.restore();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-r * .38, -r * .45, r * .2, r * .12, -.6, 0, TAU); c.fill(); c.restore(); }
function kartSprite(c, x, y, w, col, lean) {   // a go-kart from behind: low, fat tyres, a driver in a helmet
  const h = w * .5; c.save(); c.translate(x, y); c.rotate((lean || 0) * .05);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, w * .6, h * .12, 0, 0, TAU); c.fill();
  c.fillStyle = '#161616'; rr(c, -w * .56, -h * .42, w * .26, h * .42, w * .05); c.fill(); rr(c, w * .3, -h * .42, w * .26, h * .42, w * .05); c.fill();
  c.fillStyle = '#333'; c.fillRect(-w * .3, -h * .28, w * .6, h * .1);
  c.fillStyle = col; rr(c, -w * .34, -h * .5, w * .68, h * .3, w * .06); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-w * .34, -h * .5, w * .68, h * .06);
  c.fillStyle = '#222'; rr(c, -w * .2, -h * .2, w * .4, h * .12, w * .03); c.fill();   /* the bumper */
  c.fillStyle = '#2b3a55'; rr(c, -w * .15, -h * .95, w * .3, h * .5, w * .08); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(0, -h * 1.05, w * .15, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-w * .12, -h * 1.08, w * .24, h * .08); c.restore(); }
function riderSprite(c, x, y, w, col, pedal, lean) {   // a cyclist from behind
  c.save(); c.translate(x, y); c.rotate((lean || 0) * .12); const k = w / 40;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 14 * k, 3 * k, 0, 0, TAU); c.fill();
  c.fillStyle = '#222'; c.fillRect(-1.5 * k, -26 * k, 3 * k, 26 * k);
  const a = Math.sin(pedal) * 6 * k; c.strokeStyle = '#2b2b2b'; c.lineWidth = 4 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4 * k, -40 * k); c.lineTo(-5 * k, -22 * k + a); c.moveTo(4 * k, -40 * k); c.lineTo(5 * k, -22 * k - a); c.stroke();
  c.fillStyle = col; rr(c, -9 * k, -62 * k, 18 * k, 24 * k, 6 * k); c.fill(); c.strokeStyle = col; c.lineWidth = 3.5 * k; c.beginPath(); c.moveTo(-8 * k, -58 * k); c.lineTo(-12 * k, -44 * k); c.moveTo(8 * k, -58 * k); c.lineTo(12 * k, -44 * k); c.stroke();
  c.fillStyle = '#f0f0f0'; c.beginPath(); c.ellipse(0, -68 * k, 6.5 * k, 5.5 * k, 0, 0, TAU); c.fill(); c.restore(); }

