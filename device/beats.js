/* MindSpin groove library (preview). Real grooves from around the world, each with its own instruments, bass line and chords.
   A style: n name, f family, bpm, div (steps per beat: 4 = 16ths, 3 = triplets), bpb (beats per bar), sw (swing on off-steps),
   key (MIDI root), prog (one chord per bar: [semitones from key, quality]), tr (tracks).
   A track: v voice, p pattern, g gain, t type ('h' hit, 'n' note, 'c' chord), o octave offset in semitones from the key.
   Hit patterns: '.' rest, 'x' hit, 'X' accent, 'o' ghost. Note patterns: '.' rest, '0'-'9' then 'a'-'p' = 0-25 semitones above the
   bar's chord root. Chord patterns: 'x'/'X' play the bar's chord. A pattern of one or more bars repeats; prog cycles independently. */
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const QUAL = { M: [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], 9: [0, 4, 7, 10, 14],
  sus: [0, 5, 7], 5: [0, 7, 12], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], hij: [0, 1, 4, 7] };
/* A filtered, optionally detuned synth voice: the building block for pads, stabs, reese and leads. */
function syn(f, dur, gain, o) {
  o = o || {};
  const t = AC.currentTime + AT0 + (o.at || 0), out = AC.createGain(), lp = AC.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = o.q || 1; lp.frequency.setValueAtTime(o.cut || 2400, t); if (o.cut2) lp.frequency.exponentialRampToValueAtTime(o.cut2, t + (o.sweep || dur));
  const a = o.att || .006, peak = Math.max(.0002, gain * GM);
  out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(peak, t + a);
  if (o.sus) out.gain.setValueAtTime(peak, t + Math.max(a, dur - (o.rel || .1)));
  out.gain.exponentialRampToValueAtTime(.0001, t + dur);
  lp.connect(out); out.connect(dest());
  const oscs = [];   /* the whole voice (all its detuned oscillators and its LFO) is one entry in the voice budget, so stealing silences all of it */
  (o.det || [0]).forEach(c => { const os = AC.createOscillator(); os.type = o.type || 'sawtooth'; os.frequency.value = f; os.detune.value = c; os.connect(lp); oscs.push(os); });
  if (o.lfo) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.lfo; lg.gain.value = o.lfoAmt || 900; l.connect(lg); lg.connect(lp.frequency); oscs.push(l); }
  vreg(oscs, out, t); oscs.forEach(os => { os.start(t); os.stop(t + dur + .05); });
}
function bowed(f, dur, gain) { const t = AC.currentTime + AT0, out = AC.createGain(), lp = AC.createBiquadFilter(), hp = AC.createBiquadFilter(), peak = Math.max(.0002, gain * GM);
  lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = .7; hp.type = 'highpass'; hp.frequency.value = 180;
  out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(peak, t + .2); out.gain.setValueAtTime(peak, t + Math.max(.2, dur - .45)); out.gain.exponentialRampToValueAtTime(.0001, t + dur);
  hp.connect(lp); lp.connect(out); out.connect(dest());
  const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(7, t + .45); vib.connect(vg);   /* the vibrato, coming in late */
  const oscs = [vib]; [-12, -6, 0, 6, 12].forEach(c => { const os = AC.createOscillator(); os.type = 'sawtooth'; os.frequency.value = f; os.detune.value = c; vg.connect(os.detune); os.connect(hp); oscs.push(os); });
  vreg(oscs, out, t); oscs.forEach(os => { os.start(t); os.stop(t + dur + .05); }); }
