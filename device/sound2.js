/* ===== Preview sound upgrades: an acoustic drum kit, a real turntable scratch, and a continuous organ. =====
   Drums: each drum is modelled the way the real one makes sound. A membrane rings at a few inharmonic modes that start
   slightly sharp and settle (the head's tension drops after the hit); a snare adds its wires as filtered noise; cymbals and
   hats are a bank of clashing square waves plus noise; and everything sends a little into a small room, which is most of
   what makes a drum sound like it's in a space rather than a synth.
   Turntable: a short "record" (a sung "ahh", the word "fresh", a horn stab) is synthesised once, and each ring is a platter:
   its speed and direction drive the playback rate and direction of the record, so dragging a ring back and forth scratches.
   Organ: each ring holds a sustained drawbar-organ voice whose pitch follows the ring's position through the scale of the
   beat that's playing (or A minor pentatonic with no beat), gliding between notes, swelling with speed. */
const SOUND2 = (() => {
let ROOM = null;
function room() { if (ROOM) return ROOM; ROOM = AC.createConvolver(); const sr = AC.sampleRate, n = Math.floor(sr * 1.1), ir = AC.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr, e = Math.pow(1 - i / n, 2.2) * Math.exp(-t * 3.2) * (t < .012 ? t / .012 : 1); lp += .35 * ((Math.random() * 2 - 1) - lp); d[i] = lp * e * (ch ? 1 : .95); } }
  ROOM.buffer = ir; const g = AC.createGain(); g.gain.value = .9; ROOM.connect(g); g.connect(OUT || AC.destination); return ROOM; }
function out(g, send) { g.connect(dest()); if (send) { const s = AC.createGain(); s.gain.value = send; g.connect(s); s.connect(room()); } }
const T0 = at => AC.currentTime + AT0 + (at || 0);
function md(f, drop, dropT, dur, gain, at, send) {   // one ringing mode of a drum head
  const t = T0(at), o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f * drop, t); o.frequency.exponentialRampToValueAtTime(f, t + Math.max(.002, dropT));
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain * GM), t + .0015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); out(g, send); vreg(o, g, t); o.start(t); o.stop(t + dur + .03); }
function nz(type, f, q, dur, gain, at, send, att) {   // filtered noise: snare wires, stick attack, cymbal wash
  const t = T0(at), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const a = att || .0012; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain * GM), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(fl); fl.connect(g); out(g, send); vreg(s, g, t); s.start(t, Math.random() * 1.2); s.stop(t + dur + .03); }
const MET = [205.3, 304.4, 369.6, 522.7, 540, 800];
function metal(k, dur, gain, at, hp, send) {   // six clashing square waves: the metallic core of a cymbal or hat
  const t = T0(at), g = AC.createGain(), bp = AC.createBiquadFilter(), h = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 9500; bp.Q.value = .6; h.type = 'highpass'; h.frequency.value = hp || 7000;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain * GM), t + .001); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  const os = MET.map(f => { const o = AC.createOscillator(); o.type = 'square'; o.frequency.value = f * k * (1 + (Math.random() - .5) * .004); o.connect(bp); o.start(t); o.stop(t + dur + .03); return o; });
  bp.connect(h); h.connect(g); out(g, send); vreg(os, g, t); }
