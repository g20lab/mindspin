/* ===== Kids Mode · Stories (preview). Read-along picture books: the wheel turns the page, Select reads it aloud and the
   words light up as they are spoken, then it carries on to the next page by itself. Narration is the phone's own voice, so
   it costs nothing and works offline. Only books that are free to use: The Tale of Peter Rabbit (Beatrix Potter, 1902) is
   in the public domain, text and pictures (from Project Gutenberg's edition, eBook #14838). ===== */
const STORIES = (() => {
const rewheel = () => { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); commitView(true); } catch (e) {} };
Object.assign(P, { kbook: '<path d="M4 5.5c2.6-1 5.3-1 8 .8 2.7-1.8 5.4-1.8 8-.8v13c-2.6-1-5.3-1-8 .8-2.7-1.8-5.4-1.8-8-.8z"/><path d="M12 6.3v13"/>' });
const BOOKS = [{ id: 'peter', n: 'The Tale of Peter Rabbit', by: 'Beatrix Potter', yr: 1902, dir: 'stories/peter/', hue: '#7bb661', pages: [["peter04.jpg", "The Tale of Peter Rabbit. By Beatrix Potter."], ["peter08.jpg", "Once upon a time there were four little Rabbits, and their names were— Flopsy, Mopsy, Cotton-tail, and Peter. They lived with their Mother in a sand-bank, underneath the root of a very big fir-tree."], ["peter11.jpg", "'Now my dears,' said old Mrs. Rabbit one morning, 'you may go into the fields or down the lane, but don't go into Mr. McGregor's garden: your Father had an accident there; he was put in a pie by Mrs. McGregor.'"], ["peter12.jpg", "'Now run along, and don't get into mischief. I am going out.'"], ["peter15.jpg", "Then old Mrs. Rabbit took a basket and her umbrella, and went through the wood to the baker's. She bought a loaf of brown bread and five currant buns."], ["peter16.jpg", "Flopsy, Mopsy, and Cotton-tail, who were good little bunnies, went down the lane to gather blackberries:"], ["peter19.jpg", "But Peter, who was very naughty, ran straight away to Mr. McGregor's garden, and squeezed under the gate!"], ["peter20.jpg", "First he ate some lettuces and some French beans; and then he ate some radishes;"], ["peter23.jpg", "And then, feeling rather sick, he went to look for some parsley."], ["peter24.jpg", "But round the end of a cucumber frame, whom should he meet but Mr. McGregor!"], ["peter27.jpg", "Mr. McGregor was on his hands and knees planting out young cabbages, but he jumped up and ran after Peter, waving a rake and calling out, 'Stop thief!'"], ["peter28.jpg", "Peter was most dreadfully frightened; he rushed all over the garden, for he had forgotten the way back to the gate. He lost one of his shoes among the cabbages, and the other shoe amongst the potatoes."], ["peter31.jpg", "After losing them, he ran on four legs and went faster, so that I think he might have got away altogether if he had not unfortunately run into a gooseberry net, and got caught by the large buttons on his jacket. It was a blue jacket with brass buttons, quite new."], ["peter32.jpg", "Peter gave himself up for lost, and shed big tears; but his sobs were overheard by some friendly sparrows, who flew to him in great excitement, and implored him to exert himself."], ["peter35.jpg", "Mr. McGregor came up with a sieve, which he intended to pop upon the top of Peter; but Peter wriggled out just in time, leaving his jacket behind him."], ["peter36.jpg", "And rushed into the tool-shed, and jumped into a can. It would have been a beautiful thing to hide in, if it had not had so much water in it."], ["peter39.jpg", "Mr. McGregor was quite sure that Peter was somewhere in the tool-shed, perhaps hidden underneath a flower-pot. He began to turn them over carefully, looking under each. Presently Peter sneezed—'Kertyschoo!' Mr. McGregor was after him in no time."], ["peter40.jpg", "And tried to put his foot upon Peter, who jumped out of a window, upsetting three plants. The window was too small for Mr. McGregor, and he was tired of running after Peter. He went back to his work."], ["peter43.jpg", "Peter sat down to rest; he was out of breath and trembling with fright, and he had not the least idea which way to go. Also he was very damp with sitting in that can. After a time he began to wander about, going lippity—lippity—not very fast, and looking all round."], ["peter44.jpg", "He found a door in a wall; but it was locked, and there was no room for a fat little rabbit to squeeze underneath. An old mouse was running in and out over the stone doorstep, carrying peas and beans to her family in the wood. Peter asked her the way to the gate, but she had such a large pea in her mouth that she could not answer. She only shook her head at him. Peter began to cry."], ["peter47.jpg", "Then he tried to find his way straight across the garden, but he became more and more puzzled. Presently, he came to a pond where Mr. McGregor filled his water-cans. A white cat was staring at some gold-fish, she sat very, very still, but now and then the tip of her tail twitched as if it were alive. Peter thought it best to go away without speaking to her; he had heard about cats from his cousin, little Benjamin Bunny."], ["peter48.jpg", "He went back towards the tool-shed, but suddenly, quite close to him, he heard the noise of a hoe—scr-r-ritch, scratch, scratch, scritch. Peter scuttered underneath the bushes. But presently, as nothing happened, he came out, and climbed upon a wheelbarrow and peeped over. The first thing he saw was Mr. McGregor hoeing onions. His back was turned towards Peter, and beyond him was the gate!"], ["peter51.jpg", "Peter got down very quietly off the wheelbarrow; and started running as fast as he could go, along a straight walk behind some black-currant bushes. Mr. McGregor caught sight of him at the corner, but Peter did not care. He slipped underneath the gate, and was safe at last in the wood outside the garden."], ["peter52.jpg", "Mr. McGregor hung up the little jacket and the shoes for a scare-crow to frighten the blackbirds. Peter never stopped running or looked behind him till he got home to the big fir-tree."], ["peter55.jpg", "He was so tired that he flopped down upon the nice soft sand on the floor of the rabbit-hole and shut his eyes. His mother was busy cooking; she wondered what he had done with his clothes. It was the second little jacket and pair of shoes that Peter had lost in a fortnight!"], ["peter57.jpg", "I am sorry to say that Peter was not very well during the evening. His mother put him to bed, and made some camomile tea; and she gave a dose of it to Peter! 'One table-spoonful to be taken at bed-time.'"], ["peter58.jpg", "But Flopsy, Mopsy, and Cotton-tail had bread and milk and blackberries for supper."]] }];
const pid = (b, i) => 'kp-' + b.id + '-' + i;
const books = BOOKS.map(b => { const o = { id: 'kb-' + b.id, kind: 'kbook', bk: b, n: b.n, bimg: 1, hue: b.hue,
  c: b.pages.map(([im, t], i) => ({ id: pid(b, i), kind: 'kpage', bk: b, i, n: i ? 'Page ' + i : b.n, bimg: 1, hue: b.hue })) };
  IMG[o.id] = b.dir + b.pages[0][0]; o.c.forEach((p, i) => { IMG[p.id] = b.dir + b.pages[i][0]; }); return o; });
