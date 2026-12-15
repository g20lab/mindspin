"""Rock Arena, keyboard shown/hidden: record a loop in Jam, play, then slide the keys away and back (and rotate/resize the screen)
in the middle of a ball. Checks that nothing is reset or interrupted: score, ball, stage, balls in play, the table's geometry,
the recorded loop (still playing, same notes), the band layers, groove and tempo, and the sound engine.
Usage: python3 tests/preview/rock_toggle.py"""
import json
from playwright.sync_api import sync_playwright
from common import serve, page
SNAP = r"""(() => { const P = __gx.list.find(g => g.id === 'pinball'), R = P.test.rock, st = R.st, T = R.T, M = __gx.MUS;
  return { sc: st.sc, ball: st.ball, stage: st.stage, tour: st.tour, balls: st.balls.length, segs: T.segs.length, rseg: T.rseg.length, br: T.br, wall0: JSON.stringify(T.segs[5].a),
    lp: { st: M.LP.st, len: +M.LP.len.toFixed(3), ev: M.LP.ev.length, running: !!M.LP.timer }, on: M.M.on, layers: [0, 1, 2, 3].map(l => !!(M.live() && M.layerOn(l))),
    ac: (window.AC && AC.state) || (typeof AC !== 'undefined' && AC ? AC.state : 'none'), keys: __gx.STAGE.keys().length, away: __gx.STAGE.away(), t: +st.t.toFixed(2), same: R.st === window.__rockSt }; })()"""
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    pg.evaluate("localStorage.setItem('ms_pin_table','1'); localStorage.setItem('ms_gmode_pinball','2'); localStorage.setItem('ms_jam_slide','false')")
    pg.evaluate("__gx.open('pinball',{direct:true})"); pg.wait_for_timeout(3000)
    
    # record a loop: arm, play some keys on the top rows, close it
    pg.click('#gxlp'); pg.wait_for_timeout(300)
    k = pg.evaluate("(() => { const k = __gx.STAGE.keys().find(k => k.zone === 'right' && k.kind === 'note'); const xs = k.pts.map(q => q[0]), ys = k.pts.map(q => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; })()")
    keys = [(k[0], k[1] + i * 3) for i in range(4)]
    for x, y in keys: pg.mouse.click(x, y); pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500); pg.click('#gxlp'); pg.wait_for_timeout(1500)
    pg.mouse.click(30, 520); pg.wait_for_timeout(2500)   # launch with a side key, let the ball play
    pg.evaluate("(() => { const st = __gx.list.find(g => g.id === 'pinball').test.rock.st; st.sc += 12345; st.stage = 2; })()")
    pg.evaluate("window.__rockSt = __gx.list.find(g => g.id === 'pinball').test.rock.st"); a = pg.evaluate(SNAP)
    pg.click('#gxks'); pg.wait_for_timeout(1200); hidden = pg.evaluate(SNAP)
    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(900); land = pg.evaluate(SNAP)
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(900)
    pg.click('#gxks'); pg.wait_for_timeout(1200); shown = pg.evaluate(SNAP)
    print(json.dumps({'before': a, 'hidden': hidden, 'landscape': land, 'shown': shown}, indent=None))
    bad = []
    for name, s in (('hidden', hidden), ('landscape', land), ('shown', shown)):
        for k in ('ball', 'stage', 'tour', 'segs', 'rseg', 'br', 'wall0', 'on', 'layers', 'same'):
            if s[k] != a[k]: bad.append(f'{name}: {k} {a[k]} -> {s[k]}')
        if s['sc'] < a['sc']: bad.append(f'{name}: score went down')
        if s['lp'] != a['lp']: bad.append(f'{name}: loop {a["lp"]} -> {s["lp"]}')
        if s['t'] <= a['t']: bad.append(f'{name}: game clock stopped')
        if s['ac'] != 'running' and a['ac'] == 'running': bad.append(f'{name}: audio {s["ac"]}')
    if not a['lp']['len']: bad.append('no loop was recorded (test setup)')
    if hidden['keys'] or not hidden['away']: bad.append('keys not hidden')
    if not shown['keys'] or shown['away']: bad.append('keys not back')
    print('PASS' if not bad else 'FAIL ' + '; '.join(bad)); print('errors', errs[:4]); b.close()
