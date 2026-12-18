/* MindSpin instrument engine v0.2.0 — ArtSpin channel, graphite skin.
   Same three-ring touch engine and variants A/B/C as v0.1.0; new screen, thumb controls and content adapter. */
{
const $ = id => document.getElementById(id);
const VERSION = 'v0.3.0';
const store = { get(k, d) { try { const v = localStorage.getItem('ms_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ms_' + k, JSON.stringify(v)); } catch (e) {} } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const IMG = window.ART_IMAGES || {};   // workId -> relative image path (filled by tools/fetch_met_images.py)

/* ================= content graph ================= */
PORTALS.find(p => p.id === 'art').c = ART.ERAS;   // ArtSpin carries the full v0.2.0 collection
/* The Whole Met: every open-access object, loaded live from the Met's Collection API as you spin (hosted site only).
   ArtSpin › The Whole Met › department › time period (or Highlights) › objects. */
const LIVE = window.LIVE_MET === true, MET = 'https://collectionapi.metmuseum.org/public/collection/v1';
const MDEPTS = [
  [10, 'Egyptian Art', 'EG', [[-6000, -3100, 'Predynastic'], [-3100, -2150, 'Early & Old Kingdom'], [-2150, -1550, 'Middle Kingdom'], [-1550, -1070, 'New Kingdom'], [-1070, -332, 'Late Period'], [-332, 400, 'Ptolemaic & Roman']]],
  [13, 'Greek and Roman Art', 'GR', [[-3200, -1100, 'Bronze Age'], [-1100, -480, 'Geometric & Archaic'], [-480, -323, 'Classical'], [-323, -31, 'Hellenistic'], [-31, 400, 'Roman Empire']]],
  [3, 'Ancient West Asian Art', 'WA', [[-8000, -3000, 'Before 3000 BCE'], [-3000, -2000], [-2000, -1000], [-1000, -500], [-500, 650, '500 BCE – 650 CE']]],
  [6, 'Asian Art', 'AS', [[-5000, 0, 'Before 0'], [0, 600], [600, 1000], [1000, 1400], [1400, 1700], [1700, 1900], [1900, 2000]]],
  [14, 'Islamic Art', 'IS', [[600, 900], [900, 1200], [1200, 1400], [1400, 1600], [1600, 1800], [1800, 1950]]],
  [5, 'Africa, Oceania and the Americas', 'AO', [[-3000, 500, 'Before 500'], [500, 1000], [1000, 1500], [1500, 1800], [1800, 1900], [1900, 2000]]],
  [17, 'Medieval Art', 'ME', [[300, 600], [600, 900], [900, 1100], [1100, 1300], [1300, 1550]]],
  [7, 'The Cloisters', 'CL', [[800, 1100], [1100, 1200], [1200, 1300], [1300, 1400], [1400, 1550]]],
  [11, 'European Paintings', 'EP', [[1250, 1400], [1400, 1500], [1500, 1550], [1550, 1600], [1600, 1650], [1650, 1700], [1700, 1800], [1800, 1850], [1850, 1900], [1900, 1950]]],
  [12, 'European Sculpture and Decorative Arts', 'ES', [[1400, 1600], [1600, 1700], [1700, 1750], [1750, 1800], [1800, 1850], [1850, 1900], [1900, 1950]]],
  [15, 'The Robert Lehman Collection', 'RL', [[1300, 1500], [1500, 1700], [1700, 1800], [1800, 1900], [1900, 1950]]],
  [9, 'Drawings and Prints', 'DP', [[1400, 1500], [1500, 1600], [1600, 1700], [1700, 1800], [1800, 1850], [1850, 1900], [1900, 1950]]],
  [1, 'American Decorative Arts', 'AD', [[1600, 1700], [1700, 1750], [1750, 1800], [1800, 1850], [1850, 1900], [1900, 1950]]],
  [4, 'Arms and Armor', 'AA', [[-3000, 1400, 'Before 1400'], [1400, 1500], [1500, 1600], [1600, 1700], [1700, 1800], [1800, 1950]]],
  [18, 'Musical Instruments', 'MI', [[-3000, 1600, 'Before 1600'], [1600, 1700], [1700, 1800], [1800, 1900], [1900, 2000]]],
  [19, 'Photographs', 'PH', [[1839, 1860], [1860, 1880], [1880, 1900], [1900, 1920], [1920, 1950], [1950, 2000]]],
  [8, 'The Costume Institute', 'CO', [[1700, 1800], [1800, 1850], [1850, 1900], [1900, 1930], [1930, 1960], [1960, 2020]]],
  [21, 'Modern and Contemporary Art', 'MO', [[1900, 1930], [1930, 1960], [1960, 1990], [1990, 2025]]],
  [16, 'The Libraries', 'LI', [[1400, 1700], [1700, 1850], [1850, 1950]]]];
const fy = y => y < 0 ? -y + ' BCE' : String(y), span = (b, e) => b < 0 && e > 0 ? fy(b) + ' – ' + e + ' CE' : b < 0 ? fy(b).replace(' BCE', '') + ' – ' + fy(e) : b + ' – ' + e;
if (LIVE) ART.ERAS.unshift({ id: 'metroot', kind: 'era', n: 'The Whole Met', ic: 'column', range: 'About 490,000 open-access objects', dept: 'All departments', line: 'Every department, live from the Met.', c:
  MDEPTS.map(([dep, n, abbr, sl]) => ({ id: 'md' + dep, kind: 'move', n, abbr, line: 'The Met · ' + n, dep, intro: 'Spin through ' + n + ' at The Metropolitan Museum of Art: start with the Highlights, or pick a period. Every object loads live from the Met\'s open collection.',
    c: [{ id: 'ms' + dep + 'h', kind: 'slice', n: 'Highlights', ic: 'i:star', dep, hi: true }].concat(sl.map(([b, e, lab]) => ({ id: 'ms' + dep + '_' + b, kind: 'slice', n: lab ? lab + (/\d/.test(lab) ? '' : ' · ' + span(b, e)) : span(b, e), ic: 'i:clock', dep, b, e }))) })) });
/* Harvested works (Met, Art Institute of Chicago, National Gallery of Art): merged into periods → movements → artists. */
(function mergeHarvest() {
  const H = window.HARVEST || [], slug = s => s.normalize('NFKD').replace(/[^\w]/g, '').toLowerCase(), MUSNAME = { met: 'The Metropolitan Museum of Art', aic: 'the Art Institute of Chicago', nga: 'the National Gallery of Art in Washington' };
  const RANGES = { renaissance: 'c. 1400 – 1600', baroque: 'c. 1590 – 1770' };
  H.forEach(m => {
    const era = ART.ERAS.find(e => e.id === m.era); if (!era) return; if (RANGES[era.id]) era.range = RANGES[era.id];
    let mv = era.c.find(x => x.id === m.id); if (!mv) { mv = { id: m.id, kind: 'move', n: m.n, abbr: m.abbr, line: m.line, c: [] }; era.c.push(mv); }
    m.artists.forEach(a => {
      if (!a.works.length) return;
      let ar = mv.c.find(x => x.kind === 'artist' && slug(x.n) === slug(a.n));
      if (!ar) { ar = { id: slug(a.n) + '-' + m.id, kind: 'artist', n: a.n, life: a.life, nat: a.nat, ini: a.n.split(' ').filter(w => /^[A-ZÀ-Ý]/.test(w)).map(w => w[0]).join('').slice(0, 2), line: a.pl, c: [] }; mv.c.push(ar); }
      ar.bio = ar.bio || a.bio;
      a.works.forEach(w => ar.c.push({ id: w.id, kind: 'work', n: w.n, y: w.y, dt: w.dt || '', m: w.m || '', pl: a.pl, co: a.co, pal: ['#d9cdb4', '#a88f62', '#5c4a33', '#211b14'],
        sh: w.w > w.h * 1.15 ? 'land' : 'port', fr: 'gilt', auto: true, s: a.bio + ' This work is in the collection of ' + MUSNAME[w.mus] + '.', lk: '' }));
      ar.c.sort((p, q) => (p.y || 0) - (q.y || 0));
    });
  });
})();
/* Breadth: every period filled from the Met (CC0). Named makers get their own artist node when they appear twice or more in a topic. */
(function mergeBroad() {
  const BD = window.BROAD; if (!BD) return; const slug = s => s.normalize('NFKD').replace(/[^\w]/g, '').toLowerCase(), clean = s => String(s || '').replace(/<[^>]+>/g, '').trim();
  BD.eras.forEach(([id, n, ic, range, dept, line]) => { if (!ART.ERAS.find(e => e.id === id)) ART.ERAS.push({ id, kind: 'era', n, ic, range, dept, line, c: [] }); });
  BD.movements.forEach(m => {
    const era = ART.ERAS.find(e => e.id === m.era); if (!era || !m.works.length) return;
    let mv = era.c.find(x => x.id === m.id); if (!mv) { mv = { id: m.id, kind: 'move', n: m.n, abbr: m.abbr, line: m.line, c: [] }; era.c.push(mv); }
    mv.intro = m.intro;
    const counts = {}; m.works.forEach(w => { if (w.artist) counts[w.artist] = (counts[w.artist] || 0) + 1; });
    m.works.forEach(w => {
      const node = { id: w.id, kind: 'work', n: clean(w.n), y: w.y, dt: w.dt, m: w.m, pl: w.pl || w.culture || '', co: w.co || '', pal: ['#d9cdb4', '#a88f62', '#5c4a33', '#211b14'],
        sh: w.w > w.h * 1.15 ? 'land' : 'port', fr: m.era === 'photo' ? 'plain' : (w.m || '').match(/oil|tempera|canvas|panel/i) ? 'gilt' : 'none', auto: true, hdr: 'About ' + m.n,
        s: m.intro + (w.culture ? ' This piece: ' + clean(w.culture) + (w.dt ? ', ' + w.dt : '') + '.' : '') + ' In the collection of The Metropolitan Museum of Art.', lk: '' };
      if (w.artist && counts[w.artist] > 1) {
        let ar = mv.c.find(x => x.kind === 'artist' && slug(x.n) === slug(w.artist));
        if (!ar) { ar = { id: slug(w.artist) + '-' + m.id, kind: 'artist', n: w.artist, life: (w.life || '').replace(/^.*?,\s*/, '') || '', nat: (w.life || '').split(',')[0] || '', ini: w.artist.split(' ').filter(x => /^[A-ZÀ-Ý]/.test(x)).map(x => x[0]).join('').slice(0, 2) || w.artist[0], line: w.pl || '', c: [] }; mv.c.push(ar); }
        ar.c.push(node); ar.c.sort((p, q) => (p.y || 0) - (q.y || 0));
      } else mv.c.push(node);
    });
  });
})();
/* Within each movement, artists are listed A–Z by the name people look them up under (works without a named artist come first). */
/* ArtSpin canon: every movement's full roster (artists chosen the way an art-history survey covers the period; works and images from
   Wikidata / Wikimedia Commons). Shells and counts are baked in; each era's artists load the first time you open one of its movements. */
const CANON = window.CANON_INDEX || {}, CANON_LOADED = {};
(function canonShells() {
  Object.entries(CANON).forEach(([eraId, mvs]) => { const era = ART.ERAS.find(e => e.id === eraId); if (!era) return;
    mvs.forEach(([id, n, abbr, line, intro, na, nw]) => { let mv = era.c.find(x => x.id === id);
      if (!mv) { mv = { id, kind: 'move', n, abbr, line, c: [] }; era.c.push(mv); } else { mv.n = n; mv.line = line || mv.line; }
      if (intro) mv.intro = intro; mv.canon = eraId; mv.cn = [na, nw]; }); });
})();
const SORTKEY = { 'Rembrandt van Rijn': 'Rembrandt', 'Pieter Bruegel the Elder': 'Bruegel', 'Workshop of Robert Campin': 'Campin', 'Duccio di Buoninsegna': 'Duccio',
  'Élisabeth Vigée Le Brun': 'Vigée Le Brun', 'Katsushika Hokusai': 'Hokusai', 'Utagawa Hiroshige': 'Hiroshige', 'Han Gan': 'Han Gan', 'Guo Xi': 'Guo Xi', 'Sultan Muhammad': 'Sultan Muhammad' };
const sortKey = n => SORTKEY[n] || n.split(' ').slice(-1)[0];
(function sortArtists(n) { if (n.kind === 'move' && n.c) n.c.sort((a, b) => (a.kind === 'artist') - (b.kind === 'artist') || (a.kind === 'artist' && b.kind === 'artist' ? sortKey(a.n).localeCompare(sortKey(b.n), 'en', { sensitivity: 'base' }) : a.kind === 'work' && b.kind === 'work' ? (a.y || 0) - (b.y || 0) : 0));
  (n.c || []).forEach(sortArtists); })({ c: ART.ERAS });
/* ---- Directory (preview build): six shelves of cartridges. Live cartridges can be slotted onto the home wheel or parked;
   the rest are previews of what's coming. Outer ring = shelves, middle = that shelf's cartridges, inner = a few sample subjects. ---- */
const DIRMODE = window.DIR_PREVIEW === true, SIMPLE = DIRMODE, ONE = false;   // SIMPLE: plain hints, tap-to-open, shell colours. ONE (off): the one-ring lock, retired
const SHELVES = [
  ['animals', 'Animals', 'paw', '#d08b4c', 'Creatures, their homelands and their stories with people.', [
    ['g:pets', 'Pets & companions', 'dog', 'The animals that live with us.', [
      ['dogs', 'DogSpin', 'dog', 'Every breed, the jobs they were bred for, and the dogs that changed history.', ['Corgi', 'Shiba Inu', 'Border Collie', 'Dachshund', 'Saint Bernard', 'Greyhound']],
      ['cats', 'CatSpin', 'cat', 'Breeds, wild cousins, and the sacred cats of Egypt.', ['Maine Coon', 'Egyptian Mau', 'Siamese', 'Sphynx']],
      ['horses', 'HorseSpin', null, 'Breeds and the horses that changed farming, travel and war.', ['Arabian', 'Clydesdale', 'Mustang', 'Shetland pony']],
      ['smallpets', 'PetSpin', null, 'Hamsters, rabbits, guinea pigs, parrots and fish.', ['Hamster', 'Rabbit', 'Goldfish', 'Budgie']]]],
    ['g:farm', 'Farm animals', null, 'Cows, pigs, sheep, goats and chickens, and how they shaped our food.', [
      ['farm', 'FarmSpin', null, 'The farm animals of the world and the breeds behind them.', ['Highland cattle', 'Merino sheep', 'Pot-bellied pig', 'Silkie chicken']]]],
    ['g:wild', 'Wild mammals', null, 'Big and small mammals of every continent.', [
      ['nature', null], ['wild', 'WildSpin', null, 'Elephants, wolves, bears, apes and big cats.', ['African elephant', 'Grey wolf', 'Polar bear', 'Snow leopard']]]],
    ['g:reptiles', 'Reptiles & amphibians', null, 'Snakes, lizards, turtles, crocodiles and frogs.', [
      ['reptiles', 'ReptileSpin', null, 'Cold-blooded survivors, some older than the dinosaurs.', ['Komodo dragon', 'King cobra', 'Galápagos tortoise', 'Poison dart frog']]]],
    ['g:birds', 'Birds', 'bird', 'Feathers, flight and song.', [
      ['birds', 'BirdSpin', 'bird', 'Families, migration, birdsong and feathers.', ['Arctic tern', 'Snowy owl', 'Hummingbird', 'Emperor penguin']]]],
    ['g:sea', 'Ocean life', 'fish', 'Sharks, whales, octopuses and the deep.', [
      ['sharks', 'SharkSpin', 'fish', 'Species, senses, ocean zones and sharks in legend.', ['Great white', 'Hammerhead', 'Whale shark', 'Greenland shark']],
      ['ocean', 'OceanSpin', null, 'Whales, octopuses, reefs and the deep sea.', ['Blue whale', 'Octopus', 'Great Barrier Reef', 'Anglerfish']]]],
    ['g:bugs', 'Insects & spiders', null, 'Swarms, silk, honey and webs.', [
      ['bugs', 'BugSpin', null, 'Insects and spiders, and what they do for us.', ['Honeybee', 'Monarch butterfly', 'Silkworm', 'Tarantula']]]],
    ['g:prehistoric', 'Prehistoric', 'dino', 'Dinosaurs and the giants of the Ice Age.', [
      ['dinos', 'DinoSpin', 'dino', 'Dinosaurs by era, the fossil hunters, and how we know what they looked like.', ['T. rex', 'Triceratops', 'Stegosaurus', 'Spinosaurus']],
      ['iceage', 'IceAgeSpin', null, 'Mammoths, sabre-tooth cats and giant sloths.', ['Woolly mammoth', 'Smilodon', 'Giant sloth']]]]]],
  ['plants', 'Plants', 'leaf', '#5fa55a', 'Trees, flowers and the plants that changed history.', [
    ['g:trees', 'Trees', 'leaf', 'The oldest, tallest and most useful trees.', [
      ['trees', 'TreeSpin', 'leaf', 'Giants, ancients and the trees people built with.', ['Giant sequoia', 'Baobab', 'Oak', 'Bristlecone pine']]]],
    ['g:flowers', 'Flowers', null, 'Blooms, their meanings and the manias they caused.', [
      ['flowers', 'FlowerSpin', null, 'Flowers, what they mean, and who grew them.', ['Tulip', 'Lotus', 'Rose', 'Cherry blossom']]]],
    ['g:crops', 'Food plants', null, 'The crops that fed empires and started wars.', [
      ['crops', 'CropSpin', null, 'Coffee, tea, cacao, spices, rice and wheat.', ['Coffee', 'Cacao', 'Black pepper', 'Rice']]]],
    ['g:garden', 'Garden & houseplants', null, 'What grows at home and how.', [
      ['garden', 'GardenSpin', null, 'Houseplants, kitchen gardens and how to keep them alive.', ['Monstera', 'Basil', 'Succulents', 'Bonsai']]]],
    ['g:fungi', 'Fungi', null, 'Mushrooms, moulds and the networks under the forest.', [
      ['fungi', 'FungiSpin', null, 'Mushrooms, moulds and the wood-wide web.', ['Fly agaric', 'Truffle', 'Penicillium']]]]]],
  ['arts', 'Arts & Culture', 'palette', '#c8943e', 'Real works, real makers, and the story behind each.', [
    ['art', null], ['music', null], ['lit', null],
    ['film', 'FilmSpin', 'film', 'Film from silent to today: directors, genres, how films are made.', ['Charlie Chaplin', 'Film noir', 'Animation', 'Bollywood']],
    ['arch', 'ArchSpin', 'column', 'Buildings and the people who built them.', ['The pyramids', 'Gothic cathedrals', 'Skyscrapers']],
    ['myth', 'MythSpin', 'mask', 'Gods and monsters of every culture, side by side.', ['Thor', 'Anansi', 'Medusa', 'Quetzalcoatl']]]],
  ['science', 'Science & Space', 'flask', '#5b8def', 'Discoveries, the people behind them, and the universe.', [
    ['astro', null], ['science', 'ScienceSpin', 'flask', 'Big discoveries and the people who made them.', ['Penicillin', 'Gravity', 'DNA', 'Electricity']],
    ['earth', 'EarthSpin', null, 'Volcanoes, earthquakes, weather, rocks and gems.', ['Vesuvius', 'Tornadoes', 'Diamonds']],
    ['body', 'BodySpin', null, 'How the body works, for curious kids.', ['The heart', 'The brain', 'Bones']],
    ['invent', 'InventSpin', null, 'Inventions and inventors, from the wheel to the phone.', ['Printing press', 'Telephone', 'Light bulb']]]],
  ['places', 'Places & People', 'globe', '#3aa37a', 'Where things come from, and who was there.', [
    ['travel', null], ['history', null], ['food', null], ['lingo', null],
    ['cities', 'CitySpin', null, 'Single great cities, explored deep.', ['New York', 'Rome', 'Tokyo', 'Cairo']],
    ['people', 'PeopleSpin', 'user', 'Lives that changed things, and everywhere they touched.', ['Frida Kahlo', 'Nelson Mandela', 'Marie Curie']]]],
  ['mind', 'Mind & Wonder', 'yogi', '#9b7bd8', 'Bigger questions, calmer pace.', [
    ['wisdom', null], ['blown', null], ['yoga', 'YogaSpin', 'yogi', 'Poses, breath, meditation, meaning and history.', ['Lotus pose', 'Sun salutation', 'Breathwork', 'Patanjali']],
    ['puzzles', 'PuzzleSpin', null, 'Riddles, codes and puzzles, with their history.', ['Enigma machine', 'Sudoku', 'Rubik’s Cube']]]],
  ['play', 'Play', 'spinner', '#8a9099', 'The wheel as an instrument or a toy.', [
    ['fidget', null], ['quiz', 'QuizSpin', null, 'Questions drawn from the cartridges you’ve explored. For kids mode.', ['Animals quiz', 'Art quiz']],
    ['story', 'StorySpin', null, 'Each ring picks a character, a place and a problem.', ['A dragon', 'In Venice', 'Lost key']]]]];
function mkCart([cid, cn, cic, cl, samples], hue) { const P = PORTALS.find(x => x.id === cid);
  if (cid.startsWith('g:')) return { id: 'grp-' + cid.slice(2), kind: 'group', n: cn, ic: cic ? 'i:' + cic : null, hue, line: cl, c: samples.map(x => mkCart(x, hue)) };
  if (P) return P;   // a live portal sits on its shelf itself
  return { id: 'cart-' + cid, kind: 'cart', live: null, n: cn, ic: cic ? 'i:' + cic : null, hue, line: cl, c: (samples || []).map(sn => ({ id: 'cart-' + cid + '.' + sn.toLowerCase().replace(/[^a-z0-9]+/g, '-'), kind: 'note', n: sn })) }; }
const SHELFN = SHELVES.map(([id, n, ic, hue, line, carts]) => ({ id: 'sh-' + id, kind: 'shelf', n, ic: 'i:' + ic, hue, line, c: carts.map(x => mkCart(x, hue)) }));
const MINE = { id: 'mine', kind: 'shelf', mine: true, n: 'My Wheels', ic: 'i:star', hue: '#4ea1ff', line: 'Your favourite wheels, all in one place.', c: [] };
const cartsIn = n => n.kind === 'cart' || n.kind === 'portal' ? [n] : (n.c || []).flatMap(cartsIn);
const ALLP = PORTALS.map(p => p.id);
let WHEEL = (store.get('wheel', null) || ALLP).filter(id => ALLP.includes(id));
const ROOT = { id: 'home', kind: 'home', n: 'MindSpin', c: DIRMODE ? [MINE].concat(SHELFN) : PORTALS };
const NODES = { home: ROOT }, WORKS = [];
(function reg(n, p, ctx) {
  NODES[n.id] = n; if (p) n.parent = p.id;
  const c2 = { ...ctx }; if (n.kind === 'portal') { c2.pt = n; } else if (ctx.pt) n.pt = ctx.pt;
  if (n.kind === 'portal' && !n.fidget && n.id !== 'art') n.soon = true; if (ctx.soon) n.soon = true; if (n.soon) c2.soon = true;
  if (n.kind === 'era') c2.era = n; if (n.kind === 'move') c2.move = n; if (n.kind === 'artist') c2.artist = n;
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
    mk('story', w.hdr || (w.auto ? 'About the artist' : 'Story'), 'i:book', { relIds }),
    ...(w.lk ? [mk('look', 'Look closer', 'i:look', { relIds })] : []),
    mk('era', (Math.abs(near[near.length - 1].y - w.y) <= 30 ? 'Same era · ' : 'Closest in time · ') + near.length, 'i:clock', { c: near.map(o => portal(w.id + 'e', o.id)) }),
    mk('place', 'Made in ' + w.pl, 'i:pin', { c: chans.concat(samePlace.map(o => portal(w.id + 'p', o.id))) }),
    mk('make', 'Medium & making', 'i:brush', { relIds: sameFam.map(o => o.id) })];
  if (LIVE) { const th = mk('threads', 'Follow the threads', 'i:link', {}); th.c = threadsOf(w, th); if (th.c.length) list.push(th); }
  if (byArtist.length) list.push(mk('artist', 'More by ' + w.artist.n.split(' ').slice(-1)[0], 'i:user', { c: byArtist.map(o => portal(w.id + 'a', o.id)) }));
  list.forEach(f => { (f.c || []).forEach(x => { if (x.kind === 'chan') { x.parent = f.id; NODES[x.id] = x; } }); });
  return (FAC[w.id] = list);
}
const relCache = {};
/* FidgetSpin: plain beads on every ring, no content behind them */
const BEADS = [12, 10, 8].map((k, i) => Array.from({ length: k }, (_, j) => ({ id: 'bead' + i + '.' + j, kind: 'bead', n: 'Spin', ic: 'i:dot', ring: i })));
const inFidget = () => S.frame === 'fidget';
const RI = () => [0, 1, 2];
function kidsOfNode(n) {
  if (!n) return [];
  if (n.kind === 'bead' || n.id === 'fidget' || n.kind === 'home' || (n.kind === 'note' && String(n.id).startsWith('cart-'))) return kidsRaw(n);
  if (n.both && S.frame === n.id) return n.outer;   /* Kaleidoscopes opened: the outer ring holds the bright looks (device/spinnav.js) */
  if (n.kind === 'spinx' || n.kind === 'mspin') return [];   /* a spinner is played, not opened up: nothing under it */
  if (n.kind === 'gact' && S.frame !== n.id) return otherGames(n);   /* inside a game the next ring is always the other games, whichever action is on top */
  const k = kidsRaw(n); return k && k.length ? k : fallbackKids(n);
}
const OG = {};
function otherGames(n) { let gn = NODES[n.parent]; while (gn && gn.kind !== 'game') gn = NODES[gn.parent];   /* the game this action belongs to (grown-up or Kids) */
  const sh = gn && NODES[gn.parent], c = sh ? (sh.c || []) : []; if (!gn) return [];
  if (OG[gn.id] && OG[gn.id].len === c.length) return OG[gn.id].l;
  const i = c.findIndex(x => (x.ref || x.id) === gn.id), l = c.slice(i + 1).concat(c.slice(0, Math.max(0, i))).map(x => portal('og-' + gn.id, x.ref || x.id));
  OG[gn.id] = { len: c.length, l }; return l; }
/* Nothing is ever a dead end: when a node has nothing of its own underneath, the ring fills with its nearest neighbours
   (same section, then the level above), and finally the portals themselves. */
function fallbackKids(n) {
  if (SIMPLE && (typeof KIDS !== 'undefined' && KIDS.on())) return KIDS.fallback(n);   /* Kids Mode: never falls out into the grown-up wheels */
  const out = [], seen = new Set([n.id]);
  for (let a = NODES[n.parent]; a && out.length < 6; a = NODES[a.parent]) {
    (a.kidsW || a.c || []).forEach(x => { const id = x.ref || x.id; if (seen.has(id) || x.kind === 'note' || x.id === n.id) return; seen.add(id); out.push(portal(n.id + 'f', id)); });
    if (a.kind === 'portal' || a.kind === 'home') break;
  }
  if (out.length < 6) PORTALS.forEach(P => { if (!seen.has(P.id)) out.push(portal(n.id + 'f', P.id)); });
  return out;
}
function kidsRaw(n) {
  if (!n) return [];
  if (n.ref) return kidsOfNode(NODES[n.ref]);
  if (n.id === 'fidget') return BEADS[0];
  if (n.kind === 'bead') return n.ring < 2 ? BEADS[n.ring + 1] : [];
  if (n.mine) return WHEEL.map(id => portal('mine', id));
  if (n.kind === 'cart') return n.c;
  if ((n.kind === 'game' || n.kind === 'gact') && typeof GAMES !== 'undefined') return GAMES.kids(n);
  if (/^bad/.test(n.kind || '') && typeof BAD !== 'undefined') return BAD.kids(n);
  if (n.dog) { dogLoad(); return n.c; }
  if (n.kind === 'breed') return breedKids(n);
  if (n.kind === 'move' && n.canon && LIVE && !CANON_LOADED[n.canon]) loadCanon(n.canon);
  if (n.kind === 'slice') return sliceKids(n);
  if (n.kind === 'wiki') return wikiKids(n);
  if (n.kind === 'pick' && LIVE) { n.q = n.q || n.n; n.ctx = n.ctx || (NODES[n.parent] || {}).n; return wikiKids(n); }
  if (n.kind === 'work') { if (n.live && !n.ok) { ensureObj(n); return liveNeighbours(n); } return facets(n); }
  if (n.c && n.c.length) return n.c;
  if (n.relIds) return relCache[n.id] || (relCache[n.id] = n.relIds.filter(id => NODES[id]).map(id => portal(n.id, id)));
  return [];
}
const tgt = it => it && it.ref ? NODES[it.ref] : it;
/* ---- Wikipedia: deep reading and endless connections (hosted site only). Text is CC BY-SA, credited and linked wherever shown. ---- */
const WP = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&';
const WCACHE = new Map(), TCACHE = new Map(), META = new Map(), WKEY = new Map(); let WN = 0;
const jget = (u, tries = 3) => fetch(u).then(r => {   // waits and retries if Wikipedia asks us to slow down
  if (r.ok) return r.json();
  if ((r.status === 429 || r.status >= 500) && tries > 1) { const w = Math.min(8, +(r.headers.get('retry-after') || 2)) * 1000 + Math.random() * 600; return new Promise(res => setTimeout(res, w)).then(() => jget(u, tries - 1)); }
  return Promise.reject(r.status); });
const wURL = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
function wTitle(q, ctx) {   // the exact page when it exists and isn't a disambiguation page, otherwise the best search hit
  const k = q + '|' + (ctx || ''); if (TCACHE.has(k)) return TCACHE.get(k);
  const p = jget(WP + 'action=query&redirects=1&prop=pageprops&ppprop=disambiguation&titles=' + encodeURIComponent(q)).then(d => {
    const pg = ((d.query || {}).pages || [])[0];
    if (pg && !pg.missing && !pg.invalid && !(pg.pageprops && 'disambiguation' in pg.pageprops)) return pg.title;
    return jget(WP + 'action=query&list=search&srlimit=1&srsearch=' + encodeURIComponent(q + (ctx ? ' ' + ctx : ''))).then(r => ((r.query || {}).search[0] || {}).title || null);
  }).catch(() => null);
  TCACHE.set(k, p); return p;
}
function wFromWikidata(url) {
  const q = (url || '').split('/').pop(); if (!/^Q\d+$/.test(q)) return Promise.resolve(null);
  if (TCACHE.has(q)) return TCACHE.get(q);
  const p = jget('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=sitelinks&sitefilter=enwiki&ids=' + q)
    .then(d => (((d.entities || {})[q] || {}).sitelinks || {}).enwiki ? d.entities[q].sitelinks.enwiki.title : null).catch(() => null);
  TCACHE.set(q, p); return p;
}
const STOPH = /^(see also|references|notes|further reading|external links|bibliography|sources|citations|footnotes|gallery|works cited|explanatory notes|selected works|list of works|discography|filmography)$/i;
const JUNK = '.reference,.reflist,.references,.navbox,.vertical-navbox,.hatnote,.mw-editsection,.sistersitebox,.metadata,.ambox,.noprint,.mw-empty-elt,.shortdescription,style,.infobox,.thumb,figure,table,.gallery,.mw-references-wrap,sup';
function wPage(title) {
  if (WCACHE.has(title)) return WCACHE.get(title);
  const p = jget(WP + 'action=parse&redirects=1&prop=text&disabletoc=1&disableeditsection=1&page=' + encodeURIComponent(title)).then(d => {
    const doc = new DOMParser().parseFromString(d.parse.text, 'text/html'), root = doc.querySelector('.mw-parser-output') || doc.body;
    const seen = new Set([d.parse.title]), links = [];
    root.querySelectorAll('a[href^="/wiki/"]').forEach(a => {
      if (a.closest('.reference,.reflist,.references,.navbox,.vertical-navbox,.hatnote,.sistersitebox,.metadata,.ambox,.mw-references-wrap')) return;
      let t; try { t = decodeURIComponent(a.getAttribute('href').slice(6).split('#')[0]).replace(/_/g, ' '); } catch (e) { return; }
      if (!t || t.includes(':') || seen.has(t) || /^(\d{1,4}s?( BC| AD| BCE| CE)?|\d{1,2}(st|nd|rd|th) century( BC)?|List of .*|ISBN)$/i.test(t) || /^(January|February|March|April|May|June|July|August|September|October|November|December) \d/.test(t)) return;
      seen.add(t); links.push(t);
    });
    let stop = false; for (const h of root.querySelectorAll('h2')) if (STOPH.test(h.textContent.trim())) { const box = h.closest('.mw-heading') || h; let x = box; while (x) { const nx = x.nextElementSibling; x.remove(); x = nx; } break; }
    root.querySelectorAll(JUNK).forEach(e => e.remove());
    const secs = [{ h: '', ps: [] }]; let words = 0;
    root.querySelectorAll('h2,h3,p,li,blockquote').forEach(el => {
      if (el.tagName === 'LI' && el.querySelector('ul,ol')) return;
      const tx = el.textContent.replace(/\[(\d+|[a-z]|citation needed|note \d+)\]/g, '').replace(/\s+/g, ' ').trim(); if (!tx) return;
      if (/^H[23]$/.test(el.tagName)) { secs.push({ h: tx, sub: el.tagName === 'H3', ps: [] }); return; }
      if (el.closest('li') && el.tagName !== 'LI') return;
      secs[secs.length - 1].ps.push(el.tagName === 'LI' ? '• ' + tx : tx); words += tx.split(' ').length;
    });
    return { title: d.parse.title, url: wURL(d.parse.title), secs: secs.filter(x => x.ps.length), links: links.slice(0, 160), words };
  });
  p.catch(() => WCACHE.delete(title)); WCACHE.set(title, p); return p;
}
function wMeta(nodes) {   // short descriptions and pictures for a batch of connections
  const need = nodes.filter(n => n.title && !META.has(n.title)); const out = [];
  for (let i = 0; i < need.length; i += 50) out.push(need.slice(i, i + 50));
  return out.reduce((pr, batch, bi) => pr.then(() => bi ? new Promise(r => setTimeout(r, 1200)) : 0).then(() => jget(WP + 'action=query&redirects=1&prop=pageimages|description&piprop=thumbnail|original&pithumbsize=320&titles=' + encodeURIComponent(batch.map(n => n.title).join('|'))).then(d => {
    const red = {}; ((d.query || {}).redirects || []).forEach(r => red[r.to] = (red[r.to] || []).concat(r.from)); ((d.query || {}).normalized || []).forEach(r => red[r.to] = (red[r.to] || []).concat(r.from));
    ((d.query || {}).pages || []).forEach(pg => { const m = { d: pg.description || '', th: (pg.thumbnail || {}).source || '', big: (pg.original || {}).source || '', miss: !!pg.missing }; [pg.title].concat(red[pg.title] || []).forEach(t => META.set(t, m)); });
    batch.forEach(n => { applyMeta(n); refreshLive(n.id); });
  }).catch(() => {})), Promise.resolve());
}
function applyMeta(n) { const m = META.get(n.title); if (!m) return; n.desc = m.d; if (m.th) { IMG[n.id] = m.th; n.big = m.big; } }
function wNode(parent, title, opt) {   // one connection: a Wikipedia page hanging off `parent` in the wheel
  const key = parent.id + '|' + (title || (opt && (opt.wd || opt.q))); if (WKEY.has(key)) return NODES[WKEY.get(key)];
  const id = 'wk' + (++WN), n = Object.assign({ id, kind: 'wiki', title, n: title, parent: parent.id, pt: parent.pt, ic: 'i:link' }, opt || {});
  NODES[id] = n; WKEY.set(key, id); if (title) applyMeta(n); return n;
}
const wordsOf = s => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(x => x.length > 2 && !/^(the|and|with|from|for|his|her)$/.test(x));
function wLoad(n) {
  if (n.page || n.nowiki) return Promise.resolve(n); if (n.busy) return n.busy;
  const find = n.title ? Promise.resolve(n.title) : (n.wd ? wFromWikidata(n.wd) : Promise.resolve(null)).then(t => t || (n.q ? wTitle(n.q, n.ctx) : null));
  n.busy = find.then(t => {
    if (t && n.strict) { const a = wordsOf(t), b = wordsOf(n.strict); if (!b.length || b.filter(x => a.includes(x)).length / b.length < .6) t = null; }
    if (!t) { n.nowiki = true; n.busy = null; refreshLive(n.id); return n; }
    n.title = t; if (n.lab) n.n = n.lab + ' · ' + t; else n.n = t;
    return wPage(t).then(pg => {
      n.page = pg; n.title = pg.title; const kids = pg.links.map(l => wNode(n, l)); n.kidsW = kids.length ? kids : null; n.busy = null;
      refreshLive(n.id); wMeta([n].concat(kids)); return n;
    });
  }).catch(() => { n.busy = null; return n; });
  return n.busy;
}
function wikiKids(n) { if (n.kidsW) return n.kidsW; if (!n.nowiki) wLoad(n); return fallbackKids(n); }
/* The threads out of a work: the work itself, its artist, its time, its place. Each one opens a whole web of further connections. */
function threadsOf(w, at) {
  if (!LIVE) return [];
  const sur = w.artist ? w.artist.n.split(' ').slice(-1)[0] : (w.artName || '').split(' ').slice(-1)[0];
  const out = [];
  if (w.live ? w.wdObj : w.artist) out.push(wNode(at, null, { lab: 'The work', n: 'The work · ' + w.n, wd: w.wdObj, q: w.live ? null : w.n + ' ' + sur + ' painting', strict: w.live ? null : w.n }));
  const an = w.artist ? w.artist.n : w.artName;
  if (an || w.wdArt) out.push(wNode(at, null, { lab: 'The artist', n: 'The artist · ' + (an || 'loading'), wd: w.wdArt, q: an || null }));
  const cent = y => { const c = Math.floor(Math.abs(y) / 100) + 1, sf = c % 100 > 10 && c % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[c % 10] || 'th'); return c + sf + '-century' + (y < 0 ? ' BC' : ''); };
  const tq = w.live ? (w.per || w.cult || (w.y ? cent(w.y) + ' ' + (w.nat || '') + ' ' + (w.cls || 'art').toLowerCase() : '')).trim() : (w.move ? w.move.n : ''), tctx = w.live ? (w.move ? w.move.n : '') : 'art';
  if (tq) out.push(wNode(at, null, { lab: 'The time', n: 'The time · ' + tq, q: tq, ctx: tctx }));
  const pq = (w.live ? (w.city || w.pl) : w.pl || '').split(',')[0].trim();
  if (pq) out.push(wNode(at, null, { lab: 'The place', n: 'The place · ' + pq, q: pq, ctx: w.co && w.co !== pq ? w.co : '' }));
  return out;
}
function wikiScreen(t) {
  if (!t.page && !t.nowiki) wLoad(t);
  const pg = t.page, lead = pg ? (pg.secs[0] || { ps: [] }).ps.join(' ') : '', p = t.pt || {}, nk = (t.kidsW || []).length;
  const pic = IMG[t.id];
  return (pic ? `<img class="bgart kb" src="${esc(pic)}" alt="">` : `<div class="stub" style="--h:${p.hue || '#5b6b8a'}"><div class="glyph">${svgI('link')}</div></div>`) +
    `<div class="shadeL"></div><div class="card wiki"><div class="k">${esc(p.n || 'MindSpin')}${t.lab ? ' · ' + esc(t.lab) : ''}</div><h2>${esc(t.title || t.n)}</h2>${t.desc ? `<div class="s">${esc(t.desc)}</div>` : ''}
    <p class="lead">${t.nowiki ? 'No encyclopedia page found for this one. Its neighbours are on the ring.' : pg ? esc(lead.slice(0, 340)) + (lead.length > 340 ? '…' : '') : 'Finding connections…'}</p>
    <div class="m">${pg ? `<span class="pill ready">${nk} connections · Select</span><span class="pill">Open · read ${Math.max(1, Math.round(pg.words / 230))} min</span>` : ''}</div>
    ${pg ? `<div class="src">From Wikipedia · CC BY-SA</div>` : ''}</div>`;
}
function wikiBody(pg, all) {   // all sections, as readable chapters
  return pg.secs.map((sc, i) => (i && sc.h ? `<h${sc.sub ? 5 : 4}>${esc(sc.h)}</h${sc.sub ? 5 : 4}>` : '') + sc.ps.map(x => `<p>${esc(x)}</p>`).join('')).join('');
}
function chapterHTML(n, i) {
  const pg = n.page; if (!pg) return '';
  const lead = (pg.secs[0] || { ps: [] }).ps, rest = { ...pg, secs: [{ h: '', ps: lead.slice(2) }].concat(pg.secs.slice(1)) };
  return `<h3 class="ch"><span>${esc(n.lab || '')}</span>${esc(pg.title)}</h3>${IMG[n.id] ? `<img class="chimg" src="${esc(IMG[n.id])}" alt="" data-zoom="${n.id}">` : ''}${n.desc ? `<p class="meta">${esc(n.desc)}</p>` : ''}
    ${lead.slice(0, 2).map(x => `<p>${esc(x)}</p>`).join('')}
    <details><summary>Read the full chapter · ${Math.max(1, Math.round(pg.words / 230))} min</summary>${wikiBody(rest)}</details>
    <p class="credit">From Wikipedia's article <a href="${pg.url}" target="_blank" rel="noopener">${esc(pg.title)}</a>, CC BY-SA 4.0. <button class="chip" data-go="${n.id}">Spin its ${(n.kidsW || []).length} connections</button></p>`;
}
/* ---- ArtSpin canon loading ---- */
const slugA = s => String(s).normalize('NFKD').replace(/[^\w]/g, '').toLowerCase();
function loadCanon(era) {
  if (CANON_LOADED[era]) return CANON_LOADED[era];
  CANON_LOADED[era] = fetch('art/' + era + '.json').then(r => r.json()).then(d => { mergeCanon(era, d); return true; })
    .catch(() => { delete CANON_LOADED[era]; toast('Couldn’t load this period yet. Check your connection and try again.'); });
  return CANON_LOADED[era];
}
function regKid(n, parent) { NODES[n.id] = n; n.parent = parent.id; n.pt = parent.pt;
  if (n.kind === 'work') { n.era = parent.era || (NODES[parent.parent] || {}).era; n.move = parent.move; n.artist = parent.kind === 'artist' ? parent : null; WORKS.push(n); } }
function mergeCanon(eraId, mvs) {
  const era = NODES[eraId]; if (!window.ART_META) window.ART_META = {};
  mvs.forEach(m => {
    const mv = NODES[m.id]; if (!mv) return; mv.era = era; mv.move = mv;
    const keepMem = (mv.c[mod(S.mem[m.id] || 0, mv.c.length || 1)] || {}).id, keepRing = RG.map(r => r.key === m.id && r.list.length ? (r.list[mod(Math.round(r.mode === 'snap' ? r.target : r.pos), r.list.length)] || {}).id : null);
    m.artists.forEach(a => {
      let ar = mv.c.find(x => x.kind === 'artist' && slugA(x.n) === slugA(a.n));
      if (!ar) { ar = { id: 'ca' + a.q + '-' + m.id, kind: 'artist', n: a.n, life: a.life, nat: a.nat, line: a.pl, c: [],
          ini: a.n.split(' ').filter(w => /^[A-ZÀ-Ý]/.test(w)).map(w => w[0]).join('').slice(0, 2) || a.n.slice(0, 2) };
        mv.c.push(ar); regKid(ar, mv); ar.era = era; ar.move = mv; }
      ar.bio = ar.bio || a.bio; ar.wp = a.wp; ar.life = ar.life || a.life;
      const have = new Set(ar.c.map(w => slugA(w.n)));
      a.works.forEach(w => { if (have.has(slugA(w.n))) return; have.add(slugA(w.n));
        const id = w.id + '~' + m.id, paint = /paint|altarpiece|fresco|panel|portrait|triptych|diptych|still life|landscape/i.test(w.m || 'painting');
        const node = { id, kind: 'work', n: w.n, y: w.y, dt: w.dt || (w.y ? (w.y < 0 ? -w.y + ' BCE' : String(w.y)) : ''), m: w.m ? w.m[0].toUpperCase() + w.m.slice(1) : '', pl: a.pl, co: a.nat,
          pal: ['#d9cdb4', '#a88f62', '#5c4a33', '#211b14'], sh: 'port', fr: paint ? 'gilt' : 'none', auto: true, by: a.n,
          s: (a.bio ? a.bio.split(/(?<=\.)\s/)[0] + ' ' : '') + (w.col ? 'This work is in the collection of ' + w.col + '.' : ''), lk: '', big: w.b };
        ar.c.push(node); regKid(node, ar); node.era = era; node.move = mv; node.artist = ar; IMG[id] = w.t;
        window.ART_META[id] = { url: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(w.f.replace(/ /g, '_')), src: 'Wikimedia Commons',
          lic: 'Public-domain photograph of the artwork, via Wikimedia Commons', mus: w.col || 'Wikimedia Commons', museum: w.col || 'see Wikimedia Commons' }; });
      ar.c.sort((p, q) => (p.y || 9999) - (q.y || 9999));
    });
    mv.c.sort((a, b) => (a.kind === 'artist') - (b.kind === 'artist') || (a.kind === 'artist' && b.kind === 'artist' ? sortKey(a.n).localeCompare(sortKey(b.n), 'en', { sensitivity: 'base' }) : 0));
    const at = id => mv.c.findIndex(x => x.id === id);   // stay on the same artist when the list grows
    if (keepMem && at(keepMem) >= 0) S.mem[m.id] = at(keepMem);
    RG.forEach((r, i) => { const id = keepRing[i]; if (id && at(id) >= 0) { PIN[m.id] = at(id); S.mem[m.id] = at(id); } });
    Object.keys(FAC).forEach(k => delete FAC[k]); refreshLive(m.id);
  });
  refreshLive(eraId);
}
/* ---- live Met loading ---- */
const OBJ = new Map(), QUEUE = []; let inflight = 0;
function liveNeighbours(w) {   // while a Met object loads, its neighbours in the same department and period show at once
  const sl = NODES[w.parent], list = (sl && sl.c) || [], i = list.indexOf(w);
  return list.slice(Math.max(0, i - 8), i + 9).filter(x => x !== w && x.kind === 'work').map(x => portal(w.id + 'n', x.id));
}
function sliceKids(n) {
  if (!n.c) { loadSlice(n); const ld = n.id + '~load'; NODES[ld] = NODES[ld] || { id: ld, kind: 'note', n: 'Loading from the Met…', ic: 'i:clock', parent: n.id }; return [NODES[ld]]; }
  return n.c;
}
function loadSlice(n, more) {
  if (n.busy || (more && n.c && n.c.length >= n.total)) return; n.busy = true;
  const q = new URLSearchParams({ q: '*', hasImages: 'true', departmentId: n.dep, limit: 600, offset: more ? n.c.length : 0 });
  if (n.hi) q.set('isHighlight', 'true'); else { q.set('dateBegin', n.b); q.set('dateEnd', n.e); }
  fetch(MET + '.1/search?' + q).then(r => r.json()).then(d => {
    n.total = d.total || 0; const nodes = (d.objectIDs || []).map(oid => liveNode(oid, n));
    n.c = (more ? n.c : []).concat(nodes);
    if (!n.c.length) { const em = n.id + '~empty'; NODES[em] = { id: em, kind: 'note', n: 'Nothing with an open image here yet', ic: 'i:clock', parent: n.id }; n.c = [NODES[em]]; }
    n.busy = false; refreshLive(n.id);
  }).catch(() => { n.busy = false; toast('Couldn’t reach the Met. Check your connection and spin again.'); });
}
function liveNode(oid, slice) {
  const id = 'mo' + oid; if (NODES[id]) return NODES[id];
  const dept = NODES['md' + slice.dep];
  return NODES[id] = { id, kind: 'work', live: true, oid, n: 'Loading…', parent: slice.id, era: NODES.metroot, move: dept, artist: null, y: slice.b || 0, dt: '', m: '', pl: '', co: '',
    pal: ['#cfc6b4', '#8f8573', '#4f4738', '#1c1915'], sh: 'port', fr: 'none', s: '', lk: '', auto: true, hdr: 'About this object' };
}
const NUDE = /\bnude|nudes\b|nudity|erotic/i;
function ensureObj(w) {
  if (w.ok || w.q) return w.p; w.q = true;
  w.p = new Promise(res => { QUEUE.push(() => fetch(MET + '/objects/' + w.oid).then(r => r.json()).then(o => { applyObj(w, o); res(w); }).catch(() => { w.q = false; res(w); })); pump(); });
  return w.p;
}
function pump() { while (inflight < 6 && QUEUE.length) { const job = QUEUE.pop(); inflight++; job().finally(() => { inflight--; pump(); }); } }
function applyObj(w, o) {
  OBJ.set(w.oid, o); w.ok = true; w.tags = (o.tags || []).map(t => t.term).join(' ');
  w.n = o.title || 'Untitled'; w.dt = o.objectDate || ''; w.y = o.objectBeginDate || w.y; w.m = o.medium || ''; w.by = o.artistDisplayName || o.culture || o.dynasty || o.period || '';
  w.pl = o.city || o.region || o.country || o.culture || ''; w.co = o.country || '';
  w.fr = o.classification === 'Paintings' ? 'gilt' : 'none';
  w.s = [o.objectName, o.culture, o.period || o.dynasty].filter(Boolean).join(' · ') + (o.artistDisplayName ? '. By ' + o.artistDisplayName + (o.artistDisplayBio ? ' (' + o.artistDisplayBio + ')' : '') : '') + '. ' + (o.creditLine || '');
  w.wdObj = o.objectWikidata_URL || ''; w.wdArt = o.artistWikidata_URL || ''; w.artName = o.artistDisplayName || ''; w.per = o.period || o.dynasty || o.reign || ''; w.cult = o.culture || ''; w.city = o.city || ''; w.nat = o.artistNationality || ''; w.cls = o.classification || '';
  if (o.isPublicDomain && o.primaryImageSmall) { IMG[w.id] = o.primaryImageSmall; w.big = o.primaryImage || ''; } else w.noimg = true;
  (window.ART_META = window.ART_META || {})[w.id] = { url: o.objectURL, oid: o.objectID, lic: o.isPublicDomain ? 'CC0 (Met Open Access)' : 'Image not open access', mus: 'The Met', museum: 'The Metropolitan Museum of Art' };
  kidsCheck(w); delete FAC[w.id]; refreshLive(w.id, w);
}
function kidsCheck(w) { w.hidden = S.kids && NUDE.test(w.tags || ''); if (w.hidden) { w.real = w.real || { n: w.n }; w.n = 'Hidden by the kids filter'; } else if (w.real) { w.n = w.real.n; w.real = null; } }
const liveImg = w => !w.live ? null : (w.hidden || w.noimg) ? Study.make(w) : null;
let rlT = 0; const rlSet = new Set();
const PIN = {};   // after a list grows, the artist to stay on (applied by the next refresh)
function refreshLive(id) { rlSet.add(id); clearTimeout(rlT); rlT = setTimeout(() => {
  const ids = new Set(rlSet); rlSet.clear();
  RG.forEach((r, i) => { if (ids.has(r.key)) fillRings(i, RG.map(x => Math.round(x.mode === 'snap' ? x.target : x.pos)));
    else { r.els.forEach(e => { if (e._k && ids.has(e._k)) e._k = null; }); renderRing(i, true); } });
  const f = focusItem(); if (f && ids.has(tgt(f).id)) { S.viewId = null; commitView(true); }
  RG.forEach((r, i) => { if (i < 2 && ids.has((sel(i) || {}).id) && RG[i + 1].key !== (sel(i) || {}).id) fillRings(i + 1); });
}, 60); }
const hasKids = t => !!t && t.kind !== 'note';   // every node leads somewhere (see fallbackKids)
function chain(n) { const out = []; while (n) { out.unshift(n); n = n.parent ? NODES[n.parent] : null; } return out; }
/* Images arrive in bundles (p/NN.jpg): fetched on first need, cut into blob URLs; a colour study shows for the moment it takes. */
const BLOB = {}, PACK = {};
function loadPack(n) {
  if (PACK[n]) return PACK[n];
  return PACK[n] = fetch('b/' + String(n).padStart(2, '0') + '.jpg').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(buf => {
    for (const [id, v] of Object.entries(IMG)) if (v[0] === n) BLOB[id] = URL.createObjectURL(new Blob([buf.slice(v[1], v[1] + v[2])], { type: 'image/jpeg' }));
    clearTimeout(loadPack.t); loadPack.t = setTimeout(refreshImages, 30);
  }).catch(() => { delete PACK[n]; });
}
function refreshImages() {
  try { S.viewId = null; commitView(true); RG.forEach((r, i) => { r.els.forEach(e => e._k = null); renderRing(i, true); }); if (S.art) showArticle(S.art); } catch (e) {}
}
function imgURL(w, size) { if (w.kind === 'breed') return (IMG[w.id] || '').replace(/\/\d+px-([^/]+)$/, '/250px-$1'); if (w.kind === 'wiki') return IMG[w.id] || ''; if (w.live) { if (!w.ok) ensureObj(w); const li = liveImg(w); if (li) return Study.make(w, size); } const v = IMG[w.id]; if (!v) return Study.make(w, size); if (typeof v === 'string') return v; if (BLOB[w.id]) return BLOB[w.id]; loadPack(v[0]); return Study.make(w, size); }
const imgOf = w => imgURL(w);
const bigOf = w => w.big || String(imgOf(w)).replace('/web-large/', '/original/').replace('!900,900', '!2400,2400').replace(/\/1280px-/, '/2560px-');
const thumbOf = w => imgURL(w, 72);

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
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  paw: '<ellipse cx="12" cy="15.5" rx="4.2" ry="3.6"/><circle cx="6.5" cy="10.5" r="1.8"/><circle cx="17.5" cy="10.5" r="1.8"/><circle cx="9.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/>',
  dog: '<path d="M7 9c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5v4.5c0 3-2.2 5.5-5 5.5s-5-2.5-5-5.5z"/><path d="M7.2 8.5 4 12.5l2.6 1.5M16.8 8.5l3.2 4-2.6 1.5"/><circle cx="10" cy="11" r=".7"/><circle cx="14" cy="11" r=".7"/><path d="M11 14.5h2l-1 1.2z"/>',
  cat: '<path d="M6 19v-8l-1-6 4.5 3h5L19 5l-1 6v8z"/><circle cx="9.8" cy="12.5" r=".7"/><circle cx="14.2" cy="12.5" r=".7"/><path d="M11 15h2l-1 1zM3.5 14.5l4 .6M20.5 14.5l-4 .6"/>',
  dino: '<path d="M3 18c3 0 4-3 6-3h4c2 0 3 1 3 3M9 15V9.5C9 7 10.5 5 13 5h2.5c1.5 0 2.5 1 2.5 2.5S17 10 15.5 10H13v5M11 18v2M15 18v2"/><circle cx="15.5" cy="7.2" r=".6"/>',
  fish: '<path d="M2.5 13c3-3.5 7-5 11.5-4.5l1.5-3.5 1.2 4.5c1.9.8 3.4 2 4.8 3.5-3.3 3-7.2 4.3-11.8 3.5L7 19l.8-3.5C5.7 15 3.9 14.2 2.5 13z"/><circle cx="17.5" cy="12" r=".6"/>',
  bird: '<path d="M4 14c2.5 0 4.5-1.5 6-4 1.2-2 2.8-3.5 5-3.5 1.6 0 2.8.8 3.5 2l2 .5-2 1c0 4-3.2 7-7.5 7H6.5z"/><circle cx="16" cy="8.8" r=".6"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5 18.5c-.6 1 .1 2 1.2 2h11.6c1.1 0 1.8-1 1.2-2l-5.5-9v-6"/><path d="M7.5 14.5h9"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
  film: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M7.5 5.5v13M16.5 5.5v13M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', plane: '<path d="M2.5 13.5l8-2 4-7.5 2 .5-2 7.5 6 1.5v2l-6-.5-2 5.5-2-.5.5-5.5-8 .5z"/>',
  back: '<path d="M10 6l-6 6 6 6M4 12h16"/>', shuffle: '<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.8 0 3.1-1.6 4.2-3.5M13.3 9.5C14.4 8 15.6 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>', open: '<path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  prev: '<path d="M15 5l-8 7 8 7z" fill="currentColor"/>', next: '<path d="M9 5l8 7-8 7z" fill="currentColor"/>',
  son: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', soff: '<path d="M4 10v4h4l5 4V6L8 10zM17 9.5l5 5M22 9.5l-5 5"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-15-1 10-6 15-15 15zM5 19l8-8"/>', fork: '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 3c-2 1-3 4-3 7h3v11"/>',
  rocket: '<path d="M12 2.5c3.5 2.5 5 6.5 4.5 11.5h-9C7 9 8.5 5 12 2.5zM7.5 14L5 18l3.5-1M16.5 14l2.5 4-3.5-1M10 18h4l-2 3.5z"/><circle cx="12" cy="9" r="1.6"/>',
  yogi: '<circle cx="12" cy="4.6" r="2.1"/><path d="M12 7v6.2M12 9.2c-1.6 1.2-3.3 2.6-4.6 4.4l-2.3.5M12 9.2c1.6 1.2 3.3 2.6 4.6 4.4l2.3.5M3.8 19.2c2.7-2.2 5.6-2.6 8.2-1.4 2.6-1.2 5.5-.8 8.2 1.4M6.4 19.4c2.4 1.6 8.8 1.6 11.2 0"/>',
  chat: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>', lamp: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2v.1h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  burst: '<path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"/><circle cx="12" cy="12" r="2.6"/>',
  spinner: '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="5" r="2.8"/><circle cx="6" cy="15.5" r="2.8"/><circle cx="18" cy="15.5" r="2.8"/><path d="M12 7.8v2M10.2 13.1l-2 1.2M13.8 13.1l2 1.2"/>',
  dot: '<circle cx="12" cy="12" r="3"/>', big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', small: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>' };
