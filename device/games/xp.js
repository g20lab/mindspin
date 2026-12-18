/* ======================= XP: the shared kit for FidgetSpin experiences (founder, 18 Dec 2026) =======================
   FidgetSpin › collection › experience. Eight collections: Classic, Multi-mechanism and Kaleidoscopes (playable now), and
   Instruments, Nature, Architecture, Sports and Cosmos (18 experiences each, built in later phases; hidden until ready).
   This kit is deliberately small: it shares *functionality*, never a look. Each experience draws itself however it likes
   (a WebGL shader, a 2D canvas, layered photographs, three.js) and takes only the parts below that it needs:

     XP.collection / XP.experience / XP.visible   the registry the MindSpin wheel reads (device/spinnav.js)
     XP.quality(key)      resolution that starts sharp (up to the phone's native pixels) and only steps down for sustained
                          slowness, remembered per experience, climbing back carefully when there is room
     XP.motion(profile)   smoothed, re-levelled phone motion read as rotation, gravity, wind, perspective, light or fold;
                          each experience picks its own; everything still plays by touch when motion is off or refused
     XP.voicer(o)         touch → notes: one note per element entered, a guard against machine-gun retriggers on slow
                          slides, and release when the finger leaves (no stuck notes)
     XP.layers(list)      photographic or painted layers with depth: parallax from motion and touch, zoom per layer,
                          loaded lazily by URL (the offline platform stores them), with credits kept beside each
     XP.particles(n)      a fixed pool of particles (no garbage while playing)
     XP.springs()         tiny spring/point physics for things that sway, bounce and settle
     XP.credits(col)      where every picture came from and the right to use it (see platform/offline/collections.md)

   It lives inside the games block, so experiences run in the games host (wheel.js) and get Home, the music panel, the loop
   pedal and the Jam frame like every game. Nothing here starts on its own: an experience calls what it uses in its start(),
   and stop() of the host frees it. */
