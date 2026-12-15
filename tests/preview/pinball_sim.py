"""Pinball physics check: plays the table with a simple flipper bot, much faster than real time, and reports what the ball
reached (ramps, scoop, drops, comet, spinner, captive, orbits, bumpers), drains, and any ball that got stuck.
Usage: python3 tests/preview/pinball_sim.py [seconds=600] [mode=0] [tables=0,1,2,3,4]"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
secs = int(sys.argv[1]) if len(sys.argv) > 1 else 600; mode = int(sys.argv[2]) if len(sys.argv) > 2 else 0; tables = sys.argv[3].split(',') if len(sys.argv) > 3 else ['0', '1', '2', '3', '4']
BOT = r"""(([secs, mode]) => { const P = __gx.list.find(g => g.id === 'pinball'), G = __gx.G; G.gm = mode; G.mode = 'touch'; P.start(G); const t = P.test;
  const S = { t: 0, drains: 0, stuck: [], hits: {}, heat: {}, balls: 0, maxBalls: 1, games: 1 }, hit = k => S.hits[k] = (S.hits[k] || 0) + 1;
  const W = t.T; let rel = [0, 0], still = new Map(), last = {}; const dt = 1 / 60;
  const wrap = (o, k, f) => { const g0 = o[k]; o[k] = function () { f.apply(this, arguments); return g0.apply(this, arguments); }; };
  for (let n = 0; n < secs * 60; n++) { const st = t.st, T = t.T; if (!st) break;
    if (st.over) { S.games++; P.start(G); continue; }
    if (t.waiting()) { t.launch(Math.random()); }
    for (const f of T.fl) { const b = st.balls.find(b => !b.ramp && !b.hold && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 24 && b.vy > -50 && b.y < f.y + 30 && b.y > f.y - 60);
      if (b && !f.held && Math.random() < .5) { t.flip(f.side, true); rel[f.side] = .18 + Math.random() * .15; } }
    rel = rel.map((r, s) => { if (r > 0 && r - dt <= 0) t.flip(s, false); return r - dt; });
    const pre = { r: st.ramps, c: st.comets, j: st.jackpot, m: st.mission, l: st.locks, moon: st.moon, sp: st.spins, sc: st.sc, d5: T.drops5.filter(q => q.down).length, d3: T.drops3.filter(q => q.down).length, k: st.kickLit, bf: T.bump.map(q => q.fl), pl: T.planet.fl, sh: T.scoop.fl, o: st.orbit };
    P.step(dt); S.t += dt; S.maxBalls = Math.max(S.maxBalls, st.balls.length);
    if (st.ramps > pre.r) hit('ramp' + (T.ramps.findIndex(R => R.fl > .95))); if (st.comets > pre.c) hit('comet'); if (st.moon > pre.moon) hit('moon'); if (st.spins > pre.sp) hit('spin');
    if (T.drops5.filter(q => q.down).length > pre.d5) hit('drop5'); if (T.drops3.filter(q => q.down).length > pre.d3) hit('drop3'); if (pre.k && !st.kickLit) hit('kickback');
    T.bump.forEach((q, i) => { if (q.fl > .99 && pre.bf[i] < .99) hit('bump' + i); }); if (T.planet.fl > .99 && pre.pl < .99) hit('planet'); if (T.scoop.fl > .99 && pre.sh < .99) hit('scoop');
    if (st.locks > pre.l) hit('lock'); if (st.mission > pre.m) hit('mission' + pre.m); if (st.mball) hit('multiballFrames');
    if (st.balls.length === 0 || st.over) S.drains++;
    st.balls.forEach((b, i) => { const k = Math.floor(b.x / 25) + ',' + Math.floor(b.y / 25); if (!b.inLane && !b.ramp && !b.hold) S.heat[k] = (S.heat[k] || 0) + 1;
      const sp = Math.hypot(b.vx, b.vy); const key = i; if (!b.inLane && !b.ramp && !b.hold && sp < 25) { const v = (still.get(key) || 0) + dt; still.set(key, v); if (v > 3) { S.stuck.push([Math.round(b.x), Math.round(b.y)]); b.vy -= 600; b.vx += 200; still.set(key, 0); } } else still.set(key, 0); });
  }
  S.score = t.st.sc; S.searches = t.st.searches; S.searchAt = t.st.searchAt; S.heat = Object.entries(S.heat).sort((a, b) => b[1] - a[1]).slice(0, 6); return S; })"""
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    for tb in tables:
        pg.evaluate(f"localStorage.setItem('ms_pin_table','{tb}')"); pg.evaluate("__gx.open('pinball',{direct:true})"); pg.wait_for_timeout(400)
        r = pg.evaluate(BOT, [secs, mode]); r['table'] = pg.evaluate("__gx.list.find(g=>g.id==='pinball').test.T.def.id")
        print(json.dumps(r, indent=None)[:1500]); pg.evaluate("__gx.close()")
    print('errors', errs[:3])
    b.close()