const svgI = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
let clipN = 0;
function specOf(it) { const t = tgt(it); if (!t) return 'i:book'; if (t.ic && t.ic.startsWith('pic:')) return t.ic; if (t.bimg && IMG[t.id]) return 'img:' + t.id;
  if (((t.kind === 'cart' || t.kind === 'group') && !t.ic) || t.kind === 'note') return 'tx:' + t.n.replace('Spin', '').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  if (t.kind === 'breed' && IMG[t.id]) return 'img:' + t.id;   /* each breed shows its own face on the wheel */
  if (t.kind === 'work') return 'img:' + t.id; if (t.kind === 'wiki') { if (IMG[t.id]) return 'img:' + t.id; const w = (t.title || t.n).replace(/^The (work|artist|time|place) · /, '').replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean); return 'tx:' + ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '··').slice(0, 2)).toUpperCase()); } if (t.kind === 'sec' || t.kind === 'pick') { const w = t.n.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean); return 'tx:' + (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); } if (t.kind === 'era') return 'i:' + t.ic; if (t.kind === 'move') return 'tx:' + t.abbr; if (t.kind === 'artist') return 'tx:' + t.ini; return t.ic || 'i:book'; }
function iconSVG(spec, r, rc) {
  const ix = spec.indexOf(':'), kind = spec.slice(0, ix), rest = spec.slice(ix + 1);
  if (kind === 'pic') { const id = 'ic' + (++clipN); return `<clipPath id="${id}"><circle r="${r}"/></clipPath><image href="${rest}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><circle class="po" r="${r}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>`; }   /* a picture file (the Kaleidoscope's miniatures) */
  if (kind === 'img') {
    const w = NODES[rest], id = 'ic' + (++clipN), fp = w && window.FOCAL && FOCAL[w.kb || w.bk2 || w.id];
    if (fp) {   /* a photo with a known face: zoom in on it so the wheel shows the dog's head, not its middle */
      const [fx, fy, ar, z] = fp, H2 = 2 * r * z, W2 = H2 * ar, x = Math.min(-r, Math.max(r - W2, -fx * W2)), y = Math.min(-r, Math.max(r - H2, -fy * H2));
      return `<clipPath id="${id}"><circle r="${r}"/></clipPath><image href="${thumbOf(w)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${W2.toFixed(1)}" height="${H2.toFixed(1)}" preserveAspectRatio="none" clip-path="url(#${id})"/><circle r="${r}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>`; }
    return `<clipPath id="${id}"><circle r="${r}"/></clipPath><image href="${thumbOf(w)}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/><circle r="${r}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>`;
  }
  const disc = `<circle r="${r}" fill="url(#gIcon)" stroke="${rc || '#9aa0a8'}" stroke-opacity=".55" stroke-width="1.2"/>`;
  if (kind === 'tx') return disc + `<text text-anchor="middle" dominant-baseline="central" font-size="${(rest.length > 2 ? r * .62 : r * .78).toFixed(1)}" font-weight="700" font-family="Inter,system-ui,sans-serif" fill="#e3e6ea">${esc(rest)}</text>`;
  return disc + `<g transform="translate(${-r * .62},${-r * .62}) scale(${(r * 1.24 / 24).toFixed(3)})" fill="none" stroke="#e3e6ea" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[rest] || P.book}</g>`;
}

