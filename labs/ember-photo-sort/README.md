# lab: ember photo sort (dec 17 meetup hands-on)

Sort your own photo library the buddy way: a fixed partition splits the
library, ember workers judge every shard in parallel, deterministic gates
decide what trains.

## setup (10 min)

```bash
curl -fsSL https://dev.meta.ai/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
python3 -m venv .venv && . .venv/bin/activate
pip install pillow
export MODEL_API_KEY=<LLM_-prefixed key from the Model API dashboard>
mkdir -p images reference
# your photos in images/, your 2 reference crops in reference/
python3 triage.py --photos images/ --refs reference/a.png reference/b.png --limit 32
```

defaults mirror the production run: 8 photos per request, 512px, minimal
effort, 8 workers max (team limit is 60 requests/min — 16 workers met 429s),
backoff 0.5s doubling to 60s with jitter, 8 retries, `Retry-After` honored,
4xx other than 408/409/429 fails at once. every attempt is traced to
`trace/lab-triage.jsonl` with the key redacted before write.

## replay (no key)

`replay/` holds the traced production run: RUN.md, SUMMARY.md, keep list,
agreement analysis, and the 20-picture sample judgements. read those instead
of calling the api:
`replay/out-sample.jsonl` shows one full ember reply per picture.

## the shard question

no photo shard ships here. the buddy camera roll is private and the restyle
renders were never committed to git, so there is no public-safe 32-photo set
to bundle. bring your own photos (SHARD.md), or run the replay.

## comparisons

`comparisons/` holds the audience-vote material: the ballot, the recorded
answer key, the caption A/B, the cost table, and the failure gallery. scores
in the key come from the traced buddy run, not from this lab.
