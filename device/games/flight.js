/* ======================= Star Blaster's forward-flight worlds (founder spec "Galacta Evolution", 18 Dec 2026) =======================
   One engine for five worlds you fly INTO: Cosmic Odyssey, Neon Overdrive, Rhythm Galaxy, Alien Bloom and Prism Universe.
   Classic Star Blaster (blaster.js) keeps its vertical shooter; when another world is chosen, blaster.js hands over to this.
     · Depth: everything lives in a 3D space ahead of the ship and is projected with perspective, so objects emerge small in the
       distance, grow as they approach, swing round and alongside the ship and leave past the screen edges. Behind them a
       shader backdrop (WebGL, like the Kaleidoscope) streams towards you; scenery on both sides gives parallax.
     · The world is the instrument: every musical object can be played with a finger, wherever it is and however big it looks
       right now (the touch test follows its projected position and size). Play several fingers at once while steering by
       tilting; shooting is separate and optional. Taps never need a shot.
     · Each object answers in its own way (glows, rings out waves, blooms, vibrates, spins, scatters light) and plays through
       the shared music engine: in key, on the beat when a beat runs, recorded by the loop pedal, saved and exported as usual.
     · Arcade scores each object once (a tap or a hit, never both), with combos, on-beat bonuses and hazards to dodge;
       Free Flow has no score, no hazards and nothing to lose, and shots play objects instead of breaking them.
     · Weapons: a plain shot, plus three abilities per world hidden in the Jam keyboard (a stair key, an effect key, both
       thumbs together), each with a cooldown. Every other key is music.
   Steering is Star Blaster's own, unchanged (same tilt mapping, same drag). */
