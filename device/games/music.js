/* ===== The music instrument (preview). One hidden instrument in every game, dressed as things from that game's world.
   It has four kinds of controls: layer switches (drums, bass, chords, melody: each starts or stops that part of the groove, in
   time), play pads (drum hits and notes, always in key and on the beat), the groove (any style from the beat library) and the
   tempo (the same steps as FidgetSpin). It is an Easter egg: nothing about it shows until a player taps a glowing object; from
   then on a music switch sits in every game's top bar, and turning it off makes the objects plain scenery again. ===== */
const MUS = (() => {
  const LAY = ['drums', 'bass', 'chords', 'melody'];
  const M = { found: !!store.get('mus_found', false), on: store.get('mus_on', true) !== false, mine: false, flash: {}, sheet: false };
  const live = () => M.found && M.on;
  const layerOn = i => B.on && M.mine && !BMUTE[LAY[i]];
  function stop() { if (M.mine) { try { beatStop(); } catch (e) {} M.mine = false; } LAY.forEach(k => { BMUTE[k] = false; }); ui(); }
  /* the groove starts with every part silent, so the first switch brings in just that part */
  function begin(def) { if (B.on && M.mine) return; audioInit(); if (B.on) try { beatStop(); } catch (e) {}
    LAY.forEach(k => { BMUTE[k] = true; }); const id = store.get('mus_groove', def || 'synthwave'), i = STYLES.findIndex(s => s.id === id); beatPick(i >= 0 ? i : 0); M.mine = true; ui(); }
  function discover() { if (M.found) return false; M.found = true; M.on = true; store.set('mus_found', true); store.set('mus_on', true); ui(true);
    if (!KM()) toast('You found the music. The ♪ switch at the top turns it on or off.', 2800); return true; }
  /* a layer switch: returns whether that part is now playing */
  function layer(i, def) { discover(); if (!M.on) return false; if (!B.on || !M.mine) begin(def); const k = LAY[i]; BMUTE[k] = !BMUTE[k];
    if (LAY.every(x => BMUTE[x])) { stop(); return false; } M.flash['l' + i] = 1; return !BMUTE[k]; }
  /* how long until the next sixteenth, so taps land on the beat */
  function wait() { if (!B.on || !AC) return 0; const g = GS(), d = 60 / B.bpm / (g.div || 4), now = AC.currentTime, n = Math.ceil((now - B.start) / d - .12); return Math.max(0, B.start + n * d - now); }
  function chordNow() { const g = GS(); if (!B.on) return { root: g.key, q: g.prog[0][1] }; const spb = (g.div || 4) * (g.bpb || 4), d = 60 / B.bpm / (g.div || 4), n = Math.floor((AC.currentTime - B.start) / d), bar = Math.floor(n / spb), ch = g.prog[mod(bar, g.prog.length)];
    return { root: g.key + ch[0] - (ch[0] >= 6 ? 12 : 0), q: ch[1] }; }
  const PENTA = { major: [0, 2, 4, 7, 9, 12, 14, 16], minor: [0, 3, 5, 7, 10, 12, 15, 17] };
  /* a play pad: 0–3 are drum hits from the current groove's own kit, 4–11 are notes in the key of the chord playing right now */
  function hit(i, def, voice, oct = 0, fk = null) {   /* oct shifts a note by octaves; fk names the key that flashes */ discover(); if (!M.on) return; audioInit(); if (!AC) return; const g = B.on && M.mine ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS());
    let v, m, gain = .9;
    if (i < 4) { const kit = [...new Set(g.tr.filter(t => t.t === 'h').map(t => t.v))].concat(['akick', 'asnare', 'chh', 'clap']); v = kit[i % kit.length]; }
    else { const c = chordNow(), sc = /^m/.test(c.q) ? PENTA.minor : PENTA.major, mel = g.tr.find(t => t.t === 'n' && (t.o || 0) >= 0);
      v = voice && KIT[voice] ? voice : mel && KIT[mel.v] ? mel.v : 'lead';   /* a world can give the notes its own voice */ m = c.root + 12 + sc[(i - 4) % 8] + 12 * oct; gain = oct < 0 ? 1 : .8; }
    try { AT0 = wait(); GM = gain; KIT[v](m); } catch (e) {} finally { AT0 = 0; GM = 1; }
    M.flash[fk || 'p' + i] = 1; }
  /* a chord on a step of the groove's scale: 0 is the home chord, 1 the next step up, and so on (7 is home an octave up) */
  function chord(k, def, voice, fk) { discover(); if (!M.on) return; audioInit(); if (!AC) return; const g = B.on && M.mine ? GS() : (STYLES.find(s => s.id === store.get('mus_groove', def || 'synthwave')) || GS());
    const sc = /^m/.test(g.prog[0][1]) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], deg = d => sc[d % 7] + 12 * Math.floor(d / 7), v = voice && KIT[voice] ? voice : 'stab';
    try { AT0 = wait(); [0, 2, 4].forEach(j => { GM = .5; KIT[v](g.key + 12 + deg(k + j)); }); } catch (e) {} finally { AT0 = 0; GM = 1; }
    M.flash[fk || 'c' + k] = 1; }
  function step(dt) { for (const k in M.flash) { M.flash[k] = Math.max(0, M.flash[k] - dt * 2.4); if (!M.flash[k]) delete M.flash[k]; } }
  function setOn(v) { M.on = v; store.set('mus_on', v); if (!v) stop(); ui(); }
  function setGroove(id) { store.set('mus_groove', id); if (B.on && M.mine) { const i = STYLES.findIndex(s => s.id === id); if (i >= 0) beatPick(i); } ui(); }
  function setTempo(i) { S.tempo = i; store.set('tempo', i); if (B.on) { const t = now_(), beats = (t - B.start) / (60 / B.bpm), bpm = GS().bpm * tf(); B.bpm = bpm; B.start = t - beats * 60 / bpm; } ui(); }
  /* the music switch in the game's top bar: hidden until the instrument is found */
  function ui(sparkle) { const el = typeof G !== 'undefined' && G.el, b = el && el.querySelector('#gxmu'); if (!b) return;
    b.hidden = !M.found; b.classList.toggle('on', M.found && M.on); b.setAttribute('aria-label', M.on ? 'Music on' : 'Music off');
    const gb = el.querySelector('#gxgr'); if (gb) { gb.hidden = !(M.found && M.on && M.mine);   /* the beat name shows only while the music is playing */ const g = STYLES.find(s => s.id === store.get('mus_groove', 'synthwave')); gb.textContent = (g ? g.n : 'Beat') + ((S.tempo || 0) ? ' · ' + TEMPO[S.tempo][0] : ''); }
    if (sparkle) { b.classList.remove('spark'); void b.offsetWidth; b.classList.add('spark'); }
    const sh = el.querySelector('#gxms'); if (sh && M.sheet) sheet(); }
  /* the groove picker: every style, grouped by family, and the tempo steps */
  function sheet() { const el = G.el; let sh = el.querySelector('#gxms'); if (!sh) { sh = document.createElement('div'); sh.id = 'gxms'; el.appendChild(sh);
      sh.addEventListener('click', e => { const s = e.target.closest('[data-gs]'), t = e.target.closest('[data-gt]'), x = e.target.closest('[data-gx]'), sd = e.target.closest('[data-gsd]');
        if (sd) { G.cur.setSound(+sd.dataset.gsd); return sheet(); }
        if (s) { setGroove(s.dataset.gs); if (!B.on || !M.mine) { begin(s.dataset.gs); BMUTE.drums = false; BMUTE.bass = false; } }
        else if (t) setTempo(+t.dataset.gt); else if (x || e.target === sh) { M.sheet = false; sh.classList.remove('on'); } }); }
    const cur = store.get('mus_groove', 'synthwave');
    const snd = G.cur && G.cur.sounds ? `<h4 class="gxmss">Sound</h4><div class="gxmst">${G.cur.sounds().map((n, i) => `<button data-gsd="${i}" class="${i === G.cur.sound() ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : '';
    sh.innerHTML = `<div class="gxmsc"><div class="gxmsh"><b>Music</b><button data-gx="1" aria-label="Close">✕</button></div>${snd}<h4 class="gxmss">Beat</h4>
      <div class="gxmst">${TEMPO.map((t, i) => `<button data-gt="${i}" class="${(S.tempo || 0) === i ? 'on' : ''}">${t[0]}</button>`).join('')}</div>
      <div class="gxmsl">${STYLE_FAMS.map(f => `<h4>${esc(f)}</h4><div>${STYLES.filter(s => s.f === f).map(s => `<button data-gs="${s.id}" class="${s.id === cur ? 'on' : ''}">${esc(s.n)}</button>`).join('')}</div>`).join('')}</div></div>`;
    sh.classList.add('on'); M.sheet = true; }
  return { chord, M, LAY, live, layerOn, layer, hit, step, stop, setOn, discover, ui, sheet, flash: k => M.flash[k] || 0 };
})();
