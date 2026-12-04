/* NewsSpin illustrative artwork — procedurally painted on canvas, cached as JPEG data URLs.
   This is a stand-in for licensed editorial photography (see media slot in README). Not photographs. */
const NSArt = (() => {
  const cache = new Map();
  const W = 720, H = 820;
  function rng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    let a = h >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const hex = (c, a = 1) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  function glow(x, cx, cy, r, col, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, hex(col, a)); g.addColorStop(1, hex(col, 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
  function bokeh(x, R, n, y0, y1, cols, rmax = 2.4, amax = .55) {
    for (let i = 0; i < n; i++) { x.fillStyle = hex(cols[(R() * cols.length) | 0], .08 + R() * amax); x.beginPath(); x.arc(R() * W, y0 + R() * (y1 - y0), .5 + R() * rmax, 0, 7); x.fill(); }
  }
  function vignette(x) { const g = x.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }

  function stadium(x, R, c1, c2) {
    const hz = H * (.40 + R() * .08);
    let g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#020a07'); g.addColorStop(1, '#0c2219'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    glow(x, W * .5, hz * .55, W * .9, c1, .22);
    // stands: curved tiers
    for (let t = 0; t < 3; t++) {
      const top = hz - H * (.30 - t * .085), bot = hz - H * (.21 - t * .085);
      x.fillStyle = t % 2 ? '#07130e' : '#0a1b14';
      x.beginPath(); x.moveTo(0, top + 26); x.quadraticCurveTo(W / 2, top - 22, W, top + 26); x.lineTo(W, bot + 26); x.quadraticCurveTo(W / 2, bot - 18, 0, bot + 26); x.fill();
    }
    x.globalCompositeOperation = 'lighter';
    bokeh(x, R, 1700, hz - H * .32, hz - 4, [c1, c2, '#ffd9a0', '#ffffff', '#9fd3a6'], 2.2, .5);
    // floodlights + beams
    [[W * .1, hz - H * .37], [W * .9, hz - H * .37], [W * .5, hz - H * .40]].forEach(([fx, fy], i) => {
      if (i === 2 && R() < .5) return;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { x.fillStyle = 'rgba(255,250,230,.95)'; x.fillRect(fx - 30 + c * 11, fy + r * 9, 6, 5); }
      glow(x, fx, fy + 10, 220, '#fff4d8', .55); glow(x, fx, fy + 10, 60, '#ffffff', .9);
      const bg = x.createLinearGradient(fx, fy, W / 2, H); bg.addColorStop(0, 'rgba(255,245,220,.16)'); bg.addColorStop(1, 'rgba(255,245,220,0)');
      x.fillStyle = bg; x.beginPath(); x.moveTo(fx - 20, fy); x.lineTo(fx + 20, fy); x.lineTo(W * (.55 + (i - 1) * .2) + 220, H); x.lineTo(W * (.55 + (i - 1) * .2) - 220, H); x.fill();
    });
    x.globalCompositeOperation = 'source-over';
    // pitch with perspective stripes
    const vx = W * (.5 + (R() - .5) * .3), n = 9;
    for (let i = 0; i < n; i++) {
      const y0 = hz + (H - hz) * Math.pow(i / n, 1.7), y1 = hz + (H - hz) * Math.pow((i + 1) / n, 1.7);
      x.fillStyle = i % 2 ? '#1d6a33' : '#16592a'; x.fillRect(0, y0, W, y1 - y0 + 1);
    }
    g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, hex(c1, .18)); g.addColorStop(.5, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.2;
    const ly = hz + (H - hz) * .38;
    x.beginPath(); x.moveTo(0, ly); x.lineTo(W, ly); x.stroke();
    x.beginPath(); x.ellipse(vx, ly, W * .22, (H - hz) * .1, 0, 0, 7); x.stroke();
    x.beginPath(); x.moveTo(vx - W * .7, H); x.lineTo(vx - W * .62, hz + 2); x.moveTo(vx + W * .7, H); x.lineTo(vx + W * .62, hz + 2); x.stroke();
    // haze
    x.globalCompositeOperation = 'lighter';
    g = x.createLinearGradient(0, hz - 60, 0, hz + 80); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(220,240,230,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, hz - 60, W, 140);
    x.globalCompositeOperation = 'source-over';
    if (R() < .65) ball(x, W * (.25 + R() * .5), hz + (H - hz) * (.45 + R() * .2), 26 + R() * 14, R);
    vignette(x);
  }
  function ball(x, bx, by, r, R) {
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(bx + r * .3, by + r * 1.05, r * 1.1, r * .3, 0, 0, 7); x.fill();
    for (let i = 1; i < 6; i++) { x.fillStyle = `rgba(255,255,255,${.05 - i * .008})`; x.beginPath(); x.arc(bx - i * r * .5, by, r, 0, 7); x.fill(); }
    const g = x.createRadialGradient(bx - r * .35, by - r * .4, r * .1, bx, by, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#8e9a94'); x.fillStyle = g; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
    x.fillStyle = '#1a1f1c';
    [[0, 0, .32], [.62, -.3, .2], [-.6, -.32, .2], [.4, .6, .2], [-.42, .58, .2]].forEach(([dx, dy, s]) => {
      x.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; x.lineTo(bx + dx * r + Math.cos(a) * s * r, by + dy * r + Math.sin(a) * s * r); } x.fill();
    });
  }
  function net(x, R, c1, c2) {
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04110b'); g.addColorStop(1, '#0d2a1c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; glow(x, W * .8, H * .1, W, '#fff4d8', .35); glow(x, W * .3, H * .5, W * .7, c1, .25); x.globalCompositeOperation = 'source-over';
    const bx = W * (.45 + R() * .15), by = H * .48;
    x.strokeStyle = 'rgba(235,245,240,.42)'; x.lineWidth = 1.6;
    for (let i = -16; i < 34; i++) {
      x.beginPath();
      for (let t = 0; t <= 40; t++) { const u = t / 40, px = i * 34 + u * 420 - 200, py = u * H; const d = Math.hypot(px - bx, py - by), b = Math.exp(-d * d / 52000) * 70; x.lineTo(px + (px - bx) * b / 300, py + b * .6); }
      x.stroke();
      x.beginPath();
      for (let t = 0; t <= 40; t++) { const u = t / 40, px = i * 34 - u * 420 + 420, py = u * H; const d = Math.hypot(px - bx, py - by), b = Math.exp(-d * d / 52000) * 70; x.lineTo(px + (px - bx) * b / 300, py + b * .6); }
      x.stroke();
    }
    x.fillStyle = '#e9efe9'; x.fillRect(0, H * .06, W, 16); x.fillRect(W * .06, 0, 16, H);
    ball(x, bx, by + 30, 70, R);
    vignette(x);
  }
  function trophy(x, R, c1, c2) {
    let g = x.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .5, H * .8); g.addColorStop(0, '#163626'); g.addColorStop(1, '#020806'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; bokeh(x, R, 140, 0, H, [c1, c2, '#ffd9a0'], 22, .22); glow(x, W / 2, H * .42, 330, '#ffe2a3', .35); x.globalCompositeOperation = 'source-over';
    const cx = W / 2, top = H * .2;
    g = x.createLinearGradient(cx - 150, 0, cx + 150, 0); g.addColorStop(0, '#6b5428'); g.addColorStop(.35, '#f3d38a'); g.addColorStop(.5, '#fff6d6'); g.addColorStop(.7, '#c9a24f'); g.addColorStop(1, '#4e3b18');
    x.fillStyle = g;
    x.beginPath(); x.moveTo(cx - 140, top); x.lineTo(cx + 140, top); x.bezierCurveTo(cx + 140, top + 210, cx + 60, top + 260, cx + 22, top + 290); x.lineTo(cx + 22, top + 360); x.lineTo(cx + 80, top + 400); x.lineTo(cx + 80, top + 440); x.lineTo(cx - 80, top + 440); x.lineTo(cx - 80, top + 400); x.lineTo(cx - 22, top + 360); x.lineTo(cx - 22, top + 290); x.bezierCurveTo(cx - 60, top + 260, cx - 140, top + 210, cx - 140, top); x.fill();
    x.lineWidth = 16; x.strokeStyle = g;
    x.beginPath(); x.arc(cx - 150, top + 90, 60, 1.2, 4.6); x.stroke(); x.beginPath(); x.arc(cx + 150, top + 90, 60, -1.45, 1.95); x.stroke();
    x.fillStyle = '#0a0f0c'; x.fillRect(cx - 120, top + 440, 240, 60);
    x.fillStyle = hex(c1, .9); x.fillRect(cx - 120, top + 462, 240, 8);
    vignette(x);
  }
  function city(x, R, c1, c2) {
    const hz = H * .62;
    let g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#081420'); g.addColorStop(.7, hex(c2, .55)); g.addColorStop(1, hex(c1, .85)); x.fillStyle = '#081420'; x.fillRect(0, 0, W, H); x.fillStyle = g; x.fillRect(0, 0, W, hz);
    x.globalCompositeOperation = 'lighter'; glow(x, W * (.3 + R() * .4), hz - 40, 260, c1, .55); x.globalCompositeOperation = 'source-over';
    for (let layer = 0; layer < 3; layer++) {
      let px = -20; const shade = ['#122233', '#0b1824', '#060f17'][layer];
      while (px < W) {
        const bw = 30 + R() * 70, bh = H * (.12 + R() * (.22 + layer * .08));
        x.fillStyle = shade; x.fillRect(px, hz - bh, bw, bh + 2);
        if (layer > 0) for (let wy = hz - bh + 10; wy < hz - 8; wy += 13) for (let wx = px + 6; wx < px + bw - 6; wx += 11) if (R() < .32) { x.fillStyle = hex(R() < .7 ? '#ffd9a0' : c1, .55 + R() * .4); x.fillRect(wx, wy, 5, 7); }
        px += bw + 2;
      }
    }
    g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, hex(c1, .35)); g.addColorStop(1, '#03080c'); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 160; i++) { x.fillStyle = hex(R() < .6 ? '#ffd9a0' : c1, .05 + R() * .2); x.fillRect(R() * W, hz + R() * (H - hz), 10 + R() * 50, 2); }
    x.globalCompositeOperation = 'source-over'; vignette(x);
  }
  function market(x, R, c1, c2) {
    x.fillStyle = '#04120d'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(160,210,190,.08)'; x.lineWidth = 1; for (let i = 0; i < W; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    x.globalCompositeOperation = 'lighter';
    [c1, c2, '#9ad1ff'].forEach((c, k) => {
      let y = H * (.55 + k * .08); const pts = [];
      for (let i = 0; i <= 60; i++) { y += (R() - .56) * 26; pts.push([i * W / 60, Math.max(H * .15, Math.min(H * .9, y))]); }
      const g = x.createLinearGradient(0, H * .2, 0, H); g.addColorStop(0, hex(c, .22)); g.addColorStop(1, hex(c, 0));
      x.fillStyle = g; x.beginPath(); x.moveTo(0, H); pts.forEach(p => x.lineTo(...p)); x.lineTo(W, H); x.fill();
      x.strokeStyle = hex(c, .9); x.lineWidth = 3; x.shadowColor = c; x.shadowBlur = 18; x.beginPath(); pts.forEach(p => x.lineTo(...p)); x.stroke(); x.shadowBlur = 0;
    });
    bokeh(x, R, 120, 0, H, [c1, c2], 18, .12); x.globalCompositeOperation = 'source-over'; vignette(x);
  }
  function tech(x, R, c1, c2) {
    x.fillStyle = '#030c10'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; glow(x, W / 2, H / 2, W * .8, c2, .25);
    for (let i = 0; i < 70; i++) {
      let px = R() * W, py = R() * H; const c = R() < .5 ? c1 : c2; x.strokeStyle = hex(c, .55); x.lineWidth = 2; x.shadowColor = c; x.shadowBlur = 10;
      x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 4; s++) { if (R() < .5) px += (R() - .5) * 260; else py += (R() - .5) * 260; x.lineTo(px, py); } x.stroke();
      x.fillStyle = hex(c, .95); x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill();
    }
    x.shadowBlur = 0; x.fillStyle = 'rgba(10,30,40,.85)'; x.fillRect(W / 2 - 110, H / 2 - 110, 220, 220); x.strokeStyle = hex(c1, .9); x.lineWidth = 3; x.strokeRect(W / 2 - 110, H / 2 - 110, 220, 220);
    glow(x, W / 2, H / 2, 160, c1, .45); x.globalCompositeOperation = 'source-over'; vignette(x);
  }
  function science(x, R, c1, c2) {
    x.fillStyle = '#02040c'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) glow(x, R() * W, R() * H * .8, 120 + R() * 280, R() < .5 ? c1 : c2, .16 + R() * .12);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${R() * .8})`; x.fillRect(R() * W, R() * H, R() < .97 ? 1.4 : 3, R() < .97 ? 1.4 : 3); }
    x.globalCompositeOperation = 'source-over';
    const px = W * .72, py = H * .78, pr = 230; const g = x.createRadialGradient(px - 80, py - 90, 20, px, py, pr); g.addColorStop(0, '#2b3d5a'); g.addColorStop(1, '#03060c'); x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill();
    x.globalCompositeOperation = 'lighter'; x.strokeStyle = hex(c2, .7); x.lineWidth = 5; x.beginPath(); x.arc(px, py, pr, 3.5, 5.2); x.stroke(); x.globalCompositeOperation = 'source-over';
    vignette(x);
  }
  function stage(x, R, c1, c2) {
    x.fillStyle = '#05030a'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const sx = W * (i + .5) / 6, c = i % 2 ? c1 : c2, tx = W * R();
      const g = x.createLinearGradient(sx, 0, tx, H); g.addColorStop(0, hex(c, .5)); g.addColorStop(1, hex(c, 0)); x.fillStyle = g;
      x.beginPath(); x.moveTo(sx - 8, 0); x.lineTo(sx + 8, 0); x.lineTo(tx + 140, H); x.lineTo(tx - 140, H); x.fill(); glow(x, sx, 0, 90, c, .8);
    }
    bokeh(x, R, 220, 0, H * .7, [c1, c2, '#ffffff'], 10, .2);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#020104';
    for (let i = 0; i < 26; i++) { const hx = R() * W, hy = H * (.82 + R() * .1), hr = 22 + R() * 14; x.beginPath(); x.arc(hx, hy, hr, 0, 7); x.fill(); x.fillRect(hx - hr * 1.5, hy + hr * .6, hr * 3, H); if (R() < .25) { x.save(); x.translate(hx, hy); x.rotate((R() - .5) * .6); x.fillRect(-6, -150, 12, 140); x.restore(); } }
    vignette(x);
  }
  function nature(x, R, c1, c2) {
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1d2a'); g.addColorStop(.55, hex(c2, .6)); g.addColorStop(1, '#0a1a12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; glow(x, W * (.3 + R() * .4), H * .38, 280, c2, .5); x.globalCompositeOperation = 'source-over';
    for (let l = 0; l < 5; l++) {
      const base = H * (.45 + l * .1); x.fillStyle = `rgba(${10 + l * 3},${30 + l * 6},${32 - l * 3},${.55 + l * .1})`;
      x.beginPath(); x.moveTo(0, H); let y = base; for (let px = 0; px <= W; px += 24) { y += (R() - .5) * 38; x.lineTo(px, y); } x.lineTo(W, H); x.fill();
      const f = x.createLinearGradient(0, base - 40, 0, base + 40); f.addColorStop(0, 'rgba(230,240,235,0)'); f.addColorStop(.5, 'rgba(230,240,235,.08)'); f.addColorStop(1, 'rgba(230,240,235,0)'); x.fillStyle = f; x.fillRect(0, base - 40, W, 80);
    }
    vignette(x);
  }
  function court(x, R, c1, c2) {
    const hz = H * .38; x.fillStyle = '#0a0806'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; bokeh(x, R, 900, H * .05, hz, [c1, c2, '#ffd9a0'], 2, .5); glow(x, W / 2, 0, 500, '#fff2d0', .35); x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 40; i++) { const y0 = hz + (H - hz) * Math.pow(i / 40, 1.5), y1 = hz + (H - hz) * Math.pow((i + 1) / 40, 1.5); x.fillStyle = i % 2 ? '#a5683a' : '#b07443'; x.fillRect(0, y0, W, y1 - y0 + 1); }
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 3; x.beginPath(); x.ellipse(W / 2, hz + (H - hz) * .5, W * .3, (H - hz) * .14, 0, 0, 7); x.stroke();
    x.fillStyle = hex(c2, .55); x.beginPath(); x.ellipse(W / 2, hz + (H - hz) * .5, W * .1, (H - hz) * .05, 0, 0, 7); x.fill(); vignette(x);
  }
  function clay(x, R, c1, c2) {
    const hz = H * .35; x.fillStyle = '#0a120d'; x.fillRect(0, 0, W, hz); x.globalCompositeOperation = 'lighter'; bokeh(x, R, 600, 0, hz, ['#ffffff', c2, '#ffd9a0'], 2, .4); x.globalCompositeOperation = 'source-over';
    const g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#8a3f20'); g.addColorStop(1, '#c8643a'); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4; x.beginPath(); x.moveTo(W * .1, H); x.lineTo(W * .3, hz + 10); x.lineTo(W * .7, hz + 10); x.lineTo(W * .9, H); x.moveTo(W * .2, hz + (H - hz) * .45); x.lineTo(W * .8, hz + (H - hz) * .45); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(0, hz + (H - hz) * .3 - 3, W, 6); vignette(x);
  }
  function track(x, R, c1, c2) {
    x.fillStyle = '#060707'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) { const y = H * (.2 + R() * .7), c = R() < .5 ? c1 : '#ffd9a0'; const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, hex(c, 0)); g.addColorStop(.6, hex(c, .55)); g.addColorStop(1, hex(c, 0)); x.fillStyle = g; x.fillRect(0, y, W, 1 + R() * 4); }
    glow(x, W * .7, H * .55, 240, c1, .4); x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * W / 14, H * .9, W / 14, 24); }
    vignette(x);
  }
  const scenes = { stadium, net, trophy, city, market, tech, science, stage, nature, court, clay, track };
  function make(spec, seed) {
    const key = spec.join('|') + '|' + seed;
    if (cache.has(key)) return cache.get(key);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'); const R = rng(key);
    (scenes[spec[0]] || stadium)(x, R, spec[1] || '#6CABDD', spec[2] || '#d8b46a');
    const url = cv.toDataURL('image/jpeg', .84);
    cache.set(key, url); return url;
  }
  return { make };
})();
