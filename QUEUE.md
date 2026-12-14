MINDSPIN — MONDAY DEVELOPMENT QUEUE

Scheduled Start: Monday, December 14, 2026, at 12:00 PM EST

IMPORTANT — DO NOT BEGIN DEVELOPMENT YET

Due to our current Claude usage limitations, I am submitting this development package in advance so that it is documented and we do not lose track of these ideas.

I intend to resume active development on Monday at noon.

Until then:

* Do not begin implementation.
* Do not analyze the entire codebase.
* Do not generate code.
* Do not initiate extensive planning or research.
* Do not make architectural changes.
* Treat this document as our pending development queue.

For now, simply acknowledge receipt with a brief response.

We may continue discussing MindSpin and adding ideas throughout the weekend. Any additional development ideas should be consolidated into this pending queue rather than treated as separate projects.

When I return on Monday and authorize development, retrieve this queue along with any subsequent additions so that I do not have to scroll through previous conversations, repeat instructions or reconstruct our development objectives.

Our goal is to maximize productivity while conserving usage credits, minimizing unnecessary context consumption and avoiding redundant work.

⸻

1. DEVELOPMENT OBJECTIVES

Expand MindSpin through new games, improvements to existing games, reusable gameplay engines, musical interactions and sensory entertainment experiences.

MindSpin remains fundamentally a fidget spinner for the mind, not simply a collection of arcade games.

Our guiding principles remain:

* Immediate accessibility.
* Motion-based interaction.
* Musical experimentation without requiring musical knowledge.
* Harmonic sound generation.
* Progressive discovery and Easter eggs.
* Replayability.
* Sensory satisfaction.
* Entertainment across generations.
* An entirely ad-free experienced hub.

Not every experience needs a score, winner, timer or competitive objective.

⸻

2. DEVELOPMENT METHODOLOGY

Once development resumes, review our existing architecture and determine which components can be reused.

These may include:

* Motion and tilt controls.
* Calibration and sensitivity.
* Racing and movement engines.
* Collision detection.
* Shooting and projectile mechanics.
* Object physics.
* Throwing mechanics.
* Musical surfaces.
* Harmonic sound generation.
* Side keyboards.
* Loop pedals.
* Sustained notes.
* Difficulty settings.
* Multiplayer infrastructure.
* Shared interface components.

Avoid rebuilding functionality that already exists.

Group development tasks according to shared infrastructure so that improvements to one engine can benefit multiple games.

Preserve existing working functionality and avoid unnecessary architectural changes.

⸻

3. EXISTING GAMEPLAY IMPROVEMENTS

3.1 Expanded Motion-Based Player Positioning

In our existing car racing game, the vehicle remains relatively fixed in its vertical screen position, even when accelerating.

I want greater freedom of movement within the gameplay viewport.

Driving and racing

* Forward tilt should accelerate the vehicle while also allowing it to advance toward the upper portion of the screen.
* Backward tilt should allow the vehicle to retreat toward the lower portion of the screen as appropriate.
* Left and right tilt should continue controlling lateral movement.
* Improve overtaking, passing and maneuverability.
* Maintain appropriate boundaries and smooth camera behavior.
* Avoid abrupt movements or conflicts between acceleration and positioning.

This should become a configurable shared feature for applicable games, including:

* Car racing.
* Go-karts.
* Cycling.
* Mountain biking.
* BMX.
* Motocross.
* Other vehicle-based games.

Space shooters

Apply similar expanded movement to our existing Galaga/Galactica-style game.

Forward and backward tilt should allow vertical movement, while left and right tilt should control horizontal movement.

The spacecraft should be able to navigate throughout the playable area rather than remaining restricted to a fixed horizontal position.

Preserve existing shooting and musical functionality.

⸻

4. HOME SCREEN CONTROL WHEEL

Refine the existing home screen control wheel.

Requested changes:

* Add fun, recognizable icons.
* Remove the inner ring.
* Enlarge the remaining rings where practical.
* Remove the joystick cross-control button, which currently serves little meaningful purpose.
* Position the Home button at the bottom left for comfortable left-thumb access.
* Position the Screen button at the bottom right for comfortable right-thumb access.
* Use the recovered space to slightly enlarge the home control wheel.
* Maintain visual balance and the existing MindSpin identity.

Ensure that removing the joystick button does not unintentionally remove any necessary alternative-control functionality.

Prioritize mobile portrait ergonomics.

⸻

5. NEW GAMES AND ENTERTAINMENT EXPERIENCES

All names below are provisional working titles.

5.1 Bubble Pop — Sensory and ASMR Experience

Create a full-screen interactive bubble-wrap experience.

Core functionality:

* Individual bubbles that respond to touch.
* Ability to pop bubbles individually or by dragging fingers across multiple bubbles.
* Satisfying visual and audio feedback.
* Optional haptic feedback.
* Ability to regenerate or reset the bubble surface.

Variations:

* Small, medium and large bubbles.
* Mixed bubble sizes.
* Different arrangements.
* Different colors and materials.
* Realistic popping sounds.
* Soft ASMR sounds.
* Musical and harmonic popping sounds.
* Additional playful sound profiles.

This should primarily be a relaxing sensory experience rather than a competitive game.

No mandatory scoring, timer or objective.

This is particularly important to our positioning as a fidget spinner for the mind.

5.2 Winding Road — Musical Motion Experience

Create a game in which the player controls a ball or metal bearing traveling along a winding road.

The road continuously approaches or moves beneath the player.

The player uses phone tilt to keep the ball within the road boundaries.

Difficulty variations should include:

* Road width.
* Curvature.
* Speed.
* Frequency of turns.
* Path complexity.

Easy mode should provide a wide, forgiving road.

Normal and difficult modes should progressively narrow the road and introduce more complex turns.

Musical integration

* Remaining on the road activates harmonic notes, chords, rhythms or musical sequences.
* Reuse Joyride’s existing musical-surface mechanics where appropriate.
* Optional side keyboards allow additional musical manipulation with the thumbs.
* Preserve harmony and loop functionality.

Consider both a competitive skill-based version and a relaxing endless musical journey.

5.3 Bumper Go-Kart Racing

Adapt our existing car racing game into a playful bumper go-kart experience.

Core mechanics:

* Race around tracks against computer-controlled opponents.
* Allow intentional contact, rubbing and bumping between vehicles.
* Minor collisions should not substantially reduce speed.
* Improve maneuverability and overtaking through expanded player positioning.

Potential variations:

* Conventional go-kart racing.
* Bumper-car-style racing.
* Different tracks.
* Musical racing surfaces.
* Multiplayer competition.

Prioritize entertainment over realistic vehicle simulation.

5.4 Luge and Bobsled

Create downhill sliding experiences controlled through phone movement.

Core mechanics:

* Tilt-based steering.
* Winding courses.
* Banked turns.
* Increasing downhill speed.
* Smooth, responsive movement.
* Multiple difficulty levels.

Develop traditional and musical variations.

The musical version should borrow from Joyride, allowing movement across harmonic notes, chords and rhythmic surfaces.

Optional side keyboards should allow players to manipulate additional sounds with their thumbs while navigating the course.

Reuse existing road-generation, movement and musical infrastructure wherever possible.

5.5 Mountain Biking, Road Cycling and Motocross

I am not particularly satisfied with our current cycling game. It is not sufficiently entertaining.

