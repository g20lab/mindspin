/* ===== The Sound Studio (Monday queue, Addendum 7 phase 1 + Addendum 15) =====
   Bring in any song from the phone (MP3, M4A, WAV, AAC), see it as a waveform, play it, pick a section to repeat, slow it down,
   and play MindSpin's real instruments on top: every take is its own track, recorded against the song's own clock, so it stays
   in time however often the section loops. Each track has mute, solo and volume (in My Library too); the whole thing saves to
   My Library, and the mix exports as a WAV file. The imported song is kept exactly as it came and is never changed.
   No song? The Studio is a blank 16-second loop to play in on its own. Everything runs on the phone; nothing is uploaded. */
const STUDIO = (() => {
const NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
const INSTS = () => SAMPLES.ORCH.concat(['rhodes', 'nylon', 'guitar', 'choir', 'sax']).filter(n => KIT[n]);
const TRC = ['#ffd166', '#5fd08a', '#4ea1ff', '#ff7ac8', '#c39bff', '#ff9a3c', '#6fe3d0', '#ff6b6b'];
const Z = {
  el: null, cv: null, peaks: null, song: null, buf: null, aid: null,  // song: { name, dur }
  src: null, sg: null, t0: 0, off: 0, play: false, timer: 0, raf: 0, from: 0,
  rate: 1, svol: 1, loop: null, loopOn: false, key: 0, minor: false, oct: 0, inst: 'cello',
  ev: [], tr: {}, rec: false, recL: 0, pid: null, pname: '', dirty: false, sel: null, mix: null };
const fmt = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const len = () => Z.buf ? Z.buf.duration : 16;
const say = (m, ms) => MSLIB.say(m, ms);

/* ---------- the song clock: where in the song we are, with the section looping ---------- */
function region() { return Z.loopOn && Z.loop ? Z.loop : !Z.buf ? { a: 0, b: 16 } : null; }   /* what repeats: the picked section, or the blank loop */
function pos() { if (!Z.play || !AC) return Z.off; const u = Z.off + Math.max(0, AC.currentTime - Z.t0) * Z.rate, R = region();
  if (R && Z.off >= R.a - .001) { const L = R.b - R.a; return u < R.b ? u : R.a + ((u - R.a) % L); } return Math.min(u, len()); }
function bus() { if (!Z.mix) { Z.mix = AC.createGain(); Z.mix.gain.value = 1; Z.mix.connect(OUT || AC.destination); Z.sg = AC.createGain(); Z.sg.gain.value = Z.svol; Z.sg.connect(Z.mix); } return Z.mix; }
function start(at) { audioInit(); if (!AC) return; if (AC.state === 'suspended') AC.resume(); stopSrc(); bus();
  Z.off = Math.max(0, Math.min(at == null ? Z.off : at, len() - .05)); if (Z.loopOn && Z.loop && (Z.off < Z.loop.a || Z.off >= Z.loop.b)) Z.off = Z.loop.a;
  const s = AC.createBufferSource(); s.buffer = Z.buf || silent(); s.playbackRate.value = Z.rate;
  if (Z.loopOn && Z.loop) { s.loop = true; s.loopStart = Z.loop.a; s.loopEnd = Z.loop.b; } else if (!Z.buf) { s.loop = true; s.loopStart = 0; s.loopEnd = 16; }
  s.connect(Z.sg); Z.lastU = null; Z.t0 = AC.currentTime + .03; s.start(Z.t0, Z.off); Z.src = s; Z.play = true; Z.from = Z.off;
  s.onended = () => { if (Z.src === s && Z.play) { Z.play = false; Z.off = 0; stopRec(); ui(); } };
  clearInterval(Z.timer); Z.timer = setInterval(tick, 25); tick(); ui(); }
function stopSrc() { if (Z.src) { const s = Z.src; Z.src = null; try { s.stop(); } catch (e) {} } clearInterval(Z.timer); Z.timer = 0; }
function pause() { Z.off = pos(); Z.play = false; stopSrc(); stopRec(); ui(); }
let SIL = null; function silent() { if (!SIL || SIL.sampleRate !== AC.sampleRate) SIL = AC.createBuffer(1, AC.sampleRate * 16, AC.sampleRate); return SIL; }
/* without a song the blank loop is 16 seconds; the "unwrapped" song time u runs on and is folded back into the section */
function tick() { if (!Z.play || !AC) return; const now = AC.currentTime, u0 = Z.lastU == null ? Z.off : Z.lastU, u1 = Z.off + (now + .12 - Z.t0) * Z.rate; Z.lastU = u1;
  const R = region(), looping = !!R, A = R ? R.a : 0, B = R ? R.b : len(), L = B - A;
  const ev = audible();
  if (!looping) { for (const e of ev) if (e.t >= u0 && e.t < u1) fire(e, Z.t0 + (e.t - Z.off) / Z.rate); return; }
  for (let c = Math.floor((u0 - A) / L); A + c * L < u1; c++) for (const e of ev) { if (e.t < A || e.t >= B) continue; const u = A + c * L + (e.t - A);
    if (u >= u0 && u < u1 && u >= Z.off) fire(e, Z.t0 + (u - Z.off) / Z.rate); } }
function fire(e, at) { const d = DEST; DEST = bus(); AT0 = Math.max(0, at - AC.currentTime); GM = e.g || 1; try { KIT[e.i](e.m); } catch (er) {} finally { AT0 = 0; GM = 1; DEST = d; } }
function audible() { const T = Z.tr, solo = Object.values(T).some(t => t.solo); return Z.ev.filter(e => { const t = T[e.l] || {}; return solo ? t.solo : !t.mute; })
  .map(e => { const t = T[e.l]; return t && t.vol !== 1 ? Object.assign({}, e, { g: (e.g || 1) * t.vol }) : e; }); }

/* ---------- playing: pads answer on touch-down; while recording each note is written at the song's own time ---------- */
function scale() { return Z.minor ? MIN : MAJ; }
function padNote(i) { const sc = scale(), o = Math.floor(i / 7), d = i % 7, base = { piano: 48, cello: 36, cbass: 28, upright: 28, bassoon: 36, tuba: 29, trombone: 41, viola: 48, brass: 41, harp: 48, marim: 48, clarinet: 50, strings: 55, violin: 55, flute: 60, oboe: 60, trumpet: 55 }[Z.inst] || 48;
  return base + Z.key + 12 * (o + Z.oct) + sc[d] - (Z.key > 6 ? 12 : 0); }
function hit(i) { audioInit(); if (!AC) return; const m = padNote(i), d = DEST; DEST = bus(); try { KIT[Z.inst](m); } catch (e) {} finally { DEST = d; } hap();
  if (Z.rec && Z.play) { Z.ev.push({ i: Z.inst, m, t: +pos().toFixed(4), g: 1, l: Z.recL }); Z.dirty = true; drawWave(); } }
function record() { if (Z.rec) return stopRec(true);
  const used = [...new Set(Z.ev.map(e => e.l))]; if (used.length >= 12) return say('That’s 12 tracks. Remove one to record another.', 2200);
  Z.recL = (used.length ? Math.max(...used) : 0) + 1; Z.tr[Z.recL] = { mute: false, solo: false, vol: 1 }; Z.rec = true; if (!Z.play) start(); ui();
  say('Recording ' + SAMPLES.NAMES[Z.inst] + '. Play along; tap Record again to keep the take.', 2600); }
function stopRec(keep) { if (!Z.rec) return; Z.rec = false; const n = Z.ev.filter(e => e.l === Z.recL).length;
  if (!n) { delete Z.tr[Z.recL]; if (keep) say('Nothing played, so no track was added.', 1800); } else if (keep) say('Track kept: ' + n + ' note' + (n === 1 ? '' : 's') + '.', 1600); ui(); }
function undoTrack() { const ls = [...new Set(Z.ev.map(e => e.l))]; if (!ls.length) return; const l = Math.max(...ls); Z.ev = Z.ev.filter(e => e.l !== l); delete Z.tr[l]; Z.dirty = true; ui(); say('Last track removed.', 1400); }

/* ---------- the song: import (never changed), or one kept from before ---------- */
function pickFile() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*,.mp3,.m4a,.wav,.aac,.aif,.aiff';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) loadFile(f); }; inp.click(); }
async function loadFile(f) { audioInit(); if (!AC) return; if (f.size > 80 * 1048576) return say('That file is very big. Try a song under 80 MB.', 2600);
  say('Opening “' + f.name + '”…', 2000); let buf, raw; try { raw = await f.arrayBuffer(); buf = await AC.decodeAudioData(raw.slice(0)); } catch (e) { return say('That file couldn’t be opened as a song. Try an MP3, M4A or WAV that isn’t copy-protected.', 3600); }
  const id = 'a' + Date.now().toString(36), name = f.name.replace(/\.[^.]+$/, '').slice(0, 60);
  await MSLIB.audio.put({ id, name, type: f.type, size: f.size, dur: buf.duration, added: Date.now(), data: raw });   /* the file's bytes, exactly as they came */
  setSong(buf, { aid: id, name, dur: buf.duration }); Z.loop = null; Z.loopOn = false; Z.dirty = true; ui(); say('“' + name + '” is in. Tap ▶, then play along.', 2400); }
async function loadSaved(aid) { const a = await MSLIB.audio.get(aid); if (!a) { say('That song isn’t on this phone any more. Bring it in again.', 2600); return false; }
  audioInit(); try { const raw = a.data || (a.blob ? await a.blob.arrayBuffer() : null); setSong(await AC.decodeAudioData(raw.slice(0)), { aid, name: a.name, dur: a.dur }); return true; } catch (e) { say('That song couldn’t be opened.', 2000); return false; } }
function setSong(buf, song) { pause(); Z.buf = buf; Z.song = song; Z.aid = song ? song.aid : null; Z.off = 0; Z.peaks = buf ? peaks(buf) : null; drawWave(); }
function peaks(b) { const N = 600, ch = [...Array(b.numberOfChannels).keys()].map(i => b.getChannelData(i)), step = Math.max(1, Math.floor(b.length / N)), out = new Float32Array(N);
  for (let i = 0; i < N; i++) { let mx = 0; const s0 = i * step, s1 = Math.min(b.length, s0 + step); for (const d of ch) for (let j = s0; j < s1; j += 16) { const v = Math.abs(d[j]); if (v > mx) mx = v; } out[i] = mx; }
  const top = Math.max(...out) || 1; return out.map(v => v / top); }
async function songSheet() { const L = await MSLIB.audio.list();
  sheet(`<h3>Song</h3><div class="stcol"><button data-s="file" class="stbig">Bring in a song from this phone</button><button data-s="blank">No song: a blank 16-second loop</button></div>
    ${L.length ? `<h4>Songs already on this phone</h4><div class="stcol">${L.map(a => `<button data-aid="${a.id}"><b>${esc(a.name)}</b><small>${fmt(a.dur)}</small></button>`).join('')}</div>` : ''}
    <p class="stnote">Songs stay on this phone exactly as they came. Use music you own or have the right to use; copy-protected downloads can’t be opened.</p>`); }

/* ---------- saving to My Library ---------- */
function data() { return { studio: { len: +len().toFixed(3), rate: Z.rate, svol: Z.svol, key: Z.key, minor: Z.minor, loop: Z.loop, song: Z.song, ev: Z.ev.map(e => ({ i: e.i, m: e.m, t: e.t, g: e.g, l: e.l })) } }; }
async function save(as) { stopRec(true); if (!Z.ev.length && !Z.song) return say('Bring in a song or record a track first.', 2000);
  let p = Z.pid && !as ? await MSLIB.get(Z.pid) : null;
  if (p) { const T = Z.tr; await MSLIB.change(p, q => { q.data = data(); q.tracks = MSLIB.tracksFor(q, q.tracks).map(t => Object.assign(t, { mute: !!(T[t.l] || {}).mute, solo: !!(T[t.l] || {}).solo, vol: (T[t.l] || {}).vol == null ? 1 : T[t.l].vol })); }); }
  else { const nm = as ? (prompt('Save as', (Z.pname || 'Studio') + ' 2') || '').trim().slice(0, 60) : (Z.pname || (Z.song ? Z.song.name + ' · my version' : 'Studio jam'));
    if (!nm) return; p = MSLIB.make('studio', nm, { where: 'studio' }, data(), null); p.tracks.forEach(t => { const x = Z.tr[t.l]; if (x) Object.assign(t, { mute: x.mute, solo: x.solo, vol: x.vol }); }); p.master = MSLIB.body(p);
    if (!(await MSLIB.put(p))) return; Z.pid = p.id; Z.pname = nm; }
  Z.dirty = false; hap(); say('Saved “' + (Z.pname || p.name) + '” to My Library ✓', 2200); ui(); }
async function openProject(id) { const p = await MSLIB.get(id); if (!p || p.kind !== 'studio') return false; const d = p.data.studio;
  if (d.song && !(await loadSaved(d.song.aid))) setSong(null, null); else if (!d.song) setSong(null, null);
  Object.assign(Z, { rate: d.rate || 1, svol: d.svol == null ? 1 : d.svol, key: d.key || 0, minor: !!d.minor, loop: d.loop, loopOn: !!d.loop, ev: d.ev.map(e => Object.assign({}, e)), pid: p.id, pname: p.name, dirty: false, off: d.loop ? d.loop.a : 0 });
  Z.tr = {}; p.tracks.forEach(t => { Z.tr[t.l] = { mute: t.mute, solo: t.solo, vol: t.vol }; }); if (Z.sg) Z.sg.gain.value = Z.svol; ui(); return true; }

/* ---------- export the mix as a WAV file (the section, if one is picked, else the whole song) ---------- */
async function exportWav() { stopRec(true); audioInit(); if (!AC) return; const a = Z.loopOn && Z.loop ? Z.loop.a : 0, b = Z.loopOn && Z.loop ? Z.loop.b : len();
  const secs = (b - a) / Z.rate + 3; if (secs > 15 * 60) return say('That’s longer than 15 minutes. Pick a section to export.', 2600);
  say('Making your mix…', 30000); const ev = audible().filter(e => e.t >= a && e.t < b); await Promise.all([...new Set(ev.map(e => e.i))].map(n => SAMPLES.ready(n)));
  const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(secs * sr), sr), master = oc.createGain(); master.gain.value = .9;
  const lim = oc.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .1; master.connect(lim); lim.connect(oc.destination);
  if (Z.buf) { const s = oc.createBufferSource(), g = oc.createGain(); s.buffer = Z.buf; s.playbackRate.value = Z.rate; g.gain.value = Z.svol; s.connect(g); g.connect(master); s.start(0, a, b - a); }
  const gm = GM; try { for (const e of ev) { GM = e.g || 1; SAMPLES.play(e.i, e.m, (e.t - a) / Z.rate, master); } } finally { GM = gm; }
  const out = await oc.startRendering(); const blob = wav(out), name = fname((Z.pname || (Z.song ? Z.song.name + ' my mix' : 'MindSpin studio')) + '.wav');
  MSLIB.say('Your mix is ready.', 1600); share(blob, name); }
const fname = s => String(s).replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 70) || 'MindSpin mix.wav';
function wav(b) { const n = b.length, ch = b.numberOfChannels, buf = new ArrayBuffer(44 + n * ch * 2), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, b.sampleRate, true);
  v.setUint32(28, b.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * ch * 2, true);
  const C = [...Array(ch).keys()].map(i => b.getChannelData(i)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, C[c][i])); v.setInt16(o, s < 0 ? s * 32768 : s * 32767, true); o += 2; }
  return new Blob([buf], { type: 'audio/wav' }); }