/* ================= audio ================= */
let AC = null, NOISE = null, lastClick = 0, OUT = null, VOICES = 0, AT0 = 0;   // AT0: scheduling offset used by the loop player
let DEST = null;   // when set, voices go to this bus instead (the backing beat has its own, so it can be cut at a loop's seam)
const dest = () => DEST || OUT || AC.destination;
function audioInit() { try {
  if (navigator.audioSession && !window.MS_AMBIENT && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
  if (!AC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); const n = Math.floor(AC.sampleRate * .03); NOISE = AC.createBuffer(1, n, AC.sampleRate);
    const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, 22050); s.connect(AC.destination); s.start(0);
    if (SIMPLE) {   /* preview mix: a gentle glue compressor, make-up gain, then a fast limiter. The old single compressor (ratio 8 from -16 dB)
                       squashed the whole mix harder with every loop layer, until quiet parts vanished. */
      OUT = AC.createGain(); OUT.gain.value = .8; const glue = AC.createDynamicsCompressor(), mk = AC.createGain(), lim = AC.createDynamicsCompressor();
      glue.threshold.value = -20; glue.knee.value = 24; glue.ratio.value = 2.5; glue.attack.value = .012; glue.release.value = .22; mk.gain.value = 1.7;
      lim.threshold.value = -2.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
      OUT.connect(glue); glue.connect(mk); mk.connect(lim); lim.connect(AC.destination);
    } else { OUT = AC.createDynamicsCompressor(); OUT.threshold.value = -16; OUT.knee.value = 12; OUT.ratio.value = 8; OUT.attack.value = .003; OUT.release.value = .25; OUT.connect(AC.destination); } }
  if (AC.state !== 'running') AC.resume().catch(() => {}); } catch (e) {} }
['touchstart', 'touchend', 'pointerup', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, audioInit, { passive: true, capture: true }));
// iPhone pauses web audio when the app goes to the background or a call comes in. Wake it the moment we're back,
// and again on the next touch if Safari still wants a gesture (the listeners above handle that).
['visibilitychange', 'pageshow', 'focus'].forEach(ev => window.addEventListener(ev, () => { if (!document.hidden && AC && AC.state !== 'running') AC.resume().catch(() => {}); }));
function soundCheck() {   // after choosing a click level: if the phone still blocks audio, say how to fix it
  setTimeout(() => { if (S.nav && !live_()) toast('No sound yet: tap the wheel once, and check your iPhone isn’t on Silent.', 4200); }, 260);
}
/* iPhone haptics: Safari has no vibrate(), but tapping a native switch control gives a system haptic tick (iOS 18+).
   Works best from inside touch handlers, so drags tick from pointermove; coasting spins may tick less reliably. */
let hapLast = 0;
const HAP = (() => { if (navigator.vibrate) return null; try {
  const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', '');
  l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:-60px;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none'; l.appendChild(i);
  document.body.appendChild(l); return l; } catch (e) { return null; } })();
function hap() { const t = performance.now(); if (!HAP || t - hapLast < 32) return; if (!(inFidget() ? S.fsnd : S.nav)) return; hapLast = t; try { HAP.click(); } catch (e) {} }
const live_ = () => AC && AC.state === 'running';
let NOISE2 = null;
function noiseBuf() { if (!NOISE2) { const n = Math.floor(AC.sampleRate * 1.6); NOISE2 = AC.createBuffer(1, n, AC.sampleRate); const d = NOISE2.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return NOISE2; }
let GM = 1;   // gain multiplier: the backing beat plays a touch under your own hits
/* Voice stealing (preview). A phone has a fixed audio budget: hundreds of ringing notes (grooves, chimes, loop layers) choke it and it goes
   silent. Every sound registers here; past the budget, the oldest sound that is already playing fades out in ~15 ms to make room.
   New sounds, above all your live spins, always play, and the load on the phone stays bounded however many layers you stack. */
const VQ = [], VBUDGET = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) ? 72 : 140;
/* Mix (preview): beats go through BEATMIX, which sits lower and ducks out of the way whenever you spin; ring sounds go through RINGMIX,
   a little louder, so your playing always cuts through the groove (the producer's sidechain trick). */
let BEATMIX = null, RINGMIX = null, DRUMMIX = null, RB = []; const BEATLVL = .5;
/* FidgetSpin mixer: every slider runs 0..10, 5 is the normal level (×1), 10 doubles it. Each ring has its own bus, so a ring's
   live sound and its loop playback move together; the drum pads have theirs; the beat has its own; "Sounds" moves all the rings at once. */
const MIXD = { beat: 6, sounds: 5, r0: 5, r1: 5, r2: 5, drums: 5, loop: 5 };
let MIX = Object.assign({}, MIXD, store.get('fmix', null) || {});
const mixv = k => (MIX[k] == null ? 5 : MIX[k]) / 5, beatLvl = () => BEATLVL * mixv('beat');
function applyMix() { if (!BEATMIX) return; const t = AC.currentTime; BEATMIX.gain.setTargetAtTime(beatLvl(), t, .03); RINGMIX.gain.setTargetAtTime(1.6 * mixv('sounds'), t, .03); RB.forEach((g, i) => g.gain.setTargetAtTime(mixv('r' + i), t, .03)); DRUMMIX.gain.setTargetAtTime(mixv('drums'), t, .03); }
function buses() { if (!BEATMIX && AC) { BEATMIX = AC.createGain(); BEATMIX.gain.value = beatLvl(); BEATMIX.connect(OUT || AC.destination); RINGMIX = AC.createGain(); RINGMIX.gain.value = 1.6 * mixv('sounds'); RINGMIX.connect(OUT || AC.destination);
  RB = [0, 1, 2].map(i => { const g = AC.createGain(); g.gain.value = mixv('r' + i); g.connect(RINGMIX); return g; }); DRUMMIX = AC.createGain(); DRUMMIX.gain.value = mixv('drums'); DRUMMIX.connect(OUT || AC.destination); } }
function duck() { if (!SIMPLE || !BEATMIX) return; const t = AC.currentTime, g = BEATMIX.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.setTargetAtTime(beatLvl() * .75, t, .012); g.setTargetAtTime(beatLvl(), t + .09, .2); }   /* a light dip, not a dive: the beat stays under your spinning instead of vanishing */
function vreg(src, g, t0) {
  VOICES++; const all = [].concat(src), v = { src: all, g, t0 }; VQ.push(v);
  all[0].onended = () => { VOICES--; const i = VQ.indexOf(v); if (i >= 0) VQ.splice(i, 1); };
  if (!SIMPLE) return; const now = AC.currentTime;
  while (VQ.length > VBUDGET) { const i = VQ.findIndex(x => x.t0 <= now && !x.dead); if (i < 0) break; const x = VQ[i]; x.dead = true; VQ.splice(i, 1);
    try { x.g.gain.cancelScheduledValues(now); x.g.gain.setTargetAtTime(0, now, .005); } catch (e) {} x.src.forEach(o => { try { o.stop(now + .04); } catch (e) {} }); }
}
function tone(type, f0, f1, dur, gain, at, glide) {   // one synthesised note with a pitch sweep
  const t = AC.currentTime + AT0 + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency[glide === 'lin' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, gain * GM), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest()); vreg(o, g, t); o.start(t); o.stop(t + dur + .02); return o;
}
function hiss(type, f0, f1, dur, gain, at, q) {         // filtered noise with a sweep
  const t = AC.currentTime + AT0 + (at || 0), src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = noiseBuf(); f.type = type; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(Math.max(.0002, gain * GM), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); src.connect(f); f.connect(g); g.connect(dest()); if (SIMPLE) vreg(src, g, t); src.start(t); src.stop(t + dur + .02);
}
/* FidgetSpin sound packs: the same 18 packs as SpinDeck (deck/audio.js). Each is one family; the four rings are its voices, low (outer) to high (inner).
   The adapters let the shared pack code run on this engine's synth helpers. */
const T = (type, f0, f1, dur, gain, at, o, glide) => tone(type, f0, f1, dur, gain, at, glide);
const H = (type, f0, f1, dur, gain, at, q, o) => hiss(type, f0, f1, dur, gain, at, q);
function PL(f, dur, gain, o, type, open) {
  const t = AC.currentTime + AT0, os = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain();
  os.type = type || 'sawtooth'; os.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(Math.min(16000, f * (open || 8)), t); lp.frequency.exponentialRampToValueAtTime(Math.max(60, f * 1.1), t + dur * .6);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  os.connect(lp); lp.connect(g); g.connect(dest()); vreg(os, g, t); os.start(t); os.stop(t + dur + .03);
}
/* a real recorded instrument note at frequency f, at loudness a (the FidgetSpin packs speak in frequencies, the instruments in notes) */
function realNote(name, f, a) { const g = GM; GM = g * Math.min(1.8, a); try { KIT[name](Math.round(69 + 12 * Math.log2(f / 440))); } catch (e) {} finally { GM = g; } }
const PACKS = (() => {
const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880];
const MINP = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const OCT = [.5, 1, 2, 4];
const pick = (arr, d) => arr[mod(d, arr.length)];
const SCALES = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 6, 7, 9, 11], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10], [0, 1, 3, 5, 7, 8, 10]];
const ROOTS = [0, -3, 5, 2, 7, 4];
let pianoStep = 0;
return [
  { id: 'bubbles', n: 'Bubbles', c: '#4ea1ff', play(r, d, a, o) { const f = pick(PENTA, d) * OCT[r]; T('sine', f * .7, f, .05, .34 * a, 0, o); T('sine', f, null, .14, .16 * a, .02, o); } },
  { id: 'synth', n: 'Electronic', c: '#b46cff', play(r, d, a, o) { const f = pick(MINP, d) * [.5, 1, 2, 3][r]; T(r === 1 ? 'sawtooth' : 'square', f, r === 3 ? f * 1.5 : null, r === 0 ? .14 : .06, .1 * a, 0, o); } },
  { id: 'drums', n: 'Clicks & drums', c: '#ff9a3c', play(r, d, a, o) { const acc = mod(d, 4) === 0 ? 1.35 : 1;
      if (r === 0) { T('sine', 150, 45, .16, .9 * a * acc, 0, o); H('lowpass', 2500, 400, .02, .5 * a, 0, 1, o); }
      else if (r === 1) { H('bandpass', 1900, 900, .1, 1.3 * a * acc, 0, .8, o); T('triangle', 210, 160, .06, .2 * a, 0, o); }
      else if (r === 2) H('highpass', 7000, null, .035, .7 * a * acc, 0, 1, o);
      else { T('square', 800, null, .025, .07 * a, 0, o); H('bandpass', 3200, null, .03, .6 * a, 0, 4, o); } } },
  { id: 'chimes', n: 'Wind chimes', c: '#6fe3d0', gap: .07, play(r, d, a, o) { const f = pick([523.25, 587.33, 659.25, 783.99, 880], d * 3 + r) * [.5, 1, 2, 3][r], j = Math.random() * .03;
      [[1, .2, 3], [2.76, .08, 1.7], [5.4, .04, 1], [8.93, .02, .6]].forEach(([m, g, du]) => T('sine', f * m, null, du, g * a, j, o)); } },
  { id: 'piano', n: 'Piano', c: '#f4f4f4', gap: .06, play(r, d, a, o) { pianoStep++; const k = Math.floor(pianoStep / 64) % SCALES.length, st = SCALES[k];
      const f = 261.63 * Math.pow(2, (ROOTS[k] + st[mod(d, st.length)]) / 12) * [.25, .5, 1, 2][r];
      if (typeof SAMPLES !== 'undefined' && SAMPLES.on()) return realNote('piano', f, a * 1.1);   /* the real concert grand (falls back to the synth piano until its notes have loaded) */
      [[1, .28, 1.8], [2, .11, 1.1], [3, .05, .7], [4, .025, .45]].forEach(([m, g, du]) => T(m === 1 ? 'triangle' : 'sine', f * m, null, du * (r === 0 ? 1.4 : 1), g * a, 0, o)); } },
  { id: 'kalimba', n: 'Kalimba', c: '#ffd166', gap: .05, play(r, d, a, o) { const f = pick([392, 440, 493.88, 587.33, 659.25, 783.99, 880], d) * OCT[r];
      T('sine', f, null, 1.1, .3 * a, 0, o); T('sine', f * 5.95, null, .12, .05 * a, 0, o); T('triangle', f * 2, null, .25, .04 * a, 0, o); } },
  { id: 'marimba', n: 'Marimba', c: '#e07a5f', gap: .04, play(r, d, a, o) { const f = pick([261.63, 293.66, 329.63, 392, 440], d) * OCT[r];
      if (typeof SAMPLES !== 'undefined' && SAMPLES.on()) return realNote('marim', f, a);   /* a real marimba */
      T('sine', f, null, .5, .32 * a, 0, o); T('sine', f * 4, null, .06, .08 * a, 0, o); T('sine', f * 10, null, .02, .03 * a, 0, o); } },
  { id: 'steel', n: 'Steel drum', c: '#f2c14e', gap: .05, play(r, d, a, o) { const f = pick([293.66, 329.63, 369.99, 440, 493.88, 587.33], d) * [.5, 1, 1.5, 2][r];
      [[1, .24, .9], [2, .12, .6], [3, .06, .4], [4.1, .03, .25]].forEach(([m, g, du]) => T('sine', f * m, null, du, g * a, 0, o)); } },
  { id: 'glass', n: 'Glass', c: '#a8e6ff', gap: .05, play(r, d, a, o) { const f = pick(PENTA, d) * [1, 2, 3, 4][r];
      T('sine', f, null, 1.4, .12 * a, 0, o); T('sine', f * 2.41, null, .7, .04 * a, 0, o); T('sine', f * 5.19, null, .25, .02 * a, 0, o); } },
  { id: '808', n: '808', c: '#ff4d6d', gap: .04, play(r, d, a, o) {
      if (r === 0) { const f = pick([43.65, 49, 55, 65.41], d); T('sine', f * 2.2, f, .6, .95 * a, 0, o); }
      else if (r === 1) [0, .012, .024].forEach(t => H('bandpass', 1300, 900, .06, 1.2 * a, t, 1.2, o));
      else if (r === 2) H('highpass', 8000, null, mod(d, 4) === 2 ? .18 : .04, .8 * a, 0, 1, o);
      else { T('square', 540, null, .05, .06 * a, 0, o); T('square', 800, null, .05, .06 * a, 0, o); } } },
  { id: 'chip', n: 'Arcade', c: '#7cff6b', gap: .035, play(r, d, a, o) { const f = pick([261.63, 329.63, 392, 523.25, 659.25, 783.99], d) * OCT[r]; T('square', f, f * (mod(d, 2) ? 1.5 : 2), .08, .07 * a, 0, o, 'lin'); } },
  { id: 'pluck', n: 'Plucked strings', c: '#d4a373', gap: .04, play(r, d, a, o) { PL(pick([196, 220, 246.94, 293.66, 329.63, 392], d) * OCT[r], .9, .26 * a, o); } },
  { id: 'bass', n: 'Bass synth', c: '#9d4edd', gap: .05, play(r, d, a, o) { PL(pick([55, 65.41, 73.42, 82.41, 98], d) * [1, 2, 4, 8][r], r ? .35 : .6, .34 * a, o, 'sawtooth', 3); } },
  { id: 'drops', n: 'Water drops', c: '#48cae4', gap: .03, play(r, d, a, o) { const f = pick(PENTA, d) * [.5, 1, 2, 3][r]; T('sine', f * .6, f * 1.9, .07, .3 * a, 0, o); } },
  { id: 'tabla', n: 'Tabla', c: '#c77d4a', gap: .04, play(r, d, a, o) {
      if (r === 0) T('sine', 110, 70, .45, .7 * a, 0, o);
      else { const f = [0, 330, 420, 520][r] * (1 + mod(d, 3) * .06); T('sine', f * 1.08, f, .22, .35 * a, 0, o); H('bandpass', f * 3, null, .02, .4 * a, 0, 6, o); } } },
  { id: 'scratch', n: 'Turntable', c: '#ff70a6', gap: .02, play(r, d, a, o, dir) { const f = [500, 900, 1500, 2400][r]; H('bandpass', dir < 0 ? f * 1.8 : f * .6, dir < 0 ? f * .6 : f * 1.8, .06, 1.6 * a, 0, 5, o); } },
  { id: 'bells', n: 'Bells', c: '#ffe5a0', gap: .07, play(r, d, a, o) { const f = pick([523.25, 587.33, 659.25, 783.99, 880], d) * [.5, 1, 1, 2][r];
      [[1, .16, 2.4], [2, .07, 1.6], [3.01, .045, 1.1], [4.16, .03, .8], [5.43, .02, .5]].forEach(([m, g, du]) => T('sine', f * m, null, du, g * a, 0, o)); } },
  { id: 'lofi', n: 'Lo-fi keys', c: '#cdb4db', gap: .06, play(r, d, a, o) { const CH = [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [5, 9, 12, 16]], f = 220 * Math.pow(2, pick(CH, d)[r] / 12);
      T('triangle', f, null, .9, .12 * a, 0, o); T('triangle', f * 1.004, null, .9, .06 * a, .008, o); } }];
})();
const RES = [{ n: 'Light', k: .16, c: .5, drag: 1.15, rel: 1.6 }, { n: 'Medium', k: .32, c: 1.2, drag: 1, rel: 2.6 }, { n: 'Heavy', k: .85, c: 3.2, drag: .72, rel: 5 }];
const ringLast = [0, 0, 0];
const rp = ring => { const v = (S.rpack || [])[ring]; return v == null || !PACKS[v] ? (PACKS[S.pack] ? S.pack : 0) : v; };   // each ring can have its own sound pack
const RTG = ['All rings', 'Outer', 'Middle', 'Inner'];
function fidClick(ring) {
  const P = PACKS[rp(ring)], t = AC.currentTime; if (P.cont) return; if (t - ringLast[ring] < (P.gap || .028) || VOICES > (SIMPLE ? 900 : 90)) return;   /* preview: your own playing always sounds and records; dense mixes shorten tails instead (tone) */ ringLast[ring] = t;
  const amp = .8 + Math.min(.4, F.times.length / 90), det = RG[ring].lastDet; const dir = Math.sign(RG[ring].vel) || 1;
  if (SIMPLE) { buses(); duck(); DEST = RB[ring] || RINGMIX; } try { P.play(ring, det, amp, null, dir); } finally { DEST = null; } loopRec({ p: rp(ring), r: ring, d: det, a: amp, dir });
}
function click(ring, strong) {
  const fid = inFidget(), lvl = fid ? (S.fsnd ? 2 : 0) : S.nav;   // nav: 0 off, 1 soft, 2 on
  if (!lvl) return;
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(fid ? (strong ? 18 : 7) : (strong ? 10 : 3)); } catch (e) {}
  else hap();
  if (!live_()) return;
  if (fid && !strong) return fidClick(ring);
  const t = AC.currentTime; if (t - lastClick < .018 && !strong) return; lastClick = t;
  if (SIMPLE) { eqKick(strong); return tick(ring, strong, lvl); }
  const src = AC.createBufferSource(); src.buffer = NOISE; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = [1700, 2600, 3600][ring] || 2000; f.Q.value = 3.5;
  const g = AC.createGain(), v = lvl === 1 ? .35 : 1; g.gain.setValueAtTime((strong ? 1.6 : 1.1) * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .035); src.connect(f); f.connect(g); g.connect(dest()); src.start(t); src.stop(t + .05);
}
/* Preview click: a crisp mechanical tick that carries on a phone speaker. The old click was a narrow band of noise
   run through the master compressor, which squashed it to a whisper on iPhone. This one has a short pitched "tock"
   (the body) plus a broadband snap (the edge), each ring pitched a little higher, and it skips the compressor. */
