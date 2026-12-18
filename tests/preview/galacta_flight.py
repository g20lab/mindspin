"""Star Blaster's flight worlds: steering and the ships' viewpoint (18 Dec 2026). Steering must be even left and right however upright
the phone is held (gamma swells near vertical and flips past it), settle back to the centre with no drift, never stick at an edge,
and the re-level button must set straight ahead; Classic keeps its own steering. The ships are seen from behind: the nose sits above
the ship towards the vanishing point, shots leave from the nose, and the ship banks into turns.
Usage: python3 tests/preview/galacta_flight.py   (after a preview build)"""
import math, sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what); (None if ok else bad.append(what))
def gamma_for(beta, roll):   # what the phone reports for a sideways tilt `roll` (about the screen's own axis) when held at `beta`
    b, r = math.radians(beta), math.radians(roll)
    R20, R21, R22 = -math.sin(b) * 0 + 0, math.sin(b) * math.cos(r), math.cos(b)   # placeholder, replaced below
    import numpy as np
    def Rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    def Rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    R = Rx(b) @ Rz(r); bb = math.asin(max(-1, min(1, R[2, 1]))); g = math.atan2(-R[2, 0], R[2, 2])
    if abs(g) > math.pi / 2: bb = math.pi - bb if bb > 0 else -math.pi - bb; g = g - math.pi if g > 0 else g + math.pi
    return math.degrees(bb), math.degrees(g)
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate; W = 390
    J("localStorage.setItem('ms_blast_world','2'); localStorage.setItem('ms_gmode_blaster','2'); localStorage.setItem('ms_gpm','motion')")
    def hold(beta, roll, ms=900):   # tilt, then wait until the ship has settled (headless frames are slow)
        bb, g = gamma_for(beta, roll); J(f"window.__tb={bb - 45}; window.__tg={g}"); pg.wait_for_timeout(min(ms, 300)); last = None
        for _ in range(40):
            x = J("__gx.G.cur.test.flight.F.sx")
            if last is not None and abs(x - last) < .3: return x
            last = x; pg.wait_for_timeout(150)
        return x
    J("window.__tb=40; window.__tg=0"); pg.wait_for_timeout(200); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1500)
    check(J("__gx.G.mode") == 'motion', 'playing with motion')
    J("document.querySelector('#gxm [data-in=level]').click()"); pg.wait_for_timeout(300)
    for beta in (45, 70, 85):
        hold(beta, 0, 300); J("document.querySelector('#gxm [data-in=level]').click()"); c0 = hold(beta, 0, 700)
        r = hold(beta, -8); l = hold(beta, 8); c1 = hold(beta, 0)   # (a negative roll here is a tilt to the right)
        g8 = gamma_for(beta, -8)[1]
        check(abs((r - c0) + (l - c0)) < 8 and 40 < abs(r - c0) < W * .45 - 6, f'held at {beta}°: an 8° tilt moves the ship evenly right {r - c0:+.0f} and left {l - c0:+.0f} px, not pinned (the phone reports {g8:+.0f}°)')
        check(abs(c1 - W / 2) < 6, f'held at {beta}°: back to the centre ({c1:.0f})')
    hold(85, 0, 300); J("document.querySelector('#gxm [data-in=level]').click()"); hold(85, 0, 400)
    a = hold(85, -8); bpast = hold(95, -8); check((a - W / 2) * (bpast - W / 2) > 0 and abs(a - bpast) < 12, f'past vertical the direction does not flip ({a - W / 2:+.0f} at 85°, {bpast - W / 2:+.0f} at 95°)')
    hold(85, 0, 300); xs = []
    for k in range(6): pg.wait_for_timeout(500); xs.append(J("__gx.G.cur.test.flight.F.sx"))
    check(max(abs(x - W / 2) for x in xs) < 5, f'held still: no drift over 3 s {[round(x) for x in xs]}')
    hold(85, -40, 900); e = J("__gx.G.cur.test.flight.F.sx"); c2 = hold(85, 0, 800); check(e > W - 40 and abs(c2 - W / 2) < 6, f'pushed to the edge ({e:.0f}) it comes straight back ({c2:.0f}), no sticking')
    hold(85, 40, 900); e = J("__gx.G.cur.test.flight.F.sx"); c2 = hold(85, 0, 800); check(e < 40 and abs(c2 - W / 2) < 6, f'and the other edge ({e:.0f} → {c2:.0f})')
    # the ship seen from behind
    hold(70, 0, 400); J("document.querySelector('#gxm [data-in=level]').click()"); pg.wait_for_timeout(400)
    F = "__gx.G.cur.test.flight.F"; nose = J(f"{F}.nose"); sx, sy = J(f"[{F}.sx,{F}.sy]")
    check(nose and nose[1] < sy - 15, f'the nose points up into the picture, towards the vanishing point (nose {nose}, ship {sx:.0f},{sy:.0f})')
    J(f"{F}.shots=[]; {F}.held=true"); pg.wait_for_timeout(300); J(f"{F}.held=false"); sh = J(f"(()=>{{const F={F},t=__gx.G.cur.test.flight; const b=F.shots[0]; if(!b) return null; const p=t.proj(b.x,b.y,1.5); return [p.x,p.y]}})()")
    check(sh and abs(sh[0] - nose[0]) < 30 and sh[1] < sy - 10, f'shots leave from the nose ({sh})')
    J("window.__tg=0"); hold(70, 0, 300); J("window.__tg=" + str(gamma_for(70, -10)[1])); pg.wait_for_timeout(250); bank = J(f"{F}.bank"); check(bank < -.05, f'steering right banks the ship ({bank:.2f})')
    J("window.__tg=0"); hold(70, 0, 300); J("window.__tg=" + str(gamma_for(70, 10)[1])); pg.wait_for_timeout(250); bank = J(f"{F}.bank"); check(bank > .05, f'and left ({bank:.2f})')
    J("window.__tg=0; window.__tb=0; __gx.close()"); pg.wait_for_timeout(300)
    # Classic keeps its own steering and overhead fighter
    J("localStorage.setItem('ms_blast_world','0')"); J("window.__tb=0; window.__tg=0"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1200)
    J("document.querySelector('#gxm [data-in=level]').click()"); J("window.__tg=6"); pg.wait_for_timeout(900); x = J("__gx.G.cur.test.st.x"); want = W / 2 + min(1, 6 / 24 * 1.6) * W * .45
    check(abs(x - want) < 8, f'Classic steers exactly as before ({x:.0f}, expected {want:.0f})')
    J("window.__tg=0; __gx.close()")
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
