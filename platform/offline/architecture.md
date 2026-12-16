# Architecture

## The pieces

```
 phone                                                             server (GitHub Pages)
 ┌──────────────────────────────────────────────┐                 ┌──────────────────────────┐
 │ console page (index.html, one file)          │                 │ index.html               │
 │   MSOFF  install manager, updates, backup    │◄── messages ──► │ assets.json  (manifest)  │
 │   MSSTORE  Storage screen                    │                 │ current.json (build id)  │
 │   MSENT  subscription pass                   │                 │ sw.js                    │
 ├──────────────────────────────────────────────┤                 │ fonts/ icons/ shots/     │
 │ service worker (sw.js)                       │◄─── fetch ────► │ samples2/ lib/ dogs/ …   │
 ├──────────────────────────────────────────────┤                 └──────────────────────────┘
 │ Cache Storage  ms-shell-v1   console pages by hash (active, staged, previous)
 │                ms-assets-v1  every downloaded file, keyed by URL, stamped with its hash
 │ IndexedDB      mindspin-offline  kv: active / staged / prev pointers, removed packages, data counters
 │ ── user data, never touched by the above ──
 │ localStorage   ms_*   scores, settings, preferences
 │ IndexedDB      mindspin   My Library projects + imported songs (device/library.js)
 └──────────────────────────────────────────────┘
```

## Principles

1. **One platform, not one per game.** Games never touch caches or service workers. They ask for files by URL as they
   always have; the platform decides where the bytes come from.
2. **Content-addressed truth.** `assets.json` lists every downloadable file with the first 16 hex of its SHA-256 and its
   size. A stored file is "current" only if its stamped hash matches the active manifest. Nothing is trusted by name or date.
3. **Atomic console updates.** A new console version is downloaded and verified completely (manifest, page, every core
   file) before anything changes. It is *staged* and becomes *active* only at the next launch or when the player taps
   Update, never mid-game or mid-recording. The previous version is kept for rollback.
4. **Stale beats broken.** Offline, an older copy of a file still plays. Online, a stale file is replaced the first time it
   is needed (one file, verified), or all at once from the Storage screen.
5. **User data is a separate world.** Nothing in the offline platform deletes or rewrites `ms_*` localStorage or the
   `mindspin` database. Removing content, clearing downloads, updating and rolling back only touch `ms-*` caches.
6. **Honest about the platform.** Browser storage is not guaranteed permanent; the app says so and offers backups.

## Request routing (sw.js)

| Request | Answer |
| --- | --- |
| The console page (navigation to the scope URL) | Prod: the active stored page, instantly. Dev: a 2.5 s look at `current.json`; if a new build is live its page and changed core files are fetched, verified and activated; otherwise (or offline) the stored page |
| A file listed in the manifest | Stored copy if its hash is current; else fetch (HTTP cache first, then `?v=<hash>` past every cache), verify, store (unless the player removed its package), answer; offline with an older copy: the older copy |
| `?msdl=1` (the page's own downloads), `?nosw` (debugging) | Straight to the network |
| Anything else on the same site | Network; offline: any stored copy, else a quiet 504 |
| Other sites (museums, Wikipedia, YouTube) | Not touched |

## State (IndexedDB `mindspin-offline`, store `kv`)

Keys are prefixed with the worker's scope, so `/preview/` and `/preview/next/` never interfere:
`<scope>|active` `{build, man, at, boots, ok, why}`, `<scope>|staged`, `<scope>|prev`; shared: `removed` (packages the
player removed, so the worker doesn't quietly store them again), `net` (bytes downloaded by downloads and while playing).

## Boot safety

Each time the stored page is served, `active.boots` goes up; the page reports `booted` once it is running, which resets it.
A version served three times without ever starting is rolled back to the previous version automatically.
`sw-kill.js` (`make.py --kill`) is the emergency switch: published in place of `sw.js`, it removes the worker and its stored
files on every phone at the next launch (never user data), and the site loads normally from the network.

## Channels

| | dev (`/preview/`, `/preview/next/`) | prod (`--prod`) |
| --- | --- | --- |
| Opening | `current.json` check (≈60 bytes), stored page | stored page, no network at all |
| New deploy | opens on the next launch, only changed files fetched | staged in the background; Update button, or next launch |
| Diagnostics | Storage › More › Developer always shown | hidden; tap the version line 5 times |
