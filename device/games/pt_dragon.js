/* ======================= DRAGON VOLCANO: wake the dragon, ride the lava (PINPRO table, rebuilt Dec 2026) =======================
   A volcano-shaped cabinet: steep shoulders up to a flat crater rim. In the crater, the volcano saucer: when it erupts it pours the
   ball down the Lava Flow ramp. Three dragon eggs in a nest in the middle, the dragon's tail sweeping across below them, a 5-bank
   of dragon scales on the right diagonal, the castle gate guarding the hoard saucer, two flame spinners on the orbits, fire-rock
   bumpers, a rising dragon-tooth post between the flippers and fire-pot slingshots. Missions: AWAKEN THE EGGS · DRAGON SCALES ·
   ERUPTION · THE HOARD · DRAGONFIRE (multiball). */
PINPRO.def((() => {
  const d = { id: 'dragon', n: 'Dragon Volcano', groove: 'maqsum', pal: ['#ff5a1f', '#ffc93c', '#c0201a', '#7a3cff', '#ffffff'], dmd: [1, .45, .15],
    voices: { bump: ['koto', 'marim'], bass: ['cello', 'cbass'], chord: ['strings', 'choir'], lead: ['oboe', 'flute'], arp: ['koto', 'harp'], bell: ['bell', 'koto'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'fire',
    look: { cab: '#1a0806', rail: '#e8c8a0', rubber: '#ffc93c', sling: '#ff5a1f', bumpCol: '#c0201a', capGlow: '#ff5a1f', trim: '#ffc93c', sky: '#ff9a5a', ground: '#200400', rim: '#ff5a1f', key: '#ffe8d0', floorGlow: .5, floorRough: .6, floorMetal: .05, flipper: '#f8e8d8', apron: '#1a0806', postRubber: 'black',
      cap: (c, w) => { c.fillStyle = '#2a0a04'; c.fillRect(0, 0, w, w); c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(w / 2, w / 2); let x = w / 2, y = w / 2; for (let k = 0; k < 4; k++) { x += Math.cos(i * .7 + k) * 14; y += Math.sin(i * .7 + k * 1.3) * 14; c.lineTo(x, y); } c.stroke(); } } },
    missions: [
      { n: 'AWAKEN THE EGGS', how: 'Hit all three dragon eggs', start: E => { E.T.stands.forEach(q => { if (q.id === 'egg') q.lit = true; }); } },
      { n: 'DRAGON SCALES', how: 'Knock down all five scales', start: E => {} },
      { n: 'ERUPTION', how: 'Make the volcano erupt twice', start: E => {} },
      { n: 'THE HOARD', how: 'Open the castle gate, then raid the hoard twice', start: E => {} },
      { n: 'DRAGONFIRE', how: 'Spin the flames 40 times: Dragonfire multiball', start: E => { E.st.x.fire = 0; } }],
    init(E) { E.st.x.heat = 0; E.st.x.fire = 0; },
    build(K) { const T = K.T;
      K.cabinet([[10, 995], [10, 270], [150, 40], [350, 40], [496, 270], [496, 995]]);
      K.shooter(458, 300); T.gate.a = [458, 300]; T.gate.b = [496, 284];
      /* the crater: rim walls with the volcano saucer inside, its mouth open to the bottom */
      K.wall([[196, 92], [196, 150], [220, 176]]); K.wall([[304, 92], [304, 150], [280, 176]]); K.hole('volcano', 250, 122, 20, { col: '#ff5a1f', hold: 1.4, lit: false, lamp: [0, 66] });
      ['F', 'I', 'R', 'E'].forEach((n, i) => K.lane('fire', [120, 160, 340, 380][i], [150, 110, 110, 150][i], { name: n, col: '#ffc93c' }));
      [[120, 250], [168, 214], [160, 296]].forEach(([x, y]) => K.bumper(x, y, 19, { col: '#c0201a', pts: 800 }));   /* fire rocks */
      [[222, 330], [250, 314], [278, 330]].forEach(([x, y], i) => K.stand('egg', [x - 12, y + 6], [x + 12, y + 6], { col: ['#7a3cff', '#3cd0ff', '#3cff8a'][i], pts: 2500, lamp: [0, 16] }));
      K.mover('tail', [170, 430], [330, 430], 46, .3, { col: '#3cff8a', pts: 2000 });
      K.bank('scales', [318, 232], [402, 340], 5, { col: '#3cff8a', bonus: 25000 });
      K.gate('castle', [372, 380], [430, 380], { col: '#ffc93c' }); K.hole('hoard', 402, 412, 18, { col: '#ffc93c', hold: 1.2, eject: [-240, 380], lit: false, lamp: [-26, 28], lampRot: -.8 });
      K.spinner('flameL', [40, 360], [92, 360], { col: '#ff5a1f' }); K.spinner('flameR', [100, 470], [150, 470], { col: '#ffc93c' });
      K.ramp('lava', null, [[250, 140], [300, 230], [340, 300], [300, 400], [380, 520], [400, 640], [361, 784]], 120, { style: 'acrylic', col: '#ff5a1f', pts: 9000, opacity: .38 });
      K.ramp('wing', [326, 488, 378, 540], [[352, 514], [350, 430], [420, 300], [430, 200], [380, 120], [250, 90], [120, 130], [70, 260], [60, 520], [112, 784]], 140, { style: 'wire', col: '#ffc93c', pts: 10000 });
      /* the lower half: rocky sides filled solid, fire-pot slingshots set high, phoenix kickbacks, the dragon's tooth between the flippers */
      const fl = K.mainFlippers(152, 323, 893);
      K.lowerSide(0, { f: fl[0], lx: 80, ty: 772, top: [[10, 560], [30, 620], [18, 690], [34, 752]], col: '#2a120a', kick: { name: 'PHOENIX' } }); K.lowerSide(1, { f: fl[1], lx: 395, ty: 772, top: [[458, 560], [440, 620], [452, 690], [440, 752]], col: '#2a120a', kick: { name: 'PHOENIX' } });
      K.bumper(116, 616, 16, { col: '#ff5a1f', pts: 500, pot: true }); K.bumper(359, 616, 16, { col: '#ff5a1f', pts: 500, pot: true });
      K.centrePost();
      for (let i = 0; i < 5; i++) K.lamp('heat' + i, 196 + i * 21, 520, 7, i < 3 ? '#ffc93c' : '#ff5a1f'); K.lamp('dragonfire', 250, 580, 13, '#ff5a1f', 'star'); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi, heat = n => { st.x.heat = Math.min(5, st.x.heat + n); if (st.x.heat >= 5) { T.holes[0].lit = true; } };
      if (ev === 'stand' && o.id === 'egg' && o.lit) { o.lit = false; E.say('AN EGG CRACKS', o.col); heat(1); if (T.stands.every(q => !q.lit)) { E.say('THE DRAGON WAKES', '#ff5a1f', 0, 'BIG'); E.pts(40000, 250, 320, '#ff5a1f'); if (mi === 0) E.missionDone(60000); E.later(3, () => T.stands.forEach(q => { q.lit = true; })); } }
      if (ev === 'bank' && o.id === 'scales') { T.gates[0].open = true; T.holes[1].lit = true; E.say('CASTLE GATE OPEN', '#ffc93c', 0, 'BIG'); heat(2); if (mi === 1) E.missionDone(70000); }
      if (ev === 'bump') heat(.15); if (ev === 'ramp') { heat(1); E.combo(o.id); }
      if (ev === 'hole' && o.id === 'volcano') { st.x.heat = 0; E.say('ERUPTION!', '#ff5a1f', 32, 'BIG'); E.big(2.5); st.x.erupt = 1.5; if (mi === 2 && E.prog('erupt', 1, 2)) E.missionDone(80000); }
      if (ev === 'holeOut' && o.id === 'volcano') { E.toRamp(b, 0, 0, E.H0 * 1.4); return true; }   /* the eruption pours the ball down the Lava Flow */
      if (ev === 'hole' && o.id === 'hoard') { if (st.mb === 'dragonfire') { E.jackpot(250000, o.x, o.y, 'HOARD JACKPOT'); return; } E.pts(30000, o.x, o.y, '#ffc93c'); E.say('GOLD FROM THE HOARD', '#ffc93c'); if (mi === 3 && E.prog('hoard', 1, 2)) { E.missionDone(90000); T.gates[0].open = false; o.lit = false; } }
      if (ev === 'spin') { st.x.fire++; if (mi === 4 && st.x.fire >= 40 && !st.mb) { st.x.fire = 0; T.holes[1].lit = true; T.gates[0].open = true; E.startMB('dragonfire', 2, k => [k ? 380 : 120, 200, k ? -150 : 150, 200]); E.missionDone(120000); } }
      if (ev === 'mbEnd') { T.gates[0].open = false; } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv(); if (kind === 'hole') { M.chordHere(E.V('chord'), { gain: 1.3, roll: true, oct: -1 }); M.hit(0, g, E.V('bass'), -2, null, 1.5); return true; } return false; },
    step(dt, E) { const st = E.st; if (st.x.erupt > 0) st.x.erupt = Math.max(0, st.x.erupt - dt * .5); E.T.movers[0].speed = .3 + (st.x.heat || 0) * .06; },
    lights(set, k, E) { const st = E.st; for (let i = 0; i < 5; i++) set('heat' + i, st.x.heat > i ? 1 : st.x.heat > i - 1 ? k.bl * (st.x.heat - i + 1) : .05); set('dragonfire', st.mb ? k.fast : st.mi === 4 ? Math.min(1, st.x.fire / 40) : 0); set('hole:volcano', E.T.holes[0].lit ? k.fast : 0); },
    status: E => 'HEAT ' + Math.floor(E.st.x.heat || 0) + '/5',
    /* the playfield: cooled black basalt with glowing lava cracks, ash, the dragon's coiled silhouette in ember red, the crater glow */
    art(c, T) { c.fillStyle = '#1a0a06'; c.fillRect(0, 0, 500, 1000);
      for (let i = 0; i < 140; i++) { const x = Math.random() * 500, y = Math.random() * 1000, r = 10 + Math.random() * 40; c.fillStyle = `rgba(${40 + Math.random() * 20},${20 + Math.random() * 10},10,.5)`; c.beginPath(); c.ellipse(x, y, r, r * .6, Math.random() * 3, 0, TAU); c.fill(); }
      const crack = (x, y, n, w) => { c.strokeStyle = '#ff6a1a'; c.lineWidth = w; c.shadowColor = '#ff3a00'; c.shadowBlur = 8; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < n; k++) { x += (Math.random() - .5) * 50; y += 18 + Math.random() * 24; c.lineTo(x, y); } c.stroke(); c.shadowBlur = 0; };
      for (let i = 0; i < 9; i++) crack(40 + i * 52, 160 + Math.random() * 200, 10, 1.5 + Math.random() * 2);
      const cg = c.createRadialGradient(250, 118, 10, 250, 118, 110); cg.addColorStop(0, '#ffd24a'); cg.addColorStop(.35, '#ff4a0a'); cg.addColorStop(1, 'rgba(120,10,0,0)'); c.fillStyle = cg; c.beginPath(); c.arc(250, 118, 110, 0, TAU); c.fill();
      c.save(); c.globalAlpha = .35; c.strokeStyle = '#c0201a'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(80, 680); c.bezierCurveTo(200, 520, 420, 640, 330, 480); c.bezierCurveTo(260, 360, 120, 430, 170, 330); c.stroke(); c.fillStyle = '#c0201a'; c.beginPath(); c.moveTo(170, 330); c.lineTo(140, 290); c.lineTo(200, 310); c.lineTo(230, 280); c.lineTo(215, 335); c.fill(); c.restore();
      c.save(); c.translate(250, 712); c.font = '900 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#1a0806'; c.strokeText('DRAGON VOLCANO', 0, 0); const lg = c.createLinearGradient(0, -16, 0, 16); lg.addColorStop(0, '#ffe08a'); lg.addColorStop(1, '#ff5a1f'); c.fillStyle = lg; c.fillText('DRAGON VOLCANO', 0, 0); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
      lab('LAVA FLOW', 330, 420, '#ffb070'); lab('DRAGON WING', 352, 560, '#ffe08a'); lab('HOARD', 402, 448, '#ffe08a'); lab('SCALES', 378, 300, '#9fffc0', .9); lab('VOLCANO', 250, 180, '#ffe08a'); lab('SHOOT AGAIN', 237, 950, '#ffb070'); },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, canvasTex } = K;
        /* the crater cone around the volcano saucer, glowing from inside */
        const H = T.holes[0], cone = new THREE.Mesh(new THREE.CylinderGeometry(.24, .42, .22, 28, 1, true), mat({ color: '#3a1a0e', roughness: .9, side: THREE.DoubleSide, emissive: '#ff3a00', emissiveIntensity: .15 })); cone.position.copy(v3(H.x, H.y, .11)); scn.add(cone); X.cone = cone;
        X.lava = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,240,180,1)'], [.3, 'rgba(255,120,20,.7)'], [1, 'rgba(255,40,0,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.lava.position.copy(v3(H.x, H.y, .25)); X.lava.scale.setScalar(.8); scn.add(X.lava);
        X.lavaL = new THREE.PointLight('#ff5a1f', 1.5, 2.5, 2); X.lavaL.position.copy(v3(H.x, H.y, .4)); scn.add(X.lavaL);
        /* the eggs: real eggs standing behind their targets */
        X.eggs = T.stands.map((q, i) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 12), mat({ color: ['#7a3cff', '#3cd0ff', '#3cff8a'][i], roughness: .3, emissive: ['#7a3cff', '#3cd0ff', '#3cff8a'][i], emissiveIntensity: .3 })); e.scale.set(1, 1.35, 1); e.position.copy(v3((q.a[0] + q.b[0]) / 2, q.a[1] - 14, .08)); e.castShadow = true; scn.add(e); return e; });
        /* the dragon's tail: a spiked green tail riding the mover */
        const tail = new THREE.Group(); scn.add(tail); X.tail = tail; const tm = mat({ color: '#1e8a4a', roughness: .5, emissive: '#3cff8a', emissiveIntensity: .1 });
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .32, 6, 12), tm); body.rotation.z = Math.PI / 2; body.position.y = .05; tail.add(body); for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.02, .07, 6), mat({ color: '#ffc93c' })); sp.position.set(-.14 + i * .07, .11, 0); tail.add(sp); }
        /* fire on the fire-pot slingshots */
        const ft = radial([[0, 'rgba(255,255,200,1)'], [.35, 'rgba(255,140,30,.7)'], [1, 'rgba(255,40,0,0)']]); X.fires = T.bump.filter(q => q.pot).map(q => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.copy(v3(q.x, q.y, .38)); scn.add(s); return { s, q }; });
        const sky = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a0202'); g.addColorStop(1, '#6a1a04'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#140402'; c.beginPath(); c.moveTo(0, h); c.lineTo(300, 60); c.lineTo(420, 40); c.lineTo(560, 70); c.lineTo(1024, h); c.fill(); const lg = c.createRadialGradient(490, 50, 0, 490, 50, 200); lg.addColorStop(0, 'rgba(255,120,20,.9)'); lg.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = lg; c.fillRect(0, 0, w, h); });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t, H = T.holes[0], e = st.x.erupt || 0, h = (st.x.heat || 0) / 5;
        X.lava.scale.setScalar(.6 + h * .5 + e * .8 + Math.sin(t * 7) * .05); X.lavaL.intensity = (1 + h * 2 + e * 6) * (f.RM ? .6 : 1); X.cone.material.emissiveIntensity = .15 + h * .5 + e;
        X.eggs.forEach((g, i) => { const q = T.stands[i]; g.rotation.z = Math.sin(t * 20) * q.fl * .3; g.material.emissiveIntensity = q.lit ? .3 + .2 * f.pulse : .05; });
        const m = T.movers[0]; X.movers[0].o.visible = false; X.tail.position.set(K.wx(m.x), .02, K.wz(m.y)); X.tail.rotation.y = Math.sin(t * 3) * .3; X.tail.position.y = .02 + m.fl * .05;
        X.fires.forEach(({ s, q }) => { s.scale.set(.22 + q.fl * .3, .32 + q.fl * .5 + Math.sin(t * 13 + q.x) * .04, 1); }); } } };
  return d; })());
