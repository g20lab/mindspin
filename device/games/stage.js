/* ======================= the Jam stage: music keys around any game =======================
   In Jam mode a game is played as usual in the middle of the screen while a column of tiles runs down each edge, the same
   kind of keys as the bowling skins:
     left edge: the beat's four parts (drums, bass, chords, tune), then loops (circle marks; a dot marks a loop that reshapes
       the beat) and a crescendo (stairs)
     right edge: notes that climb the scale from the bottom up (slide a finger up for a run), with chords and a crescendo among them
   Tap a tile to play it, slide along a column for a run, hold one still to keep it going. The Jam challenge (jam.js) scores it:
   a strip under the top bar shows the points and the Wrap up button. When the game's own round ends, a new round starts and
   the jam goes on; the session ends when everything is switched off after Wrap up.
   The game itself needs no changes: wheel.js routes touches on the tiles here and draws the stage over the game. */
const STAGE = (() => {
  const ON = new Set(['archery', 'darts', 'golf', 'hoops', 'skee', 'ringtoss']);   /* games with a Jam mode so far */
  const COL = ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#6a4c93', '#ff6fb5', '#3d5a80', '#80ed99', '#4cc9f0'];
  const LOOPS = [{ kind: 'c', v: 'pad', pat: 'x...............', gain: .5 }, { kind: 'n', v: 'upright', pat: '0..0.4..2..0.4..', oct: -1, gain: 1 }, { kind: 'n', v: 'arp', pat: '0.2.4.7.4.2.0.2.', oct: 1, gain: .4 },
    { kind: 'c', v: 'rhodes', pat: '..x...x...x..x..', gain: .5 }, { kind: 'n', v: 'bell', pat: '7..9..7.......4.', oct: 1, gain: .35 }, { kind: 'n', v: 'marim', pat: '0.4.2.4.0.4.2.4.', oct: 1, gain: .4 },
    { kind: 'h', v: 'shaker', pat: 'x.x.x.x.x.x.x.x.', gain: .5 }, { kind: 'n', v: 'lead', pat: '4...5.4.2...0...', gain: .4 }];
  const RISE = [[0, 1, 2, 3], [0, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 2, 4, 7]];
  let S = null;
  const enabled = g => !!g && ON.has(g.id) && !KM() && !!store.get('jam_' + g.id, false);
  const active = () => !!(S && G.on && G.cur && S.gid === G.cur.id);
  function start(g) { S = { gid: g.id, tiles: [], ptr: {}, latch: {}, fl: {}, hold: {}, round: 0 }; lay(); JAM.attach({ id: g.id, clear: () => { MUS.quit(); S && (S.latch = {}); } }); if (!MUS.M.on) MUS.setOn(true); MUS.M.found = true; }
  function stop() { S = null; JAM.detach(); }
  /* two columns of tiles, one down each edge, between the Jam strip and the bottom of the screen */
  function lay() { if (!S) return; const W = G.W, H = G.H, top = (G.hudY || 64) + 48, bot = H - 14, n = 10, w = Math.max(38, Math.min(52, W * .11)), gp = 5, th = (bot - top - gp * (n - 1)) / n, out = [];
    for (let i = 0; i < n; i++) { const y = top + i * (th + gp), up = n - 1 - i;   /* up: 0 at the bottom */
      /* left: parts at the top, then loops (one a beat-changer) and a crescendo at the bottom */
      const L = i < 4 ? { kind: 'part', i } : i === 9 ? { kind: 'rise', i: 1 } : i === 6 ? { kind: 'mod', m: 'harm' } : i === 8 ? { kind: 'mod', m: 'minor' } : { kind: 'loop', i: [0, 1, 2, 3, 4, 5, 6, 7][i - 4] };
      out.push(Object.assign({ side: 0, x: 6, y, w, h: th, id: 'sl' + i, col: i < 4 ? ['#ff3df0', '#3ef3ff', '#ffe14d', '#7dff6a'][i] : COL[i] }, L));
      /* right: notes climbing from the bottom; a chord and a crescendo among them */
      const Rk = up === 4 ? { kind: 'chord', i: 0 } : up === 8 ? { kind: 'rise', i: 2 } : { kind: 'note', n: up < 4 ? up : up < 8 ? up - 1 : up - 2 };
      out.push(Object.assign({ side: 1, x: W - 6 - w, y, w, h: th, id: 'sr' + i, col: COL[(up * 3) % COL.length] }, Rk)); }
    S.tiles = out; }
  const at = p => S && S.tiles.find(t => p.x >= t.x - 3 && p.x <= t.x + t.w + 3 && p.y >= t.y - 2 && p.y <= t.y + t.h + 2);
  const sp = t => { const cs = { v: 'rhodes', a: 'bell', c: 'rhodes' }; if (t.kind === 'note') return { kind: 'n', v: cs.v, pat: ['0...', '2.4.', '4...', '7.4.'][t.n % 4].repeat(4), oct: Math.floor(t.n / 5), gain: .5 };
    if (t.kind === 'chord') return { kind: 'c', v: cs.c, pat: 'x...x...x...x...', gain: .55 }; if (t.kind === 'rise') { const sh = RISE[t.i % 4]; return { kind: 'n', v: cs.a, pat: (sh.join('.') + '................').slice(0, 16), oct: 1, gain: .45 }; } return null; };
  function play(t, slid) { const def = store.get('mus_groove', 'funk'); S.fl[t.id] = 1; JAM.press(t.id);
    if (t.kind === 'part') { if (!slid) MUS.layer(t.i, def); return; }
    if (t.kind === 'mod') { if (!slid) MUS.modToggle(t.m); return; }
    if (t.kind === 'loop') { if (slid) return; const s2 = Object.assign({}, LOOPS[t.i % LOOPS.length]); if (!KIT[s2.v]) s2.v = 'rhodes'; MUS.riff('jst' + t.id, def, s2); return; }
    if (t.kind === 'note') { const d = t.n % 5, o = Math.floor(t.n / 5); MUS.hit(4 + d, def, 'rhodes', o, 'st' + t.id, 1.2); }
    else if (t.kind === 'chord') MUS.chordHere('rhodes', { roll: !!slid, gain: 1.1, fk: 'st' + t.id });
    else if (t.kind === 'rise') { if (slid) return; MUS.rise(t.i % 5, 0, 'bell', RISE[t.i % 4], def, 'st' + t.id); } }
  const isOn = t => t.kind === 'part' ? MUS.layerOn(t.i) : t.kind === 'mod' ? MUS.modOn(t.m) : t.kind === 'loop' ? MUS.riffOn('jst' + t.id) : !!S.latch[t.id];
  /* touches: a tile plays at once; sliding along plays each tile crossed; holding one still for 0.75 s keeps it going */
  function down(p, id) { if (!active()) return false; if (JAM.touch(p)) { S.ptr[id] = { none: true }; return true; } const t = at(p); if (!t) return false;
    play(t, false); S.ptr[id] = { t: t.id, p0: p, moved: false, hold: sp(t) ? performance.now() : 0 }; buzz(6); return true; }
  function move(p, id) { const P = S && S.ptr[id]; if (!P || P.none) return; if (!P.moved && Math.hypot(p.x - P.p0.x, p.y - P.p0.y) < 14) return; P.moved = true; P.hold = 0;
    const t = at(p); if (t && t.id !== P.t) { play(t, true); P.t = t.id; buzz(3); } }
  function up(id) { if (S) delete S.ptr[id]; }
  const owns = id => !!(S && S.ptr[id]);
  function step(dt) { if (!active()) return; JAM.tick(dt); for (const k in S.fl) S.fl[k] = Math.max(0, S.fl[k] - dt * 3);
    const now = performance.now(); for (const id in S.ptr) { const P = S.ptr[id]; if (P.hold && now - P.hold > 750) { P.hold = 0; const t = S.tiles.find(q => q.id === P.t), s2 = t && sp(t); if (s2) { const on = MUS.riff('jlt' + t.id, store.get('mus_groove', 'funk'), s2); if (on) S.latch[t.id] = 1; else delete S.latch[t.id]; buzz(14); } } } }
  function draw(c) { if (!active()) return; JAM.draw(c, (G.hudY || 64) - 2);
    S.tiles.forEach(t => { const on = isOn(t), fl = S.fl[t.id] || 0; c.save(); c.globalAlpha = .86; c.fillStyle = on ? t.col : 'rgba(18,14,34,.7)'; rr(c, t.x, t.y, t.w, t.h, 8); c.fill();
      c.globalAlpha = 1; c.strokeStyle = t.col; c.lineWidth = on ? 2.5 : 1.5; c.stroke(); if (fl > .02) { c.globalAlpha = fl * .6; c.fillStyle = t.col; c.fill(); c.globalAlpha = 1; }
      const mx = t.x + t.w / 2, my = t.y + t.h / 2, r = Math.min(t.w, t.h) * .26; c.strokeStyle = on ? '#14101f' : t.col; c.fillStyle = c.strokeStyle; c.lineWidth = Math.max(1.5, r * .22); c.lineCap = 'round'; c.beginPath();
      if (t.kind === 'loop' || t.kind === 'mod') { c.arc(mx, my, r, -.4, TAU - 1.2); c.stroke(); if (t.kind === 'mod') { c.beginPath(); c.arc(mx, my, r * .3, 0, TAU); c.fill(); } }
      else if (t.kind === 'rise') { c.moveTo(mx - r, my + r * .6); c.lineTo(mx - r * .33, my + r * .6); c.lineTo(mx - r * .33, my); c.lineTo(mx + r * .33, my); c.lineTo(mx + r * .33, my - r * .6); c.lineTo(mx + r, my - r * .6); c.stroke(); }
      else if (t.kind === 'chord') { [-1, 0, 1].forEach(d => { c.moveTo(mx - r, my + d * r * .5); c.lineTo(mx + r, my + d * r * .5); }); c.stroke(); }
      else if (t.kind === 'part') { const ic = [() => { c.arc(mx, my, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(mx, my, r * .35, 0, TAU); c.fill(); }, () => { c.arc(mx, my, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(mx, my, r * .45, 0, TAU); c.fill(); },
        () => { [-1, 0, 1].forEach(k => { c.beginPath(); c.ellipse(mx - k * r * .25, my - k * r * .55, r * .36, r * .26, -.3, 0, TAU); c.fill(); }); }, () => { c.ellipse(mx - r * .3, my + r * .5, r * .38, r * .28, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(mx + r * .05, my + r * .45); c.lineTo(mx + r * .05, my - r); c.lineTo(mx + r * .7, my - r * .6); c.stroke(); }][t.i]; ic(); }
      else { c.arc(mx, my, r * .28, 0, TAU); c.fill(); }
      c.restore(); }); }
  /* when the game's own round ends during a jam, a new round starts instead (the jam ends only after Wrap up) */
  function endRound(r) { if (!active() || JAM.wrapping) return false; S.round++; toast(`${r && r.head ? r.head + ' · ' : ''}new round, the jam goes on`, 2200); setTimeout(() => { if (active()) { G.cur.start(G); G.cur.lay && G.cur.lay(); } }, 900); return true; }
  return { ON, enabled, active, start, stop, lay, down, move, up, owns, step, draw, endRound };
})();
