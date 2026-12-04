/* MindSpin instrument engine v0.1.0 — three independent rings + centre Select.
   Layers kept separate: content graph (NS_CONTENT) / navigation state (S) / ring geometry + gesture (RG, G) / skin (CSS) / viewport. */
{
const C = window.NS_CONTENT, $ = id => document.getElementById(id);
const VERSION = 'v0.1.0';
const store = { get(k, d) { try { const v = localStorage.getItem('ms_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ms_' + k, JSON.stringify(v)); } catch (e) {} } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================= content graph ================= */
const NODES = {};
function reg(n, parent) { if (!n || typeof n === 'string') return; NODES[n.id] = n; if (parent && n.parent == null) n.parent = parent.id; (n.c || []).forEach(ch => reg(ch, n)); }
NODES.root = C.ROOT; C.ROOT.parent = null;
C.ROOT.fixed.forEach(n => reg(n, C.ROOT));
Object.values(C.edNodes).forEach(e => { reg(e.nat, C.ROOT); reg(e.loc, C.ROOT); });
const CODECOL = {};
Object.values(NODES).forEach(n => { if (n.ic && n.ic.startsWith('cr:')) { const [c1, , code] = n.ic.slice(3).split(','); CODECOL[code] = CODECOL[code] || c1; } });

const S = { frame: 'root', focus: 2, ed: store.get('ed', 'nyc'), variant: store.get('variant', 'A'), sound: store.get('sound', true),
  fric: store.get('fric', 1), art: null, exp: false, disc: false, mem: {}, hist: [], recent: [], viewId: null };

const relCache = {};
function kidsOfNode(n) {
  if (!n) return [];
  if (n.id === 'root') return C.ROOT.fixed.map(x => x === 'NAT' ? C.edNodes[S.ed].nat : x === 'LOC' ? C.edNodes[S.ed].loc : x);
  if (n.ref) return kidsOfNode(NODES[n.ref]);
  if (n.c && n.c.length) return n.c;
  if (n.empty) return [];
  if (relCache[n.id]) return relCache[n.id];
  let ids = n.rel;
  if (!ids) { const P = NODES[n.parent], GP = P && NODES[P.parent]; ids = GP ? kidsOfNode(GP).filter(k => k !== P && !k.empty).slice(0, 6).map(k => k.ref || k.id) : []; }
  return (relCache[n.id] = ids.filter(t => NODES[t] && t !== n.id).map(t => ({ id: 'rel:' + n.id + ':' + t, ref: t, portal: true })));
}
const tgt = it => it && it.ref ? NODES[it.ref] : it;
function storyOf(it) {
  const find = t => { if (!t) return null; if (t.s) return { node: t, s: t.s }; for (const ch of (t.c || [])) { const r = find(ch); if (r) return r; } return null; };
  return find(tgt(it));
}
function chain(n) { const out = []; while (n) { out.unshift(n); n = n.parent ? NODES[n.parent] : null; } return out; }
const hasKids = t => t && ((t.c && t.c.length) || t.id === 'root');

/* ================= icons ================= */
const P = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.5 3.2 14.5 0 18M12 3c-3.2 3.5-3.2 14.5 0 18"/>',
  flag: '<path d="M5 21V4M5 4h12l-2.5 4 2.5 4H5"/>', pin: '<path d="M12 21s-6-6.4-6-11a6 6 0 0 1 12 0c0 4.6-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  chart: '<path d="M4 19h16M5 15l4-4 3 3 6-7"/><path d="M15 7h3v3"/>', chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.6l3.7 2.7-1.4 4.4H9.7l-1.4-4.4zM12 7.6V3.2M15.7 10.3l4.1-1.3M14.3 14.7l2.5 3.5M9.7 14.7l-2.5 3.5M8.3 10.3L4.2 9"/>',
  film: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M7 7l2 4M12 7l2 4M17 7l2 4M3 7l3-3.5 15 0"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.4-1-2.4 1-1.6 2-1.6h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  front: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12h7M7 15h4"/>',
  trophy: '<path d="M8 4h8v4a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3.5 4M16 6h3a3 3 0 0 1-3.5 4M12 12v4M9 20h6M10 16h4v4"/>',
  table: '<path d="M4 6h16M4 10h16M4 14h16M4 18h16M9 4v16"/>', results: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M12 6v12M6.5 10v4M15.5 10h2v4h-2z"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  stadium: '<ellipse cx="12" cy="9" rx="9" ry="3.5"/><path d="M3 9v6c0 2 4 3.5 9 3.5s9-1.5 9-3.5V9M12 12.5v6"/>', career: '<path d="M4 19h4v-4h4v-4h4V7h4"/><path d="M17 4h3v3"/>',
  goal: '<path d="M3 19V7h18v12"/><path d="M3 11h18M3 15h18M8 7v12M13 7v12M18 7v12" opacity=".55"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  coach: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/>', swap: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
  basketball: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/>',
  tennis: '<circle cx="12" cy="12" r="9"/><path d="M5.5 5.8c3.8 3 3.8 9.4 0 12.4M18.5 5.8c-3.8 3-3.8 9.4 0 12.4"/>',
  flagck: '<path d="M5 21V4h14v9H5"/><path d="M5 4h3.5v3H5zM12 4h3.5v3H12zM8.5 7H12v3H8.5zM15.5 7H19v3h-3.5zM5 10h3.5v3H5zM12 10h3.5v3H12z" fill="currentColor" stroke="none"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  back: '<path d="M10 6l-6 6 6 6M4 12h16"/>', index: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  read: '<path d="M3 5h6a3 3 0 0 1 3 2 3 3 0 0 1 3-2h6v14h-6a2 2 0 0 0-3 1 2 2 0 0 0-3-1H3zM12 7v13"/>',
  son: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', soff: '<path d="M4 10v4h4l5 4V6L8 10zM17 9.5l5 5M22 9.5l-5 5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  close: '<path d="M6 9l6 6 6-6"/>', link: '<path d="M10 14l4-4M8.5 11.5l-2 2a3 3 0 0 0 4 4l2-2M15.5 12.5l2-2a3 3 0 0 0-4-4l-2 2"/>',
  chev: '<path d="M7 10l5 5 5-5"/>', leaf: '<path d="M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7"/>', bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  building: '<path d="M4 21V7l6-3v17M10 21h10V10H10M13 13h1M16 13h1M13 16h1M16 16h1"/>', train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/>',
  house: '<path d="M4 11l8-7 8 7v9H4zM10 20v-5h4v5"/>', cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', book: '<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z"/>'
};
const svgI = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
const lum = c => { const n = parseInt(c.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
function flagBody(f, r) {
  const R = r, rect = (x, y, w, h, c) => `<rect x="${x * R}" y="${y * R}" width="${w * R}" height="${h * R}" fill="${c}"/>`;
  if (f === 'nor') return rect(-1, -1, 2, 2, '#BA0C2F') + rect(-.55, -1, .5, 2, '#fff') + rect(-1, -.25, 2, .5, '#fff') + rect(-.43, -1, .26, 2, '#00205B') + rect(-1, -.13, 2, .26, '#00205B');
  if (f === 'eng') return rect(-1, -1, 2, 2, '#fff') + rect(-.16, -1, .32, 2, '#CF081F') + rect(-1, -.16, 2, .32, '#CF081F');
  if (f === 'esp') return rect(-1, -1, 2, 2, '#AA151B') + rect(-1, -.5, 2, 1, '#F1BF00');
  if (f === 'arg') return rect(-1, -1, 2, 2, '#75AADB') + rect(-1, -.34, 2, .68, '#fff') + `<circle r="${.16 * R}" fill="#F6B40E"/>`;
  if (f === 'usa') { let s = ''; for (let i = 0; i < 7; i++) s += rect(-1, -1 + i * 2 / 7, 2, 1 / 7, '#B31942'); return rect(-1, -1, 2, 2, '#fff') + s + rect(-1, -1, 1, 1, '#0A3161'); }
  return rect(-1, -1, 2, 2, '#335');
}
let clipN = 0;
function iconSVG(spec, r, rc) {
  spec = spec || 'i:front';
  const ix = spec.indexOf(':'), kind = spec.slice(0, ix), rest = spec.slice(ix + 1);
  if (kind === 'cr') {
    const [c1, c2, code] = rest.split(',');
    const fs = code.length <= 1 ? r * 1.0 : code.length === 2 ? r * .78 : code.length === 3 ? r * .6 : r * .5;
    return `<circle r="${r}" fill="${c1}" stroke="${c2}" stroke-width="2.2"/><circle r="${r - 3.6}" fill="none" stroke="${c2}" stroke-opacity=".45" stroke-width="1"/><text text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="800" font-family="Inter,system-ui,sans-serif" fill="${lum(c1) > .62 ? '#16201a' : '#ffffff'}" letter-spacing="-.2">${esc(code)}</text>`;
  }
  if (kind === 'pl') {
    const [c1, c2, lab] = rest.split(',');
    return `<circle r="${r}" fill="#0b1f15" stroke="${c1}" stroke-width="2.6"/><path d="M${-r * .62} ${r * .52} A ${r * .82} ${r * .82} 0 0 0 ${r * .62} ${r * .52}" stroke="${c2}" stroke-width="2" fill="none" opacity=".8"/><text text-anchor="middle" dominant-baseline="central" font-size="${(lab.length > 1 ? r * .78 : r * .92).toFixed(1)}" font-weight="800" font-family="Inter,system-ui,sans-serif" fill="#fff" y="-1">${esc(lab)}</text>`;
  }
  if (kind === 'fl') {
    const id = 'fc' + (++clipN);
    return `<clipPath id="${id}"><circle r="${r}"/></clipPath><g clip-path="url(#${id})">${flagBody(rest, r)}</g><circle r="${r}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6"/>`;
  }
  const sc = (r * 1.22 / 24).toFixed(3);
  return `<circle r="${r}" fill="rgba(3,14,9,.6)" stroke="${rc || '#e8b061'}" stroke-opacity=".7" stroke-width="1.4"/><g transform="translate(${-r * .61},${-r * .61}) scale(${sc})" fill="none" stroke="#f1e6cf" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[rest] || P.front}</g>`;
}
const iconOf = it => (tgt(it) || {}).ic;

/* ================= audio + haptics ================= */
let AC = null, NOISE = null, lastClick = 0;
function audioInit() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    if (!AC) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      AC = new A(); const n = Math.floor(AC.sampleRate * .03); NOISE = AC.createBuffer(1, n, AC.sampleRate);
      const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
      const sil = AC.createBufferSource(); sil.buffer = AC.createBuffer(1, 1, 22050); sil.connect(AC.destination); sil.start(0);
    }
    if (AC.state !== 'running') AC.resume().catch(() => {});
  } catch (e) {}
}
['touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, audioInit, { passive: true }));
function click(ring, strong) {
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(strong ? 12 : 4); } catch (e) {}
  if (!S.sound || !AC || AC.state !== 'running') return;
  const t = AC.currentTime; if (t - lastClick < .024 && !strong) return; lastClick = t;
  const src = AC.createBufferSource(); src.buffer = NOISE;
  const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = [1700, 2600, 3600][ring] || 2000; f.Q.value = 3.5;
  const g = AC.createGain(); g.gain.setValueAtTime(strong ? 1.6 : 1.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .035);
  src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t); src.stop(t + .05);
}
function clunk() {
  click(0, true);
  if (!S.sound || !AC || AC.state !== 'running') return;
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .09);
  g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .14);
}

