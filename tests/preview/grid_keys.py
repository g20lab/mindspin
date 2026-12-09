"""Neon Grid: every keyboard answers taps (each one plays notes when you tap it)."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); T = "__gx.list.find(g=>g.id==='grid').test"
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    pg.on('pageerror', lambda e: errs.append(str(e)))
    J("localStorage.setItem('ms_mus_found','true'); __gx.open('grid',{direct:true})"); pg.wait_for_timeout(900)
    bad = []
    for kb in range(J(f"{T}.saved ? 7 : 7")):
        J(f"{T}.openKb({kb})"); pg.wait_for_timeout(250); n0 = J(f"{T}.st.played")
        for x, y in [(120, 650), (270, 600), (200, 450)]: pg.mouse.click(x, y); pg.wait_for_timeout(80)
        n1 = J(f"{T}.st.played"); print('keyboard', kb, 'played', n1 - n0)
        if n1 - n0 < 2: bad.append(kb)
    print('errors', errs); b.close()
    print('PASS' if not bad and not errs else 'FAIL ' + str(bad))
