#!/usr/bin/env python3
"""Headless Chrome tests with iPhone-sized touch emulation (CDP touch events -> pointer events).
Not a substitute for testing on a real iPhone."""
import math, json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / 'dist' / 'index.html').as_uri()
OUT = ROOT / 'tests' / 'shots'; OUT.mkdir(exist_ok=True)
results = []
def check(name, ok, detail=''):
    results.append((name, bool(ok), detail)); print(('PASS ' if ok else 'FAIL ') + name + (' — ' + str(detail) if detail else ''))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and not any(k in m.text for k in ('ERR_TUNNEL','fonts.g','net::')) and errors.append(m.text))
    page.add_init_script("try{localStorage.clear()}catch(e){}")
    page.goto(URL); page.wait_for_timeout(900)
    cdp = ctx.new_cdp_session(page)
    st = lambda: page.evaluate("()=>({frame:__ns.S.frame,focus:__ns.S.focus,variant:__ns.S.variant,art:__ns.S.art,ed:__ns.S.ed,disc:__ns.S.disc,hist:__ns.S.hist.length,pos:__ns.RG.map(r=>r.pos),mode:__ns.RG.map(r=>r.mode),sel:[0,1,2].map(i=>{const s=__ns.sel(i);return s?(s.ref||s.id):null}),head:document.getElementById('head').textContent})")
    g = page.evaluate("()=>{const b=document.getElementById('wheel').getBoundingClientRect();return {cx:b.left+b.width/2,cy:b.top+b.height/2,s:b.width/380}}")
    def pt(r, a):  # wheel units, degrees clockwise from top
        return g['cx'] + r * g['s'] * math.sin(math.radians(a)), g['cy'] - r * g['s'] * math.cos(math.radians(a))
    def touch(kind, x, y):
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y, 'id': 1}]})
    def arc(r, a0, a1, steps=14, dt=16, hold=0):
        x, y = pt(r, a0); touch('touchStart', x, y); page.wait_for_timeout(dt)
        for i in range(1, steps + 1):
            x, y = pt(r, a0 + (a1 - a0) * i / steps); touch('touchMove', x, y); page.wait_for_timeout(dt)
        if hold: page.wait_for_timeout(hold)
        touch('touchEnd', 0, 0)
    def line(x0, y0, x1, y1, steps=10, dt=16, hold=120):
        touch('touchStart', x0, y0); page.wait_for_timeout(dt)
        for i in range(1, steps + 1): touch('touchMove', x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps); page.wait_for_timeout(dt)
        page.wait_for_timeout(hold); touch('touchEnd', 0, 0)
    def tap(r, a):
        x, y = pt(r, a); touch('touchStart', x, y); page.wait_for_timeout(60); touch('touchEnd', 0, 0)
    settle = lambda: page.wait_for_timeout(700)

    s0 = st(); page.screenshot(path=str(OUT / '01_start_variantA.png'))
    check('loads without script errors', not errors, errors[:3])
    check('opens on Sports › Football › Premier League', s0['sel'] == ['sports', 'football', 'premier'], s0['sel'])
    check('wheel fits portrait width', g['s'] * 380 <= 390, round(g['s'] * 380))

    # --- A: independent rings (slow drag, then hold so no momentum) ---
    before = st(); arc(120, -20, 52, hold=150); mid = st(); settle(); after = st()
    check('A: middle ring turns by drag', abs(round(after['pos'][1]) - round(before['pos'][1])) == 2, (before['pos'][1], after['pos'][1]))
    check('A: outer ring untouched while middle turns', before['pos'][0] == mid['pos'][0] == after['pos'][0])
    check('A: inner ring not driven during middle drag', mid['pos'][2] == before['pos'][2])
    before = st(); arc(78, 10, -80, hold=150); settle(); after = st()
    check('A: inner ring turns independently', abs(round(after['pos'][2]) - round(before['pos'][2])) == 2 and after['pos'][:2] == before['pos'][:2], (before['pos'], after['pos']))
    before = st(); arc(160, 0, 31, hold=150); settle(); after = st()
    check('A: outer ring turns one detent per 30°', round(after['pos'][0]) - round(before['pos'][0]) == 1, after['pos'][0])
    arc(160, 31, 0, hold=150); settle()
    # boundary: start exactly on the inner/middle boundary, move along middle radius -> middle chosen after movement
    before = st(); x, y = pt(100, -10); touch('touchStart', x, y)
    for i in range(1, 12): x, y = pt(112, -10 + i * 4); touch('touchMove', x, y); page.wait_for_timeout(16)
    page.wait_for_timeout(150); touch('touchEnd', 0, 0); settle(); after = st()
    check('A: boundary touch defers and resolves to the ring you move along', after['pos'][1] != before['pos'][1] and after['pos'][2] == before['pos'][2], (before['pos'], after['pos']))
    # drag from centre is safe (no rotation)
    before = st(); arc(20, 0, 90, hold=100); settle(); after = st()
    check('A: drag starting on centre rotates nothing', [round(v) for v in after['pos']] == [round(v) for v in before['pos']])
    # flick momentum: short fast arc then release
    before = st(); arc(160, 0, 40, steps=5, dt=10); page.wait_for_timeout(60); m = st(); settle(); page.wait_for_timeout(600); after = st()
    moved = round(after['pos'][0]) - round(before['pos'][0])
    check('A: flick coasts with momentum, capped and snapped to a detent', moved > 1 and moved <= 8 and after['pos'][0] == round(after['pos'][0]), moved)
    arc(160, 0, -40 * 0 - 30 * moved, steps=max(6, moved * 3), hold=200); settle()

    # --- demo path: root -> Premier League -> City -> Haaland -> Career article ---
    page.evaluate("()=>{__ns.jumpTo('premier',false)}"); settle()
    page.evaluate("()=>{__ns.S.hist.length=0}")
    s1 = st(); check('jump places Premier League on the outer ring', s1['frame'] == 'football' and s1['sel'][0] == 'premier', s1['sel'])
    tap(20, 0); settle(); s2 = st()
    check('centre Select enters the focused item', s2['frame'] == 'premier' and s2['sel'][0] == 'mci', s2['sel'])
    check('rings show City › Haaland › Career path', s2['sel'] == ['mci', 'haaland', 'h_career'], s2['sel'])
    tap(78, 0); settle(); s3 = st()  # tap inner ring at its selected position = focus inner
    check('tap on inner ring focuses it', s3['focus'] == 2, s3['focus'])
    page.screenshot(path=str(OUT / '02_haaland_path.png'))
    tap(20, 0); page.wait_for_timeout(600); s4 = st()
    check('Select on a story opens the article', s4['art'] == 'h_career', s4['art'])
    page.screenshot(path=str(OUT / '03_article.png'))
    page.click('#aClose'); page.wait_for_timeout(600); s5 = st()
    check('closing the article restores the exact wheel position', s5['art'] is None and s5['pos'] == s3['pos'] and s5['frame'] == s3['frame'] and s5['focus'] == s3['focus'])
    page.click('#jBack'); settle(); s6 = st()
    check('Back restores the previous level exactly', s6['frame'] == s1['frame'] and [round(v) for v in s6['pos']] == [round(v) for v in s1['pos']], (s6['frame'], s6['pos'], s1['pos']))

    # --- B: focus + lock ---
    page.click('#varSeg button[data-v=B]'); page.wait_for_timeout(200)
    tap(120, 0); settle(); before = st()
    check('B: tap focuses middle ring', before['focus'] == 1)
    arc(165, -30, 42, hold=150); settle(); after = st()   # drag over OUTER ring area
    check('B: drag anywhere turns only the focused ring', round(after['pos'][1]) - round(before['pos'][1]) == 2 and after['pos'][0] == before['pos'][0], (before['pos'], after['pos']))
    page.screenshot(path=str(OUT / '04_variantB_focus.png'))

    # --- C: short stroke ---
    page.click('#varSeg button[data-v=C]'); page.wait_for_timeout(200)
    before = st(); x, y = pt(78, 180)  # bottom of inner ring (closest to thumb)
    line(x, y, x - 62, y, steps=12)     # bottom tangent clockwise = moving left
    settle(); after = st()
    check('C: 60 px stroke on inner ring = 2 detents', round(after['pos'][2]) - round(before['pos'][2]) == 2 and after['pos'][:2] == before['pos'][:2], (before['pos'], after['pos']))

    # --- sheets: edition + index + discover ---
    page.click('#edBtn'); page.wait_for_timeout(400); page.screenshot(path=str(OUT / '05_edition_sheet.png'))
    page.click('[data-ed=sd]'); page.wait_for_timeout(500); s7 = st()
    check('edition switches to San Diego', s7['ed'] == 'sd' and page.text_content('#edName') == 'San Diego')
    page.click('#jIndex'); page.wait_for_timeout(400); page.screenshot(path=str(OUT / '06_sections_index.png'))
    page.click('[data-sec="3"]'); settle(); s8 = st()
    check('Sections index jumps to Local (San Diego)', s8['frame'] == 'root' and s8['sel'][0] == 'loc_sd', s8['sel'])
    page.click('#jDisc'); page.wait_for_timeout(1800); s9 = st()
    check('Discover lands on a story and labels it as random', s9['disc'] and 'Random discovery' in page.text_content('#kick'), s9['sel'])
    page.screenshot(path=str(OUT / '07_discovery.png'))
    page.click('#jBack'); settle(); s10 = st()
    check('Back leaves random discovery and restores the previous view', not s10['disc'] and s10['sel'][0] == 'loc_sd')
    check('no script errors during run', not errors, errors[:3])
    b.close()

passed = sum(1 for r in results if r[1])
(ROOT / 'tests' / 'last_run.json').write_text(json.dumps({'when': time.strftime('%Y-%m-%d %H:%M'), 'passed': passed, 'total': len(results), 'results': results}, indent=1))
print(f'\n{passed}/{len(results)} passed'); sys.exit(0 if passed == len(results) else 1)
