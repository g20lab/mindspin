/* ===== Kids Mode (preview). One switch turns the whole wheel into a small, safe world for little ones (ages 3–5):
   Games (always on Easy) and Music, the same entertainment-only rule as the grown-up wheel. Build It, Animals, Stories and
   Watch are archived, never deleted: they come back on the Kids wheel when a grown-up shows the learning wheels. Turning it on is instant;
   turning it off needs a grown-up: hold the button for three seconds, then answer a sum. ===== */
const KIDS = (() => {
const rewheel = () => { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); commitView(true); } catch (e) {} };
/* 14 Dec 2026, founder: MindSpin is one all-ages app (no adult content, no chat, no ads, no buy-ins), so there is no Kids Mode.
   It is switched off for good here and its button is gone; a phone that had it on goes back to the normal wheel. The code
   stays (dormant) in case any part of it is wanted again. */
if (store.get('kmode', false)) store.set('kmode', false);
const on = () => false;
window.KIDS_ON = on;
const ADULT = ROOT.c;
/* Animals: our own short pages, three facts each, every one taken from DogSpin's checked breed writing */
const AN = [
  ['dg-labrador-retriever', 'Labrador', ['Labradors love water. Long ago they helped fishermen bring back fish that slipped off the lines.', 'Their thick tail is called an “otter tail”. It helps them steer when they swim.', 'Labs are great helpers. Many of them are guide dogs for people who cannot see.']],
  ['dg-golden-retriever', 'Golden Retriever', ['Golden Retrievers are named after their golden coat.', 'The very first one came from a yellow puppy in a litter of black puppies, in Scotland.', 'Goldens are gentle and kind, and they love being with people.']],
  ['dg-german-shepherd-dog', 'German Shepherd', ['German Shepherds were made to look after sheep.', 'Today they help police officers and rescue teams.', 'They are very clever and love to learn new things.']],
  ['dg-french-bulldog', 'French Bulldog', ['French Bulldogs have big ears that stand up like a bat’s.', 'They do not bark much.', 'They began in England, then moved to France with their families.']],
  ['dg-dachshund', 'Dachshund', ['Dachshund means “badger dog” in German.', 'Its long body and short legs were made for going down holes in the ground.', 'Its big front paws are shaped like paddles, for digging.']],
  ['dg-poodle', 'Poodle', ['Poodles started out as water dogs. They fetched ducks from ponds and lakes.', 'They come in different sizes, from big to very small.', 'Poodles are very clever and learn quickly.']],
  ['dg-beagle', 'Beagle', ['Beagles have one of the best noses of any dog.', 'Long ago, a queen had little Beagles small enough to fit in a pocket.', 'Beagles are merry, friendly dogs.']],
  ['dg-border-collie', 'Border Collie', ['Border Collies are sheepdogs. They help farmers move sheep.', 'They are very clever and need a job to do.', 'They have lots of energy and love to run.']],
  ['dg-siberian-husky', 'Siberian Husky', ['Huskies pull sleds through the snow.', 'Their thick fur keeps them warm when it is very, very cold.', 'Huskies often howl instead of barking.']],
  ['dg-pembroke-welsh-corgi', 'Corgi', ['Corgis helped farmers move cows.', 'Their short legs let them duck under a cow’s kick.', 'A queen of England had lots of Corgis.']]];
/* where each dog's head is in its photo (x, y as fractions of the picture), the photo's width/height, and how far to zoom:
   the wheel's round icons show the face instead of cutting it off. Checked by eye against each photo. */
window.FOCAL = Object.assign(window.FOCAL || {}, {
  'dg-beagle': [.6, .4, 1.505, 2], 'dg-border-collie': [.56, .38, 1.333, 1.6], 'dg-dachshund': [.3, .33, 1.488, 1.8], 'dg-french-bulldog': [.5, .45, 1.5, 1.6],
  'dg-german-shepherd-dog': [.15, .3, 1.25, 1.8], 'dg-golden-retriever': [.86, .2, 1.266, 1.8], 'dg-labrador-retriever': [.24, .2, 1.498, 1.8],
  'dg-pembroke-welsh-corgi': [.32, .43, 1.335, 1.7], 'dg-poodle': [.52, .3, .75, 1.4], 'dg-siberian-husky': [.55, .2, 1, 1.5],
  'dg-greyhound': [.24, .15, 1.333, 1.9], 'dg-shiba-inu': [.5, .42, .849, 1.15] });