const FLIGHT = (() => {
  const TAU = Math.PI * 2, K = .92, ZF = 22, ZS = 1.5, BIG = 1.55;   /* BIG: objects' size on screen */   /* focal length, far plane, the ship's plane */
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const packs = () => grid.packs();
  const SPR = {};   /* sprites, painted once at a generous size and scaled when drawn */
  function spr(key, S, paint) { let s = SPR[key]; if (s) return s; const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.translate(S / 2, S / 2); paint(c, S / 2); return (SPR[key] = cv); }
  const rg = (c, x0, y0, r0, x1, y1, r1, stops) => { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const lg = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  function glow(c, r, col, a = 1) { c.fillStyle = rg(c, 0, 0, 0, 0, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.globalAlpha = a; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function sphere(c, r, light, mid, dark) { c.fillStyle = rg(c, -r * .38, -r * .42, r * .05, 0, 0, r, [[0, light], [.55, mid], [1, dark]]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
  function shade(c, r, a = .55) { c.fillStyle = rg(c, -r * .45, -r * .45, r * .2, r * .2, r * .2, r * 1.15, [[0, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,' + a * .35 + ')'], [1, 'rgba(0,0,0,' + a + ')']]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
  function spec(c, x, y, r, a = .8) { c.fillStyle = rg(c, x, y, 0, x, y, r, [[0, 'rgba(255,255,255,' + a + ')'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }

  /* ======================= the art: every object and ship painted with light, depth and material ======================= */
  const ART = {
    /* ---- Cosmic Odyssey ---- */
    star: (c, R, h) => { const col = ['#bfe3ff', '#fff3d6', '#ffd1a6', '#d9c8ff'][h % 4]; glow(c, R, col, .55); glow(c, R * .45, '#fff', .9);
      c.save(); c.globalCompositeOperation = 'lighter'; [0, 1, 2, 3].forEach(k => { c.rotate(Math.PI / 4); c.fillStyle = lg(c, -R, 0, R, 0, [[0, 'rgba(255,255,255,0)'], [.5, k % 2 ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-R, -R * (k % 2 ? .012 : .025), R * 2, R * (k % 2 ? .024 : .05)); }); c.restore(); },
    planet: (c, R, h) => { const P = [['#ffe0b0', '#d98a4a', '#3a1608'], ['#c9f0ff', '#4a8fc8', '#08183a'], ['#f2d0ff', '#9a5ac8', '#1e0838'], ['#d6ffd8', '#4aa070', '#062214']][h % 4], r = R * .72;
      glow(c, R, P[1], .35); sphere(c, r, ...P); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${.06 + (i % 3) * .03})`; c.beginPath(); c.ellipse(0, -r + (i + .5) * r * 2 / 9, r * 1.2, r * (.05 + (i % 4) * .02), .12, 0, TAU); c.fill(); }
      if (h % 2) { c.fillStyle = 'rgba(255,240,220,.25)'; c.beginPath(); c.ellipse(r * .3, r * .2, r * .2, r * .11, .2, 0, TAU); c.fill(); }
      c.restore(); shade(c, r, .75); c.strokeStyle = rg(c, -r * .4, -r * .4, r * .5, 0, 0, r * 1.05, [[0, 'rgba(255,255,255,0)'], [1, P[0]]]); c.globalAlpha = .55; c.lineWidth = r * .07; c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.stroke(); c.globalAlpha = 1; },
    ringed: (c, R, h) => { const r = R * .48, ring = (front) => { c.save(); c.rotate(-.32); c.scale(1, .32); for (let i = 0; i < 6; i++) { c.strokeStyle = `rgba(${i % 2 ? '255,228,190' : '210,180,150'},${.55 - i * .06})`; c.lineWidth = R * .045; c.beginPath(); c.arc(0, 0, r * (1.4 + i * .12), front ? 0 : Math.PI, front ? Math.PI : TAU); c.stroke(); } c.restore(); };
      glow(c, R, '#ffcf8a', .25); ring(false); sphere(c, r, '#fff0c8', '#d9a35a', '#4a2a10'); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); for (let i = 0; i < 7; i++) { c.fillStyle = `rgba(90,50,20,${.12 + (i % 3) * .05})`; c.fillRect(-r, -r + i * r * .3, r * 2, r * .09); } c.restore(); shade(c, r, .7); ring(true); },
    comet: (c, R) => { glow(c, R * .5, '#bff6ff', .7); sphere(c, R * .13, '#ffffff', '#cdeeff', '#6aa8d0'); spec(c, -R * .04, -R * .04, R * .06, .9); },
    nebula: (c, R, h) => { const cols = [['rgba(255,90,200,', 'rgba(120,80,255,'], ['rgba(60,200,255,', 'rgba(140,90,255,'], ['rgba(255,150,80,', 'rgba(255,70,140,']][h % 3];
      for (let i = 0; i < 26; i++) { const a = i * 2.4, d = R * (.1 + .5 * ((i * 37) % 11) / 11), x = Math.cos(a) * d, y = Math.sin(a) * d * .8, r2 = R * (.25 + ((i * 13) % 7) / 18); c.fillStyle = rg(c, x, y, 0, x, y, r2, [[0, cols[i % 2] + '.16)'], [1, cols[i % 2] + '0)']]); c.beginPath(); c.arc(x, y, r2, 0, TAU); c.fill(); }
      for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; const a = i * 1.7, d = R * .55 * ((i * 7) % 10) / 10; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.6, 1.6); } },
    galaxy: (c, R) => { c.save(); c.scale(1, .45); for (let i = 0; i < 300; i++) { const t = i / 300, a = t * 9 + (i % 2) * Math.PI, d = R * .9 * t; c.fillStyle = `rgba(${200 + 55 * (1 - t) | 0},${190 + 40 * t | 0},255,${.5 * (1 - t) + .1})`; c.fillRect(Math.cos(a) * d + rnd(-3, 3), Math.sin(a) * d + rnd(-3, 3), 2, 2); } c.restore(); glow(c, R * .3, '#fff2d0', .9); },
    explorer: (c, R) => {   /* an elegant exploration ship: long pearl hull, gold trim, a ring of light, swept fins */
      c.save(); c.scale(1.05, 1);
      c.fillStyle = lg(c, -R * .9, 0, R * .9, 0, [[0, '#4a5568'], [.3, '#d8dee8'], [.5, '#ffffff'], [.7, '#c7ced9'], [1, '#3c4452']]);
      c.beginPath(); c.moveTo(0, -R * .95); c.bezierCurveTo(R * .16, -R * .6, R * .2, R * .1, R * .9, R * .48); c.lineTo(R * .86, R * .58); c.lineTo(R * .22, R * .4); c.lineTo(R * .14, R * .7); c.lineTo(-R * .14, R * .7); c.lineTo(-R * .22, R * .4); c.lineTo(-R * .86, R * .58); c.lineTo(-R * .9, R * .48); c.bezierCurveTo(-R * .2, R * .1, -R * .16, -R * .6, 0, -R * .95); c.fill();
      c.strokeStyle = '#e8c27a'; c.lineWidth = R * .025; c.beginPath(); c.moveTo(R * .2, R * .38); c.lineTo(R * .86, R * .56); c.moveTo(-R * .2, R * .38); c.lineTo(-R * .86, R * .56); c.stroke();
      c.fillStyle = lg(c, 0, -R * .6, 0, -R * .1, [[0, '#9fe8ff'], [1, '#1a3a5a']]); c.beginPath(); c.ellipse(0, -R * .38, R * .07, R * .2, 0, 0, TAU); c.fill(); spec(c, -R * .02, -R * .46, R * .05, .9);
      c.strokeStyle = 'rgba(140,220,255,.9)'; c.lineWidth = R * .03; c.beginPath(); c.ellipse(0, R * .16, R * .42, R * .1, 0, 0, TAU); c.stroke(); c.restore(); },
    /* ---- Neon Overdrive ---- */
    drone: (c, R, h) => { const L = ['#3ef3ff', '#ff3df0', '#ffe14d'][h % 3];
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.strokeStyle = '#1a1d24'; c.lineWidth = R * .08; c.beginPath(); c.moveTo(0, 0); c.lineTo(sx * R * .55, sy * R * .45); c.stroke(); c.save(); c.translate(sx * R * .6, sy * R * .5);
        c.fillStyle = rg(c, -R * .05, -R * .05, 1, 0, 0, R * .26, [[0, '#4a505c'], [1, '#0c0e12']]); c.beginPath(); c.arc(0, 0, R * .24, 0, TAU); c.fill(); c.strokeStyle = L; c.globalAlpha = .7; c.lineWidth = R * .02; c.beginPath(); c.arc(0, 0, R * .2, 0, TAU); c.stroke(); c.globalAlpha = 1; c.restore(); });
      c.fillStyle = lg(c, 0, -R * .35, 0, R * .35, [[0, '#5a606c'], [.45, '#1b1e25'], [1, '#07080b']]); c.beginPath(); c.moveTo(-R * .32, -R * .12); c.lineTo(-R * .16, -R * .3); c.lineTo(R * .16, -R * .3); c.lineTo(R * .32, -R * .12); c.lineTo(R * .26, R * .22); c.lineTo(-R * .26, R * .22); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = L; c.fillRect(-R * .18, -R * .02, R * .36, R * .04); glow(c, R * .22, L, .5); c.restore(); spec(c, -R * .1, -R * .2, R * .12, .4); },
    reactor: (c, R) => { glow(c, R, 'rgba(120,200,255,.9)', .35); c.strokeStyle = '#2a2f3a'; c.lineWidth = R * .07;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * R * .55, -R * .62); c.lineTo(Math.cos(a) * R * .55, R * .62); c.stroke(); }
      [-1, 1].forEach(s => { c.fillStyle = lg(c, -R * .6, 0, R * .6, 0, [[0, '#14161b'], [.5, '#6a7180'], [1, '#14161b']]); c.beginPath(); c.ellipse(0, s * R * .62, R * .62, R * .14, 0, 0, TAU); c.fill(); c.strokeStyle = '#3ef3ff'; c.lineWidth = R * .02; c.stroke(); });
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 0, 0, 0, 0, 0, R * .4, [[0, '#ffffff'], [.35, '#9ff4ff'], [1, 'rgba(60,140,255,0)']]); c.beginPath(); c.ellipse(0, 0, R * .3, R * .5, 0, 0, TAU); c.fill(); c.restore(); },
    panel: (c, R, h) => { const L = ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'][h % 4]; c.fillStyle = lg(c, 0, -R * .6, 0, R * .6, [[0, '#2a2e38'], [1, '#0b0c10']]); c.beginPath(); c.moveTo(-R * .7, -R * .45); c.lineTo(R * .7, -R * .55); c.lineTo(R * .7, R * .45); c.lineTo(-R * .7, R * .55); c.closePath(); c.fill();
      c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { c.fillStyle = L; c.globalAlpha = .25 + (i % 3) * .2; c.fillRect(-R * .6 + i * R * .17, -R * .3 + ((i * 5) % 4) * R * .08, R * .1, R * (.25 + (i % 4) * .12)); } c.restore();
      c.strokeStyle = L; c.lineWidth = R * .03; c.beginPath(); c.moveTo(-R * .7, -R * .45); c.lineTo(R * .7, -R * .55); c.lineTo(R * .7, R * .45); c.lineTo(-R * .7, R * .55); c.closePath(); c.stroke(); },
    mine: (c, R) => { glow(c, R, 'rgba(255,40,70,.9)', .4); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); c.fillStyle = lg(c, 0, 0, R * .7, 0, [[0, '#3a3f4a'], [1, '#0a0b0e']]); c.beginPath(); c.moveTo(R * .25, -R * .06); c.lineTo(R * .72, 0); c.lineTo(R * .25, R * .06); c.fill(); c.restore(); }
      sphere(c, R * .34, '#6a707c', '#20232a', '#050608'); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R * .16, '#ff3050', 1); c.restore(); },
    titan: (c, R) => {   /* a sculpted black-titanium fighter with lit circuitry */
      c.fillStyle = lg(c, -R, 0, R, 0, [[0, '#050608'], [.35, '#2c313b'], [.5, '#4b525f'], [.65, '#2c313b'], [1, '#050608']]);
      c.beginPath(); c.moveTo(0, -R * .98); c.lineTo(R * .2, -R * .3); c.lineTo(R * .95, R * .42); c.lineTo(R * .7, R * .58); c.lineTo(R * .3, R * .46); c.lineTo(R * .2, R * .72); c.lineTo(-R * .2, R * .72); c.lineTo(-R * .3, R * .46); c.lineTo(-R * .7, R * .58); c.lineTo(-R * .95, R * .42); c.lineTo(-R * .2, -R * .3); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(0, -R * .98); c.lineTo(R * .2, -R * .3); c.lineTo(0, R * .5); c.closePath(); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#3ef3ff'; c.lineWidth = R * .022; c.shadowColor = '#3ef3ff'; c.shadowBlur = R * .08;
      c.beginPath(); c.moveTo(0, -R * .7); c.lineTo(0, R * .1); c.moveTo(R * .15, -R * .1); c.lineTo(R * .6, R * .38); c.lineTo(R * .82, R * .44); c.moveTo(-R * .15, -R * .1); c.lineTo(-R * .6, R * .38); c.lineTo(-R * .82, R * .44); c.moveTo(R * .3, R * .3); c.lineTo(R * .3, R * .44); c.moveTo(-R * .3, R * .3); c.lineTo(-R * .3, R * .44); c.stroke();
      c.strokeStyle = '#ff3df0'; c.beginPath(); c.moveTo(R * .45, R * .3); c.lineTo(R * .7, R * .5); c.moveTo(-R * .45, R * .3); c.lineTo(-R * .7, R * .5); c.stroke(); c.restore();
      c.fillStyle = lg(c, 0, -R * .55, 0, -R * .15, [[0, '#ff7af0'], [1, '#2a0a3a']]); c.beginPath(); c.moveTo(0, -R * .58); c.lineTo(R * .08, -R * .2); c.lineTo(-R * .08, -R * .2); c.closePath(); c.fill(); },
    tower: (c, R, h) => { const W2 = R * (.32 + (h % 3) * .08), L = ['#3ef3ff', '#ff3df0', '#ffb84d', '#8c6bff'][h % 4];
      c.fillStyle = lg(c, -W2, 0, W2, 0, [[0, '#07080c'], [.4, '#1a1e28'], [.55, '#2b3140'], [1, '#05060a']]); c.fillRect(-W2, -R, W2 * 2, R * 2);
      for (let y = -R * .95; y < R; y += R * .07) for (let x = -W2 * .85; x < W2 * .8; x += W2 * .22) if (((x * 7 + y * 3 + h * 11) | 0) % 5 < 2) { c.fillStyle = ((x + y) | 0) % 3 ? 'rgba(255,220,160,.55)' : L; c.globalAlpha = .5 + .5 * Math.abs(Math.sin(x * y)); c.fillRect(x, y, W2 * .12, R * .03); }
      c.globalAlpha = 1; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = L; c.fillRect(-W2, -R, W2 * 2, R * .012); c.fillRect(W2 - R * .012, -R, R * .012, R * 2); c.restore(); },
    /* ---- Rhythm Galaxy: real percussion, carved and polished ---- */
    conga: (c, R) => { const w = R * .42, top = -R * .72, bot = R * .85;
      c.fillStyle = lg(c, -w, 0, w, 0, [[0, '#3a1a08'], [.3, '#b5652a'], [.5, '#e59a52'], [.7, '#a2541e'], [1, '#2a1205']]);
      c.beginPath(); c.moveTo(-w * .85, top); c.bezierCurveTo(-w * 1.12, 0, -w * 1.05, R * .4, -w * .78, bot); c.lineTo(w * .78, bot); c.bezierCurveTo(w * 1.05, R * .4, w * 1.12, 0, w * .85, top); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,18,4,.45)'; c.lineWidth = 1; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * w * .24, top); c.quadraticCurveTo(i * w * .3, 0, i * w * .21, bot); c.stroke(); }
      [top + R * .06, bot - R * .05].forEach(y => { c.fillStyle = lg(c, -w, 0, w, 0, [[0, '#555'], [.5, '#f4f4f4'], [1, '#444']]); c.fillRect(-w * .9, y - R * .035, w * 1.8, R * .07); });
      c.fillStyle = rg(c, -w * .2, top - R * .05, 1, 0, top, w, [[0, '#fbf1dc'], [1, '#cdb58e']]); c.beginPath(); c.ellipse(0, top, w * .85, R * .12, 0, 0, TAU); c.fill(); c.strokeStyle = '#d8d8d8'; c.lineWidth = R * .03; c.stroke(); },
    bongo: (c, R) => { [-1, 1].forEach(s => { const x = s * R * .34, w = R * (s < 0 ? .34 : .28), top = -R * .25;
      c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, '#2a1205'], [.5, '#c97b3a'], [1, '#2a1205']]); c.beginPath(); c.moveTo(x - w, top); c.lineTo(x - w * .8, R * .45); c.lineTo(x + w * .8, R * .45); c.lineTo(x + w, top); c.closePath(); c.fill();
      c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, '#666'], [.5, '#fff'], [1, '#555']]); c.fillRect(x - w * 1.02, top, w * 2.04, R * .06);
      c.fillStyle = rg(c, x - w * .2, top - 3, 1, x, top, w, [[0, '#fff6e6'], [1, '#d9c39a']]); c.beginPath(); c.ellipse(x, top, w, R * .1, 0, 0, TAU); c.fill(); });
      c.fillStyle = '#8a5a2a'; c.fillRect(-R * .08, -R * .05, R * .16, R * .14); },
    cymbal: (c, R) => { c.save(); c.scale(1, .42); c.fillStyle = rg(c, -R * .3, -R * .3, R * .05, 0, 0, R * .95, [[0, '#fff2b8'], [.25, '#e9b84a'], [.7, '#b07a1c'], [1, '#5a3a08']]); c.beginPath(); c.arc(0, 0, R * .95, 0, TAU); c.fill();
      for (let i = 1; i < 18; i++) { c.strokeStyle = `rgba(${i % 2 ? '255,240,190' : '90,55,10'},.25)`; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R * .95 * i / 18, 0, TAU); c.stroke(); }
      c.fillStyle = rg(c, 0, 0, 0, 0, 0, R * .22, [[0, '#fff6d0'], [1, '#c4902a']]); c.beginPath(); c.arc(0, 0, R * .2, 0, TAU); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-R * .35, -R * .12, R * .22, R * .04, -.2, 0, TAU); c.fill(); },
    tamb: (c, R) => { c.save(); c.scale(1, .6); c.strokeStyle = lg(c, -R, 0, R, 0, [[0, '#4a2a10'], [.5, '#d9964a'], [1, '#4a2a10']]); c.lineWidth = R * .16; c.beginPath(); c.arc(0, 0, R * .72, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(250,240,215,.85)'; c.beginPath(); c.arc(0, 0, R * .64, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.save(); c.translate(Math.cos(a) * R * .72, Math.sin(a) * R * .72); c.fillStyle = rg(c, -2, -2, 0, 0, 0, R * .1, [[0, '#ffffff'], [1, '#9a9a9a']]); c.beginPath(); c.arc(0, 0, R * .09, 0, TAU); c.fill(); c.restore(); } c.restore(); },
    drum: (c, R) => { const w = R * .62, top = -R * .4, bot = R * .5;
      c.fillStyle = lg(c, -w, 0, w, 0, [[0, '#3a0610'], [.4, '#c41e3a'], [.55, '#ff6a7a'], [.7, '#a0142c'], [1, '#2a040a']]); c.fillRect(-w, top, w * 2, bot - top);
      for (let i = 0; i < 7; i++) { const x = -w * .85 + i * w * .283; c.fillStyle = lg(c, x - 3, 0, x + 3, 0, [[0, '#777'], [.5, '#fff'], [1, '#666']]); c.fillRect(x - R * .025, top + R * .04, R * .05, bot - top - R * .08); }
      [top, bot].forEach(y => { c.fillStyle = lg(c, -w, 0, w, 0, [[0, '#555'], [.5, '#fafafa'], [1, '#444']]); c.beginPath(); c.ellipse(0, y, w * 1.02, R * .13, 0, 0, TAU); c.fill(); });
      c.fillStyle = rg(c, -w * .3, top - 4, 1, 0, top, w, [[0, '#ffffff'], [1, '#dcdcdc']]); c.beginPath(); c.ellipse(0, top, w * .94, R * .11, 0, 0, TAU); c.fill(); },
    cowbell: (c, R) => { c.fillStyle = lg(c, -R * .4, 0, R * .4, 0, [[0, '#3a3a3a'], [.45, '#d9d9d9'], [.55, '#ffffff'], [1, '#2a2a2a']]); c.beginPath(); c.moveTo(-R * .2, -R * .6); c.lineTo(R * .2, -R * .6); c.lineTo(R * .42, R * .55); c.lineTo(-R * .42, R * .55); c.closePath(); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.ellipse(0, R * .55, R * .42, R * .08, 0, 0, TAU); c.fill(); },
    brass: (c, R) => {   /* a warm-metal ship, bell-shaped engines like horns */
      c.fillStyle = lg(c, -R, 0, R, 0, [[0, '#3a2408'], [.3, '#c8913a'], [.5, '#ffe2a0'], [.7, '#b8802a'], [1, '#3a2408']]);
      c.beginPath(); c.moveTo(0, -R * .9); c.bezierCurveTo(R * .3, -R * .7, R * .35, -R * .1, R * .75, R * .2); c.quadraticCurveTo(R * .85, R * .45, R * .55, R * .5); c.lineTo(R * .2, R * .42); c.lineTo(0, R * .62); c.lineTo(-R * .2, R * .42); c.lineTo(-R * .55, R * .5); c.quadraticCurveTo(-R * .85, R * .45, -R * .75, R * .2); c.bezierCurveTo(-R * .35, -R * .1, -R * .3, -R * .7, 0, -R * .9); c.fill();
      [-1, 1].forEach(s => { c.fillStyle = rg(c, s * R * .45, R * .52, 1, s * R * .45, R * .52, R * .16, [[0, '#2a1404'], [.6, '#8a5a1a'], [1, '#ffd890']]); c.beginPath(); c.ellipse(s * R * .45, R * .52, R * .16, R * .07, 0, 0, TAU); c.fill(); });
      c.fillStyle = lg(c, 0, -R * .6, 0, -R * .1, [[0, '#ffe9c0'], [1, '#5a2a08']]); c.beginPath(); c.ellipse(0, -R * .35, R * .09, R * .2, 0, 0, TAU); c.fill(); spec(c, -R * .03, -R * .45, R * .06, .9); },
    /* ---- Alien Bloom: living light ---- */
    jelly: (c, R, h) => { const L = ['#7dffe0', '#c38bff', '#7db7ff', '#ff8ad8'][h % 4]; glow(c, R, L, .3);
      c.fillStyle = rg(c, 0, -R * .2, R * .05, 0, -R * .05, R * .55, [[0, 'rgba(255,255,255,.75)'], [.4, L + 'aa'], [1, L + '22']]); c.beginPath(); c.moveTo(-R * .5, 0); c.bezierCurveTo(-R * .52, -R * .55, R * .52, -R * .55, R * .5, 0); c.quadraticCurveTo(R * .25, R * .08, 0, 0); c.quadraticCurveTo(-R * .25, R * .08, -R * .5, 0); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * .09, -R * .38); c.quadraticCurveTo(i * R * .18, -R * .2, i * R * .2, 0); c.stroke(); } glow(c, R * .14, '#fff', .6); },
    flower: (c, R, h) => { const P = [['#ff6fb5', '#ffd1ea'], ['#8c6bff', '#e3d6ff'], ['#3ec9ff', '#d6f6ff'], ['#ffb347', '#fff0d0']][h % 4]; glow(c, R, P[0], .25);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { c.save(); c.rotate(i / 7 * TAU + k * .45); c.fillStyle = lg(c, 0, 0, 0, -R * (.9 - k * .3), [[0, P[0]], [1, P[1]]]); c.globalAlpha = k ? .95 : .8; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(R * .24, -R * .2, R * .2, -R * (.75 - k * .25), 0, -R * (.9 - k * .3)); c.bezierCurveTo(-R * .2, -R * (.75 - k * .25), -R * .24, -R * .2, 0, 0); c.fill(); c.restore(); }
      c.globalAlpha = 1; c.fillStyle = rg(c, 0, 0, 0, 0, 0, R * .18, [[0, '#ffffe0'], [1, '#ffb000']]); c.beginPath(); c.arc(0, 0, R * .16, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(Math.cos(a) * R * .24, Math.sin(a) * R * .24, R * .025, 0, TAU); c.fill(); } },
    spore: (c, R) => { for (let i = 0; i < 9; i++) { const a = i * 2.39, d = R * .38 * Math.sqrt(i / 9); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); glow(c, R * .22, i % 2 ? '#b8ffda' : '#fff7a8', .8); glow(c, R * .06, '#ffffff', 1); c.restore(); } },
    pod: (c, R) => { glow(c, R, 'rgba(80,255,200,.8)', .25); c.fillStyle = rg(c, -R * .15, -R * .2, R * .05, 0, 0, R * .55, [[0, 'rgba(230,255,250,.7)'], [.5, 'rgba(60,200,170,.45)'], [1, 'rgba(10,60,60,.7)']]); c.beginPath(); c.ellipse(0, 0, R * .42, R * .58, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(180,255,235,.4)'; c.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 0, Math.abs(i) * R * .09 + R * .02, R * .56, 0, 0, TAU); c.stroke(); } glow(c, R * .16, '#e8fff0', .9); },
    urchin: (c, R) => { for (let i = 0; i < 22; i++) { c.save(); c.rotate(i / 22 * TAU + (i % 2) * .1); c.strokeStyle = lg(c, 0, 0, R * .85, 0, [[0, '#5a1030'], [1, 'rgba(255,60,120,.2)']]); c.lineWidth = R * .045; c.beginPath(); c.moveTo(R * .2, 0); c.lineTo(R * (.7 + (i % 3) * .1), 0); c.stroke(); c.restore(); } sphere(c, R * .3, '#ff6aa0', '#7a1040', '#200410'); },
    manta: (c, R) => {   /* an organic, sculptural ship: translucent wings, glowing veins */
      c.fillStyle = rg(c, 0, -R * .2, R * .1, 0, R * .1, R, [[0, 'rgba(210,255,245,.95)'], [.5, 'rgba(60,200,180,.8)'], [1, 'rgba(10,70,80,.6)']]);
      c.beginPath(); c.moveTo(0, -R * .85); c.bezierCurveTo(R * .3, -R * .55, R * .55, -R * .2, R * .95, R * .2); c.bezierCurveTo(R * .7, R * .3, R * .45, R * .25, R * .2, R * .45); c.quadraticCurveTo(0, R * .9, -R * .2, R * .45); c.bezierCurveTo(-R * .45, R * .25, -R * .7, R * .3, -R * .95, R * .2); c.bezierCurveTo(-R * .55, -R * .2, -R * .3, -R * .55, 0, -R * .85); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(160,255,220,.7)'; c.lineWidth = R * .02; [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, -R * .3 + i * R * .1); c.quadraticCurveTo(s * R * .4, -R * .2 + i * R * .12, s * R * (.85 - i * .12), R * .2); c.stroke(); } }); glow(c, R * .2, '#e0fff6', .8); c.restore(); },
    coral: (c, R, h) => { const L = ['#ff7ad0', '#7dffd8', '#b38bff'][h % 3]; c.strokeStyle = L; c.lineCap = 'round';
      const br = (x, y, a, l, w, d) => { if (d > 5) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.globalAlpha = .35 + d * .1; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); br(x2, y2, a - .45, l * .72, w * .7, d + 1); br(x2, y2, a + .4, l * .7, w * .7, d + 1); };
      br(0, R, -Math.PI / 2, R * .55, R * .08, 0); c.globalAlpha = 1; },
    /* ---- Prism Universe ---- */
    crystal: (c, R, h) => { const hue = [190, 280, 320, 160][h % 4]; glow(c, R, `hsla(${hue},100%,70%,1)`, .25); const N = 6, w = R * .34;
      for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, l = .45 + .5 * Math.max(0, Math.cos(a0 + .6)); c.fillStyle = `hsla(${hue + i * 8},90%,${30 + l * 45}%,.85)`;
        c.beginPath(); c.moveTo(0, -R * .95); c.lineTo(Math.cos(a0) * w, -R * .35 + Math.sin(a0) * w * .3); c.lineTo(Math.cos(a1) * w, -R * .35 + Math.sin(a1) * w * .3); c.closePath(); c.fill();
        c.fillStyle = `hsla(${hue + i * 8},90%,${22 + l * 40}%,.8)`; c.beginPath(); c.moveTo(Math.cos(a0) * w, -R * .35 + Math.sin(a0) * w * .3); c.lineTo(Math.cos(a1) * w, -R * .35 + Math.sin(a1) * w * .3); c.lineTo(Math.cos(a1) * w * .8, R * .7 + Math.sin(a1) * w * .25); c.lineTo(Math.cos(a0) * w * .8, R * .7 + Math.sin(a0) * w * .25); c.closePath(); c.fill(); }
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -R * .95); c.lineTo(-w * .5, -R * .35); c.lineTo(-w * .4, R * .7); c.stroke(); spec(c, -w * .2, -R * .4, R * .14, .7); c.restore(); },
    prism: (c, R) => { const pts = [[0, -R * .8], [R * .75, R * .5], [-R * .75, R * .5]]; c.fillStyle = lg(c, -R * .7, -R * .6, R * .7, R * .6, [[0, 'rgba(200,240,255,.55)'], [.5, 'rgba(255,255,255,.2)'], [1, 'rgba(190,160,255,.55)']]); c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.fill();
      c.save(); c.clip(); c.globalCompositeOperation = 'lighter'; ['#ff3050', '#ffa030', '#ffe040', '#40ff80', '#40c0ff', '#8060ff'].forEach((col, i) => { c.fillStyle = col; c.globalAlpha = .28; c.beginPath(); c.moveTo(-R * .1, -R * .1); c.lineTo(R * .8, R * (.1 + i * .08)); c.lineTo(R * .8, R * (.18 + i * .08)); c.closePath(); c.fill(); }); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = R * .03; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.stroke(); },
    diamond: (c, R) => { glow(c, R, 'rgba(200,240,255,.9)', .3); const T = [[-R * .6, -R * .2], [-R * .35, -R * .55], [R * .35, -R * .55], [R * .6, -R * .2]];
      const f = (P, l) => { c.fillStyle = `hsla(${200 + l * 80},70%,${55 + l * 40}%,.9)`; c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.fill(); };
      f([T[0], T[1], [0, -R * .2]], .7); f([T[1], T[2], [0, -R * .2]], 1); f([T[2], T[3], [0, -R * .2]], .5); f([T[0], [0, -R * .2], [0, R * .8]], .35); f([[0, -R * .2], T[3], [0, R * .8]], .15);
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...T[0]); T.forEach(p => c.lineTo(...p)); c.lineTo(0, R * .8); c.closePath(); c.stroke(); },
    shard: (c, R) => { c.fillStyle = lg(c, -R * .4, -R, R * .4, R, [[0, '#4a3a5a'], [.5, '#0b0812'], [1, '#2a1a3a']]); c.beginPath(); c.moveTo(0, -R * .95); c.lineTo(R * .3, -R * .1); c.lineTo(R * .12, R * .9); c.lineTo(-R * .25, R * .2); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,60,120,.8)'; c.lineWidth = 1.5; c.stroke(); },
    pillar: (c, R, h) => { const hue = [190, 270, 320][h % 3]; c.fillStyle = lg(c, -R * .2, 0, R * .2, 0, [[0, `hsla(${hue},80%,20%,.5)`], [.5, `hsla(${hue},90%,75%,.55)`], [1, `hsla(${hue},80%,15%,.5)`]]); c.beginPath(); c.moveTo(0, -R); c.lineTo(R * .18, -R * .75); c.lineTo(R * .14, R); c.lineTo(-R * .14, R); c.lineTo(-R * .18, -R * .75); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); },
    glassship: (c, R) => {   /* a crystalline ship: faceted glass with light running through it */
      const F = [[0, -R * .95], [R * .25, -R * .2], [R * .9, R * .45], [R * .3, R * .4], [0, R * .7], [-R * .3, R * .4], [-R * .9, R * .45], [-R * .25, -R * .2]];
      const tri = (a, b, l, h2) => { c.fillStyle = `hsla(${h2},80%,${40 + l * 45}%,.78)`; c.beginPath(); c.moveTo(0, -R * .1); c.lineTo(...F[a]); c.lineTo(...F[b]); c.closePath(); c.fill(); };
      for (let i = 0; i < F.length; i++) tri(i, (i + 1) % F.length, [.9, .6, .4, .3, .5, .7, .45, .8][i], 190 + i * 18);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.beginPath(); F.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; F.forEach(p => { c.beginPath(); c.moveTo(0, -R * .1); c.lineTo(...p); c.stroke(); }); spec(c, -R * .05, -R * .45, R * .12, .8); c.restore(); },
    /* ---- Classic: the upgraded fighter and the dimensional pieces ---- */
    fighter: (c, R) => {
      const hull = lg(c, -R, 0, R, 0, [[0, '#14182a'], [.3, '#5a6688'], [.5, '#c9d3ee'], [.7, '#5a6688'], [1, '#14182a']]);
      [-1, 1].forEach(s => { c.fillStyle = lg(c, 0, -R * .1, s * R, R * .5, [[0, '#3a2a6a'], [1, '#c43cbe']]); c.beginPath(); c.moveTo(s * R * .16, -R * .15); c.lineTo(s * R * .98, R * .38); c.lineTo(s * R * .92, R * .5); c.lineTo(s * R * .5, R * .48); c.lineTo(s * R * .2, R * .6); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#ff3df0'; c.beginPath(); c.arc(s * R * .9, R * .44, R * .035, 0, TAU); c.fill();
        c.fillStyle = lg(c, s * R * .3, 0, s * R * .48, 0, [[0, '#2a2f44'], [.5, '#aab4d4'], [1, '#1a1e2e']]); c.beginPath(); c.moveTo(s * R * .3, R * .05); c.lineTo(s * R * .46, R * .05); c.lineTo(s * R * .5, R * .62); c.lineTo(s * R * .28, R * .62); c.closePath(); c.fill(); });
      c.fillStyle = hull; c.beginPath(); c.moveTo(0, -R * .98); c.bezierCurveTo(R * .18, -R * .6, R * .22, R * .2, R * .16, R * .7); c.lineTo(-R * .16, R * .7); c.bezierCurveTo(-R * .22, R * .2, -R * .18, -R * .6, 0, -R * .98); c.fill();
      c.strokeStyle = 'rgba(20,24,40,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-R * .12, R * .05); c.lineTo(R * .12, R * .05); c.moveTo(-R * .14, R * .35); c.lineTo(R * .14, R * .35); c.moveTo(0, -R * .1); c.lineTo(0, R * .7); c.stroke();
      c.fillStyle = lg(c, 0, -R * .7, 0, -R * .15, [[0, '#d8fbff'], [.4, '#3ef3ff'], [1, '#08202e']]); c.beginPath(); c.ellipse(0, -R * .4, R * .08, R * .24, 0, 0, TAU); c.fill(); spec(c, -R * .025, -R * .5, R * .06, .95);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(62,243,255,.7)'; c.lineWidth = R * .02; c.beginPath(); c.moveTo(R * .2, -R * .1); c.lineTo(R * .85, R * .4); c.moveTo(-R * .2, -R * .1); c.lineTo(-R * .85, R * .4); c.stroke(); c.restore(); },
    gem: (c, R, h) => { const col = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0', '#7dff6a', '#ffe14d', '#ffffff'][h % 8], sh = Math.floor(h / 8) % 5, r = R * .78;
      const path = () => { c.beginPath(); if (sh === 4) { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }
        else if (sh === 1) { c.moveTo(0, -r); c.lineTo(r, 0); c.lineTo(0, r); c.lineTo(-r, 0); } else if (sh === 2) { for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
        else if (sh === 3) c.arc(0, 0, r * .92, 0, TAU); else { const q = r * .85, k = r * .3; c.moveTo(-q + k, -q); c.lineTo(q - k, -q); c.quadraticCurveTo(q, -q, q, -q + k); c.lineTo(q, q - k); c.quadraticCurveTo(q, q, q - k, q); c.lineTo(-q + k, q); c.quadraticCurveTo(-q, q, -q, q - k); c.lineTo(-q, -q + k); c.quadraticCurveTo(-q, -q, -q + k, -q); } c.closePath(); };
      glow(c, R, col, .35); path(); c.fillStyle = rg(c, -r * .35, -r * .4, r * .05, 0, 0, r * 1.05, [[0, '#ffffff'], [.25, col], [.8, col], [1, '#10081e']]); c.fill();
      c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r * .2, -r); c.lineTo(-r, r * .2); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(r, r); c.lineTo(-r * .2, r); c.lineTo(r, -r * .2); c.closePath(); c.fill();
      c.fillStyle = rg(c, 0, 0, 0, 0, 0, r * .45, [[0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-r, -r, r * 2, r * 2); c.restore();
      path(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = R * .05; c.stroke(); spec(c, -r * .35, -r * .4, r * .22, .9); } };

  /* ======================= the worlds: what lives in each, how it moves, sounds and answers ======================= */
  /* object fields: art, s (size in world units), kind of music (note / bass / chord / run / pad / drum), how it answers (fx), how it
     moves (mv), what a shot does in Arcade (shot: 'break' or 'react'), how often it comes (w) */
  const WORLDS = {
    cosmic: { n: 'Cosmic Odyssey', hue: '#9d8cff', ship: 'explorer', trail: ['#bff6ff', '#7aa8ff'], snd: 'Grand piano', groove: 'ambient', speed: 6.2, fog: '#05040e', shotCol: '#bff6ff',
      objs: [{ art: 'star', s: .26, var: 4, music: 'note', voice: 'bell', fx: ['flare', 'ring'], mv: 'twinkle', shot: 'react', w: 6 },
        { art: 'planet', s: .9, var: 4, music: 'bass', voice: 'cello', fx: ['glow', 'ring', 'ring2'], mv: 'spin', shot: 'react', w: 1.3, far: true },
        { art: 'ringed', s: 1.05, var: 1, music: 'chord', fx: ['glow', 'ring', 'ring2'], mv: 'spin', shot: 'react', w: .8, far: true },
        { art: 'comet', s: .32, var: 1, music: 'run', fx: ['burst', 'ring'], mv: 'comet', shot: 'react', w: 1.4, tail: true },
        { art: 'nebula', s: 1.4, var: 3, music: 'pad', fx: ['wave', 'glow'], mv: 'drift', shot: 'react', w: .7 }],
      haz: { art: 'mine', s: .3, tint: 'void' }, scen: [{ art: 'galaxy', s: 5, side: 6, w: .25 }],
      abil: { rise: { n: 'Stellar beam', kind: 'beam', cd: 8, dur: 1.2, col: '#bff6ff' }, fx: { n: 'Gravity wave', kind: 'wave', cd: 5, col: '#9d8cff' }, both: { n: 'Supernova', kind: 'nova', cd: 15, col: '#fff2c0' } } },
    neon: { n: 'Neon Overdrive', hue: '#3ef3ff', ship: 'titan', trail: ['#3ef3ff', '#ff3df0'], snd: 'Synthwave', groove: 'techno', speed: 8, fog: '#04030a', shotCol: '#ff3df0',
      objs: [{ art: 'drone', s: .42, var: 3, music: 'note', fx: ['zap', 'ring', 'spin'], mv: 'hover', shot: 'break', w: 4 },
        { art: 'reactor', s: .55, var: 1, music: 'bass', voice: 'b808', fx: ['zap', 'glow', 'ring2'], mv: 'bob', shot: 'react', w: 1.6 },
        { art: 'panel', s: .5, var: 4, music: 'chord', voice: 'stab', fx: ['zap', 'glow'], mv: 'turn', shot: 'break', w: 1.6 },
        { art: 'drone', s: .32, var: 3, music: 'run', fx: ['zap', 'burst'], mv: 'swarm', shot: 'break', w: 1.4 }],
      haz: { art: 'mine', s: .34 }, scen: [{ art: 'tower', s: 3.2, side: 2.6, w: 3, ground: true }],
      abil: { rise: { n: 'Pulse laser', kind: 'beam', cd: 8, dur: 1, col: '#ff3df0' }, fx: { n: 'Bass pulse', kind: 'wave', cd: 5, col: '#3ef3ff' }, both: { n: 'EMP bomb', kind: 'bomb', cd: 15, col: '#ffe14d' } } },
    rhythm: { n: 'Rhythm Galaxy', hue: '#ffb347', ship: 'brass', trail: ['#ffd890', '#ff8a3d'], snd: 'Marimba', groove: 'salsa', speed: 7, fog: '#0d0604', shotCol: '#ffd890', beat: true,
      objs: [{ art: 'conga', s: .55, music: 'drum', drum: ['congaO', 'conga', 'congaS'], fx: ['shake', 'ring'], mv: 'march', shot: 'react', w: 3 },
        { art: 'bongo', s: .5, music: 'drum', drum: ['bongoH', 'bongoL', 'bongo'], fx: ['shake', 'ring'], mv: 'march', shot: 'react', w: 2.5 },
        { art: 'cymbal', s: .6, music: 'drum', drum: ['crash', 'ride'], fx: ['shake', 'ring', 'ring2'], mv: 'spin', shot: 'react', w: 1.4 },
        { art: 'tamb', s: .42, music: 'drum', drum: ['tamb', 'shaker'], fx: ['shake', 'burst'], mv: 'spin', shot: 'react', w: 1.6 },
        { art: 'drum', s: .58, music: 'drum', drum: ['tom', 'akick', 'surdo'], fx: ['shake', 'ring2'], mv: 'march', shot: 'react', w: 2 },
        { art: 'cowbell', s: .3, music: 'drum', drum: ['cow', 'agogoH', 'clave'], fx: ['shake', 'flare'], mv: 'twinkle', shot: 'react', w: 1.2 }],
      haz: { art: 'mine', s: .3 }, scen: [],
      abil: { rise: { n: 'Drum roll', kind: 'roll', cd: 8, dur: 1.6, col: '#ffd890' }, fx: { n: 'Sonic wave', kind: 'wave', cd: 5, col: '#ff8a3d' }, both: { n: 'Echo shots', kind: 'echo', cd: 15, dur: 6, col: '#ffe14d' } } },
    bloom: { n: 'Alien Bloom', hue: '#7dffd8', ship: 'manta', trail: ['#b8ffda', '#7dffd8'], snd: 'Marimba', groove: 'ambient', speed: 5.6, fog: '#020a0c', shotCol: '#b8ffda',
      objs: [{ art: 'jelly', s: .55, var: 4, music: 'note', fx: ['bloom', 'ring', 'tint'], mv: 'swim', shot: 'react', w: 3.5, tendrils: true },
        { art: 'flower', s: .6, var: 4, music: 'chord', voice: 'kal', fx: ['bloom', 'petals', 'ring'], mv: 'sway', shot: 'react', w: 1.8 },
        { art: 'spore', s: .3, var: 1, music: 'run', voice: 'harp', fx: ['burst', 'bloom'], mv: 'float', shot: 'react', w: 2 },
        { art: 'pod', s: .5, var: 1, music: 'bass', voice: 'upright', fx: ['bloom', 'glow', 'ring2'], mv: 'breathe', shot: 'react', w: 1.3 }],
      haz: { art: 'urchin', s: .34 }, scen: [{ art: 'coral', s: 2.4, side: 2.8, w: 2.2, ground: true, var: 3 }],
      abil: { rise: { n: 'Harmonic beam', kind: 'beam', cd: 8, dur: 1.2, col: '#b8ffda' }, fx: { n: 'Spore burst', kind: 'wave', cd: 5, col: '#fff7a8' }, both: { n: 'Bloom', kind: 'nova', cd: 15, col: '#ff8ad8' } } },
    prism: { n: 'Prism Universe', hue: '#c9b8ff', ship: 'glassship', trail: ['#ffffff', '#9fd8ff'], snd: 'Grand piano', groove: 'deephouse', speed: 6.6, fog: '#06040e', shotCol: '#ffffff', spiral: true,
      objs: [{ art: 'crystal', s: .55, var: 4, music: 'note', voice: 'bell', fx: ['refract', 'ring', 'spin'], mv: 'spiral', shot: 'break', w: 4 },
        { art: 'prism', s: .55, var: 1, music: 'chord', fx: ['refract', 'ring2', 'spin'], mv: 'spiral', shot: 'react', w: 1.8 },
        { art: 'diamond', s: .36, var: 1, music: 'run', fx: ['refract', 'burst'], mv: 'spiral', shot: 'break', w: 1.6 },
        { art: 'crystal', s: .8, var: 4, music: 'bass', voice: 'cello', fx: ['refract', 'glow', 'ring2'], mv: 'spin', shot: 'react', w: 1 }],
      haz: { art: 'shard', s: .34 }, scen: [{ art: 'pillar', s: 3, side: 3, w: 1.6, ground: true, var: 3 }],
      abil: { rise: { n: 'Prism beam', kind: 'beam', cd: 8, dur: 1.2, col: '#ffffff' }, fx: { n: 'Harmonic pulse', kind: 'wave', cd: 5, col: '#c9b8ff' }, both: { n: 'Prism split', kind: 'split', cd: 15, dur: 6, col: '#9fd8ff' } } } };
  const IDS = ['cosmic', 'neon', 'rhythm', 'bloom', 'prism'];

  /* ======================= state ======================= */
  let F = null;
  const W_ = () => WORLDS[F.wid];
  const sndKey = () => 'fl_snd_' + F.wid;
  const sndI = () => { const L = packs(); let i = store.get(sndKey(), -1); if (i < 0 || i >= L.length) { i = L.findIndex(p => p.n === W_().snd); if (i < 0) i = 0; } return i; };
  const pack = () => packs()[sndI()] || packs()[0];
  const voice = (o, role) => { const p = pack(), v = role === 'ch' ? p.c : role === 'run' ? p.a : p.v; return o && o.voice && KIT[o.voice] ? o.voice : KIT[v] ? v : 'piano'; };
  const grv = () => store.get('mus_groove', W_().groove);
  const free = () => G.gm === 2, blitz = () => G.gm === 1;
  const DI = () => G.diff;

  /* ======================= perspective ======================= */
  const VP = () => ({ x: G.W / 2 - F.cam.x * G.W * .08, y: G.H * .36 - F.cam.y * G.H * .03 });
  const FL = () => G.W * .5 * K;
  function proj(x, y, z) { const v = VP(), s = FL() / Math.max(.05, z); return { x: v.x + (x - F.cam.x) * s, y: v.y + (y - F.cam.y) * s, s }; }
  function unproj(sx, sy, z) { const v = VP(), s = FL() / z; return { x: (sx - v.x) / s + F.cam.x, y: (sy - v.y) / s + F.cam.y }; }

  /* ======================= the backdrop: a shader per world, streaming towards you ======================= */
  const BG_HEAD = `precision highp float;uniform vec2 uRes;uniform float uT,uZ,uBeat,uE;uniform vec2 uCam,uVP;uniform vec4 uWave;
#define TAU 6.2831853
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return s;}
vec3 spec(float t){return .5+.5*cos(TAU*(t+vec3(0.,.33,.67)));}
float stars(vec2 p,float sp,float dens){float r=length(p),a=atan(p.y,p.x),s=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 g=vec2(a*(14.+fi*9.)/TAU*4.,log(r+.02)*(5.+fi*2.)-uZ*sp*(.6+fi*.25));vec2 c=floor(g),f=fract(g)-.5;float h=h21(c+fi*17.);
 if(h>1.-dens){vec2 o=(vec2(h21(c+3.1),h21(c+7.7))-.5)*.5;float d=length(f-o);s+=exp(-d*d*120.)*smoothstep(.02,.4,r)*(.5+.5*h);}}return s;}
`;
  const BG = {
    cosmic: `void main(){vec2 p=(gl_FragCoord.xy-uVP)/uRes.y;vec2 q=p+uCam*.02;
 float n1=fbm(q*2.2+vec2(uT*.01,uZ*.004)),n2=fbm(q*4.+n1*2.-uT*.015);
 vec3 col=vec3(.006,.006,.02)+vec3(.45,.1,.55)*pow(n2,3.)*1.6+vec3(.05,.35,.65)*pow(n1,4.)*2.2+vec3(1.,.5,.25)*pow(n1*n2,6.)*6.;
 col*=.55+.7*smoothstep(.15,.65,fbm(q*5.+9.));
 col+=vec3(.75,.85,1.)*stars(p,1.,.1)*1.4;col+=vec3(1.,.9,.8)*exp(-length(p)*7.)*.08;
 float w=uWave.z;if(uWave.w>0.){float d=length(gl_FragCoord.xy/uRes.y-uWave.xy);col+=spec(d*2.-w)*exp(-pow((d-w*.6)*9.,2.))*exp(-w*1.5)*uWave.w*.6;}
 gl_FragColor=vec4(col*(1.+uE*.15),1.);}`,
    neon: `void main(){vec2 p=(gl_FragCoord.xy-uVP)/uRes.y;vec3 col;
 vec3 sky=mix(vec3(.015,.0,.035),vec3(.2,.03,.2),smoothstep(.55,0.,p.y))+vec3(.0,.3,.4)*exp(-abs(p.y)*11.)*.7+vec3(.5,.1,.45)*exp(-abs(p.y)*4.)*.15;
 float haze=fbm(vec2(p.x*3.+uCam.x*.2,p.y*6.-uT*.03));
 col=sky+vec3(.25,.08,.3)*haze*smoothstep(.45,.0,abs(p.y))*.6;
 if(p.y>0.){float sp=step(.995,h21(floor(gl_FragCoord.xy*.5)))*smoothstep(.05,.3,p.y);col+=vec3(.8,.9,1.)*sp*.6;}
 else{float z=.11/max(.001,-p.y);float x=p.x*z+uCam.x*.1;float gz=abs(fract(z*1.3-uZ*.18)-.5),gx=abs(fract(x*2.)-.5);
  float line=exp(-gz*34./z)*.6+exp(-gx*50./max(.3,z*.2))*.35;vec3 lc=mix(vec3(1.,.2,.85),vec3(.2,.95,1.),.5+.5*sin(z*.3+uT*.2));
  float refl=fbm(vec2(x*1.5,z*.4-uZ*.05));col=vec3(.01,.005,.02)+lc*line*exp(-z*.045)*(.8+uBeat*.6)+sky*.5*smoothstep(-.5,0.,p.y)*(.6+refl*.6);
  col+=vec3(.9,.3,.8)*pow(refl,6.)*.4*exp(-z*.03);}
 float w=uWave.z;if(uWave.w>0.){float d=length(gl_FragCoord.xy/uRes.y-uWave.xy);col+=vec3(.4,1.,1.)*exp(-pow((d-w*.7)*12.,2.))*exp(-w*1.8)*uWave.w;}
 gl_FragColor=vec4(col*(1.+uE*.2),1.);}`,
    rhythm: `void main(){vec2 p=(gl_FragCoord.xy-uVP)/uRes.y;float r=length(p),a=atan(p.y,p.x);
 vec3 col=vec3(.03,.012,.006)+vec3(.5,.18,.04)*pow(fbm(p*2.5+vec2(0.,uT*.02)),3.)*1.6+vec3(.6,.3,.08)*pow(fbm(p*5.-uT*.02),4.)*1.4;
 float rings=pow(.5+.5*sin(log(r+.03)*9.-uZ*1.2),14.)*smoothstep(.02,.5,r);col+=vec3(1.,.62,.25)*rings*(.06+uBeat*.3);
 for(int i=0;i<3;i++){float fi=float(i);float ba=uT*(.15+fi*.07)+fi*2.1;float d=abs(sin(a-ba));col+=vec3(1.,.75,.4)*exp(-d*40.)*smoothstep(.0,.8,r)*.12;}
 col+=vec3(1.,.85,.6)*stars(p,1.,.06)*.9;
 float w=uWave.z;if(uWave.w>0.){float d=length(gl_FragCoord.xy/uRes.y-uWave.xy);col+=vec3(1.,.7,.35)*exp(-pow((d-w*.7)*10.,2.))*exp(-w*1.6)*uWave.w;}
 gl_FragColor=vec4(col*(1.+uE*.15),1.);}`,
    bloom: `void main(){vec2 p=(gl_FragCoord.xy-uVP)/uRes.y;
 vec3 col=mix(vec3(.0,.06,.07),vec3(.01,.01,.04),smoothstep(-.6,.6,p.y));
 vec2 w1=vec2(fbm(p*3.+vec2(0.,uT*.04)),fbm(p*3.+5.-uT*.03));float c=fbm(p*4.+w1*2.5+vec2(0.,uZ*.03));
 col+=vec3(.05,.5,.45)*pow(c,3.)*1.2+vec3(.35,.15,.55)*pow(fbm(p*2.+w1),4.)*1.3;
 float ray=pow(max(0.,sin(p.x*6.+sin(p.y*2.+uT*.2))),12.)*smoothstep(-.2,.6,p.y);col+=vec3(.3,.8,.7)*ray*.12;
 col+=vec3(.6,1.,.85)*stars(p,.7,.07)*.9;
 float w=uWave.z;if(uWave.w>0.){float d=length(gl_FragCoord.xy/uRes.y-uWave.xy);col+=vec3(.5,1.,.85)*exp(-pow((d-w*.5)*8.,2.))*exp(-w*1.2)*uWave.w*.7;}
 gl_FragColor=vec4(col*(1.+uE*.2),1.);}`,
    prism: `vec3 voro(vec2 x){vec2 n=floor(x),f=fract(x);float d1=8.,d2=8.;vec2 id=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(h21(n+g),h21(n+g+5.));vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=n+g;}else if(d<d2)d2=d;}return vec3(sqrt(d2)-sqrt(d1),h21(id),0.);}
void main(){vec2 p=(gl_FragCoord.xy-uVP)/uRes.y;float r=length(p)+.001,a=atan(p.y,p.x);
 vec2 tun=vec2(a/TAU*10.,.35/r-uZ*.25);vec3 v=voro(tun*vec2(1.,1.));float edge=exp(-v.x*30.);
 vec3 col=vec3(.012,.008,.03)+spec(v.y+uT*.03)*.06*smoothstep(.05,.5,r)+spec(v.y*2.+r)*edge*.35*smoothstep(.04,.6,r);
 for(int i=0;i<5;i++){float fi=float(i);float ba=uT*.07*(fi-2.)+fi*1.3;float d=abs(sin(a-ba));col+=spec(fi*.2+uT*.02)*exp(-d*55.)*.18*smoothstep(.0,.9,r);}
 col+=vec3(.9,.95,1.)*stars(p,1.,.05)*.8;col+=spec(uT*.05)*exp(-r*8.)*.15;
 float w=uWave.z;if(uWave.w>0.){float d=length(gl_FragCoord.xy/uRes.y-uWave.xy);col+=spec(d*3.-w*2.)*exp(-pow((d-w*.6)*10.,2.))*exp(-w*1.5)*uWave.w;}
 gl_FragColor=vec4(col*(1.+uE*.15),1.);}` };
  function glOn() { const el = G.el; let cv = el.querySelector('#flgl'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'flgl'; el.insertBefore(cv, el.firstChild); }
    F.cv = cv; let gl = null; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); } catch (e) {}
    F.gl = gl; if (!gl) return; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn('flight shader', F.wid, gl.getShaderInfoLog(o)); return null; } return o; };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), fs = sh(gl.FRAGMENT_SHADER, BG_HEAD + BG[F.wid]); if (!vs || !fs) { F.gl = null; return; }
    const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); F.prog = p; F.u = {};
    ['uRes', 'uT', 'uZ', 'uBeat', 'uE', 'uCam', 'uVP', 'uWave'].forEach(n => { F.u[n] = gl.getUniformLocation(p, n); });
    F.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); glSize(); }
  function glSize() { if (!F || !F.cv) return; const d = Math.min(2, devicePixelRatio || 1) * F.q, w = Math.max(2, Math.round(G.W * d)), h = Math.max(2, Math.round(G.H * d)); if (F.cv.width !== w || F.cv.height !== h) { F.cv.width = w; F.cv.height = h; } F.cv.style.width = G.W + 'px'; F.cv.style.height = G.H + 'px'; }
  function glDraw() { const gl = F.gl; if (!gl || gl.isContextLost()) return; const W = F.cv.width, H = F.cv.height, sc = W / G.W, v = VP(), u = F.u; gl.viewport(0, 0, W, H); gl.useProgram(F.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, F.t % 3600); gl.uniform1f(u.uZ, F.dist % 2000); gl.uniform1f(u.uBeat, F.beat); gl.uniform1f(u.uE, Math.min(1, F.energy)); gl.uniform2f(u.uCam, F.cam.x, F.cam.y); gl.uniform2f(u.uVP, v.x * sc, H - v.y * sc);
    const wv = F.bgw; gl.uniform4f(u.uWave, wv ? wv.x / G.H : 0, wv ? (G.H - wv.y) / G.H : 0, wv ? wv.t : 0, wv ? wv.s : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function glOff() { try { const gl = F && F.gl; if (gl) { gl.deleteProgram(F.prog); gl.deleteBuffer(F.buf); const lx = gl.getExtension('WEBGL_lose_context'); if (lx) lx.loseContext(); } } catch (e) {}
    const cv = G.el && G.el.querySelector('#flgl'); if (cv) { cv.width = 1; cv.height = 1; cv.remove(); } }

  /* ======================= spawning: formations that arrive in waves, with scenery streaming past ======================= */
  function mk(def, x, y, z, extra) { const h = def.var ? (Math.random() * def.var) | 0 : 0; return Object.assign({ def, x, y, z, h, x0: x, y0: y, t: rnd(0, 6), rot: rnd(-.3, .3), vr: 0, react: 0, fx: 0, tint: 0, played: 0, scored: false, alive: true, id: ++F.nid, ph: rnd(0, TAU) }, extra || {}); }
  const pickDef = () => { const L = W_().objs, tot = L.reduce((a, o) => a + o.w, 0); let r = Math.random() * tot; for (const o of L) { r -= o.w; if (r <= 0) return o; } return L[0]; };
  function formation() { const w = W_(), z = ZF + rnd(0, 3), sy = cl(unproj(G.W / 2, F ? F.sy : G.H - 50, ZS).y * .78, 1.6, 4.2), kinds = w.spiral ? ['spiral', 'ring', 'helix', 'scatter'] : w.beat ? ['row', 'arc', 'ring', 'scatter'] : ['scatter', 'arc', 'ring', 'scatter', 'row'], k = pick(kinds), d = pickDef(), out = [];
    if (k === 'ring') { const n = 7 + ((Math.random() * 4) | 0), R = rnd(1.4, 2.1), cx = rnd(-.5, .5), cy = sy + rnd(-.5, .3); for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push(mk(i % 3 === 2 ? pickDef() : d, cx + Math.cos(a) * R, cy + Math.sin(a) * R * .8, z, { ring: { cx, cy, R, a } })); } }   /* a ring to fly through */
    else if (k === 'arc') { const n = 5, s = rnd(-1, 1) < 0 ? -1 : 1; for (let i = 0; i < n; i++) out.push(mk(d, s * (-2 + i), sy - 1 + Math.sin(i / (n - 1) * Math.PI) * 1.4, z + i * 1.4)); }
    else if (k === 'row') { const n = 5, y = sy + rnd(-.8, .9); for (let i = 0; i < n; i++) out.push(mk(i % 2 ? d : pickDef(), -2.2 + i * 1.1, y, z)); }
    else if (k === 'spiral' || k === 'helix') { const n = 8, R = rnd(1.1, 1.8), a0 = rnd(0, TAU), cx = rnd(-.4, .4); for (let i = 0; i < n; i++) { const a = a0 + i * TAU / (k === 'helix' ? 5 : 8); out.push(mk(i % 4 === 3 ? pickDef() : d, cx + Math.cos(a) * R, sy + Math.sin(a) * R * .85, z + i * .9, { orbit: { cx, cy: sy, R, a, w: k === 'helix' ? .9 : .5 } })); } }
    else { const n = 4 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) out.push(mk(pickDef(), rnd(-2.8, 2.8), sy + rnd(-1.8, 1.6), z + rnd(0, 7))); }
    F.objs.push(...out); }
  function hazard() { const w = W_(), sh = unproj(F.sx, F.sy, ZS); F.objs.push(mk(Object.assign({ music: 'haz', fx: ['ring'], mv: 'seek', shot: 'break', haz: true }, w.haz), sh.x + rnd(-.9, .9), sh.y + rnd(-.6, .4), ZF)); }
  function scenery(dt) { (W_().scen || []).forEach(sc => { sc.acc = (sc.acc || 0) + dt * sc.w; while (sc.acc >= 1) { sc.acc -= 1; const side = Math.random() < .5 ? -1 : 1;
      F.scen.push({ sc, x: side * (sc.side + rnd(0, 2)), y: sc.ground ? 1.9 + sc.s * .15 : rnd(-3, 1), z: ZF + 4, h: sc.var ? (Math.random() * sc.var) | 0 : (Math.random() * 4) | 0 }); } }); }

  /* ======================= playing an object: its music and its answer ======================= */
  function playObj(o, how, loud = 1) {
    const d = o.def, w = W_(), D = grv(), live = MUS.M.on, now = performance.now();
    if (now - (o.lastPlay || 0) < 70) return; o.lastPlay = now;   /* one touch, one note */
    if (live) { audioInit();
      const deg = cl(Math.round((o.x + 2.6) / 5.2 * 7), 0, 7);   /* left is low, right is high: the space is laid out like a keyboard */
      if (d.music === 'note') MUS.hit(4 + deg, D, voice(d), o.y < 1.4 ? 0 : -1, 'fl' + o.id, loud, true);
      else if (d.music === 'bass') MUS.hit(4 + (deg % 5), D, voice(d), -2, 'fl' + o.id, loud * 1.1, true);
      else if (d.music === 'chord') MUS.chord(deg % 6, D, voice(d, 'ch'), 'fl' + o.id, d.art === 'prism' || d.art === 'flower', -1);
      else if (d.music === 'run') MUS.rise(deg % 5, 0, voice(d, 'run'), d.art === 'comet' ? [7, 5, 4, 2, 0] : [0, 1, 2, 4], D, 'fl' + o.id);
      else if (d.music === 'pad') MUS.chordHere(voice(d, 'ch') === 'stab' ? 'pad' : voice(d, 'ch'), { roll: true, gain: .9, fk: 'fl' + o.id, oct: -1 });
      else if (d.music === 'drum') { const v = d.drum.find(x => KIT[x]) || 'conga', alt = d.drum[(o.h + (o.played % 2)) % d.drum.length]; MUS.hit(0, D, KIT[alt] ? alt : v, 0, 'fl' + o.id, loud, true); }
      else if (d.music === 'haz') MUS.hit(4, D, KIT.cello ? 'cello' : voice(d), -2, 'fl' + o.id, .8, true); }
    o.played++; o.react = 1; F.energy = Math.min(1.6, F.energy + .18); try { hap(); } catch (e) {}
    const p = proj(o.x, o.y, o.z), r = d.s * BIG * p.s, col = objCol(o);
    d.fx.forEach(fx => {
      if (fx === 'ring' || fx === 'ring2') F.rings.push({ x: p.x, y: p.y, r: r * .6, vr: r * (fx === 'ring2' ? 2.2 : 3.4) + 60, life: fx === 'ring2' ? 1.1 : .7, t: 0, col, w: fx === 'ring2' ? 2.5 : 3.5 });
      else if (fx === 'burst' || fx === 'zap') for (let i = 0; i < (fx === 'zap' ? 10 : 16); i++) { const a = rnd(0, TAU), v = rnd(60, 260); F.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(.35, .8), col: fx === 'zap' ? (i % 2 ? '#ffffff' : col) : col, s: rnd(1.5, 3.5), k: fx === 'zap' ? 'spark' : 'dot' }); }
      else if (fx === 'petals') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; F.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 20, t: 0, life: 1.2, col, s: Math.max(3, r * .12), k: 'petal', rot: a }); }
      else if (fx === 'refract') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rnd(0, .3); F.beams.push({ x: p.x, y: p.y, a, len: r * 3 + 80, t: 0, life: .6, col: ['#ff3050', '#ffa030', '#ffe040', '#40ff80', '#40c0ff', '#8060ff'][i] }); }
      else if (fx === 'wave') { F.bgw = { x: p.x, y: p.y, t: 0, s: 1 }; }
      else if (fx === 'spin') o.vr += rnd(4, 8) * (Math.random() < .5 ? -1 : 1);
      else if (fx === 'shake') o.fx = 1;
      else if (fx === 'tint') o.tint = 1;
      else if (fx === 'flare') F.rings.push({ x: p.x, y: p.y, r: 2, vr: 160, life: .45, t: 0, col: '#ffffff', w: 2 }); });
    if (how !== 'shot') F.bgw = F.bgw && F.bgw.t < .3 ? F.bgw : { x: p.x, y: p.y, t: 0, s: .45 };
    /* Arcade: each object counts once, whether you tapped it or shot it; combos and the beat add to it */
    if (!free() && !o.scored && !d.haz) { o.scored = true; F.combo = F.comboT > 0 ? F.combo + 1 : 1; F.comboT = 1.6; const mult = 1 + Math.floor(F.combo / 5), onb = onBeat(), pts = (how === 'tap' ? 15 : 10) * mult + (onb ? 10 : 0) + (o.z > 8 ? 5 : 0);
      F.sc += pts; F.pops.push({ x: p.x, y: p.y - r * .7, t: 0, s: '+' + pts + (onb ? ' ♪' : ''), col }); F.played++; } }
  function onBeat() { if (!(B.on && AC)) return false; const d = 60 / B.bpm / 2, ph = ((AC.currentTime - B.start) % d + d) % d; return ph < .07 || d - ph < .07; }
  function objCol(o) { const a = o.def.art; return ({ star: ['#bfe3ff', '#fff3d6', '#ffd1a6', '#d9c8ff'][o.h % 4], planet: ['#ffb070', '#6ab8ff', '#c78bff', '#7dffb0'][o.h % 4], ringed: '#ffcf8a', comet: '#bff6ff', nebula: ['#ff6fd0', '#6ad8ff', '#ff9a50'][o.h % 3],
    drone: ['#3ef3ff', '#ff3df0', '#ffe14d'][o.h % 3], reactor: '#9ff4ff', panel: ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'][o.h % 4], conga: '#ffb36b', bongo: '#ffcf8a', cymbal: '#ffe08a', tamb: '#fff0c0', drum: '#ff6a7a', cowbell: '#e8e8e8',
    jelly: ['#7dffe0', '#c38bff', '#7db7ff', '#ff8ad8'][o.h % 4], flower: ['#ff6fb5', '#8c6bff', '#3ec9ff', '#ffb347'][o.h % 4], spore: '#fff7a8', pod: '#7dffd8', crystal: ['#7fe0ff', '#c38bff', '#ff8ad8', '#7dffc8'][o.h % 4], prism: '#ffffff', diamond: '#d6f4ff', mine: '#ff3050', urchin: '#ff6aa0', shard: '#ff3c78' })[a] || '#fff'; }

  /* ======================= abilities: three per world, each hidden in a kind of Jam key, each with a cooldown ======================= */
  function ability(slot) { const A = W_().abil[slot]; if (!A) return; const now = F.t; if ((F.cd[slot] || 0) > now) return; F.cd[slot] = now + A.cd;
    if (!F.found[slot]) { F.found[slot] = true; F.ban = mkBanner(A.n, A.col, { z: 28, d: 1.3 }); if (!free()) F.sc += 50; }
    const D = grv(), V = voice(null);
    if (A.kind === 'beam') { F.beam = A.dur; MUS.rise(0, 1, V, [0, 2, 4, 7], D, 'flab'); }
    else if (A.kind === 'wave') { F.waves.push({ r: 20, col: A.col, hit: new Set() }); MUS.chordHere(voice(null, 'ch'), { roll: true, gain: 1, oct: -1, fk: 'flab' }); }
    else if (A.kind === 'nova' || A.kind === 'bomb') { F.waves.push({ r: 20, col: A.col, hit: new Set(), big: true, bomb: A.kind === 'bomb' }); F.flash = .6; MUS.rise(0, 0, V, [0, 4, 7, 12], D, 'flab'); }
    else if (A.kind === 'roll') { F.roll = A.dur; F.rollT = 0; }
    else if (A.kind === 'echo' || A.kind === 'split') { F.power = { kind: A.kind, t: A.dur }; MUS.rise(0, 1, V, [0, 4, 7], D, 'flab'); } }

  /* ======================= shots fly forward into the distance ======================= */
  function fire() { if (!F || F.over) return; const sh = unproj(F.sx, F.sy - 16, ZS), P = F.power, spread = P && P.kind === 'split' ? [-.25, 0, .25] : [0];
    spread.forEach(a => F.shots.push({ x: sh.x, y: sh.y, z: ZS, vx: a * 2.2, vy: 0, life: 1.6 })); if (P && P.kind === 'echo') setTimeout(() => { if (F && !F.over) { const s2 = unproj(F.sx, F.sy - 16, ZS); F.shots.push({ x: s2.x, y: s2.y, z: ZS, vx: 0, vy: 0, life: 1.6, echo: true }); } }, 180); }
  function shotHits(o, how) { const d = o.def;
    if (d.haz) { if (free()) return; o.alive = false; boomAt(o, '#ff8a9a', 18); MUS.hit(0, grv(), KIT.crash ? 'crash' : 'clap', 0, 'flh', .6, true); if (!o.scored) { o.scored = true; F.sc += 25; } return; }
    playObj(o, 'shot', 1.1); if (!free() && d.shot === 'break') { o.alive = false; boomAt(o, objCol(o), 20); } }
  function boomAt(o, col, n) { const p = proj(o.x, o.y, o.z), r = o.def.s * BIG * p.s; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(80, 320); F.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(.4, .9), col: i % 3 ? col : '#ffffff', s: rnd(2, 4.5), k: i % 4 ? 'dot' : 'shard', rot: rnd(0, 6) }); }
    F.rings.push({ x: p.x, y: p.y, r: r * .5, vr: 380, life: .5, t: 0, col, w: 4 }); }

  /* ======================= the game the host runs ======================= */
  function start(wid) { glOff(); F = { wid, t: 0, dist: 0, nid: 0, objs: [], scen: [], shots: [], parts: [], rings: [], beams: [], waves: [], pops: [], cam: { x: 0, y: 0 }, sx: G.W / 2, sy: G.H - 50, tx: G.W / 2, fx: null, fy: null, held: false, fireT: 0, step8: -1,
      spawnT: 1, hazT: 9, sc: 0, lives: 3, left: 120, combo: 0, comboT: 0, played: 0, energy: .3, beat: 0, flash: 0, inv: 0, cd: {}, found: {}, beam: 0, power: null, roll: 0, bgw: null, ban: null, over: false, q: .7, fts: [], ptr: {}, stage: 1 };
    F.ban = mkBanner(W_().n, W_().hue, { z: 30, d: 1.6 }); G.el.classList.add('fl'); glOn();
    for (let i = 0; i < 8; i++) { const n0 = F.objs.length; formation(); F.objs.slice(n0).forEach(o => { o.z = Math.max(2.2, o.z - 2.4 - i * 2.4); }); }   /* the world is already all around you when you arrive */   /* the world is already there when you arrive */
    for (let i = 0; i < 30; i++) scenery(.2), F.scen.forEach(s => { s.z -= .9; });
    if (!MUS.M.on) MUS.setOn(true); MUS.ui(); if (!store.get('mus_groove_set_' + wid, false)) { store.set('mus_groove_set_' + wid, true); MUS.setGroove && MUS.setGroove(W_().groove); }
    if (!(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, grv()); MUS.layer(1, grv()); }
    try { const p = pack(); [p.v, p.a, p.c].concat(W_().objs.map(o => o.voice)).forEach(n => { if (n && SAMPLES.has(n)) SAMPLES.load(n); }); } catch (e) {} }
  function stop() { glOff(); if (G.el) G.el.classList.remove('fl'); F = null; }
  function step(dt) { if (!F) return; const W = G.W, H = G.H, w = W_(); F.t += dt; stepBanner(F, dt);
    /* the ship: Star Blaster's own steering, unchanged */
    F.tx = G.mode === 'motion' ? W / 2 + cl(MO.tx * 1.6, -1, 1) * W * .45 : F.fx != null ? F.fx : F.tx; F.sx += (cl(F.tx, 24, W - 24) - F.sx) * Math.min(1, dt * 10);
    const yB = H - 50, yT = Math.max(H * .5, yB - 400), ty = G.mode === 'motion' ? yB + cl(MO.ty * 1.6, -1, 0) * (yB - yT) : F.fy != null ? cl(F.fy - 70, yT, yB) : F.sy; F.sy += (ty - F.sy) * Math.min(1, dt * 8);
    F.cam.x += ((F.sx - W / 2) / (W / 2) * .55 - F.cam.x) * Math.min(1, dt * 3); F.cam.y += (((F.sy - yB) / (yB - yT)) * .5 - F.cam.y) * Math.min(1, dt * 3);
    const lvl = free() ? 0 : Math.min(1, F.t / 240), sp = w.speed * (free() ? .9 : 1 + lvl * .6 + DI() * .1) * (1 + (F.boost || 0)); F.dist += sp * dt;
    F.inv = Math.max(0, F.inv - dt); F.comboT -= dt; if (F.comboT <= 0) F.combo = 0; F.flash = Math.max(0, F.flash - dt * 2); F.energy += (.25 - F.energy) * Math.min(1, dt * .8);
    if (B.on && AC) { const ph = (((AC.currentTime - B.start) / (60 / B.bpm)) % 1 + 1) % 1; F.beat = Math.pow(1 - ph, 3); } else F.beat *= .9;
    if (blitz() && !F.over) { F.left -= dt; if (F.left <= 0) { F.left = 0; end(); } }
    if (!free() && !F.over && Math.floor(F.t / 60) + 1 > F.stage) { F.stage++; F.ban = mkBanner('Stage ' + F.stage, w.hue, { z: 30, d: 1.4 }); }
    /* firing: a tap away from the objects fires once; a finger kept there fires on the beat */
    if (F.held && !F.over) { if (B.on && AC) { const s8 = Math.floor((AC.currentTime - B.start) / (60 / B.bpm / 2)); if (s8 !== F.step8) { F.step8 = s8; fire(); } } else { F.fireT -= dt; if (F.fireT <= 0) { F.fireT = .25; fire(); } } }
    /* arrivals: formations, on the beat in Rhythm Galaxy; hazards only in Arcade and Blitz */
    F.spawnT -= dt; if (F.spawnT <= 0) { formation(); F.spawnT = (w.beat && B.on ? 60 / B.bpm * 2 : rnd(.9, 1.5)) / (1 + lvl * .4); }
    if (!free()) { F.hazT -= dt; if (F.hazT <= 0) { hazard(); F.hazT = rnd(4.5, 7.5) / (1 + lvl * .8 + DI() * .35); } }
    scenery(dt);
    const sz = proj(0, 0, ZS);
    for (const o of F.objs) { if (!o.alive) continue; o.z -= sp * dt; o.t += dt; const m = o.def.mv;
      if (o.orbit) { o.orbit.a += dt * o.orbit.w; o.x = o.orbit.cx + Math.cos(o.orbit.a) * o.orbit.R; o.y = o.orbit.cy + Math.sin(o.orbit.a) * o.orbit.R * .85; }
      else if (m === 'swim') { o.y = o.y0 - Math.max(0, Math.sin(o.t * 1.6 + o.ph)) * .5 + Math.sin(o.t * .4) * .3; o.x = o.x0 + Math.sin(o.t * .5 + o.ph) * .6; }
      else if (m === 'float') { o.x = o.x0 + Math.sin(o.t * .9 + o.ph) * .5; o.y = o.y0 + Math.cos(o.t * .7 + o.ph) * .4; }
      else if (m === 'sway') o.x = o.x0 + Math.sin(o.t * .8 + o.ph) * .35;
      else if (m === 'hover') { o.x = o.x0 + Math.sin(o.t * 1.3 + o.ph) * .45; o.y = o.y0 + Math.sin(o.t * 2.1) * .12; }
      else if (m === 'swarm') { o.x = o.x0 + Math.sin(o.t * 2.4 + o.ph) * .9; o.y = o.y0 + Math.cos(o.t * 1.9 + o.ph) * .5; }
      else if (m === 'comet') { o.x = o.x0 + o.t * (o.x0 > 0 ? -.55 : .55); o.y = o.y0 + o.t * .25; }
      else if (m === 'drift') { o.x = o.x0 + Math.sin(o.t * .3 + o.ph) * .3; }
      else if (m === 'march') { o.y = o.y0 - Math.abs(Math.sin(o.t * Math.PI * (B.on ? B.bpm / 60 : 2))) * .12; }
      else if (m === 'bob' || m === 'breathe') o.y = o.y0 + Math.sin(o.t * 1.5 + o.ph) * .15;
      else if (m === 'seek') { const sh = unproj(F.sx, F.sy, ZS); o.x += (sh.x - o.x) * dt * .35 * (1 + DI() * .4); o.y += (sh.y - o.y) * dt * .3; }
      o.rot += (o.vr + (m === 'spin' ? .25 : m === 'turn' ? .6 : 0)) * dt; if (m === 'spiral' && !o.vr) o.rot += (Math.sin(o.t * .9 + o.ph) * .35 - o.rot) * dt * 2;   /* crystals stay upright, swaying */ o.vr *= Math.exp(-dt * 1.5);
      o.react = Math.max(0, o.react - dt * 2.2); o.fx = Math.max(0, o.fx - dt * 3); o.tint = Math.max(0, o.tint - dt * .6);
      /* past the ship: a hazard that meets it hurts (Arcade); nothing else ever does */
      if (o.def.haz && !o.hit && o.z < ZS + .25 && o.z > ZS - .4 && !F.over) { const p = proj(o.x, o.y, o.z); if (Math.hypot(p.x - F.sx, p.y - F.sy) < o.def.s * BIG * p.s * .8 + 18) { o.hit = true; o.alive = false; boomAt(o, '#ff5d73', 26); hurt(); } }
      if (o.z < .3) o.alive = false; }
    F.objs = F.objs.filter(o => o.alive);
    F.scen.forEach(s => { s.z -= sp * dt; }); F.scen = F.scen.filter(s => s.z > .4);
    /* shots */
    for (const b of F.shots) { b.z += 24 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const o of F.objs) if (o.alive && Math.abs(o.z - b.z) < .7 && Math.hypot(o.x - b.x, o.y - b.y) < o.def.s * BIG * .8 + .12) { b.dead = true; shotHits(o, 'shot'); break; } }
    F.shots = F.shots.filter(b => !b.dead && b.life > 0 && b.z < ZF);
    /* abilities */
    if (F.beam > 0) { F.beam -= dt; const sh = unproj(F.sx, F.sy, ZS); F.objs.forEach(o => { if (!o.alive || o.z < ZS) return; const p = proj(o.x, o.y, o.z); if (Math.abs(p.x - F.sx) < o.def.s * BIG * p.s * .7 + 10 && p.y < F.sy && (!o.beamT || F.t - o.beamT > .5)) { o.beamT = F.t; shotHits(o, 'beam'); } }); }
    F.waves.forEach(q => { q.r += dt * (q.big ? 520 : 420); F.objs.forEach(o => { if (!o.alive || q.hit.has(o.id)) return; const p = proj(o.x, o.y, o.z); if (Math.abs(Math.hypot(p.x - F.sx, p.y - F.sy) - q.r) < o.def.s * BIG * p.s * .6 + 14) { q.hit.add(o.id); if (q.bomb && o.def.haz) { o.alive = false; boomAt(o, '#ffe14d', 14); } else playObj(o, 'shot', .9); } }); });
    F.waves = F.waves.filter(q => q.r < Math.max(W, H) * (q.big ? 1.2 : .7));
    if (F.roll > 0) { F.roll -= dt; F.rollT -= dt; if (F.rollT <= 0) { F.rollT = B.on ? 60 / B.bpm / 4 : .1; const near = F.objs.filter(o => o.alive && !o.def.haz && o.z > ZS && o.z < 12).sort((a, b) => a.z - b.z)[0]; if (near) playObj(near, 'shot', .9); } }
    if (F.power) { F.power.t -= dt; if (F.power.t <= 0) F.power = null; }
    if (F.bgw) { F.bgw.t += dt; if (F.bgw.t > 2.5) F.bgw = null; }
    F.parts.forEach(q => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .96; q.vy = q.vy * .96 + (q.k === 'petal' ? 30 * dt : 0); q.rot = (q.rot || 0) + dt * 3; }); F.parts = F.parts.filter(q => q.t < q.life);
    F.rings.forEach(q => { q.t += dt; q.r += q.vr * dt; }); F.rings = F.rings.filter(q => q.t < q.life);
    F.beams.forEach(q => { q.t += dt; }); F.beams = F.beams.filter(q => q.t < q.life);
    F.pops.forEach(q => { q.t += dt; }); F.pops = F.pops.filter(q => q.t < .9);
    holdCheck(); }
  function hurt() { if (F.inv > 0 || free()) return; F.inv = 1.6; F.flash = .5; buzz([30, 40, 30]); F.combo = 0;
    if (blitz()) { F.sc = Math.max(0, F.sc - 50); F.pops.push({ x: F.sx, y: F.sy - 30, t: 0, s: '−50', col: '#ff5d73' }); return; } F.lives--; if (F.lives <= 0) end(); }
  function end() { if (F.over) return; F.over = true; const sc = F.sc, n = W_().n, pl = F.played; setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `${n} · ${pl} played`, score: sc }), 900); }

  /* ======================= touch: a finger on an object plays it; anywhere else it flies and fires ======================= */
  function objAt(x, y) { let best = null, bd = 1e9; for (const o of F.objs) { if (!o.alive || o.z < .45 || o.z > ZF - 1) continue; const p = proj(o.x, o.y, o.z), r = Math.max(o.def.s * BIG * p.s * 1.1, 24);   /* never smaller than a fingertip */
      const d = Math.hypot(p.x - x, p.y - y); if (d < r && o.z < bd) { best = o; bd = o.z; } } return best; }
  function down(p, id) { if (!F) return; const o = objAt(p.x, p.y);
    if (o) { F.ptr[id] = { o, t0: performance.now(), x: p.x, y: p.y, play: true }; tapObj(o); return; }
    F.ptr[id] = { fly: true }; if (id === G.ptr || !Object.values(F.ptr).some(q => q.fly && q !== F.ptr[id])) { F.fx = p.x; F.fy = p.y; F.held = true; fire(); } }
  function tapObj(o) { if (o.def.haz) { if (free()) return; playObj(o, 'tap', .8); o.y0 -= .4; o.x0 += o.x0 < 0 ? -.6 : .6; o.x = o.x0; o.def = Object.assign({}, o.def, { mv: 'drift' }); if (!o.scored) { o.scored = true; F.sc += 15; } return; }   /* a tap pushes a hazard aside */
    playObj(o, 'tap', 1); }
  function move(p, id) { const q = F && F.ptr[id]; if (!q) return; if (q.fly) { F.fx = p.x; F.fy = p.y; return; }
    const o = objAt(p.x, p.y); if (o && o !== q.o) { q.o = o; q.t0 = performance.now(); tapObj(o); } q.x = p.x; q.y = p.y; }   /* slide across objects to play them one after another */
  function up(p, id) { const q = F && F.ptr[id]; if (!q) return; delete F.ptr[id]; if (q.riff) MUS.riff(q.riff, grv()); if (q.fly) { F.fx = null; F.fy = null; F.held = false; } }
  function holdCheck() { const now = performance.now(); for (const id in F.ptr) { const q = F.ptr[id]; if (!q.play || q.riff || now - q.t0 < 450 || !q.o || !q.o.alive || !MUS.M.on) continue;   /* hold a finger on an object: it keeps singing (a harmonic figure, not a drum) */
      const d = q.o.def, deg = cl(Math.round((q.o.x + 2.6) / 5.2 * 7), 0, 7); if (d.music === 'drum' || d.haz) { q.riff = null; q.play = false; continue; }
      q.riff = 'flh' + id; const spec = d.music === 'chord' || d.music === 'pad' ? { kind: 'c', v: voice(d, 'ch'), pat: 'x.......x...x...', gain: .42 } : { kind: 'n', v: voice(d), pat: `${deg}...${Math.min(9, deg + 1)}...${Math.min(9, deg + 2)}...${Math.min(9, deg + 1)}...`, oct: d.music === 'bass' ? -2 : -1, gain: .42 };
      if (MUS.riffOn(q.riff)) MUS.riff(q.riff, grv()); MUS.riff(q.riff, grv(), spec); q.o.react = 1; } }
  function onKey(k, slid) { if (!F || F.over || k.t !== 'fr' || slid) return; const now = performance.now();
    if (k.kind === 'rise') ability('rise'); else if (k.kind === 'fx') ability('fx');
    F.kh = (F.kh || []).filter(e => now - e.t < 160); F.kh.push({ t: now, z: k.zone });
    if (F.kh.some(e => e.z === 'left') && F.kh.some(e => e.z === 'right')) { F.kh = []; ability('both'); } }   /* both thumbs at once */

  /* ======================= drawing ======================= */
  const SPS = 192;
  const sprOf = (art, h) => spr(art + h, SPS, (c, R) => ART[art](c, R * .98, h));
  function drawObj(c, o, p) { const d = o.def, R = d.s * BIG * p.s; if (R < .6) return; const fade = sm(ZF, ZF - 7, o.z) * sm(.35, .9, o.z);
    const x = p.x + (o.fx ? Math.sin(F.t * 80 + o.id) * R * .08 * o.fx : 0), y = p.y + (o.fx ? Math.cos(F.t * 70 + o.id) * R * .05 * o.fx : 0), sc = 1 + o.react * (d.fx.includes('bloom') ? .35 : .12);
    c.save(); c.globalAlpha = fade; c.translate(x, y);
    if (d.tail) { const tl = R * 8; c.save(); c.globalCompositeOperation = 'lighter'; const a = Math.atan2(-.25, o.x0 > 0 ? .55 : -.55); c.rotate(a); c.fillStyle = lg(c, 0, 0, tl, 0, [[0, 'rgba(190,246,255,.7)'], [.3, 'rgba(120,180,255,.25)'], [1, 'rgba(80,120,255,0)']]); c.beginPath(); c.moveTo(0, -R * .4); c.quadraticCurveTo(tl * .6, -R * 1.2, tl, 0); c.quadraticCurveTo(tl * .6, R * 1.2, 0, R * .4); c.fill(); c.restore(); }
    if (d.tendrils) { c.save(); c.strokeStyle = objCol(o); c.globalAlpha = fade * .45; c.lineWidth = Math.max(1, R * .03); for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * R * .1, 0); for (let k = 1; k <= 6; k++) c.lineTo(i * R * .12 + Math.sin(F.t * 2.4 + k * .8 + i + o.ph) * R * .1 * k / 3, k * R * .16); c.stroke(); } c.restore(); }
    if (o.react > 0 || o.tint > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R * (1.4 + o.react * .6), objCol(o), Math.max(o.react, o.tint * .5) * .75); c.restore(); }
    if (d.haz) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R * 1.2, 'rgba(255,40,80,1)', .25 + .2 * Math.sin(F.t * 8)); c.restore(); }
    c.rotate(o.rot); c.scale(sc, sc); const S = sprOf(d.art, o.h); c.drawImage(S, -R, -R, R * 2, R * 2);
    if (o.tint > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade * o.tint * .35; c.drawImage(S, -R, -R, R * 2, R * 2); }
    c.restore(); }
  function drawShip(c) { const w = W_(), x = F.sx, y = F.sy, R = 44, tilt = cl((F.tx - F.sx) / 120, -.35, .35); if (F.inv > 0 && Math.floor(F.t * 12) % 2) return;
    c.save(); c.translate(x, y); c.rotate(tilt * .5);
    /* animated thrusters */
    c.save(); c.globalCompositeOperation = 'lighter'; const fl = R * (.5 + Math.random() * .25) * (1 + F.energy * .3), eng = w.ship === 'manta' ? [[0, R * .55]] : w.ship === 'brass' ? [[-R * .45, R * .55], [R * .45, R * .55]] : w.ship === 'explorer' ? [[0, R * .72], [-R * .18, R * .7], [R * .18, R * .7]] : [[-R * .14, R * .7], [R * .14, R * .7]];
    eng.forEach(([ex, ey]) => { c.fillStyle = lg(c, ex, ey, ex, ey + fl, [[0, '#ffffff'], [.3, w.trail[0]], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.moveTo(ex - R * .09, ey); c.lineTo(ex + R * .09, ey); c.lineTo(ex, ey + fl); c.closePath(); c.fill(); glow(c, R * .22, w.trail[1], .6); }); c.restore();
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.drawImage(spr('ship-' + w.ship, 256, (cc, RR) => ART[w.ship](cc, RR * .96)), -R, -R, R * 2, R * 2); c.restore();
    if (F.power) { c.strokeStyle = w.abil[F.power.kind === 'echo' ? 'both' : 'both'].col; c.globalAlpha = .6; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * 1.15 + Math.sin(F.t * 10) * 2, 0, TAU); c.stroke(); }
    c.restore(); }
  function draw(c) { if (!F) return; const W = G.W, H = G.H, w = W_(); glSize();
    const tt = performance.now(), dt = F.lt ? (tt - F.lt) / 1000 : .016; F.lt = tt; F.fts.push(dt); if (F.fts.length > 50) { const a = F.fts.reduce((x, y) => x + y, 0) / F.fts.length; F.fts = []; if (a > .024 && F.q > .4) F.q *= .85; else if (a < .017 && F.q < .85) F.q *= 1.08; }   /* the backdrop's resolution follows the phone */
    if (F.gl) glDraw(); else { c.fillStyle = w.fog; c.fillRect(0, 0, W, H); }
    /* scenery and objects, far to near */
    const list = F.scen.map(s => ({ s, z: s.z })).concat(F.objs.map(o => ({ o, z: o.z }))).sort((a, b) => b.z - a.z);
    for (const it of list) { if (it.s) { const s = it.s, p = proj(s.x, s.y, s.z), R = s.sc.s * p.s; if (p.x < -R * 2 || p.x > W + R * 2) continue; c.save(); c.globalAlpha = sm(ZF + 4, ZF - 4, s.z) * sm(.4, 1.2, s.z) * .85; c.drawImage(spr('sc' + s.sc.art + s.h, 256, (cc, RR) => ART[s.sc.art](cc, RR * .98, s.h)), p.x - R, p.y - R, R * 2, R * 2); c.restore(); }
      else drawObj(c, it.o, proj(it.o.x, it.o.y, it.o.z)); }
    /* shots, beams and waves */
    c.save(); c.globalCompositeOperation = 'lighter'; F.shots.forEach(b => { const p = proj(b.x, b.y, b.z), p2 = proj(b.x, b.y, Math.max(ZS, b.z - .8)), r = Math.max(1.5, .06 * p.s); c.strokeStyle = b.echo ? w.abil.both.col : w.shotCol; c.lineWidth = r * 2; c.lineCap = 'round'; c.globalAlpha = .9; c.beginPath(); c.moveTo(p2.x, p2.y); c.lineTo(p.x, p.y); c.stroke(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); });
    if (F.beam > 0) { const a = Math.min(1, F.beam * 3), col = w.abil.rise.col; c.fillStyle = lg(c, F.sx - 14, 0, F.sx + 14, 0, [[0, 'rgba(0,0,0,0)'], [.5, col], [1, 'rgba(0,0,0,0)']]); c.globalAlpha = a; c.beginPath(); const v = VP(); c.moveTo(F.sx - 12, F.sy - 20); c.lineTo(F.sx + 12, F.sy - 20); c.lineTo(v.x + 2, v.y); c.lineTo(v.x - 2, v.y); c.closePath(); c.fill(); c.globalAlpha = 1; }
    F.waves.forEach(q => { c.strokeStyle = q.col; c.globalAlpha = .7 * (1 - q.r / Math.max(W, H)); c.lineWidth = q.big ? 8 : 5; c.beginPath(); c.arc(F.sx, F.sy, q.r, 0, TAU); c.stroke(); c.globalAlpha = 1; });
    F.rings.forEach(q => { c.strokeStyle = q.col; c.globalAlpha = (1 - q.t / q.life) * .9; c.lineWidth = q.w; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.stroke(); }); c.globalAlpha = 1;
    F.beams.forEach(q => { c.strokeStyle = q.col; c.globalAlpha = (1 - q.t / q.life) * .8; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(q.a) * q.len * (.3 + q.t / q.life), q.y + Math.sin(q.a) * q.len * (.3 + q.t / q.life)); c.stroke(); }); c.globalAlpha = 1;
    F.parts.forEach(q => { const a = 1 - q.t / q.life; c.globalAlpha = a; c.fillStyle = q.col; if (q.k === 'petal') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.beginPath(); c.ellipse(0, 0, q.s, q.s * .45, 0, 0, TAU); c.fill(); c.restore(); } else if (q.k === 'spark') { c.strokeStyle = q.col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .03, q.y - q.vy * .03); c.stroke(); } else if (q.k === 'shard') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillRect(-q.s, -q.s * .3, q.s * 2, q.s * .6); c.restore(); } else { c.beginPath(); c.arc(q.x, q.y, q.s, 0, TAU); c.fill(); } }); c.globalAlpha = 1; c.restore();
    drawShip(c);
    if (F.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + F.flash * .35 + ')'; c.fillRect(0, 0, W, H); }
    F.pops.forEach(q => txt(c, q.s, q.x, q.y - q.t * 40, { s: 14, w: 900, c: q.col, sh: 1 }));
    if (!free()) { scoreHud(c, ['SCORE', F.sc.toLocaleString('en-US'), '#ffe14d'], blitz() ? ['TIME', Math.ceil(F.left), F.left < 10 ? '#ff6b6b' : '#fff'] : ['LIVES', '♥'.repeat(Math.max(0, F.lives)), '#ff5d73']); if (F.combo >= 5) txt(c, '×' + (1 + Math.floor(F.combo / 5)), W / 2, 92, { s: 16, w: 900, c: '#ffe14d', sh: 1 }); }
    banner(c, F.ban); }
  const test = { get F() { return F; }, WORLDS, IDS, objAt, proj, playObj, ability, sprite: (art, h) => sprOf(art, h || 0), spawn: () => formation() };
  return { sprite: (art, h, S) => spr(art + '|' + (h || 0), S || SPS, (c, R) => ART[art](c, R * .98, h || 0)), IDS, WORLDS, start, stop, step, draw, down, move, up, onKey, lay: () => { if (F) glSize(); }, test, active: () => !!F, sound: { get: () => F ? sndI() : 0, set: i => store.set(sndKey(), i) } };
})();
