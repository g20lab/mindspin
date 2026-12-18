# Publishing a beta: the permanent release requirement

Every beta goes to **https://themindspin.com/preview/next/** this way, in every session. The URL never changes; installed beta
apps (the "MindSpin Next" home-screen app) update themselves from it.

```bash
python3 tools/release_beta.py "What this release brings, in plain words"     # --dry to stop before publishing, --fast to skip games_smoke
```

The script does all of the steps below and stops at the first failure. Don't publish by hand.

## The ten requirements, and what meets each

| # | Requirement | How it's met |
|---|---|---|
| 1 | Every release is cumulative | Build from the newest approved branch. `release_beta.py` step 1 compares every remote branch's `device/ platform/ tests/ tools/` with this checkout and stops if a branch has source this build lacks. |
| 2 | Manifest, fingerprints and service-worker version are regenerated automatically | `build.py --trial` runs `device/offline/make.py`: `assets.json` (SHA-256 of every file, per-package versions), `current.json` (build + manifest hash) and `sw.js` stamped with both. The script checks the stamps match. |
| 3 | Installed apps detect updates when opened online | Dev channel (`/preview`, `/preview/next`): on every launch the service worker reads `current.json` (no cache) and, if it changed, stages the new build. Storage › "This version" also checks when opened, and has **Check for updates**. |
| 4 | Only new or changed files are downloaded | Files are stored by content hash; staging fetches only hashes the phone doesn't have. The console page is downloaded only if its hash changed. |
| 5 | Keep the working version until the new one is verified | Staging downloads into new cache entries, verifies every SHA-256, then promotes. The old version stays as PREVIOUS; three failed starts roll back to it. A cut-off download is never promoted. |
| 6 | Never interrupt a game or music | A new version opens only at the next launch (never a reload under the player). **Update now** refuses while a game, spinner, Motion Band, Studio or loop pedal is playing or recording (`MSOFF.busy()`). |
| 7 | Keep all user data | The platform never touches `ms_*` localStorage or the `mindspin` database (My Library, imported songs, recordings, scores, settings). The upgrade test checks this. |
| 8 | Private development repo / public publish-only repo | **Not in place yet**: see "Repository separation" below. |
| 9 | Settings › Storage & downloads shows the version | More tab, "This version": installed version, latest available, last successful update (from → to), Check for updates / Update now with size, download progress, Wi-Fi-only switch ("Big downloads"), and whether everything is on the phone. |
| 10 | Test the upgrade of a real installation, then play offline | `tests/offline/upgrade_beta.py`: installs the beta that is live now, saves music, a song, scores and settings, upgrades in place to the new build, checks data and the Storage screen, then with the server off plays FidgetSpin, the Master Spinner, all six Kaleidoscopes and Star Blaster's six worlds; then a new deploy mid-game (must wait), then a broken deploy (must be rejected). |

## Rules for every future change

- New game files and pictures go in the shared folders the manifest already scans (`shots/`, `samples2/`, `lib/`…), or `make.py` gets a package for them. Anything a game needs offline must be in `assets.json`.
- Never write cache or service-worker code in a game. Games load files by URL.
- A new `ms_*` key or database store is user data: the platform must never delete it.
- If a change can't pass `upgrade_beta.py`, it isn't released. Fix the cause; don't weaken the test.
- After publishing, tell the founder the exact build, what's in it, and the test results. Say plainly that only the founder's iPhone proves how it feels.

## Repository separation (requirement 8): current state

Today there is **one public repository**, `g20lab/mindspin`, and GitHub Pages serves its `main` branch `/docs` folder. The plan
(`HOSTING.md` on the `private-hosting` branch, tool `tools/publish_site.py` there) is:

1. The founder creates a public repository for the site only (for example `g20lab/themindspin-site`), and moves the
   `themindspin.com` custom domain to it in GitHub Pages settings.
2. `publish_site.py` copies only `docs/` into it.
3. Then `g20lab/mindspin` can be made private.

Making `g20lab/mindspin` private before step 1 would take the site offline (GitHub Free serves Pages only from public
repositories). Only the founder can do steps 1 and 3. When they're done, step 4 of `release_beta.py` pushes to the site
repository instead of `main`, and this section gets updated.