const reg = (o, par) => { o.parent = par; NODES[o.id] = o; (o.c || []).forEach(k => { if (!k.ref && !k.portal && k.parent == null) reg(k, o.id); }); return o; };
const img = (id, src) => { if (!Object.getOwnPropertyDescriptor(IMG, id)) Object.defineProperty(IMG, id, { get: () => IMG[src], configurable: true }); };
const dogs = AN.map(([b, n, fs]) => { const o = { id: 'ka-' + b.slice(3), kind: 'kdog', kb: b, n, bimg: 1, hue: '#ff7a59',
  c: fs.map((f, i) => ({ id: 'kf-' + b.slice(3) + '-' + i, kind: 'kfact', kb: b, dn: n, i, n: n + ' · fact ' + (i + 1), f, bimg: 1, hue: '#ff7a59' })) };
  img(o.id, b); o.c.forEach(x => img(x.id, b)); return o; });
const SH = (id, n, ic, hue, line, c) => ({ id, kind: 'shelf', kid: 1, n, ic: 'i:' + ic, hue, line, c });
const games = (typeof GAMES !== 'undefined' ? GAMES.list : []).map(g => ({ id: 'kg-' + g.id, kind: 'game', game: g.id, n: g.n, ic: 'i:' + g.ic, hue: g.hue, line: g.line }));
const KROOT = [
  SH('k-build', 'Build It', 'gbad', '#ff9f43', 'Make your own dog, one piece at a time.', NODES.bad ? [NODES.bad] : []),
  SH('k-games', 'Games', 'rocket', '#4ea1ff', 'Games you play by tilting or touching. Always on Easy.', games),
  SH('k-animals', 'Animals', 'paw', '#ff7a59', 'Meet the dogs. Press Select and the phone reads you a fact.', dogs),
  SH('k-music', 'Music', 'music', '#b77bff', 'Spin the wheel to make music.', NODES.fidget ? [NODES.fidget] : [])];
if (typeof WATCH !== 'undefined') KROOT.splice(3, 0, WATCH.SHELF);
if (typeof STORIES !== 'undefined') KROOT.splice(1, 0, STORIES.SHELF);   /* Stories sits next to Build It */   /* Watch sits between Animals and Music */
KROOT.forEach(s => { if (s === (typeof WATCH !== 'undefined' && WATCH.SHELF) || s === (typeof STORIES !== 'undefined' && STORIES.SHELF)) return; s.parent = 'home'; NODES[s.id] = s; s.c.forEach(k => { if (k === NODES.fidget) return; k.parent = s.id; NODES[k.id] = k; (k.c || []).forEach(x => { x.parent = k.id; NODES[x.id] = x; }); }); });
if (NODES.bad) NODES.bad.parent = 'k-build';
/* the entertainment-only rule: Games and Music are the Kids wheel; the rest stays registered (so nothing breaks) but is archived */
const ARCH = new Set(['k-build', 'k-animals', 'k-stories', 'k-watch']), showArch = () => !!store.get('classic', false);
const kroot = () => showArch() ? KROOT : KROOT.filter(s => !ARCH.has(s.id));
/* ---------- the switch ---------- */
function apply(first) {
  const k = on(); ROOT.c = k ? kroot() : ADULT; $('app').classList.toggle('kids', k);
  const b = $('bKids'); if (b) { b.classList.toggle('on', k); b.innerHTML = svgI('star') + (k ? 'Kids ✓' : 'Kids'); b.setAttribute('aria-label', k ? 'Kids Mode is on' : 'Turn on Kids Mode'); }
  const IR = k ? [19, 18, 17] : [15.5, 14.5, 13.5]; RG.forEach((r, i) => { r.ir = IR[i]; (r.els || []).forEach(e => e._k = null); });   /* bigger icons for small fingers */
  if (!first) try { layout(); } catch (e) {}
  if (first) return; S.hist = []; S.mem.home = 0; S.art = null; try { closeSheet(); setList(false); hideArticle(); } catch (e) {}
  door(null, false, () => { S.frame = 'home'; S.mem.home = 0; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); try { refreshImages(); } catch (e) {} });
}
function set(v) { store.set('kmode', v); apply(); toast(v ? 'Kids Mode is on' : 'Kids Mode is off', 1800); if (v) setTimeout(() => lockGuide(true), 700); }
/* ---------- locking the phone to MindSpin ----------
   A web page can't lock the phone itself, and on a family iPhone not even an App Store app can. What we can do is make the
   phone's own lock easy: a one-time setup with pictures, then a reminder of the one move that locks it (triple-click). */
