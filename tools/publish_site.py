#!/usr/bin/env python3
"""Publish the website (this repository's docs/ folder) to the PUBLIC site repository, so this source repository can be private.

GitHub Free serves Pages only from public repositories. The split keeps everything that isn't the website (source, history,
branches, internal docs, specs, tests, tools) private, and puts only what browsers download anyway in the public repository.
The website keeps its address (themindspin.com), so service workers, offline storage and saved player data are untouched.

  python3 tools/publish_site.py --site ../themindspin-site            # copy docs/ into the site repo and commit (no push)
  python3 tools/publish_site.py --site ../themindspin-site --push     # … and push: GitHub Pages updates in a minute or two

The site repository's history holds only published files: nothing from this repository's history goes there.
See HOSTING.md."""
import argparse, filecmp, os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
KEEP = {'.git'}                      # never touched in the site repository
REQUIRED = ('CNAME', '.nojekyll', 'index.html', 'preview/index.html')

def run(*a, cwd=None, check=True):
    return subprocess.run(a, cwd=cwd, check=check, capture_output=True, text=True).stdout.strip()

def sync(src, dst):
    """make dst exactly src (except .git): copy new/changed files, remove files that are gone"""
    changed = removed = 0
    for dp, dn, fn in os.walk(src):
        rel = Path(dp).relative_to(src)
        (dst / rel).mkdir(parents=True, exist_ok=True)
        for f in fn:
            s, d = Path(dp) / f, dst / rel / f
            if not d.exists() or not filecmp.cmp(s, d, shallow=False):
                shutil.copy2(s, d); changed += 1
    for dp, dn, fn in os.walk(dst, topdown=True):
        rel = Path(dp).relative_to(dst)
        if rel.parts and rel.parts[0] in KEEP: dn[:] = []; continue
        dn[:] = [d for d in dn if not (rel == Path('.') and d in KEEP)]
        for f in fn:
            if not (src / rel / f).exists(): (Path(dp) / f).unlink(); removed += 1
        for d in list(dn):
            if not (src / rel / d).exists(): shutil.rmtree(Path(dp) / d); dn.remove(d); removed += 1
    return changed, removed

def main():
    a = argparse.ArgumentParser(); a.add_argument('--site', required=True); a.add_argument('--push', action='store_true'); o = a.parse_args()
    site = Path(o.site).resolve()
    if not (site / '.git').exists(): sys.exit(f'{site} is not a git repository (clone the site repository there first)')
    missing = [r for r in REQUIRED if not (DOCS / r).exists()]
    if missing: sys.exit('docs/ is missing ' + ', '.join(missing) + ': refusing to publish an incomplete site')
    if run('git', 'status', '--porcelain', '--', 'docs', cwd=ROOT): sys.exit('docs/ has uncommitted changes: commit them first, so every publish matches a commit here')
    changed, removed = sync(DOCS, site)
    src = run('git', 'log', '-1', '--format=%h %s', cwd=ROOT)
    run('git', 'add', '-A', cwd=site)
    if not run('git', 'status', '--porcelain', cwd=site): print('site already up to date'); return
    run('git', '-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', f'Publish {src}', cwd=site)
    print(f'site: {changed} files added or changed, {removed} removed; commit "Publish {src}"')
    if o.push:
        print(run('git', '-c', 'push.negotiate=true', 'push', '-q', 'origin', 'HEAD', cwd=site) or 'pushed')

if __name__ == '__main__':
    main()