/* ================= wheel geometry ================= */
const RG = [
  { name: 'Outer', col: '#e8b061', r0: 142, r1: 178, rc: 160, slots: 12, ir: 15.5 },
  { name: 'Middle', col: '#9fd3a6', r0: 101, r1: 139, rc: 120, slots: 10, ir: 14.5 },
  { name: 'Inner', col: '#f1e6cf', r0: 58, r1: 98, rc: 78, slots: 8, ir: 13.5 }];
RG.forEach(r => Object.assign(r, { step: 360 / r.slots, pos: 0, vel: 0, mode: 'idle', target: 0, list: [], key: null, lastDet: 0, els: [], committed: null, st: 0, drawn: null }));
const ZB = [57, 99.5, 140], ZMAX = 244, CENTER_R = 54;
const FRIC = [{ n: 'Light', k: 2.3, a: .2 }, { n: 'Medium', k: 3.6, a: .34 }, { n: 'Firm', k: 5.6, a: .5 }];
const ann = (a, b) => `M${b} 0A${b} ${b} 0 1 0 ${-b} 0A${b} ${b} 0 1 0 ${b} 0ZM${a} 0A${a} ${a} 0 1 1 ${-a} 0A${a} ${a} 0 1 1 ${a} 0Z`;

function buildWheel() {
  const W = $('wheel');
  let h = `<defs>
    <radialGradient id="gBase" r=".5"><stop offset=".86" stop-color="#02100a"/><stop offset=".97" stop-color="#2b4a35"/><stop offset="1" stop-color="#0a1f14"/></radialGradient>
    <radialGradient id="g0" r=".5"><stop offset=".78" stop-color="#3a2f1a"/><stop offset=".86" stop-color="#5a4724"/><stop offset=".97" stop-color="#2a2112"/></radialGradient>
    <radialGradient id="g1" r=".5"><stop offset=".72" stop-color="#1d4a33"/><stop offset=".9" stop-color="#143826"/></radialGradient>
    <radialGradient id="g2" r=".5"><stop offset=".55" stop-color="#2d5e45"/><stop offset=".99" stop-color="#1b4430"/></radialGradient>
    <radialGradient id="gC" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6d79c"/><stop offset=".45" stop-color="#c9954a"/><stop offset="1" stop-color="#5e4220"/></radialGradient>
    <linearGradient id="gGl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".02"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
  </defs><circle r="187" fill="url(#gBase)"/><circle r="181" fill="#03110a"/>`;
  RG.forEach((r, i) => {
    let tex = '';
    if (i === 0) for (let k = 0; k < 64; k++) tex += `<g transform="rotate(${k * 5.625})"><circle cy="${-r.r1 + 4.2}" r="3.6" fill="#1a130a"/><circle cx="-.9" cy="${-r.r1 + 3.3}" r="1.6" fill="#e2c48a" opacity=".32"/></g>`;
    if (i === 1) for (let k = 0; k < 48; k++) { const a = k * 7.5; tex += `<g transform="rotate(${a})"><circle cy="${-r.r0 - 5}" r="2" fill="#0a2016"/><circle cy="${-r.r0 - 5.6}" r="1.1" fill="#bfe6c5" opacity=".28"/><circle cy="${-r.r1 + 5}" r="2" fill="#0a2016"/><circle cy="${-r.r1 + 4.4}" r="1.1" fill="#bfe6c5" opacity=".28"/></g>`; }
    if (i === 2) for (let k = 0; k < 40; k++) { const a = k * 9; tex += `<g transform="rotate(${a})" stroke="#0c2519" stroke-width="2.2" stroke-linecap="round"><path d="M-2.5 ${-r.r0 - 2}l5 ${-6}M-2.5 ${-r.r1 + 8}l5 ${-6}"/></g><g transform="rotate(${a + 4.5})" stroke="#e7f3e8" stroke-opacity=".18" stroke-width="1.1"><path d="M2.5 ${-r.r0 - 2}l-5 ${-6}M2.5 ${-r.r1 + 8}l-5 ${-6}"/></g>`; }
    h += `<g class="ring" id="ring${i}"><path class="band" fill-rule="evenodd" d="${ann(r.r0, r.r1)}" fill="url(#g${i})"/>
      <circle r="${r.r1 - .7}" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="1.2"/><circle r="${r.r0 + .7}" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="1.4"/>
      <g class="tex">${tex}</g><g class="hl" fill="none" stroke="${r.col}" stroke-width="2.4"><circle r="${r.r1 - 1.3}"/><circle r="${r.r0 + 1.3}"/></g><g class="icons"></g></g>`;
  });
  h += `<rect x="-25" y="-179" width="50" height="124" rx="25" fill="url(#gGl)" stroke="rgba(232,176,97,.6)" stroke-width="1.4" pointer-events="none"/>
    <path d="M-9 -189 L9 -189 L0 -177Z" fill="#e8b061"/>
    <g id="cbtn"><circle r="${CENTER_R + 3}" fill="#02100a"/><circle r="${CENTER_R}" fill="url(#gC)"/><circle r="${CENTER_R - 7}" fill="none" stroke="rgba(255,240,210,.35)" stroke-width="1"/>
      <text y="-4" text-anchor="middle" font-family="'Source Serif 4',Georgia,serif" font-weight="650" font-size="19" fill="#21160a">Select</text>
      <text id="cverb" y="16" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="12" fill="#3b2810">Enter</text></g>`;
  W.innerHTML = h;
  RG.forEach((r, i) => {
    r.g = $('ring' + i); r.tex = r.g.querySelector('.tex'); const ic = r.g.querySelector('.icons');
    for (let j = 0; j <= r.slots; j++) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('class', 'ico'); ic.appendChild(e); r.els.push(e); }
  });
}

