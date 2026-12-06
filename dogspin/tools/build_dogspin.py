"""Build DogSpin for the app: the wheel skeleton (realms > sections > items) baked into the page, and the breed fact sheets
(layers 1, 2, 5 and 7: card, fact sheet, gallery, sources) as one file the app fetches when DogSpin opens.
In:  dogspin/raw/merged.json, photos.json, realms_resolved.json, /tmp/dog/wd_enrich.json, dogspin/realms.py
Out: dogspin/build/skeleton.json, dogspin/build/breeds.json  (build.py copies them into the site)"""
import json, re, sys, os, unicodedata
D = '/home/claude/mindspin/dogspin/'; sys.path.insert(0, D); from realms import REALMS
merged = json.load(open(D + 'raw/merged.json')); photos = json.load(open(D + 'raw/photos.json')) if os.path.exists(D + 'raw/photos.json') else {}
res = json.load(open(D + 'raw/realms_resolved.json'))
wd = {b['b']['value'].rsplit('/', 1)[1]: {k: v['value'] for k, v in b.items()} for b in json.load(open('/tmp/dog/wd_enrich.json'))['results']['bindings']}
os.makedirs(D + 'build', exist_ok=True)
def slug(s): s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower(); return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
FCIG = {1: 'Sheepdogs and cattle dogs', 2: 'Pinschers, schnauzers, molossers and mountain dogs', 3: 'Terriers', 4: 'Dachshunds', 5: 'Spitz and primitive types',
        6: 'Scent hounds', 7: 'Pointing dogs', 8: 'Retrievers, flushing dogs and water dogs', 9: 'Companion and toy dogs', 10: 'Sighthounds'}
def rng(a, b, f=1, nd=0):
    xs = [x for x in (a, b) if x]
    if not xs: return None
    lo, hi = min(xs) * f, max(xs) * f; r = lambda v: round(v, nd) if nd else int(round(v))
    return [r(lo), r(hi)]
def life(s):
    m = re.findall(r'\d+(?:\.\d+)?', s or ''); return [int(float(m[0])), int(float(m[-1]))] if m else None
def metric(disp):   # the AKC's own wording, converted: "up to 30 pounds (male)" -> "up to 14 kg (male)"; "10-12 inches" -> "25–30 cm"
    if not disp: return None
    disp = re.sub(r'(\d+)\s+(\d)/(\d)', lambda m: str(int(m.group(1)) + int(m.group(2)) / int(m.group(3))), disp)   # 20 1/2 -> 20.5
    def conv(m):
        a, b, u = float(m.group(1)), float(m.group(2)) if m.group(2) else None, m.group(3).lower()
        f, uu, nd = (2.54, 'cm', 0) if u.startswith('inch') else (.4536, 'kg', 0 if (b or a) * .4536 >= 10 else 1)
        r = lambda v: (str(int(round(v))) if nd == 0 else str(round(v, 1)))
        return (r(a * f) + '–' + r(b * f) if b else r(a * f)) + ' ' + uu
    out = re.sub(r'(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)?\s*(inches|inch|pounds|pound|lbs?)', lambda m: conv(m), disp)
    out = re.sub(r'(\d+(?:\.\d+)?)()\s*(inches|inch|pounds|pound|lbs?)', lambda m: conv(m), out)
    return out if out != disp else None
