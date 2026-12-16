/* ======================= ORBITAL REACTOR: a chrome power plant that builds charge (PINPRO table) =======================
   A tall pressure-vessel dome. In the middle the reactor itself: four steel blades turning around a sealed core that only opens
   when the charge reaches 100%. Four charging targets in front of it, a moving barrier sweeping across them. Left: an
   acceleration chamber (boost tube) up the orbit and the containment magnet that catches the ball and fires it at the reactor.
   Right: the turbine channel with its spinner. Two energy-transfer ramps; a diverter on the Transfer ramp sends the ball either
   to the left inlane or straight down into the reactor blades. Fuel-rod bumpers at the top. Full charge + the core = Overload
   multiball; core shots during it are chain-reaction jackpots that double. Only two flippers: the reactor is the star. */
PINPRO.def((() => {
  const RX = 250, RY = 330;
  const d = { id: 'reactor', n: 'Orbital Reactor', groove: 'techno', pal: ['#36c6ff', '#ffb020', '#d8e2ee', '#ff4b3e', '#7dff6a'], dmd: [.45, .85, 1],
    voices: { bump: ['stab', 'steel'], bass: ['acid', 'reese', 'cbass'], chord: ['organ', 'pad'], lead: ['acid', 'lead'], arp: ['arp', 'steel'], bell: ['steel', 'bell'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'rod',
    look: { cab: '#1c2026', rail: '#e8eef6', rubber: '#ffb020', sling: '#36c6ff', bumpCol: '#ffb020', capGlow: '#ffb020', trim: '#d8e2ee', sky: '#c8dcff', ground: '#101418', rim: '#36c6ff', key: '#f0f6ff', floorGlow: .42, floorRough: .28, floorMetal: .55, flipper: '#e8eef6', apron: '#22272e', postRubber: 'black',
      cap: (c, w) => { c.fillStyle = '#2a2e34'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffb020'; c.beginPath(); c.arc(w / 2, w / 2, w * .1, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; c.beginPath(); c.moveTo(w / 2 + Math.cos(a - .5) * w * .16, w / 2 + Math.sin(a - .5) * w * .16); c.arc(w / 2, w / 2, w * .42, a - .5, a + .5); c.lineTo(w / 2 + Math.cos(a + .5) * w * .16, w / 2 + Math.sin(a + .5) * w * .16); c.fill(); } },
      slingTex: (c, w) => { c.fillStyle = '#8a96a6'; c.fillRect(0, 0, w, w); c.strokeStyle = '#c8d2de'; c.lineWidth = 3; for (let y = 0; y < w; y += 14) for (let x = 0; x < w; x += 14) { c.beginPath(); c.moveTo(x + 3, y + ((x / 14) % 2 ? 10 : 3)); c.lineTo(x + 11, y + ((x / 14) % 2 ? 3 : 10)); c.stroke(); } } },
    missions: [
      { n: 'START-UP', how: 'Hit all four charging targets', start: E => { E.T.stands.forEach(q => { if (q.id === 'charge') q.lit = true; }); } },
      { n: 'TURBINE SPIN-UP', how: 'Spin the turbine 30 times', start: E => {} },
      { n: 'CONTAINMENT', how: 'Coolant ramp lights the magnet: get caught twice', start: E => { E.T.mags[0].lit = true; } },
      { n: 'ENERGY TRANSFER', how: 'Shoot the Transfer ramp 3 times', start: E => {} },
      { n: 'OVERLOAD', how: 'Charge to 100%, shoot the core: chain-reaction jackpots', start: E => { E.st.x.ch = Math.max(E.st.x.ch || 0, 50); } }],
    init(E) { E.st.x.ch = 0; E.st.x.div = 0; E.st.x.chain = 0; },
    build(K) { const T = K.T, cx = 253, rx = 243, cy = 250, ry = 238;
      K.cabinet([[10, 995], [10, cy], ...K.arc(0, 0, 1, Math.PI, Math.PI * 2, 26).slice(1).map(([x, y]) => [cx + x * rx, cy + y * ry]), [496, 995]]);
      K.shooter(458, 270); T.gate.a = [458, 270]; T.gate.b = [496, 254];
      [160, 220, 280, 340].forEach(x => K.wall([[x, 52 + Math.abs(x - 250) * .25], [x, 96 + Math.abs(x - 250) * .25]], { k: 'post' })); ['R', 'O', 'D'].forEach((n, i) => K.lane('rod', 190 + i * 60, 82 + (i === 1 ? -6 : 8), { name: n, col: '#ffb020' }));
      [[106, 196], [152, 150], [150, 246]].forEach(([x, y]) => K.bumper(x, y, 19, { col: '#ffb020', pts: 700 }));
      K.rotor('reactor', RX, RY, 78, 4, { kind: 'blades', r0: 26, w: .8, hub: 24, col: '#d8e2ee', pts: 1000 });
      K.hole('core', RX, RY, 20, { lit: false, col: '#36c6ff', eject: [0, 700], hold: 1.1, noModel: true, lamp: [0, 108] });
      [[168, 432], [212, 458], [288, 458], [332, 432]].forEach(([x, y]) => { const a = Math.atan2(y - RY, x - RX) + Math.PI / 2, dx = Math.cos(a) * 15, dy = Math.sin(a) * 15; K.stand('charge', [x - dx, y - dy], [x + dx, y + dy], { col: '#36c6ff', pts: 2500, lamp: [(x - RX) * .2, (y - RY) * .2] }); });
      K.mover('barrier', [196, 520], [304, 520], 52, .28, { col: '#ff4b3e', pts: 1500 });
      K.wall([[56, 260], [56, 440]]); K.gate('valve', [10, 470], [52, 512], { oneway: 'up', col: '#36c6ff' });   /* a one-way valve: shots go up the accelerator, the ball coming down is turned to the inlane */ K.boost('chamber', [14, 290, 54, 470], [0, -1], { col: '#36c6ff', k: 1.45 }); K.magnet('contain', 96, 430, 34, { fling: [520, -1150], name: 'CONTAINMENT' });
      K.wall([[364, 290], [364, 410]]); K.wall([[424, 290], [424, 410]]); K.spinner('turbine', [366, 352], [422, 352], { col: '#ffb020' });
      K.bumper(392, 196, 18, { col: '#ff4b3e', pts: 900 });
      K.ramp('transfer', [328, 478, 382, 530], [[355, 504], [350, 400], [330, 300], [330, 200], [300, 120], [230, 104], [160, 120], [110, 200], [96, 330], [84, 560], [74, 700], [110, 784]], 150, { style: 'acrylic', col: '#36c6ff', pts: 10000, opacity: .26 });
      K.ramp('coolant', [112, 520, 164, 572], [[138, 546], [140, 440], [150, 330], [190, 250], [250, 218], [310, 250], [380, 300], [404, 420], [404, 600], [365, 784]], 120, { style: 'wire', col: '#7dff6a', pts: 9000 });
      
      
      /* the lower half: curved vessel sides filled solid, two steel piston kickers set high, containment magnets that catch the ball in the outlanes */
      const fl = K.mainFlippers(155, 320, 895);
      const sl = K.lowerSide(0, { f: fl[0], lx: 80, ty: 770, top: [[10, 590], [16, 680], [30, 740]], col: '#22272e' }), sr = K.lowerSide(1, { f: fl[1], lx: 395, ty: 770, top: [[458, 590], [452, 680], [440, 740]], col: '#22272e' });
      K.sling([104, 604], [142, 716], [104, 716], 0, { style: 'bar', col: '#36c6ff', kick: .55 }); K.sling([371, 604], [333, 716], [371, 716], 1, { style: 'bar', col: '#36c6ff', kick: .55 });
      [[sl, 'saveL'], [sr, 'saveR']].forEach(([q, id]) => K.magnet(id, (q.S0[0] + q.O0[0]) / 2 + (q.S1[0] - q.S0[0]) * .45, (q.S0[1] + q.O0[1]) / 2 + (q.S1[1] - q.S0[1]) * .45, 32, { lit: true, fling: [q.dir[0] * 1550, q.dir[1] * 1550], name: 'CONTAINMENT SAVE' })); K.centrePost();
      for (let i = 0; i < 10; i++) K.lamp('ch' + i, 160 + i * 20, 640, 6, i < 6 ? '#36c6ff' : i < 9 ? '#ffb020' : '#ff4b3e', i === 9 ? 'star' : 'circle');
      K.lamp('div', 270, 560, 9, '#7dff6a', 'arrow', -.3); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi, core = T.holes[0], ch = n => { if (core.lit) return; const was = Math.floor(st.x.ch / 25); st.x.ch = Math.min(100, st.x.ch + n); const now = Math.floor(st.x.ch / 25); if (now > was) { E.bandUp(); E.say(now >= 4 ? 'CORE CRITICAL · SHOOT THE CORE' : 'REACTOR ' + now * 25 + '%', now >= 4 ? '#ff4b3e' : '#36c6ff', now >= 4 ? 30 : 0); E.snd('boost'); } if (st.x.ch >= 100) core.lit = true; };
      if (ev === 'stand' && o.id === 'charge') { ch(3); if (o.lit) { o.lit = false; if (mi === 0 && T.stands.every(q => !q.lit)) E.missionDone(60000); } }
      if (ev === 'rotor') ch(.6); if (ev === 'bump') ch(.6); if (ev === 'mover') ch(2);
      if (ev === 'spin' && o.id === 'turbine') { ch(.25); if (mi === 1 && E.prog('turb', 1, 30) && !st.mp.done) E.missionDone(70000); }
      if (ev === 'ramp') { ch(5); T.mags.forEach(m => { if (m.id !== 'contain' && !m.lit) { m.lit = true; E.say('OUTLANE MAGNETS ON', '#7dff6a'); } }); if (o.id === 'coolant') { T.mags[0].lit = true; E.say('MAGNET ENERGISED', '#7dff6a'); } if (o.id === 'transfer' && mi === 3 && E.prog('xfer', 1, 3, 'TRANSFER')) E.missionDone(80000); }
      if (ev === 'rampEnd' && o.id === 'transfer') { st.x.div ^= 1; if (st.x.div) { E.toFloor(b, RX, RY - 110, 0, 240); E.say('DIVERTED INTO THE REACTOR', '#7dff6a'); return true; } }
      if (ev === 'mag' && o.id !== 'contain') { E.say('SAVED BY THE MAGNET', '#7dff6a', 0, 'BIG'); return; } if (ev === 'magOut' && o.id !== 'contain') return; if (ev === 'mag') { ch(4); if (mi === 2 && E.prog('mag', 1, 2, 'CONTAINED')) E.missionDone(75000); }
      if (ev === 'hole' && o.id === 'core') { st.x.ch = 0; core.lit = false;
        if (st.mb === 'overload') { st.x.chain = st.t - (st.x.chainT || -99) < 12 ? st.x.chain + 1 : 1; st.x.chainT = st.t; E.jackpot(100000 * Math.pow(2, st.x.chain - 1), RX, RY, 'CHAIN REACTION ×' + Math.pow(2, st.x.chain - 1)); core.lit = true; }
        else { E.startMB('overload', 2, k => [k ? 380 : 120, 230, k ? -180 : 180, 260]); core.lit = true; if (mi === 4) E.missionDone(120000); } }
      if (ev === 'mbEnd' && o === 'overload') { core.lit = false; st.x.chain = 0; } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv();
      if (kind === 'rotor') { M.hit([0, 3, 5, 7][i % 4], g, E.V('bass'), -1, null, .9); return true; } return false; },
    step(dt, E) { const T = E.T, st = E.st, c = (st.x.ch || 0) / 100; T.rotors[0].w = .7 + c * 1.6 + (st.mb === 'overload' ? 1.2 : 0); T.movers[0].speed = .28 + c * .3; },
    lights(set, k, E) { const st = E.st, c = st.x.ch || 0; for (let i = 0; i < 10; i++) set('ch' + i, c >= (i + 1) * 10 ? 1 : c > i * 10 ? k.bl : .05); set('div', st.x.div ? 0 : k.slow); set('hole:core', E.T.holes[0].lit ? k.fast : 0); },
    status: E => 'CORE ' + Math.round(E.st.x.ch || 0) + '%',
    /* the playfield: diamond-plate steel, the reactor pit with Cherenkov blue, pipework, valves and pressure gauges */
    art(c, T) { c.fillStyle = '#5a636e'; c.fillRect(0, 0, 500, 1000);
      for (let y = 0; y < 1000; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 500; x += 16) { c.save(); c.translate(x, y); c.rotate((y / 16) % 2 ? .6 : -.6); c.fillStyle = 'rgba(210,220,232,.22)'; c.fillRect(-5, -1.3, 10, 2.6); c.restore(); }
      const pit = c.createRadialGradient(RX, RY, 10, RX, RY, 120); pit.addColorStop(0, '#bff0ff'); pit.addColorStop(.25, '#1aa8ff'); pit.addColorStop(.7, '#062a50'); pit.addColorStop(1, 'rgba(6,20,40,0)'); c.fillStyle = pit; c.beginPath(); c.arc(RX, RY, 120, 0, TAU); c.fill();
      c.strokeStyle = '#ffb020'; c.lineWidth = 7; c.setLineDash([18, 12]); c.beginPath(); c.arc(RX, RY, 100, 0, TAU); c.stroke(); c.setLineDash([]); c.strokeStyle = '#1c2026'; c.lineWidth = 3; c.beginPath(); c.arc(RX, RY, 106, 0, TAU); c.stroke();
      const pipe = (pts, w, col) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#1c2026'; c.lineWidth = w + 4; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = w * .25; c.stroke(); };
      pipe([[30, 600], [30, 560], [180, 560], [180, 600]], 10, '#8a96a6'); pipe([[470, 620], [440, 620], [440, 560], [320, 560]], 10, '#8a96a6'); pipe([[250, 450], [250, 600]], 12, '#36c6ff'); pipe([[120, 300], [150, 360], [168, 432]], 7, '#ffb020'); pipe([[380, 300], [350, 360], [332, 432]], 7, '#ffb020');
      [[30, 560], [180, 560], [440, 560]].forEach(([x, y]) => { c.fillStyle = '#e8413c'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.strokeStyle = '#1c2026'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); });
      [[110, 850], [390, 850]].forEach(([x, y], i) => { c.fillStyle = '#f2f2ea'; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill(); c.strokeStyle = '#1c2026'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#e8413c'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 18, Math.PI * .1, Math.PI * .4); c.stroke(); c.strokeStyle = '#1c2026'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(-.8 - i) * 16, y + Math.sin(-.8 - i) * 16); c.stroke(); });
      c.save(); c.translate(250, 812); c.font = '900 26px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const lg = c.createLinearGradient(0, -14, 0, 14); lg.addColorStop(0, '#ffffff'); lg.addColorStop(.5, '#9aa8b8'); lg.addColorStop(1, '#e8eef6'); c.strokeStyle = '#1c2026'; c.lineWidth = 5; c.strokeText('ORBITAL REACTOR', 0, 0); c.fillStyle = lg; c.fillText('ORBITAL REACTOR', 0, 0); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#1c2026'; const w = c.measureText(s).width + 8; c.fillRect(-w / 2, -9, w, 12); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
      lab('TRANSFER', 355, 548, '#36c6ff'); lab('COOLANT', 138, 594, '#7dff6a'); lab('TURBINE', 394, 428, '#ffb020'); lab('ACCELERATOR', 34, 380, '#36c6ff', -Math.PI / 2); lab('MAGNET', 96, 476, '#7dff6a'); lab('CHARGE', 250, 625, '#36c6ff'); lab('SHOOT AGAIN', 237, 950, '#7dff6a'); },
    surface(c) { for (let y = 0; y < 1000; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 500; x += 16) { c.save(); c.translate(x, y); c.rotate((y / 16) % 2 ? .6 : -.6); c.fillStyle = '#d8d8d8'; c.fillRect(-5, -1.5, 10, 3); c.restore(); } },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, tube, S } = K;
        /* the reactor vessel: a chrome ring wall around the blades, the core sphere, a glow, coolant pipes */
        const ring = new THREE.Mesh(new THREE.TorusGeometry(100 * S, .03, 12, 64), X.chrome); ring.rotation.x = Math.PI / 2; ring.position.copy(v3(RX, RY, .03)); scn.add(ring);
        X.coreM = new THREE.MeshPhysicalMaterial({ color: '#bff0ff', emissive: '#36c6ff', emissiveIntensity: 1, roughness: .1, transmission: .4, thickness: .3, clearcoat: 1 }); X.core = new THREE.Mesh(new THREE.SphereGeometry(.12, 32, 20), X.coreM); X.core.position.copy(v3(RX, RY, .18)); scn.add(X.core);
        X.cage = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 1), new THREE.MeshBasicMaterial({ color: '#d8e2ee', wireframe: true, transparent: true, opacity: .55 })); X.cage.position.copy(X.core.position); scn.add(X.cage);
        X.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(120,220,255,.5)'], [1, 'rgba(0,120,255,0)']]), color: '#36c6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.glow.position.copy(X.core.position); X.glow.scale.setScalar(1.2); scn.add(X.glow);
        X.cl = new THREE.PointLight('#36c6ff', 0, 3, 2); X.cl.position.copy(v3(RX, RY, .35)); scn.add(X.cl);
        /* cooling towers behind the top of the cabinet, venting */
        X.towers = [[-2.3, -5.2], [2.3, -5.2]].map(([x, z]) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(.3, .42, 1.1, 32, 1, true), mat({ color: '#9aa4b0', roughness: .7, side: THREE.DoubleSide })); g.position.set(x, .55, z); scn.add(g);
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false })); s.position.set(x, 1.6, z); s.scale.set(1.2, .9, 1); scn.add(s); return s; });
        /* the acceleration chamber: a clear tube over the left orbit, with rings */
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 180 * S, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfefff', roughness: .05, transmission: .85, thickness: .05, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); tb.rotation.x = Math.PI / 2; tb.position.copy(v3(33, 380, .11)); tb.renderOrder = 4; scn.add(tb);
        X.trings = [0, 1, 2, 3, 4].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(.135, .012, 8, 24), new THREE.MeshBasicMaterial({ color: '#36c6ff', toneMapped: false })); r.position.copy(v3(33, 300 + i * 40, .11)); scn.add(r); return r; });
        /* the containment magnet: a copper coil stack */
        const M = T.mags[0], coil = new THREE.Group(); coil.position.copy(v3(M.x, M.y, 0)); scn.add(coil); const cu = mat({ color: '#c87a3a', metalness: .9, roughness: .3 }); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.09, .018, 8, 24), cu); t.rotation.x = Math.PI / 2; t.position.y = .02 + i * .03; coil.add(t); } X.coil = coil;
        X.magL = new THREE.Mesh(new THREE.CircleGeometry(.09, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7dff6a', transparent: true, blending: THREE.AdditiveBlending })); X.magL.position.y = .14; coil.add(X.magL);
        /* the turbine: a fan in a housing above the turbine channel, driven by the spinner */
        const tg = new THREE.Group(); tg.position.copy(v3(394, 352, .26)); scn.add(tg); X.fan = new THREE.Group(); tg.add(X.fan); for (let i = 0; i < 7; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(.11, .006, .03), X.steel); bl.position.x = .06; bl.rotation.x = .4; const p = new THREE.Group(); p.rotation.y = i * TAU / 7; p.add(bl); X.fan.add(p); }
        const hs = new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 8, 32), X.chrome); hs.rotation.x = Math.PI / 2; tg.add(hs);
        /* the diverter flap where the Transfer ramp comes down the left side */
        X.div = new THREE.Mesh(new THREE.BoxGeometry(.18, .015, .05), mat({ color: '#7dff6a', emissive: '#7dff6a', emissiveIntensity: .6 })); X.div.position.copy(v3(110, 200, 140 * S + .05)); scn.add(X.div); },
      update(K, T, st, X, f) { const t = st.t, c = (st.x.ch || 0) / 100, core = T.holes[0], crit = core.lit, ov = st.mb === 'overload';
        const p = crit ? .5 + .5 * Math.sin(t * (ov ? 14 : 8)) : 0; X.coreM.emissiveIntensity = .6 + c * 2.2 + p * 2 + core.fl * 4; X.core.scale.setScalar(1 + c * .25 + p * .12); X.coreM.emissive.set(crit ? (p > .5 ? '#ff4b3e' : '#36c6ff') : '#36c6ff');
        X.cage.rotation.y = -T.rotors[0].a * .5; X.cage.visible = !crit; X.glow.scale.setScalar(.8 + c * 1.2 + p * .6); X.glow.material.color.set(crit && p > .5 ? '#ff4b3e' : '#36c6ff'); X.cl.intensity = (c * 3 + p * 4) * (f.RM ? .6 : 1);
        X.towers.forEach((s, i) => { s.position.y = 1.6 + ((t * .25 + i * .3) % 1) * .6; s.material.opacity = .5 * (1 - ((t * .25 + i * .3) % 1)) * (.4 + c); });
        X.trings.forEach((r, i) => r.material.color.set('#36c6ff').multiplyScalar(.3 + Math.max(0, Math.sin(t * 9 - i * 1.2)) * (1 + T.boosts[0].fl * 3) * f.gi));
        X.coil.rotation.y = t * (T.mags[0].lit ? 2 : .2); X.magL.material.opacity = T.mags[0].lit ? .4 + .4 * Math.sin(t * 6) : .05 + T.mags[0].fl;
        X.fan.rotation.y += T.spins[0].w * .02 + .01; X.div.rotation.y = st.x.div ? .7 : -.7; } } };
  return d; })());
