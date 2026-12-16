#!/usr/bin/env python3
"""App icons for the Home Screen, made from MindSpin's own wheel (no new artwork): the live home wheel is photographed from the
built preview at 3x and set on the device's brushed graphite. Run after a preview build, with docs/ served on :8766:
  (cd docs && python3 -m http.server 8766 &) ; python3 device/offline/make_icons.py
Writes device/offline/icons/ (copied into docs/preview/icons/ by every build)."""
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent / 'icons'
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
    pg.goto('http://localhost:8766/preview/?nosw'); pg.wait_for_timeout(2500); pg.mouse.click(195, 300); pg.wait_for_timeout(1500)
    box = pg.evaluate("(() => { const r = document.getElementById('wheel').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()")
    pg.screenshot(path='/tmp/ms_icon_src.png'); b.close()
src = Image.open('/tmp/ms_icon_src.png').convert('RGBA')
x, y, w, h = [v * 3 for v in box]
cx, cy, r = x + w / 2, y + h / 2, min(w, h) / 2 * 1.005
wheel = src.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r)))
S = wheel.size[0]
mask = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mask).ellipse((0, 0, S * 4 - 1, S * 4 - 1), fill=255); mask = mask.resize((S, S), Image.LANCZOS)
wheel.putalpha(mask)


def body(n):   # the device's brushed graphite: fine vertical grain, a soft top light
    random.seed(7); im = Image.new('RGB', (n, n), (43, 45, 49)); d = ImageDraw.Draw(im)
    for i in range(n):
        v = random.randint(-5, 5); d.line([(i, 0), (i, n)], fill=(43 + v, 45 + v, 49 + v))
    im = im.filter(ImageFilter.GaussianBlur(.6))
    hl = Image.new('L', (n, n), 0); ImageDraw.Draw(hl).ellipse((-n * .3, -n * .75, n * 1.3, n * .55), fill=40); hl = hl.filter(ImageFilter.GaussianBlur(n / 8))
    im.paste((255, 255, 255), (0, 0), hl)
    return im


def icon(n, frac):
    im = body(n * 2); ws = int(n * 2 * frac); wh = wheel.resize((ws, ws), Image.LANCZOS)
    sh = Image.new('L', (n * 2, n * 2), 0); o = (n * 2 - ws) // 2
    ImageDraw.Draw(sh).ellipse((o, o + ws * .03, o + ws, o + ws * 1.03), fill=150); sh = sh.filter(ImageFilter.GaussianBlur(ws * .04))
    im.paste((0, 0, 0), (0, 0), sh); im.paste(wh, (o, o), wh)
    return im.resize((n, n), Image.LANCZOS)


icon(512, .86).save(OUT / 'icon-512.png')
icon(192, .86).save(OUT / 'icon-192.png')
icon(180, .86).save(OUT / 'apple-touch-icon.png')       # iOS rounds the corners itself
icon(512, .66).save(OUT / 'icon-maskable-512.png')      # Android masks: the wheel stays inside the safe circle
print('icons:', sorted(f.name for f in OUT.iterdir()))
