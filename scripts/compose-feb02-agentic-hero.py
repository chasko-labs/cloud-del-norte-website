#!/usr/bin/env python3
"""Wordless feb02-agentic hero. Pillow only, deterministic, no randomness.

Background: raw agentic-ai-workflows still, resized to 2560x1440.
Lockup    : text-free 8-point star + ridge polyline, small, low in the dark
            floor band, lower-right corner. No glow, no redraw of the
            background, no letters anywhere.
Output    : graphics-pipeline/renders/feb02-agentic-hero.webp (2560x1440)
Checks    : lockup/subject zero-overlap via luminance mask, ridge peak below
            the bright band, webp size, palette conformance, OCR when available.
"""
import math
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.expanduser(
    "~/.local/state/haunting/cloud-del-norte-website/"
    "workshop-series/raw/cloud-del-norte-sa-pro-agentic-ai-workflows-2027-02-02.png"
)
OUT = os.path.join(REPO, "graphics-pipeline", "renders", "feb02-agentic-hero.webp")

W, H = 2560, 1440
SIZE_BUDGET = 310 * 1024
LUM_THRESH = 200  # subject mask threshold (0..255)

# palette (no AWS orange anywhere)
NAVY = (0, 0, 42)
PURPLE_DEEP = (48, 0, 106)
VIOLET = (144, 96, 240)
LAVENDER = (215, 199, 238)
CREAM = (250, 247, 240)
ESPRESSO = (44, 18, 6)

# lockup geometry: small, low, lower-right, inside the dark floor band
STAR_CX, STAR_CY, STAR_R = 2140, 1320, 72
RIDGE_Y0 = 1412  # ridge baseline, below the star


def star_points(cx, cy, r_out, r_in, n=8, rot=-math.pi / 2):
    pts = []
    for i in range(2 * n):
        r = r_out if i % 2 == 0 else r_in
        a = rot + i * math.pi / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def main():
    base = Image.open(RAW).convert("RGB").resize((W, H), Image.LANCZOS)

    # subject band on the untouched background: lowest row where the bright
    # fraction inside the subject columns (x < 1600, sparse orbit dots excluded)
    # exceeds 1%. lockup peak must sit below it.
    g = base.convert("L")
    bright = g.load()
    dense = [
        y
        for y in range(H)
        if sum(1 for x in range(0, 1600, 4) if bright[x, y] > LUM_THRESH) / 400
        > 0.01
    ]
    band_bottom = max(dense) if dense else 0

    # lockup layer: transparent overlay, zero text, zero glow
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.polygon(star_points(STAR_CX, STAR_CY, STAR_R, STAR_R * 0.42), fill=VIOLET)
    d.polygon(
        star_points(STAR_CX, STAR_CY, STAR_R * 0.55, STAR_R * 0.24),
        fill=LAVENDER,
    )
    # ridge polyline across the lower-right floor
    ridge = [
        (1830, RIDGE_Y0), (1920, RIDGE_Y0 - 34), (1990, RIDGE_Y0 - 12),
        (2075, RIDGE_Y0 - 52), (2160, RIDGE_Y0 - 18), (2250, RIDGE_Y0 - 44),
        (2330, RIDGE_Y0 - 10), (2410, RIDGE_Y0 - 30), (2480, RIDGE_Y0),
    ]
    d.line(ridge, fill=LAVENDER, width=7, joint="curve")
    for x, y in ridge[1:-1]:
        d.line([(x, y), (x, H)], fill=LAVENDER, width=2)
    # thin cream baseline under the ridge
    d.line([(1830, RIDGE_Y0 + 14), (2480, RIDGE_Y0 + 14)], fill=CREAM, width=3)

    hero = Image.alpha_composite(base.convert("RGBA"), layer).convert("RGB")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    # deterministic webp under budget: step quality down, never touch geometry
    quality = 90
    while quality >= 10:
        hero.save(OUT, "WEBP", quality=quality, method=6)
        if os.path.getsize(OUT) <= SIZE_BUDGET:
            break
        quality -= 5

    # ---- verification ----
    checks = []
    ok = True

    # 1. lockup bbox vs subject mask: zero overlap
    lx0, ly0, lx1, ly1 = 1830, STAR_CY - STAR_R, 2480, H
    overlap = sum(
        1
        for y in range(ly0, ly1, 2)
        for x in range(lx0, lx1, 2)
        if bright[x, y] > LUM_THRESH
    )
    checks.append(f"lockup/subject overlap pixels(step2)={overlap}")
    ok &= overlap == 0

    # 2. ridge peak below the bright band
    peak = min(y for _, y in ridge)
    checks.append(f"band_bottom={band_bottom} ridge_peak={peak}")
    ok &= peak > band_bottom

    # 3. dimensions + size
    im = Image.open(OUT)
    size = os.path.getsize(OUT)
    checks.append(f"webp={im.size} bytes={size} quality={quality}")
    ok &= im.size == (W, H) and size <= SIZE_BUDGET

    # 4. palette: no near-orange pixel (high R, mid G, low B)
    px = hero.load()
    orange = sum(
        1
        for y in range(0, H, 4)
        for x in range(0, W, 4)
        if px[x, y][0] > 200 and 100 < px[x, y][1] < 180 and px[x, y][2] < 80
    )
    checks.append(f"near-orange pixels(step4)={orange}")
    ok &= orange == 0

    # 5. OCR: script draws no text ops by construction; run a reader if present
    ocr = "unavailable-no-reader"
    if shutil.which("tesseract"):
        p = subprocess.run(
            ["tesseract", OUT, "stdout", "--psm", "11"],
            capture_output=True, text=True,
        )
        letters = [c for c in p.stdout if c.isalpha()]
        ocr = f"tesseract letters={len(letters)}"
        ok &= len(letters) == 0
    else:
        try:
            import easyocr  # noqa

            ocr = "easyocr-installed-manual-run-needed"
        except ImportError:
            pass
    checks.append(f"ocr={ocr} (zero text ops in script)")

    for c in checks:
        print(c)
    print("RESULT", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
