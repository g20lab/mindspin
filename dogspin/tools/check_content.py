"""The claim check: every cited excerpt in dogspin/content/*.json must appear, word for word, in the source it cites.
Sources are the research copies in /tmp/dog/src/<breed>/<key>.txt (the AKC key also includes the breed's structured AKC record).
Quotes and dashes are normalised; nothing else is forgiven. Exit code 1 if anything fails."""
import json, glob, re, sys, unicodedata, os
def norm(s):
    s = unicodedata.normalize('NFKC', s or '').lower()
    s = re.sub(r'[‘’´`]', "'", s); s = re.sub(r'[“”„]', '"', s); s = re.sub(r'[–—−]', '-', s)
    return re.sub(r'\s+', ' ', s)
AKC = {b['url']: b for b in json.load(open('/home/claude/mindspin/dogspin/raw/akc.json'))['breeds']}
B = json.load(open('/home/claude/mindspin/dogspin/build/breeds.json'))
bad = 0; total = 0; files = sys.argv[1:] or sorted(glob.glob('/home/claude/mindspin/dogspin/content/*.json'))
for f in files:
    c = json.load(open(f)); bid = c['id']; d = f'/tmp/dog/src/{bid}'; cache = {}
    def src(k):
        if k in cache: return cache[k]
        t = open(f'{d}/{k}.txt', errors='replace').read() if os.path.exists(f'{d}/{k}.txt') else ''
        if k == 'akc': t += '\n' + json.dumps(AKC.get((B[bid].get('akc') or {}).get('u'), {}), ensure_ascii=False)
        cache[k] = norm(t); return cache[k]
    blocks = [('story', p) for p in c['story']] + [(ch['t'], p) for ch in c['chapters'] for p in ch['ps']]
    for where, p in blocks:
        for ci in p['cite']:
            total += 1
            if ci['s'] not in c['sources']: print(f'FAIL {bid} [{where}] unknown source {ci["s"]}'); bad += 1; continue
            if norm(ci['q']) not in src(ci['s']): print(f'FAIL {bid} [{where}] {ci["s"]}: "{ci["q"]}"'); bad += 1
    words = sum(len(p['p'].split()) for _, p in blocks)
    print(f'{bid}: {len(c["story"])} story paragraphs, {len(c["chapters"])} chapters, {words} words, {sum(len(p["cite"]) for _, p in blocks)} citations')
print(f'{total - bad}/{total} citations verified')
sys.exit(1 if bad else 0)
