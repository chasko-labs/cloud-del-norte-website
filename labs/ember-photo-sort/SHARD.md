# shard convention (why no photos ship in this lab)

The buddy camera roll (1001 files, phones, bursts, other pets, people) is
private: photo names never enter git, and working crops were never committed.
The 1,752 restyle renders judged in production were never committed either.
So this lab ships no photo shard — there is no public-safe 32-photo set to
bundle, and inventing one from montages would misrepresent the method.

## attendee shard layout

```
images/      your photos, any names (stable ids assigned at triage output)
reference/   exactly 2 reference crops of your subject, front + side
```

prepare:

```bash
python3 strip-exif.py images/   # exif-strip in place, report what changed
python3 triage.py --photos images/ --refs reference/front.png reference/side.png --limit 32
```

triage writes one row per photo to `triage.jsonl` and exits nonzero unless
every photo has exactly one non-error row (the `check_trace` gate, simplified).
rename rule for sharing results: `photo-0001`, `photo-0002`, … in sort order;
the private filename map never leaves your machine.

## precomputed alternative

no photos and no key: use `replay/out-sample.jsonl` (20 traced judgements,
stable ids) and `replay/keep-muse.txt` (191 kept ids of 1,752). that is the
same evidence the meetup ballot is scored against.
