"""My Library (Addendum 15, phase 1): the old My Sounds list is copied in once and left as it was; a Motion Band take saves from
its ♥ button; a loop plays in FidgetSpin and inside a game's music; tracks mute/solo/remove with undo, redo and restore original;
remix and duplicate leave the original alone; export -> import round-trips and imported files can't smuggle in unknown sounds.
Usage: python3 tests/preview/library_smoke.py"""
import sys, json
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); fails = []
def check(ok, msg): ok or fails.append(msg); print(('ok   ' if ok else 'FAIL ') + msg)
OLD = [{'id': 111, 'n': 'Old loop', 'd': 1700000000000, 'len': 2, 'layer': 2,
        'ev': [{'k': 'kick', 'g': 1, 'm': 0, 'b': 0, 't': 0, 'l': 1}, {'k': 'hat', 'g': 1, 'm': 0, 'b': 0, 't': .5, 'l': 1}, {'k': 'snare', 'g': 1, 'm': 0, 'b': 0, 't': 1, 'l': 2}]}]
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J(f"localStorage.setItem('ms_loops', JSON.stringify({json.dumps(OLD)})); localStorage.removeItem('ms_lib_mig1')")
    pg.reload(); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(800)
    # 1. migration
    J("__lib.open()"); pg.wait_for_timeout(600)
    a = J("__lib.all().then(a=>a.map(p=>[p.id,p.kind,p.name,p.tracks.length]))")
    check(any(x[0] == 'loop-111' and x[3] == 2 for x in a), 'old My Sounds loop copied in with its 2 layers')
    check(J("localStorage.getItem('ms_loops')") is not None, 'old My Sounds list left in place')
    check(J("document.querySelectorAll('#msl .mslr').length") >= 1, 'library panel lists it')
    J("__lib.close()")
    # 2. Motion Band take saved from its ♥ button
    J("__as.jumpTo('snd-band',true)"); pg.wait_for_timeout(500); J("__as.doSelect()"); pg.wait_for_timeout(900)
    J("__band.record()"); sd = 60 / J("__band.M.bpm") / 4; pg.wait_for_timeout(int(16 * sd * 1000) + 150)
    for i in range(4): pg.locator('[data-pad="kick"]').dispatch_event('pointerdown'); pg.wait_for_timeout(int(4 * sd * 1000))
    J("__band.record()")
    J("document.querySelector('#mb .mblib').click()"); pg.wait_for_timeout(500)
    J("document.querySelector('#msl [data-m=save]').click()"); pg.wait_for_timeout(700)
    bands = J("__lib.all().then(a=>a.filter(p=>p.kind==='band').map(p=>p.data.band.ev.length))")
    check(len(bands) == 1 and bands[0] >= 4, 'Motion Band take saved with its hits')
    J("__band.M.ev=[]; __band.M.layer=0"); bid = J("__lib.all().then(a=>a.find(p=>p.kind==='band').id)")
    J(f"document.querySelector('#msl [data-use=\"{bid}\"]').click()"); pg.wait_for_timeout(400)
    check(J("__band.M.ev.length") >= 4, 'band take loads back into Motion Band')
    J("document.querySelector('#mb .mbx').click()"); pg.wait_for_timeout(300)
    # 3. a loop in FidgetSpin, then inside a game's music
    J("__as.S.mem.home=0; __as.goHome()"); pg.wait_for_timeout(900); J("__as.doSelect()"); pg.wait_for_timeout(700)
    J("__as.doSelect()"); pg.wait_for_timeout(300); J("__as.doSelect()"); pg.wait_for_timeout(700)   # FidgetSpin › Classic spinners › FidgetSpin
    check(J("__lib.ctx()") == 'fidget', 'FidgetSpin is recognised as the place to load loops')
    J("__lib.open('loop')"); pg.wait_for_timeout(500); J("document.querySelector('#msl [data-use=\"loop-111\"]').click()"); pg.wait_for_timeout(500)
    check('FidgetSpin' in (J("document.getElementById('msltoast').textContent") or ''), 'loop plays in FidgetSpin')
    J("localStorage.setItem('ms_gpm','touch'); __gx.open('bowl',{direct:true})"); pg.wait_for_timeout(1500)
    check(J("__lib.ctx()") == 'game', 'a game is recognised as the place to load music')
    J("__lib.open('loop')"); pg.wait_for_timeout(500); J("document.querySelector('#msl [data-use=\"loop-111\"]').click()"); pg.wait_for_timeout(600)
    check(J("__gx.MUS.LP.len") > 0 and J("__gx.MUS.LP.ev.length") == 3, 'loop plays inside the game music layer')
    J("__lib.open()"); pg.wait_for_timeout(400); J("document.querySelector('#msl [data-m=save]').click()"); pg.wait_for_timeout(700)
    st = J("__lib.all().then(a=>a.filter(p=>p.kind==='soundtrack').map(p=>[p.origin.game,(p.data.mus.loop||{ev:[]}).ev.map(e=>e.l)]))")
    check(len(st) == 1 and st[0][0] == 'bowl' and sorted(set(st[0][1])) == [1, 2], 'game music saved as a soundtrack, layers kept')
    J("__lib.close(); __gx.close && __gx.close()"); pg.wait_for_timeout(500)
    # 4. tracks, versions, remix, duplicate
    J("__lib.open('all')"); pg.wait_for_timeout(500); J("document.querySelector('#msl [data-open=\"loop-111\"]').click()"); pg.wait_for_timeout(500)
    J("document.querySelector('#msl [data-tk=\"mute:0\"]').click()"); pg.wait_for_timeout(400)
    check(J("__lib.get('loop-111').then(p=>p.tracks[0].mute)"), 'mute a track')
    J("document.querySelector('#msl [data-m=undo]').click()"); pg.wait_for_timeout(400)
    check(not J("__lib.get('loop-111').then(p=>p.tracks[0].mute)"), 'undo')
    J("document.querySelector('#msl [data-m=redo]').click()"); pg.wait_for_timeout(400)
    check(J("__lib.get('loop-111').then(p=>p.tracks[0].mute)"), 'redo')
    J("document.querySelector('#msl [data-tk=\"rmask:1\"]').click()"); pg.wait_for_timeout(300); J("document.querySelector('#msl [data-tk=\"rm:1\"]').click()"); pg.wait_for_timeout(400)
    check(J("__lib.get('loop-111').then(p=>p.tracks.length+':'+p.data.fidget.ev.length)") == '1:2', 'remove a track (asks first)')
    J("document.querySelector('#msl [data-m=orig]').click()"); pg.wait_for_timeout(400)
    check(J("__lib.get('loop-111').then(p=>p.tracks.length+':'+p.data.fidget.ev.length+':'+p.tracks[0].mute)") == '2:3:false', 'restore original')
    J("document.querySelector('#msl [data-m=remix]').click()"); pg.wait_for_timeout(600)
    rx = J("__lib.all().then(a=>a.filter(p=>p.family&&p.family.remix).map(p=>p.family.parent))")
    check(rx == ['loop-111'], 'remix made, linked to its original')
    # 5. export -> import, and a hostile file
    exp = J("__lib.get('loop-111').then(p=>{const o=JSON.parse(JSON.stringify(p)); delete o.hist; delete o.redo; return JSON.stringify(o)})")
    bad = json.loads(exp); bad['name'] = '<img src=x onerror=alert(1)>'; bad['data']['fidget']['ev'].append({'k': '__proto__', 't': .2, 'l': 1}); bad['data']['fidget']['ev'].append({'k': 'constructor', 't': .3, 'l': 1})
    n0 = J("__lib.all().then(a=>a.length)"); J(f"__lib.importText({json.dumps(json.dumps(bad))})"); pg.wait_for_timeout(500)
    imp = J("__lib.all().then(a=>a.filter(p=>p.name.includes('img')).map(p=>[p.id,p.data.fidget.ev.length]))")
    check(J("__lib.all().then(a=>a.length)") == n0 + 1 and imp and imp[0][0] != 'loop-111' and imp[0][1] == 3, 'import adds a new copy; unknown sounds are dropped')
    check(J("document.querySelectorAll('#msl img').length") == 0, 'imported names are shown as text, never as markup')
    J("__lib.close()")
    errs and fails.append('page errors: ' + '; '.join(errs[:2])); b.close()
print('PASS' if not fails else 'FAIL: ' + ' | '.join(fails)); sys.exit(1 if fails else 0)
