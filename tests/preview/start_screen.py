"""The one start screen and the Home corner (founder, 16 Dec 2026), for every game:
- the inner ring holds only versions and Play: no How to play, no levels, no My scores, no Top 10
- Select (Play) opens the start screen: picture, Play/Jam, version, level, Play with motion / touch; no instructions, no scores
- picking Hard and Play starts the game on Hard; the game-over card offers the same choices and no score lists
- the mini wheel in the top-left corner goes home on the first touch, from the start screen, mid-game and the end card
Usage: python3 tests/preview/start_screen.py   (after python3 device/build.py --web --preview)"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); bad = []
WORDS = ('How to play', 'With motion', 'With touch', 'Top 10', 'My scores', 'No score yet', 'Back to the wheel', 'New best')
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("localStorage.setItem('ms_off_offered','true')"); pg.wait_for_timeout(7500); J("document.getElementById('msstw') && document.getElementById('msstw').remove()")   # the first-run offline card
    ids = J("__gx.list.map(g=>g.id)")
    for g in ids:
        errs.clear(); why = []
        ring = J(f"__gx.kids(__as.NODES['gm-{g}']).map(n=>n.act)")
        if set(ring) - {'world', 'mode', 'play'}: why.append('inner ring has ' + ','.join(sorted(set(ring) - {'world', 'mode', 'play'})))
        if g != 'pinball' and 'play' not in ring: why.append('no Play on the inner ring')
        J(f"__gx.open('{g}', {{level: '{g}' === 'pinball'}})"); pg.wait_for_timeout(700)
        txt = J("document.getElementById('gxp').innerText")
        why += ['says “' + w + '”' for w in WORDS if w in txt]
        if g != 'pinball':
            if J("document.querySelectorAll('#gxp .gxlvl button').length") != 3: why.append('no level buttons')
            if not J("!!document.querySelector('#gxp [data-go=touch]')"): why.append('no Play button')
            if J("!!__gx.STAGE.has(__gx.G.cur)") and not J("!!document.querySelector('#gxp [data-jam]')"): why.append('no Play/Jam switch')
            J("document.querySelector('#gxp [data-diff=\"2\"]').click()"); J("document.querySelector('#gxp [data-go=touch]').click()"); pg.wait_for_timeout(500)
            if J("__gx.G.diff") != 2 or not J("__gx.G.on"): why.append('Hard + Play did not start on Hard')
            J("__gx.G.end({head:'Test', sub:'a result', score: 3})"); pg.wait_for_timeout(400)
            if J("__gx.G.panel"):
                et = J("document.getElementById('gxp').innerText"); why += ['end card says “' + w + '”' for w in WORDS if w in et]
                if not J("!!document.querySelector('#gxp [data-go=touch]')"): why.append('end card has no Play')
            J(f"localStorage.setItem('ms_gdiff_{g}', '1')")
        # home on the first touch
        box = J("(()=>{const r=document.getElementById('gxx').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]})()")
        pg.touchscreen.tap(box[0], box[1]); pg.wait_for_timeout(400)
        if J("document.getElementById('gx').classList.contains('on')"): why.append('Home corner did not close on the first touch (' + J(f"(()=>{{const e=document.elementFromPoint({box[0]},{box[1]}); return e ? (e.id || e.className || e.tagName) : 'none'}})()") + f' at {box})')
        if errs: why.append('errors ' + '; '.join(errs[:2]))
        print(('ok  ' if not why else 'FAIL'), g.ljust(9), ' | '.join(why)); bad += [g] if why else []
    b.close()
print(f"{len(ids) - len(bad)}/{len(ids)} games passed"); sys.exit(1 if bad else 0)
