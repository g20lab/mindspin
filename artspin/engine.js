/* MindSpin instrument engine v0.2.0 — ArtSpin channel, graphite skin.
   Same three-ring touch engine and variants A/B/C as v0.1.0; new screen, thumb controls and content adapter. */
{
const $ = id => document.getElementById(id);
const VERSION = 'v0.2.0';
const store = { get(k, d) { try { const v = localStorage.getItem('as_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('as_' + k, JSON.stringify(v)); } catch (e) {} } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const IMG = window.ART_IMAGES || {};   // workId -> relative image path (filled by tools/fetch_met_images.py)

/* ================= content graph ================= */
const ROOT = { id: 'root', kind: 'root', n: 'The Met', c: ART.ERAS };
const NODES = { root: ROOT }, WORKS = [];
(function reg(n, p, ctx) {
  NODES[n.id] = n; if (p) n.parent = p.id;
  const c2 = { ...ctx }; if (n.kind === 'era') c2.era = n; if (n.kind === 'move') c2.move = n; if (n.kind === 'artist') c2.artist = n;
  if (n.kind === 'work') { n.era = ctx.era; n.move = ctx.move; n.artist = ctx.artist; WORKS.push(n); }
  (n.c || []).forEach(ch => reg(ch, n, c2));
})(ROOT, null, {});
const countWorks = n => n.kind === 'work' ? 1 : (n.c || []).reduce((a, c) => a + countWorks(c), 0);
const countArtists = n => n.kind === 'artist' ? 1 : (n.c || []).reduce((a, c) => a + countArtists(c), 0);
const firstWork = n => n.kind === 'work' ? n : (n.c || []).map(firstWork).find(Boolean);
const famOf = m => { m = m.toLowerCase();
  if (/woodblock|engraving/.test(m)) return 'print'; if (/oil/.test(m)) return 'oil'; if (/tempera/.test(m)) return 'tempera';
  if (/chalk|handscroll|watercolor/.test(m)) return 'paper'; if (/marble|limestone|diorite|alabaster|sandstone/.test(m)) return 'stone';
  if (/bronze|steel/.test(m)) return 'metal'; if (/faience|tile/.test(m)) return 'glaze'; if (/ivory/.test(m)) return 'ivory'; if (/wool/.test(m)) return 'textile';
  if (/fresco/.test(m)) return 'fresco'; return 'wood'; };
const TECH = {
  oil: 'Oil paint: pigment ground in linseed oil. It dries slowly, so painters can blend, glaze in thin transparent layers or build thick texture.',
  tempera: 'Egg tempera: pigment bound with egg yolk, laid down in fine hatched strokes on a gessoed wooden panel, often with gold leaf.',
  print: 'A print: the image is cut or engraved into a block or plate, inked and pressed onto paper, so many impressions can be made.',
  paper: 'Works on paper and silk: drawn or painted with ink, chalk or watercolour; light-sensitive, so they are shown only for short periods.',
  stone: 'Carved stone: shaped with chisels and abrasives. Many ancient sculptures were once brightly painted.',
  metal: 'Metalwork: bronze is cast from a model; armour is hammered, embossed and etched from sheets of steel.',
  glaze: 'Glazed ceramic: faience and tile get their colour from glassy glazes fused in a kiln.',
  ivory: 'Ivory carving: walrus or elephant tusk, carved with fine tools into tiny, detailed figures.',
  textile: 'Tapestry: woven on a loom with coloured wool and silk wefts, sometimes with metal-wrapped thread.',
  fresco: 'Fresco: pigment painted into wet lime plaster, so the colour becomes part of the wall.',
  wood: 'Wood and mixed materials: carved, joined, painted or gilded by specialist workshops.' };

const FAC = {};
const portal = (from, to) => ({ id: 'p~' + from + '~' + to, ref: to, portal: true });
function facets(w) {
  if (FAC[w.id]) return FAC[w.id];
  const byTime = WORKS.filter(o => o !== w).sort((a, b) => Math.abs(a.y - w.y) - Math.abs(b.y - w.y)); let near = byTime.filter(o => Math.abs(o.y - w.y) <= 30).slice(0, 10); if (near.length < 4) near = byTime.slice(0, 6);
  const samePlace = WORKS.filter(o => o !== w && o.co === w.co).slice(0, 8);
  const sameFam = WORKS.filter(o => o !== w && famOf(o.m) === famOf(w.m) && o.era !== w.era).slice(0, 8);
  const byArtist = w.artist ? w.artist.c.filter(o => o !== w) : [];
  const relIds = (w.rel || []).filter(id => NODES[id]).concat(byArtist.map(o => o.id), (w.move ? WORKS.filter(o => o.move === w.move && o !== w && (!w.artist || o.artist !== w.artist)) : []).map(o => o.id), (w.era ? WORKS.filter(o => o.era === w.era && o !== w) : []).map(o => o.id), near.slice(0, 3).map(o => o.id)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 6);
  const mk = (k, n, ic, extra) => { const f = { id: w.id + '~' + k, kind: 'facet', fk: k, n, ic, parent: w.id, work: w, ...extra }; NODES[f.id] = f; return f; };
  const chans = [{ id: 'chan~travel~' + w.id, kind: 'chan', chan: 'TravelSpin', n: 'TravelSpin · ' + w.pl, ic: 'i:plane', work: w, relIds: samePlace.map(o => o.id) }];
  if (w.era && w.era.id === 'music') chans.unshift({ id: 'chan~music~' + w.id, kind: 'chan', chan: 'MusicSpin', n: 'MusicSpin · hear it', ic: 'i:music', work: w, relIds: relIds });
  const list = [
    mk('story', 'Story', 'i:book', { relIds }),
    mk('look', 'Look closer', 'i:look', { relIds }),
    mk('era', (Math.abs(near[near.length - 1].y - w.y) <= 30 ? 'Same era · ' : 'Closest in time · ') + near.length, 'i:clock', { c: near.map(o => portal(w.id + 'e', o.id)) }),
    mk('place', 'Made in ' + w.pl, 'i:pin', { c: chans.concat(samePlace.map(o => portal(w.id + 'p', o.id))) }),
    mk('make', 'Medium & making', 'i:brush', { relIds: sameFam.map(o => o.id) })];
  if (byArtist.length) list.push(mk('artist', 'More by ' + w.artist.n.split(' ').slice(-1)[0], 'i:user', { c: byArtist.map(o => portal(w.id + 'a', o.id)) }));
  list.forEach(f => { (f.c || []).forEach(x => { if (x.kind === 'chan') { x.parent = f.id; NODES[x.id] = x; } }); });
  return (FAC[w.id] = list);
}
const relCache = {};
function kidsOfNode(n) {
  if (!n) return [];
  if (n.ref) return kidsOfNode(NODES[n.ref]);
  if (n.kind === 'work') return facets(n);
  if (n.c && n.c.length) return n.c;
  if (n.relIds) return relCache[n.id] || (relCache[n.id] = n.relIds.filter(id => NODES[id]).map(id => portal(n.id, id)));
  return [];
}
const tgt = it => it && it.ref ? NODES[it.ref] : it;
const hasKids = t => t && (t.kind === 'work' || t.kind === 'root' || (t.c && t.c.length));
function chain(n) { const out = []; while (n) { out.unshift(n); n = n.parent ? NODES[n.parent] : null; } return out; }
const imgOf = w => IMG[w.id] || Study.make(w);
const thumbOf = w => IMG[w.id] || Study.make(w, 72);

/* ================= icons ================= */
const P = {
  pyramid: '<path d="M2.5 20h19L12 4.5zM8 20l4-7.5 4 7.5"/>', ziggurat: '<path d="M3 20h18M5 20v-4h14v4M7 16v-4h10v4M9 12V8h6v4M11 8V5h2v3"/>',
  column: '<path d="M4 21h16M5 6h14M6 3.5h12L19 6M7 6v15M12 6v15M17 6v15"/>', pagoda: '<path d="M12 2.5v3M5 9l7-3.5L19 9M8 9v3M16 9v3M4 15l8-3.5 8 3.5M7 15v6h10v-6"/>',
  star8: '<path d="M12 2.5l2.7 4.2 4.8-1.2-1.2 4.8 4.2 2.7-4.2 2.7 1.2 4.8-4.8-1.2L12 21.5l-2.7-4.2-4.8 1.2 1.2-4.8L1.5 12l4.2-2.7-1.2-4.8 4.8 1.2z"/>',
  mask: '<path d="M6.5 3.5h11v9a5.5 5.5 0 0 1-11 0z"/><path d="M9 9h2M13 9h2M10.5 15h3M12 3.5v2"/>', arch: '<path d="M4 21V11a8 8 0 0 1 16 0v10M8.5 21v-8a3.5 3.5 0 0 1 7 0v8M2.5 21h19"/>',
  vitruvian: '<circle cx="12" cy="12" r="8.5"/><rect x="5.5" y="5.5" width="13" height="13"/><path d="M12 6.5v11M7 10h10"/>', candle: '<path d="M12 2.5c2.2 3 2.2 5 0 7-2.2-2-2.2-4 0-7zM9.5 10.5h5V21h-5zM7 21h10"/>',
  fan: '<path d="M12 20.5L3.5 9.5a12 12 0 0 1 17 0zM12 20.5L8 7M12 20.5V6.5M12 20.5L16 7"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.4-1-2.4 1-1.6 2-1.6h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>', shield: '<path d="M12 3l7.5 3v6c0 4.6-3.2 7.7-7.5 9-4.3-1.3-7.5-4.4-7.5-9V6z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', book: '<path d="M4 4.5h6.5a2 2 0 0 1 1.5 1v14a2.5 2.5 0 0 0-1.5-.8H4zM20 4.5h-6.5a2 2 0 0 0-1.5 1v14a2.5 2.5 0 0 1 1.5-.8H20z"/>',
  look: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5M8 10.5h5M10.5 8v5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  pin: '<path d="M12 21s-6-6.4-6-11a6 6 0 0 1 12 0c0 4.6-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>', brush: '<path d="M14.5 4.5l5 5-8 8-5-5zM6.5 12.5c-2 .5-3 2.3-3 4.5 0 1.6-.8 2.5-1.5 3 3.5.5 7-.5 7.5-4.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', plane: '<path d="M2.5 13.5l8-2 4-7.5 2 .5-2 7.5 6 1.5v2l-6-.5-2 5.5-2-.5.5-5.5-8 .5z"/>',
  back: '<path d="M10 6l-6 6 6 6M4 12h16"/>', shuffle: '<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.8 0 3.1-1.6 4.2-3.5M13.3 9.5C14.4 8 15.6 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>', open: '<path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  prev: '<path d="M15 5l-8 7 8 7z" fill="currentColor"/>', next: '<path d="M9 5l8 7-8 7z" fill="currentColor"/>',
  son: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', soff: '<path d="M4 10v4h4l5 4V6L8 10zM17 9.5l5 5M22 9.5l-5 5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  down: '<path d="M6 9l6 6 6-6"/>' };
const svgI = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
let clipN = 0;
function specOf(it) { const t = tgt(it); if (!t) return 'i:book';
  if (t.kind === 'work') return 'img:' + t.id; if (t.kind === 'era') return 'i:' + t.ic; if (t.kind === 'move') return 'tx:' + t.abbr; if (t.kind === 'artist') return 'tx:' + t.ini; return t.ic || 'i:book'; }
function iconSVG(spec, r, rc) {
  const ix = spec.indexOf(':'), kind = spec.slice(0, ix), rest = spec.slice(ix + 1);
  if (kind === 'img') {
    const w = NODES[rest], id = 'ic' + (++clipN);
    return `<clipPath id="${id}"><circle r="${r}"/></clipPath><image href="${thumbOf(w)}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><circle r="${r}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>`;
  }
  const disc = `<circle r="${r}" fill="url(#gIcon)" stroke="${rc || '#9aa0a8'}" stroke-opacity=".55" stroke-width="1.2"/>`;
  if (kind === 'tx') return disc + `<text text-anchor="middle" dominant-baseline="central" font-size="${(rest.length > 2 ? r * .62 : r * .78).toFixed(1)}" font-weight="700" font-family="Inter,system-ui,sans-serif" fill="#e3e6ea">${esc(rest)}</text>`;
  return disc + `<g transform="translate(${-r * .62},${-r * .62}) scale(${(r * 1.24 / 24).toFixed(3)})" fill="none" stroke="#e3e6ea" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[rest] || P.book}</g>`;
}

/* ================= audio ================= */
let AC = null, NOISE = null, lastClick = 0;
function audioInit() { try {
  if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
  if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); const n = Math.floor(AC.sampleRate * .03); NOISE = AC.createBuffer(1, n, AC.sampleRate);
    const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0); }
  if (AC.state !== 'running') AC.resume().catch(() => {}); } catch (e) {} }
['touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, audioInit, { passive: true }));
function click(ring, strong) {
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(strong ? 12 : 4); } catch (e) {}
  if (!S.sound || !AC || AC.state !== 'running') return;
  const t = AC.currentTime; if (t - lastClick < .024 && !strong) return; lastClick = t;
  const src = AC.createBufferSource(); src.buffer = NOISE; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = [1700, 2600, 3600][ring] || 2000; f.Q.value = 3.5;
  const g = AC.createGain(); g.gain.setValueAtTime(strong ? 1.6 : 1.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .035); src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + .05);
}
function clunk() { click(0, true); if (!S.sound || !AC || AC.state !== 'running') return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .09); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .14); }