function share(blob, name) { try { const f = new File([blob], name, { type: 'audio/wav' }); if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: name }).catch(() => {}); } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 8000); }

/* ---------- the screen ---------- */
function dom() { if (Z.el) return; const d = document.createElement('div'); d.id = 'sts';
  d.innerHTML = `<div class="stbar"><button class="stx" data-a="close" aria-label="Close">✕</button><div class="stt">Studio</div><button class="stlib" data-a="lib" aria-label="My Library">♥</button></div>
    <div class="stsong"><button class="stsn" data-a="song"></button><span class="sttime"></span></div>
    <div class="stwave"><canvas></canvas></div>
    <div class="sttr"><button data-a="restart" aria-label="Back to the start">⏮</button><button class="stplay" data-a="play" aria-label="Play"></button>
      <button data-a="loop" class="sttog">⟲ Section</button><button data-a="speed" class="sttog"></button><button data-a="svol" class="sttog"></button></div>
    <div class="stinst"></div>
    <div class="stkey"><button data-a="key"></button><button data-a="mode"></button><button data-a="down" aria-label="Lower">−</button><span class="stoct"></span><button data-a="up" aria-label="Higher">+</button></div>
    <div class="stpads">${'<button data-pad="0"></button>'.repeat(14)}</div>
    <div class="strec"><button class="strb" data-a="rec"><i></i><span>Record</span></button><button data-a="undo">Undo</button><button data-a="save">Save</button><button data-a="more">More</button></div>
    <div class="sttracks"></div><div class="stsheet"></div>`;
  document.body.appendChild(d); Z.el = d; Z.cv = d.querySelector('.stwave canvas');
  /* pads: top row is the higher octave, played on touch-down, several fingers at once */
  const pads = d.querySelectorAll('.stpads button'); pads.forEach((b, k) => { b.dataset.pad = k < 7 ? 7 + k : k - 7; });
  d.querySelector('.stpads').addEventListener('pointerdown', e => { const b = e.target.closest('[data-pad]'); if (!b) return; e.preventDefault(); hit(+b.dataset.pad); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); });
  d.addEventListener('click', onClick);
  d.querySelector('.stinst').addEventListener('click', e => { const b = e.target.closest('[data-inst]'); if (!b) return; Z.inst = b.dataset.inst; SAMPLES.load(Z.inst); const dd = DEST; DEST = bus(); try { KIT[Z.inst](padNote(2)); } catch (er) {} DEST = dd; ui(); });
  /* the waveform: tap to jump there; drag sideways to pick a section, which then repeats */
  let sx = null, moved = false; const xs = e => { const r = Z.cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * len(); };
  Z.cv.addEventListener('pointerdown', e => { sx = xs(e); moved = false; Z.cv.setPointerCapture(e.pointerId); });
  Z.cv.addEventListener('pointermove', e => { if (sx == null) return; const x = xs(e); if (Math.abs(x - sx) > len() * .015) { moved = true; Z.sel = { a: Math.min(sx, x), b: Math.max(sx, x) }; drawWave(); } });
  Z.cv.addEventListener('pointerup', e => { if (sx == null) return; const x = xs(e);
    if (moved && Z.sel && Z.sel.b - Z.sel.a > .25) { Z.loop = Z.sel; Z.loopOn = true; Z.sel = null; Z.dirty = true; say('Section ' + fmt(Z.loop.a) + '–' + fmt(Z.loop.b) + ' repeats. Tap ⟲ Section to turn it off.', 2200); if (Z.play) start(Z.loop.a); else Z.off = Z.loop.a; }
    else { Z.sel = null; if (Z.play) start(x); else Z.off = x; } sx = null; ui(); }); }
