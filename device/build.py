#!/usr/bin/env python3
"""Build the MindSpin device (master wheel + ArtSpin) into dist/mindspin/index.html. If images/manifest.json exists (from tools/fetch_met_images.py),
real Met images are referenced as files beside the page (publish them together)."""
import json, sys
from pathlib import Path
WEB = '--web' in sys.argv   # hosted website: images load straight from the museums; no bundles
here = Path(__file__).parent
out = here.parent / 'dist' / 'mindspin'; out.mkdir(parents=True, exist_ok=True)
css = (here / 'style.css').read_text() + '\n' + (here / 'style2.css').read_text()
manifest = here.parent / 'artspin' / 'images' / 'manifest.json'
imgs = json.loads(manifest.read_text()) if manifest.exists() else {}
# Images ship as ~15 bundle files (p/NN.jpg = JPEGs back to back) grouped by period/movement, because one artifact may hold
# at most 512 files. The page fetches a bundle only when you browse into it.
hv = here.parent / 'artspin' / 'harvest.json'; harvest = json.loads(hv.read_text()) if hv.exists() else []
group = {}
for m in harvest:
    for a in m['artists']:
        for w in a['works']: group[w['id']] = m['id']
if (here.parent / 'artspin' / 'broad.json').exists():
    for m in json.loads((here.parent / 'artspin' / 'broad.json').read_text())['movements']:
        for w in m['works']: group[w['id']] = m['era'] + '/' + m['id']
order = sorted(imgs, key=lambda k: (group.get(k, '~orig'), k))
packs, cur, size, last = [], [], 0, None
for k in order:
    b = 0 if WEB else (here.parent / 'artspin' / 'images' / imgs[k]['file']).stat().st_size
    if cur and (size + b > 3_500_000 or (group.get(k, '~orig') != last and size > 1_200_000)): packs.append(cur); cur, size = [], 0
    cur.append(k); size += b; last = group.get(k, '~orig')
if cur: packs.append(cur)
import shutil
if WEB: out = here.parent / 'docs' / ('preview' if '--preview' in sys.argv else ''); out.mkdir(exist_ok=True)
shutil.rmtree(out / 'p', ignore_errors=True); shutil.rmtree(out / 'b', ignore_errors=True)
if not WEB: (out / 'b').mkdir(parents=True)
idx = {}
for n, ks in enumerate([] if WEB else packs):
    buf = bytearray()
    for k in ks:
        data = (here.parent / 'artspin' / 'images' / imgs[k]['file']).read_bytes(); idx[k] = [n, len(buf), len(data)]; buf += data
    (out / 'b' / f'{n:02d}.jpg').write_bytes(bytes(buf))
js = 'window.ART_IMAGES=' + json.dumps(idx, separators=(',', ':')) + ';\n'
if WEB:
    remote = json.loads((here.parent / 'artspin' / 'remote_images.json').read_text())
    js = 'window.ART_IMAGES=' + json.dumps(remote, separators=(',', ':')) + ';\n'
js += 'window.ART_META=' + json.dumps({k: {'url': v.get('url'), 'oid': v.get('objectID'), 'lic': v.get('licence'), 'src': v.get('source'), 'mus': v.get('mus', 'The Met'), 'museum': v.get('museum', 'The Metropolitan Museum of Art')} for k, v in imgs.items()}, ensure_ascii=False) + ';\n'
bf = here.parent / 'artspin' / 'broad.json'
if bf.exists():
    bd = json.loads(bf.read_text())
    for m in bd['movements']:
        m['works'] = [{k: w[k] for k in ('id', 'n', 'dt', 'y', 'm', 'artist', 'life', 'culture', 'pl', 'co', 'w', 'h')} for w in m['works']]
    js += 'window.BROAD=' + json.dumps(bd, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += 'window.HARVEST=' + (hv.read_text() if hv.exists() else '[]') + ';\n'
# ArtSpin canon: per-era files are served beside the page (loaded on demand); a small index is baked in
import hashlib, urllib.parse
canon_dir = here.parent / 'artspin' / 'canon'; CIDX = {}
def _thumb(f, w):
    f = f.replace(' ', '_'); h = hashlib.md5(f.encode()).hexdigest(); q = urllib.parse.quote(f); ext = f.rsplit('.', 1)[-1].lower()
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}' + ('.jpg' if ext in ('tif', 'tiff') else '')
if WEB and canon_dir.exists():
    for fp in sorted(canon_dir.glob('*.json')):
        if fp.name == 'report.json': continue
        mvs = json.loads(fp.read_text())
        for m in mvs:
            for a in m['artists']:
                for w in a['works']:
                    w['t'] = _thumb(w['f'], 500); w['b'] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(w['f'].replace(' ', '_')) + '?width=2000'
                    w.pop('sl', None)
        CIDX[fp.stem] = [[m['id'], m['n'], m['abbr'], m['line'], m['intro'], len(m['artists']), sum(len(a['works']) for a in m['artists'])] for m in mvs]
        for sub in (['', 'preview'] if True else ['']):
            d = here.parent / 'docs' / sub / 'art'; d.mkdir(parents=True, exist_ok=True)
            (d / fp.name).write_text(json.dumps(mvs, ensure_ascii=False, separators=(',', ':')))
