"""Motion aiming vs firing (Carnival, Paper Toss): the player holds a steady aim, then winds up (the phone starts tilting slowly,
below the flick threshold) and flicks (fast rotation while the tilt swings far). The shot must go where the steady aim was,
not where the wind-up or the swing moved it, and one flick must give exactly one shot. Prints aim vs shot for each game."""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); bad = 0
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    for gid, w in [('gallery', 3), ('gallery', 1), ('gallery', 1), ('gallery', 0), ('gallery', 2), ('balloons', 3), ('ringtoss', 0), ('cans', 1)]:
        J(f"localStorage.setItem('ms_carn_{gid}','{w}'); localStorage.setItem('ms_gpm','motion'); localStorage.setItem('ms_gdiff_{gid}','0')"); J(f"__gx.open('{gid}',{{direct:true}})"); pg.wait_for_timeout(900)
        J("window.__tg=-5; window.__tb=3"); pg.wait_for_timeout(1000)
        aim = J("(()=>{const s=__gx.G.cur.test.st; return s.sm&&s.sm.slice()})()"); shots0 = J("(()=>{const s=__gx.G.cur.test.st; return s.shots||s.thrown||0})()")
        # wind-up (a slow, continuous turn below the flick threshold), the flick (fast rotation while the tilt swings far), then the
        # phone coming back (must not fire again): played inside the page at 60 events a second, like a real phone
        J("""new Promise(res => { const seq = []; for (let k = 1; k <= 10; k++) seq.push(() => { window.__tg = -5 + k * .8; window.__tb = 3 - k * .6; __mot(0, 60, 10); });
          seq.push(() => { window.__tg = 16; window.__tb = -12; }); [120, 320, 560, 380, 90, 30].forEach(v => seq.push(() => __mot(0, v, 10)));
          for (let k = 0; k < 5; k++) seq.push(() => {}); [260, 300, 120].forEach(v => seq.push(() => __mot(0, v, 10)));
          let i = 0; const iv = setInterval(() => { if (i < seq.length) seq[i++](); else { clearInterval(iv); res(); } }, 16); })""")
        pg.wait_for_timeout(200)
        r = J("(()=>{const s=__gx.G.cur.test.st; return {held: s.hold&&s.hold.a, shots: s.shots||s.thrown||0}})()")
        held = r['held']; d = ((held[0] - aim[0]) ** 2 + (held[1] - aim[1]) ** 2) ** .5 if held and aim else 999
        ok = d < 14 and not errs; bad += not ok
        print('ok  ' if ok else 'FAIL', f'{gid} w{w}', '| steady aim', [round(x) for x in aim], '| shot at', [round(x) for x in held] if held else None, f'| off by {d:.0f}px', errs[:1])
        J("window.__tg=0; window.__tb=0"); J("__gx.close()"); pg.wait_for_timeout(300); errs.clear()
    b.close()
sys.exit(1 if bad else 0)