I would like to replace or substantially improve it through a family of more engaging two-wheel racing experiences.

Mountain biking

* Downhill off-road courses.
* Winding trails.
* Jumps.
* Terrain variations.
* Competing riders.
* Responsive motion-based controls.

Road cycling

* Downhill road racing.
* Multiple competing riders.
* Passing and overtaking.
* Winding roads.
* Speed management.
* Expanded player positioning.

Motocross

* Off-road motorcycle racing.
* Jumps.
* Terrain elevation.
* Technical turns.
* Multiple opponents.
* Different track configurations.

Consider BMX-style variations using the same underlying infrastructure.

Reuse our existing racing engine wherever practical.

Preserve the current cycling game until its replacement has been tested and approved.

5.6 Asteroid Field — Space Shooter

Create an original asteroid-inspired arcade game.

Core mechanics:

* A small spacecraft initially positioned near the center of the screen.
* Motion-based navigation throughout the gameplay area.
* Asteroids approaching from different directions.
* Ability to shoot asteroids.
* Larger asteroids fragment into smaller objects when struck.
* Progressive difficulty.
* Responsive and forgiving controls at entry-level difficulty.

Reuse existing shooter infrastructure where possible.

Incorporate MindSpin musical functionality without interfering with navigation or shooting.

Develop original visual assets and branding.

5.7 River Hop — Frog and Moving Platforms

Create an original Frogger-inspired river-crossing game.

Core mechanics:

* A frog or similar playful character.
* Moving lily pads.
* Floating logs.
* Water currents.
* Platforms moving at different speeds and directions.
* Jumping between platforms.
* Motion-based navigation or targeting.

The controls should be intuitive and forgiving.

This game should not become frustrating or nearly impossible to play.

Easy mode should provide generous landing areas, slower movement and forgiving timing.

Musical integration

Flowers or other natural elements along the sides of the gameplay area should become interactive musical keyboards.

Consider musical activation when landing on particular platforms.

Reuse our existing harmonic and loop systems.

5.8 Pinball Collection

Develop a reusable pinball engine capable of supporting multiple themed tables.

Core mechanics:

* Ball movement.
* Gravity and momentum.
* Flippers.
* Bumpers.
* Rebounds.
* Targets.
* Optional motion-based influence.
* Responsive touch controls.

Develop multiple variations, including:

* Traditional arcade pinball.
* Musical pinball.
* Harmonic-surface pinball.
* Relaxing free-play pinball.
* Different table layouts and visual themes.

The musical versions should borrow from Joyride’s musical surfaces.

Ball movement, collisions, bumpers and targets should generate harmonious musical compositions.

Evaluate whether side keyboards can coexist comfortably with flipper controls.

Prioritize satisfying ball physics before developing multiple tables.

5.9 Horseshoes

Create an outdoor horseshoe-toss game that complements our existing archery and ring-toss games.

Core mechanics:

* Target stake.
* Throwing direction.
* Throwing strength.
* Horseshoe rotation.
* Trajectory.
* Landing physics.
* Proximity and ringer scoring.

Evaluate whether existing ring-toss and throwing mechanics can be adapted.

Provide forgiving entry-level controls and progressively more challenging variations.

Consider musical and free-play functionality where appropriate.

5.10 Tag and Keep-Away

Develop a reusable maze-based pursuit and avoidance engine.

The environment could be similar in principle to classic maze arcade games, with original MindSpin presentation and mechanics.

Tag

* Navigate through a maze.
* One participant acts as the pursuer.
* The objective is to tag another participant.
* Roles can switch after successful contact.

Keep-Away

* Navigate through a maze while avoiding opponents.
* Opponents attempt to catch or tag the player.
* Survival time or successful evasion can determine the outcome.

An additional variation could involve retaining possession of an object while avoiding opponents.

Support:

* Single-player against computer-controlled opponents.
* Configurable opponent behavior.
* Different maze layouts.
* Different movement speeds.
* Short competitive rounds.
* Multiplayer where supported by existing infrastructure.

Keep the gameplay simple and immediately understandable.

Maintain our privacy-conscious multiplayer philosophy without requiring player-to-player communication or chat.

⸻

6. SHARED MUSICAL INFRASTRUCTURE

Do not develop independent musical systems for every game.

Reuse our existing MindSpin musical infrastructure, including:

* Harmony mode.
* Side keyboards.
* Sustained notes.
* Loop pedals.
* Crescendo effects.
* Rhythms and beats.
* Musical surfaces.
* Existing sound families and effects.

Musical interactions should enhance gameplay rather than interfere with it.

Where appropriate, users should be able to enjoy conventional gameplay or discover deeper musical functionality.

⸻

7. DIFFICULTY AND GAMEPLAY QUALITY

One of our priorities is making the games genuinely enjoyable from the beginning.

Difficulty should be configurable through appropriate combinations of:

* Speed.
* Target size.
* Road width.
* Movement sensitivity.
* Collision tolerance.
* Timing windows.
* Opponent behavior.
* Course complexity.

Easy mode should genuinely be easy.

Do not confuse unresponsive or unnecessarily difficult controls with challenging gameplay.

The objective is to create experiences that users want to return to repeatedly.

⸻

8. DISCOVERY AND ENTERTAINMENT PHILOSOPHY

Preserve our philosophy of progressive discovery.

Not every feature needs to be obvious immediately.

Users should discover deeper musical capabilities, sound effects, hidden interactions and Easter eggs through experimentation.

MindSpin should feel like an entertainment device that users gradually learn to explore, rather than a conventional application that explains every feature before they can begin.

Maintain a balance between:

* Competitive arcade experiences.
* Musical creativity.
* Sensory entertainment.
* Relaxation.
* Free play.
* Multiplayer competition.

⸻

9. TECHNICAL DEVELOPMENT PRINCIPLES

* Maintain mobile-first development.
* Reuse shared engines and components.
* Preserve existing working functionality.
* Avoid unnecessary duplication.
* Maintain consistent visual identity.
* Consider mobile performance and battery consumption.
* Maintain motion calibration and alternative controls where applicable.
* Test changes incrementally.
* Avoid unnecessary dependencies.
* Do not introduce regressions into previously completed games.

⸻

10. MONDAY’S INITIAL DEVELOPMENT TASK

When I return on Monday, December 14, at noon and explicitly authorize development, begin by reviewing this queue alongside our current project status and any additional instructions submitted over the weekend.

Produce a concise implementation plan identifying:

1. Existing infrastructure that can be reused.
2. Games that can share underlying engines.
3. New infrastructure genuinely required.
4. Dependencies between development tasks.
5. Recommended implementation sequence.
6. Relative complexity.
7. Potential effects on existing games.
8. Control conflicts or technical limitations.
9. Efficient independent development batches.
10. Acceptance criteria for each batch.

Determine the most efficient development sequence based on our actual codebase and progress.

Do not automatically follow the order in which the ideas were presented.

Prioritize shared improvements that can benefit multiple games.

Update our existing development roadmap or task log, distinguishing between:

* Proposed.
* Approved.
* In development.
* Testing.
* Completed.

Do not mark proposed functionality as completed.

After presenting the implementation plan, await my approval before beginning the first development batch.

⸻

11. USAGE OPTIMIZATION AND SESSION MANAGEMENT