const OS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'other';
const LPIC = {
  gear: '<svg viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="13" fill="#8e8e93"/><circle cx="32" cy="32" r="13" fill="none" stroke="#fff" stroke-width="5"/><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M32 12v6M32 46v6M12 32h6M46 32h6M18 18l4 4M42 42l4 4M46 18l-4 4M22 42l-4 4"/></g></svg>',
  toggle: '<svg viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="13" fill="#0a84ff"/><rect x="14" y="23" width="36" height="20" rx="10" fill="#34c759"/><circle cx="40" cy="33" r="8" fill="#fff"/><text x="32" y="17" font-size="8" font-weight="800" text-anchor="middle" fill="#fff" font-family="system-ui">ON</text></svg>',
  press: '<svg viewBox="0 0 64 64"><rect x="16" y="4" width="32" height="56" rx="7" fill="#1c1c1e" stroke="#ddd" stroke-width="2.5"/><rect x="20" y="10" width="24" height="44" rx="3" fill="#ff9f43"/><rect x="48" y="18" width="5" height="12" rx="2" fill="#ffd45c"/><text x="58" y="44" font-size="13" font-weight="900" text-anchor="middle" fill="#ffd45c" font-family="system-ui">×3</text></svg>',
  pin: '<svg viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="13" fill="#3ddc84"/><path d="M26 14h12l-2 14 8 8H20l8-8z" fill="#fff"/><path d="M32 36v16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>' };
