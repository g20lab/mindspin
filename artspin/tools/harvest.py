#!/usr/bin/env python3
"""Harvest public-domain paintings for the ArtSpin plan from three open-access museums (v0.3.0).
  The Met (Collection API v1.1 search + objects), Art Institute of Chicago (API + IIIF), National Gallery of Art (GitHub open data + IIIF).
Rules: public domain / open access only; image required; attribution must be the artist himself or herself
(no 'workshop of', 'follower of', 'attributed to' and so on); paintings only; no title the artist already has in ArtSpin.
Output: artspin/harvest.json and images in artspin/images/ (added to manifest.json).  Usage: harvest.py /path/to/nga_dir"""
import csv, io, json, re, sys, time, unicodedata, urllib.parse, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent.parent)); from plan_periods import PLAN
here = Path(__file__).resolve().parent.parent; imgdir = here / 'images'; mp = imgdir / 'manifest.json'
man = json.loads(mp.read_text()); nga_dir = Path(sys.argv[1]); csv.field_size_limit(10**9)
QUAL = re.compile(r'\b(workshop|follower|followers|circle|after|imitator|style|copy|manner|school|attributed|studio|and assistants|possibly|probably|close to|pupil)\b', re.I)
TOKEN = {'Raphael': ['raphael'], 'Titian': ['titian'], 'Giorgione': ['giorgione'], 'Correggio': ['correggio'], 'Pontormo': ['pontormo'], 'Parmigianino': ['parmigianino'],
  'Caravaggio': ['caravaggio'], 'Guercino': ['guercino'], 'Sassetta': ['sassetta'], 'Tintoretto': ['tintoretto'], 'El Greco': ['greco'], 'Leonardo da Vinci': ['leonardo'],
  'Michelangelo Buonarroti': ['michelangelo'], 'Fra Angelico': ['angelico'], 'Pieter Bruegel the Elder': ['pieter bruegel'], 'Jan Brueghel the Elder': ['jan brueghel'],
  'Lucas Cranach the Elder': ['cranach'], 'Hans Holbein the Younger': ['holbein'], 'Filippino Lippi': ['filippino'], 'Fra Filippo Lippi': ['filippo lippi'],
  'Orazio Gentileschi': ['orazio'], 'Artemisia Gentileschi': ['artemisia'], 'Giovanni Bellini': ['giovanni bellini'], 'Willem van de Velde the Younger': ['van de velde'],
  'David Teniers the Younger': ['teniers'], 'Giovanni di Paolo': ['giovanni di paolo'], 'Cima da Conegliano': ['cima'], 'Antonello da Messina': ['antonello'],
  'Rembrandt van Rijn': ['rembrandt'], 'Claude Lorrain': ['claude lorrain', 'claude gellee', 'claude gelee'], 'Paolo Veronese': ['veronese'], 'Giovanni Battista Tiepolo': ['giovanni battista tiepolo', 'giambattista tiepolo'],
  'Bartolomé Esteban Murillo': ['murillo'], 'Agnolo Bronzino': ['bronzino'], 'Rosso Fiorentino': ['rosso'], 'Pietro Perugino': ['perugino'], 'Henri de Toulouse-Lautrec': ['toulouse'],
  'Vincent van Gogh': ['van gogh'], 'Jan van Eyck': ['jan van eyck'], 'Rogier van der Weyden': ['van der weyden'], 'Anthony van Dyck': ['van dyck'], 'Pieter de Hooch': ['de hooch'],
  'Jacob van Ruisdael': ['jacob van ruisdael'], 'Gerard ter Borch': ['ter borch'], 'Jan van Goyen': ['van goyen'], 'Joos van Cleve': ['joos van cleve'], 'Georges de La Tour': ['de la tour'],
  'Laurent de La Hyre': ['la hyre'], 'Philippe de Champaigne': ['champaigne'], 'Jusepe de Ribera': ['ribera'], 'Francisco de Zurbarán': ['zurbaran'], 'Willem Claesz Heda': ['heda'],
  'Domenico Ghirlandaio': ['ghirlandaio'], 'Benozzo Gozzoli': ['gozzoli'], 'Cosimo Rosselli': ['cosimo rosselli'], 'Quentin Metsys': ['metsys', 'massys'], 'Joachim Patinir': ['patinir', 'patenier']}
def norm(s): return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower())).strip()
def tokens(name): return TOKEN.get(name) or [norm(name.split()[-1])]
def is_artist(name, attribution):
    a = norm(attribution); return a and not QUAL.search(attribution or '') and any(t in a for t in tokens(name))
PAINT = re.compile(r'oil|tempera|panel|canvas|fresco|copper|wood', re.I)
def curl(url, binary=False, tries=5):
    for k in range(tries):
        r = subprocess.run(['curl', '-sL', '-m', '60', '-A', 'MindSpin/0.3 (prototype)', url], capture_output=True)
        if r.returncode == 0 and r.stdout:
            if binary: return r.stdout
            try: return json.loads(r.stdout)
            except Exception: pass
        time.sleep(2 * (k + 1))
    return None

