# FidgetSpin experiences: the foundation (phase one, 18 Dec 2026)

FidgetSpin › collection › experience, all chosen on the MindSpin wheel. Experiences have no scores, goals, timers, winners
or losers: they are for exploring, relaxing and making music.

| Collection | Status | Where |
| --- | --- | --- |
| Classic | playable | the original programmable FidgetSpin (`device/engine.js`) |
| Multi-mechanism | playable | Master Spinner (`device/spinner.js`) |
| Kaleidoscopes | playable, 18 looks | `device/games/kscope.js` |
| Instruments | playable, 18 instruments (trial 151) | `device/games/inst.js` (runtime) + `inst_perc.js`, `inst_keys.js`, `inst_strings.js`, `inst_winds.js`, `inst_brass.js`, `inst_elec.js`; voices in `device/games/voices.js` |
| Nature | hidden | 18 to build |
| Architecture | hidden | 18 to build |
| Sports | hidden | 18 to build |
| Cosmos | hidden | 18 to build |

## The pieces

- **Registry** (`XP.collection`, `XP.experience`, `XP.visible`, in `device/games/xp.js`). The wheel (`device/spinnav.js`)
  reads it: Select FidgetSpin → collections on the outer ring, experiences of the highlighted collection on the inner ring,
  Select launches. A collection appears only when it holds a ready experience, so an unfinished one never shows. Adding an
  experience never touches the wheel or the engine.
- **Host.** Experiences run in the games host (`device/games/wheel.js`) like the Kaleidoscope: Home (mini wheel, top left)
  goes back to the same spot on the wheel; the music panel, loop pedal, My Library and Jam keyboard skins come for free.
  Set `offWheel: true` (not on a game shelf), `music: 'always'`, `multi: true` for multi-touch, `bare: true` for full screen.
- **Quality** (`XP.quality(key)`). Starts at the phone's native resolution (or what this phone settled on for that experience
  last time), steps down only after two slow windows in a row, recovers carefully, remembered per experience. Call
  `q.frame(dt)` once per drawn frame; resize the canvas when it returns true.
- **Motion** (`XP.motion(profile)`): `rotation`, `gravity`, `wind`, `perspective`, `light`, `fold`. Smoothed, re-levelled,
  dead-zoned; returns to neutral when motion is off or refused, so touch-only play always works. Ask permission from a tap
  (`m.ask(cb)`), never on opening.
- **Touch → notes** (`XP.voicer`): one note per element entered, no machine-gun retriggers, release on lift or cancel.
  Play notes through `MUS` (`MUS.hit`, `MUS.chord`, `MUS.riff` for held notes) so they are in key, on the beat when a beat
  runs, recorded by the loop pedal and saved to My Library.
- **Pictures with depth** (`XP.layers`): photographic or painted layers, parallax from motion/touch, zoom per layer, lazy
  loading, credits kept beside each. For WebGL, load the same files as textures.
- **Particles** (`XP.particles(n)`, a fixed pool) and **springs** (`XP.springs()`, points + springs + gravity).
- **Assets and credits**: `docs/preview/xp/<collection>/` with `credits.json` (source, licence, use) for every file; see
  `platform/offline/collections.md`. Big photographs never download by themselves.

## Expanding worlds (zoom)

Zooming out must reveal more of the world, never shrink one object into an empty screen; zooming in reveals detail. Keep the
home view exactly as designed and let the world appear past it, in the experience's own way. The Kaleidoscopes show the
patterns (`device/games/kscope.js`, GLSL helpers `Whex`, `Wfield`, `Wrose`): a garden of flowers (Organic), a pond of lotuses
(Electric Lotus), shoals in the deep (Abyss), a fractal rosette (Crystal Bloom), a lattice of linked orreries (Orrery), a wall
of rose windows (Cathedral Glass), an ever-growing Flower of Life (Sacred Geometry), echoing rings of aurora (Aurora). New
pieces come into view continuously as the zoom changes (no popping), and newly revealed elements stay playable.

## Adding the 18 Instruments (next phase): a short guide

