# Local storage and user-data protection

## Where things are kept

| What | Where | Written by |
| --- | --- | --- |
| Scores, settings, preferences, game choices, loop pedal sounds | localStorage `ms_*` | the engine (`store.set`) |
| Projects: loops, soundtracks, band takes, Studio projects (multitrack, tempo, mixing, undo history) | IndexedDB `mindspin` › `projects` | My Library (`device/library.js`) |
| Imported songs, byte for byte as imported | IndexedDB `mindspin` › `audio` | My Library |
| Offline platform settings | localStorage `ms_off_*` (wanted packages, Wi-Fi only, first-run offer) | MSOFF |
| Subscription pass | localStorage `ms_ent_*` | MSENT |

All music generation, effects, looping, mixing, playback, recording and WAV export already ran on the phone
(Web Audio, `device/samples.js`, `studio.js`); nothing in that path calls a server. This initiative changed none of it.

## The rules

- Nothing in `device/offline/` deletes or rewrites user data. Remove, Clear downloads, updates, rollbacks and the emergency
  switch only touch the `ms-*` caches.
- The Storage screen shows "Your music" apart from replaceable game files and says it is never removed to make room.
- Updating the console can't invalidate a project: the project format is versioned (`format`, `version`) and My Library
  migrates old projects on load (existing behaviour).
- `navigator.storage.persist()` is requested on the first download and on every save (My Library already did); the screen says
  honestly whether the browser agreed.

## Backup and restore

Storage › Your music › **Back up everything** makes one standard `.zip` (stored, opens anywhere):
`mindspin-backup.json` (what's inside), `settings.json` (every `ms_*` key), `projects.json` (the My Library backup format,
so My Library's own "Add from a file" can read it too), `songs.json` + `songs/<id>.bin` (imported songs, untouched).
On iPhone it goes to the share sheet (Save to Files, iCloud Drive…); elsewhere it downloads.

**Restore a backup** adds what's missing and never overwrites: projects and songs whose id isn't on the phone go in; a setting
is restored only if the phone has none. Tested: back up, wipe the projects, restore, the project is back.

My Library's existing "Back up all" / "Add from a file" (projects only, `.mindspin.json`) still work as before.

## Cloud sync

Not built, not required. A future optional sync would back up the same three stores; the zip format above is the interchange.
