# art brief: open-weights meetup cover, api generation rounds
date: 2026-12-02. budget: 10 images total. no post-treatment in this phase — raw api outputs only.
ground truth (comparison target, never a generator input): review/open-weights-cover-1200x628.png (code-composed).

## the brief (plain language, sent to the model)
A wide meetup-event banner, dark night-charcoal background with a faint lavender dot texture.
Across the top, a dark mountain ridgeline silhouette with a few thin radio towers on the peaks.
On the right, one large five-pointed star: the two left points deep purple, the two right points bright meta blue, the top point split half purple half blue, cream-colored angular arms between the points, small cream sparkles.
Left side text, plain and legible: small kicker "MEETUP" at top, then big title "An Open Conversation on" / "Open Weight AI Models", then a smaller line "Spark Open · Ergo · SAM · Llama · Glimmer · Qwen — live on AWS", then a small outlined bar reading "meetup.com/clouddelnorte".
Mood: technical night meetup, confident, simple shapes, high contrast, readable at thumbnail size.

## fixed vs open
fixed: five-point star with the purple/blue/half split; mountains with towers; the exact title wording; dark background.
open (model may interpret): exact shades, textures, star glow, composition details, font rendering.

## scorecard (each candidate scores pass/fail per line)
1. five-point star present and dominant on the right
2. left points read purple, right points read blue, top point visibly split
3. mountain ridgeline with thin towers across the top
4. title text present and spelled exactly: "An Open Conversation on" / "Open Weight AI Models"
5. kicker "MEETUP" and url bar "meetup.com/clouddelnorte" present and legible
6. no gibberish text, no extra words, no watermark
7. dark background with restrained texture (not busy, not light)
8. readable at thumbnail size (title legible when small)

## spend log
| round | images | running total | purpose |
| ----- | ------ | ------------- | ------- |
| 1 | 4 | 4 | four art-style variants (flat-vector 8/8, neon 7/8, cosmic 7/8, screen-print 6/8) |
| 2 | 2 | 6 | chained refinements of flat-vector via previous_response_id (brandmark 8/8, tight 8/8) |
| 4 | 1 | 10 | kaiju concept with real references and anatomy spec; budget exhausted |

## verdict on rounds 1-2 (human, 2026-12-02)
all epic fails: every api image redrew the mark as a generic star. the spec was the failure, not the styles.
round 3 changes two things: (1) the real mark + mountains lockup ride along as reference images,
(2) the prompt carries the geometry spec below. wordless — no letters, no numbers.

## reference quality gate (checked 2026-12-02 at full zoom)
- lib/brand/logo.svg render (1000w): clean, exact, no gap.
- lib/brand/franklin-mountains-wide.svg render (1400w): clean, exact, no gap.
- example attaches (#1 ember, #2 towers) and all round 1-2 outputs: comparison targets only, never inputs.

## star anatomy spec (what earlier prompts got wrong)
not a plain five-point star. five elongated purple kite diamonds, one at each tip, each carrying a small
cream four-point sparkle. between the tips, thick cream angular chevron arms (bent bands) dotted with small
lavender dots. small purple accents near the center, cream diamond medallion with a purple sparkle at the core.
overall mostly cream with purple accents only at the tips. recolor rule: left two tip diamonds stay deep purple
#5a1f8a; right two become bright meta blue #0064e0; top diamond splits vertically, left half purple, right half
blue. every other element keeps its original color.

## round 3 plan (4 calls, budget exhausts at 10)
3 fresh generations (flat / neon / print) with references + anatomy spec, then 1 chained refinement of the best.

## round 3 outcome (9/10 spent)
flat 8/8, neon 8/8, print 7/8 (near-square and off-center). references + anatomy spec fixed the mark;
the generator now reproduces the diamond/chevron/medallion construction instead of a generic star.
1 call held for a chained refinement of the human's pick.
