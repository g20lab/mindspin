/* ======================= NEBULA: galactic adventure pinball (PINPRO table) =======================
   Centre: a black hole that pulls the ball in and swallows it, with three planets orbiting it (moving targets). A wormhole saucer
   left of centre throws the ball out of the top-right sky into the twin bumpers. The Event Horizon wire ramp loops over the planets;
   the Comet ramp climbs the left side and crosses the top. Asteroid drop bank on the right, asteroid-belt bumpers top left,
   a satellite spinner in the left orbit, STAR lanes at the top, an upper-left flipper fed by the orbit.
   Missions: Complete the Planetary Orbit · Activate the Wormhole · Escape the Black Hole · Survive the Meteor Shower · Trigger the Supernova. */
PINPRO.def((() => {
  const BH = { x: 250, y: 340 };
  const d = { id: 'nebula', n: 'Nebula', groove: 'trance', pal: ['#7d5dff', '#3ef3ff', '#ffd23e', '#ff5df0', '#ffffff'], dmd: [.55, .8, 1],
    voices: { bump: ['harp', 'piano'], bass: ['cbass', 'cello'], chord: ['strings', 'choir'], lead: ['flute', 'strings'], arp: ['harp', 'piano'], bell: ['harp', 'piano'] },
    band: [1, 2, 3, 3, 4], skillLanes: 'star',
    look: { cab: '#0b0a26', rail: '#c8d2ff', rubber: '#7d5dff', sling: '#4a6aff', bumpCol: '#6a4dff', capGlow: '#9fd8ff', trim: '#9fb4ff', sky: '#6a7dff', ground: '#0a0620', rim: '#b48cff', floorGlow: .62,
      cap: (c, w) => { const m = w / 2, g = c.createRadialGradient(m, m, 2, m, m, m); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#a8d8ff'); g.addColorStop(.6, '#4a3aa8'); g.addColorStop(1, '#120a3a'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(m, m, m * .8, m * .28, -.4, 0, TAU); c.stroke(); },
      slingTex: (c, w) => { c.fillStyle = '#2a3aa8'; c.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() + ')'; c.fillRect(Math.random() * w, Math.random() * w, 1.5, 1.5); } } },
    missions: [
      { n: 'PLANETARY ORBIT', how: 'Hit all three orbiting planets', start: E => { E.T.rotors[0].lit = [true, true, true]; } },
      { n: 'ACTIVATE THE WORMHOLE', how: 'Shoot the wormhole twice', start: E => { E.T.tele[0].lit = true; } },
      { n: 'ESCAPE THE BLACK HOLE', how: 'Get swallowed 3 times and break free', start: E => { E.T.wells[0].k = .55; E.T.wells[0].core = 18; } },
      { n: 'SURVIVE THE METEOR SHOWER', how: 'Drop 6 asteroids during the shower', start: E => { E.startMB('meteor shower', 2, k => [130 + k * 220, 70, k ? -120 : 120, 300]); E.st.x.meteor = 1; } },
      { n: 'TRIGGER THE SUPERNOVA', how: 'Event Horizon 3 times, then the black hole', start: E => { E.st.x.nova = 0; E.T.wells[0].core = 0; } }],
    build(K) { const T = K.T, cx = 253, rx = 243, cy = 230, ry = 220;
      K.cabinet([[10, 995], [10, cy], ...K.arc(0, 0, 1, Math.PI, Math.PI * 2, 26).slice(1).map(([x, y]) => [cx + x * rx, cy + y * ry]), [496, 995]]);
      K.shooter(458, 262); T.gate.a = [458, 262]; T.gate.b = [496, 246];
      K.wall([[58, 300], [58, 540]]); K.wall([[10, 536], [56, 600]], { e: .2 });                        /* left orbit lane, funnelled onto the upper flipper */
                                                                          /* the long right return lane to the inlane */
      [[220, 50], [260, 48], [300, 50], [340, 54]].forEach(([x, y]) => K.wall([[x, y], [x, y + 46]], { k: 'post' }));
      ['S', 'T', 'A', 'R'].forEach((s, i) => K.lane('star', 200 + i * 40, 80, { name: s }));
      
      
      [[96, 168, 19], [150, 128, 19], [146, 214, 20]].forEach(([x, y, r]) => K.bumper(x, y, r, { col: '#6a4dff' }));   /* the asteroid belt */
      [[372, 160, 17], [412, 208, 16]].forEach(([x, y, r]) => K.bumper(x, y, r, { col: '#ff5df0', pts: 700 }));         /* the twin stars */
      K.well('blackhole', BH.x, BH.y, 118, .3, { col: '#7d5dff', core: 0, hold: 1.2 }); K.well('drift', 96, 300, 52, .35, { col: '#3ef3ff', on: false });
      K.rotor('planets', BH.x, BH.y, 98, 3, { r: 15, w: .55, cols: ['#ff9f43', '#3ef3ff', '#b6ff6a'], hub: 22, pts: 2500 });
      K.teleport('wormhole', { x: 205, y: 572, r: 18 }, { x: 392, y: 112, vx: -320, vy: 260 }, { col: '#ff5df0' });
      K.bank('asteroids', [398, 492], [408, 612], 4, { col: '#ff9f43', bonus: 20000 });
      K.spinner('satellite', [12, 430], [56, 430], { col: '#3ef3ff' });
      K.ramp('horizon', [292, 560, 348, 618], [[320, 590], [352, 470], [346, 360], [302, 258], [250, 234], [196, 254], [160, 330], [160, 430], [150, 540], [104, 640], [112, 784]], 110, { style: 'wire', col: '#ff5df0', pts: 12000 });
      K.ramp('comet', [100, 498, 152, 558], [[126, 530], [116, 400], [108, 284], [132, 172], [200, 104], [300, 96], [380, 136], [436, 236], [440, 380], [440, 520], [418, 640], [363, 784]], 140, { style: 'acrylic', col: '#3ef3ff', pts: 10000 });
      /* the lower half: rounded porthole sides filled solid, narrow outlanes beside the inlanes, the upper flipper on the left and a moon on the right for slingshots, escape pods in both outlanes */
      const fl = K.mainFlippers(160, 315, 892); K.flipper(62, 604, 1, 58);
      K.lowerSide(0, { f: fl[0], lx: 62, ty: 770, top: [[10, 650], [13, 700], [17, 750]], col: '#14123a', kick: { name: 'ESCAPE POD', relaunch: true } }); K.lowerSide(1, { f: fl[1], lx: 393, ty: 770, top: [[458, 630], [452, 690], [440, 745]], col: '#14123a', kick: { name: 'ESCAPE POD' } });
      K.bumper(357, 646, 16, { col: '#ffd8a0', pts: 500, moon: true }); K.centrePost();
      K.lamp('nova', 250, 470, 12, '#ffffff', 'star'); [0, 1, 2].forEach(k => K.lamp('planet' + k, 214 + k * 36, 505, 7, ['#ff9f43', '#3ef3ff', '#b6ff6a'][k])); [0, 1, 2].forEach(k => K.lamp('bh' + k, 228 + k * 22, 450, 6, '#b48cff'));
      T.x = { BH }; },
    on(ev, o, b, E) { const st = E.st, T = E.T, mi = st.mi;
      if (ev === 'rotor' && o.ro.id === 'planets') { if (mi === 0 && o.ro.lit[o.k]) { o.ro.lit[o.k] = false; E.say('PLANET ' + (3 - o.ro.lit.filter(Boolean).length) + '/3', '#ffd23e'); if (!o.ro.lit.some(Boolean)) E.missionDone(60000); } }
      if (ev === 'tele') { E.combo('worm'); if (mi === 1 && E.prog('worm', 1, 2, 'WORMHOLE')) E.missionDone(75000); }
      if (ev === 'well' && o.id === 'blackhole') { E.pts(25000, BH.x, BH.y, '#b48cff'); E.say('SWALLOWED BY THE BLACK HOLE', '#b48cff', 0, 'BIG'); E.st.fx.dark = .6; if (mi === 2 && E.prog('bh', 1, 3)) { T.wells[0].core = 0; T.wells[0].k = .3; E.missionDone(90000); }
        if (mi === 4 && st.x.nova >= 3) { st.x.nova = 0; T.wells[0].core = 0; E.jackpot(500000, BH.x, BH.y, 'SUPERNOVA'); st.x.flare = 1; E.fireworks(10); E.missionDone(150000); } }
      if (ev === 'wellOut' && o.id === 'blackhole') { b.vx = (Math.random() < .5 ? -1 : 1) * 420; b.vy = 640; E.say('ESCAPED!', '#3ef3ff'); return true; }
      if (ev === 'drop' && o.id === 'asteroids' && st.x.meteor) { if (E.prog('ast', 1, 6, 'ASTEROIDS')) { st.x.meteor = 0; E.jackpot(200000, 400, 550, 'METEOR JACKPOT'); E.missionDone(100000); } }
      if (ev === 'bank' && o.id === 'asteroids') { T.wells[1].on = true; E.later(12, () => { T.wells[1].on = false; }); E.say('ASTEROID FIELD CLEARED · DRIFT FIELD ON', '#ff9f43'); }
      if (ev === 'ramp' && o.id === 'horizon') { if (mi === 4) { st.x.nova = (st.x.nova || 0) + 1; E.say(st.x.nova >= 3 ? 'BLACK HOLE LIT FOR SUPERNOVA' : 'EVENT HORIZON ' + st.x.nova + '/3', '#ff5df0'); if (st.x.nova >= 3) T.wells[0].core = 18; } }
      if (ev === 'ramp' && o.id === 'comet') { st.x.comets = (st.x.comets || 0) + 1; if (st.x.comets % 3 === 0) { T.kicks.forEach(k => { k.lit = true; }); E.say('COMET · KICKBACKS LIT', '#3ef3ff'); } }
      if (ev === 'lanesAll' && o === 'star') { st.x.mult = Math.min(5, (st.x.mult || 1) + 1); E.say('STAR LANES · ×' + st.x.mult, '#ffd23e'); }
      if (ev === 'spin') { st.x.sat = (st.x.sat || 0) + 1; if (st.x.sat % 40 === 0) { T.tele[0].lit = true; E.say('SATELLITE LINK · WORMHOLE OPEN', '#3ef3ff'); } }
      if (ev === 'mbEnd' && o === 'meteor shower' && st.mi === 3 && !st.mp.done) { st.x.meteor = 0; E.say('SHOWER OVER · TRY AGAIN', '#ff9f43'); E.later(1.5, () => E.beginMission(3)); }
      if (ev === 'missionDone' && st.mi === 4) { E.T.rotors[0].w = .55; } },
    sound(kind, i, E) { const M = E.MUS(); if (!M.M.on) return false; const g = E.grv();
      if (kind === 'ramp') { M.rise(0, 1, E.V('arp'), [0, 2, 4, 7, 9, 12, 14, 16], g); return true; }      /* ramps climb a scale */
      if (kind === 'well') { M.chordHere(E.V('chord'), { gain: 1.2, roll: false, oct: -1 }); M.hit(0, g, E.V('bass'), -2, null, 1.4); return true; } return false; },
    step(dt, E) { const T = E.T, st = E.st; T.rotors[0].w = .55 + (st.mb ? .4 : 0) + (st.mi === 4 ? .3 : 0); T.tele[0].lit = st.mi === 1 || T.tele[0].lit; },
    lights(set, k, E) { const st = E.st, T = E.T; T.rotors[0].lit.forEach((l, i) => set('planet' + i, l ? k.bl : (st.mi > 0 ? 1 : 0))); [0, 1, 2].forEach(i => set('bh' + i, (st.mp.bh || 0) > i ? 1 : st.mi === 2 ? k.slow : 0)); set('nova', st.mi === 4 ? ((st.x.nova || 0) >= 3 ? k.bl : (st.x.nova || 0) / 3) : 0); },
    status: E => (E.st.mi === 4 ? (E.st.x.nova || 0) + '/3' : ''),
    /* the playfield: deep space, nebula clouds, a starfield, hull plating and glowing conduits, the black hole's gold orbit rings */
    art(c, T, neon) { const R2 = (a, b) => a + Math.random() * (b - a);
      const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, '#080420'); g.addColorStop(.5, '#0c0a2e'); g.addColorStop(1, '#04020e'); c.fillStyle = g; c.fillRect(0, 0, 500, 1000);
      [[120, 260, 200, '120,60,255'], [380, 420, 220, '255,60,200'], [220, 700, 240, '40,140,255'], [400, 120, 150, '60,220,255']].forEach(([x, y, r, col]) => { for (let i = 0; i < 6; i++) { const gx = x + R2(-60, 60), gy = y + R2(-60, 60), rg = c.createRadialGradient(gx, gy, 0, gx, gy, r * R2(.4, .8)); rg.addColorStop(0, `rgba(${col},.22)`); rg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = rg; c.fillRect(0, 0, 500, 1000); } });
      for (let i = 0; i < 700; i++) { const s = Math.random(); c.fillStyle = `rgba(255,255,255,${R2(.2, .9) * (s < .9 ? .6 : 1)})`; c.fillRect(R2(0, 500), R2(0, 1000), s < .95 ? 1 : 2, s < .95 ? 1 : 2); }
      c.save(); c.translate(BH.x, BH.y); for (let r = 60; r < 150; r += 18) { c.strokeStyle = `rgba(255,210,80,${.35 - r / 600})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, r, r * .96, 0, 0, TAU); c.stroke(); }
        const bh = c.createRadialGradient(0, 0, 8, 0, 0, 70); bh.addColorStop(0, '#000'); bh.addColorStop(.5, 'rgba(0,0,0,.9)'); bh.addColorStop(.8, 'rgba(120,60,255,.35)'); bh.addColorStop(1, 'rgba(120,60,255,0)'); c.fillStyle = bh; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = 'rgba(160,200,255,.18)'; c.lineWidth = 1; [[[60, 780], [110, 740], [170, 760], [210, 720]], [[300, 720], [350, 760], [400, 740], [440, 780]]].forEach(L => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); L.forEach(p => { c.fillStyle = 'rgba(200,230,255,.7)'; c.beginPath(); c.arc(p[0], p[1], 2, 0, TAU); c.fill(); }); });
      for (let y = 820; y < 1000; y += 30) for (let x = 0; x < 500; x += 70) { c.fillStyle = 'rgba(150,160,200,.08)'; c.fillRect(x + 2, y + 2, 66, 26); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(x + 2, y + 2, 66, 26); c.fillStyle = 'rgba(220,230,255,.25)'; [[x + 6, y + 6], [x + 64, y + 6], [x + 6, y + 24], [x + 64, y + 24]].forEach(([a, b]) => c.fillRect(a, b, 1.5, 1.5)); }   /* hull plating */
      c.strokeStyle = 'rgba(80,220,255,.35)'; c.lineWidth = 2; [[[30, 300], [30, 600]], [[470, 300], [470, 700]], [[180, 820], [320, 820]]].forEach(L => { c.beginPath(); c.moveTo(L[0][0], L[0][1]); c.lineTo(L[1][0], L[1][1]); c.stroke(); });   /* conduits */
      [[300, 640, 28, '#d88a3a'], [430, 870, 16, '#5ad8ff'], [60, 470, 14, '#ff7aa8']].forEach(([x, y, r, col]) => { const pg = c.createRadialGradient(x - r * .4, y - r * .4, 2, x, y, r); pg.addColorStop(0, '#fff'); pg.addColorStop(.3, col); pg.addColorStop(1, 'rgba(0,0,0,.8)'); c.globalAlpha = .55; c.fillStyle = pg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; });
      c.save(); c.translate(250, 690); c.font = '900 34px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 6; c.strokeText('NEBULA', 0, 0); const lg = c.createLinearGradient(0, -16, 0, 16); lg.addColorStop(0, '#e8f4ff'); lg.addColorStop(.5, '#7aa8ff'); lg.addColorStop(1, '#d8b8ff'); c.fillStyle = lg; c.globalAlpha = .7; c.fillText('NEBULA', 0, 0); c.restore();
      const lab = (s, x, y, col, rot) => { c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = '800 ' + (s.length > 10 ? 8 : 9) + 'px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = col; c.globalAlpha = .8; c.fillText(s, 0, 0); c.restore(); };
      lab('EVENT HORIZON', 320, 655, '#ff9ae8', -.2); lab('COMET', 128, 595, '#9ff8ff'); lab('WORMHOLE', 205, 610, '#ff9ae8'); lab('ASTEROIDS', 370, 640, '#ffc080'); lab('SATELLITE', 34, 470, '#9ff8ff', -Math.PI / 2); lab('SHOOT AGAIN', 237, 950, '#9fc');
      ['S', 'T', 'A', 'R'].forEach((l, i) => lab(l, 200 + i * 40, 122, '#ffe58a')); },
    surface(c) { for (let y = 820; y < 1000; y += 30) for (let x = 0; x < 500; x += 70) { c.strokeStyle = '#4a4a4a'; c.lineWidth = 2; c.strokeRect(x + 2, y + 2, 66, 26); c.fillStyle = '#b0b0b0'; [[x + 6, y + 6], [x + 64, y + 6], [x + 6, y + 24], [x + 64, y + 24]].forEach(([a, b]) => c.fillRect(a - 1, b - 1, 3, 3)); } },
    three: {
      build(K, T, X) { const { THREE, scn, mat, v3, radial, canvasTex, S } = K;
        /* the black hole: an event horizon, a tilted accretion disk that glows and turns, a lensing ring */
        const g = new THREE.Group(); g.position.copy(v3(BH.x, BH.y, .02)); scn.add(g); X.bh = g;
        g.add(new THREE.Mesh(new THREE.SphereGeometry(.17, 32, 20), new THREE.MeshBasicMaterial({ color: '#000000' })));
        const diskT = canvasTex(256, 256, (c, w) => { const m = w / 2; for (let r = m; r > 20; r -= 2) { const k = 1 - r / m; c.strokeStyle = `hsla(${30 + k * 260},100%,${45 + k * 30}%,${.15 + k * .6})`; c.lineWidth = 2.5; c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); } });
        X.disk = new THREE.Mesh(new THREE.RingGeometry(.2, .62, 64), new THREE.MeshBasicMaterial({ map: diskT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); X.disk.rotation.x = -Math.PI / 2 + .35; X.disk.position.y = .12; g.add(X.disk);
        X.lens = new THREE.Mesh(new THREE.TorusGeometry(.2, .012, 8, 64), new THREE.MeshBasicMaterial({ color: '#d8c0ff' })); X.lens.position.y = .12; g.add(X.lens);
        /* the planets: banded textures, one with rings, on the rotor */
        const band = (c1, c2) => canvasTex(128, 64, (c, w, h) => { for (let y = 0; y < h; y += 4) { c.fillStyle = Math.sin(y * .4) > 0 ? c1 : c2; c.fillRect(0, y, w, 4); } });
        const rot = X.rotors[0]; rot.parts.forEach((p, k) => { p.material = mat({ map: band(['#ffb070', '#7ad8ff', '#c8ff8a'][k], ['#a0502a', '#2a6aa8', '#5a9a3a'][k]), emissive: ['#ff9f43', '#3ef3ff', '#b6ff6a'][k], emissiveIntensity: .25, roughness: .6 }); p.position.y += .06;
          if (k === 0) { const ring = new THREE.Mesh(new THREE.RingGeometry(.2, .27, 40), new THREE.MeshBasicMaterial({ color: '#ffd8a0', transparent: true, opacity: .7, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2 + .5; p.add(ring); } });
        /* the sky behind the cabinet: a nebula and stars */
        const sky = canvasTex(1024, 384, (c, w, h) => { c.fillStyle = '#04020e'; c.fillRect(0, 0, w, h); [[200, 180, '120,60,255'], [600, 120, '255,60,200'], [850, 220, '40,160,255']].forEach(([x, y, col]) => { const rg = c.createRadialGradient(x, y, 0, x, y, 260); rg.addColorStop(0, `rgba(${col},.55)`); rg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = rg; c.fillRect(0, 0, w, h); }); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${Math.random()})`; c.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4); } });
        const back = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: sky })); back.position.set(0, 1.1, -5.1); scn.add(back); X.sky = back;
        /* meteors for the shower */
        const mt = radial([[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,180,80,.6)'], [1, 'rgba(255,120,40,0)']]); X.meteors = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(.5, .12, 1); s.visible = false; scn.add(s); X.meteors.push({ s, t: Math.random() }); }
        /* glowing conduits along the cabinet */
        X.cond = new THREE.Mesh(K.tube([v3(18, 300, .03), v3(18, 980, .03)], .012, 20), new THREE.MeshBasicMaterial({ color: '#3ef3ff' })); scn.add(X.cond); X.cond2 = new THREE.Mesh(K.tube([v3(482, 300, .03), v3(482, 980, .03)], .012, 20), new THREE.MeshBasicMaterial({ color: '#3ef3ff' })); scn.add(X.cond2); },
      update(K, T, st, X, f) { const t = st.t; X.disk.rotation.z = t * (.8 + (st.mb ? 1 : 0)); const w = T.wells[0]; X.disk.material.opacity = .7 + w.fl * .6; X.bh.scale.setScalar(1 + w.fl * .25 + (st.x.flare || 0) * 2);
        if (st.x.flare) st.x.flare = Math.max(0, st.x.flare - .02); X.lens.material.color.set('#d8c0ff').multiplyScalar(1 + f.pulse * .8 * f.EN + w.fl * 2);
        const c = (.5 + .5 * Math.sin(t * 3)) * f.gi; X.cond.material.color.set('#3ef3ff').multiplyScalar(.4 + c + st.fx.all); X.cond2.material.color.copy(X.cond.material.color);
        X.meteors.forEach((m, i) => { const on = !!st.x.meteor || st.mi === 3; m.s.visible = on; if (!on) return; m.t += .012 + i * .002; if (m.t > 1) m.t = 0; m.s.position.set(-2.6 + m.t * 5, 2.2 - m.t * 2.2, -4.6 + i * .3); m.s.material.rotation = -.42; }); } } };
  return d; })());
