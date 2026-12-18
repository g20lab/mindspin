#!/usr/bin/env python3
"""Publish a MindSpin beta to themindspin.com/preview/next/: the permanent procedure (platform/offline/releases.md).

  python3 tools/release_beta.py "What this release brings, in plain words"   [--dry] [--fast] [--allow-missing] [--main ../msmain]

Steps, in order, and it stops at the first that fails:
  1. Cumulative check: every source change on every remote branch must already be in this checkout. A beta is built from the
     newest approved branch and always carries every earlier upgrade; a branch with source this build lacks stops the release
     (it lists the files) unless --allow-missing.
  2. Build the trial (build.py --web --preview --trial): console page, hashed asset manifest (assets.json), the tiny
     "what is live" file (current.json), the service worker stamped with the build id and manifest hash. Then undo build.py's
     write to the live site (git checkout docs/index.html).
  3. Tests: offline acceptance (WebKit), the beta upgrade test (the live beta upgraded in place to this one, then played
     offline), and the games smoke test (skipped with --fast).
  4. Publish into the main branch's worktree: the six next/ files, every shared file the manifest lists that is new or
     changed (and nothing else), an archive copy (/preview/archive/N/), its line in the archive list. The live site
     (docs/index.html) and the /preview/ page are checked untouched. Commit "Preview trial N" and push.
  5. Confirm: wait until themindspin.com/preview/next/current.json reports this build, then check the manifest and a sample
     of files by hash. Append the release to platform/offline/RELEASES.log.
--dry stops after step 3 and shows what step 4 would copy."""
import hashlib, json, re, subprocess, sys, time, urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
A = sys.argv[1:]
flag = lambda f: f in A
NOTE = next((a for a in A if not a.startswith('--') and (A.index(a) == 0 or A[A.index(a) - 1] != '--main')), '')
MAIN = Path(A[A.index('--main') + 1] if '--main' in A else ROOT.parent / 'msmain').resolve()
LIVE = 'https://themindspin.com/preview/next/'
NEXT_FILES = ('index.html', 'assets.json', 'current.json', 'sw.js', 'version.txt', 'manifest.webmanifest')
SRC = ('device/', 'platform/', 'tests/', 'tools/')


def sh(*c, cwd=ROOT, ok=True):
    r = subprocess.run(c, cwd=cwd, capture_output=True, text=True)
    if ok and r.returncode:
        sys.exit(f'✗ {" ".join(c)}\n{r.stdout[-2000:]}{r.stderr[-2000:]}')
    return r.stdout.strip()


def step(n, t): print(f'\n== {n}. {t}', flush=True)


def sha(p, n=16):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()[:n]


if not NOTE: sys.exit('Say what this release brings: python3 tools/release_beta.py "…"')
if [l for l in sh('git', 'status', '--porcelain', '--', *SRC).splitlines() if '/last-' not in l]:   # test result files are written by the tests
    sys.exit('✗ Commit the source first (git status shows uncommitted changes).')
branch = sh('git', 'rev-parse', '--abbrev-ref', 'HEAD')

step(1, f'Cumulative check: is every branch\'s work in {branch}?')
sh('git', 'fetch', '-q', 'origin', '+refs/heads/*:refs/remotes/origin/*')
missing = {}
for ref in sh('git', 'for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin').split():
    if ref.endswith('/HEAD'): continue
    base = sh('git', 'merge-base', 'HEAD', ref, ok=False)
    if not base: continue
    for f in sh('git', 'diff', '--name-only', '--diff-filter=AM', base, ref, '--', *SRC).split():
        theirs = sh('git', 'rev-parse', f'{ref}:{f}', ok=False); ours = sh('git', 'rev-parse', f'HEAD:{f}', ok=False)
        if theirs and theirs != ours:   # content the branch has and this build doesn't (later rewrites on our side show here too: read them)
            if not sh('git', 'log', '--format=%h', '-1', f'--find-object={theirs}', 'HEAD', ok=False):
                missing.setdefault(ref, []).append(f)
for ref, fs in missing.items(): print(f'  {ref}: {len(fs)} file(s) not in this build: {", ".join(fs[:6])}{" …" if len(fs) > 6 else ""}')
if missing and not flag('--allow-missing'):
    sys.exit('✗ Not cumulative. Merge those branches (if approved) or rerun with --allow-missing after checking each is unapproved or superseded.')
print('  ✓ nothing approved is left out' if not missing else '  ! continuing with --allow-missing')

step(2, 'Build the trial (manifest, fingerprints, service-worker version)')
print(' ', sh(sys.executable, 'device/build.py', '--web', '--preview', '--trial').splitlines()[-1])
sh('git', 'checkout', '--', 'docs/index.html', 'docs/preview/index.html')
nx = ROOT / 'docs/preview/next'; cur = json.loads((nx / 'current.json').read_text()); man = json.loads((nx / 'assets.json').read_text())
sw = (nx / 'sw.js').read_text()
assert cur['build'] in sw and cur['manifest'] in sw and man['build'] == cur['build'], 'service worker not stamped with this build'
assert hashlib.sha256((nx / 'assets.json').read_text().encode()).hexdigest()[:16] == cur['manifest'], 'manifest hash mismatch'
assert man['shell']['h'] == sha(nx / 'index.html'), 'console page fingerprint mismatch'
print(f'  build {cur["build"]} · manifest {cur["manifest"]} · {len(man["files"])} files fingerprinted')