Because our usage allowance is limited, we need to be particularly efficient with development sessions.

Once development resumes:

* Group related tasks into logical implementation batches.
* Avoid repeatedly reviewing unrelated portions of the codebase.
* Avoid unnecessary explanations and lengthy recaps.
* Maintain concise development logs.
* Create compact handovers when moving between sessions.
* Maintain a persistent development queue within our project repository where appropriate.
* Recommend starting a new conversation when accumulated context becomes unnecessarily expensive.

The objective is to spend our usage allowance on meaningful development rather than repeatedly reconstructing project context.

⸻

12. WEEKEND HOLDING QUEUE

Between now and Monday, I may continue playing our existing games, identifying improvements, brainstorming new experiences and submitting additional ideas.

Treat these as additions to this development package.

Do not begin implementing them until I explicitly authorize development.

When I return on Monday, consolidate these additions with the existing queue so that we can proceed efficiently.

For now, simply acknowledge receipt.

Development status: ON HOLD

Intended restart: Monday, December 14, 2026, at noon EST.

Implementation begins only upon my explicit authorization.
⸻

ADDENDUM 1 (Sat 12 Dec): FREE ACCESS AND MONETIZATION MODEL (proposed, for discussion and beta testing; not approved)

Free: every game and experience, all music/motion/discoveries, ad-free, unlimited sessions, each session time-limited (start with 90 s), then back to the home wheel; restart or pick another at once; no waits or daily caps.
Paid: no session limit; same full ecosystem; ad-free.
Pitch: "Every game. Every experience. Always ad-free." Selling uninterrupted play, not locked content.
Technical (when authorized): one universal session manager, not per-game timers. Global duration plus per-game/category overrides; test 60/90/120/180 s; timer starts when play actually begins (not loading/calibration); graceful ending with audio fade; sensible handling of music compositions, ASMR experiences and multiplayer matches; paid-access check; privacy-conscious beta measurement of satisfaction, replay and conversion.
Do not finalize duration or pricing yet.

⸻

ADDENDUM 2 (Sat 12 Dec): GALACTIC (Star Blaster) MUSICAL COMBAT SYSTEM (full text below; coordinate with 3.1 motion, section 6 music, 5.6 Asteroid Field / Meteor Storm)

MONDAY QUEUE ADDENDUM — GALACTIC: MUSICAL COMBAT SYSTEM

Do not implement or analyze this yet. Add it to our pending development queue for Monday, December 14, at noon.

1. Objective

I want to improve our existing Galactic spaceship game by integrating the musical keyboards directly into the shooting and combat mechanics.

Currently, playing music and shooting are somewhat independent activities, making it difficult to fully enjoy both simultaneously.

I want these two activities to become one integrated experience.

2. Musical Keyboards as Weapon Controls

Both the left and right musical keyboards should serve a dual purpose:

* Play their existing musical notes, chords and sound effects.
* Simultaneously activate different weapons and firing patterns.
* Allow sustained notes to activate continuous firing where appropriate.
* Allow different keys to produce different types of fire.
* Allow combinations of keys to activate additional weapon capabilities.
* Encourage players to use both keyboards while navigating the spacecraft through motion controls.

Rather than requiring players to separately tap the gameplay screen to shoot, playing the musical keyboards should become the primary firing mechanism.

Potential weapon variations could include:

* Single shots.
* Rapid fire.
* Double and triple shots.
* Spread fire.
* Pulsating energy waves.
* Laser beams.
* Rhythmic bursts.
* Sustained energy beams.
* Combination weapons.

These are suggested possibilities, not finalized requirements.

The more creatively the player interacts with the musical keyboards, the more varied and interesting the combat experience should become.

3. Shootable Musical Loop Controls

The existing green loop buttons located at the top of the gameplay area, represented by nearly closed circular arrows, should become interactive shooting targets.

I want to be able to:

* Shoot a loop button to activate its musical loop.
* Shoot it again to deactivate the loop.
* Activate and deactivate multiple loops during gameplay.
* Visually distinguish between active and inactive loops.

Preserve their existing touch functionality where practical.

This allows the spacecraft itself to become another means of manipulating the musical composition.

4. Musical Prizes and Collectibles

Introduce more falling musical prizes that players can activate by shooting them.

These could include:

* Instrumental solos.
* Beautiful melodic sequences.
* Harmonic chord progressions.
* Additional percussion loops.
* Bass lines.
* Atmospheric musical textures.
* Unexpected instrumental combinations.
* Special musical effects.

These prizes should periodically appear within the gameplay area, allowing players to shoot them as they descend.

Successfully hitting a musical prize should activate its associated musical reward.

The rewards should complement the existing composition and remain harmonious when harmony mode is enabled.

The experience should feel like discovering additional instruments and musical layers while playing an arcade game.

5. Discoverable Easter Egg Weapons

Introduce hidden weapons and firing patterns that players discover through musical experimentation.

Potential activation methods include:

* Playing particular combinations of keys.
* Using both keyboards simultaneously.
* Sustaining certain notes.
* Playing rhythmic sequences.
* Combining active musical loops.
* Successfully hitting special musical prizes.

Do not explicitly reveal every combination or hidden weapon at the beginning.

Allow players to naturally discover increasingly interesting capabilities through experimentation.

This should reinforce our existing MindSpin philosophy of progressive discovery.

6. Motion-Based Navigation

Coordinate these improvements with the previously submitted universal motion-control improvements.

* Forward and backward tilt should move the spacecraft vertically.
* Left and right tilt should move the spacecraft horizontally.
* Both thumbs should remain available for playing the musical keyboards and activating weapons.
* Players should be able to navigate, shoot and compose music simultaneously.

The phone becomes both a motion-controlled arcade controller and a musical instrument.

7. Gameplay Balance

The musical combat system should encourage experimentation without requiring musical knowledge.

* Preserve our existing harmony functionality.
* Make basic weapons immediately accessible.
* Reward creative musical interaction with additional gameplay capabilities.
* Avoid making the game dependent on complicated musical sequences.
* Maintain forgiving controls at easier difficulty levels.
* Ensure that musical prizes and effects do not overwhelm the existing composition.
* Preserve responsive gameplay and mobile performance.

Evaluate whether this musical combat system could eventually become reusable infrastructure for our other shooter games, including the proposed Asteroid Field game.

8. Desired Experience

The player should no longer feel that they are choosing between playing an arcade game and making music.

They should be doing both naturally and simultaneously.

The keyboard is the weapon system. The spacecraft is a musical instrument. The gameplay becomes the composition.

Add this to Monday’s development queue and coordinate it with our existing shooter improvements, shared musical infrastructure and universal motion-control tasks.

Simply acknowledge receipt. Do not begin development until explicitly authorized on Monday.
⸻

ADDENDUM 3 (Sat 12 Dec): BOOSTER LANDER EXPANSION (existing game: rocket.js; coordinate with 3.1 motion and section 6 music)

MONDAY QUEUE ADDENDUM — BOOSTER LANDER EXPANSION

Do not implement or analyze this yet. Add it to our pending development queue for Monday, December 14, at noon.

1. Existing Booster Lander Improvements

Improve the overall graphics and visual quality of our existing Booster Lander game while preserving its core gameplay.

Areas to improve include:

* Booster rocket design and detail.
* Engine flames and thrust effects.
* Landing barge appearance.
* Ocean and surrounding environment.
* Shadows, lighting and depth.
* Landing animations and visual feedback.

