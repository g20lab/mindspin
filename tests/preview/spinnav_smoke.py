"""Spinners on the MindSpin wheel (17 Dec 2026): FidgetSpin › family › spinner. Every spinner launches from the wheel's own
two rings and Select, comes back to the same spot on the wheel, and FidgetSpin's panel no longer has launch buttons.
Usage: python3 tests/preview/spinnav_smoke.py   (after a preview build)"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what); (None if ok else bad.append(what))
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("__as.goHome && 0"); home = J("__as.RG[0].list.map(x=>x.n)"); check(home[0] == 'FidgetSpin' and len(home) == 7, f'home wheel unchanged: {home}')
    def at(frame, outer, inner, focus):   # put the wheel on a spot, as turning the rings would
        J(f"(()=>{{__as.S.frame='{frame}'; __as.fillRings(0,[{outer},{inner},0]); __as.setFocus({focus}); __as.commitView(true)}})()"); pg.wait_for_timeout(250)
    def spot(): return J("[__as.S.frame, __as.S.focus, __as.RG[0].list[((Math.round(__as.RG[0].pos)%__as.RG[0].list.length)+__as.RG[0].list.length)%__as.RG[0].list.length].n, __as.RG[1].list.length ? __as.RG[1].list[((Math.round(__as.RG[1].pos)%__as.RG[1].list.length)+__as.RG[1].list.length)%__as.RG[1].list.length].n : null]")
    at('home', 0, 0, 0); J("__as.doSelect()"); pg.wait_for_timeout(700)
    fams = J("__as.RG[0].list.map(x=>x.n)"); check(J("__as.S.frame") == 'sh-spin' and fams == ['Classic spinners', 'Multi-mechanism spinners', 'Kaleidoscopes', 'Instruments'], f'Select on FidgetSpin: the families on the outer ring {fams}')
    check(J("document.querySelectorAll('#ring2')[0].style.display") == 'none', 'still two rings (no third ring)')
    # Kaleidoscopes (18 Dec 2026): the inner ring previews all eighteen; Select fills both rings, bright looks outside, calm inside
    allk = J("__gx.kscope().looks.filter(v=>!v.fam).map(v=>v.n)")   # the original eighteen; the Instrument editions are under Instruments
    at('sh-spin', 2, 0, 0); looks = J("__as.RG[1].list.map(x=>x.n)"); check(sorted(looks) == sorted(allk) and len(looks) == 18, f'Kaleidoscopes: all eighteen looks on the inner ring ({len(looks)})')
    check(J("__as.RG[1].list.every(x=>x.ic.startsWith('pic:shots/fidget-k-'))") and J("document.querySelectorAll('#ring1 image[href^=\"shots/fidget-k-\"]').length") >= 6, 'the looks show their own miniatures on the ring')
    J("__as.doSelect()"); pg.wait_for_timeout(400)
    outer = J("__as.RG[0].list.map(x=>x.n)"); inner = J("__as.RG[1].list.map(x=>x.n)"); fr = J("__as.S.frame")
    check(fr == 'spf-kscope' and len(outer) + len(inner) == 18 and not set(outer) & set(inner), f'Select on Kaleidoscopes: both rings fill with looks ({len(outer)} bright outside, {len(inner)} calm inside)')
    for ring, idx in ((0, 0), (0, len(outer) - 1), (1, 0), (1, len(inner) - 1)):
        want = (outer if ring == 0 else inner)[idx]
        J(f"(()=>{{__as.S.frame='spf-kscope'; __as.fillRings(0,[{idx if ring == 0 else 0},{idx if ring == 1 else 0},0]); __as.setFocus({ring}); __as.commitView(true)}})()"); pg.wait_for_timeout(250)
        J("__as.doSelect()"); pg.wait_for_timeout(1300)
        on = J("__gx.G.on && __gx.G.cur.id==='kscope'"); look = J("__gx.G.cur.test.VARS[__gx.G.cur.test.K.shown].n") if on else None
        check(on and look == want, f'Select on the {"outer" if ring == 0 else "inner"} ring launches {want} directly ({look})')
        J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(700)
        sp = spot(); check(not J("document.getElementById('gx').classList.contains('on')") and sp[0] == 'spf-kscope' and want in sp, f'Home goes back to the same spot on the wheel {sp}')
    check(J("!document.querySelector('#ksv') && !document.querySelector('#ksdial')"), 'no looks wheel inside the Kaleidoscope')
    # Instruments (18 Dec 2026): the eighteen Instrument editions of the Kaleidoscope on the inner ring, each launched by Select, Home back to the same spot
    edn = J("__gx.kscope().looks.filter(v=>v.fam==='inst').map(v=>v.n)")
    at('sh-spin', 3, 0, 0); ins = J("__as.RG[1].list.map(x=>x.n)"); check(len(ins) == 18 and ins == edn, f'Instruments: the eighteen editions on the inner ring ({len(ins)}: {ins[:4]}…)')
    check(J("__as.RG[1].list.every(x=>x.ic.startsWith('pic:shots/fidget-k-'))"), 'the editions show their own miniatures on the ring')
    J("__as.doSelect()"); pg.wait_for_timeout(400)   # Select on Instruments: both rings fill with editions, like Kaleidoscopes
    outer = J("__as.RG[0].list.map(x=>x.n)"); inner = J("__as.RG[1].list.map(x=>x.n)"); fr = J("__as.S.frame")
    check(fr == 'spf-instruments' and len(outer) == 9 and len(inner) == 9 and sorted(outer + inner) == sorted(edn), f'Select on Instruments: both rings fill with editions ({outer[:3]}… outside, {inner[:3]}… inside)')
    for ring, idx in ((0, 0), (0, 8), (1, 0), (1, 8)):
        want = (outer if ring == 0 else inner)[idx]
        J(f"(()=>{{__as.S.frame='spf-instruments'; __as.fillRings(0,[{idx if ring == 0 else 0},{idx if ring == 1 else 0},0]); __as.setFocus({ring}); __as.commitView(true)}})()"); pg.wait_for_timeout(250)
        J("__as.doSelect()"); pg.wait_for_timeout(1300)
        on = J("__gx.G.on && __gx.G.cur.id==='kscope'"); got = J("__gx.G.cur.test.VARS[__gx.G.cur.test.K.shown].n") if on else None
        check(on and got == want, f'Instruments: Select on the {"outer" if ring == 0 else "inner"} ring launches {want} ({got})')
        J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(700)
        sp = spot(); check(not J("document.getElementById('gx').classList.contains('on')") and sp[0] == 'spf-instruments' and want in sp, f'Home goes back to the same spot {sp}')
    for k in range(18):
        at('sh-spin', 3, k, 1); want = ins[k]; J("__as.doSelect()"); pg.wait_for_timeout(900)
        on = J("__gx.G.on && __gx.G.cur.id==='kscope'"); got = J("__gx.G.cur.test.VARS[__gx.G.cur.test.K.shown].n") if on else None
        J("document.querySelector('#gxx').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(500)
        sp = spot(); check(on and got == want and sp == ['sh-spin', 1, 'Instruments', want], f'Select launches {want} ({got}); Home back to {sp[2:]}')
    # Master Spinner
    at('sh-spin', 1, 0, 1); check(J("__as.RG[1].list.map(x=>x.n)") == ['Master Spinner'], 'Multi-mechanism: the Master Spinner')
    J("__as.doSelect()"); pg.wait_for_timeout(900); check(J("__mspin.Z.on"), 'Select launches the Master Spinner')
    J("document.querySelector('#msp [data-a=close]').click()"); pg.wait_for_timeout(500); check(not J("__mspin.Z.on") and spot() == ['sh-spin', 1, 'Multi-mechanism spinners', 'Master Spinner'], f'its close goes back to the same spot {spot()}')
    # the original FidgetSpin
    at('sh-spin', 0, 0, 1); J("__as.doSelect()"); pg.wait_for_timeout(900); check(J("__as.S.frame") == 'fidget', 'Select launches the original FidgetSpin (the wheel becomes the spinner)')
    check(J("document.querySelectorAll('#ring2')[0].style.display") != 'none', 'FidgetSpin keeps its three rings')
    check(J("!document.querySelector('[data-fx=mspin]') && !document.querySelector('[data-fx=kscope]')"), 'no Master Spinner or Kaleidoscope buttons in FidgetSpin')
    rt = J("(()=>{const b=document.querySelector('.fid [data-rt]'); const r=b.getBoundingClientRect(); return [r.width, r.height, b.textContent]})()"); check(rt[0] >= 110 and rt[1] >= 48, f'the Ring control is bigger: {rt}')
    J("document.querySelector('.fid [data-rt]').click()"); t1 = J("document.querySelector('.fid [data-rt]').textContent"); J("document.querySelector('.fid [data-rt]').click(); document.querySelector('.fid [data-rt]').click(); document.querySelector('.fid [data-rt]').click()")
    check('Outer' in t1 and 'All rings' in J("document.querySelector('.fid [data-rt]').textContent"), f'Ring still cycles All → Outer → Middle → Inner ({t1})')
    for sel, n in (('.fPack', 'sound packs'), ('.fRes', 'resistance'), ('.fMix', 'volume'), ('.lRec', 'record'), ('.bt', 'beats'), ('.btempo', 'tempo'), ('.lSave', 'save')):
        check(J(f"!!document.querySelector('.fid {sel}')"), f'FidgetSpin still has its {n}')
    pg.screenshot(path='/tmp/kscope/fidget2.png')
    J("document.getElementById('bHome').click()"); pg.wait_for_timeout(900); sp = spot(); check(sp[:3] == ['sh-spin', 1, 'Classic spinners'], f'Home from FidgetSpin goes back to its spot on the wheel {sp}')
    J("document.getElementById('bHome').click()"); pg.wait_for_timeout(900); check(J("__as.S.frame") == 'home', 'Home again goes to the home wheel')
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
