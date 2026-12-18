#!/usr/bin/env python3
"""Beta upgrade test (permanent release requirement, platform/offline/releases.md). Upgrades a REAL installed beta to the NEW
release without uninstalling, then plays the upgraded games with no connection.

  FROM: the beta that is live now (the published main branch: docs/preview/next/ and the /preview/ files it shares)
  TO:   the release about to be published (this checkout's docs/preview/next/ from `build.py --web --preview --trial`)

  python3 tests/offline/upgrade_beta.py [webkit|chromium] [--from /path/to/published/docs]   (default --from ../msmain/docs)

How it works: a local copy of the site stands in for GitHub Pages. The browser installs FROM (service worker, starter library,
Star Blaster's pictures), music, a recording, an imported song, scores and settings are saved, the phone goes offline and
reopens FROM. Then TO is "deployed" on the same address, the app reopens online and must upgrade by itself, fetching only
files that changed; everything the player made must still be there; the Storage screen must report the update. Then offline
again (server shut down) the upgraded games are played: FidgetSpin, the Master Spinner, every Kaleidoscope look, Star Blaster's
worlds. Last, a newer deploy arrives in the middle of a game and must not touch it until the next launch, and a broken deploy
must leave the working version in place. Exit code 1 if anything fails."""
import hashlib, http.server, json, os, shutil, socketserver, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'device' / 'offline')); import make
ARGS = sys.argv[1:]
ENGINE = next((a for a in ARGS if a in ('webkit', 'chromium')), 'webkit')
FROM = Path(ARGS[ARGS.index('--from') + 1] if '--from' in ARGS else ROOT.parent / 'msmain' / 'docs').resolve()
TO = ROOT / 'docs'
PORT = 8793; URL = f'http://localhost:{PORT}/preview/next/'
SITE = Path(tempfile.mkdtemp(prefix='msbeta-')); PRE = SITE / 'preview'; NEXT = PRE / 'next'
MOCK = (ROOT / 'tests' / 'preview' / 'motion_mock.js').read_text()
LOG, CUT = [], []
BIG = ('shots', 'samples2', 'samples', 'lib', 'dogs', 'stories', 'art', 'bowling-looks')

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(SITE), **k)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header('Cache-Control', 'max-age=600'); super().end_headers()   # as GitHub Pages
    def do_GET(s):
        path = s.path.split('?')[0]; fp = SITE / path.lstrip('/')
        if path.endswith('/'): fp = fp / 'index.html'
        size = fp.stat().st_size if fp.is_file() else 0
        if fp.is_file() and any(path == c for c in CUT):   # a deploy cut off half way
            LOG.append((path, size // 2)); s.send_response(200); s.send_header('Content-Length', str(size)); s.end_headers(); s.wfile.write(fp.read_bytes()[:size // 2]); s.close_connection = True; return
        LOG.append((path, size)); super().do_GET()
class S(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
srv = None
def up():
    global srv; srv = S(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
def down():
    global srv
    if srv: srv.shutdown(); srv.server_close(); srv = None

def publish(docs):
    """put a published site in place, the way GitHub Pages would serve it: /preview/ shared files + /preview/next/"""
    if PRE.exists(): shutil.rmtree(PRE)
    PRE.mkdir(parents=True); src = docs / 'preview'
    for n in os.listdir(src):
        if n in ('next', 'archive'): continue
        p = src / n
        if n in BIG and p.is_dir(): os.symlink(p, PRE / n)            # large folders: linked, not copied
        elif p.is_dir(): shutil.copytree(p, PRE / n)
        else: shutil.copy2(p, PRE / n)
    shutil.copytree(src / 'next', NEXT)
    return json.loads((NEXT / 'current.json').read_text())
def restamp(build):
    """a newer deploy of the same release: a new build id, stamped exactly as build.py does (make.py)"""
    ix = NEXT / 'index.html'; h = ix.read_text(); old = h.split('window.BUILD_ID="')[1].split('"')[0]
    ix.write_text(h.replace(f'window.BUILD_ID="{old}"', f'window.BUILD_ID="{build}"')); make.build(PRE, 'next', build, 'dev')

R = []
def check(step, ok, note=''):
    R.append((step, bool(ok))); print(('PASS ' if ok else 'FAIL ') + step + (' · ' + note if note else ''), flush=True)
def mb(b): return f'{b / 1e6:.2f} MB'
def man(docs): return json.loads((docs / 'preview' / 'next' / 'assets.json').read_text())

A = publish(FROM); MA = man(FROM); MB = man(TO)
print(f'FROM {A["build"]} ({FROM})  →  TO {json.loads((TO / "preview/next/current.json").read_text())["build"]} ({TO})')
up(); PROFILE = tempfile.mkdtemp(prefix='msbetaprof-')
with sync_playwright() as pw:
    BT = getattr(pw, ENGINE)
    def launch(offline=False):
        ctx = BT.launch_persistent_context(PROFILE, viewport={'width': 390, 'height': 844}, has_touch=True, service_workers='allow')
        ctx.add_init_script(MOCK)
        if offline and ENGINE != 'webkit': ctx.set_offline(True)
        pg = ctx.pages[0] if ctx.pages else ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); return ctx, pg, errs
    def boot(pg):
        pg.goto(URL); pg.wait_for_function("window.MSOFF && MSOFF.ready", timeout=40000); pg.wait_for_timeout(900)
        pg.mouse.click(195, 700); pg.wait_for_timeout(400); pg.evaluate("document.getElementById('msstw') && document.getElementById('msstw').remove()")

    # 1. the beta as testers have it today: installed, with games' pictures, and things the player made
    ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); pg.wait_for_function("navigator.serviceWorker.controller", timeout=20000)
    r = J("MSOFF.install([...MSOFF.man.starter, 'game:blaster'].filter(p=>MSOFF.man.packages[p]))")
    J("localStorage.setItem('ms_test_best','4242'); localStorage.setItem('ms_blast_world','3'); localStorage.setItem('ms_mus_groove','funk')")
    pid = J("""(async()=>{ const L=__off.MSLIB; const p=L.make('loop','Subway loop','test',{fidget:{ev:[{t:0,r:0,i:3},{t:.5,r:1,i:5}],len:2,layer:1}}); await L.put(p);
      await L.audio.put({ id:'song-test', name:'My song', type:'audio/mpeg', size:4, dur:1, added:Date.now(), data:new Uint8Array([1,2,3,4]).buffer }); return p.id })()""")
    check('1  The current beta is installed and in use', J("BUILD_ID") == A['build'] and r['ok'] and bool(pid), f'build {A["build"]}, starter library and Star Blaster pictures downloaded, a loop and an imported song saved')
    ctx.close()
    # 2. it plays offline as it is
    down(); n0 = len(LOG); ctx, pg, errs = launch(True); J = pg.evaluate; boot(pg)
    check('2  The current beta opens with no connection', J("BUILD_ID") == A['build'] and len(LOG) == n0, '0 network requests'); ctx.close()

    # 3. the new release is published; the installed app is opened online and upgrades itself, without uninstalling
    B = publish(TO); up(); n1 = len(LOG)
    ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); pg.wait_for_timeout(1500)
    got = J("BUILD_ID"); paths = [(p, b) for p, b in LOG[n1:]]
    if got != B['build']:   # the very first launch after a deploy may still open the stored page while the new one is checked; the next launch opens it
        ctx.close(); ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); got = J("BUILD_ID"); paths = [(p, b) for p, b in LOG[n1:]]
    check('3  Opened online, it detects the new release and upgrades in place', got == B['build'], f'{A["build"]} → {got}')
    shared = [(p, b) for p, b in paths if not p.startswith('/preview/next/')]
    changed = lambda p: (lambda f: f not in MA['files'] or MA['files'][f][0] != MB['files'].get(f, [None])[0])(p[len('/preview/'):])
    waste = [p for p, _ in shared if not changed(p)]
    check('4  Only new or changed files were downloaded', not waste, f'{mb(sum(b for _, b in paths))} in {len(paths)} requests: the console page and {len(shared)} changed shared file(s)' + (f'; re-downloaded unchanged: {waste[:4]}' if waste else ''))
    keep = J(f"""(async()=>{{ const p=await __off.MSLIB.get('{pid}'); const s=await __off.MSLIB.audio.get('song-test');
      return [!!p && p.name, !!s && s.size, localStorage.getItem('ms_test_best'), localStorage.getItem('ms_blast_world'), localStorage.getItem('ms_mus_groove')] }})()""")
    check('5  Settings, saved music, recordings, imported files and scores are untouched', keep == ['Subway loop', 4, '4242', '3', 'funk'], str(keep))
    J("MSSTORE.open('more')"); pg.wait_for_timeout(3000); vt = J("document.querySelector('#msst .ms-vers') && document.querySelector('#msst .ms-vers').innerText") or ''
    J("MSSTORE.close()")
    check('6  Storage shows the installed and latest versions and the last update', B['build'] in vt and 'You have the latest' in vt and 'Last update' in vt and 'None yet' not in vt and 'Check for updates' in vt, vt.replace('\n', ' | ')[:240])
    J("MSOFF.scan()"); upd = J("MSOFF.updates().map(s=>s.pid)"); r = J("MSOFF.install(MSOFF.updates().map(s=>s.pid))") if upd else {'ok': True}
    check('7  Downloaded games whose pictures changed are updated', r['ok'] and not J("MSOFF.updates().length"), f'updated: {upd or "none needed"}')
    ctx.close()

    # 8. offline again: the upgraded games, played with no connection
    down(); n2 = len(LOG); ctx, pg, errs = launch(True); J = pg.evaluate; boot(pg)
    check('8  The upgraded console opens with no connection', J("BUILD_ID") == B['build'] and len(LOG) == n2, f'build {J("BUILD_ID")}, 0 requests')
    played = []
    J("(()=>{__as.S.frame='sh-spin'; __as.fillRings(0,[0,0,0]); __as.setFocus(1); __as.commitView(true)})()"); pg.wait_for_timeout(300); J("__as.doSelect()"); pg.wait_for_timeout(900)
    played.append(('FidgetSpin', J("__as.S.frame") == 'fidget')); J("document.getElementById('bHome').click()"); pg.wait_for_timeout(700)
    J("(()=>{__as.S.frame='sh-spin'; __as.fillRings(0,[1,0,0]); __as.setFocus(1); __as.commitView(true)})()"); pg.wait_for_timeout(300); J("__as.doSelect()"); pg.wait_for_timeout(900)
    played.append(('Master Spinner', J("__mspin.Z.on"))); J("document.querySelector('#msp [data-a=close]') && document.querySelector('#msp [data-a=close]').click()"); pg.wait_for_timeout(400)
    looks = J("__gx.list ? 6 : 6")
    for i in range(6):
        J(f"(()=>{{__as.S.frame='sh-spin'; __as.fillRings(0,[2,{i},0]); __as.setFocus(1); __as.commitView(true)}})()"); pg.wait_for_timeout(250); J("__as.doSelect()"); pg.wait_for_timeout(1200)
        pg.mouse.move(195, 420); pg.mouse.down(); pg.mouse.move(260, 520, steps=5); pg.mouse.up(); pg.wait_for_timeout(200)
        ok = J("__gx.G.on && __gx.G.cur.id==='kscope' && !!__gx.G.cur.test.K.gl"); n = J("__gx.G.cur.test.VARS[__gx.G.cur.test.K.shown].n") if ok else f'look {i}'
        played.append((n, ok)); J("__gx.close()"); pg.wait_for_timeout(300)
    for w in range(6):
        J(f"localStorage.setItem('ms_blast_world','{w}'); localStorage.setItem('ms_gpm','touch')"); J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1600)
        pg.mouse.click(195, 760); pg.wait_for_timeout(300)
        ok = J("__gx.G.on && (__gx.G.cur.test.flight.F ? __gx.G.cur.test.flight.F.objs.length > 5 : !!__gx.G.cur.test.st)"); played.append((f'Star Blaster world {w}', ok)); J("__gx.close()"); pg.wait_for_timeout(300)
    pics = J("""(async()=>{ const L=['shots/fidget-k-crystal.jpg','shots/fidget-k-organic.jpg','shots/fidget-mspin.jpg','shots/blaster-w2.jpg','shots/blaster-w5.jpg'];
      const r=[]; for (const f of L) { try { const x=await fetch(new URL(f,document.baseURI)); r.push(x.ok && (await x.arrayBuffer()).byteLength>1000) } catch(e){ r.push(false) } } return r })()""")
    check('9  Upgraded games launch and play offline', all(o for _, o in played) and not errs and len(LOG) == n2, ', '.join(n for n, o in played if o) + (f' · NOT: {[n for n, o in played if not o]}' if not all(o for _, o in played) else '') + (f' · errors {errs[:2]}' if errs else ''))
    check('10 Their pictures come from the phone, not the network', all(pics), str(pics))
    ctx.close()

    # 11. a newer deploy arrives while a game is being played: nothing changes under it; it opens on the next launch
    up(); restamp('20991231000001')
    ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); b0 = J("BUILD_ID")
    if b0 != '20991231000001':
        ctx.close(); ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); b0 = J("BUILD_ID")
    restamp('20991231000002')
    J("__gx.open('blaster',{direct:true})"); pg.wait_for_timeout(1200)
    J("MSOFF.check()"); pg.wait_for_timeout(8000); J("MSOFF.refreshUpd()"); pg.wait_for_timeout(800)
    same = J("BUILD_ID") == b0 and J("__gx.G.on"); applied = J("MSOFF.apply()"); still = J("BUILD_ID") == b0 and J("__gx.G.on")
    J("__gx.close()"); ctx.close(); ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); nxt = J("BUILD_ID")
    check('11 Never interrupts a game: a new version waits for the next launch', same and applied is False and still and nxt == '20991231000002', f'{b0} kept during play (Update refused while playing) → next launch {nxt}')
    # 12. a broken deploy (the console page cut off half way) never replaces the working version
    restamp('20991231000003'); CUT[:] = ['/preview/next/', '/preview/next/index.html']; ctx.close()
    ctx, pg, errs = launch(); J = pg.evaluate; boot(pg); b3 = J("BUILD_ID"); CUT[:] = []
    keep2 = J(f"(async()=>{{ const p=await __off.MSLIB.get('{pid}'); return !!p && localStorage.getItem('ms_test_best')==='4242' }})()")
    check('12 A broken download keeps the previous working version', b3 == '20991231000002' and keep2, f'cut-off deploy rejected; still on {b3}; data kept')
    ctx.close(); down()

bad = [s for s, ok in R if not ok]
print(f'\n{len(R) - len(bad)}/{len(R)} passed on {ENGINE}' + (f'; failed: {bad}' if bad else ''))
shutil.rmtree(SITE, ignore_errors=True); shutil.rmtree(PROFILE, ignore_errors=True)
sys.exit(1 if bad else 0)
