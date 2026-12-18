"""Motion Band and the home wheel: the Sound shelf opens Motion Band, recording snaps hits to the grid, flicks and tilt play,
the FidgetSpin mixer opens and saves. Usage: python3 tests/preview/band_smoke.py"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); fails = []
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    home = J("__as.goHome(), __as.RG[0].list.map(x=>(x.ref?__as.NODES[x.ref]:x).n)")
    print('home wheel:', ', '.join(home)); 'Sound' in home or fails.append('no Sound on the home wheel')
    J("__as.jumpTo('snd-band',true)"); pg.wait_for_timeout(500); J("__as.doSelect()"); pg.wait_for_timeout(1000)
    J("__band.M.on") or fails.append('Motion Band did not open')
    J("__band.record()"); sd = 60 / J("__band.M.bpm") / 4; pg.wait_for_timeout(int(16 * sd * 1000) + 150)
    for i in range(4): pg.locator('[data-pad="kick"]').dispatch_event('pointerdown'); pg.wait_for_timeout(int(4 * sd * 1000))
    for v in (80, 320, 500, 200, 40): J(f"__mot(0,{v},10)"); pg.wait_for_timeout(16)
    pg.wait_for_timeout(300); J("__band.record()")
    ev = J("__band.M.ev.map(e=>e.k+'@'+e.p)"); print('recorded:', ' '.join(ev)); len(ev) >= 4 or fails.append('too few hits recorded')
    all(float(e.split('@')[1]).is_integer() for e in ev) or fails.append('hits not snapped to the grid')
    J("document.querySelector('#mb .mbx').click()"); pg.wait_for_timeout(300)
    J("__as.S.mem.home=0; __as.goHome()"); pg.wait_for_timeout(1000); J("__as.doSelect()"); pg.wait_for_timeout(800)
    J("__as.doSelect()"); pg.wait_for_timeout(300); J("__as.doSelect()"); pg.wait_for_timeout(800)   # FidgetSpin › Classic spinners › FidgetSpin
    J("document.querySelector('[data-fx=mix]').click()"); pg.wait_for_timeout(400)
    J("(()=>{const e=document.querySelector('[data-mix=beat]'); e.value=8; e.dispatchEvent(new Event('input'))})()")
    (json.loads(J("localStorage.getItem('ms_fmix')") or '{}').get('beat') == 8) or fails.append('mixer did not save')
    J("localStorage.removeItem('ms_fmix')")
    errs and fails.append('page errors: ' + '; '.join(errs[:2])); b.close()
print('PASS' if not fails else 'FAIL: ' + ' | '.join(fails)); sys.exit(1 if fails else 0)
