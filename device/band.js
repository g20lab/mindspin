/* ===== Motion Band (preview): the Sound shelf's first instrument. FidgetSpin is the random, spin-and-see toy; this is the opposite:
   a steady tempo, hits that snap to the beat, and a loop of a fixed length you build up layer by layer.
   Played by moving the phone (flick for drums, shake for the shaker, tilt to pick a note and flick to play it) or by touch.
   Every sound is synthesised by the engine's own helpers, so nothing is downloaded. ===== */
const BAND = (() => {
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const INST = {
  drums: { n: 'Drums', hue: '#ff6b5b', pads: [['kick', 'Kick'], ['snare', 'Snare'], ['hat', 'Hi-hat'], ['clap', 'Clap']],
    how: 'Flick the phone down for a kick. Twist your wrist for a snare. Tap the pads for hi-hat and clap.' },
  shaker: { n: 'Shaker', hue: '#ffc14d', pads: [['shaker', 'Shaker'], ['tamb', 'Tambourine'], ['cow', 'Cowbell'], ['rim', 'Woodblock']],
    how: 'Shake the phone like a shaker, in time with the beat. Tap the pads for the others.' },
  melody: { n: 'Melody', hue: '#5bd0ff', how: 'Tilt the phone forward and back to pick a note, then flick to play it. Or tap a note.' }
};
const TABS = ['drums', 'shaker', 'melody'];
/* eight notes of the major pentatonic, low to high: any order sounds good, so tilting can't hit a wrong note */
const NOTES = [['C', 261.63], ['D', 293.66], ['E', 329.63], ['G', 392.0], ['A', 440.0], ['C', 523.25], ['D', 587.33], ['E', 659.25]];
const LANES = [['kick', '#ff6b5b'], ['snare', '#ff9a6b'], ['hat', '#ffd36b'], ['clap', '#ffb3d1'], ['shaker', '#ffc14d'], ['tamb', '#e8d27a'], ['cow', '#c9a46a'], ['rim', '#b8916a'], ['note', '#5bd0ff']];
const laneOf = k => LANES.findIndex(l => l[0] === k);

const V = {   // the voices; v = how hard (0..1)
  kick: v => KIT.kick(), snare: v => KIT.snare(), hat: v => KIT.hat(), clap: v => KIT.clap(), cow: v => KIT.cow(), rim: v => KIT.rim(),
  shaker: v => { hiss('bandpass', 6500, 8800, .07 + .05 * v, .9 + 1.1 * v, 0, 2); hiss('highpass', 9000, null, .04, .4 + .6 * v, .015); },
  tamb: v => { hiss('highpass', 7500, null, .16, 1.6, 0, 1); [6800, 8200, 9600].forEach((f, i) => tone('sine', f, null, .12, .05, i * .008)); tone('triangle', 900, 600, .03, .15); },
  note: (v, i) => { const f = NOTES[i][1]; tone('sine', f, f * .998, .9, .42 + .25 * v); tone('triangle', f * 4, f * 3.98, .07, .12); tone('sine', f * 2, null, .35, .08); hiss('bandpass', f * 6, null, .015, .25, 0, 6); }
};
const M = { bpm: store.get('mb_bpm', 92), bars: store.get('mb_bars', 2), met: store.get('mb_met', true), snap: store.get('mb_snap', 16), inst: 'drums', mode: 'touch',
  ev: [], layer: 0, rec: false, play: false, start: 0, n: 0, tNext: 0, timer: 0, recFrom: 0, el: null, cv: null, c: null, raf: 0, note: 3, flash: [], on: false };
const stepDur = () => 60 / M.bpm / 4, steps = () => M.bars * 16;
function snd(f) { try { audioInit(); if (AC) { if (AC.state === 'suspended') AC.resume(); f(); } } catch (e) {} }
function at(t, f) { const d = Math.max(0, t - AC.currentTime); AT0 = d; try { f(); } catch (e) {} finally { AT0 = 0; } }
let hl = 0; function haptic() { const t = performance.now(); if (HAP && t - hl > 40) { hl = t; try { HAP.click(); } catch (e) {} } }

/* ---------- the clock: a look-ahead scheduler, so the beat is exact however busy the phone is ---------- */
function click(t, accent, loud) { at(t, () => { tone('sine', accent ? 1760 : 1320, null, .03, (loud ? .5 : .22) * (accent ? 1.3 : 1)); hiss('highpass', 6000, null, .012, loud ? .6 : .25); }); }
function tick() {
  if (!AC) return; const sd = stepDur(), S = steps();
  while (M.tNext < AC.currentTime + .14) {
    const n = M.n, k = ((n % S) + S) % S, t = M.tNext;
    if (n >= 0) {
      if (M.met && k % 4 === 0) click(t, k % 16 === 0);
      for (const e of M.ev) { if (Math.floor(e.p) !== k || e.born === n) continue; const tt = t + (e.p - k) * sd; at(tt, () => V[e.k](e.v, e.i)); M.flash.push([tt, e]); }
    } else if (k % 4 === 0) click(t, k % 16 === 0, true);   // count-in bar
    M.n++; M.tNext = M.start + M.n * sd;
  }
}
function startClock(countIn) { snd(() => {}); if (!AC) return; const sd = stepDur(); M.n = countIn ? -16 : 0; M.start = AC.currentTime + .12 + (countIn ? 16 * sd : 0); M.tNext = M.start + M.n * sd; M.play = true; clearInterval(M.timer); M.timer = setInterval(tick, 25); tick(); ui(); }
function stopClock() { M.play = false; M.rec = false; clearInterval(M.timer); M.timer = 0; ui(); }
const nowStep = () => (AC.currentTime - M.start) / stepDur();   // absolute steps since the loop's first downbeat (negative during the count-in)

/* ---------- playing: every hit sounds at once; while recording it is also written into the loop, snapped to the grid ---------- */
function hit(k, v, i) {
  v = v == null ? .8 : v; snd(() => V[k](v, i)); haptic(); flashPad(k, i);
  if (!(M.rec && M.play && AC)) return; const x = nowStep(); if (x < -.5) return;
  const g = 16 / M.snap, n = M.snap ? Math.round(x / g) * g : x, S = steps(), p = ((n % S) + S) % S;
  if (M.snap && M.ev.some(e => e.k === k && e.i === i && Math.abs(e.p - p) < .01)) return;   // already on that step
  M.ev.push({ k, v, i, p: M.snap ? Math.round(p) % S : p, layer: M.layer, born: M.snap ? Math.round(n) : Math.floor(n) });
}
function record() {
  if (M.rec) { M.rec = false; if (!M.ev.some(e => e.layer === M.layer)) M.layer--; toast(M.ev.length ? 'Layer kept. It plays on; Record again to add another.' : 'Nothing recorded.', 2000); return ui(); }
  M.layer++; M.rec = true; if (!M.play) startClock(true); else toast('Recording. Play along; it keeps looping.', 1600); ui();
}
function undo() { if (!M.layer) return toast('Nothing to undo.', 1400); const L = M.layer; M.ev = M.ev.filter(e => e.layer !== L); M.layer--; if (M.rec) M.rec = false; toast('Last layer removed.', 1400); ui(); }
function clear() { M.ev = []; M.layer = 0; M.rec = false; toast('Loop cleared.', 1400); ui(); }

/* ---------- motion ---------- */
const MO = { seen: false, on: false, b: 60, b0: 60, hist: [], armed: true, lastHit: 0, sh: 0, lastSh: 0, shSign: 0, grav: null };
function onOri(e) { if (e.beta == null) return; MO.seen = true; MO.b = e.beta; const t = performance.now(); MO.hist.push([t, e.beta]); while (MO.hist.length > 40) MO.hist.shift();
  if (M.on && M.inst === 'melody' && M.mode === 'motion') { const i = noteAt(e.beta); if (i !== M.note) { M.note = i; ladder(); } } }
const noteAt = b => cl(Math.round(3.5 + (MO.b0 - b) / 6), 0, 7);   /* tip the top of the phone away from you to go up, about 6 degrees a note */
const betaBefore = ms => { const t = performance.now() - ms, h = MO.hist; for (let j = h.length - 1; j >= 0; j--) if (h[j][0] <= t) return h[j][1]; return MO.b; };
function onMot(e) {
  MO.seen = true; if (!M.on || M.mode !== 'motion') return; const t = performance.now();
  if (M.inst === 'shaker') {   /* a shake is the hand changing direction hard: one shaker hit per change */
    let a = e.acceleration; if (!a || a.x == null) { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; MO.grav = MO.grav ? MO.grav.map((v, j) => v * .9 + [g.x, g.y, g.z][j] * .1) : [g.x, g.y, g.z]; a = { x: g.x - MO.grav[0], y: g.y - MO.grav[1], z: g.z - MO.grav[2] }; }
    const ax = [a.x || 0, a.y || 0, a.z || 0], j = ax.map(Math.abs).indexOf(Math.max(...ax.map(Math.abs))), v = ax[j], s = Math.sign(v);
    if (Math.abs(v) > 7 && s !== MO.shSign && t - MO.lastSh > 75) { MO.shSign = s; MO.lastSh = t; hit('shaker', cl(Math.abs(v) / 22, .3, 1)); }
    return;
  }
  const r = e.rotationRate; if (!r || r.alpha == null) return; const a = r.alpha || 0, b = r.beta || 0, g = r.gamma || 0, m = Math.hypot(a, b, g);
  if (!MO.armed) { if (m < 90 && t - MO.lastHit > 90) MO.armed = true; return; }
  if (m < 200) return; MO.armed = false; MO.lastHit = t; const v = cl((m - 150) / 500, .35, 1);   /* hit on the way into the flick, not at its end: no delay */
  if (M.inst === 'drums') hit(Math.abs(b) >= Math.max(Math.abs(a), Math.abs(g)) ? 'kick' : 'snare', v);
  else { const i = noteAt(betaBefore(140)); M.note = i; ladder(); hit('note', v, i); }
}
function motionAsk(cb) {
  const ps = []; try { if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') ps.push(DeviceMotionEvent.requestPermission());
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') ps.push(DeviceOrientationEvent.requestPermission()); } catch (e) {}
  Promise.all(ps.map(p => p.catch(() => 'denied'))).then(r => { if (r.includes('denied')) return cb(false); if (!MO.on) { MO.on = true; addEventListener('deviceorientation', onOri); addEventListener('devicemotion', onMot); } if (MO.seen) return cb(true); setTimeout(() => cb(MO.seen), 700); });
}
const canMotion = () => typeof DeviceMotionEvent !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
const level = () => { MO.b0 = MO.b; M.note = 3; ladder(); };

/* ---------- screen ---------- */
function dom() {
  if (M.el) return; const d = document.createElement('div'); d.id = 'mb';
  d.innerHTML = `<div class="mbbar"><button class="mbx" aria-label="Close">✕</button><div class="mbt">Motion Band</div><button class="mblib" aria-label="My Library: save or load a take">♥</button><div class="mbm" role="group" aria-label="How to play"><button data-in="motion">Motion</button><button data-in="touch">Touch</button><button data-in="level" aria-label="Re-level the phone">⟲</button></div></div>
    <div class="mbtempo"><button data-k="slow" aria-label="Slower">−</button><div class="mbbpm"><b></b><span>BPM</span></div><button data-k="fast" aria-label="Faster">+</button>
      <button data-k="met" class="mbtog">Click</button><button data-k="bars" class="mbtog"></button><button data-k="snap" class="mbtog"></button></div>
    <div class="mbloop"><canvas></canvas></div>
    <div class="mbtabs">${TABS.map(k => `<button data-tab="${k}" style="--h:${INST[k].hue}">${INST[k].n}</button>`).join('')}</div>
    <div class="mbstage"></div>
    <div class="mbctl"><button data-k="undo">Undo</button><button data-k="rec" class="mbrec"><i></i><span>Record</span></button><button data-k="play" class="mbplay"></button><button data-k="clear">Clear</button></div>`;
  document.body.appendChild(d); M.el = d; M.cv = d.querySelector('canvas'); M.c = M.cv.getContext('2d');
  d.querySelector('.mbx').onclick = close; d.querySelector('.mblib').onclick = () => { if (typeof MSLIB !== 'undefined') MSLIB.open('band'); };
  d.querySelector('.mbm').onclick = e => { const b = e.target.closest('[data-in]'); if (!b) return; const k = b.dataset.in;
    if (k === 'level') { if (M.mode !== 'motion') return toast('Re-level is for motion. Switch to Motion first.', 1800); level(); return toast('Level set. Hold the phone like this for the middle notes.', 1800); }
    if (k === 'touch') { M.mode = 'touch'; ui(); return; }
    motionAsk(ok => { M.mode = ok ? 'motion' : 'touch'; if (ok) level(); else toast('Motion is blocked, so this is touch for now. Reload and choose Allow when it asks about motion.', 4200); ui(); }); };
  d.querySelector('.mbtempo').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === 'slow' || k === 'fast') { tempo(M.bpm + (k === 'fast' ? 4 : -4)); }
    else if (k === 'met') { M.met = !M.met; store.set('mb_met', M.met); }
    else if (k === 'bars') { const nb = { 1: 2, 2: 4, 4: 1 }[M.bars]; if (M.ev.length && nb < M.bars) M.ev = M.ev.filter(e => e.p < nb * 16); M.bars = nb; store.set('mb_bars', nb); if (M.play) { const x = nowStep(); M.n = Math.ceil(x); M.start = AC.currentTime - x * stepDur(); M.tNext = M.start + M.n * stepDur(); } }
    else if (k === 'snap') { M.snap = { 16: 8, 8: 0, 0: 16 }[M.snap]; store.set('mb_snap', M.snap); toast(M.snap ? 'Hits snap to the nearest ' + (M.snap === 16 ? 'sixteenth' : 'eighth') + ' note.' : 'Snap off: hits are kept exactly as played.', 1800); }
    ui(); };
  d.querySelector('.mbtabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) setInst(b.dataset.tab); };
  d.querySelector('.mbctl').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === 'rec') record(); else if (k === 'play') { M.play ? stopClock() : startClock(false); } else if (k === 'undo') undo(); else if (k === 'clear') clear(); };
  /* pads and note rungs answer on touch-down, not on release: that's what makes them playable in time */
  d.querySelector('.mbstage').addEventListener('pointerdown', e => { const p = e.target.closest('[data-pad]'); if (!p) return; e.preventDefault(); const [k, i] = p.dataset.pad.split(':'); if (k === 'note') { M.note = +i; ladder(); } hit(k, .85, i == null ? undefined : +i); });
}
function tempo(b) { b = cl(Math.round(b), 60, 160); if (b === M.bpm) return; if (M.play && AC) { const x = nowStep(); M.bpm = b; M.start = AC.currentTime - x * stepDur(); M.tNext = M.start + M.n * stepDur(); } else M.bpm = b; store.set('mb_bpm', b); ui(); }
function setInst(k) { M.inst = k; if (k === 'melody' && M.mode === 'motion') level(); stage(); ui(); }
function stage() {
  const I = INST[M.inst], st = M.el.querySelector('.mbstage'); st.style.setProperty('--h', I.hue);
  if (M.inst === 'melody') st.innerHTML = `<div class="mbhow">${esc(I.how)}</div><div class="mblad">${NOTES.map((n, i) => `<button data-pad="note:${i}" style="--w:${58 + i * 6}%"><b>${n[0]}</b></button>`).reverse().join('')}</div>`;
  else st.innerHTML = `<div class="mbhow">${esc(I.how)}</div><div class="mbpads">${I.pads.map(([k, n]) => `<button data-pad="${k}"><b>${esc(n)}</b></button>`).join('')}</div>`;
  ladder();
}
function ladder() { if (!M.el || M.inst !== 'melody') return; M.el.querySelectorAll('.mblad [data-pad]').forEach(b => b.classList.toggle('sel', +b.dataset.pad.split(':')[1] === M.note)); }
function flashPad(k, i) { if (!M.el) return; const b = M.el.querySelector(`[data-pad="${k}${i == null ? '' : ':' + i}"]`); if (b) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } }
function ui() {
  if (!M.el) return; const q = s => M.el.querySelector(s);
  M.el.querySelectorAll('.mbm [data-in]').forEach(b => b.classList.toggle('on', b.dataset.in === M.mode)); q('.mbm [data-in="level"]').style.opacity = M.mode === 'motion' ? 1 : .35;
  q('.mbbpm b').textContent = M.bpm; q('[data-k="met"]').classList.toggle('on', M.met); q('[data-k="bars"]').textContent = M.bars + (M.bars === 1 ? ' bar' : ' bars');
  q('[data-k="snap"]').textContent = M.snap ? 'Snap 1/' + M.snap : 'Snap off'; q('[data-k="snap"]').classList.toggle('on', !!M.snap);
  M.el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === M.inst));
  q('.mbrec').classList.toggle('on', M.rec); q('.mbrec span').textContent = M.rec ? 'Recording' : 'Record';
  q('.mbplay').textContent = M.play ? 'Stop' : 'Play'; q('.mbplay').classList.toggle('on', M.play);
  M.el.classList.toggle('motion', M.mode === 'motion');
}
/* the loop: one lane per sound, a column per sixteenth note, beats and bars marked, a playhead sweeping across */
function draw() {
  M.raf = requestAnimationFrame(draw); const cv = M.cv, dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const c = M.c; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const used = LANES.map((l, j) => j).filter(j => j === 0 || j === 1 || M.ev.some(e => laneOf(e.k) === j) || (j === 8 && M.inst === 'melody') || (j === 4 && M.inst === 'shaker'));
  const S = steps(), x0 = 8, cw = (W - 16) / S, top = 6, lh = Math.min(30, (H - 12) / used.length);
  for (let k = 0; k <= S; k++) { c.fillStyle = k % 16 === 0 ? 'rgba(255,255,255,.35)' : k % 4 === 0 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)'; c.fillRect(x0 + k * cw - .5, top, 1, used.length * lh); }
  used.forEach((j, r) => { c.fillStyle = r % 2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,.05)'; c.fillRect(x0, top + r * lh, S * cw, lh); });
  const now = AC ? AC.currentTime : 0;
  for (const e of M.ev) { const r = used.indexOf(laneOf(e.k)); if (r < 0) continue; const y = top + r * lh + lh / 2, x = x0 + (e.p + .5) * cw;
    const lit = M.flash.some(f => f[1] === e && now >= f[0] && now - f[0] < .15); c.fillStyle = LANES[laneOf(e.k)][1]; c.globalAlpha = lit ? 1 : .75;
    const rad = Math.min(cw * .42, lh * .36) * (lit ? 1.35 : 1); c.beginPath(); c.arc(x, y + (e.k === 'note' ? (3.5 - e.i) * lh * .07 : 0), rad, 0, 7); c.fill(); }
  c.globalAlpha = 1; M.flash = M.flash.filter(f => now - f[0] < .3);
  if (M.play && AC) { const x = nowStep(), ph = x < 0 ? -1 : (x % S); if (ph >= 0) { c.fillStyle = M.rec ? '#ff4d5e' : '#fff'; c.fillRect(x0 + ph * cw - 1, top - 3, 2, used.length * lh + 6); }
    else { c.fillStyle = 'rgba(255,77,94,.9)'; c.font = '600 13px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Get ready… ' + Math.ceil(-x / 4), W / 2, top + used.length * lh / 2 + 4); } }
  if (!M.ev.length && !M.play) { c.fillStyle = 'rgba(255,255,255,.5)'; c.font = '500 12px Inter,system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Press Record: one bar of clicks, then play along.', W / 2, top + used.length * lh / 2 + 4); }
}
function open(inst) {
  dom(); M.on = true; M.el.classList.add('on'); setInst(inst && INST[inst] ? inst : M.inst); ui(); if (!M.raf) draw();
  if (canMotion()) motionAsk(ok => { M.mode = ok ? 'motion' : 'touch'; if (ok) level(); ui(); }); else { M.mode = 'touch'; ui(); }
}
function close() { M.on = false; stopClock(); if (M.el) M.el.classList.remove('on'); cancelAnimationFrame(M.raf); M.raf = 0; try { fillRings(0, RG.map(r => Math.round(r.pos))); } catch (e) {} }

