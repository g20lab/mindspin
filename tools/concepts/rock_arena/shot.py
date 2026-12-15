import sys
from playwright.sync_api import sync_playwright
src, out, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': w, 'height': h})
    pg.goto('file://' + src); pg.wait_for_timeout(int(sys.argv[5]) if len(sys.argv) > 5 else 800); pg.screenshot(path=out); b.close()