step(3, 'Tests')
TOP = [f for f in sh('git', 'ls-files', 'docs/preview').split() if f.count('/') == 2]   # /preview/'s own page files (not next/, not shared folders)
def restore(): sh('git', 'checkout', '--', 'docs/index.html', *TOP)
sh(sys.executable, 'device/build.py', '--web', '--preview')   # the acceptance test runs on a fresh /preview/ build
sh('git', '-C', str(MAIN), 'pull', '-q', '--ff-only', 'origin', 'main')
for t in [['tests/offline/acceptance.py', 'webkit'], ['tests/offline/upgrade_beta.py', 'webkit', '--from', str(MAIN / 'docs')]] + ([] if flag('--fast') else [['tests/preview/games_smoke.py']]):
    r = subprocess.run([sys.executable, *t], cwd=ROOT, capture_output=True, text=True)
    last = [l for l in r.stdout.splitlines() if l.strip()][-1:] or ['']
    print(f'  {"✓" if not r.returncode else "✗"} {t[0]}: {last[0][:160]}')
    if r.returncode: restore(); sys.exit(r.stdout[-3000:] + r.stderr[-1500:])
restore()
if (json.loads((nx / 'current.json').read_text())['build']) != cur['build']: sys.exit('✗ a test rebuilt next/: rerun')

step(4, 'Publish (main branch → GitHub Pages)')
D = MAIN / 'docs/preview'
live0 = sha(MAIN / 'docs/index.html'); pre0 = sha(D / 'index.html')
shared = [f for f, (h, _) in man['files'].items() if not (D / f).is_file() or sha(D / f) != h]
print(f'  next/: {len(NEXT_FILES)} files · shared files new or changed: {len(shared)}' + (f' ({", ".join(shared[:5])}{" …" if len(shared) > 5 else ""})' if shared else ''))
if flag('--dry'): sys.exit('  (dry run: nothing published)')
for f in shared:
    (D / f).parent.mkdir(parents=True, exist_ok=True); (D / f).write_bytes((ROOT / 'docs/preview' / f).read_bytes())
for f in NEXT_FILES: (D / 'next' / f).write_bytes((nx / f).read_bytes())
arc = D / 'archive'; n = max(int(p.name) for p in arc.iterdir() if p.name.isdigit()) + 1
s = (nx / 'index.html').read_text()
s = s.replace('<base href="../">', '<base href="../../">', 1) if '<base href="../">' in s else s.replace('<head>', '<head><base href="../../">', 1)
s = s.replace("fetch('next/version.txt", "fetch('archive/none.txt")
(arc / str(n)).mkdir(); (arc / str(n) / 'index.html').write_text(s)
ix = (arc / 'index.html').read_text(); row = f'<li><a href="{n}/"><b>{n}</b> <span>{NOTE}</span><small>{date.today().strftime("%-d %b %Y")}</small></a></li>'
mark = f'<li><a href="{n - 1}/">'; assert mark in ix, 'archive list not found'
(arc / 'index.html').write_text(ix.replace(mark, row + mark, 1))
assert sha(MAIN / 'docs/index.html') == live0 and sha(D / 'index.html') == pre0, 'live site or /preview/ changed: stop'
sh('git', 'add', '-A', 'docs/preview', cwd=MAIN)
sh('git', 'commit', '-q', '-m', f'Preview trial {n}: {NOTE}\n\nBuild {cur["build"]} from {branch} ({sh("git", "rev-parse", "--short", "HEAD")}), manifest {cur["manifest"]}.\n\nCo-Authored-By: Claude <noreply@anthropic.com>', cwd=MAIN)
sh('git', '-c', 'push.negotiate=true', 'push', '-q', 'origin', 'main', cwd=MAIN)
print(f'  ✓ trial {n} pushed')

step(5, 'Confirm what is live')
def get(u):
    q = urllib.request.Request(u + ('&' if '?' in u else '?') + f'z={time.time()}', headers={'Cache-Control': 'no-cache'})
    return urllib.request.urlopen(q, timeout=20).read()
t0 = time.time(); seen = None
while time.time() - t0 < 900:
    try: seen = json.loads(get(LIVE + 'current.json'))
    except Exception as e: seen = {'error': str(e)[:80]}
    if seen.get('build') == cur['build']: break
    time.sleep(20)
okb = seen and seen.get('build') == cur['build']
okm = okb and hashlib.sha256(get(LIVE + 'assets.json')).hexdigest()[:16] == cur['manifest']
oki = okb and hashlib.sha256(get(LIVE)).hexdigest()[:16] == man['shell']['h']
sample = (shared or sorted(man['files']))[:5]
oks = okb and all(hashlib.sha256(get('https://themindspin.com/preview/' + f)).hexdigest()[:16] == man['files'][f][0] for f in sample)
print(f'  live build {seen.get("build") if seen else "?"} {"✓" if okb else "✗"} · manifest {"✓" if okm else "✗"} · console page {"✓" if oki else "✗"} · {len(sample)} sample files {"✓" if oks else "✗"}')
with open(ROOT / 'platform/offline/RELEASES.log', 'a') as f:
    f.write(f'{date.today()}  trial {n}  build {cur["build"]}  manifest {cur["manifest"]}  from {branch}@{sh("git", "rev-parse", "--short", "HEAD")}  live {"verified" if okb and okm and oki and oks else "NOT verified"}  · {NOTE}\n')
sys.exit(0 if okb and okm and oki and oks else 1)
