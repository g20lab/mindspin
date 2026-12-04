# Test report — v0.1.0

Run: 2026-12-04 11:59 · headless Chrome, 390×844 @2x, emulated touch (CDP). **26/26 passed.**

Not tested on a real iPhone. Audio and haptics were not verified (headless has no audio output check; iOS Safari has no vibration API).

- PASS — loads without script errors
- PASS — opens on Sports › Football › Premier League
- PASS — wheel fits portrait width
- PASS — A: middle ring turns by drag
- PASS — A: outer ring untouched while middle turns
- PASS — A: inner ring not driven during middle drag
- PASS — A: inner ring turns independently
- PASS — A: outer ring turns one detent per 30°
- PASS — A: boundary touch defers and resolves to the ring you move along
- PASS — A: drag starting on centre rotates nothing
- PASS — A: flick coasts with momentum, capped and snapped to a detent
- PASS — jump places Premier League on the outer ring
- PASS — centre Select enters the focused item
- PASS — rings show City › Haaland › Career path
- PASS — tap on inner ring focuses it
- PASS — Select on a story opens the article
- PASS — closing the article restores the exact wheel position
- PASS — Back restores the previous level exactly
- PASS — B: tap focuses middle ring
- PASS — B: drag anywhere turns only the focused ring
- PASS — C: 60 px stroke on inner ring = 2 detents
- PASS — edition switches to San Diego
- PASS — Sections index jumps to Local (San Diego)
- PASS — Discover lands on a story and labels it as random
- PASS — Back leaves random discovery and restores the previous view
- PASS — no script errors during run

## ArtSpin v0.2.0
Run 2026-12-04 12:39 · 390×844 · **20/20 passed**
- PASS — no script errors at load
- PASS — opens on 19th-Century Europe › Post-Impressionism › Van Gogh
- PASS — screen, wheel and thumb pad all fit on screen
- PASS — middle ring turns alone (2 detents)
- PASS — inner ring turns alone
- PASS — back on Van Gogh after reversing
- PASS — Select enters Van Gogh: outer = his works
- PASS — middle ring = facets of the work, inner = links
- PASS — d-pad Next steps the focused ring by one
- PASS — d-pad List shows the ring as a menu on the screen
- PASS — middle ring reaches "Same era" facet
- PASS — Select on "Same era" enters a list of linked works from other areas
- PASS — Select on a linked work tunnels to it
- PASS — d-pad Open shows the artwork page
- PASS — Back x N returns to the very start exactly
- PASS — Shuffle lands on a work and labels it
- PASS — B: focused middle ring turns from a drag on the outer ring
- PASS — C: 60 px stroke on inner ring = 2 detents
- PASS — every work has 5+ facets and every link facet has content
- PASS — no script errors during run
Run 2026-12-04 12:37 · 390×700 · **20/20 passed**
- PASS — no script errors at load
- PASS — opens on 19th-Century Europe › Post-Impressionism › Van Gogh
- PASS — screen, wheel and thumb pad all fit on screen
- PASS — middle ring turns alone (2 detents)
- PASS — inner ring turns alone
- PASS — back on Van Gogh after reversing
- PASS — Select enters Van Gogh: outer = his works
- PASS — middle ring = facets of the work, inner = links
- PASS — d-pad Next steps the focused ring by one
- PASS — d-pad List shows the ring as a menu on the screen
- PASS — middle ring reaches "Same era" facet
- PASS — Select on "Same era" enters a list of linked works from other areas
- PASS — Select on a linked work tunnels to it
- PASS — d-pad Open shows the artwork page
- PASS — Back x N returns to the very start exactly
- PASS — Shuffle lands on a work and labels it
- PASS — B: focused middle ring turns from a drag on the outer ring
- PASS — C: 60 px stroke on inner ring = 2 detents
- PASS — every work has 5+ facets and every link facet has content
- PASS — no script errors during run
Not tested on a real iPhone; audio/haptics unverified; Met image script untested (no network).
