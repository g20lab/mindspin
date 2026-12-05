"""Builds SpinDeck into one self-contained page: docs/deck/index.html (served at themindspin.com/deck/)."""
from pathlib import Path
here = Path(__file__).parent
html = (here / 'deck.html').read_text()
css = (here / 'deck.css').read_text()
js = (here / 'audio.js').read_text() + '\n' + (here / 'deck.js').read_text()
out = html.replace('/*CSS*/', css).replace('/*JS*/', js)
dst = here.parent / 'docs' / 'deck' / 'index.html'
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(out)
print(dst, len(out), 'bytes')
