"""FidgetSpin › Instruments (trial 151): the eighteen instruments one by one. Each opens from the registry with its own
curated sound and groove (and no backing track starts by itself), draws a moving picture at the phone's native resolution
from the first frame, reveals more of its world when zoomed out, plays notes by touch (strikes, holds, bows, slides,
strums, fields), locks and lets go of held notes where it has them, records into the loop pedal, and leaves nothing
sounding behind it. Then the toolbar that hides after five seconds (and only there).
Usage: python3 tests/preview/instruments.py [webkit|chromium]   (after a preview build)"""
import sys, math
from playwright.sync_api import sync_playwright
from common import serve, MOCK, URL
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'
serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what, flush=True); (None if ok else bad.append(what))
T = "__gx.G.cur.test"
PE = "(t,x,y,id)=>{const cv=__gx.G.cv,r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x,clientY:r.top+y,bubbles:true,pointerType:'touch'}))}"
FAM = {'Percussion': ['thunder', 'earth', 'geom'], 'Keys': ['ikeys', 'liquid', 'prism'], 'Strings': ['elastic', 'resonance', 'gravity'],
       'Woodwinds': ['airflow', 'sax', 'whisper'], 'Brass': ['solar', 'brasswave', 'horizon'], 'Electronic': ['magnetic', 'nebula', 'pulse']}
