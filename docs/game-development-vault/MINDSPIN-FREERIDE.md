MINDSPIN — FUTURE GAME DEVELOPMENT SPECIFICATION

MINDSPIN FREERIDE

Motion-Controlled Musical Downhill Mountain Biking

STATUS: ARCHIVE ONLY — DEVELOPMENT NOT AUTHORIZED

1. Immediate instructions

Do not begin developing, prototyping, generating assets, installing dependencies or modifying any existing MindSpin games.

Create a permanent Game Development Vault within the existing MindSpin GitHub repository, if one does not already exist.

Suggested directory structure:

docs/game-development-vault/

Save this entire specification as:

MINDSPIN-FREERIDE.md

Maintain an index of archived game concepts identifying their development status, priority and dependencies.

This game should be classified as:

* Status: Archived — awaiting authorization
* Category: Motion-controlled musical sports and adventure
* Priority: High-value future development candidate
* Development authorization: Pending founder approval

Preserve this specification in its entirety. Do not abbreviate, reinterpret or reduce it to a minimal viable product.

Once archived, confirm the file location and stop. Do not consume additional compute researching or developing this game until explicitly authorized.

⸻

2. Game vision

Develop an exceptional downhill mountain biking arcade experience inspired by the excitement, freedom, visual depth and physical movement demonstrated by commercially successful downhill biking games such as Descenders.

MindSpin Freeride must be an original game with original visual assets, environments, mechanics and musical integration.

The objective is not to replicate Descenders but to combine:

* Downhill mountain biking
* Immersive environments
* Motion-controlled gameplay
* Airborne tricks and stunts
* Procedurally generated trails
* Musical composition through gameplay
* MindSpin’s integrated music production studio
* Competitive and recreational gameplay
* Exceptional replayability

The phone itself should become the bicycle controller.

The player should feel as though they are physically guiding a mountain bike down a mountain while simultaneously creating a dynamic musical soundtrack.

The experience should be exhilarating, intuitive, visually beautiful and musically satisfying.

3. Non-negotiable development philosophy

This must not become another generic racing game with a bicycle substituted for a car.

It must have its own distinctive physics, gameplay, visual identity, movement, challenges and emotional experience.

Do not produce a basic flat road with repetitive scenery, floating obstacles and a minimally animated bicycle.

The target is a polished, commercially credible arcade game.

Prioritize:

* Immediate engagement
* Intuitive controls
* Convincing movement
* Visual depth
* Responsive physics
* Musical satisfaction
* Minimal interface friction
* High replay value
* Performance on mobile devices

The game must achieve a minimum founder-approved quality rating of 8/10 before being considered ready for release.

4. Core motion-control system

Use MindSpin’s existing motion-control architecture wherever appropriate, extending it specifically for mountain biking.

Ground controls

Physical phone movement	Bicycle response
Tilt left	Steer and lean left
Tilt right	Steer and lean right
Tilt forward	Accelerate or shift weight forward
Tilt backward	Brake or shift weight backward
Quick upward flick	Bunny hop
Controlled backward pitch	Lift front wheel or perform a manual
Return to neutral	Stabilize rider and bicycle

Airborne controls

Physical phone movement	Bicycle response
Rotate left or right	Horizontal spin
Pitch forward	Front flip
Pitch backward	Backflip
Lateral tilt	Whip or tabletop
Combined rotation and pitch	Advanced trick combinations
Return to neutral	Prepare for landing

These mappings are initial design proposals and must be validated through actual device testing.

Use device orientation and acceleration data intelligently. Do not confuse normal steering movements with deliberate trick gestures.

Introduce:

* Automatic motion calibration
* Manual recalibration
* Adjustable sensitivity
* Neutral-position detection
* Motion smoothing
* Configurable dead zones
* Gesture thresholds
* Accidental gesture prevention
* Context-sensitive airborne and ground controls
* Left-handed and right-handed accessibility where appropriate

The player must be able to perform tricks without losing sight of the screen or physically rotating the phone through uncomfortable angles.

A small deliberate gesture may initiate a complete animated trick.

Do not require exaggerated or unsafe physical movements.

Touch-control alternative

Provide a complete optional touch-control system for players who:

* Prefer traditional controls
* Have limited mobility
* Are seated in public transportation
* Cannot comfortably use motion controls
* Use devices without compatible motion sensors

