/* ======================= NEON OVERDRIVE: a speedway of light (PINPRO table) =======================
   Symmetric speedway: two side orbits with speed-boost strips and alternating one-way energy gates, two mid flippers fed by the
   orbits, five circuit targets in an arc that must be hit in sequence, a diagonal cascade of four bumpers, a turning prism
   (three moving targets), the Overdrive ramp up to the raised Energy Core (its own mini flipper and core bumper), the Circuit
   wire ramp around the whole top, and a sliding shutter target. Every hit fills the energy meter; the music adds a layer at
   each quarter and a full meter starts Overdrive multiball. */
PINPRO.def((() => {
  const CY = 200, SEQ = [[155, 245], [195, 205], [250, 190], [305, 205], [345, 245]];
  const d = { id: 'neon', n: 'Neon Overdrive', groove: 'house', pal: ['#ff2bd6', '#16f4ff', '#9b5cff', '#3dff8a', '#ffffff'], dmd: [1, .35, .9],
    voices: { bump: ['stab', 'rhodes'], bass: ['sub', 'reese', 'cbass'], chord: ['rhodes', 'pad'], lead: ['lead', 'sax'], arp: ['arp', 'rhodes'], bell: ['rhodes', 'piano'] },
    band: [1, 1, 2, 2, 3], skillLanes: 'drive',
    look: { cab: '#05040a', rail: '#2a2a35', rubber: '#16f4ff', sling: '#ff2bd6', bumpCol: '#ff2bd6', capGlow: '#16f4ff', trim: '#16f4ff', sky: '#5a2aff', ground: '#000000', rim: '#16f4ff', floorGlow: .7, floorRough: .12, floorMetal: .35, postRubber: 'black', flipper: '#101018', apron: '#07060c', zoneSide: '#16f4ff',
      cap: (c, w) => { c.fillStyle = '#0a0a12'; c.fillRect(0, 0, w, w); c.strokeStyle = '#16f4ff'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.lineTo(w / 2 + Math.cos(a) * w * .36, w / 2 + Math.sin(a) * w * .36); } c.closePath(); c.stroke(); c.fillStyle = '#ff2bd6'; c.beginPath(); c.arc(w / 2, w / 2, w * .12, 0, TAU); c.fill(); },
      slingTex: (c, w) => { c.fillStyle = '#0a0a12'; c.fillRect(0, 0, w, w); c.strokeStyle = '#ff2bd6'; c.lineWidth = 3; for (let i = -w; i < w * 2; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.stroke(); } } },
    missions: [
      { n: 'CIRCUIT SEQUENCE', how: 'Hit the five circuit targets in order', start: E => { E.st.x.seq = 0; } },
      { n: 'GATE RUN', how: 'Shoot the open energy gate 3 times', start: E => {} },
      { n: 'CORE CHARGE', how: 'Overdrive ramp, then hit the Energy Core 5 times', start: E => {} },
      { n: 'SPEED DEMON', how: 'Fire 6 speed boosts', start: E => {} },
      { n: 'TOTAL OVERDRIVE', how: 'Fill the meter: Overdrive multiball, ramps for jackpots', start: E => { E.st.x.en = Math.max(E.st.x.en || 0, 60); } }],
    init(E) { E.st.x.en = 0; E.st.x.seq = 0; E.st.x.gs = 0; },
    build(K) { const T = K.T, cx = 253, rx = 243, ry = 190;
      K.cabinet([[10, 995], [10, CY], ...K.arc(0, 0, 1, Math.PI, Math.PI * 2, 26).slice(1).map(([x, y]) => [cx + x * rx, CY + y * ry]), [496, 995]]);
      K.shooter(458, 236); T.gate.a = [458, 236]; T.gate.b = [496, 220];
      /* the two speedway orbits: boost strips, one-way energy gates at the top, funnels onto the mid flippers */
      K.wall([[56, 250], [56, 470]]);
      K.wall([[404, 250], [404, 470]]);
      K.boost('left', [14, 300, 54, 440], [0, -1], { col: '#16f4ff' }); K.boost('right', [406, 300, 456, 440], [0, -1], { col: '#ff2bd6' });
      K.gate('gL', [12, 270], [54, 270], { oneway: true, col: '#16f4ff', open: true }); K.gate('gR', [406, 270], [456, 270], { oneway: true, col: '#ff2bd6' });
      K.lane('drive', 33, 232, { name: 'L', col: '#16f4ff' }); K.lane('drive', 431, 232, { name: 'R', col: '#ff2bd6' });
      K.flipper(20, 506, 1, 60); K.flipper(448, 506, -1, 60);   /* the side flippers catch whatever comes down the speedways */
      
      
      SEQ.forEach(([x, y], i) => { const a = Math.atan2(y - 300, x - 250) + Math.PI / 2, dx = Math.cos(a) * 15, dy = Math.sin(a) * 15; K.stand('seq', [x - dx, y - dy], [x + dx, y + dy], { col: ['#ff2bd6', '#9b5cff', '#16f4ff', '#3dff8a', '#ffe14d'][i], pts: 3000, lamp: [-(x - 250) * .18, -(y - 300) * .18] }); });
      [[112, 300], [142, 356], [178, 406], [218, 452]].forEach(([x, y], i) => K.bumper(x, y, 18, { col: ['#ff2bd6', '#9b5cff', '#16f4ff', '#3dff8a'][i], pts: 900 }));   /* the cascade */
      K.rotor('prism', 300, 340, 30, 3, { r: 13, w: -.9, cols: ['#ff2bd6', '#16f4ff', '#3dff8a'], hub: 16, pts: 2500, geo: (THREE, r) => new THREE.OctahedronGeometry(r * 1.15) });
      K.mover('shutter', [175, 600], [300, 600], 40, .35, { col: '#16f4ff', pts: 2000 });
      /* the raised Energy Core */
      const Z = K.zone({ floor: [[170, 44], [330, 44], [340, 172], [160, 172]], bottom: 186, fall: [300, 190], col: '#0c0a18', glow: '#3a0a5a',
        tex: (c, w) => { c.fillStyle = '#07060e'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(22,244,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(Math.random() * w, w); c.lineTo(Math.random() * w, w * .5); c.lineTo(w / 2, w * .3); c.stroke(); } c.fillStyle = 'rgba(255,43,214,.5)'; c.beginPath(); c.arc(w / 2, w * .32, w * .18, 0, TAU); c.fill(); } });
      K.wall([[200, 172], [168, 172], [172, 50], [328, 50], [332, 172], [300, 172]], { lv: 1 }); K.bumper(250, 92, 22, { lv: 1, col: '#ffffff', pts: 5000, core: true });
      K.flipper(206, 160, 1, 44, { lv: 1, mini: true }); K.lane('core', 208, 64, { lv: 1, col: '#3dff8a' }); K.lane('core', 292, 64, { lv: 1, col: '#3dff8a' });
      K.ramp('overdrive', [330, 470, 385, 522], [[357, 496], [362, 400], [340, 300], [300, 226], [262, 182]], 120, { style: 'acrylic', col: '#ff2bd6', to: 'zone', pts: 8000, opacity: .4 });
      K.ramp('circuit', [95, 560, 145, 612], [[120, 588], [108, 450], [112, 330], [150, 262], [250, 236], [350, 262], [388, 330], [392, 460], [392, 640], [353, 784]], 130, { style: 'wire', col: '#16f4ff', pts: 10000 });
      /* the lower half: angular sides filled solid, light-bar kickers set high and steep, boost kickbacks in both outlanes */
      const fl = K.mainFlippers(165, 310, 900);
      K.lowerSide(0, { f: fl[0], lx: 92, ty: 765, top: [[10, 600], [40, 680], [40, 740]], col: '#0a0814', kick: { name: 'BOOST' } }); K.lowerSide(1, { f: fl[1], lx: 383, ty: 765, top: [[458, 600], [428, 680], [428, 740]], col: '#0a0814', kick: { name: 'BOOST' } });
      K.sling([106, 622], [160, 716], [106, 716], 0, { style: 'bar', col: '#16f4ff', kick: .6 }); K.sling([369, 622], [315, 716], [369, 716], 1, { style: 'bar', col: '#ff2bd6', kick: .6 }); K.centrePost();
      for (let i = 0; i < 10; i++) { K.lamp('en' + i, 218 + (i % 5) * 16, 700 + Math.floor(i / 5) * 16, 6, i < 5 ? '#16f4ff' : '#ff2bd6', 'circle'); }
      K.lamp('od', 250, 760, 14, '#ffffff', 'star'); K.lamp('core', 250, 140, 9, '#3dff8a', 'star', 0, 1); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi, en = n => { const was = Math.floor((st.x.en || 0) / 25); st.x.en = Math.min(100, (st.x.en || 0) + n); const now = Math.floor(st.x.en / 25); if (now > was && now < 4) { E.bandUp(); E.say('ENERGY ' + now * 25 + '%', '#16f4ff'); }
        if (st.x.en >= 100 && !st.mb) { st.x.en = 0; E.startMB('overdrive', 2, k => [k ? 380 : 120, 260, k ? -200 : 200, 200]); T.ramps.forEach(R => { R.lit = true; }); } };
      if (ev === 'bump') en(o.core ? 3 : .7); if (ev === 'boost') { en(1.2); E.combo('boost' + o.id); if (mi === 3 && E.prog('boost', 1, 6, 'BOOSTS')) E.missionDone(80000); }
      if (ev === 'stand' && o.id === 'seq') { en(.8); const want = st.x.seq || 0; if (T.stands.indexOf(o) === want) { st.x.seq = want + 1; E.say('CIRCUIT ' + st.x.seq + '/5', o.col); if (st.x.seq === 5) { st.x.seq = 0; E.pts(40000, 250, 220, '#fff'); E.say('CIRCUIT COMPLETE', '#ffffff', 0, 'BIG'); if (mi === 0) E.missionDone(60000); } } }
      if (ev === 'lane' && o.id === 'drive') { const L = o.name === 'L', g = T.gates[L ? 0 : 1]; if (g.open) { E.pts(6000, o.x, o.y, g.col); E.combo('gate' + o.name); en(4); if (mi === 1 && E.prog('gate', 1, 3, 'GATE RUN')) E.missionDone(70000); }
        T.gates[0].open = !L; T.gates[1].open = L; T.gates.forEach(q => { q.fl = 1; }); }
      if (ev === 'ramp') { en(5); E.combo(o.id); if (st.mb === 'overdrive' && o.lit) { E.jackpot(150000 * (1 + (st.x.jk = (st.x.jk || 0) + 1)), o.mouth[0], o.mouth[1], 'OVERDRIVE JACKPOT'); } if (o.id === 'overdrive') st.x.core = 1; }
      if (ev === 'bump' && o.core && mi === 2 && st.x.core && E.prog('core', 1, 5, 'CORE')) E.missionDone(90000);
      if (ev === 'rotor') en(.6); if (ev === 'mover') en(1.5);
      if (ev === 'mbStart' && o === 'overdrive' && mi === 4) E.missionDone(120000); if (ev === 'mbEnd') { st.x.jk = 0; T.ramps.forEach(R => { R.lit = false; }); } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv(); if (kind === 'boost') { M.rise(0, 0, E.V('arp'), [0, 4, 7, 12, 16, 19], g); return true; } return false; },
    step(dt, E) { const T = E.T, st = E.st; T.movers[0].speed = .35 + (st.x.en || 0) / 200; T.rotors[0].w = -(.9 + (st.x.en || 0) / 60); },
    lights(set, k, E) { const st = E.st, T = E.T, en = st.x.en || 0; for (let i = 0; i < 10; i++) set('en' + i, en >= (i + 1) * 10 ? 1 : en > i * 10 ? k.bl : .06); set('od', st.mb ? k.bl : en >= 90 ? k.fast : 0);
      T.stands.forEach((q, i) => { q.lit = i === (st.x.seq || 0); }); set('core', st.x.core ? k.bl : 0); T.lanes.forEach(l => { if (l.id === 'drive') set('lane:' + l.id + l.i, T.gates[l.name === 'L' ? 0 : 1].open ? k.bl : 0); }); },
    status: E => 'EN ' + Math.round(E.st.x.en || 0) + '%',
    /* the playfield: black glass, circuit traces in four colours, pads and vias, a speedway grid in perspective, the logo */
    art(c, T) { const R2 = (a, b) => a + Math.random() * (b - a); c.fillStyle = '#030306'; c.fillRect(0, 0, 500, 1000);
      const gg = c.createLinearGradient(0, 600, 0, 1000); gg.addColorStop(0, 'rgba(155,92,255,0)'); gg.addColorStop(1, 'rgba(155,92,255,.25)'); c.fillStyle = gg; c.fillRect(0, 600, 500, 400);
      c.strokeStyle = 'rgba(255,43,214,.32)'; c.lineWidth = 1.2; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(250 + i * 12, 640); c.lineTo(250 + i * 60, 1000); c.stroke(); } for (let k = 0; k < 9; k++) { const y = 640 + Math.pow(k / 8, 1.8) * 360; c.beginPath(); c.moveTo(0, y); c.lineTo(500, y); c.stroke(); }
      const trace = (col, n) => { c.strokeStyle = col; c.lineWidth = 2; for (let i = 0; i < n; i++) { let x = R2(20, 480), y = R2(40, 640); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { const d = R2(20, 70); if (k % 2) y += d * (Math.random() < .5 ? -1 : 1); else x += d * (Math.random() < .5 ? -1 : 1); c.lineTo(x, y); } c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } };
      c.globalAlpha = .4; trace('#16f4ff', 12); trace('#ff2bd6', 10); trace('#9b5cff', 8); trace('#3dff8a', 6); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(22,244,255,.7)'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.arc(250, 300, 128, Math.PI * 1.13, Math.PI * 1.87); c.stroke(); c.setLineDash([]);
      [[34, 280, 440, '#16f4ff'], [431, 280, 440, '#ff2bd6']].forEach(([x, y0, y1, col]) => { for (let y = y0; y < y1; y += 26) { c.strokeStyle = col; c.globalAlpha = .45; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12, y + 10); c.lineTo(x, y); c.lineTo(x + 12, y + 10); c.stroke(); } c.globalAlpha = 1; });
      c.save(); c.translate(250, 800); c.font = 'italic 900 38px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff2bd6'; c.shadowBlur = 18; c.fillStyle = '#ff9bf0'; c.fillText('OVERDRIVE', 0, 0); c.shadowColor = '#16f4ff'; c.font = '800 13px Inter, system-ui, sans-serif'; c.fillStyle = '#b8fbff'; c.fillText('N E O N', 0, -30); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = col; c.globalAlpha = .85; c.fillText(s, 0, 0); c.restore(); };
      lab('SPEEDWAY', 34, 380, '#16f4ff', -Math.PI / 2); lab('SPEEDWAY', 431, 380, '#ff2bd6', Math.PI / 2); lab('OVERDRIVE', 358, 545, '#ff9bf0'); lab('CIRCUIT', 120, 635, '#9ff8ff'); lab('ENERGY', 250, 690, '#ffffff'); lab('SHOOT AGAIN', 237, 950, '#9fc'); },
    surface(c) { c.strokeStyle = '#a0a0a0'; c.lineWidth = 2; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(250 + i * 12, 640); c.lineTo(250 + i * 60, 1000); c.stroke(); } },
    three: {
      build(K, T, X) { const { THREE, scn, v3, tube, radial, S } = K;
        /* neon tubes along the cabinet and the speedway walls */
        const neonM = col => new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
        X.tubes = [[T.outer.slice(1, -1).map(p => v3(p[0], p[1], .53)), '#ff2bd6'], [[v3(56, 250, .22), v3(56, 470, .22)], '#16f4ff'], [[v3(404, 250, .22), v3(404, 470, .22)], '#ff2bd6']].map(([pts, col]) => { const m = new THREE.Mesh(tube(pts, .014, pts.length * 3), neonM(col)); scn.add(m); return { m, c: new THREE.Color(col) }; });
        /* the Energy Core: a crystal over the core bumper, spinning, with a halo */
        X.core = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 0), new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: '#ff2bd6', emissiveIntensity: 1, roughness: .05, transmission: .3, thickness: .2, flatShading: true })); X.core.position.copy(v3(250, 92, X.ZH + .48)); scn.add(X.core);
        X.coreHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]), color: '#ff2bd6', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.coreHalo.scale.setScalar(.9); X.coreHalo.position.copy(X.core.position); scn.add(X.coreHalo);
        /* the energy meter: a column of LED bars up each side of the apron */
        const n = 14, g = new THREE.BoxGeometry(.11, .03, .05); X.meter = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), n * 2); const m4 = new THREE.Matrix4();
        for (let i = 0; i < n * 2; i++) { const side = i < n ? 0 : 1, k = i % n; m4.makeTranslation(K.wx(side ? 478 : 22), .52, K.wz(940 - k * 24)); X.meter.setMatrixAt(i, m4); X.meter.setColorAt(i, new THREE.Color(0)); } scn.add(X.meter); X.mN = n;
        /* a horizon of light behind the table */
        const sky = K.canvasTex(1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(.7, '#2a0040'); gr.addColorStop(1, '#ff2bd6'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(22,244,255,.6)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(w / 2 + (i - 15) * 10, h * .7); c.lineTo(w / 2 + (i - 15) * 80, h); c.stroke(); } const sg = c.createRadialGradient(w / 2, h * .7, 0, w / 2, h * .7, 120); sg.addColorStop(0, '#ffe14d'); sg.addColorStop(.6, 'rgba(255,43,214,.6)'); sg.addColorStop(1, 'rgba(255,43,214,0)'); c.fillStyle = sg; c.fillRect(0, 0, w, h); });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t, en = (st.x.en || 0) / 100, cb = T.bump.find(q => q.core);
        X.tubes.forEach((q, i) => { const chase = .55 + .45 * Math.sin(t * (2 + en * 6) - i * 1.3); q.m.material.color.copy(q.c).multiplyScalar((.4 + chase * (.6 + en)) * f.gi + st.fx.all * 2 + f.pulse * .4 * f.EN); });
        X.core.rotation.y = t * (1 + en * 4); X.core.rotation.x = t * .6; X.core.material.emissiveIntensity = 1 + (cb ? cb.fl * 4 : 0) + en * 2; X.coreHalo.material.opacity = .4 + en * .6 + (cb ? cb.fl : 0); X.core.scale.setScalar(1 + (cb ? cb.fl * .3 : 0));
        const c = K.C1; for (let i = 0; i < X.mN * 2; i++) { const k = i % X.mN, on = (k + 1) / X.mN <= en + .001, col = k < X.mN * .5 ? '#16f4ff' : k < X.mN * .8 ? '#9b5cff' : '#ff2bd6'; c.set(col).multiplyScalar(on ? 1.6 + (st.mb ? f.pulse * 2 : 0) : .05); X.meter.setColorAt(i, c); } X.meter.instanceColor.needsUpdate = true; } } };
  return d; })());
