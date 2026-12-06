/* ===== Kids Mode (preview). One switch turns the whole wheel into a small, safe world for little ones (ages 3–5):
   Build It, Games, Animals and Music, our own content only, no live Wikipedia, no web links. Turning it on is instant;
   turning it off needs a grown-up: hold the button for three seconds, then answer a sum. ===== */
const KIDS = (() => {
const on = () => !!store.get('kmode', false);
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
KROOT.forEach(s => { s.parent = 'home'; NODES[s.id] = s; s.c.forEach(k => { if (k === NODES.fidget) return; k.parent = s.id; NODES[k.id] = k; (k.c || []).forEach(x => { x.parent = k.id; NODES[x.id] = x; }); }); });
if (NODES.bad) NODES.bad.parent = 'k-build';
/* ---------- the switch ---------- */
function apply(first) {
  const k = on(); ROOT.c = k ? KROOT : ADULT; $('app').classList.toggle('kids', k);
  const b = $('bKids'); if (b) { b.classList.toggle('on', k); b.innerHTML = svgI('star') + (k ? 'Kids ✓' : 'Kids'); b.setAttribute('aria-label', k ? 'Kids Mode is on' : 'Turn on Kids Mode'); }
  const IR = k ? [19, 18, 17] : [15.5, 14.5, 13.5]; RG.forEach((r, i) => { r.ir = IR[i]; (r.els || []).forEach(e => e._k = null); });   /* bigger icons for small fingers */
  if (!first) try { layout(); } catch (e) {}
  if (first) return; S.hist = []; S.mem.home = 0; S.art = null; try { closeSheet(); setList(false); hideArticle(); } catch (e) {}
  door(null, false, () => { S.frame = 'home'; S.mem.home = 0; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); try { refreshImages(); } catch (e) {} });
}
function set(v) { store.set('kmode', v); apply(); toast(v ? 'Kids Mode is on' : 'Kids Mode is off', 1800); }
function press() { audioInit(); if (!on()) return set(true); lockSheet(); }
/* grown-up check: hold for three seconds, then a sum */
function lockSheet() {
  openSheet(`<h2>Kids Mode is on</h2><p class="note">To turn it off, a grown-up presses and holds this button for 3 seconds.</p>
    <button id="kHold" class="khold"><i></i><span>Hold to turn off</span></button><div id="kSum"></div>
    <p class="note">Kids Mode shows our own games, Build a Dog, our dog pages and music. Games stay on Easy. Nothing opens the web.</p><p class="note"><b>Tip for the tilt games:</b> if an “Undo” box pops up when your child shakes the phone, turn off Settings › Accessibility › Touch › Shake to Undo.</p>`);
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
  const i = $('kAns'), go = () => { const ok = +i.value === a + b; i.blur(); i.value = ''; i.remove(); if (ok) { closeSheet(); set(false); } else { toast('Not quite. Ask a grown-up.', 1800); sum(); } };
  $('kOk').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => i.focus(), 50);
}
/* ---------- reading facts aloud ---------- */
function say(text) { try { const s = window.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.pitch = 1.1; s.speak(u); } catch (e) {} }
const has = t => t && (t.kind === 'kdog' || t.kind === 'kfact' || (t.kind === 'shelf' && t.kid));
function act(t) { if (t.kind === 'kfact') { hap(); say(t.f); return true; } return false; }
const pic = b => String(IMG[b] || '').replace(/\/\d+px-([^/]+)$/, '/400px-$1');
function card(t) {
  if (t.kind === 'shelf') { const n = t.c.length, w = t.id === 'k-games' ? 'game' : t.id === 'k-animals' ? 'dog' : t.id === 'k-build' ? 'puzzle' : 'toy';
    return `<div class="kcard kshelf" style="--h:${t.hue}"><div class="kph">${svgI(t.ic.slice(2))}</div><h2>${esc(t.n)}</h2><p class="kfact">${esc(t.line)}</p>${hintL(n + ' ' + w + (n === 1 ? '' : 's') + ' inside. Turn the middle ring, then press Select.')}</div>`; }
  const d = t.kind === 'kdog' ? t : NODES['ka-' + t.kb.slice(3)], p = pic(t.kb);
  const body = t.kind === 'kdog' ? `<ol class="kfacts">${t.c.map(x => `<li>${esc(x.f)}</li>`).join('')}</ol>` : `<p class="kfact">${esc(t.f)}</p>`;
  return `<div class="kcard">${p ? `<img src="${esc(p)}" alt="${esc(d.n)}">` : `<div class="kph">${svgI('paw')}</div>`}<h2>${esc(d.n)}${t.kind === 'kfact' ? ' <em>' + (t.i + 1) + ' of 3</em>' : ''}</h2>${body}
    ${hintL(t.kind === 'kdog' ? 'Press Select, then turn the inner ring for each fact.' : 'Press Select to hear it.')}</div>`; }
const verb = t => t.kind === 'kfact' ? 'Hear it' : 'Enter';
function fallback(n) { return KROOT.filter(x => x.id !== n.id).map(x => portal(n.id + 'f', x.id)); }
function shuffle() { const pool = games.map(g => g.id).concat(dogs.map(d => d.id), NODES.bad ? ['bad'] : []);
  const id = pool[(Math.random() * pool.length) | 0], pl = placement(id); if (!pl) return; pushHist(); clunk(); S.frame = pl.frame; fillRings(0); setFocus(Math.max(0, Math.min(2, pl.focus))); S.shuffle = true;
  RG.forEach((r, i) => { const tp = r.pos; r.pos = tp - (4 + i * 2); r.lastDet = Math.round(r.pos); animateTo(i, tp, 5.5 + i); }); flashBtn('dCt'); }
/* the switch sits on the screen's top bar, beside Settings, so it is always one tap away */
(function mount() { const g = $('setBtn'); if (g && !$('bKids')) { const b = document.createElement('button'); b.className = 'kidsb'; b.id = 'bKids'; g.parentNode.insertBefore(b, g); b.onclick = e => { e.stopPropagation(); press(); }; } apply(true); })();
return { on, set, press, lockSheet, act, card, verb, has, fallback, shuffle, say, KROOT, AN };
})();
window.__kids = KIDS;
