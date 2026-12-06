"""Licensed breed photos from Wikimedia Commons: each breed's Wikidata image plus files from its Commons category.
Keeps only freely licensed files (public domain, CC0, CC BY, CC BY-SA) and records the credit line each licence requires.
The Commons API rate-limits shared cloud IPs, so this is patient: one request at a time, exponential backoff, and a cache,
so a run that is cut off resumes where it stopped.  Output: dogspin/raw/photos.json"""
import json, os, re, time, hashlib, urllib.request, urllib.parse, html, sys
R = '/home/claude/mindspin/dogspin/raw/'; C = '/tmp/dog/commons'; os.makedirs(C, exist_ok=True)
API = 'https://commons.wikimedia.org/w/api.php?'
UA = {'User-Agent': 'MindSpin/0.3 (https://themindspin.com; g20lab) photo harvest, one request at a time'}
OK = re.compile(r'^(public domain|pd|cc0|cc[- ]by(-sa)?[- ]?[\d.]*( [a-z]+)?|cc[- ]by(-sa)? \d)', re.I)
def get(params):
    u = API + urllib.parse.urlencode({**params, 'format': 'json', 'maxlag': 5}); f = os.path.join(C, hashlib.md5(u.encode()).hexdigest())
    if os.path.exists(f): return json.load(open(f))
    for i in range(14):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40))
            json.dump(d, open(f, 'w')); time.sleep(1.2); return d
        except Exception as e:
            time.sleep(min(90, 3 * 1.6 ** i))
    return None
def clean(s): return html.unescape(re.sub(r'<[^>]+>', '', s or '')).strip()
def info(pages):
    out = []
    for p in (pages or {}).values():
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata') or {}
        lic = clean((md.get('LicenseShortName') or {}).get('value'))
        if not ii.get('thumburl') or not OK.match(lic or '') or ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'): continue
        if (ii.get('width') or 0) < 500: continue
        out.append({'file': p['title'][5:], 'thumb': ii['thumburl'], 'w': ii.get('width'), 'h': ii.get('height'), 'license': lic,
                    'licenseUrl': clean((md.get('LicenseUrl') or {}).get('value')) or None, 'artist': clean((md.get('Artist') or {}).get('value'))[:120] or None,
                    'desc': clean((md.get('ImageDescription') or {}).get('value'))[:300] or None, 'page': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(p['title'].replace(' ', '_'))})
    return out
IP = {'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size|mime', 'iiurlwidth': 900, 'iiextmetadatafilter': 'LicenseShortName|Artist|LicenseUrl|ImageDescription'}
merged = json.load(open(R + 'merged.json')); wd = {b['b']['value'].rsplit('/', 1)[1]: b for b in json.load(open('/tmp/dog/wd_enrich.json'))['results']['bindings']}
res = json.load(open(R + 'photos.json')) if os.path.exists(R + 'photos.json') else {}
# 1) every breed's own Wikidata image, 50 files per request
lead = {}
for r in merged:
    w = wd.get(r['qid'] or '')
    if w and 'imgs' in w and w['imgs']['value']: lead[r['id']] = [urllib.parse.unquote(x.rsplit('/', 1)[1]).replace('_', ' ') for x in w['imgs']['value'].split('|')]
files = sorted({f for v in lead.values() for f in v}); meta = {}
for i in range(0, len(files), 50):
    d = get({'action': 'query', 'titles': '|'.join('File:' + f for f in files[i:i + 50]), **IP})
    for x in info((d or {}).get('query', {}).get('pages')): meta[x['file']] = x
print('lead images ok:', len(meta), 'of', len(files), flush=True)
# 2) up to 30 files from each breed's Commons category
for n, r in enumerate(merged):
    if r['id'] in res and res[r['id']].get('done'): continue
    w = wd.get(r['qid'] or ''); cat = w['cat']['value'] if w and 'cat' in w else None
    got = [meta[f] for f in lead.get(r['id'], []) if f in meta]
    if cat:
        d = get({'action': 'query', 'generator': 'categorymembers', 'gcmtitle': 'Category:' + cat, 'gcmtype': 'file', 'gcmlimit': 30, **IP})
        if d is None: print('gave up on', cat, flush=True); continue
        got += [x for x in info((d.get('query') or {}).get('pages')) if x['file'] not in {g['file'] for g in got}]
    res[r['id']] = {'name': r['name'], 'category': cat, 'photos': got[:30], 'done': True}
    if n % 20 == 0: json.dump(res, open(R + 'photos.json', 'w'), ensure_ascii=False); print(n, r['name'], len(got), flush=True)
json.dump(res, open(R + 'photos.json', 'w'), ensure_ascii=False)
from collections import Counter
print('breeds with 3+ photos:', sum(1 for v in res.values() if len(v['photos']) >= 3), 'with 1-2:', sum(1 for v in res.values() if 0 < len(v['photos']) < 3), 'with none:', sum(1 for v in res.values() if not v['photos']))
