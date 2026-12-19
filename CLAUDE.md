# MindSpin: working notes for Claude

Read this first in every session. It holds the founder's standing rules, how the project is built and tested, and the quality bar.
The plan we work from is the "MindSpin: Version 1 Plan" doc (https://claude.ai/artifact/7jerxxGNgMUdzgTm1xp8Lj).

## What MindSpin is now (since December 2026)

A pocket toy box played by **moving the phone**, like a Wii remote: motion games, fidget spinners and instruments on an
iPod-style wheel, for every age (kids, adults, seniors). One fair price, no ads, no tracking.

- **Entertainment first.** Anything that can't be played by moving or touching the phone doesn't belong on the home wheel.
- The old content wheels (ArtSpin, DogSpin, animals, science…) are **archived, not deleted**: Settings > Learning wheels shows
  them. Never delete their code or content.
- Home wheel: FidgetSpin, Sound (Motion Band), and the games in Arcade, Carnival, Sports, Ride, Outdoors (`ENT` in `device/band.js`).
- **One app for every age, no Kids Mode** (founder, 14 Dec 2026). MindSpin has no adult content, no chat between players, no ads and
  no buy-ins, so there is no separate children's version: difficulty (Easy/Normal/Hard) does that job. Kids Mode is switched off for good
  (`device/kids.js` is dormant, its buttons removed). Never build Kids versions or Kids worlds, and don't raise it again as a question.
- The founder works from an **iPhone**. It must be a phone app; on a computer the site is just a pointer to the phone.

## Offline-first platform (since 16 Dec 2026, branch `offline-first`)

MindSpin works with no connection once installed. The standard, for every game and every future contribution, is in
`platform/offline/` (start with its README). In short: a service worker (`device/offline/sw.js`) serves the console page and
every file listed in the hashed manifest (`assets.json`, written by `device/offline/make.py` at build time); `MSOFF`
(`device/offline/offline.js`) installs/removes/updates packages (games, instruments, shared libraries); `MSSTORE` is the
Storage screen (Settings › Storage & downloads); `MSENT` is the offline subscription pass. Rules: games load files by URL and
never manage caches; nothing from other sites at runtime (fonts are self-hosted); user data (`ms_*`, the `mindspin` database)
is never touched by the platform. Test: `python3 tests/offline/acceptance.py chromium` and `… webkit`.

## Publishing a beta (permanent release requirement, founder 18 Dec 2026)

Every beta goes to https://themindspin.com/preview/next/ (never another URL) with **one command**, from the newest approved
branch, after its work is committed:

```bash
python3 tools/release_beta.py "What this release brings, in plain words"
```

It checks the build is cumulative (no approved branch's work missing), builds with fresh manifest, fingerprints and
service-worker version, runs the offline acceptance test, the **beta upgrade test** (`tests/offline/upgrade_beta.py`: the live beta
upgraded in place, user data kept, then the upgraded games played offline, a mid-game deploy that must wait, a broken deploy
that must be rejected) and the games smoke test, publishes trial N + its archive copy, and confirms the live build by hash.
Never publish by hand, never skip a failing test. The ten requirements and how each is met: `platform/offline/releases.md`.
Settings › Storage & downloads › More › "This version" is what testers see. Report the exact build, its contents and the
test results to the founder. Private/public repository separation is **not in place yet** (founder's GitHub step; see releases.md).

## No instructions, no score lists (founder, 16 Dec 2026, firm)

MindSpin is a fidget spinner: it doesn't come with instructions. You learn by exploring. So: **no "How to play", no
instruction text on any screen, no My scores, no Top 10, no score history.** A game's own live score while playing is fine.
Every game starts the same way: Select on the wheel opens one start screen with a picture of the game and big choices only
(Play or Jam, version, Easy / Normal / Hard, Play with motion / Play with touch), remembered for next time. Home is the mini
MindSpin wheel in the top-left corner of every game screen, reacting on first touch; its hit area grows only into the corner,
never into the play keys. Built for a 6-year-old and a 70-year-old alike: if it needs explaining, simplify it.

## Founder's standing rules

1. **Preview first.** All work goes to `/preview` (themindspin.com/preview). The live site (`docs/index.html`) is never changed
   unless the founder says so; after every build run `git checkout docs/index.html`.
2. **Propose before reshaping what's live.** Anything that visibly changes the live site (behaviour, data, UI): investigate,
   propose the specific scoped change, get an explicit yes. Preview work the founder asked for can go ahead.
3. **Pursuit of excellence.** No shortcuts, no minimal builds because of how a request was worded. Built in-house, cheaply.
4. **Never send emails.** Drafts only; the founder sends.
5. **Ask every time** before using computer-use / desktop control. Close any browser tabs opened by automation when done.
6. **Motion is the default** in every game, every time (never remember "touch" as the last mode); touch must always work too.
   A visible Motion | Touch switch and a ⟲ re-level button stay on screen.
   In Jam, the keyboard button in the top bar slides the frame keys away for every game (`STAGE.slide()`, stored `jam_slide`).
   Exception (founder, 15 Dec): Pinball is touch-only (`touchOnly: true` on the game hides the Motion | Touch switch) until a motion
   control earns its place (e.g. twist to flip).
7. Never remove an established feature or redesign an approved component without the founder's say-so.
8. Write for the founder in plain words: what changed and what to try on the phone, not code talk.
9. **Fine-tuning mode (since 9 Dec 2026).** Change only what the founder asked for in that message. Touch nothing else, even
   to "improve" it: what works stays exactly as it is. If another change seems needed, propose it and wait for a yes.

## Build and run

```bash
python3 device/build.py --web --preview      # builds docs/preview/index.html (also writes docs/index.html: undo that next)
python3 device/build.py --web --preview --trial   # a trial: docs/preview/next/ (+ its sw.js, assets.json), sharing /preview/'s files
git checkout docs/index.html                  # never ship a change to the live site by accident
cd docs && python3 -m http.server 8766        # then http://localhost:8766/preview/
```

The app is one self-contained page. `device/build.py` inlines, in order: the content files, the engine (`device/engine.js`,
with `beats.js` inside it), then the preview modules: `dogspin.js`, the games, `sound2.js`, `spins.js`, `buildadog.js`,
`watch.js`, `stories.js`, `band.js`, `kids.js`, `orchestra.js`, `library.js`, `studio.js`, `spinner.js`. They all share the engine's scope (`AC`, `tone`, `hiss`, `KIT`, `NODES`,
`store`, `toast`, `fillRings`…).

## Where things are

| Path | What |
| --- | --- |
| `device/engine.js` | The wheel, rings, navigation, sound engine, FidgetSpin, loop pedal, volume mixer, settings |
| `device/games/` | **One file per game.** `core.js` (motion, sounds, drawing helpers, opens the `GAMES` block), then each game, `road.js` (the shared arcade 3D road), and `wheel.js` (the game list, icons, menus, scores; closes the block). `ORDER.txt` is the join order |
| `device/band.js` | Motion Band (Sound shelf) and `ENT`, the entertainment home wheel and Shuffle |
| `device/kids.js` | Retired Kids Mode (dormant since 14 Dec 2026: `KIDS_ON()` is always false). Don't build on it |
| `device/samples.js` | Real recorded instruments (`SAMPLES`): orchestra from VSCO 2 CE, Salamander grand, the rest Fluid R3; hall reverb. Files in `docs/preview/samples2/<inst>/<midi>.mp3` (`samples/` is the old set, kept for older trials), credits beside them |
| `device/orchestra.js` | FidgetSpin's orchestral sound packs (appended to `PACKS`, never inserted, so saved indices hold) |
| `device/library.js` | My Library (`MSLIB`): the one project format, IndexedDB `projects` + `audio` (imported songs, untouched) |
| `device/studio.js` | Sound Studio (`STUDIO`, Sound shelf): songs, sections, pads, tracks, WAV export |
| `device/spinner.js` | Master Spinner (`SPIN`, opens from the Master chip in FidgetSpin): modular multi-part spinner engine and its layouts |
| `device/games/xp.js` | **FidgetSpin experiences kit** (`XP`, phase one 18 Dec 2026): the collection registry the wheel reads (Classic, Multi-mechanism, Kaleidoscopes visible; Instruments, Nature, Architecture, Sports, Cosmos hidden until they hold a ready experience), shared quality governor, motion profiles, touch → notes, photo layers, particles, springs. Guide: `platform/fidget/README.md` |
| `device/spinnav.js` | FidgetSpin › collection › experience on the MindSpin wheel |
| `device/games/kscope.js` (Instrument editions) | **FidgetSpin › Instruments** (founder, 18 Dec 2026): eighteen editions of the original Kaleidoscope, same engine, mirrors, touch, zoom, music and loop, with the founder's artwork in the object chamber (`docs/preview/xp/instruments/k-<id>.jpg`, credits.json) and each instrument's own sound (`vc`, or `perc` for the drum editions). One shared scene (`ART_SCENE`) for all; `artMap` follows the shader's steps so a finger plays the piece of the picture it sees. A new edition is one line in the editions list + its picture. Miniatures: `device/make_edition_icons.py` |
| `device/games/inst.js`, `inst_*.js` | Trial 151's separate instruments: **rejected by the founder** (18 Dec 2026), kept in the code, off the wheel. Don't build on them |
| `device/games/voices.js` | Tuned drum and electronic kit voices (`tk_*`, `xs_*`) and `VX.hold`, held notes shaped live (bow, breath, slide, bend) |
| `docs/preview/xp/<collection>/` | a collection's pictures/sounds, each listed in `credits.json` (source, licence, use); see `platform/offline/collections.md` |
| `device/games/pintables.js` | Pinball's five tables as data (`PINTABLES`): walls, flippers, bumpers, toys, ramps, words, music, look. A new table is a new entry here |
| `device/games/pinball3d.js` | Pinball's 3D picture (`PIN3D`): three.js scene, materials, lights, bloom, camera, quality that follows the phone. Presentation only; the table, rules and physics stay in `pinball.js` |
| `device/games/pinrock.js`, `pinrock3d.js` | Rock Arena, the flagship table: its own engine (levels, riser, rotating stage, 8-stage concert) and its own 3D scene on PIN3D's renderer. `pinball.js` delegates to it when `PINTABLES[i].engine === 'rock'` |
| `device/games/pinpro.js`, `pinpro3d.js` | The Pinball Collection engine (`PINPRO`) and its 3D builder (`PINPRO3D`): one physics/rules/music/DMD engine and a component kit (bumpers, banks, standups, spinners, ramps, saucers, wormholes, gravity wells, magnets, boost strips, one-way gates, moving targets, rotors, a raised level with pegs and slots). `pinball.js` delegates to it when `PINTABLES[i].engine === 'pro'`. Rock Arena keeps its own engine |
| `device/games/pt_<id>.js` | One Collection table each: `nebula`, `neon` (Neon Overdrive), `space` (Space Command), `reactor` (Orbital Reactor), `midnight` (Midnight Arcade), `carnival` (Carnival of Sound): geometry, missions, rules, sounds, playfield art and its own 3D set pieces. A new table = a new `pt_` file + a `PINTABLES` entry + its line in `ORDER.txt` |
| `docs/preview/lib/three.module.min.js` | three.js r187 (MIT) + the add-ons Pinball uses, one ES module, loaded only when Pinball opens. How to rebuild it: `tools/three/README.md` |
| `device/style2.css` | Preview styles |
| `tests/preview/` | Smoke tests (below) |

### Adding a game

1. Create `device/games/<id>.js` with `const <id> = (() => { … return g; })();`, modelled on a recent one (`rocket.js`, `tour.js`).
   A game object has: `id, n, hue, ic, line, tag, how: { touch, motion }, best: { fmt, better }` (or `modes: [...]`), and
   `start, step(dt), draw(c)`, optional `down/move/up` (touch), `flick(pk)` (motion fling), `lay` (resize), `test` (for scripts).
   End with `G.end({ head, sub, score })`. Difficulty is `G.diff` (0 Easy, 1 Normal, 2 Hard); mode is `G.gm`.
2. Add its file name to `ORDER.txt` (before `road.js` if it doesn't use the road, after it if it does), add it to `LIST` in
   `wheel.js`, add a 24×24 stroked icon to the `P` icons there, and put it in a section in `ENT` (`device/band.js`).
3. Motion: `MO.tx`/`MO.ty` are tilt (−1..1, ±24° full scale), `MO.px`/`MO.py` the pointer (reaches the edges at ~15°).
   Smooth anything the player aims with (see Archery): raw tilt makes sights jitter.

## Testing (WebKit = the iPhone's engine)

```bash
python3 -m playwright install webkit          # once per machine
python3 tests/preview/games_smoke.py          # every game: on the wheel, opens, plays by motion and touch, no errors (~2 min)
python3 tests/preview/band_smoke.py           # home wheel, Motion Band recording and snapping, FidgetSpin mixer
python3 tests/preview/library_smoke.py        # My Library: migration, save/load everywhere, tracks, versions, import checks
python3 tests/preview/studio_smoke.py         # instruments in tune, Studio import/loop/record/save/WAV export
python3 tests/preview/spinner_smoke.py        # Master Spinner: every layout, multi-touch, loop, save
python3 tests/preview/pinball_sim.py 600     # Pinball physics: a flipper bot plays 10 minutes fast; reports every toy reached, stuck balls, missions
python3 tests/preview/rock_sim.py 600 0 0 1 0   # Rock Arena: secs, mode, ball (0 std, 1 large), difficulty, start stage; every toy, level, stage, stuck ball
python3 tests/preview/pro_sim.py neon 600       # a Collection table: table id, secs, mode, ball (0/1), difficulty, mission; every event, drains by route, stuck/escaped balls
python3 tests/preview/rock_toggle.py          # Rock Arena: keyboard hidden/shown and screen rotated mid-ball with a recorded loop; nothing resets or stops
python3 tests/offline/upgrade_beta.py webkit   # the live beta upgraded in place to this build, then played offline (part of every release)
python3 tests/preview/loop_meter.py           # Pinball Jam: each of the 16 loop circles alone must be clearly heard on the app's output
python3 tests/preview/fidget_foundation.py   # FidgetSpin: registry, all 18 kaleidoscopes one by one (sharp, never black, zoom-out worlds), quality, loop, latch, kit
python3 tests/preview/kscope_smoke.py         # Kaleidoscope: touch, notes, keyboard, panel, Home
python3 tests/preview/kscope_editions.py     # the 18 Instrument editions one by one: artwork loads, touch lands on the picture it sees (vs the rendered pixels), screen full at every zoom, own sound, taps, hold, drag, two fingers
python3 tests/preview/spinnav_smoke.py        # FidgetSpin on the wheel: families, 18 kaleidoscopes on both rings, 18 instruments, Home back to the spot
```

`tests/preview/motion_mock.js` fakes the sensors: `__ori(beta, gamma)`, `__mot(alpha, beta, gamma)`, and tilt offsets
`window.__tb` / `__tg`. Test hooks: `window.__as` (wheel), `__gx` (games, each game's `g.test`), `__band`.
Tests prove nothing crashes; only the founder's phone proves how it feels, so say so and ask.

## Permanent quality standard (founder, 14 Dec 2026; applies to every game)

MindSpin pursues excellence, not minimum viable products. Fewer games, more depth, exceptional execution.
A game is complete only when it passes all four pillars:
1. **Visual Excellence:** professional graphics, a consistent art direction, polished animation, attention to detail. Looks impressive in a still screenshot.
2. **Gameplay Excellence:** responsive controls, engaging mechanics, real depth, originality, progression, replay value.
3. **Musical Excellence:** in every compatible game, real musical interaction in key and on the beat, creative freedom, pleasing to anyone. Never only sound effects.
4. **Integration Excellence:** play, music, motion and interface work as one activity.

Rules:
- Working is the starting point, not the finish line. A tech demo is not a finished product; loading and basic mechanics do not make a game complete.
- Never put the number of games ahead of their quality.
- Never drop established MindSpin features quietly.
- Never ship primitive graphics or placeholder scenery as final.
- Never swap real musical integration for surface sound effects.
- Never duplicate an existing engine.
- Every compatible arcade game uses the established Jam frame (stage.js/frame.js). Any exception must be justified in writing (see `NO` in stage.js).
- Name technical limits openly; never hide them behind reduced features or lower standards.
- Before calling something done: look at it at phone size in every mode, test physics and controls, test Jam, and say plainly what still needs the founder's iPhone.
- The catalog audit and backlog are in `AUDIT.md`. The flagship pattern is Pinball (`device/games/pinball.js`): one engine, Classic / Musical / Jam, keys doubling as controls through `G.cur.onKey` and `STAGE.held()`.
- 3D games: three.js is vendored in `docs/preview/lib/` and loaded on demand (dynamic `import()`), never in the main page. Physics stays 2D on the game's plane; 3D is presentation, with a flat fallback if WebGL can't start. Free the WebGL buffers when the game closes (iPhones cap total canvas memory).

## The quality bar (every game, before it counts as done)

Every game comes in three worlds the player picks: **Sunlit**, **Neon** and **Toy Box**. The reference is Bowling
(`docs/preview/bowling-looks/`, themindspin.com/preview/bowling-looks/). (Bowling also has Farm, Space and Penguins worlds from the
retired Kids Mode; they are no longer reachable. Whether to offer them to everyone is the founder's call.)


Looks finished in all three MindSpin worlds · alive (animation on every hit, miss, score) · its own sounds, switchable off ·
clear in 3 seconds, no words needed · Easy winnable by a child or a grandparent, Hard still hard · motion and touch both good ·
big and readable at arm's length · smooth on an older iPhone · fun to watch over someone's shoulder · tested by the founder.

## Git

- Small fixes and features the founder asked for: commit to `main` and push (`git -c push.negotiate=true push -q origin main`);
  the preview updates in a minute or two.
- **Bigger changes** (a game's visual overhaul, a new engine piece, restructuring): work on a branch (`git checkout -b <topic>`),
  run the smoke tests, show the founder, merge to `main` only after a yes, or when the founder already asked for exactly that.
- Commit messages say what changed in plain words. End them with the attribution lines the session provides.
