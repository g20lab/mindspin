"""Master Spinner: opens from the Sound shelf; in every layout two fingers spin two parts at once, both keep spinning after
the flick and play notes; a tap stops one part without touching the others; turning the master body changes the chord;
the loop pedal records while the drawer is hidden; the loop saves to My Library. Usage: python3 tests/preview/spinner_smoke.py"""
import sys, math
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); fails = []
def check(ok, msg): ok or fails.append(msg); print(('ok   ' if ok else 'FAIL ') + msg)
DRAG = """([id, pid, turns]) => { const S = __mspin, p = S.Z.byId[id], w = S.world(p), cv = S.Z.cv, R = cv.getBoundingClientRect(); let r = w.r * .85, a0 = 0;
  /* start where a finger would: on a visible part of this wheel, not on a wheel inside it */
  find: for (const f of [.85, .7, .55]) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; if (S.partAt(w.x + Math.cos(a) * w.r * f, w.y + Math.sin(a) * w.r * f) === p) { r = w.r * f; a0 = a; break find; } }
  const ev = (type, a) => { a += a0; return cv.dispatchEvent(new PointerEvent(type, { pointerId: pid, clientX: R.left + w.x + Math.cos(a) * r, clientY: R.top + w.y + Math.sin(a) * r, bubbles: true, isPrimary: pid === 1 })); };
  return { start: () => ev('pointerdown', 0), at: a => ev('pointermove', a), end: a => ev('pointerup', a) }; }"""
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    check(not J("NODES_SND = __as.NODES['sh-sound'].c.map(x=>x.id)").count('snd-mspin') if False else 'snd-mspin' not in J("__as.NODES['sh-sound'].c.map(x=>x.id)"), 'not on the Sound shelf any more')
    J("__as.S.mem.home=0; __as.goHome(); __as.jumpTo('fidget',true)"); pg.wait_for_timeout(500); J("__as.doSelect()"); pg.wait_for_timeout(900)
    pg.screenshot(path='/tmp/fid_chip.png')
    J("document.querySelector('.pane.on .fMspin').click()"); pg.wait_for_timeout(700)
    check(J("__mspin.Z.on"), 'Master Spinner opens from the Master chip in FidgetSpin')
    for lay in ['tri', 'orbit', 'hex', 'twin']:
        J(f"document.querySelector('#msp [data-lay={lay}]').click()"); pg.wait_for_timeout(200)
        ids = J("__mspin.Z.parts.filter(p=>p.parent==='m').map(p=>p.id)"); a, c = ids[0], ids[-2] if len(ids) > 2 else ids[-1]
        J("window.__notes = 0; window.__k0 = window.__k0 || null"); J("__mspin.loopBtn('rec')")
        # two fingers at once, each turning its own part, quickly, then letting go
        J(f"""(() => {{ const D = {DRAG}; const f1 = D(['{a}', 11]), f2 = D(['{c}', 12]); window.__f = [f1, f2]; f1.start(); f2.start(); }})()""")
        for k in range(1, 9): J(f"(() => {{ __f[0].at({k} * .35); __f[1].at(-{k} * .35); }})()"); pg.wait_for_timeout(16)
        J("__f[0].end(8*.35); __f[1].end(-8*.35)"); pg.wait_for_timeout(300)
        va, vc = J(f"__mspin.Z.byId['{a}'].v"), J(f"__mspin.Z.byId['{c}'].v")
        check(va > 1 and vc < -1, f'{lay}: two parts flicked at once keep spinning, opposite ways ({va:.1f}, {vc:.1f} rad/s)')
        pg.wait_for_timeout(600); n = J("__mspin.Z.L.ev.length")
        check(n >= 4 and len(set(J("__mspin.Z.L.ev.map(e=>e.i)"))) >= 2, f'{lay}: both parts play notes, each its own instrument ({n} notes)')
        J(f"""(() => {{ const D = {DRAG}; const f = D(['{a}', 13]); f.start(); f.end(0); }})()"""); pg.wait_for_timeout(100)
        check(J(f"__mspin.Z.byId['{a}'].v") == 0 and abs(J(f"__mspin.Z.byId['{c}'].v")) > .3, f'{lay}: a tap stops one part, the other keeps going')
        J("__mspin.loopBtn('stop')")
    # the master conducts
    J("document.querySelector('#msp [data-lay=tri]').click()"); ch0 = J("__mspin.Z.chord"); J("__mspin.Z.byId.m.v = 6"); pg.wait_for_timeout(900)
    check(J("__mspin.Z.chord") != ch0 or J("__mspin.Z.byId.m.notch") != 0, 'turning the master body moves through the chords')
    # loop pedal with the drawer hidden
    J("__mspin.Z.byId.m.v = 0; __mspin.loopBtn('rec'); __mspin.Z.byId.l0.v = 9; __mspin.Z.byId.l2.v = -7"); pg.wait_for_timeout(3200)
    check(J("document.getElementById('msp').classList.contains('hid')"), 'the drawer fades away while things spin')
    J("__mspin.loopBtn('rec')"); st, ln = J("__mspin.Z.L.st"), J("__mspin.Z.L.len")
    check(st == 'play' and ln > 1, f'loop closed and playing ({ln:.1f} s)')
    J("(async()=>{ await __mspin.save() })()"); pg.wait_for_timeout(700)
    sv = J("__lib.all().then(a=>a.filter(p=>p.origin.where==='spinner').map(p=>[p.kind,p.data.studio.ev.length]))")
    check(len(sv) == 1 and sv[0][0] == 'studio' and sv[0][1] > 3, f'loop saved to My Library as a Studio project {sv}')
    J("document.querySelector('#msp .msph').click()"); pg.wait_for_timeout(200)
    check(not J("document.getElementById('msp').classList.contains('hid')"), 'the handle brings the drawer back')
    pg.screenshot(path='/tmp/msp_tri.png')
    for lay in ['orbit', 'hex', 'twin']:
        J(f"document.querySelector('#msp [data-lay={lay}]').click(); __mspin.Z.parts.forEach((p,i)=>p.v=(i%2?-1:1)*(2+i))"); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/msp_{lay}.png')
    J("document.querySelector('#msp [data-a=close]').click()"); pg.wait_for_timeout(300)
    check(J("__as.S.frame") == 'fidget' and J("!!document.querySelector('.pane.on .fMspin')"), 'closing it goes back to FidgetSpin')
    errs and fails.append('page errors: ' + '; '.join(errs[:2])); b.close()
print('PASS' if not fails else 'FAIL: ' + ' | '.join(fails)); sys.exit(1 if fails else 0)
