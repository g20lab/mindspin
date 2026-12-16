/* ======================= SPACE COMMAND: a retro mission-control table (PINPRO table) =======================
   A chamfered, square-shouldered cabinet with a rocket on its pad. The launch tube fires the ball across the three FUEL lanes
   (skill shot on the lit one). Attack bumpers under the lanes, the NAV / COMMS / WEAPONS mission-select targets on the left
   with a side lane behind them, a 3-bank in front of the lane and a wall flipper below it. The Hyperspace ramp loops over
   itself; the radar channel with its spinner climbs the centre; the Docking Station saucer on the right locks balls; a 5-bank
   guards it. Missions raise your rank from Cadet to Admiral; both banks down starts Emergency multiball. */
PINPRO.def((() => {
  const RANKS = ['CADET', 'ENSIGN', 'LIEUTENANT', 'COMMANDER', 'CAPTAIN', 'ADMIRAL'], SCOPE = [245, 385];
  const d = { id: 'space', n: 'Space Command', groove: 'chiptune', pal: ['#ff8a1f', '#2ad1c9', '#ffd23e', '#e8413c', '#ffffff'], dmd: [1, .62, .2],
    voices: { bump: ['tri', 'marim'], bass: ['tuba', 'cbass'], chord: ['brass', 'organ'], lead: ['trumpet', 'brass'], arp: ['tri', 'marim'], bell: ['marim', 'bell'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'fuel',
    look: { cab: '#3a3e44', rail: '#d8dce0', rubber: '#e8413c', sling: '#ff8a1f', bumpCol: '#e8413c', capGlow: '#ffd23e', trim: '#ffd23e', sky: '#d8e8ff', ground: '#2a2010', rim: '#2ad1c9', key: '#fff4e0', floorGlow: .5, floorRough: .45, floorMetal: .25, flipper: '#f2ece0', apron: '#2a2e34', zoneSide: '#555',
      cap: (c, w) => { c.fillStyle = '#f2ece0'; c.fillRect(0, 0, w, w); c.fillStyle = '#e8413c'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? w * .16 : w * .38; c.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } c.fill(); c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, w / 2, w * .46, 0, TAU); c.stroke(); },
      slingTex: (c, w) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffd23e'; for (let i = -w; i < w * 2; i += 24) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 12, 0); c.lineTo(i + 12 + w, w); c.lineTo(i + w, w); c.fill(); } } },
    missions: [
      { n: 'FUEL THE ROCKET', how: 'Light F-U-E-L twice at the top lanes', start: E => {} },
      { n: 'HYPERSPACE JUMP', how: 'Shoot the Hyperspace ramp 3 times', start: E => {} },
      { n: 'DOCKING', how: 'Lock 2 balls in the Docking Station', start: E => { E.T.holes[0].lit = true; } },
      { n: 'RADAR SWEEP', how: 'Spin the radar 50 times', start: E => {} },
      { n: 'EMERGENCY', how: 'Drop both banks for Emergency multiball, then dock for jackpots', start: E => {} }],
    init(E) { E.st.x.rank = 0; E.st.x.locks = 0; E.st.x.rocket = 0; },
    build(K) { const T = K.T;
      K.cabinet([[10, 995], [10, 120], [90, 30], [410, 30], [496, 110], [496, 995]]);
      K.shooter(458, 140); T.gate.a = [458, 140]; T.gate.b = [496, 124];
      [225, 275, 325, 375].forEach(x => K.wall([[x, 72], [x, 110]], { k: 'post' })); ['F', 'U', 'E'].forEach((n, i) => K.lane('fuel', 250 + i * 50, 92, { name: n, col: '#ff8a1f' }));
      [[255, 170], [320, 160], [290, 228]].forEach(([x, y], i) => K.bumper(x, y, 20, { col: ['#e8413c', '#ff8a1f', '#ffd23e'][i], pts: 800 }));
      K.wall([[48, 128], [48, 380]]); ['NAV', 'COMMS', 'WEAPONS'].forEach((n, i) => K.stand('select', [58, 232 + i * 50], [58, 264 + i * 50], { name: n, col: ['#2ad1c9', '#ffd23e', '#e8413c'][i], pts: 2000, lamp: [18, 0] }));
      K.bank('bank3', [66, 398], [74, 486], 3, { col: '#2ad1c9', bonus: 15000 });
      K.flipper(22, 540, 1, 58);
      K.wall([[205, 330], [205, 440]]); K.wall([[285, 330], [285, 440]]); K.spinner('radar', [207, 396], [283, 396], { col: '#2ad1c9' });
      K.hole('dock', 420, 318, 20, { col: '#2ad1c9', eject: [-280, 330], hold: 1, lamp: [-34, 30], lampRot: -.8 });
      K.bank('bank5', [318, 592], [394, 498], 5, { col: '#ff8a1f', bonus: 25000 });
      K.ramp('hyperspace', [118, 470, 170, 522], [[144, 496], [140, 380], [128, 250], [140, 150], [190, 118], [234, 150], [222, 262], [184, 420], [112, 600], [78, 700], [106, 784]], 150, { style: 'wire', col: '#2ad1c9', pts: 12000 });
      
      
      /* the lower half: straight chamfered sides filled solid, rubber post arcs instead of slingshots, a guard flipper on the right wall, a launch tube on the left */
      const fl = K.mainFlippers(150, 325, 888); K.flipper(448, 640, -1, 54);
      K.lowerSide(0, { f: fl[0], lx: 76, ty: 760, top: [[10, 650], [12, 742]], col: '#2a2e34', kick: { name: 'LAUNCH TUBE', relaunch: true } }); K.lowerSide(1, { f: fl[1], lx: 399, ty: 760, top: [[458, 620], [455, 652], [440, 740]], col: '#2a2e34' });
      [[[120, 636], [130, 690], [146, 740]], [[355, 636], [345, 690], [329, 740]]].forEach(ps => { ps.forEach(([x, y]) => K.post(x, y, 9, { e: .9 })); K.wall(ps, { e: .95, k: 'rubber' }); }); K.centrePost();
      RANKS.forEach((r, i) => K.lamp('rank' + i, 160 + i * 34, 690, 8, i < 5 ? '#ffd23e' : '#ffffff', i === 5 ? 'star' : 'circle'));
      [0, 1].forEach(i => K.lamp('lock' + i, 392 + i * 22, 372, 7, '#2ad1c9')); K.lamp('emerg', 245, 560, 13, '#e8413c', 'star'); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'missionDone') { st.x.rank = Math.min(5, st.x.rank + 1); E.say('PROMOTED: ' + RANKS[st.x.rank], '#ffd23e', 28, 'BIG'); E.st.x.rocket = 1.5; }
      if (ev === 'skill') { st.x.rocket = 1.2; E.say('LAUNCH! SKILL SHOT', '#ff8a1f', 30); }
      if (ev === 'lanesAll' && o === 'fuel') { E.pts(20000, 300, 86, '#ff8a1f'); E.say('FUEL TANKS FULL', '#ff8a1f'); st.x.rocket = .8; if (mi === 0 && E.prog('fuel', 1, 2)) E.missionDone(60000); }
      if (ev === 'ramp' && o.id === 'hyperspace') { E.combo('hyper'); E.say('HYPERSPACE', '#2ad1c9'); st.fx.all = Math.max(st.fx.all, .5); T.holes[0].lit = true; if (mi === 1 && E.prog('hyper', 1, 3, 'JUMPS')) E.missionDone(75000); }
      if (ev === 'spin' && o.id === 'radar' && mi === 3 && E.prog('radar', 1, 50) && !st.mp.done) E.missionDone(70000);
      if (ev === 'hole' && o.id === 'dock') { E.combo('dock');
        if (st.mb === 'emergency') { E.jackpot(250000, o.x, o.y, 'DOCKING JACKPOT'); return; }
        if (o.lit) { st.x.locks++; o.lit = false; E.say('BALL ' + st.x.locks + ' DOCKED · HYPERSPACE TO RELIGHT', '#2ad1c9', 0, 'BIG'); if (st.x.locks >= 2) { st.x.locks = 0; o.lit = false; E.startMB('docking', 2, k => [420, 360, -200 - k * 120, 300]); if (mi === 2) E.missionDone(90000); } }
        else E.pts(5000, o.x, o.y, '#2ad1c9'); }
      if (ev === 'stand' && o.id === 'select') { o.lit = true; if (T.stands.filter(q => q.id === 'select').every(q => q.lit)) { T.stands.forEach(q => { q.lit = false; }); E.say('MISSION CONTROL: GO', '#ffd23e', 0, 'BIG'); E.pts(30000, 60, 300, '#ffd23e'); if (!st.mp.done) E.missionDone(40000); } }
      if (ev === 'bank') { const both = T.banks.every(bk => bk.tg.every(q => q.down)); st.x.banks = (st.x.banks || 0) | (o.id === 'bank3' ? 1 : 2);
        if (st.x.banks === 3 && !st.mb) { st.x.banks = 0; st.x.rocket = 2; E.startMB('emergency', 2, k => [k ? 380 : 200, 200, k ? -150 : 150, 200]); if (mi === 4) E.missionDone(120000); } else E.say(o.id === 'bank3' ? 'LEFT SHIELDS DOWN' : 'RIGHT SHIELDS DOWN', '#ff8a1f'); } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv();
      if (kind === 'ramp') { M.rise(0, 0, E.V('lead'), [0, 4, 7, 12, 7, 12, 16], g); return true; }   /* the fanfare climbs */
      if (kind === 'hole') { M.chordHere(E.V('chord'), { gain: 1.2, roll: false }); M.hit(0, g, E.V('bass'), -2, null, 1.3); return true; } return false; },
    step(dt, E) { const st = E.st; if (st.x.rocket > 0) st.x.rocket = Math.max(0, st.x.rocket - dt * .35); },
    lights(set, k, E) { const st = E.st, T = E.T; RANKS.forEach((r, i) => set('rank' + i, i < st.x.rank ? 1 : i === st.x.rank ? k.slow : 0)); [0, 1].forEach(i => set('lock' + i, i < st.x.locks ? 1 : T.holes[0].lit ? k.bl : 0)); set('emerg', st.mb === 'emergency' ? k.fast : (st.x.banks ? k.slow : 0)); },
    status: E => RANKS[E.st.x.rank || 0],
    /* the playfield: grey steel console plates with rivets, hazard stripes, a green radar scope, dials, switches and a launch gantry */
    art(c, T) { c.fillStyle = '#4a5058'; c.fillRect(0, 0, 500, 1000);
      for (let y = 0; y < 1000; y += 100) for (let x = 0; x < 500; x += 125) { const g = c.createLinearGradient(x, y, x + 125, y + 100); g.addColorStop(0, '#5c636c'); g.addColorStop(1, '#40464e'); c.fillStyle = g; c.fillRect(x + 2, y + 2, 121, 96); c.fillStyle = 'rgba(255,255,255,.35)'; [[6, 6], [117, 6], [6, 92], [117, 92]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a, y + b, 2.2, 0, TAU); c.fill(); }); }
      c.save(); c.translate(SCOPE[0], SCOPE[1]); c.fillStyle = '#071a10'; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fill(); c.strokeStyle = '#ffd23e'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(60,255,140,.55)'; c.lineWidth = 1.5; for (let r = 28; r < 112; r += 28) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-112, 0); c.lineTo(112, 0); c.moveTo(0, -112); c.lineTo(0, 112); c.stroke();
        c.fillStyle = 'rgba(60,255,140,.9)'; [[40, -60], [-70, 30], [55, 50], [-30, -80]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 3.5, 0, TAU); c.fill(); }); c.restore();
      const hazard = (x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#ffd23e'; c.fillRect(x, y, w, h); c.fillStyle = '#151515'; for (let i = -h; i < w + h; i += 18) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + 9, y); c.lineTo(x + i + 9 - h, y + h); c.lineTo(x + i - h, y + h); c.fill(); } c.restore(); };
      hazard(150, 600, 190, 14); hazard(12, 500, 36, 14); hazard(200, 300, 90, 10); hazard(380, 250, 76, 10);
      [[110, 845, '#ff8a1f'], [390, 845, '#2ad1c9']].forEach(([x, y, col]) => { c.fillStyle = '#202428'; c.beginPath(); c.arc(x, y, 26, 0, TAU); c.fill(); c.strokeStyle = '#d8dce0'; c.lineWidth = 3; c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y - 14); c.stroke(); for (let a = 0; a < 9; a++) { const q = Math.PI * (.8 + a * .175); c.beginPath(); c.moveTo(x + Math.cos(q) * 20, y + Math.sin(q) * 20); c.lineTo(x + Math.cos(q) * 24, y + Math.sin(q) * 24); c.stroke(); } });
      for (let i = 0; i < 8; i++) { const x = 180 + i * 18; c.fillStyle = '#202428'; c.fillRect(x, 640, 12, 22); c.fillStyle = i % 3 ? '#d8dce0' : '#e8413c'; c.fillRect(x + 3, i % 2 ? 643 : 652, 6, 7); }
      c.save(); c.translate(250, 818); c.font = '900 22px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#151515'; c.fillRect(-112, -18, 224, 36); c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.strokeRect(-112, -18, 224, 36); c.fillStyle = '#ffd23e'; c.fillText('SPACE COMMAND', 0, 2); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px "Courier New", monospace'; c.textAlign = 'center'; c.fillStyle = '#151515'; const w = c.measureText(s).width + 8; c.fillRect(-w / 2, -9, w, 12); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
      lab('HYPERSPACE', 144, 548, '#2ad1c9'); lab('RADAR', 245, 460, '#3cff8c'); lab('DOCKING', 412, 365, '#2ad1c9'); lab('SHIELDS', 360, 618, '#ff8a1f', -.9); lab('SHIELDS', 90, 448, '#2ad1c9', -Math.PI / 2); lab('NAV', 82, 252, '#2ad1c9'); lab('COMMS', 86, 302, '#ffd23e'); lab('WPN', 82, 352, '#e8413c'); lab('FUEL', 300, 124, '#ff8a1f'); lab('SHOOT AGAIN', 237, 950, '#3cff8c');
      ['F', 'U', 'E'].forEach((l, i) => { c.font = '900 13px "Courier New", monospace'; c.fillStyle = '#ffd23e'; c.textAlign = 'center'; c.fillText(l, 250 + i * 50, 66); }); },
    surface(c) { for (let y = 0; y < 1000; y += 100) for (let x = 0; x < 500; x += 125) { c.strokeStyle = '#303030'; c.lineWidth = 3; c.strokeRect(x + 2, y + 2, 121, 96); c.fillStyle = '#d0d0d0'; [[6, 6], [117, 6], [6, 92], [117, 92]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a, y + b, 2.5, 0, TAU); c.fill(); }); } },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, canvasTex } = K;
        /* the rocket on its pad, outside the top-right corner, with a launch glow under it */
        const R = new THREE.Group(); R.position.copy(v3(468, 46, .05)); scn.add(R); X.rocket = R; const white = mat({ color: '#f2ece0', roughness: .35, metalness: .2 }), red = mat({ color: '#e8413c', roughness: .4 });
        const body = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .62, 20), white); body.position.y = .36; body.castShadow = true; R.add(body); const nose = new THREE.Mesh(new THREE.ConeGeometry(.09, .22, 20), red); nose.position.y = .78; R.add(nose);
        for (let i = 0; i < 4; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(.02, .16, .12), red); const a = i * Math.PI / 2; fin.position.set(Math.cos(a) * .1, .1, Math.sin(a) * .1); fin.rotation.y = -a; R.add(fin); }
        const win = new THREE.Mesh(new THREE.CircleGeometry(.035, 16), mat({ color: '#2ad1c9', emissive: '#2ad1c9', emissiveIntensity: .8 })); win.position.set(0, .5, .101); R.add(win);
        X.flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,220,1)'], [.3, 'rgba(255,170,40,.8)'], [1, 'rgba(255,60,0,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.flame.scale.set(.25, .5, 1); X.flame.position.y = -.12; R.add(X.flame);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .05, 24), mat({ color: '#2a2e34', metalness: .6, roughness: .4 })); pad.position.copy(v3(468, 46, .025)); scn.add(pad);
        /* the radar sweep over the painted scope, and a dish on a mast beside the channel */
        const sw = canvasTex(256, 256, (c, w) => { const m = w / 2; for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(60,255,140,${(1 - i / 40) * .5})`; c.beginPath(); c.moveTo(m, m); c.arc(m, m, m, -i * .02 - .02, -i * .02); c.fill(); } });
        X.sweep = new THREE.Mesh(new THREE.CircleGeometry(112 * K.S, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sw, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.sweep.position.copy(v3(SCOPE[0], SCOPE[1], .01)); X.sweep.renderOrder = 3; scn.add(X.sweep);
        const dish = new THREE.Group(); dish.position.copy(v3(296, 322, 0)); scn.add(dish); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .3, 8), X.steel); mast.position.y = .15; dish.add(mast);
        X.dish = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 10, 0, TAU, 0, Math.PI / 3.2), mat({ color: '#e8e8e8', metalness: .5, roughness: .3, side: THREE.DoubleSide })); X.dish.position.y = .32; X.dish.rotation.x = Math.PI * .65; const dg = new THREE.Group(); dg.position.y = 0; dg.add(X.dish); dish.add(dg); X.dishG = dg;
        /* the Docking Station: a ring with clamps over the saucer */
        const H = T.holes[0], ring = new THREE.Group(); ring.position.copy(v3(H.x, H.y, .03)); scn.add(ring); X.dock = ring; const rm = mat({ color: '#d8dce0', metalness: .85, roughness: .25 });
        const tor = new THREE.Mesh(new THREE.TorusGeometry(.2, .022, 10, 32), rm); tor.rotation.x = Math.PI / 2; tor.position.y = .08; ring.add(tor); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, arm = new THREE.Mesh(new THREE.BoxGeometry(.03, .14, .03), rm); arm.position.set(Math.cos(a) * .2, .07, Math.sin(a) * .2); ring.add(arm); }
        X.dockL = new THREE.Mesh(new THREE.TorusGeometry(.2, .008, 6, 40), new THREE.MeshBasicMaterial({ color: '#2ad1c9', toneMapped: false })); X.dockL.rotation.x = Math.PI / 2; X.dockL.position.y = .1; ring.add(X.dockL);
        /* console beacons on the cabinet: rotating warning lights */
        X.beacons = [[22, 90], [478, 140]].map(([x, y]) => { const g = new THREE.Group(); g.position.copy(v3(x, y, .52)); scn.add(g); const m = mat({ color: '#e8413c', emissive: '#e8413c', emissiveIntensity: .3, transparent: true, opacity: .9 }); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .09, 16), m)); const L = new THREE.SpotLight('#ff4020', 0, 2.5, .5, .6); L.position.set(0, .05, 0); L.target.position.set(1, -.3, 0); g.add(L); g.add(L.target); return { g, m, L }; });
        const sky = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05060c'); g.addColorStop(1, '#1a2a40'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${Math.random()})`; c.fillRect(Math.random() * w, Math.random() * h * .8, 1.5, 1.5); } c.fillStyle = '#0a0c10'; [[180, 150], [520, 200], [840, 120]].forEach(([x, hh]) => { c.fillRect(x - 6, h - hh, 12, hh); for (let y = h - hh; y < h; y += 14) { c.fillRect(x - 18, y, 36, 2); } }); });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t, r = st.x.rocket || 0, rad = T.spins[0];
        X.rocket.position.y = .05 + Math.max(0, r - .4) * .35 + (r > 0 ? Math.sin(t * 40) * .004 : 0); X.flame.visible = r > 0; X.flame.scale.set(.25 + r * .15, .4 + r * .5 + Math.sin(t * 30) * .05, 1);
        X.sweep.rotation.y = -t * (1.2 + Math.min(6, Math.abs(rad.w) * .2)); X.dishG.rotation.y = rad.ang * .3 + t * .4;
        const H = T.holes[0]; X.dockL.material.color.set('#2ad1c9').multiplyScalar((H.lit ? .6 + .6 * Math.sin(t * 6) : .15) + H.fl * 3); X.dock.rotation.y = t * .2;
        const em = st.mb === 'emergency' || st.mb === 'docking'; X.beacons.forEach((q, i) => { q.g.rotation.y = t * 5 + i; q.m.emissiveIntensity = em ? 1.5 : .2; q.L.intensity = em ? 4 : 0; }); } } };
  return d; })());
