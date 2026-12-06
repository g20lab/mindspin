# DogSpin build data

The benchmark cartridge. Plan: https://claude.ai/artifact/JyQi5L1KqXjPJdy93QoYHM

## Phase 1: the merged breed list (raw/)
| File | Source | What |
| --- | --- | --- |
| fci.json | fci.be nomenclature | All 364 FCI breeds (344 definitive, 20 provisional): number, group, section, country, standard PDF |
| akc.json | akc.org breed pages | 295 AKC breeds incl. Foundation Stock Service and Miscellaneous: group, origin, sizes, life, popularity 2015-2025, trait scores, health screenings, national club. Facts only: AKC prose is not stored |
| kc.json | thekennelclub.org.uk | Royal Kennel Club breeds A to Z with group (imported-register breeds flagged) |
| ukc.json | ukcdogs.com | United Kennel Club breeds with group |
| manual_matches.json | reviewed by hand | Registry name to Wikidata item where names differ or Wikidata's own registry IDs are wrong |
| merged.json | tools/merge.py | One record per breed with every registry's entry, Wikidata item, varieties |
| merge_report.json | tools/merge.py | Everything the merge could not do automatically, for review |

Rebuild: `python3 dogspin/tools/fci.py && python3 dogspin/tools/akc.py && python3 dogspin/tools/kc_ukc.py && python3 dogspin/tools/merge.py`
(the tools read source pages cached in /tmp/dog; re-download them first on a fresh machine).

## Phase 1 app build (build/)
- `tools/photos.py`: licensed Commons photos per breed (public domain / CC0 / CC BY / CC BY-SA only, with credit lines); patient, cached, resumable.
- `realms.py` + `tools/realms_check.py`: the 12 realms beyond breeds; every item is a verified English Wikipedia article (296) or a breed.
- `tools/build_dogspin.py`: skeleton.json (baked into the preview page) and breeds.json (fetched when DogSpin opens).
  Sizes come from the AKC's own wording converted to metric (its numeric fields are sometimes mangled); FCI country of patronage is kept apart from historical origin.
- App: `device/dogspin.js`, injected into the preview build only.

Checks run: every registry entry accounted for; Wikidata AKC IDs cross-checked against names; size and lifespan sanity bounds; origins de-duplicated;
non-photo files (maps, logos, stamps) filtered from galleries.
