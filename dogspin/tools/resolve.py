"""Resolve registry breeds the automatic merge could not match, using Wikidata's own search (any language's label or alias),
restricted to items that are dog breeds. Variety names (coat, size) resolve to their parent breed and keep the variety.
Writes candidates to dogspin/raw/resolve_candidates.json for review; accepted ones go into manual_matches.json."""
import json, re, time, urllib.request, urllib.parse, unicodedata
R = '/home/claude/mindspin/dogspin/raw/'
rep = json.load(open(R + 'merge_report.json')); merged = json.load(open(R + 'merged.json'))
BREEDS = {r['qid'] for r in merged if r['qid']} | {b['b']['value'].rsplit('/', 1)[1] for b in json.load(open('/tmp/dog/wd1.json'))['results']['bindings']}
VARIETY = r'\b(long coat|smooth coat|long haired|smooth haired|wire haired|wirehaired|miniature|toy|standard|int|min|std|mex hairless|imp|black & tan|large|small|de grande taille|de petite taille)\b'
def search(q):
    u = 'https://www.wikidata.org/w/api.php?' + urllib.parse.urlencode({'action': 'wbsearchentities', 'search': q, 'language': 'en', 'uselang': 'en', 'type': 'item', 'limit': 12, 'format': 'json', 'strictlanguage': 0})
    for i in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'MindSpin/0.3 (https://themindspin.com; g20lab)'}), timeout=30))['search']
        except Exception: time.sleep(2 + i * 2)
    return []
def variants(n):
    n0 = re.sub(r'\s*\(([^)]*)\)', lambda m: ' ' + m.group(1), n)
    base = re.sub(r'\s*\([^)]*\)', '', n).strip(); paren = re.findall(r'\(([^)]*)\)', n)
    bare = re.sub(VARIETY, '', n0, flags=re.I); bare = re.sub(r'\s+', ' ', bare).strip(' ,-')
    out = [n, base, bare] + paren + [re.sub(r'^(Hungarian|Japanese|Turkish|Russian|Polish|Chart|Great)\s+', '', base)]
    out += [x for x in re.split(r'\s*[-–,/]\s*', base) if len(x) > 3]
    seen = []; [seen.append(x) for x in out if x and x not in seen]; return seen
cand = {}
todo = [('fci', n) for n in rep.get('fci_unmatched', [])] + [('akc', n) for n in rep.get('akc_unmatched', [])] + [('kc', n) for n in rep.get('kc_unmatched', [])] + \
       [('ukc', n) for n in rep.get('ukc_unmatched', [])] + [(k.split('_')[0], a) for k in ('akc_collision', 'kc_collision', 'ukc_collision') for a, _ in rep.get(k, [])]
for reg, n in todo:
    hits = []
    for q in variants(n):
        for h in search(q):
            if h['id'] in BREEDS and h['id'] not in [x[0] for x in hits]: hits.append((h['id'], h.get('label'), (h.get('match') or {}).get('text'), q))
        if hits: break
        time.sleep(.2)
    cand[f'{reg}:{n}'] = hits[:3]
json.dump(cand, open(R + 'resolve_candidates.json', 'w'), ensure_ascii=False, indent=1)
for k, h in cand.items(): print(k, '->', h[:2])
