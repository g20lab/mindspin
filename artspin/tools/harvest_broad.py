#!/usr/bin/env python3
"""Breadth harvest for ArtSpin (v0.3.0): fills every period from the Met's open-access collection, per plan_broad.py.
Public domain + image only; artist-name queries must match the object's artist; highlights first; no object used twice.
Writes artspin/broad.json and images into artspin/images (manifest.json)."""
import io, json, re, subprocess, sys, time, unicodedata, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Lock
from PIL import Image
here = Path(__file__).resolve().parent.parent; sys.path.insert(0, str(here)); from plan_broad import B, NEW_ERAS
imgdir = here / 'images'; mp = imgdir / 'manifest.json'; man = json.loads(mp.read_text()); lock = Lock()
used = {v.get('objectID') and str(v['objectID']) for v in man.values()} | {k[3:] for k in man if k.startswith('met')}
ARTISTQ = {'Canova', 'Houdon', 'Rodin', 'Carpeaux', 'Barye', 'Frith', 'Beato', 'Watkins', 'Muybridge', 'Nadar', 'Julia Margaret Cameron', 'Hill and Adamson',
           'Talbot', 'Hokusai', 'Hiroshige', 'Utamaro', 'Tiffany', 'Herter'}
def norm(s): return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
def curl(url, binary=False):
    for k in range(4):
        r = subprocess.run(['curl', '-sL', '-m', '45', '-A', 'MindSpin/0.3 (prototype)', url], capture_output=True)
        if r.returncode == 0 and r.stdout:
            if binary: return r.stdout
            try: return json.loads(r.stdout)
            except Exception: pass
        time.sleep(1.5 * (k + 1))
    return None
API = 'https://collectionapi.metmuseum.org/public/collection/v1'
def search(q, dept, hi):
    p = {'q': q, 'hasImages': 'true', 'limit': 80}
    if dept: p['departmentId'] = dept
    if hi: p['isHighlight'] = 'true'
    return (curl(f'{API}.1/search?' + urllib.parse.urlencode(p)) or {}).get('objectIDs') or []
def movement(job):
    era, mid, name, ab, line, intro, queries, cap = job
    picked = []
    for hi in (True, False):
        for q, dept in queries:
            if len(picked) >= cap: break
            artistq = dept in (1, 11) or q in ARTISTQ
            ids = search(q, dept, hi)[:int(cap * 1.6)]
            for oid in ids:
                if len(picked) >= cap or len([p for p in picked if p['q'] == q]) >= max(8, cap // len(queries) + 6): break
                oid = str(oid)
                with lock:
                    if oid in used: continue
                    used.add(oid)
                o = curl(f'{API}/objects/{oid}')
                if not o or not o.get('isPublicDomain') or not o.get('primaryImageSmall'): continue
                if artistq and norm(q.split()[-1]) not in norm(o.get('artistDisplayName')): continue
                raw = curl(o['primaryImageSmall'], binary=True)
                try: im = Image.open(io.BytesIO(raw)).convert('RGB')
                except Exception: continue
                im.thumbnail((800, 800)); wid = 'met' + oid; f = wid + '.jpg'; im.save(imgdir / f, 'JPEG', quality=76, optimize=True, progressive=True)
                rec = {'id': wid, 'n': o['title'] or 'Untitled', 'dt': o.get('objectDate') or '', 'y': o.get('objectBeginDate'), 'm': o.get('medium') or '',
                       'artist': o.get('artistDisplayName') or '', 'life': o.get('artistDisplayBio') or '', 'culture': o.get('culture') or o.get('period') or o.get('dynasty') or '',
                       'pl': o.get('city') or o.get('region') or o.get('country') or o.get('culture') or '', 'co': o.get('country') or '', 'url': o.get('objectURL'), 'w': im.width, 'h': im.height, 'q': q}
                with lock:
                    man[wid] = {'objectID': oid, 'title': rec['n'], 'artist': rec['artist'], 'date': rec['dt'], 'file': f, 'url': rec['url'],
                                'museum': 'The Metropolitan Museum of Art', 'mus': 'The Met', 'licence': 'CC0 (Met Open Access)', 'w': im.width, 'h': im.height}
                picked.append(rec)
    print(f'{era:11} {name:28} {len(picked):3}', flush=True)
    return {'era': era, 'id': mid, 'n': name, 'abbr': ab, 'line': line, 'intro': intro, 'works': picked}
with ThreadPoolExecutor(10) as ex: res = list(ex.map(movement, B))
mp.write_text(json.dumps(man, indent=1, ensure_ascii=False))
(here / 'broad.json').write_text(json.dumps({'eras': NEW_ERAS, 'movements': res}, indent=1, ensure_ascii=False))
print('TOTAL', sum(len(r['works']) for r in res))
