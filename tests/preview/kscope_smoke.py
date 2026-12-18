"""Kaleidoscope (FidgetSpin): opens from FidgetSpin's chip, every look renders full screen with WebGL and keeps changing, touch makes
a local reaction, drags and flicks keep it turning, the hidden notes play through the music engine (and are silent when Sound is
off), the Jam keyboard lays over the picture and slides away, the music panel holds the settings, Home goes back.
Saves a phone-size picture of each look in /tmp/kscope/. Usage: python3 tests/preview/kscope_smoke.py [webkit|chromium]"""
import os, sys
from playwright.sync_api import sync_playwright
from common import serve, MOCK, URL
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'
os.makedirs('/tmp/kscope', exist_ok=True); serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what); (None if ok else bad.append(what))
with sync_playwright() as pw:
    b = getattr(pw, eng).launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if eng == 'chromium' else [])
    pg = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=eng == 'chromium', has_touch=True, device_scale_factor=2); pg.add_init_script(MOCK)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'warning' and 'kscope' in m.text and errs.append(m.text[:400]))
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort())
    pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(800); J = pg.evaluate
    J("__as.jumpTo('fidget', true)"); pg.wait_for_timeout(600); J("__as.doSelect && __as.doSelect()"); pg.wait_for_timeout(800)
    chip = J("!!document.querySelector('[data-fx=kscope]')"); check(chip, 'Kaleidoscope chip in FidgetSpin')
    if chip: J("document.querySelector('[data-fx=kscope]').click()")
    else: J("__gx.open('kscope',{direct:true})")
    pg.wait_for_timeout(1500)
    T = "__gx.G.cur && __gx.G.cur.test"
    check(J(f"!!({T}) && __gx.G.on && __gx.G.cur.id==='kscope'"), 'opens straight into the picture (no start screen)')
    check(J("!__gx.list.some(g=>g.id==='kscope') && !__as.NODES['gm-kscope']"), 'not on any game shelf of the home wheel')
    check(J(f"(()=>{{const K={T}.K; return !!K.gl && !K.flat}})()"), 'WebGL running')
    full = J("(()=>{const r=document.getElementById('ksgl').getBoundingClientRect();return [r.left,r.top,r.width,r.height,innerWidth,innerHeight]})()")
    check(full[0] == 0 and full[1] == 0 and abs(full[2] - full[4]) < 1 and abs(full[3] - full[5]) < 1, f'fills the screen edge to edge {full}')
    def shot(name): pg.screenshot(path=f'/tmp/kscope/{name}.png')
    def px(): return J(f"Array.from({T}.grab())")
    def diff(a, b): return sum(abs(a[i] - b[i]) for i in range(0, len(a), 4)) / (len(a) / 4)
    for i in range(6):
        J(f"{T}.setVar({i})"); pg.wait_for_timeout(1800); a = px(); pg.wait_for_timeout(900); b2 = px(); n = J(f"{T}.VARS[{i}].n")
        bright = sum(a[k] + a[k + 1] + a[k + 2] for k in range(0, len(a), 4)) / (len(a) / 4) / 3
        check(diff(a, b2) > 0.4 and bright > 6, f'{n}: draws (brightness {bright:.0f}) and keeps changing (change {diff(a, b2):.1f})'); shot(f'{i}-{J(f"{T}.VARS[{i}].id")}')
    J(f"{T}.setVar(4)"); pg.wait_for_timeout(1500)
    before = px(); pg.touchscreen.tap(120, 300); pg.wait_for_timeout(60); after = px(); check(diff(before, after) > 0.5, 'a tap changes the picture at once')
    r0 = J(f"{T}.K.rot")
    pg.mouse.move(300, 420); pg.mouse.down()
    for k in range(14): import math; a = k / 14 * 3.1; pg.mouse.move(195 + 110 * math.cos(a), 422 + 110 * math.sin(a)); pg.wait_for_timeout(16)
    pg.mouse.up(); pg.wait_for_timeout(700); check(abs(J(f"{T}.K.rv")) > .2 and abs(J(f"{T}.K.rot") - r0) > .3, 'circling turns the mirrors and they keep turning after letting go')
    pg.mouse.move(195, 700); pg.mouse.down(); pg.mouse.move(195, 690); pg.wait_for_timeout(700); held = J(f"Object.values({T}.K.pts).some(p=>p.held)"); pg.mouse.up(); check(held, 'holding still becomes a held note')
    J("window.__notes=0; const o=__gx.MUS.hit; __gx.MUS.hit=function(){window.__notes++; return o.apply(this,arguments)}")
    pg.mouse.move(20, 780); pg.mouse.down()
    for y in range(780, 300, -40): pg.mouse.move(20, y); pg.wait_for_timeout(80)
    pg.mouse.up(); pg.wait_for_timeout(200)
    pg.mouse.click(195, 250); pg.wait_for_timeout(150); n1 = J("window.__notes"); check(n1 >= 4, f'hidden notes: sliding up the left edge and tapping the middle play notes ({n1})')
    z = J(f"[{T}.zoneAt(10,700).role,{T}.zoneAt(380,700).role,{T}.zoneAt(195,422).role,{T}.zoneAt(195,150).role]"); check(z == ['bass', 'ch', 'home', 'mel'], f'zones in the same places every time {z}')
    J("__gx.MUS.setOn(false)"); pg.wait_for_timeout(1500); v0 = J("__as.voices()")
    pg.mouse.click(195, 250); pg.mouse.click(20, 600); pg.wait_for_timeout(60); v1 = J("__as.voices()"); check(v1 <= v0, f'silent play: Sound off, touches make no sound (voices {v0} -> {v1})')
    J("__gx.MUS.setOn(true)")
    J(f"{T}.keyboard(true)"); pg.wait_for_timeout(700); kb = J("__gx.STAGE.active() && __gx.STAGE.keys().length>10"); check(kb, 'a Jam keyboard skin lies over the picture'); shot('6-keyboard')
    J(f"{T}.K.mix<1 || true"); a = px(); pg.wait_for_timeout(400); b2 = px(); check(diff(a, b2) > .3, 'the picture keeps moving under the keyboard')
    J("document.querySelector('#gxks').click()"); pg.wait_for_timeout(300); check(J("__gx.STAGE.away() && __gx.STAGE.keys().length===0"), 'the keyboard slides away at once')
    J("document.querySelector('#gxks').click()"); J(f"{T}.keyboard(false)"); pg.wait_for_timeout(300); check(not J("__gx.STAGE.active()"), 'keyboard off again')
    J("document.querySelector('#ksst').click()"); pg.wait_for_timeout(500); rows = J("Array.from(document.querySelectorAll('#gxms .gxmss')).map(h=>h.textContent)"); check(any('Hidden notes' in r for r in rows) and any('Sound' == r for r in rows), f'settings in the music panel: {rows[:9]}'); shot('7-panel')
    check(not any('Kaleidoscope' in r for r in rows), 'the looks are not among the sound settings')
    J("document.querySelector('#gxms [data-gx]').click()"); pg.wait_for_timeout(4200); check(J("document.getElementById('gx').classList.contains('ksidle')"), 'controls fade away while playing (Home stays faint)')
    J(f"{T}.dialOpen()"); pg.wait_for_timeout(600); check(J("document.querySelectorAll('#ksdial [data-v] img').length")==6, 'the looks dial: six miniature kaleidoscopes'); shot('8-dial')
    J("document.querySelector('#ksdial [data-v=\"1\"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0}))") ; J(f"{T}.dialClose()")
    J("__gx.close()"); pg.wait_for_timeout(500); check(J("!document.getElementById('gx').classList.contains('on') && !document.getElementById('ksgl')"), 'Home closes it and frees the WebGL picture')
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
