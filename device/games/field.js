/* ======================= Loop Field: the Neon Keyboard's Crosses, notes only, over the whole screen =======================
   Four ways to play, picked on the start screen:
     Play         the whole screen is the Crosses keyboard's grid of squares, exactly as in the Neon Keyboard (the same keys,
                  sounds, holding and sliding), with nothing else on it: trace a finger across it to play along with the beat.
     Chase        one square lights up. Keep your finger on the screen and get to it: the quicker, the more points. 60 seconds.
     Beat Chase   like Chase, in time: a new square lights up every two beats with a ring closing in. Reach it before the
                  ring closes; arrive just as it closes for the most points. Streaks multiply. 60 seconds.
     Colours      the screen is fields of colour. Each column is a note, each row an instrument: high tune, tune, arpeggio,
                  chords, bass, low bass. Move a finger to play; rest it and the note repeats with the beat.
   Only the top bar stays: music on/off, the mixer and sound packs, the loop pedal. */
const field = (() => {
  const DEF = 'funk', COLC = ['#ff4d6d', '#ff9f43', '#3ef3ff', '#ffe14d', '#c86bff', '#7dff6a'];
  const FAM = [
    [['h', 'k808', 'x...x...x...x...', 1.1], ['h', 'akick', 'x.....x...x.....', 1], ['h', 'asnare', '....x.......x...', .7], ['h', 'clap', '....x.......x..x', .6], ['h', 'chh', 'x.x.x.x.x.x.x.x.', .4],
      ['h', 'chh', 'xxxxxxxxxxxxxxxx', .25], ['h', 'open', '..x...x...x...x.', .4], ['h', 'snap', '...x..x....x..x.', .6], ['h', 'rim', '..x..x..x..x.x..', .5], ['h', 'ride', 'x.xxx.xxx.xxx.xx', .3]],
    [['h', 'shaker', 'x.x.x.x.x.x.x.x.', .5], ['h', 'tamb', '.x.x.x.x.x.x.x.x', .4], ['h', 'cow', 'x..x..x...x..x..', .4], ['h', 'clave', 'x..x..x...x.x...', .5], ['h', 'bongoH', 'x.xx.x.xx.x.x.xx', .5],
      ['h', 'congaO', 'x..x..x.....x...', .6], ['h', 'congaS', '....x.......x..x', .55], ['h', 'agogoH', 'x.x.xx.x.x.x.xx.', .4], ['h', 'guiro', 'x...x...x...x...', .4], ['h', 'tambora', 'x.....x.x.....x.', .8]],
    [['n', 'sbass', '0..0..4.0..0.4.2', 1.2, -2], ['n', 'b808', '0..0..0...0.0..4', 1.2, -1], ['n', 'upright', '0..0.4..2..0.4..', 1, -1], ['n', 'sbass', '0...2...3...4...', 1.1, -2], ['n', 'sbass', '0.5.0.5.0.5.0.5.', 1.1, -2],
      ['n', 'b808', '0.......0.......', 1.2, -1], ['n', 'upright', '0.4.7.4.0.4.7.4.', 1, -1], ['n', 'acid', '0.0.7.0.0.5.0.3.', .8, -1], ['n', 'sbass', '0..0..0.0..0..0.', 1.1, -2], ['n', 'upright', '0...0...4...4...', 1, -1]],
    [['c', 'stab', '..x...x...x...x.', .4], ['c', 'rhodes', 'x..x..x...x.x...', .45], ['c', 'pad', 'x...............', .38], ['c', 'strings', 'x.......x.......', .35], ['c', 'organ', '..x...x...x...x.', .4],
      ['c', 'piano', 'x.x...x.x...x...', .4], ['c', 'stab', '.x.x....x.x.....', .38], ['c', 'rhodes', 'x.......x...x...', .45], ['c', 'marim', 'x..x..x.x..x..x.', .35], ['c', 'kal', '.x.x.x.x.x.x.x.x', .3]],
    [['n', 'arp', '0.2.4.7.4.2.0.2.', .4, 1], ['n', 'arp', '0123012301230123', .4, 0], ['n', 'marim', '0.4.2.4.0.4.2.4.', .4, 1], ['n', 'kal', '0..2..4.2..0....', .45, 1], ['n', 'arp', '024.024.024.0245', .4, 0],
      ['n', 'steel', '4.2.0...2.4.7...', .4, 1], ['n', 'arp', '0123456789876543', .35, 0], ['n', 'bell', '.4.4.4.4.4.4.4.4', .35, 1], ['n', 'marim', '0.5.0.5.0.5.0.5.', .4, 1], ['n', 'kal', '7.5.4.2.4.5.7.9.', .4, 0]],
    [['n', 'lead', '4...5.4.2...0...', .4, 0], ['n', 'bell', '7..9..7.......4.', .32, 1], ['n', 'lead', '7.5.4.2.0.......', .4, 1], ['n', 'bell', '9.7.9.8.9.7.9.6.', .32, 1], ['n', 'reed', '7...5.4.........', .38, 0],
      ['n', 'oud', '0.1.2.4.2.1.0...', .4, 0], ['n', 'lead', '4..3..2.1..2..3.', .4, 1], ['n', 'bell', '7...5...9...6.8.', .4, 1], ['n', 'steel', '0.2.4.2.7.4.2...', .38, 1], ['n', 'lead', '9...7...5.4.2...', .38, 0]]];
  const FALL = { h: 'shaker', n: 'lead', c: 'stab' };
  const spec = (col, row) => { const f = FAM[col][row % FAM[col].length], v = KIT[f[1]] ? f[1] : FALL[f[0]]; return { kind: f[0], v, pat: f[2], gain: f[3], oct: f[4] || 0 }; };
  /* the sound packs for Colours */
  const PACKS = grid.packs();   /* the full sound panel, the same as the Neon Keyboard's */
  const sndI = () => cl(store.get('field_snd', 0) | 0, 0, PACKS.length - 1), ok = v => v && KIT[v];
  const pk = () => { const o = PACKS[sndI()]; return { v: ok(o.v) ? o.v : 'lead', a: ok(o.a) ? o.a : 'arp', c: ok(o.c) ? o.c : 'stab' }; };
  let st = null, box = { x: 0, y: 0, w: 0, h: 0 }, cells = [], loops = [];
  const NOTEC = ['#3ef3ff', '#5fd0ff', '#8c6bff', '#c86bff', '#ff3df0'];
  const MODE = () => G.gm || 0, LIT = () => MODE() === 5, GAME = () => MODE() === 1 || MODE() === 2, COLS = () => MODE() === 3 ? 7 : 6;
  const KBD = () => MODE() < 3;   /* Play, Chase and Beat Chase use the Neon Keyboard's Crosses */
  function lay() { const b = G.el && G.el.querySelector('.gxbar'), top = (b ? Math.round(b.getBoundingClientRect().bottom) : 56) + (GAME() || LIT() ? 52 : 8);
    box = { x: 6, y: top, w: G.W - 12, h: G.H - top - 14 }; if (KBD()) { cells = []; loops = []; grid.embed.start(Object.assign({}, box), { kb: 'cross', notesOnly: true, bg: true }); return; } const C = COLS(), cw = box.w / C, R = MODE() === 3 ? 6 : Math.max(5, Math.floor(box.h / cw)), ch = box.h / R; cells = [];
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const n = (R - 1 - r) * 2 + k; cells.push({ r, k, n, x: box.x + k * cw, y: box.y + r * ch, w: cw, h: ch, cx: box.x + (k + .5) * cw, cy: box.y + (r + .5) * ch, rad: Math.min(cw, ch) * .42, id: 'fq' + k + '_' + r, fl: 0, col: NOTEC[n % 5] }); }
    loops = []; if (MODE() !== 3) { let i = 0; for (let r = 1; r < R; r++) for (let k = 1; k < C; k++) { const fam = (k - 1 + (r - 1) * 2) % 6, row = Math.floor(i / 6); i++;   /* where four squares meet: a loop circle */
      loops.push({ fam, row, cx: box.x + k * cw, cy: box.y + r * ch, rad: Math.min(cw, ch) * (LIT() ? .24 : .19), id: 'fl' + k + '_' + r, fl: 0, col: COLC[fam] }); } } }
  const cellAt = p => cells.find(q => p.x >= q.x && p.x < q.x + q.w && p.y >= q.y && p.y < q.y + q.h) || null;
  const loopAt = p => loops.find(q => Math.hypot(p.x - q.cx, p.y - q.cy) < q.rad * 1.25) || null;
  const inCircle = (q, p) => Math.hypot(p.x - q.cx, p.y - q.cy) < q.rad * 1.05;
  /* ---------- Play: crossing a circle switches its loop ---------- */
  /* ---------- Light Up: light the whole board, then clear it ----------
     Level 1, the dots: cross a dot to switch its loop on (+10). Light every dot before the clock runs out for a bonus.
     Level 2, the squares: crossing a square plays its note (+1); rest your finger on one a moment and it lights up and keeps
     playing (+5). Light the whole board for a bigger bonus, or tap Clear when you have built enough.
     Level 3, clear it: switch every dot and every lit square off before the clock runs out: the bonus is half of everything
     you scored, plus time left. Running out of time just moves you on (or ends the game in level 3). */
  const LVT = () => [[150, 150, 90], [100, 120, 60], [70, 90, 45]][KM() ? 0 : G.diff];
  const sqId = q => 'fs' + q.id, sqOn = q => MUS.riffOn(sqId(q));
  const dotsOn = () => loops.filter(q => MUS.riffOn(q.id)).length, sqsOn = () => cells.filter(sqOn).length;
  const CLB = () => ({ x: G.W / 2 - 66, y: G.H - 60, w: 132, h: 44 });
  function lvGo(n) { const L = LVT(); st.lv = n; st.lvT = L[n - 1]; st.ban = mkBanner(['', 'Light every dot', 'Light the squares', 'Clear it all!'][n], ['', '#3ef3ff', '#ffe14d', '#ff5d73'][n], { z: 30, d: 1.6 }); buzz([15, 40, 15]); }
  function lvBonus(k, pts) { st.score += pts; st.bonus.push(k + ' +' + pts); st.pop.push({ x: G.W / 2, y: G.H * .45, t: 0, s: k + ' +' + pts }); SFX.chime && SFX.chime(); }
  function lvEnd(won) { st.over = true; if (won) lvBonus('Cleared', Math.round(st.score * .5 + st.lvT * 10)); const sc = st.score;
    setTimeout(() => G.end({ head: sc.toLocaleString('en-US') + ' points', sub: `${st.notes} notes · ${st.dotN} dots lit · ${st.sqN} squares lit · ${st.offN} switched off${st.bonus.length ? ' · ' + st.bonus.join(' · ') : ''}`, score: sc }), 600); }
  function lvDot(q) { const on = toggle(q); if (st.lv === 3) { if (!on) { st.score += 10; st.offN++; } else st.score -= 10; return; } if (on) { st.score += 10; st.dotN++; } else st.score -= 10;
    if (st.lv === 1 && dotsOn() === loops.length) { lvBonus('Every dot', 300 + Math.round(st.lvT * 5)); lvGo(2); } }
  function lvSquare(q, on) { const D = store.get('mus_groove', DEF), s = pk(), d = q.n % 5; MUS.riff(sqId(q), D, { kind: 'n', v: s.a, pat: `${d}.${(d + 2) % 10}.${(d + 4) % 10}.${(d + 2) % 10}.`.repeat(2), oct: Math.min(1, Math.floor(q.n / 5) - 1), gain: .32 }); q.fl = 1;
    if (on) { st.score += 5; st.sqN++; buzz([8, 30, 8]); if (sqsOn() === cells.length) { lvBonus('Whole board', 600 + Math.round(st.lvT * 5)); lvGo(3); } } else { st.score += 5; st.offN++; buzz(8); } }
  const toggle = q => { const on = MUS.riff(q.id, store.get('mus_groove', DEF), spec(q.fam, q.row)); q.fl = 1; st.rip.push({ x: q.cx, y: q.cy, t: 0, col: q.col || COLC[q.fam || 0] }); buzz(on ? 9 : 5); return on; };
  /* a square: its note, in the picked sound, in time with the beat */
  function note(q, quiet) { const s = pk(); q.fl = 1; st.notes++; MUS.hit(4 + q.n % 5, store.get('mus_groove', DEF), s.v, Math.min(2, Math.floor(q.n / 5) - 1), q.id, quiet ? .8 : 1.1); }
  /* ---------- Chase and Beat Chase ---------- */
  const pickTarget = () => { const all = grid.embed.keys().filter(q => q.kind === 'note' && q.x - q.r > box.x && q.x + q.r < box.x + box.w && q.y - q.r > box.y && q.y + q.r < box.y + box.h).map(q => ({ id: q.uid, cx: q.x, cy: q.y, r: q.r }));
    const pool = all.filter(q => !st.tgt || q.id !== st.tgt.q.id).filter(q => !st.fin || Math.hypot(q.cx - st.fin.x, q.cy - st.fin.y) > box.w * .35);
    const src = pool.length ? pool : all; if (!src.length) return; const q = src[(Math.random() * src.length) | 0]; st.tgt = { q, t: 0, life: MODE() === 2 ? BC()[0] * beat() / SPD[st.spd] : 99 }; };
  /* Beat Chase: how many beats you get to reach a square, and how big its ring starts, by level (Easy, Normal, Hard); the speed switch at the top cuts the time again and multiplies the points */
  const BC = () => [[1.6, .13], [1.1, .1], [.75, .075]][KM() ? 0 : G.diff], SPD = [1, 1.5, 2], SPB = () => ({ x: G.W / 2 - 42, y: box.y - 46, w: 84, h: 34 });
  const beat = () => 60 / (B.on ? B.bpm : 100);
  function reach(q) { const t = st.tgt; if (!t || t.q.id !== q.id) return; const D = store.get('mus_groove', DEF);
    let pts; if (MODE() === 1) pts = Math.max(10, Math.round(100 * (1 - t.t / 3))); else { const left = 1 - t.t / t.life; pts = Math.round((left < .2 ? 100 : left < .45 ? 60 : 30) * SPD[st.spd]); if (left < .2) st.pop.push({ x: q.cx, y: q.cy - 26, t: 0, s: 'Perfect' }); }   /* only arriving right as the ring closes is perfect */   /* Beat Chase: the later (closer to the ring closing) the better */
    st.streak = t.t < (MODE() === 1 ? 1.6 : t.life) ? st.streak + 1 : 0; const mult = 1 + Math.floor(st.streak / 5); st.score += pts * mult; st.hits++;
    st.pop.push({ x: q.cx, y: q.cy, t: 0, s: '+' + pts * mult }); buzz([10, 30, 10]); pickTarget(); }
  /* ---------- Colours: each field a note on an instrument ---------- */
  const ROWS = [['v', 2], ['v', 1], ['a', 0], ['c', 0], ['b', -1], ['s', -2]];
  function sound(q) { const D = store.get('mus_groove', DEF), s = pk(), [w, o] = ROWS[q.r] || ROWS[0]; q.fl = 1; st.notes++;
    if (w === 'c') MUS.chord(q.k % 6, D, s.c, q.id, q.k > 5);
    else MUS.hit(4 + q.k, D, w === 'b' ? (ok('upright') ? 'upright' : 'sbass') : w === 's' ? (ok('b808') ? 'b808' : 'sbass') : s[w], o, q.id, w === 'b' || w === 's' ? 1.4 : 1.1); }
  const cellCol = q => `hsl(${Math.round(q.k / 7 * 330)},${92 - q.r * 3}%,${64 - q.r * 5}%)`;
  /* ---------- fingers ---------- */
  const reachAt = p => { const u = grid.embed.at(p); if (u != null && st.tgt && st.tgt.q.id === u) reach(st.tgt.q); };
  function fdown(p, id) { if (!st || st.over) return; if (MODE() === 2) { const b = SPB(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { st.spd = (st.spd + 1) % SPD.length; buzz(8); return; } }   /* the speed switch */ if (LIT() && st.lv < 3) { const b = CLB(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) return lvGo(3); }   /* Clear: on to level 3 */ if (KBD()) { grid.embed.down(p, id); if (id === 'p') st.fin = p; if (GAME()) reachAt(p); return; } st.f[id] = { q: null, p, t: 0 }; fmove(p, id); }
  function fmove(p, id) { if (st && KBD()) { if (st.over) return; grid.embed.move(p, id); if (id === 'p') st.fin = p; if (GAME()) reachAt(p); return; } const f = st && st.f[id]; if (!f) return; f.p = p; const q = cellAt(p), m = MODE();
    if (m === 3) { if (q && q !== f.q) { f.q = q; f.t = 0; sound(q); } return; }
    const lp = loopAt(p), key = lp || q; if (key === f.q) return; f.q = key; if (!key) return;
    if (lp) { if (LIT()) return lvDot(lp); toggle(lp); return; }   /* a loop circle: on or off */
    if (LIT()) { f.t = 0; if (st.lv === 3 && sqOn(q)) return lvSquare(q, false); note(q); st.score += 1; return; }
    if (m !== 0 && st.tgt && st.tgt.q.id === q.id) return reach(q); note(q, m !== 0 && m !== 4); }
  function fup(id) { if (st && KBD()) return grid.embed.up(null, id); if (st) delete st.f[id]; }
  const g = { music: 'always', id: 'field', n: 'Loop Field', hue: '#3ef3ff', ic: 'gfield', line: 'The Neon Keyboard\'s squares over the whole screen. Trace a finger to play.',
    tag: 'The Crosses keyboard\'s grid of squares over the whole screen, with nothing else in the way: trace your finger to play along with the beat.',
    how: { touch: 'Trace a finger across the squares to play; hold one to keep it going. The music button at the top picks the beat and the sound; the loop pedal records you.', motion: 'Play with your fingers: trace across the squares.' },
    best: { fmt: b => 'Most loops at once: ' + b, better: (a, b) => a > b },
    modes: [{ n: 'Play', tag: 'The squares over the whole screen: trace a finger across them to play.', best: { fmt: b => 'Most loops at once: ' + b, better: (a, b) => a > b } },
      { n: 'Chase', tag: 'A square lights up: keep your finger down and get there fast. The faster, the more points. 60 seconds.',
        how: { touch: 'Keep a finger on the screen and trace it to the square that lights up. The faster, the more points; quick in a row multiplies them.', motion: 'Trace your finger to the square that lights up.' }, best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } },
      { n: 'Beat Chase', tag: 'A square lights up on the beat with a ring closing in. Reach it before the ring closes; just as it closes scores most. 60 seconds.',
        how: { touch: 'Trace to each lit square before its ring closes. Arriving right as it closes scores most; streaks multiply.', motion: 'Trace your finger to each lit square in time.' }, best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } },
      { n: 'Colours', tag: 'Fields of colour: each column a note, each row an instrument. Move to play, rest to repeat with the beat.',
        how: { touch: 'Move a finger across the colours to play. Top rows are tunes, then arpeggio, chords, bass and low bass. Rest your finger and it repeats in time.', motion: 'Play with your fingers across the colours.' }, best: { fmt: b => 'Most notes in one go: ' + b, better: (a, b) => a > b } },
      { n: 'Loops', tag: 'Squares to play, with small loop circles where four squares meet: trace across the squares for notes, cross a circle to switch its loop on or off.',
        how: { touch: 'Trace across the squares to play notes. Cross a small circle to switch its loop on; cross it again to switch it off.', motion: 'Trace across the squares; cross the small circles to switch loops.' }, best: { fmt: b => 'Most loops at once: ' + b, better: (a, b) => a > b } },
      { n: 'Light Up', tag: 'Light every dot, then the squares, then clear it all, each against the clock. Notes score 1, dots 10, lit squares 5; every level finished in time earns a bonus.',
        how: { touch: 'Level 1: cross the dots to light them all. Level 2: rest a finger on squares to light them, or tap Clear. Level 3: switch everything off before time runs out.', motion: 'Play with your fingers: cross the dots, rest on squares to light them, then clear it all.' }, best: { fmt: b => 'Best: ' + b + ' points', better: (a, b) => a > b } }] };
  /* the sounds: the Neon Keyboard's own on its squares, the packs below on Colours */
  g.sounds = () => KBD() ? grid.embed.sounds() : PACKS.map(o => o.n); g.sound = () => KBD() ? grid.embed.sound() : sndI(); g.setSound = i => KBD() ? grid.embed.setSound(i) : store.set('field_snd', cl(i | 0, 0, PACKS.length - 1));
  g.preview = () => { if (KBD()) return grid.embed.preview(); const s = pk(); MUS.preview(store.get('mus_groove', DEF), s.v, s.c); };
  g.panelRows = () => KBD() ? grid.embed.panelRows() : [];
  g.lay = () => lay();
  g.start = () => { st = { spd: 0, lv: 1, lvT: 0, dotN: 0, sqN: 0, offN: 0, bonus: [], ban: null, f: {}, rip: [], pop: [], tgt: null, score: 0, hits: 0, streak: 0, chain: [], left: 60, notes: 0, most: 0, over: false, fin: null }; lay(); if (!MUS.M.on) MUS.setOn(true); MUS.ui();
    const D = store.get('mus_groove', DEF); if ((MODE() === 2 || MODE() === 3) && !(MUS.live() && MUS.layerOn(0))) { MUS.layer(0, D); MUS.layer(1, D); }   /* the beats to play in time with */
    if (GAME()) pickTarget(); if (LIT()) { MUS.quit(); lvGo(1); } };
  g.stop = () => { grid.embed.stop(); if (st && (GAME() || LIT())) MUS.quit(); };
  g.down = p => fdown(p, 'p'); g.move = p => fmove(p, 'p'); g.up = () => fup('p');
  g.multi = true; g.down2 = (p, id) => fdown(p, id); g.move2 = (p, id) => fmove(p, id); g.up2 = (p, id) => fup(id);
  g.step = dt => { if (!st) return; if (KBD()) grid.embed.step(dt); cells.concat(loops).forEach(q => { q.fl = Math.max(0, q.fl - dt * 2.5); }); st.rip.forEach(r => { r.t += dt; }); st.rip = st.rip.filter(r => r.t < .6); st.pop.forEach(r => { r.t += dt; }); st.pop = st.pop.filter(r => r.t < .9);
    if (MODE() === 0 || MODE() === 4) st.most = Math.max(st.most, MUS.running());
    if (LIT() && !st.over) { for (const id in st.f) { const f = st.f[id]; if (!f.q || f.q.fam != null || st.lv !== 2 || sqOn(f.q)) continue; f.t += dt; if (f.t > .6) lvSquare(f.q, true); }   /* a finger resting on a square lights it */
      stepBanner(st, dt); st.lvT -= dt; if (st.lv === 3 && dotsOn() + sqsOn() === 0) return lvEnd(true); if (st.lvT <= 0) { st.lvT = 0; if (st.lv < 3) lvGo(st.lv + 1); else lvEnd(false); } }
    if (MODE() === 3) { const rep = B.on ? 60 / B.bpm / 2 : .3; for (const id in st.f) { const f = st.f[id]; if (!f.q) continue; f.t += dt; if (f.t >= rep) { f.t -= rep; sound(f.q); } } }   /* a resting finger repeats in time */
    if (!GAME() || st.over) return; st.left -= dt; const t = st.tgt; if (t) { t.t += dt; if (MODE() === 2 && t.t >= t.life) { st.streak = 0; st.miss = (st.miss || 0) + 1; pickTarget(); } }
    if (st.left <= 0) { st.over = true; st.left = 0; const sc = st.score; setTimeout(() => G.end({ head: sc + ' points', sub: st.hits + ' reached' + (st.miss ? ' · ' + st.miss + ' missed' : ''), score: sc }), 400); } };
  /* ending Play or Colours from the X counts the best */
  g.result = () => MODE() === 0 ? st && st.most : MODE() === 3 ? st && st.notes : null;
  function glyph(c, k, x, y, s, col) { c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    if (k === 0) { c.ellipse(x, y - s * .35, s, s * .32, 0, 0, TAU); c.moveTo(x - s, y - s * .35); c.lineTo(x - s, y + s * .4); c.ellipse(x, y + s * .4, s, s * .32, 0, Math.PI, 0, true); c.lineTo(x + s, y - s * .35); c.stroke(); }   /* a drum */
    else if (k === 1) { c.ellipse(x, y, s * .55, s * .95, .5, 0, TAU); c.stroke(); [[-.15, -.2], [.15, .1], [-.05, .35]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y + b * s, s * .12, 0, TAU); c.fill(); }); }   /* a shaker */
    else if (k === 2) { c.moveTo(x - s, y); for (let i = 0; i <= 8; i++) c.lineTo(x - s + i * s / 4, y + Math.sin(i * 1.4) * s * .5); c.stroke(); }   /* a bass line */
    else if (k === 3) { [-.5, 0, .5].forEach(d => { c.moveTo(x - s, y + d * s); c.lineTo(x + s, y + d * s); }); c.stroke(); }   /* chords */
    else if (k === 4) { c.moveTo(x - s, y + s * .6); c.lineTo(x - s * .5, y); c.lineTo(x, y - s * .6); c.lineTo(x + s * .5, y); c.lineTo(x + s, y + s * .6); c.stroke(); }   /* an arpeggio */
    else { c.ellipse(x - s * .35, y + s * .55, s * .42, s * .32, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + s * .05, y + s * .5); c.lineTo(x + s * .05, y - s); c.quadraticCurveTo(x + s * .4, y - s * .5, x + s * .8, y - s * .55); c.stroke(); }   /* a tune */
    c.restore(); }
  g.draw = c => { if (!st) return; const W = G.W, H = G.H, m = MODE();
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a0322'); bg.addColorStop(1, '#2a0b4e'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    let bt = 0; if (B.on && AC) { const d = 60 / B.bpm, ph = ((AC.currentTime - B.start) / d % 1 + 1) % 1; bt = Math.max(0, 1 - ph * 4); }
    if (m === 3) { cells.forEach(q => { c.save(); c.fillStyle = cellCol(q); c.globalAlpha = .62 + q.fl * .38 + bt * .05; rr(c, q.x + 2, q.y + 2, q.w - 4, q.h - 4, 14); c.fill();
        if (q.fl > .05) { c.globalAlpha = q.fl * .8; c.shadowColor = cellCol(q); c.shadowBlur = 24; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } c.restore(); });
      for (const id in st.f) { const f = st.f[id]; c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(f.p.x, f.p.y, 0, f.p.x, f.p.y, 70); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(f.p.x - 70, f.p.y - 70, 140, 140); c.restore(); } }
    else if (m === 4 || m === 5) {cells.forEach(q => { if (m === 5 && sqOn(q)) q.fl = Math.max(q.fl, .55 + .15 * Math.sin(G.t * 5 + q.n));   /* Light Up: a lit square glows */ const tg = st.tgt && st.tgt.q.id === q.id, a = .1 + bt * .06 + q.fl * .7;   /* the squares, drawn as the Neon Keyboard draws them */
        c.save(); c.globalCompositeOperation = 'lighter'; if (q.fl > .05) { c.shadowColor = q.col; c.shadowBlur = 14 + q.fl * 20; } c.fillStyle = q.col; c.globalAlpha = Math.min(.95, a); rr(c, q.x + 4, q.y + 4, q.w - 8, q.h - 8, Math.min(q.w, q.h) * .18); c.fill(); c.shadowBlur = 0;
        c.globalAlpha = .55 + q.fl * .45; c.strokeStyle = q.fl > .3 ? '#fff' : q.col; c.lineWidth = 1.5; c.stroke();
        if (q.n % 5 === 0) { c.globalAlpha = .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(q.cx, q.cy + q.h * .3, 2.5, 0, TAU); c.fill(); }   /* a dot on each home note */
        if (tg) { const t = st.tgt, pu = .5 + .5 * Math.sin(G.t * 10); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.shadowColor = '#fff'; c.shadowBlur = 20; c.strokeStyle = '#fff'; c.lineWidth = 4; rr(c, q.x + 2 - pu * 2, q.y + 2 - pu * 2, q.w - 4 + pu * 4, q.h - 4 + pu * 4, 12); c.stroke();
          if (m === 2) { const k = 1 - t.t / t.life, gr = k * Math.max(W, H) * BC()[1]; c.lineWidth = 3; c.globalAlpha = .9; rr(c, q.x - gr, q.y - gr, q.w + gr * 2, q.h + gr * 2, 16 + gr * .3); c.stroke(); } }   /* the ring closing in */
        c.restore(); });
      loops.forEach(q => { const on = MUS.riffOn(q.id), b = on ? MUS.riffBeat(q.id) : 0, r = q.rad * (1 + b * .15 + q.fl * .1), s2 = r * .55;   /* the loop circles, with the Keyboard's loop mark */
        c.save(); c.shadowColor = q.col; c.shadowBlur = on ? 12 + b * 14 : q.fl * 14; c.fillStyle = on ? q.col : 'rgba(12,6,30,.95)'; c.beginPath(); c.arc(q.cx, q.cy, r, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = q.col; c.lineWidth = 2; c.stroke();
        const mc = on ? '#14101f' : q.col; c.strokeStyle = mc; c.fillStyle = mc; c.lineWidth = Math.max(1.6, r * .14); c.lineCap = 'round'; c.beginPath(); c.arc(q.cx, q.cy, s2 * .75, -Math.PI * .1, Math.PI * 1.6); c.stroke();
        c.beginPath(); c.moveTo(q.cx + s2 * .75, q.cy - s2 * .45); c.lineTo(q.cx + s2 * .8, q.cy + s2 * .1); c.lineTo(q.cx + s2 * .3, q.cy - s2 * .05); c.stroke(); c.restore(); }); }
    else { grid.embed.draw(c); const t = st.tgt;   /* the Neon Keyboard's Crosses, as they are */
      if (t && GAME()) { const q = t.q, h = q.r * 1.25, pu = .5 + .5 * Math.sin(G.t * 10); c.save(); c.shadowColor = '#fff'; c.shadowBlur = 20; c.strokeStyle = '#fff'; c.lineWidth = 4; rr(c, q.cx - h - pu * 2, q.cy - h - pu * 2, (h + pu * 2) * 2, (h + pu * 2) * 2, 12); c.stroke();
        if (m === 2) { const k = 1 - t.t / t.life, gr = k * Math.max(W, H) * BC()[1]; c.lineWidth = 3; c.globalAlpha = .9; rr(c, q.cx - h - gr, q.cy - h - gr, (h + gr) * 2, (h + gr) * 2, 16 + gr * .3); c.stroke(); } c.restore(); } }   /* the lit square, and in Beat Chase the ring closing in */
    st.rip.forEach(r => { c.save(); c.globalAlpha = 1 - r.t / .6; c.strokeStyle = r.col; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y, 20 + r.t * 90, 0, TAU); c.stroke(); c.restore(); });
    st.pop.forEach(r => txt(c, r.s, r.x, r.y - r.t * 40, { s: 18, w: 900, c: `rgba(255,225,77,${1 - r.t / .9})`, sh: 1 }));
    if (LIT()) { scoreHud(c, ['SCORE', st.score, '#ffe14d'], ['TIME', Math.ceil(st.lvT), st.lvT < 10 ? '#ff6b6b' : '#fff']);
      const top = box.y - 26, tx = st.lv === 1 ? `Dots ${dotsOn()} of ${loops.length}` : st.lv === 2 ? `Squares ${sqsOn()} of ${cells.length}` : `${dotsOn() + sqsOn()} still on`; txt(c, `Level ${st.lv} · ${tx}`, W / 2, top, { s: 14, w: 800, c: '#fff', sh: 1 });
      if (st.lv < 3) { const b = CLB(); c.save(); c.fillStyle = '#ff5d73'; c.shadowColor = '#ff5d73'; c.shadowBlur = 12; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.restore(); txt(c, 'Clear', b.x + b.w / 2, b.y + b.h / 2 + 1, { s: 16, w: 800, c: '#fff' }); }
      banner(c, st.ban); }
    if (MODE() === 2) { const b = SPB(); c.save(); c.fillStyle = st.spd ? '#ff5d73' : 'rgba(255,255,255,.14)'; rr(c, b.x, b.y, b.w, b.h, b.h / 2); c.fill(); c.restore(); txt(c, ['Speed ×1', 'Speed ×1.5', 'Speed ×2'][st.spd], b.x + b.w / 2, b.y + b.h / 2 + 1, { s: 13, w: 800, c: '#fff' }); }
    if (GAME()) scoreHud(c, ['SCORE', st.score, '#ffe14d'], ['TIME', Math.ceil(st.left), st.left < 10 ? '#ff6b6b' : '#fff']); };
  g.test = { get st() { return st; }, keys: () => grid.embed.keys(), tgt: () => st && st.tgt && { x: st.tgt.q.cx, y: st.tgt.q.cy } };
  return g;
})();
