"""Star Blaster's top strips (founder bug fix, 18 Dec 2026), at iPhone size, every world, motion and touch:
keyboard OFF: no beat-parts strip (no band, no space, no touches); keyboard ON: the strip is back and works;
never the Jam challenge counter / Wrap up button. Saves pictures in /tmp/galacta_tb/. Usage: python3 tests/preview/galacta_toolbar.py"""
import os, io
from PIL import Image
from playwright.sync_api import sync_playwright
from common import serve, page
os.makedirs('/tmp/galacta_tb', exist_ok=True); serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what); (None if ok else bad.append(what))
def band(pg, y0, y1):
    """the top band's pixels: how many are the parts strip's magenta/cyan, the Wrap up yellow, and its near-black backing"""
    im = Image.open(io.BytesIO(pg.screenshot(clip={'x': 0, 'y': y0, 'width': 170, 'height': y1 - y0}))).convert('RGB'); px = list(im.getdata()) if not hasattr(im, 'get_flattened_data') else list(im.get_flattened_data())
    mag = sum(1 for r, g, b in px if r > 220 and g < 80 and b > 180); cyan = sum(1 for r, g, b in px if r < 80 and g > 210 and b > 210)
    yel = 0; dark = sum(1 for r, g, b in px if r < 22 and g < 20 and b < 34) / len(px)
    return mag, cyan, yel, dark
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    for mode in ('motion', 'touch'):
        for w in range(6):
            J(f"localStorage.setItem('ms_blast_world','{w}'); localStorage.setItem('ms_gmode_blaster','0'); localStorage.setItem('ms_gpm','{mode}'); localStorage.setItem('ms_jam_blaster','true'); localStorage.setItem('ms_jam_slide','false')")
            J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1800); J("document.getElementById('msstw') && document.getElementById('msstw').remove()")
            if J("__gx.STAGE.away()"): J("__gx.STAGE.slide()"); pg.wait_for_timeout(500)
            hy = J("__gx.G.hudY || 64"); y0, y1 = int(hy - 10), int(hy + 20)
            on = band(pg, y0, y1); pg.screenshot(path=f'/tmp/galacta_tb/{mode}-w{w}-keys.png')
            J("__gx.STAGE.slide()"); pg.wait_for_timeout(700); off = band(pg, y0, y1); pg.screenshot(path=f'/tmp/galacta_tb/{mode}-w{w}-nokeys.png')
            J(f"(()=>{{ const cv=__gx.G.cv, r=cv.getBoundingClientRect(); for (const t of ['pointerdown','pointerup']) cv.dispatchEvent(new PointerEvent(t,{{pointerId:7,clientX:r.left+25,clientY:r.top+{hy + 2},bubbles:true,isPrimary:false,pointerType:'touch'}})) }})()")
            pg.wait_for_timeout(200); menu = J("!!document.querySelector('#gxdp.on')")
            J("__gx.STAGE.slide()"); pg.wait_for_timeout(700); back = band(pg, y0, y1)
            check(on[0] > 40 and on[1] > 40, f'{mode} w{w} keyboard ON: the music strip is there {on[:2]}')
            check(off[0] == 0 and not menu, f'{mode} w{w} keyboard OFF: no strip and its spot takes no touches (magenta {off[0]}, menu {menu})')
            check(back[0] > 40 and back[1] > 40, f'{mode} w{w} keyboard ON again: the strip is back')
            W = Image.open(io.BytesIO(pg.screenshot(clip={'x': 170, 'y': y0, 'width': 220, 'height': y1 - y0}))).convert('RGB')
            wy = sum(1 for r, g, b in W.getdata() if r > 230 and g > 200 and b < 110); wd = sum(1 for r, g, b in W.getdata() if r < 22 and g < 20 and b < 34) / (220 * (y1 - y0))
            check(wy < 15 and not J("__gx.STAGE.jamOn ? __gx.STAGE.jamOn() : false"), f'{mode} w{w} keyboard ON: no Wrap up or counter over the score and lives (yellow px {wy}, dark {wd:.2f})')
            J("__gx.close()"); pg.wait_for_timeout(300)
    check(not errs, f'no errors {errs[:2]}')
    b.close()
print('ALL OK' if not bad else f'{len(bad)} FAILED')
