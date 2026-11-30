#!/usr/bin/env python3
"""Wordless hero for jan12 step-functions: whole franklin-mountains-wide.svg lockup on raw.

Deterministic. Pillow + numpy + cv2 for analysis, rsvg-convert for SVG raster
(no redraw/glow/opacity edits to the artwork), easyocr for the no-letters check.
Max 3 repair loops (initial + 3), never regress, keep best.

Raw : ~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw/
      (task text said public/images/workshops/raw; actual raw lives in state dir;
       both are probed, state dir first)
Art : public/brand/franklin-mountains-wide.svg (whole lockup, vector as-is)
Out : review/jan12-step-functions/cloud-del-norte-sa-pro-step-functions-2027-01-12.webp
      2560x1440 webp <= 310000 bytes
Run : /tmp/wsimg-venv/bin/python scripts/compose-jan12-step-functions-hero.py
"""
import io
import json
import os
import re
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE_RAW = os.path.expanduser(
    "~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw")
REPO_RAW = f"{REPO}/public/images/workshops/raw"
SVG = f"{REPO}/public/brand/franklin-mountains-wide.svg"
BASE = "cloud-del-norte-sa-pro-step-functions-2027-01-12"
OUT_DIR = f"{REPO}/review/jan12-step-functions"
OUT_WEBP = f"{OUT_DIR}/{BASE}.webp"
W, H = 2560, 1440
LIMIT = 310_000
WIDTHS = (1000, 1100, 1200)  # smaller first; keep smallest that passes
MARGIN = 24

PALETTE = {
    "navy": (0x00, 0x00, 0x2A),
    "purple-deep": (0x30, 0x00, 0x6A),
    "violet": (0x90, 0x60, 0xF0),
    "lavender": (0xD7, 0xC7, 0xEE),
    "cream": (0xFA, 0xF7, 0xF0),
    "espresso": (0x2C, 0x12, 0x06),
}


def load_raw():
    for d in (STATE_RAW, REPO_RAW):
        p = f"{d}/{BASE}.png"
        if os.path.exists(p):
            im = Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS)
            return np.asarray(im, dtype=np.float32) / 255.0, p
    raise SystemExit(f"raw not found in {STATE_RAW} nor {REPO_RAW}")


def raster_lockup(width):
    """Whole svg, aspect preserved, transparent bg. No edits to the artwork."""
    src = open(SVG, "rb").read()
    vb = re.search(rb'viewBox="([\d.\s-]+)"', src).group(1).decode().split()
    vw, vh = float(vb[2]), float(vb[3])
    height = int(round(width * vh / vw))
    png = subprocess.run(
        ["rsvg-convert", "-w", str(width), "-h", str(height)],
        input=src, check=True, capture_output=True).stdout
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    return (np.asarray(im, dtype=np.float32) / 255.0), height


def luminance_mask(raw, thresh=0.45):
    lum = (0.2126 * raw[..., 0] + 0.7152 * raw[..., 1]
           + 0.0722 * raw[..., 2])
    return lum > thresh


def bright_band_bottom(raw):
    """Bottom row of the horizon bright band (full-width glow rows)."""
    m = luminance_mask(raw)
    rowfrac = m.mean(1)
    wide = np.nonzero(rowfrac > 0.5)[0]
    return int(wide.max()) + 1 if len(wide) else 0


def compose(raw, lock, lw, lh, nudge=0):
    """Flush bottom, right-aligned (dark floor, right of subject)."""
    x0 = W - lw - MARGIN - nudge
    top = H - lh
    out = raw.copy()
    a = lock[..., 3:4]
    reg = out[top:top + lh, x0:x0 + lw]
    out[top:top + lh, x0:x0 + lw] = reg * (1 - a) + lock[..., :3] * a
    return np.clip(out, 0, 1), (int(x0), int(top))


def orange_mask(a):
    hsv = cv2.cvtColor((np.clip(a, 0, 1) * 255).astype(np.uint8),
                       cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1], hsv[..., 2]
    return (h >= 7) & (h <= 22) & (s > 150) & (v > 128)  # ~15-45deg orange


_ocr = None