const step = (p, h, t) => `<div class="kstep"><div class="kpic">${LPIC[p]}</div><div><b>${h}</b><span>${t}</span></div></div>`;
function lockGuide(auto) {
  const done = store.get('klock_set', false);
  if (auto && store.get('klock_skip', false)) return;
  let body;
  if (OS === 'ios' && done) body = `<h2>Lock MindSpin on</h2>${step('press', 'Triple-click the side button', 'Do it now, with MindSpin open. Tap Start, and your child can’t leave MindSpin.')}<p class="note">To unlock: triple-click again and enter your Guided Access passcode. (On iPhones with a Home button, triple-click the Home button.)</p>`;
  else if (OS === 'ios') body = `<h2>Lock MindSpin on this iPhone</h2><p class="note">Handing the phone to a child? Your iPhone can keep them inside MindSpin. It takes about 30 seconds to set up, once.</p>
    ${step('gear', 'Open Settings › Accessibility', 'Scroll down to Guided Access, near the bottom.')}${step('toggle', 'Turn on Guided Access', 'Then tap Passcode Settings and set a passcode your child doesn’t know.')}${step('press', 'Come back and triple-click', 'Triple-click the side button (or the Home button) with MindSpin open, then tap Start.')}`;
  else if (OS === 'android') body = `<h2>Lock MindSpin on this phone</h2><p class="note">Android can pin MindSpin to the screen so your child can’t leave it. Set it up once:</p>
    ${step('gear', 'Open Settings and search for “pin”', 'Turn on App pinning (some phones call it Screen pinning).')}${step('pin', 'Pin MindSpin', 'Open recent apps, tap your browser’s icon at the top of MindSpin, then tap Pin.')}<p class="note">To unpin, hold Back and Overview (or swipe up and hold), then unlock the phone.</p>`;
  else body = `<h2>Lock MindSpin on</h2><p class="note">On iPhone, use Guided Access (Settings › Accessibility). On Android, use App pinning. Open MindSpin on the phone and tap Lock for step-by-step pictures.</p>`;
  const btns = OS === 'ios' && !done ? `<div class="kbtns"><button data-kl="set">I’ve set it up</button><button data-kl="later" class="sec">Not now</button></div>` : `<div class="kbtns"><button data-kl="ok">OK</button></div>`;
  openSheet(`<div class="kguide">${body}${btns}</div>`);
  $('sheet').querySelectorAll('[data-kl]').forEach(b => b.onclick = () => { const k = b.dataset.kl; if (k === 'set') { store.set('klock_set', true); lockGuide(); return; } if (k === 'later') store.set('klock_skip', true); closeSheet(); });
}
function press() { audioInit(); if (!on()) return set(true); lockSheet(); }
/* grown-up check: hold for three seconds, then a sum */
function lockSheet() {
  openSheet(`<h2>Kids Mode is on</h2><p class="note">Grown-ups: press and hold this button for 3 seconds to turn Kids Mode off or change its settings.</p>
    <button id="kHold" class="khold"><i></i><span>Hold for grown-ups</span></button><div id="kSum"></div><button id="kLock" class="klockb">🔒 Lock MindSpin on this phone</button>
    <p class="note">Kids Mode shows our games and music. Games stay on Easy. Nothing opens the web.</p><p class="note"><b>Tip for the tilt games:</b> if an “Undo” box pops up when your child shakes the phone, turn off Settings › Accessibility › Touch › Shake to Undo.</p>`);
  $('kLock').onclick = () => lockGuide();
  const h = $('kHold'); let t0 = 0, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); t0 = 0; h.style.setProperty('--p', 0); };
  const tick = () => { const p = Math.min(1, (performance.now() - t0) / 3000); h.style.setProperty('--p', p); if (p >= 1) { stop(); hap(); return sum(); } raf = requestAnimationFrame(tick); };
  h.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(tick); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => h.addEventListener(ev, stop));
  h.addEventListener('contextmenu', e => e.preventDefault());
}
function sum() {
  const a = 6 + ((Math.random() * 9) | 0), b = 5 + ((Math.random() * 9) | 0);
  $('kSum').innerHTML = `<p class="ksq">What is ${a} + ${b}?</p><div class="kin"><input id="kAns" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off"><button id="kOk">OK</button></div>`;
  const i = $('kAns'), go = () => { const ok = +i.value === a + b; i.blur(); i.value = ''; i.remove(); if (ok) grownUp(); else { toast('Not quite. Ask a grown-up.', 1800); sum(); } };
  $('kOk').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => i.focus(), 50);
}
function grownUp() {
  openSheet(`<h2>Grown-ups</h2><button id="kOff" class="khold" style="background:#c0392b"><span>Turn off Kids Mode</span></button>
    <button id="kLock2" class="klockb">🔒 Lock MindSpin on this phone</button>
    <h2>Archived shelves</h2><div class="opts"><button data-karch="0" class="${showArch() ? '' : 'on'}">Hidden</button><button data-karch="1" class="${showArch() ? 'on' : ''}">Shown</button></div>
    <p class="note">Build a Dog, Animals, Stories and Watch are archived. Showing them here also shows the grown-up learning wheels (Settings › Learning wheels).</p>${W() && showArch() ? W().settingsHTML() : ''}<div class="kbtns"><button id="kDone" class="sec">Done, stay in Kids Mode</button></div>`);
  $('kOff').onclick = () => { closeSheet(); set(false); }; $('kLock2').onclick = () => lockGuide(); $('kDone').onclick = () => { closeSheet(); rewheel(); };
  $('sheet').querySelectorAll('[data-karch]').forEach(b => b.onclick = () => { store.set('classic', b.dataset.karch === '1'); ROOT.c = ADULT; try { ENT.apply(); } catch (e) {} ROOT.c = kroot(); grownUp(); });
  if (W() && showArch()) W().bindSettings($('sheet'));
}
/* ---------- reading facts aloud ---------- */
function say(text) { try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.1; s.speak(u); } catch (e) {} }
const W = () => typeof WATCH !== 'undefined' ? WATCH : null, ST = () => typeof STORIES !== 'undefined' ? STORIES : null;
const has = t => t && ((t.kind === 'game' && /^kg-/.test(t.id)) || t.kind === 'kdog' || t.kind === 'kfact' || (t.kind === 'shelf' && t.kid) || !!(W() && W().has(t)) || !!(ST() && ST().has(t)));
function act(t) { if (W() && W().has(t)) return W().act(t); if (ST() && ST().has(t)) return ST().act(t); if (t.kind === 'kfact') { hap(); say(t.f); return true; } return false; }
const pic = b => String(IMG[b] || '');   /* the whole photo, never cropped */
function card(t) {
  if (W() && W().has(t)) return W().card(t);
  if (ST() && ST().has(t)) return ST().card(t);
  if (t.kind === 'game' && /^kg-/.test(t.id)) return `<div class="kcard kshelf" style="--h:${t.hue}"><div class="kph">${svgI(t.ic.slice(2))}</div><h2>${esc(t.n)}</h2><p class="kfact">${esc(t.line)}</p>${hintL('Press Select, then Select again on Play.')}</div>`;
  if (t.kind === 'shelf') { const cc = t.c, n = cc.filter(x => x.kind !== 'kwatch').length, w = t.id === 'k-games' ? 'game' : t.id === 'k-animals' ? 'dog' : t.id === 'k-build' ? 'puzzle' : t.id === 'k-watch' ? 'video' : t.id === 'k-stories' ? 'book' : 'toy';
    return `<div class="kcard kshelf" style="--h:${t.hue}"><div class="kph">${svgI(t.ic.slice(2))}</div><h2>${esc(t.n)}</h2><p class="kfact">${esc(t.line)}</p>${hintL(n ? n + ' ' + w + (n === 1 ? '' : 's') + ' inside. Turn the middle ring, then press Select.' : t.id === 'k-watch' ? 'Turn the middle ring to see what’s next.' : '')}</div>`; }
  const d = t.kind === 'kdog' ? t : NODES['ka-' + t.kb.slice(3)], p = pic(t.kb);
  const body = t.kind === 'kdog' ? `<ol class="kfacts">${t.c.map(x => `<li>${esc(x.f)}</li>`).join('')}</ol>` : `<p class="kfact">${esc(t.f)}</p>`;
  return `<div class="kcard">${p ? `<img src="${esc(p)}" alt="${esc(d.n)}">` : `<div class="kph">${svgI('paw')}</div>`}<h2>${esc(d.n)}${t.kind === 'kfact' ? ' <em>' + (t.i + 1) + ' of 3</em>' : ''}</h2>${body}
    ${hintL(t.kind === 'kdog' ? 'Press Select, then turn the inner ring for each fact.' : 'Press Select to hear it.')}</div>`; }
