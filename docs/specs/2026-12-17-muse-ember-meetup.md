# muse ember + wonder: 16-subagent build night (live photo sort + rust port)
## cloud del norte amazon web services user group — december 2026 meetup

seo title (58 chars): muse ember + wonder 16-subagent build night dec 17
meta (157 chars): join cloud del norte dec 17, 5:30pm mt: fan out 16 muse ember workers live — photo sort + rust port. beginners welcome, bring laptop, leave with lab pack.
slug: ember-dec-17-2026
primary keyword: muse ember wonder subagent build night
h1: muse ember + wonder: 16-subagent build night in santa fe (dec 17, 2026)
internal links: continue to january durable execution with step functions meetup; preview february agentic ai patterns session; background reading in bedrock buffet guide.

date/time: thursday, december 17, 2026, 5:30–7:00 pm mt (america/denver). doors and virtual lobby open at 5:20 pm mt.

location/format: virtual-first on google meet. join link pending — meet room + meetup event id still pending (see gaps). rsvp canonical on meetup.com/clouddelnorte once the event id lands.

short pitch: muse ember is the cheap subagent router in the muse family; wonder is the frontier planner. in this 90-minute hands-on meetup we run the exact dispatch shape three ways — cookbook photo-library recipe, cookbook python-to-rust port, and the real buddy production run (1,752 restyle pictures judged, 191 kept, $0.83 total) — then every attendee fans out ember workers live on their own photos.

## agenda (90 min, sums 90)

- 0–10 (10m) setup + key check: cookbook prereq pattern (muse code + python3/pillow + git) + buddy commands: install.sh, PATH, clone muse-ember-buddy-loop, venv, pip install -r requirements.txt, export META_API_KEY, mkdir images reference. hands-on: key check + ./run.sh sample dry. vote: who brought pics.
- 10–20 (10m) cookbook pattern + mapping: photo-recipe work-split table (wonder samples/plans, 16 ember shards, verify/index) + rust-recipe map/freeze/port/merge + buddy mapping table (planner/worker, 16-way partition, audit.py+check_trace.py gates). buddy evidence: cost split $0.83 total — wonder $0.59 / ember $0.05 / pipeline $0.19, ~40x planner/worker ratio. hands-on: read mapping table.
- 20–35 (15m) RULES.md scorecard + keep(): buddy RULES.md 7-point scorecard + JSON schema + keep() FIELD_POINT/PIC_SCHEMA coupling. hands-on: edit keep() for own subject. vote: best scorecard tweak.
- 35–50 (15m) sample run: ./run.sh sample on 20 pics (ember api only), read output JSONL + audit.py gate. buddy evidence: clean-room test 24 pics, 15 model calls, $0.11. hands-on: run sample + read JSONL.
- 50–65 (15m) SHARDS=4 full run: prompt.md dispatch (plan-decided, spawn SHARDS, subagent_wait) + SHARDS=4 ./run.sh full on attendee pics + audit PASS + keep-muse.txt. buddy evidence: 16/16 child session.jsonl ember-1.0 root wonder-1.0; lesson: subagent_wait before read, --agents single object shape, reference-first ordering. hands-on: full run. vote: keep-rate.
- 65–75 (10m) costing + limits: usage.py + muse export trajectory.json, settings SHARDS/MAX_STEPS 30/SPEND_STOP 1.40/WALL 5400/METER_FAIL_MAX 5. hands-on: run usage.py. vote: cost surprise.
- 75–90 (15m) homework launch + close: full SHARDS=16 own library, restyle/judge curate/train/render/judge/restyle/retrain, keep-list agreement analysis (precision 0.31 / recall 0.66, two ember judges), rust Prompt3 held-out scoring as alt homework. vote: commit to homework + retro.

launch flags to teach:
muse --model muse-wonder-1.0 [--reasoning-effort low photos/buddy | high rust] -c agents.execution_capacity=17 -c run.workflow_trigger_mode=off -c provider_retry.base_delay_ms=2000 -c provider_retry.retry_after_cap_ms=4000 -c provider_retry.max_retries=30 --agents {"ember-worker": {...}, "general-purpose": {...}} --parallel-tool-calls --yolo / --sandbox-network restricted --trust-workspace --approval-mode never.