def ocr_letters(arr):
    global _ocr
    if _ocr is None:
        import easyocr
        _ocr = easyocr.Reader(["en"], gpu=False, verbose=False)
    im = cv2.resize((np.clip(arr, 0, 1) * 255).astype(np.uint8), (1280, 720),
                    interpolation=cv2.INTER_AREA)
    res = _ocr.readtext(im)
    return [(t, round(float(c), 2)) for _, t, c in res
            if c >= 0.4 and re.search(r"[A-Za-z]", t)]


def save_webp(arr, path, floor=60):
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8))
    best = None
    for q in range(95, floor - 1, -1):
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6)
        best = (q, buf.getvalue())
        if len(best[1]) <= LIMIT:
            break
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(best[1])
    return best[0], len(best[1])


def check(raw, out, box, lw, lh, webp_path, ocr_found):
    x0, top = box
    d = {}
    # 1 zero subject overlap: bright-subject pixels inside lockup bbox
    subj = luminance_mask(raw)
    lock_region = np.zeros((H, W), bool)
    lock_region[top:top + lh, x0:x0 + lw] = True
    ov = int((subj & lock_region).sum())
    d["overlap"] = dict(ok=bool(ov == 0), overlap_px=ov, lockup_box=[x0, top,
                                                                    x0 + lw,
                                                                    top + lh])
    # 2 peak below bright band: lockup top at/below band bottom
    bb = bright_band_bottom(raw)
    d["peak_below_band"] = dict(ok=bool(top >= bb), lockup_top=top,
                                band_bottom=bb)
    # 3 flush bottom
    d["flush_bottom"] = dict(ok=bool(top + lh == H), bottom=top + lh)
    # 4 webp 2560x1440 + size
    im = Image.open(webp_path)
    size = os.path.getsize(webp_path)
    d["format"] = dict(ok=bool(im.format == "WEBP" and im.size == (W, H)
                               and size <= LIMIT),
                       bytes=size, size_px=list(im.size))
    # 5 OCR no letters
    d["ocr"] = dict(ok=not ocr_found, found=ocr_found)
    # 6 palette: no new AWS orange introduced
    new_orange = int((orange_mask(out) & ~orange_mask(raw)).sum())
    d["palette"] = dict(ok=bool(new_orange < 100), new_orange_px=new_orange,
                        allowed=list(PALETTE))
    return d, sum(1 for v in d.values() if v["ok"])


def main():
    raw, raw_path = load_raw()
    attempts = [(w, 0) for w in WIDTHS] + [(WIDTHS[0], 120)]
    log, best = [], None
    for loop, (wd, nudge) in enumerate(attempts[:4]):  # initial + 3 repairs
        lock, lh = raster_lockup(wd)
        lw = lock.shape[1]
        out, box = compose(raw, lock, lw, lh, nudge)
        tmp = OUT_WEBP + f".loop{loop}"
        q, size = save_webp(out, tmp)
        d, score = check(raw, out, box, lw, lh, tmp, ocr_letters(out))
        failed = [k for k, v in d.items() if not v["ok"]]
        log.append(dict(loop=loop, width=wd, nudge=nudge, quality=q,
                        bytes=size, score=score, failed=failed, box=box))
        print(json.dumps(log[-1]), flush=True)
        if best is None or score > best["score"]:
            if os.path.exists(tmp):
                os.replace(tmp, OUT_WEBP + ".best")
                best = dict(score=score, d=d, width=wd, q=q, box=box,
                            loop=loop)
        elif os.path.exists(tmp):
            os.remove(tmp)
        if score == 6:
            break
    os.replace(OUT_WEBP + ".best", OUT_WEBP)
    report = dict(raw=raw_path, svg=SVG, out=OUT_WEBP, best_score=best["score"],
                  width=best["width"], quality=best["q"], box=best["box"],
                  checks=best["d"], loops=log)
    with open(f"{OUT_DIR}/critic.json", "w") as f:
        json.dump(report, f, indent=1)
    print(json.dumps(dict(done=True, out=OUT_WEBP, score=best["score"],
                          bytes=os.path.getsize(OUT_WEBP))))
    return 0 if best["score"] == 6 else 1


if __name__ == "__main__":
    sys.exit(main())