The objective is to make the experience more visually immersive without compromising mobile performance.

2. Barge Landing — Precision Scoring

Improve the existing barge landing scoring system so that landing accuracy determines the player’s score.

* The highest possible score should be awarded for landing in the exact center of the barge.
* Scores should progressively diminish as the landing position moves away from the center.
* Landing near the outer edges should receive a lower score.
* Missing the barge should result in an unsuccessful landing.
* Consider incorporating landing speed, stability and vertical alignment as secondary scoring factors.

Introduce subtle visual landing zones or target markings that communicate the precision challenge.

3. Booster Tower Catch

Create a new variation inspired by the SpaceX Mechazilla booster-catching tower and its mechanical catching arms.

Instead of landing on a barge, the objective is to guide the descending booster into the tower’s catching mechanism.

Motion controls

* Forward and backward phone tilt should influence vertical movement and descent control.
* Left and right tilt should control lateral positioning.
* Allow the player to slow, arrest or temporarily reverse the descent through controlled thrust.
* Allow precise adjustments as the booster approaches the catching arms.
* Reuse our existing motion-control and calibration infrastructure wherever possible.

Gameplay mechanics

* Guide the booster toward the catching tower.
* Align the booster vertically and horizontally.
* Control descent speed.
* Position the booster correctly between the mechanical arms.
* Successfully complete the catch.

Include satisfying animations of the mechanical arms catching and securing the booster.

Difficulty should determine alignment tolerance, descent speed and the precision required for a successful catch.

Easy mode should be genuinely forgiving.

4. Parachute Landing

Create a separate parachute landing game using similar motion-based navigation and precision landing mechanics.

The player controls a parachutist descending toward a designated landing target.

Core mechanics:

* Tilt-based directional navigation.
* Controlled descent.
* Parachute movement and steering.
* Wind and drift effects.
* Precision landing zones.
* Progressive difficulty.
* Scoring based on proximity to the center of the designated landing target.

Potential environments include:

* Open fields.
* Beaches.
* Stadiums.
* Floating platforms.
* Mountain landscapes.

Consider different parachute designs, environmental conditions and landing challenges.

The experience should be enjoyable both as a precision-based arcade game and as a relaxing free-flight experience.

5. Musical Integration

Evaluate how our existing musical keyboards, harmonic sounds and loop systems can complement these experiences.

Consider musical activation through:

* Controlled descent.
* Directional movement.
* Thrust adjustments.
* Passing through designated musical zones.
* Successful landings and tower catches.

Preserve the ability to enjoy conventional gameplay without requiring musical interaction.

6. Shared Landing and Descent Engine

Evaluate whether all three experiences can share a configurable underlying physics and motion-control engine:

* Booster Barge Landing.
* Booster Tower Catch.
* Parachute Landing.

Potential shared components include:

* Gravity and descent physics.
* Directional motion controls.
* Vertical and horizontal positioning.
* Momentum and drift.
* Landing detection.
* Precision scoring.
* Difficulty settings.
* Environmental effects.
* Musical interactions.

Avoid building three independent engines if our existing Booster Lander infrastructure can be expanded to support these variations.

Add these tasks to Monday’s development queue and coordinate them with our universal motion-control improvements.

All additional variations and secondary scoring mechanics are proposals to evaluate before implementation.

Simply acknowledge receipt. Do not begin development until explicitly authorized on Monday.
⸻

ADDENDUM 4 (Sun 13 Dec): PINBALL COLLECTION (expands 5.8). Note for Monday: Neon Pinball (synths) and Percussion Pinball (drums) clash with the standing sound rules (real instruments, no percussion); ask before planning those two.

MONDAY QUEUE ADDENDUM — MINDSPIN PINBALL COLLECTION

Do not implement or analyze this yet. Add this to our pending development queue for Monday, December 14, at noon.

This expands Section 5.8 of our original development queue.

1. Strategic Objective

I want pinball to become a significant standalone entertainment category within MindSpin rather than simply another individual arcade game.

Develop a reusable, highly configurable pinball engine capable of supporting numerous traditional, musical, sensory and experimental variations.

2. Universal Pinball Engine

The underlying engine should support:

* Realistic and satisfying ball physics.
* Gravity, momentum, friction and acceleration.
* Responsive flippers.
* Bumpers and rebound surfaces.
* Launch mechanisms.
* Ramps and channels.
* Moving targets.
* Portals and hidden passages.
* Multiple simultaneous balls.
* Configurable table layouts.
* Adjustable difficulty.
* Motion-based ball influence.
* Scoring and free-play modes.

Prioritize the quality of the ball physics and responsiveness before expanding the collection.

3. Musical Pinball Infrastructure

Incorporate our existing musical infrastructure directly into pinball gameplay.

Potential interactions include:

* Bumpers activating individual notes.
* Targets activating harmonic chords.
* Ramps triggering instrumental sequences.
* Ball movement across musical surfaces borrowed from Joyride.
* Special targets activating and deactivating musical loops.
* Hidden passages unlocking instrumental solos.
* Multiball generating multiple simultaneous musical layers.
* Different areas of the table representing different instruments.

Preserve our existing harmony functionality so that players can create enjoyable musical compositions without musical knowledge.

Explore integrating the side keyboards with flipper controls, allowing players to activate flippers while simultaneously playing music.

The objective is to make music an integral part of the gameplay rather than merely a soundtrack.

4. Proposed Pinball Variations

Classic Pinball

Traditional arcade pinball with satisfying physics, scoring, targets and bonuses.

Musical Pinball

Musical surfaces, harmonic bumpers, notes, chords and discoverable sound combinations.

Orchestra Pinball

Different areas of the table activate different instruments, orchestral arrangements and instrumental solos.

Neon Pinball

Electronic music, synthesizers, rhythmic loops and reactive visual effects.

Gravity Pinball

Increased motion-based interaction, allowing players to influence ball movement through phone tilt.

Cosmic Pinball

Space-themed environments featuring gravitational fields, planets, portals and unusual ball trajectories.

Zen Pinball

A relaxing, endless pinball experience without mandatory scoring, timers or losing balls.

Percussion Pinball

Bumpers, targets and surfaces activate different percussion instruments and rhythmic patterns.

Multiball Madness

Multiple balls simultaneously activate different musical and gameplay elements.

Endless Pinball

Explore a vertically scrolling or continuously evolving pinball environment rather than a conventional fixed table.

These are proposed variations, not finalized requirements.

5. Progressive Discovery

Incorporate Easter eggs throughout the pinball collection.

Potential discoveries include:

* Hidden musical instruments.
* Secret passages.
* Additional balls.
* Alternative flipper behaviors.
* Special musical compositions.
* Hidden table environments.
* Unexpected physics effects.
* Bonus gameplay modes.

Do not reveal every capability immediately.

6. Development Methodology

Evaluate whether the underlying physics engine can also benefit other existing and proposed MindSpin games.

Separate table configurations, visual themes, musical mappings and gameplay rules from the core pinball engine wherever practical.

This should allow us to introduce new pinball experiences without repeatedly rebuilding the underlying mechanics.

Begin with one excellent traditional table and one excellent musical table before expanding into additional variations.

The long-term objective is to establish pinball as an expandable entertainment category within MindSpin.

