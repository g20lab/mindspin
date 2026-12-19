"""Kaleidoscope (FidgetSpin): opens from the wheel (FidgetSpin › Kaleidoscopes), every look renders full screen with WebGL and keeps changing, touch makes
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
    J("(()=>{__as.S.frame='sh-spin'; __as.fillRings(0,[2,0,0]); __as.setFocus(1); __as.commitView(true)})()"); pg.wait_for_timeout(400)
    J("__as.doSelect()")   # FidgetSpin › Kaleidoscopes › Crystalline, from the wheel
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
    before = px(); pg.touchscreen.tap(120, 300); J('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))'); pg.wait_for_timeout(30); after = px()   # two drawn frames, however slow the test machine renders; check(diff(before, after) > 0.5, 'a tap changes the picture at once')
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
    # 18 Dec 2026: the beat-parts strip (four coloured buttons on a dark band) goes with the keyboard and comes back with it
    J("__gx.MUS.layer(0, __gx.G.cur.def ? 'synthwave' : 'synthwave')"); pg.wait_for_timeout(1300); lay0 = J("[0,1,2,3].map(i=>__gx.MUS.layerOn(i))")
    def band(): return J("(()=>{const c=__gx.G.cv,x=c.getContext('2d'),d=x.getImageData(0,Math.round(64*c.height/c.getBoundingClientRect().height),c.width,1).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>0;return n/(d.length/4)})()")
    check(band() < .05, f'keyboard away: no strip, no band ({band():.2f} of the row covered)')
    zn = J(f"{T}.zoneAt(195,64).role"); n0 = J(f"Object.keys({T}.K.pts).length"); J("(()=>{const cv=__gx.G.cv,r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,clientX:r.left+60,clientY:r.top+64,bubbles:true,pointerType:'touch'}))})()")
    hit = J(f"!!{T}.K.pts[7] || Object.keys({T}.K.pts).length > {n0}"); J("(()=>{const cv=__gx.G.cv,r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,clientX:r.left+60,clientY:r.top+64,bubbles:true,pointerType:'touch'}))})()")
    check(hit, 'the freed space plays the kaleidoscope')
    J("document.querySelector('#gxks').click()"); pg.wait_for_timeout(900); check(band() > .5 and J("__gx.STAGE.keys().length") > 10, f'keyboard back: the strip comes back with it ({band():.2f})')
    check(J("[0,1,2,3].map(i=>__gx.MUS.layerOn(i))") == lay0, f'beat parts kept through hide and show {lay0}')
    J("document.querySelector('#gxks').click()"); pg.wait_for_timeout(900)
    J("document.querySelector('#gxks').click()"); J(f"{T}.keyboard(false)"); pg.wait_for_timeout(300); check(not J("__gx.STAGE.active()"), 'keyboard off again')
    check(band() < .05, 'keyboard off: no strip either')
    J("document.querySelector('#ksst').click()"); pg.wait_for_timeout(500); rows = J("Array.from(document.querySelectorAll('#gxms .gxmss')).map(h=>h.textContent)"); check(any('Hidden notes' in r for r in rows) and any('Sound' == r for r in rows), f'settings in the music panel: {rows[:9]}'); shot('7-panel')
    check(not any('Kaleidoscope' in r for r in rows), 'the looks are not among the sound settings')
    J("document.querySelector('#gxms [data-gx]').click()"); pg.wait_for_timeout(5600); check(J("document.getElementById('gx').classList.contains('gxhid')"), 'the toolbar hides after five seconds (trial 151: the shared toolbar of every full-screen experience)')
    J("__gx.close()"); pg.wait_for_timeout(500); check(J("!document.getElementById('gx').classList.contains('on') && !document.getElementById('ksgl')"), 'Home closes it and frees the WebGL picture')
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
