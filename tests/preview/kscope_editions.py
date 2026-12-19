"""The Kaleidoscope's Instrument editions (18 Dec 2026), one by one: the artwork loads, the picture fills the screen at the
closest, home and farthest zoom, a finger lands on the piece of the picture the eye sees (the script's mapping is compared
with the rendered pixels, against a deliberately wrong mapping), the edition plays its own instrument, and rapid taps,
holding, dragging across the picture and two fingers at once all play. Run after a preview build:
    python3 tests/preview/kscope_editions.py"""
import sys
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); ok or fails.append(msg)

ALIGN = """async ([Z, ROT, OFF]) => { const T = __gx.G.cur.test, K = T.K, v = T.VARS[K.shown];
  const im = new Image(); im.src = v.art; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height).data;
  Object.assign(K, { t: 50, z: Z, zu: Z, zv: 0, rot: ROT, rv: 0, audio: 0, energy: 0, taps: [], pts: {}, tilt: null, mix: 1, pend: -1 });   /* past the look-to-look fade, which still shows the last picture */
  const nx = 18, ny = 36, g = T.grab(nx, ny), rot0 = K.rot; K.rot = ROT + OFF; const mr = t => { t = ((t % 2) + 2) % 2; return t > 1 ? 2 - t : t; };
  const A = [], B = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const sx = (i + .5) / nx * K.W, sy = K.H - (j + .5) / ny * K.H, m = T.artMap(sx, sy);
    const u = mr(.5 + m.y * .5 / v.artA), w = mr(.5 + m.x * .5); const px = Math.min(c.width - 1, Math.floor(u * c.width)), py = Math.min(c.height - 1, Math.floor((1 - w) * c.height)), o = (py * c.width + px) * 4, q = (j * nx + i) * 4;
    A.push(D[o] * .3 + D[o + 1] * .55 + D[o + 2] * .15); B.push(g[q] * .3 + g[q + 1] * .55 + g[q + 2] * .15); }
  K.rot = rot0; const n = A.length, ma = A.reduce((s, a) => s + a, 0) / n, mb = B.reduce((s, b) => s + b, 0) / n;
  let sab = 0, saa = 0, sbb = 0; for (let k = 0; k < n; k++) { sab += (A[k] - ma) * (B[k] - mb); saa += (A[k] - ma) ** 2; sbb += (B[k] - mb) ** 2; }
  const dark = B.filter(b => b < 14).length / n; let own = 0; for (let o = 0; o < D.length; o += 4 * 97) own += (D[o] * .3 + D[o + 1] * .55 + D[o + 2] * .15) < 14 ? 1 : 0;
  return { r: sab / Math.sqrt(saa * sbb + 1e-9), dark, own: own / Math.ceil(D.length / (4 * 97)), mean: mb }; }"""
HOOK = """(() => { if (window.__pl) return; window.__pl = []; const KIT = __gx.G.cur.test.KIT; Object.keys(KIT).forEach(k => { const f = KIT[k]; KIT[k] = function (...a) { __pl.push(k); return f.apply(this, a); }; }); })()"""

