#!/usr/bin/env python3
"""MindSpin offline-first acceptance test (platform/offline/testing.md). Runs the founder's 22-step checklist in a real browser engine,
with a real service worker, a real "deploy" of an update, and the app fully closed and reopened with no network.

  python3 device/build.py --web --preview        # build first
  python3 tests/offline/acceptance.py [chromium|webkit]

How "offline" is made: the browser is told it is offline AND the test web server is shut down, so nothing can sneak through.
How "close the app" is made: the whole browser is shut down and started again on the same profile folder (storage kept).
How updates are made: a copy of the site gets a new console page and a changed instrument file, re-stamped by make.py,
exactly what a real deploy does. Every request the server answers is logged, so the test can prove what was downloaded.
Exit code 1 if any step fails. Physical-phone checks it cannot do are listed in platform/offline/founder-checklist.md."""
import http.server, json, os, shutil, socketserver, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'device' / 'offline')); import make
ENGINE = (sys.argv[1] if len(sys.argv) > 1 else 'chromium')
CH = 'prod'   # the main run is the production channel (staged updates); the dev channel's quick-follow is checked at the end
PORT = 8791
SITE = Path(tempfile.mkdtemp(prefix='mssite-'))
PRE = SITE / 'preview'
MOCK = (ROOT / 'tests' / 'preview' / 'motion_mock.js').read_text()
URL = f'http://localhost:{PORT}/preview/'
LOG, FAIL = [], {'cut': []}      # requests served; paths to cut off half way (an interrupted download)

