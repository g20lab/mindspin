/* ======================= Drum Pad: a percussion pad like the NUX DP-2000 =======================
   Eight pads in two rows of four, under a panel of knobs and a colour screen, as on the real thing:
     · 20 kits across the styles: acoustic, rock, jazz brushes, 808, house, techno, hip-hop, trap, Latin, salsa, Brazil,
       Africa, tabla, Middle East, cajon, hand percussion, steel and mallets, chip, bass drops, bells
     · the pads feel how hard you hit: the middle of a pad is loudest, the edge softest (as on the hardware, where the
       sensor is in the middle), and each pad's light glows as bright as the hit and fades as the sound does
     · six effects (reverb, delay, filter, drive, flanger, lo-fi) with an amount knob, on every pad (the bus) or only on
       the pads you pick
     · a layer button: each pad plays a second sound under the first
     · a click at any tempo, and a play button that brings in a backing song (bass, chords, tune) for you to drum along to
   Turn the phone sideways for the full-width layout. Motion: flip the phone for a kick. */
const pad = (() => {
  /* each pad: a voice (alternatives after |, the first one the sound engine has wins) and, for pitched sounds, its note after @ */
  const KITS = [
    ['Studio kit', 'acoustic', ['akick|hk', 'asnare|ds', 'chh', 'open|chh', 'tumba|congaO', 'surdoM|surdo', 'crash|open', 'ride|chh']],
    ['Rock', 'rock', ['hk', 'caixa|asnare|ds', 'chh', 'open|chh', 'tumba', 'surdo', 'crash|open', 'clap|palmas']],
    ['Jazz brushes', 'jazz', ['ck|akick|hk', 'snap', 'chh', 'ride|chh', 'bongoH', 'bongoL', 'ns|snap', 'tamb']],
    ['808', 'trap', ['k808|b808@36', 'clap|palmas', 'chh', 'open|chh', 'tk', 'b808@31', 'cow|campana', 'rim|clave']],
    ['House', 'house', ['hk', 'clap|palmas', 'chh', 'open|chh', 'ds', 'tamb', 'ride|chh', 'snap']],
    ['Techno', 'techno', ['hk', 'ns|ds', 'chh', 'open|chh', 'tk', 'clap|palmas', 'acid@48', 'stab@60']],
    ['Hip-hop', 'boombap', ['bigs|hk', 'ds', 'chh', 'snap', 'tk', 'b808@31', 'palmas', 'ns|snap']],
    ['Trap', 'trap', ['k808|b808@36', 'snap', 'chh', 'open|chh', 'tk', 'b808@33', 'clap|palmas', 'heart|tk']],
    ['Latin', 'latin', ['congaO', 'congaS', 'tumba', 'bongoH', 'bongoL', 'guiro', 'timb', 'cascara']],
    ['Salsa', 'salsa', ['clave', 'campana', 'timb', 'cascara', 'congaO', 'congaS', 'guira|guiro', 'tambora']],
    ['Brazil', 'samba', ['surdo', 'surdoM|surdo', 'caixa', 'tamborim', 'agogoH', 'agogoL', 'palmas', 'tamb']],
    ['Africa', 'afrobeat', ['logd@36', 'logd@43', 'congaO', 'congaS', 'bongoH', 'agogoH', 'shaker|tamb', 'tamb']],
    ['Tabla', 'bhangra', ['tge', 'tna', 'ttin', 'tdha', 'dholL', 'dholH', 'tek', 'ka']],
    ['Middle East', 'arabic', ['doum', 'tek', 'ka', 'tamb', 'palmas', 'dholL', 'snap', 'clave']],
    ['Cajon', 'acoustic', ['cajonB', 'cajonS', 'heel', 'snap', 'shaker|tamb', 'tamb', 'palmas', 'clave']],
    ['Hand percussion', 'latin', ['palmas', 'snap', 'heel', 'clave', 'shaker|tamb', 'tamb', 'guiro', 'agogoH']],
    ['Steel and mallets', 'calypso', ['steel@60', 'steel@64', 'steel@67', 'steel@72', 'marim@48', 'marim@55', 'marim@60', 'marim@67']],
    ['Chip', 'chiptune', ['chipn', 'chipL@48', 'chipL@55', 'chipL@60', 'tri@36', 'tri@43', 'chipL@67', 'chipn']],
    ['Bass drops', 'trap', ['b808@36', 'b808@31', 'sub@36', 'reese@36', 'wob@36', 'sbass@36', 'hk', 'clap|palmas']],
    ['Bells', 'dream', ['bell@72', 'bell@74', 'bell@76', 'bell@79', 'kal@60', 'kal@62', 'kal@64', 'kal@67']]];
  const NAME = { akick: 'Kick', hk: 'Kick', ck: 'Kick', bigs: 'Kick', k808: '808 kick', asnare: 'Snare', ds: 'Snare', caixa: 'Snare', ns: 'Snare', chh: 'Hi-hat', open: 'Open hat', crash: 'Crash', ride: 'Ride', tumba: 'Tom', surdo: 'Floor tom', surdoM: 'Floor tom', clap: 'Clap', palmas: 'Claps', snap: 'Snap', tk: 'Tick', heart: 'Thump', cow: 'Cowbell', rim: 'Rim', clave: 'Clave', b808: '808 bass', acid: 'Acid', stab: 'Stab', tamb: 'Tambourine', shaker: 'Shaker', congaO: 'Conga', congaS: 'Conga slap', bongoH: 'Bongo high', bongoL: 'Bongo low', guiro: 'Guiro', timb: 'Timbales', cascara: 'Cascara', campana: 'Bell', guira: 'Guira', tambora: 'Tambora', tamborim: 'Tamborim', agogoH: 'Agogo high', agogoL: 'Agogo low', logd: 'Log drum', tge: 'Ge', tna: 'Na', ttin: 'Tin', tdha: 'Dha', dholL: 'Dhol low', dholH: 'Dhol high', tek: 'Tek', ka: 'Ka', doum: 'Doum', cajonB: 'Cajon bass', cajonS: 'Cajon slap', heel: 'Heel', steel: 'Steel', marim: 'Marimba', chipn: 'Noise', chipL: 'Chip', tri: 'Chip bass', sub: 'Sub', reese: 'Reese', wob: 'Wobble', sbass: 'Bass', bell: 'Bell', kal: 'Kalimba' };
  const FX = ['Off', 'Reverb', 'Delay', 'Filter', 'Drive', 'Flanger', 'Lo-fi'];
  const PADC = ['#ff3d6e', '#ffb13d', '#ffe14d', '#5dff8a', '#3ef3ff', '#5d8bff', '#b46bff', '#ff6bd5'];
  const pick = spec => { const [names, at] = spec.split('@'), v = names.split('|').find(n => KIT[n]) || 'tk'; return { v, m: at ? +at : null }; };
  const kitI = () => cl(store.get('pad_kit', 0) | 0, 0, KITS.length - 1), fxI = () => cl(store.get('pad_fx', 0) | 0, 0, FX.length - 1);
  let st = null, A = null, L = {};   /* st: play state; A: the audio chain; L: the layout */

  /* ---------- audio: dry and effect paths into a master gain, then the app's own output ---------- */
  function chain() { if (A && A.ac === AC) return A; if (!AC) return null;
    const mk = () => AC.createGain(), master = mk(), dry = mk(), fxIn = mk(), wet = mk();
    master.gain.value = (store.get('pad_vol', 7) / 7) ** 1.4; dry.connect(master); wet.connect(master); master.connect(OUT || AC.destination);
    A = { ac: AC, master, dry, fxIn, wet, node: null }; setFx(fxI()); return A; }
  function impulse(sec, decay) { const n = AC.sampleRate * sec, b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
  function setFx(i) { store.set('pad_fx', i); if (!A) return; try { A.fxIn.disconnect(); } catch (e) {} if (A.node) { try { A.node.out.disconnect(); } catch (e) {} if (A.node.stop) A.node.stop(); } A.node = null;
    const amt = store.get('pad_amt', 5) / 10; A.wet.gain.value = amt; A.dry.gain.value = 1;
    if (i === 0) { A.fxIn.connect(A.dry); return; }
    A.fxIn.connect(A.dry);   /* the dry sound always carries on; the effect is mixed in on top by the amount knob */
    let inN, out, stop = null;
    if (i === 1) { const cv = AC.createConvolver(); cv.buffer = impulse(2.2, 3); inN = out = cv; }
    else if (i === 2) { const d = AC.createDelay(1.5), fb = AC.createGain(); d.delayTime.value = B.on ? 60 / B.bpm * .75 : .32; fb.gain.value = .42; d.connect(fb); fb.connect(d); inN = out = d; }
    else if (i === 3) { const f = AC.createBiquadFilter(), o = AC.createOscillator(), og = AC.createGain(); f.type = 'lowpass'; f.Q.value = 9; f.frequency.value = 1200; o.frequency.value = .35; og.gain.value = 1000; o.connect(og); og.connect(f.frequency); o.start(); stop = () => { try { o.stop(); } catch (e) {} }; inN = out = f; A.dry.gain.value = 1 - amt * .8; }
    else if (i === 4) { const ws = AC.createWaveShaper(), cu = new Float32Array(1024); for (let k = 0; k < 1024; k++) { const x = k / 512 - 1; cu[k] = Math.tanh(x * 6); } ws.curve = cu; inN = out = ws; A.dry.gain.value = 1 - amt * .7; }
    else if (i === 5) { const d = AC.createDelay(.05), o = AC.createOscillator(), og = AC.createGain(), fb = AC.createGain(); d.delayTime.value = .004; o.frequency.value = .25; og.gain.value = .003; fb.gain.value = .55; o.connect(og); og.connect(d.delayTime); d.connect(fb); fb.connect(d); o.start(); stop = () => { try { o.stop(); } catch (e) {} }; inN = out = d; }
    else { const ws = AC.createWaveShaper(), cu = new Float32Array(2048); for (let k = 0; k < 2048; k++) { const x = k / 1024 - 1; cu[k] = Math.round(x * 6) / 6; } ws.curve = cu; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200; ws.connect(f); inN = ws; out = f; A.dry.gain.value = 1 - amt * .8; }
    A.fxIn.connect(inN); out.connect(A.wet); A.node = { out, stop }; }
  /* a hit: velocity 0..1 shapes the loudness; pads that carry the effect go through it, the others straight to the master */
  function hit(i, vel) { discover(); audioInit(); if (!AC) return; const a = chain(); if (!a) return; const kit = KITS[kitI()], layer = store.get('pad_layer', false), fxOn = st && (st.bus || st.fxPads[i]);
    const one = (spec, g) => { const s = pick(spec); try { AT0 = 0; GM = g; DEST = fxOn ? a.fxIn : a.dry; KIT[s.v](s.m != null ? s.m : undefined); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; } };
    const g = .25 + .95 * Math.pow(vel, 1.4); one(kit[2][i], g); if (layer) one(KITS[(kitI() + 1) % KITS.length][2][i], g * .55);
    if (st) { st.lit[i] = Math.max(st.lit[i], .35 + vel * .65); st.vel[i] = vel; st.hits++; st.ring.push({ i, t: 0, v: vel }); } }
  function discover() { if (MUS && MUS.discover) MUS.discover(); }

  /* ---------- the click and the backing song ---------- */
  function clickTick() { if (!st || !st.click || !AC) return; const bpm = B.on ? B.bpm : st.bpm, d = 60 / bpm, now = AC.currentTime; if (!st.nextClick || st.nextClick < now - .2) st.nextClick = now + .05;
    while (st.nextClick < now + .12) { const at = st.nextClick, accent = (st.beatN++ % 4) === 0; try { AT0 = Math.max(0, at - now); GM = accent ? .9 : .5; DEST = chain().dry; KIT[KIT.clave ? 'clave' : 'tk'](); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; } st.nextClick += d; } }
  function song(on) { if (on) { const gid = KITS[kitI()][1], s = STYLES.find(x => x.id === gid) ? gid : 'funk'; MUS.setGroove(s); [1, 2, 3].forEach(k => { if (!MUS.layerOn(k)) MUS.layer(k, s); }); st.song = true; }
    else { MUS.quit(); st.song = false; } }

  /* ---------- layout: the panel above (or beside, held sideways) and the eight pads ---------- */
  function lay() { const W = G.W, H = G.H, top = (G.hudY || 64) + 4, side = W > H * 1.1;
    const P = side ? { x: 12, y: top, w: Math.min(W * .32, 300), h: H - top - 12 } : { x: 10, y: top, w: W - 20, h: Math.min(H * .3, 250) };
    const Z = side ? { x: P.x + P.w + 12, y: top, w: W - P.w - 36, h: H - top - 12 } : { x: 10, y: P.y + P.h + 10, w: W - 20, h: H - P.y - P.h - 24 };
    const cols = side ? 4 : 2, rows = side ? 2 : 4, gp = 8, pw = (Z.w - gp * (cols - 1)) / cols, ph = (Z.h - gp * (rows - 1)) / rows;
    const pads = []; for (let i = 0; i < 8; i++) { const c = side ? i % 4 : i % 2, r = side ? Math.floor(i / 4) : Math.floor(i / 2); pads.push({ i, x: Z.x + c * (pw + gp), y: Z.y + r * (ph + gp), w: pw, h: ph }); }
    /* the panel: the screen, four knobs (master, tempo, effect amount, kit) and a row of buttons */
    const kn = [], bt = [], sx = P.x + 10, sw = P.w - 20;
    const scr = side ? { x: sx, y: P.y + 10, w: sw, h: P.h * .28 } : { x: P.x + P.w * .56, y: P.y + 10, w: P.w * .44 - 10, h: P.h * .5 };
    const kz = side ? { x: sx, y: scr.y + scr.h + 10, w: sw, h: P.h * .26 } : { x: sx, y: P.y + 10, w: P.w * .56 - 20, h: P.h * .5 };
    ['Master', 'Tempo', 'FX amt', 'Kit'].forEach((n, k) => { const r = Math.min(kz.w / 8, kz.h * .32); kn.push({ n, k, cx: kz.x + kz.w * (k + .5) / 4, cy: kz.y + kz.h * .42, r }); });
    const by = side ? kz.y + kz.h + 8 : P.y + P.h * .5 + 18, bh = side ? (P.y + P.h - by - 16) / 2 : (P.y + P.h - by - 18) / 2;
    ['Kit ◀', 'Kit ▶', 'Effect', 'FX: all', 'Layer', 'Click', 'Play', 'Clear'].forEach((n, k) => { const c = k % 4, r = Math.floor(k / 4), w = (sw - 18) / 4; bt.push({ n, k, x: sx + c * (w + 6), y: by + r * (bh + 6), w, h: bh }); });
    L = { side, P, Z, pads, kn, bt, scr }; }

  /* ---------- drawing: a dark grey body, a colour screen, knobs with lit rings, black rubber pads with coloured light ---------- */
  function draw(c) { const W = G.W, H = G.H; c.fillStyle = '#16181d'; c.fillRect(0, 0, W, H); if (!L.pads) lay(); const { P, pads, kn, bt, scr } = L, kit = KITS[kitI()];
    const body = c.createLinearGradient(0, P.y, 0, P.y + P.h); body.addColorStop(0, '#4a4f58'); body.addColorStop(1, '#30343b'); c.fillStyle = body; rr(c, P.x, P.y, P.w, P.h, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#0d1117'; rr(c, scr.x, scr.y, scr.w, scr.h, 8); c.fill(); c.strokeStyle = '#5d8bff'; c.lineWidth = 1.5; c.stroke();
    const fs = Math.max(11, Math.min(18, scr.h * .2)); c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillStyle = '#7fb2ff'; c.font = `700 ${fs * .7}px ${G.font}`; c.fillText(`KIT ${String(kitI() + 1).padStart(2, '0')}`, scr.x + 10, scr.y + 8);
    c.fillStyle = '#ffffff'; c.font = `800 ${fs}px ${G.font}`; c.fillText(kit[0], scr.x + 10, scr.y + 8 + fs * .85);
    c.fillStyle = '#9fb0c8'; c.font = `600 ${fs * .68}px ${G.font}`; c.fillText(`${Math.round(B.on ? B.bpm : st.bpm)} BPM · FX ${FX[fxI()]}${st.bus ? '' : ' (some pads)'}${store.get('pad_layer', false) ? ' · Layer' : ''}`, scr.x + 10, scr.y + 10 + fs * 2);
    for (let k = 0; k < 8; k++) { const lv = st.lit[k]; c.fillStyle = lv > .05 ? PADC[k] : '#23304a'; c.fillRect(scr.x + 10 + k * (scr.w - 20) / 8, scr.y + scr.h - 12, (scr.w - 20) / 8 - 3, 5); }   /* the pad meters on the screen */
    kn.forEach(q => { const val = [store.get('pad_vol', 7) / 10, (st.bpm - 60) / 120, store.get('pad_amt', 5) / 10, kitI() / (KITS.length - 1)][q.k];
      c.fillStyle = '#20232a'; c.beginPath(); c.arc(q.cx, q.cy, q.r, 0, TAU); c.fill(); c.strokeStyle = '#5d8bff'; c.lineWidth = 3; c.beginPath(); c.arc(q.cx, q.cy, q.r + 4, Math.PI * .75, Math.PI * (.75 + 1.5 * val)); c.stroke();
      const a = Math.PI * (.75 + 1.5 * val); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q.cx + Math.cos(a) * q.r * .3, q.cy + Math.sin(a) * q.r * .3); c.lineTo(q.cx + Math.cos(a) * q.r * .85, q.cy + Math.sin(a) * q.r * .85); c.stroke();
      c.fillStyle = '#c9d3e2'; c.font = `700 ${Math.max(9, q.r * .42)}px ${G.font}`; c.textAlign = 'center'; c.fillText(q.n, q.cx, q.cy + q.r + 7); });
    bt.forEach(q => { const on = (q.n === 'Layer' && store.get('pad_layer', false)) || (q.n === 'Click' && st.click) || (q.n === 'Play' && st.song) || (q.n === 'FX: all' && !st.bus) || (q.n === 'Effect' && fxI() > 0);
      c.fillStyle = on ? '#5d8bff' : '#262a31'; rr(c, q.x, q.y, q.w, q.h, 6); c.fill(); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = on ? '#fff' : '#c9d3e2'; c.font = `700 ${Math.max(9.5, Math.min(13, q.h * .34))}px ${G.font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.n === 'FX: all' ? (st.bus ? 'FX: all' : st.pick ? 'Pick pads' : 'FX: some') : q.n === 'Play' ? (st.song ? 'Stop' : 'Play') : q.n, q.x + q.w / 2, q.y + q.h / 2 + 1); });
    pads.forEach(q => { const lv = st.lit[q.i], col = PADC[q.i]; c.save();
      if (lv > .02) { c.shadowColor = col; c.shadowBlur = 30 * lv; }
      const g2 = c.createLinearGradient(0, q.y, 0, q.y + q.h); g2.addColorStop(0, '#1c1d21'); g2.addColorStop(1, '#0e0f12'); c.fillStyle = g2; rr(c, q.x, q.y, q.w, q.h, 10); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = col; c.globalAlpha = .25 + lv * .75; c.lineWidth = 2 + lv * 3; rr(c, q.x + 2, q.y + 2, q.w - 4, q.h - 4, 9); c.stroke();   /* the light around the pad: as bright as the hit, fading with the sound */
      if (lv > .02) { c.globalAlpha = lv * .35; c.fillStyle = col; rr(c, q.x + 2, q.y + 2, q.w - 4, q.h - 4, 9); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = '#3a3d44'; c.beginPath(); c.arc(q.x + 10, q.y + 10, 3, 0, TAU); c.fill();
      if (!st.bus && st.fxPads[q.i]) { c.fillStyle = '#5d8bff'; c.font = `800 11px ${G.font}`; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText('FX', q.x + q.w - 10, q.y + 8); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.font = `700 ${Math.max(10, Math.min(13, q.w * .09))}px ${G.font}`; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText(NAME[pick(kit[2][q.i]).v] || pick(kit[2][q.i]).v, q.x + 12, q.y + q.h - 10);
      c.restore(); });
    st.ring.forEach(r => { const q = pads[r.i]; if (!q) return; c.strokeStyle = PADC[r.i]; c.globalAlpha = Math.max(0, 1 - r.t * 2.2) * r.v; c.lineWidth = 3; c.beginPath(); c.arc(q.x + q.w / 2, q.y + q.h / 2, 12 + r.t * Math.max(q.w, q.h) * .9, 0, TAU); c.stroke(); c.globalAlpha = 1; }); }

  /* ---------- touch ---------- */
  const inR = (p, q) => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h;
  function padDown(p) { const q = L.pads.find(k => inR(p, k)); if (!q) return false;
    if (st.pick) { st.fxPads[q.i] = !st.fxPads[q.i]; buzz(8); return true; }
    const dx = (p.x - (q.x + q.w / 2)) / (q.w / 2), dy = (p.y - (q.y + q.h / 2)) / (q.h / 2), vel = cl(1 - Math.hypot(dx, dy) * .55, .3, 1);   /* the middle of the pad hits hardest */
    hit(q.i, vel); buzz(Math.round(4 + vel * 10)); return true; }
  function button(n) { const k = kitI();
    if (n === 'Kit ◀' || n === 'Kit ▶') { store.set('pad_kit', (k + (n === 'Kit ▶' ? 1 : KITS.length - 1)) % KITS.length); if (st.song) song(true); hit(0, .8); }
    else if (n === 'Effect') { setFx((fxI() + 1) % FX.length); toast('Effect: ' + FX[fxI()], 1200); }
    else if (n === 'FX: all') { if (st.bus) { st.bus = false; st.pick = true; toast('Tap the pads that get the effect, then tap here again', 2400); } else if (st.pick) st.pick = false; else st.bus = true; }
    else if (n === 'Layer') store.set('pad_layer', !store.get('pad_layer', false));
    else if (n === 'Click') { st.click = !st.click; st.nextClick = 0; st.beatN = 0; }
    else if (n === 'Play') song(!st.song);
    else if (n === 'Clear') { st.fxPads = new Array(8).fill(false); st.bus = true; st.pick = false; store.set('pad_layer', false); setFx(0); if (st.song) song(false); st.click = false; }
    buzz(8); }
  function knobDrag(q, p) { const d = (st.kd.y - p.y) / 120; if (q.k === 0) { store.set('pad_vol', cl(Math.round(st.kd.v0 + d * 10), 0, 10)); if (A) A.master.gain.value = (store.get('pad_vol', 7) / 7) ** 1.4; }
    else if (q.k === 1) st.bpm = cl(Math.round(st.kd.v0 + d * 120), 60, 180);
    else if (q.k === 2) { store.set('pad_amt', cl(Math.round(st.kd.v0 + d * 10), 0, 10)); setFx(fxI()); }
    else { const n = cl(Math.round(st.kd.v0 + d * (KITS.length - 1)), 0, KITS.length - 1); if (n !== kitI()) { store.set('pad_kit', n); hit(0, .7); } } }

  const g = { wide: true, music: 'always', id: 'pad', n: 'Drum Pad', hue: '#5d8bff', ic: 'gpad', line: 'Eight pads, twenty kits, effects and a click, like a real percussion pad.',
    tag: 'A percussion pad: eight pads that feel how hard you hit, twenty kits from studio drums to tabla, six effects, a layer button, a click and a backing song to play along to. Turn the phone sideways for the full-width layout.',
    how: { touch: 'Hit the pads: the middle of a pad is loudest. Pick a kit with the arrows or turn the Kit knob; drag a knob up or down to turn it. Effect picks an effect, FX: all puts it on every pad (tap it to pick pads instead). Play brings in a backing song, Click a metronome.',
      motion: 'Hit the pads with your fingers. Flip the phone up or down for a kick drum.' },
    best: { fmt: b => 'Most hits in one session: ' + b, better: (a, b) => a > b } };
  g.lay = () => lay();
  g.start = () => { st = { lit: new Array(8).fill(0), vel: new Array(8).fill(0), ring: [], hits: 0, bpm: 100, click: false, song: false, bus: true, pick: false, fxPads: new Array(8).fill(false), kd: null, nextClick: 0, beatN: 0 }; lay(); if (!MUS.M.on) MUS.setOn(true); };
  g.stop = () => { if (st && st.song) MUS.quit(); if (A && A.node && A.node.stop) A.node.stop(); A = null; };
  g.step = dt => { if (!st) return; for (let k = 0; k < 8; k++) st.lit[k] = Math.max(0, st.lit[k] - dt * (1.2 + (1 - st.vel[k]) * 1.5)); st.ring.forEach(r => { r.t += dt; }); st.ring = st.ring.filter(r => r.t < .5); clickTick(); };
  g.draw = c => { if (st) draw(c); };
  g.down = p => { if (!st) return; const kq = L.kn.find(q => Math.hypot(p.x - q.cx, p.y - q.cy) < q.r + 14); if (kq) { st.kd = { q: kq, y: p.y, v0: [store.get('pad_vol', 7), st.bpm, store.get('pad_amt', 5), kitI()][kq.k] }; return; }
    const b = L.bt.find(q => inR(p, q)); if (b) { button(b.n); return; } padDown(p); };
  g.move = p => { if (st && st.kd) knobDrag(st.kd.q, p); };
  g.up = () => { if (st) st.kd = null; };
  /* several fingers at once, as on the real pad */
  g.multi = true; g.down2 = p => { if (st) padDown(p); }; g.up2 = () => {};
  g.swingMin = 300; g.swingNow = pk => { if (st) hit(0, cl((pk.m || 300) / 700, .45, 1)); };
  g.score = () => st ? st.hits : 0;
  g.test = { get st() { return st; }, pads: () => L.pads, kits: () => KITS.map(k => [k[0], k[2].map(s => pick(s).v)]), hit };
  return g;
})();