const D = {
  kick(v = 1) { md(50, 2.7, .045, .55, 1.1 * v, 0, .05); md(92, 1.7, .025, .14, .38 * v); nz('highpass', 3200, .7, .014, .5 * v); nz('lowpass', 520, .7, .07, .4 * v); },
  snare(v = 1) { md(188, 1.32, .016, .19, .5 * v, 0, .2); md(338, 1.22, .012, .12, .26 * v); md(507, 1.1, .01, .07, .12 * v);
    nz('bandpass', 4300, .55, .26, 1.15 * v, 0, .24); nz('highpass', 7200, .7, .11, .45 * v); nz('bandpass', 1500, 1, .028, .65 * v); },
  hatC(v = 1) { metal(1, .06, .42 * v, 0, 7200); nz('highpass', 8600, .7, .055, .85 * v, 0, .06); },
  hatO(v = 1) { metal(1, .52, .36 * v, 0, 6800, .08); nz('highpass', 7800, .7, .48, .7 * v, 0, .1); },
  pedal(v = 1) { metal(1, .045, .25 * v, 0, 7600); nz('bandpass', 9000, 1.2, .04, .45 * v, .006); },
  crash(v = 1) { metal(1.12, 2.3, .34 * v, 0, 4600, .14); nz('highpass', 4400, .5, 2.3, .9 * v, 0, .2); nz('bandpass', 3000, .6, .3, .55 * v); },
  ride(v = 1) { metal(1.45, 1.5, .2 * v, 0, 5200, .1); md(4970, 1, .001, 1.3, .05 * v); md(7240, 1, .001, .8, .03 * v); nz('highpass', 9000, .7, .4, .35 * v); nz('bandpass', 4600, 3, .02, .45 * v); },
  tom(f = 140, v = 1) { md(f, 1.45, .06, .6, .9 * v, 0, .2); md(f * 1.52, 1.3, .04, .26, .26 * v); nz('lowpass', 2000, .7, .045, .35 * v); nz('bandpass', Math.min(8000, f * 6), 2, .015, .3 * v); },
  rim(v = 1) { md(820, 1.02, .002, .04, .36 * v, 0, .15); md(1630, 1, .001, .022, .18 * v); nz('bandpass', 2800, 3, .028, .55 * v, 0, .12); },
  clap(v = 1) { [0, .01, .021, .034].forEach((t, i) => nz('bandpass', 1150, 1.2, i === 3 ? .17 : .012, 1.1 * v, t, i === 3 ? .32 : .1)); },
  conga(f = 330, v = 1) { md(f, 1.12, .012, .4, .72 * v, 0, .12); md(f * 1.6, 1.1, .01, .14, .2 * v); nz('bandpass', 2400, 1.5, .012, .38 * v); },
  slap(f = 380, v = 1) { md(f, 1.1, .008, .08, .4 * v, 0, .1); nz('bandpass', 2200, 1.1, .06, 1.1 * v, 0, .12); },
  bongo(f = 520, v = 1) { md(f, 1.12, .01, .19, .56 * v, 0, .1); md(f * 1.58, 1.1, .008, .07, .16 * v); nz('bandpass', 3500, 2, .01, .32 * v); },
  shaker(v = 1) { nz('bandpass', 6200, .9, .085, 1.15 * v, 0, .05, .018); },
};
/* the cross-pad kits (Classic, Acoustic, Percussion) and the generic groove voices move to the acoustic models;
   the 808 kit keeps its 808 sounds on purpose */
Object.assign(KIT, { kick: () => D.kick(), snare: () => D.snare(), hat: () => D.hatC(), crash: () => D.crash(), akick: () => D.kick(.95), asnare: () => D.snare(.95), ride: () => D.ride(),
  tom: () => D.tom(150), rim: () => D.rim(), conga: () => D.conga(), bongo: () => D.bongo(), shaker: () => D.shaker() });
const V2 = { hk: () => D.kick(), tk: () => D.kick(1.1), ds: () => D.snare(), bigs: () => D.snare(1.1), chh: () => D.hatC(.9), congaO: () => D.conga(330), congaS: () => D.slap(390), tumba: () => D.conga(215),
  bongoH: () => D.bongo(640), bongoL: () => D.bongo(440) };
Object.keys(V2).forEach(k => { if (VOX[k]) { VOX[k] = V2[k]; KIT[k] = V2[k]; } });
const dp = PACKS.find(p => p.id === 'drums');
if (dp) Object.assign(dp, { n: 'Drum kit', play(r, d, a) { const acc = mod(d, 4) === 0 ? 1.25 : 1;
  if (r === 0) D.kick(a * acc); else if (r === 1) D.snare(a * (mod(d, 2) ? .45 : 1) * acc); else if (r === 2) (mod(d, 8) === 6 ? D.hatO : D.hatC)(a * .9 * acc); else D.tom([196, 165, 131, 98][mod(d, 4)], a); } });

