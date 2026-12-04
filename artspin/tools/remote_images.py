#!/usr/bin/env python3
"""Map every ArtSpin work to its museum's own image address, so the hosted site loads images straight from the source (v0.3.0)."""
import csv, json, subprocess, sys, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
here = Path(__file__).resolve().parent.parent; man = json.loads((here / 'images' / 'manifest.json').read_text()); csv.field_size_limit(10**9)
def get(u):
    for k in range(4):
        r = subprocess.run(['curl', '-sL', '-m', '40', '-A', 'MindSpin/0.3 (prototype)', u], capture_output=True)
        try: return json.loads(r.stdout)
        except Exception: time.sleep(2 * (k + 1))
    return None
out, met, aic, nga, com = {}, [], [], [], []
for k, v in man.items():
    if k.startswith('aic'): aic.append(k)
    elif k.startswith('nga'): nga.append(k)
    elif v.get('source') == 'Wikimedia Commons': com.append(k)
    elif v.get('objectID'): met.append(k)
def m(k):
    o = get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{man[k]['objectID']}") or {}
    return k, o.get('primaryImageSmall')
with ThreadPoolExecutor(10) as ex:
    for k, u in ex.map(m, met):
        if u: out[k] = u
for i in range(0, len(aic), 90):
    ids = ','.join(k[3:] for k in aic[i:i + 90]); r = get(f'https://api.artic.edu/api/v1/artworks?ids={ids}&fields=id,image_id&limit=100') or {}
    for a in r.get('data', []):
        if a.get('image_id'): out['aic' + str(a['id'])] = f"https://www.artic.edu/iiif/2/{a['image_id']}/full/843,/0/default.jpg"
    time.sleep(1.1)
want = {k[3:] for k in nga}
with open(sys.argv[1], newline='', encoding='utf-8') as f:
    for r in csv.DictReader(f):
        if r['viewtype'] == 'primary' and r['depictstmsobjectid'] in want: out['nga' + r['depictstmsobjectid']] = r['iiifurl'] + '/full/!900,900/0/default.jpg'
for k in com:
    t = 'File:' + man[k]['url'].split('File:')[-1]; r = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': urllib.parse.unquote(t), 'prop': 'imageinfo', 'iiprop': 'url', 'iiurlwidth': 1200, 'format': 'json'}))
    try: out[k] = list(r['query']['pages'].values())[0]['imageinfo'][0]['thumburl']
    except Exception: pass
    time.sleep(2)
(here / 'remote_images.json').write_text(json.dumps(out, indent=0))
print(len(out), 'of', len(man), 'mapped; missing:', [k for k in man if k not in out][:20])