Motion controls should remain the signature experience, but they must not be mandatory.

5. Bicycle physics and rider animation

Develop convincing arcade-style physics that balance realism with entertainment.

Include:

* Gravity-driven downhill acceleration
* Momentum
* Braking
* Surface-dependent traction
* Bicycle leaning
* Rider weight distribution
* Front and rear suspension
* Jump trajectories
* Airborne rotation
* Landing impact
* Speed-dependent steering
* Terrain-dependent handling
* Loss of balance
* Controlled drifting
* Wheelies and manuals
* Collision detection
* Recovery and respawn

Different terrain should feel meaningfully different.

Snow, ice, dirt, gravel, rock, mud, wooden ramps and futuristic synthetic surfaces should influence traction and handling.

The bicycle and rider must visibly respond to terrain.

The wheels should rotate correctly, suspension should compress during landings, and the rider should lean naturally into corners.

Avoid stiff character movement, disconnected animations and floating bicycle behavior.

Physics should be forgiving enough to encourage experimentation without eliminating the satisfaction of mastering difficult maneuvers.

6. Camera and visual perspective

The default perspective should be an immersive third-person chase camera positioned behind and slightly above the rider.

Include, where technically appropriate:

* Dynamic camera positioning
* Smooth camera tracking
* Speed-dependent field of view
* Subtle landing feedback
* Anticipatory camera movement around curves
* Cinematic airborne moments
* Optional first-person perspective
* Optional closer third-person perspective
* Optional cinematic replay camera

The environment must communicate elevation, speed, scale and distance.

The player should be able to see upcoming turns, ramps, obstacles and potential alternative routes.

Camera effects must never compromise playability.

Provide reduced-motion options for players susceptible to motion sickness.

7. Four flagship environments

Each environment must have a distinctive visual identity, terrain, atmosphere, musical personality and gameplay challenges.

These must not be identical courses with different background colors.

A. Alpine Forest

A lush mountain biking environment inspired by dramatic alpine landscapes.

Visual elements:

* Towering pine forests
* Mountain ridges
* Green valleys
* Distant peaks
* Waterfalls
* Streams
* Rocky trails
* Wooden bridges
* Fallen trees
* Sunlight filtering through branches
* Morning mist
* Dynamic shadows
* Forest clearings

Gameplay elements:

* Technical forest trails
* Tight turns between trees
* Wooden ramps
* Natural jumps
* Root-covered terrain
* Narrow bridges
* Steep descents
* Hidden shortcuts
* Ridge-line riding

Musical identity:

* Organic percussion
* Acoustic textures
* Ambient synthesizers
* Warm bass
* Melodic instrumental harmonies
* Nature-inspired sound design

The environment should alternate between peaceful beauty and exhilarating downhill action.

B. Desert Canyon

A dramatic red-rock desert environment with expansive landscapes and challenging terrain.

Visual elements:

* Red sandstone formations
* Deep canyons
* Rock arches
* Dust clouds
* Dramatic cliffs
* Golden sunlight
* Distant mesas
* Sunset skies
* Desert vegetation
* Eroded rock formations

Gameplay elements:

* Canyon-edge trails
* Rock drops
* Loose gravel
* Natural rock ramps
* Gap jumps
* Technical switchbacks
* Narrow passages
* High-speed open sections
* Multiple descending routes

Musical identity:

* Deep percussion
* Cinematic bass
* Atmospheric guitar
* Electronic textures
* Expansive melodic arrangements
* Dramatic rhythmic builds

The desert should feel fast, expansive and adventurous.

C. Snow Peaks

A high-altitude winter environment with spectacular mountain views.

Visual elements:

* Snow-covered peaks
* Glaciers
* Frozen waterfalls
* Ice formations
* Snow-covered pine trees
* Mountain cabins
* Snow particles
* Blue shadows
* Sunlight reflecting off snow
* Cloud layers below the mountain
* Optional northern lights

Gameplay elements:

* Reduced traction
* Controlled slides
* Snow banks
* Ice patches
* Frozen bridges
* Mountain ridges
* Snow ramps
* Challenging braking
* Snow-covered technical trails

Musical identity:

* Atmospheric electronic music
* Bell-like melodic instruments
* Airy synthesizers
* Deep cinematic bass
* Spacious harmonies
* Crystalline sound textures

This environment should combine visual tranquility with challenging and exciting riding.

