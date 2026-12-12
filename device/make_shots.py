"""Game pictures for the home screen: plays every game for a few seconds in WebKit (the iPhone's engine) and takes two
pictures of it, saved as docs/preview/shots/<id>-1.jpg and <id>-2.jpg. The home screen shows them when the wheel lands
on a game. Run again after a game's look changes:  python3 device/make_shots.py [id ...]"""
import sys, os, random
sys.path.insert(0, 'tests/preview')
from playwright.sync_api import sync_playwright
from common import serve, page
from PIL import Image

OUT = 'docs/preview/shots'
os.makedirs(OUT, exist_ok=True)
only = set(sys.argv[1:])
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    J = pg.evaluate
    ids = [i for i in J("__gx.list.map(g => g.id)") if not only or i in only]
    for gid in ids:
        J(f"localStorage.setItem('ms_jam_{gid}', 'false'); __gx.open('{gid}', {{ direct: true }})")
        pg.wait_for_timeout(4800)   # past any 3-2-1 countdown
        for k in (1, 2):
            if k == 2:   # play a little: tilt about and tap in the middle, so the second picture shows the game in motion
                for _ in range(6):
                    J(f"window.__tg = {random.choice([-14, -6, 6, 14])}; window.__tb = {random.choice([-8, 0, 8])}")
                    pg.mouse.click(random.randint(120, 270), random.randint(330, 620))
                    pg.wait_for_timeout(450)
                J("window.__tg = 0; window.__tb = 0")
                pg.wait_for_timeout(600)
            p = f'/tmp/shot_{gid}_{k}.png'
            pg.screenshot(path=p)
            low = gid in ('race', 'tour', 'skate', 'surf')   # games played on a road or wave: the action (and the car) is low on the screen
            im = Image.open(p).convert('RGB').crop((0, 300, 390, 820) if low else (0, 64, 390, 64 + 520))   # below the game's top bar
            im.save(f'{OUT}/{gid}-{k}.jpg', quality=74, optimize=False)
        J("__gx.close()")
        pg.wait_for_timeout(400)
        print(gid, 'ok')
    if errs:
        print('page errors:', errs[:3])
    b.close()