let TICKOUT = null;
function tick(ring, strong, lvl) {
  if (!TICKOUT) { TICKOUT = AC.createGain(); TICKOUT.gain.value = 1; TICKOUT.connect(AC.destination); }
  const t = AC.currentTime + .002, v = (lvl === 1 ? .32 : .75) * (strong ? 1.15 : 1), f0 = [1900, 2500, 3200][ring] || 2400;
  const o = AC.createOscillator(), og = AC.createGain(); o.type = 'triangle';
  o.frequency.setValueAtTime(f0 * 1.6, t); o.frequency.exponentialRampToValueAtTime(f0, t + .006);
  og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.5 * v, t + .0008); og.gain.exponentialRampToValueAtTime(.0008, t + .022);
  o.connect(og); og.connect(TICKOUT); o.start(t); o.stop(t + .03);
  const n = AC.createBufferSource(), hp = AC.createBiquadFilter(), ng = AC.createGain(); n.buffer = NOISE;
  hp.type = 'highpass'; hp.frequency.value = 1200; ng.gain.setValueAtTime(.55 * v, t); ng.gain.exponentialRampToValueAtTime(.0008, t + .012);
  n.connect(hp); hp.connect(ng); ng.connect(TICKOUT); n.start(t); n.stop(t + .02);
}
function clunk() { click(0, true); const lvl = inFidget() ? (S.fsnd ? 2 : 0) : S.nav; if (!lvl || !live_()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .09); g.gain.setValueAtTime(lvl === 1 ? .22 : .55, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(dest()); o.start(t); o.stop(t + .14); }
/* FidgetSpin Easter eggs: the cross arms make sounds instead of navigating (Home and Shuffle still leave) */
const KIT = {   // 16 drums; the cross pads play whichever kit is chosen
  kick() { tone('sine', 165, 44, .34, 1.15); tone('triangle', 1100, 300, .012, .35); hiss('lowpass', 2200, 300, .02, .45); },
  snare() { hiss('bandpass', 2300, 1300, .2, 1.7, 0, .7); hiss('highpass', 5200, null, .1, .7); tone('triangle', 235, 175, .1, .4); },
  hat() { hiss('highpass', 6800, null, .055, 3.2); hiss('bandpass', 10500, null, .035, 2.2, 0, 1.5); tone('square', 4100, null, .02, .04); },
  crash() { hiss('highpass', 4200, 2600, 1.9, 3); hiss('bandpass', 7500, 5000, 1.2, 2.4, 0, .6); hiss('lowpass', 3000, 800, .25, 1.4); },
  k808() { tone('sine', 120, 46, .9, 1.25); tone('triangle', 900, 200, .01, .3); },
  clap() { [0, .011, .023, .036].forEach((t, i) => hiss('bandpass', 1200, 820, i === 3 ? .18 : .03, 1.7, t, 1.4)); },
  open() { hiss('highpass', 6000, null, .45, 2.4); hiss('bandpass', 9000, null, .32, 1.6, 0, 1.5); },
  cow() { tone('square', 540, null, .09, .11); tone('square', 800, null, .09, .11); hiss('bandpass', 700, null, .05, .4, 0, 4); },
  akick() { tone('sine', 110, 52, .28, 1.05); hiss('lowpass', 900, 200, .05, .7); tone('triangle', 2400, 600, .008, .25); },
  asnare() { hiss('bandpass', 1700, 900, .26, 1.5, 0, .5); hiss('highpass', 3500, 2500, .22, .8); tone('sine', 190, 160, .12, .45); },
  ride() { tone('sine', 5100, null, .8, .03); tone('sine', 7300, null, .5, .02); hiss('highpass', 7000, null, .5, 1.4); hiss('bandpass', 4000, null, .12, .6, 0, 3); },
  tom() { tone('sine', 200, 98, .4, .9); hiss('lowpass', 1200, 300, .05, .3); },
  conga() { tone('sine', 330, 300, .28, .7); tone('sine', 660, null, .05, .12); },
  rim() { tone('square', 1700, null, .02, .12); hiss('bandpass', 3000, null, .025, .9, 0, 6); },
  shaker() { hiss('bandpass', 7000, 9000, .09, 1.6, 0, 2); hiss('highpass', 9000, null, .05, .8, .02); },
  bongo() { tone('sine', 520, 470, .16, .6); hiss('bandpass', 1800, null, .02, .3, 0, 5); }
};
Object.assign(KIT, VOX);   /* the groove library's voices (beats.js) join the kit, so loops can replay them */
const KITS = [
  { n: 'Classic', p: { dUp: ['crash', 'Crash'], dLt: ['snare', 'Snare'], dRt: ['hat', 'Hat'], dDn: ['kick', 'Kick'] } },
  { n: '808', p: { dUp: ['open', 'Open hat'], dLt: ['clap', 'Clap'], dRt: ['cow', 'Cowbell'], dDn: ['k808', '808'] } },
  { n: 'Acoustic', p: { dUp: ['ride', 'Ride'], dLt: ['asnare', 'Snare'], dRt: ['tom', 'Tom'], dDn: ['akick', 'Kick'] } },
  { n: 'Percussion', p: { dUp: ['shaker', 'Shaker'], dLt: ['rim', 'Rim'], dRt: ['bongo', 'Bongo'], dDn: ['conga', 'Conga'] } }];
function drum(k) { if (KITS[S.kit || 0].p[k]) k = KITS[S.kit || 0].p[k][0]; loopRec({ k }); if (S.fsnd) { audioInit(); if (live_()) { if (SIMPLE) { buses(); DEST = DRUMMIX; } try { KIT[k](); } finally { DEST = null; } } } hap(); const l = $('lcd'); l.classList.remove('hit'); void l.offsetWidth; l.classList.add('hit'); }
/* Backing beat (FidgetSpin): Select starts a basic beat on the chosen drum kit; each press moves to the next pattern, then off.
   Hold Select to stop it. A fling of the outer ring sets the tempo (until a loop is recorded, which locks it).
   With a beat running, loops snap to whole bars so everything stays in time. On the main site the beat is its own track; in the preview,
   a beat playing while you record a layer is recorded into that layer (beatRec), and the live beat steps aside when the layer closes. */
const BEATS = [
  { n: 'Four on the floor', sw: 0, k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
  { n: 'Boom-bap', sw: .14, k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  { n: 'Hip-hop', sw: .1, k: 'x..x...x..x.....', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
  { n: 'Trap', sw: 0, k: 'x......x..x.....', s: '........x.......', h: 'x.x.x.xxx.x.x.xx' },
  { n: 'Reggaeton', sw: 0, k: 'x...x...x...x...', s: '...x..x....x..x.', h: 'x.x.x.x.x.x.x.x.' },
  { n: 'Breakbeat', sw: .06, k: 'x.x.......xx....', s: '....x..x.x..x..x', h: 'x.x.x.x.x.x.x.x.' },
  { n: 'Half-time', sw: .08, k: 'x.........x.....', s: '........x.......', h: 'x...x...x...x...' }];
const BK = [{ k: 'kick', s: 'snare', h: 'hat', o: 'crash' }, { k: 'k808', s: 'clap', h: 'hat', o: 'open' }, { k: 'akick', s: 'asnare', h: 'ride', o: 'crash' }, { k: 'conga', s: 'rim', h: 'shaker', o: 'bongo' }];
const B = window.__B = { on: false, i: -1, bpm: store.get('bpm', 92), start: 0, from: 0, timer: 0, si: Math.max(0, STYLES.findIndex(x => x.id === store.get('groove', 'salsa'))) };
const GS = () => STYLES[B.si] || STYLES[0];
/* The games' music instrument mutes whole parts of a groove: drums, bass, chords, melody. FidgetSpin never mutes anything. */
const BMUTE = { drums: false, bass: false, chords: false, melody: false };
/* extra loudness for a part of the beat, set by the games' music (Neon Grid's Bass); 1 everywhere else */
const BPART = { drums: 1, bass: 1, chords: 1, melody: 1, up: false };
/* changes the player can switch on that reshape the beat: another chord path (prog), a lift in key (key), every note given a harmony (harm), an answer to every phrase (call) */
const BMOD = { prog: null, key: 0, harm: false, call: false };
const trLayer = tr => tr.t === 'h' ? 'drums' : tr.t === 'c' ? 'chords' : (tr.o || 0) < 0 ? 'bass' : 'melody';
const s16 = () => 60 / B.bpm / (SIMPLE ? GS().div || 4 : 4), barLen = () => (SIMPLE ? GS().bpb || 4 : 4) * 60 / B.bpm;
function beatTick() {
  if (SIMPLE) return grooveTick();
  if (!B.on || !live_()) return; const end = AC.currentTime + .12, d = s16(), P = BEATS[B.i], K = BK[S.kit || 0];
  if (!B.bus) { B.bus = AC.createGain(); B.bus.connect(OUT || AC.destination); }
  const recOn = SIMPLE && (!!L.tail || L.st === 'armed' || L.st === 'rec' || L.st === 'dub');
  let st = 0;
  const hit = (nm, g, at) => { const play = recOn ? beatRec(nm, g, at, st) : true; if (!play) return; GM = g; DEST = B.bus; KIT[nm](); DEST = null; GM = 1; };
  for (let n = Math.floor((B.from - B.start) / d) - 1; B.start + n * d < end; n++) {
    const at = B.start + n * d + (mod(n, 2) ? P.sw * d : 0); if (at < B.from || at >= end) continue;
    st = mod(n, 16); const bar = Math.floor(n / 16); AT0 = Math.max(0, at - AC.currentTime);
    if (S.fsnd) { if (P.k[st] === 'x') hit(K.k, .95, at); if (P.s[st] === 'x') hit(K.s, .8, at); if (P.h[st] === 'x') hit(K.h, st % 4 === 0 ? .42 : .28, at); if (st === 0 && mod(bar, 4) === 0) hit(K.o, .4, at); }
    AT0 = 0; if (st % 4 === 0) setTimeout(() => beatPulse(st === 0), Math.max(0, (at - AC.currentTime) * 1000));
  }
  B.from = end;
}
/* Preview: the groove engine. Every track of the style plays on its own grid; notes and chords follow the bar's chord. */
function grooveTick() {
  if (!B.on || !live_()) return; const G = GS(), div = G.div || 4, spb = div * (G.bpb || 4), d = 60 / B.bpm / div, end = AC.currentTime + .12;
  if (B.from < AC.currentTime - .06) B.from = AC.currentTime;   // after a stall, carry on in time instead of firing the missed steps at once
  buses(); if (!B.bus) { B.bus = AC.createGain(); B.bus.connect(BEATMIX); }
  const recOn = !!L.tail || L.st === 'armed' || L.st === 'rec' || L.st === 'dub';
  for (let n = Math.floor((B.from - B.start) / d) - 1; B.start + n * d < end; n++) {
    const at = B.start + n * d + (div === 4 && mod(n, 2) ? (G.sw || 0) * d : 0); if (at < B.from || at >= end) continue;
    const PR = BMOD.prog || G.prog, st = mod(n, spb), bar = Math.floor(n / spb), ch = PR[mod(bar, PR.length)], root = G.key + BMOD.key + ch[0] - (ch[0] >= 6 ? 12 : 0);
    AT0 = Math.max(0, at - AC.currentTime);
    if (S.fsnd) for (const tr of G.tr) {
      const c = tr.p[mod(n, tr.p.length)]; if (c === '.' || BMUTE[trLayer(tr)]) continue;
      let g = tr.g * (G.lv || 1) * (BPART[trLayer(tr)] || 1), m;
      if (tr.t === 'h') g *= c === 'X' ? 1.25 : c === 'o' ? .45 : 1;
      else if (tr.t === 'n') m = root + (tr.o || 0) + parseInt(c, 36);
      else { g *= c === 'X' ? 1.2 : 1; m = QUAL[ch[1]].map(x => root + (tr.o || 0) + x); }
      const play = recOn ? beatRec(tr.v, g, at, st, m) : true;
      if (play) { GM = g; DEST = B.bus; try { KIT[tr.v](m); /* in the games' music the bassline is doubled an octave up, so a phone's small speaker can actually play it */
          if (BPART.up && tr.t === 'n' && trLayer(tr) === 'bass') { GM = g * .38; KIT[KIT.pluckB ? 'pluckB' : (KIT.upright ? 'upright' : tr.v)](m + 12); } } catch (e) {} finally { DEST = null; GM = 1; } }
    }
    AT0 = 0; if (st % div === 0) setTimeout(() => beatPulse(st === 0), Math.max(0, (at - AC.currentTime) * 1000));
  }
  B.from = end;
}
function beatPulse(down) { const c = $('cbtn'); if (!c || !inFidget()) return; c.classList.remove('beat', 'down'); void c.getBBox(); c.classList.add('beat'); if (down) c.classList.add('down'); }
function beatSay() { if (SIMPLE) beatUI(); if (!B.on) return fmsg('Beat off. Press Select to start one.'); if (SIMPLE) return fmsg(`${GS().n} · ${Math.round(B.bpm)} BPM${(S.tempo || 0) ? ' (' + TEMPO[S.tempo][0].toLowerCase() + ')' : ''} · Select: next · hold: stop`); fmsg(`${BEATS[B.i].n} · ${Math.round(B.bpm)} BPM · ${KITS[S.kit || 0].n} kit · Select: next · hold: stop`); }
function beatNext() {
  audioInit(); hap();
  if (SIMPLE) return beatPick(B.on ? (B.si + 1) % STYLES.length : B.si);
  if (!B.on) {
    B.on = true; B.i = 0;
    if (L.len && (L.st === 'play' || L.st === 'dub')) { const n = Math.max(1, Math.round(L.len / barLen())); B.bpm = n * 240 / L.len; B.start = L.start; }   // fit the beat to the loop you already have
    else B.start = now_() + .06;
    B.from = now_(); clearInterval(B.timer); B.timer = setInterval(beatTick, 25); beatTick();
  } else if (++B.i >= BEATS.length) return beatStop();
  beatSay(); updateVerb();
}
/* Start (or switch to) one groove. Switching keeps the beat grid, so the change lands in time; with a loop, the tempo fits the loop. */
/* Tempo (preview): a toggle beside the beat. Speeds are relative to each groove's own tempo, so salsa stays salsa, only slower. */
const TEMPO = [['Normal', 1], ['Slow', .8], ['Slower', .65], ['Half', .5], ['Fast', 1.15]];
const tf = () => { if (S.tfx === undefined) S.tfx = +store.get('tempox', 0) || 0; return S.tfx || (TEMPO[S.tempo || 0] || TEMPO[0])[1]; };   /* a speed picked on the slider wins over the steps */
function tempoNext() {
  if (L.len) { toast('The tempo is locked to your loop. Clear the loop (Stop twice) to change it.', 3200); return; }
  S.tempo = ((S.tempo || 0) + 1) % TEMPO.length; store.set('tempo', S.tempo);
  if (B.on) { const t = now_(), beats = (t - B.start) / (60 / B.bpm), bpm = GS().bpm * tf(); B.bpm = bpm; B.start = t - beats * 60 / bpm; }
  hap(); beatSay();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.btempo'); if (!b) return; e.stopPropagation(); tempoNext(); });
function beatPick(i) {
  audioInit(); const was = B.on, G = STYLES[i], bpb = G.bpb || 4; B.si = i; store.set('groove', G.id);
  let bpm = G.bpm * tf(); if (L.len) { const n = Math.max(1, Math.round(L.len / (bpb * 60 / bpm))); bpm = n * bpb * 60 / L.len; }
  if (!was) { B.on = true; B.i = 0; B.bpm = bpm;
    if (L.len && (L.st === 'play' || L.st === 'dub')) B.start = L.start; else B.start = now_() + .06;
    B.from = now_(); clearInterval(B.timer); B.timer = setInterval(beatTick, 25); beatTick(); }
  else if (!L.len) { const t = now_(), beats = (t - B.start) / (60 / B.bpm); B.bpm = bpm; B.start = t - beats * 60 / bpm; }   /* same place in the bar, new tempo */
  beatSay(); updateVerb();
}
function beatUI() {
  document.querySelectorAll('.bt').forEach(b => { const on = B.on && +b.dataset.bt === B.si; b.classList.toggle('on', on); if (on) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
  document.querySelectorAll('.btempo').forEach(b => { b.innerHTML = `<small>Tempo</small>${TEMPO[S.tempo || 0][0]}`; b.classList.toggle('on', (S.tempo || 0) !== 0); });
  document.querySelectorAll('.bnow').forEach(b => { b.innerHTML = B.on ? `<small>${esc(GS().f)}</small>${esc(GS().n)}` : '<small>Beat</small>Off'; b.classList.toggle('on', B.on); });
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-bt]'); if (!b) return; e.stopPropagation(); hap();
  const i = +b.dataset.bt; if (B.on && i === B.si) beatStop(); else beatPick(i); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.bnow'); if (!b) return; e.stopPropagation(); hap(); if (B.on) beatStop(); else beatPick(B.si); });
function beatStop(at) {   // at: cut the beat's sound exactly there (a loop seam), so already-scheduled hits don't double the loop
  B.on = false; B.i = -1; clearInterval(B.timer); B.timer = 0; L.tail = null;
  if (B.bus) { const b = B.bus; if (at != null && AC) b.gain.setValueAtTime(0, Math.max(AC.currentTime, at)); setTimeout(() => { try { b.disconnect(); } catch (e) {} }, 3000); B.bus = null; }
  beatSay(); updateVerb();
}
/* Preview: while you record a layer, the backing beat is recorded into it, hit by hit, exactly as you hear it.
   Returns whether the beat should also play the hit live (in an overdub the loop itself plays hits it hasn't scheduled yet). */
function beatRec(k, g, at, step, m) {
  if (L.tail) {   // the layer is closed but its bar or cycle isn't finished: the beat plays on into it, then steps aside exactly at the end
    const T = L.tail; if (T.done) return false;
    if (at >= T.end) { T.done = true; setTimeout(() => { if (B.on) { beatStop(); fmsg('Beat recorded into the loop. Select starts another beat to layer on top.'); } L.tail = null; }, 0); return false; }
    const t = T.cyc ? ((at - L.start) % L.len + L.len) % L.len : at - L.t0;
    if (!L.ev.some(e => e.l === T.layer && e.k === k && Math.abs(e.t - t) < .012)) L.ev.push({ k, g, m, b: 1, t, l: T.layer });
    return T.cyc ? at < L.from : true;
  }
  if (L.st === 'armed') { if (step) return true;   // armed with a beat running: the loop starts on the next downbeat, like a real looper
    L.st = 'rec'; L.t0 = at; L.layer = 1; loopUI(); loopHead(); }
  if (L.st === 'rec') { L.ev.push({ k, g, m, b: 1, t: at - L.t0, l: L.layer }); L.beatRec = true; return true; }
  if (L.st === 'dub' && !L.beatRec) L.beatFrom = at;
  if (L.st === 'dub') { const t = ((at - L.start) % L.len + L.len) % L.len;
    if (!L.ev.some(e => e.l === L.layer && e.k === k && Math.abs(e.t - t) < .012)) L.ev.push({ k, g, m, b: 1, t, l: L.layer });
    L.beatRec = true; return at < L.from; }
  return true;
}
function beatTempo(v) {   // a fling of the outer ring sets the tempo, keeping the beat in phase
  if (!B.on || L.len) return; const bpm = SIMPLE ? Math.round(GS().bpm * (.8 + (clamp(Math.abs(v), 4, 40) - 4) / 36 * .45)) : Math.round(70 + (clamp(Math.abs(v), 4, 40) - 4) / 36 * 70), t = now_(), beats = (t - B.start) / (60 / B.bpm);
  B.bpm = bpm; B.start = t - beats * 60 / bpm; store.set('bpm', bpm); fmsg(`Tempo ${bpm} BPM · set by your spin`);
}
const snapGrid = t => B.on ? B.start + Math.round((t - B.start) / s16()) * s16() : t;
/* Loop pedal (FidgetSpin): record ring clicks and drum hits, then overdub layers on top.
   States: empty → armed (starts at your first sound) → rec → play ⇄ dub; Stop → stopped; Stop again clears. */
const L = { st: 'empty', ev: [], len: 0, t0: 0, start: 0, layer: 0, from: 0, timer: 0, raf: 0 };
const now_ = () => AC ? AC.currentTime : performance.now() / 1000;
function loopRec(e) {
  if (L.st === 'armed') { L.st = 'rec'; L.t0 = snapGrid(now_()); L.layer = 1; loopUI(); loopHead(); }
  if (L.st === 'rec') L.ev.push({ ...e, t: now_() - L.t0, l: L.layer });
  else if (L.st === 'dub') L.ev.push({ ...e, t: (now_() - L.start) % L.len, l: L.layer });
}
function loopFire(e) {
  if (!S.fsnd || !live_()) return;
  const lg = (SIMPLE ? Math.min(1, 1.15 / Math.sqrt(Math.max(1, L.layer))) : 1) * mixv('loop');   /* more layers, each a little lower: the sum stays clear and your live playing stays on top */
  if (SIMPLE) { buses(); DEST = e.b ? BEATMIX : e.k ? DRUMMIX : (RB[e.r] || RINGMIX); }
  try { if (e.k) { GM = (e.g || 1) * lg; KIT[e.k](e.m); } else if (PACKS[e.p]) PACKS[e.p].play(e.r, e.d, e.a * lg, null, e.dir || 1); } catch (er) {} finally { GM = 1; DEST = null; }
}
function loopTick() {   // look-ahead scheduler: places every hit precisely on the audio clock
  if (!live_() || !L.len) return; const end = AC.currentTime + .12;
  if (L.from < AC.currentTime - .06) L.from = AC.currentTime;   // after a stall, no burst of missed notes
  for (let k = Math.floor((L.from - L.start) / L.len); L.start + k * L.len < end; k++)
    for (const e of L.ev) { const at = L.start + k * L.len + e.t; if (at >= L.from && at < end) { AT0 = Math.max(0, at - AC.currentTime); loopFire(e); AT0 = 0; } }
  L.from = end;
}
function loopPlay(at) { audioInit(); L.start = at != null ? at : now_() + .05; L.from = Math.max(now_(), L.start); clearInterval(L.timer); L.timer = setInterval(loopTick, 25); loopTick(); loopHead(); }
function loopHalt() { clearInterval(L.timer); L.timer = 0; cancelAnimationFrame(L.raf); }
function loopHead() { cancelAnimationFrame(L.raf); (function f() { drawLanes(); if (L.st === 'play' || L.st === 'dub' || L.st === 'rec') L.raf = requestAnimationFrame(f); })(); }
const DRUMC = { kick: '#ff6b6b', snare: '#ff9fb0', hat: '#ffe08a', crash: '#fff3c4' };
function drawLanes() {   // one lane per layer; each hit is a dot that lights as the playhead passes
  const cv = document.querySelector('.pane.on .lcv'); if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  const lanes = Math.max(1, L.layer), lh = H / lanes, rec = L.st === 'rec', span = rec ? Math.max(2, now_() - L.t0) : L.len;
  const head = L.st === 'play' || L.st === 'dub' ? ((now_() - L.start) % L.len + L.len) % L.len : rec ? now_() - L.t0 : -1;
  for (let k = 0; k < lanes; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.06)'; c.fillRect(0, k * lh, W, lh);
    if (L.st === 'dub' && k === lanes - 1) { c.fillStyle = 'rgba(255,90,90,.14)'; c.fillRect(0, k * lh, W, lh); } }
  if (span) for (const e of L.ev) {
    const x = 6 + (e.t / span) * (W - 12), y = (e.l - .5) * lh + (e.k ? 0 : (e.r - 1) * Math.min(6, lh / 5));
    const dt = head >= 0 ? (head - e.t + span) % span : 9, lit = dt < .12;
    c.globalAlpha = lit ? 1 : .55; c.fillStyle = e.k ? (DRUMC[e.k] || (e.b ? '#ffcf7a' : '#ffb3c6')) : PACKS[e.p].c; c.beginPath(); c.arc(x, y, lit ? 4.5 : 2.6, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
  if (head >= 0 && span) { const x = 6 + (head / span) * (W - 12); c.fillStyle = rec || L.st === 'dub' ? '#ff5a5a' : '#5fd08a'; c.fillRect(x - 1, 0, 2, H); }
}
/* preview: My Sounds, a library of saved loops on this device. Each keeps every layer, the beat recorded into it and its timing. */
const LIB = { all: () => store.get('loops', []) || [], put: a => store.set('loops', a.slice(0, 40)) };
function loopSave() { const done = L.st === 'dub' ? L.layer - 1 : L.layer, ev = L.ev.filter(e => e.l <= done);
  if (!L.len || !ev.length) return toast('Record a loop first, then save it here.', 2400);
  const n = LIB.all().length + 1; openSheet(`<h3>Save this loop</h3><p class="lsub">${done} layer${done === 1 ? '' : 's'} · ${L.len.toFixed(1)} seconds · ${ev.length} sounds</p>
    <input id="lname" class="lname" maxlength="40" autocomplete="off" value="My loop ${n}"><div class="savebar"><button id="lsave" class="savebtn">Save to ${typeof MSLIB !== 'undefined' ? 'My Library' : 'My Sounds'}</button></div>`);
  setTimeout(() => { try { $('lname').focus(); $('lname').select(); } catch (e) {} }, 60);
  $('lsave').onclick = () => { const nm = ($('lname').value || '').trim() || 'My loop ' + n, a = LIB.all();
    a.unshift({ id: Date.now(), n: nm, d: Date.now(), len: +L.len.toFixed(4), layer: done, ev: ev.map(e => ({ ...e, t: +e.t.toFixed(4) })) }); if (typeof MSLIB !== 'undefined') { closeSheet(); click(2, true); MSLIB.saveFrom('fidget', nm); return; }   /* My Library keeps it now (the old list stays as it was) */
    LIB.put(a); closeSheet(); hap(); click(2, true); toast('Saved “' + nm + '” to My Sounds ✓', 2400); }; }
function libSheet() { const a = LIB.all(), fmt = ts => new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  openSheet(`<h3>My Sounds</h3><p class="lsub">${a.length ? a.length + ' saved loop' + (a.length === 1 ? '' : 's') + ' on this device. Play one to hear it; record on top to add layers.' : 'Nothing saved yet. Record a loop, then tap ♥ Save.'}</p>
    <div class="llist">${a.map((x, i) => `<div class="lrow" data-li="${i}"><button class="lplay" data-la="play" aria-label="Play">▶</button><div class="lmeta"><b>${esc(x.n)}</b><small>${fmt(x.d)} · ${x.layer} layer${x.layer === 1 ? '' : 's'} · ${x.len.toFixed(1)} s</small></div><button data-la="ren" aria-label="Rename">✎</button><button data-la="del" aria-label="Delete">🗑</button></div>`).join('')}</div>`);
  $('sheet').querySelectorAll('.lrow [data-la]').forEach(b => b.onclick = e => { e.stopPropagation(); const i = +b.closest('.lrow').dataset.li, a2 = LIB.all(), x = a2[i]; if (!x) return;
    if (b.dataset.la === 'play') { loopHalt(); if (B.on) beatStop(); L.ev = x.ev.map(ev => ({ ...ev })); L.len = x.len; L.layer = x.layer; L.tail = null; L.beatRec = false; L.st = 'play'; loopPlay(); loopUI(); closeSheet(); hap(); toast('Playing “' + x.n + '”. Tap Record to layer on top.', 2600); }
    if (b.dataset.la === 'del') { if (b.dataset.sure) { a2.splice(i, 1); LIB.put(a2); libSheet(); toast('Deleted.'); } else { b.dataset.sure = 1; b.textContent = 'Delete?'; b.classList.add('sure'); } }
    if (b.dataset.la === 'ren') { const m = b.closest('.lrow').querySelector('.lmeta'); m.innerHTML = `<input class="lname" maxlength="40" value="${esc(x.n)}">`; const inp = m.querySelector('input'); inp.focus(); inp.select();
      const done = () => { x.n = inp.value.trim() || x.n; LIB.put(a2); libSheet(); }; inp.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') done(); }; inp.onblur = done; } }); }
function loopBtn(which) {
  audioInit(); hap(); if (which === 'save') return loopSave(); if (which === 'lib') return typeof MSLIB !== 'undefined' ? MSLIB.open('loop') : libSheet();
  if (which === 'rec') {
    if (L.st === 'empty') L.st = 'armed';
    else if (L.st === 'armed') L.st = 'empty';
    else if (L.st === 'rec') {   // with a beat on, the loop is whole bars; a first hit just before the grid wraps to the end
      let len = now_() - L.t0; if (B.on) len = Math.max(barLen(), Math.round(len / barLen()) * barLen());
      if (len < .4) { L.st = 'empty'; L.ev = []; } else { L.len = len; L.ev = L.ev.map(e => e.t < 0 ? { ...e, t: e.t + len } : e).filter(e => e.t < len); L.layer = 2; L.st = 'dub'; const seam = B.on ? L.t0 + len : null; loopPlay(seam); if (L.beatRec && B.on) { if (seam > now_() + .02) L.tail = { end: seam, layer: 1, cyc: false }; else beatStop(seam); toast('Beat recorded into the loop. Select starts another beat to layer on top.', 3200); } L.beatRec = false; } }   // loop closes and layer 2 starts recording straight away
    else if (L.st === 'play') { if (L.layer >= 8) { toast('That’s all 8 layers. Undo one to add more.'); return loopUI(); } L.layer++; L.st = 'dub'; }
    else if (L.st === 'dub') { const lay = L.layer; dropEmpty(); L.st = 'play'; if (L.beatRec && B.on) { const end = L.beatFrom + L.len; /* a full cycle of the beat is in the layer once it has come round to where it started */ if (end > now_() + .02) L.tail = { end, layer: lay, cyc: true }; else beatStop(); toast('Beat recorded into this layer.', 2400); } L.beatRec = false; }
    else if (L.st === 'stopped') { L.st = 'play'; loopPlay(B.on ? B.start + Math.ceil((now_() + .05 - B.start) / barLen()) * barLen() : null); }
  } else if (which === 'stop') {
    if (L.st === 'play' || L.st === 'dub') { dropEmpty(); L.st = 'stopped'; loopHalt(); }
    else { L.st = 'empty'; L.ev = []; L.len = 0; L.layer = 0; L.tail = null; loopHalt(); }
  } else if (which === 'undo' && L.layer > 1) { L.tail = null; if (L.st === 'dub') dropEmpty(); L.ev = L.ev.filter(e => e.l !== L.layer); L.layer = Math.max(1, L.layer - 1); if (L.st === 'dub') L.st = 'play'; }
  loopUI();
}
function dropEmpty() { if (L.layer > 1 && !L.ev.some(e => e.l === L.layer)) L.layer--; }   // a layer you played nothing on doesn't count
function loopUI() {
  const R = { empty: ['Record', 'tap to start'], armed: ['Ready', 'play a sound'], rec: ['Recording', 'tap to loop it'], play: ['Record', 'layer ' + (L.layer + 1)],
    dub: ['Recording', 'layer ' + L.layer + ' · tap to keep'], stopped: ['Play', 'stopped'] }[L.st];
  const H = { empty: 'Tap Record, then spin or drum. Your loop shows up here.', armed: 'Recording starts on your first sound.', rec: '', play: '', dub: '', stopped: '' }[L.st];
  const done = L.st === 'dub' ? L.layer - 1 : L.layer, lay = done ? done + (done === 1 ? ' layer' : ' layers') + (L.st === 'play' ? ' · playing' : L.st === 'dub' ? ' · recording layer ' + L.layer : '') : 'Loop';
  document.querySelectorAll('.lRec').forEach(b => { b.innerHTML = '<i></i><b>' + esc(R[0]) + '</b><small>' + esc(R[1]) + '</small>'; b.dataset.st = L.st; });
  document.querySelectorAll('.lStop').forEach(b => { b.innerHTML = (L.st === 'play' || L.st === 'dub' ? '■' : '✕') + '<small>' + (L.st === 'play' || L.st === 'dub' ? 'Stop' : 'Clear') + '</small>'; b.disabled = L.st === 'empty'; });
  document.querySelectorAll('.lUndo').forEach(b => { b.innerHTML = '↶<small>Undo</small>'; b.disabled = L.layer < 2; });
  document.querySelectorAll('.lhint').forEach(b => b.textContent = H || lay);
  document.querySelectorAll('.floop').forEach(b => b.dataset.st = L.st);
  drawLanes();
}
const EGGS = {
  pew: { msg: 'Pew pew pew', fx: 'pew', play() { [0, .14, .28].forEach(a => { tone('square', 1900, 180, .16, .16, a); tone('sawtooth', 950, 120, .16, .05, a); }); } },
  boom: { msg: 'Boom', fx: 'boom', play() { tone('sine', 1500, 300, .7, .12, 0); hiss('lowpass', 900, 60, 1.4, 2.2, .72); tone('sine', 90, 32, .9, .9, .72); } },
  up: { msg: 'Power up', fx: 'up', play() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone('square', f, null, .09, .12, i * .065)); } },
  boing: { msg: 'Boing', fx: 'boing', play() { const o = tone('sine', 140, 140, .7, .5, 0), l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 14; lg.gain.value = 70;
    l.connect(lg); lg.connect(o.frequency); o.frequency.linearRampToValueAtTime(420, AC.currentTime + .7); l.start(); l.stop(AC.currentTime + .75); } },
  whoosh: { msg: 'Whoosh', fx: 'whoosh', play() { hiss('bandpass', 300, 3200, .6, 1.4, 0, 2); } },
  fanfare: { msg: '', fx: 'up', play() { [[523, 0], [659, .12], [784, .24], [1047, .36], [784, .52], [1047, .64]].forEach(([f, a]) => tone('triangle', f, null, .2, .3, a)); } }
};
function egg(k, msg) {
  const e = EGGS[k]; if (S.fsnd && live_()) e.play(); hap();
  const l = $('lcd'); ['pew', 'boom', 'up', 'boing', 'whoosh'].forEach(c => l.classList.remove(c)); void l.offsetWidth; l.classList.add(e.fx); clearTimeout(egg.t); egg.t = setTimeout(() => l.classList.remove(e.fx), 1500);
  const m = msg || e.msg; if (m) document.querySelectorAll('.fMsg').forEach(x => { x.textContent = m; x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); });
}

/* ================= state + wheel ================= */
const S = { tempo: store.get('tempo', 0), skin: store.get('skin', 'Graphite'), meter: store.get('meter', 'Classic'), kit: store.get('kit', 0), kids: store.get('kids', true), frame: 'home', focus: 0, scr: store.get('scr', 0), variant: store.get('variant', 'A'), nav: store.get('nav', 1), fsnd: store.get('fsnd', true), pack: store.get('pack', 0), rpack: store.get('rpack', null), rtgt: 0, res: store.get('res', 0), fric: store.get('fric', 1), art: null, list: false, shuffle: false, mem: {}, hist: [], viewId: null };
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
/* how many places the ring has: a full ring of slots for long lists; a shorter list is spread evenly all the way round
   (each item once), and a very short one is repeated so the ring never has an empty stretch */
function ringM(r) { const N = r.list.length, S0 = r.slots; let M = S0; if (SIMPLE && N && N < S0) M = N >= Math.ceil(S0 / 2) ? N : N * Math.floor(S0 / N); r.step = 360 / M; return M; }
function renderRing(i, force) {
  const r = RG[i]; ringM(r); const dp = dispPos(r); if (!force && r.drawn === dp) return; r.drawn = dp;
  r.tex.setAttribute('transform', `rotate(${(dp * r.step).toFixed(2)})`);
  const N = r.list.length, M = ringM(r), base = Math.round(r.pos), half = Math.floor(M / 2);
  for (let j = 0; j <= r.slots; j++) {
    const el = r.els[j], k = base - half + j;
    if (!N || j > M) { el.style.display = 'none'; continue; } el.style.display = '';
    const it = r.list[mod(k, N)], key = it.id;
    if (el._k !== key) { const tt = tgt(it); el.style.opacity = tt && tt.kind === 'cart' && !(tt.c || []).some(x => x.kind !== 'note') ? .45 : ''; el.innerHTML = '<g class="icn">' + iconSVG(specOf(it), r.ir, r.col) + (it.portal ? `<circle cx="${r.ir * .72}" cy="${-r.ir * .72}" r="4" fill="#4ea1ff" stroke="#0b0c0d" stroke-width="1.2"/>` : '') + '</g>'; el._k = key; }
    const ang = (dp - k) * r.step;
    el.setAttribute('transform', `rotate(${ang.toFixed(2)}) translate(0 ${-r.rc}) rotate(${(-ang).toFixed(2)})${k === base ? ' scale(1.16)' : ''}`);
    const lit = k === base && (i === 0 || i <= S.focus), hot = lit && r.mode !== 'idle', act = k === base && i === S.focus;   // act: the ring you're turning - its icon fills with colour   // outer ring always; deeper rings once you've moved onto them; brighter while spinning
    if (el._lit !== lit) { el._lit = lit; el.classList.toggle('lit', lit); } if (el._hot !== hot) { el._hot = hot; el.classList.toggle('hot', hot); } if (el._act !== act) { el._act = act; el.classList.toggle('act', act); } if (lit) { const tt = tgt(it) || {}; el.style.setProperty('--h', (tt.hue) || ((tt.pt || {}).hue) || (NODES[S.frame] && (NODES[S.frame].pt || {}).hue) || '#8fb8ff'); }
    el.style.opacity = clamp((180 + r.step * .5 - Math.abs(ang)) / (r.step * .5), 0, 1);   /* only the item crossing the very bottom fades, as it wraps round */
  }
}
const selAt = (i, p) => { const r = RG[i]; return r.list.length ? r.list[mod(Math.round(p == null ? r.pos : p), r.list.length)] : null; };
const sel = i => selAt(i);
/* Navigation uses two rings (founder, Dec 2026): the inner ring is put away and the middle ring widens into its place, with
   bigger buttons (the outer ones a touch bigger still). FidgetSpin, an instrument, keeps all three rings. */
const RG0 = RG.map(r => ({ r0: r.r0, r1: r.r1, rc: r.rc, ir: r.ir })), ZB0 = ZB.slice(); let TWO = null;
function setTwo(two) { if (two === TWO) return; TWO = two;
  RG.forEach((r, i) => Object.assign(r, RG0[i])); ZB.splice(0, 3, ...ZB0);
  if (two) { Object.assign(RG[1], { r0: 60, rc: 100, ir: 17.5 }); RG[0].ir = 18.5; ZB[1] = ZB[0]; }   /* the middle ring reaches the centre button; nothing is left for the inner one */
  RG.forEach(r => { r.els = []; r.drawn = null; }); buildWheel(); RG[2].g.style.display = two ? 'none' : '';
  if (typeof measure === 'function') measure(); }
function fillRings(from, positions) {
  if (DIRMODE) { const ch = TWO !== !inFidget(); setTwo(!inFidget()); if (ch) from = 0; }   /* the dial was rebuilt: fill every ring again */
  for (let i = from; i <= 2; i++) {
    const r = RG[i]; let par = i === 0 ? NODES[S.frame] : DIRMODE ? tgt(sel(i - 1)) : sel(i - 1);
    if (par && par.pair && NODES[par.pair] && S.frame === NODES[par.pair].parent) par = NODES[par.pair];   /* Kaleidoscopes: the inner ring is its own list */
    r.list = par ? kidsOfNode(par) : []; r.key = par ? par.id : null; ringM(r);
    let p = positions && positions[i] != null ? positions[i] : (S.mem[r.key] || 0);
    if (PIN[r.key] != null) { p = PIN[r.key]; delete PIN[r.key]; }   // a list just grew: stay on the same artist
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
  if (ONE && !inFidget()) { if (z !== 'c') g.ring = 0; } else if (S.variant === 'B') g.ring = S.focus; else if (z !== 'c') { if (ZB.some(b => Math.abs(p.r - b) < 9)) g.pending = true; else g.ring = z; }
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
  if (inFidget()) d *= RES[S.res].drag; r.pos += d; g.lastA = p.a; g.lx = e.clientX; g.ly = e.clientY; const hd = Math.round(r.pos); if (hd !== g.hd) { if (g.hd != null) hap(); g.hd = hd; }
  const t = performance.now(); g.samples.push({ t, pos: r.pos }); while (g.samples.length > 2 && t - g.samples[0].t > 120) g.samples.shift(); kick();
});
function endPointer(e) { const g = G.get(e.pointerId); if (!g) return; G.delete(e.pointerId); if (g.z === 'c') pressCenter(false);
  const dt = performance.now() - g.t0;
  if (!g.moved && g.z === 'c' && inFidget() && dt >= 450 && e.type === 'pointerup') { if (B.on) beatStop(); return; }
  if (!g.moved) { if (dt < 650 && e.type === 'pointerup') tap(g); else if (g.ring != null) snapTo(g.ring); return; }
  if (g.ring != null) release(g.ring, g.samples); }
pad.addEventListener('pointerup', endPointer); pad.addEventListener('pointercancel', endPointer); pad.addEventListener('contextmenu', e => e.preventDefault());
function tap(g) {
  if (g.z === 'c') { if (g.ring != null) snapTo(g.ring); doSelect(); return; }
  const z = ONE && !inFidget() ? 0 : g.pending ? nearZone(g.p0.r) : g.z;
  if (S.variant === 'B' && !(ONE && !inFidget())) { if (g.ring != null) snapTo(g.ring); setFocus(z); live(z); liveOffSoon(); commitView(); return; }
  setFocus(z); const r = RG[z], k = Math.round(dispPos(r) - g.p0.a / r.step);
  if (r.list.length && k !== Math.round(r.pos) && Math.abs(g.p0.a) > r.step * .5) { S.shuffle = false; animateTo(z, k, 11); } else snapTo(z);
  live(z); liveOffSoon(); commitView();
}
function grab(i) { const r = RG[i]; clearTimeout(r.st); if (r.mode === 'coast' && inFidget()) caught(i); r.mode = 'hold'; r.vel = 0; kick(); }
function snapTo(i, t) { const r = RG[i]; r.mode = 'snap'; r.target = t == null ? Math.round(r.pos) : t; r.sk = 16; kick(); }
function animateTo(i, k, sk) { const r = RG[i]; clearTimeout(r.st); r.mode = 'snap'; r.target = k; r.sk = sk || 10; kick(); }
function release(i, sm) { const r = RG[i], now = performance.now(); let v = 0;
  if (sm.length >= 2 && now - sm[sm.length - 1].t < 70) { const a = sm[0], b = sm[sm.length - 1]; if (b.t - a.t > 8) v = (b.pos - a.pos) / ((b.t - a.t) / 1000); }
  const fid = inFidget(); if (fid && i === 0 && Math.abs(v) > RES[S.res].rel) beatTempo(v); if (Math.abs(v) > (fid ? RES[S.res].rel : 2.6)) { const K = FRIC[S.fric].k; r.mode = 'coast'; r.vel = fid ? clamp(v * RES[S.res].drag, -70, 70) : clamp(v, -32, 32); const N = r.list.length, far = clamp(Math.round(N / 4), 6, 80), mult = N > 24 ? 1 + N / 40 : 1; if (mult > 1) r.vel = clamp(v * mult, -90, 90);
    r.limit = inFidget() ? r.pos + Math.sign(r.vel) * 1e6 : r.pos + clamp(r.vel / K, -far, far); } else snapTo(i);
  liveOffSoon(); kick(); }
let raf = 0, lastT = 0;
function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
function frame(t) {
  const dt = Math.min(.05, Math.max(.001, (t - lastT) / 1000)); lastT = t; let active = false; const fid = inFidget(), K = FRIC[S.fric].k, RZ = RES[S.res];
  RG.forEach((r, i) => {
    if (r.mode === 'coast' && fid) {   // roulette: exponential drag plus a little bearing friction, then it ticks to a stop
      const sg = Math.sign(r.vel); r.vel -= (RZ.k * r.vel + RZ.c * sg) * dt; if (Math.sign(r.vel) !== sg) r.vel = 0; r.pos += r.vel * dt;
      if (Math.abs(r.vel) < .7) { if (F.game && F.game.need.includes(i) && !F.game.caught.includes(i)) { F.game = null; fmsg('Got away. Press Select to try again.'); } r.mode = 'snap'; r.sk = 9; r.target = sg > 0 ? Math.ceil(r.pos) : Math.floor(r.pos); } active = true; }
    else if (r.mode === 'coast') { r.vel *= Math.exp(-K * dt); r.pos += r.vel * dt; const over = (r.vel > 0 && r.pos >= r.limit) || (r.vel < 0 && r.pos <= r.limit);
      if (Math.abs(r.vel) < 1.8 || over) { r.mode = 'snap'; r.sk = 15; r.target = Math.round(over ? r.limit : r.pos + r.vel * .07); } active = true; }
    else if (r.mode === 'snap') { r.pos += (r.target - r.pos) * (1 - Math.exp(-(r.sk || 16) * dt)); if (Math.abs(r.target - r.pos) < .004) { r.pos = r.target; r.mode = 'idle'; scheduleSettle(i); } else active = true; }
    else if (r.mode === 'drag' || r.mode === 'hold') active = true;
    const det = Math.round(r.pos); if (det !== r.lastDet) { r.lastDet = det; if (r.list.length > 20 && !fid) jumpMark(i); if (r.list.length) { click(i); if (inFidget()) fidgetTick(); else { if (liveRing === i) live(i); if (SIMPLE) quickView(i); } } }
    renderRing(i);
  });
  if (SIMPLE && fid && typeof SOUND2 !== 'undefined') SOUND2.frame(dt);   /* continuous packs: turntable scratch, organ */
  raf = active ? requestAnimationFrame(frame) : 0;
}
/* iPod-style index: flying through a long list shows a big letter (or year) for where you are */
let jmT = 0, jmLast = 0;
function jumpMark(i) {
  const now = performance.now(), fast = now - jmLast < 90; jmLast = now; if (!fast) return;
  const t = tgt(selAt(i, RG[i].lastDet)); if (!t) return;
  const k = t.kind === 'artist' ? sortKey(t.n)[0] : t.kind === 'work' && t.y ? (t.y < 0 ? -t.y + ' BCE' : String(t.y)) : t.n.replace(/^(The|A|An) /, '')[0];
  const el = $('jump'); el.textContent = k.toUpperCase(); el.classList.add('on'); clearTimeout(jmT); jmT = setTimeout(() => el.classList.remove('on'), 450);
}
function scheduleSettle(i) { const r = RG[i]; clearTimeout(r.st); r.st = setTimeout(() => settle(i), 110); }
function settle(i) { const r = RG[i]; if (r.mode !== 'idle') return; renderRing(i, true); const s = sel(i);
  const kn = NODES[r.key]; if (kn && kn.kind === 'slice' && kn.c && kn.total > kn.c.length && mod(Math.round(r.pos), r.list.length) > r.list.length - 40) loadSlice(kn, true);
  if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length);
  const id = s ? s.id : null; if (id !== r.committed) { r.committed = id; if (i < 2 && !inFidget()) fillRings(i + 1); }
  commitView(); liveOffSoon(); }
function settleNow() {
  RG.forEach((r, i) => { if (r.mode !== 'idle') { r.pos = r.mode === 'snap' ? r.target : Math.round(r.pos); r.mode = 'idle'; r.lastDet = Math.round(r.pos); renderRing(i, true); } clearTimeout(r.st); });
  RG.forEach((r, i) => { const s = sel(i); if (r.list.length && r.key) S.mem[r.key] = mod(Math.round(r.pos), r.list.length); const id = s ? s.id : null; if (id !== r.committed) { r.committed = id; if (i < 2 && !inFidget() && !(s && s.pair && RG[i + 1] && RG[i + 1].key === s.pair)) fillRings(i + 1); } }); }   /* a ring with its own list stays put */

/* ================= navigation ================= */
function setFocus(i) { if (ONE && !inFidget()) i = 0; const was = S.focus; S.focus = i; if (was !== i) RG.forEach((r, k) => renderRing(k, true)); RG.forEach((r, k) => { r.g.classList.toggle('focus', k === i); r.g.classList.toggle('dim', S.variant === 'B' && k !== i); }); updateVerb(); }
function focusItem() { let f = S.focus; while (f > 0 && !sel(f)) f--; return sel(f) || NODES[S.frame]; }
function verbFor(it) { const t = tgt(it); if (!t) return '—'; if (t.kind === 'spinx' || t.kind === 'mspin') return 'Play'; if (t.fam) return 'Choose'; if (DIRMODE && it.ref && t.kind === 'portal') return 'Enter'; if (t.kind === 'cart') return (t.c || []).some(x => x.kind !== 'note') ? 'Enter' : 'Soon'; if (t.kind === 'note') return '—'; if (t.kind === 'game') return 'Open'; if (t.kind === 'band' || t.kind === 'bandi') return 'Play'; if (typeof KIDS !== 'undefined' && KIDS.has(t)) return KIDS.verb(t); if (t.kind === 'gact' && typeof GAMES !== 'undefined') return GAMES.verb(t); if (/^bad/.test(t.kind || '') && typeof BAD !== 'undefined') return BAD.verb(t); if (inFidget()) return B.on ? 'Next beat' : 'Beat'; if (t.soon && !hasKids(t)) return 'Soon'; if (it.ref) return 'Go to'; if (hasKids(t)) return 'Enter'; return 'Open'; }
function updateVerb() { const it = sel(S.focus); $('cverb').textContent = it ? verbFor(it) : '—'; }
function selFlash() {   // pressing Select: the chosen icon swells and flashes in its colour, and so does the button
  const r = RG[S.focus]; if (!r || !r.els.length) return; const el = r.els.find(e => e._act) || r.els.find(e => e._lit); const c = $('cbtn');
  const hue = el ? getComputedStyle(el).getPropertyValue('--h') || '#8fb8ff' : '#8fb8ff';
  if (el) { el.classList.remove('pop'); void el.getBBox(); el.classList.add('pop'); }
  if (c) { c.style.setProperty('--h', hue.trim() || '#8fb8ff'); c.classList.remove('flash'); void c.getBBox(); c.classList.add('flash'); }
}
function pressCenter(on) { $('cbtn').setAttribute('transform', on ? 'scale(.95)' : ''); }
function doSelect() {
  settleNow(); clunk(); setList(false); selFlash();
  if (inFidget()) return beatNext();
  const it = sel(S.focus); if (!it) return toast('Nothing on this ring yet.');
  const t0 = tgt(it); if (t0 && typeof BAND !== 'undefined' && BAND.has(t0)) return BAND.act(t0); if (t0 && t0.kind === 'cart') return hasKids(t0) ? enter(t0) : cartToggle(t0);   /* the rule: whatever you Select moves to the outer ring, and its contents fill the rings inside */ if (t0 && t0.kind === 'note') return toast(t0.n + ' · coming with ' + NODES[t0.parent].n + '.'); if (t0 && t0.kind === 'gact' && typeof GAMES !== 'undefined') return GAMES.act(t0); if (t0 && typeof KIDS !== 'undefined' && KIDS.has(t0) && KIDS.act(t0)) return; if (t0 && (t0.kind === 'badpart' || t0.kind === 'bado') && typeof BAD !== 'undefined') return BAD.act(t0);   /* inside a game: Play, How to play, difficulty, modes, scores */
  const t = tgt(it); if (t.soon && !hasKids(t)) return toast(t.n + ' · ' + (t.pt || t).n + ' content opens soon.', 3200);
  if (it.ref) { const R = NODES[it.ref]; if (DIRMODE && R && R.kind === 'portal' && placement(it.ref)) { jumpTo(it.ref, false); return enter(R); } return jumpTo(it.ref, true); }
  if (S.focus === 0 && t.kind === 'game' && t.game === 'pinball' && hasKids(t)) { setFocus(1); commitView(true); return; }   /* Pinball: the outer ring stays on the games, the inner ring (its tables) takes the turn */
  if (S.focus === 0 && t.both && hasKids(t)) return enter(t);   /* Kaleidoscopes: both rings fill with kaleidoscopes */
  if (S.focus === 0 && t.fam && hasKids(t)) { setFocus(1); commitView(true); return; }   /* a spinner family: the outer ring stays on the families, the inner ring (its spinners) takes the turn */
  if (hasKids(t)) return enter(t);
  openArticle(t.id);
}
function snapshot() { return { frame: S.frame, p: RG.map(r => Math.round(r.mode === 'snap' ? r.target : r.pos)), focus: S.focus, art: S.art, shuffle: S.shuffle }; }
function pushHist() { S.hist.push(snapshot()); if (S.hist.length > 80) S.hist.shift(); }
function restore(sn) { if (sn.frame === 'home' && S.frame !== 'home' && !restore.inner) { restore.inner = true; return door(null, false, () => { restore(sn); restore.inner = false; }); }
  S.frame = sn.frame; S.shuffle = sn.shuffle; fillRings(0, sn.p); setFocus(sn.focus); commitView(true); if (sn.art) showArticle(sn.art); else hideArticle(); }
function enter(t) { if (t.kind === 'portal') return door(t, true); pushHist(); S.frame = t.id; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); }
/* Going through a portal: the master wheel's portals fade and shrink away, the portal's own rings spin in, its name flashes on screen.
   Home (or Back out of a portal) plays it in reverse. */
function door(t, inward, after) {
  const w = $('wheel'); if (inward) pushHist(); settleNow(); w.classList.add('out');
  banner(inward ? t : { n: 'Home', hue: '#2b2d31' });
  setTimeout(() => { if (after) after(); else { S.frame = t.id; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); }
    w.classList.remove('out'); RG.forEach((r, i) => { const tp = r.pos; r.pos = tp + (inward ? -1 : 1) * (3 + i * 2); r.lastDet = Math.round(r.pos); animateTo(i, tp, 7 + i * 1.5); }); }, 230);
}
function banner(p) { const b = $('banner'); b.textContent = p.n; b.style.setProperty('--h', p.hue || '#2b2d31'); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function placement(id) {
  const n = NODES[id]; if (!n) return null;
  const ch = chain(n), leaf = !hasKids(n), fi = Math.max(0, ch.length - (leaf ? 3 : 2)), pos = [0, 0, 0];
  for (let j = 0; j < 3 && fi + 1 + j < ch.length; j++) { const par = ch[fi + j], kids = kidsOfNode(par), idx = kids.findIndex(k => k.id === ch[fi + 1 + j].id); if (idx < 0) return null; pos[j] = idx; S.mem[par.id] = idx; }
  return { frame: ch[fi].id, focus: ch.length - 1 - (fi + 1) };
}
function jumpTo(id, push) { const pl = placement(id); if (!pl) return toast('Can’t reach that from here yet.'); if (push) pushHist();
  S.frame = pl.frame; S.shuffle = false; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); commitView(true); }
function shuffle() {
  settleNow(); setList(false); if (SIMPLE && (typeof KIDS !== 'undefined' && KIDS.on())) return KIDS.shuffle(); if (typeof ENT !== 'undefined' && ENT.on()) return ENT.shuffle();
  // any portal, equally likely (never the same portal twice in a row), then a random spot inside it
  const rnd = arr => arr[(Math.random() * arr.length) | 0], curP = (chain(NODES[S.frame])[1] || {}).id;
  const POOL = PORTALS.filter(x => !x.fidget);   // Shuffle explores content; FidgetSpin's centre button is its drum-kit switch
  let P = rnd(POOL); for (let t = 0; t < 10 && (P.id === S.lastShufP || P.id === curP); t++) P = rnd(POOL);
  S.lastShufP = P.id;
  if (P.fidget) { pushHist(); clunk(); S.frame = 'fidget'; S.shuffle = true; fillRings(0); setFocus(0); commitView(true); flashBtn('dCt'); return fidgetFling(); }
  let pl = null;
  for (let t = 0; t < 30 && !pl; t++) {
    let id; if (P.id === 'art') { const w = rnd(WORKS); if ('w:' + w.id === S.viewId) continue; id = w.id; }
    else { const sec = rnd(P.c); id = rnd(sec.c).id; }
    pl = placement(id);
  }
  if (!pl) return; pushHist(); clunk(); S.frame = pl.frame; fillRings(0); setFocus(clamp(pl.focus, 0, 2)); S.shuffle = true;
  RG.forEach((r, i) => { const tp = r.pos; r.pos = tp - (4 + i * 2) - Math.round(Math.random() * 3); r.lastDet = Math.round(r.pos); animateTo(i, tp, 5.5 + i); });
  flashBtn('dCt');
}
function back() {
  if ($('sheet').classList.contains('on')) return closeSheet();
  if (S.list) return setList(false);
  settleNow(); if (S.hist.length) { clunk(); restore(S.hist.pop()); } else if (S.frame !== 'home') goHome(); else toast('You’re home.');
}
function goHome() { settleNow(); closeSheet(); setList(false); hideArticle(); const was = S.frame, back = S.hist[S.hist.length - 1]; S.hist = []; clunk(); flashBtn('bHome');
  if (was === 'fidget' && back && /^(sh-spin|spf-)/.test(back.frame)) return door(null, false, () => { S.frame = back.frame; S.shuffle = false; fillRings(0, back.p); setFocus(back.focus); commitView(true); });   /* FidgetSpin launched from the spinners on the wheel: Home goes back to that spot */
  const fin = () => { S.frame = 'home'; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); };
  if (was === 'home') return fin(); door(null, false, fin); }
function step(d) { const i = S.focus, r = RG[i]; if (!r.list.length) return; setFocus(i); S.shuffle = false;
  animateTo(i, Math.round(r.mode === 'snap' ? r.target : r.pos) + d, 14); live(i); liveOffSoon(); }

/* ================= screen ================= */
let paneCur = 'paneA';
const lvlName = t => ({ home: 'Home', portal: 'Portal', sec: 'Section', pick: 'Pick', root: 'Collection', era: 'Collection area', move: 'Movement', artist: 'Artist', work: 'Artwork', facet: 'Facet', chan: 'Tunnel' }[t.kind] || '');
function imgNote(w) { const mt = (window.ART_META || {})[w.id] || {}; return IMG[w.id] ? '<span class="pill">' + esc(mt.mus || 'The Met') + (mt.src === 'Wikimedia Commons' ? ' · public domain' : ' · CC0') + '</span>' : '<span class="pill warn">Colour study · image pending</span>'; }
/* Pictures instead of cards (preview, Dec 2026): what the wheel lands on shows itself in the top screen. A game: two pictures
   of it being played; a shelf: one picture of each of its games, one after another; Motion Band: its three instruments;
   FidgetSpin: the spinner. The pictures are made by device/make_shots.py (docs/preview/shots). No words: the name is in
   the bar under the screen. */
function picsFor(t) { const two = id => ({ list: [`shots/${id}-1.jpg`, `shots/${id}-2.jpg`] }); if (t.pics) return t.pics;   /* a node can carry its own pictures (the spinners) */
  if (t.kind === 'game' && t.game === 'grid') return { tri: true, list: [0, 1, 2, 3, 4, 5, 6].map(i => `shots/grid-kb${i}.jpg`) };   /* every keyboard, three at a time */
  if (t.kind === 'game' && t.game === 'race') return { tri: true, list: ['gp', 'hw', 'joy'].map(m => `shots/race-${m}.jpg`) };   /* Grand Prix, Highway, Joyride side by side */
  if (t.kind === 'game' && t.game) return two(t.game);
  if (t.kind === 'gact' && t.act === 'world') return { list: [`shots/${t.game}-w${t.val}.jpg`], cap: t.n };   /* one version of a game: its picture, its name on it */
  if (t.id === 'fidget') return { list: ['shots/fidget-1.jpg', 'shots/fidget-2.jpg', 'shots/fidget-3.jpg'] };
  if (t.kind === 'band') return { tri: true, list: ['shots/band-1.jpg', 'shots/band-2.jpg', 'shots/band-3.jpg'] };
  if (t.kind === 'bandi') return { list: [`shots/band-${({ drums: 1, shaker: 2, melody: 3 })[t.inst] || 1}.jpg`] };
  if (t.kind === 'shelf' && t.c && t.c.length) { const L = t.c.flatMap(c => c.kind === 'game' && c.game ? [`shots/${c.game}-1.jpg`] : c.kind === 'band' ? ['shots/band-1.jpg'] : []); return { tri: L.length > 1, list: L }; }   /* a shelf: its games side by side */
  return null; }
/* each picture is shrunk to fit the screen whole (the full game, not a close-up), over a soft blurred copy of itself; a set
   shows three side by side, then the next three */
function picHTML(P) { const L = P.list || P; if (!P.tri) return `<div class="gshow">${L.map((u, i) => `<div class="pic${i ? '' : ' on'}"><img class="bg" src="${u}" alt=""><img class="fg" src="${u}" alt="" onerror="this.parentNode.remove()"></div>`).join('')}${P.cap ? `<div class="gcap">${esc(P.cap)}</div>` : ''}</div>`;
  const n = L.length > 3 ? Math.ceil(L.length / 3) : 1, groups = [];
  for (let g = 0; g < n; g++) groups.push([0, 1, 2].map(j => L[(g * 3 + j) % L.length]).slice(0, Math.min(3, L.length)));
  return `<div class="gshow">${groups.map((G3, i) => `<div class="pic tri${i ? '' : ' on'}"><img class="bg" src="${G3[0]}" alt=""><div class="row">${G3.map(u => `<img src="${u}" alt="" onerror="this.remove()">`).join('')}</div></div>`).join('')}</div>`; }
setInterval(() => document.querySelectorAll('.gshow').forEach(g => { const im = [...g.querySelectorAll('.pic')]; if (im.length < 2) return;   /* one picture after another */
  const i = Math.max(0, im.findIndex(x => x.classList.contains('on'))); im[i].classList.remove('on'); im[(i + 1) % im.length].classList.add('on'); }), 2600);
function screenHTML(it) {
  const t = tgt(it);
  if (!t) return '<div class="txt"><h3>Nothing here yet</h3></div>';
  if (inFidget() || t.kind === 'bead') return fidgetHTML();
  if (t.kind === 'wiki' || (t.kind === 'pick' && LIVE)) return wikiScreen(t);
  if (typeof KIDS !== 'undefined' && KIDS.has(t)) return KIDS.card(t);
  { const pics = picsFor(t); if (pics && pics.list && pics.list.length) return picHTML(pics); }   /* the games, shelves, instruments and FidgetSpin show themselves: pictures, no words */
  if (typeof BAND !== 'undefined' && BAND.has(t)) return BAND.card(t);
  if (t.kind === 'game' && typeof GAMES !== 'undefined') return GAMES.card(t);
  if (t.kind === 'gact' && typeof GAMES !== 'undefined') return GAMES.actCard(t);
  if (/^bad/.test(t.kind || '') && typeof BAD !== 'undefined') return BAD.card(t);
  if (t.kind === 'shelf' || t.kind === 'group' || t.kind === 'cart') return dirCard(t);
  if (t.kind === 'note') return `<div class="stub" style="--h:${(NODES[t.parent] || {}).hue || '#555'}"><div class="glyph"><b class="ini">${esc(t.n.slice(0, 2))}</b></div></div><div class="card"><div class="k">${esc(NODES[t.parent].n)} · coming</div><h2>${esc(t.n)}</h2><div class="s">One of the first subjects planned for ${esc(NODES[t.parent].n)}.</div></div>`;
  if (t.dog || t.kind === 'breed' || t.kind === 'dg-sec' || t.kind === 'dg-realm' || t.kind === 'dg-thread') return dogScreen(t);
  if (t.fidget || t.soon) return portalCard(t);
  if (t.kind === 'work') {
    const fr = t.fr, shape = (t.sh === 'land' || t.sh === 'sea' || t.sh === 'room') ? 'land' : 'port';
    const by = t.by || (t.artist ? t.artist.n : (t.move ? t.move.n : ''));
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
  const sub = t.kind === 'move' && t.intro ? t.intro : t.kind === 'portal' ? t.line : t.kind === 'era' ? t.range + ' · ' + t.dept : t.kind === 'artist' ? [t.life, t.nat].filter(Boolean).join(' · ') + (t.bio && t.id.startsWith('ca') ? ' — ' + t.bio.split(/(?<=\.)\s/)[0] : '') : t.kind === 'move' ? t.line : '5,000 years · ' + ART.OPEN_ACCESS + ' open-access images';
  return (hero ? `<img class="bgart kb" src="${imgOf(hero)}" alt="">` : '') + `<div class="shadeL"></div><div class="card"><div class="k">${esc(lvlName(t))}${S.shuffle ? ' · Shuffle' : ''}</div><h2>${esc(t.n)}</h2><div class="s">${esc(sub)}</div>
    <div class="m">${t.kind === 'artist' ? `<span class="pill">${esc(t.line)}</span>` : ''}</div></div>`;
}
function favToggle(id) {
  const P = NODES[id]; if (!P) return; const on = WHEEL.includes(id);
  if (on && WHEEL.length <= 1) return toast('Keep at least one wheel in My Wheels.');
  WHEEL = on ? WHEEL.filter(x => x !== id) : WHEEL.concat([id]); store.set('wheel', WHEEL); hap();
  toast(on ? P.n + ' removed from My Wheels.' : P.n + ' added to My Wheels.'); S.viewId = null;
  if (S.frame === 'home') fillRings(1, RG.map(r => Math.round(r.pos))); commitView(true);
}
function favUI() {
  if (!DIRMODE) return; let b = $('favBtn'); if (!b) { b = document.createElement('button'); b.id = 'favBtn'; b.onclick = e => { e.stopPropagation(); favToggle(b.dataset.id); }; $('screen').appendChild(b); }
  const t = tgt(focusItem()), P = t && t.kind === 'portal' ? t : null;
  if (!P || S.art || inFidget()) { b.hidden = true; return; } const on = WHEEL.includes(P.id);
  b.hidden = false; b.dataset.id = P.id; b.className = on ? 'on' : ''; b.textContent = on ? '★ In My Wheels' : '☆ Add to My Wheels';
}
function cartToggle(t) { return toast(t.n + ' is coming. ' + t.line, 3200); }
const hintL = h => `<div class="hint">${h}</div>`;
function dirCard(t) {
  const glyph = t.ic ? svgI(t.ic.slice(2)) : `<b class="ini">${esc(t.n.replace('Spin', '').slice(0, 2))}</b>`;
  if (t.mine) return `<div class="stub" style="--h:${t.hue}"><div class="glyph">${glyph}</div></div><div class="card"><div class="k">MindSpin</div><h2>My Wheels</h2><div class="s">${esc(t.line)}</div>${hintL(WHEEL.length + ' favourites. Turn the middle ring to browse them.')}</div>`;
  if (t.kind === 'group' && (t.c || []).some(c => c.kind === 'wiki')) return `<div class="stub" style="--h:${t.hue}"><div class="glyph">${glyph}</div></div><div class="card"><div class="k">${esc(NODES[t.parent].n)}</div><h2>${esc(t.n)}</h2><div class="s">${esc(t.line)}</div>${hintL(t.c.length + ' to explore, each leading on without end. Press Select to go in.')}</div>`;
  if (t.kind === 'shelf' || t.kind === 'group') { const all = cartsIn(t), live = all.filter(c => c.kind === 'portal'), on = live.filter(c => WHEEL.includes(c.id)).length, gs = t.c.filter(c => c.kind === 'group').length;
    return `<div class="stub" style="--h:${t.hue}"><div class="glyph">${glyph}</div></div><div class="card"><div class="k">${t.kind === 'group' ? esc(NODES[t.parent].n) : 'Shelf'}</div><h2>${esc(t.n)}</h2><div class="s">${esc(t.line)}</div>
      ${hintL(`${gs ? gs + ' groups' : all.length + (all.length === 1 ? ' wheel' : ' wheels')} inside${all.length - live.length ? ', ' + (all.length - live.length) + ' coming soon' : ''}. Turn the middle ring to look inside.`)}</div>`; }
  if (t.kind === 'cart') { const on = t.live && WHEEL.includes(t.live), shelf = NODES[t.parent];
    const kids = t.live ? (NODES[t.live].c || []).slice(0, 3) : t.c.slice(0, 3);
    return `<div class="stub" style="--h:${t.hue}"><div class="glyph">${glyph}</div></div><div class="card"><div class="k">${esc(shelf.n)}</div><h2>${esc(t.n)}</h2><div class="s">${esc(t.line)}</div>
      ${hintL(!t.live ? (SIMPLE ? (t.c.some(k => k.kind === 'group') ? t.c.length + ' groups inside, every one leading on. Press Select to go in.' : 'Press Select to go in: ' + kids.map(k => esc(k.n)).join(', ') + ', and on from there.') : 'Coming soon. First up: ' + kids.map(k => esc(k.n)).join(', ') + '.') : on ? 'On your home wheel. Press Select to park it.' : 'Parked. Press Select to put it on your home wheel.')}</div>`; }
  if (t.dir) return `<div class="stub" style="--h:${t.hue}"><div class="glyph">${glyph}</div></div><div class="card"><div class="k">MindSpin</div><h2>Directory</h2><div class="s">${esc(t.line)}</div>
      ${hintL('Press Select to open the Directory.')}</div>`;
  return '';
}
function portalCard(t) {
  const p = t.pt || t, kids = (t.kind === 'pick' ? [] : (t.c || [])).slice(0, 4), sub = t.kind === 'pick' ? NODES[t.parent].n : t.kind === 'sec' ? p.n : '';
  return `<div class="stub" style="--h:${p.hue}"><div class="glyph">${svgI(p.ic.slice(2))}</div></div><div class="card"><div class="k">${esc(p.n)}${sub && sub !== p.n ? ' · ' + esc(sub) : ''}</div><h2>${esc(t.n)}</h2><div class="s">${esc(p.line)}</div>
    ${SIMPLE ? hintL(p.fidget ? 'Press Select to play.' : 'Press Select to open ' + esc(t.n) + '.') : `<div class="m">${p.fidget ? '<span class="pill ready">Ready · press Select</span>' : '<span class="pill soon">Opening soon</span>'}${kids.map(k => `<span class="pill">${esc(k.n)}</span>`).join('')}</div>`}<div class="src">${esc(p.src)}</div></div>`;
}
const F = { clicks: 0, times: [], best: store.get('fbest', 0), next: 0 };
const MILES = [100, 250, 500, 1000, 2500, 5000, 10000, 25000];
function fidgetHTML() {
  return `<div class="fid fid2"><div class="ftop"><span><b class="fCount">${F.clicks.toLocaleString('en-US')}</b> clicks · <span class="fSpeed">0</span>/s · best <span class="fBest">${F.best}</span></span><span class="fchips2">${SIMPLE ? '<button class="fchip fMix" data-fx="mix"><small>Volume</small>Mix</button>' : ''}<button class="fchip fRes" data-fx="res"><small>Resistance</small>${esc(RES[S.res].n)}</button></span></div>
    <div class="floop" data-st="${L.st}"><div class="lpad${SIMPLE ? ' lpad5' : ''}">${SIMPLE ? '<button class="lb lLib" data-lp="lib" aria-label="My Sounds">♪<small>Mine</small></button>' : ''}<button class="lb lUndo" data-lp="undo"></button><button class="lRec" data-lp="rec"></button><button class="lb lStop" data-lp="stop"></button>${SIMPLE ? '<button class="lb lSave" data-lp="save" aria-label="Save this loop">♥<small>Save</small></button>' : ''}</div>
      <div class="lanes"><canvas class="lcv"></canvas><span class="lhint"></span></div></div>
    <div class="prow"><button class="rtg" data-rt="1"></button><div class="packs">${PACKS.map((p, i) => `<button class="pk fPack" data-pk="${i}" style="--c:${p.c}">${esc(p.n)}<span class="rd"><i></i><i></i><i></i></span></button>`).join('')}</div></div>
    ${SIMPLE ? `<div class="prow brow"><button class="rtg bnow"></button><button class="rtg btempo"></button><div class="packs beats">${STYLE_FAMS.map(f => `<span class="bfam">${esc(f)}</span>` + STYLES.map((s, i) => s.f === f ? `<button class="pk bt" data-bt="${i}">${esc(s.n)}</button>` : '').join('')).join('')}</div></div>` : ''}
    <div class="fMsg">Spin or drum to play. Select starts a beat; the cross centre changes the kit.</div></div>`;
}
function fidgetSet(k) {
  if (k === 'mix') return mixSheet();
  if (k === 'kit') { S.kit = ((S.kit || 0) + 1) % KITS.length; store.set('kit', S.kit); if (B.on) beatSay(); else fmsg(KITS[S.kit].n + ' drum kit · ' + ['dDn', 'dLt', 'dRt', 'dUp'].map(id => KITS[S.kit].p[id][1]).join(', '));
    ['dLt', 'dUp', 'dRt', 'dDn'].forEach(id => { const el = $(id); el.lastChild.textContent = KITS[S.kit].p[id][1]; });
    audioInit(); hap(); if (live_() && S.fsnd) ['dDn', 'dLt', 'dRt', 'dUp'].forEach((id, i) => setTimeout(() => KIT[KITS[S.kit].p[id][0]](), i * 170)); return; }
  if (k === 'pack') { S.pack = (S.pack + 1) % PACKS.length; store.set('pack', S.pack); } else { S.res = (S.res + 1) % RES.length; store.set('res', S.res); }
  document.querySelectorAll('.fRes').forEach(b => b.innerHTML = '<small>Resistance</small>' + esc(RES[S.res].n));
  audioInit(); hap(); if (k === 'pack' && live_() && S.fsnd) RI().forEach((r, i) => setTimeout(() => PACKS[S.pack].play(r, i * 2, 1), i * 110));
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fx]'); if (b) { e.stopPropagation(); fidgetSet(b.dataset.fx); } });
function packUI() {
  document.querySelectorAll('[data-rt]').forEach(b => { const on = k => !S.rtgt || S.rtgt - 1 === k;   /* a little picture of the three rings: the ones the sounds go to are lit */
    b.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true">${[13, 9.2, 5.4].map((r, k) => `<circle cx="15" cy="15" r="${r}" class="${on(k) ? 'on' : ''}"/>`).join('')}</svg><span><small>Ring</small>${RTG[S.rtgt]}</span>`; b.dataset.t = S.rtgt; b.setAttribute('aria-label', 'Sounds go to: ' + RTG[S.rtgt]); });
  document.querySelectorAll('.pk').forEach(x => { const i = +x.dataset.pk, use = [0, 1, 2].map(r => rp(r) === i);
    x.classList.toggle('on', S.rtgt ? rp(S.rtgt - 1) === i : use.every(Boolean)); x.classList.toggle('some', use.some(Boolean));
    x.querySelectorAll('.rd i').forEach((d, r) => d.classList.toggle('on', use[r])); });
  if (inFidget()) RG.forEach((r, k) => r.g.classList.toggle('focus', S.rtgt ? k === S.rtgt - 1 : false));
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rt]'); if (!b) return; e.stopPropagation(); S.rtgt = (S.rtgt + 1) % 4; hap(); packUI(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pk]'); if (!b) return; e.stopPropagation();
  const i = +b.dataset.pk, cur = [0, 1, 2].map(rp);
  if (S.rtgt) cur[S.rtgt - 1] = i; else { cur[0] = cur[1] = cur[2] = i; S.pack = i; store.set('pack', i); }
  S.rpack = cur; store.set('rpack', cur); packUI();
  b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); audioInit(); hap();
  if (live_() && S.fsnd) (S.rtgt ? [S.rtgt - 1] : [0, 1, 2]).forEach((r, k) => setTimeout(() => PACKS[i].play(r, k * 2, 1), k * 110)); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lp]'); if (b) { e.stopPropagation(); loopBtn(b.dataset.lp); } });
function fidgetTick() {
  const now = performance.now(); F.clicks++; F.times.push(now); while (F.times.length && now - F.times[0] > 1000) F.times.shift();
  const sp = F.times.length; let rec = false; if (sp > F.best && F.clicks > 5) { F.best = sp; store.set('fbest', sp); rec = true; }
  document.querySelectorAll('.fCount').forEach(e => e.textContent = F.clicks.toLocaleString('en-US'));
  document.querySelectorAll('.fSpeed').forEach(e => e.textContent = sp);
  document.querySelectorAll('.fBest').forEach(e => e.textContent = F.best);
  const m = MILES.find(x => x === F.clicks);
  if (m) egg('fanfare', m.toLocaleString('en-US') + ' clicks!'); else if (rec) document.querySelectorAll('.fMsg').forEach(e => { e.textContent = m ? m.toLocaleString('en-US') + ' clicks.' : 'New speed record: ' + sp + ' clicks a second.'; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); });
}
/* Select in FidgetSpin: a different fling every time, then try to catch all three rings before they stop */
const launch = (i, v) => { const r = RG[i]; clearTimeout(r.st); r.mode = 'coast'; r.vel = clamp(v * RES[S.res].drag, -70, 70); r.limit = r.pos + Math.sign(r.vel) * 1e6; kick(); };
const rdir = () => Math.random() < .5 ? -1 : 1, rv = (a, b) => a + Math.random() * (b - a);
const FLINGS = [
  { n: 'Whoosh', go() { const d = rdir(); RI().forEach(i => launch(i, d * rv(40, 64))); snd(() => hiss('bandpass', 300, 3200, .6, 1.3, 0, 2)); } },
  { n: 'Counter-spin', go() { const d = rdir(); RI().forEach(i => launch(i, (i % 2 ? -d : d) * rv(36, 58))); snd(() => { tone('sawtooth', 200, 1600, .35, .08); tone('sawtooth', 1600, 200, .35, .08); }); } },
  { n: 'Cascade', go() { const d = rdir(); RI().forEach(i => setTimeout(() => { launch(i, d * rv(34, 54)); snd(() => tone('triangle', [392, 523, 659][i], null, .3, .3)); }, i * 260)); } },
  { n: 'Reverse', go() { RI().forEach(i => { const v = RG[i].vel; launch(i, Math.abs(v) > 2 ? -v * 1.25 : rdir() * rv(30, 50)); }); snd(() => { hiss('bandpass', 2400, 400, .25, 1.4, 0, 3); tone('square', 600, 120, .2, .08); }); } },
  { n: 'Gentle push', go() { const d = rdir(); RI().forEach(i => launch(i, d * rv(9, 15))); snd(() => tone('sine', 880, null, 1.2, .2)); } },
  { n: 'Lone spinner', go() { const i = (Math.random() * 3) | 0; launch(i, rdir() * 70); snd(() => tone('sine', 300, 1200, .4, .3)); } },
  { n: 'Earthquake', go() { RI().forEach(i => launch(i, rdir() * rv(20, 70))); snd(() => { tone('sine', 70, 40, .8, .7); hiss('lowpass', 400, 80, .8, 1); }); } }];
function snd(f) { if (S.fsnd && live_()) f(); }
function fidgetFling() {
  let k; do { k = (Math.random() * FLINGS.length) | 0; } while (k === F.lastFling); F.lastFling = k;
  const fl = FLINGS[k]; fl.go(); hap();
  const moving = RI().filter(i => RG[i].mode === 'coast');
  F.game = { t0: performance.now(), need: k === 2 ? RI() : moving, caught: [] };
  fmsg(fl.n + ' · catch ' + (F.game.need.length === 1 ? 'it' : 'all ' + F.game.need.length) + ' before they stop');
  const l = $('lcd'); l.classList.remove('whoosh'); void l.offsetWidth; l.classList.add('whoosh');
}
function fmsg(m) { document.querySelectorAll('.fMsg').forEach(x => { x.textContent = m; x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); }); }
function caught(i) {
  const g = F.game; if (!g || !g.need.includes(i) || g.caught.includes(i)) return; g.caught.push(i); snd(() => tone('triangle', [523, 659, 784][g.caught.length - 1] || 880, null, .15, .25));
  if (g.caught.length === g.need.length) { const sec = (performance.now() - g.t0) / 1000; F.game = null;
    const best = store.get('fcatch', 0); const rec = !best || sec < best; if (rec) store.set('fcatch', sec);
    snd(() => [523, 659, 784, 1047].forEach((f, j) => tone('triangle', f, null, .2, .28, j * .08)));
    fmsg('Caught ' + (g.need.length === 1 ? 'it' : 'all ' + g.need.length) + ' in ' + sec.toFixed(1) + ' s' + (rec ? ' · new best!' : ' · best ' + best.toFixed(1) + ' s')); }
}
function crossLabels() { const fid = inFidget(); if (crossLabels.f === fid) return; crossLabels.f = fid;
  if (!fid && (L.st === 'play' || L.st === 'dub')) { L.st = 'stopped'; loopHalt(); } if (!fid && (L.st === 'armed' || L.st === 'rec')) { L.st = L.len ? 'stopped' : 'empty'; if (!L.len) L.ev = []; }
  $('dCt').classList.toggle('kit', fid); $('app').classList.toggle('infid', fid); $('dCt').setAttribute('aria-label', fid ? 'Next drum kit' : 'Shuffle');
  [['dUp', 'List'], ['dLt', 'Back'], ['dRt', 'Fwd'], ['dDn', 'Open']].forEach(([id, a]) => { const el = $(id), b = KITS[S.kit || 0].p[id][1]; el.lastChild.textContent = fid ? b : a; el.classList.toggle('pad', fid); }); }
/* preview: the screen keeps up with the wheel. Each click redraws the card in place; when clicks come faster than a redraw is
   worth it, a light card (name, icon, position) stands in, and the full card follows the moment the ring settles. */
let qvRaf = 0, qvLast = 0;
function quickView(i) { if (i !== S.focus || S.art || S.list) return; const now = performance.now(), fast = now - qvLast < 110; qvLast = now;
  cancelAnimationFrame(qvRaf); qvRaf = requestAnimationFrame(() => { try { const it = sel(i), t = tgt(it); if (!t) return;
    if (!fast) { $(paneCur).innerHTML = screenHTML(it); S.viewId = null; updateBar(); updateVerb(); favUI(); return; }
    const r = RG[i], N = r.list.length, ic = t.ic && String(t.ic).startsWith('i:') && P[t.ic.slice(2)] ? svgI(t.ic.slice(2)) : '<b style="font-size:42px">' + esc((t.n || '?').replace(/[^A-Za-z0-9]/g, '').slice(0, 2)) + '</b>';
    $(paneCur).innerHTML = `<div class="stub" style="--h:${t.hue || r.col || '#888'}"><div class="glyph">${ic}</div></div><div class="card"><div class="k">${esc(r.name)} ring · ${(mod(Math.round(r.pos), N) + 1).toLocaleString('en-US')} of ${N.toLocaleString('en-US')}</div><h2>${esc(t.n || '')}</h2></div>`;
    S.viewId = null; updateVerb(); } catch (e) {} }); }
function commitView(force) {
  crossLabels(); if (typeof homeLabel === 'function') homeLabel();
  const it = focusItem(), t = tgt(it), vid = inFidget() ? 'fidget' : (t ? (t.kind === 'work' ? 'w:' : '') + t.id : 'x') + (S.shuffle ? '#s' : '');
  updateBar(); updateVerb(); idleStrip(); favUI();
  if (!force && vid === S.viewId) return; S.viewId = vid;
  const next = paneCur === 'paneA' ? 'paneB' : 'paneA';
  $(next).innerHTML = screenHTML(it); if (inFidget()) { requestAnimationFrame(() => { loopUI(); packUI(); if (SIMPLE) beatUI(); if (L.st === 'play' || L.st === 'dub' || L.st === 'rec') loopHead(); }); } $(next).classList.add('on'); $(paneCur).classList.remove('on'); paneCur = next;
  if (S.list) renderList();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#spath [data-fr]'); if (!b) return; e.stopPropagation();
  const t = NODES[b.dataset.fr]; if (!t || t.id === S.frame) return; hap(); click(1, true); if (S.art) hideArticle(); enter(t); });
function updateBar() {
  const cn = chain(NODES[S.frame]), ch = cn.slice(1).map(n => n.n);
  if (SIMPLE) {   /* preview: every level in the path is a button that jumps straight to it */
    const sp = $('spath'); sp.innerHTML = ch.length ? cn.slice(1).map((n, i) => (i ? '<i>›</i>' : '') + `<button data-fr="${esc(n.id)}"${i === ch.length - 1 ? ' class="cur"' : ''}>${esc(n.n)}</button>`).join('') : 'Home';
    requestAnimationFrame(() => { sp.scrollLeft = sp.scrollWidth; });
  } else $('spath').textContent = ch.length ? ch.join(' › ') : 'Home';
  const depth = chain(NODES[S.frame]).length - 1 + S.focus + 1;
  if (SIMPLE) return eqDepth(depth);
  $('sdots').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= depth ? 'on' : ''}"></i>`).join('');
}
/* Depth meter (preview): six bars, like a stereo's level meter. Each level deeper lights one more bar; going deeper
   makes the new bar jump, backing out lets the bar drop. Every wheel click makes the lit bars bounce, like a VU meter. */
let eqLast = 0, eqT = 0;
function eqDepth(depth) {
  const d = $('sdots'), n = clamp(depth, 0, 6);
  if (!d.classList.contains('eq')) { d.classList.add('eq'); d.innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i style="--i:${i}"></i>`).join(''); d.setAttribute('aria-hidden', 'true'); }
  if (n === eqLast) return; const up = n > eqLast;
  [...d.children].forEach((b, k) => { const on = k < n, was = b.classList.contains('on'); b.classList.toggle('on', on);
    if (on && !was && up) { b.classList.remove('rise'); void b.offsetWidth; b.classList.add('rise'); }
    if (!on && was) { b.classList.remove('drop'); void b.offsetWidth; b.classList.add('drop'); } });
  eqLast = n; d.setAttribute('title', 'Depth ' + n + ' of 6');
}
function eqKick(strong) {
  if (!SIMPLE) return; const d = $('sdots'); if (!d || !eqLast) return;
  d.style.setProperty('--k', strong ? 1 : .55); d.classList.remove('kick'); void d.offsetWidth; d.classList.add('kick');
  clearTimeout(eqT); eqT = setTimeout(() => d.classList.remove('kick'), 180);
}
const METERS = [['Classic', 'EQ: green to red', ['#35d07f', '#7fdc4f', '#d4e33b', '#f6c12e', '#f5862e', '#ef4040']],
  ['Ice', 'Shades of blue', ['#b8e4ff', '#86ccff', '#58b2ff', '#3a93f5', '#3274e6', '#4a55db']],
  ['Sunset', 'Yellow to pink', ['#ffe07a', '#ffbd5c', '#ff9a66', '#ff7a8a', '#ec5ea6', '#c257c8']],
  ['Mono', 'Matches your shell', null]];
function applyMeter() {
  const a = $('app'), m = METERS.find(x => x[0] === S.meter) || METERS[0];
  let c = m[2];
  if (!c) { const sk = SKINS.find(x => x[0] === S.skin) || SKINS[0], base = sk[1] ? sk[1].split(',')[1] : '#e9edf1';
    c = [.6, .68, .76, .84, .92, 1].map(o => `color-mix(in srgb, ${base} ${Math.round(o * 100)}%, transparent)`); }
  c.forEach((v, i) => a.style.setProperty('--e' + (i + 1), v)); a.dataset.meter = m[0];
}
let liveRing = -1, liveT = 0;
function live(i) {
  clearTimeout(liveT); liveRing = i; const r = RG[i], N = r.list.length, it = selAt(i, r.lastDet), t = tgt(it);
  $('strip').classList.add('live'); $('stripD').style.background = r.col;
  $('stripN').textContent = t ? (it.portal ? '→ ' : '') + t.n : 'Nothing deeper here';
  const T = (NODES[r.key] || {}).total || N; $('stripC').textContent = N ? (mod(r.lastDet, N) + 1).toLocaleString('en-US') + ' of ' + T.toLocaleString('en-US') : '';
  if (S.list) renderList();
}
function idleStrip() {
  if (liveRing >= 0) return; const r = RG[S.focus], it = sel(S.focus), t = tgt(it), N = r.list.length;
  $('strip').classList.remove('live'); $('stripD').style.background = r.col;
  $('stripN').textContent = ONE && !inFidget() ? (t ? t.n : '') : t ? r.name + ' ring · ' + t.n : r.name + ' ring';
  const T2 = (NODES[r.key] || {}).total || N; $('stripC').textContent = N ? (mod(Math.round(r.pos), N) + 1).toLocaleString('en-US') + ' of ' + T2.toLocaleString('en-US') : '';
}
function liveOffSoon() { clearTimeout(liveT); liveT = setTimeout(() => { if (G.size) return liveOffSoon(); liveRing = -1; idleStrip(); }, 1000); }
function setList(on) { S.list = on; $('list').classList.toggle('on', on); $('dUp').classList.toggle('on', on); if (on) renderList(); }
function renderList() {
  const i = S.focus, r = RG[i], N = r.list.length, cur = N ? mod(Math.round(r.mode === 'snap' ? r.target : r.pos), N) : 0;
  const par = i === 0 ? NODES[S.frame] : sel(i - 1);
  $('listHd').textContent = (tgt(par) || {}).n + ' · ' + r.name + ' ring';
  const rowsH = $('list').clientHeight - 26, vis = Math.max(3, Math.floor(rowsH / 32)), start = clamp(cur - Math.floor(vis / 2), 0, Math.max(0, N - vis));
  $('listRows').innerHTML = r.list.slice(start, start + vis).map((it, k) => { const t = tgt(it), idx = start + k;
    const sub = t.kind === 'work' ? t.dt : t.kind === 'artist' ? t.life : t.kind === 'era' ? t.range : t.soon ? 'soon' : it.portal ? 'linked' : '';
    return `<div class="r ${idx === cur ? 'on' : ''}" data-i="${idx}"><span>${it.portal ? '→ ' : ''}${esc(t.n)}</span><small>${esc(sub)}</small></div>`; }).join('');
  $('listRows').querySelectorAll('.r').forEach(el => el.onclick = () => { const d = +el.dataset.i - cur; if (d) animateTo(i, Math.round(r.pos) + d, 12); else doSelect(); });
}

/* ================= article (Open) ================= */
function chipsFor(items) { return `<div class="chips">${items.map(it => { const t = tgt(it); return `<button data-go="${esc(t.id)}"><svg viewBox="-17 -17 34 34">${iconSVG(specOf(it), 15.5, '#9aa0a8')}</svg>${esc(t.n)}</button>`; }).join('')}</div>`; }
function showArticle(id) {
  const t = NODES[id]; S.art = id; let html = '';
  if (t.kind === 'wiki' || t.kind === 'pick') {
    if (!t.page) { if (t.nowiki || !LIVE) { S.art = null; return toast('No reading for this one yet. Select to follow its neighbours.'); } toast('Loading the reading…'); wLoad(t).then(() => { if (t.page) showArticle(id); }); S.art = null; return; }
    const pg = t.page, pic = IMG[t.id];
    html = `<div class="hero">${pic ? `<img class="bg" src="${esc(pic)}" alt=""><img class="full" src="${esc(pic)}" alt="" data-zoom="${t.id}">` : ''}</div>
      <div class="body"><div class="k">${esc((t.pt || {}).n || 'MindSpin')}${t.lab ? ' · ' + esc(t.lab) : ''}</div><h1>${esc(pg.title)}</h1>${t.desc ? `<p class="meta">${esc(t.desc)}</p>` : ''}
      <p class="meta">${Math.max(1, Math.round(pg.words / 230))} min read</p>${wikiBody(pg)}
      <h4>Connections</h4><div class="chips">${(t.kidsW || []).slice(0, 18).map(k => `<button class="chip" data-go="${k.id}">${esc(k.title)}</button>`).join('')}</div>
      <p class="credit">From Wikipedia's article <a href="${pg.url}" target="_blank" rel="noopener">${esc(pg.title)}</a>, CC BY-SA 4.0. Pictures from Wikimedia Commons.</p></div>`;
    $('article').innerHTML = `<button class="ib close" id="aClose" aria-label="Close">${svgI('down')}</button>` + html;
    $('article').scrollTop = 0; $('article').classList.add('on'); $('aClose').onclick = back;
    $('article').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pushHist(); hideArticle(); jumpTo(b.dataset.go, false); });
    return;
  }
  if (t.kind === 'breed') { html = dogSheet(t); if (!html) { S.art = null; return; } }
  if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan') {
    const w = t.work || t; if (w.live && !w.ok) { ensureObj(w).then(() => showArticle(id)); return; }
    const f = facets(w), by = w.by ? w.by : w.artist ? w.artist.n + ' (' + [w.artist.nat, w.artist.life].filter(Boolean).join(', ') + ')' : (w.move ? w.move.n : '');
    const nearF = f.find(x => x.fk === 'era'), artF = f.find(x => x.fk === 'artist'), placeF = f.find(x => x.fk === 'place');
    html = `<div class="hero"><img class="bg" src="${imgOf(w)}" alt=""><img class="full ${w.fr === 'gilt' ? 'gilt' : ''}" src="${imgOf(w)}" alt="${esc(w.n)}"></div>
      <div class="body"><div class="k">${esc(w.era.n)} · ${esc(w.move ? w.move.n : '')}</div><h1>${esc(w.n)}</h1><p class="meta">${esc(by)}<br>${esc(w.dt)} · ${esc(w.m)} · ${esc(w.pl)}, ${esc(w.co)}</p>
      <h4>${esc(w.hdr || (w.auto ? 'About the artist' : 'Story'))}</h4><p>${esc(w.s)}</p>${w.lk ? '<h4>Look closer</h4><p>' + esc(w.lk) + '</p>' : ''}<h4>Medium & making</h4><p>${esc(TECH[famOf(w.m)])}</p>
      ${artF ? '<h4>More by this artist</h4>' + chipsFor(artF.c) : ''}<h4>Same era, across the collection</h4>${chipsFor(nearF.c.slice(0, 6))}
      <h4>Made in ${esc(w.pl)}</h4>${chipsFor(placeF.c.filter(x => x.ref).slice(0, 6))}<p class="credit">TravelSpin tunnel to ${esc(w.pl)}: channel coming later.</p>
      ${LIVE ? '<div id="chapters"><h2 class="chh">Deep dive</h2><p class="meta" id="chLoad">Gathering the chapters…</p></div>' : ''}
      <p class="credit">Collection: ${esc(((window.ART_META || {})[w.id] || {}).museum || 'The Metropolitan Museum of Art')}${w.auto ? '' : ' (' + esc(w.era.dept) + ')'}. ${IMG[w.id] ? (() => { const m = (window.ART_META || {})[w.id] || {}; return 'Image: ' + esc(m.lic || 'CC0 (Met Open Access)') + (m.oid ? ', object ' + esc(m.oid) : '') + (m.url ? '. <a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + (m.src ? 'View on ' + esc(m.src) : 'View at The Met') + '</a>.' : '.'); })() : 'Image shown is an ArtSpin colour study, not the artwork. The Met’s open-access photograph will replace it.'} Text: ${w.auto ? 'museum record; artist note by ArtSpin, to be fact-checked' : 'ArtSpin editorial summary, to be fact-checked before publication'}.</p></div>`;
  }
  $('article').innerHTML = `<button class="ib close" id="aClose" aria-label="Close">${svgI('down')}</button>` + html;
  $('article').scrollTop = 0; $('article').classList.add('on'); $('aClose').onclick = back;
  $('article').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pushHist(); hideArticle(); jumpTo(b.dataset.go, false); });
  if (LIVE && $('chapters')) { const w = t.work || t, th = t.kind === 'breed' ? breedKids(t).filter(x => x.kind === 'wiki') : (facets(w).find(x => x.fk === 'threads') || {}).c || [];
    const slots = th.map((n, i) => { const d = document.createElement('section'); d.className = 'chap'; $('chapters').appendChild(d); return d; });
    let left = th.length; if (!left) $('chLoad').remove();
    th.forEach((n, i) => wLoad(n).then(() => { if (S.art !== id) return; slots[i].innerHTML = chapterHTML(n, i);
      slots[i].querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pushHist(); hideArticle(); jumpTo(b.dataset.go, false); });
      if (--left === 0 && $('chLoad')) { $('chLoad').remove(); if (!$('chapters').querySelector('.ch')) $('chapters').remove(); } })); }
}
function hideArticle() { S.art = null; $('article').classList.remove('on'); }
function openArticle(id) {
  const t = NODES[id];
  if (t.kind === 'wiki' || (t.kind === 'pick' && LIVE)) { pushHist(); showArticle(id); return; }
  if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan' || t.kind === 'breed') { pushHist(); showArticle(id); return; }
  // levels above a work: Open shows the list on the screen instead of a page
  setList(true); toast('Turn the ring or tap a row. Select to go in.');
}

