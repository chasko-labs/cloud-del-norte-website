# Workshop hero review procedure

Review page: `https://clouddelnorte.org/review/workshop-images/` — S3 prefix
`s3://clouddelnorte.org/review/workshop-images/`, `noindex,nofollow`. Never touch
live site images under `/images/workshops/` from this flow. The main-site sync
never deletes `review/` (see #575).

## wordless hero pattern (lockup-whole-asset, subtle placement)

- Composite the whole lockup/star asset as authored — never redraw, glow, mask,
  or recolor it. Plain alpha composite (Pillow-only, deterministic scripts in
  `scripts/compose-*.py`).
- Place it small and low in the dark floor, lower-right, flush toward the bottom
  edge, with its top below the horizon/sky-band bottom (40px+ clearance).
- Verify: zero bright-subject pixels inside the lockup box via a luminance mask,
  zero column overlap with bright subjects, zero new orange pixels vs the raw.
- Wordless by construction: compose scripts contain zero text-drawing ops; OCR
  (easyocr en cpu, conf >= 0.4) must report no letter strings.

## Jan26 size lesson

WebP quality is a free variable for the size gate. The Jan26 hero failed at
q40 (372868 B) and passed at q30 (305752 B, <= 310000) with no visible loss on
a dark illustrated background. When a hero misses the ~310 KB gate, drop quality
before touching composition.

## publish steps

1. Stage full heroes (2560x1440 webp) plus 750px previews (webp q80) — previews
   beside fulls so reviewers see both at a glance.
2. Prepend a section per hero to `index.html` (keep existing raw/published
   sections below). Paths are relative: `heroes/wordless/<name>.webp`.
3. Sync to S3 (hosting account, SSO profile `aerospaceug-admin`):
   `aws s3 sync review/wordless/ s3://clouddelnorte.org/review/workshop-images/heroes/wordless/`
   then `aws s3 cp index.html s3://clouddelnorte.org/review/workshop-images/index.html --content-type text/html`.
4. Invalidate `/review/workshop-images/*` on ECC3LP1BL2CZS and curl-verify
   (index 200 + spot-check one full + one preview with exact byte sizes).
5. Commit per repo convention: `npx @biomejs/biome ci .` + `npm run build` first,
   `git restore public/data/feeds.json` after building, one atomic commit.

## finals: whole lockup + photo integration (what actually shipped)

Redrawn ridges/stars read as stickers and clip tips. What worked: the whole
`/brand/franklin-mountains-wide.svg` lockup as authored (rsvg-convert), largest
width with zero bright-subject overlap, fully inside frame with 32-48px padding,
plus a photo-integration pass that keeps geometry but matches rendering:

- base fades into floor haze over bottom 70px (no hard edge)
- soft contact shadow under base grounds it in the floor plane
- lavender rim light on ridge top edge, faint violet bounce from the scene
- scene-matched film grain on the lockup, 0.6px blur to share photo depth
- star untouched where the asset puts it; all tips inside frame

Canonical script: `scripts/compose-hero-whole-lockup.py` (jan12/jan19/jan26/feb16);
feb02 equivalent: `scripts/compose-feb02-agentic-whole-lockup.py`. feb09 transform
kept its earlier approved version. Commits: `741adc83` (finals), `c0ce0093`
(finals-only review page).

## retired

The review page is gone — Bryan signed off on the six finals and asked for it
removed. Deleted `s3://clouddelnorte.org/review/workshop-images/` entirely
(2026-11-30). Do not recreate it; finals live in `review/wordless/` in-repo.
