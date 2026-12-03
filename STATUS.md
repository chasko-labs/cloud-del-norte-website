# status

## 2026-12-03 footer theming and feedback

- pr 591 merged at `71dfa820`: the asl clock now uses a light pill with darkened hands in light mode and a dark pill with unfiltered hands in dark mode. the footer version opens the bug report dialog with the requested copy. the weather carousel says `El Paso Del Norte`. the test script now caps vitest at two workers, and the EventSource test double lives for the file lifetime.
- verification: `npm test` passed 1,160 tests with 3 skipped, `npm run build` and `npx @biomejs/biome ci .` exited 0, and the pre-push hook passed. local and live browser checks confirmed the themed pill, bug dialog, and weather label in light and dark modes.
- deployed 2026-12-03 with invalidation `I2Z0EEOKBLLMQDBNOJA0JOZVVA`. the live site passes at 375, 768, and 1024 px in both themes: no overflow, no console errors, clickable version, and the exact weather label.

## 2026-12-02 ergo harness ui evaluation

- branch `agent/20261202-ergo-ui-test`: added an el paso asl handshape clock beside the text clock, a meetup-linked countdown, a lighter and more compact responsive footer, an accessible volume slider and mute control, and a labeled high-contrast next button for light and dark modes
- verification: `npx vitest run --maxWorkers=2` passed 1,155 tests with 3 skipped, `npx @biomejs/biome ci .` and `npm run build` exited 0. the default parallel `npm test` also passed once on this branch, but unrelated timing-sensitive tests flaked under host load. local browser checks at 320, 375, 768, and 1024 px in both themes found no horizontal overflow, all four asl images loaded, keyboard volume and mute worked, and next-button contrast was 15.77:1 light and 17.91:1 dark
- deployed 2026-12-03: pr 588 shipped the ui with invalidation `IEJIHPTRW1DDMJ8NSKV1Q2MU0H`; pr 589 fixed the light-mode radio metadata contrast with invalidation `IBKNFVOOZH067AF96YSAW3DNM5`. the live site passes browser checks at 375, 768, and 1024 px in light and dark modes: no horizontal overflow, no console errors, working keyboard volume and mute, and 8.14:1 or better on the previously failing metadata text. the original checkout's unrelated branch and uncommitted files were left untouched in isolated worktrees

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