function dispPos(r) { const a = FRIC[S.fric].a; return r.pos - a * Math.sin(2 * Math.PI * r.pos) / (2 * Math.PI); }
function renderRing(i, force) {
  const r = RG[i], dp = dispPos(r);
  if (!force && r.drawn === dp) return; r.drawn = dp;
  r.tex.setAttribute('transform', `rotate(${(dp * r.step).toFixed(2)})`);
  const N = r.list.length, base = Math.round(r.pos), half = Math.floor(r.slots / 2);
  for (let j = 0; j <= r.slots; j++) {
    const el = r.els[j], k = base - half + j;
    if (!N) { el.style.display = 'none'; continue; }
    el.style.display = '';
    const it = r.list[mod(k, N)], key = it.id + (k === base ? '*' : '');
    if (el._k !== key) { el.innerHTML = iconSVG(iconOf(it), r.ir, r.col) + (it.portal ? `<circle cx="${r.ir * .72}" cy="${-r.ir * .72}" r="4.2" fill="#e8b061" stroke="#02100a" stroke-width="1.2"/>` : ''); el._k = key; }
    const ang = (dp - k) * r.step, op = clamp((182 - Math.abs(ang)) / 22, 0, 1);
    el.setAttribute('transform', `rotate(${ang.toFixed(2)}) translate(0 ${-r.rc}) rotate(${(-ang).toFixed(2)})${k === base ? ' scale(1.16)' : ''}`);
    el.style.opacity = op;
  }
}
const selAt = (i, p) => { const r = RG[i]; return r.list.length ? r.list[mod(Math.round(p == null ? r.pos : p), r.list.length)] : null; };
const sel = i => selAt(i);

