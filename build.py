#!/usr/bin/env python3
"""Concatenate src/ into one self-contained dist/index.html (no external assets except Google Fonts)."""
from pathlib import Path
root = Path(__file__).parent
src = root / 'src'
css = (src / 'style.css').read_text() + '\n' + (src / 'style2.css').read_text()
js = '\n'.join((src / f).read_text() for f in ('content.js', 'art.js', 'engine.js'))
html = (src / 'shell.html').read_text().replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'index.html').write_text(html)
print('dist/index.html', len(html), 'bytes')
