/* SpinDeck audio: everything is synthesised in the browser (Web Audio), so there are no sample files and no licences to clear.
   Signal flow:  deck A voices → A input → filter → (dry + echo) → crossfader A ┐
                 deck B voices → B input → filter → (dry + echo) → crossfader B ├→ master → limiter → speakers
                 drum pads + metronome → drum bus ───────────────────────────────┘ */
'use strict';
let AC = null, NOISE = null, MASTER = null, VOICES = 0, AT0 = 0;
const BUS = {};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mod = (a, n) => ((a % n) + n) % n;

function audioInit() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    if (!AC) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      AC = new A();
      const n = Math.floor(AC.sampleRate * 1.6); NOISE = AC.createBuffer(1, n, AC.sampleRate);
      const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0);   // unlocks iOS audio
      const lim = AC.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .25; lim.connect(AC.destination);
      MASTER = AC.createGain(); MASTER.gain.value = .9; MASTER.connect(lim);
      ['A', 'B'].forEach(k => {
        const inp = AC.createGain(), flt = AC.createBiquadFilter(), dry = AC.createGain(), dl = AC.createDelay(2), fb = AC.createGain(), wet = AC.createGain(), xf = AC.createGain();
        flt.type = 'lowpass'; flt.frequency.value = 20000; flt.Q.value = 1.1;
        inp.connect(flt); flt.connect(dry); dry.connect(xf); flt.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(xf); xf.connect(MASTER);
        fb.gain.value = .36; wet.gain.value = 0;
        BUS[k] = { inp, flt, wet, dl, xf };
      });
      BUS.D = AC.createGain(); BUS.D.gain.value = .9; BUS.D.connect(MASTER);
      if (window.applyMix) applyMix();
    }
    if (AC.state !== 'running') AC.resume().catch(() => {});
  } catch (e) {}
}
const live = () => AC && AC.state === 'running';

function tone(type, f0, f1, dur, gain, at, out, glide) {   // one synthesised note with an optional pitch sweep
  const t = AC.currentTime + AT0 + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency[glide === 'lin' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); VOICES++; o.onended = () => VOICES--; o.start(t); o.stop(t + dur + .03);
}
function hiss(type, f0, f1, dur, gain, at, q, out) {     // filtered noise with an optional sweep
  const t = AC.currentTime + AT0 + (at || 0), src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; src.loopStart = 0; f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(out); VOICES++; src.onended = () => VOICES--; src.start(t, Math.random() * .8); src.stop(t + dur + .03);
}
function pluck(f, dur, gain, out, type, open) {          // a bright attack that darkens quickly, like a plucked string
  const t = AC.currentTime + AT0, o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  o.type = type || 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(Math.min(16000, f * (open || 8)), t); lp.frequency.exponentialRampToValueAtTime(Math.max(60, f * 1.1), t + dur * .6);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(lp); lp.connect(g); g.connect(out); VOICES++; o.onended = () => VOICES--; o.start(t); o.stop(t + dur + .03);
}

/* Sound packs. Each pack is one family; the four rings are its voices from low (outer) to high (inner).
   play(ring 0–3, detent number, loudness, output, direction ±1) */
