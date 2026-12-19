/* ======================= Real instruments: recorded samples in place of the synthesised voices =======================
   Version 2 (14 Dec 2026): the orchestra and the piano are now recordings of real players, not a General MIDI sound bank.
   Strings, solo violin, viola, cello, double bass (plucked = upright, bowed = cbass), harp, flute, oboe, clarinet, bassoon,
   horn (brass), trumpet, trombone, tuba and marimba come from VSCO 2 Community Edition (public domain, CC0); the piano is
   the Salamander Grand (a Yamaha C5, CC-BY 3.0). One recording every three or four notes, so a note is never stretched
   far from a real one; each note rings out the way the instrument does instead of being cut short; and every sampled
   voice sends a little into one shared concert hall, which is most of what makes an orchestra sound like it's in a room.
   Rhodes, choir, guitars, sax, vibes, drawbar organ, koto, kalimba and steel drums still use the Fluid R3 recordings.
   Each instrument loads the first time it plays (about 300-600 KB); until its notes arrive it plays the old synthesised
   voice, so nothing is ever silent. See samples2/CREDITS.txt (the old set stays in samples/ for older builds). */
const SAMPLES = (() => {
  const LIST = /*MANIFEST*/{};
  /* how each instrument breathes. a: attack, d: how long it may ring before it lets go, r: release, l: level next to the others,
     hall: how much of it goes into the hall, sus: a held (bowed/blown) instrument rather than a struck or plucked one */
  const SHAPE = {
    piano: { a: .002, d: 4.5, r: .5, l: 1, hall: .16 }, harp: { a: .002, d: 4, r: .6, l: .95, hall: .24 }, marim: { a: .001, d: 2.2, r: .3, l: .95, hall: .18 },
    upright: { a: .002, d: 2.4, r: .25, l: 1.25, hall: .1 },
    strings: { a: .06, d: 2.4, r: .55, l: .85, hall: .28, sus: 1 }, violin: { a: .05, d: 2.2, r: .45, l: .78, hall: .26, sus: 1 }, viola: { a: .06, d: 2.4, r: .55, l: .85, hall: .28, sus: 1 },
    cello: { a: .06, d: 2.6, r: .55, l: .95, hall: .26, sus: 1 }, cbass: { a: .07, d: 2.6, r: .5, l: 1.1, hall: .22, sus: 1 },
    flute: { a: .04, d: 2, r: .35, l: .75, hall: .24, sus: 1 }, oboe: { a: .035, d: 2, r: .3, l: .72, hall: .24, sus: 1 }, clarinet: { a: .035, d: 2, r: .35, l: .78, hall: .24, sus: 1 },
    bassoon: { a: .04, d: 2.2, r: .35, l: .9, hall: .22, sus: 1 },
    brass: { a: .05, d: 2.2, r: .4, l: .78, hall: .28, sus: 1 }, trumpet: { a: .03, d: 1.8, r: .3, l: .66, hall: .26, sus: 1 }, trombone: { a: .04, d: 2, r: .35, l: .78, hall: .26, sus: 1 },
    tuba: { a: .05, d: 2.2, r: .35, l: 1, hall: .2, sus: 1 },
    /* still Fluid R3 */
    rhodes: { a: .006, d: 2.2, r: .3, l: .9, hall: .1 }, choir: { a: .18, d: 2.1, r: .5, l: .75, hall: .25 }, nylon: { a: .003, d: 2, r: .3, l: 1, hall: .12 },
    bell: { a: .003, d: 2.2, r: .4, l: .8, hall: .14 }, organ: { a: .02, d: 1.2, r: .15, l: .6, hall: .14 }, guitar: { a: .003, d: 2, r: .3, l: .95, hall: .12 },
    sax: { a: .03, d: 1.2, r: .2, l: .7, hall: .14 }, koto: { a: .003, d: 1.8, r: .3, l: .95, hall: .14 }, kal: { a: .002, d: 1.6, r: .3, l: 1, hall: .12 },
    steel: { a: .002, d: 1.4, r: .25, l: .8, hall: .12 } };
  /* new voices: until their notes arrive they borrow the closest old voice */
  [['cello', 'strings'], ['violin', 'strings'], ['viola', 'strings'], ['cbass', 'strings'], ['guitar', 'nylon'], ['sax', 'reed'], ['trumpet', 'brass'], ['trombone', 'brass'],
   ['tuba', 'brass'], ['clarinet', 'flute'], ['oboe', 'reed'], ['bassoon', 'reed'], ['koto', 'harp']].forEach(([n, o]) => { if (!KIT[n] && KIT[o]) KIT[n] = KIT[o]; if (!KIT[n] && KIT.flute) KIT[n] = KIT.flute; });
  const S = {}, TARGET = .11;
  const on = () => store.get('real_inst', true) !== false;   /* a switch, in case anyone prefers the old sounds */
  function load(name) { if (S[name] || !AC || !LIST[name]) return; const s = S[name] = { buf: {}, keys: [], norm: 1, pend: LIST[name].length, waits: [] };
    LIST[name].forEach(m => fetch(`samples2/${name}/${m}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => AC.decodeAudioData(a)).then(b => {
      if (!s.keys.length) { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * .6)); let q = 0; for (let i = 0; i < n; i++) q += d[i] * d[i]; s.norm = TARGET / Math.max(.005, Math.sqrt(q / n)); }   /* even loudness across instruments */
      s.buf[m] = b; s.keys.push(m); s.keys.sort((x, y) => x - y); }).catch(() => {}).finally(() => { if (--s.pend <= 0) { s.waits.forEach(f => f()); s.waits = []; } })); }
  /* resolves when every note of an instrument has arrived (the Studio waits for this before it renders a mix) */
  const ready = name => new Promise(res => { if (!LIST[name] || !AC) return res(false); load(name); const s = S[name]; if (s.pend <= 0) res(true); else s.waits.push(() => res(true)); });

  /* ---- the hall: one convolution reverb per output it feeds (the game music layer and FidgetSpin mixer have their own
     channels, so the hall of a muted channel goes quiet with it). The impulse is two and a half seconds of decaying,
     slowly darkening noise with early reflections, different on each side, built once. ---- */
  let IR = null; const HALLS = new WeakMap();   /* one hall per output node; an output that goes away takes its hall with it */
  function hallIR(ctx) { if (IR && IR.sampleRate === ctx.sampleRate) return IR; const sr = ctx.sampleRate, n = Math.floor(sr * 2.6), b = ctx.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < n; i++) { const t = i / sr, k = .55 - .4 * Math.min(1, t / 2.2);   /* the tail loses its top as it fades, like a real room */
        lp += k * ((Math.random() * 2 - 1) - lp); d[i] = lp * Math.exp(-t * 2.4) * (t < .02 ? t / .02 : 1) * .9; }
      [.011, .019, .027, .041, .053].forEach((t, j) => { const i = Math.floor((t + ch * .0037) * sr); d[i] += (j % 2 ? -.35 : .4) / (j + 1); }); }
    return (IR = b); }
  function hall(to) { let h = HALLS.get(to); if (h) return h;
    const ctx = to.context, cv = ctx.createConvolver(), pre = ctx.createBiquadFilter(), g = ctx.createGain();
    pre.type = 'highpass'; pre.frequency.value = 180; cv.buffer = hallIR(ctx); g.gain.value = .9; pre.connect(cv); cv.connect(g); g.connect(to);
    h = pre; HALLS.set(to, h); return h; }

  function play(name, m, at, out) { const s = S[name]; if (!s || !s.keys.length) return false;
    let k = s.keys[0]; for (const x of s.keys) if (Math.abs(x - m) < Math.abs(k - m)) k = x;
    if (Math.abs(k - m) > 7) return false;   /* too far from any note that has arrived yet: let the old voice play */
    const ctx = out ? out.context : AC, sh = SHAPE[name] || SHAPE.piano, buf = s.buf[k], t = (out ? 0 : AC.currentTime + AT0) + (at || 0);
    const src = ctx.createBufferSource(), g = ctx.createGain(), peak = Math.max(.0002, sh.l * s.norm * .5 * GM * (.92 + Math.random() * .12));   /* no two notes quite alike */
    src.buffer = buf; src.playbackRate.value = Math.pow(2, (m - k + (Math.random() - .5) * .04) / 12);
    const ring = Math.min(sh.d, buf.duration / src.playbackRate.value), end = t + ring;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + sh.a);
    if (sh.sus) g.gain.setTargetAtTime(peak * .8, t + sh.a + .25, .6);   /* a bowed or blown note eases off a little after its start */
    g.gain.setTargetAtTime(.0001, end, sh.r / 3);
    const to = out || dest(); src.connect(g); g.connect(to);
    if (sh.hall) { const sd = ctx.createGain(); sd.gain.value = sh.hall; g.connect(sd); sd.connect(hall(to)); }
    if (!out) vreg([src], g, t); src.start(t); src.stop(end + sh.r + .05); return true; }
  /* each voice in the kit: the real instrument when its notes are here, the old one until then */
  function wrap() { Object.keys(LIST).forEach(name => { const old = KIT[name]; if (!old) return;
    KIT[name] = function (ms) { if (!AC || !on()) return old.call(this, ms); load(name); const arr = Array.isArray(ms) ? ms : [ms]; let ok = true;
      arr.forEach((m, i) => { if (!play(name, m, i * (name === 'harp' || name === 'nylon' ? .03 : .006))) ok = false; }); if (!ok) return old.call(this, ms); }; }); }
  wrap();
  /* the instruments for the Studio and the spinners, low to high, with plain names */
  const NAMES = { piano: 'Grand piano', strings: 'Violins', violin: 'Solo violin', viola: 'Violas', cello: 'Cellos', cbass: 'Double bass (bowed)', upright: 'Double bass (plucked)',
    harp: 'Harp', flute: 'Flute', oboe: 'Oboe', clarinet: 'Clarinet', bassoon: 'Bassoon', brass: 'French horn', trumpet: 'Trumpet', trombone: 'Trombone', tuba: 'Tuba', marim: 'Marimba',
    rhodes: 'Electric piano', nylon: 'Nylon guitar', guitar: 'Steel guitar', choir: 'Choir', sax: 'Saxophone', organ: 'Organ', bell: 'Vibraphone', koto: 'Koto', kal: 'Kalimba', steel: 'Steel drum' };
  const ORCH = ['piano', 'strings', 'violin', 'viola', 'cello', 'cbass', 'upright', 'harp', 'flute', 'oboe', 'clarinet', 'bassoon', 'brass', 'trumpet', 'trombone', 'tuba', 'marim'];
  /* the recording nearest to a note, for instruments that shape a held note themselves (bowing, breathing, sliding) */
  function buffer(name, m) { if (!AC || !on()) return null; load(name); const s = S[name]; if (!s || !s.keys.length) return null; let k = s.keys[0]; for (const x of s.keys) if (Math.abs(x - m) < Math.abs(k - m)) k = x;
    return Math.abs(k - m) > 7 ? null : { buf: s.buf[k], k, norm: s.norm, sh: SHAPE[name] || SHAPE.piano }; }
  return { load, ready, play, buffer, list: () => Object.keys(LIST), has: n => !!LIST[n], on, set: v => store.set('real_inst', !!v), loaded: n => !!(S[n] && S[n].keys.length), NAMES, ORCH, hall };
})();
window.__samples = SAMPLES; window.__audio = () => { audioInit(); return AC; };   /* for the test scripts */
