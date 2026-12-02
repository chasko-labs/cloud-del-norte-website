# muse spark + claude bedrock live build night
## cloud del norte amazon web services user group — december 2026 meetup

seo title (43 chars): muse spark + claude bedrock live build night
meta (157 chars): join cloud del norte dec 17, 5:30pm mt: live-build a team-tuned muse spark + claude on bedrock env. beginners welcome, bring laptop, leave with working code.
slug: spark-dec-17-2026
primary keyword: muse spark claude bedrock live build
h1: muse spark + claude on bedrock: live build night in santa fe (dec 17, 2026)
internal links: continue to january durable execution with step functions meetup; preview february agentic ai patterns session; background reading in bedrock buffet guide.

legacy title kept for continuity: two keys, one laptop: shipping faster with meta muse spark + amazon bedrock

date/time: thursday, december 17, 2026, 5:30–7:00 pm mt (america/denver). doors and virtual lobby open at 5:20 pm mt.

location/format: virtual-first on google meet. join via meet.clouddelnorte.org/spark-dec-17-2026. rsvp canonical on meetup.com/clouddelnorte. simulcast notes posted after the session.

short pitch: meta muse spark 1.3 is the first credible non-amazon frontier coding api your existing sdk code can hit by changing one base url — 1m context, parallel tool calls, anthropic/openai-compatible endpoints, at 1.25/4.25 standard pricing. in this 90-minute hands-on meetup we put spark head-to-head with bedrock claude on our own react + vite + cloudscape community site: live muse code edits, a drop-in api swap with real latency and cost numbers, and a whole-repo 1m-context refactor plan.

opinionated takeaway: keep audit and production traffic on bedrock. spend bulk coding tokens on spark standard. prototype on contributor only. no migration pitch — two keys on one laptop.

work history grounding (nov 2026):
- 25 commits nov 01 to dec 01, head 1dad9e0a. top themes: sa pro workshop series shipped (six sessions jan12-feb16 2027), csp/infra hardening (developers podcast feed repoint, csp allowlist cleanup), build hygiene (retired codepipeline, deploy.sh + pre-push gate).
- recent meetups: seguraws-nov19 (streamyard), jul31 ai agents, aug30 quantum essentials. next live before this plan: jan12 step functions.
- active threads this meetup builds on: feb02 agentic ai hands-on (strands, memory, rag, mcp), feb16 bedrock buffet (invokemodel, converse, guardrails, agentcore), s3 vectors rag already in repo agendas.

muse spark grounding (dec 2026):
- muse is meta superintelligence labs family (not llama sequel). spark 1.3 ga sep 02 2026, 1,048,576 tokens, standard 1.25 in / 4.25 out, cached 0.15, multimodal in.
- family: wonder (frontier, 4/20), ember (cheap sub-agent router), spark open (open-weight), glimmer 30b (apache-2.0 local). muse code is terminal/ci agent built for spark.
- api at api.meta.ai speaks openai responses/chat + anthropic messages — deliberate drop-in. contributor tier trains on prompts (prototype only).

## agenda (90 min)

5:30–5:45 pm — welcome + why spark matters the week after reinvent (15 min)
- bedrock control plane (iam, privatelink, kms, cloudtrail) vs spark speed and cost. family map: spark, wonder, ember, spark open, glimmer. pricing board: standard vs contributor-trains warning.

5:45–6:20 pm — live demo block (35 min)
- d1: muse code on cloud-del-norte-website — plan a cloudscape component change, vitest + biome run, kill-and-replay resume.
- d2: drop-in swap — same script against bedrock claude and spark /v1/messages, with latency, token, and cost table.
- d3: 1m-context whole-spa plus architecture pdf refactor plan. contrast with bedrock chunking.

6:20–6:55 pm — hands-on mini-lab + february bridge (35 min)
- attendees run the anthropic-compatible snippet against spark with their own key. mapping to feb 2 agentic ai (strands, rag, mcp) and feb 16 bedrock buffet agendas.

6:55–7:00 pm — close (5 min)
- rule: prototype on contributor, ship on standard or bedrock. rsvp for jan 12 step functions session. feedback link.

## what to bring

- laptop with a browser and a terminal.
- your own meta api key if you want to run the hands-on snippet live. no shared contributor-tier key will be used with attendee code.
- optional: amazon web services credentials for comparing the bedrock path on your own account.
- optional: clone cloud-del-norte-website ahead of time to follow the muse code demo.
- newcomers welcome. session in english.

## rsvp

rsvp on meetup.com/clouddelnorte and join at meet.clouddelnorte.org/spark-dec-17-2026 on thursday, december 17 at 5:30 pm mt. seats are virtual and unlimited — rsvp so we can send the recap, demo script, and cost table after the show.

## images

- hero: generated_images/call_01a23317185c71abbf6e6395f5813646.jpg — laptop on desert table at night with two glowing keys, santa fe adobe + string lights. alt: muse spark claude bedrock live build hero.
- flyer: generated_images/call_01a23315bd6a71d18acf92ac9a147a57.jpg — reads muse spark + claude bedrock live build night / dec 17 5:30pm mt virtual. alt: muse spark team-tuned environment demo screen.
- social card: generated_images/call_01a23315bf0277fe887a08c6c447de51.jpg — laptop live agent build screen. alt: cloud del norte presenter setup for claude on bedrock spark live build night dec 17 virtual.
- note: outputs are 1920x1280 native, resize/crop to 1920x1080 / 1080x1080 / 1200x628 at build time.

## publish checklist (repo)

- add meetings/data.ts variationsdata entry: scheduleddate 2026-12-17, scheduledtime 17:30, durationminutes 90, joinurl google meet, eventlink + meetuprsvpurl once meetup.com event id exists.
- optional sa pro style entry only if this becomes a series: workshops/data.ts + agendas.en/es + locales workshops.sessions summary/note + public/join/spark-dec-17-2026/index.html + hero webp in both image dirs.
- rebuild regenerates next-meetup.json/feeds.json then git restore public/data/feeds.json per agents.md.
- verify: biome ci + npm run build, then deploy.sh main --apply only when task says deploy.

open gaps (do not quote on stage until closed):
- live meetup.com event id not created — placeholder url used.
- per-token spark pricing (1.25/4.25/0.15) not re-verified against meta pricing page at showtime.
- no live rsvp/attendance counts inspected.