/* ================= state + wheel ================= */
const S = { frame: 'root', focus: 2, variant: store.get('variant', 'A'), sound: store.get('sound', true), fric: store.get('fric', 1), art: null, list: false, shuffle: false, mem: {}, hist: [], viewId: null };
const RG = [
  { name: 'Outer', col: '#e8ecf0', r0: 142, r1: 178, rc: 160, slots: 12, ir: 15.5 },
  { name: 'Middle', col: '#9fc7ff', r0: 101, r1: 139, rc: 120, slots: 10, ir: 14.5 },
  { name: 'Inner', col: '#ffd58a', r0: 58, r1: 98, rc: 78, slots: 8, ir: 13.5 }];
RG.forEach(r => Object.assign(r, { step: 360 / r.slots, pos: 0, vel: 0, mode: 'idle', target: 0, list: [], key: null, lastDet: 0, els: [], committed: null, st: 0, drawn: null }));
const ZB = [57, 99.5, 140], ZMAX = 244, CENTER_R = 54;
const FRIC = [{ n: 'Light', k: 2.3, a: .2 }, { n: 'Medium', k: 3.6, a: .34 }, { n: 'Firm', k: 5.6, a: .5 }];
const ann = (a, b) => `M${b} 0A${b} ${b} 0 1 0 ${-b} 0A${b} ${b} 0 1 0 ${b} 0ZM${a} 0A${a} ${a} 0 1 1 ${-a} 0A${a} ${a} 0 1 1 ${a} 0Z`;
function buildWheel() {
  let h = `<defs>
    <radialGradient id="gBase" r=".5"><stop offset=".9" stop-color="#0b0c0d"/><stop offset=".98" stop-color="#55595f"/><stop offset="1" stop-color="#1a1b1e"/></radialGradient>
    <linearGradient id="g0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5e64"/><stop offset="1" stop-color="#2c2e32"/></linearGradient>
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5056"/><stop offset="1" stop-color="#26282c"/></linearGradient>
    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55595f"/><stop offset="1" stop-color="#2a2c30"/></linearGradient>
    <radialGradient id="gIcon" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#3c4046"/><stop offset="1" stop-color="#1c1e21"/></radialGradient>
    <radialGradient id="gC" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#b9bec4"/><stop offset="1" stop-color="#6d7279"/></radialGradient>
    <linearGradient id="gGl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".02"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
  </defs><circle r="188" fill="url(#gBase)"/><circle r="181" fill="#0d0e10"/>`;
  RG.forEach((r, i) => {
    let tex = '';
    if (i === 0) for (let k = 0; k < 7; k++) tex += `<circle r="${r.r0 + 4 + k * 4.6}" fill="none" stroke="${k % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.06)'}" stroke-width="1"/>`;
    if (i === 0) for (let k = 0; k < 36; k++) tex += `<rect x="-.6" y="${-r.r1 + 1}" width="1.2" height="4" transform="rotate(${k * 10})" fill="rgba(255,255,255,.14)"/>`;
    if (i === 1) for (let k = 0; k < 48; k++) { const a = k * 7.5; tex += `<g transform="rotate(${a})"><circle cy="${-r.r0 - 5}" r="1.8" fill="#16171a"/><circle cy="${-r.r0 - 5.6}" r="1" fill="#fff" opacity=".16"/><circle cy="${-r.r1 + 5}" r="1.8" fill="#16171a"/><circle cy="${-r.r1 + 4.4}" r="1" fill="#fff" opacity=".16"/></g>`; }
    if (i === 2) for (let k = 0; k < 60; k++) tex += `<path transform="rotate(${k * 6})" d="M0 ${-r.r0 - 1.5}v-5M0 ${-r.r1 + 1.5}v5" stroke="rgba(0,0,0,.45)" stroke-width="1.6"/><path transform="rotate(${k * 6 + 1.4})" d="M0 ${-r.r0 - 1.5}v-5M0 ${-r.r1 + 1.5}v5" stroke="rgba(255,255,255,.10)" stroke-width=".8"/>`;
    h += `<g class="ring" id="ring${i}"><path class="band" fill-rule="evenodd" d="${ann(r.r0, r.r1)}" fill="url(#g${i})"/>
      <circle r="${r.r1 - .6}" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1"/><circle r="${r.r0 + .6}" fill="none" stroke="rgba(0,0,0,.7)" stroke-width="1.6"/><circle r="${r.r1 + 1.2}" fill="none" stroke="rgba(0,0,0,.75)" stroke-width="2.4"/>
      <g class="tex">${tex}</g><g class="hl" fill="none" stroke="${r.col}" stroke-opacity=".85" stroke-width="2"><circle r="${r.r1 - 1.3}"/><circle r="${r.r0 + 1.3}"/></g><g class="icons"></g></g>`;
  });
  let brushed = ''; for (let k = 4; k < CENTER_R; k += 2.2) brushed += `<circle r="${k}" fill="none" stroke="${k % 4.4 < 2.2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.06)'}" stroke-width="1"/>`;
  h += `<rect x="-24" y="-179" width="48" height="124" rx="24" fill="url(#gGl)" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>
    <path d="M-8 -189 L8 -189 L0 -178Z" fill="#e8ecf0"/>
    <g id="cbtn"><circle r="${CENTER_R + 3}" fill="#0b0c0d"/><circle r="${CENTER_R}" fill="url(#gC)"/>${brushed}
      <text y="-3" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="15" fill="#2a2d31" letter-spacing=".02em">Select</text>
      <text id="cverb" y="15" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="12" fill="#4a4f56">Enter</text></g>`;
  $('wheel').innerHTML = h;
  RG.forEach((r, i) => { r.g = $('ring' + i); r.tex = r.g.querySelector('.tex'); const ic = r.g.querySelector('.icons');
    for (let j = 0; j <= r.slots; j++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); ic.appendChild(e); r.els.push(e); } });
}
function dispPos(r) { const a = FRIC[S.fric].a; return r.pos - a * Math.sin(2 * Math.PI * r.pos) / (2 * Math.PI); }
function renderRing(i, force) {
  const r = RG[i], dp = dispPos(r); if (!force && r.drawn === dp) return; r.drawn = dp;
  r.tex.setAttribute('transform', `rotate(${(dp * r.step).toFixed(2)})`);
  const N = r.list.length, base = Math.round(r.pos), half = Math.floor(r.slots / 2);
  for (let j = 0; j <= r.slots; j++) {
    const el = r.els[j], k = base - half + j;
    if (!N) { el.style.display = 'none'; continue; } el.style.display = '';
    const it = r.list[mod(k, N)], key = it.id;
    if (el._k !== key) { el.innerHTML = iconSVG(specOf(it), r.ir, r.col) + (it.portal ? `<circle cx="${r.ir * .72}" cy="${-r.ir * .72}" r="4" fill="#4ea1ff" stroke="#0b0c0d" stroke-width="1.2"/>` : ''); el._k = key; }
    const ang = (dp - k) * r.step;
    el.setAttribute('transform', `rotate(${ang.toFixed(2)}) translate(0 ${-r.rc}) rotate(${(-ang).toFixed(2)})${k === base ? ' scale(1.16)' : ''}`);
    el.style.opacity = clamp((182 - Math.abs(ang)) / 22, 0, 1);
  }
}
const selAt = (i, p) => { const r = RG[i]; return r.list.length ? r.list[mod(Math.round(p == null ? r.pos : p), r.list.length)] : null; };
const sel = i => selAt(i);
function fillRings(from, positions) {
  for (let i = from; i <= 2; i++) {
    const r = RG[i], par = i === 0 ? NODES[S.frame] : sel(i - 1);
    r.list = par ? kidsOfNode(par) : []; r.key = par ? par.id : null;
    const p = positions ? positions[i] : (S.mem[r.key] || 0);
    r.pos = p; r.target = p; r.mode = 'idle'; r.vel = 0; r.lastDet = Math.round(p);
    if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(p), r.list.length);
    r.committed = (sel(i) || {}).id || null; r.drawn = null;
    r.g.classList.add('swap'); renderRing(i, true); requestAnimationFrame(() => r.g.classList.remove('swap'));
  }
}