/* lists for rings from..2: ring i's parent is the frame (i=0) or ring i-1's selection */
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

/* ================= gestures ================= */
const pad = $('pad'), G = new Map();
let geo = { cx: 0, cy: 0, s: 1 };
function measure() { const b = $('wheel').getBoundingClientRect(); geo = { cx: b.left + b.width / 2, cy: b.top + b.height / 2, s: b.width / 380 }; }
function polar(e) { const x = (e.clientX - geo.cx) / geo.s, y = (e.clientY - geo.cy) / geo.s; return { x, y, r: Math.hypot(x, y), a: Math.atan2(x, -y) * 180 / Math.PI }; }
function zone(r) { if (r < ZB[0]) return 'c'; if (r < ZB[1]) return 2; if (r < ZB[2]) return 1; if (r < ZMAX) return 0; return null; }
const nearZone = r => { const z = zone(r); return z === 'c' ? 2 : z == null ? 0 : z; };

pad.addEventListener('pointerdown', e => {
  audioInit(); measure();
  const p = polar(e), z = zone(p.r); if (z === null) return;
  e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (_) {}
  const g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), p0: p, lastA: p.a, lx: e.clientX, ly: e.clientY, z, ring: null, pending: false, moved: false, samples: [] };
  if (S.variant === 'B') g.ring = S.focus;
  else if (z !== 'c') { if (ZB.some(b => Math.abs(p.r - b) < 9)) g.pending = true; else g.ring = z; }
  if (g.ring != null) grab(g.ring);
  if (z === 'c') pressCenter(true);
  G.set(e.pointerId, g);
});
pad.addEventListener('pointermove', e => {
  const g = G.get(e.pointerId); if (!g) return;
  const p = polar(e), dist = Math.hypot(e.clientX - g.x0, e.clientY - g.y0);
  if (!g.moved && dist > 9) {
    g.moved = true; if (g.z === 'c') pressCenter(false);
    if (g.pending) { g.ring = nearZone(p.r); g.pending = false; grab(g.ring); }
    if (g.ring != null) { setFocus(g.ring); RG[g.ring].mode = 'drag'; S.disc = false; showBubble(g.ring); }
  }
  if (!g.moved || g.ring == null) { g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY; return; }
  const r = RG[g.ring]; let d = 0;
  if (S.variant === 'C') {
    const dx = e.clientX - g.lx, dy = e.clientY - g.ly, rr = Math.max(p.r, 1);
    d = (dx * (-p.y / rr) + dy * (p.x / rr)) / 30;
  } else {
    if (p.r < 26) { g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY; return; }
    let da = p.a - g.lastA; if (da > 180) da -= 360; if (da < -180) da += 360; d = da / r.step;
  }
  r.pos += d; g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY;
  const t = performance.now(); g.samples.push({ t, pos: r.pos }); while (g.samples.length > 2 && t - g.samples[0].t > 120) g.samples.shift();
  kick();
});
function endPointer(e) {
  const g = G.get(e.pointerId); if (!g) return; G.delete(e.pointerId);
  if (g.z === 'c') pressCenter(false);
  const dt = performance.now() - g.t0;
  if (!g.moved) { if (dt < 650 && e.type === 'pointerup') tap(g); else if (g.ring != null) snapTo(g.ring); return; }
  if (g.ring == null) return;
  release(g.ring, g.samples);
}
pad.addEventListener('pointerup', endPointer); pad.addEventListener('pointercancel', endPointer);
pad.addEventListener('contextmenu', e => e.preventDefault());

