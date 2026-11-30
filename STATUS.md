# status

## 2026-11-30 sa pro workshop series

branch `agent/20261130-meet-vanity-redirects`, base `e8871e14`. not pushed: the push was denied in session, so there is no pull request yet.

done
- meet.clouddelnorte.org/<slug> forwards to the six google meet rooms. cloudfront function `sep292026-redirect` published to live at 2026-11-30 23:03:19 utc. source: `infra/cloudfront-functions/sep292026-redirect.js`
- incident: the 23:02:22 publish used `Object.hasOwn`, which cloudfront-js-2.0 lacks. / and the sa-pro paths returned 503 for 57 seconds until the 23:03:19 fix. a test now rejects `Object.hasOwn`
- home page card (`src/pages/feed/components/featured-event.tsx`) shows the next session that has not ended, from `src/pages/workshops/data.ts`
- six heroes in `public/images/workshops/` from ~/Downloads/workshops on the mac mini, 1920x1080 webp. `0a91eb1e...webp` is redshift and the gemini jpeg is transform
- /workshops page removed. `public/workshops/index.html` redirects to /meetings/
- bedrock slug renamed to `sa-pro-bedrock-2027-02-16`

pending
- site deploy: `./scripts/deploy.sh main --check-remote` stops at 26 deletes (limit 25): old hashed bundles, the old workshops page assets, and the old bedrock join page and image. live run needs `ALLOW_DELETES=1 ./scripts/deploy.sh main --apply`
- push and pull request

created and replaced
- `scripts/compose-workshop-lockup.py` (untracked) moved to `~/.local/state/haunting/cloud-del-norte-website/workshop-series/tools/`. the user images replace its output