/* ================= sheets ================= */
function openSheet(h) { $('sheet').innerHTML = '<div class="grab"></div>' + h; $('sheet').classList.add('on'); $('scrim').classList.add('on'); }
function closeSheet() { $('sheet').classList.remove('on'); $('scrim').classList.remove('on'); }
$('scrim').onclick = closeSheet;
$('screen').addEventListener('click', e => {   // the screen opens what it shows, just like Select
  if (!SIMPLE || inFidget() || S.zoom || S.art) return;
  { const bp = e.target.closest('[data-bpk], [data-bp]'); if (bp && typeof BAD !== 'undefined' && BAD.tap(bp.dataset.bpk || bp.dataset.bp)) return; }   /* Build a Dog: tap a part to go straight to it */
  if (e.target.closest('button, a, input, img.bgart, .frame img, [data-fx], [data-pk], [data-lp], #list, .lst')) return;
  /* a tap opens what you're reading (an article, a breed, a work, a game action) but never steps into a new wheel: the wheel and Select do that */
  settleNow(); const t = tgt(sel(S.focus)); if (!t) return;
  if (typeof KIDS !== 'undefined' && KIDS.on()) { hap(); return doSelect(); }   /* Kids Mode: tapping the picture is the same as pressing Select */
  if (t.kind === 'gact' && !/^(hist|top)$/.test(t.act)) return doSelect();
  if (t.kind === 'kpage') return doSelect();   /* Stories: tap the page to read or pause */
  if (/^(wiki|work|facet|chan|breed)$/.test(t.kind) || (t.kind === 'pick' && LIVE)) return $('dDn').onclick();
  if (!S.tapHint) { S.tapHint = 1; toast('Press Select (the centre) to go into ' + t.n + '.', 2200); }
});
/* Full screen: tap any artwork. Pinch or double-tap to zoom, drag to look around, tap or swipe down to close. */
function zoomOpen(t) {
  if (!t) return; const w = t.work || t, lo = w.kind === 'wiki' ? IMG[w.id] : imgOf(w), hi = w.kind === 'wiki' ? (w.big || lo) : bigOf(w);
  if (!lo || w.hidden) return;
  let z = $('zoom'); if (!z) { z = document.createElement('div'); z.id = 'zoom'; document.body.appendChild(z); }
  const by = w.by || (w.artist ? w.artist.n : '');
  z.innerHTML = `<img class="zi" src="${esc(lo)}" alt="${esc(w.n || w.title || '')}" draggable="false"><div class="zcap"><b>${esc(w.kind === 'wiki' ? (w.title || w.n) : w.n)}</b>${by ? ' · ' + esc(by) : ''}${w.dt ? ' · ' + esc(w.dt) : ''}<span>Pinch or double-tap to zoom · tap to close</span></div><button class="zx" aria-label="Close">${svgI('down')}</button>`;
  const im = z.querySelector('.zi'); if (hi !== lo) { const pre = new Image(); pre.onload = () => { if (im.isConnected) im.src = hi; }; pre.src = hi; }
  z.classList.add('on'); S.zoom = true;
  let s = 1, x = 0, y = 0, pts = new Map(), g = null, lastTap = 0, tapT = 0, dy = 0;
  const lim = () => { const W = innerWidth, H = innerHeight, mx = Math.max(0, (s - 1) * W / 2), my = Math.max(0, (s - 1) * H / 2); x = clamp(x, -mx, mx); y = clamp(y, -my, my); };
  const put = (anim) => { im.style.transition = anim ? 'transform .22s ease' : 'none'; im.style.transform = `translate(${x}px,${y + (s === 1 ? dy : 0)}px) scale(${s})`; z.style.background = `rgba(0,0,0,${s === 1 ? Math.max(.35, 1 - Math.abs(dy) / 400) : 1})`; };
  const close = () => { z.classList.remove('on'); S.zoom = false; setTimeout(() => { if (!z.classList.contains('on')) z.innerHTML = ''; }, 250); };
  const zoomAt = (cx, cy, ns) => { const px = cx - innerWidth / 2 - x, py = cy - innerHeight / 2 - y; x -= px * (ns / s - 1); y -= py * (ns / s - 1); s = ns; if (s <= 1.01) { s = 1; x = 0; y = 0; } lim(); };
  z.querySelector('.zx').onclick = e => { e.stopPropagation(); close(); };
  z.onpointerdown = e => { z.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const a = [...pts.values()]; g = a.length === 2 ? { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), s, cx: (a[0].x + a[1].x) / 2, cy: (a[0].y + a[1].y) / 2, moved: true } : { x0: e.clientX, y0: e.clientY, px: x, py: y, t: performance.now(), moved: false }; };
  z.onpointermove = e => { if (!pts.has(e.pointerId) || !g) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const a = [...pts.values()];
    if (a.length === 2 && g.d) { const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); zoomAt(g.cx, g.cy, clamp(g.s * d / g.d, 1, 6)); put(); return; }
    const mx = e.clientX - g.x0, my = e.clientY - g.y0; if (Math.abs(mx) + Math.abs(my) > 8) g.moved = true;
    if (s > 1) { x = g.px + mx; y = g.py + my; lim(); } else dy = my; put(); };
  z.onpointerup = z.onpointercancel = e => { pts.delete(e.pointerId); if (!g) return;
    if (pts.size) { const r = [...pts.values()][0]; g = { x0: r.x, y0: r.y, px: x, py: y, t: performance.now(), moved: true }; return; }
    const was = g; g = null;
    if (s === 1 && Math.abs(dy) > 110) { dy = 0; return close(); } dy = 0; put(true);
    if (was.moved || performance.now() - was.t > 300) return;
    const now = performance.now(); if (now - lastTap < 300) { clearTimeout(tapT); lastTap = 0; zoomAt(e.clientX, e.clientY, s > 1 ? 1 : 2.6); put(true); return; }
    lastTap = now; tapT = setTimeout(() => { if (s === 1) close(); }, 300); };
  z.onwheel = e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, clamp(s * Math.exp(-e.deltaY * .002), 1, 6)); put(); };
  put();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.zoom) { const z = $('zoom'); z.classList.remove('on'); S.zoom = false; } }, true);
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('#screen .frame img, #screen img.bgart, #article .hero img.full, #article img.chimg');
  if (!el || S.zoom) return;
  if (el.dataset.zoom) return zoomOpen(NODES[el.dataset.zoom]);
  if (el.closest('#article')) return zoomOpen(NODES[S.art]);
  const t = tgt(focusItem()); if (t && (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan' || t.kind === 'wiki' || t.kind === 'pick')) { e.stopPropagation(); zoomOpen(t); }
});
const VAR = { A: ['Radial zones', 'Touch the ring you want and turn it. Zones reach past the visible edges; a touch near a boundary waits for your movement before choosing.'],
  B: ['Focus + lock', 'Tap a ring to focus it, then turn from anywhere on the wheel.'],
  C: ['Short stroke', 'Touch a ring’s zone and slide a short way; every ring clicks once per 30 px.'] };
