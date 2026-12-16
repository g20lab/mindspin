/* ======================= MIDNIGHT ARCADE: an 80s arcade after hours (PINPRO table) =======================
   A flat-topped arcade cabinet with rounded shoulders and FOUR flippers: a second pair floats mid-table, fed by guide rails from
   the sides. Top left: the raised Plinko chamber; the Midnight ramp drops the ball in at the top and it bounces down the pegs into
   one of four prize slots. Top right: the jackpot-wheel saucer (a real wheel spins and picks the prize; it also locks balls).
   N-I-T-E lanes, three bumpers, the disco ball over a turning ring of six targets, a staircase of cascade targets on the right,
   a sliding bonus target between the flipper pairs, and the Synth wire ramp. Three locks = Midnight Madness multiball. */
PINPRO.def((() => {
  const DX = 262, DY = 352, PRIZES = ['50,000', 'LOCK LIT', 'KICKBACK', 'DOUBLE SCORE', 'MYSTERY', 'BIG POINTS'];
  const d = { id: 'midnight', n: 'Midnight Arcade', groove: 'synthwave', pal: ['#ff4fa3', '#2de2e6', '#f9c80e', '#9d4edd', '#ffffff'], dmd: [1, .4, .7],
    voices: { bump: ['rhodes', 'stab'], bass: ['sbass', 'upright', 'cbass'], chord: ['rhodes', 'strings'], lead: ['sax', 'lead'], arp: ['arp', 'harp'], bell: ['bell', 'rhodes'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'nite',
    look: { cab: '#1a0f2e', rail: '#e0d0ff', rubber: '#2de2e6', sling: '#ff4fa3', bumpCol: '#9d4edd', capGlow: '#f9c80e', trim: '#f9c80e', sky: '#ff7ab8', ground: '#100620', rim: '#2de2e6', key: '#ffe8f4', floorGlow: .62, floorRough: .22, floorMetal: .15, flipper: '#fdf6ff', apron: '#1a0f2e', zoneSide: '#ff4fa3',
      cap: (c, w) => { const g = c.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#f9c80e'); g.addColorStop(.5, '#ff4fa3'); g.addColorStop(1, '#9d4edd'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.fillStyle = '#1a0f2e'; for (let i = 0; i < 5; i++) c.fillRect(0, w * .5 + i * 9, w, 3 + i); },
      slingTex: (c, w) => { for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 16) { c.fillStyle = (x + y) / 16 % 2 ? '#ff4fa3' : '#2de2e6'; c.fillRect(x, y, 16, 16); } } },
    missions: [
      { n: 'INSERT COIN', how: 'Light N-I-T-E at the top lanes', start: E => {} },
      { n: 'PLINKO', how: 'Drop 2 balls through the Plinko', start: E => {} },
      { n: 'DISCO FEVER', how: 'Hit all six disco targets', start: E => { E.T.rotors[0].lit = E.T.rotors[0].lit.map(() => true); } },
      { n: 'CASCADE', how: 'Hit the cascade targets top to bottom', start: E => { E.st.x.cas = 0; } },
      { n: 'MIDNIGHT MADNESS', how: 'Lock 3 balls in the jackpot wheel', start: E => { E.st.x.lockLit = true; } }],
    init(E) { E.st.x.locks = 0; E.st.x.lockLit = false; E.st.x.wheel = 0; E.st.x.wv = 0; E.st.x.cas = 0; },
    build(K) { const T = K.T;
      const L = K.arc(70, 90, 60, Math.PI, Math.PI * 1.5, 10), R = K.arc(436, 90, 60, Math.PI * 1.5, Math.PI * 2, 10);
      K.cabinet([[10, 995], ...L, ...R, [496, 995]]);
      K.shooter(458, 170); T.gate.a = [458, 170]; T.gate.b = [496, 154];
      /* the Plinko chamber (raised): pegs, four slots, a box the main level can't get under */
      const Z = K.zone({ floor: [[30, 76], [56, 46], [204, 46], [204, 258], [30, 258]], bottom: 270, fall: [150, 276], col: '#1a0f2e', glow: '#ff4fa3',
        tex: (c, w) => { c.fillStyle = '#16092a'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,79,163,.6)'; c.lineWidth = 2; for (let i = 0; i < w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, w); c.stroke(); } } });
      K.wall([[36, 258], [36, 80], [58, 52], [198, 52], [198, 258]], { lv: 1 }); [90, 144].forEach(x => K.wall([[x, 226], [x, 258]], { lv: 1 }));
      for (let r = 0; r < 4; r++) (r % 2 ? [40, 117, 194] : [78, 156]).forEach(x => Z.pegs.push({ x, y: 100 + r * 32, r: 3.5 }));   /* gaps wide enough for the large ball; side pegs touch the walls so nothing can wedge */
      ['50K', 'LOCK', 'KICKBACK'].forEach((n, i) => Z.exits.push({ rect: [36 + i * 54, 240, 90 + i * 54, 262], to: [63 + i * 54, 276, 0, 120], slot: i, name: n }));
      K.wall([[10, 270], [208, 270], [208, 66], [232, 30]]);
      ['N', 'I', 'T', 'E'].forEach((n, i) => K.lane('nite', 270 + i * 44, 92, { name: n, col: '#2de2e6' })); [248, 292, 336, 380, 424].forEach(x => K.wall([[x, 74], [x, 112]], { k: 'post' }));
      [[270, 162], [334, 152], [304, 218]].forEach(([x, y], i) => K.bumper(x, y, 19, { col: ['#ff4fa3', '#9d4edd', '#2de2e6'][i], pts: 800 }));
      K.hole('wheel', 418, 228, 20, { col: '#f9c80e', hold: 2.2, eject: [-260, 360], lamp: [-30, 34], lampRot: -.7 });
      K.rotor('disco', DX, DY, 62, 6, { r: 11, w: .7, cols: ['#ff4fa3', '#2de2e6', '#f9c80e', '#9d4edd', '#ff4fa3', '#2de2e6'], hub: 18, pts: 2000 });
      [[358, 300], [370, 344], [382, 388], [394, 432]].forEach(([x, y], i) => K.stand('cascade', [x - 4, y - 15], [x + 4, y + 15], { col: ['#f9c80e', '#ff4fa3', '#9d4edd', '#2de2e6'][i], pts: 2500, lamp: [-18, 0] }));
      /* the mid flippers and their guide rails */
      K.wall([[10, 470], [110, 548]], { k: 'guide', e: .25 }); K.wall([[458, 460], [390, 548]], { k: 'guide', e: .25 });
      K.flipper(118, 556, 1, 50); K.flipper(382, 556, -1, 50); K.post(118, 556, 6); K.post(382, 556, 6);
      K.mover('bonus', [190, 650], [310, 650], 34, .4, { col: '#f9c80e', pts: 3000 });
      K.ramp('midnight', [298, 440, 350, 492], [[324, 466], [336, 370], [326, 290], [280, 244], [220, 176], [160, 96], [120, 70]], 130, { style: 'acrylic', col: '#ff4fa3', to: 'zone', pts: 8000, opacity: .34 });
      K.ramp('synth', [152, 452, 204, 504], [[178, 478], [182, 380], [210, 300], [300, 262], [372, 274], [440, 330], [446, 460], [420, 620], [359, 784]], 140, { style: 'wire', col: '#2de2e6', pts: 9000 });
      
      
      /* the lower half: stepped sides filled solid, low flat keyboard-key kickers, kickbacks in both outlanes */
      const fl = K.mainFlippers(150, 325, 892);
      K.lowerSide(0, { f: fl[0], lx: 86, ty: 770, top: [[10, 600], [28, 640], [28, 700], [44, 736]], col: '#1a0f2e', kick: true }); K.lowerSide(1, { f: fl[1], lx: 389, ty: 770, top: [[458, 600], [440, 640], [440, 700], [430, 736]], col: '#1a0f2e', kick: true });
      K.sling([108, 694], [176, 742], [108, 742], 0, { style: 'bar', col: '#f9c80e', kick: .5 }); K.sling([367, 694], [299, 742], [367, 742], 1, { style: 'bar', col: '#2de2e6', kick: .5 }); K.centrePost();
      [0, 1, 2].forEach(i => K.lamp('lock' + i, 380 + i * 18, 280, 7, '#f9c80e')); K.lamp('madness', 250, 600, 13, '#ff4fa3', 'star'); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'lanesAll' && o === 'nite') { E.pts(25000, 318, 72, '#2de2e6'); E.say('NITE LIT · BONUS ×' + ((st.x.bx = (st.x.bx || 1) + 1)), '#2de2e6'); if (mi === 0) E.missionDone(50000); }
      if (ev === 'slot') { const n = o.name; E.say('PLINKO: ' + n, '#ff4fa3', 0, 'BIG'); if (o.slot === 0) E.pts(50000, 120, 250, '#ff4fa3'); if (o.slot === 1) st.x.lockLit = true; if (o.slot === 2) { T.kicks.forEach(k => { k.lit = true; }); st.saveT = Math.max(st.saveT, 8); } if (mi === 1 && E.prog('plinko', 1, 2)) E.missionDone(70000); }
      if (ev === 'rotor' && o.ro.id === 'disco') { if (o.ro.lit[o.k]) { o.ro.lit[o.k] = false; if (mi === 2) { const left = o.ro.lit.filter(Boolean).length; E.say('DISCO ' + (6 - left) + '/6', '#f9c80e'); if (!left) E.missionDone(80000); } } }
      if (ev === 'stand' && o.id === 'cascade') { const idx = T.stands.filter(q => q.id === 'cascade').indexOf(o); if (idx === (st.x.cas || 0)) { st.x.cas = idx + 1; if (st.x.cas === 4) { st.x.cas = 0; E.pts(40000, 410, 360, '#f9c80e'); E.say('CASCADE COMPLETE', '#f9c80e', 0, 'BIG'); if (mi === 3) E.missionDone(80000); } else E.say('CASCADE ' + st.x.cas + '/4', o.col); } }
      if (ev === 'hole' && o.id === 'wheel') { st.x.wv = 14 + Math.random() * 6; st.x.wp = Math.floor(Math.random() * PRIZES.length); E.combo('wheel');
        if (st.mb === 'madness') { E.jackpot(200000 * (1 + (st.x.jk = (st.x.jk || 0) + 1)), o.x, o.y, 'MIDNIGHT JACKPOT'); return; }
        if (st.x.lockLit) { st.x.locks++; st.x.lockLit = mi === 4; E.say('BALL ' + st.x.locks + ' LOCKED', '#f9c80e', 0, 'BIG'); if (st.x.locks >= 3) { st.x.locks = 0; E.startMB('madness', 2, k => [418, 270, -220 - k * 100, 320]); if (mi === 4) E.missionDone(120000); } } }
      if (ev === 'holeOut' && o.id === 'wheel' && st.mb !== 'madness') { const p = PRIZES[st.x.wp || 0]; E.say('WHEEL: ' + p, '#f9c80e', 26);
        ({ '50,000': () => E.pts(50000, o.x, o.y, '#f9c80e'), 'LOCK LIT': () => { st.x.lockLit = true; }, 'KICKBACK': () => T.kicks.forEach(k => { k.lit = true; }), 'DOUBLE SCORE': () => { st.x.mult = 2; E.later(20, () => { st.x.mult = 1; }); }, 'MYSTERY': () => E.pts(Math.round(Math.random() * 20) * 10000 + 10000, o.x, o.y, '#fff'), 'BIG POINTS': () => E.pts(100000, o.x, o.y, '#fff') })[p](); }
      if (ev === 'mbEnd') st.x.jk = 0; },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv();
      if (kind === 'hole') { M.rise(0, 0, E.V('arp'), [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], g); return true; } return false; },
    step(dt, E) { const st = E.st; if (st.x.wv > 0) { st.x.wheel += st.x.wv * dt; st.x.wv = Math.max(0, st.x.wv - dt * 7); } },
    lights(set, k, E) { const st = E.st; [0, 1, 2].forEach(i => set('lock' + i, i < st.x.locks ? 1 : st.x.lockLit ? k.bl : 0)); set('madness', st.mb === 'madness' ? k.fast : st.x.locks === 2 ? k.slow : 0); set('hole:wheel', st.x.lockLit ? k.fast : k.slow);
      E.T.stands.forEach((q, i) => { q.lit = i === (st.x.cas || 0); }); },
    status: E => 'LOCKS ' + (E.st.x.locks || 0) + '/3',
    /* the playfield: a midnight sky with a striped sunset, a city skyline of arcade cabinets, a lit disco floor, chrome lettering */
    art(c, T) { const sky = c.createLinearGradient(0, 0, 0, 1000); sky.addColorStop(0, '#0b0420'); sky.addColorStop(.4, '#2a0a4a'); sky.addColorStop(.62, '#7a1a6a'); sky.addColorStop(.7, '#1a0f2e'); sky.addColorStop(1, '#0b0420'); c.fillStyle = sky; c.fillRect(0, 0, 500, 1000);
      for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .7})`; c.fillRect(Math.random() * 500, Math.random() * 560, 1.4, 1.4); }
      c.save(); c.beginPath(); c.arc(DX, 600, 150, Math.PI, 0); c.clip(); const sg = c.createLinearGradient(0, 450, 0, 600); sg.addColorStop(0, '#f9c80e'); sg.addColorStop(1, '#ff4fa3'); c.fillStyle = sg; c.fillRect(100, 440, 330, 160); c.fillStyle = '#1a0f2e'; for (let i = 0; i < 7; i++) c.fillRect(100, 520 + i * 11, 330, 2 + i * 1.2); c.restore();
      c.fillStyle = '#0d0618'; for (let x = 0; x < 500; x += 34) { const h = 40 + ((x * 37) % 50); c.fillRect(x, 600 - h, 28, h); c.fillStyle = ['#2de2e6', '#ff4fa3', '#f9c80e'][(x / 34) % 3]; c.globalAlpha = .7; c.fillRect(x + 4, 600 - h + 6, 20, 10); c.globalAlpha = 1; c.fillStyle = '#0d0618'; }
      for (let y = 600; y < 1000; y += 30) for (let x = 0; x < 500; x += 30) { const k = ((x + y) / 30) % 4; c.fillStyle = ['rgba(255,79,163,.16)', 'rgba(45,226,230,.11)', 'rgba(249,200,14,.1)', 'rgba(157,78,221,.16)'][k]; c.fillRect(x + 1, y + 1, 28, 28); }
      c.save(); c.translate(250, 815); c.rotate(-.06); c.font = 'italic 900 34px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const lg = c.createLinearGradient(0, -18, 0, 18); lg.addColorStop(0, '#ffffff'); lg.addColorStop(.48, '#2de2e6'); lg.addColorStop(.52, '#1a0f2e'); lg.addColorStop(1, '#ff4fa3'); c.lineWidth = 6; c.strokeStyle = '#0b0420'; c.strokeText('MIDNIGHT', 0, 0); c.fillStyle = lg; c.fillText('MIDNIGHT', 0, 0); c.font = 'italic 700 16px Inter, system-ui, sans-serif'; c.fillStyle = '#f9c80e'; c.fillText('A R C A D E', 30, 26); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 6; c.fillText(s, 0, 0); c.restore(); };
      lab('MIDNIGHT', 324, 512, '#ff4fa3'); lab('SYNTH', 178, 524, '#2de2e6'); lab('JACKPOT WHEEL', 410, 268, '#f9c80e'); lab('CASCADE', 336, 370, '#f9c80e', Math.PI / 2); lab('BONUS', 250, 680, '#f9c80e'); lab('SHOOT AGAIN', 237, 950, '#2de2e6');
      ['N', 'I', 'T', 'E'].forEach((l, i) => { c.font = '900 12px Inter, system-ui, sans-serif'; c.fillStyle = '#2de2e6'; c.textAlign = 'center'; c.fillText(l, 270 + i * 44, 128); }); },
    surface(c) { for (let y = 600; y < 1000; y += 30) for (let x = 0; x < 500; x += 30) { c.strokeStyle = '#404040'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, 28, 28); } },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, canvasTex } = K;
        /* the disco ball: a mirrored, faceted sphere on a rod, throwing coloured spots across the table */
        const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: .15, flatShading: true, envMapIntensity: 2.5 })); ball.position.copy(v3(DX, DY, .5)); scn.add(ball); X.disco = ball;
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .5, 6), X.chrome); rod.position.copy(v3(DX, DY, .75)); scn.add(rod);
        const spot = radial([[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]); X.spots = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spot, color: ['#ff4fa3', '#2de2e6', '#f9c80e', '#9d4edd'][i % 4], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.renderOrder = 3; scn.add(m); X.spots.push({ m, a: i * TAU / 14, r: 60 + (i % 4) * 45 }); }
        /* the jackpot wheel: a big upright wheel of six prizes behind the saucer */
        const wt = canvasTex(512, 512, (c, w) => { const m = w / 2; PRIZES.forEach((p, i) => { c.fillStyle = ['#ff4fa3', '#2de2e6', '#f9c80e', '#9d4edd', '#ff7a3d', '#3dff8a'][i]; c.beginPath(); c.moveTo(m, m); c.arc(m, m, m - 6, i * TAU / 6, (i + 1) * TAU / 6); c.fill(); c.save(); c.translate(m, m); c.rotate((i + .5) * TAU / 6); c.fillStyle = '#1a0f2e'; c.font = '900 30px Inter, system-ui, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(p.replace('DOUBLE SCORE', '2× SCORE'), m - 30, 0); c.restore(); }); c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.arc(m, m, m - 6, 0, TAU); c.stroke(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; c.fillStyle = '#fff'; c.beginPath(); c.arc(m + Math.cos(a) * (m - 6), m + Math.sin(a) * (m - 6), 8, 0, TAU); c.fill(); } });
        const H = T.holes[0], wg = new THREE.Group(); wg.position.copy(v3(H.x + 6, H.y - 48, .32)); wg.rotation.x = -.35; scn.add(wg); X.wheel = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .04, 48).rotateX(Math.PI / 2), [mat({ color: '#e0d0ff', metalness: .8, roughness: .3 }), mat({ map: wt, emissive: '#ffffff', emissiveMap: wt, emissiveIntensity: .4 }), mat({ color: '#e0d0ff' })]); wg.add(X.wheel);
        const ptr = new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 3), mat({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .6 })); ptr.position.set(0, .34, .03); ptr.rotation.z = Math.PI; wg.add(ptr); const st0 = new THREE.Mesh(new THREE.BoxGeometry(.04, .32, .04), X.chrome); st0.position.set(0, -.18, -.04); wg.add(st0);
        /* the dance floor lights under the glass, flashing to the beat */
        X.tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(26 * K.S, 26 * K.S).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }), 8 * 3); const m4 = new THREE.Matrix4(); let n = 0;
        for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) { m4.makeTranslation(K.wx(120 + x * 30 + 15), .006, K.wz(600 + y * 30 + 15)); X.tiles.setMatrixAt(n, m4); X.tiles.setColorAt(n++, new THREE.Color(0)); } X.tiles.renderOrder = 2; scn.add(X.tiles);
        const sign = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#0b0420'; c.fillRect(0, 0, w, h); c.font = 'italic 900 120px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fa3'; c.shadowBlur = 30; c.strokeStyle = '#ff4fa3'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, h * .8); for (let x = 0; x <= w; x += 32) c.lineTo(x, h * .8 - (20 + ((x * 13) % 70))); c.stroke(); c.shadowColor = '#2de2e6'; c.fillStyle = '#2de2e6'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2); });
        X.sign = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.1), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false })); X.sign.position.set(0, .8, -5.1); scn.add(X.sign); },
      update(K, T, st, X, f) { const t = st.t, ro = T.rotors[0], mb = st.mb === 'madness';
        X.disco.rotation.y = t * .8; X.spots.forEach((s, i) => { const a = s.a + t * (.5 + (mb ? .8 : 0)), r = s.r; s.m.position.set(K.wx(DX + Math.cos(a) * r), .012, K.wz(DY + 90 + Math.sin(a) * r * 1.6)); s.m.material.opacity = (.25 + .35 * f.pulse) * f.gi * (f.RM ? .4 : 1); });
        X.wheel.rotation.z = -(st.x.wheel || 0);
        const beat = Math.floor(f.bt), C = K.C1; for (let n = 0; n < 24; n++) { const on = f.RM ? .25 : ((n * 7 + beat * 3) % 5 === 0 ? 1 : .08) * (.4 + .6 * f.pulse); C.set(['#ff4fa3', '#2de2e6', '#f9c80e', '#9d4edd'][(n + beat) % 4]).multiplyScalar(on * (mb ? 1.6 : 1)); X.tiles.setColorAt(n, C); } X.tiles.instanceColor.needsUpdate = true;
        X.sign.material.color.setScalar(.7 + .3 * f.pulse + (mb ? .3 : 0)); } } };
  return d; })());
