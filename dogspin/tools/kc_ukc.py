"""Royal Kennel Club (UK) breeds A to Z and United Kennel Club (US) breed list -> dogspin/raw/kc.json, ukc.json."""
import re, html, json, hashlib
def f(u): return open('/tmp/dog/' + hashlib.md5((u + '\n').encode()).hexdigest()[:8] + '.html', encoding='utf-8', errors='replace').read()
kc = f('https://www.thekennelclub.org.uk/search/breeds-a-to-z/'); out = {}
for m in re.finditer(r'href="(/search/breeds-a-to-z/breeds/([a-z-]+)/([a-z0-9-]+)/)"[^>]*>(.*?)</a>', kc, re.S):
    name = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', m.group(4)))).strip()
    if m.group(1) in out and not name: continue
    rec = out.setdefault(m.group(1), {'slug': m.group(3), 'group': m.group(2).title(), 'url': 'https://www.thekennelclub.org.uk' + m.group(1), 'name': None, 'imported': m.group(3).endswith('-imp')})
    if name and len(name) < 60 and not rec['name']: rec['name'] = name
for r in out.values():
    if r['name']: r['name'] = re.sub(r'^' + re.escape(r['group']) + r'\s+', '', r['name'], flags=re.I).strip()
    if not r['name']: r['name'] = re.sub(r'-imp$', '', r['slug']).replace('-', ' ').title()
kcl = sorted(out.values(), key=lambda r: r['name'])
json.dump({'source': 'https://www.thekennelclub.org.uk/search/breeds-a-to-z/', 'breeds': kcl}, open('/home/claude/mindspin/dogspin/raw/kc.json', 'w'), ensure_ascii=False, indent=1)
u = f('https://www.ukcdogs.com/breed-standards'); ukc = []; grp = None
sel = u[u.find('id="site_search"'):]; sel = sel[:sel.find('</select>')]
for m in re.finditer(r'<optgroup label="([^"]+)"|<option value="([a-z0-9-]+)">([^<]+)</option>', sel):
    if m.group(1): grp = html.unescape(m.group(1))
    else: ukc.append({'slug': m.group(2), 'name': html.unescape(m.group(3)).strip(), 'group': grp, 'url': 'https://www.ukcdogs.com/' + m.group(2)})
json.dump({'source': 'https://www.ukcdogs.com/breed-standards', 'breeds': ukc}, open('/home/claude/mindspin/dogspin/raw/ukc.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print('KC', len(kcl), Counter(r['group'] for r in kcl), 'imported', sum(r['imported'] for r in kcl)); print([r['name'] for r in kcl][:8])
print('UKC', len(ukc), Counter(r['group'] for r in ukc))
