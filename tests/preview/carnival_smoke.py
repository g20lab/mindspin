"""The Carnival: every booth game in every world. Opens each world, plays it through to the end with the game's own test.auto()
(a throw at a real target), stepping the game fast, drawing every few frames with errors caught, and reports score, throws and
how it ended. Fails (exit 1) on any page or draw error, or a world that never finishes.
Usage: python3 tests/preview/carnival_smoke.py [game,game] [--diff N]"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
args = [a for a in sys.argv[1:] if not a.startswith('--')]; games = args[0].split(',') if args else ['ringtoss', 'cans', 'balloons', 'gallery']
diff = int(sys.argv[sys.argv.index('--diff') + 1]) if '--diff' in sys.argv else 1
serve(); bad = 0
RUN = """(n) => { const G = __gx.G, g = G.cur; let err = null, thrown = 0;
  for (let i = 0; i < n; i++) { if (G.panel) break; if (i % 20 === 0 && g.test.auto && g.test.auto()) thrown++; try { g.step(1 / 60); } catch (e) { err = 'step: ' + (e.stack || e); break; }
    if (i % 5 === 0) { const c = G.c; c.save(); try { g.draw(c); } catch (e) { err = 'draw: ' + (e.stack || e); c.restore(); break; } c.restore(); if (c.globalAlpha !== 1) { err = 'alpha leak ' + c.globalAlpha; break; } } }
  return { err, thrown, sc: g.test.st && g.test.st.sc, over: !!(g.test.st && g.test.st.over), panel: !!G.panel }; }"""
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("localStorage.setItem('ms_off_prompt','later')")
    for gid in games:
        for w in range(4):
            errs.clear(); J(f"localStorage.setItem('ms_carn_{gid}','{w}'); localStorage.setItem('ms_gdiff_{gid}','{diff}'); localStorage.setItem('ms_gpm','touch')")
            J(f"__gx.open('{gid}',{{direct:true}})"); pg.wait_for_timeout(700)
            tot = 0; res = None
            for k in range(400):
                res = J(RUN, 240); tot += res['thrown']
                if res['err'] or res['panel'] or res['over']: pg.wait_for_timeout(1800); break
                pg.wait_for_timeout(60)
            ended = J("!!__gx.G.panel") or res['over']
            ok = not res['err'] and not errs and ended; bad += not ok
            print('ok  ' if ok else 'FAIL', gid.ljust(9), 'world', w, '| score', res['sc'], '| throws', tot, '| ended' if ended else '| DID NOT END', '|', res['err'] or '', errs[:2])
            J("__gx.close()"); pg.wait_for_timeout(250)
    b.close()
sys.exit(1 if bad else 0)
