/* ======================= Car Racing ======================= */
const race = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'race', n: 'Car Racing', hue: '#ff4d4d', ic: 'gcar', line: 'Hold the phone like a wheel. Race the pack, or weave through highway traffic.',
    modes: [{ n: 'Grand Prix', tag: 'Three laps against five rivals. Take the corners clean, overtake without touching, and finish first.',
        how: { touch: 'Press on the left or right of the screen to steer. You accelerate on your own; let go on the straights.', motion: 'Hold the phone like a steering wheel and tilt it to steer. Tip it back towards you to brake for a tight corner.' },
        best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][b], better: (a, b) => a < b } },
      { n: 'Highway', tag: 'Ninety seconds of open road and traffic. Every car you pass is a point; hitting one costs you speed.',
        how: { touch: 'Press on the left or right of the screen to steer between lanes.', motion: 'Tilt the phone like a steering wheel to change lanes. Tip it back to brake.' },
        best: { fmt: b => 'Best: ' + b + ' cars passed', better: (a, b) => a > b } }] };
  const D = () => [{ top: 11000, ai: .78, traffic: 18 }, { top: 12000, ai: .88, traffic: 26 }, { top: 13000, ai: .95, traffic: 34 }][G.diff];
  const COLS = ['#3a8dff', '#ffd23a', '#36c26b', '#b45cff', '#ff8a2a', '#e8e8e8'];
  const TH = { sky: ['#4a9fe8', '#cfe9ff'], hills: '#5f8f4e', grass: ['#4f9a3c', '#458a34'], road: ['#5c5f66', '#56595f'], rumble: ['#e8e8e8', '#d23b3b'], lane: '#f0f0f0', lanes: [-.33, .33] };
  const TH2 = { sky: ['#1a1440', '#ff7e5f'], hills: '#2e2a4f', grass: ['#2d3a2a', '#283526'], road: ['#3c3e46', '#383a41'], rumble: ['#ddd', '#555'], lane: '#ffd23a', lanes: [-.5, 0, .5] };
  g.lay = () => {};
  g.start = () => {
    const hw = G.gm === 1;
    RD.build(hw ? [[60, 0, 0], [80, 1.5, 0], [60, 0, 1500], [100, -2, 0], [80, 0, -1500], [100, 2.5, 0], [60, 0, 0], [100, -1.5, 1000], [80, 0, -1000]]
      : [[100, 0, 0], [120, 2, 0], [80, 0, 2000], [140, -3, 0], [100, 0, -2000], [80, 4, 0], [120, 0, 0], [140, -2, 1500], [80, 0, -1500], [120, 3, 0], [100, -1, 0]]);
    st = { pos: 0, sp: 0, px: 0, t: 0, lap: 1, laps: 3, steer: 0, fx: null, cars: [], passed: 0, left: 90, crash: 0, ban: mkBanner(hw ? 'Highway' : 'Lap 1 of 3', '#ff8a8a', { z: 32, d: 1.2 }), cd: hw ? 0 : 3 };
    if (hw) for (let i = 0; i < D().traffic; i++) st.cars.push({ z: (i + 1) * RD.len / (D().traffic + 1), x: [-.66, 0, .66][i % 3] + rnd(-.1, .1), sp: rnd(.35, .6) * D().top, col: COLS[i % 6], seen: false });
    else for (let i = 0; i < 5; i++) st.cars.push({ z: (i + 1) * RD.L * 4, x: [-.5, .5][i % 2], sp: D().top * D().ai * (1 - i * .03), col: COLS[i], lap: 1 });
    if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  const place = () => 1 + st.cars.filter(c => (c.lap - 1) * RD.len + c.z > (st.lap - 1) * RD.len + st.pos).length;
  g.step = dt => { if (!st) return; stepBanner(st, dt); if (st.over) return;
    if (st.cd > 0) { const k = Math.ceil(st.cd); st.cd -= dt; if (Math.ceil(st.cd) !== k) { if (st.cd > 0) { SFX.beep(440); st.ban = mkBanner(String(Math.ceil(st.cd)), '#fff', { z: 60, d: .8 }); } else { SFX.beep(880); st.ban = mkBanner('GO!', '#7dffb0', { z: 60, d: .8 }); } } return; }
    st.t += dt; const top = D().top, s = RD.seg(st.pos);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1));
    const brake = G.mode === 'motion' && MO.ty > .35; st.steer = lerp(st.steer, steer, Math.min(1, dt * 8));
    const off = Math.abs(st.px) > 1.05, target = brake ? top * .35 : off ? top * .35 : top;
    st.sp += (target - st.sp) * Math.min(1, dt * (st.sp < target ? .45 : 1.6));
    const sr = st.sp / top; st.px += st.steer * dt * 2.1 * Math.max(.25, sr) - s.c * sr * dt * .95; st.px = cl(st.px, -1.6, 1.6);
    st.pos += st.sp * dt; if (st.pos >= RD.len) { st.pos -= RD.len; if (G.gm === 0) { st.lap++; if (st.lap > st.laps) return finish(); st.ban = mkBanner(st.lap === st.laps ? 'Final lap' : 'Lap ' + st.lap + ' of 3', '#ff8a8a', { z: 32, d: 1.2 }); SFX.chime(); } }
    for (const c of st.cars) { const cs = RD.seg(c.z); c.z += c.sp * dt * (G.gm === 0 ? (1 - Math.abs(cs.c) * .04) : 1); if (c.z >= RD.len) { c.z -= RD.len; if (c.lap) c.lap++; }
      if (G.gm === 0) c.x = lerp(c.x, cl(-cs.c * .12 + (c.x > 0 ? .4 : -.4), -.7, .7), dt * .5);
      let d = c.z - st.pos; if (d < -RD.len / 2) d += RD.len; if (d > RD.len / 2) d -= RD.len;
      if (Math.abs(d) < RD.L * .5 && Math.abs(c.x - st.px) < .42 && st.sp > c.sp * .9) { st.sp = c.sp * .6; st.px += st.px > c.x ? .15 : -.15; SFX.thud(1); buzz(50); st.crash++; c.seen = true; }
      if (G.gm === 1) { if (d < -RD.L * .6 && !c.seen) { c.seen = true; st.passed++; SFX.tick(.5); } if (d > RD.L * 30) c.seen = false; } }
    if (G.gm === 1) { st.left -= dt; if (st.left <= 0) { st.left = 0; return finish(); } }
    if (off && Math.random() < dt * 8) buzz(6); };
  function finish() { st.over = true; const hw = G.gm === 1, p = place(); if (!hw && p === 1) SFX.cheer();
    setTimeout(() => G.end(hw ? { head: st.passed + ' cars passed', sub: st.crash ? st.crash + ' bump' + (st.crash === 1 ? '' : 's') + ' along the way.' : 'Not a scratch.', score: st.passed }
      : { head: ['', 'You won!', '2nd place', '3rd place', '4th place', '5th place', '6th place'][p], sub: 'Race time ' + st.t.toFixed(1) + ' s.', score: p }), 700); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, G.gm === 1 ? TH2 : TH);
    const vis = st.cars.map(k => ({ k, sp: RD.spot(st.pos, k.z, k.x, 340, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { k, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); carSprite(c, sp.x, sp.y, sp.w, k.col); c.restore(); }
    const bounce = Math.abs(st.px) > 1.05 ? Math.sin(G.t * 40) * 2 : 0; carSprite(c, W / 2, H * .92 + bounce, Math.min(W * .34, 150), '#ff3b3b', st.steer * 3);
    const kmh = Math.round(st.sp / D().top * (G.gm === 1 ? 180 : 240));
    if (G.gm === 0) scoreHud(c, ['PLACE', place() + ' / 6', '#ff8a8a'], ['LAP', Math.min(st.lap, 3) + ' / 3']); else scoreHud(c, ['PASSED', st.passed, '#ffd23a'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']);
    txt(c, kmh + ' km/h', W / 2, 118, { s: 15, w: 800, c: 'rgba(255,255,255,.85)', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

