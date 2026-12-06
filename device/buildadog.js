/* ===== Build a Dog (preview, ages 3–5). A dog drawn in code from swappable parts, one style, one pose, so any head fits any
   body. The wheel does the building: the outer ring picks the part, the middle ring the choice for it, the inner ring the colour.
   Every target is a real breed, built from what its breed standard says about its head, ears, body, legs, tail and coat. ===== */
const BAD = (() => {
const PARTS = [
  ['head', 'Head', [['muzzle', 'Friendly face'], ['long', 'Long nose'], ['flat', 'Flat face'], ['fox', 'Fox face']]],
  ['ears', 'Ears', [['prick', 'Pointy ears'], ['drop', 'Long floppy ears'], ['fold', 'Folded ears'], ['bat', 'Big round ears'], ['rose', 'Tucked-back ears'], ['pom', 'Curly ears']]],
  ['body', 'Body', [['regular', 'Regular body'], ['long', 'Long body'], ['chunky', 'Chunky body'], ['slim', 'Slim body']]],
  ['legs', 'Legs', [['short', 'Short legs'], ['medium', 'Middle legs'], ['long', 'Long legs']]],
  ['tail', 'Tail', [['otter', 'Thick otter tail'], ['up', 'Straight-up tail'], ['feather', 'Feathery tail'], ['curl', 'Curly tail'], ['bob', 'Tiny stub tail'], ['whip', 'Long thin tail'], ['pom', 'Pom-pom tail']]],
  ['fur', 'Fur', [['smooth', 'Smooth fur'], ['fluffy', 'Fluffy fur'], ['curly', 'Curly fur']]]];
const COLS = [['yellow', 'Sunny yellow'], ['golden', 'Golden'], ['black', 'Black'], ['blacktan', 'Black and tan'], ['tricolour', 'Three colours'], ['redwhite', 'Red and white'],
  ['blackwhite', 'Black and white'], ['greywhite', 'Grey and white'], ['fawn', 'Fawn'], ['red', 'Red'], ['apricot', 'Apricot'], ['grey', 'Blue-grey']];
const PN = Object.fromEntries(PARTS.map(p => [p[0], p[1]])), ON = Object.fromEntries(PARTS.flatMap(p => p[2].map(o => [p[0] + ':' + o[0], o[1]]))), CN = Object.fromEntries(COLS);
/* each target: [id, name, breed node, recipe, a one-line true fact for a small child] */
const DOGS = [
  ['beagle', 'Beagle', 'dg-beagle', { head: 'muzzle', ears: 'drop', body: 'regular', legs: 'medium', tail: 'up', fur: 'smooth', col: 'tricolour' }, 'Beagles have long floppy ears and a super nose. They were bred to follow the smell of rabbits.'],
  ['dachshund', 'Dachshund', 'dg-dachshund', { head: 'long', ears: 'drop', body: 'long', legs: 'short', tail: 'whip', fur: 'smooth', col: 'red' }, 'Dachshund means “badger dog” in German. Its long body and short legs were made for going into burrows.'],
  ['corgi', 'Corgi', 'dg-pembroke-welsh-corgi', { head: 'fox', ears: 'prick', body: 'long', legs: 'short', tail: 'bob', fur: 'smooth', col: 'redwhite' }, 'Corgis herded cows. Their short legs let them nip at a cow’s heels and duck under the kick.'],
  ['lab', 'Labrador', 'dg-labrador-retriever', { head: 'muzzle', ears: 'fold', body: 'regular', legs: 'medium', tail: 'otter', fur: 'smooth', col: 'yellow' }, 'Labradors love to swim. Their thick “otter tail” helps them steer in the water.'],
  ['frenchie', 'French Bulldog', 'dg-french-bulldog', { head: 'flat', ears: 'bat', body: 'chunky', legs: 'short', tail: 'bob', fur: 'smooth', col: 'fawn' }, 'French Bulldogs have big round “bat ears” and a flat little face.'],
  ['husky', 'Siberian Husky', 'dg-siberian-husky', { head: 'fox', ears: 'prick', body: 'regular', legs: 'medium', tail: 'curl', fur: 'fluffy', col: 'greywhite' }, 'Huskies pull sleds through the snow. When they sleep, their fluffy tail can curl over their nose to keep it warm.'],
  ['poodle', 'Poodle', 'dg-poodle', { head: 'long', ears: 'pom', body: 'slim', legs: 'long', tail: 'pom', fur: 'curly', col: 'apricot' }, 'Poodles were swimming dogs that fetched ducks. Their curly fur hardly sheds.'],
  ['gsd', 'German Shepherd', 'dg-german-shepherd-dog', { head: 'long', ears: 'prick', body: 'regular', legs: 'long', tail: 'feather', fur: 'smooth', col: 'blacktan' }, 'German Shepherds are clever helpers. Many work as police dogs and guide dogs.'],
  ['golden', 'Golden Retriever', 'dg-golden-retriever', { head: 'muzzle', ears: 'fold', body: 'regular', legs: 'medium', tail: 'feather', fur: 'fluffy', col: 'golden' }, 'Golden Retrievers were first bred in Scotland to fetch birds for hunters. Their thick coat keeps out rain and cold.'],
  ['collie', 'Border Collie', 'dg-border-collie', { head: 'long', ears: 'fold', body: 'regular', legs: 'medium', tail: 'feather', fur: 'fluffy', col: 'blackwhite' }, 'Border Collies herd sheep, and they are some of the cleverest dogs in the world.'],
  ['greyhound', 'Greyhound', 'dg-greyhound', { head: 'long', ears: 'rose', body: 'slim', legs: 'long', tail: 'whip', fur: 'smooth', col: 'grey' }, 'Greyhounds are some of the fastest dogs on Earth, about as fast as a car in town.'],
  ['shiba', 'Shiba Inu', 'dg-shiba-inu', { head: 'fox', ears: 'prick', body: 'regular', legs: 'medium', tail: 'curl', fur: 'smooth', col: 'redwhite' }, 'The Shiba Inu comes from Japan. It is the smallest of Japan’s own old dog breeds, with a curly tail.'],
];
const KEYS = ['head', 'ears', 'body', 'legs', 'tail', 'fur', 'col'];
/* ---------- the drawing ---------- */
const C = {   // body, saddle, chest/white, legs, head, muzzle, ears, tail, tail tip
  yellow: { b: '#ecc47c', e: '#d8a95a' }, golden: { b: '#d99a45', e: '#c2802e', f: '#ecb768' }, black: { b: '#2f2f35', e: '#202024' },
  blacktan: { b: '#c98b46', s: '#2a2629', m: '#2a2629', e: '#2a2629', t: '#3a3330' }, tricolour: { b: '#f5efe5', s: '#2b2622', h: '#b9773a', e: '#9c5f2a', l: '#f5efe5', m: '#f5efe5', tt: '#f5efe5', t: '#2b2622' },
  redwhite: { b: '#d6823b', w: '#f7f0e5', l: '#f7f0e5', m: '#f7f0e5', e: '#c36f2d' }, blackwhite: { b: '#26262a', w: '#f6f3ee', l: '#f6f3ee', m: '#f6f3ee', tt: '#f6f3ee', e: '#1d1d20' },
  greywhite: { b: '#78808b', w: '#f4f4f2', l: '#f4f4f2', m: '#f4f4f2', mask: 1, e: '#5f6670' }, fawn: { b: '#d1a978', m: '#4b3b2d', e: '#bd935f' }, red: { b: '#ab562c', e: '#8b4322' },
  apricot: { b: '#eab98b', e: '#dca674' }, grey: { b: '#8d949d', e: '#767d86', w: '#e9e9e6' } };
const LEGS = { short: 26, medium: 52, long: 80 }, BODY = { regular: [128, 56], long: [176, 50], chunky: [114, 72], slim: [126, 46] };
function geo(d) { const L = LEGS[d.legs], [w, h] = BODY[d.body], G = 206, bot = G - L, top = bot - h, cx = 136; return { G, L, w, h, bot, top, cx, cy: bot - h / 2, front: cx + w / 2, rear: cx - w / 2, hx: cx + w / 2 + 10, hy: top - 22 }; }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); };
function dogSVG(d, o = {}) {
  const g = geo(d), c = C[d.col] || C.yellow, B = c.b, legC = c.l || B, headC = c.h || B, earC = c.e || shade(B, .85), tailC = c.t || B, OL = 'rgba(40,25,15,.55)', fur = d.fur;
  let cur = ''; const out = [], P = s => out.push(cur ? s.replace(/^<(\w+)/, '<$1 data-bp="' + cur + '"') : s), { front, rear, top, bot, cx, cy, w, h, G, hx, hy } = g;
  const fluff = (cx0, cy0, rx, ry, col, r, n, from = 0, to = Math.PI * 2) => { for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; P(`<circle cx="${(cx0 + Math.cos(a) * rx).toFixed(1)}" cy="${(cy0 + Math.sin(a) * ry).toFixed(1)}" r="${r}" fill="${col}"/>`); } };
  P(`<ellipse cx="${cx + 10}" cy="${G + 3}" rx="${w * .62}" ry="7" fill="rgba(0,0,0,.18)"/>`);
  /* tail (behind the body) */
  cur = 'tail';
  const tx = rear + 6, ty = top + 10, tw = { otter: 0, up: 8, feather: 9, curl: 13, whip: 5, pom: 6 }[d.tail];
  if (d.tail === 'otter') P(`<path d="M${tx + 4},${ty - 8} Q${tx - 30},${ty - 4} ${tx - 52},${ty + 16} Q${tx - 30},${ty + 10} ${tx + 4},${ty + 14} Z" fill="${tailC}" stroke="${OL}" stroke-width="2"/>`);
  else if (d.tail === 'bob') P(`<ellipse cx="${tx - 6}" cy="${ty}" rx="9" ry="7" fill="${tailC}" stroke="${OL}" stroke-width="2"/>`);
  else { const path = { up: `M${tx},${ty} Q${tx - 24},${ty - 10} ${tx - 16},${ty - 48}`, feather: `M${tx},${ty} Q${tx - 40},${ty + 8} ${tx - 50},${ty + 48}`, curl: `M${tx},${ty} C${tx - 34},${ty - 44} ${tx + 22},${ty - 64} ${tx + 22},${ty - 22}`, whip: `M${tx},${ty + 2} Q${tx - 40},${ty + 40} ${tx - 26},${ty + 76}`, pom: `M${tx},${ty} L${tx - 14},${ty - 32}` }[d.tail];
    P(`<path d="${path}" fill="none" stroke="${OL}" stroke-width="${tw + 4}" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${tailC}" stroke-width="${tw}" stroke-linecap="round"/>`);
    if (d.tail === 'feather') fluff(tx - 30, ty + 26, 16, 18, c.f || tailC, 6, 6, .2, 2.6);
    if (d.tail === 'curl' && fur !== 'smooth') fluff(tx + 4, ty - 34, 16, 16, tailC, 6, 9);
    if (d.tail === 'pom') P(`<circle cx="${tx - 15}" cy="${ty - 38}" r="13" fill="${tailC}" stroke="${OL}" stroke-width="2"/>`);
    const tip = { up: [tx - 16, ty - 48], feather: [tx - 50, ty + 48], whip: [tx - 26, ty + 76] }[d.tail]; if (tip && c.tt) P(`<circle cx="${tip[0]}" cy="${tip[1]}" r="${tw / 2 + 2}" fill="${c.tt}"/>`); }
  /* far legs */
  cur = 'legs';
  const lw = { regular: 16, long: 15, chunky: 21, slim: 12 }[d.body], leg = (x, col) => { P(`<rect x="${x - lw / 2}" y="${bot - 10}" width="${lw}" height="${G - bot + 6}" rx="${lw / 2}" fill="${col}" stroke="${OL}" stroke-width="2"/><ellipse cx="${x + 3}" cy="${G - 2}" rx="${lw / 2 + 4}" ry="5" fill="${col}" stroke="${OL}" stroke-width="2"/>`); };
  leg(front - 28, shade(legC, .82)); leg(rear + 30, shade(legC, .82));
  /* body */
  cur = 'body';
  const belly = d.body === 'slim' ? `L${cx},${bot - h * .42} Q${rear + 30},${bot - h * .35} ${rear + 16},${bot - 4}` : `L${rear + 18},${bot}`;
  const body = `M${rear},${cy} C${rear},${top - 2} ${rear + w * .25},${top} ${cx},${top} L${front - 22},${top + 2} C${front + 8},${top + 4} ${front + 10},${bot - 6 + (d.body === 'chunky' ? 8 : 0)} ${front - 14},${bot + (d.body === 'chunky' ? 6 : 0)} ${belly} C${rear - 4},${bot} ${rear - 4},${cy} ${rear},${cy} Z`;
  if (fur !== 'smooth') fluff(cx, cy, w / 2 - 4, h / 2 - 2, B, fur === 'curly' ? 10 : 8, fur === 'curly' ? 22 : 16);
  P(`<path d="${body}" fill="${B}" stroke="${OL}" stroke-width="2.4"/>`);
  if (c.s) P(`<path d="M${rear + 8},${top + h * .38} C${rear + 10},${top + 4} ${front - 40},${top - 1} ${front - 18},${top + h * .22} C${front - 40},${top + h * .5} ${rear + 30},${top + h * .55} ${rear + 8},${top + h * .38} Z" fill="${c.s}"/>`);
  if (c.w) P(`<ellipse cx="${front - 18}" cy="${bot - h * .3}" rx="${w * .16}" ry="${h * .34}" fill="${c.w}"/>`);
  if (fur === 'curly') for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; P(`<path d="M${(cx + Math.cos(a) * w * .28).toFixed(1)},${(cy + Math.sin(a) * h * .26).toFixed(1)} a5,5 0 1,1 6,0" fill="none" stroke="${shade(B, .82)}" stroke-width="2"/>`); }
  /* near legs */
  cur = 'legs';
  leg(front - 14, legC); leg(rear + 44, legC); if (fur === 'curly') [front - 14, rear + 44].forEach(x => P(`<circle cx="${x}" cy="${G - 14}" r="11" fill="${legC}" stroke="${OL}" stroke-width="2"/>`));
  /* neck and head */
  cur = 'body';
  P(`<path d="M${front - 30},${top + 6} L${hx - 14},${hy + 8} L${hx + 6},${hy + 18} L${front - 6},${top + h * .55} Z" fill="${headC === B ? B : headC}" stroke="none"/>`);
  if (fur === 'fluffy') fluff(front - 12, top + 8, 16, 14, c.w || B, 8, 7, -1.2, 1.8);
  const R = { muzzle: 30, long: 26, flat: 34, fox: 27 }[d.head], hc = headC, mz = c.m || hc;
  /* ears behind the head */
  const ex = hx - 8, ey = hy - R + 8, earBack = { drop: 1, fold: 1, pom: 1 }[d.ears];
  const ear = () => { cur = 'ears'; if (d.ears === 'prick') P(`<path d="M${ex - 10},${ey + 10} L${ex + 2},${ey - 34} L${ex + 18},${ey + 6} Z" fill="${earC}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M${ex - 2},${ey + 4} L${ex + 3},${ey - 20} L${ex + 11},${ey + 3} Z" fill="#f2b8b0"/>`);
    if (d.ears === 'bat') P(`<path d="M${ex - 12},${ey + 10} Q${ex - 18},${ey - 42} ${ex + 4},${ey - 42} Q${ex + 28},${ey - 34} ${ex + 18},${ey + 8} Z" fill="${earC}" stroke="${OL}" stroke-width="2"/><path d="M${ex - 4},${ey + 4} Q${ex - 8},${ey - 30} ${ex + 4},${ey - 30} Q${ex + 18},${ey - 24} ${ex + 11},${ey + 4} Z" fill="#f2b8b0"/>`);
    if (d.ears === 'rose') P(`<path d="M${ex - 12},${ey + 6} Q${ex - 26},${ey - 8} ${ex - 8},${ey - 10} Q${ex + 8},${ey - 6} ${ex + 6},${ey + 8} Z" fill="${earC}" stroke="${OL}" stroke-width="2"/>`);
    if (d.ears === 'drop') P(`<path d="M${ex - 8},${ey + 2} C${ex - 18},${hy + 20} ${ex - 12},${hy + 46} ${ex + 4},${hy + 44} C${ex + 18},${hy + 42} ${ex + 18},${hy + 10} ${ex + 14},${ey + 4} Z" fill="${earC}" stroke="${OL}" stroke-width="2"/>`);
    if (d.ears === 'fold') P(`<path d="M${ex - 6},${ey + 2} C${ex + 6},${ey - 6} ${ex + 26},${ey} ${ex + 20},${ey + 8} C${ex + 18},${hy + 10} ${ex + 6},${hy + 16} ${ex},${hy + 10} C${ex - 6},${hy} ${ex - 8},${ey + 10} ${ex - 6},${ey + 2} Z" fill="${earC}" stroke="${OL}" stroke-width="2"/>`);
    if (d.ears === 'pom') { P(`<ellipse cx="${ex + 2}" cy="${hy + 14}" rx="17" ry="27" fill="${earC}" stroke="${OL}" stroke-width="2"/>`); fluff(ex + 2, hy + 14, 14, 24, earC, 7, 10); } };
  const head = () => { cur = 'head';
    if (d.head === 'muzzle') { P(`<circle cx="${hx}" cy="${hy}" r="${R}" fill="${hc}" stroke="${OL}" stroke-width="2.4"/><rect x="${hx + 8}" y="${hy - 2}" width="44" height="26" rx="12" fill="${mz}" stroke="${OL}" stroke-width="2.4"/>`); nose(hx + 50, hy + 5, 7); P(`<path d="M${hx + 30},${hy + 20} q6,6 14,0" fill="#e57373" stroke="${OL}" stroke-width="1.5"/>`); }
    if (d.head === 'long') { P(`<ellipse cx="${hx}" cy="${hy}" rx="${R + 2}" ry="${R - 2}" fill="${hc}" stroke="${OL}" stroke-width="2.4"/><path d="M${hx + 10},${hy - 8} L${hx + 64},${hy + 4} Q${hx + 68},${hy + 14} ${hx + 60},${hy + 18} L${hx + 10},${hy + 20} Z" fill="${mz}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`); nose(hx + 63, hy + 7, 6); }
    if (d.head === 'flat') { P(`<circle cx="${hx}" cy="${hy - 2}" r="${R}" fill="${hc}" stroke="${OL}" stroke-width="2.4"/><ellipse cx="${hx + 26}" cy="${hy + 12}" rx="15" ry="13" fill="${mz}" stroke="${OL}" stroke-width="2"/><path d="M${hx + 6},${hy - 18} q8,-5 16,0 M${hx + 8},${hy - 11} q7,-4 13,0" fill="none" stroke="${OL}" stroke-width="1.6"/>`); nose(hx + 36, hy + 6, 7); }
    if (d.head === 'fox') { P(`<circle cx="${hx}" cy="${hy}" r="${R}" fill="${hc}" stroke="${OL}" stroke-width="2.4"/><path d="M${hx + 10},${hy - 6} L${hx + 52},${hy + 6} Q${hx + 56},${hy + 14} ${hx + 46},${hy + 18} L${hx + 8},${hy + 22} Z" fill="${mz}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`);
      if (c.w || c.mask) P(`<path d="M${hx - 6},${hy + 4} Q${hx + 10},${hy + 30} ${hx + 30},${hy + 18} L${hx + 12},${hy + 6} Z" fill="${c.w || '#f4f4f2'}"/>`); if (c.mask) P(`<path d="M${hx - 2},${hy - 18} q10,-8 20,0" fill="none" stroke="#f4f4f2" stroke-width="5" stroke-linecap="round"/>`); nose(hx + 51, hy + 9, 6); }
    P(`<circle cx="${hx + 10}" cy="${hy - 7}" r="5" fill="#1b1410"/><circle cx="${hx + 12}" cy="${hy - 9}" r="1.8" fill="#fff"/>`); if (c.w && d.head !== 'fox') P(`<path d="M${hx + 2},${hy - R + 6} L${hx + 6},${hy + 2}" stroke="${c.w}" stroke-width="5" stroke-linecap="round"/>`); };
  const nose = (x, y, r) => P(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#1b1410"/><circle cx="${x - r * .35}" cy="${y - r * .3}" r="${r * .25}" fill="rgba(255,255,255,.6)"/>`);
  if (earBack && d.ears !== 'pom') { head(); ear(); } else { if (d.ears === 'pom') { head(); ear(); } else { ear(); head(); } }
  if (d.ears === 'pom' || d.fur === 'curly') P(`<circle cx="${hx - 4}" cy="${hy - R - 2}" r="13" fill="${B}" stroke="${OL}" stroke-width="2"/>`);
  const vb = o.vb || VB;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${o.cls || ''}">${out.join('')}</svg>`;
}
const VB = '-4 -40 312 264';   /* fits every combination of parts (measured over 1,500 random dogs) */
const crop = (d, part) => { const g = geo(d); return { head: `${g.hx - 55} ${g.hy - 60} 125 125`, ears: `${g.hx - 50} ${g.hy - 70} 110 110`, tail: `${g.rear - 68} ${g.top - 70} 120 120`, legs: `${g.rear - 10} ${g.bot - 30} ${g.w + 30} ${g.w + 30}`, body: `${g.rear - 30} ${g.top - 50} ${g.w + 120} ${g.w + 120}`, fur: `${g.rear - 30} ${g.top - 50} ${g.w + 120} ${g.w + 120}`, col: '-10 -10 350 250' }[part]; };
const durl = svg => 'data:image/svg+xml,' + encodeURIComponent(svg);
/* ---------- state ---------- */
const ST = {}, solved = () => store.get('bad_solved', []) || [];
function stateOf(id) { if (ST[id]) return ST[id]; const t = DOGS.find(x => x[0] === id)[3], s = {};
  KEYS.forEach(k => { const opts = k === 'col' ? COLS.map(c => c[0]) : PARTS.find(p => p[0] === k)[2].map(o => o[0]), wrong = opts.filter(o => o !== t[k]); s[k] = Math.random() < .85 ? wrong[(Math.random() * wrong.length) | 0] : t[k]; });
  if (KEYS.every(k => s[k] === t[k])) s.ears = PARTS[1][2].map(o => o[0]).find(o => o !== t.ears); return (ST[id] = s); }
