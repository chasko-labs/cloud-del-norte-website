# cost table (token-priced from session logs, usage.py)

Muse code run on the 1,752 restyle pictures, 2026-11-26. Source:
muse-code-run/example-run/RUN.md. Pricing: standard mode, read 2026-11-26
($0.10 in / $0.004 cached in / $0.50 out per 1M; wonder $4.00 in / $20.00 out).

| part | calls | usd |
|---|---|---|
| muse wonder planner | 5 | 0.5867 |
| muse ember worker subagents | 47 | 0.0543 |
| muse ember pipeline api (63 retried tries) | 227 | 0.1865 |
| total | 279 | 0.8276 |

Same work priced at wonder rates: $9.68 (children $2.21, pipeline $7.47) —
about 40x the $0.24 actual ember cost. Clean-room recipe test: 24 pictures,
15 calls, $0.11. Sample of 20: 3 calls, $0.0022.

Rate reality: the docs list 3,000 RPM for muse-ember-1.0; the team header
read 59 remaining after one call — 60 RPM. That is why 8 workers with
backoff is the setting and 16 workers met 429s. Guards: SHARDS 16,
MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400, meter fail max 5.