# ---------- National Gallery of Art: local index ----------
print('indexing NGA…', flush=True)
nga_img = {}
with open(nga_dir / 'published_images.csv', newline='', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        if r['viewtype'] == 'primary' and r['openaccess'] == '1': nga_img[r['depictstmsobjectid']] = r['iiifurl']
nga_rows = []
with open(nga_dir / 'objects.csv', newline='', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        if (r['classification'] or '').lower() == 'painting' and r['objectid'] in nga_img: nga_rows.append(r)
print(len(nga_rows), 'open-access NGA paintings', flush=True)

def from_nga(name):
    out = []
    for r in nga_rows:
        if is_artist(name, r['attribution']):
            y = int(r['beginyear']) if (r['beginyear'] or '').lstrip('-').isdigit() else None
            out.append({'mus': 'nga', 'oid': r['objectid'], 'n': r['title'], 'dt': r['displaydate'], 'y': y, 'm': r['medium'],
                        'img': nga_img[r['objectid']] + '/full/!900,900/0/default.jpg', 'url': f"https://www.nga.gov/collection/art-object-page.{r['objectid']}.html"})
    return out
def from_aic(name):
    q = urllib.parse.urlencode({'q': name, 'limit': 60, 'fields': 'id,title,artist_title,artist_display,date_display,date_start,medium_display,image_id,is_public_domain,classification_title'})
    r = curl('https://api.artic.edu/api/v1/artworks/search?' + q) or {}; out = []
    for a in r.get('data', []):
        if not (a.get('is_public_domain') and a.get('image_id')): continue
        if not is_artist(name, a.get('artist_title') or '') or QUAL.search((a.get('artist_display') or '').split('\n')[0]): continue
        if 'print' in (a.get('classification_title') or '') or not PAINT.search(a.get('medium_display') or ''): continue
        out.append({'mus': 'aic', 'oid': str(a['id']), 'n': a['title'], 'dt': a.get('date_display'), 'y': a.get('date_start'), 'm': a.get('medium_display'),
                    'img': f"https://www.artic.edu/iiif/2/{a['image_id']}/full/843,/0/default.jpg", 'url': f"https://www.artic.edu/artworks/{a['id']}"})
    time.sleep(1.1)
    return out
def from_met(name):
    q = urllib.parse.quote(name); r = curl(f'https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&limit=40&q={q}') or {}; out = []
    for oid in (r.get('objectIDs') or [])[:40]:
        o = curl(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}')
        if not o or not o.get('isPublicDomain') or not o.get('primaryImageSmall'): continue
        if o.get('artistPrefix') or not is_artist(name, o.get('artistDisplayName')): continue
        if o.get('classification') != 'Paintings' and not (o.get('department') in ('European Paintings', 'Robert Lehman Collection') and PAINT.search(o.get('medium') or '')): continue
        out.append({'mus': 'met', 'oid': str(o['objectID']), 'n': o['title'], 'dt': o.get('objectDate'), 'y': o.get('objectBeginDate'), 'm': o.get('medium'),
                    'img': o['primaryImageSmall'], 'url': o.get('objectURL')})
    return out

existing = {}
for w in json.loads((here / 'works.json').read_text()):
    if w['artist']: existing.setdefault(norm(w['artist']), set()).add(norm(w['n']))
MUS = {'met': ('The Metropolitan Museum of Art', 'The Met', 'CC0 (Met Open Access)'), 'aic': ('Art Institute of Chicago', 'Art Institute of Chicago', 'CC0 (Art Institute of Chicago)'),
       'nga': ('National Gallery of Art, Washington', 'National Gallery of Art', 'CC0 (NGA Open Access)')}

def harvest_artist(job):
    era, mid, (name, life, nat, city, country, cap, bio) = job
    pools = {'met': from_met(name), 'aic': from_aic(name), 'nga': from_nga(name)}
    seen = set(existing.get(norm(name), set())); picked = []
    while len(picked) < cap and any(pools.values()):
        for k in ('nga', 'met', 'aic'):   # interleave museums so each artist draws on several collections
            while pools[k]:
                c = pools[k].pop(0); t = norm(re.sub(r'\(.*?\)', '', c['n']))
                if t in seen or not t: continue
                seen.add(t); picked.append(c); break
            if len(picked) >= cap: break
    done = []
    for c in picked:
        wid = c['mus'] + c['oid']; f = wid + '.jpg'
        if wid not in man:
            raw = curl(c['img'], binary=True)
            try: im = Image.open(io.BytesIO(raw)).convert('RGB')
            except Exception: continue
            im.thumbnail((900, 900)); im.save(imgdir / f, 'JPEG', quality=78, optimize=True, progressive=True)
            full, short, lic = MUS[c['mus']]
            man[wid] = {'objectID': c['oid'], 'title': c['n'], 'artist': name, 'date': c['dt'], 'file': f, 'url': c['url'], 'museum': full, 'mus': short, 'licence': lic, 'w': im.width, 'h': im.height}
        c['id'] = wid; c['w'], c['h'] = man[wid]['w'], man[wid]['h']; done.append(c)
    return (era, mid, name, done, {k: len(v) for k, v in pools.items()})

jobs = [(era, mid, a) for era, mid, mn, ab, line, artists in PLAN for a in artists]
results = []
with ThreadPoolExecutor(4) as ex:
    for era, mid, name, done, left in ex.map(harvest_artist, jobs):
        print(f'{mid:15} {name:32} {len(done):3} works  ' + ' '.join(f"{c['mus']}" for c in done), flush=True); results.append((era, mid, name, done))
mp.write_text(json.dumps(man, indent=1, ensure_ascii=False))
out = []
for era, mid, mn, ab, line, artists in PLAN:
    arts = []
    for (name, life, nat, city, country, cap, bio) in artists:
        works = next(d for e, m, n, d in results if m == mid and n == name)
        arts.append({'n': name, 'life': life, 'nat': nat, 'pl': city, 'co': country, 'bio': bio,
                     'works': [{k: c[k] for k in ('id', 'mus', 'n', 'dt', 'y', 'm', 'url', 'w', 'h')} for c in works]})
    out.append({'era': era, 'id': mid, 'n': mn, 'abbr': ab, 'line': line, 'artists': arts})
(here / 'harvest.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
print('TOTAL', sum(len(a['works']) for m in out for a in m['artists']), 'new works')
