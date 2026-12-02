# muse ember build night: 16 parallel workers, live photo sort
## cloud del norte amazon web services user group — december 2026 meetup

seo title (50 chars): muse ember build night: 16 parallel workers dec 17
meta (153 chars): join cloud del norte dec 17, 6:15pm mt: 16 muse ember workers sort photos live in parallel — $0.24 per 1,752 pics. bring laptop, leave with the lab pack.
slug: ember-dec-17-2026
primary keyword: muse ember parallel workers build night
h1: muse ember build night in santa fe: 16 parallel workers, live photo sort (dec 17, 2026)
internal links: continue to january durable execution with step functions meetup; preview february agentic ai patterns session.

date/time: thursday, december 17, 2026, 6:15–7:45 pm mt (america/denver). doors and virtual lobby open at 6:05 pm mt.

location/format: virtual-first on google meet. join: https://meet.google.com/dok-ondc-cxa (vanity: meet.clouddelnorte.org/ember-dec-17-2026). rsvp canonical on meetup.com/clouddelnorte once the event id lands.

short pitch: muse ember is the cheap parallel worker in the muse family. in this 90-minute hands-on meetup we fan 16 ember workers out over one photo library — same partition shape as the real buddy production run (1,752 restyle pictures judged, 191 kept, $0.24 of ember calls) — then every attendee runs the same lab pack live on their own photos. the whole night is parallelism and price: how wide to fan out, what each picture costs, which knobs move the bill.

## agenda (90 min, sums 90)

- 0–10 (10m) setup + key check: install.sh, PATH, python3/pillow, export MODEL_API_KEY, mkdir images reference. hands-on: key check + triage dry. vote: who brought pics.
- 10–20 (10m) parallelism pattern: partition manifest decides the split up front, prompt.md dispatches SHARDS workers, subagent_wait collects. buddy mapping: 16-way partition, audit.py+check_trace.py gates. hands-on: read mapping table + manifest.
- 20–35 (15m) RULES.md scorecard + keep(): 7-point buddy scorecard + JSON schema + keep() coupling. hands-on: edit keep() for own subject. vote: best scorecard tweak.
- 35–50 (15m) sample run: triage 20 pics on ember api only, read JSONL + audit gate. buddy evidence: clean-room test 24 pics, 15 model calls, $0.11. hands-on: run sample + read JSONL.
- 50–65 (15m) SHARDS=4 full run: 4-way fan-out on attendee pics + audit PASS + keep list. buddy evidence: 16/16 worker session logs carry model_id muse-ember-1.0; lesson: subagent_wait before read, --agents single object shape, reference-first ordering. hands-on: full run. vote: keep-rate.
- 65–75 (10m) price of ember: usage.py + trajectory export, guards SHARDS/MAX_STEPS 30/SPEND_STOP 1.40/WALL 5400. buddy ledger: ember workers 47 calls $0.05, ember pipeline 227 calls $0.19 — $0.24 for 1,752 pics, about $0.00014 per picture; same tokens at flagship rates run about $9.68, ~40x. hands-on: run usage.py. vote: cost surprise.
- 75–90 (15m) homework launch + close: full SHARDS=16 on own library, restyle/judge curate/train/render/judge/restyle/retrain, keep-list agreement analysis (precision 0.31 / recall 0.66 across two ember-judged runs), rust port as alt homework. vote: commit to homework + retro.

commands to teach:
live lab: `python3 triage.py --photos images/ --refs reference/front.png reference/side.png --limit 32` (8 photos per request, 512px, minimal effort, 8 workers, backoff with retry-after honored, key redacted from trace).
traced production shape: 16 ember worker subagents, capacity SHARDS+1=17, subagent_wait before read, retry backoff 2000/4000/30, --agents single JSON object keyed by name, reference-first ordering, audit.py+check_trace.py gates.

## 5 parallelism + price takeaways

1. width: 16 shards, 16 workers, one-step fan-out + subagent_wait. takeaway: capacity = SHARDS+1, never poll children.
2. batching: 8 photos per request first, then judge. takeaway: batch count per request is the first price lever.
3. size + effort: 512px minimal vs restyle 4/req 768px high+JSON. takeaway: size and effort dominate cost per picture.
4. price: $0.24 of ember calls judged 1,752 pictures (~$0.00014 each); same tokens at flagship rates ≈ $9.68 (~40x). takeaway: cheap workers change what a full-library pass costs.
5. gates: audit.py+check_trace.py pre-written, deterministic, attendees run not author. takeaway: parallelism without gates is just noise at width.

## lab pack contents

triage.py + strip-exif.py, replay/ (RUN.md, SUMMARY.md, agreement, keep list, 20-picture sample judgements), comparisons/ (audience ballot, answer key, caption A/B, cost table, failure gallery), images/ + reference/ layout (2 refs first), SHARD.md (why no photo shard ships).

## buddy evidence (traced, real figures)

- muse code run judged 1,752 restyle pictures (d0.45 + d0.45-id, 876 each): keep 191 of 1,752 (d0.45 70, d0.45-id 121). source: muse-code-run/example-run/RUN.md.
- agreement between the production judge and the earlier run-7 judge (768px, 4/req, high effort, 91 keepers): both 60, production-only 131, run-7-only 31; precision 0.314, recall 0.659, f1 0.426. source: example-run/agreement.txt.
- cost ledger: production total 279 calls $0.83 — coordinator 5 calls $0.59, ember workers 47 calls $0.05, ember pipeline 227 calls $0.19 (standard-mode pricing, read 2026-11-26). the event teaches the ember $0.24 slice. source: docs/TRACE.md.
- clean-room recipe test: 24 pictures, 15 model calls, $0.11. source: docs/TRACE.md.
- run guards: SHARDS 16, MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400, METER_FAIL_MAX 5; capacity SHARDS+1=17; retry 2000/4000/30. source: muse-code-run/run.sh.

## publish checklist (repo)

- update src/pages/meetings/data.ts: retitle to new title, date 2026-12-17 18:15 90min, joinUrl https://meet.google.com/dok-ondc-cxa, keep placeholder eventlink until meetup event id lands.
- redirect: infra/cloudfront-functions/sep292026-redirect.js maps /ember-dec-17-2026 to the meet room; deploy the function per the deploy runbook before announcing the vanity link.
- update src/pages/meetings/__tests__/split.test.ts expectation if the title or date changes again.
- STATUS.md: dec 17 ember sections.
- rebuild regenerates next-meetup.json/feeds.json then git restore public/data/feeds.json per AGENTS.md.
- verify: biome ci + npm run build. deploy.sh main --apply only when task says deploy.

open gaps (do not quote on stage until closed):
- live meetup.com event id not created — placeholder url used. blocks data.ts eventlink + rsvp links.
- lab pack ships without a photo shard (camera roll private, restyle renders uncommitted); replay bundle + attendee photos cover it.
- no live rsvp/attendance counts inspected.
