#!/usr/bin/env python3
"""Pictures of the Carnival games' four worlds for the MindSpin wheel (the screen above the dial, the start screen):
docs/preview/shots/<game>-w<0..3>.jpg for Ring Toss, Knock 'Em Down, Balloon Darts and the Shooting Gallery, 390x788 like every
game picture. Each is the world itself mid-play, with the top bar hidden. Run after a preview build:
    python3 device/make_carnival_worlds.py [game,game]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'preview'))
from playwright.sync_api import sync_playwright
from common import serve, page, ROOT
games = sys.argv[1].split(',') if len(sys.argv) > 1 else ['ringtoss', 'cans', 'balloons', 'gallery']
out = os.path.join(ROOT, 'docs', 'preview', 'shots'); serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("localStorage.setItem('ms_off_prompt','later')")
    for gid in games:
        for w in range(4):
            J(f"localStorage.setItem('ms_carn_{gid}','{w}'); localStorage.setItem('ms_jam_{gid}','false'); localStorage.setItem('ms_gpm','touch'); localStorage.setItem('ms_gdiff_{gid}','1')")
            J(f"__gx.open('{gid}',{{direct:true}})"); pg.wait_for_timeout(1200)
            J("[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Later').forEach(x=>x.click())")
            if gid == 'gallery': J("(()=>{const G=__gx.G;for(let i=0;i<120;i++)G.cur.step(1/60)})()")
            J("__gx.G.cur.test.auto()"); pg.wait_for_timeout({'ringtoss': 380, 'cans': 420, 'balloons': 200, 'gallery': 60}[gid])
            J("document.querySelector('#gx .gxbar').style.visibility='hidden'; document.querySelectorAll('#msstw').forEach(e=>e.remove())"); pg.wait_for_timeout(120)
            pg.screenshot(path=os.path.join(out, f'{gid}-w{w}.jpg'), type='jpeg', quality=84, clip={'x': 0, 'y': 44, 'width': 390, 'height': 788}); print(f'{gid}-w{w}.jpg', errs[:2])
            J("document.querySelector('#gx .gxbar').style.visibility=''"); J("__gx.close()"); pg.wait_for_timeout(300)
    b.close()