const SHELF = { id: 'k-stories', kind: 'shelf', kid: 1, n: 'Stories', ic: 'i:kbook', hue: '#7bb661', line: 'Picture books that read themselves to you.', parent: 'home', c: books };
NODES[SHELF.id] = SHELF; books.forEach(b => { b.parent = SHELF.id; NODES[b.id] = b; b.c.forEach(p => { p.parent = b.id; NODES[p.id] = p; }); });
const has = t => t && (t.kind === 'kbook' || t.kind === 'kpage');
/* a page: picture on top, the words below, each one its own span so it can light up */
const words = t => { const out = []; let k = 0; t.replace(/\S+/g, (w, at) => { out.push(`<span data-c="${at}" data-l="${w.length}">${esc(w)}</span>`); return w; }); return out.join(' '); };
function card(t) {
  const b = t.bk;
  if (t.kind === 'kbook') return `<div class="kread kcover"><img src="${esc(b.dir + b.pages[0][0])}" alt=""><h2>${esc(b.n)}</h2><p class="kby">by ${esc(b.by)} · ${b.pages.length - 1} pages</p>${hintL('Press Select to open the book.')}</div>`;
  const [im, tx] = b.pages[t.i];
  return `<div class="kread" data-page="${esc(t.id)}"><div class="krimg"><img src="${esc(b.dir + im)}" alt=""></div><p class="krt ${tx.length > 300 ? 'l3' : tx.length > 180 ? 'l2' : ''}">${words(tx)}</p>
    <div class="krbar"><span>${t.i ? 'Page ' + t.i + ' of ' + (b.pages.length - 1) : 'Cover'}</span><span>${reading ? '❚❚ Tap to pause' : '▶ Tap or Select to read'}</span></div></div>`;
}
const verb = t => t.kind === 'kpage' ? (reading ? 'Pause' : 'Read') : 'Open';
/* ---------- reading aloud ----------
   A page is read phrase by phrase (split at punctuation): every phone reliably says when each phrase starts and ends, so
   the phrase being read always lights up. Inside it, the word lights up from the voice's word timings when the phone
   gives them, and at an even pace when it doesn't (some iPhone voices don't). */
