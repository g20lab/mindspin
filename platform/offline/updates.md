# Updates and caching

## What happens when a new version is published

1. `make.py` writes a new `assets.json`, `current.json` and `sw.js` (stamped with the build and the manifest's hash).
2. The browser notices `sw.js` changed (on launch, or when the page calls `registration.update()` on return to the app).
3. The new worker's install **stages** the version: fetches `assets.json?v=<hash>` and checks its SHA-256 equals the stamp
   (a half-spread deploy is rejected and retried later), then the console page and every core file that changed, each verified.
   Any failure: the install fails, nothing changes, the browser tries again later.
4. Prod: the Update button (the same blue pill the preview already had) appears. Tapping it during a game says "Finish your
   game first". Otherwise the staged version becomes active at the next launch when no MindSpin window is open.
   Dev: opens on the next launch directly (see architecture.md).
5. On the new version, installed packages whose files changed show "Update ready · size" in the Storage screen.
   Updates up to 3 MB download by themselves (not on mobile data where the phone reports it); larger ones wait for a tap.
   Until then the older files keep playing.
6. Files no version uses any more are removed from the store; the previous console page is kept for rollback.

Measured (automated test): changing one instrument file and the console cost exactly `sw.js`, `assets.json`,
`current.json`, the console page and that one file. Nothing unrelated was downloaded again.

## Integrity

Every byte that enters the store is checked against its SHA-256 stamp. A cut-off or damaged download is rejected
(the test cuts files in half mid-transfer to prove it). A console version that fails to start three times rolls back by itself.

## Wi-Fi only

Off by default; Storage › More › Big downloads. When on, downloads over 1.5 MB:
- start at once on Wi-Fi or ethernet, where the phone reports its network type (Android Chrome, `navigator.connection.type`);
- on reported mobile data, ask "You're on mobile data · Download anyway / Wait";
- where the phone doesn't report it (iPhone Safari and Home Screen apps), ask "Are you on Wi-Fi?". MindSpin never claims to
  know the network when it doesn't.

## Founder development workflow (limited cellular data)

- Trial builds are the **dev channel**: each launch costs one ~60-byte request (`current.json`). A new deploy opens on the
  next launch; only the console page (≈0.9 MB as sent) and files that actually changed are downloaded. Stale caches can't
  hide a deploy: every file is fetched by its hash.
- To test one updated game: publish; the next launch fetches the new page, and the game's changed pictures arrive when shown.
  The rest of the library is not touched.
- Storage › More › Developer (always visible on dev builds) shows: page build, worker build, active / staged / previous
  versions, the build on the server, stored files, bytes downloaded (by downloads and while playing), storage used, persistence,
  network. Buttons: Check for update, Reload fresh, Roll back, Clear downloads (game files only).
- `?nosw` on the address runs without the worker (debugging). `?dev` shows the Developer section on a prod build.
- Production channel is for the public site: stored page first, staged updates, no network needed to open.
