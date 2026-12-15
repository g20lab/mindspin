"""Pinball Jam: every one of the 16 loop circles, alone, must be clearly heard (meter on the app's output). Usage: python3 tests/preview/loop_meter.py"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    pg.evaluate("localStorage.setItem('ms_pin_table','1'); localStorage.setItem('ms_gmode_pinball','2'); localStorage.setItem('ms_jam_slide','false')")
    pg.evaluate("__gx.open('pinball',{direct:true})"); pg.wait_for_timeout(3500)
    print(pg.evaluate("(() => { const { AC, OUT } = __aud(); const an = AC.createAnalyser(); an.fftSize = 2048; OUT.connect(an); window.__an = an; window.__lvl = () => { const a = new Float32Array(an.fftSize); an.getFloatTimeDomainData(a); let s = 0; for (const v of a) s += v * v; return Math.sqrt(s / a.length); }; return AC.state + ' ' + (OUT && OUT.constructor.name); })()"))
    pg.evaluate("window.__meas = ms => new Promise(r => { let mx = 0, sum = 0, n = 0; const t0 = performance.now(); const iv = setInterval(() => { const l = __lvl(); mx = Math.max(mx, l); sum += l; n++; if (performance.now() - t0 > ms) { clearInterval(iv); r([+(sum / n).toFixed(4), +mx.toFixed(4)]); } }, 40); })")
    print('silence', pg.evaluate("__meas(2500)"))
    L = pg.evaluate("__gx.STAGE.keys().filter(k => k.kind === 'loop').sort((a, b) => a.li - b.li).map(k => [k.li, k.zone, Math.round(k.x + k.w / 2), Math.round(k.y + k.h / 2)])")
    out = []
    for li, z, x, y in L:
        pg.mouse.click(x, y); pg.wait_for_timeout(300); m = pg.evaluate("__meas(4200)"); pg.mouse.click(x, y); pg.wait_for_timeout(1800)
        out.append((li, z, m)); print(li, z, 'avg/max', m, flush=True)
    q = [o for o in out if o[2][0] < .06]; print('PASS' if not q else 'FAIL too quiet: ' + str(q)); print('errors', errs[:3]); b.close()