Coordinate this with our existing shared musical infrastructure, universal motion controls and discovery philosophy.

Simply acknowledge receipt. Do not begin development until explicitly authorized on Monday.
⸻

ADDENDUM 5 (Sun 13 Dec): UNIVERSAL ALL-AGES EXPERIENCE: ELIMINATE SEPARATE KIDS MODE (strategic direction; not authorized to build)

Decision: one family-friendly MindSpin, no separate Kids Mode. One interface, game library, codebase and control system.
- Difficulty by skill, not age: Easy, Normal, Hard, Expert (adjust speed, complexity, scoring, forgiveness).
- Keep music, gyroscope controls, hidden features, Easter eggs, progressive discovery.
- Appropriate for all ages without losing sophistication for adults.
Safety: ad-free; no adult content; no external browsing; no public chat or DMs; no gambling mechanics; optional parental limits on online multiplayer; review children's privacy / COPPA before online accounts or multiplayer.
Tagline: "One platform. One game library. All generations." / "The MindSpin — A fidget spinner for every mind."
Do not implement, modify code, redesign interfaces or remove functionality until authorized.

Questions for Monday (from the current code, not decisions):
- Kids Mode today (device/kids.js) has a lock, its own wheel and Easy-only games. Archive it like the Learning wheels, or delete?
- The three Kids worlds (Farm, Space, Penguins) and their shorter, simpler kid versions of games: keep them as worlds anyone can pick, or retire them? CLAUDE.md's quality bar (six worlds per game) would need updating either way.
- Difficulty is three levels today (G.diff 0-2); Expert is new in every game.

⸻

ADDENDUM 6 (Sun 13 Dec): MELODY ROLL (working title). QUEUE ONLY.
Musical downhill rolling-ball game built on the existing racing game. Tilt steers the ball (steering, speed, momentum); roll over notes, lit tiles and triggers to make music; different/branching routes give different melodies; winding paths, ramps, jumps, tunnels, obstacles, changing terrain; reward precision, musical combos, clean navigation.
Music: reuse the music engine and harmony; sustained notes, loops, effects (submission also lists percussion: check against the no-percussion sound rule); players make their own soundtrack by moving; hidden interactions and Easter eggs.
Modes: Zen (relaxed, uninterrupted), Arcade (obstacles, scoring, harder courses), Competitive (precision, time, musical combos).
Direction: reuse racing infrastructure; MindSpin look; adjustable difficulty; all-ages; smooth motion, responsive controls, satisfying musical feedback. Should feel like playing an instrument by moving. Overlaps 5.2 Winding Road: plan them together.
Monday's arrival is not authorization; wait for the explicit go-ahead.

⸻

ADDENDUM 7 (Sun 13 Dec): MINDSPIN STUDIO, mini music production and remix studio. QUEUE ONLY.
Goal: grow the existing multitrack loop pedal and music engine into a simple, phone-first studio; anyone with no musical background can import a song and start making their own version.
Phase 1: import unprotected MP3/WAV/M4A from the device; play it while using MindSpin instruments; record extra layers; per-track volume, mute, solo; synced play, pause, restart, loop; pick and repeat a section; waveforms; save/export mix as WAV.
Phase 2: auto BPM and key detection; tie into Harmony; auto beat sync; separate tempo and pitch control; effects (reverb, echo, filters, distortion).
Phase 3: AI vocal/instrument separation; isolate or remove vocals, drums, bass, others; replace parts; advanced multitrack editing.
Requirements: reuse existing audio code; keep all games, instruments and loop pedal working; iPhone performance and usability first; process locally where feasible; avoid paid APIs and backends; never alter the imported original; progressive discovery; no traditional pro-studio interface.
Await explicit Monday authorization.

⸻

ADDENDUM 8 (Sun 13 Dec): MINDSPIN GOLF EXPANSION. QUEUE ONLY.
Grow Mini Golf into a full motion-controlled golf experience; keep the existing Mini Golf as it is.
1 Driving Range: reuse Wii-style motion code; read swing speed, direction, angle, timing from phone sensors; turn it into distance, trajectory, accuracy, hook/slice; distance markers, target zones, personal records; free practice and challenges.
2 Traditional Golf: 9- and 18-hole rounds; fairway, rough, bunkers, water, greens; driver, woods, irons, wedges, putter; smooth move from drive to approach, chip, putt; strokes, par, birdies, eagles, handicap.
3 Shared engine: reuse physics, motion, audio, harmony; reusable course generator (no hard-coded courses); ready for multiplayer rounds and tournaments.
4 Identity: optional musical feedback / evolving soundtrack; instant to pick up, deeper to discover; touch alternative; safe motion calibration.
Order: Driving Range, then one prototype hole, then 9- and 18-hole courses.
Await explicit authorization.

⸻

ADDENDUM 9 (Sun 13 Dec): MINDSPIN RACING EXPANSION. QUEUE ONLY.
1 Baja-style off-road: desert mode with dunes, dirt trails, rocks, steep hills, jumps, uneven ground; suspension movement, drifting, dust, terrain-dependent traction; reuse tilt steering, racing physics, music; desert and mountain scenery; timed, competitive and relaxed free-driving.
2 Universal vehicle selection across racing games: sports cars, supercars, classic muscle, rally, dune buggies, off-road trucks, formula cars, go-karts; each with its own acceleration, top speed, handling, braking, suspension, traction.
3 Vehicle graphics: more realistic proportions and detail; wheels, tyres, shadows, suspension; colours and liveries; reusable vehicle asset library; original designs (no licensing); smooth on phones.
4 Integration: keep musical notes and harmony; engine and terrain sounds that suit the soundtrack (check against the real-instrument sound rule); tilt and touch; keep all existing racing.
Order: shared vehicle system first, then Baja on the existing engine. Links to 5.3 go-karts and 5.5 two-wheel racing.
Await explicit authorization.

⸻

ADDENDUM 10 (Sun 13 Dec): COASTERSPIN, musical motion-controlled roller coaster. QUEUE ONLY. Priority P2 (launch expansion candidate, subject to complexity).
Principle: precision earns speed; speed raises difficulty; music rewards mastery.
1 Environment: first-person (optional third-person); drops, climbs, banked turns, loops, corkscrews, branching routes; gravity, momentum, smooth physics; mountains, forest, ocean, future city, space; selectable cars with different looks and handling.
2 Controls: tilt left/right to stay aligned with track and banking; forward accelerates, back brakes; measure alignment against centreline and bank; precise = faster, off = slower; difficulty rises with speed; slow down on purpose before hard sections; smooth recovery, no instant game over; sensitivity setting, touch alternative, optional haptics.
3 Musical track: coloured segments play notes, chords, instruments (submission also lists percussion: check against the no-percussion rule); loops, drops, height drive intensity and crescendos; sustained precision adds harmony layers, drift thins them, recovery restores; routes give different compositions; harmony engine keeps it pleasant for anyone.
4 Modes: Free Ride; Precision Challenge; Endless Ride (generated tracks); Track Composer (later: build a coaster = compose).
5 Sensory: camera banking, sense of speed; subtle alignment cues; optional vibration on drift; smooth on phones; difficulty and reduced-motion settings.
6 Approach: reuse racing, motion, music, harmony; one polished coaster first; precision-speed and musical track before more worlds and modes. Related: Melody Roll, Winding Road, Luge.
Await explicit authorization.