D. Neon City

A futuristic downhill urban freeride environment.

Visual elements:

* Cyberpunk-inspired architecture
* Illuminated skyscrapers
* Neon signs
* Rooftops
* Elevated pathways
* Glowing tunnels
* Futuristic bridges
* Reflective surfaces
* Animated lighting
* Holographic elements
* Dramatic nighttime skylines

Gameplay elements:

* Rooftop descents
* Urban ramps
* Elevated platforms
* Wall-adjacent riding
* Futuristic halfpipes
* Long gap jumps
* High-speed tunnels
* Alternative rooftop routes
* Vertical drops
* Precision landing challenges

Musical identity:

* Synthwave
* Electronic dance music
* Drum and bass
* House
* Futuristic percussion
* Electronic bass lines
* Arpeggiated synthesizers

Environmental lighting should react intelligently to musical events and player accomplishments.

Neon City should feel like riding through a living musical instrument.

8. Future environment expansion

Architect the game so that additional environments can be introduced without rebuilding the core engine.

Potential future environments:

* Tropical rainforest
* Volcanic island
* Coastal cliffs
* Autumn mountain forest
* Japanese mountain village
* Abandoned industrial complex
* Lunar landscape
* Martian terrain
* Surreal musical dreamscape

These are future expansion opportunities, not requirements for the initial release.

9. Trail generation and replayability

Develop a modular trail-generation system capable of producing varied and convincing downhill routes.

Combine carefully designed trail segments with controlled procedural generation.

Include:

* Variable elevation
* Banked corners
* Switchbacks
* Natural jumps
* Artificial ramps
* Technical obstacles
* Straight acceleration sections
* Multiple route choices
* Hidden paths
* Optional shortcuts
* Different difficulty levels
* Different trail lengths

Procedural generation must respect bicycle physics and produce traversable routes.

Never generate impossible jumps, inaccessible paths, abrupt terrain seams or unavoidable collisions.

Use seeded generation so that players can replay and share particular courses.

Include a selection of handcrafted flagship trails to establish the visual and gameplay quality standard before expanding procedural generation.

10. Musical gameplay engine

Music must be fundamental to the experience rather than a background soundtrack.

Reuse and extend MindSpin’s shared harmony, rhythm, instrument and music-production architecture.

Every significant riding action should have a meaningful musical consequence.

Musical actions

* Pedaling introduces rhythmic percussion.
* Acceleration increases musical energy.
* Steering through melodic paths introduces notes, phrases and harmonies.
* Riding through musical markers activates instruments.
* Successful jumps trigger fills and musical flourishes.
* Airborne tricks introduce additional harmonic layers.
* Trick combinations create increasingly elaborate arrangements.
* Perfect landings trigger satisfying bass drops or rhythmic accents.
* Successful cornering can activate melodic responses.
* Sustained clean riding develops musical progression.
* Discovering hidden routes unlocks musical variations.
* Completing a descent produces a musical resolution.

Avoid assigning only isolated single notes to every action.

The experience must generate:

* Chords
* Harmonies
* Rhythmic phrases
* Bass lines
* Drum fills
* Melodic sequences
* Arpeggios
* Instrumental textures
* Musical transitions

Intelligent musical assistance

MindSpin’s musical intelligence should ensure that even inexperienced players produce pleasing music.

Include:

* Key and scale locking
* Harmonic compatibility
* Beat synchronization
* Quantization
* Intelligent chord selection
* Automatic melodic accompaniment
* Rhythmic infills
* Smooth musical transitions
* Dynamic instrument layering
* Adjustable musical complexity

The player should not need formal musical knowledge.

Even imperfect riding should produce an enjoyable soundtrack.

Poor performance should not create unpleasant, chaotic or excessively dissonant music.

Musical route selection

Where appropriate, different trail branches should offer different musical possibilities.

For example:

* Left route introduces a bass sequence.
* Right route introduces a melodic instrument.
* A technical jump activates percussion.
* A hidden shortcut introduces a new harmonic progression.

This allows players to create different musical compositions by choosing different routes through the same environment.

Musical markers should complement the landscape rather than making the entire environment look like a generic rhythm game.

11. Integrated Jam Mode and music studio

Freeride must include MindSpin’s shared Jam Mode and integrated music production capabilities.

Do not omit or replace these features with a simplified music player.