function sheet(h) { const s = Z.el.querySelector('.stsheet'); s.innerHTML = `<div class="stsp">${h}<button class="stclose" data-a="unsheet">Close</button></div>`; s.classList.add('on'); }
function unsheet() { Z.el.querySelector('.stsheet').classList.remove('on'); }
async function onClick(e) { const b = e.target.closest('button'); if (!b) { if (e.target.classList.contains('stsheet')) unsheet(); return; } const a = b.dataset.a;
  if (b.dataset.s === 'file') { unsheet(); return pickFile(); } if (b.dataset.s === 'blank') { unsheet(); setSong(null, null); Z.loop = null; Z.loopOn = false; Z.dirty = true; return ui(); }
  if (b.dataset.aid) { unsheet(); if (await loadSaved(b.dataset.aid)) { Z.loop = null; Z.loopOn = false; Z.dirty = true; } return ui(); }
  if (b.dataset.k != null) { Z.key = +b.dataset.k; unsheet(); return ui(); }
  if (b.dataset.sp != null) { Z.rate = +b.dataset.sp; unsheet(); if (Z.play) start(pos()); Z.dirty = true; return ui(); }
  if (b.dataset.sv != null) { Z.svol = +b.dataset.sv; if (Z.sg) Z.sg.gain.setTargetAtTime(Z.svol, AC.currentTime, .03); unsheet(); Z.dirty = true; return ui(); }
  if (b.dataset.tk) { const [k, l] = b.dataset.tk.split(':'), t = Z.tr[l] || (Z.tr[l] = { mute: false, solo: false, vol: 1 }); Z.dirty = true;
    if (k === 'm') t.mute = !t.mute; else if (k === 's') t.solo = !t.solo; else if (k === 'u') t.vol = Math.min(1.5, +(t.vol + .1).toFixed(2)); else if (k === 'd') t.vol = Math.max(0, +(t.vol - .1).toFixed(2));
    else if (k === 'x') { if (b.dataset.sure) { Z.ev = Z.ev.filter(x => x.l !== +l); delete Z.tr[l]; } else { b.dataset.sure = 1; b.textContent = 'Remove?'; b.classList.add('sure'); return; } } return ui(); }
  if (!a) return; hap();
  if (a === 'close') return close(); if (a === 'unsheet') return unsheet(); if (a === 'lib') { MSLIB.open('studio'); return; }
  if (a === 'song') return songSheet(); if (a === 'play') return Z.play ? pause() : start();
  if (a === 'restart') { const at = Z.loopOn && Z.loop ? Z.loop.a : 0; if (Z.play) start(at); else { Z.off = at; ui(); } return; }
  if (a === 'loop') { if (!Z.loop) return say('Drag across the waveform to pick a section.', 2200); Z.loopOn = !Z.loopOn; if (Z.play) start(pos()); return ui(); }
  if (a === 'speed') return sheet(`<h3>Speed</h3><div class="stgrid">${[.5, .6, .75, .85, 1, 1.1, 1.25].map(v => `<button data-sp="${v}" class="${v === Z.rate ? 'on' : ''}">${v}×</button>`).join('')}</div><p class="stnote">Slower makes it easier to play along. Like a record, slower is also lower. Keeping the pitch while changing speed comes next.</p>`);
  if (a === 'svol') return sheet(`<h3>Song volume</h3><div class="stgrid">${[0, .25, .5, .75, 1, 1.25].map(v => `<button data-sv="${v}" class="${v === Z.svol ? 'on' : ''}">${v ? Math.round(v * 100) + '%' : 'Off'}</button>`).join('')}</div>`);
  if (a === 'key') return sheet(`<h3>Key</h3><div class="stgrid">${NN.map((n, i) => `<button data-k="${i}" class="${i === Z.key ? 'on' : ''}">${n}</button>`).join('')}</div><p class="stnote">The pads play the notes of this key, so they fit the song once the key matches. Try a few: the right one sounds at home.</p>`);
  if (a === 'mode') { Z.minor = !Z.minor; Z.dirty = true; return ui(); }
  if (a === 'up' || a === 'down') { Z.oct = Math.max(-2, Math.min(2, Z.oct + (a === 'up' ? 1 : -1))); return ui(); }
  if (a === 'rec') return record(); if (a === 'undo') return undoTrack(); if (a === 'save') return save(false);
  if (a === 'more') return sheet(`<h3>More</h3><div class="stcol"><button data-a="saveas">Save as a new project</button><button data-a="wav">Export the mix as a WAV file${Z.loopOn && Z.loop ? ' (this section)' : ''}</button><button data-a="new">Start a new project</button></div>`);
  if (a === 'saveas') { unsheet(); return save(true); } if (a === 'wav') { unsheet(); return exportWav(); }
  if (a === 'new') { unsheet(); pause(); Object.assign(Z, { ev: [], tr: {}, pid: null, pname: '', loop: null, loopOn: false, dirty: false, off: 0 }); return ui(); } }
