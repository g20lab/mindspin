/* ======================= Skateboarding: downhill ======================= */
const skate = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'skate', n: 'Downhill Skate', hue: '#38d0c8', ic: 'gskate', line: 'Bomb the hill, carve the bends, ollie the cones, hit the ramps.',
    tag: 'Ride down an endless hill. Carve round cones and rocks or ollie over them; hit a ramp and pop an ollie for big air and trick points. Three wipeouts and it’s over.',
    how: { touch: 'Slide your finger to carve left and right. Tap to ollie.', motion: 'Tilt the phone left and right to carve. Flick it up to ollie. Tip it back towards you to drag a foot and slow down.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ top: 8200, obs: 14 }, { top: 9600, obs: 22 }, { top: 11000, obs: 30 }][G.diff];
  const TH = { sky: ['#ffb36b', '#ffe1b8'], hills: '#c58a5c', grass: ['#d9b48a', '#cfa97f'], road: ['#6b6e75', '#666970'], rumble: ['#f2f2f2', '#f2f2f2'], lane: '#ffd23a', lanes: [0] };
  g.lay = () => {};
  function lay() { st.obs = []; const n = D().obs; for (let i = 0; i < n; i++) st.obs.push({ z: RD.L * 20 + i * (RD.len - RD.L * 30) / n + rnd(0, RD.L * 4), x: rnd(-.7, .7), k: Math.random() < .28 ? 'ramp' : Math.random() < .5 ? 'cone' : 'rock', hit: false }); }
  g.start = () => { RD.build([[60, 0, -2000], [60, 2, -3000], [60, -2, -3000], [40, 0, -4000], [80, 3, -3000], [60, -3, -4000], [60, 1, -2000], [80, -1.5, -5000]]);
    st = { pos: 0, sp: 3000, px: 0, air: 0, big: 0, sc: 0, lives: 3, dist: 0, fx: null, tap: null, spin: 0, ban: mkBanner('Drop in!', '#38d0c8', { z: 32, d: 1.2 }) }; lay(); if (G.mode === 'motion') recenter(); };
  function ollie(big) { if (st.air > 0 || st.over) return; st.air = big ? 1.1 : .55; st.airT = st.air; st.big = big; SFX.clack(1); buzz(12); }
  g.down = p => { st.fx = p.x; st.tap = p; }; g.move = p => { st.fx = p.x; }; g.up = p => { if (st.tap && Math.abs(p.x - st.tap.x) < 14 && Math.abs(p.y - st.tap.y) < 14) ollie(false); st.tap = null; st.fx = null; };
  g.flick = () => ollie(false);
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); const s = RD.seg(st.pos), gr = RD.grade(st.pos);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1)), drag = G.mode === 'motion' && MO.ty > .35;
    const target = cl(D().top * (gr < 0 ? 1 : .55), 2000, D().top) * (drag ? .55 : 1) * (Math.abs(st.px) > 1.05 ? .5 : 1); st.sp += (target - st.sp) * Math.min(1, dt * .5);
    const sr = st.sp / D().top; if (st.air <= 0) st.px = cl(st.px + steer * dt * 2 - s.c * sr * dt * .9, -1.4, 1.4); st.pos += st.sp * dt; st.dist += st.sp * dt;
    if (st.pos >= RD.len) { st.pos -= RD.len; lay(); }
    if (st.air > 0) { st.air -= dt; if (st.big) st.spin += dt * 540 * (1 + Math.abs(steer)); if (st.air <= 0) { if (st.big) { const deg = Math.round(st.spin / 180) * 180, pts = 100 + deg; st.sc += pts; st.ban = mkBanner(deg >= 360 ? deg + '!' : 'Big air!', '#38d0c8', { z: 34, sub: '+' + pts, d: 1.2 }); SFX.chime(); } SFX.thud(.8); st.spin = 0; st.big = 0; } }
    for (const o of st.obs) { let d = o.z - st.pos; if (d < 0 || d > RD.L * .6 || o.hit) continue; if (Math.abs(o.x - st.px) > .3) continue;
      if (o.k === 'ramp') { o.hit = true; if (st.air <= 0) ollie(true); continue; }
      if (st.air > 0) { o.hit = true; st.sc += 25; SFX.tick(.6); continue; }
      o.hit = true; st.lives--; st.sp = 1500; SFX.crack(1); buzz(60); if (st.lives <= 0) { st.over = true; const sc = st.sc + Math.round(st.dist / 1000); setTimeout(() => G.end({ head: sc + ' points', sub: Math.round(st.dist / 1000) + ' m skated, plus tricks.', score: sc }), 900); } else st.ban = mkBanner('Wipeout!', '#ff9a9a', { z: 34, sub: st.lives + ' board' + (st.lives === 1 ? '' : 's') + ' left', d: 1.2 }); } };
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, TH);
    const vis = st.obs.map(o => ({ o, sp: RD.spot(st.pos, o.z, o.x, o.k === 'ramp' ? 260 : 120, W, H) })).filter(v => v.sp && !(v.o.hit && v.o.k !== 'ramp')).sort((a, b) => b.sp.d - a.sp.d);
    for (const { o, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); const w = sp.w;
      if (o.k === 'cone') { c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(sp.x, sp.y - w * 1.1); c.lineTo(sp.x + w * .4, sp.y); c.lineTo(sp.x - w * .4, sp.y); c.fill(); c.fillStyle = '#fff'; c.fillRect(sp.x - w * .22, sp.y - w * .55, w * .44, w * .14); }
      else if (o.k === 'rock') { c.fillStyle = '#7a6f66'; c.beginPath(); c.ellipse(sp.x, sp.y - w * .25, w * .5, w * .32, 0, 0, TAU); c.fill(); }
      else { c.fillStyle = '#c9925a'; c.beginPath(); c.moveTo(sp.x - w * .5, sp.y); c.lineTo(sp.x + w * .5, sp.y); c.lineTo(sp.x + w * .5, sp.y - w * .35); c.lineTo(sp.x - w * .5, sp.y - w * .12); c.fill(); c.fillStyle = '#ffd23a'; c.fillRect(sp.x - w * .5, sp.y - w * .14, w, w * .04); }
      c.restore(); }
    const k = Math.min(W * .32, 140), lift = st.air > 0 ? Math.sin(Math.PI * (1 - st.air / st.airT)) * (st.big ? H * .16 : H * .07) : 0, x = W / 2, y = H * .93 - lift;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, H * .935, k * .45, k * .07, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate((G.mode === 'motion' ? MO.tx : st.fx == null ? 0 : (st.fx - W / 2) / W) * .25); c.scale(Math.cos(st.spin * Math.PI / 180) || .05, 1);
    c.fillStyle = '#2b2b30'; rr(c, -k * .5, -k * .06, k, k * .08, k * .04); c.fill(); c.fillStyle = '#eee'; [-.32, .32].forEach(a => { c.beginPath(); c.arc(a * k, k * .03, k * .045, 0, TAU); c.fill(); });
    c.strokeStyle = '#26364d'; c.lineWidth = k * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-k * .18, -k * .08); c.lineTo(-k * .08, -k * .45); c.moveTo(k * .18, -k * .08); c.lineTo(k * .08, -k * .45); c.stroke();
    c.fillStyle = '#38d0c8'; rr(c, -k * .16, -k * .8, k * .32, k * .4, k * .08); c.fill(); c.strokeStyle = '#38d0c8'; c.lineWidth = k * .07; c.beginPath(); c.moveTo(-k * .15, -k * .72); c.lineTo(-k * .38, -k * .55); c.moveTo(k * .15, -k * .72); c.lineTo(k * .38, -k * .6); c.stroke();
    c.fillStyle = '#ffcf9e'; c.beginPath(); c.arc(0, -k * .9, k * .1, 0, TAU); c.fill(); c.fillStyle = '#e84a4a'; c.beginPath(); c.arc(0, -k * .93, k * .11, Math.PI, TAU); c.fill(); c.restore();
    scoreHud(c, ['SCORE', st.sc + Math.round(st.dist / 1000), '#38d0c8'], ['BOARDS', st.lives]); txt(c, Math.round(st.sp / D().top * 60) + ' km/h', W / 2, 118, { s: 15, w: 800, c: '#fff', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; }, ollie };
  return g;
})();