Players must be able to:

* Open and close the musical keyboard.
* Select instruments.
* Create original melodies.
* Record multiple tracks.
* Create percussion loops.
* Adjust tempo.
* Adjust individual instrument volumes.
* Mute and solo tracks.
* Layer harmonies.
* Record original soundtracks.
* Loop their compositions.
* Save their music.
* Ride while their own soundtrack plays.

When the keyboard is closed, the game should return to its maximum available viewport without interrupting music playback.

Avoid permanently compressing the gameplay area to accommodate music controls.

Provide three complementary music experiences:

Create and Ride

Players create their soundtrack in Jam Mode, then ride while it plays.

Ride and Create

The player’s riding actions dynamically generate an original musical composition.

Hybrid Mode

The player’s existing soundtrack continues playing while riding actions introduce additional compatible musical layers.

Allow gameplay-generated musical tracks to be recorded, saved and subsequently edited in the shared MindSpin studio.

A player should be able to finish a ride, open the studio and continue developing the music created during that ride.

Where technically feasible, saved compositions should be usable across other MindSpin games.

12. Sound design

Separate musical composition from environmental sound effects.

Include:

* Tire movement over different surfaces
* Suspension compression
* Wind
* Bicycle mechanisms
* Braking
* Landing impacts
* Gravel displacement
* Snow movement
* Water
* Environmental ambience
* Subtle rider movement

Environmental sounds must enhance immersion without overpowering the music.

Provide separate volume controls for:

* Music
* Environmental sound
* Gameplay effects
* Individual musical instruments
* Master volume

Include optional haptic feedback for landings, collisions, tricks and important musical events.

Use original or appropriately licensed audio assets.

13. Tricks and stunt system

Include a progression of accessible and advanced bicycle tricks.

Potential tricks:

* Bunny hop
* Wheelie
* Manual
* Front flip
* Backflip
* 180-degree spin
* 360-degree spin
* 720-degree spin
* Tailwhip
* Tabletop
* Barspin
* No-hander
* Superman
* Combined aerial maneuvers

Tricks should be visually recognizable and physically convincing within the game’s arcade physics model.

Reward:

* Clean execution
* Airtime
* Rotation accuracy
* Successful landings
* Trick variety
* Consecutive combinations
* Creativity
* Difficulty

Do not reward repetitive exploitation of a single easy trick indefinitely.

Provide musical rewards that grow with successful combinations.

14. Gameplay modes

Free Ride

No time pressure. Explore, ride, perform tricks and enjoy creating music.

Downhill Race

Reach the finish line as quickly as possible while maintaining control.

Trick Attack

Maximize stunt scores through jumps, combinations and precision landings.

Musical Journey

Create the most interesting musical arrangement through route selection and riding actions.

Precision Ride

Reward clean cornering, accurate jumps, controlled braking and minimal collisions.

Endless Descent

A continuously generated downhill experience with increasing difficulty.

Zen Ride

A relaxing, low-pressure experience emphasizing scenery, gentle riding and ambient music.

Daily Challenge

A shared seeded course with standardized conditions and optional competitive scoring.

Ghost Race

Race against a previously recorded personal best or another player’s recorded performance.

Future Multiplayer

Explore asynchronous competition, friend challenges and eventual real-time multiplayer after the single-player experience is polished.

Reuse MindSpin’s broader competitive architecture where appropriate.

Do not introduce public chat or unnecessary social complexity.

15. Difficulty and accessibility

Include three primary difficulty levels.

Beginner

* Assisted steering
* Forgiving landings
* Wider trails
* Reduced obstacle density
* Simplified tricks
* Optional automatic braking
* Strong musical assistance

Intermediate

* More responsive controls
* Technical trails
* Increased speed
* More demanding landings
* Greater trick freedom

Expert

* Advanced physics
* Narrow trails
* More difficult terrain
* Precise weight management
* Complex stunt combinations
* Reduced automatic assistance

Difficulty should affect gameplay, not the fundamental ability to create enjoyable music.

Additional accessibility options:

* Reduced motion
* Reduced flashing
* Adjustable visual effects
* High-contrast indicators
* Adjustable control sensitivity
* Touch-control alternatives
* Haptics on/off
* Independent audio settings
* Optional steering assistance

16. Bicycle selection and customization

Provide bicycles with meaningful handling differences rather than cosmetic variations alone.

