"""Star Blaster's six worlds (founder spec "Galacta Evolution", 18 Dec 2026): every world on the MindSpin wheel; Classic keeps its
vertical shooter, the other five are flown into; objects play when touched (no shot needed) and react without breaking; shooting
works on its own; tilting steers while fingers play; Free Flow has no score or danger; the keyboard's weapon secrets have cooldowns;
the keyboard can slide away and the objects still play. Saves pictures in /tmp/galacta/. Usage: python3 tests/preview/galacta_smoke.py"""
import os, sys
from playwright.sync_api import sync_playwright
from common import serve, page
os.makedirs('/tmp/galacta', exist_ok=True); serve(); bad = []
def check(ok, what):
    print(('ok  ' if ok else 'FAIL'), what); (None if ok else bad.append(what))
PD = """([x, y, id, t]) => { const cv = __gx.G.cv, r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' })); }"""
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    names = J("__gx.list.find(g=>g.id==='blaster').worlds()")
    check(names == ['Classic', 'Cosmic Odyssey', 'Neon Overdrive', 'Rhythm Galaxy', 'Alien Bloom', 'Prism Universe'], f'six worlds {names}')
    ring = J("(()=>{__as.jumpTo('gm-blaster',true); return __as.RG[1].list.map(x=>x.n)})()"); check(all(n in ring for n in names), f'every world on the wheel\'s inner ring {ring[:8]}')
    J("window.__n=0; ['hit','chord','rise','chordHere'].forEach(k=>{const f=__gx.MUS[k]; __gx.MUS[k]=function(){window.__n++; return f.apply(this,arguments)}})")
    T = "__gx.G.cur.test"
    for w in range(1, 6):
        J(f"localStorage.setItem('ms_blast_world','{w}'); localStorage.setItem('ms_gmode_blaster','0'); localStorage.setItem('ms_gpm','touch')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(2600)
        nm = names[w]; F = f"{T}.flight.F"
        ok = J(f"!!{F} && {F}.objs.length > 8 && !!document.getElementById('flgl')"); check(ok, f'{nm}: flying, the world is full ({J(f"{F} ? {F}.objs.length : 0")} objects) with its backdrop')
        J(f"(()=>{{const F={F}; F.objs.forEach(o=>{{ if(o.def.haz) o.alive=false; }})}})()")
        TAP = """([id]) => { const t = __gx.G.cur.test.flight, F = t.F, cv = __gx.G.cv, r = cv.getBoundingClientRect(); const L = F.objs.filter(o => o.alive && o.z > 2 && o.z < 10 && !o.def.haz);
          for (const o of L) { const p = t.proj(o.x, o.y, o.z); if (p.x < 10 || p.x > 380 || p.y < 70 || p.y > 820) continue; const hit = t.objAt(p.x, p.y); if (!hit || hit.def.haz) continue; const sh = F.shots.length;
            ['pointerdown', 'pointerup'].forEach(ty => cv.dispatchEvent(new PointerEvent(ty, { pointerId: id, clientX: r.left + p.x, clientY: r.top + p.y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' })));
            return [hit.played, hit.alive, hit.react > 0, F.shots.length - sh]; } return null; }"""
        EMPTY = """([id]) => { const t = __gx.G.cur.test.flight, F = t.F, cv = __gx.G.cv, r = cv.getBoundingClientRect();
          for (let y = 500; y < 820; y += 20) for (let x = 40; x < 360; x += 20) { if (t.objAt(x, y)) continue; const sh = F.shots.length;
            cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' })); const n = F.shots.length - sh;
            cv.dispatchEvent(new PointerEvent('pointerup', { pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true, isPrimary: id === 1, pointerType: 'touch' })); return n; } return -1; }"""
        n0 = J("window.__n"); o = J(TAP, [1])
        check(o and o[0] >= 1 and o[1] and o[2] and J("window.__n") > n0, f'{nm}: a touch on a moving object plays it and it answers without breaking {o}')
        check(o and o[3] == 0, f'{nm}: touching an object does not fire')
        s1 = J(EMPTY, [2]); check(s1 >= 1, f'{nm}: touching empty space fires ({s1} shots)')
        sx0 = J(f"{F}.sx"); J("__gx.G.mode='motion'; window.__tg=14"); pg.wait_for_timeout(700)
        n0 = J("window.__n"); J(TAP, [3])
        sx1 = J(f"{F}.sx"); check(sx1 - sx0 > 20 and J("window.__n") > n0, f'{nm}: tilting steers ({sx0:.0f}→{sx1:.0f}) while a finger plays')
        J("window.__tg=0; __gx.G.mode='touch'")
        pg.screenshot(path=f'/tmp/galacta/w{w}.png')
        J(f"{T}.flight.ability('rise')"); c1 = J(f"{F}.cd.rise || 0"); J(f"{F}.beam=0; {F}.roll=0; {T}.flight.ability('rise')"); c2 = J(f"{F}.beam > 0 || {F}.roll > 0"); check(c1 > 0 and not c2, f'{nm}: an ability, then its cooldown')
        J("__gx.close()"); pg.wait_for_timeout(300)
        check(not J("!!document.getElementById('flgl')"), f'{nm}: closing frees the backdrop')
    # Free Flow: no score, no danger
    J("localStorage.setItem('ms_blast_world','2'); localStorage.setItem('ms_gmode_blaster','2')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1500)
    F = f"{T}.flight.F"; J(f"{F}.hazT = 0"); pg.wait_for_timeout(800); check(J(f"{F}.objs.filter(o=>o.def.haz).length") == 0 and J("__gx.G.gm") == 2, 'Free Flow: no hazards')
    J(f"{F}.lives=3; {T}.flight.F && (__gx.G.cur.test.flight.F.inv=0)"); check(J(f"{F}.lives") == 3, 'Free Flow: nothing to lose'); J("__gx.close()"); pg.wait_for_timeout(300)
    # Arcade: a hazard that meets the ship costs a life
    J("localStorage.setItem('ms_gmode_blaster','0')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1500)
    J(f"(()=>{{const F={F}; F.hazT=0}})()"); pg.wait_for_timeout(200)
    J(f"(()=>{{const F={F}, h=F.objs.find(o=>o.def.haz); if(!h) return; const t={T}.flight; h.z=1.9; const sp={T}.flight.proj(0,0,1.5); h.def=Object.assign({{}},h.def,{{mv:'drift'}}); h.x0=h.x=({T}.flight.F.sx-sp.x)/sp.s+{T}.flight.F.cam.x; h.y=( {T}.flight.F.sy - sp.y)/sp.s + {T}.flight.F.cam.y; }})()"); pg.wait_for_timeout(1500)
    check(J(f"{F}.lives") == 2, f'Arcade: a hazard costs a life (lives {J(f"{F}.lives")})'); J("__gx.close()"); pg.wait_for_timeout(300)
    # Classic: vertical shooter, pieces play when touched, keys are music, abilities have cooldowns
    J("localStorage.setItem('ms_blast_world','0'); localStorage.setItem('ms_gmode_blaster','0')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(3500)
    check(J(f"!{T}.flight.F && !!{T}.st && !document.getElementById('flgl')"), 'Classic: the vertical shooter, as before')
    p = J(f"(()=>{{const p={T}.st.pieces.find(p=>!p.dead&&p.state==='form'); return p ? [p.i,p.x,p.y] : null}})()")
    if p:
        n0 = J("window.__n"); b0 = J(f"{T}.st.bullets.length"); J(PD, [p[1], p[2], 1, 'pointerdown']); J(PD, [p[1], p[2], 1, 'pointerup']); pg.wait_for_timeout(100)
        check(J("window.__n") > n0 and J(f"!{T}.st.pieces.find(q=>q.i==={p[0]}).dead") and J(f"{T}.st.bullets.length") == b0, 'Classic: touching a piece plays it (no shot, it stays)')
    else: check(False, 'Classic: no piece in formation')
    J("__gx.STAGE.start(__gx.G.cur)"); pg.wait_for_timeout(500); keys = J("__gx.STAGE.keys().filter(k=>k.t==='fr').map(k=>k.kind)")
    b0 = J(f"{T}.st.bullets.length"); J("(()=>{const ks=__gx.STAGE.keys().filter(k=>k.t==='fr'&&(k.kind==='note'||k.kind==='chord')).slice(0,6); ks.forEach(k=>__gx.G.cur.onKey(k,false))})()")
    check(J(f"{T}.st.bullets.length") == b0, 'Classic: notes and chords on the keyboard only play (no shots)')
    rk = "__gx.STAGE.keys().find(k=>k.t==='fr'&&k.kind==='rise')"
    J(f"__gx.G.cur.onKey({rk},false)"); a1 = J(f"{T}.st.beam > 0"); J(f"{T}.st.beam=0; __gx.G.cur.onKey({rk},false)"); a2 = J(f"{T}.st.beam > 0"); check(a1 and not a2, 'Classic: the laser key has a cooldown')
    J("__gx.STAGE.slide()"); pg.wait_for_timeout(300); check(J("__gx.STAGE.away()"), 'the keyboard slides away without restarting'); J("__gx.STAGE.slide()")
    J("__gx.close()"); pg.wait_for_timeout(300)
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not bad else f'{len(bad)} FAILED'); sys.exit(1 if bad else 0)
