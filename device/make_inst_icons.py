#!/usr/bin/env python3
"""The Instruments' miniatures for the MindSpin wheel: opens each instrument with its own engine, lets a few of its elements
light up as if played, and saves the middle of the screen as docs/preview/shots/fidget-i-<id>.jpg (240 x 240). The 'fidget-'
names put them in the console's core files, so they are there offline. Run after a preview build:
python3 device/make_inst_icons.py [id,id,…]"""
import io, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'preview'))
from playwright.sync_api import sync_playwright
from PIL import Image
from common import serve, MOCK, URL, ROOT
out = os.path.join(ROOT, 'docs', 'preview', 'shots'); serve()
with sync_playwright() as pw:
    b = pw.webkit.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, device_scale_factor=1); pg.add_init_script(MOCK)
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort()); pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(600); J = pg.evaluate
    ids = J("__gx.XP.items('instruments').map(e=>e.id)")
    want = sys.argv[1].split(',') if len(sys.argv) > 1 else ids
    for k, iid in enumerate(ids):
        if iid not in want: continue
        J(f"localStorage.setItem('ms_xpq_inst_{iid}','1')"); J(f"__gx.XP.items('instruments')[{k}].open()"); pg.wait_for_timeout(1400)
        J("(()=>{const S=__gx.G.cur.test.S;S.els.forEach((e,i)=>{if(i%3===1)e.act=1});S.shocks.push({x:0,y:0,t:.3,s:.8})})()"); pg.wait_for_timeout(700)
        J("document.getElementById('gx').classList.add('gxhid')"); pg.wait_for_timeout(700)
        im = Image.open(io.BytesIO(pg.screenshot(clip={'x': 0, 'y': 227, 'width': 390, 'height': 390}))).convert('RGB').resize((240, 240), Image.LANCZOS)
        im.save(os.path.join(out, f'fidget-i-{iid}.jpg'), quality=86); print(f'fidget-i-{iid}.jpg')
        J("__gx.close()"); pg.wait_for_timeout(400)
    b.close()