/* ================= gestures (unchanged engine from v0.1.0) ================= */
const pad = $('pad'), G = new Map(); let geo = { cx: 0, cy: 0, s: 1 };
function measure() { const b = $('wheel').getBoundingClientRect(); geo = { cx: b.left + b.width / 2, cy: b.top + b.height / 2, s: b.width / 380 }; }
function polar(e) { const x = (e.clientX - geo.cx) / geo.s, y = (e.clientY - geo.cy) / geo.s; return { x, y, r: Math.hypot(x, y), a: Math.atan2(x, -y) * 180 / Math.PI }; }
function zone(r) { if (r < ZB[0]) return 'c'; if (r < ZB[1]) return 2; if (r < ZB[2]) return 1; if (r < ZMAX) return 0; return null; }
const nearZone = r => { const z = zone(r); return z === 'c' ? 2 : z == null ? 0 : z; };
pad.addEventListener('pointerdown', e => {
  audioInit(); measure(); const p = polar(e), z = zone(p.r); if (z === null) return;
  e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (_) {}
  const g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), p0: p, lastA: p.a, lx: e.clientX, ly: e.clientY, z, ring: null, pending: false, moved: false, samples: [] };
  if (S.variant === 'B') g.ring = S.focus; else if (z !== 'c') { if (ZB.some(b => Math.abs(p.r - b) < 9)) g.pending = true; else g.ring = z; }
  if (g.ring != null) grab(g.ring); if (z === 'c') pressCenter(true); G.set(e.pointerId, g);
});
pad.addEventListener('pointermove', e => {
  const g = G.get(e.pointerId); if (!g) return; const p = polar(e), dist = Math.hypot(e.clientX - g.x0, e.clientY - g.y0);
  if (!g.moved && dist > 9) { g.moved = true; if (g.z === 'c') pressCenter(false);
    if (g.pending) { g.ring = nearZone(p.r); g.pending = false; grab(g.ring); }
    if (g.ring != null) { setFocus(g.ring); RG[g.ring].mode = 'drag'; S.shuffle = false; live(g.ring); } }
  if (!g.moved || g.ring == null) { g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY; return; }
  const r = RG[g.ring]; let d = 0;
  if (S.variant === 'C') { const dx = e.clientX - g.lx, dy = e.clientY - g.ly, rr = Math.max(p.r, 1); d = (dx * (-p.y / rr) + dy * (p.x / rr)) / 30; }
  else { if (p.r < 26) { g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY; return; } let da = p.a - g.lastA; if (da > 180) da -= 360; if (da < -180) da += 360; d = da / r.step; }
  r.pos += d; g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY;
  const t = performance.now(); g.samples.push({ t, pos: r.pos }); while (g.samples.length > 2 && t - g.samples[0].t > 120) g.samples.shift(); kick();
});
function endPointer(e) { const g = G.get(e.pointerId); if (!g) return; G.delete(e.pointerId); if (g.z === 'c') pressCenter(false);
  const dt = performance.now() - g.t0;
  if (!g.moved) { if (dt < 650 && e.type === 'pointerup') tap(g); else if (g.ring != null) snapTo(g.ring); return; }
  if (g.ring != null) release(g.ring, g.samples); }