const tgtOf = id => DOGS.find(x => x[0] === id)[3], good = (id, k) => stateOf(id)[k] === tgtOf(id)[k], done = id => KEYS.every(k => good(id, k));
/* ---------- nodes on the wheel ---------- */
const N = (id, props, nm) => { if (!NODES[id]) { const o = Object.assign({ id }, props); if (nm) Object.defineProperty(o, 'n', { get: nm, enumerable: true }); NODES[id] = o; } return NODES[id]; };
const ROOTN = N('bad', { kind: 'bad', n: 'Build a Dog', ic: 'i:gbad', hue: '#ff9f43', line: 'A puzzle for little ones: build the dog in the picture, one part at a time.' });
function kids(n) {
  if (n.kind === 'bad') return DOGS.map(([id, nm]) => { const o = N('badp-' + id, { kind: 'badp', dog: id, parent: 'bad', hue: '#ff9f43', bimg: 1 }, () => 'Build a ' + nm + (solved().includes(id) ? '  ✓' : '')); IMG[o.id] = durl(dogSVG(tgtOf(id), { vb: '20 10 300 210' })); return o; });
  const dog = n.dog; if (!dog) return []; const s = stateOf(dog);
  if (n.kind === 'badp') return PARTS.map(([k, nm]) => { const o = N('badpt-' + dog + '-' + k, { kind: 'badpart', dog, part: k, parent: n.id, hue: '#ff9f43', bimg: 1 }, () => nm + (good(dog, k) ? '  ✓' : '')); IMG[o.id] = durl(dogSVG(s, { vb: crop(s, k) })); return o; });
  if (n.kind === 'badpart') return PARTS.find(p => p[0] === n.part)[2].map(([v, nm]) => { const o = N('bado-' + dog + '-' + n.part + '-' + v, { kind: 'bado', dog, part: n.part, val: v, parent: n.id, hue: '#ff9f43', bimg: 1, n: nm }); IMG[o.id] = durl(dogSVG({ ...s, [n.part]: v }, { vb: crop({ ...s, [n.part]: v }, n.part) })); return o; });
  if (n.kind === 'bado') return COLS.map(([v, nm]) => { const o = N('badc-' + dog + '-' + v, { kind: 'bado', dog, part: 'col', val: v, parent: n.id, hue: '#ff9f43', bimg: 1, n: nm }); IMG[o.id] = durl(dogSVG({ ...s, col: v }, { vb: crop(s, 'col') })); return o; });
  return []; }
