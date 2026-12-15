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
  function paint(T, neon) { const K = 2.048; return canvasTex(1024, 2048, (c) => { c.scale(K, K); const X = T.X, Y = T.Y;
      const gr = c.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, neon ? '#1d0840' : '#0b1838'); gr.addColorStop(.55, neon ? '#2c0b4c' : '#13285a'); gr.addColorStop(1, neon ? '#14042a' : '#0a142e'); c.fillStyle = gr; c.fillRect(0, 0, 500, 1000);
      [[.3, .3, .5, neon ? 'rgba(255,61,200,.32)' : 'rgba(80,150,255,.3)'], [.72, .58, .45, neon ? 'rgba(62,243,255,.2)' : 'rgba(255,120,80,.2)'], [.45, .82, .4, 'rgba(180,140,255,.2)'], [.55, .2, .3, neon ? 'rgba(120,60,255,.3)' : 'rgba(110,80,255,.25)']].forEach(([u, v, r, col]) => {
        const ng = c.createRadialGradient(X(u), Y(v), 2, X(u), Y(v), 500 * r); ng.addColorStop(0, col); ng.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ng; c.fillRect(0, 0, 500, 1000); });
      for (let i = 0; i < 520; i++) { const big = Math.random() < .06; c.fillStyle = 'rgba(255,255,255,' + (big ? .9 : rnd(.25, .7)) + ')'; c.beginPath(); c.arc(Math.random() * 500, Math.random() * 1000, big ? 1.3 : .55, 0, TAU); c.fill(); }
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = rnd(40, 460), y = rnd(80, 900), r = rnd(30, 90), g2 = c.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, neon ? 'rgba(255,90,220,.12)' : 'rgba(120,170,255,.12)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore();
      /* painted planet and the NEBULA logo between the slings */
      const px = X(.46), py = Y(.67), pr = 34, pg = c.createRadialGradient(px - 12, py - 12, 2, px, py, pr); pg.addColorStop(0, neon ? '#ff9ad8' : '#9fd0ff'); pg.addColorStop(1, neon ? '#4a0a4a' : '#123068'); c.globalAlpha = .55; c.fillStyle = pg; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,225,160,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(px, py, pr * 1.8, pr * .42, -.25, 0, TAU); c.stroke();
      c.font = '900 30px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.16)'; c.fillText('NEBULA', X(.46), Y(.765));
      /* shot lanes printed as soft stripes, flipper return guides, labels near each shot */
      c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 16; [[.38, .86, .2, .5], [.55, .86, .66, .5], [.5, .86, .21, .36], [.42, .86, .06, .55]].forEach(([a, b, cc, dd]) => { c.beginPath(); c.moveTo(X(a), Y(b)); c.lineTo(X(cc), Y(dd)); c.stroke(); });
      const lab = (s, u, v, col, rot) => { c.save(); c.translate(X(u), Y(v)); c.rotate(rot || 0); c.font = '800 9px Inter, system-ui, sans-serif'; c.fillStyle = col; c.globalAlpha = .7; c.fillText(s, 0, 0); c.restore(); };
      lab('RAMP', .142, .55, '#7ff', -.05); lab('COMET RAMP', .66, .54, '#f9f', .05); lab('BLACK HOLE', .215, .42, '#c9f', 0); lab('ORBIT', .06, .5, '#9fc', -Math.PI / 2); lab('MOON', .645, .665, '#eef', 0); lab('COMET', .47, .617, '#7ff', 0); lab('KICK', .06, .89, '#f99', 0); lab('SHOOT AGAIN', .46, .985, '#9fc', 0);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X(.9), Y(.3), X(.98) - X(.9), 700);   /* the shooter lane, darker */
      /* the inserts, unlit: coloured plastic you can see when the lamp under it is off */
      T.ins.forEach(q => { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.col; c.globalAlpha = .26; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; insertPath(c, q); c.fill(); c.globalAlpha = .5; c.stroke(); c.restore(); });
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; T.walls.forEach(w => { if (w.k === 'outer') return; c.beginPath(); w.pts.forEach((p, i) => i ? c.lineTo(p[0] + 3, p[1] + 4) : c.moveTo(p[0] + 3, p[1] + 4)); c.stroke(); }); }); }
  function insertPath(c, q) { const r = q.r; c.beginPath(); if (q.sh === 'arrow') { c.moveTo(0, -r); c.lineTo(r * .8, r * .6); c.lineTo(0, r * .25); c.lineTo(-r * .8, r * .6); } else if (q.sh === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } } else c.arc(0, 0, r, 0, TAU); c.closePath(); }
  function insertGeo(sh) { const s = new THREE.Shape(), r = 1; if (sh === 'arrow') { s.moveTo(0, r); s.lineTo(r * .8, -r * .6); s.lineTo(0, -r * .25); s.lineTo(-r * .8, -r * .6); } else if (sh === 'star') { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } } else s.absarc(0, 0, r, 0, TAU, false); s.closePath();
    return lay(new THREE.ShapeGeometry(s, 16)); }

  /* ---------- build the whole table once ---------- */
  function build(T, neon) { scn.clear(); E = { neon }; const C = { pink: neon ? '#ff3df0' : '#e8453c', glow: neon ? '#ff5df0' : '#ffb84d', bump: neon ? '#ff4fb8' : '#ff9a2e' };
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
      [s.a, s.b, s.c].forEach(p => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .22, 10), chrome); m.position.set(wx(p[0]), .11, wz(p[1])); g.add(m); });
      const band = new THREE.Mesh(tube([v3(s.a[0], s.a[1], .08), v3(s.b[0], s.b[1], .08)], .03, 6), rubW); g.add(band); [[s.a, s.c], [s.c, s.b]].forEach(([p, q]) => g.add(new THREE.Mesh(tube([v3(p[0], p[1], .08), v3(q[0], q[1], .08)], .025, 4), rubB)));
      scn.add(g); return { pm, band }; });
    /* flippers: white bats with coloured rubber, turning on their pivots */
    E.fl = T.fl.map(f => { const L = f.len * S, r0 = .085, r1 = .045, s = new THREE.Shape(); s.absarc(0, 0, r0, Math.PI / 2, Math.PI * 1.5, false); s.lineTo(L, -r1); s.absarc(L, 0, r1, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, r0);
      const g = new THREE.Group(); g.position.set(wx(f.x), .02, wz(f.y)); const body = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, curveSegments: 10 })), mat({ color: '#f5f6f8', roughness: .3 })); g.add(body);
      const rp = s.getPoints(16).map(p => new THREE.Vector3(p.x, .065, -p.y)), rub = new THREE.Mesh(tube(rp, .022, 64, true), mat({ color: C.pink, roughness: .6, emissive: C.pink, emissiveIntensity: .15 })); rub.scale.set(1.04, 1, 1.12); g.add(rub);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .16, 10), chrome); cap.position.y = .07; g.add(cap); scn.add(g); return g; });
    /* pop bumpers round the planet */
    E.bump = T.bump.map(q => { const r = q.r * S, g = new THREE.Group(); g.position.set(wx(q.x), 0, wz(q.y));
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.32, r * 1.4, .03, 24), rubB); base.position.y = .015; g.add(base);
      const bm = mat({ color: C.bump, emissive: C.bump, emissiveIntensity: .35, roughness: .2, transparent: true, opacity: .9 }), body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, .17, 24), bm); body.position.y = .115; g.add(body);
      const cm = mat({ color: '#ffffff', emissive: C.glow, emissiveIntensity: .1, roughness: .25 }), cap = new THREE.Mesh(new THREE.CylinderGeometry(r * .98, r * 1.02, .05, 24), cm); cap.position.y = .225; g.add(cap);
      const star = new THREE.Mesh(insertGeo('star'), new THREE.MeshBasicMaterial({ color: C.glow })); star.scale.setScalar(r * .6); star.position.y = .252; g.add(star);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.08, .012, 6, 28), chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .1; g.add(ring);
      scn.add(g); return { bm, cm, ring, star }; });
    /* the planet toy: it spins when you hit it */
    const pl = T.planet, ptex = canvasTex(256, 128, (c, w, h) => { const gr2 = c.createLinearGradient(0, 0, 0, h); [['#ffd9a0', 0], ['#e0884a', .2], ['#f7c27a', .35], ['#b3542e', .5], ['#f2b56b', .65], ['#c96d3a', .8], ['#ffe0b0', 1]].forEach(([col, o]) => gr2.addColorStop(o, col)); c.fillStyle = gr2; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(80,30,10,.15)'; c.fillRect(rnd(0, w), rnd(0, h), rnd(10, 60), rnd(1, 3)); } c.fillStyle = 'rgba(160,40,20,.5)'; c.beginPath(); c.ellipse(170, 74, 14, 8, 0, 0, TAU); c.fill(); });
    E.planet = new THREE.Group(); E.planet.position.set(wx(pl.x), .32, wz(pl.y)); const pm2 = mat({ map: ptex, roughness: .55, emissive: '#ff9a40', emissiveIntensity: .05 }); E.planetM = pm2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(pl.r * S, 32, 20), pm2); E.planet.add(ball); E.planetBall = ball;
    const rtex = canvasTex(256, 4, (c, w) => { const gr3 = c.createLinearGradient(0, 0, w, 0); gr3.addColorStop(0, 'rgba(255,220,170,0)'); gr3.addColorStop(.2, 'rgba(255,230,190,.8)'); gr3.addColorStop(.45, 'rgba(200,160,120,.3)'); gr3.addColorStop(.6, 'rgba(255,240,210,.9)'); gr3.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = gr3; c.fillRect(0, 0, w, 4); });
    const rg = new THREE.RingGeometry(pl.r * S * 1.3, pl.r * S * 2.05, 48, 1), ru = rg.attributes.uv, rp2 = rg.attributes.position; for (let i = 0; i < rp2.count; i++) { const d = Math.hypot(rp2.getX(i), rp2.getY(i)); ru.setXY(i, (d - pl.r * S * 1.3) / (pl.r * S * .75), .5); }
    const ringM = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: rtex, transparent: true, side: THREE.DoubleSide, roughness: .5, depthWrite: false, emissive: '#ffcf90', emissiveIntensity: .25 })); ringM.rotation.x = -Math.PI / 2 + .35; E.planet.add(ringM); E.planetRing = ringM;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, .32, 10), chrome); post.position.y = -.16; E.planet.add(post); scn.add(E.planet);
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
        out.plM = new THREE.MeshStandardMaterial({ color: '#ff9ef0', transparent: true, opacity: .32, roughness: .08, metalness: 0, side: THREE.DoubleSide, depthWrite: false, emissive: '#ff3df0', emissiveIntensity: .15 }); const pm3 = new THREE.Mesh(gg, out.plM); pm3.renderOrder = 3; g.add(pm3);
        g.add(new THREE.Mesh(merge([tube(Lt, .008, 260), tube(Rt, .008, 260)]), chrome)); }
      const sup = []; for (let i = 8; i < pts.length - 8; i += 16) if (pts[i][2] > 20) { const p = pts[i]; [Rp.kind === "wire" ? 1 : -1].forEach(k => { const o = offset(pts.map(q => [q[0], q[1]]), k * 18)[i], h = p[2] * S; const cy = new THREE.CylinderGeometry(.011, .011, h, 6); cy.translate(wx(o[0]), h / 2, wz(o[1])); sup.push(cy); }); }
      if (sup.length) g.add(new THREE.Mesh(merge(sup), steel));
      const led = tube(at(Rp.kind === 'wire' ? 16 : 19, Rp.kind === 'wire' ? .12 : .13), .013, 200), n = led.attributes.position.count, col = new Float32Array(n * 3); led.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.led = new THREE.Mesh(led, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true })); g.add(out.led); out.n = n; out.c = new THREE.Color(Rp.col);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(.24, .01, .12), steel); flap.position.copy(v3(pts[1][0], pts[1][1], .015)); flap.rotation.y = -Math.atan2(pts[3][1] - pts[0][1], pts[3][0] - pts[0][0]) + Math.PI / 2; flap.rotation.x = -.25; g.add(flap);
      scn.add(g); return out; });
    /* the apron over the drain, and the plunger in the shooter lane */
    const apron = new THREE.Mesh(lay(new THREE.ExtrudeGeometry(shapeFrom([[T.X(.02), T.Y(.958)], [T.X(.33), T.Y(.958)], [T.X(.39), T.Y(.975)], [T.X(.53), T.Y(.975)], [T.X(.59), T.Y(.958)], [T.X(.90), T.Y(.958)], [T.X(.90), T.Y(1.02)], [T.X(.02), T.Y(1.02)]]), { depth: .06, bevelEnabled: false })), mat({ color: neon ? '#2a0a3a' : '#0d1a3a', roughness: .4, metalness: .3, emissive: neon ? '#ff3df0' : '#3e7bff', emissiveIntensity: .06 })); scn.add(apron); scn.add(new THREE.Mesh(tube([[.02, .958], [.33, .958], [.39, .975], [.53, .975], [.59, .958], [.90, .958]].map(([u, v]) => v3(T.X(u), T.Y(v), .065)), .014, 80), chrome));
    const at2 = canvasTex(512, 64, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.font = '900 34px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = neon ? '#ff8ae8' : '#8ab8ff'; c.fillText('N E B U L A', w / 2, h / 2 + 2); });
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
    const dcol = neon ? ['#ff3df0', '#3ef3ff', '#ff3df0', '#3ef3ff'] : ['#ff4a3a', '#3e9bff', '#ffd23e', '#7dffb0'], halo2 = radial([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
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
    built = true; }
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
    try { const neon = !!o.mu; if (!built || E.neon !== neon) { build(T, neon); size = ''; } if (!tmpV) { tmpV = tv(); C1 = new THREE.Color(); }
      if (!cv.parentNode && G.el) G.el.insertBefore(cv, G.cv); cv.style.display = 'block'; if (!watch) watch = setInterval(watcher, 300);
      const now = performance.now(), ft = E.lastT ? now - E.lastT : 16; E.lastT = now; adapt(ft); const dpr = Math.min(Q.max, G.dpr || 1) * Q.k, key = [box.x, box.y, box.w, box.h, dpr].map(Math.round).join(',');
      if (key !== size) { size = key; cv.style.left = 'calc(50% - ' + (G.W / 2) + 'px + ' + box.x + 'px)'; cv.style.top = box.y + 'px'; cv.style.width = box.w + 'px'; cv.style.height = box.h + 'px'; R.setPixelRatio(dpr); R.setSize(box.w, box.h, false); comp.setPixelRatio(dpr); comp.setSize(box.w, box.h); bloom.resolution.set(box.w * dpr / 2, box.h * dpr / 2); fit(T, box.w / box.h); }
      lastBox = box; const fx = st.fx, t = st.t, gi = fx.gi;
      /* camera: lean toward the lowest live ball, a small shake on big hits */
      const lb = st.balls.filter(b => !b.hold).sort((a, b) => b.y - a.y)[0], fy = lb ? cl((lb.y - 620) / 600, -.4, .35) : 0, fxx = lb ? cl((lb.x - 250) / 900, -.12, .12) : 0;
      E.camY = lerp(E.camY || 0, fy, .05); E.camX = lerp(E.camX || 0, fxx, .05); const sk = fx.shake * .045;
      const tg = look.tgt.clone(); tg.z += E.camY * .55; tg.x += E.camX; cam.position.copy(tg).addScaledVector(look.dir, look.d * (1 - Math.max(0, E.camY) * .05)); cam.position.x += (Math.random() - .5) * sk; cam.position.y += (Math.random() - .5) * sk; cam.lookAt(tg); cam.updateMatrixWorld();
      /* general illumination: dims on a drain or tilt, breathes with the beat in Musical and Jam */
      E.hemi.intensity = .55 * gi; E.key.intensity = 1.6 * (.55 + .45 * gi); E.pfm.emissiveIntensity = .5 * gi + fx.all * .25; E.rim.intensity = .7 * gi;
      for (let i = 0; i < E.giN; i++) { const p = E.giP[i], wave = neon ? .5 + .5 * Math.sin(t * 3 - p[1] / 120) : 1; E.gi.setColorAt(i, C1.set(neon ? (i % 3 ? '#ff5df0' : '#3ef3ff') : '#ffd9a0').multiplyScalar((.6 + 1.6 * wave) * gi + fx.all * 2)); } E.gi.instanceColor.needsUpdate = true;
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
      T.bump.forEach((q, i) => { const e = E.bump[i]; e.bm.emissiveIntensity = .35 + q.fl * 4 + (neon ? .2 * gi : 0); e.bm.emissive.set(q.kc && q.fl > .05 ? q.kc : (neon ? '#ff4fb8' : '#ff9a2e')); e.cm.emissiveIntensity = .1 + q.fl * 2.5; e.ring.position.y = .1 - q.ring * .07; e.star.material.color.set(q.fl > .3 ? '#ffffff' : (neon ? '#ff5df0' : '#ffb84d')); });
      const pl = T.planet; E.planetBall.rotation.y = pl.a; E.planetRing.rotation.z = pl.a * .15; E.planetM.emissiveIntensity = .05 + pl.fl * 1.2;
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
      { const ta = E.trails.geometry.attributes.position, tc = E.trails.geometry.attributes.color; let n3 = 0; const tcol = C1.set(neon ? '#ff5df0' : '#7fb8ff'); st.balls.forEach(b => { if (b.hold || b.inLane) return; const sp2 = Math.hypot(b.vx, b.vy) / 2400 + (b.ramp ? .4 : 0); b.trail.forEach((p, k) => { if (n3 >= E.TN) return; const f2 = (k + 1) / b.trail.length * Math.min(1, sp2) * .9; ta.setXYZ(n3, wx(p[0]), T.br * S + (p[2] || 0) * S, wz(p[1])); tc.setXYZ(n3, tcol.r * f2, tcol.g * f2, tcol.b * f2); n3++; }); });
        E.trails.geometry.setDrawRange(0, n3); ta.needsUpdate = tc.needsUpdate = true; }
      /* the LED strip round the cabinet: a slow chase, faster and rainbow in multiball, white on a jackpot */
      { const ec = E.edge.geometry.attributes.color, segs = 240, sp3 = st.mball ? 9 : 2.2; for (let i = 0; i <= segs; i++) { const u = i / segs, w2 = .5 + .5 * Math.sin(u * 40 - t * sp3), k = (.15 + .85 * w2 ** 3) * gi * (st.tilted ? .2 : 1) + fx.all;
          if (st.mball || neon) C1.setHSL((u * 2 + t * .15) % 1, .9, .55); else C1.set('#ffb46a'); for (let j = 0; j < 9; j++) { const vi = i * 9 + j; if (vi < E.edgeN) ec.setXYZ(vi, C1.r * k * 1.6, C1.g * k * 1.6, C1.b * k * 1.6); } } ec.needsUpdate = true; }
      /* sparks */
      const pa = E.sparks.geometry.attributes.position, ca2 = E.sparks.geometry.attributes.color, n = Math.min(E.NP, st.parts.length); st.parts.slice(-n).forEach((p, i) => { pa.setXYZ(i, wx(p.x), (p.z || 0) * S + .02, wz(p.y)); C1.set(p.col).multiplyScalar(2.2 * (1 - p.t / p.life)); ca2.setXYZ(i, C1.r, C1.g, C1.b); });
      E.sparks.geometry.setDrawRange(0, n); pa.needsUpdate = ca2.needsUpdate = true;
      R.info.reset(); comp.render(); return true; } catch (e) { console.warn('pinball 3D frame', e); state = 'failed'; hide(); return false; } }
  return { load, ok, frame, hide, project, top, Q, get state() { return state; }, get calls() { return R ? R.info.render.calls : 0; } };
})();
