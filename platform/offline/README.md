# MindSpin offline-first platform

MindSpin is a portable console that lives on the phone, not a website you have to stay connected to.
Once content is installed, everything on the phone plays with no signal: airplane, subway, road trip.
Internet only adds things (new games, updates, future multiplayer and leaderboards). It is never needed to open the console.

This folder is the permanent standard. Every current and future game, instrument, studio, skin and third-party contribution follows it.

| Document | What it covers |
| --- | --- |
| [architecture.md](architecture.md) | How the pieces fit: service worker, versioned manifest, file store, state, update flow, channels |
| [releases.md](releases.md) | **Publishing a beta**: the one-command release, the ten permanent requirements, the upgrade test |
| [packages.md](packages.md) | Content installation and asset management: packages, the starter library, shared files, sizes |
| [updates.md](updates.md) | Update and caching strategy, integrity, rollback, Wi-Fi rule, the founder's development workflow |
| [user-data.md](user-data.md) | Local storage of everything the player makes, and how it is protected, backed up and restored |
| [entitlement.md](entitlement.md) | The subscription pass that works offline, and what the billing server still needs |
| [developers.md](developers.md) | Requirements for new games, including third-party contributions |
| [platform-limits.md](platform-limits.md) | What iOS and Android actually allow, and native packaging (Capacitor) considerations |
| [testing.md](testing.md) | Acceptance testing: the automated suite and how to run it |
| [founder-checklist.md](founder-checklist.md) | The checks only a real iPhone (or Android phone) can do |

## Where the code is

| Path | What |
| --- | --- |
| `device/offline/sw.js` | The service worker (template; `make.py` stamps it per build) |
| `device/offline/sw-kill.js` | Emergency switch: a worker that removes itself and the stored files (never user data) |
| `device/offline/make.py` | Build step: `assets.json`, `current.json`, `sw.js`, `manifest.webmanifest`, fonts and icons |
| `device/offline/offline.js` | `MSOFF`, the page side: install manager, updates, Wi-Fi rule, storage, backup/restore |
| `device/offline/entitle.js` | `MSENT`, the offline subscription pass (signed, verified on the phone) |
| `device/offline/storage.js`, `storage.css` | `MSSTORE`, the Storage screen (Settings › Storage & downloads) and the first-run offer |
| `device/offline/fonts/`, `icons/` | Self-hosted Inter and Source Serif 4 (OFL), Home Screen icons made from the real wheel (`make_icons.py`) |
| `device/offline/entitlement.json` | The billing server's PUBLIC key, renewal URL and free-tier limits (all empty for now) |
| `tests/offline/acceptance.py` | The 22-step acceptance test plus extras, for Chromium and WebKit |

## Build

```bash
python3 device/build.py --web --preview            # /preview/ (dev channel)
python3 device/build.py --web --preview --trial    # /preview/next/ (dev channel, shares /preview/'s files)
python3 device/build.py --web --preview --prod     # production channel (stored page first, staged updates)
```
The live site build (`device/build.py --web`, no `--preview`) is untouched by this initiative.
