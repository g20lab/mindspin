"""Every game: reachable from the wheel, opens, runs in motion mode with tilts and flicks, then in touch mode with a drag and a tap.
Fails (exit 1) on any page error or a game that won't open. About 2 minutes.  Usage: python3 tests/preview/games_smoke.py [--kids] [id,id,...]"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
kids = '--kids' in sys.argv; only = [a for a in sys.argv[1:] if not a.startswith('--')]
serve(); bad = 0
with sync_playwright() as pw:
    b, pg, errs = page(pw, kids); J = pg.evaluate
    ids = only[0].split(',') if only else J("__gx.list.map(g=>g.id)")
    for g in ids:
        errs.clear(); node = ('kg-' if kids else 'gm-') + g
        reach = J(f"!!__as.NODES['{node}'] && (__as.jumpTo('{node}',true), true)")
        J(f"localStorage.setItem('ms_gpm','motion')"); J(f"__gx.open('{g}',{{direct:true}})"); pg.wait_for_timeout(1200)
        opened = J("__gx.G.on || document.getElementById('gx').classList.contains('on')")
        for k, tg in enumerate((-8, 10, -4, 12)):
            J(f"window.__tg={tg}; window.__tb={(-6, 8, 0, 4)[k]}"); pg.wait_for_timeout(400)
            for v in (80, 300, 520, 200, 40): J(f"__mot(0,{v},10)"); pg.wait_for_timeout(16)
            pg.wait_for_timeout(500)
        J("window.__tg=0; window.__tb=0"); mode = J("__gx.G.mode")
        J("(()=>{const b=document.querySelector('#gxm [data-in=touch]'); b&&b.click()})()"); pg.wait_for_timeout(800)
        pg.mouse.move(195, 600); pg.mouse.down(); pg.mouse.move(230, 380, steps=8); pg.mouse.up(); pg.wait_for_timeout(700); pg.mouse.click(195, 420); pg.wait_for_timeout(700)
        ok = opened and reach and not errs; bad += not ok
        print(('ok  ' if ok else 'FAIL'), g.ljust(9), 'reachable' if reach else 'NOT ON WHEEL', '| opened' if opened else '| NOT OPENED', '| ran in', mode, '| errors', errs[:2])
        J("__gx.close()"); pg.wait_for_timeout(300)
    b.close()
print(f"{len(ids) - bad}/{len(ids)} games passed" + (' (Kids Mode)' if kids else '')); sys.exit(1 if bad else 0)
