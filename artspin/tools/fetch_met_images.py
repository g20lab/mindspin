#!/usr/bin/env python3
"""Resolve every ArtSpin work to a Met open-access object and download its image (v0.3.0).
Input: artspin/works.json (id, title, year, artist, department). Uses the Met Collection API (no key).
A match must be public domain, have an image, share the title, and, where we know them, match the artist's
surname and fall within 25 years of our date. Anything uncertain is reported, not guessed.
Writes artspin/images/<id>.jpg (max 1200 px, JPEG) and artspin/images/manifest.json for review."""
import io, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
here = Path(__file__).resolve().parent.parent
API = 'https://collectionapi.metmuseum.org/public/collection/v1'
works = json.loads((here / 'works.json').read_text())
out = here / 'images'; out.mkdir(exist_ok=True)
man_path = out / 'manifest.json'; man = json.loads(man_path.read_text()) if man_path.exists() else {}

def get(url, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'MindSpin-ArtSpin/0.3'}), timeout=40) as r: return r.read()
        except Exception as e:
            if k == tries - 1: raise
            time.sleep(1.5 * (k + 1))
def norm(s): return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', ' ', (s or '').lower().encode('ascii', 'ignore').decode())).strip()
STOP = {'the', 'a', 'an', 'of', 'and', 'with', 'in', 'on', 'at', 'to', 'from', 'for', 'his', 'her'}
def words(s): return {w for w in norm(s).split() if w not in STOP and len(w) > 2}

def match(w):
    q = re.sub(r'\(.*?\)', '', w['n']).strip()
    queries = [q + (' ' + w['artist'].split()[-1] if w['artist'] else ''), q]
    seen = set()
    for qq in queries:
        ids = json.loads(get(f'{API}.1/search?hasImages=true&limit=20&q={urllib.parse.quote(qq)}')).get('objectIDs') or []  # v1 search retired 2026-10-01
        for oid in ids[:20]:
            if oid in seen: continue
            seen.add(oid); o = json.loads(get(f'{API}/objects/{oid}')); time.sleep(.05)
            if not o.get('isPublicDomain') or not (o.get('primaryImageSmall') or o.get('primaryImage')): continue
            tw, ow = words(q), words(o.get('title'))
            if not tw or len(tw & ow) / len(tw) < .6: continue
            if w['artist']:
                sur = norm(w['artist']).split()[-1]
                if sur not in norm(o.get('artistDisplayName')) and sur not in norm(o.get('artistAlphaSort')): continue
            b, e = o.get('objectBeginDate'), o.get('objectEndDate')
            if isinstance(b, int) and isinstance(e, int) and not (b - 25 <= w['y'] <= e + 25): continue
            return o
    return None

def work(w):
    if w['id'] in man: return 'KEEP ' + w['id']
    try:
        o = match(w)
        if not o: return 'NO MATCH ' + w['id'] + ' | ' + w['n'] + (' | ' + w['artist'] if w['artist'] else '')
        raw = get(o.get('primaryImageSmall') or o['primaryImage'])
        im = Image.open(io.BytesIO(raw)).convert('RGB'); im.thumbnail((1200, 1200))
        f = w['id'] + '.jpg'; im.save(out / f, 'JPEG', quality=82, optimize=True, progressive=True)
        man[w['id']] = {'objectID': o['objectID'], 'title': o['title'], 'artist': o.get('artistDisplayName'), 'date': o.get('objectDate'),
                        'file': f, 'url': o.get('objectURL'), 'credit': o.get('creditLine'), 'museum': 'The Metropolitan Museum of Art', 'licence': 'CC0 (Met Open Access)', 'w': im.width, 'h': im.height}
        return 'OK ' + w['id'] + ' -> ' + str(o['objectID']) + ' ' + o['title'][:60]
    except Exception as e:
        return 'ERR ' + w['id'] + ' ' + str(e)[:80]

with ThreadPoolExecutor(6) as ex:
    for line in ex.map(work, works): print(line, flush=True)
man_path.write_text(json.dumps(man, indent=1, ensure_ascii=False))
print(len(man), 'of', len(works), 'works have Met open-access images.')