function ui() { if (!Z.el) return; const d = Z.el, q = s => d.querySelector(s);
  q('.stsn').innerHTML = Z.song ? `<b>${esc(Z.song.name)}</b><small>tap to change the song</small>` : `<b>No song</b><small>tap to bring one in from your phone</small>`;
  q('.stplay').textContent = Z.play ? '⏸' : '▶'; q('.stplay').classList.toggle('on', Z.play);
  q('[data-a=loop]').classList.toggle('on', !!(Z.loopOn && Z.loop)); q('[data-a=speed]').textContent = Z.rate + '×'; q('[data-a=svol]').textContent = 'Song ' + (Z.svol ? Math.round(Z.svol * 100) + '%' : 'off');
  q('[data-a=svol]').hidden = !Z.song;
  q('.stinst').innerHTML = INSTS().map(n => `<button data-inst="${n}" class="${n === Z.inst ? 'on' : ''}">${esc(SAMPLES.NAMES[n] || n)}</button>`).join('');
  q('[data-a=key]').textContent = 'Key ' + NN[Z.key]; q('[data-a=mode]').textContent = Z.minor ? 'Minor' : 'Major'; q('.stoct').textContent = Z.oct ? (Z.oct > 0 ? '+' : '') + Z.oct + ' oct' : 'Octave';
  d.querySelectorAll('.stpads [data-pad]').forEach(b => { const i = +b.dataset.pad, m = padNote(i); b.innerHTML = `<b>${NN[m % 12]}</b>`; b.classList.toggle('root', i % 7 === 0); });
  const rb = q('.strb'); rb.classList.toggle('on', Z.rec); rb.querySelector('span').textContent = Z.rec ? 'Recording' : 'Record';
  q('[data-a=save]').textContent = Z.dirty && Z.pid ? 'Save •' : 'Save';
  const ls = [...new Set(Z.ev.map(e => e.l))].sort((a, b) => a - b), solo = Object.values(Z.tr).some(t => t.solo);
  q('.sttracks').innerHTML = ls.length ? ls.map((l, k) => { const t = Z.tr[l] || { mute: false, solo: false, vol: 1 }, evs = Z.ev.filter(e => e.l === l), on = solo ? t.solo : !t.mute;
    return `<div class="sttk${on ? '' : ' off'}" style="--c:${TRC[k % TRC.length]}"><i></i><b>${esc(SAMPLES.NAMES[evs[0].i] || evs[0].i)}</b><small>${evs.length}</small>
      <button data-tk="m:${l}" class="${t.mute ? 'on' : ''}">M</button><button data-tk="s:${l}" class="${t.solo ? 'on' : ''}">S</button><button data-tk="d:${l}">−</button><em>${Math.round(t.vol * 100)}%</em><button data-tk="u:${l}">+</button><button data-tk="x:${l}">✕</button></div>`; }).join('')
    : `<p class="stnote">${Z.song ? 'Tap ▶, pick an instrument, then Record and play the pads along with the song.' : 'Pick an instrument and play the pads. Record to lay down a track; the 16-second loop keeps going so you can add more.'}</p>`;
  drawWave(); }