/* Shell colours: like coloured iPods and iMacs. Only the body and its buttons change; the wheel and the screen stay as they are. */
const SKINS = [['Graphite', null], ['Silver', '#e4e6e9,#c9ccd1,#a9adb3,#f2f3f5,#c7cad0,#33363b'], ['White', '#fbfbfc,#eef0f2,#dfe2e6,#ffffff,#e4e7ea,#4a4e54'],
  ['Pink', '#ffd3e1,#f7a8c4,#e985a8,#ffe3ec,#f2a7c1,#6e2440'], ['Blue', '#a9d4ff,#6fb1f2,#4a8fd8,#c9e4ff,#79b5ee,#12345a'], ['Red', '#e8545a,#c9343c,#9f2229,#f06b71,#bd333a,#fff4f4'],
  ['Mint', '#d7f5e8,#b4e8d1,#91d6b8,#e6faf1,#aee3cb,#1f5240'], ['Lavender', '#e7defc,#cdbdf5,#b29ee8,#f1ebff,#c9b8f2,#3d2f70'], ['Peach', '#ffe3cf,#ffc9a5,#f5aa7f,#fff0e5,#fcc49f,#6e3515'], ['Lemon', '#fff6c7,#f8e58c,#ecd060,#fffbe2,#f3df7e,#5e4a08']];