Potential categories:

* Trail bike
* Downhill bike
* Freeride bike
* Enduro bike
* Futuristic performance bike

Potential attributes:

* Acceleration
* Maximum speed
* Braking
* Suspension
* Airborne handling
* Traction
* Stability
* Agility

Allow tasteful customization of:

* Bicycle frame
* Wheels
* Rider clothing
* Helmet
* Color schemes
* Trail effects

Avoid pay-to-win mechanics.

Do not introduce unnecessary virtual currencies, loot boxes or manipulative progression systems.

17. Scoring and progression

Track meaningful accomplishments:

* Distance traveled
* Completion time
* Maximum speed
* Airtime
* Successful tricks
* Trick combinations
* Landing accuracy
* Clean riding
* Route discoveries
* Musical creativity
* Personal bests

Develop separate riding and musical performance metrics.

Do not penalize musical experimentation simply because it produces a slower completion time.

Reward different playing styles.

Allow players to pursue speed, technical mastery, musical creativity or relaxed exploration.

18. User interface and onboarding

The player must reach actual gameplay quickly.

Avoid:

* Excessive introductory screens
* Mandatory account creation before trying the game
* Long tutorials
* Repeated promotional interruptions
* Screens dominated by locked content
* Confusing navigation
* Excessive loading sequences

Suggested flow:

1. Select Freeride.
2. Choose an environment or immediately begin the default ride.
3. Calibrate motion controls if necessary.
4. Start riding.

Introduce additional controls through brief contextual guidance.

Keep the gameplay HUD minimal.

Display only relevant information:

* Speed
* Score
* Trick combination
* Musical activity
* Progress
* Pause
* Jam Mode toggle

Maintain MindSpin’s shared visual language while giving Freeride a distinctive identity.

Landscape orientation should be evaluated as the preferred immersive gameplay experience, while portrait support should be assessed against actual usability and performance.

19. Graphics and presentation quality

The game must have visual depth, atmospheric richness and a convincing sense of speed.

Prioritize:

* High-quality terrain
* Detailed bicycle and rider silhouettes
* Convincing environmental geometry
* Natural lighting
* Atmospheric perspective
* Dynamic shadows where affordable
* Particle effects
* Environmental animation
* Visually satisfying landings
* Distinctive environmental color palettes
* Smooth transitions
* High-quality interface typography

A polished stylized 3D aesthetic is acceptable and may be preferable to poorly executed photorealism.

Do not sacrifice gameplay responsiveness for unnecessary graphical complexity.

Visual effects should respond to the music where appropriate, especially in Neon City, without overwhelming the player.

20. Technical architecture

Inspect the existing MindSpin repository before implementation.

Reuse existing systems wherever appropriate:

* Motion controls
* Device calibration
* Shared audio engine
* Harmony engine
* Instrument library
* Jam Mode
* Loop recording
* Music storage
* User preferences
* Scoring
* Competition
* Shared navigation
* Entitlement management
* Local persistence

Evaluate suitable mobile-compatible 3D rendering and physics technologies based on the existing application architecture.

Potential technologies may include Three.js, React Three Fiber, WebGL and compatible lightweight physics libraries.

These are candidates, not instructions to install new dependencies automatically.

Choose technologies based on:

* Actual mobile performance
* Compatibility with MindSpin
* Bundle size
* Maintainability
* Rendering quality
* Physics capabilities
* Battery consumption
* Development efficiency

Do not introduce a separate game engine or major dependency without a clear technical justification.

Maintain modular architecture separating:

* Terrain generation
* Bicycle physics
* Rider animation
* Input handling
* Camera control
* Trick recognition
* Audio integration
* Scoring
* Environment assets
* Game state
* User interface

21. Mobile performance

MindSpin is a phone-first entertainment platform.

Prioritize actual iPhone and Android gameplay rather than desktop-only demonstrations.

Target smooth 60 FPS gameplay on capable devices, with a stable 30 FPS fallback where necessary.

Use:

* Adaptive graphical quality
* Efficient geometry
* Level-of-detail systems
* Instanced environmental objects
* Texture optimization
* Asset compression
* Object pooling
* Selective asset loading
* Efficient collision geometry
* Resource cleanup
* Battery-conscious rendering

Avoid loading all four environments simultaneously.

Cache appropriate assets locally where practical.