const partials = (f, list, a) => list.forEach(([m, g, du]) => tone('sine', f * m, null, du, g * a));
const chordEach = (ms, fn) => (Array.isArray(ms) ? ms : [ms]).forEach((m, i) => fn(mtof(m), i));
const VOX = {
  /* kicks */
  hk() { tone('sine', 150, 48, .32, 1.15); tone('triangle', 1600, 400, .008, .3); },
  tk() { tone('sine', 128, 42, .46, 1.25); hiss('lowpass', 1500, 200, .03, .5); },
  ck() { tone('square', 200, 55, .09, .22); },
  heart() { tone('sine', 70, 45, .22, .7); },
  /* snares, claps, rims */
  snap() { hiss('bandpass', 2600, 1800, .045, 1.4, 0, 2); tone('sine', 1900, null, .012, .12); },
  ds() { hiss('bandpass', 2900, 1600, .14, 1.7, 0, .9); hiss('highpass', 6000, null, .06, .6); tone('triangle', 270, 190, .07, .45); },
  bigs() { hiss('bandpass', 2000, 900, .34, 1.8, 0, .6); hiss('highpass', 4500, 2500, .3, .7); tone('triangle', 210, 150, .12, .5); },
  ns() { hiss('highpass', 2500, null, .08, .8); },
  palmas() { [0, .009, .017].forEach((t, i) => hiss('bandpass', 1900, 1300, i === 2 ? .12 : .025, 1.5, t, 1.6)); },
  /* metal */
  chh() { hiss('highpass', 8000, null, .04, 2.2); hiss('bandpass', 11000, null, .03, 1.2, 0, 1.5); },
  tamb() { hiss('bandpass', 9500, 7000, .13, 1.8, 0, 2); tone('square', 6900, null, .03, .03); hiss('highpass', 9000, null, .05, .8, .03); },
  /* Latin and Brazilian percussion */
  clave() { tone('sine', 2490, null, .07, .5); tone('triangle', 4950, null, .02, .08); },
  campana() { tone('square', 560, null, .16, .09); tone('square', 845, null, .16, .09); hiss('bandpass', 2600, null, .04, .3, 0, 5); },
  timb() { tone('sine', 720, 650, .26, .38); hiss('bandpass', 4200, 2500, .1, .6, 0, 3); },
  cascara() { tone('square', 2300, null, .015, .09); hiss('bandpass', 3600, null, .03, .7, 0, 4); },
  congaO() { tone('sine', 340, 320, .3, .62); tone('sine', 680, null, .04, .1); },
  congaS() { hiss('bandpass', 1900, 1300, .05, 1.1, 0, 2); tone('sine', 420, 380, .05, .3); },
  tumba() { tone('sine', 215, 200, .42, .72); tone('sine', 430, null, .04, .08); },
  heel() { tone('sine', 185, 170, .08, .26); },
  bongoH() { tone('sine', 640, 580, .12, .46); hiss('bandpass', 2400, null, .015, .25, 0, 5); },
  bongoL() { tone('sine', 440, 410, .14, .46); hiss('bandpass', 1800, null, .015, .25, 0, 5); },
  guiro() { for (let i = 0; i < 6; i++) hiss('bandpass', 3200 + i * 180, null, .016, .75, i * .019, 7); },
  guira() { hiss('highpass', 6500, null, .05, 1.3); hiss('bandpass', 8200, null, .04, .7, 0, 3); },
  tambora() { tone('sine', 150, 110, .26, .8); hiss('lowpass', 700, 200, .04, .4); },
  tamboraR() { tone('square', 1300, null, .02, .11); hiss('bandpass', 2600, null, .03, .7, 0, 4); },
  surdo() { tone('sine', 88, 70, .62, 1.05); hiss('lowpass', 500, 120, .06, .4); },
  surdoM() { tone('sine', 88, 76, .12, .55); },
  tamborim() { tone('sine', 920, 860, .05, .3); hiss('bandpass', 4100, null, .03, .6, 0, 4); },
  agogoH() { tone('sine', 1180, null, .26, .24); tone('sine', 2950, null, .09, .06); },
  agogoL() { tone('sine', 880, null, .28, .24); tone('sine', 2200, null, .09, .06); },
  caixa() { hiss('bandpass', 3600, 2400, .07, .75, 0, 1.2); hiss('highpass', 6500, null, .04, .4); },
  cajonB() { tone('sine', 95, 58, .22, .95); hiss('lowpass', 600, 150, .05, .5); },
  cajonS() { hiss('bandpass', 2100, 1200, .13, 1.25, 0, .9); tone('sine', 310, 250, .05, .22); },
  /* Africa, South Asia, the Middle East */
  logd(m) { const f = mtof(m); tone('sine', f * 1.45, f, .5, .95); tone('triangle', f * 2.9, f * 2, .3, .16); },
  dholL() { tone('sine', 78, 54, .36, 1.05); hiss('lowpass', 420, 120, .07, .5); },
  dholH() { tone('sine', 610, 540, .08, .36); hiss('bandpass', 3100, null, .03, .65, 0, 4); },
  doum() { tone('sine', 98, 74, .42, .95); },
  tek() { tone('sine', 720, null, .05, .26); hiss('bandpass', 3600, null, .04, .85, 0, 3); },
  ka() { hiss('bandpass', 2600, null, .03, .45, 0, 3); },
  tge() { tone('sine', 98, 150, .36, .62, 0, 'lin'); },
  tna() { tone('sine', 524, null, .36, .34); tone('sine', 1048, null, .18, .09); hiss('bandpass', 3000, null, .02, .3, 0, 6); },
  ttin() { tone('sine', 690, null, .24, .26); tone('sine', 1380, null, .1, .06); },
  tdha() { VOX.tge(); VOX.tna(); },
  chipn() { hiss('highpass', 2200, null, .07, .75); },
  /* bass */
  sbass(m) { PL(mtof(m), .3, .46 * GM, null, 'sawtooth', 3); },
  sub(m) { const f = mtof(m); syn(f, .42, .7, { type: 'sine', cut: 900, att: .01 }); tone('triangle', f * 2, null, .3, .1); },   /* the octave up lets a phone speaker carry it */
  b808(m) { const f = mtof(m); tone('sine', f * 1.04, f, .85, .95); tone('triangle', f * 2.08, f * 2, .5, .14); },
  upright(m) { const f = mtof(m); tone('sine', f, null, .45, .62); tone('triangle', f * 2, null, .07, .13); hiss('lowpass', 320, null, .02, .25); },
  reese(m) { syn(mtof(m), 1.1, .2, { det: [-14, 0, 14], cut: 520, q: 2, sus: true, rel: .2 }); },
  wob(m) { syn(mtof(m), .36, .26, { det: [-8, 8], cut: 300, q: 9, lfo: 8, lfoAmt: 1100, sus: true }); },
  acid(m) { syn(mtof(m), .2, .2, { type: 'sawtooth', cut: 3200, cut2: 260, q: 14, sweep: .16 }); },
  oct(m) { PL(mtof(m), .19, .4 * GM, null, 'sawtooth', 4); },
  tri(m) { tone('triangle', mtof(m), null, .13, .4); },
  /* chords */
  stab(ms) { chordEach(ms, f => syn(f, .2, .1, { det: [-7, 7], cut: 3000, cut2: 700, q: 2 })); },
  piano(ms) { chordEach(ms, (f, i) => { tone('triangle', f, null, .9, .13, i * .004); tone('sine', f * 2, null, .4, .04, i * .004); }); },
  rhodes(ms) { chordEach(ms, (f, i) => { tone('sine', f, null, 1.4, .13, i * .006); tone('sine', f * 3.01, null, .25, .02, i * .006); }); },
  /* a drawbar organ: pipes at the note, its octave, its twelfth and two octaves up, all coming in at once and holding, with a key click */
  organ(ms) { chordEach(ms, f => { [[1, .05], [2, .035], [3, .02], [4, .012], [.5, .02]].forEach(([h, g]) => syn(f * h, .6, g, { type: 'sine', cut: 6000, att: .008, sus: true, rel: .07 })); }); hiss('bandpass', 2600, null, .012, .05); },
  skank(ms) { chordEach(ms, (f, i) => PL(f * 2, .09, .11 * GM, null, 'sawtooth', 12)); hiss('highpass', 3200, null, .025, .25); },
  pad(ms) { chordEach(ms, f => syn(f, 2.2, .045, { det: [-10, 0, 10], cut: 1600, att: .35, sus: true, rel: .6 })); },
  /* a string section: several slightly out-of-tune bows, swelling in slowly, warm, with a gentle shimmer, and dying away slowly */
  /* strings: an ensemble, five bowed voices slightly out of tune with each other, a soft bow attack, a warm top end and a
     vibrato that comes in after the note starts, as a real section plays it */
  strings(ms) { chordEach(ms, f => bowed(f, 1.6, .03)); },
  /* more instruments */
  harp(ms) { chordEach(ms, (f, i) => { tone('triangle', f, null, 1.5, .12, i * .035); tone('sine', f * 2, null, .7, .045, i * .035); tone('sine', f * 3, null, .3, .015, i * .035); }); },
  flute(ms) { chordEach(ms, f => { syn(f, .9, .05, { type: 'sine', det: [0, 4], cut: 5000, att: .07, sus: true, rel: .18 }); syn(f * 2, .9, .008, { type: 'sine', att: .09, sus: true, rel: .15 }); hiss('bandpass', f * 2, null, .22, .018); }); },
  brass(ms) { chordEach(ms, f => syn(f, .8, .05, { det: [-6, 6], cut: 700, cut2: 3200, sweep: .12, att: .04, sus: true, rel: .14, q: 2 })); },
  choir(ms) { chordEach(ms, f => { syn(f, 1.8, .03, { det: [-9, 0, 9], cut: 1100, att: .3, sus: true, rel: .5, q: 4 }); syn(f, 1.8, .018, { type: 'triangle', det: [-4, 4], cut: 2600, att: .35, sus: true, rel: .5, q: 6 }); }); },
  nylon(ms) { chordEach(ms, (f, i) => { syn(f, .9, .06, { det: [0], cut: 2600, cut2: 500, sweep: .5, att: .003, q: 1.2, at: i * .025 }); tone('sine', f, null, .7, .05, i * .025); }); },
  strum(ms) { chordEach(ms, (f, i) => PL(f, .55, .13 * GM, null, 'sawtooth', 6 + i)); },
  reed(ms) { chordEach(ms, f => syn(f, .45, .05, { type: 'square', cut: 1900, att: .02, sus: true, rel: .1 })); },
  /* leads and melodic voices */
  arp(m) { PL(mtof(m), .17, .15 * GM, null, 'square', 6); },
  lead(m) { syn(mtof(m), .24, .1, { det: [-9, 9], cut: 3600, cut2: 1400 }); },
  steel(m) { partials(mtof(m), [[1, .24, .9], [2, .12, .6], [3, .06, .4], [4.1, .03, .25]], 1); },
  marim(m) { partials(mtof(m), [[1, .32, .5], [4, .08, .06], [10, .03, .02]], 1); },
  bell(m) { partials(mtof(m), [[1, .14, 2], [2, .06, 1.3], [3.01, .04, .9], [4.16, .025, .6]], 1); },
  tumbi(m) { PL(mtof(m), .26, .22 * GM, null, 'triangle', 14); },
  oud(m) { PL(mtof(m), .42, .17 * GM, null, 'sawtooth', 5); },
  chipL(m) { tone('square', mtof(m), null, .1, .08); },
  kal(m) { const f = mtof(m); tone('sine', f, null, 1, .28); tone('sine', f * 5.95, null, .1, .04); },
  drone(ms) { chordEach(ms, f => syn(f, 3.2, .035, { det: [-4, 4], cut: 2600, att: .6, sus: true, rel: .8 })); }
};
const Hh = (v, p, g) => ({ v, p, g: g == null ? 1 : g, t: 'h' }), Nn = (v, p, o, g) => ({ v, p, o, g: g == null ? 1 : g, t: 'n' }), Cc = (v, p, o, g) => ({ v, p, o, g: g == null ? 1 : g, t: 'c' });
const STYLES = [
  /* ===== Latin ===== */
  { id: 'salsa', n: 'Salsa', f: 'Latin', bpm: 96, key: 48, prog: [[0, 'M'], [5, 'M'], [7, '7'], [5, 'M']], tr: [
    Hh('clave', '....x...x.......x.....x.....x...', .9), Hh('campana', 'X...x...X...x...', .55), Hh('heel', 'o.......o.......', 1), Hh('congaS', '....x.......x...', .8),
    Hh('congaO', '............x.x.', .8), Hh('guiro', 'x...x...x...x...', .35), Nn('upright', '......7.....0...', -12, .9), Cc('piano', 'x.x..x.x..x..x.x', 0, .75)] },
  { id: 'chacha', n: 'Cha-cha-chá', f: 'Latin', bpm: 118, key: 50, prog: [[0, 'm'], [7, '7']], tr: [
    Hh('guiro', 'x...x...x...x.x.', .45), Hh('campana', 'x...x...x...x...', .5), Hh('congaS', '....x...........', .8), Hh('congaO', '............x.x.', .8),
    Hh('tumba', '.......x........', .7), Nn('upright', '0.......7.......', -12, .9), Cc('piano', 'x...x.x...x.x...', 0, .7)] },
  { id: 'merengue', n: 'Merengue', f: 'Latin', bpm: 130, key: 53, prog: [[0, 'M'], [7, '7'], [7, '7'], [0, 'M']], tr: [
    Hh('guira', 'X.xxX.xxX.xxX.xx', .55), Hh('tambora', 'x.....x.x.....x.', .9), Hh('tamboraR', '..x.x.....x.x...', .8), Hh('congaO', '......x.......x.', .5),
    Nn('sbass', '0...0...7...7...', -12, .85), Cc('reed', '..x...x...x...x.', 0, .7)] },
  { id: 'bachata', n: 'Bachata', f: 'Latin', bpm: 128, key: 57, prog: [[0, 'm'], [5, 'm'], [7, 'M'], [0, 'm']], tr: [
    Hh('guira', 'x.xxx.xxx.xxx.xx', .4), Hh('bongoH', 'x.x.x.x.x.x.xxx.', .55), Hh('bongoL', '.......x.......x', .6), Hh('tumba', '............x...', .6),
    Nn('upright', '0.....0...0.7...', -12, .9), Nn('arp', '0.4.7.c.7.4.7.c.', 0, .55)] },
  { id: 'cumbia', n: 'Cumbia', f: 'Latin', bpm: 96, key: 55, prog: [[0, 'M'], [7, '7']], tr: [
    Hh('guiro', 'x.xxx.xxx.xxx.xx', .4), Hh('tambora', 'x.......x.......', .8), Hh('congaO', '......x.......x.', .6), Hh('congaS', '....x.......x...', .6),
    Nn('upright', '0.......7...7...', -12, .9), Cc('reed', '..x...x...x...x.', 0, .7)] },
  { id: 'reggaeton', n: 'Reggaeton', f: 'Latin', bpm: 94, key: 52, prog: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']], tr: [
    Hh('k808', 'x...x...x...x...', .9), Hh('snap', '...x..x....x..x.', .9), Hh('chh', 'x.x.x.x.x.x.x.x.', .35), Hh('tamboraR', '..x...x...x...x.', .3),
    Nn('b808', '0.....0.0.......', -12, .7), Cc('stab', '...x..x....x..x.', 0, .7)] },
  { id: 'dembow', n: 'Dembow', f: 'Latin', bpm: 118, key: 53, prog: [[0, 'm'], [10, 'M']], tr: [
    Hh('k808', 'x...x...x...x...', .9), Hh('clap', '...x..x....x.xx.', .7), Hh('chh', 'xxxxxxxxxxxxxxxx', .22), Hh('timb', '..x.......x.....', .45),
    Nn('b808', '0.......0..0....', -12, .7), Nn('lead', '7.5.3.0.....3.5.', 0, .4)] },
  { id: 'bossa', n: 'Bossa nova', f: 'Latin', bpm: 132, key: 50, prog: [[0, 'm7'], [5, '9'], [10, 'M7'], [10, 'M7']], tr: [
    Hh('rim', 'x..x..x...x..x..', .5), Hh('akick', 'x......xx......x', .6), Hh('shaker', 'xxxxxxxxxxxxxxxx', .25),
    Nn('upright', '0......70......7', -12, .85), Cc('rhodes', 'x..x..x...x..x..', 0, .55)] },
  { id: 'samba', n: 'Samba', f: 'Latin', bpm: 100, key: 52, prog: [[0, 'M'], [7, '7']], tr: [
    Hh('surdoM', 'x.......x.......', .8), Hh('surdo', '....X.......X...', .9), Hh('tamborim', 'x..x..x...x..x..', .6), Hh('caixa', 'X.xxX.xxX.xxX.xx', .4),
    Hh('agogoH', 'x.x.....x.x.....', .5), Hh('agogoL', '....x.x.....x.x.', .5), Hh('shaker', 'xxxxxxxxxxxxxxxx', .25), Cc('strum', 'x.xx.x.xx.x.xx.x', 0, .55)] },
  { id: 'tango', n: 'Tango', f: 'Latin', bpm: 116, key: 57, prog: [[0, 'm'], [7, '7']], tr: [
    Hh('akick', 'x..x....x..x....', .6), Nn('upright', '0..07.7.0..07.7.', -12, .9), Cc('reed', 'X...x...X...x...', 0, .75), Cc('piano', '..x.x.....x.x...', 0, .4)] },
  /* ===== Caribbean ===== */
  { id: 'onedrop', n: 'Reggae one drop', f: 'Caribbean', bpm: 76, key: 55, prog: [[0, 'm'], [5, 'm']], sw: .1, tr: [
    Hh('akick', '........x.......', 1), Hh('rim', '........x.......', .7), Hh('chh', 'x.x.x.x.x.x.x.x.', .3),
    Cc('skank', '....x.......x...', 0, .9), Cc('organ', '..xx..xx..xx..xx', 0, .6), Nn('upright', '0.....3.5...7.5.', -12, 1)] },
  { id: 'steppers', n: 'Roots steppers', f: 'Caribbean', bpm: 80, key: 50, prog: [[0, 'm'], [10, 'M']], tr: [
    Hh('akick', 'x...x...x...x...', .9), Hh('rim', '........x.......', .7), Hh('chh', '..x...x...x...x.', .35),
    Cc('skank', '....x.......x...', 0, .9), Cc('organ', '..xx..xx..xx..xx', 0, .5), Nn('sub', '0...0..30...7.5.', -12, 1)] },
  { id: 'ska', n: 'Ska', f: 'Caribbean', bpm: 150, key: 55, prog: [[0, 'M'], [5, 'M'], [7, 'M'], [0, 'M']], tr: [
    Hh('akick', 'x.......x.......', .8), Hh('asnare', '....x.......x...', .7), Hh('chh', 'x.x.x.x.x.x.x.x.', .3),
    Cc('skank', '..x...x...x...x.', 0, 1), Nn('upright', '0...4...7...9...', -12, .9)] },
  { id: 'dancehall', n: 'Dancehall', f: 'Caribbean', bpm: 98, key: 53, prog: [[0, 'm'], [8, 'M'], [10, 'M'], [0, 'm']], tr: [
    Hh('k808', 'x.....x.x.......', .9), Hh('snap', '....x.......x...', .9), Hh('chh', 'x.x.x.x.x.x.x.x.', .3), Hh('rim', 'x..x..x...x..x..', .45),
    Nn('b808', '0..0..0...0..0..', -12, .6), Cc('stab', 'x..x..x.........', 0, .5)] },
  { id: 'soca', n: 'Soca', f: 'Caribbean', bpm: 126, key: 55, prog: [[0, 'M'], [5, 'M'], [7, 'M'], [5, 'M']], tr: [
    Hh('hk', 'x...x...x...x...', .9), Hh('asnare', '..x...x...x...x.', .45), Hh('chh', 'xxxxxxxxxxxxxxxx', .2), Hh('cow', 'x..x..x.x..x..x.', .35),
    Nn('sbass', '0..0..0.0..0..0.', -12, .7), Cc('stab', 'x..x..x.x..x..x.', 0, .55)] },
  { id: 'calypso', n: 'Calypso', f: 'Caribbean', bpm: 110, key: 60, prog: [[0, 'M'], [7, '7'], [7, '7'], [0, 'M']], tr: [
    Hh('akick', 'x.......x.......', .6), Hh('rim', '....x.......x...', .5), Hh('shaker', 'x.xxx.xxx.xxx.xx', .3),
    Nn('upright', '0...7...0...7...', -12, .9), Nn('steel', '0.4.7.4.0.4.7.c.', 0, .8)] },
  /* ===== Africa ===== */
  { id: 'afrobeat', n: 'Afrobeat', f: 'Africa', bpm: 108, key: 50, prog: [[0, 'm7']], tr: [
    Hh('akick', 'x.....x...x.....', .9), Hh('asnare', '....x..o....x.o.', .6), Hh('chh', 'xxxoxxxoxxxoxxxo', .3), Hh('shaker', 'x.xxx.xxx.xxx.xx', .3), Hh('cow', 'x.x.xx.x.x.xx.x.', .25),
    Nn('sbass', '0..3..5.7...5.3.', -12, .9), Cc('skank', '..x..x...x..x...', 0, .7), Nn('lead', '..........7.a.c.', 0, .35)] },
  { id: 'afrobeats', n: 'Afrobeats', f: 'Africa', bpm: 105, key: 56, prog: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], tr: [
    Hh('k808', 'x......x..x.....', .9), Hh('clap', '....x.......x...', .7), Hh('shaker', 'x.xxx.xxx.xxx.xx', .35), Hh('rim', '..x..x....x..x..', .45),
    Nn('b808', '0......0..3.....', -12, .65), Cc('strum', 'x..x..x...x.....', 0, .5), Nn('kal', '7...4...0...4...', 12, .4)] },
  { id: 'amapiano', n: 'Amapiano', f: 'Africa', bpm: 112, key: 50, prog: [[0, 'm7'], [5, 'm7']], tr: [
    Hh('hk', 'x...x...x...x...', .55), Hh('shaker', 'xxxxxxxxxxxxxxxx', .3), Hh('clap', '....x.......x...', .5), Hh('rim', 'x..x..x...x..x..', .35),
    Nn('logd', '0.....0...7.0..3', -12, .9), Cc('rhodes', 'x.......x.......', 0, .55)] },
  { id: 'highlife', n: 'Highlife', f: 'Africa', bpm: 120, key: 55, prog: [[0, 'M'], [5, 'M'], [7, 'M'], [0, 'M']], tr: [
    Hh('akick', 'x.......x.......', .7), Hh('agogoH', 'x.x.xx.x.x.x.xx.', .4), Hh('congaO', 'x..x..x.....x...', .45), Hh('shaker', 'x.xxx.xxx.xxx.xx', .3),
    Nn('upright', '0...7...0...7...', -12, .9), Nn('arp', '0.4.7.4.0.4.7.4.', 12, .5)] },
  /* ===== Electronic ===== */
  { id: 'house', n: 'House', f: 'Electronic', bpm: 124, key: 53, prog: [[0, 'm7'], [5, 'm7'], [3, 'M7'], [10, 'M']], tr: [
    Hh('hk', 'x...x...x...x...', 1), Hh('clap', '....x.......x...', .7), Hh('open', '..x...x...x...x.', .45), Hh('chh', 'xxxxxxxxxxxxxxxx', .18),
    Nn('sbass', '..0...0...0...0.', -12, .85), Cc('piano', '..x..x....x..x..', 0, .6)] },
  { id: 'deephouse', n: 'Deep house', f: 'Electronic', bpm: 120, key: 50, prog: [[0, 'm9'], [5, 'm9']], tr: [
    Hh('hk', 'x...x...x...x...', .85), Hh('rim', '...x..x....x....', .4), Hh('shaker', 'xxxxxxxxxxxxxxxx', .25), Hh('open', '..x...x...x...x.', .3),
    Nn('sub', '0..0..0...0..0..', -12, .9), Cc('rhodes', 'x...........x...', 0, .5), Cc('pad', 'x...............', 0, .6)] },
  { id: 'techno', n: 'Techno', f: 'Electronic', bpm: 130, key: 45, prog: [[0, 'm']], tr: [
    Hh('tk', 'x...x...x...x...', 1), Hh('open', '..x...x...x...x.', .45), Hh('chh', 'xxxxxxxxxxxxxxxx', .2), Hh('clap', '....x.......x...', .35),
    Nn('acid', '0.0c0.30.0c0.70.', 0, .7), Nn('sub', '.00..00..00..00.', -12, .4)] },
  { id: 'trance', n: 'Trance', f: 'Electronic', bpm: 138, key: 57, prog: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']], tr: [
    Hh('tk', 'x...x...x...x...', .95), Hh('open', '..x...x...x...x.', .45), Hh('clap', '....x.......x...', .35),
    Nn('sbass', '..0...0...0...0.', -12, .8), Nn('arp', '07c707c707c707c7', 0, .4), Cc('pad', 'x...............', 0, .5)] },
  { id: 'dnb', n: 'Drum & bass', f: 'Electronic', bpm: 174, key: 50, prog: [[0, 'm'], [0, 'm'], [8, 'M'], [10, 'M']], tr: [
    Hh('akick', 'x.........x.....', 1), Hh('ds', '....x.......x...', .95), Hh('chh', 'x.x.x.x.x.x.x.x.', .3), Hh('ds', '.......o.o....o.', .3),
    Nn('reese', '0.......0...5...', -12, 1), Cc('pad', 'x...............', 0, .4)] },
  { id: 'dubstep', n: 'Dubstep', f: 'Electronic', bpm: 140, key: 50, prog: [[0, 'm'], [0, 'm'], [3, 'M'], [10, 'M']], tr: [
    Hh('tk', 'x.........x.....', 1), Hh('bigs', '........x.......', 1), Hh('chh', 'x.x.x.x.x.x.x.x.', .25),
    Nn('wob', '0.0.0...0.0.03..', -12, 1), Cc('pad', 'x...............', 0, .35)] },
  { id: 'garage', n: 'UK garage', f: 'Electronic', bpm: 132, key: 53, sw: .28, prog: [[0, 'm7'], [5, '9']], tr: [
    Hh('hk', 'x......x..x.....', .9), Hh('snap', '....x.......x...', .8), Hh('chh', 'x.xxx.xxx.xxx.xx', .3), Hh('shaker', '.x.x.x.x.x.x.x.x', .2),
    Nn('sbass', '0..0...0..3.0...', -12, .8), Cc('organ', '...x..x...x..x..', 0, .7)] },
  { id: 'synthwave', n: 'Synthwave', f: 'Electronic', bpm: 100, key: 52, prog: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']], tr: [
    Hh('akick', 'x.......x.......', 1), Hh('bigs', '....x.......x...', .8), Hh('chh', 'x.x.x.x.x.x.x.x.', .3),
    Nn('oct', '0c0c0c0c0c0c0c0c', -12, .55), Nn('arp', '07c707c707c707c7', 12, .3), Cc('pad', 'x...............', 0, .5)] },
  { id: 'electro', n: 'Electro', f: 'Electronic', bpm: 120, key: 45, prog: [[0, 'm']], tr: [
    Hh('k808', 'x......x..x.....', 1), Hh('clap', '....x.......x...', .7), Hh('chh', 'xxxxxxxxxxxxxxxx', .25), Hh('cow', 'x..x..x...x.....', .3),
    Nn('b808', '0......0..0..3..', -12, .55), Nn('chipL', '..c..a..7..5....', 12, .5)] },
  { id: 'chiptune', n: 'Chiptune', f: 'Electronic', bpm: 150, key: 60, prog: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], tr: [
    Hh('ck', 'x.......x.x.....', 1), Hh('chipn', '....x.......x...', 1), Hh('chipn', 'x.x.x.x.x.x.x.x.', .25),
    Nn('tri', '0.0.7.7.0.0.7.c.', -12, 1), Nn('chipL', '047c047c047c047c', 12, .8)] },
  { id: 'ambient', n: 'Ambient pulse', f: 'Electronic', bpm: 84, key: 52, prog: [[0, 'M7'], [5, 'M7']], tr: [
    Hh('heart', 'x..x............', 1), Hh('shaker', '..x...x...x...x.', .15),
    Cc('pad', 'x...............', 0, .8), Nn('bell', '0...7...c...7...', 12, .5)] },
  /* ===== Hip-hop and R&B ===== */
  { id: 'boombap', n: 'Boom-bap', f: 'Hip-hop', bpm: 90, sw: .14, key: 50, prog: [[0, 'm7'], [5, 'm7']], tr: [
    Hh('akick', 'x.......x.x.....', 1), Hh('asnare', '....x.......x...', .95), Hh('chh', 'x.x.x.x.x.x.x.x.', .4),
    Nn('upright', '0.......0.3.....', -12, .9), Cc('rhodes', 'x.......x.......', 0, .5)] },
  { id: 'trap', n: 'Trap', f: 'Hip-hop', bpm: 140, key: 49, prog: [[0, 'm'], [8, 'M']], tr: [
    Hh('k808', 'x......x..x.....', .8), Hh('clap', '........x.......', .9), Hh('chh', 'x.x.x.xxx.x.x.xx', .4), Hh('open', '..............x.', .2),
    Nn('b808', '0......0..0.....', -12, .8), Nn('bell', '0...3...7...3...', 12, .3)] },
  { id: 'drill', n: 'Drill', f: 'Hip-hop', bpm: 142, key: 51, prog: [[0, 'm'], [8, 'M'], [7, 'M'], [0, 'm']], tr: [
    Hh('k808', 'x.....x...x..x..', .8), Hh('snap', '........x.....x.', .9), Hh('chh', 'x..x..x.x..x..x.', .45),
    Nn('b808', '0.....3...0.....', -12, .8), Cc('strings', 'x.......x.......', 0, .45)] },
  { id: 'lofi', n: 'Lo-fi', f: 'Hip-hop', bpm: 80, sw: .18, key: 50, prog: [[2, 'm7'], [7, '9'], [0, 'M7'], [9, 'm7']], tr: [
    Hh('akick', 'x......x..x.....', .8), Hh('asnare', '....x.......x...', .6), Hh('chh', 'x.x.x.x.x.x.x.x.', .25), Hh('shaker', '.x.x.x.x.x.x.x.x', .12),
    Nn('sub', '0.........0.....', -12, .8), Cc('rhodes', 'x.......x.......', 0, .6)] },
  { id: 'newjack', n: 'New jack swing', f: 'Hip-hop', bpm: 104, sw: .25, key: 53, prog: [[0, 'm7'], [5, '9']], tr: [
    Hh('k808', 'x..x...xx..x....', .9), Hh('bigs', '....x.......x...', .8), Hh('chh', 'xxxxxxxxxxxxxxxx', .25),
    Nn('sbass', '0..0...0..3.0...', -12, .8), Cc('stab', '..x..x....x..x..', 0, .6)] },
  /* ===== Funk, soul, rock, jazz ===== */
  { id: 'funk', n: 'Funk', f: 'Funk & soul', bpm: 100, sw: .06, key: 52, prog: [[0, '9']], tr: [
    Hh('akick', 'x..x...x..x.....', 1), Hh('asnare', '....x..o.o..X..o', .85), Hh('chh', 'xxxxxxxxxxxxxxxx', .3),
    Nn('sbass', '0..0..c..3.0.5..', -12, .95), Cc('skank', '.x.x..x..x.x..x.', 0, .7)] },
  { id: 'disco', n: 'Disco', f: 'Funk & soul', bpm: 120, key: 57, prog: [[0, 'm7'], [5, '7']], tr: [
    Hh('hk', 'x...x...x...x...', .9), Hh('asnare', '....x.......x...', .7), Hh('open', '..x...x...x...x.', .4), Hh('chh', 'xxxxxxxxxxxxxxxx', .2),
    Nn('oct', '0.c.0.c.0.c.0.c.', -12, .7), Cc('strings', 'x.......x.......', 0, .45), Cc('skank', 'x.x.x.x.x.x.x.x.', 0, .25)] },
  { id: 'motown', n: 'Motown', f: 'Funk & soul', bpm: 104, key: 55, prog: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], tr: [
    Hh('akick', 'x...x...x...x...', .7), Hh('asnare', 'x...x...x...x...', .55), Hh('tamb', '....x.......x...', .7), Hh('chh', 'x.x.x.x.x.x.x.x.', .25),
    Nn('upright', '0...0..30...7...', -12, .9), Cc('piano', 'x...x...x...x...', 0, .5)] },
  { id: 'rock', n: 'Rock', f: 'Funk & soul', bpm: 120, key: 52, prog: [[0, '5'], [10, '5'], [5, '5'], [0, '5']], tr: [
    Hh('akick', 'x.......x.x.....', 1), Hh('bigs', '....x.......x...', .85), Hh('chh', 'x.x.x.x.x.x.x.x.', .4), Hh('crash', 'x...............', .25),
    Nn('sbass', '0.0.0.0.0.0.0.0.', -12, .65), Cc('stab', 'x.....x.x.......', -12, .7)] },
  { id: 'shuffle', n: 'Blues shuffle', f: 'Funk & soul', bpm: 92, div: 3, key: 52, prog: [[0, '7'], [5, '7'], [0, '7'], [0, '7'], [5, '7'], [5, '7'], [0, '7'], [0, '7'], [7, '7'], [5, '7'], [0, '7'], [7, '7']], tr: [
    Hh('akick', 'x.....x.....', .9), Hh('asnare', '...x.....x..', .7), Hh('chh', 'x.xx.xx.xx.x', .35),
    Nn('upright', '0.47.9a.97.4', -12, .9), Cc('piano', '..x..x..x..x', 0, .35)] },
  { id: 'swing', n: 'Jazz swing', f: 'Funk & soul', bpm: 150, div: 3, key: 53, prog: [[2, 'm7'], [7, '7'], [0, 'M7'], [0, 'M7']], tr: [
    Hh('ride', 'x..x.xx..x.x', .45), Hh('chh', '...x.....x..', .4), Hh('akick', 'o..o..o..o..', .5),
    Nn('upright', '0..4..7..5..', -12, 1), Cc('piano', 'x....x......', 0, .5)] },
  { id: 'waltz', n: 'Waltz', f: 'Funk & soul', bpm: 150, bpb: 3, key: 55, prog: [[0, 'M'], [7, '7'], [7, '7'], [0, 'M']], tr: [
    Hh('akick', 'x...........', .5), Nn('upright', '0...........', -12, 1), Cc('piano', '....x...x...', 0, .55), Cc('strings', 'x...........', 0, .3)] },
  /* ===== World ===== */
  { id: 'bhangra', n: 'Bhangra', f: 'World', bpm: 100, sw: .3, key: 50, prog: [[0, 'M'], [0, 'M'], [10, 'M'], [0, 'M']], tr: [
    Hh('dholL', 'X..x..x.X..x..x.', .9), Hh('dholH', '..x..x.x..x..x.x', .7), Hh('tamb', 'x.x.x.x.x.x.x.x.', .25),
    Nn('tumbi', '0.7.c.7.0.7.a.7.', 12, .8), Nn('sub', '0.......0.......', -12, .6)] },
  { id: 'maqsum', n: 'Maqsum', f: 'World', bpm: 100, key: 50, prog: [[0, 'hij']], tr: [
    Hh('doum', 'x.......x.......', 1), Hh('tek', '..x...x.....x...', .8), Hh('ka', '.x.x.x.xx.x.xx.x', .35), Hh('tamb', 'x...x...x...x...', .2),
    Nn('oud', '0.1.4.5.7.5.4.1.', 0, .8), Cc('drone', 'x...............', -12, .5)] },
  { id: 'tabla', n: 'Tabla groove', f: 'World', bpm: 90, key: 49, prog: [[0, 'sus']], tr: [
    Hh('tdha', 'x...x...x...o...', .8), Hh('tna', '..x...x.....x.x.', .55), Hh('ttin', '........x.x.....', .5), Hh('tge', '.......x.......x', .5),
    Cc('drone', 'x...............', -12, .6)] },
  { id: 'rumba', n: 'Rumba flamenca', f: 'World', bpm: 110, key: 57, prog: [[0, 'm'], [10, 'M'], [8, 'M'], [7, 'M']], tr: [
    Hh('palmas', 'x..x..x...x..x..', .55), Hh('cajonB', 'x.....x...x.....', .9), Hh('cajonS', '....x.......x...', .8),
    Cc('strum', 'x.xx.xx.x.xx.xx.', 0, .55), Nn('upright', '0.....7...0.....', -12, .8)] }
];
/* Levels measured per style in the browser (peak and RMS over two bars) so every groove sits at the same loudness (RMS -21 dB); the master compressor catches the odd peak. */
const LV = {"salsa":1.023,"chacha":0.923,"merengue":0.708,"bachata":0.851,"cumbia":0.759,"reggaeton":0.355,"dembow":0.32,"bossa":0.617,"samba":0.646,"tango":0.501,"onedrop":0.804,"steppers":0.556,"ska":0.562,"dancehall":0.363,"soca":0.569,"calypso":0.653,"afrobeat":0.7,"afrobeats":0.389,"amapiano":0.484,"highlife":0.653,"house":0.407,"deephouse":0.422,"techno":0.343,"trance":0.363,"dnb":0.331,"dubstep":0.359,"garage":0.684,"synthwave":0.708,"electro":0.331,"chiptune":1.035,"ambient":1.318,"boombap":0.668,"trap":0.331,"drill":0.32,"lofi":0.804,"newjack":0.335,"funk":0.562,"disco":0.412,"motown":0.569,"rock":0.407,"shuffle":0.653,"swing":0.501,"waltz":0.966,"bhangra":0.55,"maqsum":0.776,"tabla":1.109,"rumba":0.776};
STYLES.forEach(s => { s.lv = LV[s.id] || .5; });
const STYLE_FAMS = [...new Set(STYLES.map(s => s.f))];
