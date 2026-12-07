/* ======================= Rocket Landing ======================= */
const rocket = (() => {
  let st = null, bg = null; const N = 5;
  const g = { recentre: true, id: 'rocket', n: 'Rocket Landing', hue: '#ff9f43', ic: 'grocket', line: 'A booster is coming home. Get the barge under it, right on the X.',
    tag: 'Five boosters drop through gusty wind. Drive the barge so each one touches down on the X. Dead centre scores 100, anywhere on the deck lands it, and a miss splashes into the sea.',
    how: { touch: 'Hold your finger where you want the barge to go. It has weight, so start moving early.', motion: 'Tilt the phone left and right to drive the barge. It has weight, so start moving early and ease off before you arrive.' },
    best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } };
  const D = () => [{ wind: .35, fall: .15, deck: .42 }, { wind: .7, fall: .19, deck: .34 }, { wind: 1.1, fall: .24, deck: .28 }][G.diff];
  const sea = () => G.H * .8, dw = () => G.W * D().deck * (KM() ? 1.25 : 1);
  function drop() { st.r = { x: rnd(.25, .75) * G.W, y: G.H * .1, vx: 0, vy: G.H * D().fall, ph: rnd(0, 6), t: 0 }; st.res = null; }
  g.lay = () => { bg = null; };
  g.start = () => { st = { n: 0, sc: 0, lands: 0, bx: G.W / 2, bv: 0, fx: null, ban: mkBanner('Booster 1', '#ffb96b', { z: 30, d: 1.2 }) }; drop(); if (G.mode === 'motion') recenter(); };
  g.down = p => { st.fx = p.x; }; g.move = p => { st.fx = p.x; }; g.up = () => { st.fx = null; };
  g.step = dt => { if (!st) return; stepBanner(st, dt);
    const thr = G.mode === 'motion' ? cl(MO.tx * 2.2, -1, 1) : (st.fx == null ? 0 : cl((st.fx - st.bx) / (G.W * .2), -1, 1));
    st.bv += (thr * G.W * .9 - st.bv) * Math.min(1, dt * 1.6); st.bx += st.bv * dt; const hw = dw() / 2; if (st.bx < hw) { st.bx = hw; st.bv = 0; } if (st.bx > G.W - hw) { st.bx = G.W - hw; st.bv = 0; }
    const r = st.r;
    if (st.res) { st.res.t += dt; if (st.res.t > 1.8 && !st.over) { st.n++; if (st.n >= N) { st.over = true; G.end({ head: st.sc + ' points', sub: st.lands + ' of ' + N + ' boosters landed.', score: st.sc }); } else { st.ban = mkBanner('Booster ' + (st.n + 1), '#ffb96b', { z: 30, d: 1 }); drop(); } } return; }
    r.t += dt; const gust = Math.sin(r.t * .9 + r.ph) * .6 + Math.sin(r.t * 2.3 + r.ph * 2) * .4;
    r.vx += (gust * D().wind * G.W * .25 - r.vx) * Math.min(1, dt * 1.2); r.x = cl(r.x + r.vx * dt, G.W * .08, G.W * .92);
    const near = (sea() - r.y) / (sea() - G.H * .1); r.y += r.vy * (near < .25 ? .55 : 1) * dt;   /* the landing burn slows the last stretch */
    if (r.y >= sea() - 10) { r.y = sea() - 10; const off = Math.abs(r.x - st.bx), hw2 = dw() / 2 * .9; let pts = 0, msg = 'Splash', col = '#ff9a9a';
      if (off <= hw2) { pts = Math.round(100 - off / hw2 * 60); st.lands++; msg = off < hw2 * .1 ? 'Bullseye!' : 'Landed'; col = '#7dffb0'; SFX.thud(1); if (pts > 90) SFX.cheer(.6); } else SFX.drop();
      st.sc += pts; st.res = { t: 0, ok: pts > 0 }; buzz(pts ? 30 : 60); st.ban = mkBanner(msg, col, { z: 34, sub: pts ? '+' + pts : '', d: 1.4 }); } };
  function scene() { return off(c => { let gr = c.createLinearGradient(0, 0, 0, sea()); gr.addColorStop(0, '#0b1a3a'); gr.addColorStop(.62, '#ff8a5c'); gr.addColorStop(1, '#ffd1a1'); c.fillStyle = gr; c.fillRect(0, 0, G.W, sea());
    gr = c.createLinearGradient(0, sea(), 0, G.H); gr.addColorStop(0, '#1f4f7a'); gr.addColorStop(1, '#08213a'); c.fillStyle = gr; c.fillRect(0, sea(), G.W, G.H - sea());
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * G.W, Math.random() * sea() * .4, 1.5, 1.5); }); }
  g.draw = c => { if (!st) return; if (!bg || !bg.width) bg = scene(); c.drawImage(bg, 0, 0, G.W, G.H);
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= G.W; x += 10) c.lineTo(x, sea() + 10 + k * 18 + Math.sin(x * .04 + G.t * 2 + k) * 3); c.stroke(); }
    const hw = dw() / 2, by = sea() - 2 + Math.sin(G.t * 1.7) * 1.5;
    c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(st.bx - hw, by); c.lineTo(st.bx + hw, by); c.lineTo(st.bx + hw * .92, by + 16); c.lineTo(st.bx - hw * .92, by + 16); c.fill();
    c.fillStyle = '#5a626e'; c.fillRect(st.bx - hw, by - 6, hw * 2, 6); c.strokeStyle = '#ffd24d'; c.lineWidth = 3; c.beginPath(); c.moveTo(st.bx - 12, by - 14); c.lineTo(st.bx + 12, by - 2); c.moveTo(st.bx + 12, by - 14); c.lineTo(st.bx - 12, by - 2); c.stroke();
    if (Math.abs(st.bv) > 25) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(st.bx - Math.sign(st.bv) * (hw + 14) - 12, by + 12, 24, 3); }
    const r = st.r, L = G.H * .16, w = 14; let ry = r.y; if (st.res && !st.res.ok) ry = Math.min(r.y + st.res.t * G.H * .2, G.H + L);
    c.save(); c.translate(r.x, ry); c.rotate(st.res && st.res.ok ? 0 : cl(r.vx / (G.W * .5), -.3, .3));
    if (!st.res) { const fl = 14 + Math.random() * 10, fg = c.createLinearGradient(0, 0, 0, fl * 2); fg.addColorStop(0, '#fff6c2'); fg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(0, fl * 2); c.fill(); }
    c.fillStyle = '#eef1f5'; c.fillRect(-w / 2, -L, w, L); c.fillStyle = '#1d2129'; c.fillRect(-w / 2, -L, w, 6); c.fillRect(-w / 2, -14, w, 4);
    c.strokeStyle = '#9aa3ad'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -4); c.lineTo(-w / 2 - 8, 8); c.moveTo(w / 2, -4); c.lineTo(w / 2 + 8, 8); c.stroke();
    c.fillStyle = '#606873'; c.fillRect(-w / 2 - 5, -L + 8, 4, 8); c.fillRect(w / 2 + 1, -L + 8, 4, 8); c.restore();
    if (!st.res && G.diff < 2) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(r.x, sea() - 24); c.lineTo(r.x - 6, sea() - 34); c.lineTo(r.x + 6, sea() - 34); c.fill(); }
    scoreHud(c, ['SCORE', st.sc, '#ffb96b'], ['BOOSTER', Math.min(N, st.n + 1) + '/' + N]); banner(c, st.ban); };
  g.test = { get st() { return st; } };
  return g;
})();

