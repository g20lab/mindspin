"""Parse AKC breed pages (akc.org/dog-breeds/<slug>/) into dogspin/raw/akc.json.
Facts only: group, origin, year recognised, size ranges, life expectancy, popularity history, trait scores, colours, health screenings,
national breed club. AKC prose (descriptions, histories) is copyrighted and is NOT stored; contact details of people are never stored."""
import re, html, json, glob, os, ast
yr = open('/tmp/dog/akc_year.html', encoding='utf-8', errors='replace').read(); t = html.unescape(re.sub(r'<[^>]+>', '\n', yr))
rec = {}
for y, n in re.findall(r'^\s*(\d{4})\s*[–-]\s*(.+?)\s*$', t, re.M): rec.setdefault(n.strip(), int(y))
def lit(x):
    try: return ast.literal_eval(x) if isinstance(x, str) and x[:1] in '[{' else x
    except Exception: return None
num = lambda x: float(x) if x not in (None, '', 'None') and re.match(r'^[\d.]+$', str(x)) else None
out = []
for f in sorted(glob.glob('/tmp/dog/akc/*.html')):
    s = open(f, encoding='utf-8', errors='replace').read(); slug = os.path.basename(f)[:-5]; d = None
    for m in re.finditer(r'data-js-props="([^"]+)"', s):
        try: j = json.loads(html.unescape(m.group(1)))
        except Exception: continue
        if 'settings' in j and 'breed_data' in j['settings']: d = j['settings']; break
    if not d: continue
    bd = d['breed_data']; g = lambda k: (bd.get(k) or {}).get(slug) or {}
    B, T, S, H, C = g('basics'), g('traits'), g('standards'), g('health'), g('clubs')
    if not B.get('breed_name'): continue
    tr = lit(T.get('traits')) or {}
    cols = lit(g('colors').get('colors')) or []; marks = lit(g('markings').get('markings')) or []
    out.append({'slug': slug, 'name': html.unescape(B['breed_name']), 'url': f'https://www.akc.org/dog-breeds/{slug}/', 'akcCode': B.get('akc_code'),
        'group': (B.get('breed_group') or '').replace(' Group', '') or None, 'recognised': rec.get(html.unescape(B['breed_name'])) or (int(B['year_recognized']) if str(B.get('year_recognized', '')).isdigit() else None),
        'origin': B.get('origin') or None, 'nicknames': B.get('breed_nicknames') or None, 'life': B.get('life_expectancy') or None,
        'popularity': {y: int(B[f'popularity_{y}']) for y in range(2015, 2026) if str(B.get(f'popularity_{y}', '')).isdigit()},
        'related': [x.strip() for x in (B.get('related_breeds') or '').split(',') if x.strip()], 'temperament': T.get('temperament') or None,
        'traits': {k: v.get('score') for k, v in tr.items() if isinstance(v, dict) and v.get('score') is not None},
        'size': S.get('size') or None, 'height_in': [num(S.get('height_min')), num(S.get('height_max'))], 'weight_lb': [num(S.get('weight_min')), num(S.get('weight_max'))],
        'height_display': S.get('height_display') or None, 'weight_display': S.get('weight_display') or None, 'standardPdf': S.get('breed_standard_PDF') or None,
        'standardSections': [S[f'title_{i}'] for i in range(1, 12) if S.get(f'title_{i}')],
        'colors': sorted({c.get('color_name') or c.get('name') for c in cols if isinstance(c, dict) and (c.get('color_name') or c.get('name'))}),
        'markings': sorted({c.get('marking_name') or c.get('name') for c in marks if isinstance(c, dict) and (c.get('marking_name') or c.get('name'))}),
        'healthTests': [x.strip() for x in (H.get('tests_pipe_delimited_list') or '').split('|') if x.strip()], 'healthStatement': H.get('parent_club_health_statement_link') or None,
        'club': C.get('national_breed_club') or None, 'clubUrl': C.get('national_breed_club_url') or None})
json.dump({'source': 'https://www.akc.org/dog-breeds/', 'recognised_by_year': rec, 'breeds': out}, open('/home/claude/mindspin/dogspin/raw/akc.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
names = {b['name'] for b in out}; missing = [n for n in rec if n not in names]
print(len(rec), 'recognised;', len(out), 'parsed;', Counter(b['group'] for b in out)); print('recognised names not matched by page name:', len(missing), missing[:12])
c = next(b for b in out if b['slug'] == 'pembroke-welsh-corgi'); print({k: c[k] for k in ('group', 'origin', 'traits', 'colors', 'healthTests', 'height_in', 'popularity')})
