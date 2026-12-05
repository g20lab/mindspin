"""Sanity-check the harvested canon: every artist's birth year must fit their movement's period.
A wrong match from the name lookup (a namesake from another century) shows up here and is removed from the data."""
import json, re, sys
from pathlib import Path
D = Path(__file__).resolve().parent.parent / 'canon'
# movement: (earliest plausible birth, latest plausible birth)
R = {'protoren': (1200, 1400), 'lategothic': (1320, 1450), 'earlyren': (1360, 1480), 'highren': (1430, 1520), 'venetian': (1400, 1600), 'mannerism': (1470, 1590),
     'northren': (1350, 1560), 'italianbaroque': (1540, 1700), 'dutch': (1560, 1690), 'flemish': (1540, 1680), 'spanish': (1500, 1690), 'frenchbaroque': (1550, 1690),
     'rococo': (1660, 1790), 'italian18': (1630, 1760), 'portraits18': (1640, 1790), 'neoclassic': (1700, 1800), 'goya': (1690, 1830), 'romanticism': (1730, 1830),
     'barbizon': (1780, 1860), 'realism': (1780, 1870), 'academic': (1780, 1880), 'prerapha': (1790, 1880), 'impressionism': (1800, 1880), 'postimp': (1830, 1880),
     'symbolism': (1800, 1890), 'vienna': (1810, 1895), 'history': (1650, 1830), 'hudson': (1770, 1860), 'gilded': (1800, 1880), 'amrealism': (1780, 1890)}
fix = '--fix' in sys.argv; bad = []; tot_a = tot_w = 0
for fp in sorted(D.glob('*.json')):
    if fp.name == 'report.json': continue
    mvs = json.loads(fp.read_text())
    for m in mvs:
        lo, hi = R.get(m['id'], (-9999, 9999)); keep = []
        for a in m['artists']:
            b = re.match(r'-?\d+', a['life'] or '')
            if b and not (lo <= int(b.group()) <= hi): bad.append((m['id'], a['n'], a['life'])); continue
            keep.append(a)
        if fix: m['artists'] = keep
        tot_a += len(keep); tot_w += sum(len(a['works']) for a in keep)
    if fix: fp.write_text(json.dumps(mvs, ensure_ascii=False, separators=(',', ':')))
for b in bad: print('OUT OF PERIOD', *b)
print(f'{len(bad)} flagged; kept {tot_a} artist entries with {tot_w} works')
