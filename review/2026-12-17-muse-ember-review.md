# review: dec 17 muse ember + wonder 16-subagent build night

branch: `agent/20261201-dec-17-muse-spark`
thu dec 17 2026, 5:30-7:00 pm mt, virtual-first on google meet (room url pending).

this doc is the visual review. everything pending lives here: images, copy, gaps. reply with what to change.

## 0. brand decision (read first)

brand core: charcoal #161d26, orange <=15%, wordless, PIL compositing with sidecars.

the 2–3 buddy figures below are EVIDENCE, not brand art: they are real buddy cat photos/renders at non-brand sizes and aspects, with no charcoal framing. they are LINKED at fixed-commit raw urls, NOT copied into this repo. no local copy was made.

fixed commit: c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5 (meta-ember-make-my-cat, origin mainline at time of writing).
remote: https://github.com/chasko-labs/meta-ember-make-my-cat.git (private).

brand hero/flyer/social art (charcoal, wordless, PIL + sidecars) is still open — recorded as unresolved.

## 1. buddy figure — nine article scenes (illustrious xl v2.0 picks)

![nine article scenes drawn with buddy lora v0.5 on illustrious xl v2.0, scored by ember](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/img/scenes-illustrious-xl-v2.0-picks.jpg)

1020x2220 native. the nine-scene picks sheet the ember judge scored. linked only — aspect and palette are not brand-sized.

## 2. buddy figure — progression sheet (sdxl base v0.2)

![buddy lora progression sheet on sdxl base v0.2](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/blog/images/progression-buddy-lora-sdxl-base-1.0-v0.2.jpg)

1030x2118 native. photo-side lora progression the ember checkpoint scorer judged. linked only.

## 3. buddy figure — treat (single render)

![buddy treat render](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/img/treat.jpg)

1040x534 native. single-subject render used in the buddy writeup. linked only.

## 4. real buddy figures (traced)

- judged: 1,752 restyle pictures (d0.45 + d0.45-id, 876 each). source: muse-code-run/example-run/RUN.md.
- keep: 191 of 1,752 (d0.45 70, d0.45-id 121). source: muse-code-run/example-run/RUN.md + keep-muse.txt.
- agreement vs run-7 judge (768px, 4/req, high effort, 91 keepers): both 60, muse-only 131, run-7-only 31; precision 0.314, recall 0.659, f1 0.426. source: example-run/agreement.txt.
- cost: 279 calls $0.83 — wonder planner 5 calls $0.59, ember workers 47 calls $0.05, ember pipeline 227 calls $0.19 (standard-mode rates, pricing page read 2026-11-26). source: docs/TRACE.md.
- clean-room recipe test: 24 pictures, 15 calls, $0.11. source: docs/TRACE.md.
- run envelope: SHARDS 16, MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400; capacity = SHARDS+1 = 17; retry backoff 2000/4000/30. source: muse-code-run/run.sh.
- scorecard: RULES.md 7-point buddy scorecard + keep() FIELD_POINT/PIC_SCHEMA coupling; audit.py recomputes keep. source: muse-code-run/RULES.md + pipeline.py + audit.py.

## 5. seo + page copy

- seo title (58 chars): muse ember + wonder 16-subagent build night dec 17
- meta (157 chars): join cloud del norte dec 17, 5:30pm mt: fan out 16 muse ember workers live — photo sort + rust port. beginners welcome, bring laptop, leave with lab pack.
- primary keyword: muse ember wonder subagent build night. slug: ember-dec-17-2026 (replaces spark-dec-17-2026).
- h1: muse ember + wonder: 16-subagent build night in santa fe (dec 17, 2026)
- internal links: january step functions, february agentic ai, bedrock buffet guide.

## 6. agenda (90 min)

- 0–10 setup + key check; 10–20 cookbook pattern + mapping; 20–35 RULES.md + keep(); 35–50 sample run; 50–65 SHARDS=4 full run; 65–75 costing + limits; 75–90 homework + close. full detail in docs/specs/2026-12-17-muse-ember-meetup.md.

## 7. email

subject: dec 17: muse ember + wonder 16-subagent build night (live photo sort + rust port)

body: join cloud del norte thu dec 17, 5:30-7pm mt for a 16-subagent build night: wonder plans, ember executes — live photo sort + rust port, plus the real buddy run (1,752 pics judged, 191 kept, $0.83). bring laptop + meta api key, leave with the lab pack. virtual-first; room + rsvp links land when the event id lands. beginners welcome.

## 8. social

linkedin: santa fe devs: dec 17 5:30pm mt build night — wonder fans out 16 ember workers live (photo sort + rust port), then you run it on your own photos. receipts: 1,752 judged, 191 kept, $0.83. bring laptop + key. rsvp: meetup.com/clouddelnorte

x: dec 17 5:30pm mt: muse ember + wonder 16-subagent build night. wonder plans, 16 embers execute — live. 1,752 pics / 191 keepers / $0.83 receipts. rsvp meetup.com/clouddelnorte

## 9. gaps (do not quote on stage until closed)

- meet room url pending — no joinUrl. vanity slug ember-dec-17-2026 reserved.
- meetup event id pending — placeholder eventlink; blocks data.ts entry.
- brand hero/flyer/social art not composited (charcoal #161d26, orange <=15%, wordless, PIL + sidecars).
- corpus scope synthesis unavailable — comparison sets derive from cookbook + buddy + branch only.
- no live ember fan-out / lab-pack dry run this session: MODEL_API_KEY absent, so no new model calls were made; all figures above are traced from existing data.
- no live rsvp/attendance counts inspected.