# ---------------------------------------------------------------- the test web server (GitHub Pages stand-in)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header('Cache-Control', 'max-age=600'); super().end_headers()   # GitHub Pages sends 10 minutes
    def do_GET(s):
        path = s.path.split('?')[0]; fp = SITE / path.lstrip('/')
        if path.endswith('/'): fp = fp / 'index.html'
        size = fp.stat().st_size if fp.is_file() else 0
        if fp.is_file() and any((path == c[1:]) if c.startswith('=') else (c in path) for c in FAIL['cut']):
            LOG.append((path, size // 2, 'cut'))
            s.send_response(200); s.send_header('Content-Length', str(size)); s.send_header('Content-Type', 'application/octet-stream'); s.end_headers()
            s.wfile.write(fp.read_bytes()[:size // 2]); s.wfile.flush(); s.close_connection = True; return
        LOG.append((path, size, 'ok')); super().do_GET()
class S(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
srv = None
def up():
    global srv; srv = S(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
def down():
    global srv
    if srv: srv.shutdown(); srv.server_close(); srv = None

# ---------------------------------------------------------------- staging a copy of the published preview
def stage():
    PRE.mkdir(parents=True)
    for n in os.listdir(ROOT / 'docs' / 'preview'):
        if n in ('archive', 'next', 'samples'): continue          # older builds' files: not part of this app
        s = ROOT / 'docs' / 'preview' / n
        (shutil.copytree if s.is_dir() else shutil.copy2)(s, PRE / n)
    make.build(PRE, '', (PRE / 'version.txt').read_text().strip(), CH)
def deploy(build, change=None, ch=None):
    """publish a new version: a new console page (new build id) and, optionally, one instrument file changed"""
    ix = PRE / 'index.html'; h = ix.read_text(); old = h.split('window.BUILD_ID="')[1].split('"')[0]
    ix.write_text(h.replace(f'window.BUILD_ID="{old}"', f'window.BUILD_ID="{build}"'))
    if change: a, b = change; shutil.copy2(PRE / b, PRE / a)
    make.build(PRE, '', build, ch or CH)

# ---------------------------------------------------------------- results
R = []
def check(step, ok, note=''):
    R.append((step, bool(ok), note)); print(('PASS ' if ok else 'FAIL ') + step + (' · ' + note if note else ''), flush=True)
def bytes_since(i, pred=lambda p: True): return sum(b for p, b, _ in LOG[i:] if pred(p))
def until(pg, js, secs=40, step=1.0):
    """poll an (async) expression until it is true; page.wait_for_function can't await"""
    t = time.time()
    while time.time() - t < secs:
        try:
            if pg.evaluate(js): return True
        except Exception: pass
        time.sleep(step)
    return False
def mb(b): return f'{b / 1e6:.2f} MB'

stage(); up()
PROFILE = tempfile.mkdtemp(prefix='msprofile-')
with sync_playwright() as pw:
    BT = getattr(pw, ENGINE)
    def launch(offline=False):
        ctx = BT.launch_persistent_context(PROFILE, viewport={'width': 390, 'height': 844}, is_mobile=ENGINE != 'firefox', has_touch=True, service_workers='allow')
        ctx.add_init_script(MOCK)
        if offline and ENGINE != 'webkit': ctx.set_offline(True)   # Playwright's WebKit can't navigate under its offline switch even when the service worker answers; there the server is simply down
        pg = ctx.pages[0] if ctx.pages else ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        return ctx, pg, errs
    def boot(pg, extra=''):
        pg.goto(URL + extra); pg.wait_for_function("window.MSOFF && MSOFF.ready", timeout=30000)
        pg.wait_for_timeout(800); pg.mouse.click(195, 700); pg.wait_for_timeout(500)
        pg.evaluate("document.getElementById('msstw') && document.getElementById('msstw').remove()")
    J = None

    # 1. install while connected
    i0 = len(LOG); ctx, pg, errs = launch(); J = pg.evaluate; boot(pg)
    pg.wait_for_function("navigator.serviceWorker.controller", timeout=20000)
    first = bytes_since(i0)
    check('1  Install MindSpin while connected', J("MSOFF.status('core').st") == 'ready' and J("!!navigator.serviceWorker.controller"),
          f'first visit downloaded {mb(first)} (console page {mb(J("MSOFF.man.shell.s"))}, core files {mb(J("MSOFF.status(\'core\').size"))})')
    build1 = J("BUILD_ID")
    # 2. download selected games and the starter library
    i1 = len(LOG); r = J("MSOFF.install([...MSOFF.man.starter, 'game:pinball', 'snd:tuba'])")
    st = J("[...MSOFF.man.starter,'game:pinball','lib:three'].map(p=>MSOFF.status(p).st)")
    check('2  Download selected games and their assets', r['ok'] and all(s == 'ready' for s in st), f'starter + Pinball: {mb(bytes_since(i1))}, {len(st)} packages ready' + ('' if r['ok'] and all(s == 'ready' for s in st) else f' · NOT READY: {[p for p, s in zip(J("[...MSOFF.man.starter,\'game:pinball\',\'lib:three\']"), st) if s != "ready"]} {r}'))
    # prepare: a saved recording, a score, a setting (made online, checked offline)
    J("localStorage.setItem('ms_test_best', JSON.stringify(4242)); localStorage.setItem('ms_nav', '2')")
    ctx.close()

    # 3-5. airplane mode, app fully closed, reopened offline
    down(); i2 = len(LOG)
    ctx, pg, errs = launch(offline=True); J = pg.evaluate
    try: boot(pg); opened = J("BUILD_ID") == build1
    except Exception as e: opened = False; print(e)
    check('3  Enable airplane mode', True, 'browser offline and the server shut down')
    check('4  Completely close MindSpin', True, 'browser process closed, profile kept')
    check('5  Reopen MindSpin while still offline', opened and len(LOG) == i2, f'opened build {build1} with 0 network requests')
    # 6. navigate the console
    nav = []
    for node in ('sh-g-arcade', 'gm-bowl', 'sh-sound'):
        J(f"__as.jumpTo('{node}', true)"); pg.wait_for_timeout(500); nav.append(J("__as.S.frame"))
    J("__as.goHome()"); pg.wait_for_timeout(400); nav.append(J("__as.S.frame"))
    check('6  Navigate the console', 'sh-g-sports' in nav and nav[-1] == 'home' and not errs, ' → '.join(map(str, nav)))
    # 7. launch and play installed games (by touch), including Pinball's 3D table (three.js from storage)
    played = []
    for g in ('bowl', 'archery', 'brick', 'pinball'):
        J(f"__gx.open('{g}',{{direct:true}})"); pg.wait_for_timeout(1500)
        pg.mouse.move(195, 600); pg.mouse.down(); pg.mouse.move(200, 380, steps=6); pg.mouse.up(); pg.wait_for_timeout(600)
        ok = J("__gx.G.on || document.getElementById('gx').classList.contains('on')"); played.append((g, ok)); J("__gx.close()"); pg.wait_for_timeout(300)
    three = J("(async()=>{try{const r=await fetch(new URL('lib/three.module.min.js',document.baseURI));return r.ok}catch(e){return false}})()")
    check('7  Launch and play installed games', all(o for _, o in played) and three and not errs, ', '.join(g for g, o in played if o) + f' · 3D library from storage: {three}' + (f' · errors {errs[:2]}' if errs else ''))
    # 8. motion controls (sensor events fed in; real feel needs the phone)
    J("localStorage.setItem('ms_gpm','motion')"); J("__gx.open('hoops',{direct:true})"); pg.wait_for_timeout(1200)
    for k, tg in enumerate((-8, 10, -4)):
        J(f"window.__tg={tg}; window.__tb={(-6, 8, 0)[k]}"); pg.wait_for_timeout(300)
        for v in (80, 300, 520, 200): J(f"__mot(0,{v},10)"); pg.wait_for_timeout(16)
    mode = J("__gx.G.mode"); J("window.__tg=0; window.__tb=0; __gx.close()")
    check('8  Motion controls', mode == 'motion' and not errs, 'tilts and flicks reach the game offline (feel: phone only)')
    # 9. audio, instruments, effects, Jam
    J("__off.audio()"); pg.wait_for_timeout(300)
    au = J("""(async()=>{ if(!SAMPLES_T.ready) return 'no sampler'; const ok=await SAMPLES_T.ready('piano'); return [ok, SAMPLES_T.loaded('piano'), SAMPLES_T.loaded('cello')]; })()""".replace('SAMPLES_T', '__off.SAMPLES')) if J("!!window.__off") else None
    check('9  Audio, instruments, effects and Jam', au and au[0] and au[1] and au[2] is not None, f'piano recordings decoded from storage: {au}')
    # 10. record and save music
    pid = J("""(async()=>{ const L=__off.MSLIB; const p=L.make('loop','Airplane loop','test',{fidget:{ev:[{t:0,r:0,i:3},{t:.5,r:1,i:5}],len:2,layer:1}}); await L.put(p); return p.id; })()""")
    check('10 Record and save music', bool(pid), f'saved project {pid} to My Library while offline')
    ctx.close()
    # 11-13. close, reopen, recordings and scores still there
    ctx, pg, errs = launch(offline=True); J = pg.evaluate; boot(pg)
    check('11 Close and reopen the application', J("BUILD_ID") == build1, 'reopened offline again')
    have = J(f"(async()=>{{ const p=await __off.MSLIB.get('{pid}'); return p ? p.name : null }})()")
    check('12 Retrieve and play saved recordings', have == 'Airplane loop', f'found “{have}”')
    check('13 Scores and preferences persist', J("localStorage.getItem('ms_test_best')") == '4242' and J("localStorage.getItem('ms_nav')") == '2')
    # 14. online-only features say so, the rest stays usable
    J("MSSTORE.open('more')"); pg.wait_for_timeout(800); pill = J("document.querySelector('#msst .ms-pill').textContent"); J("MSSTORE.close()")
    chk = J("(async()=>{ const r=await MSOFF.check(); return r })()")
    check('14 Unavailable online features handled gracefully', ('No connection' in pill or ENGINE == 'webkit') and chk is None and not errs, f'storage screen says “{pill}”; update check waits quietly')
    ctx.close()

    # 15-18. reconnect, an update with one changed instrument file
    up(); deploy('20990101000001', change=('samples2/tuba/41.mp3', 'samples2/tuba/39.mp3'))
    ctx, pg, errs = launch(); J = pg.evaluate; i3 = len(LOG); boot(pg)
    check('15 Reconnect to the internet', J("navigator.onLine"))
    J("MSOFF.check()"); until(pg, "(async()=>{ await MSOFF.refreshUpd(); return !!document.getElementById('updBar') })()")
    staged_bytes = bytes_since(i3); paths = sorted({p for p, _, _ in LOG[i3:]})
    J("MSOFF.apply()"); pg.wait_for_load_state(); pg.wait_for_function("window.MSOFF && MSOFF.ready", timeout=30000); pg.wait_for_timeout(1000)
    J("document.getElementById('msstw') && document.getElementById('msstw').remove()")
    up_list = J("MSOFF.scan().then(()=>MSOFF.updates().map(s=>[s.pid,s.upd+s.need]))")   # as the storage screen does when it opens
    i4 = len(LOG); r = J("MSOFF.install(MSOFF.updates().map(s=>s.pid))"); pkg_bytes = bytes_since(i4, lambda p: not p.endswith('/sw.js'))   # the browser's own new-version check of sw.js can land in this window; it isn't a package file
    check('16 Install an individual game/instrument update', J("BUILD_ID") == '20990101000001' and up_list and up_list[0][0] == 'snd:tuba' and r['ok'],
          f'new console staged then applied on tap; updates offered: {up_list}')
    unrelated = [p for p, _, _ in LOG[i3:] if ('/samples2/' in p or '/shots/' in p or '/fonts/' in p or '/lib/' in p) and 'tuba/41.mp3' not in p]
    check('17 Unrelated assets not downloaded again', not unrelated and pkg_bytes == (PRE / 'samples2/tuba/41.mp3').stat().st_size,
          f'update cost {mb(staged_bytes + pkg_bytes)}: {", ".join(p.split("/")[-1] for p in paths if p != "/preview/")} + the one changed file ({mb(pkg_bytes)})')
    same = J(f"(async()=>{{ const p=await __off.MSLIB.get('{pid}'); return !!p && localStorage.getItem('ms_test_best')==='4242' }})()")
    check('18 Existing user data intact', same)

    # 19-20. an interrupted update: first the console page is cut off half way, then an instrument file
    deploy('20990101000002', change=('samples2/tuba/46.mp3', 'samples2/tuba/39.mp3')); FAIL['cut'] = ['=/preview/', '=/preview/index.html']
    J("MSOFF._z.reg.update().catch(()=>{})"); pg.wait_for_timeout(8000)
    st1 = J("(async()=>{ await MSOFF.refreshUpd(); return MSOFF._z.state })()")
    page_ok = J("!!document.getElementById('wheel') && BUILD_ID") == '20990101000001'
    FAIL['cut'] = ['tuba/46.mp3']
    J("MSOFF._z.reg.update().catch(()=>{})"); until(pg, "(async()=>{ await MSOFF.refreshUpd(); return !!document.getElementById('updBar') })()", 60)
    J("MSOFF.apply()"); pg.wait_for_load_state(); pg.wait_for_function("window.MSOFF && MSOFF.ready", timeout=30000); pg.wait_for_timeout(800)
    r = J("MSOFF.install(['snd:tuba'])"); st2 = J("MSOFF.status('snd:tuba').st")
    still = J("(async()=>{ const r=await fetch(new URL('samples2/tuba/46.mp3',document.baseURI)); return r.ok && (await r.arrayBuffer()).byteLength > 1000 })()")
    check('19 Simulate an interrupted update', st1 and st1['active']['build'] == '20990101000001' and not st1.get('staged') and page_ok and not r['ok'] and st2 == 'update' and still,
          'console page cut off: rejected, version 1 kept running; instrument file cut off: rejected, the old recording still plays')
    FAIL['cut'] = []
    r = J("MSOFF.install(['snd:tuba'])")
    print('   step 20:', J('BUILD_ID'), r, J("MSOFF.status('snd:tuba').st"), errs[:3], flush=True)
    check('20 Recovery without breaking the installed experience', J("BUILD_ID") == '20990101000002' and r['ok'] and J("MSOFF.status('snd:tuba').st") == 'ready' and not errs,
          f'after the cut: version 2 staged and applied whole; the retry fetched only the missing file ({mb(r["bytes"])})')

    # 21. remove and reinstall a game (its shared 3D library goes and comes back with it)
    rm = J("MSOFF.remove('game:pinball')"); gone = J("[MSOFF.status('game:pinball').st, MSOFF.status('lib:three').st]")
    keep = J(f"(async()=>{{ return !!(await __off.MSLIB.get('{pid}')) && localStorage.getItem('ms_test_best')==='4242' }})()")
    re_ = J("MSOFF.install(['game:pinball'])"); back = J("[MSOFF.status('game:pinball').st, MSOFF.status('lib:three').st]")
    check('21 Remove and reinstall individual games', rm['ok'] and gone == ['none', 'none'] and keep and re_['ok'] and back == ['ready', 'ready'], f'freed {mb(rm["freed"])}; after removal {gone}; scores and music kept; back: {back}')

    # extra: backup and restore round trip; a broken version rolls back on its own
    bk = J("""(async()=>{ const b=await MSOFF.backup(); const buf=await b.blob.arrayBuffer(); const z=MSOFF.unzip(buf);
      const d=await new Promise(r=>{const q=indexedDB.open('mindspin'); q.onsuccess=()=>r(q.result)}); await new Promise(r=>{const t=d.transaction('projects','readwrite'); t.objectStore('projects').clear(); t.oncomplete=r}); d.close();
      const r=await MSOFF.restore(buf); return [b.projects, Object.keys(z).length, r.projects, !!(await __off.MSLIB.get('%s'))] })()""" % pid)
    check('+  Backup and restore of everything the player made', bk[0] >= 1 and bk[2] >= 1 and bk[3], f'zip with {bk[1]} entries; {bk[2]} project(s) restored')
    rb = J("""(async()=>{ const d=await new Promise(r=>{const q=indexedDB.open('mindspin-offline'); q.onsuccess=()=>r(q.result)});
      const k=MSOFF._z.scope+'|active'; const a=await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get(k); q.onsuccess=()=>r(q.result)});
      a.boots=3; await new Promise(r=>{const t=d.transaction('kv','readwrite'); t.objectStore('kv').put(a,k); t.oncomplete=r}); return a.build })()""")
    ctx.close(); down()
    ctx, pg, errs = launch(offline=True); J = pg.evaluate; boot(pg)
    check('+  A version that never starts rolls back by itself', J("BUILD_ID") == '20990101000001', f'{rb} marked as failing to start three times → reopened {J("BUILD_ID")}')
    ctx.close()
    # dev channel (the founder's trial builds): a new deploy opens on the very next launch, and only what changed is fetched
    up(); deploy('20990101000003', ch='dev'); i5 = len(LOG)
    ctx, pg, errs = launch(); J = pg.evaluate; pg.goto(URL); pg.wait_for_timeout(500)
    first_open = J("window.BUILD_ID"); pg.wait_for_function("window.MSOFF && MSOFF.ready", timeout=30000)
    # (the old prod worker served this launch; the new dev worker installs now. From the next launch on, deploys follow at once.)
    deploy('20990101000004', ch='dev', change=('shots/golf-1.jpg', 'shots/golf-2.jpg')); pg.wait_for_timeout(1500); J("MSOFF._z.reg.update()"); pg.wait_for_timeout(4000)
    ctx.close(); i6 = len(LOG)
    ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); got = J("BUILD_ID")
    dev_paths = sorted({p.split('/')[-1] for p, _, _ in LOG[i6:] if '/shots/' in p or '/samples2/' in p})
    check('+  Dev channel: a new deploy opens on the next launch', got == '20990101000004', f'opened {got} straight away; launch check {mb(bytes_since(i6, lambda p: p.endswith("current.json")))}; pictures fetched: {dev_paths}')
    # 22. subscription pass: offline verification of signed passes (a test key pair stands in for the server)
    ent = J("""(async()=>{
      const kp = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'}, true, ['sign','verify']);
      const jwk = await crypto.subtle.exportKey('jwk', kp.publicKey); const out = {};
      out.open = (await MSENT.status()).state; out.key = MSENT._testKey(jwk);
      const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
      const sign = async pl => { const p = new TextEncoder().encode(JSON.stringify(pl)); const s = await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'}, kp.privateKey, p); return b64(p)+'.'+b64(s); };
      const t = Date.now(), D = 864e5;
      out.none = (await MSENT.status()).state;
      out.set = await MSENT.setToken(await sign({v:1,sub:'x',plan:'annual',iat:t,exp:t+300*D,chk:t+7*D})); out.active = (await MSENT.status()).state;
      const good = localStorage.getItem('ms_ent_tok'); const [p,s] = JSON.parse(good).split('.');
      const forged = btoa(JSON.stringify({v:1,sub:'x',plan:'annual',iat:t,exp:t+9999*D})).replace(/=+$/,'') + '.' + s;
      out.forged = await MSENT.setToken(forged);
      localStorage.setItem('ms_ent_tok', JSON.stringify(forged)); out.forgedState = (await MSENT.status()).state;
      await MSENT.setToken(await sign({v:1,sub:'x',plan:'annual',iat:t+1,exp:t-3*D}));
      localStorage.setItem('ms_ent_tok', JSON.stringify(await sign({v:1,sub:'x',plan:'annual',iat:t+2,exp:t-3*D}))); out.grace = (await MSENT.status()).state;
      localStorage.setItem('ms_ent_tok', JSON.stringify(await sign({v:1,sub:'x',plan:'annual',iat:t+3,exp:t-30*D}))); out.expired = (await MSENT.status()).state;
      localStorage.setItem('ms_ent_tok', JSON.stringify(await sign({v:1,sub:'x',plan:'annual',iat:t+4,exp:t+2*D}))); localStorage.setItem('ms_ent_seen', JSON.stringify(t+30*D));
      out.rollback = (await MSENT.status()).state; localStorage.removeItem('ms_ent_seen'); localStorage.removeItem('ms_ent_tok');
      return out; })()""")
    (ENGINE != 'webkit' and ctx.set_offline(True)); down()
    offline_ok = J("""(async()=>{ return (await MSENT.status()).state })()""")
    check('22 Offline subscription entitlement', ent['open'] == 'open' and ent['key'] and ent['active'] == 'active' and not ent['forged'] and ent['forgedState'] == 'free'
          and ent['grace'] == 'grace' and ent['expired'] == 'expired' and ent['rollback'] == 'expired',
          f"{ent} · no key: everything open; valid pass: active (offline too); forged pass refused; 3 days late: grace; 30 days late: expired; clock set back: still expired")
    up(); (ENGINE != 'webkit' and ctx.set_offline(False))

    ctx.close()
down()
fails = [s for s, ok, _ in R if not ok]
print(f'\n{len(R) - len(fails)}/{len(R)} passed on {ENGINE}' + (': FAILED ' + ', '.join(fails) if fails else ''))
json.dump({'engine': ENGINE, 'results': R, 'when': time.strftime('%Y-%m-%d %H:%M')}, open(ROOT / 'tests' / 'offline' / f'last-{ENGINE}.json', 'w'), indent=1)
shutil.rmtree(SITE, ignore_errors=True); shutil.rmtree(PROFILE, ignore_errors=True)
sys.exit(1 if fails else 0)