def tc(s): return re.sub(r"[A-Za-zÀ-ÿ']+", lambda m: m.group(0).capitalize() if m.group(0).isupper() or m.group(0).islower() else m.group(0), re.sub(r'\s+', ' ', s or '').strip())
B = {}; used = set(); idof = {}
for r in merged:
    base = slug(r['name']) or slug(r['id']); sid = base; k = 2
    while sid in used: sid = f'{base}-{k}'; k += 1
    used.add(sid); idof[r['id']] = 'dg-' + sid
    f, a, kc, u = r.get('fci'), r.get('akc'), r.get('kc'), r.get('ukc'); w = wd.get(r['qid'] or '', {})
    origin = []   # historical origin: the AKC's wording first (often a region), then the FCI's country, then Wikidata; same country once
    NORM = {'Russian Federation': 'Russia', "People's Republic of China": 'China', 'United States of America': 'United States', 'Usa': 'United States', 'German Empire': 'Germany', 'Soviet Union': 'Russia'}
    for c in ([a['origin']] if a and a.get('origin') else []) + ([f['country']] if f and f.get('country') else []) + (w.get('ctys', '').split('|') if w.get('ctys') else []):
        c = NORM.get(c.strip(), c.strip())
        if c in ('Great Britain', 'United Kingdom') and any(x in ' '.join(origin) for x in ('England', 'Scotland', 'Wales', 'Ireland')): continue
        if any(c.lower() in o.lower() or o.lower() in c.lower() for o in origin): continue
        c = c.strip(); c = {'Great Britain': 'Great Britain', 'Usa': 'United States', 'United States Of America': 'United States'}.get(c, c)
        if c: origin.append(c)
    if any(o in ('England', 'Scotland', 'Wales', 'Northern Ireland') for o in origin): origin = [o for o in origin if o not in ('Great Britain', 'United Kingdom')]   # keep the most specific
    num = lambda t: [float(x) for x in re.findall(r'\d+(?:\.\d+)?', t or '')]
    hm, wm = (metric(a.get('height_display')), metric(a.get('weight_display'))) if a else (None, None)
    hcm = rng(min(num(hm)), max(num(hm))) if hm and num(hm) else None          # sizes come from the AKC's own wording; its numeric fields are sometimes mangled
    wkg = rng(min(num(wm)), max(num(wm)), nd=1) if wm and num(wm) else None
    if not hcm and w.get('height'):
        v = float(w['height']); u_ = w.get('hunit', ''); v = v * 100 if u_.endswith('Q11573') else v * 2.54 if u_.endswith('Q218593') else v
        if 10 < v < 120: hcm = [int(round(v))] * 2
    if not wkg and w.get('mass'):
        v = float(w['mass']); u_ = w.get('munit', ''); v = v * .4536 if u_.endswith('Q100995') else v / 1000 if u_.endswith('Q41803') else v
        if .5 < v < 120: wkg = [round(v, 1)] * 2
    lf = life(a.get('life')) if a else None
    if not lf and w.get('life'): lf = [int(float(w['life']))] * 2
    ph = [{'t': p['thumb'], 'f': p['file'], 'a': p.get('artist'), 'l': p['license'], 'lu': p.get('licenseUrl'), 'p': p['page']} for p in (photos.get(r['id'], {}).get('photos') or [])][:12]
    B['dg-' + sid] = {k_: v for k_, v in {
        'n': r['name'], 'aka': [n for n in sorted({tc(x) for x in r['names']}) if n.lower() != r['name'].lower()][:8], 'q': r['qid'],
        'wp': w.get('wp', '').rsplit('/wiki/', 1)[-1].replace('_', ' ') or None, 'desc': w.get('desc'), 'origin': origin,
        'fci': {'c': NORM.get(f.get('country') or '', f.get('country')), 'n': f['fci'], 'g': f['group'], 'gn': FCIG[f['group']], 's': f.get('section'), 'sn': f.get('sectionName'), 'st': f['status'], 'u': f['url'], 'std': f.get('standard'), 'name': tc(f['en'])} if f else None,
        'akc': {'g': a['group'], 'y': a.get('recognised'), 'pop': a['popularity'].get('2025') or a['popularity'].get(2025), 'popH': a['popularity'], 'u': a['url'], 'std': a.get('standardPdf'),
                'club': a.get('club'), 'clubU': a.get('clubUrl'), 'tests': a.get('healthTests'), 'temp': a.get('temperament'), 'traits': {t: v for t, v in (a.get('traits') or {}).items() if v}, 'size': a.get('size'),
                'hd': a.get('height_display'), 'wd': a.get('weight_display'), 'nick': a.get('nicknames'), 'related': a.get('related')} if a else None,
        'kc': {'g': kc['group'], 'u': kc['url'], 'imp': kc.get('imported')} if kc else None, 'ukc': {'g': u['group'], 'u': u['url']} if u else None,
        'hcm': hcm, 'wkg': wkg, 'hm': hm, 'wm': wm, 'life': lf, 'ph': ph, 'var': sorted({re.sub(r'\s*\((Imp)\)$', '', v_['name']) for v_ in r.get('varieties', [])} | ({r['akc']['name']} if r.get('varieties') and r.get('akc') else set())), 'rec': r['recognisedBy']}.items() if v not in (None, [], {})}
# related breeds (AKC lists them by name) -> ids
byname = {}
for r in merged:
    for n in [r['name']] + r['names']: byname.setdefault(n.lower(), idof[r['id']])
for k, b in B.items():
    rel = [byname.get(x.lower()) for x in ((b.get('akc') or {}).get('related') or [])]
    if rel: b['rel'] = [x for x in rel if x and x != k][:8]
    if b.get('akc'): b['akc'].pop('related', None)