⸻

ADDENDUM 11 (Sun 13 Dec): MASTER FIDGET SPINNER SYSTEM. QUEUE ONLY. PRIORITY P1 (core product identity).
Goal: a real kinetic musical instrument; the most developed, distinctive feature of MindSpin. Builds on existing FidgetSpin (engine.js), loop pedal, mixer.
1 Multi-spinner: independent wheels, rings, geometric modules inside larger rotating master structures; all spin at once; own speed, direction, momentum, friction, inertia; stop/restart/reverse one part without disturbing others.
2 Configurations (modular system, not fixed layouts): concentric rings; dual-wheel; three-lobed classic; triangles holding wheels; hexagonal wheels/modules; interconnected wheels; wheels within wheels; hybrids with drum pads and instrument controls.
3 Music: each part its own instrument, melody, bass, beat, effects (submission also lists percussion/drum pads: check against the no-percussion rule); reuse drum pads, loop pedals, instruments, harmony; many parts at once; speed, direction, position, alignment as musical controls; synced timing, harmonic; master spinner drives global parameters without breaking individual loops.
4 Disappearing studio: recording studio and loop wheel inside the spinner; controls fade/collapse/hide while playing; recordings, loops, settings keep running when hidden; reveal by gesture or a control; default stays immersive and uncluttered.
5 Physical feel: real momentum and smooth slowdown; responsive flicks; multi-touch on separate parts; optional haptics; adjustable resistance; satisfying bearings, patterns, light, mechanics; touch plus optional gyroscope.
6 Discovery: fun instantly without music knowledge; hidden interactions, Easter eggs; casual spin for some, production instrument for others.
7 Architecture: one reusable modular spinner engine; reuse wheel, loop pedal, drum pad, studio, instrument, harmony code; phone performance, audio sync, multi-touch; keep existing functionality; few polished configurations first. Related: Colour Bars (trial 74) offered for FidgetSpin.
Await explicit authorization.

⸻

ADDENDUM 12 (Sun 13 Dec): MUSICAL REFLEX GRID (working title). QUEUE ONLY. Monday noon is not permission by itself.
Timed hand-eye game: make a song by chasing lights. Start on an existing keyboard layout, ideally the hex pads. One pad lights; hit it and the next lights at once; sometimes two pads together for a two-thumb hit. Short rounds; score speed and accuracy.
Pads trigger musical parts: drum beats, bass rhythms, chord voicings, melodic phrases, fills (founder asked for drum beats here explicitly); a two-pad hit can bring in beat plus harmony together. Reuse existing sounds, layouts and controls, including the green almost-circle (loop) and the step control, without changing what they do.
Harmony on by default. Register each hit and cue the next instantly, fitting parts to key and beat. Misses never stop the groove or sound bad. Better play builds a richer arrangement, not just a higher score; sounds good even when played badly.
When approved: one layout, one sound palette first; circles, triangles and other patterns later if the basic game feels good.

⸻

ADDENDUM 13 (Sun 13 Dec): CREATOR & COMMUNITY ECOSYSTEM (full text below). Note for Monday: the GitHub repo is currently PUBLIC (privacy decision still open; private Pages needs GitHub Pro), which conflicts with section 2.

MONDAY DEVELOPMENT QUEUE — MINDSPIN CREATOR & COMMUNITY ECOSYSTEM

QUEUE ONLY. Append this to the existing Monday development queue alongside all previously submitted items. Do not inspect files, modify code, conduct architectural reviews or begin implementation until explicitly authorized.

1. Strategic Vision

MindSpin should evolve beyond a standalone entertainment application into a continuously growing, community-driven musical entertainment and creative platform.

Users, musicians, artists, designers and independent game developers should eventually be able to create, customize, share and potentially monetize their own MindSpin experiences.

Core philosophy: MindSpin isn’t just something you play. It’s something you can help create.

2. Proprietary Core — Open Creative Platform

Retain proprietary ownership and control of MindSpin’s core technology.

Do not open-source the entire application or publicly expose private repositories.

Instead, prepare a controlled creative ecosystem that eventually allows third-party developers and ordinary users to access designated engine capabilities without requiring access to proprietary source code.

Consider open-sourcing selected developer tools, SDK components, documentation and example projects in the future.

3. Architectural Preparation — P1 Priority

All upcoming development should consider future third-party extensibility.

* Establish modular, reusable game engines.
* Standardize audio, harmony and musical synchronization interfaces.
* Establish reusable motion-control and gyroscope systems.
* Develop modular spinner physics and interaction systems.
* Separate visual assets, skins, environments and configurations from core engine logic.
* Establish standardized, versioned content formats.
* Prepare for importing, exporting, saving and sharing custom configurations.
* Avoid unnecessary duplication across games.
* Maintain backward compatibility wherever practical.
* Avoid unnecessary architectural complexity or extensive rewrites that could delay launch.

When authorized, assess the existing codebase and identify the most efficient path toward creator-ready architecture.

4. MindSpin Creator Studio

Develop an eventual visual, no-code creative environment that allows ordinary users to design their own experiences.

Potential creative capabilities include:

* Custom skins, colors, themes and visual effects.
* Custom musical keyboards and geometric instrument layouts.
* Custom fidget spinner configurations.
* Independent rotating wheels, rings and master spinner structures.
* Custom drum pads, beats and instrument combinations.
* Musical arrangements and loop configurations.
* Racing circuits and off-road environments.
* Musical roller coaster tracks.
* Pinball layouts.
* Custom game environments and challenges.
* Additional creative modules as the platform expands.

Users should be able to save, duplicate, modify, export and eventually share their creations.

Basic creative capabilities should be available to free users to encourage participation and organic growth.

5. MindSpin Developer SDK

Prepare for an eventual documented software development kit allowing independent developers to create entirely new games and experiences within MindSpin.

Provide controlled access to designated capabilities, including:

* Musical instruments and audio libraries.
* Harmony and automatic musical synchronization.
* Gyroscope and motion controls.
* Touch and multi-touch interactions.
* Spinner physics.
* Game physics and reusable gameplay mechanics.
* Scoring and challenge systems.
* Visual effects and animation.
* Approved recording and playback capabilities.

Third-party games must operate within appropriate security boundaries and restricted permissions.

Developers should not have unrestricted access to user information, payment systems or proprietary infrastructure.

6. Community Sharing and Discovery

Establish an eventual community ecosystem where users can:

* Publish approved creations.
* Share creations through direct links.
* Discover other creators and their work.
* Save favorite creations.
* Duplicate and remix creations where permitted by the original creator.
* Receive proper attribution for their work.
* Participate in creative challenges and competitions.
* Submit feedback on experimental games.
* Follow selected creators in future versions.

Integrate community content into the existing MindSpin Discovery, Coming Soon, Experimental Lab and What’s New systems.

Allow exceptional community creations to be featured directly within the MindSpin wheel.

Preserve MindSpin’s entertainment-first philosophy. Avoid turning the platform into a conventional social media feed.

7. Founding Creators Program

Consider introducing a Founding Creators Program around the February 14, 2027 launch.

Invite musicians, artists, designers, independent developers and enthusiastic early adopters to participate in the evolution of MindSpin.

Potential benefits include:

