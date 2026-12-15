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
| 18 | Pinball 3D (PINBALL3D.md): real 3D Nebula v3 table in three.js (lazy-loaded, flat fallback). 3 flippers, 5 bumpers round a spinning planet, 2 ramps with running light strips, orbit + spinner, Black Hole scoop, 5-bank + 3-bank, moving Comet, captive Moon ball, kickback, plunger, DMD, backglass in Jam, light shows, GI on the beat, camera that leans to the ball and shakes on big hits, quality that adapts to the phone | founder 14 Dec 22:00 | Tested (31/31 smoke, band PASS, physics bot 15 min: no stuck balls, all toys and missions reached); needs phone test (feel + frame rate) |
| — | Home wheel: remove the cross, Home bottom-left, Screen bottom-right, bigger wheel | 4 | Deferred: the cross holds Back/Fwd/Open/List/Shuffle (and FidgetSpin's drums). Needs founder choice of where Back goes before removing |
| 14 | My Library, phase 1 (Add.15): one versioned project format (`mindspin-project` v1, `device/library.js`), kept on the phone in IndexedDB (localStorage fallback), asks the browser to keep it. Loops (FidgetSpin), Soundtracks (any game's music layer) and Band takes (Motion Band), each with tracks (mute, solo, volume, remove), Undo/Redo, Restore original, Keep as original, Remix, Duplicate, Save as, Export file, Back up all, Add from a file (checked: unknown sounds dropped, names shown as text). Plays on its own from anywhere; Use loads into FidgetSpin, a game's music or Motion Band; FidgetSpin loops play inside games and game loops inside FidgetSpin. Old My Sounds copied in once, left untouched. Entry: FidgetSpin ♥ Save / My Sounds, game Music panel, Motion Band ♥, Settings | Add.15 | Tested (library_smoke 18 checks, full smoke 31/31, Kids 31/31, band PASS); needs phone test |
| 15 | Real instruments v2 (founder 14 Dec: "sounds like MIDI"): VSCO 2 CE (CC0) orchestra + Salamander grand (CC-BY) replace the General MIDI samples for piano, strings, violin, viola, cello, double bass (pizz `upright`, bowed `cbass`), harp, flute, oboe, clarinet, bassoon, horn (`brass`), trumpet, trombone, tuba, marimba; a note every 3-4 semitones, natural ring-out, shared hall reverb per output (`SAMPLES.hall`). FidgetSpin Piano/Marimba packs use them; new packs Orchestra, Concert grand, String quartet, Woodwinds, Concert harp (`orchestra.js`, appended so saved indices hold) | founder | Tested (17 instruments rendered and measured in tune); needs phone listen |
| 16 | Sound Studio phase 1 (`studio.js`, Sound shelf): import any song (bytes kept untouched in IndexedDB `audio`), waveform, tap to seek, drag to loop a section, speed, song volume, 27 instruments, 14 pads in any key major/minor, tracks recorded on the song clock, mute/solo/volume/remove, save/save as to My Library (kind `studio`), WAV export (offline render). No song = blank 16 s loop | Add.7, Add.15 | Tested (studio_smoke); needs phone test |
| 17 | Master Spinner phase 1 (`spinner.js`, Sound shelf): one modular part-tree engine (own angle, speed, friction per part, nested wheels), multi-touch, tap to stop one part, every notch a chord tone, master body changes the chord each quarter turn; layouts Tri, Orbit, Hex, Twin; sets Orchestra, String quartet, Woodwinds, Piano & harp; resistance; loop pedal in a drawer that fades while spinning; saves loops as Studio projects; alignment Easter egg | Add.11 | Tested (spinner_smoke, 4 layouts); needs phone test for feel |
| — | Studio phase 2: keep pitch when slowing, BPM/key detection, effects; voice/mic tracks; motion playing in Studio; gyroscope on the Master Spinner; more layouts; drum pads (check against no-percussion rule) | Add.7, Add.11 | Pending |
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
- Trial 116 published and live (batches 15-17: instruments, Studio, Master Spinner). New samples2/ copied to main. Full smoke 31/31, Kids 31/31, band, library, studio, spinner PASS.
- Trial 117 published: Master Spinner opens from FidgetSpin.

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

## Checkpoint 4 (session 2, 14 Dec, later)
Founder: leave the home wheel alone for now; do Studio + Master Spinner; sounds must be realistic, not MIDI. Done: batches 15-17.
Placement: Studio on the Sound shelf. Master Spinner lives in FidgetSpin (founder, 14 Dec 14:44): gold "Master Spinner" button first in the sound row; off the Sound shelf. (The top chip row had no room: a third chip clipped Resistance.)
Sample pipeline: VSCO octave names are one higher than scientific except solo violin and harp; pitch was measured on every file. Files and licences in docs/preview/samples2/ (the old set stays in samples/ so older previews and trials keep their sounds).
Known gaps: Studio speed changes pitch (like a record); exported project files don't carry the song; still Fluid R3: rhodes, choir, guitars, sax, vibes, organ, koto, kalimba, steel; synth drums unchanged.
Exact next action: founder's phone feedback on sound, Studio and spinner; then Studio phase 2 or more spinner layouts.

- 14 Dec evening: Pinball rebuilt from scratch as the flagship "Nebula" table (ramp, orbit, Black Hole scoop + 2-ball lock, drop bank, moving Comet, 3 bumpers, slings, top lanes + lane change + skill shot, missions x5, multiball + jackpots + hidden Supernova, ball save, bonus x, end-of-ball bonus, extra ball, tilt, plunger). Modes: Classic / Musical / Jam (side keys = flippers, hold = hold; score on the table display). Jam frame enabled for Pinball. Four pillars added to CLAUDE.md; AUDIT.md written.
- Trial 118 live: Pinball flagship on top of session 2's work (My Library, Studio, Master Spinner, orchestral samples). Full smoke 31/31 + band PASS on the combined build. CLAUDE.md on main got the four pillars inserted (its archive notes kept). Next: founder phone test of Pinball; then AUDIT.md backlog item 2 (worlds as data).
- 14 Dec night: Kids Mode retired for good (founder: one all-ages app). Addendum 5 is decided, not open. kids.js dormant (`on()` false, phones with it on go back to the normal wheel), Kids button and Settings entry removed, CLAUDE.md/AUDIT.md updated (three worlds, no Kids versions). Bowling's Farm/Space/Penguins worlds are now unreachable (ask the founder whether to offer them to everyone).
- 14 Dec 22:00: founder chose a REAL 3D Pinball rebuild (three.js, lazy-loaded). Plan and benchmarks in PINBALL3D.md. Next action: step 1 of that plan, in a fresh session.

- 15 Dec night: batch 18, Pinball 3D (see PINBALL3D.md status). Trial 119 = the 3D table.
- 15 Dec: batch 19 (branch `pinball-tables`), founder: more wow, keyboards in Jam, then tables 2+ (Rock Arena, Deep Ocean, Dragon Volcano, Neon City). Nebula pushed first: 7 bumpers (2 mini jets), shockwave rings, lightning between bumpers, 4 flasher domes, laser sweeps on big moments, ball trails, fireworks, light sweep after missions, chasing LED strip round the cabinet. Jam: toys play the player's keys (bumpers/planet chords, targets notes, ramps rising keys, Black Hole toggles a loop); keys played on the beat fill the Jam meter (12) for prizes (lanes/bonus, ball save, lock, kickback, 50k). Trial 120. Next: a table format so Rock Arena, Deep Ocean, Dragon Volcano, Neon City are each their own layout, toys and look.
- 15 Dec: batch 20 (branch `pinball-tables`): four new tables on one table format (`device/games/pintables.js`, data only): Rock Arena (4 flippers incl. upper-left at the left orbit, 8 drum bumpers, vinyl record toy, Mosh Pit scoop top-right, vertical 4-bank, stage spotlights + crowd flashes, guitar/brass/piano/double bass, rock groove), Deep Ocean (3 flippers incl. a low upper-left fed by the orbit, 9 jellyfish bumpers in two groups, clam + pearl, centre Whirlpool ramp, caustic light + bubbles, harp/marimba/nylon/cello, bossa), Dragon Volcano (4 flippers incl. two mid flippers, 7 lava-rock bumpers with flames, dragon egg, centre captive gem, lava glow + embers, trombone/strings/koto/tuba, maqsum), Neon City (4 flippers incl. a top-left mini, 8 neon-ring bumpers in two groups, rotating billboard, centre-top Subway scoop, vertical 5-bank, traffic lights streaming along the ramps, rhodes/sax/piano/bass, house). Tables picked like worlds (start card, or the bar before the first launch). Each passed the physics bot (no stuck balls, missions progress). 131-155 draw calls. Trial 121.
