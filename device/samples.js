/* ======================= Real instruments: recorded samples in place of the synthesised voices =======================
   The piano, Rhodes, strings, harp, flute, brass, choir, nylon guitar, upright bass, marimba, vibraphone, organ, kalimba and
   steel drums now play, and new ones join them (cello, violin, steel-string guitar, alto sax, trumpet, clarinet, koto):
   recordings of real instruments: three notes an octave (C, E, G#), each shifted a couple of semitones to fill the notes in
   between. Each instrument loads the first time it plays (about 300 KB); until its notes have arrived it plays the old
   synthesised voice, so nothing is ever silent.
   Samples: the Fluid R3 General MIDI SoundFont by Frank Wen, rendered by Benjamin Gleitzman (midi-js-soundfonts), used under
   the Creative Commons Attribution 3.0 licence. See samples/CREDITS.txt. */
const SAMPLES = (() => {
  const LIST = /*MANIFEST*/{};
  /* how each instrument breathes: attack, how long it rings, release; and how loud it sits next to the others */
  const SHAPE = { piano: { a: .004, d: 2.6, r: .35, l: 1 }, rhodes: { a: .006, d: 2.2, r: .3, l: .9 }, strings: { a: .14, d: 1.9, r: .45, l: .8 },
    harp: { a: .003, d: 2.4, r: .4, l: .95 }, flute: { a: .05, d: 1.1, r: .2, l: .75 }, brass: { a: .03, d: 1, r: .18, l: .7 }, choir: { a: .18, d: 2.1, r: .5, l: .75 },
    nylon: { a: .003, d: 2, r: .3, l: 1 }, upright: { a: .004, d: 1.1, r: .15, l: 1.25 }, marim: { a: .002, d: 1.1, r: .2, l: .95 }, bell: { a: .003, d: 2.2, r: .4, l: .8 },
    organ: { a: .02, d: 1.2, r: .15, l: .6 }, cello: { a: .09, d: 1.9, r: .4, l: .9 }, violin: { a: .08, d: 1.7, r: .35, l: .75 }, guitar: { a: .003, d: 2, r: .3, l: .95 },
    sax: { a: .03, d: 1.2, r: .2, l: .7 }, trumpet: { a: .025, d: 1, r: .18, l: .65 }, clarinet: { a: .04, d: 1.2, r: .2, l: .75 }, koto: { a: .003, d: 1.8, r: .3, l: .95 },
    kal: { a: .002, d: 1.6, r: .3, l: 1 }, steel: { a: .002, d: 1.4, r: .25, l: .8 } };
  /* new voices for the new sound packs: until their notes arrive they borrow the closest old voice */
  [['cello', 'strings'], ['violin', 'strings'], ['guitar', 'nylon'], ['sax', 'reed'], ['trumpet', 'brass'], ['clarinet', 'flute'], ['koto', 'harp']].forEach(([n, o]) => { if (!KIT[n] && KIT[o]) KIT[n] = KIT[o]; });
  const S = {}, TARGET = .11;
  const on = () => store.get('real_inst', true) !== false;   /* a switch, in case anyone prefers the old sounds */
  function load(name) { if (S[name] || !AC || !LIST[name]) return; const s = S[name] = { buf: {}, keys: [], norm: 1 };
    LIST[name].forEach(m => fetch(`samples/${name}/${m}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => AC.decodeAudioData(a)).then(b => {
      if (!s.keys.length) { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * .6)); let q = 0; for (let i = 0; i < n; i++) q += d[i] * d[i]; s.norm = TARGET / Math.max(.005, Math.sqrt(q / n)); }   /* even loudness across instruments */
      s.buf[m] = b; s.keys.push(m); s.keys.sort((x, y) => x - y); }).catch(() => {})); }
  function play(name, m, at) { const s = S[name]; if (!s || !s.keys.length) return false;
    let k = s.keys[0]; for (const x of s.keys) if (Math.abs(x - m) < Math.abs(k - m)) k = x;
    if (Math.abs(k - m) > 7) return false;   /* (a note far outside an instrument's range keeps the old voice too) */   /* too far from any note that has arrived yet: let the old voice play */
    const sh = SHAPE[name], t = AC.currentTime + AT0 + (at || 0), src = AC.createBufferSource(), g = AC.createGain(), peak = Math.max(.0002, sh.l * s.norm * .5 * GM);
    src.buffer = s.buf[k]; src.playbackRate.value = Math.pow(2, (m - k) / 12);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + sh.a); g.gain.setTargetAtTime(peak * .55, t + sh.a, sh.d * .45); g.gain.setTargetAtTime(.0001, t + sh.d, sh.r / 3);
    src.connect(g); g.connect(dest()); vreg([src], g, t); src.start(t); src.stop(t + sh.d + sh.r + .05); return true; }
  /* each voice in the kit: the real instrument when its notes are here, the old one until then */
  function wrap() { Object.keys(LIST).forEach(name => { const old = KIT[name]; if (!old) return;
    KIT[name] = function (ms) { if (!AC || !on()) return old.call(this, ms); load(name); const arr = Array.isArray(ms) ? ms : [ms]; let ok = true;
      arr.forEach((m, i) => { if (!play(name, m, i * (name === 'harp' || name === 'nylon' ? .03 : .006))) ok = false; }); if (!ok) return old.call(this, ms); }; }); }
  wrap();
  return { load, list: () => Object.keys(LIST), on, set: v => store.set('real_inst', !!v), loaded: n => !!(S[n] && S[n].keys.length) };
})();