* Early access to creative tools.
* Access to experimental features.
* Founding Creator recognition.
* Featured community creations.
* Opportunities to influence future development.
* Potential future monetization opportunities.

Use creator participation as an organic marketing and community-building strategy.

8. Future Community Marketplace

Prepare for an optional marketplace supporting both free and paid community-created content.

Potential marketplace categories:

* Skins and themes.
* Musical keyboards.
* Fidget spinner configurations.
* Instrument and sound packs.
* Game environments.
* Original games.
* Expansion collections.

Consider a creator-friendly revenue-sharing model, with an illustrative 80% creator / 20% MindSpin split, subject to payment processing costs, taxes, platform expenses and final business decisions.

Preserve the existing proposed one-time purchase model for the standard MindSpin edition.

Community marketplace purchases should remain optional and should not introduce mandatory subscriptions or third-party advertising.

9. Security, Ownership and Quality Control

Anticipate the following requirements before allowing public third-party submissions:

* Sandboxed execution of third-party code.
* Restricted permissions and secure APIs.
* Content validation and performance testing.
* Creator attribution and ownership agreements.
* Copyright and intellectual property protections.
* Music, sound and visual asset licensing requirements.
* Content moderation and age-appropriate classifications.
* Reporting and takedown procedures.
* Privacy-conscious analytics.
* Server-side purchase verification.
* Protection against malicious content and unauthorized access.

Maintain control over what is officially distributed within MindSpin.

10. Organic Growth Strategy

Design the ecosystem to encourage a sustainable growth cycle:

More creators → More content → More players → More revenue opportunities → More creators.

Enable users to share direct links to their custom creations and promote their experiences externally through social media and other channels.

Every creator should have the potential to become an organic ambassador and distributor of MindSpin.

The objective is to reduce long-term dependence on internal content development while increasing content variety, community loyalty, engagement and replayability.

11. Proposed Implementation Roadmap

December 14–31, 2026

* Architectural assessment and preparation.
* Modular engines and standardized content configurations.
* Continue developing the existing game and spinner queue.

January 2027

* Introduce basic personal customization capabilities where practical.
* Explore saving, importing and exporting custom configurations.
* Continue refining and stabilizing the core product.

February 14, 2027 — Target Public Launch

* Launch a polished core MindSpin experience.
* Include basic creative capabilities if production-ready.
* Consider announcing the Founding Creators Program.
* Showcase upcoming creator capabilities through the Coming Soon wheel.

March–April 2027 — Proposed

* Expand Creator Studio capabilities.
* Introduce controlled community sharing.
* Develop and test the developer SDK with selected creators.

May 2027 onward — Proposed

* Expand third-party game development.
* Introduce curated community content.
* Evaluate and implement marketplace functionality and creator monetization.

All dates are provisional and subject to technical feasibility, development capacity, security requirements and product readiness.

12. Development Priorities

* P1: Creator-ready architectural foundations.
* P2: Basic personal customization and configuration sharing.
* P3: Community publishing, Creator Studio and developer SDK.
* P4: Marketplace, creator monetization and expanded community infrastructure.

Do not allow the full creator ecosystem to delay the February 14 launch.

The immediate objective is to establish the necessary foundations while continuing to develop, expand and refine MindSpin’s existing games, musical instruments and master fidget spinner experiences.

Long-term vision:

MindSpin becomes a continuously evolving entertainment platform where people don’t simply consume content — they participate in creating it.

QUEUE ONLY. Append to all previously submitted Monday development items. Do not perform any work until explicitly authorized.
⸻

ADDENDUM 14 (Mon 14 Dec, 08:32): PERSONAL QR CODES & REFERRAL REWARDS. QUEUE ONLY.
Goal: users become ambassadors through easy in-person and digital sharing.
Function: every registered user gets a persistent referral URL and personal QR code; one-tap QR button everywhere, including mid-game without losing progress; scanning opens the free experience at once; attribution survives registration, PWA install and later paid subscription; referrer credited on verified qualifying purchase.
Pricing/incentives (proposed, configurable, not hard-coded, subject to approval): annual all-access $9.99; 1 paid referral = 50% off next renewal; 2 = next renewal free; maybe first year $8.99 for referred customers; show referral activity, rewards, progress to free renewal.
Later: QR on exported gameplay videos and performances; social share links; multiplayer invites; referral analytics.
Technical: persistent attribution; verified payment events; refunds/chargebacks; self-referral and fraud prevention; auto-apply renewal credits; privacy-conscious; no ads, virtual currencies or energy limits.
Lines: "MindSpin. Play your own game." / "Share the fun. Earn another year."
Notes for Monday: an annual subscription differs from the one-time purchase in CLAUDE.md ("one fair price") and Addendum 13 section 8; decide which. Registered accounts tie to the COPPA review in Addendum 5.

⸻

ADDENDUM 15 (Mon 14 Dec, 08:57): FOUNDATIONAL MUSIC ARCHITECTURE & PERSONAL LIBRARY. HIGH-PRIORITY FOUNDATION. Full text below. Related: Addendum 7 (Studio), 11 (spinner), 13 (creator formats), 14 (referrals).

DEVELOPMENT QUEUE ADDITION — FOUNDATIONAL MUSIC ARCHITECTURE & PERSONAL LIBRARY

Add this to the existing MindSpin development queue as a high-priority foundational architecture initiative. Preserve all previously queued tasks. Do not begin implementation until explicitly authorized.

1. Core Product Philosophy

MindSpin is an interconnected arcade, collection of programmable musical instruments, music production studio and personal creative library.

Users must be able to move seamlessly between gaming and music creation without losing their compositions, customized instruments or creative progress.

The more users engage with MindSpin, the more they can personalize it and make it their own.

2. Universal Musical Project Architecture

Establish a shared, versioned musical project format compatible with all existing and future MindSpin games, keyboards, instruments and studio environments.

Preserve:

* Individual musical tracks.
* Musical notes, events, timing and duration.
* Instrument assignments and sound library versions.
* Keyboard layouts and programmable key functions.
* Tempo, key and harmony settings.
* Loops, beats and rhythmic sequences.
* Volume, effects and mixing parameters.
* Randomized musical parameters required for accurate reproduction.
* Recorded audio tracks where applicable.

Avoid isolated, game-specific recording architectures.

3. Personal Library

Create a centralized personal library accessible throughout MindSpin.

Proposed categories:

* My Soundtracks
* My Studio Projects
* My Recordings
* My Keyboards
* My Instruments
* My Loops
* My Presets

Users should be able to name, organize, duplicate, rename, delete, import, export and share their creations.

4. Non-Destructive Editing

Users must be able to preserve original master projects while creating and experimenting with independent variations.

Support:

* Save Master
* Save As
* Duplicate Project
* Create Remix
* Restore Original
* Undo and Redo

Individual tracks should be independently editable, removable, replaceable, mutable, soloable and adjustable.

Allow users to overdub additional instruments, change tempo, modify harmonies, adjust effects and create entirely new arrangements without altering the original master.

5. Cross-Game Musical Portability

A composition created in Joyride should be accessible within Galactic, Melody Roll, Pinball and other compatible games.

Users should be able to:

* Load an existing soundtrack into a game.
* Continue composing during gameplay.
* Manipulate existing tracks in real time.
* Add new musical layers.
* Save the resulting performance as a separate project.
* Return to the studio for further refinement.

