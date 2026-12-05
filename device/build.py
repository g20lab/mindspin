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
js += 'window.LIVE_MET=' + ('true' if WEB else 'false') + ';\n'
js += 'window.DIR_PREVIEW=' + ('true' if '--preview' in sys.argv else 'false') + ';\n'
js += '\n'.join((here / f).read_text() for f in ('content.js', 'portals.js', 'study.js', 'engine.js'))
html = (here / 'shell.html').read_text().replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js).replace('\\u00b7', '·')
(out / 'index.html').write_text(html)
print('dist/mindspin/index.html', len(html), 'bytes;', len(imgs), 'real images in', len(packs), 'bundles')
