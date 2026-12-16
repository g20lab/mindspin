# Requirements for every game (MindSpin's and third-party)

A game is accepted only if it works on an airplane once installed. These rules make that automatic.

## 1. Declare everything it downloads

Every file a game loads at runtime (pictures, sounds, models, modules) lives in the site folder and is listed in its package.
Today `make.py` builds game packages from `shots/<id>-*.jpg` plus `DEPS`; a game with more files adds them there (or, for
third-party games, in its own `game.json`, below). Files outside the manifest are not stored for offline play.

```json
{ "id": "kites", "name": "Kite Festival", "version": "1.2.0", "author": "…",
  "code": ["games/kites/kites.js"], "art": ["games/kites/*.webp"], "audio": ["games/kites/wind.mp3"],
  "deps": ["lib:three"], "online": [], "storage": "kites_", "size_budget_mb": 4 }
```

## 2. No undisclosed internet

- Nothing from other sites at runtime: no CDNs, web fonts, analytics, ads, remote config. Vendor libraries into `lib/`
  (as three.js is) and declare them as a shared `lib:` package so they are stored once.
- Online features (multiplayer, leaderboards, tournaments, sharing) are declared in `online` and must fail gracefully:
  check `navigator.onLine` / catch failures, say what needs a connection, keep the rest playable.
- A game that blocks play on a network call is rejected.

## 3. Lifecycle

Install, update and removal are done by the platform (`MSOFF.install/remove`). A game never manages caches itself and never
deletes another package's files. Removing a game never removes its scores or anything the player made with it.

## 4. Local storage conventions

- Settings and scores: `store.get/set` with a game prefix (`<id>_…`); they land in `ms_*`, included in backups.
- Music: the shared project format through My Library (`MSLIB.saveFrom`), never a private store.
- Big data: through the platform (ask first); no unbounded growth.

## 5. Shared audio engine

Use `KIT` / `SAMPLES` / the Jam frame (`STAGE`) for sound; never ship a private copy of the instruments. A game's own
recordings or loops are declared files in its package.

## 6. Versioning and size

Semantic `version` in `game.json`; the platform's file hashes decide what actually downloads. Pictures: WebP or JPEG sized for
a 3x phone screen; audio: MP3/AAC at the quality of `samples2/`. State the budget; the Storage screen shows the real size.

## 7. Security and isolation

Third-party code will run in a sandboxed iframe on the same origin path `games/<id>/` with a message API to the console
(planned): no access to other games' storage, user data, or the subscription pass. Until that sandbox exists, third-party
code is not loaded.

## Checklist before a game ships

- [ ] Installed, airplane mode, force-quit, reopen: the game opens and plays (tests/offline/acceptance.py pattern).
- [ ] No request leaves the site (check Storage › More › Developer, or the test's request log).
- [ ] Its package size is shown correctly and removal frees it.
- [ ] Scores and recordings survive removal and reinstall.
