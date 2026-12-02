# failure gallery (each row broke something, each fix is recorded)

| failure | what happened | what changed | source |
|---|---|---|---|
| the trigger word prints | v0.3 epoch-1 sample carried "BUDY_CAT" as a watermark | checkpoint and scene scoring ask ember about lettering; a render with lettering cannot lock | LESSONS.md |
| signature style | v0.4 put "Buddy cat" / "@Buddy cat" on 4 of 4 epoch-1 samples | rare token `ohwx`; lettering 20 of 36 down to 5 of 36 | README + LESSONS.md |
| text in the dataset | ember found text in 56 of 628 images (jerseys, logos, screens) | dataset v4 drops them; renders were spelling "Buddy Cat" | LESSONS.md |
| harness takeover | 23 of the first 25 selected photos wore a harness | harness capped at 30%, gear drops the photo; drawn set is gear-free | LESSONS.md |
| kitten default | lora renders read ~11 months old; buddy is 13 | `mature cat, slim body` in every caption and prompt | LESSONS.md |
| long-tail reward | scorecard point 6 asked for "long" tail, rewarding overlong tails | point 6 now asks natural length; ember flags too-long tails | LESSONS.md |
| 16 GB ram oom | trainer oom-killed caching text-encoder outputs | 16 GB swap + `lowram` | LESSONS.md |
| no g6 capacity | g6.xlarge had no capacity in either subnet | g5.xlarge spot at $0.87/h, running in 12 s, ssm in 23 s | LESSONS.md + gpu-launch-log.tsv |
| tunnel slowness | 0.7 MB/s over ssm: 4 min per 170 MB checkpoint | presigned s3 urls moved 1.4 GB in ~2 min; epochs pushed to s3 as they land | LESSONS.md |
| stale gpu hold | comfyui held 7 GB, v0.4 launch oom | kill by nvidia-smi pid, never pattern-match your own shell | LESSONS.md |

Exhibit: `docs/blog/images/lettering.jpg` (committed) — the signed renders.
