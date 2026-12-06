"""Verify every realm item: Wikipedia titles must be real English Wikipedia articles (checked through Wikidata sitelinks, so
redirects and typos fail), and breed: items must name a breed in merged.json. Writes raw/realms_resolved.json with QIDs."""
import json, sys, urllib.request, urllib.parse
sys.path.insert(0, '/home/claude/mindspin/dogspin'); from realms import REALMS
merged = json.load(open('/home/claude/mindspin/dogspin/raw/merged.json'))
names = {n.lower(): r['id'] for r in merged for n in [r['name']] + r['names'] + ([r['wd']['label']] if r.get('wd') and r['wd'].get('label') else [])}
titles = sorted({i for _, _, _, _, secs in REALMS for _, items in secs for i in items if not i.startswith('breed:')})
found = {}
for k in range(0, len(titles), 80):
    vals = ' '.join('<https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'), safe="()_,:-") + '>' for t in titles[k:k + 80])
    q = f'SELECT ?a ?item WHERE {{ VALUES ?a {{ {vals} }} ?a schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> }}'
    u = 'https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': q})
    d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'Accept': 'application/sparql-results+json', 'User-Agent': 'MindSpin/0.3 (https://themindspin.com; g20lab)'}), timeout=120))
    for r in d['results']['bindings']: found[urllib.parse.unquote(r['a']['value'].rsplit('/wiki/', 1)[1]).replace('_', ' ')] = r['item']['value'].rsplit('/', 1)[1]
bad = [t for t in titles if t not in found]; badb = sorted({i for _, _, _, _, secs in REALMS for _, items in secs for i in items if i.startswith('breed:') and i[6:].lower() not in names})
print(len(titles), 'articles,', len(found), 'verified; missing:', bad); print('breed refs not found:', badb)
json.dump({'articles': found, 'breeds': {i: names[i[6:].lower()] for _, _, _, _, secs in REALMS for _, items in secs for i in items if i.startswith('breed:') and i[6:].lower() in names}},
          open('/home/claude/mindspin/dogspin/raw/realms_resolved.json', 'w'), ensure_ascii=False, indent=1)
