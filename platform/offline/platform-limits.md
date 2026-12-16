# Platform limits (as of December 2026) and native packaging

## iPhone (Safari and Home Screen web apps, iOS 17+)

- **Home Screen apps keep their own storage, separate from Safari.** Downloads made in Safari are not in the Home Screen app.
  The Storage screen tells iPhone users to add MindSpin to the Home Screen first and download there.
- **Quota:** since iOS 17 an origin may use up to about 60% of the disk (browser and Home Screen apps alike); the old 1 GB
  limit and prompts are gone. MindSpin's whole library is under 40 MB.
- **Eviction:** in Safari, script-written storage (localStorage, IndexedDB, Cache Storage, the worker) is deleted after 7 days
  of Safari use without visiting the site. Home Screen apps are exempt from that 7-day rule. Under real storage pressure the
  system can still evict non-persistent data. This is why MindSpin never calls browser storage permanent and offers backups.
- **`navigator.storage.persist()`:** supported since Safari 17, but grants are at the browser's discretion and some versions
  report `false`. The Storage screen shows the actual answer.
- **Service worker:** runs only while the app is open or briefly after; no background downloads when MindSpin is closed.
  A download pauses when the app is left and must be resumed (Resume/Retry, or the next install skips what arrived).
- **Network type:** iOS does not expose it to web apps, so the Wi-Fi rule asks instead of guessing.
- **Audio:** Web Audio must be started by a tap (MindSpin already does); the Silent switch mutes web audio. Microphone
  (`getUserMedia`) works in Safari and in Home Screen apps on recent iOS; permission may be asked again after updates.
- **Motion:** `DeviceMotionEvent.requestPermission()` needs a tap; works offline.
- **Files:** import via the file picker works offline; export uses the share sheet (Save to Files) or a download.
- **Background:** audio stops when the app goes to the background (no background execution for web apps).

## Android (Chrome, installed web apps)

- Generous quota (a share of free disk); storage may be evicted under pressure unless `persist()` is granted (Chrome grants it
  readily to installed apps). Network type is exposed, so the Wi-Fi rule is automatic. Background Fetch exists but is not used
  (iOS has none; one behaviour for both).

## Native packaging (Capacitor), when it would be worth it

What it would add for offline reliability:
- Storage that the OS never evicts (app sandbox files), bundled starter library inside the app download.
- Background downloads (iOS `URLSession`, Android `WorkManager`), so a library download continues with the app closed.
- Reliable network-type detection; App Store / Play distribution and their billing.

What it costs: the App Store's cut (the founder dislikes it), review, a Mac + Xcode for iOS builds, a developer account.

Migration path, without rewriting the app: Capacitor wraps the same `index.html`. The platform layer is the seam:
`MSOFF` keeps its API; in a native build its storage backend switches from Cache Storage to the Filesystem plugin and its
downloader to a native background downloader. The manifest, packages, hashes, Storage screen and user-data rules stay as they
are. Recommended only when (a) App Store distribution is decided, or (b) phone testing shows eviction or interrupted large
downloads hurting real users. Not started: needs the founder's approval.
