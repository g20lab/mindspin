/* ===== The music instrument (preview). One hidden instrument in every game, dressed as things from that game's world.
   It has four kinds of controls: layer switches (drums, bass, chords, melody: each starts or stops that part of the groove, in
   time), play pads (drum hits and notes, always in key and on the beat), the groove (any style from the beat library) and the
   tempo (the same steps as FidgetSpin). It is an Easter egg: nothing about it shows until a player taps a glowing object; from
   then on a music switch sits in every game's top bar, and turning it off makes the objects plain scenery again. ===== */
const MUS = (() => {
  const LAY = ['drums', 'bass', 'chords', 'melody'];
  const M = { found: !!store.get('mus_found', false), on: store.get('mus_on', true) !== false, mine: false, flash: {}, sheet: false };
  const live = () => (M.found || always()) && M.on;
  const layerOn = i => B.on && M.mine && !BMUTE[LAY[i]];
  /* ---- saving and bringing back a whole piece of music: the beat and which of its parts play, the riffs and held keys,
     the loop, and the mix. A keyboard in Neon Grid keeps one of these, so its music is there when you come back. ---- */
  function snapshot() { return { mod: Object.assign({}, BMOD), groove: store.get('mus_groove', 'synthwave'), tempo: S.tempo || 0, tempox: S.tfx || 0, beat: !!(B.on && M.mine), mute: Object.assign({}, BMUTE),
    riffs: Object.fromEntries(Object.entries(RF.on).map(([k, r]) => [k, Object.assign({}, r, { hitAt: 0 })])), loop: LP.len ? { ev: LP.ev.map(e => e.p ? ({ p: e.p, r: e.r, d: e.d, a: e.a, dir: e.dir, t: e.t, l: e.l || 1 }) : ({ v: e.v, m: e.m, g: e.g, t: e.t, l: e.l || 1 })), len: LP.len } : null, vol: Object.assign({}, VOL) }; }
  function restore(sn, def) { stop(); lpClear(); rfStop(); modClear(); if (!sn) { beatVol(); ui(); return; } audioInit(); if (sn.mod) Object.assign(BMOD, sn.mod);
    Object.keys(sn.vol || {}).forEach(k => setVol(k, sn.vol[k]));
    if (sn.groove) store.set('mus_groove', sn.groove); if (sn.tempo != null) { S.tempo = sn.tempo; store.set('tempo', sn.tempo); S.tfx = sn.tempox || 0; store.set('tempox', S.tfx); }
    const needClock = sn.beat || Object.keys(sn.riffs || {}).length || (sn.loop && sn.loop.len);
    if (needClock && AC) { begin(sn.groove || def); LAY.forEach(k => { BMUTE[k] = sn.beat ? !!(sn.mute || {})[k] : true; }); }
    if (sn.riffs && AC) { RF.on = Object.fromEntries(Object.entries(sn.riffs).map(([k, r]) => [k, Object.assign({}, r)])); RF.from = AC.currentTime + .05; if (Object.keys(RF.on).length && !RF.timer) RF.timer = setInterval(rfTick, 25); }
    if (sn.loop && sn.loop.len && AC) { LP.ev = sn.loop.ev.map(e => Object.assign({}, e)); LP.len = sn.loop.len; LP.layer = Math.max(1, ...LP.ev.map(e => e.l || 1)); LP.st = 'play'; const bl = bar(); lpRun(B.on ? B.start + Math.ceil((AC.currentTime + .05 - B.start) / bl) * bl : AC.currentTime + .1); }
    ui(); }
  /* the chord the beat is on right now, in any voice: held, rolled, an octave up or down, with or without its bass note */
  function chordHere(voice, o = {}) { discover(); if (!M.on) return; audioInit(); if (!AC) return; const w = wait(), c = chordAt(AC.currentTime + w), sc = /^m/.test(c.q) ? PEN.minor : PEN.major, v = voice && KIT[voice] ? voice : 'stab', base = c.root + 12 + 12 * (o.oct || 0), d16 = 60 / (B.on ? B.bpm : 110) / 4;
    const tones = o.roll ? [0, 2, 4, 5] : [0, 2, 4]; tones.forEach((j, n) => play(v, base + sc[j], (o.gain || .5), w + (o.roll ? n * d16 : 0), 'chords'));
    if (o.bass) play(KIT.upright ? 'upright' : 'sbass', c.root, 1.1, w, 'chords'); M.flash[o.fk || 'ch'] = 1; }
  function quit() { stop(); lpClear(); rfStop(); beatVol(); modClear(); }
  /* ---- for the FidgetSpin instruments (18 Dec 2026): a note played right now (not on the next step of the beat), recorded by
     the loop pedal like any other; rec() records a note an instrument is already sounding itself (a held, bowed or blown note
     it shapes live), so the loop plays that instrument back; key() is the key the beat is in, so every note fits it ---- */
  function note(v, m, gain = .8, cat = 'notes') { discover(); if (!M.on) return false; audioInit(); if (!AC || !KIT[v]) return false; play(v, m, gain, 0, cat); return true; }
  function rec(v, m, gain = .8) { if (!AC || !M.on) return; lpRec({ v, m, g: gain * nrm(v) }, AC.currentTime); }
  function key() { const g = GS(), pr = BMOD.prog || g.prog; return { root: g.key + (BMOD.key || 0), minor: /^m/.test(pr[0][1]), bpm: B.on ? B.bpm : 0, on: !!(B.on && M.mine) }; }
  /* the loops that reshape the beat: two other chord paths, a lift in key, harmony on every note, an answer to every phrase */
  const MODS = { minor: { prog: [[9, 'm'], [5, 'M'], [0, 'M'], [7, 'M']] }, gospel: { prog: [[5, 'M7'], [4, 'm7'], [2, 'm7'], [7, '7']] }, lift: { key: 2 }, harm: { harm: true }, call: { call: true } };
  function modOn(k) { const m = MODS[k]; return !!m && (m.prog ? BMOD.prog === m.prog : m.key ? BMOD.key === m.key : !!BMOD[k]); }
  function modToggle(k) { discover(); const m = MODS[k]; if (!m) return false; const on = !modOn(k);
    if (m.prog) BMOD.prog = on ? m.prog : null; else if (m.key) BMOD.key = on ? m.key : 0; else BMOD[k] = on; M.flash['mod' + k] = 1; return on; }
  function modClear() { BMOD.prog = null; BMOD.key = 0; BMOD.harm = false; BMOD.call = false; }
  function stop() { if (M.mine) { try { beatStop(); } catch (e) {} M.mine = false; } LAY.forEach(k => { BMUTE[k] = false; }); try { BPART.bass = 1; BPART.up = false; } catch (e) {} ui(); }
  /* the groove starts with every part silent, so the first switch brings in just that part */
  function begin(def) { if (B.on && M.mine) return; audioInit(); setTimeout(beatVol, 80); setTimeout(beatVol, 400);   /* the mixer's beat level, once the groove has its channel */ if (B.on) try { beatStop(); } catch (e) {}
    LAY.forEach(k => { BMUTE[k] = true; }); const id = store.get('mus_groove', def || 'synthwave'), i = STYLES.findIndex(s => s.id === id); beatPick(i >= 0 ? i : 0); M.mine = true; ui(); }
  const always = () => typeof G !== 'undefined' && G.cur && (G.cur.music === 'always' || !!G.jamStage);   /* a music game: nothing to discover */
  function discover() { if (M.found || always()) return false; M.found = true; M.on = true; store.set('mus_found', true); store.set('mus_on', true); ui(true);
    if (!KM()) toast('You found the music. The ♪ switch at the top turns it on or off.', 2800); return true; }
  /* a layer switch: returns whether that part is now playing */
  function layer(i, def) { discover(); if (!M.on) return false; if (!B.on || !M.mine) begin(def); const k = LAY[i]; BMUTE[k] = !BMUTE[k];
    if (LAY.every(x => BMUTE[x]) && !Object.keys(RF.on).length && !LP.len) { stop(); return false; }   /* the clock keeps going while riffs or a loop play */ M.flash['l' + i] = 1; return !BMUTE[k]; }
  /* how long until the next sixteenth, so taps land on the beat */
  function wait() { if (!B.on || !AC) return 0; const g = GS(), d = 60 / B.bpm / (g.div || 4), now = AC.currentTime, n = Math.ceil((now - B.start) / d - .12); return Math.max(0, B.start + n * d - now); }
  function chordAt(t) { const g = GS(); if (!B.on) return { root: g.key, q: (BMOD.prog || g.prog)[0][1] }; const spb = (g.div || 4) * (g.bpb || 4), d = 60 / B.bpm / (g.div || 4), n = Math.floor((t - B.start) / d + 1e-6), bar = Math.floor(n / spb), ch = (BMOD.prog || g.prog)[mod(bar, (BMOD.prog || g.prog).length)];
    return { root: g.key + BMOD.key + ch[0] - (ch[0] >= 6 ? 12 : 0), q: ch[1] }; }
  function chordNow() { const g = GS(); if (!B.on) return { root: g.key, q: (BMOD.prog || g.prog)[0][1] }; const spb = (g.div || 4) * (g.bpb || 4), d = 60 / B.bpm / (g.div || 4), n = Math.floor((AC.currentTime - B.start) / d), bar = Math.floor(n / spb), ch = (BMOD.prog || g.prog)[mod(bar, (BMOD.prog || g.prog).length)];
    return { root: g.key + BMOD.key + ch[0] - (ch[0] >= 6 ? 12 : 0), q: ch[1] }; }
  const PENTA = { major: [0, 2, 4, 7, 9, 12, 14, 16], minor: [0, 3, 5, 7, 10, 12, 15, 17] };
  /* a play pad: 0–3 are drum hits from the current groove's own kit, 4–11 are notes in the key of the chord playing right now */
  function hit(i, def, voice, oct = 0, fk = null, loud = 1, now = false) {   /* now: right away, not on the next step of the beat (for playing drums by moving) */   /* oct shifts a note by octaves; fk names the key that flashes */ discover(); if (!M.on) return; audioInit(); if (!AC) return; const g = B.on && M.mine ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS());
    let v, m, gain = .9;
    if (i < 4) { const kit = [...new Set(g.tr.filter(t => t.t === 'h').map(t => t.v))].concat(['akick', 'asnare', 'chh', 'clap']); v = voice && KIT[voice] ? voice : kit[i % kit.length]; }
    else { const c = chordNow(), sc = /^m/.test(c.q) ? PENTA.minor : PENTA.major, mel = g.tr.find(t => t.t === 'n' && (t.o || 0) >= 0);
      v = voice && KIT[voice] ? voice : mel && KIT[mel.v] ? mel.v : 'lead';   /* a world can give the notes its own voice */ m = c.root + 12 + sc[(i - 4) % 8] + 12 * oct; gain = oct < 0 ? 1 : .8; }
    play(v, m, gain * loud, now ? 0 : wait(), i < 4 ? 'drums' : 'notes');
    if (i >= 4 && BMOD.harm) { const c = chordNow(), sc = /^m/.test(c.q) ? PENTA.minor : PENTA.major; play(v, c.root + 12 + sc[((i - 4) + 2) % 8] + 12 * oct, gain * loud * .5, now ? 0 : wait(), 'notes'); }   /* harmonize: a second voice a third above */
    if (i >= 4 && BMOD.call && B.on) play(KIT.bell ? 'bell' : v, m + 12, gain * loud * .45, wait() + 120 / B.bpm, 'notes');   /* call and response: the phrase answered two beats later, an octave up */
    M.flash[fk || 'p' + i] = 1; }
  /* a chord on a step of the groove's scale: 0 is the home chord, 1 the next step up, and so on (7 is home an octave up) */
  function chord(k, def, voice, fk, roll, oc = 0) { discover(); if (!M.on) return; audioInit(); if (!AC) return; const g = B.on && M.mine ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS());
    const sc = /^m/.test(g.prog[0][1]) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], deg = d => sc[d % 7] + 12 * Math.floor(d / 7), v = voice && KIT[voice] ? voice : 'stab';
    const w = wait(), d16 = 60 / (B.on ? B.bpm : 110) / 4; const base = g.key + 12 + 12 * oc; if (roll) [0, 2, 4, 7].forEach((j, n) => play(v, base + deg(k + j), .7, w + n * d16, 'chords')); else [0, 2, 4].forEach(j => play(v, base + deg(k + j), .5, w, 'chords'));
    M.flash[fk || 'c' + k] = 1; }
  /* ---- the mixer: every section of the music has its own volume, 0 to 10 with 5 as normal and 10 twice as loud ----
     beat: the groove's parts · drums, notes, chords: the keys you play · riffs: the parts that keep going (and held keys) ·
     loop: the loop pedal's playback · all: everything at once. Each has its own channel, so a level moves smoothly. */
  const MIXK = [['all', 'Everything'], ['beat', 'Beat'], ['bass', 'Bass'], ['drums', 'Drums'], ['notes', 'Notes'], ['chords', 'Chords'], ['riffs', 'Riffs'], ['loop', 'Loop']];
  const VOL = Object.assign({ all: 5, bass: 5, beat: 5, drums: 5, notes: 5, chords: 5, riffs: 5, loop: 5 }, store.get('mus_mix', null) || {});
  const BUS = {}; let ALLB = null;
  const vv = k => Math.pow((VOL[k] == null ? 5 : VOL[k]) / 5, 1.5);   /* 5 is normal, 10 nearly three times as loud */
  function bus(k) { if (!AC) return null; if (!ALLB) { ALLB = AC.createGain(); ALLB.gain.value = vv('all'); const lim = AC.createDynamicsCompressor(); lim.threshold.value = -1; lim.knee.value = 6; lim.ratio.value = 4; lim.attack.value = .003; lim.release.value = .2; ALLB.connect(lim); lim.connect(OUT || AC.destination); }   /* a limiter: loud mixes stay clean */
    if (!BUS[k]) { BUS[k] = AC.createGain(); BUS[k].gain.value = vv(k) * busK(k); BUS[k].connect(ALLB); } return BUS[k]; }
  /* the notes sit on top of the mix: the beat plays a little under them, and the notes' own level has room to grow */
  const busK = k => k === 'notes' ? 1.6 : k === 'riffs' ? 1.4 : 1;   /* held keys that keep going sit just under what you play */
  function bassVol() { try { const on = M.mine && B.on; BPART.bass = on ? 1.05 * vv('bass') : 1; BPART.up = on; } catch (e) {} }
  function beatVol() { bassVol(); try { if (B.bus && AC) B.bus.gain.setTargetAtTime(M.mine && B.on ? vv('beat') * vv('all') * .85 : 1, AC.currentTime, .03); } catch (e) {} }
  function setVol(k, v) { VOL[k] = cl(+v, 0, 10); store.set('mus_mix', VOL); if (k === 'bass') return bassVol(); if (!AC) return; if (k === 'all') { if (ALLB) ALLB.gain.setTargetAtTime(vv('all'), AC.currentTime, .03); } else if (BUS[k]) BUS[k].gain.setTargetAtTime(vv(k) * busK(k), AC.currentTime, .03); beatVol(); }
  /* how loud each voice really is differs fifty times over (measured: a chip note against an 808), so every voice is
     levelled to the same loudness before the mixer, never past the point where it would clip */
  const NORM = {"chipL": 4.0, "organ": 0.63, "lead": 3.52, "pad": 2.72, "stab": 2.65, "arp": 2.55, "acid": 2.37, "oud": 2.01, "tri": 1.89, "tumbi": 1.87, "oct": 1.57, "strings": 2.26, "harp": .97, "flute": .61, "brass": 1.03, "choir": 3.6, "nylon": 1.7, "sbass": 1.3, "piano": 1.2, "reed": 0.88, "rhodes": 0.83, "marim": 0.81, "upright": 0.64, "bell": 0.63, "steel": 0.6, "kal": 0.58, "sub": 0.51, "logd": 0.39, "wob": 0.37, "reese": 0.35, "b808": 0.35, "akick": 1.41, "asnare": 1.23, "bigs": 1.06, "bongoH": 1.81, "bongoL": 2.12, "cajonB": 0.88, "cajonS": 3.85, "chh": 5, "ck": 5, "clap": 2.37, "clave": 3.62, "conga": 0.85, "congaO": 0.79, "congaS": 5, "cow": 5, "dholH": 5, "dholL": 0.7, "doum": 0.7, "ds": 1.23, "guiro": 5, "hk": 0.7, "k808": 0.7, "ka": 5, "ns": 3.94, "open": 0.4, "ride": 1.09, "rim": 5, "shaker": 3.65, "snap": 5, "tamb": 1.85, "tek": 5, "tk": 0.7, "tom": 0.7};
  const nrm = v => NORM[v] || 1;
  const BASSV = new Set(['sbass', 'upright', 'b808', 'sub', 'pluckB', 'reese', 'wob', 'bass', 'fbass', 'dbass', 'mbass']);
  /* every low note, from any key or riff, follows the Bass slider, not only the beat's bassline */
  function play(v, m, gain, at, cat = 'notes') { gain *= nrm(v); if (BASSV.has(v) || (typeof m === 'number' && m < 45)) gain *= vv('bass'); try { AT0 = at; GM = gain; DEST = bus(cat); KIT[v](m); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; } lpRec({ v, m, g: gain }, AC.currentTime + at); }

  /* ---- the loop pedal: record what you play on the scenery, then it keeps playing while you add more on top ----
     Tap: arm (recording starts at your first sound) → tap again to close the loop, which then plays → tap to record over it
     (overdub) → tap to just play. Hold for a second to clear it. With the beat on, loops are whole bars and start on the bar. */
  const LP = { st: 'empty', ev: [], len: 0, t0: 0, start: 0, from: 0, timer: 0, layer: 0, mute: {} };
  const bar = () => { const g = GS(); return 60 / B.bpm * (g.bpb || 4); };
  function lpRec(e, at) { if (LP.st === 'armed') { LP.st = 'rec'; LP.layer = 1; LP.t0 = B.on ? B.start + Math.floor((at - B.start) / bar() + .15) * bar() : at; ui(); }
    if (LP.st === 'rec') LP.ev.push({ ...e, t: at - LP.t0, l: LP.layer });
    else if (LP.st === 'dub') LP.ev.push({ ...e, t: ((at - LP.start) % LP.len + LP.len) % LP.len, l: LP.layer }); }
  function lpTick() { if (!AC || !LP.len || !M.on) return; const end = AC.currentTime + .12;
    /* after a stall (screen dimmed, a call, Safari slowing timers in the background, a long frame) never play the missed
       notes all at once: the loop picks up where it is now, in time */
    if (LP.from < AC.currentTime - .06) LP.from = AC.currentTime;
    for (let k = Math.floor((LP.from - LP.start) / LP.len); LP.start + k * LP.len < end; k++) for (const e of LP.ev) { if (LP.mute[e.l]) continue; const at = LP.start + k * LP.len + e.t; if (at >= LP.from && at < end) try { AT0 = Math.max(0, at - AC.currentTime); DEST = bus('loop'); if (e.p) { if (PACKS[e.p]) PACKS[e.p].play(e.r, e.d, e.a, null, e.dir || 1); } else { GM = e.g * .9; KIT[e.v](e.m); } }   /* e.p: a FidgetSpin ring sound, from a loop brought in from My Library */ catch (er) {} finally { AT0 = 0; GM = 1; DEST = null; } }
    LP.from = end; }
  function lpRun(at) { clearInterval(LP.timer); LP.start = at; LP.from = Math.max(AC.currentTime, at); LP.timer = setInterval(lpTick, 25); lpTick(); }
  function lpClear() { clearInterval(LP.timer); Object.assign(LP, { st: 'empty', ev: [], len: 0, timer: 0, layer: 0, mute: {} }); ui(); }
  /* the loop's tracks: each pass recorded on top is a track; any can be muted, erased, or the last one undone, or the whole loop cleared */
  const lpTracks = () => [...new Set(LP.ev.map(e => e.l))].sort((a, b) => a - b);
  function lpErase(l) { LP.ev = LP.ev.filter(e => e.l !== l); delete LP.mute[l]; if (LP.st === 'dub' && l === LP.layer) LP.st = 'play'; if (!LP.ev.length) return lpClear(); ui(); }
  function lpUndo() { const t = lpTracks(); if (LP.st === 'dub') { LP.st = 'play'; if (LP.ev.some(e => e.l === LP.layer)) return lpErase(LP.layer); return ui(); } if (t.length) lpErase(t[t.length - 1]); }
  function lpMute(l) { LP.mute[l] = !LP.mute[l]; ui(); }
  function lpTray(open) { const el = G.el; let tr = el.querySelector('#gxlt'); if (open === false) { if (tr) tr.classList.remove('on'); return; }
    if (!tr) { tr = document.createElement('div'); tr.id = 'gxlt'; el.appendChild(tr);
      tr.addEventListener('pointerdown', e => e.stopPropagation());
      tr.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; try { hap(); } catch (er) {}
        if (b.dataset.x) return lpTray(false); if (b.dataset.undo) lpUndo(); else if (b.dataset.clr) { lpClear(); toast('Loop cleared', 1200); return lpTray(false); }
        else if (b.dataset.er) lpErase(+b.dataset.er); else if (b.dataset.mu) lpMute(+b.dataset.mu); lpTray(true); }); }
    if (open !== true && !tr.classList.contains('on')) return;
    const t = lpTracks();
    if (!t.length && LP.st !== 'rec') { tr.classList.remove('on'); return; }
    tr.innerHTML = `<div class="h"><b>Loop</b><span>${t.length} track${t.length === 1 ? '' : 's'}${LP.st === 'dub' ? ' · recording on top' : ''}</span><button data-x="1" aria-label="Close">✕</button></div>
      <div class="tk">${t.map((l, i) => `<span class="${LP.mute[l] ? 'off' : ''}"><button data-mu="${l}" aria-label="Track ${i + 1}: tap to ${LP.mute[l] ? 'turn on' : 'mute'}">${i + 1}</button><button class="er" data-er="${l}" aria-label="Erase track ${i + 1}">✕</button></span>`).join('')}</div>
      <div class="ac"><button data-undo="1">↶ Undo last</button><button data-clr="1" class="clr">Clear all</button></div>`;
    tr.classList.add('on'); }
  function loop() { audioInit(); if (!AC) return; if (!M.on) setOn(true);
    if (LP.st === 'empty') { LP.st = 'armed'; if (!store.get('mus_lp_tip')) { store.set('mus_lp_tip', 1); toast('Recording starts when you play. Tap again to loop it. Hold for your tracks: undo, mute or clear.', 3400); } }
    else if (LP.st === 'armed') LP.st = 'empty';
    else if (LP.st === 'rec') { let len = AC.currentTime - LP.t0; if (B.on) len = Math.max(bar(), Math.round(len / bar()) * bar());
      if (len < .4 || !LP.ev.length) return lpClear(); LP.len = len; LP.ev = LP.ev.map(e => e.t < 0 ? { ...e, t: e.t + len } : e).filter(e => e.t < len); LP.st = 'play'; lpRun(LP.t0 + len); }
    else if (LP.st === 'play') { LP.st = 'dub'; LP.layer++; }
    else if (LP.st === 'dub') LP.st = 'play';
    ui(); }
  /* ---- riffs: repeating parts in time with the beat that follow the chords as they change ----
     A riff is a 16-step pattern. For drums 'x' is a hit; for notes a digit is a step up the chord's notes (0 = its root);
     for chords 'x' is a stab. A riff needs the beat's clock, so the first one starts the groove with every part silent. */
  const RF = { on: {}, timer: 0, from: 0 }, PEN = { major: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], minor: [0, 3, 5, 7, 10, 12, 15, 17, 19, 22] };
  function rfTick() { if (!AC || !B.on || !M.on) return; const g = GS(), d = 60 / B.bpm / (g.div || 4), end = AC.currentTime + .12, ids = Object.keys(RF.on); if (!ids.length) return;
    if (RF.from < AC.currentTime - .06) RF.from = AC.currentTime;   /* held notes too: no pile-up of missed steps after a stall */
    for (let n = Math.ceil((RF.from - B.start) / d - 1e-6); B.start + n * d < end; n++) { const at = B.start + n * d; if (at < RF.from) continue;
      ids.forEach(id => { const r = RF.on[id], ch = r.pat[mod(n, r.pat.length)]; if (ch === '.' || ch === undefined) return;
        try { AT0 = Math.max(0, at - AC.currentTime); GM = (r.gain || .8) * nrm(r.v); DEST = bus('riffs');
          if (r.kind === 'h') KIT[r.v]();
          else { const c = chordAt(at), sc = /^m/.test(c.q) ? PEN.minor : PEN.major;
            if (r.kind === 'c') [0, 2, 4].forEach(j => KIT[r.v](c.root + 12 + (r.oct || 0) * 12 + sc[(r.deg || 0) + j])); else KIT[r.v](c.root + 12 + (r.oct || 0) * 12 + sc[+ch]); }
        } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; }
        r.hitAt = at; }); }
    RF.from = end; }
  function riff(id, def, spec) { discover(); if (!M.on) return false; audioInit(); if (!AC) return false;
    if (RF.on[id]) { delete RF.on[id]; M.flash[id] = 1; return false; }
    if (!B.on || !M.mine) begin(def); RF.on[id] = Object.assign({}, spec); RF.from = AC.currentTime + .02; if (!RF.timer) RF.timer = setInterval(rfTick, 25); M.flash[id] = 1; return true; }
  const riffOn = id => !!RF.on[id];
  const riffBeat = id => { const r = RF.on[id]; return r && r.hitAt && AC ? Math.max(0, 1 - Math.abs(AC.currentTime - r.hitAt) * 8) : 0; };
  /* a moment of music: a short run in key over the beat, for a strike, a spare, pins knocked down, or the sun's flare */
  /* a real solo: a short sung phrase in the lead sound, with its own rhythm and a long note to finish, starting on the next
     beat and following the chords; a different phrase each time */
  const LYR = [[[4, 2, .7], [5, 1, .6], [7, 1, .7], [9, 4, .9], [7, 2, .6], [5, 2, .6], [4, 4, .8]],
    [[2, 1, .6], [4, 1, .65], [5, 2, .7], [4, 1, .6], [2, 1, .6], [0, 2, .7], [2, 2, .7], [4, 6, .9]],
    [[7, 3, .8], [5, 1, .6], [4, 2, .7], [2, 2, .65], [4, 1, .6], [5, 1, .65], [7, 2, .75], [9, 6, .95]],
    [[9, 2, .85], [7, 1, .6], [9, 1, .7], [7, 2, .7], [5, 2, .65], [4, 2, .7], [2, 2, .65], [0, 6, .85]],
    [[0, 1, .6], [2, 1, .6], [4, 2, .75], [7, 2, .8], [5, 1, .6], [4, 1, .6], [5, 2, .7], [4, 6, .9]]];
  let lyrN = 0;
  function lyric(def, voice) { const g = B.on ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS()), d = 60 / (B.on ? B.bpm : 110) / (g.div || 4), v = voice && KIT[voice] ? voice : 'lead';
    let t0 = AC.currentTime + wait() + .01; if (B.on) { const bt = d * 4; t0 = B.start + Math.ceil((t0 - B.start) / bt - .02) * bt; }
    const ph = LYR[lyrN++ % LYR.length]; let at = t0;
    ph.forEach(([k, len, vel], i) => { const c = chordAt(at), sc = /^m/.test(c.q) ? PEN.minor : PEN.major, m = c.root + 12 + sc[k];
      try { AT0 = Math.max(0, at - AC.currentTime); GM = vel * .9 * nrm(v); DEST = bus('notes'); KIT[v](m); if (i === ph.length - 1) { GM = vel * .35 * nrm(v); KIT[v](m - 12); } } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; }
      at += len * d; });
    M.flash.solo = 1; }
  /* a rising run from one note of the scale, a little louder at every step, like a crescendo; d is the scale step (five to
     an octave), steps the shape of the run */
  /* a taste of a sound: a short climb in its tune voice, then its chord, so the panel can let you hear a pack before you play */
  function preview(def, v, c) { discover(); M.on = true; rise(0, 0, v, [0, 1, 2, 4, 3, 5], def, 'pv'); setTimeout(() => { try { chordHere(c || v, { roll: true, gain: 1 }); } catch (e) {} }, 700); }
  function rise(d, oct, voice, steps, def, fk) { discover(); if (!M.on) return; audioInit(); if (!AC) return; const g = B.on ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS()),
      dt = 60 / (B.on ? B.bpm : 110) / (g.div || 4), t0 = AC.currentTime + wait() + .005, v = voice && KIT[voice] ? voice : 'lead';
    steps.forEach((k, i) => { const at = t0 + i * dt, c = chordAt(at), sc = /^m/.test(c.q) ? PEN.minor : PEN.major, x = d + k, m = c.root + 12 + sc[((x % 5) + 5) % 5] + 12 * (Math.floor(x / 5) + oct);
      try { AT0 = Math.max(0, at - AC.currentTime); GM = (.35 + .6 * i / Math.max(1, steps.length - 1)) * nrm(v); DEST = bus('notes'); KIT[v](m); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; } });
    M.flash[fk || 'rise'] = 1; }
  function solo(kind, n, def, voice) { if (!(M.found || always()) || !M.on) return; if (kind === 'lyric') { audioInit(); if (AC) lyric(def, voice); return; } audioInit(); if (!AC) return; const g = B.on ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS()),
      d = 60 / (B.on ? B.bpm : 110) / (g.div || 4), t0 = AC.currentTime + wait() + .01, v = voice && KIT[voice] ? voice : 'lead';
    const runs = { strike: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 7, 8, 9, -1, 9, -1, 7, 5, 4, 2, 4, 5, 7, -1, 9, -1, -1, -1, 9], spare: [4, 5, 7, 9, 7, 9, -1, 9], flare: [0, 2, 4, 7, 9, 7, 4, 7, 9, -1, 9],
      gutter: [4, -1, 2, -1, 0], pins: [0, 2, 4, 5, 7, 9, 7, 5, 4].slice(0, Math.max(2, n || 2)) };
    const seq = runs[kind] || runs.pins; seq.forEach((k, i) => { if (k < 0) return; const at = t0 + i * d, c = chordAt(at), sc = /^m/.test(c.q) ? PEN.minor : PEN.major;
      try { AT0 = Math.max(0, at - AC.currentTime); GM = (kind === 'gutter' ? .5 : .65) * nrm(v); DEST = bus('notes'); KIT[v](c.root + 24 + sc[k]); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; } });
    if (kind === 'strike') try { AT0 = Math.max(0, t0 - AC.currentTime); GM = .7; DEST = bus('drums'); if (KIT.crash) KIT.crash(); if (KIT.k808) KIT.k808(); AT0 = Math.max(0, t0 + seq.length * d - AC.currentTime); if (KIT.crash) KIT.crash(); } catch (e) {} finally { AT0 = 0; GM = 1; DEST = null; }
    M.flash.solo = 1; }
  function rfStop() { RF.on = {}; clearInterval(RF.timer); RF.timer = 0; }
  function step(dt) { for (const k in M.flash) { M.flash[k] = Math.max(0, M.flash[k] - dt * 2.4); if (!M.flash[k]) delete M.flash[k]; } }
  function setOn(v) { M.on = v; store.set('mus_on', v); if (!v) { stop(); rfStop(); clearInterval(LP.timer); LP.timer = 0; } else if (LP.len && !LP.timer) lpRun(AC.currentTime + .05); ui(); }
  function setGroove(id) { store.set('mus_groove', id); if (B.on && M.mine) { const i = STYLES.findIndex(s => s.id === id); if (i >= 0) beatPick(i); } ui(); }
  function setSpeed(x) { S.tfx = cl(x, .4, 1.6); store.set('tempox', S.tfx); if (B.on) { const t = now_(), beats = (t - B.start) / (60 / B.bpm), bpm = GS().bpm * tf(); B.bpm = bpm; B.start = t - beats * 60 / bpm; } }
  function setTempo(i) { S.tfx = 0; store.set('tempox', 0); S.tempo = i; store.set('tempo', i); if (B.on) { const t = now_(), beats = (t - B.start) / (60 / B.bpm), bpm = GS().bpm * tf(); B.bpm = bpm; B.start = t - beats * 60 / bpm; } ui(); }
  /* the music switch in the game's top bar: hidden until the instrument is found */
  function ui(sparkle) { const el = typeof G !== 'undefined' && G.el, b = el && el.querySelector('#gxmu'); if (!b) return;
    const has = !!(G.cur && (G.cur.music || G.jamStage));   /* a game in Jam mode has the music buttons too */   /* only games with a hidden instrument show the music buttons */
    const fd = M.found || G.cur.music === 'always' || !!G.jamStage; b.hidden = !fd || !has; b.classList.toggle('on', fd && M.on); b.setAttribute('aria-label', M.on ? 'Music on' : 'Music off');
    const on = fd && M.on && has, gb = el.querySelector('#gxgr'), lb = el.querySelector('#gxlp'); el.classList.toggle('musf', fd && has);
    if (gb) gb.hidden = !on; if (lb) { lb.hidden = !on; ['armed', 'rec', 'play', 'dub'].forEach(k => lb.classList.toggle(k, LP.st === k)); lb.dataset.n = LP.len ? lpTracks().length : ''; lpTray(); lb.setAttribute('aria-label', { empty: 'Loop pedal: tap to record', armed: 'Loop pedal: waiting for your first sound', rec: 'Recording: tap to loop it', play: 'Loop playing: tap to record on top, hold for your tracks', dub: 'Recording on top: tap to stop recording' }[LP.st]); }
    if (sparkle) { b.classList.remove('spark'); void b.offsetWidth; b.classList.add('spark'); }
    const sh = el.querySelector('#gxms'); if (sh && M.sheet) sheet(); }
  /* the groove picker: every style, grouped by family, and the tempo steps */
  function sheet() { const el = G.el; let sh = el.querySelector('#gxms'); if (!sh) { sh = document.createElement('div'); sh.id = 'gxms'; el.appendChild(sh);
      sh.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.spd) { setSpeed(+e.target.value / 100); const b = e.target.parentNode.querySelector('b'); if (b) b.textContent = Math.round(GS().bpm * tf()); sh.querySelectorAll('[data-gt]').forEach(x => x.classList.remove('on')); return; }
        const r = e.target.closest('[data-mix]'); if (!r) return; setVol(r.dataset.mix, r.value); const b = r.parentNode.querySelector('b'); if (b) b.textContent = r.value; });
      sh.addEventListener('click', e => { const s = e.target.closest('[data-gs]'), t = e.target.closest('[data-gt]'), x = e.target.closest('[data-gx]'), sd = e.target.closest('[data-gsd]');
        if (e.target.closest('[data-gsdd]')) { const so = G.jamStage || G.cur; if (so.resetSound) { so.resetSound(); if (so.preview) so.preview(); } return sheet(); }   /* the Kaleidoscope: back to the look's own instrument */
        if (sd) { const so = G.jamStage || G.cur; so.setSound(+sd.dataset.gsd); if (so.preview) so.preview(); return sheet(); }   /* picking a sound plays a taste of it straight away, right here in the panel */
        const gl = e.target.closest('[data-glib]'); if (gl) { M.sheet = false; sh.classList.remove('on'); if (gl.dataset.glib === 'save') MSLIB.saveFrom('game'); else MSLIB.open('soundtrack'); return; }   /* My Library: save what's playing here, or bring in something saved */
        const gx2 = e.target.closest('[data-gex]'); if (gx2) { const [ri, i] = gx2.dataset.gex.split(':').map(Number); ((G.jamStage && G.jamStage.panelRows) ? G.jamStage : G.cur).panelRows()[ri].set(i); return sheet(); }
        if (e.target.closest('[data-mixr]')) { MIXK.forEach(([k]) => setVol(k, 5)); return sheet(); }
        if (s) { setGroove(s.dataset.gs); if (!B.on || !M.mine) begin(s.dataset.gs); BMUTE.drums = false; BMUTE.bass = false; beatVol(); }   /* picking a beat always brings in its drums and bass, so it is a beat, even if they were switched off */
        else if (t) setTempo(+t.dataset.gt); else if (x || e.target === sh) { M.sheet = false; sh.classList.remove('on'); } }); }
    const cur = store.get('mus_groove', 'synthwave');
    const pro = (G.jamStage && G.jamStage.panelRows) ? G.jamStage : G.cur, extra = pro && pro.panelRows ? pro.panelRows().map((r, ri) => `<h4 class="gxmss">${esc(r.title)}</h4><div class="gxmst">${r.items.map((n, i) => `<button data-gex="${ri}:${i}" class="${i === r.sel ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>`).join('') : '';
    const so = G.jamStage || G.cur, snd = so && so.sounds ? `<h4 class="gxmss">Sound</h4><div class="gxmst">${so.soundDef ? (d => `<button data-gsdd="1" class="${d.on ? 'on' : ''}">Default · ${esc(d.n)}</button>`)(so.soundDef()) : ''}${so.sounds().map((n, i) => `<button data-gsd="${i}" class="${i === so.sound() ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : '';
    const mix = `<h4 class="gxmss">Mix <button class="gxmixr" data-mixr="1">Reset</button></h4><div class="gxmix">${MIXK.map(([k, n]) => `<label class="${k === 'all' ? 'all' : ''}"><span>${n}</span><input type="range" min="0" max="10" step="1" value="${VOL[k]}" data-mix="${k}" aria-label="${n} volume"><b>${VOL[k]}</b></label>`).join('')}</div>`;
    sh.innerHTML = `<div class="gxmsc"><div class="gxmsh"><b>Music</b><button data-gx="1" aria-label="Close">✕</button></div>${typeof MSLIB !== 'undefined' ? '<h4 class="gxmss">My Library</h4><div class="gxmst"><button data-glib="save">♥ Save this music</button><button data-glib="open">Open My Library</button></div>' : ''}${mix}${snd}${extra}<h4 class="gxmss">Beat</h4>
      <div class="gxmst">${TEMPO.map((t, i) => `<button data-gt="${i}" class="${!S.tfx && (S.tempo || 0) === i ? 'on' : ''}">${t[0]}</button>`).join('')}</div>
      <div class="gxmix"><label><span>BPM</span><input type="range" min="40" max="160" step="1" value="${Math.round(tf() * 100)}" data-spd="1" aria-label="Beat speed"><b>${Math.round(GS().bpm * tf())}</b></label></div>
      <div class="gxmsl">${STYLE_FAMS.map(f => `<h4>${esc(f)}</h4><div>${STYLES.filter(s => s.f === f).map(s => `<button data-gs="${s.id}" class="${s.id === cur ? 'on' : ''}">${esc(s.n)}</button>`).join('')}</div>`).join('')}</div></div>`;
    sh.classList.add('on'); M.sheet = true; }
  /* how many things are playing: beat parts on, loops and held keys, beat-changers; for a saved song, the same from its snapshot (the Jam challenge counts these) */
  const PARTS = ['drums', 'bass', 'chords', 'melody'];
  function running() { let n = Object.keys(RF.on).filter(k => RF.on[k]).length; if (B.on && M.mine) n += PARTS.filter(k => !BMUTE[k]).length; n += (BMOD.prog ? 1 : 0) + (BMOD.key ? 1 : 0) + (BMOD.harm ? 1 : 0) + (BMOD.call ? 1 : 0); return n; }
  function runningIn(sn) { if (!sn) return 0; let n = Object.keys(sn.riffs || {}).length; if (sn.beat) n += PARTS.filter(k => !(sn.mute || {})[k]).length; const m = sn.mod || {}; return n + (m.prog ? 1 : 0) + (m.key ? 1 : 0) + (m.harm ? 1 : 0) + (m.call ? 1 : 0); }
  return { _bus: k => bus(k), note, rec, key, setSpeed, lpTray, lpUndo, running, runningIn, modToggle, modOn, modClear, preview, rise, chordHere, setGroove, setTempo, snapshot, restore, setVol, VOL, beatVol, solo, chord, riff, riffOn, riffBeat, rfStop, loop, lpClear, LP, quit, M, LAY, live, layerOn, layer, hit, step, stop, setOn, discover, ui, sheet, flash: k => M.flash[k] || 0 };
})();