const XP = (() => {
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------------- the registry ---------------- */
  const COLS = [], CI = {};
  /* c: { id, n, full, ic, hue, pics, ready (default true), order } — a collection shows on the wheel only when it is ready
     AND holds at least one ready experience (or is one of the original families, which bring their own entries) */
  function collection(c) { if (CI[c.id]) return Object.assign(CI[c.id], c); const x = Object.assign({ ready: true, items: [], order: COLS.length }, c); COLS.push(x); CI[c.id] = x; return x; }
  /* e: { id, n, ic, hue, pics, open(), ready (default true), credits: [...] } */
  function experience(cid, e) { const c = CI[cid] || collection({ id: cid, n: cid, ready: false }); const x = Object.assign({ ready: true }, e); const i = c.items.findIndex(y => y.id === x.id); if (i >= 0) c.items[i] = x; else c.items.push(x); return x; }
  const visible = () => COLS.filter(c => c.ready !== false && (c.own || c.items.some(e => e.ready !== false))).sort((a, b) => a.order - b.order);
  const items = cid => ((CI[cid] || {}).items || []).filter(e => e.ready !== false);

  /* ---------------- quality: sharp first, steps down only for sustained slowness ----------------
     scale = device pixels per CSS pixel the experience renders at. Native is the phone's own (3 on most iPhones); the floor
     keeps at least one device pixel per CSS pixel. A window is 40 drawn frames (or 0.6 s, if frames are very slow). Two slow
     windows in a row (median frame slower than ~48 fps) step down 12%, or 28% when it is far too slow (under 20 fps);
     one slow frame or a hiccup never does. Climbing back needs six smooth windows and
     never goes above a level that was too slow in the last 20 s, so it doesn't see-saw. What each experience settles at is
     remembered on this phone (it starts there next time, and tries a little higher). */
  function quality(key, o = {}) {
    const dpr = () => Math.max(1, Math.min(o.max || 3, devicePixelRatio || 1));
    const floor = () => Math.max(1, Math.min(dpr(), o.min || dpr() * .4));
    const saved = store.get('xpq_' + key, null);
    const q = { key, scale: saved ? cl(saved * 1.06, floor(), dpr()) : dpr(), ft: [], acc: 0, slow: 0, good: 0, ceil: Infinity, ceilT: 0, changed: false, log: [] };
    q.frame = dt => { q.changed = false; if (!(dt > 0) || dt > 2 || document.hidden) return false;   /* a tab switch or a lock screen is not a slow phone */
      q.ft.push(dt); q.acc += dt; if (q.ft.length < 40 && !(q.acc >= .6 && q.ft.length >= 3)) return false;
      const s = q.ft.slice().sort((a, b) => a - b), med = s[s.length >> 1]; q.ft = []; q.acc = 0;
      const now = performance.now(); if (now - q.ceilT > 20000) q.ceil = Infinity;
      if (med > .0208) { q.good = 0; if (++q.slow >= 2 && q.scale > floor() + .01) { q.ceil = q.scale; q.ceilT = now; q.scale = Math.max(floor(), q.scale * (med > .05 ? .72 : .88)); q.slow = 0; q.changed = true; } }
      else { q.slow = 0; if (med < .0178 && ++q.good >= 6 && q.scale < dpr() - .01) { const up = Math.min(dpr(), q.scale * 1.07); if (up < q.ceil * .985) { q.scale = up; q.changed = true; } q.good = 0; } }
      if (q.changed) { q.log.push([Math.round(now), +q.scale.toFixed(2)]); if (q.log.length > 20) q.log.shift(); store.set('xpq_' + key, +q.scale.toFixed(3)); }
      return q.changed; };
    q.reset = () => { q.ft = []; q.acc = 0; q.slow = 0; q.good = 0; };
    q.native = dpr; q.floor = floor;
    return q; }

  /* ---------------- motion profiles ----------------
     read(dt) gives { x, y } tilt (-1..1 from the level you set, ±24°), smoothed, with a small dead zone so a resting hand
     doesn't drift, and { spin } the turning rate. Profiles shape it: rotation (turn with tilt), gravity (a vector that points
     down), wind (sideways push that gusts), perspective (look around a scene), light (where the light comes from), fold
     (how far geometry folds, from how far the phone leans). recenter() takes the current hold as level. */
  function motion(profile = 'rotation', o = {}) {
    const sm = o.smooth || 6, dead = o.dead == null ? .05 : o.dead, gain = o.gain || 1;
    const m = { profile, x: 0, y: 0, spin: 0, gx: 0, gy: 1, wind: 0, fold: 0, on: () => !!MO.seen && !MO.denied };
    const dz = v => Math.abs(v) < dead ? 0 : (v - Math.sign(v) * dead) / (1 - dead);
    m.read = dt => { if (!m.on()) { const k = 1 - Math.exp(-dt * 3); m.x -= m.x * k; m.y -= m.y * k; m.spin = 0; return m; }
      const k = 1 - Math.exp(-dt * sm), tx = cl(dz(MO.tx) * gain, -1, 1), ty = cl(dz(MO.ty) * gain, -1, 1);
      const px = m.x; m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.spin = (m.x - px) / Math.max(.008, dt);
      if (profile === 'gravity') { const a = Math.atan2(m.x, 1 - Math.abs(m.y) * .5); m.gx = Math.sin(a); m.gy = Math.cos(a); }
      if (profile === 'wind') m.wind = m.x + Math.sin(performance.now() / 1300) * .08 * Math.abs(m.x);
      if (profile === 'fold') m.fold = cl(Math.hypot(m.x, m.y), 0, 1);
      return m; };
    m.recenter = () => { try { recenter(); } catch (e) {} m.x = m.y = m.spin = 0; };
    m.ask = cb => { try { motionAsk(ok => { if (ok) m.recenter(); cb && cb(ok); }); } catch (e) { cb && cb(false); } };
    return m; }

  /* ---------------- touch → notes ----------------
     touch(id, key, play): a finger (id) is over a playable element (key). It plays when the finger enters a new element, not
     again while it stays (unless o.repeat ms passes for tremolo instruments); rapid back-and-forth over a border is held off
     by o.gap ms. release(id) when the finger lifts or is cancelled: anything it was holding stops. */
  function voicer(o = {}) {
    const gap = o.gap || 65, F = {};
    return { touch(id, key, play, hold) { const now = performance.now(), f = F[id] || (F[id] = { key: null, t: 0, stop: null });
        if (f.key === key && !(o.repeat && now - f.t > o.repeat)) return false; if (now - f.t < gap && f.key != null) return false;
        if (f.stop) { try { f.stop(); } catch (e) {} f.stop = null; } f.key = key; f.t = now; try { const r = play(); if (hold && typeof r === 'function') f.stop = r; } catch (e) {} return true; },
      release(id) { const f = F[id]; if (f && f.stop) try { f.stop(); } catch (e) {} delete F[id]; },
      releaseAll() { Object.keys(F).forEach(k => this.release(k)); }, held: () => Object.keys(F).length }; }

  /* ---------------- layered pictures with depth ----------------
     list: [{ src, depth (0 = far, 1 = near), scale, x, y, blend, alpha, credit }]. Pictures load by URL when first drawn
     (the offline platform serves them once downloaded). draw(c, W, H, look) paints them back to front with parallax from
     look = { x, y } (motion or touch) and zoom per layer; a picture that hasn't arrived is skipped, never a broken box. */
  function layers(list) {
    const L = list.map(l => Object.assign({ depth: .5, scale: 1, x: 0, y: 0, alpha: 1, blend: 'source-over', img: null, ok: false }, l));
    const load = l => { if (l.img) return; l.img = new Image(); l.img.decoding = 'async'; l.img.onload = () => { l.ok = true; }; l.img.onerror = () => { l.bad = true; }; l.img.src = l.src; };
    return { L, preload() { L.forEach(load); }, ready: () => L.every(l => l.ok || l.bad),
      draw(c, W, H, look = { x: 0, y: 0 }, zoom = 1) { L.slice().sort((a, b) => a.depth - b.depth).forEach(l => { load(l); if (!l.ok) return;
        const iw = l.img.naturalWidth, ih = l.img.naturalHeight, cover = Math.max(W / iw, H / ih) * l.scale * (1 + (zoom - 1) * (.35 + .65 * l.depth));
        const par = 18 + 60 * l.depth, dx = (W - iw * cover) / 2 + l.x * W - look.x * par, dy = (H - ih * cover) / 2 + l.y * H - look.y * par;
        c.save(); c.globalAlpha = l.alpha; c.globalCompositeOperation = l.blend; c.drawImage(l.img, dx, dy, iw * cover, ih * cover); c.restore(); }); },
      credits: () => L.filter(l => l.credit).map(l => l.credit), free() { L.forEach(l => { if (l.img) { l.img.src = ''; l.img = null; l.ok = false; } }); } }; }

  /* ---------------- particles: a fixed pool ---------------- */
  function particles(n = 256) {
    const P = []; for (let i = 0; i < n; i++) P.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, s: 1, hue: 0 });
    let next = 0;
    return { P, emit(o) { const p = P[next]; next = (next + 1) % n; Object.assign(p, { on: true, vx: 0, vy: 0, life: 0, max: 1, s: 1, hue: 0 }, o); return p; },
      step(dt, f) { for (const p of P) { if (!p.on) continue; p.life += dt; if (p.life >= p.max) { p.on = false; continue; } if (f) f(p, dt); p.x += p.vx * dt; p.y += p.vy * dt; } },
      each(f) { for (const p of P) if (p.on) f(p); }, live: () => P.reduce((a, p) => a + (p.on ? 1 : 0), 0), clear() { P.forEach(p => { p.on = false; }); } }; }

  /* ---------------- springs: points joined by springs, gravity and damping, for things that sway and settle ---------------- */
  function springs(o = {}) {
    const pts = [], sp = [], g = { x: 0, y: o.gy == null ? 0 : o.gy }, damp = o.damp == null ? 2.2 : o.damp;
    return { pts, sp, g, point(x, y, fixed = false, m = 1) { const p = { x, y, vx: 0, vy: 0, fixed, m }; pts.push(p); return p; },
      link(a, b, k = 60, len) { sp.push({ a, b, k, len: len == null ? Math.hypot(b.x - a.x, b.y - a.y) : len }); },
      push(p, fx, fy) { p.vx += fx / p.m; p.vy += fy / p.m; },
      step(dt) { dt = Math.min(dt, 1 / 30); const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
        for (let s = 0; s < n; s++) { for (const q of sp) { const dx = q.b.x - q.a.x, dy = q.b.y - q.a.y, d = Math.hypot(dx, dy) || 1e-6, f = q.k * (d - q.len) / d;
            if (!q.a.fixed) { q.a.vx += dx * f * h / q.a.m; q.a.vy += dy * f * h / q.a.m; } if (!q.b.fixed) { q.b.vx -= dx * f * h / q.b.m; q.b.vy -= dy * f * h / q.b.m; } }
          const k = Math.exp(-damp * h); for (const p of pts) { if (p.fixed) continue; p.vx = (p.vx + g.x * h) * k; p.vy = (p.vy + g.y * h) * k; p.x += p.vx * h; p.y += p.vy * h; } } } }; }

  /* ---------------- credits: where each picture came from, and the right to use it ----------------
     Every photograph or recording an experience ships is listed in docs/preview/xp/<collection>/credits.json (the build
     refuses a file that isn't listed, device/offline/make.py). use: 'ok' cleared for a paid app, 'review' not yet: an
     asset marked review can be used while developing but the build won't let it into a release. */
  const CRED = {};
  function credits(cid, list) { if (list) CRED[cid] = list; return CRED[cid] || []; }

  /* the five collections still to come, registered now and hidden until their content is ready (founder, 18 Dec 2026).
     Instruments is the next phase; its experiences will join with XP.experience('instruments', {...}). */
  [['instruments', 'Instruments', 'Instruments you play by touch and motion', '#ffb86b'],
    ['nature', 'Nature', 'Living, natural worlds', '#7bd88f'],
    ['architecture', 'Architecture', 'Folding cities and impossible buildings', '#d7b98e'],
    ['sports', 'Sports', 'Athletic movement, choreography and physics', '#5ec8ff'],
    ['cosmos', 'Cosmos', 'Galaxies, nebulae and stars', '#a58cff']].forEach(([id, n, full, hue], i) => collection({ id, n, full, hue, ready: false, order: 10 + i, ic: 'i:gkscope' }));

  return { collection, experience, visible, items, get: id => CI[id], all: () => COLS.slice(), quality, motion, voicer, layers, particles, springs, credits };
})();
