# caption A/B (traced lesson, no new calls)

Question: where do the words that name the coat live — in every caption,
or in one fixed identity block?

## A — coat words in every caption (early runs)

- Every caption says `photo`, with no negative prompt. The tag cannot tell
  the model what is photo and what is buddy, so v0.3 learned the photo look
  despite `storybook illustration` in the prompt. Mean 5.5, mostly photo.
- `brown tabby` draws a ginger cat 3 of 3 on base illustrious; the dataset
  uses `dark brown and black tabby and white cat` instead.
- Gear the caption does not name becomes part of the cat: drawn samples grew
  collars and hats with only 3 of 25 captions naming gear.

## B — scene tags only + fixed identity block (dataset v4+)

- Ember writes only scene tags per photo; the identity block is fixed text.
  Identity binds to the trigger instead of spreading across words.
- `mature cat` in every caption and prompt: the base draws kittens by
  default, and only `mature cat, slim body` read adult on 3 of 3 seeds.
- Cost: the regularization set that keeps the drawn style pulls likeness
  down — v0.5 best mean 4.25 against v0.3's 5.5. Next lever: prior_loss_weight
  below 1.0, or fewer reg images, as one-change rounds.

Sources: LESSONS.md (dataset + training rows), README (v0.3/v0.5 table).
Takeaway for attendees: identity words stay out of per-photo captions.