function applySkin() {
  const a = $('app'), sk = SKINS.find(x => x[0] === S.skin) || SKINS[0], st = document.querySelectorAll('#gX stop');
  if (!sk[1]) { a.removeAttribute('data-skin'); ['--s0', '--s1', '--s2', '--b0', '--b1', '--ink'].forEach(v => a.style.removeProperty(v)); if (st.length) { st[0].setAttribute('stop-color', '#464a50'); st[1].setAttribute('stop-color', '#2a2c30'); } return; }
  const [s0, s1, s2, b0, b1, ink] = sk[1].split(','); a.dataset.skin = sk[0];
  Object.entries({ '--s0': s0, '--s1': s1, '--s2': s2, '--b0': b0, '--b1': b1, '--ink': ink }).forEach(([k, v]) => a.style.setProperty(k, v));
  if (st.length) { st[0].setAttribute('stop-color', b0); st[1].setAttribute('stop-color', b1); }
}
function meterCol(name, i) {
  const m = METERS.find(x => x[0] === name); if (m && m[2]) return m[2][i - 1];
  const sk = SKINS.find(x => x[0] === S.skin) || SKINS[0], base = sk[1] ? sk[1].split(',')[1] : '#e9edf1';
  return `color-mix(in srgb, ${base} ${[60, 68, 76, 84, 92, 100][i - 1]}%, transparent)`;
}
/* Every choice already applies and is kept the moment you tap it; Save writes them all once more in one go and
   confirms, so the person knows they're kept (on this device, until accounts exist). */
