# MindSpin arcade quality audit (14 Dec 2026)

Measured against the four pillars in CLAUDE.md: Visual, Gameplay, Musical and Integration Excellence.
Where the evidence comes from: reading the code (file size, modes, worlds, Jam support), the smoke tests and screenshots.
The founder's phone is the only real test of feel. Nothing below has been checked on a phone.

## 1. Close to commercial quality (minor refinement)
| Game | Why | Still missing |
|---|---|---|
| Bowling | The reference: three worlds (plus three retired Kids ones), deep modes, own keys | Phone feel check only |
| Star Blaster | Stages, formations, boss, keyboard-as-weapons, prizes | Six worlds; ship and enemy art polish |
| Pinball (Nebula) | Rock Arena rebuilt 15 Dec as the flagship to the approved proposal: own engine + 3D scene, riser, rotating stage, 8-stage concert, 4 multiballs, ball size option; needs the founder's phone for feel and fps. Rebuilt in real 3D 15 Dec (three.js): Nebula v3 with 3 flippers, 2 ramps, 5 bumpers, planet, spinner, scoop, 5+3 drops, Comet, captive ball, kickback; light shows; three modes incl. Jam | Phone test: feel and frame rate; tune physics on device; second table later |
| Car Racing | Grand Prix, Highway, Cruise, Joyride, Karts, Melody Roll, Luge | Vehicle art (queue Add.9); draw-order bug when pushed ahead |
| Bubble Wrap, Keyboard (grid) | Instruments in their own right, rich sound | Reflex mode's score display overlaps the top row |

## 2. Working, but needs a lot more work
Air Hockey, Home Run Derby, Penalty Shootout, Fishing, Rodeo, Rocket Landing, Meteor Storm, River Hop, Loop Field, Drum Pad, Free Throw.
Missing across this group: the three worlds, celebration animations, and depth beyond one loop. River Hop and Rocket Landing also need their own music (in key, not just sound effects).

## 3. Early versions that need a full redesign (under ~80 dense lines, simple art, one mechanic)
Pong, Breakout, Cycling (Tour Stage), Downhill Skate, Surfing, Darts, Balloon Darts, Ring Toss, Knock 'Em Down, Shooting Gallery, Skee-Ball, Marble Maze, Horseshoes, Mini Golf, Paper Toss, Archery.

## 4. Missing Jam Mode or other established features
- No Jam, on purpose: Bowling, Keyboard, Drum Pad, Loop Field, Bubble Wrap. These are instruments themselves; the exception is written down in stage.js `NO`. Re-check each one against the new rule.
- No game except Bowling has its three worlds. (Kids Mode is retired: no Kids versions are needed.)
- The free-play session timer exists but has no settings switch.
- Home-screen pictures are missing for any game added after trial 113 (check `docs/preview/shots`).

## Prioritized backlog (after the Pinball flagship)
1. Pinball: founder phone test, then tune the physics on the device (flipper strength, ramp mouth size, scoop catch). Second table only after the first one passes.
2. Shared visual kit: worlds/skins as data (the Bowling pattern) so every game can get Sunlit, Neon and Toy Box without being rewritten.
3. Redesign the most-played early versions first: Archery, Mini Golf (then the golf range, Add.8), Breakout, Pong, Skee-Ball.
4. Group 2 games: worlds, celebrations, and in-key music hooks (the `G.cur.onKey` + MUS pattern from Star Blaster and Pinball).
5. Replace Cycling with the two-wheel family (5.5) on the shared road.
6. Personal library + project format (Add.15), then Studio phase 1 (Add.7).
7. Master fidget spinner (Add.11).
8. New games only after the above: Chutes & Grooves, CoasterSpin, Tag/Keep-Away.


## Pinball Collection (15 Dec 2026, trial 129, branch `pinball-collection`)

Built: Nebula (rebuilt), Neon Overdrive, Space Command, Orbital Reactor, Midnight Arcade, Carnival of Sound on the shared PINPRO engine. Rock Arena untouched.
Tested here (WebKit): pro_sim on every table (normal, large ball + Easy, Jam + Hard, music + Easy): no stuck or escaped balls; games_smoke 31/31, band_smoke, rock_toggle, loop_meter (one flaky FAIL then PASS on rerun), rock_sim. Draw calls 142 to 241 (Rock 246).
Still open:
- Founder's iPhone: frame rate, feel of each table, Jam on the phone, the Calm switch.
- The bottom third (flippers, slings, inlanes) is the same tuned geometry on every table; the upper two thirds differ. Varying it per table is possible but needs fresh drain tuning.
- Bumper counts: Nebula 5, Neon 5 (with the Core), Space 3, Reactor 4, Midnight 3, Carnival 5; the brief asked 6 to 10 where suitable.
- Missions that the test bot rarely finishes (aimed shots): Neon Circuit Sequence, Reactor Turbine, Space Docking, Midnight Madness. Fine for players, but worth a look on the phone.
- Ocean, Dragon and Neon City (old engine) are still in the table list; keep, retire or rebuild is the founder's call.

### Trial 130 (15 Dec, founder's notes on 129)
- Every table is now full screen with the score on the apron display: Deep Ocean, Dragon Volcano and Neon City were rebuilt on the Collection engine with new layouts (shipwreck island, volcano crater and lava flow, skyscraper canyon and subway). No scoreboard or words at the top on any table (backdrop signs removed).
- Every Collection table has its own lower half: shaped solid sides, narrow outlanes with kickbacks or magnets, different kickers. The flipper/outlane structure itself is still the standard pinball arrangement on all of them.
- Open: ball life with the test bot is short on Carnival and Ocean (about 10 to 13 seconds a ball on Normal); needs the founder's hands to judge. The Std ball | Large | Calm switch still shows at the top before the first launch.