const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const MINP = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const OCT = [.5, 1, 2, 4];
const pick = (arr, d) => arr[mod(d, arr.length)];
const SCALES = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 6, 7, 9, 11], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10], [0, 1, 3, 5, 7, 8, 10]];
const ROOTS = [0, -3, 5, 2, 7, 4];
let pianoStep = 0;
const PACKS = [
  { id: 'bubbles', n: 'Bubbles', c: '#4ea1ff', play(r, d, a, o) { const f = pick(PENTA, d) * OCT[r]; tone('sine', f * .7, f, .05, .34 * a, 0, o); tone('sine', f, null, .14, .16 * a, .02, o); } },
  { id: 'synth', n: 'Electronic', c: '#b46cff', play(r, d, a, o) { const f = pick(MINP, d) * [.5, 1, 2, 3][r]; tone(r === 1 ? 'sawtooth' : 'square', f, r === 3 ? f * 1.5 : null, r === 0 ? .14 : .06, .1 * a, 0, o); } },
  { id: 'drums', n: 'Clicks & drums', c: '#ff9a3c', play(r, d, a, o) { const acc = mod(d, 4) === 0 ? 1.35 : 1;
      if (r === 0) { tone('sine', 150, 45, .16, .9 * a * acc, 0, o); hiss('lowpass', 2500, 400, .02, .5 * a, 0, 1, o); }
      else if (r === 1) { hiss('bandpass', 1900, 900, .1, 1.3 * a * acc, 0, .8, o); tone('triangle', 210, 160, .06, .2 * a, 0, o); }
      else if (r === 2) hiss('highpass', 7000, null, .035, .7 * a * acc, 0, 1, o);
      else { tone('square', 800, null, .025, .07 * a, 0, o); hiss('bandpass', 3200, null, .03, .6 * a, 0, 4, o); } } },
  { id: 'chimes', n: 'Wind chimes', c: '#6fe3d0', gap: .07, play(r, d, a, o) { const f = pick([523.25, 587.33, 659.25, 783.99, 880], d * 3 + r) * [.5, 1, 2, 3][r], j = Math.random() * .03;
      [[1, .2, 3], [2.76, .08, 1.7], [5.4, .04, 1], [8.93, .02, .6]].forEach(([m, g, du]) => tone('sine', f * m, null, du, g * a, j, o)); } },
  { id: 'piano', n: 'Piano', c: '#f4f4f4', gap: .06, play(r, d, a, o) { pianoStep++; const k = Math.floor(pianoStep / 64) % SCALES.length, st = SCALES[k];
      const f = 261.63 * Math.pow(2, (ROOTS[k] + st[mod(d, st.length)]) / 12) * [.25, .5, 1, 2][r];
      [[1, .28, 1.8], [2, .11, 1.1], [3, .05, .7], [4, .025, .45]].forEach(([m, g, du]) => tone(m === 1 ? 'triangle' : 'sine', f * m, null, du * (r === 0 ? 1.4 : 1), g * a, 0, o)); } },
  { id: 'kalimba', n: 'Kalimba', c: '#ffd166', gap: .05, play(r, d, a, o) { const f = pick([392, 440, 493.88, 587.33, 659.25, 783.99, 880], d) * OCT[r];
      tone('sine', f, null, 1.1, .3 * a, 0, o); tone('sine', f * 5.95, null, .12, .05 * a, 0, o); tone('triangle', f * 2, null, .25, .04 * a, 0, o); } },
  { id: 'marimba', n: 'Marimba', c: '#e07a5f', gap: .04, play(r, d, a, o) { const f = pick([261.63, 293.66, 329.63, 392, 440], d) * OCT[r];
      tone('sine', f, null, .5, .32 * a, 0, o); tone('sine', f * 4, null, .06, .08 * a, 0, o); tone('sine', f * 10, null, .02, .03 * a, 0, o); } },
  { id: 'steel', n: 'Steel drum', c: '#f2c14e', gap: .05, play(r, d, a, o) { const f = pick([293.66, 329.63, 369.99, 440, 493.88, 587.33], d) * [.5, 1, 1.5, 2][r];
      [[1, .24, .9], [2, .12, .6], [3, .06, .4], [4.1, .03, .25]].forEach(([m, g, du]) => tone('sine', f * m, null, du, g * a, 0, o)); } },
  { id: 'glass', n: 'Glass', c: '#a8e6ff', gap: .05, play(r, d, a, o) { const f = pick(PENTA, d) * [1, 2, 3, 4][r];
      tone('sine', f, null, 1.4, .12 * a, 0, o); tone('sine', f * 2.41, null, .7, .04 * a, 0, o); tone('sine', f * 5.19, null, .25, .02 * a, 0, o); } },
  { id: '808', n: '808', c: '#ff4d6d', gap: .04, play(r, d, a, o) {
      if (r === 0) { const f = pick([43.65, 49, 55, 65.41], d); tone('sine', f * 2.2, f, .6, .95 * a, 0, o); }
      else if (r === 1) [0, .012, .024].forEach(t => hiss('bandpass', 1300, 900, .06, 1.2 * a, t, 1.2, o));
      else if (r === 2) hiss('highpass', 8000, null, mod(d, 4) === 2 ? .18 : .04, .8 * a, 0, 1, o);
      else { tone('square', 540, null, .05, .06 * a, 0, o); tone('square', 800, null, .05, .06 * a, 0, o); } } },
  { id: 'chip', n: 'Arcade', c: '#7cff6b', gap: .035, play(r, d, a, o) { const f = pick([261.63, 329.63, 392, 523.25, 659.25, 783.99], d) * OCT[r]; tone('square', f, f * (mod(d, 2) ? 1.5 : 2), .08, .07 * a, 0, o, 'lin'); } },
  { id: 'pluck', n: 'Plucked strings', c: '#d4a373', gap: .04, play(r, d, a, o) { pluck(pick([196, 220, 246.94, 293.66, 329.63, 392], d) * OCT[r], .9, .26 * a, o); } },
  { id: 'bass', n: 'Bass synth', c: '#9d4edd', gap: .05, play(r, d, a, o) { pluck(pick([55, 65.41, 73.42, 82.41, 98], d) * [1, 2, 4, 8][r], r ? .35 : .6, .34 * a, o, 'sawtooth', 3); } },
  { id: 'drops', n: 'Water drops', c: '#48cae4', gap: .03, play(r, d, a, o) { const f = pick(PENTA, d) * [.5, 1, 2, 3][r]; tone('sine', f * .6, f * 1.9, .07, .3 * a, 0, o); } },
  { id: 'tabla', n: 'Tabla', c: '#c77d4a', gap: .04, play(r, d, a, o) {
      if (r === 0) tone('sine', 110, 70, .45, .7 * a, 0, o);
      else { const f = [0, 330, 420, 520][r] * (1 + mod(d, 3) * .06); tone('sine', f * 1.08, f, .22, .35 * a, 0, o); hiss('bandpass', f * 3, null, .02, .4 * a, 0, 6, o); } } },
  { id: 'scratch', n: 'Turntable', c: '#ff70a6', gap: .02, play(r, d, a, o, dir) { const f = [500, 900, 1500, 2400][r]; hiss('bandpass', dir < 0 ? f * 1.8 : f * .6, dir < 0 ? f * .6 : f * 1.8, .06, 1.6 * a, 0, 5, o); } },
  { id: 'bells', n: 'Bells', c: '#ffe5a0', gap: .07, play(r, d, a, o) { const f = pick([523.25, 587.33, 659.25, 783.99, 880], d) * [.5, 1, 1, 2][r];
      [[1, .16, 2.4], [2, .07, 1.6], [3.01, .045, 1.1], [4.16, .03, .8], [5.43, .02, .5]].forEach(([m, g, du]) => tone('sine', f * m, null, du, g * a, 0, o)); } },
  { id: 'lofi', n: 'Lo-fi keys', c: '#cdb4db', gap: .06, play(r, d, a, o) { const CH = [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [5, 9, 12, 16]], f = 220 * Math.pow(2, pick(CH, d)[r] / 12);
      tone('triangle', f, null, .9, .12 * a, 0, o); tone('triangle', f * 1.004, null, .9, .06 * a, .008, o); } }];

