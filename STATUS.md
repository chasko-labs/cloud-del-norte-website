# status

## 2026-11-30 sa pro workshop series

branch `agent/20261130-meet-vanity-redirects`, base `e8871e14`, pull request #578.

done
- meet.clouddelnorte.org/<slug> forwards to the six google meet rooms. cloudfront function `sep292026-redirect` published to live at 2026-11-30 23:03:19 utc. source: `infra/cloudfront-functions/sep292026-redirect.js`
- incident: the 23:02:22 publish used `Object.hasOwn`, which cloudfront-js-2.0 lacks. / and the sa-pro paths returned 503 for 57 seconds until the 23:03:19 fix. a test now rejects `Object.hasOwn`
- home page card (`src/pages/feed/components/featured-event.tsx`) shows the next session that has not ended, from `src/pages/workshops/data.ts`
- six heroes in `public/images/workshops/` from ~/Downloads/workshops on the mac mini, 1920x1080 webp. `0a91eb1e...webp` is redshift and the gemini jpeg is transform
- /workshops page removed. `public/workshops/index.html` redirects to /meetings/
- bedrock slug renamed to `sa-pro-bedrock-2027-02-16`

deployed
- site deployed 2026-11-30 with ALLOW_DELETES=1 (26 deletes, all old build files, old workshops assets and the capstone page and image). invalidation I8OJBGV0QPJ9ONTFXOSJ3JQQW3 completed

created and replaced
- `scripts/compose-workshop-lockup.py` (untracked) moved to `~/.local/state/haunting/cloud-del-norte-website/workshop-series/tools/`. the user images replace its output

## 2026-11-30 later the same day, deployed live
- home card: the countdown now has its own grid area, the buttons sit in one row, the image fills its cell, and the title wraps
- /meetings: each meeting appears in one tab only, chosen by its end time. upcoming is soonest first. the top card shows the next sa pro session
- the six sessions use their meetup event titles, and rsvp goes to each meetup event page
- card text: "These sessions are offered in English."
- deploys: invalidations ICF6IPS6ROJQCK9T8TG5W2IZVG, I4NCJ7XRXCOQQ1FQXGCN86RZ2Q and two after them. every delete was an old hashed build file

## 2026-12-01 merged
- pull request #578 merged at 2026-12-01 03:10:26 utc as 5c2a7ce4 (head 3f25d992). local branch `agent/20261130-meet-vanity-redirects` deleted. no redeploy

## 2026-12-01 reconcile
- pull request #579 (status line for #578) was already merged as 829667c6. the local branch `agent/20261201-status-578-merged` was gone, so nothing to push
- `public/data/next-meetup.json` was modified and uncommitted. `npm run build` runs `scripts/fetch-next-meetup.mjs`, which rewrites it from the live meetup ical feed (now "Step by Step: Hands-On Building Software on AWS", 2027-01-12). restored with `git restore`, not committed, same rule as feeds.json

## 2026-12-01 generated data untracked
- `public/data/feeds.json`, `next-meetup.json` and `podcast-episodes.json` are written by `npm run build` fetch scripts, so they dirtied the tree on every build. now in `.gitignore` and removed from the index, like `youtube-shorts.json`. `rsvp-counts.json` is not build output and stays tracked
- a fresh clone has no copy until `npm run build` runs, same as `youtube-shorts.json`

## 2026-12-01 aws developers podcast feed
- `aws-podcast.s3.amazonaws.com/awsdevelopers/AWS_Developers_Podcast.xml` returns 403 to every client, so `fetch-feeds.mjs` wrote null for `aws_developers_podcast`. repointed to `https://developers.podcast.go-aws.com/web/feed.xml` (the feedUrl in the apple podcasts listing). build now parses 50 episodes
- same repoint in `src/lib/streams.ts` (`rssFeedUrl`). the s3 origin stays in the csp allowlists, untouched, since changing csp needs the csp runbook and a deploy

