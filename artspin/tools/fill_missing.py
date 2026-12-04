#!/usr/bin/env python3
"""Fill the works the automatic matcher couldn't confirm, from hand-checked sources (v0.3.0).
MET: object IDs verified by hand. COMMONS: the Met's own photographs donated to Wikimedia Commons under CC0."""
import io, json, subprocess, time, urllib.parse
from pathlib import Path
from PIL import Image
here = Path(__file__).resolve().parent.parent; out = here / 'images'; mp = out / 'manifest.json'; man = json.loads(mp.read_text())
MET = {'genie': 322621, 'mihrab': 449537, 'sada': 452111, 'cardinal': 436573, 'cristofori': 501788, 'henry2': 24671, 'littledancer': 196439, 'gould': 503045, 'iyoba': 318622}
COMMONS = {'saintadresse': 'File:Garden at Sainte-Adresse MET DT48.jpg', 'grenouillere': 'File:La Grenouillère MET DT833.jpg', 'haystacks': 'File:Haystacks (Effect of Snow and Sun) MET DT1035.jpg',
           'bridge': 'File:Bridge over a Pond of Water Lilies MET DT1854.jpg', 'parliament': 'File:The Houses of Parliament (Effect of Fog) MET DT1893.jpg', 'teatable': 'File:Lady at the Tea Table MET DT516.jpg'}
def curl(u, binary=False):
    for k in range(6):
        r = subprocess.run(['curl', '-sL', '-m', '60', '-A', 'MindSpin/0.3 (prototype)', u], capture_output=True)
        try: return r.stdout if binary else json.loads(r.stdout)
        except Exception: time.sleep(4 * (k + 1))
    raise RuntimeError('failed ' + u)
def save(wid, raw):
    im = Image.open(io.BytesIO(raw)).convert('RGB'); im.thumbnail((1200, 1200)); f = wid + '.jpg'
    im.save(out / f, 'JPEG', quality=82, optimize=True, progressive=True); return f, im
for wid, oid in MET.items():
    o = curl(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}')
    assert o['isPublicDomain'] and o.get('primaryImageSmall'), wid
    f, im = save(wid, curl(o['primaryImageSmall'], True))
    man[wid] = {'objectID': oid, 'title': o['title'], 'artist': o.get('artistDisplayName'), 'date': o.get('objectDate'), 'file': f, 'url': o.get('objectURL'),
                'museum': 'The Metropolitan Museum of Art', 'licence': 'CC0 (Met Open Access)', 'w': im.width, 'h': im.height}
    print('MET', wid, oid, o['title'][:60])
for wid, t in COMMONS.items():
    r = curl('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'titles': t, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata', 'iiurlwidth': 1200, 'format': 'json'}))
    ii = list(r['query']['pages'].values())[0]['imageinfo'][0]; lic = ii['extmetadata'].get('LicenseShortName', {}).get('value')
    assert lic == 'CC0', (wid, lic)
    f, im = save(wid, curl(ii['thumburl'], True)); time.sleep(2)
    man[wid] = {'objectID': None, 'title': t[5:-4], 'file': f, 'url': ii['descriptionurl'], 'museum': 'The Metropolitan Museum of Art',
                'licence': 'CC0 (Met photograph via Wikimedia Commons)', 'source': 'Wikimedia Commons', 'w': im.width, 'h': im.height}
    print('COMMONS', wid, t, lic)
mp.write_text(json.dumps(man, indent=1, ensure_ascii=False)); print(len(man), 'works with images')