/* ---------- the Sound shelf on the home wheel ---------- */
Object.assign(P, { gband: '<path d="M4 9.5c0-1.7 3.6-3 8-3s8 1.3 8 3v5c0 1.7-3.6 3-8 3s-8-1.3-8-3z"/><path d="M4 9.5c0 1.7 3.6 3 8 3s8-1.3 8-3"/><path d="M9 3.5l2.5 5M17.5 3l-3.5 5.5"/>',
  gshake: '<path d="M8.5 13.5l7-7a3.5 3.5 0 0 1 5 5l-7 7a3.5 3.5 0 0 1-5-5z"/><path d="M9 14l-5 5.5M3 6l2 1M5 3l1 2M18 18.5l1.5 1.5"/>',
  gkeys: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v9M12 5v9M16 5v9M6.5 14v5M10 14v5M14 14v5M17.5 14v5"/>' });
const BANDN = { id: 'snd-band', kind: 'band', n: 'Motion Band', ic: 'i:gband', hue: '#ff6b5b', line: 'Drums, shaker and melody, played by moving the phone. Steady tempo, hits snap to the beat, loop and layer.' };
BANDN.c = [['drums', 'Drums', 'gband'], ['shaker', 'Shaker', 'gshake'], ['melody', 'Melody', 'gkeys']].map(([k, n, ic]) => ({ id: 'snd-band-' + k, kind: 'bandi', inst: k, n: 'Play ' + n, ic: 'i:' + ic, hue: INST[k].hue, parent: BANDN.id, line: INST[k].how }));
const SH = { id: 'sh-sound', kind: 'shelf', n: 'Sound', ic: 'i:music', hue: '#ff6b5b', line: 'Instruments you play by moving the phone. Made for keeping time, not for chance.', parent: 'home', c: [BANDN] };
BANDN.parent = SH.id; [SH, BANDN, ...BANDN.c].forEach(n => { NODES[n.id] = n; });
if (DIRMODE) { const i = ROOT.c.findIndex(x => x.id === 'sh-play'); ROOT.c.splice(i < 0 ? ROOT.c.length : i + 1, 0, SH); }
const has = t => t && (t.kind === 'band' || t.kind === 'bandi');
function act(t) { open(t.inst || null); return true; }
function card(t) { const I = INST[t.inst] || INST.drums, hue = t.hue || I.hue;
  return `<div class="stub" style="--h:${hue}"><div class="glyph">${svgI((t.ic || 'i:gband').slice(2))}</div></div><div class="card"><div class="k">Sound · ${t.kind === 'band' ? 'instrument' : 'Motion Band'}</div><h2>${esc(t.n)}</h2><div class="s">${esc(t.line || '')}</div>${hintL('Press Select to play.')}<div class="src">Tempo, a click, snap to the beat, and a loop you build layer by layer</div></div>`; }
return { open, close, has, act, card, M, hit, record, V, NOTES, ui };
})();
window.__band = BAND;   /* for the test scripts */