pad.addEventListener('pointerup', endPointer); pad.addEventListener('pointercancel', endPointer); pad.addEventListener('contextmenu', e => e.preventDefault());
function tap(g) {
  if (g.z === 'c') { if (g.ring != null) snapTo(g.ring); doSelect(); return; }
  const z = g.pending ? nearZone(g.p0.r) : g.z;
  if (S.variant === 'B') { if (g.ring != null) snapTo(g.ring); setFocus(z); live(z); liveOffSoon(); commitView(); return; }
  setFocus(z); const r = RG[z], k = Math.round(dispPos(r) - g.p0.a / r.step);
  if (r.list.length && k !== Math.round(r.pos) && Math.abs(g.p0.a) > r.step * .5) { S.shuffle = false; animateTo(z, k, 11); } else snapTo(z);
  live(z); liveOffSoon(); commitView();
}
function grab(i) { const r = RG[i]; clearTimeout(r.st); r.mode = 'hold'; r.vel = 0; kick(); }
function snapTo(i, t) { const r = RG[i]; r.mode = 'snap'; r.target = t == null ? Math.round(r.pos) : t; r.sk = 16; kick(); }
function animateTo(i, k, sk) { const r = RG[i]; clearTimeout(r.st); r.mode = 'snap'; r.target = k; r.sk = sk || 10; kick(); }
function release(i, sm) { const r = RG[i], now = performance.now(); let v = 0;
  if (sm.length >= 2 && now - sm[sm.length - 1].t < 70) { const a = sm[0], b = sm[sm.length - 1]; if (b.t - a.t > 8) v = (b.pos - a.pos) / ((b.t - a.t) / 1000); }
  if (Math.abs(v) > 2.6) { const K = FRIC[S.fric].k; r.mode = 'coast'; r.vel = clamp(v, -32, 32); r.limit = r.pos + clamp(r.vel / K, -6, 6); } else snapTo(i);
  liveOffSoon(); kick(); }
