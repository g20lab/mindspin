"""Collection tables (PINPRO engine) physics check: a flipper bot plays one table much faster than real time and reports
every event the table saw (bumpers, ramps, holes, wormholes, wells, rotors, banks, missions, multiballs…), drains by route,
ball searches, balls that got stuck and balls that escaped the cabinet.
Usage: python3 tests/preview/pro_sim.py <table id> [seconds=600] [mode=0] [ball=0|1] [diff=1] [mission=-1]"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
A = sys.argv; tid = A[1] if len(A) > 1 else 'nebula'; secs = int(A[2]) if len(A) > 2 else 600; mode = int(A[3]) if len(A) > 3 else 0; ball = A[4] if len(A) > 4 else '0'; diff = int(A[5]) if len(A) > 5 else 1; mi = int(A[6]) if len(A) > 6 else -1
BOT = r"""(([secs, mode, diff, mi]) => { const P = __gx.list.find(g => g.id === 'pinball'), G = __gx.G; G.gm = mode; G.diff = diff; G.mode = 'touch'; P.start(G); let R = P.test.pro; if (!R) return { error: 'pro engine not active' };
  const S = { t: 0, stuck: [], ev: {}, maxBalls: 1, games: 1, drains: {}, missions: [], heat: {} }, hit = k => S.ev[k] = (S.ev[k] || 0) + 1;
  const hook = () => { const TD = R.TD, on0 = TD.on; if (TD._hooked) return; TD._hooked = 1; TD.on = (ev, o, b, E) => { const id = o && (o.id || (o.ro && o.ro.id) || (o.R && o.R.id)); hit(ev + (id && typeof id === 'string' ? ':' + id : typeof o === 'string' ? ':' + o : '')); if (ev === 'missionDone') S.missions.push(Math.round(S.t) + 's ' + R.st.mi); return on0 ? on0.call(TD, ev, o, b, E) : undefined; }; };
  hook(); if (mi >= 0) R.beginMission(mi);
  let rel = {}, still = new Map(); const dt = 1 / 60;
  for (let n = 0; n < secs * 60; n++) { const st = R.st, T = R.T; if (!st) break;
    if (st.over) { S.games++; P.start(G); R = P.test.pro; hook(); if (mi >= 0) R.beginMission(mi); continue; }
    if (R.waiting()) R.launch(Math.random());
    for (const f of T.fl) { const b = st.balls.find(b => b.lv === f.lv && !b.ramp && !b.hold && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 26 && b.vy > -60 && b.y > f.y - 70 && b.y < f.y + 30);
      if (b && !f.held && Math.random() < .45) { R.flip(f.side, true); rel[f.side] = .16 + Math.random() * .15; } }
    for (const s of [0, 1]) if (rel[s] > 0) { rel[s] -= dt; if (rel[s] <= 0) R.flip(s, false); }
    st.balls.forEach(b => { (b._h = b._h || []).push(Math.round(b.x) + ',' + Math.round(b.y)); if (b._h.length > 120) b._h.shift(); }); const before = st.balls.slice(); const dl0 = (st.drainLog || []).length; P.step(dt); before.filter(b => !st.balls.includes(b) && b.y > 900).forEach(b => { if ((S.paths = S.paths || []).length < 6) S.paths.push(b._h.filter((q, i) => i % 10 === 0).join(' ')); }); S.t += dt; (st.drainLog || []).slice(dl0).forEach(d => { S.drains[d.via] = (S.drains[d.via] || 0) + 1; const zz = d.x > 195 && d.x < 280 ? 'centre' : 'side'; if (zz === 'side' && (S.sideT = S.sideT || []).length < 4) S.sideT.push(JSON.stringify(st.balls.concat([]).length) + ' ' + (d.path || '')); S.zone = S.zone || {}; S.zone[zz] = (S.zone[zz] || 0) + 1; const k = d.via + '<' + d.src; S.drains[k] = (S.drains[k] || 0) + 1; }); S.maxBalls = Math.max(S.maxBalls, st.balls.length);
    st.balls.forEach((b, i) => { if (!b.ramp && !b.hold && b.lv === 0) { if (b.y > 850 && !(b._x850 >= 0)) b._x850 = b.x; if (b.y < 800) b._x850 = undefined; if (b.y > T.drainY - 2 && !b._cnt) { b._cnt = 1; const k = b._x850 < T.fl[0].x + 5 ? 'L-outlane' : b._x850 > T.fl[T.fl.length > 1 ? 1 : 0].x - 5 ? 'R-outlane' : 'centre'; S.route = S.route || {}; S.route[k] = (S.route[k] || 0) + 1; } }
      if (!b.inLane && !b.ramp && !b.hold) { const k = b.lv + ':' + Math.floor(b.x / 25) * 25 + ',' + Math.floor(b.y / 25) * 25; S.heat[k] = (S.heat[k] || 0) + 1; }
      const sp = Math.hypot(b.vx, b.vy); if (!b.inLane && !b.ramp && !b.hold && sp < 25) { const v = (still.get(i) || 0) + dt; still.set(i, v); if (v > 3) { S.stuck.push([Math.round(b.x), Math.round(b.y), b.lv]); b.vy -= 600; b.vx += 200; still.set(i, 0); } } else still.set(i, 0);
      if (!b.ramp && !b.hold && (b.x < 0 || b.x > 500 || b.y < -40 || Number.isNaN(b.x))) S.escaped = (S.escaped || []).concat([[Math.round(b.x), Math.round(b.y), b.lv]]); }); }
  const st = R.st; S.score = st.sc; S.mi = st.mi; S.searches = st.searches || 0; S.route = S.route || {}; S.zone = S.zone || {}; S.heat = Object.entries(S.heat).sort((a, b) => b[1] - a[1]).slice(0, 8); S.t = Math.round(S.t); S.ev = Object.fromEntries(Object.entries(S.ev).sort()); return S; })"""
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    import re, os; ids = re.findall(r"^  \{ id: '(\w+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../device/games/pintables.js')).read(), re.M); ti = ids.index(tid) if tid in ids else -1
    if ti < 0: print('no table', tid); sys.exit(1)
    pg.evaluate("([i, b]) => { localStorage.setItem('ms_pin_table', String(i)); localStorage.setItem('ms_pin_ball', b); }", [ti, ball])
    pg.evaluate("__gx.open('pinball',{direct:true})"); pg.wait_for_timeout(400)
    r = pg.evaluate(BOT, [secs, mode, diff, mi])
    print(json.dumps(r, indent=None))
    pg.evaluate("__gx.close()")
    print('errors', errs[:5])
    b.close()