/* ===== The entertainment wheel. MindSpin is now games, spinners and instruments you play by moving the phone. The home ring holds
   FidgetSpin, Sound and the games in sections; the old content wheels (animals, art, science…) are kept in the code and come back
   with one switch in Settings, but are off the wheel by default. Shuffle opens a random game. ===== */
const ENT = (() => {
  const classic = () => !!store.get('classic', false);
  const CATS = [['arcade', 'Arcade', 'gbrick', '#7c8cff', 'Arcade classics, steered by tilting the phone.', ['brick', 'pong', 'rocket', 'blaster', 'meteor', 'river', 'pinball', 'bubble', 'maze']],
    ['carnival', 'Carnival', 'gballoon', '#ff7ac8', 'The fairground booths: aim, throw, win.', ['gallery', 'balloons', 'cans', 'ringtoss', 'skee', 'toss']],
    ['sports', 'Sports', 'ghoop', '#ff8a3d', 'Shoot, swing, bowl and putt.', ['hoops', 'derby', 'pens', 'bowl', 'golf', 'hockey', 'archery', 'darts']],
    ['ride', 'Ride', 'gcar', '#ff4d4d', 'Race and ride. The phone is your wheel or your handlebars.', ['race', 'tour']],   /* Skating and Surfing are off the wheel for now (Dec 2026); their code stays, to come back if wanted */
    ['outdoors', 'Outdoors', 'gfish', '#4fb3a9', 'Fishing, the rodeo and horseshoes.', ['fish', 'rodeo', 'shoes']]];
  const OLD = ROOT.c.slice(), play = NODES['sh-play'], fid = NODES.fidget; let SPC = null;   /* SPC: the spinners category (device/spinnav.js), which takes FidgetSpin's place on the home ring */
  const cats = CATS.map(([id, n, ic, hue, line, ids]) => { const sh = { id: 'sh-g-' + id, kind: 'shelf', n, ic: 'i:' + ic, hue, line, parent: 'home', c: [] }; NODES[sh.id] = sh;
    ids.forEach(gid => { const gn = NODES['gm-' + gid]; if (gn) { gn.parent = sh.id; sh.c.push(gn); } }); return sh; });
  const placed = new Set(cats.flatMap(s => s.c.map(x => x.id)));
  { const gg = NODES['gm-grid'], snd = NODES['sh-sound']; if (gg && snd) { placed.add(gg.id); gg.parent = snd.id; if (!snd.c.includes(gg)) snd.c.push(gg); } }
  { const gp = NODES['gm-pad'], snd = NODES['sh-sound']; if (gp && snd) { placed.add(gp.id); gp.parent = snd.id; if (!snd.c.includes(gp)) snd.c.push(gp); } }
  { const gf = NODES['gm-field'], snd = NODES['sh-sound']; if (gf && snd) { placed.add(gf.id); gf.parent = snd.id; if (!snd.c.includes(gf)) snd.c.push(gf); } }   /* Loop Field beside them */   /* the Drum Pad sits beside it */   /* Neon Grid, the music game, lives on the Sound shelf */
  ((play && play.c) || []).filter(x => x.kind === 'game' && !placed.has(x.id)).forEach(gn => { gn.parent = cats[0].id; cats[0].c.push(gn); });   /* any new game lands in Arcade until it's given a section */
  function apply() { if (!DIRMODE) return; const on = !classic();
    if (fid) fid.parent = on ? 'home' : (play ? play.id : 'home'); cats.forEach(sh => sh.c.forEach(gn => { gn.parent = sh.id; }));
    ROOT.c.length = 0; [SPC || fid, NODES['sh-sound'], ...cats].filter(Boolean).forEach(x => ROOT.c.push(x));
    if (!on) OLD.filter(x => x && x.id !== 'sh-play' && x.id !== 'sh-sound').forEach(x => ROOT.c.push(x)); }
  apply();
  function shuffle() { const L = GAMES.list.filter(g => NODES['gm-' + g.id]), cur = ((NODES[S.frame] || {}).game) || null; let g = L[(Math.random() * L.length) | 0];
    for (let i = 0; i < 8 && g.id === cur; i++) g = L[(Math.random() * L.length) | 0]; jumpTo('gm-' + g.id, true); toast('Shuffle: ' + g.n, 1500); }
  function setClassic(v) { store.set('classic', !!v); apply(); try { goHome(); } catch (e) { fillRings(0); } }
  return { setSpin: n => { SPC = n; apply(); }, on: () => DIRMODE && !classic(), apply, shuffle, classic, setClassic, cats };
})();
