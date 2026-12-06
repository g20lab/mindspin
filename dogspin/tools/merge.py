"""Merge the four registries (FCI, AKC, Royal Kennel Club, UKC) and Wikidata into one breed list: dogspin/raw/merged.json.
Joins: FCI number and AKC slug are exact (Wikidata stores both); everything else by normalised name/alias, then a manual table.
Every unmatched registry breed is kept as its own record and listed in the report, so nothing is dropped silently."""
import json, re, unicodedata
from collections import defaultdict
R = '/home/claude/mindspin/dogspin/raw/'
def bind(f): return json.load(open('/tmp/dog/' + f))['results']['bindings']
v = lambda r, k: r[k]['value'] if k in r else None
STOP = {'dog', 'dogs', 'the', 'de', 'du', 'des', 'la', 'le', 'of', 'and', 'imp', 'variety', 'type', 'breed'}
def toks(n):
    n = unicodedata.normalize('NFKD', n or '').encode('ascii', 'ignore').decode().lower()
    n = re.sub(r"[’'`]", '', n); n = re.sub(r'[^a-z0-9]+', ' ', n)
    return frozenset(t for t in n.split() if t not in STOP)
# ---- Wikidata hub
WD = {}
for r in bind('wd1.json'):
    q = v(r, 'b').rsplit('/', 1)[1]; w = WD.setdefault(q, {'qid': q, 'label': v(r, 'bl'), 'links': int(v(r, 'links') or 0), 'enwiki': None, 'fci': set(), 'akc': set(), 'aliases': [], 'image': None, 'countries': []})
    if v(r, 'wp'): w['enwiki'] = v(r, 'wp').rsplit('/wiki/', 1)[1]
    if v(r, 'fci') and v(r, 'fci').strip().isdigit(): w['fci'].add(int(v(r, 'fci')))
    if v(r, 'akc'): w['akc'].add(v(r, 'akc'))
for r in bind('wd2.json'):
    q = v(r, 'b').rsplit('/', 1)[1]
    if q in WD: WD[q]['aliases'] = [a for a in (v(r, 'als') or '').split('|') if a]
for r in bind('wd3.json'):
    q = v(r, 'b').rsplit('/', 1)[1]
    if q in WD: WD[q]['image'] = v(r, 'im'); WD[q]['countries'] = [c for c in (v(r, 'cty') or '').split('|') if c]
byname = defaultdict(set)
for q, w in WD.items():
    for n in [w['label']] + w['aliases'] + ([w['enwiki'].replace('_', ' ')] if w['enwiki'] else []):
        if n: byname[toks(n)].add(q)
byfci = {c: q for q, w in WD.items() for c in w['fci']}; byakc = {s: q for q, w in WD.items() for s in w['akc']}
MANUAL = json.load(open(R + 'manual_matches.json')) if __import__('os').path.exists(R + 'manual_matches.json') else {}
FCIQ = {}
def find(names, reg, key):
    m = MANUAL.get(f'{reg}:{key}')
    if m and m.startswith('FCI#'): return FCIQ.get(int(m[4:]))
    if m: return m
    for n in names:
        hits = byname.get(toks(n))
        if hits and len(hits) == 1: return next(iter(hits))
        if hits: return max(hits, key=lambda q: WD[q]['links'])
    return None
B = {}   # canonical breeds keyed by QID (or reg:key when Wikidata has no item)
def rec(key): return B.setdefault(key, {'id': key, 'qid': key if key.startswith('Q') else None, 'names': [], 'fci': None, 'akc': None, 'kc': None, 'ukc': None})
report = defaultdict(list)
fci = json.load(open(R + 'fci.json'))
for b in fci:
    alt = [x.strip() for x in re.split(r',', b['en'])]
    q = MANUAL.get(f"fci:{b['fci']}") or byfci.get(b['fci']) or find(alt + [b['native']], 'fci', str(b['fci']))
    if not q: report['fci_unmatched'].append(b['en'])
    r = rec(q or f"fci:{b['fci']}")
    if r['fci']: report['fci_collision'].append((b['en'], r['fci']['en'])); r = rec(f"fci:{b['fci']}")   # two FCI breeds never share a record
    r['fci'] = b; r['names'] += alt; FCIQ[b['fci']] = r['id']
akc = json.load(open(R + 'akc.json'))['breeds']
for b in akc:
    qa = byakc.get(b['slug'])   # Wikidata's AKC IDs are trusted only when the names agree (several are crossed, e.g. Collie on the Shetland Sheepdog)
    if qa and not (toks(b['name']) & set().union(*[toks(x) for x in [WD[qa]['label']] + WD[qa]['aliases'] if x])): report['akc_id_rejected'].append((b['name'], WD[qa]['label'])); qa = None
    q = (MANUAL.get('akc:' + b['slug']) or qa) or find([b['name']] + ([b['nicknames']] if b['nicknames'] else []), 'akc', b['slug'])
    if not q: report['akc_unmatched'].append(b['name'])
    r = rec(q or f"akc:{b['slug']}")
    if r['akc']: r.setdefault('varieties', []).append({'reg': 'akc', 'name': b['name']}); report['akc_variety'].append((b['name'], r['akc']['name'])); continue
    r['akc'] = b; r['names'].append(b['name'])
for reg, f in (('kc', 'kc.json'), ('ukc', 'ukc.json')):
    for b in json.load(open(R + f))['breeds']:
        n = re.sub(r'\s*\((imp|Imp)\)\s*$', '', b['name']).strip()
        q = find([n], reg, b['slug'])
        if not q:   # fall back to a registry record already holding this name
            hit = [k for k, r in B.items() if toks(n) in {toks(x) for x in r['names']}]
            q = hit[0] if len(hit) == 1 else None
        if not q: report[reg + '_unmatched'].append(n)
        r = rec(q or f'{reg}:{b["slug"]}')
        if r[reg]: r.setdefault('varieties', []).append({'reg': reg, 'name': b['name']}); report[reg + '_variety'].append((n, r[reg]['name'])); continue
        r[reg] = b; r['names'].append(n)
for k, r in B.items():
    w = WD.get(r['qid']) or {}
    r['wd'] = {kk: (sorted(vv) if isinstance(vv, set) else vv) for kk, vv in w.items()} if w else None
    base = re.sub(r'\s*\((Miniature|Standard|Toy)\)$', '', (r['akc'] or {}).get('name') or '') if r.get('varieties') else None   # a breed with size varieties is named once
    r['name'] = base or (r['akc'] or {}).get('name') or (w.get('label') if w else None) or (r['kc'] or {}).get('name') or (r['ukc'] or {}).get('name') or (r['fci'] or {}).get('en', '').title()
    r['names'] = sorted(set(r['names']))
    r['recognisedBy'] = [x for x in ('fci', 'akc', 'kc', 'ukc') if r[x] and not (x == 'fci' and r[x]['status'] != 'definitive') and not (x == 'akc' and r[x]['group'] in ('Foundation Stock Service', 'Miscellaneous Class'))]
out = sorted(B.values(), key=lambda r: r['name'].lower())
json.dump(out, open(R + 'merged.json', 'w'), ensure_ascii=False, indent=1)
json.dump(report, open(R + 'merge_report.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'breeds;', {k: len(v) for k, v in report.items()})
print('with FCI', sum(1 for r in out if r['fci']), 'AKC', sum(1 for r in out if r['akc']), 'KC', sum(1 for r in out if r['kc']), 'UKC', sum(1 for r in out if r['ukc']), 'no Wikidata', sum(1 for r in out if not r['qid']))
