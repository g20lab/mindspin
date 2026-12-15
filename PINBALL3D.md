# Pinball 3D rebuild ("Nebula" v3): founder approved 14 Dec 2026, 22:00

The founder was very disappointed with the 2D canvas version (trial 118). His benchmarks: Pinball FX (Zen), Neon Parlor (browser 3D),
Pinball Neon, Pinball Deluxe: Reloaded, Space Cadet, Star Wars Pinball. He wants it dynamic, electric, a wow factor: lights everywhere,
things happen when you hit bumpers, more flippers, dense table, professional. He chose a **real 3D table** over painted 2D.

## Approach
- **Renderer:** three.js (MIT), vendored as `docs/preview/lib/three.module.min.js` (npm `three`, pinned version). Load it
  **only when Pinball opens** (dynamic import), so the rest of the app stays light. If WebGL fails, fall back to the current 2D table.
- **Physics stays 2D on the table plane** (the proven engine in `pinball.js`: segments, flippers, sub-stepping, ramp paths,
  scoop, drops). 3D is presentation: the table is a mesh tilted toward the camera, and the ball's height comes from ramps and jumps.
- **Camera:** portrait, low, tilted (like Neon Parlor/FX), following the ball slightly; a little shake on big hits.
- **Look:** physically based materials (chrome rails and ball with an environment map, coloured translucent plastics, glossy
  playfield with painted art as a canvas texture), real point lights under the inserts, an UnrealBloom glow pass (half resolution
  for older iPhones), and the ball reflected in the playfield.
- **Table "Nebula" v3 layout:** 3 flippers (2 bottom + 1 upper right), 5 pop bumpers (lit caps, rings, sparks), 2 slings, 2 ramps
  (left wireform + right plastic), orbit, Black Hole scoop with spinning vortex, 3-bank and 5-bank drops, a spinner, the moving
  Comet, a captive ball, a planet toy that spins when hit, the shooter lane with a visible plunger, an outlane kickback, a backbox/DMD
  strip with animations.
- **Light shows:** attract mode chase; every hit fires a lamp sequence; bumper hits flash the whole cluster; ramp shots run lights
  up the ramp; multiball strobes; jackpots flash the whole playfield; GI (general illumination) dims and pulses with the beat in
  Musical/Jam.
- **Keep:** missions, lock, multiball, jackpots, Supernova, skill shot, ball save, tilt, combos; modes Classic / Musical / Jam;
  side keys = flippers in Jam (upper flipper follows the right keys); scores via G.end.
- **Performance budget:** 60 fps on a recent iPhone and 30+ fps on an older one; under 150 draw calls; textures 1024 px max.

## Order
1. Vendor three.js and the lazy loader; draw an empty 3D table with the camera, lighting and bloom; screenshot and check on the phone.
2. Move the physics into the 3D view (ball, flippers, walls); check the feel.
3. Build the full layout and the toys; then the light shows; then the sounds/music; then Jam.
4. Screenshot every mode at phone size; check frame rate headless; founder's phone test.

## Status (15 Dec 2026, built on branch `monday-queue`)
- Steps 1-3 done: three.js vendored (`docs/preview/lib/`), lazy loader, flat fallback; Nebula v3 layout and physics; the full
  3D table with every toy; light shows (attract chase, hit sequences, bumper cluster flash, ramp runners, multiball strobe,
  jackpot flash, GI dimming on drains/tilt and breathing with the beat in Musical/Jam); dot-matrix display; Jam with the
  backglass over the table; sounds/music per toy in Classic and Musical.
- Step 4 partly: screenshots of every mode at phone size; 31/31 game smoke + home wheel pass; physics bot (`tests/preview/pinball_sim.py`)
  shows no stuck balls and every toy reached. 120 draw calls a frame. Frame rate can't be measured headless (the test browser draws
  on the CPU), so the renderer lowers its own resolution if frames run slow; the founder's phone test decides.
- Known limits: the playfield reflection is the ball's mirror image under a glossy, slightly see-through playfield (no full
  mirror render: too costly on older iPhones); the inserts glow with halos and four flash lamps rather than one real light each
  (dozens of real lights would not hold 60 fps). Playfield art texture is 1024x2048 (the plan said 1024 max): sharper near the flippers.
