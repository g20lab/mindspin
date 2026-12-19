"""FidgetSpin foundation (phase one, 18 Dec 2026): the collection registry, each of the 18 kaleidoscopes on its own (draws,
keeps moving, opens sharp at the phone's native resolution, never opens black, zooming out reveals more of its world),
the shared quality governor, the loop pedal and held notes in every look, the no-burst rule after a stall, and the shared
experience kit (motion, touch → notes, particles, springs, layers).
Usage: python3 tests/preview/fidget_foundation.py [webkit|chromium]   (after a preview build)"""
import sys, math
from playwright.sync_api import sync_playwright
from common import serve, MOCK, URL
eng = sys.argv[1] if len(sys.argv) > 1 else 'webkit'
serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what, flush=True); (None if ok else bad.append(what))
T = "__gx.G.cur.test"
METER = """(()=>{const {AC,OUT}=__aud();const an=AC.createAnalyser();an.fftSize=2048;OUT.connect(an);window.__lvl=()=>{const a=new Float32Array(2048);an.getFloatTimeDomainData(a);let s=0;for(const v of a)s+=v*v;return Math.sqrt(s/a.length)};
  window.__meas=ms=>new Promise(r=>{let mx=0,sum=0,k=0;const t0=performance.now();const iv=setInterval(()=>{const l=__lvl();mx=Math.max(mx,l);sum+=l;k++;if(performance.now()-t0>ms){clearInterval(iv);r([+(sum/k).toFixed(4),+mx.toFixed(4)])}},30)})})()"""