function drawWave() { const cv = Z.cv; if (!cv) return; const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'), Ln = len(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const lp = Z.sel || (Z.loop ? Z.loop : null); if (lp) { c.fillStyle = Z.sel ? 'rgba(255,209,102,.22)' : Z.loopOn ? 'rgba(255,209,102,.16)' : 'rgba(255,255,255,.06)'; c.fillRect(lp.a / Ln * W, 0, (lp.b - lp.a) / Ln * W, H); }
  if (Z.peaks) { const N = Z.peaks.length; c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < N; i++) { const h = Math.max(1, Z.peaks[i] * (H * .44)); c.fillRect(i / N * W, H * .5 - h, Math.max(1, W / N - .4), h * 2); } }
  else { c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 16; i++) c.fillRect(i / 16 * W, H * .5 - (i % 4 ? 4 : 10), 1.5, i % 4 ? 8 : 20); }
  const ls = [...new Set(Z.ev.map(e => e.l))].sort((a, b) => a - b); Z.ev.forEach(e => { const k = ls.indexOf(e.l); c.fillStyle = TRC[k % TRC.length]; c.fillRect(e.t / Ln * W - 1, 4 + (k % 6) * 5, 3, 3); });
  const x = pos() / Ln * W; c.fillStyle = Z.rec ? '#ff5a5a' : '#ffd166'; c.fillRect(x - 1, 0, 2, H);
  const tm = Z.el && Z.el.querySelector('.sttime'); if (tm) tm.textContent = fmt(pos()) + ' / ' + fmt(Ln); }
