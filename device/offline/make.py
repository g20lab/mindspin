#!/usr/bin/env python3
"""MindSpin offline platform: build step.

Writes, beside a built MindSpin page (the "shell", index.html):
  assets.json            the versioned asset manifest: every downloadable file with its SHA-256 (first 16 hex) and size,
                         grouped into packages (core, games, sounds, shared libraries, archived wheels)
  sw.js                  the service worker, stamped with this build and the manifest's hash
  manifest.webmanifest   the install manifest (Home Screen / app drawer)
and copies the shared offline files (fonts, icons) into the site folder.

Called by device/build.py; can also be run on its own against any published folder (the tests use that to stage updates):
  python3 device/offline/make.py --site docs/preview --app next --build 20261216120000 --channel dev

See platform/offline/ in the repository root (the developer documentation, not the website) for the full design."""
import argparse, hashlib, json, os, re, shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEVICE = HERE.parent
FORMAT = 'mindspin-assets'
SCHEMA = 1

# The starter library: what "Get MindSpin ready for offline" downloads on a new phone. Every game's pictures (the games
# themselves are in the console), and the instruments the music layer reaches for first. Edit freely: ids are package ids.
STARTER_SOUNDS = ['piano', 'strings', 'cello', 'upright', 'nylon', 'harp']

# A game's own source files, for its version stamp (the code ships inside the console page; see platform/offline/packages.md).
def game_sources(gid):
    g = DEVICE / 'games'
    if gid == 'pinball':
        return sorted(p for p in g.glob('*.js') if p.name.startswith(('pinball', 'pin', 'pt_')))
    extra = {'race': ['road.js'], 'tour': ['road.js']}.get(gid, [])
    return [g / f for f in [gid + '.js'] + extra if (g / f).exists()]

# Packages that need other packages (shared libraries are stored once and counted once).
DEPS = {'game:pinball': ['lib:three']}


def sha(path, n=16):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()[:n]


def copy_shared(site):
    """fonts and icons live once in the site folder, shared by every channel (preview, next, archive copies)"""
    for sub in ('fonts', 'icons'):
        src = HERE / sub
        if src.exists():
            shutil.copytree(src, site / sub, dirs_exist_ok=True)