1. **One file per family of instruments**, e.g. `device/games/inst_ribbons.js`, holding an engine and its variations as data
   (like the Kaleidoscope's looks). Add it to `device/games/ORDER.txt` after `xp.js`. Reuse Joyride's moving playable road
   (`road.js`, `race.js`) where an instrument is a moving landscape. Don't duplicate an engine.
2. **Register each instrument:**
   ```js
   XP.experience('instruments', { id: 'ribbons', n: 'Ribbons', hue: '#ffb86b', pics: ['shots/fidget-i-ribbons.jpg'],
     ready: true, open: () => { INST.setLook('ribbons'); GAMES.open('inst', { direct: true }); } });
   ```
   The Instruments collection appears on the wheel by itself with its first ready instrument.
3. **Game object** for the host: `id, n, offWheel: true, music: 'always', multi: true, bare: true`, `start/stop`,
   `step(dt)`, `draw(c)`, `down/move/up` and `down2/move2/up2` (multi-touch), `lay`, `test`. `stop()` frees WebGL, layers,
   timers and held notes.
4. **Its own musical model.** A drum instrument plays hits on touch (velocity from speed), a flute sustains while held and
   bends with motion, strings pluck on entering and bow on dragging, a pad holds chords. Use `XP.voicer` for entering
   elements and `MUS.riff` for anything held; every hold can lock on (hold-to-latch) and is let go by touching it again.
   Real recorded instruments (`SAMPLES`, lower and deeper registers), harmonic loops, no drum-click effects.
5. **Its own motion profile** from `XP.motion`, never the same mapping for every instrument; touch-only must stay complete.
6. **Quality**: `XP.quality('inst_' + id)`; free WebGL on close (iPhones cap canvas memory).
7. **Zoom**: home view designed first; zooming out reveals a wider playable landscape, zooming in finer detail.
8. **Pictures/sounds** in `docs/preview/xp/instruments/` with `credits.json` entries.
9. **Tests**: extend `tests/preview/fidget_foundation.py` (opens from the wheel, draws, native resolution, zoom-out shows more,
   multi-touch notes, loop record/play/clear, latch and release, no sound after Home) and run the release checks.
10. **Miniature for the wheel**: a phone-size picture saved as `docs/preview/shots/fidget-i-<id>.jpg` (see
    `device/make_kscope_icons.py`).

## Instruments (trial 151): how they are built

- **One runtime, eighteen definitions.** `INST.add(def)` registers an instrument on the wheel. A definition gives its name,
  family, curated sound (`voice`, alternatives in `sounds`), groove, scale, register (`oct`), way of playing (`mech`:
  strike, tiles, lanes, breath, bow, pluck, strum, slide, field, pulse), its playable elements (`els`), the repetition that
  reveals its world when zoomed out (`rep`: rose, hex, rect, field or none), how far it zooms (`zx`), optional `motion`, and
  its own GLSL `scene(w, l, cid, ck, p)` on the shared library (noise, shapes, lighting, ACES tone mapping).
- **Sounds.** Real recordings (`SAMPLES`) where they exist; in-house synthesised tuned drums and warm electronic voices
  (`VX` in `voices.js`, registered as kit voices so loops replay them); held, bowed, blown and slid notes are shaped live
  by `VX.hold` (crossfaded sustained recordings, glide, swell, vibrato, brightness) and written into the loop with
  `MUS.rec`. Every note goes through the music engine's buses (mixer, limiter, silent play, My Library).
- **Curation.** Each instrument opens with its own groove selected for the beat (never started for you), its own key and
  register; the player's groove is restored on leaving. Sounds can be changed in the music panel; "Default" brings back
  the curated one.
- **The toolbar** of every full-screen experience (kaleidoscopes, instruments) hides after five seconds without being
  touched and comes back with a touch along the very top edge (`BAR` in `wheel.js`); games are unaffected.
- **Tests:** `tests/preview/instruments.py` (all eighteen one by one, the toolbar) and `tests/preview/spinnav_smoke.py`.