/* ---------- the record and the decks ---------- */
let REC = null, REV = null; const SEC = [[0, .75], [.9, 1.7], [1.85, 2.45]];
function makeRecord() {
  const sr = AC.sampleRate, L = Math.floor(sr * 2.6), d = new Float32Array(L);
  const vowel = (s0, len, f0a, f0b, F, att, rel, g) => { const n = Math.floor(len * sr), o = Math.floor(s0 * sr), K = Math.floor(5200 / f0a);
    const amp = []; for (let k = 1; k <= K; k++) { let a = 0; F.forEach(([fc, bw, fg]) => { a += fg / (1 + Math.pow((k * f0a - fc) / bw, 2)); }); amp.push(a / Math.pow(k, .25)); }
    let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, f = (f0a + (f0b - f0a) * (i / n)) * (1 + .018 * Math.sin(TAU_ * 5.2 * t)); ph += TAU_ * f / sr; let s = 0; for (let k = 0; k < K; k++) s += amp[k] * Math.sin((k + 1) * ph);
      const e = Math.min(1, t / att) * Math.min(1, (len - t) / rel); d[o + i] += s * e * g; } };
  const noise = (s0, len, lo, hi, att, rel, g) => { const n = Math.floor(len * sr), o = Math.floor(s0 * sr), a1 = 1 - Math.exp(-TAU_ * hi / sr), a2 = 1 - Math.exp(-TAU_ * lo / sr); let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; y1 += a1 * (x - y1); y2 += a2 * (y1 - y2); const t = i / sr, e = Math.min(1, t / att) * Math.min(1, (len - t) / rel); d[o + i] += (y1 - y2) * e * g; } };
  vowel(0, .75, 178, 158, [[730, 80, 1], [1090, 90, .5], [2440, 120, .28], [3400, 200, .1]], .02, .07, 1);   // "ahh"
  noise(.9, .09, 1500, 7000, .005, .02, 1.4);                                                                // "f"
  vowel(.97, .4, 200, 185, [[480, 70, 1], [1300, 90, .45], [1650, 100, .3]], .03, .05, .8);                   // "re"
  vowel(1.12, .3, 190, 175, [[560, 70, 1], [1850, 100, .45], [2500, 130, .22]], .03, .05, .9);                // "eh"
  noise(1.4, .3, 2200, 6500, .02, .08, 2.2);                                                                 // "sh"
  [220, 277.18, 329.63, 440].forEach((f0, j) => vowel(1.85, .6, f0, f0 * .985, [[1150, 400, 1], [2600, 600, .4]], .012, .3, .55 - j * .06));   // horn stab
  let pk = 0; for (let i = 0; i < L; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < L; i++) d[i] = d[i] / pk * .9;
  REC = AC.createBuffer(1, L, sr); REC.getChannelData(0).set(d); REV = AC.createBuffer(1, L, sr); const r = REV.getChannelData(0); for (let i = 0; i < L; i++) r[i] = d[L - 1 - i];
}
const TAU_ = Math.PI * 2, DK = [];
function deck(i) { if (DK[i]) return DK[i]; buses(); const g = AC.createGain(), lp = AC.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 9000; g.connect(lp); lp.connect(RINGMIX || OUT || AC.destination);
  return (DK[i] = { pos: SEC[i][0], src: null, dir: 0, g, lp }); }
function scratch(i, v, dt) {
  if (!REC) makeRecord(); const k = deck(i), t = AC.currentTime, [s0, s1] = SEC[i], L = REC.duration, rate = v / 7, sp = Math.abs(rate), span = s1 - s0;
  k.pos += rate * dt; if (k.pos > s1) k.pos = s0 + (k.pos - s1) % span; if (k.pos < s0) k.pos = s1 - (s0 - k.pos) % span;
  const dir = sp < .03 ? 0 : Math.sign(rate);
  if (dir && dir !== k.dir) { if (k.src) try { k.src.stop(t + .004); } catch (e) {}
    const s = AC.createBufferSource(); s.buffer = dir > 0 ? REC : REV; s.loop = true; if (dir > 0) { s.loopStart = s0; s.loopEnd = s1; } else { s.loopStart = L - s1; s.loopEnd = L - s0; }
    s.playbackRate.value = Math.max(.02, Math.min(4, sp)); s.connect(k.g); s.start(t, dir > 0 ? k.pos : L - k.pos); k.src = s; k.dir = dir; }
  if (k.src) k.src.playbackRate.setTargetAtTime(Math.max(.02, Math.min(4, sp)), t, .01);
  const vol = dir ? Math.min(1, .3 + sp * .55) : 0; k.g.gain.cancelScheduledValues(t); k.g.gain.setTargetAtTime(vol, t, .006); k.g.gain.setTargetAtTime(0, t + .09, .025);
  k.lp.frequency.setTargetAtTime(900 + Math.min(1, sp) * 9000, t, .02);
}

