#!/usr/bin/env python3
"""Pictures of Star Blaster's six worlds for the MindSpin wheel (the screen above the dial, the start screen):
docs/preview/shots/blaster-w<0..5>.jpg, 390×788 like every game picture. Each is the world itself, mid-flight, with no
score or buttons on it. Run after a preview build:  python3 device/make_blaster_worlds.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tests', 'preview'))
from playwright.sync_api import sync_playwright
from common import serve, page, ROOT
out = os.path.join(ROOT, 'docs', 'preview', 'shots'); serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("localStorage.setItem('ms_off_prompt','later')"); J("[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Later').forEach(x=>x.click())")   # the offline offer stays out of the pictures
    for w in range(6):
        J(f"localStorage.setItem('ms_blast_world','{w}'); localStorage.setItem('ms_gmode_blaster','2'); localStorage.setItem('ms_gpm','touch')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(3200 if w else 4200)
        if w:   # a few objects answering a touch, so the picture shows the world playing
            J("(()=>{const t=__gx.G.cur.test.flight; t.F.ban=null; t.F.objs.filter(o=>o.z>3&&o.z<9).slice(0,3).forEach(o=>t.playObj(o,'tap',1))})()"); pg.wait_for_timeout(250)
        else:
            J("(()=>{const t=__gx.G.cur.test; t.st.pieces.filter(p=>!p.dead).slice(3,5).forEach(p=>t.tapPiece(p))})()"); pg.wait_for_timeout(150)
        J("document.querySelector('#gx .gxbar').style.visibility='hidden'; [...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Later').forEach(x=>x.click()); document.querySelectorAll('#msstw').forEach(e=>e.remove())"); pg.wait_for_timeout(350)
        pg.screenshot(path=os.path.join(out, f'blaster-w{w}.jpg'), type='jpeg', quality=84, clip={'x': 0, 'y': 56 if w else 28, 'width': 390, 'height': 788}); print('blaster-w%d.jpg' % w)
        J("document.querySelector('#gx .gxbar').style.visibility=''"); J("__gx.close()"); pg.wait_for_timeout(300)
    b.close()
