"""Harvest the ArtSpin canon (artspin/canon.py) into per-era data files.
For every artist name: resolve it on English Wikipedia -> Wikidata item; keep it only if Wikidata says it is a human.
Then: life dates, nationality, birthplace (Wikidata), a 3-sentence biography (Wikipedia lead, CC BY-SA), and up to
MAXW of their works that have an image on Wikimedia Commons, ranked by how many Wikipedia languages cover the work.
Output: artspin/canon/<era>.json and artspin/canon/report.json. Cached in /tmp/canon_cache so reruns are cheap."""
import json, sys, time, hashlib, re, urllib.parse, urllib.request, concurrent.futures as cf
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE)); from canon import M
UA = 'MindSpinBuilder/0.4 (https://themindspin.com; github.com/g20lab/mindspin)'
CACHE = Path('/tmp/canon_cache'); CACHE.mkdir(exist_ok=True)
OUT = HERE / 'canon'; OUT.mkdir(exist_ok=True)
MAXW = 24

def get(url, accept='application/json'):
    f = CACHE / hashlib.md5(url.encode()).hexdigest()
    if f.exists(): return json.loads(f.read_text())
    for i in range(5):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': accept}), timeout=90)
            d = json.load(r); f.write_text(json.dumps(d)); return d
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504): time.sleep(3 + i * 3); continue
            raise
        except Exception:
            time.sleep(3 + i * 2)
    raise RuntimeError('gave up ' + url[:120])
WP = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&'
def sparql(q): return get('https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': q, 'format': 'json'}), 'application/sparql-results+json')['results']['bindings']

def commons(fname, width):
    fname = fname.replace(' ', '_'); h = hashlib.md5(fname.encode()).hexdigest(); ext = fname.rsplit('.', 1)[-1].lower()
    if ext in ('svg', 'pdf', 'djvu', 'webm', 'ogv', 'gif'): return None
    q = urllib.parse.quote(fname)
    return f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{width}px-{q}' + ('.jpg' if ext in ('tif', 'tiff') else '')

# 1) resolve names -> Wikipedia title + Wikidata QID
names = sorted({a for m in M for a in m[6]})
res = {}
for i in range(0, len(names), 50):
    b = names[i:i + 50]
    d = get(WP + 'action=query&redirects=1&prop=pageprops&ppprop=wikibase_item|disambiguation&titles=' + urllib.parse.quote('|'.join(b)))['query']
    back = {}
    for x in d.get('normalized', []) + d.get('redirects', []): back[x['to']] = back.get(x['from'], x['from'])
    for pg in d.get('pages', []):
        src = back.get(pg['title'], pg['title']); src = back.get(src, src)
        pp = pg.get('pageprops', {})
        if not pg.get('missing') and 'disambiguation' not in pp and pp.get('wikibase_item'): res[src] = (pg['title'], pp['wikibase_item'])
miss = [n for n in names if n not in res]
for n in miss:   # fall back to search: the painter/sculptor of that name
    s = get(WP + 'action=query&list=search&srlimit=1&srsearch=' + urllib.parse.quote(n + ' artist'))['query']['search']
    if s:
        t = s[0]['title']; pp = get(WP + 'action=query&prop=pageprops&ppprop=wikibase_item&titles=' + urllib.parse.quote(t))['query']['pages'][0].get('pageprops', {})
        if pp.get('wikibase_item'): res[n] = (t, pp['wikibase_item'])
print('resolved', len(res), 'of', len(names), flush=True)