const SAVED = ['skin', 'meter', 'nav', 'fsnd', 'kids', 'fric', 'variant', 'scr', 'kit', 'pack'];
function saveSettings() { SAVED.forEach(k => { if (S[k] !== undefined) store.set(k, S[k]); }); store.set('saved', Date.now()); }
/* the FidgetSpin mixer: Kids Mode gets two big sliders, grown-ups get every channel */
function mixSheet() {
  const kidsM = typeof KIDS !== 'undefined' && KIDS.on(), pk = r => (PACKS[rp(r)] || {}).n || '';
  const rows = kidsM ? [['beat', 'Beat', 'The drum groove'], ['sounds', 'Spin sounds', 'Everything the wheel plays']]
    : [['beat', 'Beat', 'The groove that Select starts'], ['sounds', 'All spin sounds', 'Every ring together'], ['r0', 'Outer ring', pk(0)], ['r1', 'Middle ring', pk(1)], ['r2', 'Inner ring', pk(2)], ['drums', 'Drum pads', 'The cross arms'], ['loop', 'Loop playback', 'Everything you recorded']];
  openSheet(`<h2>Volume mix</h2><p class="note">${kidsM ? 'Make the beat louder or the spinning sounds quieter.' : 'Set each sound on its own. 5 is normal, 10 is double, 0 is off. Your mix is kept on this phone.'}</p>
    <div class="mixr${kidsM ? ' mixk' : ''}">${rows.map(([k, n, sub]) => `<label class="mixrow"><span><b>${esc(n)}</b><small>${esc(sub)}</small></span><input type="range" min="0" max="10" step="1" value="${MIX[k]}" data-mix="${k}"><em>${MIX[k]}</em></label>`).join('')}</div>
    <div class="opts"><button data-mixreset="1">Back to normal</button></div>`);
  let lastT = 0;
  $('sheet').querySelectorAll('[data-mix]').forEach(el => el.oninput = () => { const k = el.dataset.mix; MIX[k] = +el.value; el.nextElementSibling.textContent = el.value; store.set('fmix', MIX); audioInit(); buses(); applyMix();
    const t = performance.now(); if (t - lastT < 160 || !live_() || !S.fsnd) return; lastT = t;   /* a short taste of the channel you're setting */
    try { if (k === 'beat' || k === 'drums') { DEST = k === 'beat' ? BEATMIX : DRUMMIX; KIT.kick(); } else if (k[0] === 'r') { DEST = RB[+k[1]]; PACKS[rp(+k[1])].play(+k[1], 3, 1); } else if (k === 'sounds') { DEST = RB[1]; PACKS[rp(1)].play(1, 3, 1); } } catch (e) {} finally { DEST = null; } });
  $('sheet').querySelector('[data-mixreset]').onclick = () => { MIX = Object.assign({}, MIXD); store.set('fmix', MIX); buses(); applyMix(); mixSheet(); hap(); };
}
function settingsSheet() {
  openSheet(`${typeof MSLIB !== 'undefined' ? '<h2>My Library</h2><div class="opts"><button data-mslib="1">Open My Library</button></div><p class="note">Your saved loops, game soundtracks and band takes, kept on this phone. Back them up from there.</p>' : ''}${typeof MSSTORE !== 'undefined' ? '<h2>Storage &amp; offline</h2><div class="opts"><button data-msst="1">Storage &amp; downloads</button></div><p class="note">Games, instruments and your music kept on this phone, ready to play with no connection.</p>' : ''}${SIMPLE ? `<h2>Learning wheels</h2><div class="opts"><button data-classic="0" class="${typeof ENT !== 'undefined' && !ENT.classic() ? 'on' : ''}">Hidden</button><button data-classic="1" class="${typeof ENT !== 'undefined' && ENT.classic() ? 'on' : ''}">Shown</button></div><p class="note">MindSpin is now games, spinners and instruments you play by moving the phone. The older content wheels (animals, art, science and more) are archived here and stay off the home wheel unless you show them.</p><h2>Shell colour</h2><div class="skins">${SKINS.map(([n, c]) => `<button data-skin="${n}" class="${(S.skin || 'Graphite') === n ? 'on' : ''}" style="--c:${c ? c.split(',')[1] : '#2b2d31'}" aria-label="${n}"><i></i><span>${n}</span></button>`).join('')}</div><h3>Depth meter</h3><div class="meters">${METERS.map(([n, d]) => `<button data-meter="${n}" class="${S.meter === n ? 'on' : ''}" aria-label="${n}: ${d}"><span class="mini" data-m="${n}">${[1, 2, 3, 4, 5, 6].map(i => `<i style="--i:${i};background:${meterCol(n, i)}"></i>`).join('')}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div><p class="note">The bars at the top of the screen show how deep you are: one bar per level, up to six. They bounce with every click.</p>` : ''}<h2>Instrument</h2>${ONE ? '' : `<h3>Ergonomic variant</h3>${Object.entries(VAR).map(([k, v]) => `<button class="row ${k === S.variant ? 'on' : ''}" data-v="${k}"><span class="ck"></span><span class="t"><b>${k} · ${v[0]}</b><span>${v[1]}</span></span></button>`).join('')}`}
    <h3>Clicks while browsing</h3><div class="opts">${['Off', 'Soft', 'On'].map((n, i) => `<button data-n="${i}" class="${S.nav === i ? 'on' : ''}">${n}</button>`).join('')}</div>
    <h3>FidgetSpin sounds</h3><div class="opts"><button data-fs="1" class="${S.fsnd ? 'on' : ''}">On</button><button data-fs="0" class="${S.fsnd ? '' : 'on'}">Off</button></div>
    <p class="note">FidgetSpin has its own sounds: a ratchet on the outer ring, notes on the middle, pops on the inner. Try every button on the cross. If you hear nothing on iPhone, check Silent mode.</p>
    <h3>Kids-safe filter</h3><div class="opts"><button data-k="1" class="${S.kids ? 'on' : ''}">On</button><button data-k="0" class="${S.kids ? '' : 'on'}">Off</button></div><p class="note">Hides objects the Met tags as nudes in The Whole Met.</p>
    <h3>Resistance</h3><div class="opts">${FRIC.map((f, i) => `<button data-f="${i}" class="${i === S.fric ? 'on' : ''}">${f.n}</button>`).join('')}</div>
    <h3>Controls</h3><p class="note">Home: straight back to the master wheel. Screen: normal → big with a ghost wheel → big with the wheel hidden (it still works by feel) → normal. Cross: ◀ Back one step, ▶ Forward (same as Select), ▲ List, ▼ Open, centre Shuffle. In FidgetSpin the cross arms become a drum pad: kick, snare, hi-hat, crash. Turn the rings to move; Select goes in.</p>
    <h3>About ${VERSION}</h3><p class="note">MindSpin master wheel: ${PORTALS.length} portals. ArtSpin holds ${WORKS.length} works from The Met’s collection; until open-access images are loaded, each shows a labelled colour study. FidgetSpin is fully working; the other portals open later. Texts are AI-drafted summaries to fact-check. Not affiliated with or endorsed by The Met.</p>${SIMPLE ? '<div class="savebar"><button id="setSave">Save</button></div>' : ''}`);
  $('sheet').querySelectorAll('[data-skin]').forEach(b => b.onclick = () => { S.skin = b.dataset.skin; store.set('skin', S.skin); applySkin(); applyMeter(); hap(); settingsSheet(); });
  $('sheet').querySelectorAll('[data-meter]').forEach(b => b.onclick = () => { S.meter = b.dataset.meter; store.set('meter', S.meter); applyMeter(); eqKick(true); hap(); settingsSheet(); });
  if ($('setSave')) $('setSave').onclick = () => { saveSettings(); closeSheet(); hap(); click(2, true); toast('Saved ✓  MindSpin will open this way next time on this device.', 3000); };
  $('sheet').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { setVariant(b.dataset.v); settingsSheet(); });
  $('sheet').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { S.nav = +b.dataset.n; store.set('nav', S.nav); audioInit(); click(1, true); if (SIMPLE) { setTimeout(() => click(2), 120); soundCheck(); } settingsSheet(); });
  $('sheet').querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { S.fsnd = b.dataset.fs === '1'; store.set('fsnd', S.fsnd); settingsSheet(); });
  $('sheet').querySelectorAll('[data-mslib]').forEach(b => b.onclick = () => { closeSheet(); MSLIB.open(); });
  $('sheet').querySelectorAll('[data-msst]').forEach(b => b.onclick = () => { closeSheet(); MSSTORE.open(); });
  $('sheet').querySelectorAll('[data-classic]').forEach(b => b.onclick = () => { ENT.setClassic(b.dataset.classic === '1'); settingsSheet(); });
  $('sheet').querySelectorAll('[data-kmode]').forEach(b => b.onclick = () => { closeSheet(); KIDS.set(true); });
  $('sheet').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { S.kids = b.dataset.k === '1'; store.set('kids', S.kids); Object.values(NODES).forEach(n => { if (n.live && n.ok) { kidsCheck(n); refreshLive(n.id); } }); settingsSheet(); });
  $('sheet').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.fric = +b.dataset.f; store.set('fric', S.fric); settingsSheet(); });
}
function setVariant(v) { S.variant = v; store.set('variant', v); setFocus(S.focus); toast(v + ' · ' + VAR[v][0] + ': ' + VAR[v][1], 4000); }
let toT = 0; function toast(m, ms) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => t.classList.remove('on'), ms || 2800); }
function flashBtn(id) { $(id).classList.add('on'); setTimeout(() => $(id).classList.remove('on'), 500); }

/* ================= boot sequence ================= */
function boot() {
  const b = $('boot'), fl = $('bootFlash'); let done = false;
  const finish = () => { if (done) return; done = true; b.classList.add('off'); setTimeout(() => b.remove(), 600); };
  b.onclick = finish;
  RG.forEach((r, i) => { const tp = r.pos; r.pos = tp - (14 + i * 5); r.lastDet = Math.round(r.pos); animateTo(i, tp, 5 + i); });   /* a quick spin-in: the wheel is yours within a second */
  /* the home wheel's sections by their Spin names (Dec 2026; it used to flick through the old content portals), ending on FidgetSpin, where the wheel lands */
  const SEC = [['SoundSpin', '#2fa3a0'], ['ArcadeSpin', '#7c8cff'], ['CarnivalSpin', '#ff7ac8'], ['SportsSpin', '#ff8a3d'], ['RideSpin', '#ff4d4d'], ['OutdoorSpin', '#4fb3a9'], ['FidgetSpin', (PORTALS[0] || {}).hue || '#5b8def']];
  const picks = SEC.map(([n, hue]) => ({ n, hue })); let i = 0;
  setTimeout(function flick() { if (done) return; if (i >= picks.length) return setTimeout(finish, 380);
    const p = picks[i++]; b.style.setProperty('--h', p.hue); fl.textContent = p.n; fl.style.opacity = 1; setTimeout(flick, 110 + i * 12); }, 150);
}

/* ================= wiring ================= */
function layout() {
  // First-preview arrangement with small moves: wheel just left of centre, cross bottom right tucked up into the
  // wheel's lower corner, Home + Screen stacked bottom left. Everything below the screen is packed to the bottom.
  /* the visible height: Safari's bars and the home indicator can sit over the bottom of the page, so measure the safe area and keep the wheel above it */
  let pr = $('sabProbe'); if (!pr) { pr = document.createElement('div'); pr.id = 'sabProbe'; pr.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:0;padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none'; document.body.appendChild(pr); }
  const vv = window.visualViewport, safeB = pr.offsetHeight || 0;
  const W = Math.min(window.innerWidth, 460), H = Math.round(Math.min(window.innerHeight, vv ? vv.height + vv.offsetTop : window.innerHeight)) - safeB, de = document.documentElement.style;
  const KM = typeof window.KIDS_ON === 'function' && KIDS_ON(), scr = KM ? 0 : S.scr;   /* Kids Mode: the wheel is always there to touch, a little smaller so the picture is bigger */
  const D = Math.round(KM ? clamp(Math.min(W * .64, H * .3), 224, 262) : clamp(Math.min(W * .76, H * .43), 250, 310)), R = D * .495, C = 132, A = C / 3, BW = 108, BH = 92;
  const WL = Math.round((W - D) / 2 - 14), cx = WL + D / 2, edge = dx => Math.sqrt(Math.max(0, R * R - dx * dx)) + 6;
  const x0 = W - 16 - C, cTop = Math.max(D / 2 + edge(Math.max(0, x0 + A - cx)), D / 2 + edge(Math.max(0, x0 - cx)) - A);
  const bTop = D / 2 + edge(Math.max(0, cx - 14 - BW));
  const span = Math.max(cTop + C, bTop + BH, D);              // wheel top → lowest control
  let WT = Math.round(H - 18 - span), SH = WT - 16;
  /* Kids Mode: no side controls (Back, Home and screen size are big round buttons beside the wheel), so the wheel sits at the
     bottom and the screen gets everything above it. 'Biggest' (or a story being read) lets the picture take over, with the
     wheel's top peeking out to turn it; tapping the picture is Select. */
  if (KM) { WT = Math.round(H - 14 - D); SH = WT - 10; }
  const IM = KM && (window.__immerse || store.get('kbig', false)); $('app').classList.toggle('immerse', !!IM);
  if (IM) { SH = Math.round(H - 118); WT = SH + 26; }
  const app = $('app'); app.classList.toggle('big', scr > 0); app.classList.toggle('ghost', scr === 1); app.classList.toggle('hidew', scr === 2);
  de.setProperty('--SH', (scr ? H - 12 : SH) + 'px'); de.setProperty('--D', D + 'px'); de.setProperty('--WL', WL + 'px'); de.setProperty('--WT', WT + 'px');
  de.setProperty('--CT', Math.round(WT + cTop) + 'px'); de.setProperty('--BT', Math.round(WT + bTop) + 'px'); measure();
  setTimeout(measure, 360);
}
const SCR = [['big', 'Screen'], ['small', 'Ghost'], ['small', 'Hidden']];
function setScr(m, quiet) {
  S.scr = m; store.set('scr', m); layout(); $('bSize').innerHTML = svgI(SCR[m][0]) + SCR[m][1]; $('bSize').classList.toggle('on', m > 0);
  if (!quiet) { click(1, true); toast(['Normal screen', 'Big screen · ghost wheel', 'Big screen · wheel hidden, still works'][m], 1600); }
  setTimeout(() => { S.viewId = null; commitView(true); }, 380);
}
window.addEventListener('resize', layout); if (window.visualViewport) visualViewport.addEventListener('resize', layout); window.addEventListener('orientationchange', () => setTimeout(layout, 200));
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
$('bHome').onclick = () => { if (homeHeld) { homeHeld = false; return; } if (SIMPLE && inFidget() && S.hist.length) return back();   /* preview: in FidgetSpin this pill steps back to the wheel you came from */
  if (S.frame === 'home' && !S.hist.length && !S.art) return toast('You’re home.'); goHome(); };
let homeHeld = false, homeT = 0;   /* a long press on it still goes all the way home */
$('bHome').addEventListener('pointerdown', () => { clearTimeout(homeT); if (SIMPLE && inFidget()) homeT = setTimeout(() => { homeHeld = true; goHome(); }, 650); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => $('bHome').addEventListener(ev, () => clearTimeout(homeT)));
const HOME_HTML = $('bHome').innerHTML;
function homeLabel() { if (!SIMPLE) return; const fb = inFidget() && S.hist.length, h = fb ? S.hist[S.hist.length - 1] : null, nm = h && NODES[h.frame] ? NODES[h.frame].n : 'Back';
  const html = fb ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' + esc(nm) : HOME_HTML;
  if ($('bHome').innerHTML !== html) { $('bHome').innerHTML = html; $('bHome').setAttribute('aria-label', fb ? 'Back to ' + nm + ' (hold for Home)' : 'Home'); } }
$('bSize').onclick = () => setScr((S.scr + 1) % 3);
$('dCt').onclick = () => { if (S.art) return; if (inFidget()) { fidgetSet('kit'); flashBtn('dCt'); return; } shuffle(); };   // in FidgetSpin the centre switches drum kits
const PADS = { dUp: 'crash', dLt: 'snare', dRt: 'hat', dDn: 'kick' };
Object.keys(PADS).forEach(id => $(id).addEventListener('pointerdown', e => { if (inFidget()) { e.preventDefault(); drum(id); } }));
$('dUp').onclick = () => { if (!inFidget()) setList(!S.list); }; $('dLt').onclick = () => { if (!inFidget()) back(); }; $('dRt').onclick = () => { if (inFidget()) return; if (!S.art) doSelect(); };
$('dDn').onclick = () => { settleNow(); if (inFidget()) return; const it = sel(S.focus), t = tgt(it); if (!t) return; if (SIMPLE && (typeof KIDS !== 'undefined' && KIDS.on())) { if (t.kind === 'kfact') KIDS.say(t.f); else toast('Press Select to go in.', 1600); return; } if (t.kind === 'work' || t.kind === 'facet' || t.kind === 'chan') { setList(false); pushHist(); showArticle(t.id); } else openArticle(t.id); };
$('setBtn').onclick = e => { e.stopPropagation(); if (SIMPLE && (typeof KIDS !== 'undefined' && KIDS.on())) return KIDS.lockSheet(); settingsSheet(); };
window.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') back(); if (e.key === 'ArrowRight' && !S.art) doSelect();
  if (e.key === 'ArrowUp') setList(!S.list); if (e.key === 'ArrowDown') $('dDn').onclick();
  if (e.key === '1' || e.key === '2' || e.key === '3') setFocus(+e.key - 1);
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSelect(); } if (e.key === 'Backspace' || e.key === 'Escape') back(); if (e.key === 's') shuffle(); if (e.key === 'b') setScr((S.scr + 1) % 3); if (e.key === 'h') goHome();
});
buildWheel(); setScr(S.scr, true);
// opening position: home, outer ring on FidgetSpin (12 o'clock); ArtSpin itself remembers 19th-Century Europe › Post-Impressionism
S.mem.home = 0;
if (SIMPLE) { $('app').classList.add('simple'); applySkin(); applyMeter(); } S.mem.art = ART.ERAS.findIndex(e => e.id === 'c19'); S.mem.c19 = NODES.c19.c.findIndex(m => m.id === 'postimp'); S.mem.postimp = NODES.postimp.c.findIndex(a => a.id === 'vangogh');
fillRings(0); setFocus(0); commitView(true); boot();
window.__as = { kick: () => kick(), setFocus, commitView, fillRings, layout, quickView: i => quickView(i),  voices: () => VOICES, vq: () => VQ.length, outNode: () => OUT, ac: () => AC, beatPick, STYLES, S, RG, sel, NODES, WORKS, F, kidsOfNode, doSelect, back, goHome, shuffle, jumpTo, setVariant, setScr, step, fidgetSet, B, beatNext, beatStop, launch, ensureObj, OBJ, wLoad, wPage, zoomOpen, fallbackKids, kidsRaw, hasKids, PACKS, RES, L, loopBtn, VERSION };
}