# DogSpin's own writing (Phase 2): content/<id>.json, already claim-checked by tools/check_content.py.
# Citations become numbers in order of first use; each paragraph carries the numbers of the sources it rests on.
import glob
for f in sorted(glob.glob(D + 'content/*.json')):
    c = json.load(open(f)); k = c['id']
    if k not in B: print('content for unknown breed', k); continue
    order = []
    def nums(cites):
        out = []
        for ci in cites:
            if ci['s'] not in order: order.append(ci['s'])
            n = order.index(ci['s']) + 1
            if n not in out: out.append(n)
        return out
    story = [{'p': x['p'], 'c': nums(x['cite'])} for x in c['story']]
    chs = [{'t': ch['t'], 'ps': [{'p': x['p'], 'c': nums(x['cite'])} for x in ch['ps']]} for ch in c['chapters']]
    B[k]['doc'] = {'hook': c['hook'], 'story': story, 'ch': chs, 'src': [{'t': c['sources'][s_]['title'], 'by': c['sources'][s_]['by'], 'u': c['sources'][s_]['url']} for s_ in order],
                   'words': sum(len(x['p'].split()) for x in story) + sum(len(x['p'].split()) for ch in chs for x in ch['ps'])}
# the Breeds realm
secs = []
for g in range(1, 11):
    ids = sorted([k for k, b in B.items() if b.get('fci') and b['fci']['g'] == g], key=lambda k: B[k]['n'].lower())
    secs.append({'n': f'{g} · {FCIG[g]}', 'line': f'FCI group {g}: ' + FCIG[g] + '.', 'items': ids})
out_ = sorted([k for k, b in B.items() if not b.get('fci') and b.get('rec')], key=lambda k: B[k]['n'].lower())
secs.append({'n': 'Recognised outside the FCI', 'line': 'Breeds recognised by the AKC, the Kennel Club or the UKC but not (yet) by the FCI.', 'items': out_})
way = sorted([k for k, b in B.items() if not b.get('rec') and not b.get('fci')], key=lambda k: B[k]['n'].lower())
secs.append({'n': 'On the way', 'line': 'Breeds working toward recognition, such as the AKC Foundation Stock Service and Miscellaneous Class.', 'items': way})
realms = [{'id': 'breeds', 'n': 'Breeds', 'ic': 'paw', 'line': f'All {len(B)} breeds from the FCI, AKC, Kennel Club and UKC, grouped by original work.', 'secs': secs}]
breedref = {k: idof.get(v, v) for k, v in res['breeds'].items()}
for rid, rn, ic, line, ss in REALMS:
    realms.append({'id': rid, 'n': rn, 'ic': ic, 'line': line, 'secs': [{'n': sn, 'items': [breedref[i] if i.startswith('breed:') else {'t': i, 'q': res['articles'].get(i)} for i in items]} for sn, items in ss]})
# where each breed appears outside the Breeds realm (a synapse back)
for rl in realms[1:]:
    for s in rl['secs']:
        for i in s['items']:
            if isinstance(i, str) and i in B: B[i].setdefault('in', []).append([rl['id'], s['n']])
json.dump({'realms': realms, 'names': {k: [b['n'], (b.get('fci') or {}).get('g'), (b['ph'][0]['t'] if b.get('ph') else None)] for k, b in B.items()}}, open(D + 'build/skeleton.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(B, open(D + 'build/breeds.json', 'w'), ensure_ascii=False, separators=(',', ':'))
nb = sum(len(s['items']) for s in secs); na = sum(len(s['items']) for r in realms[1:] for s in r['secs'])
print(len(B), 'breeds;', nb, 'in the Breeds realm;', len(realms), 'realms,', sum(len(r['secs']) for r in realms), 'sections,', na, 'items outside Breeds')
print('photos: 3+', sum(1 for b in B.values() if len(b.get('ph', [])) >= 3), '/ 1-2', sum(1 for b in B.values() if 0 < len(b.get('ph', [])) < 3), '/ none', sum(1 for b in B.values() if not b.get('ph')))
print('sizes', sum(1 for b in B.values() if b.get('hcm')), 'life', sum(1 for b in B.values() if b.get('life')), 'origin', sum(1 for b in B.values() if b.get('origin')))
print({k: os.path.getsize(D + 'build/' + k) // 1024 for k in ('skeleton.json', 'breeds.json')}, 'KB')