Establish compatibility standards for all future games.

6. Standalone Music Studio

The studio must function independently of arcade gameplay.

A user should be able to enjoy MindSpin exclusively as a music creation environment without ever playing an arcade game.

Integrate existing programmable keyboards, harmony engine, instrument libraries, loop pedals and multitrack recording functionality into a unified studio experience.

7. Local-First Storage Architecture

Prioritize on-device processing and storage to minimize recurring infrastructure expenses.

* Use IndexedDB or another appropriate persistent local storage solution.
* Store editable musical project data locally.
* Store recorded audio locally.
* Support offline creation, editing and playback where assets are available.
* Allow export of finished audio and editable project files to the device’s native file system.
* Provide backup, restore and reimport functionality.
* Include storage management and clear warnings regarding browser data deletion or eviction.
* Evaluate optional cloud synchronization later without making it a requirement.

Do not introduce unnecessary server-side audio processing or cloud storage expenses.

8. Sharing and Referral Integration

Allow users to share finished soundtracks, compatible editable projects and musical performances.

Where appropriate, provide an optional personalized MindSpin referral link or QR code, integrating with the previously queued referral rewards system.

9. Architectural Review

Before implementation:

* Audit the existing musical engine and recording infrastructure.
* Identify reusable components.
* Identify compatibility issues across existing games.
* Establish a migration strategy that preserves existing functionality.
* Evaluate iOS and Android PWA storage, audio processing and export limitations.
* Propose a phased implementation plan.
* Avoid unnecessary dependencies, infrastructure expenses and architectural duplication.

10. Permanent Development Principles

* One shared musical engine.
* One universal musical project format.
* One interconnected personal library.
* Non-destructive creative experimentation.
* Local processing and storage wherever practical.
* Immediate accessibility with progressively discoverable depth.
* User ownership and portability of creative work.
* No unnecessary complexity imposed on casual players.

MindSpin. Play your own game.

A fidget spinner for the mind.

The more you play, the more it becomes yours.

QUEUE ONLY. Do not implement, modify code or conduct extensive research until explicitly authorized.
⸻

ADDENDUM 16 (Mon 14 Dec, 09:03): CHUTES & GROOVES (working title), original vertical musical platformer. Full text below. Related: Addendum 15 (project format/library); maze engine (5.10).

DEVELOPMENT QUEUE ADDITION — CHUTES & GROOVES

Add this original game concept to the existing MindSpin development queue. Preserve all previously queued tasks and priorities. Do not begin implementation until explicitly authorized.

1. Game Concept

An original vertical arcade platformer inspired by the general gameplay mechanics of Donkey Kong and Chutes and Ladders, combined with MindSpin’s motion controls, programmable musical instruments and recording capabilities.

The player navigates a multilevel scaffolding structure consisting of horizontal platforms, ladders, chutes and moving obstacles, attempting to reach the top while simultaneously creating an original musical soundtrack.

2. Motion Controls

* Tilt the phone backward toward the player to climb up a ladder.
* Tilt the phone forward away from the player to climb down a ladder.
* Tilt left or right to move horizontally along platforms.
* Quickly flick the phone upward to jump over obstacles.
* Return to the neutral position to stop movement.
* Use proportional movement speed based on the degree of tilt.
* Include adjustable motion sensitivity and neutral-position calibration.
* Include optional inverted vertical controls.
* Provide alternative touchscreen controls.

Distinguish intentional jumping gestures from ordinary directional tilting to prevent accidental jumps.

Validate the natural feel and responsiveness of these controls through actual iPhone gameplay testing.

3. Gameplay Mechanics

* Navigate increasingly challenging multilevel scaffolding structures.
* Climb ladders and traverse horizontal platforms.
* Avoid or jump over rolling barrels, balls and other moving obstacles.
* Introduce multiple routes to reach the top.
* Incorporate musical collectibles and environmental interactions.
* Introduce increasingly complex platform and ladder arrangements as difficulty progresses.
* Explore chutes that may send players backward, provide shortcuts or create alternative routes.

Chute mechanics remain intentionally undecided. Experiment with different approaches before selecting the most enjoyable implementation. Chutes do not necessarily have to function exclusively as penalties.

4. Musical Integration

The scaffolding itself should function as an interactive musical instrument.

* Ascending ladders can trigger rising arpeggios and melodic sequences.
* Descending ladders can trigger descending musical sequences.
* Chutes can generate glissandos, drum fills and musical transitions.
* Jumping can trigger percussion, chords, harmonies or programmable effects.
* Different platforms can introduce different instruments, rhythms and musical layers.
* Collectibles can introduce additional loops, melodies and harmonies.
* Environmental musical triggers should be customizable.

Maintain independently playable keyboards throughout gameplay, allowing players to simultaneously navigate the scaffolding and compose music.

Integrate MindSpin’s existing:

* Interchangeable keyboard geometries.
* Programmable keys and musical functions.
* Instrument and sound libraries.
* Harmony assistance engine.
* Loop pedal functionality.
* Multitrack recording capabilities.
* Tempo, volume and effects controls.

Prioritize rich harmonies, rhythms, melodic fills and musical arrangements rather than relying exclusively on isolated individual notes.

5. Recording, Studio and Personal Library Integration

Ensure full compatibility with the previously queued foundational musical architecture.

Players should be able to:

* Record their musical performances during gameplay.
* Save editable multitrack compositions locally on their devices.
* Import existing soundtracks from their personal library.
* Add, remove, replace and manipulate individual musical tracks.
* Continue developing compositions created in other MindSpin games.
* Preserve original master recordings while saving new variations.
* Access and refine compositions in the standalone MindSpin Studio.
* Export and share their finished creations.

Every player should be capable of producing a unique soundtrack while playing the same game.

6. Potential Game Modes

* Zen: Unrestricted exploration and music creation without obstacles, penalties or time limits.
* Classic: Navigate obstacles and reach the top of the scaffolding.
* Survival: Continuously climb increasingly challenging structures.
* Musical: Collect sounds and construct musical arrangements while climbing.
* Race: Timed climbing challenges, personal records and potential future multiplayer competitions.

These modes are proposals for future evaluation, not mandatory simultaneous implementation requirements.

7. Visual Direction

Establish an original, polished arcade aesthetic.

Explore visually engaging scaffolding structures, illuminated platforms, ladders, animated obstacles, musical visualizations and dynamic environmental effects.

Avoid copying Donkey Kong’s characters, copyrighted assets or distinctive level designs.

Prioritize premium graphics, smooth animations and responsive physical movement.

8. Development Principles

* Reuse existing motion-control, collision detection and musical-engine components wherever practical.
* Maintain compatibility with MindSpin’s universal musical project format.
* Avoid unnecessary architectural duplication.
* Prioritize responsive controls and premium sound quality.
* Ensure gameplay remains enjoyable independently of musical complexity.
* Provide immediate accessibility with progressively discoverable depth.
* Allow users to customize and program their musical experiences.
* Preserve MindSpin’s ad-free, unrestricted entertainment philosophy.

Working title: Chutes & Grooves

Climb. Slide. Jump. Compose.

MindSpin. Play your own game.

A fidget spinner for the mind.

The more you play, the more it becomes yours.

QUEUE ONLY. Do not implement, modify existing code or conduct extensive research until explicitly authorized. Preserve all previously queued development tasks.