function tap(g) {
  if (g.z === 'c') { if (g.ring != null) snapTo(g.ring); doSelect(); return; }
  const z = g.pending ? nearZone(g.p0.r) : g.z;
  if (S.variant === 'B') { if (g.ring != null) snapTo(g.ring); setFocus(z); showBubble(z); hideBubbleSoon(); commitView(); return; }
  setFocus(z); const r = RG[z];
  const k = Math.round(dispPos(r) - g.p0.a / r.step);
  if (r.list.length && k !== Math.round(r.pos) && Math.abs(g.p0.a) > r.step * .5) { S.disc = false; animateTo(z, k, 11); }
  else snapTo(z);
  showBubble(z); hideBubbleSoon(); commitView();
}
function grab(i) { const r = RG[i]; clearTimeout(r.st); r.mode = 'hold'; r.vel = 0; kick(); }
function snapTo(i, t) { const r = RG[i]; r.mode = 'snap'; r.target = t == null ? Math.round(r.pos) : t; r.sk = 16; kick(); }
function animateTo(i, k, sk) { const r = RG[i]; clearTimeout(r.st); r.mode = 'snap'; r.target = k; r.sk = sk || 10; kick(); }
function release(i, sm) {
  const r = RG[i], now = performance.now(); let v = 0;
  if (sm.length >= 2 && now - sm[sm.length - 1].t < 70) {
    const a = sm[0], b = sm[sm.length - 1]; if (b.t - a.t > 8) v = (b.pos - a.pos) / ((b.t - a.t) / 1000);
  }
  if (Math.abs(v) > 2.6) { const K = FRIC[S.fric].k; r.mode = 'coast'; r.vel = clamp(v, -32, 32); r.limit = r.pos + clamp(r.vel / K, -6, 6); }
  else snapTo(i);
  hideBubbleSoon(); kick();
}
let raf = 0, lastT = 0;
function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(t) {
  const dt = Math.min(.05, Math.max(.001, (t - lastT) / 1000)); lastT = t; let active = false; const K = FRIC[S.fric].k;
  RG.forEach((r, i) => {
    if (r.mode === 'coast') {
      r.vel *= Math.exp(-K * dt); r.pos += r.vel * dt;
      const over = (r.vel > 0 && r.pos >= r.limit) || (r.vel < 0 && r.pos <= r.limit);
      if (Math.abs(r.vel) < 1.8 || over) { r.mode = 'snap'; r.sk = 15; r.target = Math.round(over ? r.limit : r.pos + r.vel * .07); }
      active = true;
    } else if (r.mode === 'snap') {
      r.pos += (r.target - r.pos) * (1 - Math.exp(-(r.sk || 16) * dt));
      if (Math.abs(r.target - r.pos) < .004) { r.pos = r.target; r.mode = 'idle'; scheduleSettle(i); } else active = true;
    } else if (r.mode === 'drag' || r.mode === 'hold') active = true;
    const det = Math.round(r.pos);
    if (det !== r.lastDet) { r.lastDet = det; if (r.list.length) { click(i); if (bubbleRing === i) showBubble(i); } }
    renderRing(i);
  });
  raf = active ? requestAnimationFrame(frame) : 0;
}
function scheduleSettle(i) { const r = RG[i]; clearTimeout(r.st); r.st = setTimeout(() => settle(i), 110); }
function settle(i) {
  const r = RG[i]; if (r.mode !== 'idle') return;
  const s = sel(i); if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length);
  const id = s ? s.id : null;
  if (id !== r.committed) { r.committed = id; if (i < 2) fillRings(i + 1); }
  commitView(); updateTrail(); hideBubbleSoon();
}
function settleNow() {
  RG.forEach((r, i) => { if (r.mode !== 'idle') { r.pos = r.mode === 'snap' ? r.target : Math.round(r.pos); r.mode = 'idle'; r.lastDet = Math.round(r.pos); renderRing(i, true); } clearTimeout(r.st); });
  RG.forEach((r, i) => { const s = sel(i); if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length); const id = s ? s.id : null; if (id !== r.committed) { r.committed = id; if (i < 2) fillRings(i + 1); } });
}