function loopDraw() { drawWave(); Z.raf = requestAnimationFrame(loopDraw); }
async function open(pid) { dom(); Z.el.classList.add('on'); Z.on = true; audioInit(); SAMPLES.load(Z.inst); if (pid) await openProject(pid); ui(); cancelAnimationFrame(Z.raf); loopDraw(); }
function close() { pause(); Z.on = false; cancelAnimationFrame(Z.raf); if (Z.el) Z.el.classList.remove('on'); unsheet && Z.el && unsheet(); try { fillRings(0, RG.map(r => Math.round(r.pos))); } catch (e) {} }

/* ---------- on the Sound shelf, beside Motion Band ---------- */
Object.assign(P, { gstudio: '<path d="M3 15v-3M6 18V8M9 16v-6M12 20V5M15 17V9M18 14v-2M21 15v-3"/>' });
const NODE = { id: 'snd-studio', kind: 'studio', n: 'Sound Studio', ic: 'i:gstudio', hue: '#ffd166', line: 'Bring in any song from your phone and play real orchestral instruments on top. Loop a section, record tracks, mix, export.' };
{ const sh = NODES['sh-sound']; if (sh) { NODE.parent = sh.id; NODES[NODE.id] = NODE; sh.c.splice(1, 0, NODE); } }
const oh = BAND.has, oa = BAND.act, oc = BAND.card;
BAND.has = t => oh(t) || !!(t && t.kind === 'studio'); BAND.act = t => t && t.kind === 'studio' ? (open(), true) : oa(t);
BAND.card = t => t && t.kind === 'studio' ? `<div class="stub" style="--h:${NODE.hue}"><div class="glyph">${svgI('gstudio')}</div></div><div class="card"><div class="k">Sound · studio</div><h2>${esc(NODE.n)}</h2><div class="s">${esc(NODE.line)}</div>${hintL('Press Select to open.')}<div class="src">Real recorded instruments: strings, brass, woodwinds, harp, grand piano</div></div>` : oc(t);
return { open, close, Z, hit, record, start, pause, loadFile, setSong, save, exportWav, wav, pos, padNote };
})();
window.__studio = STUDIO;   /* for the test scripts */