# 2) facts about each person (must be human) - via the Wikidata API (the query service is rate-limited during its outage)
WD = 'https://www.wikidata.org/w/api.php?format=json&'
def entities(ids, props='claims|labels|sitelinks'):
    out = {}
    def one(chunk):
        try: out.update(get(WD + 'action=wbgetentities&languages=en&props=' + props + '&ids=' + '|'.join(chunk)).get('entities', {}))
        except Exception:
            if len(chunk) > 1:
                for k2 in range(0, len(chunk), max(1, len(chunk) // 5)): one(chunk[k2:k2 + max(1, len(chunk) // 5)])
    for k in range(0, len(ids), 50): one(ids[k:k + 50])
    return out
def cl(e, p):   # claim values of property p
    vs = []
    for c in e.get('claims', {}).get(p, []):
        v = c.get('mainsnak', {}).get('datavalue', {}).get('value')
        if v is not None: vs.append(v)
    return vs
def year(v): t = v.get('time', '') if isinstance(v, dict) else ''; m = re.match(r'([+-])0*(\d{1,4})-', t); return (('-' if m.group(1) == '-' else '') + m.group(2)) if m else None
def dtext(v):   # a date as precise as Wikidata knows it: 1425, 1420s, 15th century
    y = year(v); p = v.get('precision', 9) if isinstance(v, dict) else 9
    if not y: return ''
    y = int(y); bc = ' BCE' if y < 0 else ''; y = abs(y)
    if p >= 9: return f'{y}{bc}'
    if p == 8: return f'{y // 10 * 10}s{bc}'
    if p == 7: c = (y - 1) // 100 + 1 if y % 100 else y // 100; return f"{c}{'th' if 10 < c % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(c % 10, 'th')} century{bc}"
    return f'c. {y}{bc}'
LBL = {}
def labels(ids):
    need = sorted({i for i in ids if i and i not in LBL})
    for q, e in entities(need, 'labels').items(): LBL[q] = e.get('labels', {}).get('en', {}).get('value', '')
qids = sorted({q for t, q in res.values()}); info = {}
E = entities(qids, 'claims')
for q, e in E.items():
    if not any(v.get('id') == 'Q5' for v in cl(e, 'P31')): continue
    b = cl(e, 'P569'); d = cl(e, 'P570'); nat = cl(e, 'P27'); bp = cl(e, 'P19')
    info[q] = {'b': year(b[0]) if b else None, 'd': year(d[0]) if d else None, 'natq': nat[0]['id'] if nat else None, 'bpq': bp[0]['id'] if bp else None}
labels([x['natq'] for x in info.values()] + [x['bpq'] for x in info.values()])
for x in info.values(): x['nat'] = LBL.get(x['natq'], ''); x['bp'] = LBL.get(x['bpq'], '')
print('humans', len(info), flush=True)

# 3) Wikipedia lead, 3 sentences
titles = sorted({t for t, q in res.values() if q in info}); bio = {}
for i in range(0, len(titles), 20):
    b = titles[i:i + 20]
    d = get(WP + 'action=query&redirects=1&prop=extracts&exintro=1&explaintext=1&exsentences=3&exlimit=20&titles=' + urllib.parse.quote('|'.join(b)))['query']
    back = {x['to']: x['from'] for x in d.get('redirects', []) + d.get('normalized', [])}
    for pg in d.get('pages', []):
        t = back.get(pg['title'], pg['title']); bio[t] = re.sub(r'\s*\([^()]*\)', '', pg.get('extract', '')).replace('  ', ' ').strip()

# 4) works with Commons images, best documented first (search: created by the artist AND has an image)
def works(q):
    hits = []
    for off in (0, 500):
        d = get(WD + 'action=query&list=search&srnamespace=0&srlimit=500&sroffset=%d&srsearch=' % off + urllib.parse.quote(f'haswbstatement:P170={q} haswbstatement:P18'))
        hits += [h['title'] for h in d.get('query', {}).get('search', [])]
        if len(d.get('query', {}).get('search', [])) < 500: break
    if not hits: return []
    ents = entities(hits, 'claims|labels|sitelinks'); rows = []
    for wid, e in ents.items():
        name = e.get('labels', {}).get('en', {}).get('value', '')
        img = cl(e, 'P18')
        if not name or not img: continue
        if not any(v.get('id') == q for v in cl(e, 'P170')): continue
        dt = cl(e, 'P571'); col = cl(e, 'P195'); typ = cl(e, 'P31')
        rows.append({'id': 'wd' + wid, 'n': name, 'y': (lambda y: int(y) if y else None)(year(dt[0]) if dt else None), 'dt': dtext(dt[0]) if dt else '', 'mq': typ[0]['id'] if typ else None,
                     'cq': col[0]['id'] if col else None, 'f': img[0], 'sl': len(e.get('sitelinks', {}))})
    rows.sort(key=lambda r: (-r['sl'], r['y'] or 9999))
    out, seen = [], set()
    for r in rows:
        if not commons(r['f'], 500): continue
        key = re.sub(r'\W+', '', r['n'].lower())
        if key in seen and len(out) > 6: continue
        seen.add(key); out.append(r)
        if len(out) >= MAXW: break
    return out
todo = sorted({q for q in info})
W = {}
def safe(q):
    try: return works(q)
    except Exception as e: print('skip', q, str(e)[:80], flush=True); return []
with cf.ThreadPoolExecutor(8) as ex:
    for q, ws in zip(todo, ex.map(safe, todo)): W[q] = ws
labels([w['mq'] for ws in W.values() for w in ws] + [w['cq'] for ws in W.values() for w in ws])
for ws in W.values():
    for w in ws: w['m'] = LBL.get(w.pop('mq'), ''); w['col'] = LBL.get(w.pop('cq'), '')
print('works fetched for', len(W), flush=True)

# 5) write per-era files
report, eras = {}, {}
for era, mid, n, abbr, line, intro, artists in M:
    mv = {'id': mid, 'n': n, 'abbr': abbr, 'line': line, 'intro': intro, 'artists': []}; seen = set()
    for a in artists:
        if a not in res: report.setdefault(mid, {}).setdefault('unresolved', []).append(a); continue
        t, q = res[a]
        if q not in info: report.setdefault(mid, {}).setdefault('not_a_person', []).append(a); continue
        if q in seen: continue
        seen.add(q); x = info[q]; ws = W.get(q, [])
        if not ws: report.setdefault(mid, {}).setdefault('no_images', []).append(t); continue
        life = (x['b'] or '?') + '–' + (x['d'] or '')
        mv['artists'].append({'q': q, 'n': re.sub(r'\s*\(.*\)$', '', t), 'wp': t, 'life': life, 'nat': x.get('nat') or '', 'pl': x.get('bp') or '', 'bio': bio.get(t, ''), 'works': ws})
    report.setdefault(mid, {})['artists'] = len(mv['artists']); report[mid]['works'] = sum(len(a['works']) for a in mv['artists'])
    eras.setdefault(era, []).append(mv)
for era, mvs in eras.items(): (OUT / f'{era}.json').write_text(json.dumps(mvs, ensure_ascii=False, separators=(',', ':')))
(OUT / 'report.json').write_text(json.dumps(report, indent=1, ensure_ascii=False))
for mid, r in report.items(): print(f"{mid:16} artists {r['artists']:3}  works {r['works']:5}  " + ' '.join(f"{k}:{len(v)}" for k, v in r.items() if isinstance(v, list)))