with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    J("localStorage.setItem('ms_ks_kb','false')"); J("__gx.open('kscope',{direct:true})"); pg.wait_for_timeout(1200); J(HOOK)
    eds = J("__gx.G.cur.test.VARS.map((v,i)=>[i,v.id,v.n,!!v.art]).filter(x=>x[3])")
    check(len(eds) == 18, f'eighteen Instrument editions ({len(eds)})')
    for i, vid, n, _ in eds:
        J(f"__gx.G.cur.test.setVar({i})"); pg.wait_for_timeout(300)
        for _ in range(30):
            if J(f"!!(__gx.G.cur.test.K.arts && __gx.G.cur.test.K.arts['{vid}'] && __gx.G.cur.test.K.arts['{vid}'].ok) && __gx.G.cur.test.K.shown === {i}"): break
            pg.wait_for_timeout(200)
        art = J(f"!!(__gx.G.cur.test.K.arts['{vid}']||{{}}).ok")
        # alignment and coverage at the closest, home and farthest zoom, turned to an odd angle
        res = {z: pg.evaluate(ALIGN, [z, .73, 0]) for z in (-1.8, 0.0, 1.9)}; ctl = pg.evaluate(ALIGN, [0.0, .73, .31])
        al = min(r['r'] for r in res.values()); dk = max(r['dark'] for r in res.values())
        check(art and al > .55 and al > ctl['r'] + .25, f"{n}: touch lands on the picture it sees (match {', '.join(f'{z:+.0f}: {r[0]:.2f}' for z, r in ((z, (res[z]['r'],)) for z in res))}; a wrong mapping only {ctl['r']:.2f})")
        own = res[0.0]['own']   # the artwork's own black (some pictures are set on black): the screen may be no darker than the picture itself, plus a little for the frames
        check(dk < own + .12, f"{n}: the screen is full at every zoom (darkest share {dk:.0%}, the artwork's own {own:.0%}; brightness {', '.join(f'{r['mean']:.0f}' for r in res.values())})")
        J("Object.assign(__gx.G.cur.test.K,{z:0,zu:0,zv:0})")
        # its own instrument, rapid taps, a hold, a drag across the picture, two fingers
        want = J("(()=>{const v=__gx.G.cur.test.voices();return v.perc?v.perc:[v.mel]})()")
        cx, cy = J("[__gx.G.cur.test.K.W/2, __gx.G.cur.test.K.H/2]"); fx, fy = cx + 70, cy - 140
        J("__pl.length=0");
        for k in range(10): J(f"__gx.G.cur.down2({{x:{fx},y:{fy + k}}},'t{k}')"); pg.wait_for_timeout(35); J(f"__gx.G.cur.up2({{x:{fx},y:{fy + k}}},'t{k}')"); pg.wait_for_timeout(25)
        pg.wait_for_timeout(450); pl = J("__pl.slice()")
        own = [p for p in pl if p in want or p in ('guitar', 'upright')]
        check(len(own) >= 8, f"{n}: ten rapid taps play its own instrument ({len(own)} of {len(pl)}: {sorted(set(pl))[:4]}; wants {want[:3]})")
        J(f"__gx.G.cur.down2({{x:{fx},y:{fy}}},'h')"); pg.wait_for_timeout(800); held = J("__gx.MUS.riffOn('kshh')"); J(f"__gx.G.cur.up2({{x:{fx},y:{fy}}},'h')"); pg.wait_for_timeout(120); rel = J("__gx.MUS.riffOn('kshh')")
        check(held and not rel, f'{n}: holding keeps it playing, letting go stops it ({held} → {rel})')
        J("__pl.length=0"); keys = []
        J(f"__gx.G.cur.down2({{x:{cx + 40},y:{cy - 40}}},'d')")
        for k in range(1, 16): x, y = cx + 40 + k * 9, cy - 40 - k * 22; J(f"__gx.G.cur.move2({{x:{x},y:{y}}},'d')"); keys.append(J(f"__gx.G.cur.test.zoneAt({x},{y}).key")); pg.wait_for_timeout(70)
        J(f"__gx.G.cur.up2({{x:{cx + 175},y:{cy - 370}}},'d')"); pg.wait_for_timeout(400); nd = len(J("__pl.slice()"))
        check(len(set(keys)) >= 4 and nd >= 4, f'{n}: a drag across the picture plays a run ({len(set(keys))} pieces crossed, {nd} notes)')
        J("__pl.length=0"); J(f"__gx.G.cur.down2({{x:{fx},y:{fy}}},'a')"); J(f"__gx.G.cur.down2({{x:{cx - 90},y:{cy + 150}}},'b')"); pg.wait_for_timeout(350)
        J(f"__gx.G.cur.up2({{x:{fx},y:{fy}}},'a')"); J(f"__gx.G.cur.up2({{x:{cx - 90},y:{cy + 150}}},'b')"); pg.wait_for_timeout(200)
        check(len(J("__pl.slice()")) >= 2, f'{n}: two fingers play together')
    J("__gx.close()"); pg.wait_for_timeout(400)
    check(not errs, f'no errors {errs[:3]}')
    b.close()
print('PASS' if not fails else f'{len(fails)} FAILED'); sys.exit(1 if fails else 0)
