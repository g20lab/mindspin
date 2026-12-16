/* ======================= NEON CITY: a jazz night downtown (PINPRO table, rebuilt Dec 2026) =======================
   A lopsided cabinet: a square tower corner on the left, a big curved skyline sweep on the right. Two skyscraper banks face each
   other across a canyon that leads up to the Jazz Club saucer; a traffic light gate opens and closes the canyon. Taxis run up and
   down a diagonal avenue, the Subway swallows the ball low on the left and brings it out on the rooftops top right, street-lamp
   bumpers, a billboard spinner, the Elevator ramp to the rooftop lanes and the Overpass wire ramp. Hydrant slingshots and taxi
   kickbacks. Swing music: piano, upright bass, sax and trumpet. Missions: JAZZ CLUB · BUILD THE SKYLINE · RUSH HOUR ·
   TAKE THE SUBWAY · CITY LIGHTS (multiball). */
PINPRO.def((() => {
  const d = { id: 'city', n: 'Neon City', groove: 'swing', pal: ['#ffb000', '#00d0ff', '#ff3e8a', '#8aff5a', '#ffffff'], dmd: [1, .7, .2],
    voices: { bump: ['piano', 'rhodes'], bass: ['upright', 'cbass'], chord: ['piano', 'rhodes'], lead: ['sax', 'trumpet'], arp: ['piano', 'harp'], bell: ['bell', 'piano'] },
    band: [1, 2, 2, 3, 3], skillLanes: 'roof',
    look: { cab: '#101018', rail: '#d8d8e0', rubber: '#ffb000', sling: '#ffb000', bumpCol: '#00d0ff', capGlow: '#ffb000', trim: '#ffb000', sky: '#6a7aff', ground: '#08080c', rim: '#ff3e8a', key: '#fff2d8', floorGlow: .5, floorRough: .35, floorMetal: .2, flipper: '#f8f4e8', apron: '#101018',
      cap: (c, w) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, w, w); const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w * .4); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#ffe08a'); g.addColorStop(1, 'rgba(255,176,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); } },
    missions: [
      { n: 'JAZZ CLUB', how: 'Get into the Jazz Club twice', start: E => {} },
      { n: 'BUILD THE SKYLINE', how: 'Knock down both skyscraper banks', start: E => {} },
      { n: 'RUSH HOUR', how: 'Hit the taxis 5 times', start: E => {} },
      { n: 'TAKE THE SUBWAY', how: 'Ride the subway 3 times', start: E => {} },
      { n: 'CITY LIGHTS', how: 'Elevator ramp lights the club: City Lights multiball', start: E => { E.st.x.lightsLit = false; } }],
    init(E) { E.st.x.sky = 0; },
    build(K) { const T = K.T;
      const arcR = K.arc(250, 276, 246, -Math.PI / 2, 0, 18);
      K.cabinet([[10, 995], [10, 70], [40, 30], ...arcR, [496, 995]]);
      K.shooter(458, 300); T.gate.a = [458, 300]; T.gate.b = [496, 284];
      [62, 106, 150].forEach(x => K.wall([[x, 62], [x, 100]], { k: 'post' })); ['R', 'O'].forEach((n, i) => K.lane('roof', 84 + i * 44, 84, { name: n, col: '#ffb000' }));
      /* the canyon: two skyscraper banks facing each other, the Jazz Club at its head, the traffic light across its mouth */
      K.bank('towerL', [196, 200], [196, 296], 3, { col: '#00d0ff', bonus: 15000 }); K.bank('towerR', [304, 296], [304, 200], 3, { col: '#ff3e8a', bonus: 15000 });
      K.wall([[196, 200], [216, 160]]); K.wall([[304, 200], [284, 160]]); K.hole('club', 250, 172, 20, { col: '#ffb000', hold: 1.3, eject: [0, 520], lamp: [0, 150] });
      K.gate('light', [200, 318], [300, 318], { col: '#8aff5a' });
      [[372, 190], [410, 250], [356, 270]].forEach(([x, y]) => K.bumper(x, y, 18, { col: '#00d0ff', pts: 800 }));
      K.spinner('billboard', [100, 300], [150, 300], { col: '#ff3e8a' });
      K.mover('taxi1', [140, 540], [330, 420], 34, .32, { col: '#ffb000', pts: 2500 }); K.mover('taxi2', [140, 540], [330, 420], 34, .32, { col: '#ffb000', pts: 2500, u: .5 });
      K.teleport('subway', { x: 118, y: 470, r: 18 }, { x: 420, y: 130, vx: -260, vy: 240 }, { col: '#8aff5a' });
      K.ramp('elevator', [330, 500, 382, 552], [[356, 526], [360, 430], [440, 330], [452, 200], [380, 90], [250, 54], [150, 60], [100, 76]], 140, { style: 'acrylic', col: '#00d0ff', pts: 9000, opacity: .32 });
      K.ramp('overpass', [150, 560, 200, 612], [[175, 586], [170, 470], [80, 380], [60, 240], [120, 140], [250, 120], [320, 160], [400, 330], [410, 560], [363, 784]], 130, { style: 'wire', col: '#ff3e8a', pts: 10000 });
      /* the lower half: a square tower on the left, a curved sweep on the right, both filled solid; hydrant slingshots; taxi kickbacks */
      const fl = K.mainFlippers(148, 327, 890);
      K.lowerSide(0, { f: fl[0], lx: 78, ty: 768, top: [[10, 640], [32, 640], [32, 748]], col: '#14141c', kick: { name: 'TAXI' } }); K.lowerSide(1, { f: fl[1], lx: 397, ty: 768, top: [[458, 600], [450, 660], [436, 720], [438, 748]], col: '#14141c', kick: { name: 'TAXI' } });
      K.bumper(124, 668, 13, { col: '#ff3e8a', pts: 500, hydrant: true }); K.bumper(351, 668, 13, { col: '#ff3e8a', pts: 500, hydrant: true });
      K.centrePost();
      for (let i = 0; i < 6; i++) K.lamp('sky' + i, 205 + i * 18, 352, 6, i < 3 ? '#00d0ff' : '#ff3e8a'); K.lamp('lights', 250, 600, 13, '#ffb000', 'star'); },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'hole' && o.id === 'club') { E.combo('club'); if (st.mb === 'citylights') { E.jackpot(200000 * (1 + (st.x.jk = (st.x.jk || 0) + 1)), o.x, o.y, 'CLUB JACKPOT'); return; }
        E.say('LIVE AT THE JAZZ CLUB', '#ffb000', 0, 'BIG'); if (mi === 0 && E.prog('club', 1, 2)) E.missionDone(70000);
        if (st.x.lightsLit) { st.x.lightsLit = false; E.startMB('citylights', 2, k => [250, 220, k ? 160 : -160, 300]); if (mi === 4) E.missionDone(120000); } }
      if (ev === 'bank') { st.x.sky |= o.id === 'towerL' ? 1 : 2; E.say(o.id === 'towerL' ? 'WEST TOWER DOWN' : 'EAST TOWER DOWN', o.col); if (st.x.sky === 3) { st.x.sky = 0; E.pts(60000, 250, 250, '#fff'); E.say('SKYLINE BUILT', '#ffffff', 0, 'BIG'); if (mi === 1) E.missionDone(80000); } }
      if (ev === 'mover') { E.say('TAXI!', '#ffb000'); if (mi === 2 && E.prog('taxi', 1, 5, 'TAXIS')) E.missionDone(70000); }
      if (ev === 'tele') { E.say('SUBWAY', '#8aff5a'); E.combo('subway'); if (mi === 3 && E.prog('sub', 1, 3, 'SUBWAY')) E.missionDone(80000); }
      if (ev === 'ramp') { E.combo(o.id); if (o.id === 'elevator' && !st.mb) { st.x.elev = (st.x.elev || 0) + 1; if (st.x.elev >= 2) { st.x.elev = 0; st.x.lightsLit = true; E.say('ROOFTOP · CLUB LIT FOR CITY LIGHTS', '#00d0ff'); } else E.say('ELEVATOR · ONCE MORE LIGHTS THE CLUB', '#00d0ff'); } }
      if (ev === 'gateHit') E.say('RED LIGHT', '#ff3e8a');
      if (ev === 'mbEnd') st.x.jk = 0; },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv(); if (kind === 'hole') { M.solo('lyric', 0, g, E.V('lead')); M.chordHere(E.V('chord'), { gain: 1.1, roll: true }); return true; } return false; },
    step(dt, E) { const T = E.T, st = E.st; T.gates[0].open = st.mb ? true : (st.t % 7) < 3.5; },   /* the traffic light: green half the time, always green in City Lights */
    lights(set, k, E) { const st = E.st, T = E.T; for (let i = 0; i < 6; i++) { const bk = T.banks[i < 3 ? 0 : 1]; set('sky' + i, bk.tg[i % 3].down ? 1 : .08); } set('lights', st.mb ? k.fast : st.x.lightsLit ? k.slow : 0); set('hole:club', st.x.lightsLit ? k.fast : T.gates[0].open ? k.slow : .1); },
    status: E => (E.T.gates[0].open ? 'GREEN' : 'RED'),
    /* the playfield: wet asphalt at night with neon reflections, crosswalks, a street grid seen from above, lit windows on the tower sides */
    art(c, T) { c.fillStyle = '#0c0c12'; c.fillRect(0, 0, 500, 1000);
      for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; c.fillRect(Math.random() * 500, Math.random() * 1000, 3, 3); }
      c.fillStyle = '#1a1a24'; [[60, 380, 120, 90], [330, 560, 110, 110], [40, 520, 80, 60], [380, 400, 70, 80]].forEach(([x, y, w, h]) => { c.fillRect(x, y, w, h); for (let yy = y + 6; yy < y + h - 6; yy += 12) for (let xx = x + 6; xx < x + w - 6; xx += 10) { c.fillStyle = Math.random() < .5 ? 'rgba(255,200,90,.55)' : 'rgba(40,40,60,.8)'; c.fillRect(xx, yy, 6, 7); } c.fillStyle = '#1a1a24'; });
      c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 8; i++) c.fillRect(196 + i * 14, 330, 8, 28);
      c.strokeStyle = 'rgba(255,176,0,.35)'; c.setLineDash([14, 12]); c.lineWidth = 3; c.beginPath(); c.moveTo(140, 540); c.lineTo(330, 420); c.stroke(); c.setLineDash([]);
      [['#ff3e8a', 120, 760], ['#00d0ff', 380, 760], ['#ffb000', 250, 640]].forEach(([col, x, y]) => { const g = c.createRadialGradient(x, y, 0, x, y, 90); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - 90, y - 90, 180, 180); });
      c.save(); c.translate(250, 712); c.font = 'italic 900 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff3e8a'; c.shadowBlur = 14; c.fillStyle = '#ffd8ea'; c.fillText('Neon City', 0, 0); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 9px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
      lab('JAZZ CLUB', 250, 140, '#ffd27a'); lab('SUBWAY', 118, 506, '#b8ff9a'); lab('ELEVATOR', 356, 572, '#9ff0ff'); lab('OVERPASS', 175, 632, '#ffa0c8'); lab('AVENUE', 240, 470, '#ffd27a', -.56); lab('BILLBOARD', 125, 326, '#ffa0c8'); lab('SHOOT AGAIN', 237, 950, '#ffd27a'); },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, canvasTex, radial } = K;
        /* the skyscrapers rise behind their banks, windows lit; they go dark floor by floor as targets drop */
        const win = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#16161e'; c.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 12) for (let x = 4; x < w; x += 10) { c.fillStyle = Math.random() < .6 ? '#ffd27a' : '#2a2a38'; c.fillRect(x, y, 6, 7); } });
        X.towers = [[178, 246, '#00d0ff'], [322, 246, '#ff3e8a']].map(([x, y, col]) => { const m = mat({ map: win, emissive: '#ffffff', emissiveMap: win, emissiveIntensity: .7, roughness: .4 }), t = new THREE.Mesh(new THREE.BoxGeometry(.18, .8, .5), m); t.position.copy(v3(x, y, .4)); t.castShadow = true; scn.add(t); const top = new THREE.Mesh(new THREE.BoxGeometry(.2, .02, .52), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); top.position.copy(v3(x, y, .81)); scn.add(top); return { m, top }; });
        /* the traffic light on its pole beside the canyon */
        const tl = new THREE.Group(); tl.position.copy(v3(318, 330, 0)); scn.add(tl); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .4, 6), X.steel); pole.position.y = .2; tl.add(pole); const box = new THREE.Mesh(new THREE.BoxGeometry(.06, .16, .05), mat({ color: '#202020' })); box.position.y = .44; tl.add(box);
        X.red = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); X.red.position.set(0, .49, .03); tl.add(X.red); X.green = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#30ff60', toneMapped: false })); X.green.position.set(0, .39, .03); tl.add(X.green);
        /* taxis on the avenue */
        X.taxis = T.movers.map(() => { const g = new THREE.Group(), y = mat({ color: '#ffb000', roughness: .35, metalness: .2 }); const body = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, .08), y); body.position.y = .04; g.add(body); const cab = new THREE.Mesh(new THREE.BoxGeometry(.08, .04, .07), mat({ color: '#203040', roughness: .1, metalness: .5 })); cab.position.y = .085; g.add(cab); const sign = new THREE.Mesh(new THREE.BoxGeometry(.03, .015, .02), new THREE.MeshBasicMaterial({ color: '#fff4c0', toneMapped: false })); sign.position.y = .113; g.add(sign); g.traverse(o => { o.castShadow = true; }); scn.add(g); return g; });
        /* the subway entrance: green lamp posts */
        X.subLamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]), color: '#8aff5a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); X.subLamp.position.copy(v3(118, 440, .3)); X.subLamp.scale.setScalar(.35); scn.add(X.subLamp);
        const sky = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05050a'); g.addColorStop(1, '#2a1a4a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 40) { const bh = 60 + ((x * 37) % 150); c.fillStyle = '#0a0a12'; c.fillRect(x, h - bh, 36, bh); for (let y = h - bh + 6; y < h; y += 10) for (let xx = x + 4; xx < x + 32; xx += 8) if (Math.random() < .4) { c.fillStyle = '#ffd27a'; c.fillRect(xx, y, 4, 5); } } });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.6), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, .8, -5.1); scn.add(back); },
      update(K, T, st, X, f) { const t = st.t, open = T.gates[0].open;
        X.towers.forEach((q, i) => { const down = T.banks[i].tg.filter(g => g.down).length; q.m.emissiveIntensity = (.7 - down * .2) * f.gi + st.fx.all; q.top.material.color.set(i ? '#ff3e8a' : '#00d0ff').multiplyScalar(.6 + f.pulse * .8); });
        X.red.visible = !open; X.green.visible = open; X.movers[0].o.visible = X.movers[1].o.visible = false;
        T.movers.forEach((m, i) => { const g = X.taxis[i]; g.position.set(K.wx(m.x), .01 + m.fl * .05, K.wz(m.y)); g.rotation.y = Math.atan2(-(420 - 540), 330 - 140) * 0 + (m.dir > 0 ? .56 : .56 + Math.PI); });
        X.subLamp.material.opacity = .5 + .5 * Math.sin(t * 3) + T.tele[0].fl; } } };
  return d; })());
