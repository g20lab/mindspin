/* ======================= Rocket Landing =======================
   Three ways down, one descent engine:
   0 Barge: drive the barge under a falling booster (the original game, now with painted target rings and a soft-touch bonus).
   1 Tower Catch: fly the booster yourself into the tower's two catching arms.
   2 Parachute: steer a skydiver onto the target; five drop zones. */
const rocket = (() => {
  let st = null, bg = null, bgKey = ''; const N = 5;
  const best = { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b };
  const g = { recentre: true, id: 'rocket', n: 'Rocket Landing', hue: '#ff9f43', ic: 'grocket', line: 'A booster is coming home. Get the barge under it, right on the X.',
    tag: 'Five boosters drop through gusty wind. Drive the barge so each one touches down on the X. Dead centre scores 100, anywhere on the deck lands it, and a miss splashes into the sea.',
    how: { touch: 'Hold your finger where you want the barge to go. It has weight, so start moving early.', motion: 'Tilt the phone left and right to drive the barge. It has weight, so start moving early and ease off before you arrive.' },
    best,
    modes: [{ n: 'Barge', tag: 'Five boosters drop through gusty wind. Drive the barge so each one lands on the bullseye. Dead centre scores 100 and a gentle touch adds 10.', best },
      { n: 'Tower Catch', tag: 'Fly the booster home yourself. Tilt left and right to line up, tip back for more thrust, and stop it between the tower’s arms. They close and catch it.', best,
        how: { touch: 'Hold your finger where you want the booster to go: to the side to steer, above it for more thrust.', motion: 'Tilt left and right to steer. Tip the phone back toward you for more thrust, forward to drop faster. Stop between the arms.' } },
      { n: 'Parachute', tag: 'Five jumps over fields, beaches, a stadium, a raft and a mountain. Steer onto the target; flare at the end for a soft landing.', best,
        how: { touch: 'Hold your finger where you want to fly: to the side to steer, above you to flare and slow down.', motion: 'Tilt left and right to steer. Tip back to flare and slow down, forward to dive.' } }] };
  const M = () => G.gm || 0;
  const D = () => [{ wind: .35, fall: .15, deck: .42, tol: 1.6, gap: .34, ring: .2 }, { wind: .7, fall: .19, deck: .34, tol: 1.1, gap: .26, ring: .15 }, { wind: 1.1, fall: .24, deck: .28, tol: .75, gap: .2, ring: .11 }][G.diff];
  const sea = () => G.H * .8, dw = () => G.W * D().deck * (KM() ? 1.25 : 1), ground = () => G.H * .86;
  const BL = () => G.H * .17, BW = () => Math.max(14, G.W * .045);   /* booster length and width */
  const ZONES = [{ n: 'Field', sky: ['#7ec8ff', '#d8f0ff'], gr: ['#5fae4a', '#2f6e2a'] }, { n: 'Beach', sky: ['#6fc3ff', '#fff1cf'], gr: ['#f3d79a', '#d9b46a'], sea: 1 },
    { n: 'Stadium', sky: ['#1b2550', '#6a5aa8'], gr: ['#3d9a46', '#24642c'], stands: 1 }, { n: 'Raft', sky: ['#ff9f7a', '#ffe0b0'], gr: ['#2e78b8', '#123f6e'], raft: 1 },
    { n: 'Mountain', sky: ['#8fb8e8', '#eef6ff'], gr: ['#f4f7fb', '#b9c6d6'], peaks: 1 }];
  const zone = () => ZONES[st.n % ZONES.length];
  const tilt = () => G.mode === 'motion';
  function pop(x, y, s, col) { st.pops.push({ x, y, t: 0, s, col }); }
  function burst(x, y, col, n, sp) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * (sp || 160); st.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: rnd(.5, 1.1), col, r: rnd(2, 4) }); } }
  function next(label) { st.res = null; const m = M(), W = G.W, H = G.H;
    if (m === 0) st.r = { x: rnd(.25, .75) * W, y: H * .1, vx: 0, vy: H * D().fall, ph: rnd(0, 6), t: 0 };
    else if (m === 1) { st.r = { x: Math.random() < .5 ? W * rnd(.12, .28) : W * rnd(.72, .88), y: BL() + H * .12, vx: 0, vy: H * .05, ph: rnd(0, 6), t: 0 }; st.arm = 0; }
    else { st.r = { x: rnd(.2, .8) * W, y: H * .08, vx: 0, vy: H * .06, ph: rnd(0, 6), t: 0, open: 0 }; st.tx = rnd(.22, .78) * W; bg = null; }
    st.ban = mkBanner(label, '#ffb96b', { z: 30, d: 1.2, sub: m === 2 ? zone().n : '' }); }
  g.lay = () => { bg = null; };
  g.start = () => { st = { n: 0, sc: 0, lands: 0, bx: G.W / 2, bv: 0, fx: null, fy: null, parts: [], pops: [], smoke: [] };
    next(M() === 2 ? 'Jump 1' : 'Booster 1'); if (tilt()) recenter(); };
  g.down = p => { st.fx = p.x; st.fy = p.y; }; g.move = p => { st.fx = p.x; st.fy = p.y; }; g.up = () => { st.fx = null; st.fy = null; };
  /* the player's two controls, the same for every mode: sideways (−1..1) and up/down (+1 = more lift) */
  function ctl(r) { if (tilt()) return [cl(MO.tx * 2.2, -1, 1), cl(MO.ty * 2, -1, 1)];
    if (st.fx == null) return [0, 0]; return [cl((st.fx - r.x) / (G.W * .2), -1, 1), cl((r.y - BL() * .5 - st.fy) / (G.H * .2), -1, 1)]; }
  function finish(pts, msg, col, ok) { st.sc += pts; if (ok) st.lands++; st.res = { t: 0, ok }; buzz(ok ? 30 : 60);
    st.ban = mkBanner(msg, col, { z: 34, sub: pts ? '+' + pts : '', d: 1.5 }); }
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    st.parts = st.parts.filter(p => (p.t += dt) < p.life); st.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
    st.pops = st.pops.filter(q => (q.t += dt) < 1); st.smoke = st.smoke.filter(s => (s.t += dt) < s.life); st.smoke.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 18; });
    const r = st.r, m = M(), W = G.W, H = G.H;
    if (st.res) { st.res.t += dt; if (m === 1 && st.res.ok) st.arm = Math.min(1, st.arm + dt * 3);
      if (st.res.t > 2 && !st.over) { st.n++; if (st.n >= N) { st.over = true; G.end({ head: st.sc + ' points', sub: st.lands + ' of ' + N + (m === 2 ? ' jumps on target.' : m === 1 ? ' boosters caught.' : ' boosters landed.'), score: st.sc }); }
        else next((m === 2 ? 'Jump ' : 'Booster ') + (st.n + 1)); } return; }
    r.t += dt; const gust = Math.sin(r.t * .9 + r.ph) * .6 + Math.sin(r.t * 2.3 + r.ph * 2) * .4;
    if (m !== 2 && Math.random() < dt * 30) st.smoke.push({ x: r.x + rnd(-4, 4), y: r.y + 10, vx: rnd(-10, 10) - r.vx * .2, vy: rnd(20, 50), r: rnd(4, 8), t: 0, life: rnd(.6, 1.2) });
    if (m === 0) {   /* ---- Barge: unchanged steering and fall ---- */
      const thr = tilt() ? cl(MO.tx * 2.2, -1, 1) : (st.fx == null ? 0 : cl((st.fx - st.bx) / (W * .2), -1, 1));
      st.bv += (thr * W * .9 - st.bv) * Math.min(1, dt * 1.6); st.bx += st.bv * dt; const hw = dw() / 2; if (st.bx < hw) { st.bx = hw; st.bv = 0; } if (st.bx > W - hw) { st.bx = W - hw; st.bv = 0; }
      r.vx += (gust * D().wind * W * .25 - r.vx) * Math.min(1, dt * 1.2); r.x = cl(r.x + r.vx * dt, W * .08, W * .92);
      const near = (sea() - r.y) / (sea() - H * .1); r.y += r.vy * (near < .25 ? .55 : 1) * dt;
      if (r.y >= sea() - 10) { r.y = sea() - 10; const off = Math.abs(r.x - st.bx), hw2 = dw() / 2 * .9;
        if (off <= hw2) { let pts = Math.round(100 - off / hw2 * 60); const soft = Math.abs(r.vx - st.bv) < W * .12; if (soft) pts += 10;
          SFX.thud(1); if (pts > 90) SFX.cheer(.6); burst(r.x, sea() - 10, '#d9dde3', 14, 120); if (soft) pop(r.x, sea() - BL() - 20, 'Soft +10', '#7dffb0');
          finish(pts, off < hw2 * .1 ? 'Bullseye!' : 'Landed', '#7dffb0', true); }
        else { SFX.drop(); burst(r.x, sea(), '#bfe6ff', 22, 200); finish(0, 'Splash', '#ff9a9a', false); } }
      return; }
    const [sx, lift] = ctl(r);
    if (m === 1) {   /* ---- Tower Catch: you fly the booster ---- */
      const gy = H * .32, thrust = gy * (.78 + .62 * lift);
      r.vy += (gy - thrust) * dt; r.vy *= 1 - dt * .35; r.vy = cl(r.vy, -H * .25, H * .45);
      r.vx += ((sx * W * .38 + gust * D().wind * W * .06) - r.vx) * Math.min(1, dt * 2); r.x = cl(r.x + r.vx * dt, W * .06, W * .94); r.y += r.vy * dt;
      if (r.y < BL() + H * .1) { r.y = BL() + H * .1; r.vy = Math.max(0, r.vy); }
      r.fl = cl(.35 + lift * .65, .1, 1);
      const cx = W * .5, ay = H * .44, gap = W * D().gap / 2, pin = r.y - BL() * .78, bw = BW() / 2;
      /* the arms are solid: bump off them from above */
      if (Math.abs(pin - ay) < 6 && Math.abs(r.x - cx) > gap - bw && Math.abs(r.x - cx) < gap + W * .3 && r.vy > 0) { r.vy = -Math.abs(r.vy) * .4; r.y = ay + BL() * .78 - 7; SFX.clack(.6); buzz(15); }
      const tol = D().tol, inX = Math.abs(r.x - cx) < (gap - bw) * .9, inY = Math.abs(pin - ay) < H * .025 * tol + 4, slow = Math.abs(r.vy) < H * .07 * tol && Math.abs(r.vx) < W * .12 * tol;
      st.ready = inX && inY;
      if (inX && inY && slow) { const ox = Math.abs(r.x - cx) / (gap - bw), sp = Math.abs(r.vy) / (H * .07 * tol); const pts = Math.round(100 - ox * 35 - sp * 25);
        r.vx = 0; r.vy = 0; r.x = lerp(r.x, cx, .5); SFX.thud(1); SFX.clack(1); if (pts > 85) SFX.cheer(.7); burst(r.x, ay, '#ffe14d', 16, 140);
        finish(Math.max(40, pts), pts > 90 ? 'Perfect catch!' : 'Caught!', '#7dffb0', true); return; }
      if (r.y >= ground()) { r.y = ground(); SFX.drop(); burst(r.x, ground(), '#ff8a3c', 30, 240); st.flash = .6; finish(0, 'Too low', '#ff9a9a', false); }
      return; }
    /* ---- Parachute ---- */
    r.open = Math.min(1, r.open + dt * 1.5); const z = zone(), wind = gust * D().wind * W * .07;
    const fall = H * (.075 - lift * .035) * (1.6 - r.open * .6); r.vy += (fall - r.vy) * Math.min(1, dt * 2); r.y += r.vy * dt;
    r.vx += ((sx * W * .2 + wind) - r.vx) * Math.min(1, dt * 1.5); r.x = cl(r.x + r.vx * dt, W * .04, W * .96); r.tilt = lerp(r.tilt || 0, cl(r.vx / (W * .2), -1, 1) * .35, dt * 4);
    if (r.y >= ground()) { r.y = ground(); const R = W * D().ring, d = Math.abs(r.x - st.tx), soft = r.vy < H * .055;
      if (z.raft && d > R * 1.3) { SFX.drop(); burst(r.x, ground(), '#bfe6ff', 22, 200); finish(0, 'Splash', '#ff9a9a', false); return; }
      let pts = d <= R * 2 ? Math.round(100 - d / (R * 2) * 80) : 0; if (pts && soft) { pts += 10; pop(r.x, ground() - 60, 'Soft +10', '#7dffb0'); }
      SFX.thud(.7); if (pts > 90) SFX.cheer(.6); burst(r.x, ground(), z.peaks ? '#ffffff' : '#c9b38a', 12, 110);
      finish(pts, d < R * .15 ? 'Bullseye!' : pts ? 'On target' : 'Off target', pts ? '#7dffb0' : '#ffb96b', pts > 0); } };
  /* ---------- scenery ---------- */
  function scene() { const m = M(), W = G.W, H = G.H; return off(c => {
    if (m === 2) { const z = zone(); let gr = c.createLinearGradient(0, 0, 0, ground()); gr.addColorStop(0, z.sky[0]); gr.addColorStop(1, z.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      if (z.peaks) { c.fillStyle = '#9fb3cc'; c.beginPath(); c.moveTo(0, ground()); for (let i = 0; i <= 6; i++) c.lineTo(i * W / 6, ground() - (i % 2 ? H * .22 : H * .1)); c.lineTo(W, ground()); c.fill(); c.fillStyle = '#fff'; for (let i = 1; i < 6; i += 2) { c.beginPath(); c.moveTo(i * W / 6, ground() - H * .22); c.lineTo(i * W / 6 - 18, ground() - H * .17); c.lineTo(i * W / 6 + 18, ground() - H * .17); c.fill(); } }
      if (z.stands) { for (let k = 0; k < 3; k++) { c.fillStyle = ['#2a2f5a', '#363c70', '#444b86'][k]; c.fillRect(0, ground() - H * (.16 - k * .045), W, H * .05); for (let x = 4; x < W; x += 7) { c.fillStyle = ['#ff5d73', '#ffe14d', '#3ef3ff', '#fff'][(x + k) % 4]; c.globalAlpha = .7; c.fillRect(x, ground() - H * (.155 - k * .045), 3, 3); c.globalAlpha = 1; } }
        for (let i = 0; i < 4; i++) { const lx = W * (.1 + i * .27); c.fillStyle = '#ccd'; c.fillRect(lx, H * .2, 3, ground() - H * .2); c.fillStyle = '#fffbe0'; c.shadowColor = '#fffbe0'; c.shadowBlur = 20; c.fillRect(lx - 8, H * .19, 19, 8); c.shadowBlur = 0; } }
      gr = c.createLinearGradient(0, ground(), 0, H); gr.addColorStop(0, z.gr[0]); gr.addColorStop(1, z.gr[1]); c.fillStyle = gr; c.fillRect(0, ground(), W, H - ground());
      if (z.sea) { c.fillStyle = '#2e8fd0'; c.fillRect(0, ground() + (H - ground()) * .55, W, H); }
      if (z.raft) { c.fillStyle = '#8a5a2b'; rr(c, st.tx - W * D().ring * 1.4, ground() - 4, W * D().ring * 2.8, 14, 5); c.fill(); c.fillStyle = '#a8743c'; for (let x = st.tx - W * D().ring * 1.3; x < st.tx + W * D().ring * 1.3; x += 12) c.fillRect(x, ground() - 3, 9, 4); }
      if (!z.sea && !z.raft) { c.strokeStyle = 'rgba(0,0,0,.08)'; for (let y = ground() + 8; y < H; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
      return; }
    let gr = c.createLinearGradient(0, 0, 0, sea()); gr.addColorStop(0, '#0b1a3a'); gr.addColorStop(.62, '#ff8a5c'); gr.addColorStop(1, '#ffd1a1'); c.fillStyle = gr; c.fillRect(0, 0, W, sea());
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 50; i++) c.fillRect(Math.random() * W, Math.random() * sea() * .4, 1.5, 1.5);
    const sg = c.createRadialGradient(W * .78, sea() - 6, 4, W * .78, sea() - 6, W * .4); sg.addColorStop(0, 'rgba(255,240,200,.9)'); sg.addColorStop(.15, 'rgba(255,190,120,.5)'); sg.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, sea());
    c.fillStyle = 'rgba(90,60,90,.55)'; c.beginPath(); c.moveTo(0, sea()); for (let i = 0; i <= 8; i++) c.lineTo(i * W / 8, sea() - (i % 3 === 1 ? 26 : 10)); c.lineTo(W, sea()); c.fill();
    gr = c.createLinearGradient(0, sea(), 0, H); gr.addColorStop(0, '#2a6a96'); gr.addColorStop(1, '#06182c'); c.fillStyle = gr; c.fillRect(0, sea(), W, H - sea());
    c.fillStyle = 'rgba(255,200,140,.25)'; c.fillRect(W * .7, sea() + 2, W * .16, 3); c.fillRect(W * .72, sea() + 9, W * .12, 2);
    if (m === 1) { const cx = W * .5, top = H * .2, tw = W * .09;   /* the tower: a lattice column behind the arms */
      c.fillStyle = '#3a3f4a'; c.fillRect(cx - tw / 2, top, tw, sea() - top); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.2;
      for (let y = top; y < sea(); y += tw) { c.beginPath(); c.moveTo(cx - tw / 2, y); c.lineTo(cx + tw / 2, y + tw); c.moveTo(cx + tw / 2, y); c.lineTo(cx - tw / 2, y + tw); c.stroke(); }
      c.fillStyle = '#ff4d4d'; c.shadowColor = '#ff4d4d'; c.shadowBlur = 10; c.beginPath(); c.arc(cx, top - 4, 3, 0, TAU); c.fill(); c.shadowBlur = 0;
      c.fillStyle = '#2b2f36'; c.fillRect(W * .1, sea() - 6, W * .8, 8); } }); }
  function booster(c, r, ang, flame, scorch) { const L = BL(), w = BW();
    c.save(); c.translate(r.x, r.y); c.rotate(ang);
    if (flame > 0) { const fl = (14 + Math.random() * 10) * (.6 + flame), fg = c.createLinearGradient(0, 0, 0, fl * 2.2); fg.addColorStop(0, '#ffffff'); fg.addColorStop(.25, '#fff2a8'); fg.addColorStop(.6, 'rgba(255,140,50,.85)'); fg.addColorStop(1, 'rgba(255,90,30,0)');
      c.fillStyle = fg; c.beginPath(); c.moveTo(-w * .38, 0); c.lineTo(w * .38, 0); c.lineTo(w * .1, fl * 2.2); c.lineTo(-w * .1, fl * 2.2); c.fill();
      c.globalAlpha = .35; c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, 4, w * 1.2, 0, TAU); c.fill(); c.globalAlpha = 1; }
    const bg2 = c.createLinearGradient(-w / 2, 0, w / 2, 0); bg2.addColorStop(0, '#c9ced6'); bg2.addColorStop(.35, '#ffffff'); bg2.addColorStop(1, '#9aa1ab'); c.fillStyle = bg2; c.fillRect(-w / 2, -L, w, L);
    const sc2 = c.createLinearGradient(0, -L * .45, 0, 0); sc2.addColorStop(0, 'rgba(40,30,25,0)'); sc2.addColorStop(1, 'rgba(40,30,25,' + scorch + ')'); c.fillStyle = sc2; c.fillRect(-w / 2, -L * .45, w, L * .45);
    c.fillStyle = '#1d2129'; c.fillRect(-w / 2, -L, w, 5); c.fillRect(-w / 2, -L * .1, w, 3); c.fillStyle = '#e6e9ee'; c.fillRect(-w / 2, -L * .82, w, 2);
    c.fillStyle = '#3a404a'; c.fillRect(-w / 2 - 7, -L + 8, 6, 10); c.fillRect(w / 2 + 1, -L + 8, 6, 10);   /* grid fins */
    c.strokeStyle = '#5c636e'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-w / 2 - 7, -L + 10 + k * 3); c.lineTo(-w / 2 - 1, -L + 10 + k * 3); c.moveTo(w / 2 + 1, -L + 10 + k * 3); c.lineTo(w / 2 + 7, -L + 10 + k * 3); c.stroke(); }
    c.fillStyle = '#2b2f36'; c.fillRect(-w / 2 + 2, -L * .8, 3, 4); c.fillRect(w / 2 - 5, -L * .8, 3, 4);   /* catch pins */
    c.strokeStyle = '#7b838e'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-w / 2, -6); c.lineTo(-w / 2 - 9, 8); c.moveTo(w / 2, -6); c.lineTo(w / 2 + 9, 8); c.stroke();
    c.fillStyle = '#20242b'; c.fillRect(-w * .38, -2, w * .76, 4); c.restore(); }
  function drawParts(c) { st.smoke.forEach(s => { c.globalAlpha = .28 * (1 - s.t / s.life); c.fillStyle = '#d8d0c8'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    st.parts.forEach(p => { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    st.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 16, w: 900, c: q.col, sh: 1 })); }
  g.draw = c => { if (!st) return; const m = M(), W = G.W, H = G.H, key = m + ':' + (m === 2 ? st.n : '') + W + 'x' + H; if (!bg || !bg.width || bgKey !== key) { bg = scene(); bgKey = key; } c.drawImage(bg, 0, 0, W, H);
    const r = st.r;
    if (m === 2) { const z = zone(), R = W * D().ring, gy = ground();
      [[2, 'rgba(255,255,255,.55)'], [1.4, '#ffe14d'], [.8, '#ff9f43'], [.25, '#ff4d4d']].forEach(([k, col]) => { c.fillStyle = col; c.beginPath(); c.ellipse(st.tx, gy + 3, R * k, R * k * .18, 0, 0, TAU); c.fill(); });
      if (!st.res) { c.fillStyle = 'rgba(0,0,0,.18)'; const sh = 1 - (gy - r.y) / gy; c.beginPath(); c.ellipse(r.x, gy + 3, 8 + sh * 14, 3 + sh * 3, 0, 0, TAU); c.fill(); }
      const ry = r.y; c.save(); c.translate(r.x, ry); c.rotate(r.tilt || 0); c.scale(1.6, 1.6); c.translate(0, -12); const cw = 46 * r.open + 8, chh = 22;   /* canopy */
      if (r.open > .05) { const cols = ['#ff5d73', '#ffe14d', '#3ef3ff', '#7dffb0', '#b48cff']; for (let i = 0; i < 5; i++) { c.fillStyle = cols[(i + st.n) % 5]; c.beginPath(); c.moveTo(-cw / 2 + i * cw / 5, -50); c.quadraticCurveTo(-cw / 2 + (i + .5) * cw / 5, -50 - chh * r.open, -cw / 2 + (i + 1) * cw / 5, -50); c.lineTo(-cw / 2 + (i + 1) * cw / 5, -47); c.lineTo(-cw / 2 + i * cw / 5, -47); c.fill(); }
        c.strokeStyle = 'rgba(40,40,50,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-cw / 2, -47); c.lineTo(0, -16); c.lineTo(cw / 2, -47); c.moveTo(-cw / 6, -47); c.lineTo(0, -16); c.lineTo(cw / 6, -47); c.stroke(); }
      c.fillStyle = '#ffcf9e'; c.beginPath(); c.arc(0, -14, 5, 0, TAU); c.fill(); c.fillStyle = '#2b5fd9'; rr(c, -5, -9, 10, 13, 3); c.fill(); c.strokeStyle = '#2b5fd9'; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 4); c.lineTo(-5, 12); c.moveTo(3, 4); c.lineTo(5, 12); c.stroke(); c.restore();
      if (z.peaks || z.n === 'Field') { c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 3; i++) { const x = (W * (.2 + i * .33) + G.t * 12 * (i + 1)) % (W + 80) - 40; c.beginPath(); c.ellipse(x, H * (.18 + i * .08), 30, 10, 0, 0, TAU); c.fill(); } }
      drawParts(c); scoreHud(c, ['SCORE', st.sc, '#ffb96b'], ['JUMP', Math.min(N, st.n + 1) + '/' + N]); banner(c, st.ban); return; }
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, sea() + 10 + k * 18 + Math.sin(x * .04 + G.t * 2 + k) * 3); c.stroke(); }
    if (m === 0) { const hw = dw() / 2, by = sea() - 2 + Math.sin(G.t * 1.7) * 1.5;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(st.bx, by + 18, hw * 1.05, 5, 0, 0, TAU); c.fill();
      c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(st.bx - hw, by); c.lineTo(st.bx + hw, by); c.lineTo(st.bx + hw * .92, by + 16); c.lineTo(st.bx - hw * .92, by + 16); c.fill();
      c.fillStyle = '#5a626e'; c.fillRect(st.bx - hw, by - 6, hw * 2, 6);
      const hw2 = hw * .9; [[1, '#3c4450'], [.6, '#5d7a52'], [.3, '#c9a83a'], [.1, '#ffd24d']].forEach(([k, col]) => { c.fillStyle = col; c.fillRect(st.bx - hw2 * k, by - 6, hw2 * k * 2, 3); });   /* painted target bands: outer, good, great, bullseye */
      c.fillStyle = '#ffd24d'; c.fillRect(st.bx - hw - 3, by - 14, 4, 8); c.fillRect(st.bx + hw - 1, by - 14, 4, 8);
      c.strokeStyle = '#ffd24d'; c.lineWidth = 3; c.beginPath(); c.moveTo(st.bx - 12, by - 20); c.lineTo(st.bx + 12, by - 8); c.moveTo(st.bx + 12, by - 20); c.lineTo(st.bx - 12, by - 8); c.stroke();
      if (Math.abs(st.bv) > 25) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(st.bx - Math.sign(st.bv) * (hw + 14) - 12, by + 12, 24, 3); }
      if (!st.res) { const k = 1 - (sea() - r.y) / sea(); c.fillStyle = 'rgba(0,0,0,' + (.1 + k * .25) + ')'; c.beginPath(); c.ellipse(r.x, sea() - 5, 6 + k * 12, 2.5, 0, 0, TAU); c.fill(); } }
    if (m === 1) { const cx = W * .5, ay = H * .44, gap0 = W * D().gap / 2, gap = lerp(gap0, BW() / 2 + 2, st.arm), len = W * .3;   /* the arms */
      [-1, 1].forEach(s => { const x0 = cx + s * gap, x1 = cx + s * (gap + len); c.fillStyle = '#4a515d'; c.fillRect(Math.min(x0, x1), ay - 6, len, 12); c.fillStyle = '#6b7380'; c.fillRect(Math.min(x0, x1), ay - 6, len, 3);
        c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let k = 0; k < len; k += 10) { c.beginPath(); c.moveTo(Math.min(x0, x1) + k, ay - 6); c.lineTo(Math.min(x0, x1) + k + 10, ay + 6); c.stroke(); }
        c.fillStyle = st.ready && !st.res ? '#7dffb0' : '#ffd24d'; c.fillRect(x0 - (s < 0 ? 4 : 0), ay - 8, 4, 16); });
      if (!st.res && G.diff < 2) { c.setLineDash([4, 6]); c.strokeStyle = 'rgba(125,255,176,.45)'; c.lineWidth = 1.5; c.strokeRect(cx - gap0 + BW() / 2, ay - H * .025 * D().tol - 4, (gap0 - BW() / 2) * 2, (H * .025 * D().tol + 4) * 2); c.setLineDash([]); } }
    let ry = r.y; const lost = st.res && !st.res.ok; if (lost && m === 0) ry = Math.min(r.y + st.res.t * H * .2, H + BL());
    if (!(lost && m === 1 && st.res.t > .2)) booster(c, { x: r.x, y: ry }, st.res && st.res.ok ? 0 : cl(r.vx / (W * .5), -.3, .3), st.res ? 0 : (m === 1 ? r.fl : (sea() - r.y) / (sea() - H * .1) < .25 ? 1 : .5), .55);
    if (m === 0 && !st.res && G.diff < 2) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(r.x, sea() - 24); c.lineTo(r.x - 6, sea() - 34); c.lineTo(r.x + 6, sea() - 34); c.fill(); }
    if (st.flash) { st.flash = Math.max(0, st.flash - .03); c.fillStyle = 'rgba(255,160,80,' + st.flash * .5 + ')'; c.fillRect(0, 0, W, H); }
    drawParts(c); scoreHud(c, ['SCORE', st.sc, '#ffb96b'], ['BOOSTER', Math.min(N, st.n + 1) + '/' + N]); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();
