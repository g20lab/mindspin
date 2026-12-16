/* ======================= DEEP OCEAN: a dive to a shipwreck (PINPRO table, rebuilt Dec 2026) =======================
   A tall bubble-domed cabinet. In the middle sits the shipwreck itself: a solid hull island the ball runs around, three cannon-port
   targets on its port side and a 3-bank of cargo on its starboard side. A submarine dives up and down the right channel; a sea
   flipper on the right wall feeds the clam saucer (the pearl) and the bubble bumpers. D-I-V-E lanes under the dome, the Manta wire
   ramp and the Reef ramp crossing over the wreck. Classic shell slingshots, coral sides, life-ring kickbacks.
   Missions: DIVE · FIND THE PEARL · RAISE THE WRECK · CHASE THE SUB · TREASURE (2 pearls locked = Treasure multiball). */
PINPRO.def((() => {
  const d = { id: 'ocean', n: 'Deep Ocean', groove: 'bossa', pal: ['#2ee6d6', '#ffcf5a', '#4a9dff', '#ff7a8a', '#ffffff'], dmd: [.3, .95, .9],
    voices: { bump: ['marim', 'harp'], bass: ['upright', 'cbass'], chord: ['nylon', 'strings'], lead: ['flute', 'clarinet'], arp: ['harp', 'marim'], bell: ['bell', 'harp'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'dive',
    look: { cab: '#062a3a', rail: '#cfe8ee', rubber: '#ffcf5a', sling: '#ff7a8a', bumpCol: '#4a9dff', capGlow: '#2ee6d6', trim: '#ffcf5a', sky: '#5ad8ff', ground: '#021018', rim: '#2ee6d6', key: '#e0fbff', floorGlow: .55, floorRough: .3, flipper: '#f4fbff', apron: '#06222e',
      cap: (c, w) => { const g = c.createRadialGradient(w * .35, w * .35, 2, w / 2, w / 2, w / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#bdf6ff'); g.addColorStop(1, '#2a7dc8'); c.fillStyle = g; c.fillRect(0, 0, w, w); },
      slingTex: (c, w) => { c.fillStyle = '#ff9a8a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#fff0e0'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(w / 2, w); c.lineTo(i * w / 7, 0); c.stroke(); } } },
    missions: [
      { n: 'DIVE', how: 'Light D-I-V-E at the top lanes', start: E => {} },
      { n: 'FIND THE PEARL', how: 'Shoot the clam twice', start: E => {} },
      { n: 'RAISE THE WRECK', how: 'Hit the three cannon ports and sink the cargo', start: E => { E.T.stands.forEach(q => { q.lit = true; }); } },
      { n: 'CHASE THE SUB', how: 'Hit the submarine 4 times', start: E => {} },
      { n: 'TREASURE', how: 'Lock 2 pearls in the clam: Treasure multiball', start: E => { E.st.x.lockLit = true; } }],
    init(E) { E.st.x.locks = 0; E.st.x.lockLit = false; },
    build(K) { const T = K.T, cx = 253, rx = 243, cy = 260, ry = 250;
      K.cabinet([[10, 995], [10, cy], ...K.arc(0, 0, 1, Math.PI, Math.PI * 2, 28).slice(1).map(([x, y]) => [cx + x * rx, cy + y * ry]), [496, 995]]);
      K.shooter(458, 300); T.gate.a = [458, 300]; T.gate.b = [496, 284];
      [168, 212, 257, 302, 347].forEach(x => K.wall([[x, 70], [x, 108]], { k: 'post' })); ['D', 'I', 'V', 'E'].forEach((n, i) => K.lane('dive', 190 + i * 45, 92, { name: n, col: '#2ee6d6' }));
      [[96, 200], [140, 164], [132, 240], [178, 210]].forEach(([x, y]) => K.bumper(x, y, 15, { col: '#4a9dff', pts: 700 }));   /* the bubbles */
      /* the shipwreck: a solid hull island, bow pointing down the table */
      K.block([[206, 268], [296, 268], [308, 334], [252, 404], [196, 334]], { col: '#3a2416', h: .2 });
      [[200, 282], [198, 308], [199, 332]].forEach(([x, y], i) => K.stand('port', [x - 4, y - 11], [x - 1, y + 11], { col: '#ffcf5a', pts: 2500, lamp: [-14, 0] }));
      K.bank('cargo', [304, 290], [312, 338], 3, { col: '#ff7a8a', bonus: 20000 });
      K.hole('clam', 392, 200, 20, { col: '#ffcf5a', hold: 1.2, eject: [-260, 320], lamp: [-30, 30], lampRot: -.7 });
      K.flipper(448, 430, -1, 52);   /* the sea flipper on the right wall */
      K.mover('sub', [392, 500], [392, 620], 34, .25, { col: '#ffcf5a', pts: 3000 });
      K.ramp('manta', [118, 470, 170, 522], [[144, 496], [140, 400], [110, 300], [100, 200], [150, 120], [250, 140], [340, 200], [420, 300], [430, 460], [400, 640], [364, 784]], 150, { style: 'wire', col: '#2ee6d6', pts: 10000 });
      K.ramp('reef', [300, 452, 352, 504], [[326, 478], [330, 400], [360, 300], [330, 210], [250, 196], [170, 230], [70, 360], [64, 560], [96, 784]], 120, { style: 'acrylic', col: '#ff7a8a', pts: 9000, opacity: .3 });
      /* the lower half: coral sides filled solid, classic shell slingshots, life-ring kickbacks */
      const fl = K.mainFlippers(150, 325, 890);
      K.lowerSide(0, { f: fl[0], lx: 64, ty: 772, top: [[10, 600], [18, 650], [12, 700], [18, 752]], col: '#1a3a40', kick: { name: 'LIFE RING' } }); K.lowerSide(1, { f: fl[1], lx: 395, ty: 772, top: [[458, 650], [446, 700], [440, 752]], col: '#1a3a40', kick: { name: 'LIFE RING' } });
      K.sling([122, 650], [158, 766], [122, 756], 0); K.sling([353, 650], [317, 766], [353, 756], 1);
      K.centrePost();
      [0, 1].forEach(i => K.lamp('pearl' + i, 372 + i * 22, 248, 7, '#ffffff')); K.lamp('treasure', 252, 430, 12, '#ffcf5a', 'star'); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'lanesAll' && o === 'dive') { E.pts(25000, 257, 92, '#2ee6d6'); E.say('DIVE! DIVE! DIVE!', '#2ee6d6'); if (mi === 0) E.missionDone(50000); }
      if (ev === 'hole' && o.id === 'clam') { E.combo('clam'); if (st.mb === 'treasure') { E.jackpot(200000 * (1 + (st.x.jk = (st.x.jk || 0) + 1)), o.x, o.y, 'TREASURE JACKPOT'); return; }
        E.say('PEARL!', '#ffffff', 0, 'BIG'); if (mi === 1 && E.prog('pearl', 1, 2)) E.missionDone(70000);
        if (st.x.lockLit) { st.x.locks++; if (st.x.locks >= 2) { st.x.locks = 0; st.x.lockLit = false; E.startMB('treasure', 2, k => [392, 240, -220 - k * 90, 300]); if (mi === 4) E.missionDone(120000); } } }
      if (ev === 'stand' && o.id === 'port' && o.lit) { o.lit = false; E.say('CANNON PORT', '#ffcf5a'); st.x.ports = T.stands.filter(q => !q.lit).length; }
      if (ev === 'bank' && o.id === 'cargo') { E.say('CARGO SUNK', '#ff7a8a'); if (mi === 2 && T.stands.every(q => !q.lit)) E.missionDone(80000); }
      if (ev === 'mover') { E.say('SUB HIT', '#ffcf5a'); if (mi === 3 && E.prog('sub', 1, 4, 'SUB')) E.missionDone(70000); }
      if (ev === 'ramp') { E.combo(o.id); if (st.mb === 'treasure') E.jackpot(80000, o.mouth[0], o.mouth[1], 'RAMP JACKPOT'); else if (o.id === 'reef') { st.x.lockLit = true; E.say('PEARL LOCK LIT', '#ffffff'); } }
      if (ev === 'mbEnd') st.x.jk = 0; },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv(); if (kind === 'bump') { M.hit([0, 4, 7, 9, 12][i % 5], g, E.V('bump'), 1, null, .9); return true; } return false; },
    lights(set, k, E) { const st = E.st; [0, 1].forEach(i => set('pearl' + i, i < st.x.locks ? 1 : st.x.lockLit ? k.bl : 0)); set('treasure', st.mb === 'treasure' ? k.fast : 0); E.T.stands.forEach(q => { q.lit = q.lit; }); },
    status: E => (E.st.mb ? 'TREASURE' : ''),
    /* the playfield: deep water from turquoise to midnight blue, sun rays, caustics, sand and coral at the bottom, a sunken anchor */
    art(c, T) { const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#0aa6b8'); g.addColorStop(.45, '#05506e'); g.addColorStop(1, '#021a2a'); c.fillStyle = g; c.fillRect(0, 0, 500, 1000);
      c.save(); c.globalAlpha = .12; c.fillStyle = '#e0ffff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(60 + i * 80, 0); c.lineTo(100 + i * 80, 0); c.lineTo(40 + i * 90, 900); c.lineTo(i * 90, 900); c.fill(); } c.restore();
      c.strokeStyle = 'rgba(200,255,255,.14)'; c.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const x = Math.random() * 500, y = Math.random() * 700; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 10, y - 8, x + 20, y + 8, x + 30, y); c.stroke(); }
      for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(Math.random() * 500, Math.random() * 900, 1 + Math.random() * 4, 0, TAU); c.stroke(); }
      c.fillStyle = '#c8a870'; c.beginPath(); c.moveTo(0, 860); for (let x = 0; x <= 500; x += 25) c.lineTo(x, 850 + Math.sin(x * .05) * 12); c.lineTo(500, 1000); c.lineTo(0, 1000); c.fill();
      [[140, 840, '#ff7a8a'], [360, 846, '#ffb05a'], [250, 860, '#c77dff']].forEach(([x, y, col]) => { c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (i - 2) * 10, y - 20, x + (i - 2) * 16, y - 34 - (i % 2) * 8); c.stroke(); } });
      c.strokeStyle = 'rgba(40,30,20,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(250, 560); c.lineTo(250, 640); c.moveTo(230, 572); c.lineTo(270, 572); c.stroke(); c.beginPath(); c.arc(250, 630, 26, .2, Math.PI - .2); c.stroke();
      c.save(); c.translate(250, 712); c.font = '900 32px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = '#021a2a'; c.strokeText('DEEP OCEAN', 0, 0); const lg = c.createLinearGradient(0, -16, 0, 16); lg.addColorStop(0, '#e0ffff'); lg.addColorStop(1, '#2ee6d6'); c.fillStyle = lg; c.fillText('DEEP OCEAN', 0, 0); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = col; c.globalAlpha = .9; c.fillText(s, 0, 0); c.restore(); };
      lab('MANTA', 144, 545, '#9ff8ff'); lab('REEF', 326, 528, '#ffb0b8'); lab('CLAM', 392, 244, '#ffe08a'); lab('SUBMARINE', 430, 560, '#ffe08a', Math.PI / 2); lab('SHOOT AGAIN', 237, 950, '#9ff8ff');
      ['D', 'I', 'V', 'E'].forEach((l, i) => { c.font = '900 12px Georgia, serif'; c.fillStyle = '#ffe08a'; c.textAlign = 'center'; c.fillText(l, 190 + i * 45, 128); }); },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, canvasTex } = K;
        /* the wreck: a mast with a torn sail on the hull island, and a rusted bow rail */
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .7, 8), mat({ color: '#5a3a22', roughness: .8 })); mast.position.copy(v3(252, 310, .55)); mast.rotation.z = .12; scn.add(mast);
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(.3, .26, 6, 4), mat({ color: '#d8ccb0', roughness: .9, side: THREE.DoubleSide, transparent: true, opacity: .85 })); sail.position.copy(v3(262, 305, .62)); scn.add(sail); X.sail = sail;
        /* the submarine riding its channel */
        const sub = new THREE.Group(); scn.add(sub); X.sub = sub; const ym = mat({ color: '#ffcf5a', roughness: .35, metalness: .3 }); const hull = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .16, 6, 12), ym); hull.rotation.x = Math.PI / 2; hull.position.y = .06; sub.add(hull);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(.04, .06, .06), ym); tower.position.set(0, .12, 0); sub.add(tower); const prop = new THREE.Mesh(new THREE.TorusGeometry(.025, .006, 6, 12), X.chrome); prop.position.set(0, .06, .12); sub.add(prop); X.prop = prop;
        /* rising bubbles */
        const bt = radial([[0, 'rgba(255,255,255,0)'], [.7, 'rgba(255,255,255,.15)'], [.85, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]); X.bub = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, transparent: true, depthWrite: false })); s.scale.setScalar(.04 + Math.random() * .05); scn.add(s); X.bub.push({ s, x: 30 + Math.random() * 420, y: 1000 * Math.random(), v: 40 + Math.random() * 60 }); }
        /* the clam: two shells that open */
        const H = T.holes[0], cg = new THREE.Group(); cg.position.copy(v3(H.x, H.y - 18, .02)); scn.add(cg); const sm = mat({ color: '#ffb0a0', roughness: .4 }); X.shell = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 10, 0, Math.PI, 0, Math.PI / 2), sm); X.shell.rotation.y = Math.PI; cg.add(X.shell);
        X.pearl = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .1, clearcoat: 1, sheen: 1 })); X.pearl.position.set(0, .04, .1); cg.add(X.pearl);
        const sky = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5ad8ff'); g.addColorStop(1, '#03384e'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalAlpha = .25; c.fillStyle = '#fff'; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 110, 0); c.lineTo(i * 110 + 40, 0); c.lineTo(i * 110 - 20, h); c.lineTo(i * 110 - 50, h); c.fill(); } });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t, m = T.movers[0]; X.movers[0].o.visible = false; X.sub.position.set(K.wx(m.x), .02 + m.fl * .04, K.wz(m.y)); X.sub.rotation.y = m.dir > 0 ? 0 : Math.PI; X.prop.rotation.z = t * 12;
        X.sail.rotation.y = Math.sin(t * .8) * .25; X.bub.forEach(b => { b.y -= b.v * .016 * (f.RM ? .4 : 1); if (b.y < 30) b.y = 980; b.s.position.set(K.wx(b.x + Math.sin(t + b.y * .05) * 6), .08 + (1000 - b.y) * .0002, K.wz(b.y)); });
        const H = T.holes[0]; X.shell.rotation.x = -(.15 + H.fl * .8 + (st.x.lockLit ? .25 + .1 * Math.sin(t * 4) : 0)); X.pearl.material.emissive = X.pearl.material.emissive || new K.THREE.Color(); X.pearl.material.emissive.set('#ffe8c0').multiplyScalar(st.x.lockLit ? .4 + .3 * f.pulse : 0); } } };
  return d; })());