/* ================= focus / select / navigation ================= */
function setFocus(i) {
  S.focus = i;
  RG.forEach((r, k) => { r.g.classList.toggle('focus', k === i); r.g.classList.toggle('dim', S.variant === 'B' && k !== i); });
  updateTrail(); updateVerb();
}
function focusItem() { let f = S.focus; while (f > 0 && !sel(f)) f--; return sel(f) || NODES[S.frame]; }
function verbFor(it) { const t = tgt(it); if (!t) return ''; if (it.ref) return 'Go to'; if (hasKids(t)) return 'Enter'; if (t.s) return 'Read'; return '—'; }
function updateVerb() { const it = sel(S.focus); $('cverb').textContent = it ? verbFor(it) : '—'; const st = storyOf(focusItem()); $('jReadL').textContent = st && st.s.sc ? 'Match' : 'Read'; }
function pressCenter(on) { $('cbtn').setAttribute('transform', on ? 'scale(.95)' : ''); }
function doSelect() {
  settleNow(); clunk();
  const it = sel(S.focus); if (!it) { toast('This ring has nothing to select here yet.'); return; }
  const t = tgt(it);
  if (it.ref) return jumpTo(it.ref, true);
  if (hasKids(t)) return enter(t);
  if (t.s) return openArticle(t.id);
  toast(t.empty || 'Not populated yet in v0.1.');
}
function snapshot() { return { frame: S.frame, ed: S.ed, p: RG.map(r => Math.round(r.mode === 'snap' ? r.target : r.pos)), focus: S.focus, art: S.art, exp: S.exp, disc: S.disc }; }
function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 80) S.hist.shift(); }
function restore(sn) {
  S.ed = sn.ed; S.frame = sn.frame; S.disc = sn.disc; S.exp = sn.exp;
  fillRings(0, sn.p); setFocus(sn.focus); $('app').classList.toggle('exp', S.exp);
  updateEdition(); commitView(true);
  if (sn.art) showArticle(sn.art); else hideArticle();
}
function enter(t) { pushHist(); S.frame = t.id; S.disc = false; fillRings(0); setFocus(0); commitView(true); }
function placement(id) {
  const n = NODES[id]; if (!n) return null;
  const ch = chain(n), leaf = !hasKids(n), fi = Math.max(0, ch.length - (leaf ? 3 : 2));
  const pos = [0, 0, 0];
  for (let j = 0; j < 3 && fi + 1 + j < ch.length; j++) {
    const par = ch[fi + j], kids = kidsOfNode(par), idx = kids.findIndex(k => k.id === ch[fi + 1 + j].id);
    if (idx < 0) return null; pos[j] = idx; S.mem[par.id] = idx;
  }
  return { frame: ch[fi].id, pos, focus: ch.length - 1 - (fi + 1) };
}
function jumpTo(id, push) {
  const pl = placement(id); if (!pl) { toast('That item is outside the current edition.'); return; }
  if (push) pushHist();
  S.frame = pl.frame; S.disc = false; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); commitView(true);
}
const LEAVES = [];
(function collect(n, depth) { kidsOfNode(n).forEach(k => { if (k.ref || k.empty) return; if (hasKids(k)) collect(k, depth + 1); else if (k.s) LEAVES.push(k.id); }); })(NODES.root, 0);
function discover() {
  settleNow();
  let id, pl = null;
  for (let t = 0; t < 30 && !pl; t++) { id = LEAVES[(Math.random() * LEAVES.length) | 0]; if (id !== S.viewId) pl = placement(id); }
  if (!pl) return;
  pushHist(); S.frame = pl.frame; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); S.disc = true;
  RG.forEach((r, i) => { const tgtP = r.pos; r.pos = tgtP - (4 + i * 2) - Math.round(Math.random() * 3); r.lastDet = Math.round(r.pos); animateTo(i, tgtP, 5.5 + i); });
  toast('Random discovery. Turn any ring to browse deliberately again.');
}

/* ================= viewport ================= */
let phCur = $('phA');
function artFor(node) { for (let n = node; n; n = n.parent ? NODES[n.parent] : null) if (n.s && n.s.art) return n.s.art; return ['stadium', '#6CABDD', '#1C2C5B']; }
function scoreHTML(sc) {
  if (!sc) return ''; const [h, hs, a, as, st] = sc, c = x => CODECOL[x] || '#888';
  return `<span class="score"><i style="background:${c(h)}"></i>${esc(h)} ${hs}–${as} ${esc(a)}<i style="background:${c(a)}"></i><small>${esc(st)} · simulated</small></span>`;
}
function commitView(force) {
  const it = focusItem(), st = storyOf(it);
  updateTrail(); updateVerb(); $('crumb').textContent = chain(NODES[S.frame]).map(n => n.n).join(' › ');
  const node = st ? st.node : tgt(it), vid = (node ? node.id : 'x') + (S.disc ? '#d' : '');
  if (!force && vid === S.viewId) return; S.viewId = vid;
  const story = $('story'); story.classList.add('fade');
  const url = NSArt.make(st ? (st.s.art || artFor(node)) : ['nature', '#4aa3c8', '#9fd3a6'], node ? node.id : 'empty');
  const next = phCur.id === 'phA' ? $('phB') : $('phA');
  next.src = url; const swap = () => { next.classList.add('on'); phCur.classList.remove('on'); phCur = next; };
  (next.decode ? next.decode() : Promise.resolve()).then(swap, swap);
  setTimeout(() => {
    if (st) {
      const s = st.s;
      $('score').innerHTML = scoreHTML(s.sc);
      $('kick').innerHTML = (S.disc ? '<span class="tag disc">Random discovery</span>' : '') + `<span class="sec">${esc(s.k)}</span><span>${esc(s.dt)}</span><span class="tag">${s.bg ? 'Background · unverified' : 'Simulated'}</span><span>illustration</span>`;
      $('head').textContent = s.h; $('dek').textContent = s.d || ''; $('more').textContent = (s.b || [])[0] || '';
      S.recent = [{ id: node.id, h: s.h, k: s.k, sn: snapshot() }].concat(S.recent.filter(x => x.id !== node.id)).slice(0, 12);
    } else {
      const t = tgt(it) || {};
      $('score').innerHTML = ''; $('kick').innerHTML = `<span class="sec">${esc(t.n || '')}</span><span class="tag">Not populated</span>`;
      $('head').textContent = t.empty || 'Nothing here yet in v0.1'; $('dek').textContent = 'This is an honest empty state, not missing content dressed up as news.'; $('more').textContent = '';
    }
    story.classList.remove('fade');
  }, 120);
}
function updateTrail() {
  $('trail').innerHTML = RG.map((r, i) => { const s = sel(i); return `<span class="dot" style="background:${r.col}"></span><span class="${i === S.focus ? 'f' : ''}">${esc(s ? tgt(s).n : '—')}</span>`; }).join('<span>›</span>');
}
let bubbleRing = -1, bubT = 0;
function showBubble(i) {
  clearTimeout(bubT); bubbleRing = i; const r = RG[i], it = selAt(i, r.lastDet);
  const t = tgt(it);
  $('bIco').innerHTML = it ? iconSVG(iconOf(it), 15.5, r.col) : '';
  $('bName').textContent = t ? t.n : 'Nothing deeper here';
  const kids = t ? kidsOfNode(t).length : 0;
  $('bSub').textContent = r.name + ' ring · ' + (!t ? 'empty' : it.ref ? (it.portal ? 'Related → ' : 'Portal → ') + chain(t).slice(1, -1).map(n => n.n).slice(-2).join(' › ') : hasKids(t) ? kids + ' inside' : 'Story');
  $('bubble').classList.add('on'); $('trail').style.opacity = 0;
}
function hideBubbleSoon() { clearTimeout(bubT); bubT = setTimeout(() => { if (G.size) return hideBubbleSoon(); $('bubble').classList.remove('on'); $('trail').style.opacity = 1; bubbleRing = -1; }, 1100); }