/* Drum pads (and the hub in the middle of each wheel) */
const KIT = {
  kick(o) { tone('sine', 160, 42, .32, 1.1, 0, o); hiss('lowpass', 1800, 300, .03, .5, 0, 1, o); },
  snare(o) { hiss('bandpass', 2200, 1200, .18, 1.6, 0, .7, o); tone('triangle', 230, 170, .09, .35, 0, o); },
  hat(o) { hiss('highpass', 6500, null, .06, 3, 0, 1, o); hiss('bandpass', 10000, null, .04, 2, 0, 1.5, o); },
  open(o) { hiss('highpass', 6000, null, .45, 2.2, 0, 1, o); hiss('bandpass', 9000, null, .3, 1.4, 0, 1.5, o); },
  clap(o) { [0, .011, .023, .036].forEach((t, i) => hiss('bandpass', 1200, 800, i === 3 ? .16 : .03, 1.5, t, 1.4, o)); },
  tom(o) { tone('sine', 190, 95, .35, .8, 0, o); },
  rim(o) { tone('square', 1700, null, .02, .12, 0, o); hiss('bandpass', 3000, null, .025, .9, 0, 6, o); },
  crash(o) { hiss('highpass', 4200, 2600, 1.8, 2.6, 0, 1, o); hiss('bandpass', 7500, 5000, 1.1, 2, 0, .6, o); }
};
const PADS = [['kick', 'Kick', '#ff6b6b'], ['snare', 'Snare', '#ff9fb0'], ['clap', 'Clap', '#ffb36b'], ['hat', 'Hat', '#ffe08a'],
  ['open', 'Open hat', '#fff0b3'], ['tom', 'Tom', '#c49bff'], ['rim', 'Rim', '#9ad1ff'], ['crash', 'Crash', '#fff3c4']];
const PADC = Object.fromEntries(PADS.map(p => [p[0], p[2]]));
function metroClick(at, down) { AT0 = Math.max(0, at - AC.currentTime); tone('sine', down ? 1760 : 1320, null, .045, down ? .22 : .12, 0, BUS.D); AT0 = 0; }
