/* ======================= Pinball 3D: the picture of the Nebula table (three.js) =======================
   Presentation only: pinball.js owns the table, the rules and the physics (2D on the table plane, heights from the ramps).
   three.js (MIT, docs/preview/lib/three.module.min.js, bundled with its bloom/environment add-ons) is loaded the first time
   Pinball opens, so the rest of the app stays light. Until it is ready, or if WebGL can't start, pinball.js draws the flat table.
   World units: 1 = 100 table units; x right, z toward the player, y up. The camera sits low and tilted like a real cabinet. */
const PIN3D = (() => {
  let THREE = null, state = 'idle', R = null, cv = null, scn = null, cam = null, comp = null, bloom = null, built = false, pal = '', size = '', E = {}, look = null;
  const S = .01, wx = x => (x - 250) * S, wz = y => (y - 500) * S;
  const ok = () => state === 'ready';
  function load() { if (state !== 'idle') return; state = 'loading';
    let url; try { url = new URL('lib/three.module.min.js', document.baseURI).href; } catch (e) { state = 'failed'; return; }
    import(url).then(m => { THREE = m; try { init(); state = 'ready'; } catch (e) { console.warn('pinball 3D', e); state = 'failed'; } }).catch(e => { console.warn('three.js', e); state = 'failed'; }); }
  function init() { cv = document.createElement('canvas'); cv.id = 'gx3d'; cv.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;display:none';
    R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
    if (!R.getContext()) throw new Error('no WebGL');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); state = 'failed'; hide(); });
    R.info.autoReset = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
    scn = new THREE.Scene(); scn.background = new THREE.Color('#05030c');
    cam = new THREE.PerspectiveCamera(36, .55, .1, 60);
    scn.environment = envMap();
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: R.capabilities.isWebGL2 ? 4 : 0 });
    comp = new THREE.EffectComposer(R, rt); comp.addPass(new THREE.RenderPass(scn, cam));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .85, .55, .78); comp.addPass(bloom); comp.addPass(new THREE.OutputPass()); }
  /* the reflections the chrome sees: a dark arcade with neon strips, not a white room */
  function envMap() { const es = new THREE.Scene(), box = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: '#07050d', side: THREE.BackSide })); es.add(box);
    [['#ff3df0', -6, 3, -6, 8, .4, 1.4], ['#3ef3ff', 6, 3.5, -5, 8, .4, 1.6], ['#ffd8a8', 0, 4.8, 2, 10, .3, 2.2], ['#7a6cff', -7, 2, 5, 6, .5, 1], ['#ffffff', 2, 4.9, -2, 3, 3, 1.4]].forEach(([c, x, y, z, w, d, k]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, .1, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k * 3) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
    const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(es, .03).texture; pm.dispose(); return t; }
  /* hidden when Pinball closes; free = also give back the big drawing buffers (iPhones cap what all canvases may use together) */
  function hide(free) { if (cv) cv.style.display = 'none'; if (free && R && ok()) { try { R.setSize(1, 1, false); comp.setSize(1, 1); size = ''; } catch (e) {} } }
  let watch = 0; function watcher() { if (!(G.cur && G.cur.id === 'pinball' && G.el && G.el.classList.contains('on'))) { hide(); clearInterval(watch); watch = 0; } }   /* if another game or screen takes over without Pinball closing, hide the 3D layer */

  /* ---------- small builders ---------- */
  const merge = gs => { const m = THREE.mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)); gs.forEach(g => g.dispose()); return m; };
  const mat = (o) => new THREE.MeshStandardMaterial(o);
  function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t; }
  const radial = (stops) => canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  /* a wall along a polyline: boxes for the runs, cylinders at the joints so corners are round */
  function wallGeo(pts, h, th, y0 = 0) { const gs = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = (b[0] - a[0]) * S, dz = (b[1] - a[1]) * S, L = Math.hypot(dx, dz); if (L < 1e-4) continue;
      const g = new THREE.BoxGeometry(L, h, th); g.rotateY(-Math.atan2(dz, dx)); g.translate((wx(a[0]) + wx(b[0])) / 2, y0 + h / 2, (wz(a[1]) + wz(b[1])) / 2); gs.push(g); }
    pts.forEach(p => { const g = new THREE.CylinderGeometry(th / 2, th / 2, h, 10); g.translate(wx(p[0]), y0 + h / 2, wz(p[1])); gs.push(g); }); return gs; }
  function tube(pts3, r, seg, closed) { const c = new THREE.CatmullRomCurve3(pts3, !!closed, 'centripetal'); return new THREE.TubeGeometry(c, seg || Math.max(8, pts3.length * 6), r, 8, !!closed); }
  const v3 = (x, y, h) => new THREE.Vector3(wx(x), h, wz(y));
  function offset(P, d) { return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * d, p[1] + dx / l * d]; }); }
  function sample(R0, n) { const o = []; for (let i = 0; i <= n; i++) { const s = R0.len * i / n; let acc = s, P = R0.path, pt = P[P.length - 1];
      for (let k = 1; k < P.length; k++) { const l = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); if (acc <= l) { const t = acc / l; pt = [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * t]; break; } acc -= l; }
      o.push([pt[0], pt[1], R0.h(s)]); } return o; }
  function shapeFrom(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(wx(p[0]), -wz(p[1])) : s.moveTo(wx(p[0]), -wz(p[1]))); return s; }   /* shape y = -z, so rotateX(-90°) lays it on the table */
  const lay = (g, y) => { g.rotateX(-Math.PI / 2); g.translate(0, y || 0, 0); return g; };

  /* ---------- the painted playfield: nebula under glass, printed lane art, the unlit inserts ---------- */
  function paint(T, neon) { const K = 2.048, th = T.theme; return canvasTex(1024, 2048, (c) => { c.scale(K, K); const X = T.X, Y = T.Y, F = neon ? th.fieldN : th.field, CL = neon ? th.cloudsN : th.clouds;
      const gr = c.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, F[0]); gr.addColorStop(.55, F[1]); gr.addColorStop(1, F[2]); c.fillStyle = gr; c.fillRect(0, 0, 500, 1000);
      [[.3, .3, .5], [.72, .58, .45], [.45, .82, .4], [.55, .2, .3]].forEach(([u, v, r], i) => { const ng = c.createRadialGradient(X(u), Y(v), 2, X(u), Y(v), 500 * r); ng.addColorStop(0, CL[i]); ng.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ng; c.fillRect(0, 0, 500, 1000); });
      ART[th.key](c, T, neon);
      /* the title between the slingshots */
      c.font = '900 ' + Math.min(30, 250 / T.title.length) + 'px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.17)'; c.fillText(T.title, X(.46), Y(.765));
      c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 16; T.ramps.forEach(R => { const mx = (R.mouth[0] + R.mouth[2]) / 2, my = R.mouth[3]; [[.38, .86], [.55, .86]].forEach(([a, b2]) => { c.beginPath(); c.moveTo(X(a), Y(b2)); c.lineTo(mx, my); c.stroke(); }); });
      T.labels.forEach(([s2, u, v, col, rot]) => { c.save(); c.translate(X(u), Y(v)); c.rotate(rot || 0); c.font = '800 ' + (s2.length > 10 ? 8 : 9) + 'px Inter, system-ui, sans-serif'; c.fillStyle = col; c.globalAlpha = .72; c.fillText(s2, 0, 0); c.restore(); });
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X(.9), Y(.3), X(.98) - X(.9), 700);   /* the shooter lane, darker */
      T.ins.forEach(q => { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.col; c.globalAlpha = .26; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; insertPath(c, q); c.fill(); c.globalAlpha = .5; c.stroke(); c.restore(); });
      c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; T.walls.forEach(w => { if (w.k === 'outer') return; c.beginPath(); w.pts.forEach((p, i) => i ? c.lineTo(p[0] + 3, p[1] + 4) : c.moveTo(p[0] + 3, p[1] + 4)); c.stroke(); }); }); }
  /* each table's own playfield painting, under the inserts */
  const stars = (c, n, a) => { for (let i = 0; i < n; i++) { const big = Math.random() < .06; c.fillStyle = 'rgba(255,255,255,' + (big ? .9 : rnd(.2, .6)) * (a || 1) + ')'; c.beginPath(); c.arc(Math.random() * 500, Math.random() * 1000, big ? 1.3 : .55, 0, TAU); c.fill(); } };
  const ART = {
    nebula(c, T, neon) { stars(c, 520); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = rnd(40, 460), y = rnd(80, 900), r = rnd(30, 90), g2 = c.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, neon ? 'rgba(255,90,220,.12)' : 'rgba(120,170,255,.12)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
      const px = T.X(.46), py = T.Y(.67), pr = 34, pg = c.createRadialGradient(px - 12, py - 12, 2, px, py, pr); pg.addColorStop(0, neon ? '#ff9ad8' : '#9fd0ff'); pg.addColorStop(1, neon ? '#4a0a4a' : '#123068'); c.globalAlpha = .55; c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,225,160,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .42, -.25, 0, TAU); c.stroke(); },
    rock(c, T, neon) { c.strokeStyle = 'rgba(255,200,150,.06)'; c.lineWidth = 1; for (let y = 560; y < 1000; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(500, y); c.stroke(); for (let x = (y / 18 % 2) * 40; x < 500; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18); c.stroke(); } }   /* stage boards */
      c.save(); c.globalCompositeOperation = 'lighter'; [[60, 0, neon ? 'rgba(255,60,200,.16)' : 'rgba(255,220,120,.14)'], [440, 0, neon ? 'rgba(90,120,255,.16)' : 'rgba(255,120,60,.14)'], [250, 0, 'rgba(255,255,255,.08)']].forEach(([x, y, col], i) => { const tx = [330, 160, 250][i]; c.fillStyle = col; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.lineTo(tx + 90, 760); c.lineTo(tx - 90, 760); c.closePath(); c.fill(); }); c.restore();   /* spotlight beams painted on the stage */
      [[.31, .70], [.61, .70]].forEach(([u, v]) => { const cx = T.X(u), cy = T.Y(v); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(cx, cy, 26, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; for (let a = 0; a < 26; a += 4) for (let b2 = 0; b2 < TAU; b2 += .5) { c.fillRect(cx + Math.cos(b2 + a) * a, cy + Math.sin(b2 + a) * a, 1.2, 1.2); } c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 26, 0, TAU); c.stroke(); });   /* speaker grilles */
      const bx = T.X(.46), by = T.Y(.665); c.save(); c.translate(bx, by); c.shadowColor = neon ? '#ff2e9a' : '#ffd23e'; c.shadowBlur = 18; c.fillStyle = neon ? 'rgba(255,80,190,.55)' : 'rgba(255,210,62,.55)'; c.beginPath(); [[-6, -40], [14, -40], [2, -6], [18, -6], [-10, 42], [-2, 6], [-18, 6]].forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.restore();   /* the lightning bolt */
      c.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 40; i++) { const x = 30 + i * 11 + rnd(-3, 3), h = rnd(10, 22); c.beginPath(); c.arc(x, 948 - h, 5, 0, TAU); c.fill(); c.fillRect(x - 5, 948 - h, 10, h); } stars(c, 120, .5); },
    ocean(c, T, neon) { const sg = c.createLinearGradient(0, 760, 0, 1000); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, neon ? 'rgba(120,60,160,.5)' : 'rgba(210,180,120,.35)'); c.fillStyle = sg; c.fillRect(0, 760, 500, 240);   /* sand */
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = neon ? 'rgba(255,120,240,.07)' : 'rgba(160,240,255,.07)'; c.lineWidth = 1.5; for (let i = 0; i < 70; i++) { let x = rnd(0, 500), y = rnd(0, 1000); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-30, 30); y += rnd(-30, 30); c.quadraticCurveTo(x + rnd(-15, 15), y + rnd(-15, 15), x, y); } c.stroke(); } c.restore();   /* caustic net */
      const coral = (x, y, n, col, ang, len) => { if (n <= 0) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; c.strokeStyle = col; c.lineWidth = n * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); coral(x2, y2, n - 1, col, ang - .45 + rnd(-.2, .2), len * .75); coral(x2, y2, n - 1, col, ang + .45 + rnd(-.2, .2), len * .75); };
      c.lineCap = 'round'; [[40, 980, '#ff7a8a'], [120, 990, '#ffb06a'], [380, 990, '#ff7ad9'], [460, 980, '#7affd0']].forEach(([x, y, col]) => { c.globalAlpha = .28; coral(x, y, 5, col, -Math.PI / 2 + rnd(-.3, .3), 34); }); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(60,200,120,.18)'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const x = rnd(30, 470); c.beginPath(); c.moveTo(x, 1000); for (let y = 1000; y > 820; y -= 10) c.lineTo(x + Math.sin(y / 18 + i) * 6, y); c.stroke(); }   /* seaweed */
      c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 14; i++) { const x = rnd(40, 460), y = rnd(120, 700), s2 = rnd(5, 10); c.beginPath(); c.ellipse(x, y, s2 * 1.6, s2 * .6, 0, 0, TAU); c.moveTo(x - s2 * 1.4, y); c.lineTo(x - s2 * 2.4, y - s2 * .7); c.lineTo(x - s2 * 2.4, y + s2 * .7); c.fill(); }   /* fish shadows */
      const ax = T.X(.46), ay = T.Y(.665); c.strokeStyle = neon ? 'rgba(255,170,240,.45)' : 'rgba(200,245,255,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(ax, ay, 26, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(ax + Math.cos(a) * 26, ay + Math.sin(a) * 26); c.lineTo(ax + Math.cos(a) * (i % 2 ? 36 : 44), ay + Math.sin(a) * (i % 2 ? 36 : 44)); c.stroke(); }   /* compass rose */ },
    dragon(c, T, neon) { c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 90; i++) { c.beginPath(); c.ellipse(rnd(0, 500), rnd(0, 1000), rnd(8, 30), rnd(6, 20), rnd(0, 3), 0, TAU); c.fill(); }   /* rock */
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = rnd(0, 500), y = rnd(80, 1000), a = rnd(0, TAU); c.strokeStyle = neon ? 'rgba(255,60,140,.35)' : 'rgba(255,110,20,.38)'; c.lineWidth = rnd(1, 3); c.shadowColor = c.strokeStyle; c.shadowBlur = 6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += rnd(-.8, .8); x += Math.cos(a) * 14; y += Math.sin(a) * 14; c.lineTo(x, y); } c.stroke(); } c.restore();   /* lava cracks */
      c.strokeStyle = 'rgba(255,160,60,.08)'; c.lineWidth = 1; for (let y = 420; y < 760; y += 14) for (let x = (y / 14 % 2) * 12; x < 500; x += 24) { c.beginPath(); c.arc(x, y, 12, 0, Math.PI); c.stroke(); }   /* scales */
      const ex = T.X(.46), ey = T.Y(.665); c.save(); c.shadowColor = '#ff8a1a'; c.shadowBlur = 20; const eg = c.createRadialGradient(ex, ey, 2, ex, ey, 36); eg.addColorStop(0, neon ? 'rgba(255,120,200,.7)' : 'rgba(255,210,60,.75)'); eg.addColorStop(1, 'rgba(160,30,0,.3)'); c.fillStyle = eg; c.beginPath(); c.ellipse(ex, ey, 42, 22, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.8)'; c.beginPath(); c.ellipse(ex, ey, 5, 19, 0, 0, TAU); c.fill(); c.restore(); },   /* the dragon's eye */
    city(c, T, neon) { c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = 20; x < 500; x += 70) c.fillRect(x, 0, 18, 1000); for (let y = 60; y < 1000; y += 110) c.fillRect(0, y, 500, 18);   /* streets */
      c.strokeStyle = 'rgba(255,225,77,.12)'; c.setLineDash([8, 10]); c.lineWidth = 1.5; for (let x = 29; x < 500; x += 70) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1000); c.stroke(); } for (let y = 69; y < 1000; y += 110) { c.beginPath(); c.moveTo(0, y); c.lineTo(500, y); c.stroke(); } c.setLineDash([]);
      for (let bx = 38; bx < 500; bx += 70) for (let by = 78; by < 1000; by += 110) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(bx, by, 52, 92); for (let k = 0; k < 18; k++) { c.fillStyle = Math.random() < .5 ? (neon ? 'rgba(255,120,240,.25)' : 'rgba(255,220,140,.22)') : 'rgba(120,200,255,.12)'; c.fillRect(bx + 4 + (k % 4) * 12, by + 6 + Math.floor(k / 4) * 16, 6, 8); } }   /* blocks with lit windows */
      c.save(); c.globalCompositeOperation = 'lighter'; ['HOTEL', 'BAR', '24/7', 'NOODLES', 'CINEMA', 'KARAOKE'].forEach((w, i) => { c.font = '800 13px Inter, system-ui, sans-serif'; c.fillStyle = ['#ff2fd0', '#2ff3ff', '#ffe14d', '#7d5dff', '#ffe14d', '#ff2fd0'][i]; c.shadowColor = c.fillStyle; c.shadowBlur = 10; c.globalAlpha = .4; c.fillText(w, [60, 420, 70, 410, 250, 120][i], [130, 140, 560, 600, 900, 880][i]); }); c.restore();
      const sx = T.X(.46), sy = T.Y(.69); c.fillStyle = neon ? 'rgba(255,47,208,.45)' : 'rgba(47,243,255,.4)'; [[-46, 22], [-34, 40], [-22, 30], [-12, 54], [0, 34], [12, 46], [24, 26], [36, 38]].forEach(([x, h]) => c.fillRect(sx + x, sy - h, 11, h)); }   /* skyline */
  };
  function insertPath(c, q) { const r = q.r; c.beginPath(); if (q.sh === 'arrow') { c.moveTo(0, -r); c.lineTo(r * .8, r * .6); c.lineTo(0, r * .25); c.lineTo(-r * .8, r * .6); } else if (q.sh === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } } else c.arc(0, 0, r, 0, TAU); c.closePath(); }
  function insertGeo(sh) { const s = new THREE.Shape(), r = 1; if (sh === 'arrow') { s.moveTo(0, r); s.lineTo(r * .8, -r * .6); s.lineTo(0, -r * .25); s.lineTo(-r * .8, -r * .6); } else if (sh === 'star') { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } } else s.absarc(0, 0, r, 0, TAU, false); s.closePath();
    return lay(new THREE.ShapeGeometry(s, 16)); }

  /* ---------- bumpers: Nebula pops, Rock drums, Ocean jellyfish, Dragon lava rocks, City neon rings ---------- */
  const BUMP = {
    pop(g, r, C, M) { const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.32, r * 1.4, .03, 24), M.rubB); base.position.y = .015; g.add(base);
      const bm = mat({ color: C.bump, emissive: C.bump, emissiveIntensity: .35, roughness: .2, transparent: true, opacity: .9 }), body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, .17, 24), bm); body.position.y = .115; g.add(body);
      const cm = mat({ color: '#ffffff', emissive: C.glow, emissiveIntensity: .1, roughness: .25 }), cap = new THREE.Mesh(new THREE.CylinderGeometry(r * .98, r * 1.02, .05, 24), cm); cap.position.y = .225; g.add(cap);
      const star = new THREE.Mesh(insertGeo('star'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .6); star.position.y = .252; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.08, .012, 6, 28), M.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .1; g.add(ring); return { bm, cm, ring, star, glow: C.glow }; },
    drum(g, r, C, M) { const bm = mat({ color: C.bump, emissive: C.bump, emissiveIntensity: .3, roughness: .25, metalness: .55 }), shell = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, .2, 28), bm); shell.position.y = .11; g.add(shell);
      const hw = []; [.015, .21].forEach(y => { const h = new THREE.TorusGeometry(r * 1.07, .014, 6, 30); h.rotateX(Math.PI / 2); h.translate(0, y, 0); hw.push(h); });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, lug = new THREE.BoxGeometry(.018, .12, .018); lug.translate(Math.cos(a) * r * 1.07, .11, Math.sin(a) * r * 1.07); hw.push(lug); } g.add(new THREE.Mesh(merge(hw), M.chrome));   /* hoops and lugs: one mesh */
      const cm = mat({ color: '#f4eedc', emissive: C.glow, emissiveIntensity: .08, roughness: .6 }), head = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.0, r * 1.0, .012, 28), cm); head.position.y = .215; g.add(head);
      const star = new THREE.Mesh(insertGeo('star'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .45); star.position.y = .224; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.12, .012, 6, 28), M.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .1; g.add(ring); return { bm, cm, ring, star, glow: C.glow }; },
    jelly(g, r, C, M) { const base = new THREE.Mesh(new THREE.CylinderGeometry(r * .9, r * 1.1, .04, 20), M.rubB); base.position.y = .02; g.add(base);
      const bm = new THREE.MeshStandardMaterial({ color: C.bump, emissive: C.bump, emissiveIntensity: .5, roughness: .1, transparent: true, opacity: .55, depthWrite: false }), dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 24, 12, 0, TAU, 0, Math.PI / 2), bm); dome.scale.y = .9; dome.position.y = .1; g.add(dome);
      const cm = mat({ color: '#ffffff', emissive: C.glow, emissiveIntensity: .4, roughness: .3 }), core = new THREE.Mesh(new THREE.SphereGeometry(r * .38, 16, 10), cm); core.position.y = .16; g.add(core);
      const tg = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, pts = []; for (let k = 0; k <= 4; k++) pts.push(new THREE.Vector3(Math.cos(a) * r * (.75 + k * .05), .1 - k * .02, Math.sin(a) * r * (.75 + k * .05) + Math.sin(k + i) * .01)); tg.push(tube(pts, .006, 8)); }
      const tent = new THREE.Mesh(merge(tg), bm); g.add(tent);
      const star = new THREE.Mesh(insertGeo('circle'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .2); star.position.y = .2; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.1, .01, 6, 28), M.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .06; g.add(ring); return { bm, cm, ring, star, glow: C.glow, pulse: dome }; },
    lava(g, r, C, M) { const crack = canvasTex(128, 128, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { let x = rnd(0, w), y = rnd(0, w), a = rnd(0, TAU); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { a += rnd(-1, 1); x += Math.cos(a) * 12; y += Math.sin(a) * 12; c.lineTo(x, y); } c.stroke(); } });
      const bm = mat({ color: '#2a140c', roughness: .85, emissive: C.bump, emissiveMap: crack, emissiveIntensity: .6 }), rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 1.12, 0), bm); rock.scale.y = .62; rock.position.y = .1; g.add(rock);
      const cm = new THREE.MeshBasicMaterial({ color: C.glow, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }), flame = new THREE.Mesh(new THREE.ConeGeometry(r * .55, .2, 12, 1, true), cm); flame.position.y = .27; g.add(flame);
      const star = new THREE.Mesh(insertGeo('circle'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .3); star.position.y = .19; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, .012, 6, 28), M.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .06; g.add(ring); return { bm, cm, ring, star, glow: C.glow, flame }; },
    neon(g, r, C, M) { const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, .2, 24), mat({ color: '#0c0c18', roughness: .3, metalness: .6 })); body.position.y = .1; g.add(body);
      const bm = mat({ color: C.bump, emissive: C.bump, emissiveIntensity: 1.2, roughness: .3 }); [.06, .15].forEach(y => { const t2 = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, .014, 8, 32), bm); t2.rotation.x = Math.PI / 2; t2.position.y = y; g.add(t2); });
      const cm = mat({ color: '#101020', emissive: C.glow, emissiveIntensity: .3, roughness: .1, metalness: .3 }), cap = new THREE.Mesh(new THREE.CylinderGeometry(r * .95, r, .04, 24), cm); cap.position.y = .22; g.add(cap);
      const star = new THREE.Mesh(insertGeo('star'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .55); star.position.y = .245; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.12, .01, 6, 28), M.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .2; g.add(ring); return { bm, cm, ring, star, glow: C.glow, neonK: 1 }; } };
  /* ---------- the centre toys: planet, vinyl record, clam and pearl, dragon egg, rotating billboard ---------- */
  const TOY = {
    planet(G0, r, C, M) { const ptex = canvasTex(256, 128, (c, w, h) => { const gr2 = c.createLinearGradient(0, 0, 0, h); [['#ffd9a0', 0], ['#e0884a', .2], ['#f7c27a', .35], ['#b3542e', .5], ['#f2b56b', .65], ['#c96d3a', .8], ['#ffe0b0', 1]].forEach(([col, o]) => gr2.addColorStop(o, col)); c.fillStyle = gr2; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(80,30,10,.15)'; c.fillRect(rnd(0, w), rnd(0, h), rnd(10, 60), rnd(1, 3)); } c.fillStyle = 'rgba(160,40,20,.5)'; c.beginPath(); c.ellipse(170, 74, 14, 8, 0, 0, TAU); c.fill(); });
      const g = new THREE.Group(); g.position.y = .32; G0.add(g); const m = mat({ map: ptex, roughness: .55, emissive: '#ff9a40', emissiveIntensity: .05 }), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m); g.add(ball);
      const rtex = canvasTex(256, 4, (c, w) => { const gr3 = c.createLinearGradient(0, 0, w, 0); gr3.addColorStop(0, 'rgba(255,220,170,0)'); gr3.addColorStop(.2, 'rgba(255,230,190,.8)'); gr3.addColorStop(.45, 'rgba(200,160,120,.3)'); gr3.addColorStop(.6, 'rgba(255,240,210,.9)'); gr3.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = gr3; c.fillRect(0, 0, w, 4); });
      const rg = new THREE.RingGeometry(r * 1.3, r * 2.05, 48, 1), ru = rg.attributes.uv, rp2 = rg.attributes.position; for (let i = 0; i < rp2.count; i++) { const d = Math.hypot(rp2.getX(i), rp2.getY(i)); ru.setXY(i, (d - r * 1.3) / (r * .75), .5); }
      const ringM = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: rtex, transparent: true, side: THREE.DoubleSide, roughness: .5, depthWrite: false, emissive: '#ffcf90', emissiveIntensity: .25 })); ringM.rotation.x = -Math.PI / 2 + .35; g.add(ringM);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .32, 10), M.chrome); post.position.y = -.16; g.add(post); return { toySpin: ball, toyRing: ringM, toyM: m, toyK: .05 }; },
    record(G0, r, C, M) { const lab = canvasTex(256, 256, (c, w) => { c.fillStyle = '#0a0a0a'; c.fillRect(0, 0, w, w); for (let rr2 = 128; rr2 > 40; rr2 -= 2.2) { c.strokeStyle = 'rgba(255,255,255,' + (rr2 % 6 < 2 ? .1 : .04) + ')'; c.beginPath(); c.arc(128, 128, rr2, 0, TAU); c.stroke(); }
        const lg = c.createRadialGradient(128, 128, 4, 128, 128, 42); lg.addColorStop(0, '#ffd23e'); lg.addColorStop(1, '#d4202a'); c.fillStyle = lg; c.beginPath(); c.arc(128, 128, 40, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '900 13px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('MINDSPIN', 128, 120); c.font = '700 9px Inter, sans-serif'; c.fillText('ROCK ARENA', 128, 142); c.fillStyle = '#000'; c.beginPath(); c.arc(128, 128, 4, 0, TAU); c.fill(); });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.42, r * 1.48, .1, 36), mat({ color: '#1a1a1a', metalness: .6, roughness: .3 })); base.position.y = .05; G0.add(base);
      const m = mat({ color: '#ffffff', map: lab, roughness: .25, metalness: .2, emissive: '#ff6a3a', emissiveIntensity: 0 }), disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.36, r * 1.36, .02, 48), [mat({ color: '#111', roughness: .3 }), m, m]); disc.position.y = .115; G0.add(disc);
      const arm = new THREE.Group(); arm.position.set(r * 1.5, .16, -r * 1.2); const bar = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, r * 1.7, 8), M.chrome); bar.rotation.z = Math.PI / 2; bar.rotation.y = .7; bar.position.set(-r * .6, 0, r * .5); arm.add(bar); const pv = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .1, 12), M.chrome); arm.add(pv); G0.add(arm);
      return { toySpin: disc, toyM: m, toyK: 0, spinK: 3 }; },
    clam(G0, r, C, M) { const sh = mat({ color: '#f0d8c8', roughness: .4, metalness: .1, emissive: '#ff9ad0', emissiveIntensity: .05 }), g = new THREE.Group(); g.position.y = .06; G0.add(g);
      const ridge = canvasTex(256, 64, (c, w, h) => { const gr4 = c.createLinearGradient(0, 0, 0, h); gr4.addColorStop(0, '#fff2ea'); gr4.addColorStop(1, '#e8a8b8'); c.fillStyle = gr4; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,80,100,.45)'; c.lineWidth = 3; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }); sh.map = ridge;
      const low = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 28, 10, 0, TAU, Math.PI / 2, Math.PI / 2), sh); low.scale.y = .32; g.add(low); const hinge = new THREE.Group(); hinge.position.set(0, .02, -r * 1.25); g.add(hinge);
      const top = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 28, 10, 0, TAU, Math.PI / 2, Math.PI / 2), sh); top.scale.y = .32; top.position.set(0, 0, r * 1.25); hinge.add(top); hinge.rotation.x = 1.9;   /* the upper shell, hinged open at the back */
      const m = mat({ color: '#ffffff', metalness: .3, roughness: .05, emissive: '#ffc8ec', emissiveIntensity: .7 }), pearl = new THREE.Mesh(new THREE.SphereGeometry(r * .62, 28, 18), m); pearl.position.y = .1; g.add(pearl);
      return { toySpin: g, toyM: m, toyK: .7, spinK: .4 }; },
    egg(G0, r, C, M) { const crack = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { let x = rnd(0, w), y = rnd(0, h), a = rnd(0, TAU); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += rnd(-1, 1); x += Math.cos(a) * 14; y += Math.sin(a) * 10; c.lineTo(x, y); } c.stroke(); } });
      const nest = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, r * .3, 8, 20), mat({ color: '#3a2014', roughness: .95 })); nest.rotation.x = Math.PI / 2; nest.position.y = .06; G0.add(nest);
      const m = mat({ color: '#3a1810', roughness: .5, metalness: .2, emissive: C.bump, emissiveMap: crack, emissiveIntensity: .8 }), egg = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m); egg.scale.set(1, 1.35, 1); egg.position.y = .3; G0.add(egg); return { toySpin: egg, toyM: m, toyK: .8, spinK: .6 }; },
    billboard(G0, r, C, M) { const words = ['MINDSPIN', 'NEON CITY', 'OPEN 24/7', 'TAXI'], cols = ['#ff2fd0', '#2ff3ff', '#ffe14d', '#7d5dff'];
      const faces = words.map((w2, i) => { const tx = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#05050d'; c.fillRect(0, 0, w, h); c.strokeStyle = cols[i]; c.lineWidth = 6; c.shadowColor = cols[i]; c.shadowBlur = 16; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = cols[i]; c.font = '900 ' + Math.min(40, 330 / w2.length) + 'px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w2, w / 2, h / 2); }); return mat({ color: '#222', map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 1.5, roughness: .4 }); });
      const top = mat({ color: '#111', metalness: .6, roughness: .3 }), box = new THREE.Mesh(new THREE.BoxGeometry(r * 2.3, r * 1.5, r * 2.3), [faces[0], faces[1], faces[0], top, faces[2], faces[3]]); box.position.y = .45; G0.add(box);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, .4, 10), M.chrome); pole.position.y = .2; G0.add(pole); return { toySpin: box, toyM: faces[0], toyMs: faces, toyK: 1.5, spinK: .8 }; } };
  /* ---------- build the whole table once ---------- */
  function build(T, neon) { scn.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { ['map', 'emissiveMap'].forEach(k => x[k] && x[k].dispose()); x.dispose(); }); }); scn.clear(); const th = T.theme; E = { neon, key: T.def.id + neon, th }; const C = { pink: neon ? th.slingN : th.sling, glow: neon ? th.glowN : th.glow, bump: neon ? th.bumpCN : th.bumpC };
    const chrome = mat({ color: '#ffffff', metalness: 1, roughness: .12 }), steel = mat({ color: '#b9c2cf', metalness: .9, roughness: .28 }), cab = mat({ color: '#140a22', metalness: .2, roughness: .45 }), rubW = mat({ color: '#f4f4f4', roughness: .75 }), rubB = mat({ color: '#1b1b20', roughness: .8 });
    E.mats = [chrome, steel, cab, rubW, rubB];
    scn.add(new THREE.HemisphereLight('#a8b4ff', '#1a0c28', .55)); const key = new THREE.DirectionalLight('#fff1e0', 1.6); key.position.set(-1.5, 8, 5); scn.add(key); const rim = new THREE.DirectionalLight(neon ? '#ff6ad8' : '#7fb4ff', .7); rim.position.set(3, 3, -8); scn.add(rim); E.key = key; E.rim = rim; E.hemi = scn.children[0];
    E.pl = ['#ffb0e8', '#b48cff', '#3ef3ff', '#ffffff'].map(col => { const p = new THREE.PointLight(col, 0, 3.2, 2); scn.add(p); return p; });   /* flash lamps: bumper cluster, Black Hole, ramps, jackpot */
    /* floor of the cabinet and the playfield */
    const under = new THREE.Mesh(new THREE.PlaneGeometry(14, 22), mat({ color: '#07040c', roughness: .9 })); under.rotation.x = -Math.PI / 2; under.position.y = -.02; scn.add(under);
    const pfG = lay(new THREE.ShapeGeometry(shapeFrom(T.outer), 48)), pos = pfG.attributes.position, uv = pfG.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) / S + 250) / 500, 1 - (pos.getZ(i) / S + 500) / 1000);
    const art = paint(T, neon); E.pfm = mat({ map: art, emissiveMap: art, emissive: '#ffffff', emissiveIntensity: .55, roughness: .32, metalness: 0, transparent: true, opacity: .9 }); E.pf = new THREE.Mesh(pfG, E.pfm); E.pf.renderOrder = 1; scn.add(E.pf);
    /* cabinet walls, steel guides, the lane posts */
    const ow = new THREE.Mesh(merge(wallGeo(T.outer, .42, .16)), cab); scn.add(ow);
    scn.add(new THREE.Mesh(tube(T.outer.map(p => v3(p[0], p[1], .43)), .025, 160), chrome));
    const inner = [], posts = [], clear = []; T.walls.forEach(w => { if (w.k === 'outer' || w.k === 'sling') return; if (w.k === 'post') posts.push(w); else if (w.k === 'roof') inner.push(...wallGeo(w.pts, .05, .03, .16)); else if (w.k === 'clear') clear.push(...wallGeo(w.pts, .16, .02)); else inner.push(...wallGeo(w.pts, w.k === 'guide' ? .13 : .2, .035)); });
    scn.add(new THREE.Mesh(merge(inner), steel)); scn.add(new THREE.Mesh(merge(clear), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: .28, roughness: .05, metalness: 0, depthWrite: false })));
    const pg = []; posts.forEach(w => { const [a, b] = w.pts; [a, b].forEach(p => { const g = new THREE.CylinderGeometry(.03, .03, .22, 10); g.translate(wx(p[0]), .11, wz(p[1])); pg.push(g); }); pg.push(...wallGeo(w.pts, .05, .05, .05)); });
    scn.add(new THREE.Mesh(merge(pg), chrome));
    /* slingshots: a clear coloured plastic on three posts, white rubber on the kicking face */
    E.slings = T.slings.map(s => { const g = new THREE.Group(); const sh = shapeFrom([s.a, s.c, s.b]), pm = mat({ color: C.pink, emissive: C.pink, emissiveIntensity: .25, roughness: .25, transparent: true, opacity: .82 });
      const top = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: false })), pm); top.position.y = .2; g.add(top);
      const body = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(sh, { depth: .13, bevelEnabled: false })), mat({ color: '#1a1022', roughness: .6 })); g.add(body);
      g.add(new THREE.Mesh(merge([s.a, s.b, s.c].map(p => { const cy = new THREE.CylinderGeometry(.028, .028, .22, 10); cy.translate(wx(p[0]), .11, wz(p[1])); return cy; })), chrome));   /* posts: one mesh */
      const band = new THREE.Mesh(tube([v3(s.a[0], s.a[1], .08), v3(s.b[0], s.b[1], .08)], .03, 6), rubW); g.add(band); g.add(new THREE.Mesh(merge([[s.a, s.c], [s.c, s.b]].map(([p, q]) => tube([v3(p[0], p[1], .08), v3(q[0], q[1], .08)], .025, 4))), rubB));
      scn.add(g); return { pm, band }; });
    /* flippers: white bats with coloured rubber, turning on their pivots */
    E.fl = T.fl.map(f => { const L = f.len * S, r0 = .085, r1 = .045, s = new THREE.Shape(); s.absarc(0, 0, r0, Math.PI / 2, Math.PI * 1.5, false); s.lineTo(L, -r1); s.absarc(L, 0, r1, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, r0);
      const g = new THREE.Group(); g.position.set(wx(f.x), .02, wz(f.y)); const body = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, curveSegments: 10 })), mat({ color: '#f5f6f8', roughness: .3 })); g.add(body);
      const rp = s.getPoints(16).map(p => new THREE.Vector3(p.x, .065, -p.y)), rub = new THREE.Mesh(tube(rp, .022, 64, true), mat({ color: C.pink, roughness: .6, emissive: C.pink, emissiveIntensity: .15 })); rub.scale.set(1.04, 1, 1.12); g.add(rub);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .16, 10), chrome); cap.position.y = .07; g.add(cap); scn.add(g); return g; });
    /* pop bumpers, in the table's own style */
    E.bump = T.bump.map(q => { const r = q.r * S, g = new THREE.Group(); g.position.set(wx(q.x), 0, wz(q.y)); scn.add(g); return BUMP[th.bump](g, r, C, { chrome, rubB, rubW }); });
    /* the centre toy: it spins when you hit it */
    E.toy = new THREE.Group(); E.toy.position.set(wx(T.planet.x), 0, wz(T.planet.y)); scn.add(E.toy); Object.assign(E, TOY[th.toy](E.toy, T.planet.r * S, C, { chrome, rubB }, neon));
    /* the Black Hole: a dark well with a spinning vortex */
    const sh = T.scoop; E.hole = new THREE.Mesh(new THREE.CircleGeometry(sh.r * S * 1.25, 32), new THREE.MeshBasicMaterial({ color: '#000' })); E.hole.rotation.x = -Math.PI / 2; E.hole.position.set(wx(sh.x), .004, wz(sh.y)); scn.add(E.hole);
    const vtex = canvasTex(256, 256, (c) => { c.translate(128, 128); for (let a = 0; a < 5; a++) { c.rotate(TAU / 5); for (let i = 0; i < 120; i++) { const t = i / 120, r = 16 + t * 110, th = t * 4.2; c.fillStyle = `rgba(${210 - t * 90},${160 - t * 100},255,${(1 - t) * .45})`; c.beginPath(); c.arc(Math.cos(th) * r, Math.sin(th) * r, 4.5 * (1 - t) + 1, 0, TAU); c.fill(); } }
      const g5 = c.createRadialGradient(0, 0, 0, 0, 0, 40); g5.addColorStop(0, 'rgba(0,0,0,1)'); g5.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g5; c.fillRect(-40, -40, 80, 80); });
    E.vortex = new THREE.Mesh(new THREE.CircleGeometry(sh.r * S * 3.4, 40), new THREE.MeshBasicMaterial({ map: vtex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#ffffff' })); E.vortex.rotation.x = -Math.PI / 2; E.vortex.position.set(wx(sh.x), .006, wz(sh.y)); scn.add(E.vortex);
    const rim2 = new THREE.Mesh(new THREE.TorusGeometry(sh.r * S * 1.28, .014, 8, 36), chrome); rim2.rotation.x = Math.PI / 2; rim2.position.set(wx(sh.x), .01, wz(sh.y)); scn.add(rim2);
    /* drop targets, the Comet, the Moon target and captive ball, the spinner, the kickback */
    E.drops = [...T.drops5, ...T.drops3].map(q => { const vert = q.bank === 3, Lq = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) * S * .92, m = mat({ color: '#ff8c2a', emissive: '#ff7a10', emissiveIntensity: .15, roughness: .35 }), mesh = new THREE.Mesh(new THREE.BoxGeometry(vert ? .045 : Lq, .17, vert ? Lq : .045), m);
      mesh.position.set(wx((q.a[0] + q.b[0]) / 2), .085, wz((q.a[1] + q.b[1]) / 2)); scn.add(mesh); return { q, mesh, m }; });
    const cm2 = T.comet; E.comet = new THREE.Mesh(new THREE.CapsuleGeometry(.045, cm2.w * 500 * S - .09, 6, 12), mat({ color: '#c9fbff', emissive: '#3ef3ff', emissiveIntensity: 1.4, roughness: .2 })); E.comet.rotation.z = Math.PI / 2; E.comet.position.y = .08; scn.add(E.comet);
    E.trail = new THREE.Mesh(new THREE.PlaneGeometry(.6, .09), new THREE.MeshBasicMaterial({ map: canvasTex(128, 16, (c, w, h) => { const g4 = c.createLinearGradient(0, 0, w, 0); g4.addColorStop(0, 'rgba(62,243,255,0)'); g4.addColorStop(1, 'rgba(160,250,255,1)'); c.fillStyle = g4; c.fillRect(0, 0, w, h); }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    E.trail.rotation.x = -Math.PI / 2; E.trail.position.y = .05; scn.add(E.trail);
    const track = new THREE.Mesh(tube([v3(T.X(cm2.u0 - .04), T.Y(cm2.v) - 12, .02), v3(T.X(cm2.u1 + .04), T.Y(cm2.v) - 12, .02)], .008, 4), chrome); scn.add(track);
    const mt = T.moonT; E.moonM = mat({ color: '#e8f0ff', emissive: '#bcd4ff', emissiveIntensity: .2, roughness: .3 }); const moon = new THREE.Mesh(new THREE.BoxGeometry((mt.b[0] - mt.a[0]) * S, .16, .04), E.moonM); moon.position.set(wx((mt.a[0] + mt.b[0]) / 2), .08, wz(mt.a[1]) - .02); scn.add(moon);
    const bg = new THREE.SphereGeometry(T.br * S, 32, 20), bm2 = mat({ color: '#ffffff', metalness: 1, roughness: .05, envMapIntensity: 1.25 }), mirM = mat({ color: '#8090a8', metalness: 1, roughness: .2 });
    E.cap = new THREE.Mesh(bg, bm2); scn.add(E.cap); E.capMir = new THREE.Mesh(bg, mirM); scn.add(E.capMir);
    const sp = T.spin; E.spin = new THREE.Mesh(new THREE.BoxGeometry((sp.x1 - sp.x0) * S * .82, .13, .012), mat({ color: '#e6ebf2', metalness: .85, roughness: .2, emissive: '#7dffb0', emissiveIntensity: 0 })); E.spin.position.set(wx((sp.x0 + sp.x1) / 2), .16, wz(sp.y)); scn.add(E.spin);
    scn.add(new THREE.Mesh(merge([...wallGeo([[sp.x0 + 3, sp.y], [sp.x1 - 3, sp.y]], .015, .015, .225), ...[sp.x0 + 3, sp.x1 - 3].map(x => { const g = new THREE.CylinderGeometry(.012, .012, .23, 8); g.translate(wx(x), .115, wz(sp.y)); return g; })]), chrome));
    E.kickM = mat({ color: '#ff5d73', emissive: '#ff2a48', emissiveIntensity: .2, roughness: .3 }); E.kick = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .08, 14), E.kickM); E.kick.position.set(wx(T.kick.x), .04, wz(T.kick.y)); scn.add(E.kick);
    /* the two ramps: a chrome wireform and a clear plastic ramp, each with a light strip that runs when you make the shot */
    E.ramps = T.ramps.map(Rp => { const pts = sample(Rp, 90), g = new THREE.Group(), out = {}; const at = (off, dh) => { const o = offset(pts.map(p => [p[0], p[1]]), off); return o.map((p, i) => v3(p[0], p[1], pts[i][2] * S + dh)); };
      if (Rp.kind === 'wire') { const ws = [tube(at(8, .012), .011, 260), tube(at(-8, .012), .011, 260), tube(at(16, .1), .011, 260), tube(at(-16, .1), .011, 260)]; g.add(new THREE.Mesh(merge(ws), chrome)); }
      else { const W2 = 17, L2 = at(W2, 0), Rr = at(-W2, 0), Lt = at(W2, .12), Rt = at(-W2, .12), P = [], ix = []; const add = (a, b, c2, d) => { const n = P.length / 3; [a, b, c2, d].forEach(v => P.push(v.x, v.y, v.z)); ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };
        for (let i = 1; i < L2.length; i++) { add(L2[i - 1], Rr[i - 1], L2[i], Rr[i]); add(Lt[i - 1], L2[i - 1], Lt[i], L2[i]); add(Rr[i - 1], Rt[i - 1], Rr[i], Rt[i]); }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setIndex(ix); gg.computeVertexNormals();
        out.plM = new THREE.MeshStandardMaterial({ color: th.plasticTint, transparent: true, opacity: .32, roughness: .08, metalness: 0, side: THREE.DoubleSide, depthWrite: false, emissive: th.plastic, emissiveIntensity: .15 }); const pm3 = new THREE.Mesh(gg, out.plM); pm3.renderOrder = 3; g.add(pm3);
        g.add(new THREE.Mesh(merge([tube(Lt, .008, 260), tube(Rt, .008, 260)]), chrome)); }
      const sup = []; for (let i = 8; i < pts.length - 8; i += 16) if (pts[i][2] > 20) { const p = pts[i]; [Rp.kind === "wire" ? 1 : -1].forEach(k => { const o = offset(pts.map(q => [q[0], q[1]]), k * 18)[i], h = p[2] * S; const cy = new THREE.CylinderGeometry(.011, .011, h, 6); cy.translate(wx(o[0]), h / 2, wz(o[1])); sup.push(cy); }); }
      if (sup.length) g.add(new THREE.Mesh(merge(sup), steel));
      const led = tube(at(Rp.kind === 'wire' ? 16 : 19, Rp.kind === 'wire' ? .12 : .13), .013, 200), n = led.attributes.position.count, col = new Float32Array(n * 3); led.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.led = new THREE.Mesh(led, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true })); g.add(out.led); out.n = n; out.c = new THREE.Color(Rp.col);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(.24, .01, .12), steel); flap.position.copy(v3(pts[1][0], pts[1][1], .015)); flap.rotation.y = -Math.atan2(pts[3][1] - pts[0][1], pts[3][0] - pts[0][0]) + Math.PI / 2; flap.rotation.x = -.25; g.add(flap);
      scn.add(g); return out; });
    /* the apron over the drain, and the plunger in the shooter lane */
    const apron = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(shapeFrom([[T.X(.02), T.Y(.958)], [T.X(.33), T.Y(.958)], [T.X(.39), T.Y(.975)], [T.X(.53), T.Y(.975)], [T.X(.59), T.Y(.958)], [T.X(.90), T.Y(.958)], [T.X(.90), T.Y(1.02)], [T.X(.02), T.Y(1.02)]]), { depth: .06, bevelEnabled: false })), mat({ color: neon ? th.apronN : th.apron, roughness: .4, metalness: .3, emissive: neon ? th.titleN : th.title, emissiveIntensity: .06 })); scn.add(apron); scn.add(new THREE.Mesh(tube([[.02, .958], [.33, .958], [.39, .975], [.53, .975], [.59, .958], [.90, .958]].map(([u, v]) => v3(T.X(u), T.Y(v), .065)), .014, 80), chrome));
    const at2 = canvasTex(512, 64, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.font = '900 34px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + Math.min(34, 900 / (T.title.length * 2)) + 'px Inter, system-ui, sans-serif'; c.fillStyle = neon ? th.titleN : th.title; c.fillText(T.title.split('').join(' '), w / 2, h / 2 + 2); });
    const al = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .28), new THREE.MeshBasicMaterial({ map: at2, transparent: true, depthWrite: false })); al.rotation.x = -Math.PI / 2; al.position.set(wx(T.X(.46)), .065, wz(T.Y(.99))); scn.add(al);
    const [lx, ly] = T.launch; E.plunger = new THREE.Group(); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .5, 10), chrome); rod.rotation.x = Math.PI / 2; rod.position.z = .25; E.plunger.add(rod);
    const tipM = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .05, 14), rubB); tipM.rotation.x = Math.PI / 2; E.plunger.add(tipM); const knob = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 10), mat({ color: '#e8453c', roughness: .3 })); knob.position.z = .52; E.plunger.add(knob);
    E.plunger.position.set(wx(lx), T.br * S, wz(ly + T.br + 2)); scn.add(E.plunger);
    /* lights everywhere: the inserts (lamps under the plastic), their glow on the playfield, and GI bulbs round the cabinet */
    E.ins = {}; ['circle', 'arrow', 'star'].forEach(sh2 => { const idx = T.ins.map((q, i) => q.sh === sh2 ? i : -1).filter(i => i >= 0); if (!idx.length) return; const im = new THREE.InstancedMesh(insertGeo(sh2), new THREE.MeshBasicMaterial({ color: '#ffffff' }), idx.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
      idx.forEach((i, k) => { const q = T.ins[i]; q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -q.rot); m4.compose(new THREE.Vector3(wx(q.x), .008, wz(q.y)), q4, new THREE.Vector3(q.r * S, 1, q.r * S)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(0)); });
      im.renderOrder = 2; scn.add(im); E.ins[sh2] = { im, idx }; });
    const halo = radial([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]); E.halo = new THREE.InstancedMesh(lay(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), T.ins.length);
    { const m4 = new THREE.Matrix4(); T.ins.forEach((q, i) => { m4.compose(new THREE.Vector3(wx(q.x), .012, wz(q.y)), new THREE.Quaternion(), new THREE.Vector3(q.r * S * 6, 1, q.r * S * 6)); E.halo.setMatrixAt(i, m4); E.halo.setColorAt(i, new THREE.Color(0)); }); E.halo.renderOrder = 3; scn.add(E.halo); }
    const bulbs = []; for (let i = 0; i < T.outer.length; i += 2) { const p = T.outer[i], q = T.outer[Math.min(T.outer.length - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; bulbs.push([p[0] + dy / l * -14, p[1] - dx / l * -14]); }
    const left = bulbs.filter(p => p[1] > 230 && p[0] < 100), right = bulbs.filter(p => p[1] > 230 && p[0] > 400); const gb = [...bulbs.filter(p => p[1] <= 230), ...left.filter((_, i) => i % 1 === 0), ...right];
    E.gi = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), gb.length); { const m4 = new THREE.Matrix4(); gb.forEach((p, i) => { m4.makeTranslation(wx(p[0]), .1, wz(p[1])); E.gi.setMatrixAt(i, m4); E.gi.setColorAt(i, new THREE.Color(0)); }); } E.giN = gb.length; E.giP = gb; scn.add(E.gi);
    /* the ball(s): mirror chrome, each with a soft shadow and its reflection in the glossy playfield */
    E.ballG = bg; E.ballM = bm2; E.mirM = mirM; E.balls = []; E.shadowT = radial([[0, 'rgba(0,0,0,.75)'], [.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); E.shadowM = new THREE.MeshBasicMaterial({ map: E.shadowT, transparent: true, depthWrite: false });
    E.capSh = new THREE.Mesh(lay(new THREE.PlaneGeometry(1, 1)), E.shadowM); E.capSh.renderOrder = 2; scn.add(E.capSh);
    /* sparks */
    const NP = 700, pp = new THREE.BufferGeometry(); pp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pp.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pp.setDrawRange(0, 0);
    E.sparks = new THREE.Points(pp, new THREE.PointsMaterial({ size: .07, map: radial([[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true })); E.sparks.frustumCulled = false; E.NP = NP; scn.add(E.sparks);
    /* effects: shockwave rings, lightning, flasher domes, laser beams, ball trails, a chasing LED strip round the cabinet */
    E.waves = []; const rgW = lay(new THREE.RingGeometry(.82, 1, 48)); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(rgW, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.y = .015; m.visible = false; m.renderOrder = 4; scn.add(m); E.waves.push(m); }
    E.arcs = []; for (let i = 0; i < 8; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3)); const L1 = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); L1.frustumCulled = false; L1.visible = false; scn.add(L1); E.arcs.push(L1); }
    const dcol = neon ? th.domesN : th.domes, halo2 = radial([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
    E.domes = [[.02, .27], [.98, .27], [.02, .66], [.98, .66]].map(([u, v], i) => { const g = new THREE.Group(); g.position.set(wx(T.X(u)), .44, wz(T.Y(v))); const m = mat({ color: dcol[i], emissive: dcol[i], emissiveIntensity: .2, roughness: .15, transparent: true, opacity: .85 });
      const d = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 10, 0, TAU, 0, Math.PI / 2), m); g.add(d); const base = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .03, 20), chrome); g.add(base);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo2, color: dcol[i], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(.85); sp.position.y = .08; g.add(sp); scn.add(g); return { m, sp, c: new THREE.Color(dcol[i]) }; });
    const beamT = canvasTex(8, 128, (c, w, h) => { const g6 = c.createLinearGradient(0, 0, 0, h); g6.addColorStop(0, 'rgba(255,255,255,0)'); g6.addColorStop(.6, 'rgba(255,255,255,.6)'); g6.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g6; c.fillRect(0, 0, w, h); });
    E.lasers = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.012, .03, 1, 6, 1, true), new THREE.MeshBasicMaterial({ map: beamT, color: ['#ff3df0', '#3ef3ff', '#7dffb0', '#ffe14d'][i], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; m.frustumCulled = false; scn.add(m);
      const spot = new THREE.Mesh(lay(new THREE.PlaneGeometry(.5, .5)), new THREE.MeshBasicMaterial({ map: halo2, color: m.material.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); spot.visible = false; spot.renderOrder = 4; scn.add(spot); return { m, spot }; });
    const TN = 40, tg2 = new THREE.BufferGeometry(); tg2.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TN * 3), 3)); tg2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TN * 3), 3));
    E.trails = new THREE.Points(tg2, new THREE.PointsMaterial({ size: .22, map: halo, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); E.trails.frustumCulled = false; scn.add(E.trails); E.TN = TN;
    const edge = T.outer.map(p => p).filter(p => p[1] < 990), eo = offset(edge, 9).map(p => v3(p[0], p[1], .03)), eg = tube(eo, .012, 240), en = eg.attributes.position.count; eg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(en * 3), 3));
    E.edge = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ vertexColors: true })); E.edgeN = en; scn.add(E.edge);
    /* the table's signature atmosphere */
    const AN = 140, ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(AN * 3), 3)); ag.setAttribute('color', new THREE.BufferAttribute(new Float32Array(AN * 3), 3));
    E.amb = { pts: new THREE.Points(ag, new THREE.PointsMaterial({ size: th.ambient === 'bubbles' ? .09 : .06, map: th.ambient === 'bubbles' ? radial([[0, 'rgba(255,255,255,0)'], [.55, 'rgba(255,255,255,.15)'], [.8, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]) : halo, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), n: AN, p: [] };
    E.amb.pts.frustumCulled = false; scn.add(E.amb.pts); for (let i = 0; i < AN; i++) E.amb.p.push({ x: rnd(10, 490), y: rnd(0, 1000), z: rnd(0, 120), s: rnd(.4, 1), ph: rnd(0, TAU) });
    if (th.ambient === 'flash') { E.spots = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.ConeGeometry(.9, 1, 24, 1, true), new THREE.MeshBasicMaterial({ map: beamT, color: [th.domes[0], th.domes[1], th.domes[2]][i], transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; scn.add(m);
      const pool = new THREE.Mesh(lay(new THREE.CircleGeometry(.9, 32)), new THREE.MeshBasicMaterial({ map: halo2, color: m.material.color, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); pool.renderOrder = 4; scn.add(pool); return { m, pool }; }); }
    if (th.ambient === 'bubbles') { const ct = canvasTex(256, 256, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 90; i++) { let x = rnd(0, w), y = rnd(0, w); c.lineWidth = rnd(1, 3); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rnd(-30, 30); y += rnd(-30, 30); c.quadraticCurveTo(x + rnd(-14, 14), y + rnd(-14, 14), x, y); } c.stroke(); } }); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(1.5, 3);
      E.caus = new THREE.Mesh(E.pf.geometry, new THREE.MeshBasicMaterial({ map: ct, color: neon ? '#ff8ae8' : '#7ff0ff', transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false })); E.caus.position.y = .012; E.caus.renderOrder = 3; scn.add(E.caus); }
    if (th.ambient === 'embers') { E.lava = new THREE.Mesh(E.pf.geometry, new THREE.MeshBasicMaterial({ map: art, color: neon ? '#ff3a8a' : '#ff5a10', transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false })); E.lava.position.y = .003; E.lava.renderOrder = 2; scn.add(E.lava); }
    if (th.ambient === 'traffic') { E.cars = T.ramps.map(R0 => sample(R0, 120)); }
    built = true; }
  /* the kit a table with its own 3D scene (Rock Arena) builds with: the scene, camera, bloom and the builders above */
  function kit() { if (!C1) C1 = new THREE.Color(); if (!tmpV) tmpV = tv(); return { THREE, scn, cam, R, bloom, E, S, mat, tube, canvasTex, radial, wallGeo, merge, wx, wz, v3, lay, insertGeo, offset, shapeFrom, C1 }; }
  function buildRock(T, neon, key, M3) { scn.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { ['map', 'emissiveMap'].forEach(k => x[k] && x[k].dispose()); x.dispose(); }); }); scn.clear();
    E = { neon, key: key || 'rock' + neon + T.br }; (M3 || PINROCK3D).build(kit(), T, neon); built = true; }
  function ballMesh(i) { while (E.balls.length <= i) { const m = new THREE.Mesh(E.ballG, E.ballM), mir = new THREE.Mesh(E.ballG, E.mirM), sh = new THREE.Mesh(lay(new THREE.PlaneGeometry(1, 1)), E.shadowM); sh.renderOrder = 2; scn.add(m); scn.add(mir); scn.add(sh); E.balls.push({ m, mir, sh }); } return E.balls[i]; }

  /* ---------- the camera: low and tilted like a real cabinet, fitted to the box, leaning a little toward the ball ---------- */
  function fit(T, aspect) { cam.aspect = aspect; cam.fov = 36; const el = (aspect < .46 ? 74 : aspect < .62 ? 66 : 60) * Math.PI / 180, dir = new THREE.Vector3(0, Math.sin(el), Math.cos(el)), tgt = new THREE.Vector3(0, 0, .5);
    const pts = [[0, 0], [500, 0], [0, 1000], [500, 1000], [250, 40], [10, 240], [490, 240], [0, 1030], [500, 1030]].map(p => new THREE.Vector3(wx(p[0]), 0, wz(p[1]))), q = new THREE.Vector3();
    const bb = d => { cam.position.copy(tgt).addScaledVector(dir, d); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; pts.forEach(p => { q.copy(p).project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); return { x0, x1, y0, y1 }; };
    let lo = 3, hi = 40; for (let k = 0; k < 28; k++) { const d = (lo + hi) / 2; for (let n = 0; n < 4; n++) { const b = bb(d); tgt.z -= (b.y0 + b.y1) / 2 * d * .35; } const b = bb(d); if (b.x0 > -1.03 && b.x1 < 1.03 && b.y0 > -.985 && b.y1 < .985) hi = d; else lo = d; }
    for (let n = 0; n < 6; n++) { const b = bb(hi); tgt.z -= (b.y0 + .975) * hi * .35; }   /* sit the table on the bottom edge: any spare room goes to the backglass above it */
    const b = bb(hi); look = { tgt: tgt.clone(), dir, d: hi, top: b.y1 }; }
  const tv = () => new THREE.Vector3();
  let tmpV = null, lastBox = null;
  const top = () => look && lastBox ? lastBox.y + (1 - look.top) / 2 * lastBox.h : null;
  function project(x, y, z) { if (!cam || !lastBox) return null; tmpV.set(wx(x), (z || 0) * S, wz(y)).project(cam); return [lastBox.x + (tmpV.x + 1) / 2 * lastBox.w, lastBox.y + (1 - tmpV.y) / 2 * lastBox.h]; }

  /* ---------- quality that follows the phone: if frames run slow for a couple of seconds, render fewer pixels (never fewer
     lights or toys); if they run fast for a while, step back up. Recent iPhones stay at full sharpness. ---------- */
  const Q = { max: 2, k: 1, slow: 0, fast: 0 };
  function adapt(ft) { if (ft > 200) return; if (ft > 21) { Q.slow += ft; Q.fast = 0; } else if (ft < 15) { Q.fast += ft; Q.slow = Math.max(0, Q.slow - ft); }
    if (Q.slow > 2000 && Q.k > .55) { Q.k = Math.max(.55, Q.k - .15); Q.slow = 0; } if (Q.fast > 6000 && Q.k < 1) { Q.k = Math.min(1, Q.k + .15); Q.fast = 0; } }
  /* ---------- every frame: move what moves, light what's lit, render ---------- */
  const col = (THREEc, hex, k) => THREEc.set(hex).multiplyScalar(k);
  let C1 = null;
  function frame(T, st, box, o) { if (!ok()) return false;
    try { const neon = !!o.mu, k3 = o.rock ? 'rock' + neon + T.br : o.pro ? 'pro' + T.td.id + neon + T.br : T.def.id + neon; if (!built || E.key !== k3) { if (o.rock) buildRock(T, neon); else if (o.pro) buildRock(T, neon, k3, PINPRO3D); else build(T, neon); size = ''; } if (!tmpV) { tmpV = tv(); C1 = new THREE.Color(); }
      if (!cv.parentNode && G.el) G.el.insertBefore(cv, G.cv); cv.style.display = 'block'; if (!watch) watch = setInterval(watcher, 300);
      const now = performance.now(), ft = E.lastT ? now - E.lastT : 16; E.lastT = now; adapt(ft); const dpr = Math.min(Q.max, G.dpr || 1) * Q.k, key = [box.x, box.y, box.w, box.h, dpr].map(Math.round).join(',');
      if (key !== size) { size = key; cv.style.left = 'calc(50% - ' + (G.W / 2) + 'px + ' + box.x + 'px)'; cv.style.top = box.y + 'px'; cv.style.width = box.w + 'px'; cv.style.height = box.h + 'px'; R.setPixelRatio(dpr); R.setSize(box.w, box.h, false); comp.setPixelRatio(dpr); comp.setSize(box.w, box.h); bloom.resolution.set(box.w * dpr / 2, box.h * dpr / 2); fit(T, box.w / box.h); }
      lastBox = box; const fx = st.fx, t = st.t, gi = fx.gi;
      /* camera: lean toward the lowest live ball, a small shake on big hits */
      const lb = st.balls.filter(b => !b.hold).sort((a, b) => b.y - a.y)[0], fy = lb ? cl((lb.y - 620) / 600, -.4, .35) : 0, fxx = lb ? cl((lb.x - 250) / 900, -.12, .12) : 0;
      E.camY = lerp(E.camY || 0, fy, .05); E.camX = lerp(E.camX || 0, fxx, .05); const sk = fx.shake * .045;
      const tg = look.tgt.clone(); tg.z += E.camY * .55; tg.x += E.camX; cam.position.copy(tg).addScaledVector(look.dir, look.d * (1 - Math.max(0, E.camY) * .05)); cam.position.x += (Math.random() - .5) * sk; cam.position.y += (Math.random() - .5) * sk; cam.lookAt(tg); cam.updateMatrixWorld();
      if (o.rock || o.pro) { (o.pro ? PINPRO3D : PINROCK3D).update(kit(), T, st, o); R.info.reset(); comp.render(); return true; }   /* Rock Arena and the Collection tables draw their own scenes on the shared renderer */   /* Rock Arena draws its own table on the shared renderer */
      /* general illumination: dims on a drain or tilt, breathes with the beat in Musical and Jam */
      E.hemi.intensity = .55 * gi; E.key.intensity = 1.6 * (.55 + .45 * gi); E.pfm.emissiveIntensity = .5 * gi + fx.all * .25; E.rim.intensity = .7 * gi;
      for (let i = 0; i < E.giN; i++) { const p = E.giP[i], wave = neon ? .5 + .5 * Math.sin(t * 3 - p[1] / 120) : 1; E.gi.setColorAt(i, C1.set(neon ? (i % 3 ? E.th.domesN[0] : E.th.domesN[1]) : E.th.gi).multiplyScalar((.6 + 1.6 * wave) * gi + fx.all * 2)); } E.gi.instanceColor.needsUpdate = true;
      /* flash lamps */
      const cl0 = T.bump.reduce((a, q) => Math.max(a, q.fl), 0), cx = T.bump.reduce((a, q) => a + q.x, 0) / 5, cy = T.bump.reduce((a, q) => a + q.y, 0) / 5;
      E.pl[0].position.set(wx(cx), .7, wz(cy)); E.pl[0].intensity = cl0 * 5 + fx.cluster * 2; E.pl[1].position.set(wx(T.scoop.x), .5, wz(T.scoop.y)); E.pl[1].intensity = T.scoop.fl * 8 + (st.lockLit ? 1.5 + Math.sin(t * 8) : 0);
      const rr = T.ramps[0].fl > T.ramps[1].fl ? T.ramps[0] : T.ramps[1]; E.pl[2].color.set(rr.col); E.pl[2].position.set(wx((rr.mouth[0] + rr.mouth[2]) / 2), .6, wz(rr.mouth[1])); E.pl[2].intensity = rr.fl * 10 + T.comet.fl * 6;
      E.pl[3].position.set(0, 2.4, .2); E.pl[3].distance = 9; E.pl[3].intensity = fx.all * 9 + (fx.strobe > 0 && Math.sin(t * 22) > .3 ? 5 : 0);
      bloom.strength = .8 + fx.all * .5 + (fx.strobe > 0 ? .25 : 0);
      /* inserts */
      Object.values(E.ins).forEach(({ im, idx }) => { idx.forEach((i, k) => im.setColorAt(k, C1.set(T.ins[i].col).multiplyScalar(.05 + st.L[i] * 2.7))); im.instanceColor.needsUpdate = true; });
      T.ins.forEach((q, i) => E.halo.setColorAt(i, C1.set(q.col).multiplyScalar(st.L[i] * .32))); E.halo.instanceColor.needsUpdate = true;
      /* moving parts */
      T.fl.forEach((f, i) => { const A = f.s > 0 ? f.a : Math.PI - f.a; E.fl[i].rotation.y = -A; });
      T.slings.forEach((s, i) => { const e = E.slings[i]; e.pm.emissiveIntensity = .25 + s.fl * 3; e.band.position.set(...(() => { const dx = s.b[1] - s.a[1], dy = -(s.b[0] - s.a[0]), l = Math.hypot(dx, dy); const k = s.fl * .03 * (i ? -1 : 1); return [dx / l * k, 0, dy / l * k]; })()); });
      const bc = neon ? E.th.bumpCN : E.th.bumpC; T.bump.forEach((q, i) => { const e = E.bump[i], base = e.neonK ? 1.1 + .3 * Math.sin(t * 9 + i) * (Math.random() < .02 ? 3 : 0) : .35; e.bm.emissiveIntensity = base + q.fl * 4 + (neon ? .2 * gi : 0); e.bm.emissive.set(q.kc && q.fl > .05 ? q.kc : bc); e.cm.emissiveIntensity = .1 + q.fl * 2.5; e.ring.position.y = (e.ringY || (e.ringY = e.ring.position.y)) - q.ring * .06; e.star.material.color.set(q.fl > .3 ? '#ffffff' : e.glow);
        if (e.pulse) e.pulse.scale.y = .9 + .08 * Math.sin(t * 3 + i) + q.fl * .25; if (e.flame) { e.flame.scale.set(1 + q.fl * .6, .8 + .3 * Math.sin(t * 17 + i * 2) + q.fl * 1.4, 1 + q.fl * .6); e.cm.opacity = .6 + .3 * Math.random(); } });
      const pl = T.planet; E.toySpin.rotation.y = pl.a * (E.spinK || 1); if (E.toyRing) E.toyRing.rotation.z = pl.a * .15; (E.toyMs || [E.toyM]).forEach(m2 => { m2.emissiveIntensity = E.toyK + pl.fl * 1.4; });
      E.vortex.rotation.z = -T.scoop.spin; E.vortex.material.color.setScalar(.7 + T.scoop.fl * 2.5 + (st.lockLit ? .6 + .4 * Math.sin(t * 8) : 0));
      E.drops.forEach(d => { d.mesh.visible = d.q.dz < .97; d.mesh.position.y = .085 - d.q.dz * .18; d.m.emissiveIntensity = .15 + d.q.fl * 2.5; });
      const cm = T.comet, cmv = Math.cos(cm.t); E.comet.position.x = wx(cm.x); E.comet.position.z = wz(T.Y(cm.v)); E.comet.material.emissiveIntensity = 1.2 + cm.fl * 4; E.trail.position.set(wx(cm.x) - Math.sign(cmv) * .32, .05, wz(T.Y(cm.v))); E.trail.scale.x = Math.sign(cmv) * (.4 + Math.abs(cmv) * .8); E.trail.material.opacity = .25 + Math.abs(cmv) * .6;
      E.moonM.emissiveIntensity = .2 + T.moonT.fl * 3; E.cap.position.set(wx(T.cap.x), T.br * S, wz(T.cap.y)); E.capMir.position.set(wx(T.cap.x), -T.br * S, wz(T.cap.y)); E.capSh.position.set(wx(T.cap.x) + .03, .004, wz(T.cap.y) + .05); E.capSh.scale.set(.4, 1, .4);
      E.spin.rotation.x = T.spin.a; E.spin.material.emissiveIntensity = Math.min(2, Math.abs(T.spin.w) * .08);
      E.kick.position.y = .04 + T.kick.fl * .08; E.kickM.emissiveIntensity = .2 + (st.kickLit ? .8 + .4 * Math.sin(t * 6) : 0) + T.kick.fl * 3;
      E.plunger.position.z = wz(T.launch[1] + T.br + 2) + o.plunge * .28;
      /* ramp light strips: a runner climbs the ramp when you make the shot, then follows the ball */
      T.ramps.forEach((Rp, r) => { const e = E.ramps[r], ca = e.led.geometry.attributes.color, segs = 200, rad = 9, run = fx.rampRun[r], onB = st.balls.find(b => b.ramp && b.ramp.i === r), bu = onB ? onB.ramp.s / Rp.len : -9;
        for (let i = 0; i <= segs; i++) { const u = i / segs; let k = .25 * gi + (neon ? .2 * Math.max(0, Math.sin(t * 4 - u * 12)) : 0); if (run > 0) k += 3 * Math.exp(-(((u - (1 - run) * 1.1) * 9) ** 2)) + run * .3; k += 3.5 * Math.exp(-(((u - bu) * 14) ** 2)); if (fx.all > 0) k += fx.all * 2;
          for (let j = 0; j <= rad - 1; j++) { const vi = i * rad + j; if (vi < e.n) ca.setXYZ(vi, e.c.r * k, e.c.g * k, e.c.b * k); } }
        ca.needsUpdate = true; if (e.plM) e.plM.emissiveIntensity = .15 + run * 1.2 + (onB ? .5 : 0); });
      /* balls */
      st.balls.forEach((b, i) => { const e = ballMesh(i), h = (b.z || 0) * S, hide2 = b.hold > 0; e.m.visible = e.mir.visible = e.sh.visible = !hide2 && b.y < T.drainY - 30;
        e.m.position.set(wx(b.x), T.br * S + h, wz(b.y)); e.mir.position.set(wx(b.x), -T.br * S - h, wz(b.y)); e.mir.visible = e.mir.visible && h < .02; const sz = .38 + h * .9; e.sh.position.set(wx(b.x) + .03 + h * .25, .004, wz(b.y) + .05 + h * .3); e.sh.scale.set(sz, 1, sz); e.sh.material.opacity = 1;
        if (b.inLane && b.vy === 0 && o.plunge) e.m.position.z += o.plunge * .28; });
      for (let i = st.balls.length; i < E.balls.length; i++) { const e = E.balls[i]; e.m.visible = e.mir.visible = e.sh.visible = false; }
      /* shockwaves */
      E.waves.forEach((m, i) => { const w = st.waves[i]; m.visible = !!w; if (!w) return; const k = w.t / .7; m.position.x = wx(w.x); m.position.z = wz(w.y); m.scale.setScalar(w.r * S * (1.2 + k * 4.5)); m.material.color.set(w.col).multiplyScalar(2.2 * (1 - k) * (1 - k)); });
      /* lightning: a jagged line that re-draws itself every frame while it lives */
      E.arcs.forEach((L1, i) => { const a = st.arcs[i]; L1.visible = !!a; if (!a) return; const pa2 = L1.geometry.attributes.position, n2 = 14, ax = wx(a.a[0]), az = wz(a.a[1]), bx = wx(a.b[0]), bz = wz(a.b[1]), nx2 = -(bz - az), nz2 = bx - ax, ln = Math.hypot(nx2, nz2) || 1;
        for (let k = 0; k < n2; k++) { const u = k / (n2 - 1), j = (k && k < n2 - 1) ? (Math.random() - .5) * .22 : 0; pa2.setXYZ(k, lerp(ax, bx, u) + nx2 / ln * j, .26 + Math.sin(u * Math.PI) * .12 + (Math.random() - .5) * .05, lerp(az, bz, u) + nz2 / ln * j); } pa2.needsUpdate = true;
        L1.material.color.set(a.col).multiplyScalar(6 * (1 - a.t / .28)); });
      /* flasher domes */
      E.domes.forEach((d, i) => { const f = fx.flash[i] + (fx.strobe > 0 && Math.sin(t * 22 + i * 1.6) > .4 ? .8 : 0); d.m.emissiveIntensity = .2 + f * 6; d.sp.material.color.copy(d.c).multiplyScalar(f * 1.1); d.sp.visible = f > .02; });
      /* lasers: sweep the table on the biggest moments */
      E.lasers.forEach((L2, i) => { const on = fx.laser > 0; L2.m.visible = L2.spot.visible = on; if (!on) return; const o2 = new THREE.Vector3((i - 1.5) * 1.1, 1.6, -5.4), tgt = new THREE.Vector3(Math.sin(t * (1.3 + i * .3) + i * 1.7) * 2.1, 0, -2.6 + (i % 2) * 3 + Math.sin(t * .9 + i) * 2), d2 = tgt.clone().sub(o2), L = d2.length();
        L2.m.position.copy(o2).addScaledVector(d2, .5); L2.m.scale.set(1, L, 1); L2.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2.normalize()); const k = Math.min(1, fx.laser) * (.8 + .2 * Math.sin(t * 40 + i)); L2.m.material.opacity = k; L2.spot.position.set(tgt.x, .02, tgt.z); L2.spot.material.opacity = k; });
      /* ball trails */
      { const ta = E.trails.geometry.attributes.position, tc = E.trails.geometry.attributes.color; let n3 = 0; const tcol = C1.set(neon ? E.th.glowN : E.th.trail); st.balls.forEach(b => { if (b.hold || b.inLane) return; const sp2 = Math.hypot(b.vx, b.vy) / 2400 + (b.ramp ? .4 : 0); b.trail.forEach((p, k) => { if (n3 >= E.TN) return; const f2 = (k + 1) / b.trail.length * Math.min(1, sp2) * .9; ta.setXYZ(n3, wx(p[0]), T.br * S + (p[2] || 0) * S, wz(p[1])); tc.setXYZ(n3, tcol.r * f2, tcol.g * f2, tcol.b * f2); n3++; }); });
        E.trails.geometry.setDrawRange(0, n3); ta.needsUpdate = tc.needsUpdate = true; }
      /* the LED strip round the cabinet: a slow chase, faster and rainbow in multiball, white on a jackpot */
      { const ec = E.edge.geometry.attributes.color, segs = 240, sp3 = st.mball ? 9 : 2.2; for (let i = 0; i <= segs; i++) { const u = i / segs, w2 = .5 + .5 * Math.sin(u * 40 - t * sp3), k = (.15 + .85 * w2 ** 3) * gi * (st.tilted ? .2 : 1) + fx.all;
          if (st.mball || neon) C1.setHSL((u * 2 + t * .15) % 1, .9, .55); else C1.set(E.th.gi); for (let j = 0; j < 9; j++) { const vi = i * 9 + j; if (vi < E.edgeN) ec.setXYZ(vi, C1.r * k * 1.6, C1.g * k * 1.6, C1.b * k * 1.6); } } ec.needsUpdate = true; }
      /* the table's atmosphere */
      { const A = E.amb, pa3 = A.pts.geometry.attributes.position, ca3 = A.pts.geometry.attributes.color, kind = E.th.ambient; let n4 = 0;
        if (kind === 'traffic' && E.cars) { const cols = [C1.clone().set('#ffffff'), C1.clone().set('#ff2a2a'), C1.clone().set('#ffe14d')]; for (let r = 0; r < 2; r++) { const P2 = E.cars[r]; for (let k = 0; k < 22; k++) { const u = ((k / 22) + t * (r ? .045 : .035) * (k % 2 ? 1 : -1) + 4) % 1, q = P2[Math.floor(u * (P2.length - 1))], cc = cols[k % 3]; pa3.setXYZ(n4, wx(q[0]) + (k % 2 ? .05 : -.05), q[2] * S + .07, wz(q[1])); ca3.setXYZ(n4, cc.r * 2.2 * gi, cc.g * 2.2 * gi, cc.b * 2.2 * gi); n4++; } } }
        A.p.forEach((q, i) => { if (n4 >= A.n) return; let x = q.x, y = q.y, z = q.z, k = 0;
          if (kind === 'bubbles') { q.y -= 30 * q.s * (1 / 60); q.z += 8 * (1 / 60); if (q.y < 0 || q.z > 160) { q.y = rnd(400, 1000); q.z = 0; q.x = rnd(20, 480); } x = q.x + Math.sin(t * 2 + q.ph) * 6; y = q.y; z = q.z; C1.set(neon ? '#ffb0f0' : '#bff8ff'); k = .5 * q.s; }
          else if (kind === 'embers') { q.z += 40 * q.s / 60; q.y -= 12 / 60; if (q.z > 220) { q.z = 0; q.y = rnd(80, 1000); q.x = rnd(10, 490); } x = q.x + Math.sin(t * 3 + q.ph) * 8; y = q.y; z = q.z; C1.set(neon ? '#ff5aa0' : '#ff8a20'); k = (1 - z / 220) * 1.8 * q.s; }
          else if (kind === 'flash') { if (i > 40) return; const on = Math.sin(t * (2 + q.s * 3) + q.ph * 9) > .985; x = q.x; y = 10 + (q.y % 60); z = 40 + q.z; C1.set('#ffffff'); k = on ? 3 : 0; }
          else if (kind === 'stars') { if (i > 60) return; x = q.x; y = q.y; z = 6 + q.z * .2; C1.set(neon ? '#ffb0f0' : '#cfe0ff'); k = .25 + .35 * Math.max(0, Math.sin(t * 1.5 + q.ph)); }
          else return;
          pa3.setXYZ(n4, wx(x), z * S, wz(y)); ca3.setXYZ(n4, C1.r * k, C1.g * k, C1.b * k); n4++; });
        A.pts.geometry.setDrawRange(0, n4); pa3.needsUpdate = ca3.needsUpdate = true;
        if (E.spots) E.spots.forEach((sp, i) => { const tx = Math.sin(t * (.45 + i * .17) + i * 2.1) * 1.8, tz = -1.5 + Math.sin(t * (.33 + i * .1) + i) * 3, o2 = new THREE.Vector3((i - 1) * 1.6, 3.2, -6), tg2 = new THREE.Vector3(tx, 0, tz), d3 = tg2.clone().sub(o2), L = d3.length();
          sp.m.position.copy(o2).addScaledVector(d3, .5); sp.m.scale.set(.5, L, .5); sp.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d3.normalize()); sp.m.material.opacity = (.1 + fx.all * .2) * gi; sp.pool.position.set(tx, .02, tz); sp.pool.material.opacity = (.35 + fx.all * .4) * gi; });
        if (E.caus) { E.caus.material.map.offset.set(Math.sin(t * .13) * .3, t * .02); E.caus.material.opacity = .14 * gi + fx.all * .1; }
        if (E.lava) E.lava.material.opacity = (.12 + .1 * Math.sin(t * 1.7) + .06 * Math.sin(t * 4.3)) * gi + fx.all * .25; }
      /* sparks */
      const pa = E.sparks.geometry.attributes.position, ca2 = E.sparks.geometry.attributes.color, n = Math.min(E.NP, st.parts.length); st.parts.slice(-n).forEach((p, i) => { pa.setXYZ(i, wx(p.x), (p.z || 0) * S + .02, wz(p.y)); C1.set(p.col).multiplyScalar(2.2 * (1 - p.t / p.life)); ca2.setXYZ(i, C1.r, C1.g, C1.b); });
      E.sparks.geometry.setDrawRange(0, n); pa.needsUpdate = ca2.needsUpdate = true;
      R.info.reset(); comp.render(); return true; } catch (e) { console.warn('pinball 3D frame', e); state = 'failed'; hide(); return false; } }
  return { load, ok, frame, hide, project, top, Q, get state() { return state; }, get calls() { return R ? R.info.render.calls : 0; } };
})();
