"""Trial archive: every trial ever published at /preview/next/ gets its own permanent, playable copy at
/preview/archive/<n>/, with a list at /preview/archive/. Rebuilt from the git history of docs/preview/next/index.html,
so it is safe to run again after each new trial (it only adds what is missing).
Run from the repo root on main:  python3 device/archive_trials.py"""
import subprocess, os, html, re

R = lambda *a: subprocess.run(a, capture_output=True, text=True, check=True).stdout
log = R('git', 'log', '--format=%H\t%ad\t%s', '--date=format:%a %d %b %Y, %H:%M', '--', 'docs/preview/next/index.html').strip().split('\n')
log = [l.split('\t', 2) for l in log if l][::-1]   # oldest first
out = 'docs/preview/archive'
os.makedirs(out, exist_ok=True)
rows = []
for n, (h, when, subj) in enumerate(log, 1):
    d = f'{out}/{n:03d}'
    f = f'{d}/index.html'
    title = re.sub(r'^Trial( version)?:?\s*', '', subj).strip() or subj
    if not os.path.exists(f):
        try:
            s = subprocess.run(['git', 'show', f'{h}:docs/preview/next/index.html'], capture_output=True, check=True).stdout.decode('utf-8', 'replace')
        except subprocess.CalledProcessError:
            continue
        # it lives two folders under /preview/, so its shared files (samples, art, dogs) are two levels up
        s = s.replace('<base href="../">', '<base href="../../">', 1) if '<base href="../">' in s else s.replace('<head>', '<head><base href="../../">', 1)
        s = s.replace("fetch('next/version.txt", "fetch('archive/none.txt")   # an archived copy never offers to update itself
        os.makedirs(d, exist_ok=True)
        open(f, 'w').write(s)
    rows.append((n, when, title))
items = '\n'.join(f'<li><a href="{n:03d}/"><b>{n}</b> <span>{html.escape(t)}</span><small>{html.escape(w)}</small></a></li>' for n, w, t in rows[::-1])
open(f'{out}/index.html', 'w').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MindSpin trial archive</title><style>
body{{margin:0;background:#0b0a1f;color:#e9e6ff;font:16px/1.4 -apple-system,system-ui,sans-serif}} h1{{margin:0;padding:22px 18px 4px;font-size:24px}}
p{{margin:0 18px 14px;color:#a9a6c9;font-size:14px}} ul{{list-style:none;margin:0;padding:0 10px 40px}}
li a{{display:grid;grid-template-columns:48px 1fr;gap:2px 10px;padding:12px;margin:6px 0;border-radius:14px;background:#17143a;color:inherit;text-decoration:none}}
li a:active{{background:#2a2560}} b{{grid-row:span 2;align-self:center;text-align:center;font-size:18px;color:#ff3df0}} small{{color:#a9a6c9;font-size:12px}}
</style></head><body><h1>Trial archive</h1><p>Every version we have tested, newest first ({len(rows)} so far). Tap one to play it exactly as it was.</p><ul>
{items}
</ul></body></html>''')
print(len(rows), 'trials archived')
