/* ======================= 1. Air Hockey ======================= */
const hockey = (() => {
  const X = 1, Y = 1.7, RP = .085, RM = .145; let GW = .36, s = 1, cx = 0, cy = 0, bg = null, st = null;
  const S_ = (x, y) => [cx + x * s, cy + y * s];
  const g = { recentre: true, id: 'hockey', n: 'Air Hockey', hue: '#4ec3ff', ic: 'gpuck', line: 'Shoot the puck past a goalie, or play a full match.',
    modes: [{ n: 'Shootout', tag: 'Ten shots at a goalie. Pick a corner, bank it off the side wall, beat the save. The goalie gets quicker and smarter on Normal and Hard.',
        how: { touch: 'Swipe the puck towards the goal: a faster swipe is a harder shot. Bounce it off the side walls to wrong-foot the goalie.', motion: 'Point the phone to aim, by turning it or tilting it (the dotted line shows the shot, walls included), then flick it forward to fire. A harder flick is a harder shot.' },
        best: { fmt: b => 'Best: ' + b + ' goals from 10', better: (a, b) => a > b } },
      { n: 'Match', tag: 'First to seven goals against the computer. Beat it and it comes back sharper next time.',
        how: { touch: 'Drag your mallet with a finger and drive the puck into the goal at the top. Your mallet stays in your half.', motion: 'Tilt to glide your mallet: tip forward to attack, back to defend, side to side to cover the goal. When the puck reaches your mallet, flick the phone to smash it.' },
        best: { fmt: b => 'Highest level beaten: ' + b, better: (a, b) => a > b } }] };
  g.lay = () => { const top = 98, bot = 22, av = G.H - top - bot; if (G.gm !== 1) { s = Math.min((G.W - 30) / (2 * X), av / (Y + 1.05)); cx = G.W / 2; cy = top + (Y + .75) * s; bg = null; return; }   /* shootout: the attacking half fills the screen */
    s = Math.min((G.W - 30) / (2 * X), av / (2 * Y + .3)); cx = G.W / 2; cy = top + av / 2; bg = null; };
  const mStart = () => { GW = .36; bg = null; const lv = cl(Math.min(8, (store.get(bkey(g), 0) || 0) + 1) + [-1, 0, 2][G.diff], 1, 10);
    st = { sc: [0, 0], lvl: lv, pk: { x: 0, y: .55, vx: 0, vy: 0 }, me: { x: 0, y: 1.3, vx: 0, vy: 0 }, ai: { x: 0, y: -1.35, vx: 0, vy: 0, tx: 0, ty: -1.35 }, react: 0, pause: .8, ban: mkBanner('Level ' + lv, '#9fe3ff', { d: 1.1, z: 34 }), trail: [], tgt: null, over: false, endIn: 0, lastHit: 0 }; };
  const toT = p => [(p.x - cx) / s, (p.y - 24 - cy) / s];   // the mallet sits just above your fingertip so you can see it
  const mDown = p => { st.tgt = toT(p); }, mMove = p => { st.tgt = toT(p); }, mUp = () => { st.tgt = null; };
  function mv(m, tx, ty, vmax, dt, y0, y1) { tx = cl(tx, -X + RM, X - RM); ty = cl(ty, y0, y1); const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), mx = vmax * dt, k = d > mx ? mx / d : 1;
    const nx = m.x + dx * k, ny = m.y + dy * k; m.vx = (nx - m.x) / dt; m.vy = (ny - m.y) / dt; m.x = nx; m.y = ny; }
  function hitM(p, m, rm) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy), R = RP + (rm || RM); if (d >= R || d === 0) return 0;
    const nx = dx / d, ny = dy / d; p.x = m.x + nx * R; p.y = m.y + ny * R; const vn = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny;
    if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; return -vn; } return 0; }
  function goal(who) { st.sc[who]++; st.pause = 1.1; st.trail = []; const pk = st.pk; Object.assign(pk, { x: 0, y: who === 0 ? -.55 : .55, vx: 0, vy: 0 });
    if (who === 0) { st.ban = mkBanner('GOAL!', '#ffb35c'); SFX.horn(); SFX.cheer(.8); buzz(30); } else { st.ban = mkBanner('CPU scores', '#7fd8ff', { z: 34 }); SFX.groan(); }
    if (st.sc[who] >= 7) { st.over = true; st.endIn = 1.5; } }
  const mStep = dt => {
    if (!st) return; const p = st.pk, me = st.me, ai = st.ai; stepBanner(st, dt);
    if (st.over) { st.endIn -= dt; if (st.endIn <= 0 && !st.ended) { st.ended = true; const won = st.sc[0] > st.sc[1];
      G.end({ head: won ? 'You win ' + st.sc[0] + '–' + st.sc[1] : 'CPU wins ' + st.sc[1] + '–' + st.sc[0], sub: won ? 'Level ' + st.lvl + ' beaten. Level ' + Math.min(8, st.lvl + 1) + ' is waiting.' : 'Level ' + st.lvl + '. Have another go.', score: won ? st.lvl : null }); } return; }
    let tx = me.x, ty = me.y;
    if (G.mode === 'motion') { me.vx = lerp(me.vx, MO.tx * 7.5, .3); me.vy = lerp(me.vy, MO.ty * 7.5, .3); tx = me.x + me.vx * dt; ty = me.y + me.vy * dt; }
    else if (st.tgt) { tx = st.tgt[0]; ty = st.tgt[1]; }
    mv(me, tx, ty, 14, dt, RM * .3, Y - RM);
    st.react -= dt;
    if (st.react <= 0) { st.react = Math.max(.03, .11 - st.lvl * .009) + Math.random() * .04; const R = RP + RM;
      if (p.y < .12 && !(p.vy > 2.2)) {
        let dx = -p.x * .7 + rnd(-.3, .3) * (1.1 - st.lvl / 9), dy = Y - p.y; const dd = Math.hypot(dx, dy); dx /= dd; dy /= dd;
        if (ai.y > p.y - R * .35) { ai.tx = p.x + (ai.x < p.x ? -1 : 1) * R * 1.25; ai.ty = p.y - R * 1.3; }
        else { const bx = p.x - dx * R * 1.05, by = p.y - dy * R * 1.05; if (Math.hypot(ai.x - bx, ai.y - by) < .1) { ai.tx = p.x + dx * .6; ai.ty = p.y + dy * .6; } else { ai.tx = bx; ai.ty = by; } }
      } else { const tt = p.vy < 0 ? cl((p.y + Y - .35) / Math.max(.3, -p.vy), 0, .6) : .15; ai.tx = cl(p.x + p.vx * tt * .7, -GW, GW) * .85; ai.ty = -Y + .32; } }
    mv(ai, ai.tx, ai.ty, 3.4 + st.lvl * .7, dt, -Y + RM, -RM * .3);
    st.trail.push([p.x, p.y]); if (st.trail.length > 10) st.trail.shift();
    if (st.pause > 0) { st.pause -= dt; return; }
    const n = 5, h = dt / n;
    for (let i = 0; i < n; i++) {
      p.x += p.vx * h; p.y += p.vy * h;
      if (p.x < -X + RP) { p.x = -X + RP; if (p.vx < 0) { if (p.vx < -.4) SFX.thud(Math.min(1, -p.vx / 4)); p.vx = -p.vx * .88; } }
      if (p.x > X - RP) { p.x = X - RP; if (p.vx > 0) { if (p.vx > .4) SFX.thud(Math.min(1, p.vx / 4)); p.vx = -p.vx * .88; } }
      for (const sg of [-1, 1]) if (sg * p.y > Y - RP) {
        if (Math.abs(p.x) < GW - RP * .3) { p.x = cl(p.x, -GW + RP, GW - RP); if (sg * p.y > Y + RP) { goal(sg < 0 ? 0 : 1); return; } }
        else { p.y = sg * (Y - RP); if (sg * p.vy > 0) { if (Math.abs(p.vy) > .4) SFX.thud(Math.min(1, Math.abs(p.vy) / 4)); p.vy = -p.vy * .88; } } }
      for (const m of [me, ai]) { const imp = hitM(p, m); if (imp > .25 && G.t - st.lastHit > .06) { st.lastHit = G.t; SFX.clack(Math.min(1, .3 + imp / 5)); if (m === me) buzz(10); } }
      p.x = cl(p.x, -X + RP, X - RP);
    }
    const fr = Math.exp(-.2 * dt); p.vx *= fr; p.vy *= fr; const sp = Math.hypot(p.vx, p.vy); if (sp > 7.5) { p.vx *= 7.5 / sp; p.vy *= 7.5 / sp; }
  };
  function table() { return off(c => {
    const bgr = c.createLinearGradient(0, 0, 0, G.H); bgr.addColorStop(0, '#0c1824'); bgr.addColorStop(1, '#04070b'); c.fillStyle = bgr; c.fillRect(0, 0, G.W, G.H);
    const [x0, y0] = S_(-X, -Y), [x1, y1] = S_(X, Y), rail = Math.max(9, s * .08);
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; rr(c, x0 - rail, y0 - rail, x1 - x0 + 2 * rail, y1 - y0 + 2 * rail, rail * 1.7); c.fillStyle = '#1b2129'; c.fill(); c.shadowBlur = 0;
    c.lineWidth = 2; c.strokeStyle = 'rgba(78,195,255,.6)'; c.stroke();
    rr(c, x0, y0, x1 - x0, y1 - y0, rail); const gr = c.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#d9eef9'); gr.addColorStop(.5, '#f1f9ff'); gr.addColorStop(1, '#d9eef9'); c.fillStyle = gr; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(30,60,90,.16)'; const sp = .135 * s;
    for (let yy = y0 + sp / 2; yy < y1; yy += sp) for (let xx = x0 + sp / 2; xx < x1; xx += sp) { c.beginPath(); c.arc(xx, yy, 1.05, 0, TAU); c.fill(); }
    c.lineWidth = Math.max(2, s * .028); c.strokeStyle = 'rgba(220,40,60,.7)'; c.beginPath(); c.moveTo(x0, cy); c.lineTo(x1, cy); c.stroke();
    c.strokeStyle = 'rgba(30,120,220,.55)'; c.beginPath(); c.arc(cx, cy, .34 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, .05 * s, 0, TAU); c.fillStyle = 'rgba(30,120,220,.55)'; c.fill();
    [-1, 1].forEach(k => { c.beginPath(); c.arc(cx, cy + k * Y * s, .52 * s, k < 0 ? 0 : Math.PI, k < 0 ? Math.PI : TAU); c.stroke();
      [-1, 1].forEach(j => { c.beginPath(); c.arc(cx + j * .55 * s, cy + k * .95 * s, .2 * s, 0, TAU); c.strokeStyle = 'rgba(220,40,60,.28)'; c.stroke(); }); c.strokeStyle = 'rgba(30,120,220,.55)'; });
    c.restore();
    [-1, 1].forEach(k => { const yy = cy + k * Y * s; c.fillStyle = '#020304'; c.fillRect(cx - GW * s, k < 0 ? yy - rail - 1 : yy, 2 * GW * s, rail + 1);
      c.fillStyle = k < 0 ? '#33c6ff' : '#ff9a3c'; c.fillRect(cx - GW * s - 4, k < 0 ? yy - rail : yy + rail - 3, 4, 3); c.fillRect(cx + GW * s, k < 0 ? yy - rail : yy + rail - 3, 4, 3); });
    if (st && st.so) { /* shootout: a proper goal behind the far rail: red posts, a net, a goal line */
      const gx0 = cx - GW * s, gx1 = cx + GW * s, gy = cy - Y * s, d = .42 * s; c.fillStyle = 'rgba(10,14,20,.92)'; c.beginPath(); c.moveTo(gx0, gy - rail); c.lineTo(gx0 + d * .25, gy - rail - d); c.lineTo(gx1 - d * .25, gy - rail - d); c.lineTo(gx1, gy - rail); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let i = 1; i < 12; i++) { const u = i / 12; c.beginPath(); c.moveTo(lerp(gx0, gx1, u), gy - rail); c.lineTo(lerp(gx0 + d * .25, gx1 - d * .25, u), gy - rail - d); c.stroke(); }
      for (let j = 1; j < 4; j++) { const v = j / 4; c.beginPath(); c.moveTo(lerp(gx0, gx0 + d * .25, v), gy - rail - d * v); c.lineTo(lerp(gx1, gx1 - d * .25, v), gy - rail - d * v); c.stroke(); }
      c.fillStyle = '#e8283c'; c.fillRect(gx0 - 6, gy - rail - 4, 8, rail + 8); c.fillRect(gx1 - 2, gy - rail - 4, 8, rail + 8); c.fillRect(gx0 + d * .25 - 3, gy - rail - d - 3, gx1 - gx0 - d * .5 + 6, 5);
      c.strokeStyle = '#e8283c'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx0, gy + 1); c.lineTo(gx1, gy + 1); c.stroke(); c.fillStyle = 'rgba(232,40,60,.12)'; c.fillRect(gx0, gy, gx1 - gx0, .12 * s);
      txt(c, 'GOAL', cx, gy - rail - d - 12, { s: 13, w: 900, c: '#ff6b7a' }); }
  }); }
  function mallet(c, m, c1, c2, rm) { const [x, y] = S_(m.x, m.y), r = (rm || RM) * s;
    c.fillStyle = 'rgba(0,30,60,.22)'; c.beginPath(); c.ellipse(x + 3, y + 6, r, r * .92, 0, 0, TAU); c.fill();
    let gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, c1); gr.addColorStop(1, c2);
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke();
    c.beginPath(); c.arc(x, y, r * .62, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
    gr = c.createRadialGradient(x - r * .15, y - r * .2, 1, x, y, r * .4); gr.addColorStop(0, '#fff'); gr.addColorStop(1, c2); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * .38, 0, TAU); c.fill(); }
  const mDraw = c => { if (!st) return; if (!bg || !bg.width) bg = table(); c.drawImage(bg, 0, 0, G.W, G.H);
    const p = st.pk, n = st.trail.length;
    st.trail.forEach((t, i) => { const [x, y] = S_(t[0], t[1]); c.fillStyle = `rgba(30,50,70,${(i / n) * .1})`; c.beginPath(); c.arc(x, y, RP * s * (.4 + i / n * .6), 0, TAU); c.fill(); });
    const [px, py] = S_(p.x, p.y), r = RP * s; c.fillStyle = 'rgba(0,30,60,.25)'; c.beginPath(); c.ellipse(px + 2, py + 4, r, r * .9, 0, 0, TAU); c.fill();
    c.fillStyle = '#16191d'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.lineWidth = r * .22; c.strokeStyle = '#3b424b'; c.beginPath(); c.arc(px, py, r * .8, 0, TAU); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(px, py, r * .95, -2.5, -1.4); c.stroke();
    mallet(c, st.ai, '#5fd4ff', '#0a6c98'); mallet(c, st.me, '#ffb066', '#b3500a');
    scoreHud(c, ['YOU', st.sc[0], '#ffb35c'], ['CPU · LEVEL ' + st.lvl, st.sc[1], '#7fd8ff']); banner(c, st.ban); };
  /* ---- Shootout: ten shots at a goalie who reads the puck's path, walls and all ---- */
  const SO = () => [{ re: .45, sp: .8, err: .4 }, { re: .3, sp: 1.15, err: .26 }, { re: .24, sp: 1.3, err: .2 }][G.diff], RG = .1, GY = -Y + RG + .05;   /* the goalie's mallet is barely bigger than the puck */
  function soStart() { GW = .5; bg = null; st = { so: true, n: 0, goals: 0, log: [], pk: null, ai: { x: 0, y: GY, vx: 0, vy: 0 }, trail: [], ban: mkBanner('Ten shots', '#9fe3ff', { d: 1.1, z: 32 }), ph: 'aim', t: 0, aim: -Math.PI / 2 }; soNew(); }
  function soNew() { st.pk = { x: rnd(-.3, .3), y: .2, vx: 0, vy: 0 };   /* shoot from centre ice */ st.ph = 'aim'; st.t = 0; st.trail = []; st.saved = false; st.err = rnd(-1, 1) * SO().err; if (G.mode === 'motion') recenter(); }
  const soAim = () => G.mode === 'motion' ? -Math.PI / 2 + cl(MO.px, -1, 1) * .95 : st.aim;
  function soShoot(v, ang) { if (st.ph !== 'aim') return; st.pk.vx = Math.cos(ang) * v; st.pk.vy = Math.sin(ang) * v; st.ph = 'fly'; st.t = 0; st.react = SO().re; SFX.clack(1); buzz(12); }
  function fold(x) { const lo = -X + RP, hi = X - RP, w = hi - lo; let u = ((x - lo) % (2 * w) + 2 * w) % (2 * w); return lo + (u > w ? 2 * w - u : u); }
  function soEnd(res) { if (st.ph === 'done') return; st.ph = 'done'; st.t = 0; st.n++; st.log.push(res === 'goal');
    if (res === 'goal') { st.goals++; st.ban = mkBanner('GOAL!', '#ffb35c'); SFX.horn(); SFX.cheer(.8); buzz(30); } else st.ban = mkBanner(res === 'save' ? 'Saved!' : 'Missed', '#7fd8ff', { z: 36, d: 1 }); if (res !== 'goal') SFX.groan(); }
  function soStep(dt) { stepBanner(st, dt); const p = st.pk, ai = st.ai, d = SO(); st.t += dt;
    if (st.ph === 'done') { if (st.t > 1.2) { if (st.n >= 10) { if (!st.ended) { st.ended = true; G.end({ head: st.goals + ' goals from 10', sub: st.goals >= 8 ? 'The goalie wants a word.' : st.goals >= 5 ? 'Solid shooting.' : 'Try the side walls: bank shots beat goalies.', score: st.goals }); } } else soNew(); } return; }
    let tx = p.x * .35;
    if (st.ph === 'fly') { st.react -= dt; if (st.react <= 0 && p.vy < -.2) { const tt = (p.y - GY) / -p.vy; tx = fold(p.x + p.vx * tt) + st.err; } else if (st.react > 0) tx = ai.x; }
    mv(ai, cl(tx, -GW + RG * .6, GW - RG * .6), GY, d.sp, dt, GY, GY);
    if (st.ph !== 'fly') return; st.trail.push([p.x, p.y]); if (st.trail.length > 10) st.trail.shift();
    const n = 5, h = dt / n;
    for (let i = 0; i < n; i++) { p.x += p.vx * h; p.y += p.vy * h;
      if (p.x < -X + RP) { p.x = -X + RP; if (p.vx < 0) { SFX.thud(Math.min(1, -p.vx / 4)); p.vx = -p.vx * .9; } }
      if (p.x > X - RP) { p.x = X - RP; if (p.vx > 0) { SFX.thud(Math.min(1, p.vx / 4)); p.vx = -p.vx * .9; } }
      if (p.y < -Y + RP) { if (Math.abs(p.x) < GW - RP * .3) { p.x = cl(p.x, -GW + RP, GW - RP); if (p.y < -Y - RP) return soEnd('goal'); } else { p.y = -Y + RP; if (p.vy < 0) { SFX.thud(.6); p.vy = -p.vy * .85; } } }
      if (p.y > Y - RP) { p.y = Y - RP; p.vy = -Math.abs(p.vy) * .8; }
      const imp = hitM(p, ai, RG); if (imp) { st.saved = true; SFX.clack(Math.min(1, .4 + imp / 5)); } }
    const fr = Math.exp(-.25 * dt); p.vx *= fr; p.vy *= fr;
    if (st.t > 3.2 || (p.vy > 0 && p.y > .2) || Math.hypot(p.vx, p.vy) < .25) soEnd(st.saved ? 'save' : 'miss'); }
  g.down = p => { if (!st.so) return mDown(p); st.sw = p; if (st.ph === 'aim') { const [px, py] = S_(st.pk.x, st.pk.y); st.aim = Math.atan2(py - p.y, px - p.x) || st.aim; } };
  g.move = p => { if (!st.so) return mMove(p); };
  g.up = (p, sw) => { if (!st.so) return mUp(p); if (G.mode !== 'touch' || st.ph !== 'aim' || sw.dy > -25 || sw.vy > -150) return; const ang = Math.atan2(sw.vy, sw.vx); if (ang > -.2 || ang < -Math.PI + .2) return; soShoot(cl(5 * calib('ahs_t', Math.hypot(sw.vx, sw.vy) / G.H, 2.5), 2, 8.5), ang); };
  g.flick = pk => { if (st.so) return soShoot(cl(5 * calib('ahs_m', pk.m, 500), 2, 8.5), soAim());
    const p = st.pk, me = st.me; if (!p || !me) return; const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1; if (d > (RP + RM) * 2.6) return;   /* match: flick to smash the puck when it's at your mallet */
    const v = cl(7 * calib('ahm_m', pk.m, 500), 4, 13) + MO.px * 0; p.vx = dx / d * v + MO.px * 3; p.vy = dy / d * v; SFX.clack(1); buzz(18); };
  g.start = () => G.gm === 1 ? mStart() : soStart();
  g.step = dt => { if (!st) return; if (st.so) soStep(dt); else mStep(dt); };
  g.draw = c => { if (!st) return; if (!st.so) return mDraw(c); if (!bg || !bg.width) bg = table(); c.drawImage(bg, 0, 0, G.W, G.H); const p = st.pk, n = st.trail.length;
    st.trail.forEach((t, i) => { const [x, y] = S_(t[0], t[1]); c.fillStyle = `rgba(30,50,70,${(i / n) * .1})`; c.beginPath(); c.arc(x, y, RP * s * (.4 + i / n * .6), 0, TAU); c.fill(); });
    if (st.ph === 'aim' && G.mode === 'motion') { let x = p.x, y = p.y, a = soAim(), vx = Math.cos(a), vy = Math.sin(a); c.fillStyle = 'rgba(255,154,60,.7)';
      for (let i = 0; i < 46; i++) { x += vx * .06; y += vy * .06; if (x < -X + RP || x > X - RP) { vx = -vx; x = cl(x, -X + RP, X - RP); } if (y < -Y) break; if (i % 2 === 0) { const q = S_(x, y); c.globalAlpha = 1 - i / 50; c.beginPath(); c.arc(q[0], q[1], 3, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
    const [px, py] = S_(p.x, p.y), r = RP * s; c.fillStyle = 'rgba(0,30,60,.25)'; c.beginPath(); c.ellipse(px + 2, py + 4, r, r * .9, 0, 0, TAU); c.fill();
    c.fillStyle = '#16191d'; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); c.lineWidth = r * .22; c.strokeStyle = '#3b424b'; c.beginPath(); c.arc(px, py, r * .8, 0, TAU); c.stroke();
    mallet(c, st.ai, '#5fd4ff', '#0a6c98', RG);
    if (st.ph === 'aim' && G.mode === 'touch') txt(c, 'Swipe the puck at the goal', G.W / 2, G.H - 34, { s: 13, w: 600, c: 'rgba(255,255,255,.75)' });
    for (let i = 0; i < 10; i++) { const v = st.log[i]; c.beginPath(); c.arc(G.W / 2 - 72 + i * 16, 104, 5, 0, TAU); c.fillStyle = v == null ? 'rgba(255,255,255,.18)' : v ? '#ffb35c' : '#5c6b7a'; c.fill(); }
    scoreHud(c, ['GOALS', st.goals, '#ffb35c'], ['SHOT', Math.min(10, st.n + 1) + ' / 10']); banner(c, st.ban); };
  g.test = { get st() { return st; }, goal, soShoot };
  return g;
})();