let raf = 0, lastT = 0;
function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(t) {
  const dt = Math.min(.05, Math.max(.001, (t - lastT) / 1000)); lastT = t; let active = false; const K = FRIC[S.fric].k;
  RG.forEach((r, i) => {
    if (r.mode === 'coast') { r.vel *= Math.exp(-K * dt); r.pos += r.vel * dt; const over = (r.vel > 0 && r.pos >= r.limit) || (r.vel < 0 && r.pos <= r.limit);
      if (Math.abs(r.vel) < 1.8 || over) { r.mode = 'snap'; r.sk = 15; r.target = Math.round(over ? r.limit : r.pos + r.vel * .07); } active = true; }
    else if (r.mode === 'snap') { r.pos += (r.target - r.pos) * (1 - Math.exp(-(r.sk || 16) * dt)); if (Math.abs(r.target - r.pos) < .004) { r.pos = r.target; r.mode = 'idle'; scheduleSettle(i); } else active = true; }
    else if (r.mode === 'drag' || r.mode === 'hold') active = true;
    const det = Math.round(r.pos); if (det !== r.lastDet) { r.lastDet = det; if (r.list.length) { click(i); if (liveRing === i) live(i); } }
    renderRing(i);
  });
  raf = active ? requestAnimationFrame(frame) : 0;
}
function scheduleSettle(i) { const r = RG[i]; clearTimeout(r.st); r.st = setTimeout(() => settle(i), 110); }
function settle(i) { const r = RG[i]; if (r.mode !== 'idle') return; const s = sel(i);
  if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length);
  const id = s ? s.id : null; if (id !== r.committed) { r.committed = id; if (i < 2) fillRings(i + 1); }
  commitView(); liveOffSoon(); }
function settleNow() {
  RG.forEach((r, i) => { if (r.mode !== 'idle') { r.pos = r.mode === 'snap' ? r.target : Math.round(r.pos); r.mode = 'idle'; r.lastDet = Math.round(r.pos); renderRing(i, true); } clearTimeout(r.st); });
  RG.forEach((r, i) => { const s = sel(i); if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length); const id = s ? s.id : null; if (id !== r.committed) { r.committed = id; if (i < 2) fillRings(i + 1); } }); }

/* ================= navigation ================= */
function setFocus(i) { S.focus = i; RG.forEach((r, k) => { r.g.classList.toggle('focus', k === i); r.g.classList.toggle('dim', S.variant === 'B' && k !== i); }); updateVerb(); }
function focusItem() { let f = S.focus; while (f > 0 && !sel(f)) f--; return sel(f) || NODES[S.frame]; }
function verbFor(it) { const t = tgt(it); if (!t) return '—'; if (it.ref) return 'Go to'; if (hasKids(t)) return 'Enter'; return 'Open'; }
function updateVerb() { const it = sel(S.focus); $('cverb').textContent = it ? verbFor(it) : '—'; }
function pressCenter(on) { $('cbtn').setAttribute('transform', on ? 'scale(.95)' : ''); }
function doSelect() {
  settleNow(); clunk(); setList(false);
  const it = sel(S.focus); if (!it) return toast('Nothing on this ring yet.');
  const t = tgt(it);
  if (it.ref) return jumpTo(it.ref, true);
  if (hasKids(t)) return enter(t);
  openArticle(t.id);
}
function snapshot() { return { frame: S.frame, p: RG.map(r => Math.round(r.mode === 'snap' ? r.target : r.pos)), focus: S.focus, art: S.art, shuffle: S.shuffle }; }
function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 80) S.hist.shift(); }
function restore(sn) { S.frame = sn.frame; S.shuffle = sn.shuffle; fillRings(0, sn.p); setFocus(sn.focus); commitView(true); if (sn.art) showArticle(sn.art); else hideArticle(); }
function enter(t) { pushHist(); S.frame = t.id; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); }
function placement(id) {
  const n = NODES[id]; if (!n) return null;
  const ch = chain(n), leaf = !hasKids(n), fi = Math.max(0, ch.length - (leaf ? 3 : 2)), pos = [0, 0, 0];
  for (let j = 0; j < 3 && fi + 1 + j < ch.length; j++) { const par = ch[fi + j], kids = kidsOfNode(par), idx = kids.findIndex(k => k.id === ch[fi + 1 + j].id); if (idx < 0) return null; pos[j] = idx; S.mem[par.id] = idx; }
  return { frame: ch[fi].id, focus: ch.length - 1 - (fi + 1) };
}
function jumpTo(id, push) { const pl = placement(id); if (!pl) return toast('Can’t reach that from here yet.'); if (push) pushHist();
  S.frame = pl.frame; S.shuffle = false; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); commitView(true); }