function rewheel() { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); } catch (e) {} }
function chimeUp() { try { audioInit(); [523, 659, 784].forEach((f, i) => tone('triangle', f, null, .22, .22, i * .08)); } catch (e) {} }
function fanfare() { try { audioInit(); [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone('triangle', f, null, .3, .26, i * .11)); hiss('bandpass', 1400, 2000, 1.2, .2, .2, .5); } catch (e) {} }
function boing() { try { audioInit(); tone('sine', 300, 180, .18, .25); } catch (e) {} }
let won = null;
function act(t) {
  if (t.kind === 'badpart') { setFocus(1); hap(); return toast('Now turn the middle ring to pick the ' + PN[t.part].toLowerCase() + '.', 2200); }
  if (t.kind !== 'bado') return; const dog = t.dog, s = stateOf(dog); if (won === dog) { won = null; const i = DOGS.findIndex(x => x[0] === dog), nx = DOGS[(i + 1) % DOGS.length][0]; delete ST[nx]; jumpTo('badp-' + nx, false); return enter(NODES['badp-' + nx]); }
  s[t.part] = t.val; const ok = good(dog, t.part); hap(); if (ok) chimeUp(); else boing();
  if (done(dog)) { won = dog; const sv = solved(); if (!sv.includes(dog)) store.set('bad_solved', sv.concat(dog)); setTimeout(fanfare, 150); }
  else toast(ok ? 'Yes! That matches.' : 'Hmm, look at the picture again.', 1500);
  S.viewId = null; rewheel(); }