Support the existing MindSpin PWA architecture and offline capabilities where feasible.

Handle browser motion permissions and audio activation gracefully.

Test backgrounding, screen locking, interrupted sessions, device rotation and audio recovery.

22. Saving and sharing

Reuse MindSpin’s local-first storage philosophy.

Allow players to save:

* Original soundtracks
* Musical loops
* Personal bests
* Favorite trails
* Course seeds
* Bicycle preferences
* Control settings
* Completed challenges

Where technically feasible, allow players to export original musical compositions and share short gameplay highlights.

Consider a cinematic replay feature capable of producing compelling social media footage with the player’s own soundtrack.

Do not introduce expensive cloud infrastructure for features that can reasonably operate locally.

23. Freemium integration

Freeride must integrate with MindSpin’s shared entitlement and trial architecture.

Do not create an independent subscription or payment system.

The free experience should allow users to understand the game’s quality and musical differentiation before encountering a purchase decision.

Respect MindSpin’s eventual platform-wide rules concerning:

* Limited daily gameplay trials
* Approximately 90–120-second game demonstrations where appropriate
* Daily game-selection limits
* Separate music-creation allowances
* Paid all-access entitlements

These commercial rules remain subject to founder approval and must not be hard-coded prematurely.

Never interrupt an airborne trick or critical gameplay moment with an abrupt payment screen.

Avoid advertising and unnecessary commercial friction.

24. Development sequence — only after authorization

Phase 1: Technical assessment

Inspect existing architecture and determine reusable systems, performance constraints, dependencies and implementation requirements.

Phase 2: Core riding experience

Build one exceptional Alpine Forest trail with convincing bicycle physics, camera behavior, terrain, steering, braking and jumping.

Validate actual motion controls on mobile devices.

Do not proceed simply because the prototype technically functions.

Phase 3: Musical integration

Implement action-generated music, harmonic assistance, Jam Mode, recording and soundtrack playback.

Make the musical experience genuinely enjoyable.

Phase 4: Tricks and scoring

Implement airborne controls, stunt animations, landing evaluation, combinations and progression.

Phase 5: Environmental expansion

Develop Desert Canyon, Snow Peaks and Neon City as individually distinctive gameplay environments.

Phase 6: Procedural trails

Introduce validated modular trail generation, seeded courses and replayability.

Phase 7: Additional gameplay modes

Expand Free Ride, racing, Trick Attack, Musical Journey, Zen Ride and competitive features.

Phase 8: Polish and optimization

Refine graphics, animation, controls, sound, interface, loading performance and mobile responsiveness.

Phase 9: Founder evaluation

Submit playable builds for founder testing.

Do not mark the game complete without explicit approval.

25. Acceptance criteria

Before release, demonstrate that:

* The bicycle feels responsive and convincing.
* Motion controls are intuitive and reliable.
* Tricks can be deliberately executed.
* Landing behavior feels satisfying.
* Terrain has meaningful depth and variation.
* All four environments offer genuinely different experiences.
* Gameplay-generated music sounds pleasing.
* Jam Mode functions seamlessly.
* Original compositions can be recorded and saved.
* The interface is uncluttered.
* Gameplay begins quickly.
* Mobile performance is acceptable.
* The game offers meaningful replayability.
* The experience is distinctive from existing MindSpin games.
* The product is commercially credible.
* No existing MindSpin functionality has been compromised.

The founder must approve the game at a minimum subjective quality rating of 8/10.

26. Final creative direction

MindSpin Freeride should not simply be a mountain biking game accompanied by music.

It should be an experience where the mountain becomes a musical instrument, the bicycle becomes an extension of the player’s physical movements, and every descent becomes an opportunity to create something original.

A player should be able to spend two minutes performing exhilarating tricks, twenty minutes exploring beautiful mountain scenery, or an extended session creating a soundtrack that can be enjoyed beyond the game itself.

The experience should combine the freedom of downhill freeriding, the physical engagement of motion-controlled gaming and the creativity of a musical production studio.

That combination is the reason this game belongs within MindSpin.

⸻

END OF DEVELOPMENT SPECIFICATION

CURRENT AUTHORIZATION: ARCHIVE ONLY.

Save this complete document in the MindSpin GitHub Game Development Vault. Update the vault index, confirm the location, and stop.

Do not begin development until explicitly instructed to do so.