# Changelog

## v0.3.0 — 2026-12-04 — MindSpin device, master wheel, FidgetSpin, ArtSpin at scale
- MindSpin home: master wheel of 12 portals, FidgetSpin at 12 o'clock; every portal opens on Select (outer ring becomes its sections); portal "door" transition; spin-up opening.
- Layout: screen on top (no duplicate title); wheel just left of centre; cross pad bottom right; Home and Screen bottom left; settings (A/B/C, sounds, resistance) behind the status-bar gear.
- Controls: Home; cross = List / Back / Forward / Open, centre Shuffle (any portal); Screen cycles normal → big + ghost wheel → big + hidden wheel.
- Long lists: flick distance grows with list size; iPod-style jump letter/year while spinning fast; artists A–Z within each movement.
- FidgetSpin: six synthesised sound packs (Bubbles, Electronic, Clicks & drums, Wind chimes, Piano through changing scales, Kalimba), assignable per ring; roulette physics with Light/Medium/Heavy resistance; drum pad on the cross; loop pedal (record, auto layer 2, overdub layers, undo, stop/clear; red = recording, green = playing); varied flings and a catch-the-rings game; browsing clicks Off/Soft/On.
- ArtSpin: 2,688 works, 78 topics, 15 periods (new: Early Photography, Pyramids & Giza, Mummies & Coffins, Venetian Renaissance, Mannerism, French Baroque and more); public-domain images from the Met, Art Institute of Chicago and National Gallery of Art, credited and linked.
- Hosted build (`device/build.py --web` → `docs/`) loads images straight from the museums; artifact build bundles them.
- iPhone: haptic ticks via the native switch control (iOS 18+); wider audio unlock.


## v0.2.0 — 2026-12-04 — ArtSpin channel, graphite skin, thumb controls
- New channel: ArtSpin, a tour of The Met's collection. 14 collection areas, 42 movements, 55 artists, 96 works.
- Every work expands into facets: Story, Look closer, Same era / Closest in time, Made in (place + TravelSpin tunnel), Medium & making, More by the artist. Facets link across the whole collection (the "tunnels").
- Graphite brushed-metal iPod skin; wheel restyled (outer machined grooves, middle dimples, inner knurl, brushed aluminium Select).
- Live colour screen in the top third: boot sequence, Ken Burns motion, iPod-style status bar, live selection strip, iPod list mode.
- Controls per founder layout: Back + Shuffle (left); thumb pad List / Prev / Next / Open (right). Corner keys removed in ArtSpin.
- Three-ring touch engine and variants A/B/C unchanged from v0.1.0.
- tools/fetch_met_images.py: resolves each work to a Met open-access object and downloads its image (untested: no network here).
- NewsSpin v0.1.0 kept unchanged as its own build and artifact.

## v0.1.0 — 2026-12-04 — first playable baseline
- Three independently rotating rings + centre Select; drag, flick momentum (capped at 6 detents), magnetic detents, snap.
- Ergonomic variants A (radial zones), B (focus + lock), C (short stroke); switch live from the A/B/C control.
- Gesture lock per touch, boundary deferral, pointer capture, safe centre, tap-to-jump (A/C), multi-touch per ring.
- Mechanical clicks per ring pitch (Web Audio) + Select clunk; sound toggle; vibration where the browser supports it.
- Resistance setting (Light / Medium / Firm) changes detent magnetism and momentum decay.
- NewsSpin: 10 sections, 5 geographic editions (World, New York, San Diego, London, Madrid), Sections index, Recent discoveries.
- Football deep path: Football › Premier League › Manchester City › Erling Haaland › Career / Goals / Norway / Records / Last match / Dortmund years; plus 9 other leagues and competitions.
- Viewport: full-bleed artwork, overlaid headline, compact score pill, expand on tap; article view with related-discovery portals; exact return.
- Random discovery mode separated from navigation and labelled on screen.