const verb = t => W() && W().has(t) ? W().verb(t) : ST() && ST().has(t) ? ST().verb(t) : t.kind === 'kfact' ? 'Hear it' : 'Enter';
function fallback(n) { return kroot().filter(x => x.id !== n.id).map(x => portal(n.id + 'f', x.id)); }
function shuffle() { const pool = games.map(g => g.id).concat(showArch() ? dogs.map(d => d.id).concat(NODES.bad ? ['bad'] : []) : []);
  const id = pool[(Math.random() * pool.length) | 0], pl = placement(id); if (!pl) return; pushHist(); clunk(); S.frame = pl.frame; fillRings(0); setFocus(Math.max(0, Math.min(2, pl.focus))); S.shuffle = true;
  RG.forEach((r, i) => { const tp = r.pos; r.pos = tp - (4 + i * 2); r.lastDet = Math.round(r.pos); animateTo(i, tp, 5.5 + i); }); flashBtn('dCt'); }
/* Kids Mode's own buttons: big and round, beside the wheel: Back, Home, and the screen size */
Object.assign(P, { khome: '<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>' });
function kbtns() { if ($('kbtns')) return; const d = document.createElement('div'); d.id = 'kbtns';
  d.innerHTML = `<button id="kBk" aria-label="Back">${svgI('back')}<span>Back</span></button><button id="kHm" aria-label="Home">${svgI('khome')}<span>Home</span></button><button id="kSz"></button>`;
  ($('app') || document.body).appendChild(d);
  $('kBk').onclick = e => { e.stopPropagation(); hap(); try { back(); } catch (x) {} };
  $('kHm').onclick = e => { e.stopPropagation(); hap(); try { goHome(); } catch (x) {} };
  $('kSz').onclick = e => { e.stopPropagation(); hap(); store.set('kbig', !store.get('kbig', false)); szLabel(); try { layout(); } catch (x) {} setTimeout(() => { S.viewId = null; commitView(true); }, 380); };
  szLabel(); }
function szLabel() { const b = $('kSz'); if (!b) return; const big = store.get('kbig', false); b.innerHTML = svgI(big ? 'small' : 'big') + '<span>' + (big ? 'Smaller' : 'Bigger') + '</span>'; b.setAttribute('aria-label', big ? 'Smaller picture' : 'Bigger picture'); }
kbtns();
/* the switch sits on the screen's top bar, beside Settings, so it is always one tap away */
(function mount() { const g = $('setBtn'); if (false && g && !$('bKids')) { const b = document.createElement('button'); b.className = 'kidsb'; b.id = 'bKids'; g.parentNode.insertBefore(b, g); b.onclick = e => { e.stopPropagation(); press(); }; } apply(true); })();
return { on, set, press, lockSheet, lockGuide, OS, act, card, verb, has, fallback, shuffle, say, KROOT, AN };
})();
window.__kids = KIDS;