function shuffle() {
  settleNow(); setList(false);
  let w, pl = null; for (let t = 0; t < 30 && !pl; t++) { w = WORKS[(Math.random() * WORKS.length) | 0]; if ('w:' + w.id !== S.viewId) pl = placement(w.id); }
  if (!pl) return; pushHist(); clunk(); S.frame = pl.frame; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); S.shuffle = true;
  RG.forEach((r, i) => { const tp = r.pos; r.pos = tp - (4 + i * 2) - Math.round(Math.random() * 3); r.lastDet = Math.round(r.pos); animateTo(i, tp, 5.5 + i); });
  flashBtn('bShuf');
}
function back() {
  if ($('sheet').classList.contains('on')) return closeSheet();
  if (S.list) return setList(false);
  settleNow(); if (S.hist.length) { clunk(); restore(S.hist.pop()); } else toast('This is where your tour began.');
}
function step(d) { const i = S.focus, r = RG[i]; if (!r.list.length) return; setFocus(i); S.shuffle = false;
  animateTo(i, Math.round(r.mode === 'snap' ? r.target : r.pos) + d, 14); live(i); liveOffSoon(); }

/* ================= screen ================= */
let paneCur = 'paneA';
const lvlName = t => ({ root: 'Collection', era: 'Collection area', move: 'Movement', artist: 'Artist', work: 'Artwork', facet: 'Facet', chan: 'Tunnel' }[t.kind] || '');
function imgNote(w) { return IMG[w.id] ? '<span class="pill">The Met · Open Access</span>' : '<span class="pill warn">Colour study · image pending</span>'; }
function screenHTML(it) {
  const t = tgt(it);
  if (!t) return '<div class="txt"><h3>Nothing here yet</h3></div>';
  if (t.kind === 'work') {
    const fr = t.fr, shape = (t.sh === 'land' || t.sh === 'sea' || t.sh === 'room') ? 'land' : 'port';
    const by = t.artist ? t.artist.n : (t.move ? t.move.n : '');
    const fw = shape === 'land' ? 52 : null;
    return `<div class="wall"><div class="spot"></div><div class="frame ${fr} ${shape}"><img class="kb" src="${imgOf(t)}" alt=""></div>
      <div class="label" style="left:${shape === 'land' ? 'calc(52% + 28px)' : 'calc(43% + 10px)'}">${S.shuffle ? '<span class="pill" style="background:#2a7fe0;border-color:#2a7fe0">Shuffle</span>' : ''}<h3>${esc(t.n)}</h3><div class="a">${esc(by)}</div><div class="t">${esc(t.dt)} · ${esc(t.m)}</div>${imgNote(t)}</div></div>`;
  }
  if (t.kind === 'facet' || t.kind === 'chan') {
    const w = t.work, hero = `<img class="bgart kb" src="${imgOf(w)}" alt="">`;
    if (t.kind === 'chan') return `<div class="tunnel">${[0, .6, 1.2, 1.8].map(d => `<i style="animation-delay:${d}s"></i>`).join('')}</div><div class="txt" style="background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.85))"><div class="k">Tunnel to another channel</div><h3>${esc(t.chan)} → ${esc(w.pl)}, ${esc(w.co)}</h3><p>This channel opens later. Turn the inner ring for works linked to this place.</p></div>`;
    const body = { story: w.s, look: w.lk, make: TECH[famOf(w.m)] + ' This work: ' + w.m + '.', era: 'Works made closest in time to ' + w.dt + ', from anywhere in the collection.', place: w.pl + ', ' + w.co + '. Other works from ' + w.co + ' are linked here, plus a tunnel to TravelSpin.', artist: 'Other works by ' + (w.artist ? w.artist.n : '') + ' in this tour.' }[t.fk];
    return hero + `<div class="txt"><div class="k">${esc(t.n.split(' · ')[0])} · ${esc(w.n)}</div><p>${esc(body)}</p></div>`;
  }
  const hero = firstWork(t), nW = countWorks(t), nA = countArtists(t);
  const sub = t.kind === 'era' ? t.range + ' · ' + t.dept : t.kind === 'artist' ? t.life + ' · ' + t.nat : t.kind === 'move' ? t.line : '5,000 years · ' + ART.OPEN_ACCESS + ' open-access images';
  return (hero ? `<img class="bgart kb" src="${imgOf(hero)}" alt="">` : '') + `<div class="shadeL"></div><div class="card"><div class="k">${esc(lvlName(t))}${S.shuffle ? ' · Shuffle' : ''}</div><h2>${esc(t.n)}</h2><div class="s">${esc(sub)}</div>
    <div class="m"><span class="pill">${nW} work${nW === 1 ? '' : 's'}</span>${nA ? `<span class="pill">${nA} artist${nA === 1 ? '' : 's'}</span>` : ''}${t.kind === 'artist' ? `<span class="pill">${esc(t.line)}</span>` : ''}</div></div>`;
}
function commitView(force) {
  const it = focusItem(), t = tgt(it), vid = (t ? (t.kind === 'work' ? 'w:' : '') + t.id : 'x') + (S.shuffle ? '#s' : '');
  updateBar(); updateVerb(); idleStrip();
  if (!force && vid === S.viewId) return; S.viewId = vid;
  const next = paneCur === 'paneA' ? 'paneB' : 'paneA';
  $(next).innerHTML = screenHTML(it); $(next).classList.add('on'); $(paneCur).classList.remove('on'); paneCur = next;
  if (S.list) renderList();
}
function updateBar() {
  const ch = chain(NODES[S.frame]).slice(1).map(n => n.n); $('spath').textContent = ch.length ? ch.join(' › ') : 'The Met collection';
  const depth = chain(NODES[S.frame]).length - 1 + S.focus + 1; $('sdots').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= depth ? 'on' : ''}"></i>`).join('');
}
let liveRing = -1, liveT = 0;
function live(i) {
  clearTimeout(liveT); liveRing = i; const r = RG[i], N = r.list.length, it = selAt(i, r.lastDet), t = tgt(it);
  $('strip').classList.add('live'); $('stripD').style.background = r.col;
  $('stripN').textContent = t ? (it.portal ? '→ ' : '') + t.n : 'Nothing deeper here';
  $('stripC').textContent = N ? (mod(r.lastDet, N) + 1) + ' of ' + N : '';
  if (S.list) renderList();
}
function idleStrip() {
  if (liveRing >= 0) return; const r = RG[S.focus], it = sel(S.focus), t = tgt(it), N = r.list.length;
  $('strip').classList.remove('live'); $('stripD').style.background = r.col;
  $('stripN').textContent = t ? r.name + ' ring · ' + t.n : r.name + ' ring';
  $('stripC').textContent = N ? (mod(Math.round(r.pos), N) + 1) + ' of ' + N : '';
}
function liveOffSoon() { clearTimeout(liveT); liveT = setTimeout(() => { if (G.size) return liveOffSoon(); liveRing = -1; idleStrip(); }, 1000); }
function setList(on) { S.list = on; $('list').classList.toggle('on', on); $('dUp').classList.toggle('on', on); if (on) renderList(); }
function renderList() {
  const i = S.focus, r = RG[i], N = r.list.length, cur = N ? mod(Math.round(r.mode === 'snap' ? r.target : r.pos), N) : 0;
  const par = i === 0 ? NODES[S.frame] : sel(i - 1);
  $('listHd').textContent = (tgt(par) || {}).n + ' · ' + r.name + ' ring';
  const rowsH = $('list').clientHeight - 26, vis = Math.max(3, Math.floor(rowsH / 32)), start = clamp(cur - Math.floor(vis / 2), 0, Math.max(0, N - vis));
  $('listRows').innerHTML = r.list.slice(start, start + vis).map((it, k) => { const t = tgt(it), idx = start + k;
    const sub = t.kind === 'work' ? t.dt : t.kind === 'artist' ? t.life : t.kind === 'era' ? t.range : it.portal ? 'linked' : '';
    return `<div class="r ${idx === cur ? 'on' : ''}" data-i="${idx}"><span>${it.portal ? '→ ' : ''}${esc(t.n)}</span><small>${esc(sub)}</small></div>`; }).join('');
  $('listRows').querySelectorAll('.r').forEach(el => el.onclick = () => { const d = +el.dataset.i - cur; if (d) animateTo(i, Math.round(r.pos) + d, 12); else doSelect(); });
}

