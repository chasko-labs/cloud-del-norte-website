#!/usr/bin/env python3
"""Standalone Ember triage for the dec-17 lab. Mirrors 02_triage.py defaults.

One request carries 2 reference crops first, then 8 photos at 512px, minimal
effort. Usage: every photo ends in exactly one non-error row or exit != 0.

  export MODEL_API_KEY=<LLM_-prefixed key, Model API dashboard>
  python3 triage.py --photos images/ --refs ref/cat-front.png ref/cat-side.png
  python3 triage.py --photos images/ --refs ref/a.png ref/b.png --limit 32

Key lives only in the environment. It is redacted from the trace before write.
Needs Pillow (pip install pillow). Photos stay on the attendee machine.
"""
import argparse
import base64
import io
import json
import os
import random
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

API_BASE = os.environ.get("MODEL_API_BASE", "https://api.meta.ai/v1")
API_KEY = os.environ.get("MODEL_API_KEY", "")
EMBER = os.environ.get("EMBER_MODEL", "muse-ember-1.0")
EFFORT = os.environ.get("EMBER_EFFORT", "minimal")

BUDDY_PROMPT = """You triage photos for a LoRA dataset of ONE cat, Buddy: a white cat with a dark brown/black mackerel
tabby cap and saddle, white inverted-V blaze, pink nose, white chest/belly/legs/paws, long black-ringed tail.
The first 2 images are reference crops of Buddy (not part of the batch). Then come {n} photos, each preceded by
a text label 'PHOTO <k>'. For each photo return one JSON object. Reply with ONLY a JSON array of {n} objects:
{{"k": int, "buddy": bool (Buddy is clearly in the photo), "other_cats": int (cats that are not Buddy),
"people": bool, "view": "front|three_quarter|profile|back|top_down|face_closeup|tail_closeup|none",
"pose": "sitting|lying|standing|walking|crouching|climbing|other|none",
"full_body": bool, "ears_cut": bool, "tail_cut": bool, "occluded": bool, "gear": "none|collar|harness|other",
"setting": "indoor|outdoor", "bbox": [x0,y0,x1,y1] of Buddy in 0-1 coordinates or null,
"other_bboxes": [[x0,y0,x1,y1],...] for every other animal (cats and dogs), "people_bboxes": [[x0,y0,x1,y1],...] for every person or body part, "usable": bool, "why": short string}}"""


class PermanentError(Exception):
    """4xx other than 408/409/429: the request is wrong, retrying cannot help."""


def jpeg_b64(img, side=512):
    im = img.copy()
    im.thumbnail((side, side))
    buf = io.BytesIO()
    im.convert("RGB").save(buf, "JPEG", quality=85)
    return base64.b64encode(buf.getvalue()).decode()


def img_part(b64):
    return {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + b64}}


def redact(line):
    import re

    if len(API_KEY) >= 8:
        line = line.replace(API_KEY, "[REDACTED]")
    return re.sub(r"(?i)(bearer\s+)[A-Za-z0-9._~+/=-]{8,}", r"\1[REDACTED]", line)


_lock = threading.Lock()
TRACE = Path(os.environ.get("LAB_TRACE", "trace/lab-triage.jsonl"))


def write_trace(rec):
    TRACE.parent.mkdir(exist_ok=True)
    with _lock, open(TRACE, "a") as f:
        f.write(redact(json.dumps(rec)) + "\n")
        f.flush()
        os.fsync(f.fileno())


def ember(content, files, retries=8, effort=None):
    effort = effort or EFFORT
    body = json.dumps({"model": EMBER, "reasoning_effort": effort,
                       "messages": [{"role": "user", "content": content}]}).encode()
    for i in range(retries):
        wait = min(60, 0.5 * 2 ** i) + random.uniform(0, 0.5)
        try:
            req = urllib.request.Request(
                API_BASE + "/chat/completions", body,
                {"Authorization": "Bearer " + API_KEY, "Content-Type": "application/json"})
            t0 = time.time()
            with urllib.request.urlopen(req, timeout=600) as r:
                j = json.load(r)
            write_trace({"ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                         "model": j.get("model", EMBER), "effort": effort,
                         "usage": j.get("usage"), "secs": round(time.time() - t0, 2),
                         "retries": i, "images": len(files), "files": files,
                         "reply": j["choices"][0]["message"]["content"]})
            return j["choices"][0]["message"]["content"]
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")
            write_trace({"error": f"HTTP {e.code}: {detail}", "retries": i, "files": files})
            if 400 <= e.code < 500 and e.code not in (408, 409, 429):
                raise PermanentError(f"HTTP {e.code}: {detail[:300]}")
            ra = e.headers.get("Retry-After")
            if ra and ra.replace(".", "", 1).isdigit():
                wait = max(wait, float(ra))
            if i == retries - 1:
                raise
        except Exception as e:
            write_trace({"error": str(e), "retries": i, "files": files})
            if i == retries - 1:
                raise
        time.sleep(wait)


def parse_json(text):
    import re

    s = text.strip()
    if s.startswith("```"):
        s = s.split("\n", 1)[1].rsplit("```", 1)[0]
    try:
        return json.loads(s)
    except json.JSONDecodeError:
        return json.loads(re.sub(r"\}\)?\s*,?\s*\{", "}, {", s))


def run_batch(batch, ref_parts, prompt):
    parts = [{"type": "text", "text": prompt.format(n=len(batch))}] + ref_parts
    for k, p in enumerate(batch, 1):
        parts.append({"type": "text", "text": f"PHOTO {k}"})
        parts.append(img_part(jpeg_b64(Image.open(p))))
    try:
        res = parse_json(ember(parts, [x.name for x in batch]))
        return [dict(r, file=batch[r["k"] - 1].name)
                for r in res if 1 <= r.get("k", 0) <= len(batch)]
    except Exception as e:
        return [dict(file=p.name, error=str(e)[:120]) for p in batch]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--photos", required=True)
    ap.add_argument("--refs", nargs=2, required=True)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--batch", type=int, default=8)
    ap.add_argument("--out", default="triage.jsonl")
    ap.add_argument("--prompt-file", default="")
    a = ap.parse_args()
    if not API_KEY:
        raise SystemExit("MODEL_API_KEY is not set")
    prompt = open(a.prompt_file).read() if a.prompt_file else BUDDY_PROMPT
    names = sorted(p for p in Path(a.photos).iterdir()
                   if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"))
    names = names[: a.limit or None]
    out = Path(a.out)
    prev = [json.loads(line) for line in open(out)] if out.exists() else []
    keep = [r for r in prev if "error" not in r]
    if len(keep) != len(prev):
        out.write_text("".join(json.dumps(r) + "\n" for r in keep))
    done = {r["file"] for r in keep}
    names = [p for p in names if p.name not in done]
    ref_parts = [img_part(jpeg_b64(Image.open(r))) for r in a.refs]
    batches = [names[i:i + a.batch] for i in range(0, len(names), a.batch)]
    with ThreadPoolExecutor(a.workers) as ex, open(out, "a") as f:
        for res in ex.map(lambda b: run_batch(b, ref_parts, prompt), batches):
            for r in res:
                f.write(json.dumps(r) + "\n")
            f.flush()
    rows = [json.loads(line) for line in open(out)]
    bad = [r for r in rows if "error" in r]
    print(f"triaged {len(names)} photos in {len(batches)} requests -> {out}")
    if bad:
        raise SystemExit(f"gate FAILED: {len(bad)} error rows, see {out}")


if __name__ == "__main__":
    main()