/* ================= article ================= */
function showArticle(id) {
  const n = NODES[id], s = n.s; S.art = id;
  const rel = kidsOfNode(n).filter(x => x.ref).map(x => NODES[x.ref]);
  $('article').innerHTML = `<button class="ib close" id="aClose" aria-label="Close article">${svgI('close')}</button>
    <div class="hero"><img alt="" src="${NSArt.make(s.art || artFor(n), n.id)}"><div class="shade"></div><div class="in">${scoreHTML(s.sc)}
    <div class="kick"><span class="sec">${esc(s.k)}</span><span>${esc(s.dt)}</span><span class="tag">${s.bg ? 'Background · unverified' : 'Simulated'}</span></div><h1>${esc(s.h)}</h1></div></div>
    <div class="body"><p class="dek">${esc(s.d || '')}</p>${(s.b || []).map(p => `<p>${esc(p)}</p>`).join('')}
    <p class="meta">${esc(s.src)} · ${esc(s.dt)} · Artwork is a generated illustration, not a photograph of this event.</p>
    ${rel.length ? `<h3 style="font-size:13px;color:var(--brass);margin:0 0 4px">Related discoveries</h3><div class="rel">${rel.map(t => `<button data-go="${esc(t.id)}"><svg viewBox="-17 -17 34 34">${iconSVG(t.ic, 15, '#e8b061')}</svg>${esc(t.n)}</button>`).join('')}</div>` : ''}
    <p class="meta">Your wheel position is kept. Close or press Back to return to exactly where you were.</p></div>`;
  $('article').scrollTop = 0; $('article').classList.add('on');
  $('aClose').onclick = back;
  $('article').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pushHist(); hideArticle(); jumpTo(b.dataset.go, false); });
}
function hideArticle() { S.art = null; $('article').classList.remove('on'); }
function openArticle(id) { pushHist(); showArticle(id); }
function back() {
  if ($('sheet').classList.contains('on')) return closeSheet();
  if (S.exp && !S.art) { S.exp = false; $('app').classList.remove('exp'); return; }
  settleNow();
  if (S.hist.length) { clunk(); restore(S.hist.pop()); } else toast('You are at the start of this session.');
}