/* ---------- the organ ---------- */
const OV = [], BASE = [33, 45, 57], STEPS = 15, PENT = { M: [0, 2, 4, 7, 9], m: [0, 3, 5, 7, 10], '7': [0, 2, 4, 7, 10] };
function organ(i) { if (OV[i]) return OV[i]; buses(); const t = AC.currentTime, g = AC.createGain(), trem = AC.createGain(), lp = AC.createBiquadFilter(), lfo = AC.createOscillator(), lg = AC.createGain(), vg = AC.createGain();
  g.gain.value = 0; trem.gain.value = 1; lp.type = 'lowpass'; lp.frequency.value = 4800; lfo.frequency.value = 6.1 + i * .3; lg.gain.value = .14; vg.gain.value = 5; lfo.connect(lg); lg.connect(trem.gain); lfo.connect(vg);
  const os = [[.5, .55], [1, 1], [1.5, .5], [2, .5], [3, .28], [4, .24], [6, .09]].map(([m, l]) => { const o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; og.gain.value = l * .15; vg.connect(o.detune); o.connect(og); og.connect(trem); o.start(t); return [o, m]; });
  trem.connect(lp); lp.connect(g); g.connect(RINGMIX || OUT || AC.destination); lfo.start(t); return (OV[i] = { g, os, note: null }); }
function scaleNow() {   // the scale under the current bar of the beat, so the organ always sits in the groove
  if (!B.on) return { root: 9, pent: PENT.m }; const s = GS(), bar = Math.floor(Math.max(0, now_() - B.start) / barLen()), pr = s.prog && s.prog.length ? s.prog[bar % s.prog.length] : [0, 'm'];
  const q = pr[1] || 'M', pent = /^m/.test(q) && !/^maj/.test(q) ? PENT.m : /7/.test(q) && !/M7|maj/.test(q) ? PENT['7'] : PENT.M; return { root: ((s.key || 57) + pr[0]) % 12, pent }; }
function organFrame(i, r, v) {
  const o = organ(i), t = AC.currentTime, idx = Math.floor(r.pos / 2), span = 2 * STEPS - 2, p = ((idx % span) + span) % span, k = p < STEPS ? p : span - p, sc = scaleNow();
  const midi = BASE[i] + sc.root - (sc.root > 6 ? 12 : 0) + Math.floor(k / 5) * 12 + sc.pent[k % 5], f = 440 * Math.pow(2, (midi - 69) / 12);
  if (midi !== o.note) { o.os.forEach(([os, m]) => os.frequency.setTargetAtTime(f * m, t, o.note == null ? .001 : .022)); if (o.note != null) tone('sine', f * 3, null, .09, .045); o.note = midi; }
  const held = r.mode === 'drag' || r.mode === 'hold', sp = Math.abs(v), vol = held ? .5 + Math.min(.4, sp / 30) : Math.min(.85, sp / 12);
  o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(vol * .9, t, .035); o.g.gain.setTargetAtTime(0, t + (held ? .25 : .14), .18);
}
/* the two continuous packs, and the per-frame hook the ring physics calls in FidgetSpin */
const sp0 = PACKS.find(p => p.id === 'scratch'); if (sp0) Object.assign(sp0, { n: 'Turntable', cont: 'scratch', play() {} });
PACKS.push({ id: 'organ', n: 'Organ (hold and spin)', c: '#e9b872', cont: 'organ', play() {} });
function frame(dt) { if (!AC || !live_() || !S.fsnd) return;
  RG.forEach((r, i) => { const P = PACKS[rp(i)]; const v = r._cp == null ? 0 : (r.pos - r._cp) / Math.max(.001, dt); r._cp = r.pos; if (!P || !P.cont) return;
    try { if (P.cont === 'scratch') scratch(i, v, dt); else organFrame(i, r, v); } catch (e) {} }); }
return { frame, D, makeRecord };
})();
window.__s2 = SOUND2;
