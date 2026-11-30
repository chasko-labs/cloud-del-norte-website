---
name: cloudscape-theming
description: "cloudscape theming limits and overrides for the cloud del norte site, and which cloudfront serves which host"
---

# cloudscape-theming

- cloudscape components take design tokens through the theming api; css overrides only where the token does not reach. keep overrides in the one file the repo already uses
- dark mode, glass blur and translucency on feed cards broke before (feed rendering fixes). check light and dark at 375, 768 and 1024 px
- hosts and distributions: the site, awsug and review hosts each have their own cloudfront distribution; ids are in `scripts/deploy.sh`. an og image is per host (#570)
- the main site sync must never delete the `review/` prefix (#575)
- build output tests run with `REQUIRE_BUILD_OUTPUT=1` after `npm run build`
- edge recovery steps are in the old playbook text in git history of `.kiro/steering/aws-edge-recovery-playbook.md`
