/* ======================= Cycling: a Tour stage ======================= */
const tour = (() => {
  const RD = mkRoad(); let st = null;
  const g = { recentre: true, id: 'tour', n: 'Tour Stage', hue: '#ffd23a', ic: 'gbike', line: 'A mountain stage against four riders. Spend your energy wisely.',
    tag: 'Climb, descend, and sprint for the line against four rivals. Pushing hard drains your energy bar; easing off and tucking on the descents lets it recover. Run it dry and you crawl. Win by knowing when to attack.',
    how: { touch: 'Hold your finger down to pedal hard; let go to ride steady. Slide your finger left and right to steer through the bends.', motion: 'Tilt the phone back towards you to pedal harder, forward to ease off and tuck. Tilt left and right to steer through the bends.' },
    best: { fmt: b => 'Best finish: ' + ['', '1st', '2nd', '3rd', '4th', '5th'][b], better: (a, b) => a < b } };
  const D = () => [{ ai: .86, drain: .7 }, { ai: .95, drain: 1 }, { ai: 1.02, drain: 1.25 }][G.diff];
  const TH = { sky: ['#6fb7ff', '#e8f4ff'], hills: '#7aa36a', grass: ['#8cc06a', '#80b35f'], road: ['#4b4d52', '#46484d'], rumble: ['#fff', '#2b6bd6'], lane: '#fff', lanes: [0] };
  const COLS = ['#2b6bd6', '#36c26b', '#e84a4a', '#ff8a2a'];
  g.lay = () => {};
  g.start = () => {
    RD.build([[80, 0, 0], [100, 1, 0], [240, .5, 18000], [80, -1.5, 6000], [120, 2, -12000], [160, 0, -12000], [80, 0, 0], [280, -.8, 24000], [80, 1.5, 0], [200, 0, -24000], [120, -1, 0], [120, 0, 0]]);
    RD.draw = 120; st = { pos: 0, v: 0, px: 0, E: 100, eff: .5, t: 0, ped: 0, fx: null, touch: false, riders: COLS.map((col, i) => ({ z: RD.L * (2 + i * 1.5), x: [-.45, .45, -.15, .25][i], v: 0, col, base: (1 - i * .02) * D().ai, ped: rnd(0, 6) })), ban: mkBanner('Stage start', '#ffd23a', { z: 32, d: 1.2 }) };
    if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; st.touch = true; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.touch = false; };
  const speedFor = (eff, grade) => cl(5200 * eff + 2400 - grade * 8750, 600, 11000);   /* a simple bike: effort pushes, hills pull back, descents give speed */
  g.step = dt => { if (!st || st.over) return; stepBanner(st, dt); st.t += dt; const gr = RD.grade(st.pos), s = RD.seg(st.pos);
    let want = G.mode === 'motion' ? cl(.5 + MO.ty * 1.4, 0, 1) : (st.touch ? 1 : .45);
    if (st.E <= 0) want = Math.min(want, .25);   /* out of energy: you can only crawl */
    st.eff = lerp(st.eff, want, Math.min(1, dt * 3)); const tuck = st.eff < .3 && gr < 0;
    st.E = cl(st.E - (st.eff > .55 ? (st.eff - .55) * 22 * D().drain : 0) * dt + (st.eff < .45 ? (.45 - st.eff) * 14 + (gr < 0 ? 3 : 0) : 0) * dt, 0, 100);
    if (st.E <= 0 && !st.bonk) { st.bonk = true; st.ban = mkBanner('Out of energy!', '#ff9a9a', { z: 30, sub: 'Ease off to recover', d: 1.6 }); buzz(60); } if (st.E > 25) st.bonk = false;
    const target = speedFor(st.eff, gr) * (tuck ? 1.12 : 1) * (Math.abs(st.px) > 1.05 ? .5 : 1); st.v += (target - st.v) * Math.min(1, dt * .8);
    const steer = G.mode === 'motion' ? cl(MO.tx * 1.7, -1, 1) : (st.fx == null ? 0 : cl((st.fx - G.W / 2) / (G.W * .3), -1, 1)), sr = st.v / 9000;
    st.px = cl(st.px + steer * dt * 1.8 - s.c * sr * dt * .8, -1.5, 1.5); st.pos += st.v * dt; st.ped += st.eff * dt * 9;
    for (const r of st.riders) { const rg = RD.grade(r.z), surge = .9 + .2 * Math.sin(st.t * .3 + r.ped); r.v += (speedFor(.62 * r.base * surge + (r.z > RD.len * .9 ? .2 : 0), rg) - r.v) * Math.min(1, dt * .8); r.z += r.v * dt; r.ped += dt * 6;
      if (Math.abs(r.z - st.pos) < RD.L * .4 && Math.abs(r.x - st.px) < .25) st.px += st.px > r.x ? dt * 1.5 : -dt * 1.5; }
    if (st.pos >= RD.len - RD.L * 3) { st.over = true; const p = 1 + st.riders.filter(r => r.z > st.pos).length; if (p === 1) SFX.cheer(); setTimeout(() => G.end({ head: p === 1 ? 'Stage win!' : ['', '', '2nd', '3rd', '4th', '5th'][p] + ' place', sub: 'Stage time ' + Math.floor(st.t / 60) + ':' + String(Math.floor(st.t % 60)).padStart(2, '0') + (st.E > 30 ? '. You had energy left; you could have attacked sooner.' : st.E < 5 ? '. Empty at the line: well judged.' : '.'), score: p }), 900); } };
  g.draw = c => { if (!st) return; const W = G.W, H = G.H; RD.render(c, W, H, st.pos, st.px, TH);
    const vis = st.riders.map(r => ({ r, sp: RD.spot(st.pos, r.z, r.x, 150, W, H) })).filter(o => o.sp).sort((a, b) => b.sp.d - a.sp.d);
    for (const { r, sp } of vis) { c.save(); c.beginPath(); c.rect(0, 0, W, sp.clip); c.clip(); riderSprite(c, sp.x, sp.y, sp.w, r.col, r.ped); c.restore(); }
    riderSprite(c, W / 2, H * .95, Math.min(W * .3, 130), '#ffd23a', st.ped, (st.fx != null || G.mode === 'motion') ? cl(G.mode === 'motion' ? MO.tx : (st.fx - W / 2) / W, -1, 1) : 0);
    const gr = RD.grade(st.pos) * 100 / 8, place = 1 + st.riders.filter(r => r.z > st.pos).length, left = Math.max(0, (RD.len - RD.L * 3 - st.pos) / (RD.len - RD.L * 3));
    scoreHud(c, ['PLACE', place + ' / 5', '#ffd23a'], ['TO GO', (left * 12).toFixed(1) + ' km']);
    const bw = Math.min(W * .6, 260), bx = (W - bw) / 2, by = 112; c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, bx, by, bw, 14, 7); c.fill();
    c.fillStyle = st.E > 40 ? '#7dffb0' : st.E > 15 ? '#ffd23a' : '#ff5c5c'; rr(c, bx, by, bw * st.E / 100, 14, 7); c.fill(); txt(c, 'ENERGY', bx - 8, by + 7, { s: 10, a: 'right', c: 'rgba(255,255,255,.8)', sh: 1 });
    txt(c, (gr >= 0 ? '+' : '') + gr.toFixed(0) + '% ' + (gr > 2 ? 'climb' : gr < -2 ? 'descent' : 'flat') + ' · effort ' + Math.round(st.eff * 100) + '%', W / 2, by + 32, { s: 13, w: 700, c: '#fff', sh: 1 }); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

