/* ======================= 15. Ring Toss: four booths, four different tosses =======================
   The same two moves everywhere: aim (point the phone, or put a finger down: the sight sits above it), then toss (flick the
   phone forward underarm, or swipe up: harder goes further). What you aim at, and what the toss has to do, changes per world:
     Classic Boardwalk  Bottle Toss: a crowd of bottles at different depths on a table. Rings fly, bounce off necks, skid and
                        settle; only a ring that drops cleanly over a neck counts (a lucky bounce onto another bottle counts too).
     Neon Nights        Peg Toss: an upright wall of glowing pegs at different heights. You throw at the wall, not down onto it:
                        a soft toss sinks, a hard one rises, so you aim off the peg. Light a whole row for a bonus.
     Wild West          Horseshoe Toss: heavy rope rings and stakes far down a dirt yard. You only choose the direction; how far
                        it goes is how hard you throw. Painted zones round each stake score too; the far stake triples.
     Cosmic Carnival    Orbital Toss: beacons circle a glowing core on paths you can see. A ring flies out along your aim at a
                        speed set by your throw; it catches whatever beacon crosses it, so you throw ahead of them.
   Every ring is a real body: it flies, spins, hits, bounces and settles; nothing is decided by a dice roll. ===== */
const ringtoss = (() => {
  let st = null, S = null, C = null;
  const g = { recentre: true, id: 'ringtoss', n: 'Ring Toss', hue: '#62d6c4', ic: 'grings', line: 'Bottles, pegs, stakes and orbiting beacons: four ring tosses.',
    tag: 'Four ring-toss booths, each a different throw: a crowd of bottles, a wall of glowing pegs, stakes down a dusty yard, beacons in orbit.',
    how: { touch: 'Finger down to aim, swipe up to toss.', motion: 'Point to aim, flick to toss.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  carnWorlds(g, ['Classic Boardwalk: twenty bottles at every depth. Rings bounce off the necks and skid; only a clean drop over a neck counts. Ring the gold one.',
    'Neon Nights: a glowing wall of pegs at different heights. Throw at the wall: soft tosses sink, hard ones rise. Light a whole row.',
    'Wild West: heavy rope rings, stakes far down a dusty yard. Pick the direction; how hard you throw is how far it goes. The far stake triples.',
    'Cosmic Carnival: beacons circle a glowing core. Your ring flies out along your aim and catches whatever crosses it: throw ahead of them.']);
  const WI = () => g.world(), DI = () => G.diff;
  const HAND = () => [.12, C.Y0 - .45, C.Z0 + .55];
  /* ---------- the sight: smoothed so motion doesn't jitter ---------- */
  function rawAim() { if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .5, G.H * .52 - MO.py * G.H * .3]; return st.aim; }
  function aimNow() { const h = aimHeld(st); if (h) return h; const a = rawAim(); if (!a) { st.sm = null; return null; } if (!st.sm || G.mode !== 'motion') st.sm = a.slice(); return st.sm; }
  /* ---------- drawing a ring: plastic, neon tube, rope or energy ---------- */
  const RCOL = [['#ff5d73', '#ffd166', '#5bc0eb', '#9bc53d'], ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'], ['#c9a46a', '#b8915a', '#d4b07a', '#a8824e'], ['#7dffea', '#b48cff', '#ff7ad9', '#ffe14d']];
  function ringShape(c, x, y, R, sq, rot, col, w, style, a = 1) { if (R < .6) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); const ry = Math.max(.6, R * sq);
    if (style === 3) { CARN.lamp(c, 0, 0, col, R * 1.9, .55); c.strokeStyle = col; c.lineWidth = w * 1.5; c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, w * .45); c.stroke(); c.restore(); return; }
    if (style === 1) { c.strokeStyle = col; c.globalAlpha = a * .35; c.lineWidth = w * 3; c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, TAU); c.stroke(); c.globalAlpha = a; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, w * .35); c.stroke(); c.restore(); return; }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = w * 1.25; c.beginPath(); c.ellipse(0, w * .2, R, ry, 0, 0, TAU); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, TAU); c.stroke();
    if (style === 2) { c.strokeStyle = 'rgba(60,34,12,.7)'; c.lineWidth = Math.max(1, w * .3); c.setLineDash([w * .7, w * .6]); c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, w * .28); c.beginPath(); c.ellipse(0, -w * .15, R * .96, ry * .96, 0, Math.PI * 1.1, Math.PI * 1.6); c.stroke(); c.restore(); }
  /* a ring in the world: flat (lying, or flying) or upright (hanging on a peg) */
  function ring3(c, r, style) { if (r.z - C.Z0 < .3) return; const [sx, sy, k] = C.P(r.x, r.y, r.z), R = r.R * k, w = Math.max(2, r.w * k);
    const view = cl(Math.abs(C.Y0 - r.y) / Math.max(.3, r.z - C.Z0) * 1.3, .14, 1), sq = r.up ? .92 : r.fly ? cl(view * .7 + .35 * Math.abs(Math.sin(r.spin)), .12, 1) : view;
    ringShape(c, sx, sy, R, sq, r.up ? 0 : Math.sin(r.spin * .5) * .25 * (r.fly ? 1 : 0) + (r.swing || 0), r.col, w, style, r.a == null ? 1 : r.a); }

  /* ======== Classic Boardwalk: Bottle Toss ======== */
  const TY = .78, NH = .31, BR = .068, NR = .02;
  const BOT = {
    cam: () => CARN.cam({ f: Math.min(G.W * 1.35, G.H * .7), hor: G.H * .31, Z0: .05, Y0: 1.85 }),
    start() { st.bot = []; const n = 20, gold = 1 + (Math.random() * 3 | 0); const used = [];
      for (let r = 0; r < 5; r++) for (let k = 0; k < 4 + (r % 2); k++) { const z = 2.0 + r * .36 + rnd(-.06, .06), x = (k - (3 + r % 2) / 2) * .34 + rnd(-.05, .05); used.push({ x, z, r }); }
      used.slice(0, n).forEach((p, i) => st.bot.push({ x: p.x, z: p.z, kind: p.r === 4 && i % 4 === gold ? 'gold' : (i * 7) % 5 === 0 ? 'red' : (i * 3) % 4 === 1 ? 'blue' : 'green', ring: null, wob: 0 }));
      if (!st.bot.some(b => b.kind === 'gold')) st.bot[st.bot.length - 2].kind = 'gold'; st.rings = 10; },
    PTS: { green: 10, blue: 20, red: 30, gold: 100 },
    target: a => { const [x, z] = C.floor(a[0], a[1], TY + NH); return [x, TY + NH + .02, z]; },
    tol: () => [.06, .045, .032][DI()],
    back(c, th) { const P = C.P, [x0, y0] = P(-1.4, 2.35, 4.15), [x1, y1] = P(1.4, TY - .1, 4.15);
      for (let i = 0; i < 12; i++) { const u = x0 + (x1 - x0) * i / 12; let gr = c.createLinearGradient(u, 0, u + (x1 - x0) / 12, 0); gr.addColorStop(0, CARN.shade(th.stripe[i % 2], -.2)); gr.addColorStop(.5, th.stripe[i % 2]); gr.addColorStop(1, CARN.shade(th.stripe[i % 2], -.3)); c.fillStyle = gr; c.fillRect(u, y0, (x1 - x0) / 12 + 1, y1 - y0); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0, y1 - (y1 - y0) * .25, x1 - x0, (y1 - y0) * .25);
      const q = [P(-.95, TY, 1.8), P(.95, TY, 1.8), P(.95, TY, 3.95), P(-.95, TY, 3.95)]; let gr = c.createLinearGradient(0, q[2][1], 0, q[0][1]); gr.addColorStop(0, '#5a3218'); gr.addColorStop(1, '#8a5530'); c.fillStyle = gr; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
      c.strokeStyle = 'rgba(20,8,0,.35)'; c.lineWidth = 1; for (let x = -.95; x < .95; x += .19) { const a = P(x, TY, 1.8), b = P(x, TY, 3.95); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      const f0 = P(-.95, TY, 1.8), f1 = P(.95, TY - .3, 1.8); gr = c.createLinearGradient(0, f0[1], 0, f1[1]); gr.addColorStop(0, '#d63a48'); gr.addColorStop(1, '#7a1420'); c.fillStyle = gr; c.fillRect(f0[0], f0[1], f1[0] - f0[0], f1[1] - f0[1]);
      c.fillStyle = th.trim; c.fillRect(f0[0], f0[1], f1[0] - f0[0], 3); c.fillRect(f0[0], f1[1] - 4, f1[0] - f0[0], 4);
      for (let i = 0; i < 7; i++) { const x = f0[0] + (f1[0] - f0[0]) * (i + .5) / 7, y = (f0[1] + f1[1]) / 2; c.fillStyle = '#ffd166'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, rr2 = k % 2 ? 3 : 7; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.fill(); } },
    bottle(c, o) { const [bx, by, k] = C.P(o.x + Math.sin(o.wob * 30) * o.wob * .05, TY, o.z), w = BR * k, h = .19 * k, nw = NR * k, nh = NH * k - h, col = { gold: '#e8b923', red: '#c93a3a', blue: '#2f6fb0', green: '#2f8a4a' }[o.kind];
      CARN.shadow(c, bx + w * .4, by, w * 1.5, w * .45, .4);
      const gr = c.createLinearGradient(bx - w, 0, bx + w, 0); gr.addColorStop(0, CARN.shade(col, -.55)); gr.addColorStop(.28, CARN.shade(col, .35)); gr.addColorStop(.36, '#ffffffcc'); gr.addColorStop(.46, col); gr.addColorStop(.8, CARN.shade(col, -.35)); gr.addColorStop(1, CARN.shade(col, -.7)); c.fillStyle = gr; c.globalAlpha = .93;
      c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx - w, by - h); c.bezierCurveTo(bx - w, by - h - nh * .35, bx - nw, by - h - nh * .3, bx - nw, by - h - nh * .55); c.lineTo(bx - nw, by - h - nh); c.lineTo(bx + nw, by - h - nh); c.lineTo(bx + nw, by - h - nh * .55); c.bezierCurveTo(bx + nw, by - h - nh * .3, bx + w, by - h - nh * .35, bx + w, by - h); c.lineTo(bx + w, by); c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(bx - w * .55, by - h * .9, w * .18, h * .75); c.fillStyle = CARN.shade(col, -.4); c.fillRect(bx - nw * 1.3, by - h - nh, nw * 2.6, Math.max(1.5, nh * .08));
      if (o.kind === 'gold') CARN.lamp(c, bx, by - h - nh * .5, '#ffe08a', w * 2.6, .35 + .2 * Math.sin(G.t * 4));
      if (o.ring) { const r = o.ring; ring3(c, { x: o.x, y: TY + NH - r.t * (NH - .2) - .005, z: o.z, R: .085, w: .022, col: r.col, spin: 0 }, 0); } },
    draw(c) { const items = st.bot.map(o => ({ z: o.z, d: () => BOT.bottle(c, o) })); st.flat.forEach(r => items.push({ z: r.z + .001, d: () => { const [sx, sy, k] = C.P(r.x, r.y, r.z); CARN.shadow(c, sx, sy + 1, r.R * k * 1.15, r.R * k * .35, .3); ring3(c, r, 0); } }));
      if (st.fly) { const r = st.fly; items.push({ z: r.z - .001, d: () => { if (r.y > TY && Math.abs(r.x) < .95 && r.z > 1.8 && r.z < 3.95) { const [sx, sy, k] = C.P(r.x, TY, r.z); CARN.shadow(c, sx, sy, r.R * k * 1.2, r.R * k * .4, cl(.4 - (r.y - TY) * .4, .05, .4)); } ring3(c, r, 0); } }); }
      items.sort((a, b) => b.z - a.z).forEach(i => i.d()); },
    /* physics of a flying ring among the bottles */
    sim(r, dt) { const top = TY + NH, py = r.y; r.vy -= 9.8 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.spin += r.vs * dt;
      for (const b of st.bot) { const dx = r.x - b.x, dz = r.z - b.z, d = Math.hypot(dx, dz);
        if (!b.ring && py >= top && r.y < top && r.vy < 0) { if (d < BOT.tol()) return { hit: 'ringer', b }; if (d < r.R + NR + .012) { const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, vn = r.vx * nx + r.vz * nz; r.vx = (r.vx - 2 * Math.min(0, vn) * nx) * .45 + nx * .55; r.vz = (r.vz - 2 * Math.min(0, vn) * nz) * .45 + nz * .55; r.vy = Math.abs(r.vy) * .35 + .4; r.vs = rnd(-18, 18); r.y = top + .002; b.wob = .5; SFX.ding(.35); buzz(6); st.bounced = true; CARN.fx.burst(...C.P(b.x, top, b.z).slice(0, 2), { n: 6, cols: ['#fff'], v0: 40, v1: 120, g: 200 }); } }
        if (r.y < TY + .2 && r.y > TY - .01 && d < r.R + BR && d > r.R - BR * .3) { const nx = dx / (d || 1), nz = dz / (d || 1), vn = r.vx * nx + r.vz * nz; if (vn < 0) { r.vx -= 1.6 * vn * nx; r.vz -= 1.6 * vn * nz; b.wob = .3; SFX.clack(.25); } } }
      const onTable = Math.abs(r.x) < .95 && r.z > 1.8 && r.z < 3.95;
      if (onTable && r.y <= TY + .005 && py > TY - .02) { r.y = TY + .005; if (r.vy < -.9) { r.vy = -r.vy * .28; r.vx *= .6; r.vz *= .6; SFX.thud(.25); } else { r.vy = 0; const f = Math.exp(-5 * dt); r.vx *= f; r.vz *= f; r.vs *= f; if (Math.hypot(r.vx, r.vz) < .06) return { hit: 'rest' }; } }
      if (r.y < TY - .35 || r.z > 4.6) return { hit: 'gone' }; return null; },
    land(res, r) { if (res.hit === 'ringer') { const b = res.b, pts = BOT.PTS[b.kind] * (st.bounced ? 2 : 1); b.ring = { col: r.col, t: 0 }; st.sc += pts; st.made++; b.wob = .4; const [sx, sy] = C.P(b.x, TY + NH, b.z);
        SFX.ding(b.kind === 'gold' ? 1 : .8); if (b.kind !== 'green') SFX.cheer(b.kind === 'gold' ? 1.2 : .6); buzz(30); CARN.cheer(0, sx, sy, b.kind === 'gold'); CARN.fx.text(sx, sy - 30, (st.bounced ? 'Lucky bounce! ' : '') + '+' + pts, b.kind === 'gold' ? '#ffd166' : '#fff', b.kind === 'gold' ? 28 : 22);
        if (b.kind === 'gold') st.ban = mkBanner('GOLD RINGER!', '#ffd166', { z: 34, d: 1.4, y: G.H * .3 }); return; }
      if (res.hit === 'rest') { st.flat.push(Object.assign({}, r, { fly: false })); const near = st.bot.reduce((m, b) => Math.min(m, Math.hypot(b.x - r.x, b.z - r.z)), 9), [sx, sy] = C.P(r.x, TY, r.z); CARN.fx.text(sx, sy - 20, near < .14 ? 'So close' : 'Missed', near < .14 ? '#fff' : '#ffb0b0', 18); }
      else SFX.groan(); },
  };

  /* ======== Neon Nights: Peg Toss ======== */
  const WZ = 3.2;
  const PEG = {
    cam: () => CARN.cam({ f: Math.min(G.W * 1.4, G.H * .72), hor: G.H * .5, Z0: -.6, Y0: 1.4 }),
    start() { st.pegs = []; const rows = [[.62, 10, 4], [1.05, 25, 4], [1.5, 50, 3], [1.92, 100, 2]];
      rows.forEach(([y, pts, n], r) => { for (let i = 0; i < n; i++) st.pegs.push({ x: (i - (n - 1) / 2) * (n > 3 ? .42 : .5) + (r % 2 ? .1 : -.06), y, len: [.24, .2, .17, .14][r], pts, row: r, ring: null, lit: 0, hot: 0 }); });
      st.rings = 10; st.rowsLit = new Set(); st.hotT = 3; },
    target: a => { const [x, y] = C.wall(a[0], a[1], WZ - .18); return [x, y, WZ - .18]; },
    tol: () => [.075, .055, .04][DI()],
    back(c, th) { const P = C.P, a = P(-1.35, 2.5, WZ), b = P(1.35, .0, WZ); c.fillStyle = '#0b0520'; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      c.strokeStyle = 'rgba(140,107,255,.25)'; c.lineWidth = 1; for (let x = -1.18; x <= 1.18; x += .148) { const p = P(x, 2.45, WZ), q = P(x, 0, WZ); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } for (let y = 0; y <= 2.45; y += .15) { const p = P(-1.18, y, WZ), q = P(1.18, y, WZ); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
      CARN.tube(c, [a, [b[0], a[1]], b, [a[0], b[1]]].map(p => [p[0], p[1]]), th.tube[0], 2.4, true);
      [[.62, '#7dff6a'], [1.05, '#3ef3ff'], [1.5, '#8c6bff'], [1.92, '#ff3df0']].forEach(([y, col]) => { const p = P(-1.1, y - .2, WZ), q = P(1.1, y - .2, WZ); CARN.tube(c, [[p[0], p[1]], [q[0], q[1]]], col, 1.1); }); },
    pegPts(p) { const [tx, ty, tk] = C.P(p.x, p.y, WZ - p.len), [bx, by, bk] = C.P(p.x, p.y - .02, WZ); return { tx, ty, tk, bx, by, bk }; },
    drawPeg(c, p) { const q = PEG.pegPts(p), col = ['#7dff6a', '#3ef3ff', '#8c6bff', '#ff3df0'][p.row], on = p.lit > 0 || p.hot > 0;
      CARN.lamp(c, q.bx, q.by, col, 22 + (on ? 26 : 0), on ? .9 : .35); c.strokeStyle = '#2a2240'; c.lineCap = 'round'; c.lineWidth = Math.max(4, .05 * q.tk); c.beginPath(); c.moveTo(q.bx, q.by); c.lineTo(q.tx, q.ty); c.stroke();
      c.strokeStyle = on ? '#fff' : col; c.lineWidth = Math.max(1.5, .014 * q.tk); c.beginPath(); c.moveTo(q.bx, q.by); c.lineTo(q.tx, q.ty); c.stroke(); CARN.ball(c, q.tx, q.ty, Math.max(4, .045 * q.tk), on ? '#ffffff' : col, { hi: '#fff' });
      if (p.hot > 0) { c.strokeStyle = `rgba(255,225,77,${.5 + .5 * Math.sin(G.t * 12)})`; c.lineWidth = 2; c.beginPath(); c.arc(q.tx, q.ty, .07 * q.tk, 0, TAU); c.stroke(); }
      txt(c, String(p.pts * (p.hot > 0 ? 2 : 1)), q.bx, q.by + .09 * q.bk, { s: Math.max(12, .07 * q.bk), w: 800, c: p.hot > 0 ? '#ffe14d' : CARN.hexA(col, .9) }); },
    draw(c) { const items = st.pegs.map(p => ({ z: WZ - .01, d: () => { PEG.drawPeg(c, p); if (p.ring) { const r = p.ring; ring3(c, { x: p.x, y: p.y - .075 + Math.sin(r.ph) * .004, z: WZ - p.len * (.35 + .5 * (1 - r.t)), R: .1, w: .02, col: r.col, up: true, swing: Math.sin(r.ph) * r.amp, spin: 0 }, 1); } } }));
      st.flat.forEach(r => items.push({ z: r.z, d: () => ring3(c, r, 1) }));
      if (st.fly) { const r = st.fly; items.push({ z: Math.min(r.z, WZ - .2), d: () => ring3(c, r, 1) }); }
      items.sort((a, b) => b.z - a.z).forEach(i => i.d());
      const fl = C.P(0, 0, 1.2); let gr = c.createLinearGradient(0, fl[1] - 30, 0, G.H); gr.addColorStop(0, 'rgba(255,61,240,0)'); gr.addColorStop(1, 'rgba(255,61,240,.08)'); c.fillStyle = gr; c.fillRect(0, fl[1] - 30, G.W, G.H); },
    sim(r, dt) { r.vy -= 9.8 * dt; const pz = r.z; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.spin += r.vs * dt;
      for (const p of st.pegs) { const tz = WZ - p.len; if (pz < tz && r.z >= tz && r.vz > 0) { const d = Math.hypot(r.x - p.x, r.y - (p.y + .02)); if (!p.ring && d < PEG.tol() + .02) return { hit: 'ringer', p }; if (d < r.R + .03) { r.vz = -Math.abs(r.vz) * .2; r.vx += (r.x - p.x) * 6; r.vy = Math.abs(r.vy) * .2; SFX.ding(.3); p.lit = Math.max(p.lit, .3); r.up = false; } } }
      if (r.z >= WZ - .02 && r.vz > 0) { r.z = WZ - .02; r.vz = -r.vz * .2; r.vx *= .5; SFX.thud(.3); const [sx, sy] = C.P(r.x, r.y, r.z); CARN.fx.burst(sx, sy, { n: 8, cols: ['#ff3df0', '#3ef3ff'], v0: 40, v1: 140, g: 300 }); }
      if (r.y <= .01) { r.y = .01; r.up = false; if (r.vy < -1) { r.vy = -r.vy * .25; r.vx *= .5; r.vz *= .5; SFX.thud(.2); } else { r.vy = 0; const f = Math.exp(-5 * dt); r.vx *= f; r.vz *= f; if (Math.hypot(r.vx, r.vz) < .08) return { hit: 'rest' }; } }
      return null; },
    land(res, r) { if (res.hit === 'ringer') { const p = res.p, pts = p.pts * (p.hot > 0 ? 2 : 1); p.ring = { col: r.col, t: 0, ph: 0, amp: .35 }; p.lit = 1; st.sc += pts; st.made++; const q = PEG.pegPts(p);
        SFX.ding(.6 + p.row * .12); SFX.cheer(.4 + p.row * .2); buzz(30); CARN.cheer(1, q.tx, q.ty, p.row >= 2); CARN.fx.text(q.tx, q.ty - 30, '+' + pts, p.hot > 0 ? '#ffe14d' : '#fff', p.row >= 2 ? 28 : 22);
        const row = st.pegs.filter(x => x.row === p.row); if (!st.rowsLit.has(p.row) && row.every(x => x.ring)) { st.rowsLit.add(p.row); st.sc += 50 * (p.row + 1); st.ban = mkBanner('ROW LIT! +' + 50 * (p.row + 1), '#3ef3ff', { z: 30, d: 1.5, y: G.H * .3 }); SFX.chime(); row.forEach(x => { const q2 = PEG.pegPts(x); CARN.cheer(1, q2.tx, q2.ty, true); }); }
        return; }
      if (res.hit === 'rest') { st.flat.push(Object.assign({}, r, { fly: false })); const [sx, sy] = C.P(r.x, .1, r.z); CARN.fx.text(sx, sy - 30, 'Missed', '#ffb0ff', 18); } },
    step(dt) { st.pegs.forEach(p => { if (p.ring) { p.ring.t = Math.min(1, p.ring.t + dt * 2.5); p.ring.ph += dt * 7; p.ring.amp *= Math.exp(-dt * 1.4); } else p.lit = Math.max(0, p.lit - dt); p.hot = Math.max(0, p.hot - dt); });
      st.hotT -= dt; if (st.hotT <= 0) { st.hotT = rnd(4, 7); const free = st.pegs.filter(p => !p.ring); if (free.length) { free[(Math.random() * free.length) | 0].hot = [4, 3, 2.2][DI()]; SFX.tick(.6); } } },
  };

  /* ======== Wild West: Horseshoe-style Ring Toss ======== */
  const SH = .34;
  const HORSE = {
    cam: () => CARN.cam({ f: Math.min(G.W * 1.7, G.H * .95), hor: G.H * .43, Z0: -1.2, Y0: 1.6 }),
    round() { const R = st.round, lay = [[[-.6, 5], [.5, 8], [-.1, 11.5]], [[.7, 5.5], [-.6, 8.5], [.3, 12]], [[0, 4.5], [-.8, 9], [.8, 10.5]], [[-.4, 6], [.6, 7.5], [0, 12.5]]][R % 4];
      st.stakes = lay.map(([x, z], i) => ({ x, z, m: i + 1 })); st.flat = []; st.left = 3; S = null; },
    start() { st.round = 0; st.rings = 12; HORSE.round(); },
    /* aiming here is only a direction; the throw sets the distance */
    dir: a => cl((a[0] - G.W / 2) / (G.W * .45), -1, 1) * .17,
    target(a, r) { const D = cl(8 * Math.pow(r, [.85, 1, 1.1][DI()]), 2.5, 15), ang = HORSE.dir(a) + rnd(-1, 1) * [.008, .014, .02][DI()]; return [Math.sin(ang) * D, SH + .03, .4 + Math.cos(ang) * D]; },
    tol: () => [.11, .08, .06][DI()],
    back(c, th) { const P = C.P; st.stakes.forEach(s => { [[.75, 'rgba(240,220,180,.22)'], [.35, 'rgba(255,240,200,.3)']].forEach(([rad, col]) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, p = P(s.x + Math.cos(a) * rad, 0, s.z + Math.sin(a) * rad); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); });
      const p = P(s.x, 0, s.z); c.fillStyle = 'rgba(70,40,15,.25)'; c.beginPath(); c.ellipse(p[0], p[1], p[2] * .3, p[2] * .07, 0, 0, TAU); c.fill(); });
      const l0 = P(-1.4, 0, .5), l1 = P(1.4, 0, .5); c.strokeStyle = 'rgba(255,240,210,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(l0[0], l0[1]); c.lineTo(l1[0], l1[1]); c.stroke();   /* the throwing line */
      for (let i = 0; i < 6; i++) { const z = 3 + i * 2.2, a = P(-2.4, 0, z), b = P(-2.4, .9, z), a2 = P(2.4, 0, z), b2 = P(2.4, .9, z); c.strokeStyle = '#4a3018'; c.lineWidth = Math.max(1.5, a[2] * .05); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
      [[.85, '#6a4a2a'], [.5, '#5a3c20']].forEach(([y, col]) => { [-2.4, 2.4].forEach(x => { const a = P(x, y, 3), b = P(x, y, 14); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); }); },
    stake(c, s) { const [bx, by, k] = C.P(s.x, 0, s.z), [tx, ty] = C.P(s.x, SH, s.z), w = Math.max(2, .045 * k); CARN.shadow(c, bx + w * 2, by, w * 4, w, .35);
      const gr = c.createLinearGradient(bx - w, 0, bx + w, 0); gr.addColorStop(0, '#3a2410'); gr.addColorStop(.4, '#9a7040'); gr.addColorStop(1, '#2a1808'); c.fillStyle = gr; c.fillRect(bx - w / 2, ty, w, by - ty);
      c.fillStyle = '#c9a24a'; c.beginPath(); c.ellipse(tx, ty, w * .6, w * .25, 0, 0, TAU); c.fill(); txt(c, '×' + s.m, tx, ty - Math.max(10, .12 * k), { s: Math.max(10, .09 * k), w: 900, c: '#ffe0a8', sh: 1 }); },
    draw(c) { const items = st.stakes.map(s => ({ z: s.z, d: () => HORSE.stake(c, s) })); st.flat.forEach(r => items.push({ z: r.z + (r.on ? -.01 : .01), d: () => { const [sx, sy, k] = C.P(r.x, 0, r.z); CARN.shadow(c, sx, sy + 1, r.R * k * 1.1, r.R * k * .3, .35); ring3(c, r, 2); } }));
      if (st.fly) { const r = st.fly; items.push({ z: r.z - .05, d: () => { const [sx, sy, k] = C.P(r.x, 0, r.z); CARN.shadow(c, sx, sy, r.R * k, r.R * k * .3, cl(.35 - r.y * .1, .05, .35)); ring3(c, r, 2); } }); }
      items.sort((a, b) => b.z - a.z).forEach(i => i.d());
      const a = !st.fly && !st.over ? aimNow() : null; if (a) { const ang = HORSE.dir(a), p0 = C.P(0, .01, .5); c.save(); c.setLineDash([6, 8]); c.strokeStyle = 'rgba(255,230,180,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(p0[0], p0[1]); for (let d = 1; d <= 14; d += 1) { const p = C.P(Math.sin(ang) * d, .01, .5 + Math.cos(ang) * d); c.lineTo(p[0], p[1]); } c.stroke(); c.restore(); }
      if (st.last) { const p = C.P(st.last[0], 0, st.last[1]); c.strokeStyle = 'rgba(255,230,180,.4)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(p[0], p[1], 6, 2.5, 0, 0, TAU); c.stroke(); } },
    sim(r, dt) { const py = r.y; r.vy -= 9.8 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.spin += r.vs * dt;
      for (const s of st.stakes) { const dx = r.x - s.x, dz = r.z - s.z, d = Math.hypot(dx, dz);
        if (py >= SH && r.y < SH && r.vy < 0) { if (d < HORSE.tol()) return { hit: 'ringer', s }; if (d < r.R + .04) { const nx = dx / (d || 1), nz = dz / (d || 1); r.vx = r.vx * .3 + nx * 1.1; r.vz = r.vz * .3 + nz * 1.1; r.vy = Math.abs(r.vy) * .25; SFX.ding(.25); SFX.clack(.4); r.lean = s; } }
        if (r.y < SH && r.y > 0 && Math.abs(d - r.R) < .03) { const nx = dx / (d || 1), nz = dz / (d || 1), vn = r.vx * nx + r.vz * nz, side = d > r.R ? 1 : -1; if (vn * side < 0) { r.vx -= 1.5 * vn * nx; r.vz -= 1.5 * vn * nz; SFX.clack(.3); } } }
      if (r.y <= 0) { r.y = 0; if (r.vy < -1.2) { r.vy = -r.vy * .18; r.vx *= .5; r.vz *= .5; r.vs *= .3; SFX.bounce(.8); const [sx, sy] = C.P(r.x, 0, r.z); CARN.fx.burst(sx, sy, { n: 14, kind: 'dust', cols: ['#d9b98c', '#c4a070'], v0: 30, v1: 110, up: 40, g: -10, s0: 3, s1: 7, life: 1 }); buzz(12); }
        else { r.vy = 0; const f = Math.exp(-7 * dt); r.vx *= f; r.vz *= f; r.vs *= f; if (Math.hypot(r.vx, r.vz) < .07) return { hit: 'rest' }; } }
      if (r.z > 16) return { hit: 'gone' }; return null; },
    land(res, r) { st.last = [r.x, r.z]; let pts = 0, msg = 'Missed', col = '#ffb0b0';
      if (res.hit === 'ringer') { const s = res.s; r.x = s.x; r.z = s.z; r.y = .04; r.on = true; pts = 15 * s.m; msg = 'RINGER! +' + pts; col = '#ffd166'; SFX.ding(1); SFX.cheer(.5 + s.m * .25); buzz(40); const [sx, sy] = C.P(s.x, SH, s.z); CARN.cheer(2, sx, sy, s.m === 3); st.made++; }
      else if (res.hit === 'rest') { let best = null; st.stakes.forEach(s => { const d = Math.hypot(r.x - s.x, r.z - s.z); if (!best || d < best.d) best = { s, d }; });
        if (best && best.d < r.R + .05) { pts = 6 * best.s.m; msg = 'Leaner +' + pts; col = '#ffe0a8'; } else if (best && best.d < .35) { pts = 5 * best.s.m; msg = '+' + pts; col = '#ffe0a8'; } else if (best && best.d < .75) { pts = 2 * best.s.m; msg = '+' + pts; col = '#fff'; }
        if (pts) SFX.ding(.5); }
      else SFX.groan();
      st.sc += pts; if (res.hit !== 'gone') st.flat.push(Object.assign({}, r, { fly: false })); const [sx, sy] = C.P(r.x, .3, r.z); CARN.fx.text(sx, sy - 24, msg, col, pts >= 30 ? 26 : 20);
      st.left--; if (st.left <= 0 && st.rings > 0) { st.round++; const tk = st; setTimeout(() => { if (st !== tk || st.over || WI() !== 2) return; HORSE.round(); st.ban = mkBanner('Round ' + (st.round + 1), '#ffb54a', { z: 30, d: 1.2, y: G.H * .3, sub: 'The stakes have moved' }); }, 1300); } },
  };

  /* ======== Cosmic Carnival: Orbital Ring Toss ======== */
  const CORE = [0, 1.45, 6.4];
  const ORB = {
    cam: () => CARN.cam({ f: Math.min(G.W * 1.3, G.H * .68), hor: G.H * .55, Z0: -1, Y0: 1.6 }),
    start() { const sp = [.75, 1, 1.25][DI()]; st.beacons = [
      { R: 1.6, w: .55 * sp, inc: .35, ph: 0, r: .2, pts: 10, col: '#7dffea' }, { R: 1.6, w: .55 * sp, inc: .35, ph: Math.PI, r: .2, pts: 10, col: '#7dffea' },
      { R: 2.6, w: -.42 * sp, inc: -.25, ph: 1, r: .16, pts: 20, col: '#b48cff' }, { R: 2.6, w: -.42 * sp, inc: -.25, ph: 1 + TAU / 3, r: .16, pts: 20, col: '#b48cff' }, { R: 2.6, w: -.42 * sp, inc: -.25, ph: 1 + TAU * 2 / 3, r: .16, pts: 20, col: '#b48cff' },
      { R: 3.6, w: .7 * sp, inc: .5, ph: 2, r: .12, pts: 50, col: '#ff7ad9' }].map(b => Object.assign(b, { caught: 0, lock: null })); st.rings = 12; st.comet = null; st.cometT = 6; },
    pos(b, t) { const a = b.ph + b.w * t; return [CORE[0] + Math.cos(a) * b.R, CORE[1] + Math.sin(a) * b.R * b.inc, CORE[2] + Math.sin(a) * b.R * .75]; },
    back(c, th) { const P = C.P; const [cx, cy, k] = P(...CORE); CARN.lamp(c, cx, cy, '#ffe9a8', k * 1.3, .8); CARN.lamp(c, cx, cy, '#7dffea', k * 2.4, .3); CARN.ball(c, cx, cy, k * .38, '#ffd98a', { hi: '#fff' });
      for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,230,160,${.25 - i * .06})`; c.lineWidth = 1; c.beginPath(); c.ellipse(cx, cy, k * (.55 + i * .12), k * (.55 + i * .12) * .3, .3, 0, TAU); c.stroke(); } },
    orbitPath(c, b) { c.strokeStyle = CARN.hexA(b.col, .28); c.lineWidth = 1.5; c.setLineDash([3, 7]); c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, p = C.P(CORE[0] + Math.cos(a) * b.R, CORE[1] + Math.sin(a) * b.R * b.inc, CORE[2] + Math.sin(a) * b.R * .75); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.setLineDash([]); },
    beacon(c, b, p) { const [sx, sy, k] = C.P(...p), r = b.r * k; CARN.lamp(c, sx, sy, b.col, r * 3.2, .55); CARN.ball(c, sx, sy, r, b.col, { hi: '#fff' }); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.ellipse(sx, sy, r * 1.5, r * .4, G.t * 2, 0, TAU); c.stroke();
      if (b.flash > 0) CARN.lamp(c, sx, sy, '#fff', r * 6 * b.flash, b.flash);
      if (b.caught) for (let i = 0; i < Math.min(b.caught, 4); i++) ringShape(c, sx, sy, r * (1.9 + i * .35), .32, Math.sin(G.t * 1.5 + i) * .4, RCOL[3][i % 4], Math.max(1.5, .02 * k), 3, .9);
      if (b.pts >= 50) txt(c, '50', sx, sy - r * 2.6, { s: Math.max(9, r * .9), w: 800, c: '#ff7ad9' }); },
    draw(c) { st.beacons.forEach(b => ORB.orbitPath(c, b)); const t = st.t, items = st.beacons.map(b => { const p = ORB.pos(b, t); return { z: p[2], d: () => ORB.beacon(c, b, p) }; });
      const [cx, cy] = C.P(...CORE); items.push({ z: CORE[2], d: () => CARN.lamp(c, cx, cy, '#fff4c8', 30 + 6 * Math.sin(G.t * 3), .5) });
      if (st.comet) { const m = st.comet; items.push({ z: m.z, d: () => { const [sx, sy, k] = C.P(m.x, m.y, m.z); for (let i = 1; i < 8; i++) { const [tx, ty] = C.P(m.x - m.vx * i * .05, m.y - m.vy * i * .05, m.z); CARN.lamp(c, tx, ty, '#ffe14d', k * .25 * (1 - i / 8), .5); } CARN.ball(c, sx, sy, Math.max(3, k * .12), '#ffe14d', { hi: '#fff' }); txt(c, '100', sx, sy - k * .3, { s: Math.max(9, k * .1), w: 800, c: '#ffe14d' }); } }); }
      if (st.fly) { const r = st.fly; items.push({ z: r.z, d: () => { for (let i = 1; i < 6; i++) { if (r.z - r.vz * i * .025 - C.Z0 < .4) break; const [tx, ty, tk] = C.P(r.x - r.vx * i * .025, r.y - r.vy * i * .025, r.z - r.vz * i * .025); ringShape(c, tx, ty, r.R * tk, .5, 0, r.col, 2, 3, .25 * (1 - i / 6)); } ring3(c, r, 3); } }); }
      items.sort((a, b) => b.z - a.z).forEach(i => i.d()); },
    step(dt) { st.beacons.forEach(b => { b.flash = Math.max(0, (b.flash || 0) - dt * 2); });
      if (!st.comet) { st.cometT -= dt; if (st.cometT <= 0) { const s = Math.random() < .5 ? -1 : 1; st.comet = { x: -s * 4.5, y: rnd(1.2, 2.6), z: rnd(5, 9), vx: s * [1.6, 2.2, 2.8][DI()], vy: rnd(-.15, .15), t: 0 }; st.cometT = rnd(8, 13); } }
      else { const m = st.comet; m.x += m.vx * dt; m.y += m.vy * dt; if (Math.abs(m.x) > 5) st.comet = null; } },
    sim(r, dt) { r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.spin += r.vs * dt; r.R = .12 + Math.min(.06, r.t * .05);
      for (const b of st.beacons) { const p = ORB.pos(b, st.t); if (Math.hypot(r.x - p[0], r.y - p[1], r.z - p[2]) < b.r + [.26, .2, .15][DI()]) return { hit: 'ringer', b, p }; }
      const m = st.comet; if (m && Math.hypot(r.x - m.x, r.y - m.y, r.z - m.z) < [.34, .28, .22][DI()]) return { hit: 'comet', p: [m.x, m.y, m.z] };
      if (r.z > 14 || r.t > 3) return { hit: 'gone' }; return null; },
    land(res, r) { if (res.hit === 'gone') { SFX.groan(); CARN.fx.text(G.W / 2, G.H * .35, 'Lost in space', '#b48cff', 18); return; }
      const [sx, sy] = C.P(...res.p); let pts;
      if (res.hit === 'comet') { pts = 100; st.comet = null; st.ban = mkBanner('COMET CATCH!', '#ffe14d', { z: 32, d: 1.4, y: G.H * .3 }); }
      else { const b = res.b; b.caught++; b.flash = 1; pts = b.pts * b.caught; }
      st.sc += pts; st.made++; SFX.chime(); SFX.cheer(.5); buzz(30); CARN.cheer(3, sx, sy, pts >= 50); CARN.fx.text(sx, sy - 34, '+' + pts, '#e8fbff', pts >= 50 ? 28 : 22); },
  };

  const MODES = [BOT, PEG, HORSE, ORB], M = () => MODES[WI()];
  const STYLE = () => WI();
  g.lay = () => { if (!st) return; C = M().cam(); S = null; };
  g.start = () => { st = { sc: 0, made: 0, ban: null, fly: null, flat: [], aim: null, over: false, t: 0, sm: null, last: null }; CARN.fx.clear(); C = M().cam(); M().start(); S = null; };
  function scene() { if (S && S.bg) S.bg.width = 0; const wi = WI(), m = M(); return CARN.scene(wi, { name: ['Ring-a-Bottle', 'Peg Toss', 'Horseshoe Rings', 'Orbital Rings'][wi], cam: C,
    floor: [[.2, 6, 0, 3], [-.5, WZ + .2, 0, 3], [-.5, 18, 0, 5], [0, 16, -1.2, 9]][wi], side: wi !== 3, back: (c, th, A) => m.back(c, th, A) }); }
  /* ---------- the toss ---------- */
  function toss(a, r) { if (!st || st.fly || st.over || st.rings <= 0 || !a) return; const m = M(), wi = WI(), h = HAND(), n = st.thrown = (st.thrown || 0) + 1, col = RCOL[wi][n % 4];
    r = cl(r, .3, 3); st.rings--; st.bounced = false; let ring;
    if (wi === 3) { const d = cl((a[0] - C.cx) / C.f, -1.2, 1.2), e = (C.hor - a[1]) / C.f, len = Math.hypot(d, e, 1), v = [5.5, 7, 8.5][1] * cl(Math.sqrt(r), .65, 1.5); ring = { x: h[0], y: h[1], z: h[2], vx: d / len * v, vy: e / len * v + .25, vz: 1 / len * v, R: .12, w: .03, spin: 0, vs: 4, col, fly: true, t: 0 }; }
    else { let tg; if (wi === 2) tg = m.target(a, r); else { tg = m.target(a); const err = [.12, .2, .28][DI()];
        if (wi === 0) tg[2] += cl((r - 1) * err * 1.8, -.7, .7); else tg[1] += cl((r - 1) * err * 1.4, -.6, .6); const j = [.015, .025, .035][DI()]; tg[0] += rnd(-j, j); tg[2] += wi === 0 ? rnd(-j, j) : 0; }
      const T = wi === 2 ? .55 + Math.hypot(tg[0], tg[2]) * .085 : wi === 1 ? .62 : .55 + (tg[2] - 2) * .08, dx = tg[0] - h[0], dy = tg[1] - h[1], dz = tg[2] - h[2];
      ring = { x: h[0], y: h[1], z: h[2], vx: dx / T, vy: (dy + 4.9 * T * T) / T, vz: dz / T, R: [.085, .1, .14, .12][wi], w: [.022, .02, .035, .03][wi], spin: 0, vs: rnd(8, 12), col, fly: true, t: 0, up: wi === 1 }; }
    st.fly = ring; SFX.whoosh(); buzz(8); }
  g.down = p => { if (G.mode === 'touch' && st) st.aim = [p.x, p.y - 70]; };
  g.move = p => { if (G.mode === 'touch' && st && st.aim) st.aim = [p.x, p.y - 70]; };
  g.up = (p, sw) => { if (G.mode !== 'touch' || !st || !st.aim) return; const a = st.aim; st.aim = null; st.sm = null; if (sw.dy > -30) return; toss(a, calib('rt_t' + WI(), -sw.vy / G.H, 2.2)); };
  g.flick = pk => { if (st) toss(aimFor(st, pk), calib('rt_m' + WI(), pk.m, 460)); };
  g.step = dt => { if (!st) return; st.t += dt; stepBanner(st, dt); CARN.fx.step(dt); const m = M(); if (m.step) m.step(dt);
    const a = rawAim(); if (a && G.mode === 'motion') { if (!st.sm) st.sm = a.slice(); const k = 1 - Math.exp(-dt * 12); st.sm[0] += (a[0] - st.sm[0]) * k; st.sm[1] += (a[1] - st.sm[1]) * k; aimLog(st, st.sm); }
    if (st.bot) st.bot.forEach(b => { b.wob = Math.max(0, b.wob - dt * .8); if (b.ring && b.ring.t < 1) b.ring.t = Math.min(1, b.ring.t + dt * 3); });
    if (st.fly) { const r = st.fly; let res = null; for (let i = 0; i < 6 && !res; i++) { r.t += dt / 6; res = m.sim(r, dt / 6); }
      if (res) { st.fly = null; const m0 = st.made; m.land(res, r); if (st.made > m0) carnNote(st.made + 2); if (st.rings <= 0 && !st.over) { st.over = true; const tk = st; setTimeout(() => st === tk && G.end({ head: st.sc + ' points', sub: st.made + (WI() === 3 ? ' catch' + (st.made === 1 ? '' : 'es') : ' ringer' + (st.made === 1 ? '' : 's')) + (st.made >= 3 ? ' · Prize winner!' : ''), score: st.sc }), 1200); } } } };
  g.draw = c => { if (!st) return; if (!S || !S.bg.width) S = scene(); c.drawImage(S.bg, 0, 0, G.W, G.H); CARN.ambient(c, S.A, G.t); const m = M(); m.draw(c);
    const a = !st.fly && !st.over && WI() !== 2 ? aimNow() : null;
    if (a) { const wi = WI(), col = ['#7dffb0', '#3ef3ff', '#ffd28a', '#7dffea'][wi]; c.strokeStyle = col; c.lineWidth = 2;
      if (wi === 0) { const [x, z] = C.floor(a[0], a[1], TY + NH), [sx, sy, k] = C.P(x, TY + NH, z); c.setLineDash([4, 4]); c.beginPath(); c.ellipse(sx, sy, .085 * k, .085 * k * .38, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
      else { c.beginPath(); c.arc(a[0], a[1], 12, 0, TAU); c.moveTo(a[0] - 20, a[1]); c.lineTo(a[0] - 7, a[1]); c.moveTo(a[0] + 7, a[1]); c.lineTo(a[0] + 20, a[1]); c.moveTo(a[0], a[1] - 20); c.lineTo(a[0], a[1] - 7); c.moveTo(a[0], a[1] + 7); c.lineTo(a[0], a[1] + 20); c.stroke(); } }
    CARN.fx.draw(c);
    const wi = WI(); for (let i = 0; i < st.rings; i++) ringShape(c, 26 + i * 22, G.H - 34, 8, .45, 0, RCOL[wi][((st.thrown || 0) + 1 + i) % 4], 3, wi === 1 || wi === 3 ? wi : wi === 2 ? 2 : 0);
    scoreHud(c, ['SCORE', st.sc, CARN.TH(wi).acc], [wi === 2 ? 'ROUND ' + (st.round + 1) : 'RINGS', st.rings]); banner(c, st.ban); };
  g.stop = () => { CARN.fx.clear(); S = null; };
  g.test = { get st() { return st; }, toss, get C() { return C; }, M,
    auto() { if (!st || st.fly || st.over || st.rings <= 0) return false; const wi = WI(); let a, r = 1;
      if (wi === 0) { const b = st.bot.filter(o => !o.ring); const o = b[(Math.random() * b.length) | 0]; const p = C.P(o.x, TY + NH, o.z); a = [p[0], p[1]]; }
      else if (wi === 1) { const f = st.pegs.filter(o => !o.ring); const o = f[(Math.random() * f.length) | 0]; const p = C.P(o.x, o.y + .02, WZ - .18); a = [p[0], p[1]]; }
      else if (wi === 2) { const s = st.stakes[(Math.random() * 3) | 0], ang = Math.atan2(s.x, s.z - .4), D = Math.hypot(s.x, s.z - .4); a = [G.W / 2 + ang / .17 * G.W * .45, G.H / 2]; r = Math.pow(D / 8, 1 / [.85, 1, 1.1][DI()]); }
      else { const b = st.beacons[(Math.random() * st.beacons.length) | 0], p = ORB.pos(b, st.t + .9); const q = C.P(...p); a = [q[0], q[1]]; }
      toss(a, r); return true; } };
  return g;
})();
/* ======================= 16. Archery =======================
   Ten arrows at a real target: 18 m, then 30 m, then 50 m. Tilt the phone back to draw the bow (the further back, the
   harder the draw and the flatter the arrow), point it left or right to aim, then fling it forward to loose. An arrow