js += 'window.CANON_INDEX=' + json.dumps(CIDX, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += 'window.LIVE_MET=' + ('true' if WEB else 'false') + ';\n'
js += 'window.DIR_PREVIEW=' + ('true' if '--preview' in sys.argv else 'false') + ';\n'
def games_js():   # the games: one file each in device/games, joined in the order ORDER.txt gives (core first, the wheel and menus last)
    order = [l.strip() for l in (here / 'games' / 'ORDER.txt').read_text().splitlines() if l.strip()]
    return ''.join((here / 'games' / f).read_text() for f in order)
def samples_js():   # real instruments: the sampler, with the list of notes that ship in docs/preview/samples/<instrument>/<midi>.mp3
    import json as _j
    d = here.parent / 'docs' / 'preview' / 'samples2'
    man = {p.name: sorted(int(f.stem) for f in p.glob('*.mp3')) for p in sorted(d.iterdir()) if p.is_dir()} if d.exists() else {}
    return (here / 'samples.js').read_text().replace('/*MANIFEST*/{}', _j.dumps(man, separators=(',', ':')))
eng = (here / 'engine.js').read_text()
k = eng.index('\n{\n') + 3   # the engine is one block; the groove library goes inside it so it shares the engine's synth helpers
eng = eng[:k] + (here / 'beats.js').read_text() + '\n' + eng[k:]
if '--preview' in sys.argv:   # DogSpin (preview): its module goes in just before the wheel is built; its skeleton is baked in, its fact sheets ship beside the page
    mark = 'buildWheel(); setScr(S.scr, true);'; j = eng.index(mark)
    eng = eng[:j] + samples_js() + '\n' + (here / 'dogspin.js').read_text() + '\n' + games_js() + '\n' + (here / 'sound2.js').read_text() + '\n' + (here / 'spins.js').read_text() + '\n' + (here / 'buildadog.js').read_text() + '\n' + (here / 'watch.js').read_text() + '\n' + (here / 'stories.js').read_text() + '\n' + (here / 'band.js').read_text() + '\n' + (here / 'kids.js').read_text() + '\n' + (here / 'orchestra.js').read_text() + '\n' + (here / 'library.js').read_text() + '\n' + (here / 'studio.js').read_text() + '\n' + (here / 'spinner.js').read_text() + '\n' + eng[j:]   # and the Play shelf's motion games
    dsk = here.parent / 'dogspin' / 'build'
    js = 'window.DOG_SKEL=' + (dsk / 'skeleton.json').read_text() + ';\n' + js
    (out / 'dogs').mkdir(parents=True, exist_ok=True); (out / 'dogs' / 'breeds.json').write_text((dsk / 'breeds.json').read_text())
    import time; bid = time.strftime('%Y%m%d%H%M%S'); js = 'window.BUILD_ID=' + json.dumps(bid) + ';\n' + js; (out / 'version.txt').write_text(bid)
    (out / 'watch.json').write_text((here / 'watch.json').read_text())
    import shutil; shutil.copytree(here / 'stories', out / 'stories', dirs_exist_ok=True)   # Stories: public-domain book pictures   # Kids Mode's Watch batches: updated here, picked up by every phone without a new build
js += '\n'.join((here / f).read_text() for f in ('content.js', 'portals.js', 'study.js')) + '\n' + eng
html = (here / 'shell.html').read_text().replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js).replace('\\u00b7', '·')
(out / 'index.html').write_text(html)
print('dist/mindspin/index.html', len(html), 'bytes;', len(imgs), 'real images in', len(packs), 'bundles')