with sync_playwright() as pw:
    args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if eng == 'chromium' else []
    b = getattr(pw, eng).launch(args=args)
    pg = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=eng == 'chromium', has_touch=True, device_scale_factor=3); pg.add_init_script(MOCK)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'warning' and 'xp ' in m.text and errs.append(m.text[:300]))
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort())
    pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(800); J = pg.evaluate
    J("Object.keys(localStorage).filter(k=>k.startsWith('ms_xpq_')).forEach(k=>localStorage.removeItem(k))")
    J("localStorage.setItem('ms_mus_groove','\"rock\"')")   # the player's own groove: each instrument must bring its own and give this one back
    J("window.__n=0;const o=__gx.MUS.note;__gx.MUS.note=function(){__n++;return o.apply(this,arguments)};const r=__gx.MUS.rec;__gx.MUS.rec=function(){__n++;return r.apply(this,arguments)};")

    items = J("__gx.XP.items('instruments').map(e=>[e.id,e.n,e.fam])")
    check(len(items) == 18 and all(sorted(i[0] for i in items if i[2] == f) == sorted(ids) for f, ids in FAM.items()), f'eighteen instruments, three in each of six families ({len(items)})')
    check(J("__gx.XP.visible().map(c=>c.id)") == ['classic', 'multi', 'kscope', 'instruments'], 'the Instruments collection is on the wheel; Nature, Architecture, Sports and Cosmos stay hidden')
    def br(a): return sum(a[k] + a[k + 1] + a[k + 2] for k in range(0, len(a), 4)) / (len(a) / 4) / 3
    def outer(a):
        far = [k for k in range(0, len(a), 4) if math.hypot(((k // 4) % 12 + .5) / 12 - .5, (((k // 4) // 12 + .5) / 24 - .5) * 2.16) > .42]
        return sum(1 for k in far if a[k] + a[k + 1] + a[k + 2] > 60) / len(far)
    def scr(x, y): return J(f"(()=>{{const m=Math.min(innerWidth,innerHeight);return [innerWidth/2+({x})*m, innerHeight/2-({y})*m]}})()")
    for k, (iid, name, fam) in enumerate(items):
        J(f"__gx.XP.items('instruments')[{k}].open()"); J("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        d = J(f"({{groove:{T}.S.d.groove}})")
        a0 = J(f"Array.from({T}.grab())"); w = J(f"[{T}.R.cv.width, innerWidth, devicePixelRatio, {T}.R.lost, !!{T}.R.prog[{T}.S.d.id]]")
        g0 = J("JSON.parse(localStorage.getItem('ms_mus_groove'))"); run = J("!!(__gx.MUS.running && __gx.MUS.running())")
        pg.wait_for_timeout(1300); a1 = J(f"Array.from({T}.grab())"); ch = sum(abs(a0[i] - a1[i]) for i in range(len(a0))) / len(a0)
        zx = J(f"{T}.S.d.zx||1.8"); home = outer(a0); J(f"{T}.S.z={zx};{T}.S.zu={zx}"); pg.wait_for_timeout(200); far = outer(J(f"Array.from({T}.grab())")); J(f"{T}.S.z=0;{T}.S.zu=0")
        check(br(a0) > 4 and w[4] and not w[3] and ch > .1 and w[0] == round(w[1] * min(3, w[2])) and far > .12 and g0 == d['groove'] and not run,
              f'{fam} · {name}: draws from the first frame ({br(a0):.0f}), moves ({ch:.1f}), native {w[0]}px, zoomed out to {zx}: {far:.0%} of the outer screen alive (home {home:.0%}); its groove {g0}, no backing started')
        # play it: three touches on its elements (with a little movement, which bows, slides and breathes), then let go of everything
        J("window.__n=0"); els = J(f"{T}.S.els.map(e=>e.seg?[(e.seg[0]+e.seg[2])/2,(e.seg[1]+e.seg[3])/2]:[e.x==null?null:e.x,e.y==null?null:e.y])")
        pts = [scr(e[0], e[1]) for e in els[:3] if e[0] is not None and e[1] is not None] or [[195, 700], [140, 560], [260, 640]]
        for j, (x, y) in enumerate(pts):
            J(f"({PE})('pointerdown',{x},{y},{30 + j})")
            for s in range(6): pg.wait_for_timeout(45); J(f"({PE})('pointermove',{x + (s % 2) * 28 - 14},{y + s * 2},{30 + j})")
            J(f"({PE})('pointerup',{x},{y},{30 + j})"); pg.wait_for_timeout(120)
        n = J("__n"); held = J(f"Object.keys({T}.S.pts).length")
        # hold-to-latch where it has it: a still finger locks a part on, the same place lets it go
        lat = None
        if J(f"['strike','pulse','strum'].includes({T}.S.d.mech) && !{T}.S.d.noLatch && {T}.S.els.length>0"):
            x, y = pts[0]; J(f"({PE})('pointerdown',{x},{y},50)"); pg.wait_for_function(f"Object.values({T}.S.pts).some(P=>P.held)", timeout=20000); J(f"({PE})('pointerup',{x},{y},50)")
            l1 = J(f"{T}.S.els.filter(e=>e.latched).length"); J(f"({PE})('pointerdown',{x},{y},51)"); pg.wait_for_timeout(60); J(f"({PE})('pointerup',{x},{y},51)"); l2 = J(f"{T}.S.els.filter(e=>e.latched).length")
            lat = (l1, l2)
        check(n >= 3 and held == 0 and (lat is None or (lat[0] >= 1 and lat[1] == 0)), f'{name}: touches play ({n} notes), every finger released{"" if lat is None else f", hold locks on and a touch lets go {lat}"}')
        # the loop pedal records what it plays
        J("__gx.MUS.lpClear(); __gx.MUS.loop()"); x, y = pts[0]
        J(f"({PE})('pointerdown',{x},{y},60)"); [pg.wait_for_timeout(50) or J(f"({PE})('pointermove',{x + 20 - s * 8},{y + s},60)") for s in range(5)]; J(f"({PE})('pointerup',{x},{y},60)"); pg.wait_for_timeout(500)
        x2, y2 = pts[-1]; J(f"({PE})('pointerdown',{x2},{y2},61)"); [pg.wait_for_timeout(50) or J(f"({PE})('pointermove',{x2 + 20 - s * 8},{y2 + s},61)") for s in range(5)]; J(f"({PE})('pointerup',{x2},{y2},61)"); pg.wait_for_timeout(300)
        J("__gx.MUS.loop()"); lp = J("[__gx.MUS.LP.st, __gx.MUS.LP.ev.length]")
        check(lp[0] == 'play' and lp[1] >= 2, f'{name}: the loop pedal records it and plays it back {lp}')
        J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(500)
        left = J("[__vx.live(), __gx.MUS.LP.st, JSON.parse(localStorage.getItem('ms_mus_groove'))]")
        check(left == [0, 'empty', 'rock'] and not J("__gx.G.on"), f'{name}: Home leaves nothing sounding, the loop stopped, your own groove back {left}')
    # ---- the toolbar of the full-screen experiences
    J("__gx.XP.items('instruments')[0].open()"); pg.wait_for_timeout(1000)
    vis = lambda: J("!document.getElementById('gx').classList.contains('gxhid')")
    check(vis(), 'toolbar shows on opening')
    for t in range(3): x, y = scr(0, -.43); J(f"({PE})('pointerdown',{x},{y},70)"); pg.wait_for_timeout(80); J(f"({PE})('pointerup',{x},{y},70)"); pg.wait_for_timeout(1500)
    pg.wait_for_timeout(1300); check(not vis(), 'after five seconds without touching it, the toolbar hides, even while playing')
    J("window.__n=0"); J(f"({PE})('pointerdown',195,600,71)"); pg.wait_for_timeout(80); J(f"({PE})('pointerup',195,600,71)"); check(not vis(), 'playing does not bring it back')
    J("window.__n=0"); J(f"({PE})('pointerdown',200,8,72)"); pg.wait_for_timeout(60); J(f"({PE})('pointerup',200,8,72)"); pg.wait_for_timeout(100)
    check(vis() and J("__n") == 0, 'a touch along the very top edge brings it back, and plays nothing')
    bar = J("(()=>{const g=document.querySelector('#gx .gxbar');const r=g.getBoundingClientRect();const c=document.getElementById('instgl').getBoundingClientRect();return [r.top,c.top,c.height,innerHeight]})()")
    check(bar[1] == 0 and abs(bar[2] - bar[3]) < 1, f'the picture fills the whole screen under the toolbar (no reserved strip) {bar}')
    J("document.querySelector('#gxms [data-gx]') ? document.querySelector('#gxms [data-gx]').click() : __gx.MUS.sheet()"); pg.wait_for_timeout(6000)
    check(vis(), 'with the music panel open it stays (adjusting a setting)')
    J("__gx.MUS.sheet && __gx.MUS.M.sheet && __gx.MUS.sheet()"); J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(500)
    J("__gx.open('bowl',{direct:true})"); pg.wait_for_timeout(6500)
    check(not J("document.getElementById('gx').classList.contains('gxhid')"), 'games keep their bar and score (Bowling after six seconds)')
    J("__gx.close()")
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
