# review: dec 17 muse ember build night (parallel workers, live photo sort)

branch: `agent/20261201-dec-17-muse-spark`
thu dec 17 2026, 6:15-7:45 pm mt, virtual-first on google meet: https://meet.google.com/dok-ondc-cxa (vanity meet.clouddelnorte.org/ember-dec-17-2026, function deploy pending).

this doc is the visual review. everything pending lives here: images, copy, gaps. reply with what to change.

## 0. brand decision (read first)

brand core: charcoal #161d26, orange <=15%, wordless, PIL compositing with sidecars.

the buddy figures in sections 1–3 are EVIDENCE, not brand art: real buddy photos/renders at non-brand sizes, no charcoal framing, LINKED at fixed-commit raw urls, not copied. the FINISHED brand art is section 4: local webp files built by `scripts/compose-ember-dec-17-hero.py` from text-free crops of those figures (crop rects in each sidecar), easyocr wordless gate passed, one sidecar per file.

fixed commit: c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5 (meta-ember-make-my-cat, origin mainline at time of writing).
remote: https://github.com/chasko-labs/meta-ember-make-my-cat.git (private).

## 1. buddy figure — nine article scenes (illustrious xl v2.0 picks)

![nine article scenes drawn with buddy lora v0.5 on illustrious xl v2.0, scored by ember](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/img/scenes-illustrious-xl-v2.0-picks.jpg)

1020x2220 native. the nine-scene picks sheet the ember judge scored. linked only — aspect and palette are not brand-sized.

## 2. buddy figure — progression sheet (sdxl base v0.2)

![buddy lora progression sheet on sdxl base v0.2](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/blog/images/progression-buddy-lora-sdxl-base-1.0-v0.2.jpg)

1030x2118 native. photo-side lora progression the ember checkpoint scorer judged. linked only.

## 3. buddy figure — treat (single render)

![buddy treat render](https://github.com/chasko-labs/meta-ember-make-my-cat/raw/c8ab052c195fabe7f5b449d6d15e5ce76fa86dc5/docs/img/treat.jpg)

1040x534 native. single-subject render used in the buddy writeup. linked only.

## 4. finished brand art (shipped, wordless-gated)

- hero: `review/ember-dec-17-2026/ember-dec-17-2026-hero-1000x420.webp` (1000x420, 45,670 bytes) + sidecar. source: hero.jpg middle band, charcoal vignette, lavender dots.
- strip: `review/ember-dec-17-2026/ember-dec-17-2026-strip-1584x340.webp` (1584x340, 3x520 panels + 12px dividers) + sidecar. left to right: photo buddy (selected.jpg), drawn buddy (treat.jpg), judged triptych (hero.jpg).
- arc: the cat as photographed, the cat as drawn, the cat as judged.
- build: `/tmp/wsimg-venv/bin/python scripts/compose-ember-dec-17-hero.py`. byte counts and sha256 in the sidecars.

## 5. real buddy figures (traced)

- judged: 1,752 restyle pictures (d0.45 + d0.45-id, 876 each). source: muse-code-run/example-run/RUN.md.
- keep: 191 of 1,752 (d0.45 70, d0.45-id 121). source: muse-code-run/example-run/RUN.md + keep-muse.txt.
- agreement vs run-7 judge (768px, 4/req, high effort, 91 keepers): both 60, muse-only 131, run-7-only 31; precision 0.314, recall 0.659, f1 0.426. source: example-run/agreement.txt.
- cost: 279 calls $0.83 — coordinator 5 calls $0.59, ember workers 47 calls $0.05, ember pipeline 227 calls $0.19 (standard-mode rates, pricing page read 2026-11-26). source: docs/TRACE.md. stage copy teaches the ember $0.24 slice only and calls the contrast "flagship rates" — no coordinator talk on stage.
- clean-room recipe test: 24 pictures, 15 calls, $0.11. source: docs/TRACE.md.
- run envelope: SHARDS 16, MAX_STEPS 30, SPEND_STOP_USD 1.40, WALL_LIMIT_SECS 5400; capacity = SHARDS+1 = 17; retry backoff 2000/4000/30. source: muse-code-run/run.sh.
- scorecard: RULES.md 7-point buddy scorecard + keep() FIELD_POINT/PIC_SCHEMA coupling; audit.py recomputes keep. source: muse-code-run/RULES.md + pipeline.py + audit.py.

## 6. seo + page copy

- seo title (50 chars): muse ember build night: 16 parallel workers dec 17
- meta (153 chars): join cloud del norte dec 17, 6:15pm mt: 16 muse ember workers sort photos live in parallel — $0.24 per 1,752 pics. bring laptop, leave with the lab pack.
- primary keyword: muse ember parallel workers build night. slug: ember-dec-17-2026 (replaces spark-dec-17-2026).
- h1: muse ember build night in santa fe: 16 parallel workers, live photo sort (dec 17, 2026)
- internal links: january step functions, february agentic ai.

## 7. agenda (90 min, 6:15-7:45pm mt)

- 0–10 setup + key check; 10–20 parallelism pattern; 20–35 RULES.md + keep(); 35–50 sample run; 50–65 SHARDS=4 full run; 65–75 price of ember; 75–90 homework + close. full detail in docs/specs/2026-12-17-muse-ember-meetup.md.

## 8. email

subject: dec 17: muse ember build night — 16 parallel workers, live photo sort

body: join cloud del norte thu dec 17, 6:15–7:45pm mt for a build night on cheap parallel workers: 16 muse ember workers sort photos live at once, plus the real buddy run (1,752 pics judged, 191 kept, $0.24 of ember calls). bring laptop + meta api key, leave with the lab pack. virtual-first on google meet: https://meet.google.com/dok-ondc-cxa. beginners welcome.

## 9. social

linkedin: santa fe devs: dec 17 6:15pm mt build night — 16 ember workers sort photos live in parallel, then you run it on your own photos. receipts: 1,752 judged, 191 kept, $0.24 of ember calls. bring laptop + key. meet: https://meet.google.com/dok-ondc-cxa — rsvp: meetup.com/clouddelnorte

x: dec 17 6:15pm mt: muse ember build night. 16 parallel workers sort photos live. 1,752 pics / 191 keepers / $0.24 of ember calls. meet: https://meet.google.com/dok-ondc-cxa — rsvp meetup.com/clouddelnorte

## 10. gaps (do not quote on stage until closed)

- meet room live: https://meet.google.com/dok-ondc-cxa, joinUrl set, vanity slug ember-dec-17-2026 added to the redirect function — function redeploy still pending before the vanity link works.
- meetup event id pending — placeholder eventlink; blocks data.ts entry.
- lab pack ships without a photo shard: the camera roll is private and the restyle renders were never committed, so there is no public-safe 32-photo set. attendees bring their own photos (labs/ember-photo-sort/SHARD.md); the replay bundle covers keyless attendees.
- no live ember fan-out / lab-pack dry run this session: MODEL_API_KEY absent, so no new model calls were made; triage.py is verified by compile + gate logic only.
- no live rsvp/attendance counts inspected.
