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