function chips(dog) { return `<div class="badchk">${PARTS.concat([['col', 'Colour']]).map(([k, nm]) => `<span class="${good(dog, k) ? 'ok' : ''}">${good(dog, k) ? '✓' : '○'} ${nm}</span>`).join('')}</div>`; }
function card(t) {
  if (t.kind === 'bad') return `<div class="stub" style="--h:#ff9f43"><div class="glyph">${svgI('gbad')}</div></div><div class="card"><div class="k">Kids · Build It</div><h2>Build a Dog</h2><div class="s">Look at the picture, then use the wheel to give your dog the right head, ears, body, legs, tail, fur and colour. ${solved().length} of ${DOGS.length} dogs built.</div>${hintL('Press Select to start building.')}</div>`;
  const dog = t.dog, D = DOGS.find(x => x[0] === dog), s = stateOf(dog);
  if (t.kind === 'badp') return `<div class="bad badp"><div class="badbig">${dogSVG(D[3])}</div><div class="badtitle">Build a ${esc(D[1])}${solved().includes(dog) ? ' <em>✓ built</em>' : ''}</div>${hintL('Press Select to build this dog.')}</div>`;
  const prev = t.kind === 'bado' ? { ...s, [t.part]: t.val } : s, isDone = won === dog, photo = IMG[D[2]];
  if (isDone) return `<div class="bad badwin"><div class="badconf">${'<i></i>'.repeat(18)}</div><div class="badtitle">You built a ${esc(D[1])}!</div><div class="badbig">${dogSVG(s)}</div>${photo ? `<div class="badphoto"><img src="${esc(String(photo).replace(/\/\d+px-([^/]+)$/, '/330px-$1'))}" alt=""><span>A real ${esc(D[1])}</span></div>` : ''}<p class="badfact">${esc(D[4])}</p>${hintL('Press Select to build the next dog.')}</div>`;
  const cp = t.kind === 'bado' ? t.part : t.part, wrong = t.kind === 'bado' && s[t.part] !== t.val;
  const btn = k => { const ok = good(dog, k), on = k === cp; const pic = k === 'col' ? `<i class="badsw" style="background:${(C[s.col] || C.yellow).b}"></i>` : dogSVG(s, { vb: crop(s, k) });
    return `<button class="badpb${ok ? ' ok' : ''}${on ? ' on' : ''}" data-bpk="${k}" aria-label="${esc(k === 'col' ? 'Colour' : PN[k])}">${pic}${ok ? '<b>✓</b>' : ''}</button>`; };
  const msg = t.kind === 'bado' ? (s[t.part] === t.val ? esc(t.n) + ' ✓' : esc(t.n) + '? Press Select') : 'Pick the ' + esc(PN[t.part].toLowerCase());
  return `<div class="bad bad2"><div class="badbig${wrong ? ' prev' : ''}">${dogSVG(prev)}</div><div class="badtgt">${dogSVG(D[3])}<span>Match me</span></div>
    <div class="badmsg">${msg}</div><div class="badparts">${PARTS.map(p => btn(p[0])).join('')}${btn('col')}</div></div>`; }
