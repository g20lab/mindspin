#!/usr/bin/env python3
"""The Kaleidoscope's miniatures for the MindSpin wheel: renders each look's miniature with the Kaleidoscope's own engine
(the same pictures its looks wheel showed) and saves them as docs/preview/shots/fidget-k-<look>.jpg, plus a picture of the
Master Spinner (fidget-mspin.jpg). The 'fidget-' names put them in the console's core files, so they are there offline.
Run after a preview build:  python3 device/make_kscope_icons.py"""
import base64, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'preview'))
from playwright.sync_api import sync_playwright
from common import serve, MOCK, URL, ROOT
out = os.path.join(ROOT, 'docs', 'preview', 'shots'); serve()
with sync_playwright() as pw:
    b = pw.webkit.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, device_scale_factor=2); pg.add_init_script(MOCK)
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort()); pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(600); J = pg.evaluate
    J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(1500)
    ids = J("__gx.G.cur.test.VARS.map(v=>v.id)"); urls = J("__gx.G.cur.test.icons(240)")
    for i, u in zip(ids, urls):
        open(os.path.join(out, f'fidget-k-{i}.jpg'), 'wb').write(base64.b64decode(u.split(',', 1)[1])); print('fidget-k-' + i + '.jpg')
    J("__gx.close()"); pg.wait_for_timeout(400)
    J("__mspin.open()"); pg.wait_for_timeout(1500); r = J("(()=>{const Z=__mspin.Z;return [Z.cx,Z.cy,Z.R]})()")
    for k in range(4): J(f"__mspin.Z.parts.forEach((p,i)=>{{p.v=(i%2?-1:1)*(2+i)}})"); pg.wait_for_timeout(120)
    pg.wait_for_timeout(900); cx, cy, R = r; s = R * 1.35
    pg.screenshot(path=os.path.join(out, 'fidget-mspin.jpg'), type='jpeg', quality=86, clip={'x': max(0, cx - s * 1.45), 'y': max(0, cy - s), 'width': min(390, s * 2.9), 'height': s * 2}); print('fidget-mspin.jpg')
    J("__mspin.close()"); b.close()
