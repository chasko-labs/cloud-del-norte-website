# cloud-del-norte-website

- vite, react, cloudscape, babylonjs, vitest, biome. node 24 via nvm on this host (package needs 20.19 or newer). several vite configs: main, auth, awsug, quantum
- deploy: `scripts/deploy.sh` (dry run default) to s3 bucket clouddelnorte.org plus the awsug and review sites, profile aerospaceug-admin, us-east-1 for cloudfront. each host has its own distribution, ids in the script. lambdas use `scripts/deploy-*.sh`
- the main site sync must keep the `review/` prefix (#575)
- pre-push (`.husky/pre-push`): `biome ci`, `npm test`, `npm run build`, then build-output vitest with `REQUIRE_BUILD_OUTPUT=1`
- og image is per host (#570). jsdom timer teardown needs the guard (#567)
- meetup and feed data is fetched at build. the feed render needs entity decode and the blur fixes
- codepipeline was retired in #566. the gate is local
