#!/usr/bin/env python3
"""Wordless feb09-transform hero: raw background + star small low lower-right.

Deterministic, Pillow only (stdlib + PIL, no numpy/cv2/torch).
Run: python3 scripts/compose-feb09-transform-wordless.py

Output: review staging webp 2560x1440 <=310KB (STATE heroes dir).
"""
import os
from PIL import Image, ImageDraw

W, H = 2560, 1440
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.path.expanduser("~/.local/state/haunting/cloud-del-norte-website/workshop-series")
RAW = f"{STATE}/raw/cloud-del-norte-sa-pro-aws-transform-2027-02-09.png"
STAR_SRC = f"{REPO}/graphics-pipeline/renders/cdn-logo-2560x1440.png"
OUT = f"{STATE}/heroes/cloud-del-norte-sa-pro-aws-transform-2027-02-09-wordless.webp"
MAX_BYTES = 310 * 1024

STAR_W = 380
MARGIN_RIGHT = 90
MARGIN_BOTTOM = 70
DARK_LUM_LIMIT = 0.12  # darken lower-right only if star-zone mean lum exceeds this


def lum(px):
    r, g, b = px[0] / 255.0, px[1] / 255.0, px[2] / 255.0
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def star_content(src):
    im = Image.open(src).convert("RGBA")
    alpha = im.getchannel("A")
    bbox = alpha.getbbox()
    return im.crop(bbox)


def zone_stats(bg, box):
    x0, y0, x1, y1 = box
    region = bg.crop(box).convert("RGB")
    px = list(region.getdata())
    mean = sum(lum(p) for p in px) / len(px)
    peak = max(lum(p) for p in px)
    bright = sum(1 for p in px if lum(p) > 0.35)
    return mean, peak, bright


def main():
    bg = Image.open(RAW).convert("RGB").resize((W, H), Image.LANCZOS)
    star = star_content(STAR_SRC)
    sw = STAR_W
    sh = round(sw * star.size[1] / star.size[0])
    star = star.resize((sw, sh), Image.LANCZOS)
    x0 = W - MARGIN_RIGHT - sw
    y0 = H - MARGIN_BOTTOM - sh
    box = (x0, y0, x0 + sw, y0 + sh)

    mean, peak, bright = zone_stats(bg, box)
    darkened = False
    if mean > DARK_LUM_LIMIT:
        # darken lower-right first: vertical gradient to near-black at bottom
        overlay = Image.new("L", (1, H))
        for y in range(H):
            t = y / (H - 1)
            overlay.putpixel((0, y), round(235 * t * t))
        mask = overlay.resize((W, H))
        black = Image.new("RGB", (W, H), (2, 0, 12))
        bg = Image.composite(black, bg, mask)
        darkened = True
        mean, peak, bright = zone_stats(bg, box)

    # zero panel overlap: subject mask = bright pixels; star zone must hold none
    assert bright == 0, f"star zone overlaps bright subject: {bright}px"
    assert peak < 0.35, f"star-zone peak {peak:.3f} above subject band floor"

    out = bg.copy()
    out.paste(star, (x0, y0), star)

    # palette guard: no AWS-orange pixels introduced (star must carry none)
    orange = sum(1 for p in star.convert("RGB").getdata()
                 if p[0] > 200 and 100 < p[1] < 170 and p[2] < 60)
    assert orange == 0, f"star carries {orange} AWS-orange-ish pixels"

    # deterministic webp sizing: fixed qualities descending, keep first under cap
    best = None
    for q in (82, 75, 68, 60, 52, 44, 36):
        p = f"{OUT}.q{q}.tmp"
        out.save(p, "WEBP", quality=q, method=6)
        n = os.path.getsize(p)
        if best is None or (n <= MAX_BYTES and (best[1] > MAX_BYTES or q > best[0])):
            if best is not None:
                os.unlink(f"{OUT}.q{best[0]}.tmp")
            best = (q, n)
        else:
            os.unlink(p)
        if n <= MAX_BYTES:
            break
    q, n = best
    os.rename(f"{OUT}.q{q}.tmp", OUT)
    assert n <= MAX_BYTES, f"webp {n}B exceeds {MAX_BYTES}B at lowest quality"

    fin = Image.open(OUT)
    assert fin.size == (W, H), fin.size
    print(f"out={OUT}")
    print(f"size={fin.size} bytes={n} quality={q} darkened={darkened}")
    print(f"star_box={box} zone_mean_lum={mean:.4f} zone_peak={peak:.4f} bright_px={bright}")
    print("ocr=skipped-no-engine by_construction_wordless")
    print("palette=star-has-no-aws-orange raw-gold-rim-preexisting")


if __name__ == "__main__":
    main()