/* ================= sheets ================= */
function openSheet(html) { $('sheet').innerHTML = '<div class="grab"></div>' + html; $('sheet').scrollTop = 0; $('sheet').classList.add('on'); $('scrim').classList.add('on'); }
function closeSheet() { $('sheet').classList.remove('on'); $('scrim').classList.remove('on'); }
$('scrim').onclick = closeSheet;
const rowIco = spec => `<svg class="ico" viewBox="-17 -17 34 34">${iconSVG(spec, 15.5, '#e8b061')}</svg>`;
function indexSheet() {
  const secs = kidsOfNode(NODES.root);
  openSheet(`<h2>Sections</h2>${secs.map((s, i) => { const st = storyOf(s); return `<button class="row" data-sec="${i}">${rowIco(s.ic)}<span class="t"><b>${esc(s.n)}</b><span>${esc(st ? st.s.h : (s.empty || ''))}</span></span></button>`; }).join('')}
    <h3>Shortcuts</h3><button class="row" data-go="haaland">${rowIco(NODES.haaland.ic)}<span class="t"><b>Football › Premier League › Man City › Haaland</b><span>Demonstration path</span></span></button>
    <h3>Recent discoveries</h3>${S.recent.length ? S.recent.map((r, i) => `<button class="row" data-rec="${i}">${rowIco(NODES[r.id].ic || 'i:front')}<span class="t"><b>${esc(r.h)}</b><span>${esc(r.k)}</span></span></button>`).join('') : '<p class="note">Nothing yet.</p>'}`);
  const sh = $('sheet');
  sh.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { closeSheet(); pushHist(); S.frame = 'root'; S.mem.root = +b.dataset.sec; S.disc = false; fillRings(0); setFocus(0); commitView(true); });
  sh.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeSheet(); jumpTo(b.dataset.go, true); });
  sh.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => { const r = S.recent[+b.dataset.rec]; closeSheet(); pushHist(); restore(r.sn); });
}
function editionSheet() {
  openSheet(`<h2>Edition</h2><p class="note">National and Local sections follow your edition. Football stays global.</p>${C.EDITIONS.map(e => `<button class="row ${e.id === S.ed ? 'on' : ''}" data-ed="${e.id}"><span class="ck"></span><span class="t"><b>${esc(e.name)}</b><span>${esc(e.path)}</span></span></button>`).join('')}
    <p class="note">More levels (continent, region, borough) are part of the edition model; only these five are populated in v0.1.</p>`);
  $('sheet').querySelectorAll('[data-ed]').forEach(b => b.onclick = () => {
    if (b.dataset.ed === S.ed) return closeSheet();
    pushHist(); S.ed = b.dataset.ed; store.set('ed', S.ed); closeSheet(); fillRings(0, RG.map(r => Math.round(r.pos))); setFocus(S.focus); updateEdition(); commitView(true);
    toast('Edition: ' + C.EDITIONS.find(e => e.id === S.ed).name + '. National and Local now follow it.');
  });
}
const VAR = {
  A: ['Radial zones', 'Touch the ring you want and turn it. Each zone reaches past its visible edge; a touch near a boundary waits for your movement before choosing.'],
  B: ['Focus + lock', 'Tap a ring to focus it (it glows, others dim). Then turn from anywhere on the wheel, even over other rings or the centre.'],
  C: ['Short stroke', 'Touch a ring’s zone and slide a short way in either direction. Every ring clicks once per 30 px, so the small inner ring is as easy as the outer.']
};
function settingsSheet() {
  openSheet(`<h2>Instrument</h2><h3>Ergonomic variant</h3>${Object.entries(VAR).map(([k, v]) => `<button class="row ${k === S.variant ? 'on' : ''}" data-v="${k}"><span class="ck"></span><span class="t"><b>${k} · ${v[0]}</b><span style="white-space:normal">${v[1]}</span></span></button>`).join('')}
    <h3>Sound</h3><div class="opts"><button data-snd="1" class="${S.sound ? 'on' : ''}">Clicks on</button><button data-snd="0" class="${S.sound ? '' : 'on'}">Off</button></div>
    <p class="note">On iPhone, web audio can be muted by the silent switch.</p>
    <h3>Resistance</h3><div class="opts">${FRIC.map((f, i) => `<button data-f="${i}" class="${i === S.fric ? 'on' : ''}">${f.n}</button>`).join('')}</div>
    <h3>About ${VERSION}</h3><p class="note">NewsSpin prototype. Stories marked Simulated are invented for testing; Background profiles are written from general knowledge to mid-2026 and are not verified against current news. Artwork is generated illustration, not photography. Club roundels use club colours, not official crests.</p>`);
  const sh = $('sheet');
  sh.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { setVariant(b.dataset.v); settingsSheet(); });
  sh.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { setSound(b.dataset.snd === '1'); settingsSheet(); });
  sh.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.fric = +b.dataset.f; store.set('fric', S.fric); settingsSheet(); });
}
function setVariant(v) { S.variant = v; store.set('variant', v); document.querySelectorAll('#varSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); setFocus(S.focus); toast(v + ' · ' + VAR[v][0] + ': ' + VAR[v][1], 4200); }
function setSound(on) { S.sound = on; store.set('sound', on); $('sndBtn').innerHTML = svgI(on ? 'son' : 'soff'); if (on) { audioInit(); click(1, true); } }
function updateEdition() { $('edName').textContent = C.EDITIONS.find(e => e.id === S.ed).name; }
let toT = 0;
function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), ms || 3200); }

/* ================= wiring ================= */
function layout() {
  const W = Math.min(window.innerWidth, 460), H = window.innerHeight;
  const D = clamp(Math.min(W - 14, H * .47), 240, 430); document.documentElement.style.setProperty('--D', D + 'px'); measure();
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 200));
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
$('jBack').onclick = back; $('jDisc').onclick = () => { if (S.art) return; discover(); };
$('jIndex').onclick = indexSheet; $('jRead').onclick = () => { settleNow(); const st = storyOf(focusItem()); if (st) openArticle(st.node.id); };
$('edBtn').onclick = editionSheet; $('setBtn').onclick = settingsSheet; $('sndBtn').onclick = () => setSound(!S.sound);
document.querySelectorAll('#varSeg button').forEach(b => b.onclick = () => setVariant(b.dataset.v));
$('story').onclick = () => { S.exp = !S.exp; $('app').classList.toggle('exp', S.exp); };
window.addEventListener('keydown', e => {
  const m = { ArrowLeft: [0, -1], ArrowRight: [0, 1], a: [1, -1], d: [1, 1], z: [2, -1], c: [2, 1] }[e.key];
  if (m) { setFocus(m[0]); const r = RG[m[0]]; animateTo(m[0], Math.round(r.target != null && r.mode === 'snap' ? r.target : r.pos) + m[1], 14); showBubble(m[0]); hideBubbleSoon(); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSelect(); }
  if (e.key === 'Backspace' || e.key === 'Escape') back();
});

buildWheel(); layout(); setSound(S.sound); updateEdition();
document.querySelectorAll('#varSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.variant));
// opening position: NewsSpin › Sports › Football › Premier League, focus on the inner ring
const secIdx = kidsOfNode(NODES.root).findIndex(k => k.id === 'sports');
S.mem.root = secIdx; S.mem.sports = 0; S.mem.football = 0;
fillRings(0); setFocus(2); commitView(true);
setTimeout(() => toast(S.variant + ' · ' + VAR[S.variant][0] + ': ' + VAR[S.variant][1], 4200), 600);
window.__ns = { S, RG, sel, NODES, kidsOfNode, doSelect, back, discover, jumpTo, setVariant, VERSION };
}
