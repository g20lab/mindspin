# Content installation and asset management

## Packages

`device/offline/make.py` groups every downloadable file into packages, written to `assets.json`:

| Package | Contents | Size (16 Dec 2026) |
| --- | --- | --- |
| `core` (required) | fonts, Home Screen icons, FidgetSpin and Motion Band pictures | 0.89 MB |
| `game:<id>` × 31 | the game's pictures (home screen, version picker); version stamp of its code; `deps` | 5.1 MB in all (Pinball 0.75 MB with its 3D library) |
| `lib:three` | three.js for Pinball's 3D tables, shared, stored once | 0.78 MB |
| `snd:<instrument>` × 28 | real recorded instruments (`samples2/`) | 13.2 MB in all (piano 2.4 MB) |
| `arc:dogspin`, `arc:stories`, `arc:artspin` | archived learning wheels' data; their photos still come from museums online | 17.9 MB |
| the console page | `index.html`: the whole engine and **every game's code** | 3.7 MB (≈0.88 MB as sent, gzip) |

Each package has `files`, `size`, `v` (hash of its files' hashes), `kind`, and optionally `deps`, `online` (what still needs
the internet), `game`, `inst`, `src` (code stamp). Each file entry is `[sha256-16hex, bytes]`.

**Why a game's code is in the console page.** All 31 games share the engine's scope (motion, sounds, the Jam frame) and are
built into one page by `device/build.py`. Splitting each game into its own downloadable script would be a rewrite of every
game with real risk to working features, for about 0.88 MB in all. The manifest already carries a per-game code stamp, so
when games move to separate modules (planned for third-party games, see developers.md) nothing else changes:
a module becomes one more file in the game's package.

## The starter library

`STARTER_SOUNDS` in `make.py` and `starter` in `assets.json`: core, every game's pictures and six instruments
(piano, strings, cello, upright bass, nylon guitar, harp): 11.3 MB. Offered once, ~7 s after the first launch, by a small card
("Play anywhere, even with no signal"), never forced. Everything else is a tap in Settings › Storage & downloads.

## What the player can do (Storage screen)

Get one game · Get all games in a section · Get every game · Get one instrument · Get every instrument ·
see every size before downloading · watch progress (ring per item, % in the header) · pause, resume, cancel, retry ·
remove (with a second tap that says what is freed and that scores, settings and music stay) · get it again.

Shared files are counted once and kept while anything installed needs them: removing Pinball removes three.js only if no
other installed package depends on it; the Shared parts list shows "used by Pinball".

## Downloads (MSOFF.install)

- Resumable by design: a file already stored with the current hash is skipped, so Resume and Retry are just Install again.
- 3 files at a time, 3 tries per file with back-off, each verified with SHA-256 before it is stored.
- `?v=<hash>&msdl=1` bypasses every cache (browser, CDN) and the worker itself.
- A file the page plays while online is stored as it passes (no second download later) unless the player removed its package.

## Launching

A downloaded game launches with no check of any kind: the code is in the page, the files come from the store.
A game whose pictures aren't downloaded still plays; its home-screen picture falls back to its icon card when offline.
An instrument that isn't downloaded plays its built-in synthesised voice until it is (behaviour that predates this work).