with sync_playwright() as pw:
    args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if eng == 'chromium' else []
    b = getattr(pw, eng).launch(args=args)
    pg = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=eng == 'chromium', has_touch=True, device_scale_factor=3); pg.add_init_script(MOCK)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'warning' and 'kscope' in m.text and errs.append(m.text[:300]))
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort())
    pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(800); J = pg.evaluate
    J("Object.keys(localStorage).filter(k=>k.startsWith('ms_xpq_')).forEach(k=>localStorage.removeItem(k))")   # a phone that has never played them

    # ---- the registry: eight collections, three on the wheel, five hidden until ready
    allc = J("__gx.XP.all().sort((a,b)=>a.order-b.order).map(c=>c.id)"); vis = J("__gx.XP.visible().map(c=>c.id)")
    check(allc == ['classic', 'multi', 'kscope', 'instruments', 'nature', 'architecture', 'sports', 'cosmos'], f'eight collections, in order: {allc}')
    check(vis == ['classic', 'multi', 'kscope', 'instruments'], f'only the ready ones show (Instruments since trial 151): {vis}')
    fams = J("__as.NODES['sh-spin'].c.map(x=>x.n)"); check(fams == ['Classic spinners', 'Multi-mechanism spinners', 'Kaleidoscopes', 'Instruments'], f'the wheel: {fams}')
    check(J("!Object.keys(__as.NODES).some(k=>/^spf-(nature|architecture|sports|cosmos)$/.test(k))"), 'no empty collection anywhere on the wheel')
    J("__gx.XP.experience('nature',{id:'t',n:'Test',ready:false})"); check(J("!__gx.XP.visible().some(c=>c.id==='nature')"), 'a collection with only unfinished experiences stays hidden')

    # ---- every kaleidoscope on its own
    def br(a): return sum(a[k] + a[k + 1] + a[k + 2] for k in range(0, len(a), 4)) / (len(a) / 4) / 3
    def dark(a): return sum(1 for k in range(0, len(a), 4) if a[k] + a[k + 1] + a[k + 2] < 45) / (len(a) / 4)
    def outer(a, nx=12):   # the share of the screen away from the middle that shows something (the grab is nx x 2nx points)
        ny = len(a) // 4 // nx; pts = [(k // 4 % nx, k // 4 // nx) for k in range(0, len(a), 4)]
        far = [k for k, (x, y) in zip(range(0, len(a), 4), pts) if math.hypot((x + .5) / nx - .5, ((y + .5) / ny - .5) * 2.16) > .42]
        return sum(1 for k in far if a[k] + a[k + 1] + a[k + 2] > 90) / len(far)
    names = J("__gx.kscope().looks.map(v=>v.n)"); check(len(names) == 36, f'36 looks: 18 Kaleidoscopes + 18 Instrument editions ({len(names)})')
    for i, n in enumerate(names):
        J(f"localStorage.setItem('ms_ks_var','{i}')"); J("__gx.open('kscope',{direct:true})"); J("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        a0 = J(f"Array.from({T}.grab())"); w = J(f"[{T}.K.cv.width, innerWidth, devicePixelRatio, {T}.K.lost]")
        pg.wait_for_timeout(1500); a1 = J(f"Array.from({T}.grab())")
        ch = sum(abs(a0[k] - a1[k]) for k in range(len(a0))) / len(a0)
        zx = J(f"{T}.VARS[{i}].zx || 1.6"); inf = J(f"{T}.VARS[{i}].inf")
        J(f"{T}.K.z=0;{T}.K.zu=0"); pg.wait_for_timeout(120); dk0 = dark(J(f"Array.from({T}.grab())"))
        if not inf: J(f"{T}.K.z={zx};{T}.K.zu={zx}"); pg.wait_for_timeout(150)
        outs = []
        for _ in range(3): outs.append(J(f"Array.from({T}.grab(36,72))")); pg.wait_for_timeout(350)   # three moments, finely sampled: small far-off pieces count
        out = max(outs, key=lambda o: outer(o, 36)); dk = dark(out); ou = outer(out, 36)   # zoomed right out, there is still something to see away from the middle
        check(br(a0) > 6 and not w[3] and ch > .15 and w[0] == round(w[1] * min(3, w[2])) and (inf or ou > .07),   # finely sampled: a look shrunk to one object in the middle shows ~0-2% out here (Lotus was 1% before trial 150); a rosette or garden shows 9% or more
              f'{n}: first frame not black ({br(a0):.0f}), keeps moving ({ch:.1f}), native resolution {w[0]}px for {w[1]}pt at {w[2]}x, zoomed out {"(travels for ever)" if inf else f"to {zx}: {ou:.0%} of the outer screen alive, {dk:.0%} dark (home {dk0:.0%})"}')
        J("__gx.close()"); pg.wait_for_timeout(250)
    # reopening after a close: the old picture's lost-context event must not blank the new one
    for k in range(3):
        J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(600); a = J(f"Array.from({T}.grab())"); lost = J(f"{T}.K.lost")
        check(br(a) > 6 and not lost, f'reopened {k + 1}: picture shows ({br(a):.0f}), not blanked'); J("__gx.close()"); pg.wait_for_timeout(300)

    # ---- quality: sustained slowness only, its own per look, careful recovery
    q = J("""(()=>{const q=__gx.XP.quality('test_q'),r=[];const feed=(ms,n)=>{for(let i=0;i<n;i++)q.frame(ms/1000)};const s0=q.scale;
      feed(16.7,40);for(let i=0;i<6;i++)feed(i%2?60:16.7,1),feed(16.7,39);r.push(q.scale===s0);   /* hiccups: no change */
      feed(30,22);r.push(q.scale===s0);feed(30,22);r.push(q.scale<s0);const s1=q.scale;           /* two slow windows: down */
      feed(16.7,40*8);r.push(q.scale>s1&&q.scale<s0);                                             /* recovers, not past the level that was too slow */
      feed(4000,10);r.push(true);return [r,s0,s1,q.scale]})()""")
    check(all(q[0]), f'quality: ignores hiccups, steps down after sustained slowness, climbs back below the failing level {q[1:]}')
    J("Object.keys(localStorage).filter(k=>k.startsWith('ms_xpq_')).forEach(k=>localStorage.removeItem(k))")   # forget what the pass above learned
    J("localStorage.setItem('ms_xpq_ks_crystal','1.2')"); J("localStorage.setItem('ms_ks_var','1')"); J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(400)
    s = J(f"[{T}.K.qg.key,{T}.K.qg.scale]"); check(s[1] == 3, f'a slow look does not make the next one soft: Liquid Prism opens at {s[1]}x')
    J(f"{T}.setVar(0)"); pg.wait_for_timeout(500); s = J(f"[{T}.K.qg.key,{T}.K.qg.scale]"); check(s[0] == 'ks_crystal' and 1.2 <= s[1] < 1.4, f'each look keeps what this phone settled on for it, trying a little higher: {s}')
    J("__gx.close()"); pg.wait_for_timeout(300); J("Object.keys(localStorage).filter(k=>k.startsWith('ms_xpq_')).forEach(k=>localStorage.removeItem(k))")

    # ---- loop pedal in every look: record, play, overdub, clear, and nothing left playing after Home
    J(METER); J("localStorage.setItem('ms_ks_var','0')"); J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(800)
    lbad = []
    for i, n in enumerate(names):
        J(f"{T}.setVar({i})"); pg.wait_for_timeout(500); J("__gx.MUS.lpClear()"); J("__gx.MUS.loop()")
        for x, y in [(195, 250), (20, 600), (370, 600), (120, 330)]: pg.mouse.click(x, y); pg.wait_for_timeout(180)
        J("__gx.MUS.loop()"); st = J("[__gx.MUS.LP.st, __gx.MUS.LP.ev.length, +__gx.MUS.LP.len.toFixed(2)]")
        J("__gx.MUS.loop()"); pg.mouse.click(300, 250); J("__gx.MUS.loop()"); dub = J("[__gx.MUS.LP.st, __gx.MUS.LP.ev.length]")
        J("__gx.MUS.lpClear()"); cl = J("[__gx.MUS.LP.st, !!__gx.MUS.LP.timer]")
        if not (st[0] == 'play' and st[1] >= 4 and st[2] > .4 and dub == ['play', st[1] + 1] and cl == ['empty', False]): lbad.append((n, st, dub, cl))
    check(not lbad, f'loop: record → play → overdub → clear the same in all 36 looks {lbad[:3]}')
    J("__gx.MUS.loop()"); pg.mouse.click(195, 250); pg.wait_for_timeout(300); pg.mouse.click(20, 600); J("__gx.MUS.loop()"); pg.wait_for_timeout(400)
    J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(4000)   # the last notes ring out naturally (hall reverb); the loop itself must be gone
    lv = J("__meas(1200)"); check(not J("__gx.G.on") and J("__gx.MUS.LP.st") == 'empty' and lv[0] < .01 and lv[1] < .03, f'Home: the loop stops with the kaleidoscope, silence after ({lv})')

    # ---- after a stall (screen dimmed, a call), the loop carries on in time: no burst of missed notes
    J("localStorage.setItem('ms_ks_var','0'); localStorage.setItem('ms_xpq_ks_crystal','1.2')")   # touch tests at a lighter resolution: the test machine has no GPU
    J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(600)
    J("__gx.MUS.loop()"); [pg.mouse.click(195, 250 + k * 40) or pg.wait_for_timeout(200) for k in range(6)]; J("__gx.MUS.loop()"); pg.wait_for_timeout(600)
    burst = J("""new Promise(r=>{const MUS=__gx.MUS,LP=MUS.LP,{AC}=__aud();let n=0;const K=window.KIT||null;
      const keys=Object.keys(__aud().KIT||{});const kit=__aud().KIT;const orig={};keys.forEach(k=>{orig[k]=kit[k];kit[k]=function(){n++;return orig[k].apply(this,arguments)}});
      LP.from=AC.currentTime-4*LP.len;setTimeout(()=>{keys.forEach(k=>{kit[k]=orig[k]});r([n,LP.ev.length])},60)})""")
    check(burst[0] <= burst[1], f'no pile-up after a stall: {burst[0]} notes fired in 60 ms for a loop of {burst[1]} notes (4 missed passes would be {4 * burst[1]})')
    J("__gx.MUS.lpClear()")

    # ---- notes locked on by holding: the same spot lets them go; the loop button held with no loop lets go of all
    J("localStorage.setItem('ms_ks_latch','1')")
    PE = "(t,x,y,id)=>{const cv=__gx.G.cv,r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x,clientY:r.top+y,bubbles:true,pointerType:'touch',isPrimary:true}))}"
    def hold(x, y, pid=11):   # a finger held still until the kaleidoscope takes it as a held note (the test machine draws slowly)
        J(f"({PE})('pointerdown',{x},{y},{pid})"); pg.wait_for_function("Object.values(__gx.G.cur.test.K.pts).some(P=>P.held)", timeout=20000); J(f"({PE})('pointerup',{x},{y},{pid})"); pg.wait_for_timeout(200)
    def tap(x, y, pid=12): J(f"({PE})('pointerdown',{x},{y},{pid})"); pg.wait_for_timeout(60); J(f"({PE})('pointerup',{x},{y},{pid})"); pg.wait_for_timeout(200)
    hold(195, 150)
    on1 = J("__gx.MUS.riffOn('ksl'+__gx.G.cur.test.zoneAt(195,150).key)")
    tap(195, 150); on2 = J("__gx.MUS.riffOn('ksl'+__gx.G.cur.test.zoneAt(195,150).key)")
    check(on1 and not on2, f'a locked note: on after holding ({on1}), let go by touching its spot again ({on2})')
    for y in (150, 650):
        hold(20, y, 13 + y)
    n_on = J("__gx.G.cur.stopHeld ? (()=>{const n=['L0','L1','L2','L3','L4','L5','L6'].filter(k=>__gx.MUS.riffOn('ksl'+k)).length; return n})() : -1")
    J("(()=>{const b=document.querySelector('#gxlp')||[...document.querySelectorAll('#gx button')].find(x=>/loop/i.test(x.getAttribute('aria-label')||''));b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));window.__lpb=b})()")
    pg.wait_for_timeout(1600); J("window.__lpb.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))")
    left = J("['L0','L1','L2','L3','L4','L5','L6','C'].concat([0,1,2,3,4,5,6,7].flatMap(s=>['i'+s,'o'+s])).filter(k=>__gx.MUS.riffOn('ksl'+k)).length")
    check(n_on >= 2 and left == 0, f'holding the loop button with no loop lets go of every locked note ({n_on} → {left})')
    J("localStorage.setItem('ms_ks_latch','0')"); J("__gx.close()"); pg.wait_for_timeout(300)

    # ---- the shared kit
    kit = J("""(()=>{const X=__gx.XP,r={};
      const v=X.voicer({gap:50});let n=0;const stop=[];r.vEnter=v.touch(1,'a',()=>{n++;return()=>stop.push('a')},true);r.vStay=!v.touch(1,'a',()=>{n++});
      r.vGap=!v.touch(1,'b',()=>{n++});v.release(1);r.vRelease=stop.length===1&&n===1&&v.held()===0;
      const P=X.particles(8);for(let i=0;i<12;i++)P.emit({x:0,y:0,vx:1,max:.5});r.pPool=P.live()===8;P.step(.6);r.pDie=P.live()===0;
      const S=X.springs({gy:9.8});const a=S.point(0,0,true),b=S.point(0,1);S.link(a,b,80,1);for(let i=0;i<300;i++)S.step(1/60);r.spring=b.y>1&&b.y<1.3&&Math.abs(b.vy)<.05;
      const m=X.motion('gravity');m.read(.016);r.motionOff=m.x===0&&m.gy===1;
      const L=X.layers([{src:'shots/fidget-1.jpg',depth:.2,credit:'MindSpin'}]);L.preload();r.layers=L.credits().length===1;return r})()""")
    check(all(kit.values()), f'kit: touch → notes, particle pool, springs, motion (touch-only safe), layers {kit}')
    J("localStorage.setItem('ms_ks_var','0')")
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
