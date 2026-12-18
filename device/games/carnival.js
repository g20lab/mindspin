/* ======================= The Carnival: four fairgrounds shared by the four booth games =======================
   Ring Toss, Knock 'Em Down, Balloon Darts and the Shooting Gallery each come in four worlds: Classic Boardwalk, Neon Nights,
   Wild West and Cosmic Carnival. Every world plays differently (its own targets, layout and skill); this file only gives them
   the place they stand in, so the four games share one set of painting code and nothing is downloaded:
     CARN.T          the four worlds: names, colours, lights
     CARN.cam(o)     a perspective camera: P(x, y, z) to the screen, and back from the screen to a floor or a wall
     CARN.scene(w,o) the booth, drawn once into a background canvas: sky, awning, posts, header sign, bulbs, floor, props
     CARN.ambient    what moves every frame: chasing bulbs, neon hum, drifting dust, twinkling stars, lantern flames
     CARN.fx         bursts, sparks, confetti, dust puffs, shock rings, falling shreds, all in one pool
     CARN.ball/shadow/glow   materials: lit spheres, soft contact shadows, cached glow sprites
   Backgrounds follow core.js's rule: drawn once with off(), at most 2x, released when the game closes. ===== */
const CARN = (() => {
  const T = [
    { id: 'board', n: 'Classic Boardwalk', short: 'Boardwalk', acc: '#ffd166', txt: '#fff3d6', bulb: '#ffd98a', sky: ['#1b2a55', '#4a4f8a', '#f08a5d', '#ffcf8a'],
      stripe: ['#c8283c', '#f6ead2'], trim: '#e9b949', wood: ['#7a4a26', '#5a341a'], post: '#a8222f', floor: ['#8a5a32', '#4a2c16'], ink: '#a8222f' },
    { id: 'neon', n: 'Neon Nights', short: 'Neon', acc: '#3ef3ff', txt: '#f4e8ff', bulb: '#ff3df0', sky: ['#05020f', '#0d0628', '#1d0b3d', '#2a0f4a'],
      stripe: ['#12082a', '#1c0d3c'], trim: '#ff3df0', wood: ['#140a2c', '#0a0418'], post: '#120826', floor: ['#0c0620', '#030108'], ink: '#3ef3ff', tube: ['#ff3df0', '#3ef3ff', '#8c6bff'] },
    { id: 'west', n: 'Wild West', short: 'Wild West', acc: '#ffb54a', txt: '#fff0d8', bulb: '#ffb347', sky: ['#2c1a3e', '#7a3a4a', '#e2683c', '#ffc46b'],
      stripe: ['#8a4b2a', '#d9b98c'], trim: '#c9873a', wood: ['#8a6440', '#5e4026'], post: '#6b4a2c', floor: ['#b07a48', '#6a4426'], ink: '#4a2a14' },
    { id: 'cosmic', n: 'Cosmic Carnival', short: 'Cosmic', acc: '#7dffea', txt: '#e8fbff', bulb: '#7dffea', sky: ['#02030c', '#0a0b2a', '#1a0f45', '#2b1460'],
      stripe: ['#0e1440', '#162058'], trim: '#7dffea', wood: ['#1c2450', '#0c1030'], post: '#c8d4ff', floor: ['#0a0e2e', '#020310'], ink: '#7dffea', tube: ['#7dffea', '#b48cff', '#ff7ad9'] },
  ];
  const TH = i => T[cl(i | 0, 0, 3)];

  /* ---------- a perspective camera. f: focal length in px, hor: the horizon line, Z0/Y0: where the eye is ---------- */
  function cam(o) { const C = Object.assign({ f: 500, hor: 300, cx: G.W / 2, Z0: -1, Y0: 1.4 }, o);
    C.P = (x, y, z) => { const d = Math.max(.05, z - C.Z0); return [C.cx + C.f * x / d, C.hor - C.f * (y - C.Y0) / d, C.f / d]; };
    C.floor = (sx, sy, y = 0) => { const z = C.Z0 + C.f * (C.Y0 - y) / Math.max(1, sy - C.hor); return [(sx - C.cx) * (z - C.Z0) / C.f, z]; };   /* screen → a horizontal plane at height y */
    C.wall = (sx, sy, z) => { const d = z - C.Z0; return [(sx - C.cx) * d / C.f, C.Y0 + (C.hor - sy) * d / C.f]; };                         /* screen → a vertical plane at depth z */
    return C; }

  /* ---------- cached glow sprites: a soft round light of one colour, drawn with drawImage (cheap every frame) ---------- */
  const GL = {};
  function glow(col, r = 32) { const k = col + r; if (GL[k] && GL[k].width) return GL[k]; const o = document.createElement('canvas'); o.width = o.height = r * 2; const c = o.getContext('2d');
    const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, col); g.addColorStop(.18, col); g.addColorStop(.42, hexA(col, .35)); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); GL[k] = o; return o; }
  function hexA(h, a) { if (h[0] !== '#') return h; const n = parseInt(h.length === 4 ? h.slice(1).split('').map(x => x + x).join('') : h.slice(1, 7), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
  const shade = (h, k) => { const n = parseInt(h.slice(1, 7), 16), f = v => cl(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  function lamp(c, x, y, col, r, a = 1) { if (!(r > .5) || r > 2400) return; const s = glow(col, 32), a0 = c.globalAlpha; c.globalAlpha = a0 * a; c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = a0; }

  /* ---------- materials ---------- */
  function shadow(c, x, y, rx, ry, a = .35) { c.save(); c.translate(x, y); c.scale(1, ry / Math.max(1, rx)); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
  function ball(c, x, y, r, col, o = {}) { if (r < .5) return; const g = c.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r * 1.02); g.addColorStop(0, o.hi || '#ffffff'); g.addColorStop(.22, shade(col, .25)); g.addColorStop(.7, col); g.addColorStop(1, shade(col, -.55)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    if (o.rim) { c.strokeStyle = o.rim; c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.arc(x, y, r * .94, 0, TAU); c.stroke(); } }
  function grain(c, x, y, w, h, col, n = 1) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = col; c.lineWidth = 1; for (let i = 0; i < n * (h / 3); i++) { const yy = y + Math.random() * h, a = rnd(.04, .16); c.globalAlpha = a; c.beginPath(); c.moveTo(x, yy); for (let xx = x; xx <= x + w; xx += 12) c.lineTo(xx, yy + Math.sin(xx * .05 + i) * 1.4); c.stroke(); } c.restore(); }
  function tube(c, pts, col, w = 3, close = false) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; [[w * 5, .14], [w * 2.6, .32], [w, 1]].forEach(([lw, a], i) => { c.strokeStyle = i === 2 ? '#fff' : col; c.globalAlpha = i === 2 ? .85 : a; c.lineWidth = lw; if (i === 2) { c.shadowColor = col; c.shadowBlur = w * 4; } c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.stroke(); }); c.restore(); }
  function neonText(c, s, x, y, size, col, font = 'italic 900') { c.save(); c.font = `${font} ${size}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = col; c.shadowBlur = size * .8; c.strokeStyle = col; c.lineWidth = size * .16; c.strokeText(s, x, y); c.shadowBlur = size * .3; c.lineWidth = size * .06; c.strokeStyle = '#fff'; c.strokeText(s, x, y); c.restore(); }
  function stars(c, x0, y0, w, h, n, seed = 1) { let s = seed * 9301; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { const x = x0 + R() * w, y = y0 + R() * h, r = R() * R() * 1.6 + .3; c.fillStyle = `rgba(${200 + R() * 55 | 0},${210 + R() * 45 | 0},255,${.35 + R() * .6})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }

  /* ---------- the booth: sky and what is far away, the header sign, the awning, the posts, the bulbs, the floor ---------- */
  const TOP = 50;   /* under the game's top bar */
  function sky(c, th, y1) { const W = G.W; let g = c.createLinearGradient(0, 0, 0, y1); th.sky.forEach((s, i) => g.addColorStop(i / (th.sky.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, y1);
    if (th.id === 'board') { stars(c, 0, 0, W, y1 * .45, 40, 3); lamp(c, W * .82, y1 * .7, '#ffcf8a', 60, .55);
      c.fillStyle = '#26193a'; const fx = W * .84, fy = y1 * .62, R = Math.min(W * .2, 90); c.strokeStyle = '#3b2a55'; c.lineWidth = 2; c.beginPath(); c.arc(fx, fy, R, 0, TAU); c.stroke();   /* a Ferris wheel far off */
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + Math.cos(a) * R, fy + Math.sin(a) * R); c.stroke(); lamp(c, fx + Math.cos(a) * R, fy + Math.sin(a) * R, '#ffd98a', 6, .9); }
      c.beginPath(); c.moveTo(fx - R * .5, y1); c.lineTo(fx, fy); c.lineTo(fx + R * .5, y1); c.stroke();
      c.fillStyle = '#1d1530'; for (let x = 0; x < W; x += 34) { const h = 14 + ((x * 37) % 23); c.fillRect(x, y1 - h, 30, h); }   /* boardwalk stalls in silhouette */
      for (let x = 10; x < W; x += 52) lamp(c, x, y1 - 26, '#ffcf8a', 7, .8); }
    else if (th.id === 'neon') { stars(c, 0, 0, W, y1 * .5, 30, 5); for (let x = -10, i = 0; x < W; x += 26 + (i * 13) % 20, i++) { const h = y1 * (.25 + ((i * 53) % 40) / 100), bw = 22 + (i * 7) % 14; c.fillStyle = '#0a0620'; c.fillRect(x, y1 - h, bw, h);
        for (let wy = y1 - h + 6; wy < y1 - 4; wy += 8) for (let wx = x + 3; wx < x + bw - 4; wx += 6) if (((wx * 7 + wy * 13 + i) % 5) === 0) { c.fillStyle = ['#ff3df0', '#3ef3ff', '#ffe14d', '#8c6bff'][(wx + wy) % 4]; c.globalAlpha = .55; c.fillRect(wx, wy, 2.5, 3.5); c.globalAlpha = 1; } }
      g = c.createLinearGradient(0, y1 - 40, 0, y1); g.addColorStop(0, 'rgba(255,61,240,0)'); g.addColorStop(1, 'rgba(255,61,240,.25)'); c.fillStyle = g; c.fillRect(0, y1 - 40, W, 40); }
    else if (th.id === 'west') { const sx = W * .3, sy = y1 * .78; lamp(c, sx, sy, '#ffd28a', 120, .9); ball(c, sx, sy, 22, '#ffb04a', { hi: '#fff6d8' });
      c.fillStyle = '#5a2c3c'; c.beginPath(); c.moveTo(0, y1); [[0, .72], [.12, .7], [.16, .6], [.3, .6], [.34, .74], [.55, .76], [.6, .58], [.78, .57], [.82, .7], [1, .72], [1, 1]].forEach(([u, v]) => c.lineTo(u * W, v * y1)); c.fill();   /* mesas */
      c.fillStyle = '#3c1e2c'; c.beginPath(); c.moveTo(0, y1); [[0, .86], [.2, .84], [.45, .9], [.7, .83], [1, .87], [1, 1]].forEach(([u, v]) => c.lineTo(u * W, v * y1)); c.fill();
      c.strokeStyle = '#2a1420'; c.lineWidth = 2; const wx = W * .86, wy = y1 * .7; c.beginPath(); c.moveTo(wx - 8, y1); c.lineTo(wx, wy); c.lineTo(wx + 8, y1); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a) * 14, wy + Math.sin(a) * 14); c.stroke(); }   /* a windmill */ }
    else { stars(c, 0, 0, W, y1, 140, 7); [['#b48cff', .25, .3, 140], ['#ff7ad9', .75, .2, 110], ['#3ef3ff', .55, .55, 120]].forEach(([col, u, v, r]) => lamp(c, u * W, v * y1, col, r, .22));   /* nebula */
      const px = W * .8, py = y1 * .42, pr = Math.min(40, W * .1); ball(c, px, py, pr, '#6a5acd', { hi: '#e6dcff' }); c.save(); c.translate(px, py); c.rotate(-.35); c.strokeStyle = 'rgba(200,180,255,.7)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, pr * 1.9, pr * .42, 0, Math.PI * 1.05, Math.PI * 1.95, true); c.stroke(); c.restore();
      ball(c, W * .14, y1 * .2, 9, '#ff9a6b'); }
  }
  /* the header sign across the top of the booth, with the game's name */
  function header(c, th, name, y, h) { const W = G.W, x = W * .1, w = W * .8;
    if (th.id === 'board') { let g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff6e0'); g.addColorStop(1, '#e8d4a8'); c.fillStyle = '#6a3a1a'; rr(c, x - 6, y - 6, w + 12, h + 12, 10); c.fill(); c.fillStyle = g; rr(c, x, y, w, h, 7); c.fill();
      c.strokeStyle = th.trim; c.lineWidth = 2; rr(c, x + 5, y + 5, w - 10, h - 10, 5); c.stroke(); txt(c, name.toUpperCase(), W / 2, y + h / 2 + 1, { s: Math.min(24, h * .5), w: 900, c: th.ink });
      for (let i = 0; i <= 14; i++) { const bx = x + w * i / 14; lamp(c, bx, y - 3, th.bulb, 7, .9); c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(bx, y - 3, 2.2, 0, TAU); c.fill(); } }
    else if (th.id === 'neon') { c.fillStyle = 'rgba(10,4,24,.8)'; rr(c, x, y, w, h, 12); c.fill(); tube(c, [[x, y + 12], [x, y + h - 12], [x + 12, y + h], [x + w - 12, y + h], [x + w, y + h - 12], [x + w, y + 12], [x + w - 12, y], [x + 12, y]], th.tube[1], 2.2, true); neonText(c, name, W / 2, y + h / 2 + 2, Math.min(26, h * .55), th.tube[0]); }
    else if (th.id === 'west') { c.fillStyle = '#4a2e18'; c.fillRect(x + 14, y - 14, 4, 14); c.fillRect(x + w - 18, y - 14, 4, 14); for (let i = 0; i < 3; i++) { const yy = y + i * h / 3; c.fillStyle = ['#9a6c40', '#8a5e36', '#946640'][i]; c.fillRect(x, yy, w, h / 3 - 1); grain(c, x, yy, w, h / 3, '#3a2210', 2); }
      c.fillStyle = '#2a1608'; [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]].forEach(([nx, ny]) => { c.beginPath(); c.arc(nx, ny, 2, 0, TAU); c.fill(); });
      c.save(); c.font = `900 ${Math.min(24, h * .5)}px Georgia, 'Times New Roman', serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,240,210,.2)'; c.fillText(name.toUpperCase(), W / 2 + 1, y + h / 2 + 2); c.fillStyle = '#2a1408'; c.fillText(name.toUpperCase(), W / 2, y + h / 2); c.restore(); }
    else { c.fillStyle = 'rgba(20,30,80,.55)'; rr(c, x, y, w, h, h / 2); c.fill(); let g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#7dffea'); g.addColorStop(.5, '#b48cff'); g.addColorStop(1, '#ff7ad9'); c.strokeStyle = g; c.lineWidth = 2; c.shadowColor = '#7dffea'; c.shadowBlur = 12; rr(c, x, y, w, h, h / 2); c.stroke(); c.shadowBlur = 0;
      c.save(); c.font = `800 ${Math.min(22, h * .48)}px Inter, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#7dffea'; c.shadowBlur = 14; c.fillStyle = '#e8fbff'; c.fillText(name.toUpperCase().split('').join(' '), W / 2, y + h / 2 + 1); c.restore(); }
  }
  /* the awning: scalloped stripes (canvas, plank or light-strip by world) */
  function awning(c, th, y, h, A) { const W = G.W, n = 9, sw = W / n;
    if (th.id === 'neon') { c.fillStyle = '#0a0418'; c.fillRect(0, y, W, h * .7); for (let i = 0; i < n; i++) { const x = i * sw; tube(c, [[x + 3, y + h * .2], [x + sw / 2, y + h * .9], [x + sw - 3, y + h * .2]], th.tube[i % 2 ? 0 : 2], 1.6); } A.bulbs.push(...Array.from({ length: n }, (_, i) => [i * sw + sw / 2, y + h * .9, th.tube[i % 3], 9])); return; }
    if (th.id === 'cosmic') { let g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#dfe6ff'); g.addColorStop(.5, '#8f9cd6'); g.addColorStop(1, '#2a3270'); c.fillStyle = g; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.lineTo(W, y + h * .5); c.quadraticCurveTo(W / 2, y + h * 1.3, 0, y + h * .5); c.fill();
      c.strokeStyle = '#7dffea'; c.lineWidth = 2; c.shadowColor = '#7dffea'; c.shadowBlur = 10; c.beginPath(); c.moveTo(0, y + h * .5); c.quadraticCurveTo(W / 2, y + h * 1.3, W, y + h * .5); c.stroke(); c.shadowBlur = 0;
      for (let i = 1; i < 12; i++) { const u = i / 12, xx = u * W, yy = y + h * .5 + Math.sin(u * Math.PI) * h * .4; A.bulbs.push([xx, yy, ['#7dffea', '#b48cff', '#ff7ad9'][i % 3], 8]); } return; }
    for (let i = 0; i < n; i++) { const x = i * sw, col = th.stripe[i % 2]; let g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(col, -.25)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.12)); c.fillStyle = g;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw + .5, y); c.lineTo(x + sw + .5, y + h * .72); c.quadraticCurveTo(x + sw / 2, y + h * 1.18, x, y + h * .72); c.fill();
      if (th.id === 'west') { c.globalAlpha = .25; grain(c, x, y, sw, h * .8, '#2a1408', 1); c.globalAlpha = 1; } }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, y, W, 4); c.fillStyle = th.trim; c.fillRect(0, y - 3, W, 4);
    if (th.id === 'board') for (let i = 0; i < n; i++) A.bulbs.push([i * sw + sw / 2, y + h * .95, th.bulb, 10]);
    else { c.strokeStyle = '#3a2410'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= n; i++) { const x = i * sw; c.moveTo(x, y + h * .72); c.lineTo(x, y + h * 1.05); } c.stroke(); }   /* fringe ties */
  }
  /* the side posts that frame the booth */
  function posts(c, th, y0, y1, A) { const W = G.W, pw = Math.max(12, W * .045);
    [[0, 1], [W - pw, -1]].forEach(([x, s]) => {
      if (th.id === 'neon') { c.fillStyle = '#0a0418'; c.fillRect(x, y0, pw, y1 - y0); tube(c, [[x + pw / 2, y0], [x + pw / 2, y1]], th.tube[s > 0 ? 0 : 1], 2); return; }
      if (th.id === 'cosmic') { let g = c.createLinearGradient(x, 0, x + pw, 0); g.addColorStop(0, '#5a68b0'); g.addColorStop(.4, '#f2f5ff'); g.addColorStop(1, '#3a4690'); c.fillStyle = g; c.fillRect(x, y0, pw, y1 - y0);
        for (let yy = y0 + 20; yy < y1; yy += 46) A.bulbs.push([x + pw / 2, yy, '#7dffea', 6]); return; }
      let g = c.createLinearGradient(x, 0, x + pw, 0); g.addColorStop(0, shade(th.post, -.35)); g.addColorStop(.45, shade(th.post, .15)); g.addColorStop(1, shade(th.post, -.45)); c.fillStyle = g; c.fillRect(x, y0, pw, y1 - y0);
      if (th.id === 'board') { c.strokeStyle = th.trim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 3, y0); c.lineTo(x + 3, y1); c.moveTo(x + pw - 3, y0); c.lineTo(x + pw - 3, y1); c.stroke(); for (let yy = y0 + 24; yy < y1 - 10; yy += 38) A.bulbs.push([x + pw / 2, yy, th.bulb, 7]); }
      else { grain(c, x, y0, pw, y1 - y0, '#2a1408', 1); c.fillStyle = '#2a1608'; for (let yy = y0 + 30; yy < y1; yy += 80) { c.beginPath(); c.arc(x + pw / 2, yy, 2, 0, TAU); c.fill(); } } }); }
  /* a floor or counter in perspective, from depth z0 to z1, at height y */
  function floor(c, th, C, z0, z1, y = 0, xw = 3) { const W = G.W, a = C.P(-xw, y, z1), b = C.P(xw, y, z1), d = C.P(xw, y, z0), e = C.P(-xw, y, z0);
    let g = c.createLinearGradient(0, a[1], 0, Math.min(G.H, d[1])); g.addColorStop(0, th.floor[1]); g.addColorStop(1, th.floor[0]); c.fillStyle = g; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.fill();
    c.save(); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.clip();
    if (th.id === 'board') { for (let x = -xw; x <= xw; x += .18) { const p = C.P(x, y, z1), q = C.P(x, y, z0); c.strokeStyle = 'rgba(30,14,4,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } for (let z = z0; z < z1; z += .9) { const p = C.P(-xw, y, z), q = C.P(xw, y, z); c.strokeStyle = 'rgba(30,14,4,.3)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    else if (th.id === 'neon') { for (let z = z0; z < z1; z += .4) { const p = C.P(-xw, y, z), q = C.P(xw, y, z); c.strokeStyle = 'rgba(255,61,240,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } for (let x = -xw; x <= xw; x += .4) { const p = C.P(x, y, z1), q = C.P(x, y, z0); c.strokeStyle = 'rgba(62,243,255,.3)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
      g = c.createLinearGradient(0, a[1], 0, a[1] + 60); g.addColorStop(0, 'rgba(255,61,240,.25)'); g.addColorStop(1, 'rgba(255,61,240,0)'); c.fillStyle = g; c.fillRect(0, a[1], W, 60); }
    else if (th.id === 'west') { for (let i = 0; i < 900; i++) { const x = rnd(-xw, xw), z = rnd(z0, z1), p = C.P(x, y, z); c.fillStyle = Math.random() < .5 ? 'rgba(60,30,10,.25)' : 'rgba(255,220,170,.18)'; c.fillRect(p[0], p[1], 1.5 * p[2] / 120 + .6, 1.2); }
      for (let k = 0; k < 6; k++) { c.strokeStyle = 'rgba(60,30,10,.18)'; c.lineWidth = 2; const x = rnd(-xw, xw); c.beginPath(); for (let z = z0; z < z1; z += .3) { const p = C.P(x + Math.sin(z * 2 + k) * .1, y, z); z === z0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); } c.stroke(); } }
    else { for (let z = z0; z < z1; z += .5) { const p = C.P(-xw, y, z), q = C.P(xw, y, z); c.strokeStyle = 'rgba(125,255,234,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } for (let x = -xw; x <= xw; x += .5) { const p = C.P(x, y, z1), q = C.P(x, y, z0); c.strokeStyle = 'rgba(180,140,255,.25)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
    c.restore(); }
  /* props at the sides of the booth: barrels and a lantern, prize shelves, neon palms, holo pylons */
  function barrel(c, x, y, r) { const h = r * 2.6; let g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, '#3e2612'); g.addColorStop(.4, '#9a6a3a'); g.addColorStop(1, '#2e1a0a'); c.fillStyle = g; c.beginPath(); c.moveTo(x - r * .86, y - h); c.quadraticCurveTo(x - r * 1.08, y - h / 2, x - r * .86, y); c.lineTo(x + r * .86, y); c.quadraticCurveTo(x + r * 1.08, y - h / 2, x + r * .86, y - h); c.closePath(); c.fill();
    c.strokeStyle = '#2a2a2e'; c.lineWidth = Math.max(1.5, r * .12); [.15, .5, .85].forEach(u => { const yy = y - h * u, ww = r * (u === .5 ? 1.06 : .95); c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x + ww, yy); c.stroke(); }); c.fillStyle = '#5a3a1c'; c.beginPath(); c.ellipse(x, y - h, r * .86, r * .25, 0, 0, TAU); c.fill(); }
  function prizes(c, th, x, y, w) { const cols = ['#e85d75', '#5bc0eb', '#9bc53d', '#fde74c', '#c77dff'];
    for (let r = 0; r < 4; r++) { const py = y + r * w * 1.25, s = w * .3, col = cols[(r + (x > G.W / 2 ? 2 : 0)) % cols.length], px = x + w / 2;
      c.fillStyle = '#6a3a1a'; c.fillRect(x - 2, py + s * 1.05, w + 4, 4); c.fillStyle = 'rgba(255,220,160,.25)'; c.fillRect(x - 2, py + s * 1.05, w + 4, 1);
      ball(c, px, py + s * .35, s * .8, col); ball(c, px, py - s * .55, s * .62, col); ball(c, px - s * .5, py - s * 1.05, s * .26, col); ball(c, px + s * .5, py - s * 1.05, s * .26, col);
      c.fillStyle = '#fff3e0'; c.beginPath(); c.ellipse(px, py - s * .4, s * .26, s * .18, 0, 0, TAU); c.fill(); c.fillStyle = '#1a1010'; c.beginPath(); c.arc(px - s * .22, py - s * .68, s * .07, 0, TAU); c.arc(px + s * .22, py - s * .68, s * .07, 0, TAU); c.arc(px, py - s * .46, s * .07, 0, TAU); c.fill(); } }   /* stuffed bears on the prize shelves */

  /* scene(world, o): the whole background. o.name: the header sign; o.top: where the booth opening starts; o.back(c, th, A): the game's own
     back wall, table and targets that never move; o.floor: [z0, z1, y] with o.cam; o.side: props on the sides ('auto'). Returns { bg, A } where
     A holds the lights and motes that CARN.ambient animates. */
  function scene(wi, o) { const th = TH(wi), W = G.W, H = G.H, A = { th, bulbs: [], lanterns: [], motes: [], beams: [], t0: Math.random() * 10 };
    const sh = o.slim ? 0 : 44, sy = TOP + 48, ay = o.slim ? TOP + 46 : sy + sh + 8, ah = o.slim ? 18 : 30, open = o.top || ay + ah;
    const bg = off(c => {
      sky(c, th, H * .62);
      if (o.floor && o.cam) floor(c, th, o.cam, o.floor[0], o.floor[1], o.floor[2] || 0, o.floor[3] || 3);
      else { let g = c.createLinearGradient(0, H * .62, 0, H); g.addColorStop(0, th.floor[1]); g.addColorStop(1, th.floor[0]); c.fillStyle = g; c.fillRect(0, H * .62, W, H * .38); }
      if (o.back) o.back(c, th, A);
      const pw = Math.max(12, W * .045);
      if (o.side !== false) {   /* the booth's sides, prizes and props */
        if (th.id === 'board') { c.fillStyle = 'rgba(40,14,20,.85)'; c.fillRect(pw, open, W * .1, H * .34); prizes(c, th, pw + 3, open + 34, W * .1 - 6); c.fillRect(W - pw - W * .1, open, W * .1, H * .34); prizes(c, th, W - pw - W * .1 + 3, open + 34, W * .1 - 6); }
        else if (th.id === 'west') { barrel(c, W * .1, H * .86, W * .07); barrel(c, W * .2, H * .9, W * .06); barrel(c, W * .9, H * .87, W * .075);
          c.fillStyle = '#c9a24a'; c.fillRect(W * .76, H * .84, W * .12, H * .05); c.fillStyle = 'rgba(120,80,20,.5)'; for (let i = 0; i < 30; i++) c.fillRect(W * .76 + rnd(0, W * .12), H * .84 + rnd(0, H * .05), 4, 1);   /* a hay bale */
          A.lanterns.push([pw + 18, open + 14], [W - pw - 18, open + 14]); }
        else if (th.id === 'neon') { [[pw + 16, '#ffe14d'], [W - pw - 16, '#7dff6a']].forEach(([x, col], k) => { const y = open + 46, R = 12, P5 = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? R * .45 : R; P5.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } tube(c, P5, col, 1.4, true); tube(c, [[x, y + 22], [x, y + 110]], k ? '#ff3df0' : '#3ef3ff', 1.4); }); }
        else { [pw + 16, W - pw - 16].forEach(x => { let g = c.createLinearGradient(0, open, 0, H * .9); g.addColorStop(0, 'rgba(125,255,234,.0)'); g.addColorStop(.5, 'rgba(125,255,234,.18)'); g.addColorStop(1, 'rgba(125,255,234,0)'); c.fillStyle = g; c.fillRect(x - 6, open, 12, H * .9 - open); A.beams.push([x, open, H * .9]); }); }
      }
      posts(c, th, sy - 10, H, A);
      if (!o.slim) header(c, th, o.name, sy, sh);
      awning(c, th, ay, ah, A);
      let g = c.createRadialGradient(W / 2, H * .5, H * .3, W / 2, H * .5, H * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, th.id === 'board' ? 'rgba(30,10,0,.4)' : 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);   /* vignette */
    });
    const nm = th.id === 'west' ? 26 : th.id === 'cosmic' ? 22 : th.id === 'neon' ? 10 : 8;
    for (let i = 0; i < nm; i++) A.motes.push({ x: rnd(0, W), y: rnd(open, H), v: rnd(4, 14), p: rnd(0, TAU), s: rnd(.6, 1.8) });
    return { bg, A, open }; }

  /* ---------- what moves every frame ---------- */
  function ambient(c, A, t) { if (!A) return; const th = A.th, W = G.W, H = G.H;
    A.bulbs.forEach((b, i) => { const ch = th.id === 'board' ? .65 + .35 * ((Math.floor(t * 4) + i) % 3 === 0 ? 1 : .5) : th.id === 'neon' ? .7 + .3 * Math.sin(t * 3 + i * .9) : .6 + .4 * Math.sin(t * 2 + i * .7); lamp(c, b[0], b[1], b[2], b[3] * 1.6, ch);
      c.fillStyle = '#fff'; c.globalAlpha = .9 * ch; c.beginPath(); c.arc(b[0], b[1], b[3] * .22, 0, TAU); c.fill(); c.globalAlpha = 1; });
    A.lanterns.forEach(([x, y], i) => { const f = .75 + .25 * Math.sin(t * 9 + i * 2) * Math.sin(t * 5.3 + i); c.strokeStyle = '#2a1a0c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y - 6); c.stroke();
      c.fillStyle = '#3a2614'; c.fillRect(x - 6, y - 6, 12, 3); c.fillRect(x - 6, y + 10, 12, 3); c.fillStyle = 'rgba(255,190,90,.35)'; c.fillRect(x - 5, y - 3, 10, 13); lamp(c, x, y + 4, '#ffb347', 30 * f, .7); c.fillStyle = '#fff2c0'; c.beginPath(); c.ellipse(x, y + 5, 2, 3.5 * f, 0, 0, TAU); c.fill(); });
    A.motes.forEach(m => { const x = (m.x + Math.sin(t * .4 + m.p) * 20 + t * m.v * (th.id === 'west' ? 1 : .3)) % W, y = m.y + Math.sin(t * .7 + m.p) * 8 + (th.id === 'cosmic' ? -((t * m.v) % H) : 0), yy = y < 0 ? y + H : y;
      if (th.id === 'cosmic') { c.fillStyle = `rgba(200,230,255,${.3 + .5 * Math.abs(Math.sin(t * 2 + m.p))})`; c.beginPath(); c.arc(x, yy, m.s, 0, TAU); c.fill(); }
      else if (th.id === 'west') { c.fillStyle = `rgba(255,220,160,${.12 + .15 * Math.abs(Math.sin(t + m.p))})`; c.beginPath(); c.arc(x, yy, m.s * 1.2, 0, TAU); c.fill(); }
      else if (th.id === 'neon') { lamp(c, x, yy, ['#ff3df0', '#3ef3ff'][m.p > 3 ? 1 : 0], 4, .25 + .2 * Math.sin(t * 3 + m.p)); }
      else { c.fillStyle = `rgba(255,230,180,${.15 + .1 * Math.sin(t + m.p)})`; c.beginPath(); c.arc(x, yy, m.s, 0, TAU); c.fill(); } });
    A.beams.forEach(([x, y0, y1], i) => { const k = (t * .35 + i * .5) % 1, y = y0 + (y1 - y0) * k; lamp(c, x, y, '#7dffea', 14, .6 * Math.sin(k * Math.PI)); });
    if (th.id === 'cosmic') { const k = (t * .13 + A.t0) % 3; if (k < .5) { const u = k / .5, x = W * (.1 + u * .7), y = H * (.08 + u * .12); c.strokeStyle = `rgba(220,240,255,${Math.sin(u * Math.PI) * .8})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40, y - 10); c.stroke(); } }   /* a shooting star */
  }

  /* ---------- effects: one pool for bursts, sparks, confetti, dust, rings, shreds ---------- */
  const P = [];
  function burst(x, y, o = {}) { const n = o.n || 16, cols = o.cols || ['#fff'], k = o.kind || 'spark';
    for (let i = 0; i < n; i++) { const a = o.dir != null ? o.dir + rnd(-(o.spread || .8), o.spread || .8) : rnd(0, TAU), v = rnd(o.v0 || 80, o.v1 || 280);
      P.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), t: 0, life: rnd(.45, o.life || .9), col: cols[i % cols.length], s: rnd(o.s0 || 1.5, o.s1 || 3.5), r: rnd(0, TAU), vr: rnd(-12, 12), g: o.g == null ? 420 : o.g }); } }
  function ring(x, y, col, r1 = 60, life = .45, w = 3) { P.push({ k: 'ring', x, y, t: 0, life, col, r1, w }); }
  function text(x, y, s, col, size = 22) { P.push({ k: 'txt', x, y, s, col, size, t: 0, life: .9, vy: -46 }); }
  function fxStep(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; }
      if (p.k === 'ring') continue; if (p.k === 'txt') { p.y += p.vy * dt; continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.k === 'dust' || p.k === 'smoke') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; } }
    if (P.length > 420) P.splice(0, P.length - 420); }
  function fxDraw(c) { P.forEach(p => { const u = p.t / p.life, a = 1 - u;
      if (p.k === 'ring') { c.strokeStyle = p.col; c.globalAlpha = a; c.lineWidth = p.w * (1 - u * .6); c.beginPath(); c.arc(p.x, p.y, 6 + p.r1 * Math.sqrt(u), 0, TAU); c.stroke(); }
      else if (p.k === 'txt') { c.globalAlpha = u < .7 ? 1 : (1 - u) / .3; txt(c, p.s, p.x, p.y, { s: p.size, w: 900, c: p.col, sh: 1 }); }
      else if (p.k === 'confetti' || p.k === 'shred') { c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; if (p.k === 'shred') { c.beginPath(); c.moveTo(-p.s, -p.s * .6); c.quadraticCurveTo(p.s * .4, -p.s, p.s * 1.2, p.s * .2); c.quadraticCurveTo(0, p.s * .9, -p.s, -p.s * .6); c.fill(); } else c.fillRect(-p.s, -p.s * .4, p.s * 2, p.s * .8); c.restore(); }
      else if (p.k === 'dust' || p.k === 'smoke') { c.globalAlpha = a * .45; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.s * (1 + u * 3), 0, TAU); c.fill(); }
      else if (p.k === 'glow') { lamp(c, p.x, p.y, p.col, p.s * 3, a); }
      else { c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = p.s * .6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); c.stroke(); } });
    c.globalAlpha = 1; }
  const fx = { burst, ring, text, step: fxStep, draw: fxDraw, clear: () => { P.length = 0; }, get n() { return P.length; } };

  /* the four themed hit celebrations every game can call */
  function cheer(wi, x, y, big) { const th = TH(wi), n = big ? 36 : 18;
    if (th.id === 'board') { burst(x, y, { n, kind: 'confetti', cols: ['#e85d75', '#ffd166', '#5bc0eb', '#9bc53d', '#fff'], up: 160, v0: 60, v1: 240, s0: 2, s1: 4.5, g: 300 }); ring(x, y, '#ffd166', big ? 90 : 50); }
    else if (th.id === 'neon') { burst(x, y, { n, kind: 'spark', cols: th.tube, v0: 120, v1: 360, g: 60, s0: 2, s1: 3.5 }); ring(x, y, th.tube[0], big ? 100 : 60, .5, 4); ring(x, y, th.tube[1], big ? 70 : 40, .4, 2); }
    else if (th.id === 'west') { burst(x, y, { n: n * .7, kind: 'dust', cols: ['#d9b98c', '#b48a5a'], v0: 30, v1: 120, g: -20, s0: 3, s1: 6, life: 1.1 }); burst(x, y, { n: 10, kind: 'spark', cols: ['#ffd28a', '#fff'], v0: 100, v1: 260, g: 500 }); }
    else { burst(x, y, { n, kind: 'glow', cols: th.tube, v0: 60, v1: 260, g: 0, s0: 2, s1: 4 }); ring(x, y, '#7dffea', big ? 120 : 70, .6, 3); ring(x, y, '#ff7ad9', big ? 80 : 46, .5, 2); }
  }

  return { T, TH, cam, scene, ambient, fx, cheer, glow, lamp, shadow, ball, grain, tube, neonText, shade, hexA, barrel, stars, TOP,
    names: () => T.map(t => t.n), shorts: () => T.map(t => t.short) };
})();

/* a hit plays a note: a major pentatonic in the middle-low register, climbing with each hit in a row (soft, round, in key) */
const CNOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
function carnNote(i, v = 1) { const f = 196 * Math.pow(2, CNOTE[cl(i | 0, 0, 9)] / 12); gsnd(() => { tone('triangle', f, null, .5, .16 * v); tone('sine', f / 2, null, .6, .12 * v); tone('sine', f * 1.5, null, .3, .04 * v, .02); }); }
/* ---------- motion aiming kept apart from the throw (founder, 18 Dec 2026). The sight the player sees is logged every frame;
   a flick throws at where the sight was just before the gesture began (pk.t0, less a little for the wind-up), never where the
   swing itself pushed it. The sight then shows that aim for a moment, and normal aiming resumes. ---------- */
function aimLog(st, a) { if (!a || !st) return; const t = performance.now();
  /* the moment a gesture starts (the gyroscope passes the flick threshold), freeze the sight on the last steady aim, so nothing
     the swing does can move it; the throw then uses exactly that */
  if (MO.pk && !(st.hold && st.hold.g === MO.pk)) { st.hold = { a: stableAim(st, MO.pk.t0), until: t + 700, g: MO.pk }; return; }
  if (aimHeld(st)) return; const L = st.aimH || (st.aimH = []); L.push([t, a[0], a[1]]); while (L.length > 2 && t - L[0][0] > 1500) L.shift(); }
/* the last steady aim before time t: walk back until the sight was barely moving for ~80 ms (the wind-up before a flick already
   tilts the phone, so "just before" is not enough; steady is what the player meant) */
function stableAim(st, t) { const L = (st && st.aimH) || []; if (!L.length) return null; let k = L.length - 1; while (k > 0 && L[k][0] > t) k--;
  /* the latest moment, within the 0.8 s before the gesture, where the sight had stayed within 7 px for the 150 ms before it */
  for (let i = k; i >= 0 && L[k][0] - L[i][0] < 800; i--) { let ok = L[i][0] - L[0][0] >= 150; for (let j = i; j >= 0 && L[i][0] - L[j][0] <= 150; j--) if (Math.hypot(L[j][1] - L[i][1], L[j][2] - L[i][2]) > 7) { ok = false; break; } if (ok) return [L[i][1], L[i][2]]; }
  let i = k; while (i > 0 && L[k][0] - L[i - 1][0] < 800) i--; return [L[i][1], L[i][2]]; }
function aimFor(st, pk) { const t = performance.now(); if (!st || t - (st.lastFire || 0) < 650) return null;   /* one gesture, one shot */
  let a = aimHeld(st); if (!a) a = stableAim(st, (pk && pk.t0) || t - 200); if (!a) return null; st.lastFire = t; st.hold = { a, until: t + 350, g: st.hold && st.hold.g }; return a; }
function aimHeld(st) { return st && st.hold && performance.now() < st.hold.until ? st.hold.a : null; }
/* worlds for a carnival game: stored per game (ms_carn_<id>); changing it restarts the game in the new world */
function carnWorlds(g, tags) { const key = 'carn_' + g.id;
  g.worlds = () => CARN.shorts(); g.worldNames = () => CARN.names(); g.world = () => cl(store.get(key, 0) | 0, 0, 3); g.worldKey = key; g.worldTags = () => tags; g.wshots = true; g.perWorldBest = true;
  g.setWorld = i => { store.set(key, cl(i | 0, 0, 3)); if (G.cur === g && g.start) { g.start(G); g.lay && g.lay(); } }; }
