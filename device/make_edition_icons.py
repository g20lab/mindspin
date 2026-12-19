#!/usr/bin/env python3
"""The Instrument editions' miniatures for the MindSpin wheel (FidgetSpin › Instruments): each rendered by the Kaleidoscope's
own engine with its artwork loaded, saved as docs/preview/shots/fidget-k-<edition>.jpg (core files, so they show offline).
Only the editions are written; the eighteen original looks keep theirs (device/make_kscope_icons.py).
Run after a preview build:  python3 device/make_edition_icons.py"""
import base64, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'preview'))
from playwright.sync_api import sync_playwright
from common import serve, MOCK, URL, ROOT
out = os.path.join(ROOT, 'docs', 'preview', 'shots'); serve()
with sync_playwright() as pw:
    b = pw.webkit.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, device_scale_factor=2); pg.add_init_script(MOCK)
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort()); pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(600); J = pg.evaluate
    J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(1500)
    V = J("__gx.G.cur.test.VARS.map((v,i)=>[i,v.id,!!v.art])")
    for i, vid, art in V:
        if art: J(f"__gx.G.cur.test.setVar({i})"); pg.wait_for_timeout(400)
    for _ in range(40):
        if J("Object.values(__gx.G.cur.test.K.arts||{}).every(a=>a.ok) && Object.keys(__gx.G.cur.test.K.arts||{}).length>=" + str(sum(1 for v in V if v[2]))): break
        pg.wait_for_timeout(500)
    urls = J("__gx.G.cur.test.icons(240)")
    for (i, vid, art), u in zip(V, urls):
        if art and u: open(os.path.join(out, f'fidget-k-{vid}.jpg'), 'wb').write(base64.b64decode(u.split(',', 1)[1])); print('fidget-k-' + vid + '.jpg')
    J("__gx.close()"); b.close()