def build(site, app='', build_id='dev', channel='prod', kill=False):
    site = Path(site).resolve()
    app_dir = site / app if app else site
    root = '../' * len(Path(app).parts) if app else './'
    copy_shared(site)
    files, pkgs = {}, {}

    def rel(p):
        return p.relative_to(site).as_posix()

    def add(pid, paths, **meta):
        paths = sorted({rel(p) for p in paths if p.is_file()})
        if not paths:
            return
        for p in paths:
            if p not in files:
                fp = site / p
                files[p] = [sha(fp), fp.stat().st_size]
        pk = pkgs.setdefault(pid, {'files': []})
        pk['files'] = sorted(set(pk['files']) | set(paths))
        pk.update(meta)

    # core: what the console itself needs to open and look right with no connection
    core = list((site / 'fonts').glob('*.woff2')) + list((site / 'icons').glob('*.png'))
    core += [p for p in (site / 'shots').glob('*.jpg') if p.name.split('-')[0] in ('fidget', 'band')]
    add('core', core, kind='core', req=True)
    # games: each game's pictures (the screen above the wheel, the version picker), plus a version stamp of its code
    shots = sorted((site / 'shots').glob('*.jpg'))
    gids = sorted({p.name.split('-')[0] for p in shots} - {'fidget', 'band'})
    for gid in gids:
        src = hashlib.sha256(b''.join(f.read_bytes() for f in game_sources(gid))).hexdigest()[:12] if game_sources(gid) else ''
        add('game:' + gid, [p for p in shots if p.name.split('-')[0] == gid], kind='game', game=gid, src=src)
    # shared libraries
    add('lib:three', list((site / 'lib').glob('*')), kind='lib')
    # sounds: one package per real instrument (until it is downloaded an instrument plays its built-in voice)
    s2 = site / 'samples2'
    for d in sorted(p for p in s2.iterdir() if p.is_dir()) if s2.exists() else []:
        add('snd:' + d.name, list(d.glob('*.mp3')), kind='sound', inst=d.name)
    # archived learning wheels (off the home wheel; kept, never deleted). ArtSpin's pictures still come from the museums online.
    add('arc:dogspin', [site / 'dogs' / 'breeds.json'], kind='archive', online='Breed photos load from Wikimedia when online')
    add('arc:stories', [p for p in (site / 'stories').rglob('*') if p.is_file()], kind='archive')
    add('arc:artspin', list((site / 'art').glob('*.json')), kind='archive', online='Artwork pictures load from the museums when online')
    # FidgetSpin collections (phase one, 18 Dec 2026): xp/<collection>/ holds a collection's own pictures and sounds; xp/shared/
    # what several collections use (stored once). Every file is listed in its folder's credits.json with where it came from,
    # its licence and whether it is cleared for the paid app (use: "ok") or still to be checked ("review"); the build refuses an
    # unlisted file, and a production build refuses one still under review. Never in the starter: a collection is downloaded
    # when the player asks for it. Format and rules: platform/offline/collections.md
    xp = site / 'xp'
    for d in sorted(p for p in xp.iterdir() if p.is_dir()) if xp.exists() else []:
        own = [p for p in d.rglob('*') if p.is_file() and p.name != 'credits.json' and not p.name.startswith('.')]
        cf = d / 'credits.json'; cred = json.loads(cf.read_text()) if cf.exists() else {'assets': []}
        listed = {a['file']: a for a in cred.get('assets', [])}
        bad = [a.get('file') for a in listed.values() if not all(a.get(k) for k in ('file', 'source', 'licence', 'use'))]
        missing = [p.relative_to(d).as_posix() for p in own if p.relative_to(d).as_posix() not in listed]
        if missing or bad:
            raise SystemExit(f'xp/{d.name}: every file needs a credits.json entry with file, source, licence and use. Missing: {missing[:5]} incomplete: {bad[:5]}')
        review = sorted(f for f, a in listed.items() if a.get('use') != 'ok')
        if review and channel == 'prod':
            raise SystemExit(f'xp/{d.name}: not cleared for release yet (use is not "ok"): {review[:5]}')
        if own:
            add('col:' + d.name, own + [cf], kind='collection', col=d.name, review=len(review))
    if 'col:shared' in pkgs:
        for pid in [p for p in pkgs if p.startswith('col:') and p != 'col:shared']:
            pkgs[pid]['deps'] = ['col:shared']
    for pid, deps in DEPS.items():
        if pid in pkgs:
            pkgs[pid]['deps'] = [d for d in deps if d in pkgs]
    for pid, pk in pkgs.items():   # a package's version: the hash of its files' hashes (and its code stamp, for games)
        pk['v'] = hashlib.sha256(json.dumps([[f, files[f][0]] for f in pk['files']] + [pk.get('src', '')]).encode()).hexdigest()[:12]
        pk['size'] = sum(files[f][1] for f in pk['files'])
    starter = ['core'] + ['game:' + g for g in gids] + ['snd:' + s for s in STARTER_SOUNDS if 'snd:' + s in pkgs]

    shell = app_dir / 'index.html'
    man = {'format': FORMAT, 'schema': SCHEMA, 'build': build_id, 'channel': channel, 'root': root,
           'shell': {'h': sha(shell), 's': shell.stat().st_size}, 'starter': starter, 'packages': pkgs, 'files': files}
    body = json.dumps(man, separators=(',', ':'), sort_keys=True)
    (app_dir / 'assets.json').write_text(body)
    mh = hashlib.sha256(body.encode()).hexdigest()[:16]

    (app_dir / 'current.json').write_text(json.dumps({'build': build_id, 'manifest': mh}))   # the dev channel's tiny 'what is live' check
    sw = (HERE / ('sw-kill.js' if kill else 'sw.js')).read_text()
    sw = sw.replace("'@@BUILD@@'", json.dumps(build_id)).replace("'@@CHANNEL@@'", json.dumps(channel)).replace("'@@MANIFEST@@'", json.dumps(mh))
    (app_dir / 'sw.js').write_text(sw)

    dev = channel == 'dev'
    wm = {'name': 'MindSpin Next' if dev else 'MindSpin', 'short_name': 'MindSpin' + (' Next' if dev else ''),
          'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'portrait',
          'background_color': '#1f2124', 'theme_color': '#2b2d31',
          'description': 'A pocket console you play by moving the phone: games, fidget spinners and instruments. Works offline.',
          'icons': [{'src': root + 'icons/' + n, 'sizes': s, 'type': 'image/png', 'purpose': pur}
                    for n, s, pur in (('icon-192.png', '192x192', 'any'), ('icon-512.png', '512x512', 'any'),
                                      ('icon-maskable-512.png', '512x512', 'maskable'))
                    if (site / 'icons' / n).exists()]}
    (app_dir / 'manifest.webmanifest').write_text(json.dumps(wm, indent=1))
    total = sum(v[1] for v in files.values())
    st = sum(pkgs[p]['size'] for p in starter)
    print(f'offline: {len(pkgs)} packages, {len(files)} files, {total / 1e6:.1f} MB in all; starter {st / 1e6:.1f} MB + console page {shell.stat().st_size / 1e6:.1f} MB; channel {channel}')
    return man


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--site', required=True)
    a.add_argument('--app', default='')
    a.add_argument('--build', default='dev')
    a.add_argument('--channel', default='prod', choices=['prod', 'dev'])
    a.add_argument('--kill', action='store_true', help='publish a service worker that removes itself (emergency switch)')
    o = a.parse_args()
    build(o.site, o.app, o.build, o.channel, o.kill)
