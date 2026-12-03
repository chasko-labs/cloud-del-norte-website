# canonical visual facts: open-weights meetup cover + meta/aws star variant
date: 2026-12-02. written before any pixel work. every claim checked against the named source file.

## sources (ground truth, not reference renders)
- mark geometry: repo `lib/brand/logo.svg`, sha256 cb1162a980336d0b22130e1691b4b8bfb68e84fe4c85ce06c7f33b07f7982fd7, byte-identical to https://clouddelnorte.org/brand/logo.svg fetched 2026-12-02.
- mountains lockup: repo `lib/brand/franklin-mountains-wide.svg` (checker: compare sha before use; live copy fetched 2026-12-02 was 39532 bytes).
- palette doc: ~/writing/BRAND.md (charcoal #161d26, lavender #d7c7ee, DejaVu Sans family, ben-day/vignette/sidecar rules).
- the two attached example images are direction only. neither is a source, a trace target, or generation input.

## canonical facts
- star = 5 purple kite diamonds (one per point) + cream 4-point sparkle inlay on each + cream chevron arms + lavender bulb dots + center medallion. tip diamond positions: top, upper-left, upper-right, lower-left, lower-right (viewBox units, y down).
- aws brand purple: #5a1f8a (from the mark itself, 12 fills in logo.svg; user's stated aws purple).
- meta blue: #0064e0 (Meta design-system primary; alternates on record #0081FB, #0866FF — not used).
- mountains lockup: franklin silhouette + radio-tower trellises + star at fixed relative size/placement (see mountains file). crops may reframe; shape, angles, and star ratio must not change.
- cover text is code-drawn (PIL, DejaVu Sans Bold), never model-rendered. meetup covers carry titles per ember-cover precedent; this is the recorded §3 exception.

## variant decisions (human-directed, recorded here — not inferred)
- arrangement v3 (v2 over-blued the mark): blue only where purple was. viewer-left tip diamonds stay #5a1f8a (aws); viewer-right tip diamonds become #0064E0 (meta); top diamond splits on its long axis (left purple, right blue). arms, dots, sparkles, core all stay original — same purple-to-cream ratio as the mark. v2 full-side code kept behind FULL_SIDES=False.
- the mountains lockup star gets the same v2 treatment on a rendered copy (lib file untouched; its violet #9060f0 plays the aws-purple role on the left).
- recolor is positional (approx bbox center vs star vertical axis). tip diamonds must be exactly 5 quads or the script fails closed.
- cover: wordless 1200x628 (meetup descriptions carry the words — no letters or numbers in the image). charcoal #161d26 base, ben-day lavender whisper alpha 10, mountains section as top backdrop (exact paths, feather veil + vignette only), variant star 400px centered, no text.
- cost: $0, no api calls — all local composition (rsvg-convert + PIL).
