import urllib.request, time, hashlib, os, json
CACHE='/tmp/wcache'; os.makedirs(CACHE, exist_ok=True)
def fetch(url):
    f=os.path.join(CACHE, hashlib.md5(url.encode()).hexdigest())
    if os.path.exists(f): return open(f,'rb').read()
    for i in range(12):
        try:
            r=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'MindSpinTest/0.4 (https://themindspin.com; g20lab)'}),timeout=30); b=r.read(); open(f,'wb').write(b); return b
        except urllib.error.HTTPError as e:
            if e.code in (429,503): time.sleep(2+i*1.5); continue
            raise
    raise Exception('gave up')
def attach(pg):
    def h(route):
        try: route.fulfill(status=200, body=fetch(route.request.url), headers={'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'})
        except Exception as e: route.fulfill(status=503, body=str(e))
    pg.route('https://en.wikipedia.org/w/api.php**', h); pg.route('https://www.wikidata.org/w/api.php**', h)