## 5 comparison sets + takeaways

1. planner/worker pairing: wonder plans + ember executes in both cookbooks and buddy. takeaway: teach one dispatch shape everywhere.
2. partition width: 16 shards/lexers/photos in all three. takeaway: capacity = SHARDS+1, one-step fan-out + subagent_wait.
3. gates: photo verify/index vs rust checker diff.py+review vs buddy audit.py+check_trace.py. takeaway: deterministic gates pre-written, attendees run not author.
4. cost/perf levers: 8/req 512px minimal vs restyle 4/req 768px high+JSON. buddy evidence: muse code run 279 calls $0.83 (wonder 5 calls $0.59, ember workers 47 calls $0.05, ember pipeline 227 calls $0.19). takeaway: batch+size+effort dominate cost.
5. --agents shape: single JSON object keyed by name in both cookbooks + buddy; array rejected. takeaway: demo failure mode once.

## lab pack contents

run.sh, prompt.md, agents.py (ember-worker JSON), requirements.txt (pillow), RULES.md scorecard+schema, pipeline.py pre-written + keep(), audit.py + check_trace.py, partition.py manifest, images/ + reference/ layout (2 refs first), usage.py + trajectory export, .env template (META_API_KEY, MODEL_API_BASE https://api.meta.ai/v1, EMBER_MODEL muse-ember-1.0, SHARDS 16, MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400), mapping-table handout, cost sheet ($0.83 split).

## buddy evidence (traced, real figures)

- muse code run judged 1,752 restyle pictures (d0.45 + d0.45-id, 876 each): keep 191 of 1,752 (d0.45 70, d0.45-id 121). source: muse-code-run/example-run/RUN.md.
- agreement with earlier run-7 judge (768px, 4/req, high effort, 91 keepers): both 60, muse-only 131, run-7-only 31; precision 0.314, recall 0.659, f1 0.426. source: example-run/agreement.txt.
- cost ledger: muse code run total 279 calls $0.83 — wonder planner 5 calls $0.59, ember workers 47 calls $0.05, ember pipeline 227 calls $0.19 (standard-mode pricing, read 2026-11-26). source: docs/TRACE.md.
- clean-room recipe test: 24 pictures, 15 model calls, $0.11. source: docs/TRACE.md.
- run flags: SHARDS 16, MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400, METER_FAIL_MAX 5; capacity SHARDS+1=17; retry 2000/4000/30. source: muse-code-run/run.sh.

## cookbook steps (from synthesis)

- photo-library recipe: wonder samples/plans once, 16 ember shards at 8 photos/req 512px minimal effort, then verify/index gates.
- python-to-rust recipe: wonder high-effort plan, ember port-workers, freeze/merge/benchmark, held-out scoring (rust Prompt3 as alt homework).

## publish checklist (repo)

- update src/pages/meetings/data.ts: retitle to new title, slug ember-dec-17-2026 (replaces spark-dec-17-2026 comment), date 2026-12-17 17:30 90min, keep placeholder eventlink until meet room + meetup event id land.
- update src/pages/meetings/__tests__/split.test.ts expectation to new title/slug.
- STATUS.md: dec 17 ember sections.
- this spec + marketing spec + review doc are the specs commit; new hero/flyer/social images land with it or linked (see review doc for brand decision).
- rebuild regenerates next-meetup.json/feeds.json then git restore public/data/feeds.json per AGENTS.md.
- verify: biome ci + npm run build. deploy.sh main --apply only when task says deploy.

open gaps (do not quote on stage until closed):
- live meetup.com event id not created — placeholder url used. blocks data.ts entry.
- google meet room url not created — no joinUrl until it lands. vanity slug ember-dec-17-2026 reserved.
- corpus scope synthesis (prior result 3) unavailable — comparison sets above derive only from cookbook + buddy + branch; corpus takeaways ungrounded.
- no live rsvp/attendance counts inspected.
