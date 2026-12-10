/* ======================= Jam: the challenge mode any music game can switch on =======================
   Build a song, score it, then race the clock to take it apart.
   · Building: the first time you play a key, +10; playing it again, +1. Everything left playing (beat parts, loops and held
     keys, beat-changers) earns points every bar, 5 each, so a fuller song climbs faster. Music left running in the game's
     other skins counts too: two skins ×1.5, three ×2.
   · Wrapping up: tap Wrap up and pick 1, 2, 3 or 5 minutes. Everything still playing glows; switch it all off, in every skin,
     before the clock runs out for the bonus (×3, ×2, ×1.5, ×1.2). Run out of time and you keep what you built, without it.
   A game opts in with JAM.attach({ id, others(), clear() }) and calls JAM.press(id) when a key is played, JAM.tick(dt) every
   frame, JAM.draw(c, y) for the strip, and JAM.touch(p) first in its touch handling. */
const JAM = (() => {
  const LIM = [[1, 3], [2, 2], [3, 1.5], [5, 1.2]];
  let J = null;
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const others = () => (J && J.cfg.others ? J.cfg.others() : []);   /* running counts in the game's other skins */
  const here = () => MUS.running();
  const total = () => here() + others().reduce((a, b) => a + b, 0);
  const skinsLive = () => (here() > 0 ? 1 : 0) + others().filter(n => n > 0).length;
  const mult = () => [1, 1, 1.5, 2, 2.5][Math.min(4, skinsLive())];
  function attach(cfg) { J = { cfg, score: 0, seen: new Set(), barT: 0, wrap: null, pick: false, flash: 0, best: +store.get('jam_best_' + cfg.id, 0) || 0, ui: [] }; }
  function detach() { J = null; }
  const on = () => !!J;
  function press(id) { if (!J || (J.wrap && J.wrap.done)) return; if (J.wrap) return;   /* while wrapping up, keys only switch things off */
    if (!J.seen.has(id)) { J.seen.add(id); J.score += 10 * mult(); J.flash = 1; } else J.score += 1; }
  function tick(dt) { if (!J) return; J.flash = Math.max(0, J.flash - dt * 2);
    const bar = B.on ? 240 / B.bpm : 2.2; J.barT += dt;
    if (!J.wrap && J.barT >= bar) { J.barT -= bar; const n = total(); if (n) { J.score += n * 5 * mult(); J.flash = Math.max(J.flash, .5); } }
    if (J.wrap && !J.wrap.done) { J.wrap.left -= dt; const n = total();
      if (n === 0) finish(true); else if (J.wrap.left <= 0) finish(false); } }
  function wrapUp(k) { if (!J) return; const [min, x] = LIM[k]; J.wrap = { min, x, left: min * 60, start: total(), done: false }; J.pick = false; toast(`Switch everything off in ${min} minute${min > 1 ? 's' : ''}`, 2200); }
  function finish(won) { const w = J.wrap; w.done = true; const base = Math.round(J.score), final = won ? Math.round(base * w.x) : base;
    const key = 'jam_best_' + J.cfg.id + '_' + w.min, best = +store.get(key, 0) || 0; if (final > best) store.set(key, final);
    if (final > J.best) { J.best = final; store.set('jam_best_' + J.cfg.id, final); }
    if (J.cfg.clear) J.cfg.clear();
    G.end({ head: fmt(final) + ' jam points', sub: won ? `All off with ${Math.ceil(w.left)} s to spare · ×${w.x} bonus` : `Time ran out · ${total()} still playing · no bonus`, score: final }); }
  /* the strip: score, how many things are playing (and in how many skins), and the Wrap up button or the clock */
  function draw(c, y, o) { if (!J) return; o = o || {}; const W = G.W, x0 = o.x0 || 8, w = o.w || W - 16, h = 38, n = total(), sk = skinsLive(); J.ui = [];
    c.save(); c.fillStyle = 'rgba(12,10,24,.72)'; rr(c, x0, y, w, h, h / 2); c.fill(); c.strokeStyle = J.wrap ? '#ff5d73' : 'rgba(255,225,77,.6)'; c.lineWidth = 1.5; c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#ffe14d'; c.font = `800 ${16 + J.flash * 3}px ${G.font}`; c.fillText(fmt(J.score), x0 + 16, y + h / 2 + 1);
    if (w > 250) { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `700 12px ${G.font}`; c.fillText(`${n} playing${sk > 1 ? ` · ${sk} skins ×${mult()}` : ''}`, x0 + 16 + Math.max(60, c.measureText(fmt(J.score)).width * 1.4 + 8), y + h / 2 + 1); }
    const bw = w > 250 ? 104 : 92, bx = x0 + w - bw - 4, by = y + 4, bh = h - 8;
    if (J.wrap) { const s = Math.max(0, Math.ceil(J.wrap.left)); c.fillStyle = s < 15 ? '#ff5d73' : '#ffffff'; c.font = `800 16px ${G.font}`; c.textAlign = 'right'; c.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, x0 + w - 16, y + h / 2 + 1); }
    else { c.fillStyle = '#ffe14d'; rr(c, bx, by, bw, bh, bh / 2); c.fill(); c.fillStyle = '#1b1238'; c.font = `800 13px ${G.font}`; c.textAlign = 'center'; c.fillText('Wrap up', bx + bw / 2, by + bh / 2 + 1); J.ui.push({ k: 'wrap', x: bx, y: by, w: bw, h: bh }); }
    c.restore();
    if (J.pick) { const py = y + h + 8, pw = (W - 16 - 30) / 4; LIM.forEach(([min, x], i) => { const bx2 = 8 + 6 + i * (pw + 6); c.fillStyle = '#2a1f55'; rr(c, bx2, py, pw, 52, 12); c.fill(); c.strokeStyle = '#ffe14d'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 15px ${G.font}`; c.fillText(`${min} min`, bx2 + pw / 2, py + 19); c.fillStyle = '#ffe14d'; c.font = `700 12px ${G.font}`; c.fillText(`×${x} bonus`, bx2 + pw / 2, py + 37); J.ui.push({ k: 'lim', i, x: bx2, y: py, w: pw, h: 52 }); }); } }
  function touch(p) { if (!J) return false; const u = J.ui.find(q => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h); if (!u) { if (J.pick) { J.pick = false; return true; } return false; }
    if (u.k === 'wrap') { if (total() === 0) { toast('Play something first: there is nothing to switch off', 2000); return true; } J.pick = !J.pick; buzz(8); return true; }
    if (u.k === 'lim') { wrapUp(u.i); buzz(12); return true; } return false; }
  return { attach, detach, on, press, tick, draw, touch, get score() { return J ? J.score : 0; }, get wrapping() { return !!(J && J.wrap); } };
})();
