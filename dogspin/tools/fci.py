"""Parse the FCI nomenclature (all 10 groups + provisionally accepted breeds) into dogspin/raw/fci.json.
Source pages: https://www.fci.be/en/nomenclature/ (downloaded to /tmp/dog)."""
import re, html, json, sys
D = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dog'
GROUPS = {1: 'Sheepdogs and Cattledogs (except Swiss Cattledogs)', 2: 'Pinscher and Schnauzer, Molossoid and Swiss Mountain and Cattledogs', 3: 'Terriers',
          4: 'Dachshunds', 5: 'Spitz and primitive types', 6: 'Scent hounds and related breeds', 7: 'Pointing Dogs', 8: 'Retrievers, Flushing Dogs, Water Dogs',
          9: 'Companion and Toy Dogs', 10: 'Sighthounds'}
def name(t):
    t = html.unescape(t).strip(); m = re.match(r'(.*?)\s*\((\d+)\)\s*(?:\((.*)\))?\s*$', t)
    return (int(m.group(2)), m.group(1).strip(), (m.group(3) or m.group(1)).strip()) if m else (None, t, t)
out = []
for g in range(1, 11):
    s = open(f'{D}/g_{g}.html', encoding='utf-8', errors='replace').read(); sec = cty = None; cur = None
    for m in re.finditer(r'SectionLabel_\d+"><b>Section (\d+)\s*:\s*</b>([^<]*)<|PaysLabel_\d+">([^<]*)<|class="nom" href="([^"]+)">([^<]*)</a>|Standards/([^"]+\.pdf)|DateLabel_\d+">([^<]*)<', s):
        if m.group(1): sec = (int(m.group(1)), html.unescape(m.group(2)).strip())
        elif m.group(3) is not None: cty = re.sub(r'^\d+\.\s*', '', html.unescape(m.group(3))).strip().title()
        elif m.group(4):
            n, nat, en = name(m.group(5)); cur = {'fci': n, 'native': nat, 'en': en, 'group': g, 'groupName': GROUPS[g], 'section': sec[0] if sec else None,
                'sectionName': sec[1] if sec else None, 'country': cty, 'status': 'definitive', 'url': 'https://www.fci.be' + m.group(4)}; out.append(cur)
        elif m.group(6) and cur and 'standard' not in cur: cur['standard'] = 'https://www.fci.be/Nomenclature/Standards/' + m.group(6)
        elif m.group(7) is not None and cur and 'published' not in cur: cur['published'] = m.group(7)
s = open(f'{D}/fci.html', encoding='utf-8', errors='replace').read()
for m in re.finditer(r'class="nom" name="(\d+)" href="([^"]+)">([^<]*)</a>\s*<div class="standard">\s*<a[^>]*href="\.\./\.\./Nomenclature/Standards/(\d+)g(\d+)-en\.pdf"', s):
    n, nat, en = name(m.group(3)); g = int(m.group(5))
    out.append({'fci': n, 'native': nat, 'en': en, 'group': g, 'groupName': GROUPS[g], 'section': None, 'sectionName': None, 'country': None,
                'status': 'provisional', 'url': 'https://www.fci.be' + m.group(2), 'standard': f'https://www.fci.be/Nomenclature/Standards/{m.group(4)}g{m.group(5)}-en.pdf'})
json.dump(out, open('/home/claude/mindspin/dogspin/raw/fci.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(out), Counter(b['status'] for b in out), len({b['fci'] for b in out}), 'no section:', sum(1 for b in out if b['status'] == 'definitive' and not b['section']))
