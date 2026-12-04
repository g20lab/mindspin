# MindSpin

**Don't scroll. Spin.** MindSpin is a handheld discovery device in a web page: an iPod-like body with a three-ring click wheel that you spin through art, music, history, travel, food and more. It is built for curious people of every age, with young people especially in mind: curated content, no ads, no tracking, no feeds.

Live site: https://g20lab.github.io/mindspin/

## What works today (v0.3.0)

- **The device.** Graphite skin; three independently rotating rings plus a centre Select; Home and Screen buttons; a cross pad (List, Back, Forward, Open, Shuffle in the centre). Variants A/B/C set how the rings respond to your thumb. Screen size cycles normal → big with a ghost wheel → big with the wheel hidden.
- **The master wheel:** 12 portals, one per outer-ring detent: FidgetSpin, ArtSpin, MusicSpin, HistorySpin, NatureSpin, TravelSpin, FoodSpin, AstroSpin, LitSpin, LingoSpin, WisdomSpin and MindBlown. Select goes through a portal; Home comes back out.
- **ArtSpin:** 2,688 works in 78 topics across 15 periods, from the pyramids to early photography, each with a public-domain image from The Metropolitan Museum of Art, the Art Institute of Chicago or the National Gallery of Art (CC0), credited and linked to its museum page.
- **FidgetSpin:** a sensory toy. Six synthesised sound packs (assignable per ring), roulette-style spins with Light/Medium/Heavy resistance, a drum pad on the cross, a loop pedal with layers, and a catch-the-rings game.
- The other portals show their sections and open later.

## Layout

| Path | What it is |
|---|---|
| `device/` | The MindSpin device: `shell.html`, `engine.js` (rings, gestures, navigation, screen, sound), `portals.js` (master wheel), styles, `build.py` |
| `artspin/` | ArtSpin content: `content.js` (the original 96 featured works with stories), `plan_*.py` (curation plans), `harvest.json` and `broad.json` (museum records), `remote_images.json` (image addresses), `images/manifest.json` (credits) and `tools/` (the harvesters) |
| `tests/run_mindspin.py` | Headless-Chrome tests at iPhone sizes with emulated touch |
| `docs/` | The built website served by GitHub Pages |
| `src/`, `build.py` | NewsSpin v0.1 prototype (parked) |

## Build and test

```bash
python3 device/build.py --web          # builds docs/index.html (images load from the museums)
cd docs && python3 -m http.server 8765 &
MS_URL=http://localhost:8765/ python3 tests/run_mindspin.py 844 390
```

`python3 device/build.py` (without `--web`) builds a self-contained version with bundled images into `dist/` for hosts that cannot load images from other sites.

## Content and licences

- Images: public domain / CC0 open access from The Met, the Art Institute of Chicago and the National Gallery of Art; six Met photographs via Wikimedia Commons (CC0). Every work names its museum and links to its record.
- Museum facts (titles, dates, materials) come from each museum's open data. Topic introductions, artist notes and stories are MindSpin editorial, AI-drafted, and still need fact-checking.
- MindSpin is not affiliated with or endorsed by any museum.
- A licence for the code has not been chosen yet.
