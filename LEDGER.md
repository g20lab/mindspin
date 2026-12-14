# MindSpin development ledger (Monday queue, authorized 14 Dec 2026 12:34)

Full requests: QUEUE.md (authoritative). Branch: `monday-queue` (from `home-pictures`, trial 112 = baseline).
Statuses: Pending · In progress · Implemented · Tested (smoke) · Needs phone test · Blocked · Deferred.
Smoke tests prove nothing crashes; feel is only proven on the founder's iPhone.

## Decisions taken on my own (reversible; founder can overrule)
- Percussion: the standing rule (no drum clicks in loops/effects/held buttons) still holds. Drum sounds only where the founder asked for them explicitly in a game (Reflex Grid pads).
- Kids Mode: not deleted. Hidden/archived later like the Learning wheels, never removed (rule 7).
- Pricing (one-time vs $9.99/yr) and session length: not decided by me; only configurable settings built.
- Paid services, accounts, servers, payments, repo privacy: blocked on founder (money/credentials).

## Batches
| # | Batch | Queue refs | Status |
|---|---|---|---|
| 0 | Baseline branch, queue + ledger committed | 10, 11 | Implemented |
| 1 | Rocket Landing: 3 modes (Barge with painted target bands + soft-touch bonus; Tower Catch; Parachute over 5 drop zones), new booster/smoke/splash art, one shared descent engine | Add.3 | Tested (smoke + scripted catch/jump); needs phone test |
| 2 | Racing: car moves up/down the road with tilt (shared `RD.lead` in road.js; Grand Prix, Highway, Cruise; not Jam/Joyride) | 3.1 | Tested (smoke + screenshot); needs phone test |
| 3 | Star Blaster Jam: every key fires (left aim, right twin, chord fan, stair = laser, effect = pulse ring); held keys fire on the beat; shoot top loop circles to toggle; falling musical prizes (solo, run, strings swell, triple); hidden Nova (both thumbs) and climbing-notes triple. Hook `G.cur.onKey` + `STAGE.held()` in stage.js for reuse by other shooters | Add.2 | Tested (scripted + screenshot); needs phone test |
| 4 | Musical Reflex Grid: new mode 'Reflex' in Keyboard, on the Hexagons; one or two glowing targets, speed+accuracy score, streak brings in beat layers, misses still play; 60/45/40 s rounds | Add.12 | Tested (scripted 38 hits, screenshot); needs phone test. Gap: score HUD overlaps the top control row |
| 6 | River Hop (new, Arcade shelf): logs, lily pads (sinking pads on Hard), rest bank, 5 flowers; tap/flick to hop, swipe sideways/back, tilt walks along a log; each landing a rising note, flower = harp chord; Easy = no lives, 2-min clock, big pads | 5.7 | Tested (smoke + auto-play); needs phone test. Missing: six worlds, home-screen picture, Jam frame not checked |
| 7 | Horseshoes (new, Outdoors shelf): sand pit + stake, 10 shoes, ringer 3 / close 1, skid on landing, clang, harp chord on ringers; same aim+flick/swipe as Ring Toss | 5.9 | Tested (smoke + scripted throws + screenshot); needs phone test |
| 8 | Pinball (new, Arcade shelf): one table engine (walls, flippers with real swing, 3 pop bumpers, slingshots, 4 rollover lanes -> bonus x, 3 targets -> extra ball, launch lane + one-way gate, ball save, tilt). Modes Classic / Musical (bumpers chords, slings bass, targets scale, lanes run, flippers soft notes) / Zen (gate, never drains) | 5.8, Add.4 | Tested (smoke + bot play + screenshot); needs phone test for feel. Not yet: ramps, multiball, more tables |
| 9 | Bumper Karts (new mode in Car Racing): Grand Prix track, karts (new `kartSprite` in road.js), bumps nudge sideways and barely slow you, ram from behind shoves the rival ahead; uses room-to-move | 5.3 | Tested (smoke + screenshot); needs phone test |
| 10 | Free-play session timer: one shared timer in wheel.js (`SESS`), counts only during play, 10 s warning, closes to the wheel; `sess_len` (0 = off, default), per-game `SESS_OVR`, `paid` = unlimited; test with `__gx.session(90)` | Add.1 | Tested (script). Not built: settings switch, payment check, measurement (founder decisions) |
| 11 | Melody Roll v1: Car Racing mode on Joyride's musical road with a rolling steel ball (`ballSprite`) | Add.6, 5.2 | Tested (smoke + screenshot); needs phone test. Not yet: ramps, jumps, tunnels, branches, own modes, own wheel entry |
| 12 | Meteor Storm Jam: keys fire (left aim, right backwards, chord fan, stair ring 8, effect ring 16) via the shared onKey hook | 5.6 | Smoke-tested; needs phone test |
| 13 | Luge v1: Car Racing mode, an all-downhill ice run (new ice theme, `sledSprite`), gravity sets the speed, walls cost time, timed one-run score. Not yet: bobsled, musical version, banking camera | 5.4 | Tested (smoke + screenshot); needs phone test |
| — | Home wheel: remove the cross, Home bottom-left, Screen bottom-right, bigger wheel | 4 | Deferred: the cross holds Back/Fwd/Open/List/Shuffle (and FidgetSpin's drums). Needs founder choice of where Back goes before removing |
| 14 | My Library, phase 1 (Add.15): one versioned project format (`mindspin-project` v1, `device/library.js`), kept on the phone in IndexedDB (localStorage fallback), asks the browser to keep it. Loops (FidgetSpin), Soundtracks (any game's music layer) and Band takes (Motion Band), each with tracks (mute, solo, volume, remove), Undo/Redo, Restore original, Keep as original, Remix, Duplicate, Save as, Export file, Back up all, Add from a file (checked: unknown sounds dropped, names shown as text). Plays on its own from anywhere; Use loads into FidgetSpin, a game's music or Motion Band; FidgetSpin loops play inside games and game loops inside FidgetSpin. Old My Sounds copied in once, left untouched. Entry: FidgetSpin ♥ Save / My Sounds, game Music panel, Motion Band ♥, Settings | Add.15 | Tested (library_smoke 18 checks, full smoke 31/31, Kids 31/31, band PASS); needs phone test |
| — | Studio phase 1 (import MP3/WAV, waveforms, WAV export), recorded audio/voice tracks, Keyboards/Instruments/Presets categories, sharing + referral link | Add.7, Add.15 | Pending (builds on batch 14) |
| — | Kids Mode -> one all-ages app; Expert difficulty | Add.5 | Deferred: 3 open questions in QUEUE.md (archive Kids Mode? keep kids worlds? Expert everywhere) |
| — | Chutes & Grooves, CoasterSpin, Bobsled, Baja + vehicle select, two-wheel racing family, Golf range, Master spinner, Tag/Keep-Away | many | Pending |
| — | Accounts, referrals, payments, marketplace, SDK, AI stems, COPPA | Add.13, 14 | Blocked (needs founder: money/credentials/legal) |

## Log
- B1 rocket.js rewritten around one descent engine; Barge steering/fall unchanged. Music on landings deferred (MUS API needs a look).
- B2 known gap: cars between camera and a pushed-ahead player draw under it (draw order). Cycling (tour.js) can use RD.lead when it is rebuilt.
- Trial 113 published (themindspin.com/preview/next/, archived) with batches 1-8; home pictures added for river, shoes, pinball. Full smoke 31/31 + band PASS before publishing.

## Checkpoint (for a fresh session)
Branch `monday-queue` holds all work; `main` has only the trial copy. Build: `python3 device/build.py --web --preview && git checkout docs/index.html`.
Trial publish: see CLAUDE.md on main + summary (copy build to docs/preview/next with `<base href="../">`, archive_trials.py, push main).
New hooks: `G.cur.onKey(k, slid)` (stage.js play), `STAGE.held()`, `RD.lead()/RD.LEADZ` (road.js), grid.js `REFLEX()` mode 2.
Next action: pick the next Pending batch below.
- Trial 114 published and live (batches 9-13). Full smoke 31/31, Kids 31/31, band PASS.
- Trial 115 published and live (batch 14, My Library). Full smoke 31/31, Kids 31/31, band PASS, library PASS.

## Checkpoint 2 (end of session 1, 14 Dec)
Done: batches 0-13 above (branch `monday-queue`, pushed). Not merged to main (bigger changes: founder looks first).
Remaining, in suggested order: (1) home wheel once Back's place is decided; (2) local library + project format (IndexedDB) and Studio phase 1;
(3) Master spinner system; (4) Chutes & Grooves; (5) CoasterSpin; (6) Golf driving range; (7) Baja + vehicle select + two-wheel family;
(8) Tag/Keep-Away; (9) Rocket landing music; (10) kids -> all-ages once questions answered. Blocked: accounts, payments, referrals, marketplace, SDK.
Known gaps: race draw order when pushed ahead; Reflex HUD overlaps top row; new games lack the six worlds and Kids versions.
Exact next action: read QUEUE.md Add.15 + engine.js loop pedal storage (`L.ev`), design the IndexedDB library.

## Checkpoint 3 (session 2, 14 Dec)
Done: batch 14 (My Library phase 1). Format notes: a project keeps the engine's own recording untouched in `data.fidget` / `data.mus` (MUS.snapshot, loop events now keep their layer `l`) / `data.band`; `tracks` are the layers; `master` = the original; `hist`/`redo` = 15 steps (not exported). Test hook `window.__lib`. music.js loop player also plays FidgetSpin ring sounds (`e.p`).
Known gaps: band takes only load into Motion Band (its voices aren't the shared kit); a game soundtrack's beat/riffs only come back in games (FidgetSpin gets its loop); Save as uses the phone's name prompt.
Exact next action: (1) home wheel once Back's place is decided; else Studio phase 1 (Add.7) on top of My Library, or the Master spinner system (Add.11, P1).