let reading = null, tick = 0, run = 0;
const synth = window.speechSynthesis;
function voice() { const vs = (synth && synth.getVoices()) || [], en = vs.filter(v => /^en(-|_|$)/i.test(v.lang));
  const pref = [/Samantha|Karen|Moira|Tessa|Daniel|Serena|Kate|Martha/i, /premium|enhanced/i, /Google UK English Female|Google US English/i];
  for (const r of pref) { const v = en.find(x => r.test(x.name) && x.localService !== false); if (v) return v; } return en.find(v => v.localService) || en[0] || null; }
const card0 = () => document.querySelector('#screen .kread[data-page="' + (reading && reading.id) + '"]');
function lit(c, a, b) { const card = card0(); if (!card) return; let on = null;
  card.querySelectorAll('.krt span').forEach(s => { const x = +s.dataset.c; s.classList.toggle('said', x < a); s.classList.toggle('ph', x >= a && x < b); if (x <= c && c < x + +s.dataset.l + 1) on = s; });
  card.querySelectorAll('.krt span.now').forEach(s => s !== on && s.classList.remove('now')); if (on && !on.classList.contains('now')) { on.classList.add('now'); const box = on.closest('.krt'); if (box) { const r = on.offsetTop - box.offsetTop; if (r < box.scrollTop || r > box.scrollTop + box.clientHeight - 30) box.scrollTop = r - 20; } } }
function immerse(v) { if (!!window.__immerse === v) return; window.__immerse = v; try { layout(); } catch (e) {} }
function stop(quiet) { reading = null; run++; clearInterval(tick); try { synth && synth.cancel(); } catch (e) {} immerse(false); if (!quiet) { S.viewId = null; commitView(true); } }
function phrases(tx) { const out = []; const re = /[^,;:.!?—]+[,;:.!?—'’"”)]*\s*/g; let m; while ((m = re.exec(tx))) if (m[0].trim()) out.push([m.index, m.index + m[0].length]); return out.length ? out : [[0, tx.length]]; }
function read(t) {
  if (!synth) { toast('This phone can’t read aloud here.', 2200); return; }
  stop(true); reading = t; const my = ++run; immerse(true); S.viewId = null; commitView(true);
  const b = t.bk, tx = b.pages[t.i][1], PH = phrases(tx), v = voice();
  let k = 0, a = 0, e0 = PH[0][1], gotB = false, t0 = performance.now(), lastB = 0;
  tick = setInterval(() => { if (my !== run) return clearInterval(tick); const s = sel(0); if (!s || s.id !== t.id) { stop(true); S.viewId = null; commitView(true); return; }
    if (!gotB || performance.now() - lastB > 1500) lit(Math.min(e0 - 1, a + (performance.now() - t0) / 1000 * 13), a, e0); }, 110);
  const next = () => {
    if (my !== run) return;
    if (k >= PH.length) { lit(tx.length + 1, tx.length + 1, tx.length + 1); clearInterval(tick); return pageDone(t, my); }
    [a, e0] = PH[k++]; const u = new SpeechSynthesisUtterance(tx.slice(a, e0)); if (v) u.voice = v; u.rate = .9; u.pitch = 1.05;
    u.onstart = () => { if (my === run) { t0 = performance.now(); lit(a, a, e0); } };
    u.onboundary = e => { if (my !== run || e.name === 'sentence') return; gotB = true; lastB = performance.now(); lit(a + e.charIndex, a, e0); };
    u.onend = () => setTimeout(next, 60); u.onerror = () => setTimeout(next, 60);
    t0 = performance.now(); synth.speak(u);
  };
  next();
}
function pageDone(t, my) { const b = t.bk, nx = b.pages[t.i + 1] && NODES[pid(b, t.i + 1)];
  if (!nx) { stop(true); setTimeout(() => { try { chimeUp(); } catch (e) {} toast('The end!', 2200); S.viewId = null; commitView(true); }, 400); return; }
  setTimeout(() => { if (my !== run) return; run++; turnTo(t.i + 1); setTimeout(() => { if (sel(0) && sel(0).id === nx.id) read(nx); else stop(); }, 700); }, 700); }
function turnTo(i) { const r = RG[0]; if (!r) return; const tp = Math.round(r.pos) + 1; animateTo(0, tp, 6); }
function act(t) { if (t.kind !== 'kpage') return false; audioInit(); hap(); if (reading) { stop(); return true; } read(t); return true; }
document.addEventListener('visibilitychange', () => { if (document.hidden && reading) stop(true); });
return { SHELF, has, card, verb, act, stop, BOOKS };
})();
window.__stories = STORIES;
