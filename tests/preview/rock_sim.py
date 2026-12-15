"""Rock Arena physics check: a flipper bot plays the table much faster than real time and reports which toys it reached
(ramps, riser, drums, cymbals, stage, Pyro Pit, trapdoor, amps, Spotlight…), the concert stages it got through, drains,
multiballs, ball searches and any ball that got stuck (per level).
Usage: python3 tests/preview/rock_sim.py [seconds=600] [mode=0] [ball=0|1] [diff=1] [startStage=0]"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
A = sys.argv; secs = int(A[1]) if len(A) > 1 else 600; mode = int(A[2]) if len(A) > 2 else 0; ball = A[3] if len(A) > 3 else '0'; diff = int(A[4]) if len(A) > 4 else 1; s0 = int(A[5]) if len(A) > 5 else 0
BOT = r"""(([secs, mode, diff, s0]) => { const P = __gx.list.find(g => g.id === 'pinball'), G = __gx.G; G.gm = mode; G.diff = diff; G.mode = 'touch'; P.start(G); const R = P.test.rock; if (!R) return { error: 'rock engine not active' }; if (s0) R.beginStage(s0);
  const S = { t: 0, stuck: [], hits: {}, heat: {}, maxBalls: 1, games: 1, stages: {}, levelT: { 0: 0, 1: 0, 2: 0, h: 0 }, maxStage: 0, dl: [] }, hit = k => S.hits[k] = (S.hits[k] || 0) + 1;
  let rel = {}, still = new Map(); const dt = 1 / 60;
  const tip = f => { const a = f.s > 0 ? f.a : Math.PI - f.a; return [f.x + Math.cos(a) * f.len, f.y + Math.sin(a) * f.len]; };
  for (let n = 0; n < secs * 60; n++) { const st = R.st, T = R.T; if (!st) break;
    if (st.over) { (S.log = S.log || []).push(Math.round(S.t) + 's game over'); S.games++; P.start(G); if (s0) R.beginStage(s0); continue; }
    if (R.waiting()) R.launch(Math.random());
    for (const f of T.fl) { const b = st.balls.find(b => b.lv === f.lv && !b.ramp && !b.hold && Math.hypot(b.x - f.x, b.y - f.y) < f.len + 26 && b.vy > -60 && b.y > f.y - 70 && b.y < f.y + 30);
      if (b && !f.held && Math.random() < .45) { R.flip(f.side, true); rel[f.side] = .16 + Math.random() * .15; } }
    for (const s of [0, 1]) if (rel[s] > 0) { rel[s] -= dt; if (rel[s] <= 0) R.flip(s, false); }
    const pre = { st: st.stage, tour: st.tour, ramps: st.stats.ramps, locks: st.locks, mb: st.mb, kick: st.kickLit, enc: st.encoreLit, found: Object.keys(st.found).length, spins: st.spins, rock: T.rock.filter(q => q.on).length, lanes: T.lanes.filter(q => q.on).length,
      fl: { drum: T.drums.map(q => q.fl), cym: T.cym.map(q => q.fl), mosh: T.bump.map(q => q.fl), amp: T.amp.map(q => q.fl), vox: T.vox.map(q => q.fl), keys: T.keys.map(q => q.fl), spot: T.spot.fl, stage: T.stage.fl, pyro: T.holes.pyro.fl, trap: T.holes.trap.fl, mag: T.holes.magnet.fl, stack: T.stack.fl || 0, neck: T.ramps[0].fl, rig: T.ramps[1].fl, stageR: T.ramps[2].fl, fill: T.ramps[3].fl } };
    const dl0 = (st.drainLog || []).length; P.step(dt); S.t += dt; if ((st.drainLog || []).length > dl0) S.dl.push(...st.drainLog.slice(dl0)); S.maxBalls = Math.max(S.maxBalls, st.balls.length);
    const up = (a, b, k) => { if (Array.isArray(a)) a.forEach((v, i) => { if (b[i] > v + .15) hit(k); }); else if (b > a + .15) hit(k); };
    up(pre.fl.drum, T.drums.map(q => q.fl), 'drum'); up(pre.fl.cym, T.cym.map(q => q.fl), 'cymbal'); up(pre.fl.mosh, T.bump.map(q => q.fl), 'mosh'); up(pre.fl.amp, T.amp.map(q => q.fl), 'amp'); up(pre.fl.vox, T.vox.map(q => q.fl), 'vox'); up(pre.fl.keys, T.keys.map(q => q.fl), 'keys');
    up(pre.fl.spot, T.spot.fl, 'spotlight'); up(pre.fl.stage, T.stage.fl, 'stage'); up(pre.fl.pyro, T.holes.pyro.fl, 'pyro'); up(pre.fl.trap, T.holes.trap.fl, 'trapdoor'); up(pre.fl.mag, T.holes.magnet.fl, 'roadie'); up(pre.fl.stack, T.stack.fl || 0, 'speakerCone');
    up(pre.fl.neck, T.ramps[0].fl, 'guitarNeck'); up(pre.fl.rig, T.ramps[1].fl, 'lightRig'); up(pre.fl.stageR, T.ramps[2].fl, 'stageRamp'); up(pre.fl.fill, T.ramps[3].fl, 'fillLane');
    if (T.rock.filter(q => q.on).length > pre.rock) hit('rockLetter'); if (T.lanes.filter(q => q.on).length > pre.lanes) hit('countIn'); if (st.spins > pre.spins) hit('spinner'); if (pre.kick && !st.kickLit) hit('kickback'); if (pre.enc && !st.encoreLit) hit('encoreSave'); if (st.locks > pre.locks) hit('lock'); if (Object.keys(st.found).length > pre.found) hit('secret:' + Object.keys(st.found).join('+'));
    if (st.stage !== pre.st || st.tour !== pre.tour) { S.stages[pre.st] = (S.stages[pre.st] || 0) + 1; (S.log = S.log || []).push(Math.round(S.t) + 's ' + pre.st + '>' + st.stage); S.maxStage = Math.max(S.maxStage, st.stage + (st.tour - 1) * 8); }
    if (st.mb && st.mb !== pre.mb) hit('multiball:' + st.mb);
    st.balls.forEach((b, i) => { const lv = b.hold ? 'h' : b.ramp ? 2 : b.lv < 0 ? 'h' : b.lv; S.levelT[lv] = (S.levelT[lv] || 0) + dt;
      if (!b.inLane && !b.ramp && !b.hold) { const k = b.lv + ':' + Math.floor(b.x / 25) * 25 + ',' + Math.floor(b.y / 25) * 25; S.heat[k] = (S.heat[k] || 0) + 1; }
      const sp = Math.hypot(b.vx, b.vy); if (!b.inLane && !b.ramp && !b.hold && sp < 25) { const v = (still.get(i) || 0) + dt; still.set(i, v); if (v > 3) { S.stuck.push([Math.round(b.x), Math.round(b.y), b.lv]); b.vy -= 600; b.vx += 200; still.set(i, 0); } } else still.set(i, 0);
      if (b.ramp == null && b.hold == null && (b.x < 0 || b.x > 500 || b.y < -40 || Number.isNaN(b.x))) { S.escaped = (S.escaped || []).concat([[Math.round(b.x), Math.round(b.y), b.lv]]); } }); }
  const st = R.st; S.score = st.sc; S.stage = R.STAGES[st.stage][0]; S.tour = st.tour; S.searches = st.searches || 0; S.searchAt = st.searchLog; S.drains = {}; S.dl.forEach(d => { S.drains[d.via] = (S.drains[d.via] || 0) + 1; const k = d.via + '<' + d.src; S.drains[k] = (S.drains[k] || 0) + 1; }); S.pos = st.balls.map(b => [Math.round(b.x), Math.round(b.y), b.lv]); delete S.dl; S.heat = Object.entries(S.heat).sort((a, b) => b[1] - a[1]).slice(0, 8);
  Object.keys(S.levelT).forEach(k => { S.levelT[k] = Math.round(S.levelT[k]); }); S.t = Math.round(S.t); return S; })"""
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    pg.evaluate("localStorage.setItem('ms_pin_table','1'); localStorage.setItem('ms_pin_ball','" + ball + "')")
    pg.evaluate("__gx.open('pinball',{direct:true})"); pg.wait_for_timeout(400)
    r = pg.evaluate(BOT, [secs, mode, diff, s0])
    print(json.dumps(r, indent=None))
    pg.evaluate("__gx.close()")
    print('errors', errs[:5])
    b.close()
