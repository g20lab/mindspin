# MindSpin: what's left (open items)

Kept so work can pick up where it left off. Newest at the top.

## Car Racing: Joyride (as of 10 Dec 2026)

Done 10 Dec: the folded view's horizon sits right under the strip; thumb targets ride down both edges of the road in
uneven runs, tapped off for notes and points (a switch at the bottom right turns them off). The road's unlit tiles stay
tappable sound effects (the founder likes them; keep them).

4. **Fine-tune the hexagon keys beside the road** (they are small; their sounds sit well together, keep that).

## Across all games

- **One way of playing keys everywhere** (founder, 10 Dec): every note, chord and step key in every game can be held to keep
  a two-note loop going (it and the next note up), and quick repeated presses climb a step each time. Done on the Car
  Racing dashboard; bring the rest of the games in line.

## Star Blaster and the Jam frame (branch `jam-frame`, 11 Dec)

- Star Blaster is built and stays on the wheel: stages every 5 waves (Deep Space, Asteroid Belt, Ice Planet, Nebula
  Storm), changing formations, the Mothership boss. Ship flies forward and back with tilt; fires only when you shoot.
  Later: more stages and waves per stage, new pieces (splitter, shield, magnet), a song that plays back after the boss,
  unlocks, Kids worlds (Farm, Space, Penguins).
- Jam frame (frame.js + stage.js), tried in Star Blaster only: sidebars to the bottom in six skins (Honeycomb, Triangles,
  Octagons, Slim bars, Pills swipe, Pills brick), two rows of tuneful loops on top, tuneful effects only (no drums).
- **Next trial (option B):** the same sidebars plus Neon Bowling's glowing square floor keys at the front, under the
  thumbs (where the half-circle fans were), copied exactly from Neon Bowling.
- Then: try the frame in Bowling and Basketball; per-zone mixing (left of one skin, right of another) for the paid version;
  user-chosen key colours later.
- Housekeeping: the GitHub repo is public. The founder wants it private until beta; the site is served by GitHub Pages
  from it, so that needs GitHub Pro first (founder to decide).

## Real instruments (branch `real-instruments`, 11 Dec)

- Recorded samples (Fluid R3 GM, CC BY 3.0: credit in docs/preview/samples/CREDITS.txt, must also show in the app's
  credits before launch) replace the synthesised piano, Rhodes, strings, harp, flute, brass, choir, nylon guitar, upright
  bass, marimba, vibraphone, organ, kalimba and steel drums. New packs: Cello, Violin, Acoustic guitar, Saxophone,
  Trumpet, Clarinet, Koto. Samples live in docs/preview/samples (copy to docs/samples when going live).
- Next: a Settings switch for real/old sounds (SAMPLES.set exists), an attribution line in the app, more instruments
  (upright piano, nylon/jazz guitar, cello pizzicato, accordion, celesta, sitar), and the labelled sound library.

## Sound and effects library (founder, 11 Dec)

- Build a labelled library of every loop, effect, layer and sound pack (what it is, how it sounds, low/mid/high, acoustic or
  synth), so each game picks from it on purpose. Fewer synths overall; more acoustic, deeper, harmonic layers. Grand piano
  as Bubble Wrap's default sound (asked, not yet decided). Loops and effects must be melodic, never drum clicks.
  Founder (11 Dec): the instruments themselves sound too synthetic: strings don't sound like strings. Needs a real rework
  of the instrument voices (beats.js), across every game, not a per-game patch.

## New game ideas (founder, 11 Dec), with first thoughts

1. **Frog hop** (Frogger): a frog hops across a river on lily pads and logs drifting in a current. Flick forward to hop,
   tilt to drift sideways. Each pad played like a key; flowers along the banks as the side keyboard. Tune it so it is
   never impossible: wide pads and slow current on Easy, a "safe pad" every row on Easy.
2. **Asteroids**: a small ship in the middle, turn and thrust by tilting, rocks that break into smaller pieces. Big rocks
   low notes, small ones high, so breaking one plays a falling run. Reuses Star Blaster's parts. To check: do the rocks
   drift in from the edges, or come out of something in the middle?
3. **Bumper karts**: Car Racing's track with go-karts you can bump and rub without losing much speed; bumps play hits in
   the beat. Reuses the racing road; could be a new mode or its own game on the wheel.
4. **Tag and Keep Away in a maze** (Pac-Man-like): tilt through a maze, chased by the computer (Tag) or keeping something
   away from it (Keep Away). Simple, and the natural first multiplayer game (two phones, the bar idea). Builds on Maze.
5. **Bubble wrap**: whole screens of bubble wrap, different sizes and patterns, pop with fingers, choose the pop sounds
   (optionally in key, so popping plays music). Pure ASMR: likely belongs on the FidgetSpin shelf.
6. **Luge / bobsled**: down an icy course by tilting, Joyride-style: the course is the keyboard, chords and beats as you
   slide, the side keyboard for the thumbs.
7. **Rolling ball on a winding road**: keep a bearing on a road coming at you, the road plays music while you stay on it;
   Easy/Normal/Hard sets the road's width; curved, flat and banked roads. Close to 6: consider one "Downhill" game with
   both as modes.

## Wider ideas the founder has asked for (later)

- Light-up-then-clear (Light Up) as a mode any game can switch on.
- Drum pads for every keyboard (toggle keys / drums), as a universal piece.
- A pure coloured-squares keyboard in Loop Field.
- The drive with no road at all: keys over the whole screen, the car plays them.
- City and desert drives for Car Racing; a more detailed car.
- Skins for every game (Techno, Rock, Afrobeats, Reggae...); Rodeo rebuild; Parachuting; real Golf (18 holes by casting).