## 2026-12-01 csp: drop the dead aws developers podcast origin
- removed `https://aws-podcast.s3.amazonaws.com` from the main site csp. the live header comes from cloudfront function `cdn-csp-viewer-response` (distribution ECC3LP1BL2CZS), built by `scripts/build-csp-allowlist.mjs`
- the live function held two origins that were never in git: `https://*.execute-api.us-west-2.amazonaws.com` (connect-src) and `https://meet.clouddelnorte.org` (connect-src and media-src). added to the build script so the redeploy keeps them. simulated header diff, live vs built: only the s3 origin removed
- also dropped the token from the legacy `infra/cloudfront-security-headers.json` and `cloudfront-main-headers.json` (no live policy reads them). fixed the runbook source-of-truth section
- not touched: `sync-cloudfront-headers.sh` reports drift on main and auth policies (repo `.main.json` has a csp, the live main policy has none since the function took over). separate issue
- deployed 2026-12-01 with `scripts/deploy-csp-function.sh` after a manual dry run (the script has none). invalidation I54NH0ZZF30X1Z9WXINRC8E2AV completed. live header checked with curl: s3 origin gone, meet, execute-api, developers.podcast.go-aws.com and op3.dev present, home page 200

## 2026-12-01 response headers policy drift fixed
- `sync-cloudfront-headers.sh --dry-run` reported drift on main and auth. neither was real drift in the live policies: both get their csp from the `cdn-csp-viewer-response` function and their live policies have no csp
- main: `infra/cloudfront-security-headers.main.json` still held the old 1782-char csp from before #366. removed it. the streams test that read it now checks `infra/cloudfront-functions/csp-allowlist.json`, the real source
- auth: false alarm. the script compared the csp string only, and repo `null` never equalled the cli's `None`
- the script now compares the whole security and custom header config, with empty objects dropped, and prints the diff. `all --dry-run`: main, auth and awsug already in sync. a deliberate hsts change in a copy was reported as drift. no aws writes were needed

## 2026-12-01 dec 17 spark framing retired, ember reframe
- the spark + claude bedrock framing was fiction: the real work is muse ember + meta api in meta-ember-make-my-cat (ember trains buddy, meta muse ember hackathon). spark specs, spark review doc, and 3 generated images deleted from the branch.
- new specs docs/specs/2026-12-17-muse-ember-meetup.md + marketing, review doc with real buddy figures linked at fixed ember commit, listing retitled to ember workshop with slug ember-dec-17-2026.
- still blocked: meetup.com event id, google meet room url. no live ember calls this session (no api key); brand hero/flyer/social compositing still open.

## 2026-12-02 ember-only reframe + meet room wired
- event is ember-only now: no coordinator talk on stage. focus is ember parallelism + price of ember. titles, seo, agenda, email, social, and lab readme rewritten around 16 parallel workers and the $0.24 ember slice (47 worker calls $0.05 + 227 pipeline calls $0.19 for 1,752 pics). traced ledgers in replay/ + comparisons/ untouched.
- meet room live: thu dec 17 6:15-7:45pm mt, https://meet.google.com/dok-ondc-cxa. data.ts entry moved to 18:15 + joinUrl. redirect function maps /ember-dec-17-2026 to the room (function redeploy still pending).
- still blocked: meetup.com event id. no live model calls (no key); triage.py verified by compile + gate logic only.
- redirect function published live 2026-12-02 (update + publish, config reused). curl: /ember-dec-17-2026 302 to the meet room with and without trailing slash, existing sa-pro slug still 302s correctly. vanity link is safe to print.

## 2026-12-02 dec 26 open-weights listing + vanity redirect
- sat dec 26 6:30-7:30pm mt, room https://meet.google.com/ypa-atft-gaf. data.ts entry added (18:30, 60 min, joinUrl). redirect /open-weights-dec-26-2026 published live and curl-verified (302, trailing slash too; ember slug unaffected).
- still blocked: meetup.com event id for dec 26 (and dec 17). title: Open Weights: Meta Muse Spark Open, Amazon Ergo, + Smaller AI Models.

## 2026-12-02 open-weights cover + split star (branch agent/20261202-open-weights-cover, pr #587)
- meetup cover 1200x628 for the open-weights event + star variant (left 2 points aws purple #5a1f8a, right 2 meta blue #0064e0, top split on its axis). all-local rsvg + PIL composition, no model pixels, sidecarred. facts doc in review/open-weights-brand-facts.md.
- verification: biome clean, npm run build exit 0, cover visually reviewed against the checklist.
- verification: biome clean, npm run build exit 0, full suite 122 files / 1109 passed / 3 skipped under node 24 (default node 20.18 hits an unrelated ESM error in html-encoding-sniffer; pre-push already pins node 24).
