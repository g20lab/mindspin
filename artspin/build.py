#!/usr/bin/env python3
"""Build ArtSpin into dist/artspin/index.html. If images/manifest.json exists (from tools/fetch_met_images.py),
real Met images are referenced as files beside the page (publish them together)."""
import json
from pathlib import Path
here = Path(__file__).parent
out = here.parent / 'dist' / 'artspin'; out.mkdir(parents=True, exist_ok=True)
css = (here / 'style.css').read_text() + '\n' + (here / 'style2.css').read_text()
manifest = here / 'images' / 'manifest.json'
imgs = json.loads(manifest.read_text()) if manifest.exists() else {}
js = 'window.ART_IMAGES=' + json.dumps({k: 'img/' + v['file'] for k, v in imgs.items()}) + ';\n'
js += '\n'.join((here / f).read_text() for f in ('content.js', 'study.js', 'engine.js'))
html = (here / 'shell.html').read_text().replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js).replace('\\u00b7', '·')
(out / 'index.html').write_text(html)
if imgs:
    (out / 'img').mkdir(exist_ok=True)
    for k, v in imgs.items():
        (out / 'img' / v['file']).write_bytes((here / 'images' / v['file']).read_bytes())
print('dist/artspin/index.html', len(html), 'bytes;', len(imgs), 'real images')
