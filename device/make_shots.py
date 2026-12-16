"""Game pictures for the home screen: each game at its best. Plays every game in WebKit (the iPhone's engine) with Jam on
(the side-panel keyboard), in its showiest mode or world, holds a few keys so they glow, plays a little, and takes two
pictures: docs/preview/shots/<id>-1.jpg and <id>-2.jpg (the whole game screen below its top bar). The home screen shows
them, shrunk to fit, when the wheel lands on a game or its shelf.
Run again after a game's look changes:  python3 device/make_shots.py [id ...]"""
import sys, os, random, json
sys.path.insert(0, 'tests/preview')
from playwright.sync_api import sync_playwright
from common import serve, page
from PIL import Image

OUT = 'docs/preview/shots'
os.makedirs(OUT, exist_ok=True)
only = set(sys.argv[1:])
# the two pictures of each game: which settings to open it with (localStorage keys without the ms_ prefix)
BEST = {
    'race': [{'gmode_race': '3'}, {'gmode_race': '0', 'jam_race': 'true'}],   # Joyride's road of keys; Grand Prix with the moving road keys
    'bowl': [{'gworld': '1', 'jam_bowl': 'true'}, {'gworld': '1', 'jam_bowl': 'true'}],   # Neon, with the jam room
    'grid': [{'grid_kb': '3'}, {'grid_kb': '6'}],   # Honeycomb, Floor
    'field': [{'gmode_field': '3'}, {'gmode_field': '4'}],   # Colours, Loops
    'bubble': [{'gmode_bubble': '3', 'bub_play': 'false'}, {'gmode_bubble': '1', 'bub_play': 'true'}],   # Mix, Medium in Play
}
# games whose home screen shows a set of pictures side by side: extra pictures, named <id>-<name>.jpg
SETS = {
    'grid': [(f'kb{i}', {'grid_kb': str(i)}) for i in range(7)],   # every keyboard: Squares, Triangles, Hexagons, Honeycomb, Crosses, Cubes, Floor
    'pinball': [(f'w{i}', {'pin_table': str(i), 'gmode_pinball': '0', 'jam_pinball': 'false'}) for i in range(10)],   # every table, for the version ring
    'bowl': [(f'w{i}', {'gworld': str(i), 'jam_bowl': 'false'}) for i in range(3)],   # every world, for the version ring
    'race': [('gp', {'gmode_race': '0', 'jam_race': 'false'}), ('hw', {'gmode_race': '1', 'jam_race': 'false'}), ('joy', {'gmode_race': '3'})],   # Grand Prix, Highway, Joyride
}
serve()
with sync_playwright() as pw:
    b, pg, errs = page(pw)
    J = pg.evaluate
    ids = [i for i in J("__gx.list.map(g => g.id)") if not only or i in only]
    for gid in ids:
        plan = [(k, BEST.get(gid, [{f'jam_{gid}': 'true'}] * 2)[k - 1]) for k in (1, 2)] + SETS.get(gid, [])
        for k, sets in plan:
            J("(s => { for (const [a, v] of Object.entries(s)) localStorage.setItem('ms_' + a, v); })(" + json.dumps(sets) + ")")
            J(f"__gx.open('{gid}', {{ direct: true }})")
            pg.wait_for_timeout(4800)   # past any 3-2-1 countdown
            # hold a few keys so they glow (a held key stays lit), tap a few more
            keys = J("(() => { const S = __gx.STAGE; if (!S || !S.keys) return []; return S.keys().filter(k => k.pts && !k.knob && k.kind !== 'skin').map(k => { const xs = k.pts.map(p => p[0]), ys = k.pts.map(p => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, k.kind]; }).filter(q => isFinite(q[0]) && isFinite(q[1])); })()")
            random.shuffle(keys)
            for x, y, kind in [q for q in keys if q[2] in ('note', 'chord')][:3]:
                pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(800); pg.mouse.up()
            for x, y, kind in keys[:6]:
                pg.mouse.click(x, y); pg.wait_for_timeout(120)
            # and play a little: tilt about and tap in the middle, so the picture shows the game in motion
            for _ in range(2 if k == 1 else 5):
                J(f"window.__tg = {random.choice([-14, -6, 6, 14])}; window.__tb = {random.choice([-8, 0, 8])}")
                pg.mouse.click(random.randint(150, 240), random.randint(380, 600))
                pg.wait_for_timeout(400)
            J("window.__tg = 0; window.__tb = 0")
            pg.wait_for_timeout(500)
            p = f'/tmp/shot_{gid}_{k}.png'
            pg.screenshot(path=p)
            Image.open(p).convert('RGB').crop((0, 56, 390, 844)).save(f'{OUT}/{gid}-{k}.jpg', quality=78)   # the whole game screen below its top bar
            J("__gx.close()")
            pg.wait_for_timeout(400)
        print(gid, 'ok')
    if errs:
        print('page errors:', errs[:3])
    b.close()