const verb = t => ({ bad: 'Enter', badp: 'Build', badpart: 'Choose', bado: won === t.dog ? 'Next' : 'Pick' })[t.kind] || 'Open';
Object.assign(P, { gbad: '<path d="M6 13c0-3 2.5-5.5 6-5.5h2l3-3 1 3.5c1.5 1 2.5 2.6 2.5 4.5v2c0 2-1.5 3.5-3.5 3.5H9.5C7.5 18 6 16.5 6 14.5z"/><circle cx="15" cy="11" r=".8"/><path d="M3 21h4M10 21v-3M15 21v-3"/>' });
ROOTN.parent = 'k-build';   /* Build a Dog lives in Kids Mode only (kids.js puts it on the Build It ring) */
function tap(k) { const m = /^bad(?:p|pt|o|c)-([a-z]+)/.exec(S.frame) || /^bad(?:p|pt|o|c)-([a-z]+)/.exec((sel(0) || {}).id || ''); const dog = m ? m[1] : (tgt(sel(S.focus)) || {}).dog; if (!dog) return false;
  const part = k === 'col' ? (tgt(sel(0)) || {}).part || 'head' : k; jumpTo('badpt-' + dog + '-' + part, false); setFocus(k === 'col' ? 2 : 1); hap(); clunk(); S.viewId = null; commitView(true); return true; }
return { tap, kids, act, card, verb, dogSVG, DOGS, stateOf, tgtOf };
})();
window.__bad = BAD;
