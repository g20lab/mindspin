/* ======================= Instrument voices (FidgetSpin › Instruments, 18 Dec 2026) =======================
   1. New kit voices, each tuned (they take a MIDI note), so the loop pedal and riffs replay them like any other kit voice:
      tk_taiko (deep festival drum), tk_conga / tk_slap / tk_bongo / tk_djembe / tk_udu (hand drums: open tone, slap, clay pot),
      tk_tongue (steel tongue drum / handpan), tk_shaker (seed shaker), xs_mag (warm analogue synth), xs_pad (slow pad),
      xs_sub (sub bass). Built from tuned body modes with soft attacks, not clicks: real drums ring at a pitch.
   2. HV: held notes an instrument shapes while they sound (bowing, breathing, sliding, bending). A sampled held note keeps
      sounding by crossfading fresh copies of the real recording, so a flute or a cello can be held as long as a finger stays;
      pitch glides, swells, vibrato and brightness follow the finger. Everything goes through the music engine's own buses
      (mixer, limiter, silent play) and the concert hall; every held note is also written into the loop pedal (MUS.rec). */
const mhz = m => 440 * Math.pow(2, (m - 69) / 12);
const VX = (() => {
  const T0 = () => AC.currentTime + AT0;
  function env(g, t, a, peak, d, curve = 'exp') { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(Math.max(.0002, peak), t + a); if (curve === 'exp') g.gain.setTargetAtTime(.0001, t + a, d / 4.5); else g.gain.linearRampToValueAtTime(.0001, t + a + d); }
  function osc(type, f0, f1, sweep, t, out) { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + sweep); o.connect(out); return o; }
  function mode(type, f0, f1, sweep, gain, decay, t, out, a = .002) { const g = AC.createGain(), o = osc(type, f0, f1, sweep, t, g); env(g, t, a, gain * GM, decay); g.connect(out); vreg(o, g, t); o.start(t); o.stop(t + a + decay * 1.4 + .05); return g; }
  function noise(type, f0, f1, q, gain, decay, t, out, a = .003) { const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + decay);
    env(g, t, a, gain * GM, decay); s.connect(f); f.connect(g); g.connect(out); vreg(s, g, t); s.start(t, Math.random() * .5); s.stop(t + a + decay * 1.4 + .05); }
  /* one shared output per voice call: a gentle low-pass so nothing is harsh, and a send into the concert hall */
  function voiceOut(t, cut = 6000, hall = .2, dur = 3) { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = .5; const to = dest(); lp.connect(to);
    if (hall && typeof SAMPLES !== 'undefined' && SAMPLES.hall) { const sd = AC.createGain(); sd.gain.value = hall; lp.connect(sd); sd.connect(SAMPLES.hall(to)); }
    return lp; }
  const K = {
    /* a big festival drum: the head's main pitch falls into place as it's struck, a second and third mode, the stick's soft thump */
    tk_taiko(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 2600, .3);
      mode('sine', f * 1.8, f, .055, 1.05, 1.7, t, o, .003); mode('sine', f * 1.52 * 1.3, f * 1.52, .05, .32, .55, t, o, .003); mode('triangle', f * 2.28, f * 2.2, .08, .1, .28, t, o, .004);
      noise('bandpass', 420, 160, .8, .22, .1, t, o, .004); },
    /* hand drums: an open tone rings at its pitch; a slap is the same drum struck at the edge, shorter and brighter */
    tk_conga(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 4200, .18);
      mode('sine', f * 1.07, f, .03, .9, .5, t, o, .002); mode('sine', f * 1.48, f * 1.46, .05, .26, .2, t, o); mode('sine', f * 2.12, null, 0, .09, .11, t, o); noise('bandpass', 1100, 700, 1.1, .1, .05, t, o); },
    tk_slap(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 5200, .16);
      mode('sine', f * 1.1, f, .02, .55, .18, t, o, .002); mode('sine', f * 2.71, null, 0, .16, .08, t, o); noise('bandpass', 2100, 1400, .9, .34, .075, t, o, .002); },
    tk_bongo(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 5000, .14);
      mode('sine', f * 1.06, f, .025, .8, .26, t, o, .002); mode('sine', f * 1.62, null, 0, .2, .1, t, o); noise('bandpass', 1900, 1200, 1.2, .09, .04, t, o); },
    tk_djembe(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 3400, .2);
      mode('sine', f * 1.3, f, .04, 1, .6, t, o, .003); mode('sine', f * 2.05, f * 2, .04, .2, .22, t, o); noise('lowpass', 500, 200, .7, .22, .09, t, o); },
    tk_udu(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 1800, .25);   /* the clay pot's "whoop": the pitch rises as the air moves */
      mode('sine', f * .82, f, .13, .95, .75, t, o, .006); mode('sine', f * 2.02, f * 2.1, .13, .1, .3, t, o, .01); noise('lowpass', 300, 600, .6, .1, .14, t, o, .01); },
    /* a steel tongue drum / handpan: a long, round note with its octave and fifth above, and a slow shimmer */
    tk_tongue(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 5200, .32);
      mode('sine', f, null, 0, .75, 2.8, t, o, .006); mode('sine', f * 1.004, null, 0, .25, 2.2, t, o, .008); mode('sine', f * 2, null, 0, .2, 1.4, t, o, .006); mode('sine', f * 3, null, 0, .07, .7, t, o, .006); },
    tk_shaker() { if (!AC) return; const t = T0(), o = voiceOut(t, 9000, .08); noise('bandpass', 5200, 6400, .7, .16, .1, t, o, .02); noise('highpass', 7000, null, .6, .05, .06, t, o, .015); },
    /* electronic voices, kept warm: detuned saws through a resonant low-pass, a sine underneath */
    xs_mag(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 9000, .2), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(2600, t); lp.frequency.setTargetAtTime(700, t + .02, .25); lp.connect(o);
      mode('sawtooth', f, null, 0, .28, 1.2, t, lp, .01); mode('sawtooth', f * 1.007, null, 0, .28, 1.2, t, lp, .01); mode('sine', f / 2, null, 0, .4, 1.1, t, o, .01); },
    xs_pad(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 9000, .45), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .8; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1500, t + 1.2); lp.connect(o);
      [-.006, -.002, .002, .006].forEach(d => mode('sawtooth', f * (1 + d), null, 0, .13, 2.6, t, lp, .7)); mode('sine', f / 2, null, 0, .22, 2.4, t, o, .6); },
    xs_sub(m) { if (!AC) return; const t = T0(), f = mhz(m), o = voiceOut(t, 900, .06);
      mode('sine', f * 1.5, f, .025, 1.1, .75, t, o, .003); mode('triangle', f, null, 0, .32, .5, t, o, .003); mode('sine', f * 2, null, 0, .12, .25, t, o, .004); },
    /* the Instrument editions' electric guitar and bass guitar (18 Dec 2026): no recordings of either here, so they are built
       from real ones. Electric guitar: the steel-string guitar's recording through an amp (a soft valve-like drive) and a
       speaker cabinet (its low thump, its mid bite, no fizz above 4.5 kHz). Bass guitar: the plucked double bass, tightened
       and rounded like a bass guitar's pick-up, a sine an octave down underneath. A plucked synth stands in until the
       recordings are downloaded. */
    eg_amp(m) { if (!AC) return; const t = T0(), f = mhz(m), b = typeof SAMPLES !== 'undefined' ? SAMPLES.buffer('guitar', m) : null, o = voiceOut(t, 4500, .22);
      const sh = AC.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(x * 3.2) / Math.tanh(3.2); } sh.curve = cv; sh.oversample = '2x';
      const pre = AC.createGain(), hp = AC.createBiquadFilter(), mid = AC.createBiquadFilter(), body = AC.createBiquadFilter(), g = AC.createGain();
      hp.type = 'highpass'; hp.frequency.value = 90; mid.type = 'peaking'; mid.frequency.value = 1700; mid.Q.value = .9; mid.gain.value = 5; body.type = 'peaking'; body.frequency.value = 120; body.Q.value = 1; body.gain.value = 3;
      pre.gain.value = 2.2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.5 * GM, t + .004); g.gain.setTargetAtTime(.0001, t + 1.6, .5);
      pre.connect(hp); hp.connect(sh); sh.connect(mid); mid.connect(body); body.connect(g); g.connect(o);
      if (b) { const src = AC.createBufferSource(); src.buffer = b.buf; src.playbackRate.value = Math.pow(2, (m - b.k) / 12); src.connect(pre); vreg(src, g, t); src.start(t); src.stop(t + 3.2); }
      else { mode('sawtooth', f, null, 0, .35, 1.4, t, pre, .003); mode('square', f * 2.003, null, 0, .12, .6, t, pre, .003); } },
    eg_bass(m) { if (!AC) return; const t = T0(), f = mhz(m), b = typeof SAMPLES !== 'undefined' ? SAMPLES.buffer('upright', m) : null, o = voiceOut(t, 2400, .08);
      const lp = AC.createBiquadFilter(), pk = AC.createBiquadFilter(), g = AC.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1900; lp.Q.value = .9; pk.type = 'peaking'; pk.frequency.value = 800; pk.Q.value = 1.2; pk.gain.value = 4;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1.05 * GM, t + .004); g.gain.setTargetAtTime(.0001, t + 1.2, .35); lp.connect(pk); pk.connect(g); g.connect(o);
      if (b) { const src = AC.createBufferSource(); src.buffer = b.buf; src.playbackRate.value = Math.pow(2, (m - b.k) / 12); src.connect(lp); vreg(src, g, t); src.start(t); src.stop(t + 2.6); }
      else mode('triangle', f, null, 0, .7, 1.2, t, lp, .004);
      mode('sine', f / 2, null, 0, .28, 1, t, o, .006); } };
  Object.assign(KIT, K);
  const NAMES = { tk_taiko: 'Taiko drums', tk_conga: 'Congas', tk_bongo: 'Bongos', tk_djembe: 'Djembe', tk_udu: 'Udu pot', tk_tongue: 'Tongue drum', xs_mag: 'Analogue synth', xs_pad: 'Warm pad', xs_sub: 'Sub bass', eg_amp: 'Electric guitar', eg_bass: 'Bass guitar' };

  /* ---------------- HV: held notes shaped live ---------------- */
  const LIVE = new Set();
  function bus() { return (typeof MUS !== 'undefined' && MUS._bus) ? MUS._bus('notes') : (OUT || AC.destination); }
  function hold(o) { audioInit(); if (!AC || (typeof MUS !== 'undefined' && !MUS.M.on)) return null;
    const out = bus(), g = AC.createGain(), lp = AC.createBiquadFilter(), now = AC.currentTime;
    lp.type = 'lowpass'; lp.Q.value = o.q || .7; lp.frequency.value = o.cut || 5500; g.gain.value = .0001; lp.connect(g); g.connect(out);
    if (o.hall !== 0 && typeof SAMPLES !== 'undefined' && SAMPLES.hall) { const sd = AC.createGain(); sd.gain.value = o.hall == null ? .22 : o.hall; g.connect(sd); sd.connect(SAMPLES.hall(out)); }
    const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = o.vibRate || 5.2; lg.gain.value = 0; lfo.connect(lg); lfo.start(now);
    const h = { o, m: o.m, bend: 0, level: o.gain == null ? .8 : o.gain, g, lp, lfo, lg, layers: [], oscs: [], next: 0, dead: false, t0: now, synth: !!o.synth };
    const rate = (k) => Math.pow(2, (h.m + h.bend - k) / 12);
    function layer(off) {   /* a fresh copy of the recording, faded in over the one that's going */
      const b = SAMPLES.buffer(o.name, h.m); if (!b) return false; const t = AC.currentTime, s = AC.createBufferSource(), lgn = AC.createGain();
      s.buffer = b.buf; s.playbackRate.value = rate(b.k); lg.connect(s.playbackRate); const pk = b.sh.l * b.norm * .55;
      const a = off ? .22 : (o.attack != null ? o.attack : b.sh.a); lgn.gain.setValueAtTime(.0001, t); lgn.gain.linearRampToValueAtTime(pk, t + a); s.connect(lgn); lgn.connect(lp);
      const ring = (b.buf.duration - off) / s.playbackRate.value; s.start(t, Math.min(off, b.buf.duration * .5));
      h.layers.forEach(L => { if (!L.out) { L.out = true; L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(.0001, t + .3); try { L.s.stop(t + .35); } catch (e) {} } });
      h.layers.push({ s, g: lgn, k: b.k, out: false }); if (h.layers.length > 4) h.layers.shift();
      h.next = o.sus ? t + Math.max(.5, Math.min(1.5, ring * .55)) : Infinity; return true; }
    function synth() { const f = mhz(h.m), t = AC.currentTime, add = (type, mul, gn, det = 0) => { const x = AC.createOscillator(), xg = AC.createGain(); x.type = type; x.frequency.value = f * mul; x.detune.value = det; xg.gain.value = gn; x.connect(xg); xg.connect(lp); lg.connect(x.detune); x.start(t); h.oscs.push({ x, mul }); };
      if (o.synth === 'mag') { add('sawtooth', 1, .2, -7); add('sawtooth', 1, .2, 7); add('square', .5, .16); add('sine', .5, .25); }
      else if (o.synth === 'pad') { [-11, -4, 4, 11].forEach(d => add('sawtooth', 1, .09, d)); add('sine', .5, .2); add('triangle', 2, .03, 3); }
      else { add('sine', 1, .7); add('triangle', 1, .2, 4); add('sine', 2, .08); } }
    if (o.synth) synth(); else if (!layer(0)) { try { const d = DEST; DEST = out; GM = h.level; (KIT[o.name] || KIT.piano)(h.m); DEST = d; GM = 1; } catch (e) {} h.fallback = true; }
    lg.gain.value = 0;
    const atk = o.attack != null ? o.attack : (o.synth === 'pad' ? .7 : .02);
    g.gain.setValueAtTime(.0001, now); g.gain.linearRampToValueAtTime(h.level * (o.synth ? .5 : 1), now + Math.max(.005, h.fallback ? .005 : atk));
    if (o.rec !== false && typeof MUS !== 'undefined') MUS.rec(o.recAs || (o.synth ? 'xs_' + o.synth : o.name), h.m, h.level);
    h.set = (p) => { if (h.dead) return; const t = AC.currentTime, tc = p.glide || .03;
      if (p.m != null || p.bend != null) { if (p.m != null) h.m = p.m; if (p.bend != null) h.bend = p.bend;
        h.layers.forEach(L => { if (!L.out) L.s.playbackRate.setTargetAtTime(rate(L.k), t, tc); }); h.oscs.forEach(O => O.x.frequency.setTargetAtTime(mhz(h.m + h.bend) * O.mul, t, tc)); }
      if (p.level != null) { h.level = p.level; g.gain.setTargetAtTime(Math.max(.0001, p.level * (o.synth ? .5 : 1)), t, p.levelT || .06); }
      if (p.bright != null) lp.frequency.setTargetAtTime(p.bright, t, .05);
      if (p.vib != null) { const d = h.synth ? p.vib * 40 : p.vib * .03; lg.gain.setTargetAtTime(d, t, .1); } };
    h.tick = () => { if (h.dead || !o.sus || h.synth) return; if (AC.currentTime >= h.next) { const b = SAMPLES.buffer(o.name, h.m); layer(b ? Math.min(.35, b.buf.duration * .25) : .3); } };
    h.stop = (rel) => { if (h.dead) return; h.dead = true; LIVE.delete(h); const t = AC.currentTime, r = rel != null ? rel : (o.release != null ? o.release : .35);
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), t); g.gain.setTargetAtTime(.0001, t, r / 3);
      const end = t + r * 2 + .1; h.layers.forEach(L => { try { L.s.stop(end); } catch (e) {} }); h.oscs.forEach(O => { try { O.x.stop(end); } catch (e) {} }); try { lfo.stop(end); } catch (e) {}
      setTimeout(() => { try { g.disconnect(); } catch (e) {} }, (r * 2 + .3) * 1000); };
    if (o.auto) setTimeout(() => h.stop(.3), o.auto * 1000);   /* a plucked or struck note lets itself go once it has rung out */
    LIVE.add(h); return h; }
  const tick = () => LIVE.forEach(h => h.tick());
  const stopAll = (rel = .15) => [...LIVE].forEach(h => h.stop(rel));
  return { hold, tick, stopAll, live: () => LIVE.size, NAMES };
})();
window.__vx = VX;   /* for the test scripts */