/* ================= article (Open) ================= */
function chipsFor(items) { return `<div class="chips">${items.map(it => { const t = tgt(it); return `<button data-go="${esc(t.id)}"><svg viewBox="-17 -17 34 34">${iconSVG(specOf(it), 15.5, '#9aa0a8')}</svg>${esc(t.n)}</button>`; }).join('')}</div>`; }
function showArticle(id) {
  const t = NODES[id]; S.art = id; let html = '';
  if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan') {
    const w = t.work || t, f = facets(w), by = w.artist ? w.artist.n + ' (' + w.artist.nat + ', ' + w.artist.life + ')' : (w.move ? w.move.n : '');
    const nearF = f.find(x => x.fk === 'era'), artF = f.find(x => x.fk === 'artist'), placeF = f.find(x => x.fk === 'place');
    html = `<div class="hero"><img class="bg" src="${imgOf(w)}" alt=""><img class="full ${w.fr === 'gilt' ? 'gilt' : ''}" src="${imgOf(w)}" alt="${esc(w.n)}"></div>
      <div class="body"><div class="k">${esc(w.era.n)} · ${esc(w.move ? w.move.n : '')}</div><h1>${esc(w.n)}</h1><p class="meta">${esc(by)}<br>${esc(w.dt)} · ${esc(w.m)} · ${esc(w.pl)}, ${esc(w.co)}</p>
      <h4>Story</h4><p>${esc(w.s)}</p><h4>Look closer</h4><p>${esc(w.lk)}</p><h4>Medium & making</h4><p>${esc(TECH[famOf(w.m)])}</p>
      ${artF ? '<h4>More by this artist</h4>' + chipsFor(artF.c) : ''}<h4>Same era, across the collection</h4>${chipsFor(nearF.c.slice(0, 6))}
      <h4>Made in ${esc(w.pl)}</h4>${chipsFor(placeF.c.filter(x => x.ref).slice(0, 6))}<p class="credit">TravelSpin tunnel to ${esc(w.pl)}: channel coming later.</p>
      <p class="credit">Collection: The Metropolitan Museum of Art (${esc(w.era.dept)}). ${IMG[w.id] ? 'Image: The Met Open Access (CC0).' : 'Image shown is an ArtSpin colour study, not the artwork. The Met’s open-access photograph will replace it.'} Text: ArtSpin editorial summary, to be fact-checked before publication.</p></div>`;
  }
  $('article').innerHTML = `<button class="ib close" id="aClose" aria-label="Close">${svgI('down')}</button>` + html;
  $('article').scrollTop = 0; $('article').classList.add('on'); $('aClose').onclick = back;
  $('article').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pushHist(); hideArticle(); jumpTo(b.dataset.go, false); });
}
function hideArticle() { S.art = null; $('article').classList.remove('on'); }
function openArticle(id) {
  const t = NODES[id];
  if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan') { pushHist(); showArticle(id); return; }
  // levels above a work: Open shows the list on the screen instead of a page
  setList(true); toast('Turn the ring or tap a row. Select to go in.');
}

