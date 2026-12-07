"""Shared helpers for the preview smoke tests: serve docs/ on localhost:8766 and open the preview in WebKit (the iPhone's engine)
with fake motion sensors. Run any test from the repo root after `python3 device/build.py --web --preview`."""
import os, socket, subprocess, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MOCK = open(os.path.join(ROOT, 'tests', 'preview', 'motion_mock.js')).read()
URL = 'http://localhost:8766/preview/'

def serve():
    s = socket.socket()
    if s.connect_ex(('127.0.0.1', 8766)) != 0:
        subprocess.Popen(['python3', '-m', 'http.server', '8766'], cwd=os.path.join(ROOT, 'docs'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    s.close()

def page(pw, kids=False):
    b = pw.webkit.launch()
    pg = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); pg.add_init_script(MOCK)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route(lambda u: 'localhost' not in u, lambda r: r.abort())   # no network: the app must work offline
    pg.goto(URL); pg.wait_for_timeout(1500); pg.mouse.click(195, 700); pg.wait_for_timeout(1000)
    if kids: pg.evaluate("localStorage.setItem('ms_klock_skip','true')"); pg.evaluate("__kids.set(true)"); pg.wait_for_timeout(800)
    return b, pg, errs
