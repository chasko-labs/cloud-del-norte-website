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