/* ================= sheets ================= */
function openSheet(h) { $('sheet').innerHTML = '<div class="grab"></div>' + h; $('sheet').classList.add('on'); $('scrim').classList.add('on'); }
function closeSheet() { $('sheet').classList.remove('on'); $('scrim').classList.remove('on'); }
$('scrim').onclick = closeSheet;
const VAR = { A: ['Radial zones', 'Touch the ring you want and turn it. Zones reach past the visible edges; a touch near a boundary waits for your movement before choosing.'],
  B: ['Focus + lock', 'Tap a ring to focus it, then turn from anywhere on the wheel.'],
  C: ['Short stroke', 'Touch a ring’s zone and slide a short way; every ring clicks once per 30 px.'] };
function settingsSheet() {
  openSheet(`<h2>Instrument</h2><h3>Ergonomic variant</h3>${Object.entries(VAR).map(([k, v]) => `<button class="row ${k === S.variant ? 'on' : ''}" data-v="${k}"><span class="ck"></span><span class="t"><b>${k} · ${v[0]}</b><span>${v[1]}</span></span></button>`).join('')}
    <h3>Resistance</h3><div class="opts">${FRIC.map((f, i) => `<button data-f="${i}" class="${i === S.fric ? 'on' : ''}">${f.n}</button>`).join('')}</div>
    <h3>Controls</h3><p class="note">Left: Back (exact previous position) and Shuffle (random discovery). Right thumb pad: ▲ List shows the focused ring as a menu on the screen, ◀ ▶ step one item, ▼ Open shows the full artwork page. Centre: Select goes deeper.</p>
    <h3>About ${VERSION}</h3><p class="note">ArtSpin: a tour of The Met’s collection, ${WORKS.length} works by ${Object.values(NODES).filter(n => n.kind === 'artist').length} named artists across ${ART.ERAS.length} collection areas. Until Met open-access images are loaded, each screen shows a labelled colour study. Texts are AI-drafted summaries to fact-check. Not affiliated with or endorsed by The Met.</p>`);
  $('sheet').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { setVariant(b.dataset.v); settingsSheet(); });
  $('sheet').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.fric = +b.dataset.f; store.set('fric', S.fric); settingsSheet(); });
}
function setVariant(v) { S.variant = v; store.set('variant', v); document.querySelectorAll('#varSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); setFocus(S.focus); toast(v + ' · ' + VAR[v][0] + ': ' + VAR[v][1], 4000); }
function setSound(on) { S.sound = on; store.set('sound', on); $('sndBtn').innerHTML = svgI(on ? 'son' : 'soff'); if (on) { audioInit(); click(1, true); } }
let toT = 0; function toast(m, ms) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), ms || 2800); }
function flashBtn(id) { $(id).classList.add('on'); setTimeout(() => $(id).classList.remove('on'), 500); }

/* ================= boot sequence ================= */
function boot() {
  const b = $('boot'), num = $('bootNum'), img = $('bootImg'), fl = $('bootFlash'); let done = false;
  const finish = () => { if (done) return; done = true; b.classList.add('off'); setTimeout(() => b.remove(), 600); };
  b.onclick = finish; const t0 = performance.now();
  (function count(t) { const k = clamp((t - t0) / 1300, 0, 1), e = 1 - Math.pow(1 - k, 3); num.textContent = Math.round(492000 * e).toLocaleString('en-US') + (k >= 1 ? '+' : ''); if (k < 1 && !done) requestAnimationFrame(count); })(t0);
  const picks = WORKS.slice().sort(() => Math.random() - .5).slice(0, 7); let i = 0;
  setTimeout(function flick() { if (done) return; if (i >= picks.length) return setTimeout(finish, 250);
    const w = picks[i++]; img.src = imgOf(w); img.style.opacity = 1; fl.textContent = w.n + (w.artist ? ' · ' + w.artist.n : ''); fl.style.opacity = 1; click(i % 3); setTimeout(flick, 140 + i * 16); }, 1350);
}

/* ================= wiring ================= */
function layout() {
  const W = Math.min(window.innerWidth, 460), H = window.innerHeight;
  const SH = clamp(Math.round(H * .33), 196, 300), D = clamp(Math.min(W - 44, H - 44 - SH - 18 - 164), 228, 380);
  document.documentElement.style.setProperty('--SH', SH + 'px'); document.documentElement.style.setProperty('--D', D + 'px'); measure();
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 200));
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
$('bBack').onclick = back; $('bShuf').onclick = () => { if (!S.art) shuffle(); };
$('dUp').onclick = () => setList(!S.list); $('dLt').onclick = () => step(-1); $('dRt').onclick = () => step(1);
$('dDn').onclick = () => { settleNow(); const it = sel(S.focus), t = tgt(it); if (!t) return; if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan') { setList(false); pushHist(); showArticle(t.id); } else openArticle(t.id); };
$('setBtn').onclick = settingsSheet; $('sndBtn').onclick = () => setSound(!S.sound);
document.querySelectorAll('#varSeg button').forEach(b => b.onclick = () => setVariant(b.dataset.v));
window.addEventListener('keydown', e => {
  const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) step(m);
  if (e.key === 'ArrowUp') setList(!S.list); if (e.key === 'ArrowDown') $('dDn').onclick();
  if (e.key === '1' || e.key === '2' || e.key === '3') setFocus(+e.key - 1);
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSelect(); } if (e.key === 'Backspace' || e.key === 'Escape') back(); if (e.key === 's') shuffle();
});
buildWheel(); layout(); setSound(S.sound);
document.querySelectorAll('#varSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.variant));
// opening position: 19th-Century Europe › Post-Impressionism › Vincent van Gogh (focus inner)
const iE = ART.ERAS.findIndex(e => e.id === 'c19'); S.mem.root = iE; S.mem.c19 = NODES.c19.c.findIndex(m => m.id === 'postimp'); S.mem.postimp = 0;
fillRings(0); setFocus(2); commitView(true); boot();
window.__as = { S, RG, sel, NODES, WORKS, kidsOfNode, doSelect, back, shuffle, jumpTo, setVariant, step, VERSION };
}
