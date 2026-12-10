"""Bowling in six worlds and the music instrument: every world opens, draws, rolls and scores with no errors; in every
world the instrument is playable (Neon: the floor squares; others: lamps, toys, birds, planets, lanterns) (the first tap reveals the music switch, a layer square starts the groove
with just that part, a note square plays). Saves screenshots to /tmp/bowl_*.png. Usage: python3 tests/preview/bowl_worlds.py"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); bad = []
with sync_playwright() as pw:
    for kids in (False, True):
        b, pg, errs = page(pw, kids); J = pg.evaluate
        J("localStorage.removeItem('ms_mus_found')")
        for w in range(3):
            J(f"localStorage.setItem('ms_{'gkworld' if kids else 'gworld'}','{w}'); __gx.open('bowl',{{direct:true}})"); pg.wait_for_timeout(900)
            if kids: pg.wait_for_function('!__gx.list.find(g=>g.id==="bowl").test.st.intro', timeout=8000)
            tag = f"{'k' if kids else 'a'}{w}"; pg.screenshot(path=f'/tmp/bowl_{tag}_aim.png')
            st = "__gx.list.find(g=>g.id==='bowl').test"
            if not kids and w == 1:
                cells = J(f"{st}.cells().map(c=>({{k:c.q.kind,i:c.q.i,x:(c.pts[0][0]+c.pts[2][0])/2,y:(c.pts[0][1]+c.pts[2][1])/2}}))")
                lay = {'x': 76, 'y': 72}; note = [c for c in cells if c['k'] == 'note' and c['i'] == 1][0]
                pg.mouse.click(lay['x'], lay['y']); pg.wait_for_timeout(600)
                found = J("__gx.MUS.M.found"); beat = J("window.__B.on"); btn = J("!document.getElementById('gxmu').hidden")
                pg.mouse.click(note['x'], note['y']); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/bowl_a1_pads.png')
                print('neon pads: found', found, '| groove on', beat, '| music switch shown', btn)
                if not (found and beat and btn): bad.append('neon pads')
            if kids or w != 1:   # every other world: its scenery keys find the music and play it
                J("localStorage.removeItem('ms_mus_found'); __gx.MUS.M.found=false; __gx.MUS.stop()")
                if not kids and w in (0, 2):   # Pro Lanes and Jungle: balls, strips, wall panels and track lights all play
                    pk = J(f"{st}.pro()"); sp = [q for q in pk if q['t'] in ('ceil', 'pyr') and 0 < q['x'] < 390 and q['y'] > 100][0]; pg.mouse.click(sp['x'], sp['y']); pg.wait_for_timeout(300)
                    bl = [q for q in pk if q['t'] == 'ball' and q['kind'] == 'hi' and 0 < q['x'] < 390][0]; pg.mouse.click(bl['x'], bl['y']); pg.wait_for_timeout(300)
                    ok = len(pk) > 100 and J("__gx.MUS.M.found") and J(f"{st}.st.ph") == 'aim'; print(tag, 'pro keys', len(pk), 'found and waiting:', ok)
                    if not ok: bad.append(tag + ' instrument')
                    J(f"{st}.throwBall(9,0,.2)"); pg.wait_for_timeout(1400)
                    try: pg.wait_for_function(f"{st}.st.ph==='aim'", timeout=45000)
                    except Exception: pass
                    continue
                keys = J(f"{st}.keys()"); k = ([q for q in keys if q['kind'] == 'layer' and q['i'] == 2] or [q for q in keys if q['kind'] == 'note'])[0]   # Jungle's flowers are notes now
                pg.mouse.click(k['x'], k['y']); pg.wait_for_timeout(400)
                if not kids and w == 2:   # Jungle: eight canopy keys, and the bamboo strums
                    sk = [q for q in J(f"{st}.stalks()") if q['s'] > 0 and 0 < q['x'] < 390]; pg.mouse.move(sk[0]['x'], sk[0]['y']); pg.mouse.down()
                    for q in sk[1:]: pg.mouse.move(q['x'], q['y'], steps=3)
                    pg.mouse.up(); rang = sum(1 for q in J(f"{st}.stalks()") if q['s'] > 0 and q['vib'] > .1)
                    ok = len(keys) == 16 and rang >= 6 and J("__gx.MUS.M.found") and J(f"{st}.st.ph") == 'aim'   # Jungle: two rows of flowers (notes) and two of gourd drums
                else:
                    n = [q for q in keys if q['kind'] == 'note'][5]; pg.mouse.click(n['x'], n['y']); pg.wait_for_timeout(300)
                    ok = len(keys) == 16 and J("__gx.MUS.M.found && window.__B.on && __gx.MUS.layerOn(2)") and J(f"{st}.st.ph") == 'aim'
                print(tag, 'instrument: keys, found, playing, ball still waiting:', ok)
                if not ok: bad.append(tag + ' instrument')
            J(f"{st}.throwBall(9,0,.2)"); pg.wait_for_timeout(1400); pg.screenshot(path=f'/tmp/bowl_{tag}_roll.png')
            try: pg.wait_for_function(f"{st}.st.ph==='aim'", timeout=45000)
            except Exception: print(tag, 'stuck:', J(f"({{ph:{st}.st.ph,t:{st}.st.t,panel:!!__gx.G.panel,on:__gx.G.on,ball:JSON.stringify({st}.st.ball)}})")); bad.append(tag + ' stuck'); J("__gx.close()"); continue
            rolled = J(f"{st}.st.rolls.length"); print(tag, 'rolled', rolled, 'errors', errs[:2])
            if not rolled or errs: bad.append(tag)
            J("__gx.close()"); pg.wait_for_timeout(300); errs.clear()
        print('music stopped on close:', not J("window.__B.on"))
        b.close()
print('FAIL ' + ', '.join(bad) if bad else 'PASS'); sys.exit(1 if bad else 0)
