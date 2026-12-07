/* ======================= 12. Shooting Gallery ======================= */
const gallery = (() => {
  let st = null, bg = null, rows = [];
  const g = { id: 'gallery', n: 'Shooting Gallery', hue: '#ff6b6b', ic: 'ggun', line: 'A carnival cork-gun booth: tin ducks, pop-up plates, a golden duck.',
    tag: 'The carnival booth. Three rows of tin ducks slide past, plates pop up for a moment, and now and then a golden duck races by. Forty-five seconds, limited corks.',
    how: { touch: 'Tap a target to shoot it, or slide your finger to aim (the sight sits above your finger) and lift to fire.', motion: 'Point the phone to move the sight, like a light gun: turn or tilt it left and right, tip it up and down. Flick it to fire.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const GD = () => [{ sp: .7, sway: 0, ammo: 32 }, { sp: 1, sway: .5, ammo: 26 }, { sp: 1.35, sway: 1.1, ammo: 22 }][G.diff];
  g.lay = () => { bg = null; rows = [G.H * .33, G.H * .47, G.H * .61]; };
  function duck(row, x) { return { row, x, kind: row === 1 ? 'blue' : 'duck', hit: 0, w: [40, 46, 54][row] }; }
  g.start = () => { const d = GD(); st = { left: 45, ammo: d.ammo, sc: 0, hits: 0, shots: 0, ducks: [], plates: [], gold: null, holes: [], ban: null, aim: null, rec: 0, flash: 0, over: false, pt: 1.2 };
    rows = [G.H * .33, G.H * .47, G.H * .61]; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) st.ducks.push(duck(r, i * G.W / 4.2 + rnd(0, 20))); };
  const rowV = r => [70, -110, 85][r] * GD().sp;
  const sight = () => { const k = GD().sway, w = [(Math.sin(G.t * 1.9) * 9 + Math.sin(G.t * 3.3) * 5) * k, (Math.sin(G.t * 1.4 + 1) * 8 + Math.sin(G.t * 2.9) * 4) * k];
    if (G.mode === 'motion') return [G.W / 2 + MO.px * G.W * .5 + w[0], G.H * .47 - MO.py * G.H * .32 + w[1]]; return st.aim ? [st.aim[0] + w[0], st.aim[1] + w[1]] : null; };
  function fire(x, y) { if (st.over || st.ammo <= 0 || st.left <= 0) return; st.ammo--; st.shots++; st.rec = 1; SFX.shot(); buzz(14);
    const tg = [...(st.gold ? [st.gold] : []), ...st.plates.filter(p => p.up > .6 && !p.hit), ...st.ducks.filter(d => !d.hit).sort((a, b) => b.row - a.row)];
    const hit = tg.find(t => { const ty = t.kind === 'plate' ? t.y : t.kind === 'gold' ? t.y : rows[t.row] - 14; return Math.abs(x - t.x) < t.w / 2 + 3 && Math.abs(y - ty) < (t.kind === 'plate' ? t.w / 2 : t.w * .42); });
    if (hit) { hit.hit = .001; const pts = hit.kind === 'gold' ? 50 : hit.kind === 'plate' ? 25 : hit.kind === 'blue' ? 20 : 10; st.sc += pts; st.hits++; SFX.ding(hit.kind === 'gold' ? 1 : .7); if (hit.kind === 'gold') { SFX.cheer(.9); st.gold = null; }
      st.ban = mkBanner('+' + pts, hit.kind === 'gold' ? '#ffd166' : '#fff', { d: .6, z: 28, y: y - 40 }); }
    else { st.holes.push([x, y]); if (st.holes.length > 30) st.holes.shift(); }
    if (st.ammo <= 0) setTimeout(() => finish('Out of corks'), 700); }
  function finish(why) { if (st.over) return; st.over = true; SFX.buzzer(); G.end({ head: st.sc + ' points', sub: why + ' · ' + st.hits + ' hits from ' + st.shots + ' shots' + (st.shots ? ' (' + Math.round(st.hits / st.shots * 100) + '%)' : ''), score: st.sc }); }
  g.down = p => { if (G.mode === 'touch') { st.aim = [p.x, p.y]; st.p0 = p; st.moved = false; } };
  g.move = p => { if (G.mode === 'touch' && st.p0) { if (Math.hypot(p.x - st.p0.x, p.y - st.p0.y) > 10) st.moved = true; st.aim = [p.x, p.y - (st.moved ? 70 : 0)]; } };
  g.up = () => { if (G.mode !== 'touch' || !st.aim) return; const s2 = sight(); fire(s2[0], s2[1]); st.aim = null; st.p0 = null; };
  g.flick = () => { const s2 = sight(); fire(s2[0], s2[1]); };
  g.step = dt => { if (!st) return; stepBanner(st, dt); st.rec = Math.max(0, st.rec - dt * 6);
    if (!st.over) { st.left -= dt; if (st.left <= 0) { st.left = 0; finish('Time'); } }
    st.ducks.forEach(d => { d.x += rowV(d.row) * dt; const span = G.W + 80; if (d.x > G.W + 40) d.x -= span; if (d.x < -40) d.x += span; if (d.hit) { d.hit += dt; if (d.hit > 2.4) d.hit = 0; } });
    st.pt -= dt; if (st.pt <= 0) { st.pt = rnd(1.4, 2.8) / GD().sp; st.plates.push({ kind: 'plate', x: rnd(40, G.W - 40), y: G.H * .2, w: 34, up: 0, life: [1.8, 1.4, 1.05][G.diff], hit: 0 }); }
    st.plates = st.plates.filter(p => { p.life -= dt; p.up = p.hit ? Math.max(0, p.up - dt * 5) : p.life > .2 ? Math.min(1, p.up + dt * 6) : Math.max(0, p.up - dt * 6); return p.life > 0 || p.up > 0; });
    if (!st.gold && Math.random() < dt * .08) st.gold = { kind: 'gold', x: -40, y: G.H * .255, w: 38, v: 260 * GD().sp };
    if (st.gold) { st.gold.x += st.gold.v * dt; if (st.gold.x > G.W + 50) st.gold = null; } };
  function booth() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, G.H); gr.addColorStop(0, '#2a0f18'); gr.addColorStop(1, '#120609'); c.fillStyle = gr; c.fillRect(0, 0, G.W, G.H);
    gr = c.createLinearGradient(0, G.H * .14, 0, G.H * .7); gr.addColorStop(0, '#1d3557'); gr.addColorStop(1, '#0d1b2a'); c.fillStyle = gr; c.fillRect(10, G.H * .14, G.W - 20, G.H * .56);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(rnd(14, G.W - 14), rnd(G.H * .15, G.H * .27), rnd(.6, 1.6), 0, TAU); c.fill(); }
    const sw = G.W / 8; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1ea' : '#e63946'; c.beginPath(); c.moveTo(i * sw, 96); c.lineTo((i + 1) * sw, 96); c.lineTo((i + 1) * sw, G.H * .15); c.quadraticCurveTo((i + .5) * sw, G.H * .18, i * sw, G.H * .15); c.fill(); }
    rows.forEach((y, r) => { c.fillStyle = ['#3d5a80', '#2f4b6e', '#25405f'][r]; c.fillRect(10, y + 4, G.W - 20, 16); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(10, y + 4, G.W - 20, 2);
      c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 18; x < G.W; x += 22) { c.beginPath(); c.arc(x, y + 12, 3, 0, TAU); c.fill(); } });
    c.fillStyle = '#7a4a2a'; c.fillRect(0, G.H * .7, G.W, 22); c.fillStyle = '#5a3420'; c.fillRect(0, G.H * .7 + 22, G.W, G.H); c.fillStyle = '#ffd166'; for (let x = 12; x < G.W; x += 26) { c.beginPath(); c.arc(x, G.H * .7 + 11, 3.5, 0, TAU); c.fill(); }
    for (let x = 16; x < G.W; x += 30) { c.fillStyle = `hsl(${x * 3},90%,65%)`; c.beginPath(); c.arc(x, 99, 4, 0, TAU); c.fill(); } }); }
  function drawDuck(c, x, y, w, col, k) { c.save(); c.translate(x, y); if (k) { c.scale(1, Math.max(.05, Math.cos(Math.min(1, k * 3) * Math.PI / 2))); }
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -w * .22, w * .5, w * .26, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .32, -w * .55, w * .19, 0, TAU); c.fill();
    c.fillStyle = '#ff8c1a'; c.beginPath(); c.moveTo(w * .48, -w * .58); c.lineTo(w * .68, -w * .52); c.lineTo(w * .48, -w * .48); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * .36, -w * .6, w * .035, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-w * .08, -w * .22, w * .26, w * .12, -.2, 0, TAU); c.fill(); c.fillStyle = '#555'; c.fillRect(-3, 0, 6, 6); c.restore(); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = booth(); c.drawImage(bg, 0, 0, G.W, G.H);
    st.plates.forEach(p => { if (p.up <= 0) return; c.save(); c.translate(p.x, p.y + (1 - p.up) * 30); c.scale(1, p.up); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(0, 0, p.w / 2, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 0, p.w * .33, 0, TAU); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(0, 0, p.w * .17, 0, TAU); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 0, p.w * .07, 0, TAU); c.fill(); c.restore(); });
    if (st.gold) drawDuck(c, st.gold.x, st.gold.y + 14, st.gold.w, '#ffd166', 0);
    st.ducks.forEach(d => { if (d.hit > 1.2) return; drawDuck(c, d.x, rows[d.row] + 4, d.w, d.kind === 'blue' ? '#5bc0eb' : '#f2c14e', d.hit); });
    c.fillStyle = 'rgba(0,0,0,.75)'; st.holes.forEach(([x, y]) => { if (y < G.H * .7) { c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); } });
    const sg = sight(), gx = sg ? sg[0] : G.W / 2, gy = sg ? sg[1] : G.H * .47, ang = Math.atan2(gy - G.H * 1.02, gx - G.W * .5);
    c.save(); c.translate(G.W * .5, G.H * 1.02 + st.rec * 14); c.rotate(ang + Math.PI / 2); c.fillStyle = '#5a3420'; c.fillRect(-12, -40, 24, 120); c.fillStyle = '#2b2f36'; c.fillRect(-5, -G.H * .2, 10, G.H * .2 - 30); c.fillStyle = '#c9a227'; c.fillRect(-7, -G.H * .2 - 6, 14, 8); c.restore();
    if (sg) { c.strokeStyle = '#7dffb0'; c.lineWidth = 2; c.beginPath(); c.arc(gx, gy, 11, 0, TAU); c.moveTo(gx - 18, gy); c.lineTo(gx - 6, gy); c.moveTo(gx + 6, gy); c.lineTo(gx + 18, gy); c.moveTo(gx, gy - 18); c.lineTo(gx, gy - 6); c.moveTo(gx, gy + 6); c.lineTo(gx, gy + 18); c.stroke(); }
    for (let i = 0; i < Math.min(st.ammo, 34); i++) { c.fillStyle = '#d9b27c'; c.fillRect(14 + (i % 17) * 9, G.H - 46 + (i / 17 | 0) * 14, 6, 11); }
    if (!sg && !st.over) txt(c, 'Tap a target, or slide to aim and lift to fire', G.W / 2, G.H * .76, { s: 13, w: 600, c: 'rgba(255,255,255,.8)' });
    scoreHud(c, ['SCORE', st.sc, '#ffd166'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); banner(c, st.ban); };
  g.test = { get st() { return st; }, fire };
  return g;
})();

