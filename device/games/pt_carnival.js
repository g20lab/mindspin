/* ======================= CARNIVAL OF SOUND: a fairground that plays music (PINPRO table) =======================
   A circus-tent cabinet with a peaked roof. Five musical bells hang in a smile under the roof (each a note: ring them in any order
   and they play the tune). The Ferris wheel (eight gondola targets) turns on the left, the carousel (six horse posts that push the
   ball round) on the right, a popcorn cluster of five bumpers in the middle, two ducks sail across the shooting gallery above the
   flippers. The Big Top Coaster wire ramp climbs over the Ferris wheel; the Helter Skelter spirals round the carousel. The prize
   wheel saucer under the roof sits behind a swinging gate. Parade multiball; ring all five bells in the parade for the Grand Finale. */
PINPRO.def((() => {
  const BELLS = [[170, 168], [210, 150], [250, 144], [290, 150], [330, 168]], PRIZES = ['PARADE', '50,000', 'LIGHT BELLS', 'KICKBACK', '2× SCORE', 'POPCORN'];
  const roofY = x => 20 + Math.abs(x - 253) / 243 * 180;
  const d = { id: 'carnival', n: 'Carnival of Sound', groove: 'funk', pal: ['#e63946', '#f1c40f', '#2a9df4', '#2ec27e', '#fff4e0'], dmd: [1, .8, .35],
    voices: { bump: ['marim', 'piano'], bass: ['sbass', 'upright', 'cbass'], chord: ['organ', 'brass'], lead: ['brass', 'trumpet'], arp: ['marim', 'harp'], bell: ['bell', 'marim'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'fun',
    look: { cab: '#5a1018', rail: '#f6e6c8', rubber: '#f1c40f', sling: '#e63946', bumpCol: '#e63946', capGlow: '#f1c40f', trim: '#f1c40f', sky: '#ffe2b0', ground: '#3a1a08', rim: '#ffb86b', key: '#fff0d8', floorGlow: .5, floorRough: .4, floorMetal: .05, flipper: '#fff4e0', apron: '#5a1018',
      cap: (c, w) => { c.fillStyle = '#fff4e0'; c.fillRect(0, 0, w, w); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#e63946' : '#fff4e0'; c.beginPath(); c.moveTo(w / 2, w / 2); c.arc(w / 2, w / 2, w * .5, i * TAU / 12, (i + 1) * TAU / 12); c.fill(); } c.fillStyle = '#f1c40f'; c.beginPath(); c.arc(w / 2, w / 2, w * .14, 0, TAU); c.fill(); },
      slingTex: (c, w) => { c.fillStyle = '#e63946'; c.fillRect(0, 0, w, w); c.fillStyle = '#f1c40f'; for (let y = 8; y < w; y += 24) for (let x = 8 + (y / 24 % 2) * 12; x < w; x += 24) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); } } },
    missions: [
      { n: 'RING THE BELLS', how: 'Ring all five bells', start: E => { E.T.stands.forEach(q => { if (q.id === 'bell') q.lit = true; }); } },
      { n: 'FERRIS WHEEL', how: 'Hit all six gondolas on the Ferris wheel', start: E => { E.T.rotors[0].lit = E.T.rotors[0].lit.map(() => true); } },
      { n: 'DUCK SHOOT', how: 'Hit the ducks 4 times', start: E => {} },
      { n: 'BIG TOP COASTER', how: 'Ride the Coaster 3 times', start: E => {} },
      { n: 'GRAND FINALE', how: 'Parade multiball, then ring all five bells', start: E => { E.st.x.finale = true; } }],
    init(E) { E.st.x.wheel = 0; E.st.x.wv = 0; E.st.x.gt = 0; },
    build(K) { const T = K.T;
      K.cabinet([[10, 995], [10, 200], [253, 20], [496, 200], [496, 995]]);
      K.shooter(458, 262); T.gate.a = [458, 262]; T.gate.b = [496, 248];
      ['F', 'U', 'N'].forEach((n, i) => K.lane('fun', 96 + i * 42, roofY(96 + i * 42) + 30, { name: n, col: '#f1c40f' }));   /* cascading rollovers down the roof slope */
      BELLS.forEach(([x, y], i) => K.stand('bell', [x - 14, y], [x + 14, y], { col: ['#e63946', '#f1c40f', '#2ec27e', '#2a9df4', '#c77dff'][i], pts: 2000, lamp: [0, 20] }));
      K.rotor('ferris', 132, 300, 62, 6, { r: 10, w: .45, cols: ['#e63946', '#f1c40f', '#2a9df4', '#2ec27e', '#c77dff', '#ff8a3d'], hub: 16, pts: 1500 });
      K.rotor('carousel', 372, 330, 36, 6, { r: 7, w: -1.3, col: '#f1c40f', hub: 14, pts: 600, ring: false });
      [[250, 382], [305, 422], [284, 487], [216, 487], [195, 422]].forEach(([x, y], i) => K.bumper(x, y, 16, { col: ['#e63946', '#f1c40f', '#2a9df4', '#2ec27e', '#c77dff'][i], pts: 600 }));   /* the popcorn cluster */
      K.hole('prize', 404, 222, 20, { col: '#f1c40f', hold: 2, eject: [-300, 340], lamp: [-28, 36], lampRot: -.7 });
      K.gate('swing', [378, 262], [434, 262], { col: '#f1c40f' });
      K.mover('duckA', [150, 585], [350, 585], 30, .3, { col: '#f1c40f', pts: 2500 }); K.mover('duckB', [150, 612], [350, 612], 30, .42, { col: '#2ec27e', pts: 2500, u: .6 });
      K.ramp('coaster', [128, 470, 180, 522], [[154, 496], [150, 420], [100, 360], [64, 280], [80, 210], [150, 176], [250, 196], [340, 220], [430, 300], [440, 460], [420, 620], [361, 784]], 150, { style: 'wire', col: '#e63946', pts: 10000,
        hf: s => { const L = T.ramps[0].len, u = Math.min(1, Math.max(0, s / L)); return 150 * Math.min(1, u / .14, (1 - u) / .14) + 30 * Math.sin(u * 22) * Math.min(1, u * 5, (1 - u) * 5); } });   /* a real coaster: it dips and climbs */
      const sp = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * .5 + i / 28 * TAU * 1.05, r = 64 - i * .4; sp.push([372 + Math.cos(a) * r, 330 + Math.sin(a) * r]); }
      K.ramp('helter', [342, 476, 394, 528], [[368, 502], [372, 430], ...sp, [300, 330], [130, 560], [80, 700], [114, 784]], 120, { style: 'acrylic', col: '#2a9df4', pts: 9000, opacity: .34 });
      
      
      /* the lower half: tent-pole sides filled solid, balloon bumpers guarding both corners, striped trampolines for slingshots, kickbacks in both outlanes */
      K.bumper(28, 572, 15, { col: '#e63946', pts: 400, balloon: true }); K.bumper(443, 572, 13, { col: '#2a9df4', pts: 400, balloon: true });
      const fl = K.mainFlippers(145, 330, 885);
      K.lowerSide(0, { f: fl[0], lx: 84, ty: 775, top: [[10, 610], [14, 700], [36, 750]], col: '#5a1018', kick: true }); K.lowerSide(1, { f: fl[1], lx: 391, ty: 775, top: [[458, 610], [454, 700], [436, 750]], col: '#5a1018', kick: true });
      K.sling([102, 660], [152, 732], [102, 732], 0, { style: 'bar', col: '#f1c40f', kick: .65 }); K.sling([373, 660], [323, 732], [373, 732], 1, { style: 'bar', col: '#f1c40f', kick: .65 }); K.centrePost();
      K.lamp('finale', 250, 690, 14, '#f1c40f', 'star'); [0, 1, 2, 3].forEach(i => K.lamp('duck' + i, 214 + i * 24, 650, 6, '#2ec27e')); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'stand' && o.id === 'bell') { o.ring = 1; if (o.lit) { o.lit = false; const left = T.stands.filter(q => q.id === 'bell' && q.lit).length; E.say('BELL ' + (5 - left) + '/5', o.col);
          if (!left) { E.pts(30000, 250, 150, '#f1c40f'); if (st.mb === 'parade' && st.x.finale) { E.jackpot(750000, 250, 150, 'GRAND FINALE'); E.fireworks(14); st.x.finale = false; if (mi === 4) E.missionDone(150000); } else if (mi === 0) E.missionDone(60000); E.later(2, () => T.stands.forEach(q => { if (q.id === 'bell') q.lit = true; })); } } }
      if (ev === 'rotor' && o.ro.id === 'ferris') { if (o.ro.lit[o.k]) { o.ro.lit[o.k] = false; if (mi === 1) { const left = o.ro.lit.filter(Boolean).length; E.say('GONDOLA ' + (6 - left) + '/6', '#f1c40f'); if (!left) E.missionDone(75000); } } }
      if (ev === 'mover') { st.x.ducks = (st.x.ducks || 0) + 1; E.say('DUCK!', o.col); if (mi === 2 && E.prog('duck', 1, 4)) E.missionDone(70000); }
      if (ev === 'ramp' && o.id === 'coaster') { E.combo('coaster'); if (mi === 3 && E.prog('coast', 1, 3, 'COASTER')) E.missionDone(80000); }
      if (ev === 'ramp' && o.id === 'helter') { E.combo('helter'); T.gates[0].open = true; st.x.gt = 6; E.say('PRIZE GATE OPEN', '#f1c40f'); }
      if (ev === 'hole' && o.id === 'prize') { st.x.wv = 12 + Math.random() * 6; st.x.wp = (mi === 4 && !st.mb) ? 0 : Math.floor(Math.random() * PRIZES.length); if (st.mb === 'parade') { E.jackpot(150000, o.x, o.y, 'PARADE JACKPOT'); return; } }
      if (ev === 'holeOut' && o.id === 'prize' && st.mb !== 'parade') { const p = PRIZES[st.x.wp || 0]; E.say('PRIZE: ' + p, '#f1c40f', 26);
        ({ 'PARADE': () => { st.x.finale = true; T.stands.forEach(q => { if (q.id === 'bell') q.lit = true; }); E.startMB('parade', 2, k => [k ? 380 : 120, 250, k ? -150 : 150, 200]); }, '50,000': () => E.pts(50000, o.x, o.y, '#f1c40f'), 'LIGHT BELLS': () => T.stands.forEach(q => { if (q.id === 'bell') q.lit = true; }), 'KICKBACK': () => T.kicks.forEach(k => { k.lit = true; }), '2× SCORE': () => { st.x.mult = 2; E.later(20, () => { st.x.mult = 1; }); }, 'POPCORN': () => { T.bump.forEach(q => { q.pts = 2000; }); E.later(20, () => T.bump.forEach(q => { q.pts = 600; })); } })[p](); } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv();
      if (kind === 'stand') { M.hit([0, 2, 4, 7, 9][i % 5] + 7, g, E.V('bell'), 1, null, 1.1); return true; }   /* the bells are a pentatonic glockenspiel */
      if (kind === 'ramp') { M.rise(0, 0, E.V('arp'), [0, 4, 7, 12, 16, 12, 7, 4, 0], g); return true; } return false; },
    step(dt, E) { const st = E.st, T = E.T; if (st.x.wv > 0) { st.x.wheel += st.x.wv * dt; st.x.wv = Math.max(0, st.x.wv - dt * 6); }
      if (st.x.gt > 0) { st.x.gt -= dt; if (st.x.gt <= 0) T.gates[0].open = false; } else T.gates[0].open = (st.t % 6) < 2.2;   /* the gate swings: open a little over a third of the time */
      T.stands.forEach(q => { if (q.ring) q.ring = Math.max(0, q.ring - dt * 1.5); }); },
    lights(set, k, E) { const st = E.st; set('finale', st.mb === 'parade' && st.x.finale ? k.fast : st.mi === 4 ? k.slow : 0); [0, 1, 2, 3].forEach(i => set('duck' + i, (st.mp.duck || 0) > i ? 1 : st.mi === 2 ? k.slow : 0)); set('hole:prize', E.T.gates[0].open ? k.fast : .2); },
    status: E => (E.st.mb === 'parade' ? 'PARADE' : ''),
    /* the playfield: a striped big-top canvas fanning out from the peak, bunting, sawdust ring, ticket stubs, marquee bulbs */
    art(c, T) { c.fillStyle = '#fff4e0'; c.fillRect(0, 0, 500, 1000);
      c.save(); c.translate(253, 20); for (let i = 0; i < 24; i++) { const a0 = Math.PI * (.08 + i * .84 / 24), a1 = Math.PI * (.08 + (i + 1) * .84 / 24); c.fillStyle = i % 2 ? '#c8202e' : '#f6e6c8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a0) * 1200, Math.sin(a0) * 1200); c.lineTo(Math.cos(a1) * 1200, Math.sin(a1) * 1200); c.fill(); } c.restore();
      const vig = c.createRadialGradient(250, 420, 100, 250, 500, 600); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(40,0,0,.55)'); c.fillStyle = vig; c.fillRect(0, 0, 500, 1000);
      c.fillStyle = '#d9a35a'; c.beginPath(); c.arc(250, 440, 92, 0, TAU); c.fill(); for (let i = 0; i < 500; i++) { const a = Math.random() * TAU, r = Math.random() * 90; c.fillStyle = `rgba(${120 + Math.random() * 80},${80 + Math.random() * 50},30,.5)`; c.fillRect(250 + Math.cos(a) * r, 440 + Math.sin(a) * r, 2, 2); } c.strokeStyle = '#f1c40f'; c.lineWidth = 6; c.beginPath(); c.arc(250, 440, 94, 0, TAU); c.stroke(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; c.fillStyle = i % 2 ? '#fff' : '#e63946'; c.beginPath(); c.arc(250 + Math.cos(a) * 94, 440 + Math.sin(a) * 94, 3.5, 0, TAU); c.fill(); }
      c.fillStyle = '#2a9df4'; c.beginPath(); c.arc(132, 300, 74, 0, TAU); c.fill(); c.strokeStyle = '#fff4e0'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c.beginPath(); c.moveTo(132, 300); c.lineTo(132 + Math.cos(a) * 70, 300 + Math.sin(a) * 70); c.stroke(); }
      c.fillStyle = '#2ec27e'; c.beginPath(); c.arc(372, 330, 50, 0, TAU); c.fill(); c.strokeStyle = '#f1c40f'; c.lineWidth = 3; c.beginPath(); c.arc(372, 330, 50, 0, TAU); c.stroke();
      c.fillStyle = '#3a1a08'; c.fillRect(130, 560, 240, 70); c.fillStyle = '#2a9df4'; for (let x = 130; x < 370; x += 20) { c.beginPath(); c.arc(x + 10, 630, 10, Math.PI, 0); c.fill(); } c.strokeStyle = '#f1c40f'; c.lineWidth = 3; c.strokeRect(130, 560, 240, 70);
      for (let x = 40; x < 470; x += 22) { c.fillStyle = ['#e63946', '#f1c40f', '#2a9df4', '#2ec27e'][(x / 22) % 4 | 0]; const y = roofY(x) + 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y); c.lineTo(x + 9, y + 16); c.fill(); }
      c.save(); c.translate(250, 790); c.font = '900 30px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeStyle = '#5a1018'; c.strokeText('CARNIVAL', 0, 0); c.fillStyle = '#f1c40f'; c.fillText('CARNIVAL', 0, 0); c.font = 'italic 700 16px Georgia, serif'; c.lineWidth = 4; c.strokeText('of Sound', 0, 26); c.fillStyle = '#fff4e0'; c.fillText('of Sound', 0, 26); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff' : '#f1c40f'; c.beginPath(); c.arc(-104 + i * 16, -24, 3, 0, TAU); c.fill(); } c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#5a1018'; const w = c.measureText(s).width + 10; c.fillRect(-w / 2, -9, w, 12); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
      lab('COASTER', 154, 545, '#ff9aa2'); lab('HELTER SKELTER', 368, 550, '#8fd0ff'); lab('PRIZE WHEEL', 404, 272, '#f1c40f'); lab('SHOOTING GALLERY', 250, 548, '#2ec27e'); lab('SHOOT AGAIN', 237, 950, '#2ec27e'); },
    surface(c) { c.save(); c.translate(253, 20); for (let i = 0; i < 24; i++) { const a = Math.PI * (.08 + i * .84 / 24); c.strokeStyle = '#505050'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1200, Math.sin(a) * 1200); c.stroke(); } c.restore(); },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, canvasTex, tube, S } = K;
        /* bells: brass bells hanging over each bell target */
        const brass = new THREE.MeshPhysicalMaterial({ color: '#e8b84a', metalness: 1, roughness: .2, clearcoat: .6 }); X.bells = T.stands.filter(q => q.id === 'bell').map(q => { const g = new THREE.Group(); g.position.copy(v3((q.a[0] + q.b[0]) / 2, q.a[1] - 12, .36)); scn.add(g); const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(.02 + .055 * Math.pow(u, 1.6) + (u > .9 ? .012 : 0), -u * .1)); } const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), brass); bell.castShadow = true; g.add(bell); const hook = new THREE.Mesh(new THREE.TorusGeometry(.015, .004, 6, 12), X.chrome); hook.position.y = .01; g.add(hook); return { g, q }; });
        /* the Ferris wheel's frame standing behind its ring (upright, out of play) and the carousel canopy */
        const fw = new THREE.Group(); fw.position.copy(v3(132, 220, .0)); scn.add(fw); const fr = new THREE.Group(); fr.position.y = .55; fw.add(fr); X.ferris = fr; const wm = mat({ color: '#fff4e0', metalness: .3, roughness: .4 });
        fr.add(new THREE.Mesh(new THREE.TorusGeometry(.42, .012, 6, 48), wm)); for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .84, 6), wm); sp.rotation.z = i * Math.PI / 6; fr.add(sp); } X.fbulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.014, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 24); const m4 = new THREE.Matrix4(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; m4.makeTranslation(Math.cos(a) * .42, Math.sin(a) * .42, 0); X.fbulbs.setMatrixAt(i, m4); X.fbulbs.setColorAt(i, new THREE.Color('#f1c40f')); } fr.add(X.fbulbs);
        [-1, 1].forEach(s => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.01, .014, .62, 6), wm); leg.position.set(s * .16, .27, 0); leg.rotation.z = s * .3; fw.add(leg); });
        const C = T.rotors[1], can = new THREE.Group(); can.position.copy(v3(C.x, C.y, 0)); scn.add(can); X.canopy = can; const pole = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 8), brass); pole.position.y = .25; can.add(pole);
        const stripe = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#e63946' : '#fff4e0'; c.fillRect(i * w / 16, 0, w / 16, h); } }); const roof = new THREE.Mesh(new THREE.ConeGeometry(.24, .14, 16, 1, true), mat({ map: stripe, side: THREE.DoubleSide, roughness: .6 })); roof.position.y = .55; can.add(roof);
        /* the prize wheel: a flat wheel of fortune around the saucer, with a clicker */
        const H = T.holes[0], pw = canvasTex(512, 512, (c, w) => { const m = w / 2; PRIZES.forEach((p, i) => { c.fillStyle = ['#e63946', '#f1c40f', '#2a9df4', '#2ec27e', '#c77dff', '#ff8a3d'][i]; c.beginPath(); c.moveTo(m, m); c.arc(m, m, m - 4, i * TAU / 6, (i + 1) * TAU / 6); c.fill(); c.save(); c.translate(m, m); c.rotate((i + .5) * TAU / 6); c.fillStyle = '#fff'; c.font = '900 30px Georgia, serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(p, m - 24, 0); c.restore(); }); c.fillStyle = '#000'; c.beginPath(); c.arc(m, m, m * .28, 0, TAU); c.fill(); });
        X.pwheel = new THREE.Mesh(new THREE.RingGeometry(26 * S, 62 * S, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pw, transparent: true })); X.pwheel.position.copy(v3(H.x, H.y, .006)); X.pwheel.renderOrder = 2; scn.add(X.pwheel);
        /* ducks: wooden duck cut-outs riding on the gallery movers */
        X.ducks = T.movers.map((m, i) => { const sh = new THREE.Shape(); sh.moveTo(-.07, 0); sh.quadraticCurveTo(-.08, .07, -.01, .06); sh.quadraticCurveTo(.0, .11, .04, .1); sh.lineTo(.08, .085); sh.lineTo(.045, .07); sh.quadraticCurveTo(.07, 0, .07, 0); sh.lineTo(-.07, 0);
          const g = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .015, bevelEnabled: false }), mat({ color: i ? '#2ec27e' : '#f1c40f', roughness: .5, emissive: i ? '#2ec27e' : '#f1c40f', emissiveIntensity: .15 })); g.castShadow = true; g.scale.setScalar(1.7); scn.add(g); return g; });
        /* bunting along the tent roof */
        const flags = new THREE.InstancedMesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.05, 0, 0), new THREE.Vector3(.05, 0, 0), new THREE.Vector3(0, -.09, 0)]), new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }), 22); let n = 0;
        for (let x = 40; x <= 466 && n < 22; x += 20.3) { const p = v3(x, roofY(x), .58); m4.makeTranslation(p.x, p.y, p.z); flags.setMatrixAt(n, m4); flags.setColorAt(n++, new THREE.Color(['#e63946', '#f1c40f', '#2a9df4', '#2ec27e'][n % 4])); } flags.count = n; scn.add(flags);
        scn.add(new THREE.Mesh(tube([v3(10, 200, .6), v3(253, 20, .62), v3(496, 200, .6)], .004, 40), X.chrome));
        const sky = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a0a2a'); g.addColorStop(1, '#ff8a3d'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 80 + i * 170, hh = 90 + (i % 3) * 30; c.fillStyle = i % 2 ? '#c8202e' : '#f6e6c8'; c.beginPath(); c.moveTo(x - 70, h); c.lineTo(x, h - hh); c.lineTo(x + 70, h); c.fill(); } for (let i = 0; i < 60; i++) { c.fillStyle = '#ffe680'; c.beginPath(); c.arc(Math.random() * w, h - Math.random() * 60, 2, 0, TAU); c.fill(); } });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t;
        X.bells.forEach(({ g, q }) => { g.rotation.z = Math.sin(t * 18) * (q.ring || 0) * .5; g.children[0].material.emissive && g.children[0].material.emissive.set(q.lit ? '#553300' : '#000'); });
        X.ferris.rotation.z = -T.rotors[0].a; const C = K.C1; for (let i = 0; i < 24; i++) { C.set(['#f1c40f', '#e63946', '#2a9df4'][(i + Math.floor(t * 4)) % 3]).multiplyScalar((.6 + f.pulse * .8) * f.gi + st.fx.all * 2); X.fbulbs.setColorAt(i, C); } X.fbulbs.instanceColor.needsUpdate = true;
        X.canopy.rotation.y = -T.rotors[1].a; X.pwheel.rotation.y = -(st.x.wheel || 0);
        T.movers.forEach((m, i) => { const d = X.ducks[i]; X.movers[i].o.visible = false; d.position.set(K.wx(m.x), .02 + Math.abs(Math.sin(t * 6 + i)) * .01 + m.fl * .05, K.wz(m.y) + .02); d.rotation.y = m.dir > 0 ? 0 : Math.PI; d.rotation.z = -m.fl * .6; }); } } };
  return d; })());
