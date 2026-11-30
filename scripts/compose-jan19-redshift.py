#!/usr/bin/env python3
"""Wordless hero jan19-redshift. Deterministic, Pillow + numpy + rsvg-convert only.

Plan: raw redshift background + whole public/brand/franklin-mountains-wide.svg
lockup as authored (star embedded on left slope), flush bottom, dark floor right
of column-base diagonal (1100,1348)-(1650,1000). Largest width in 600..1200 that
passes zero column overlap; peak >=40px below band bottom y780; webp <=310KB;
OCR clean; no AWS orange. No redraw/glow/opacity/mask on the lockup.
Run: /tmp/wsimg-venv/bin/python scripts/compose-jan19-redshift.py
"""
import io
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.expanduser(
    "~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw"
    "/cloud-del-norte-sa-pro-redshift-2027-01-19.png")
LOCKUP_SVG = f"{REPO}/public/brand/franklin-mountains-wide.svg"
STAGE = os.path.expanduser(
    "~/.local/state/haunting/cloud-del-norte-website/workshop-series/heroes")
W, H = 2560, 1440
BAND_BOTTOM = 780
PEAK_MIN_Y = BAND_BOTTOM + 40  # >=820
DIAG = ((1100, 1348), (1650, 1000))  # column-base diagonal
LIMIT = 310_000


def x_diag(y):
    (x0, y0), (x1, y1) = DIAG
    return x0 + (x1 - x0) * (y0 - y) / (y0 - y1)


def lockup_raster(w):
    png = subprocess.run(
        ["rsvg-convert", "-w", str(w), LOCKUP_SVG],
        check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def main():
    raw = Image.open(RAW).convert("RGB").resize((W, H), Image.LANCZOS)
    raw_a = np.asarray(raw, dtype=np.float32) / 255.0
    lum = (0.2126 * raw_a[..., 0] + 0.7152 * raw_a[..., 1]
           + 0.0722 * raw_a[..., 2])
    colmask = lum > 0.30  # bright columns (band included; far from lockup)

    yy, xx = np.mgrid[0:H, 0:W]
    xd = (1100 + 550.0 * (1348 - yy) / 348.0)

    best = None
    log = []
    for w in [1200, 1150, 1100, 1050, 1000, 950, 900, 850, 800, 750,
              700, 650, 600]:
        lk = lockup_raster(w)
        lw, lh = lk.size
        x0, y0 = W - lw, H - lh  # flush right + flush bottom
        la = np.asarray(lk.split()[2])  # placeholder
        alpha = np.asarray(lk.split()[3]) > 127
        n_opaque = int(alpha.sum())
        top = y0 + int(np.argmax(alpha.any(axis=1)))
        # opaque pixels on canvas
        ay, ax = np.nonzero(alpha)
        cx, cy = ax + x0, ay + y0
        ov = int(colmask[cy, cx].sum())
        left_of_diag = int((cx < (1100 + 550.0 * (1348 - cy) / 348.0)).sum())
        out = raw.copy()
        out.paste(lk, (x0, y0), lk)
        out_a = np.asarray(out, dtype=np.float32) / 255.0
        # star check: bright cluster in left half, top 60% of lockup
        lr = np.asarray(lk.convert("RGB"), dtype=np.float32) / 255.0
        llum = (0.2126 * lr[..., 0] + 0.7152 * lr[..., 1]
                + 0.0722 * lr[..., 2])
        zone = np.zeros_like(alpha, bool)
        zone[:int(lh * 0.62), :lw // 2] = True
        bright = zone & alpha & (llum > 0.45)
        nb = int(bright.sum())
        sy, sx = np.nonzero(bright)
        star_cx, star_cy = (float(sx.mean()) + x0,
                            float(sy.mean()) + y0) if nb else (0, 0)
        star_raw_lum = float(lum[cy, cx].mean()) if n_opaque else 9.0
        # raw darkness under star bright pixels
        star_dark = float(
            lum[(sy + y0).clip(0, H - 1), (sx + x0).clip(0, W - 1)].mean()
        ) if nb else 9.0
        ok = (ov == 0 and left_of_diag == 0 and top >= PEAK_MIN_Y
              and star_cy > BAND_BOTTOM and star_dark < 0.30)
        row = dict(w=w, x0=x0, y0=y0, top=top, opaque=n_opaque,
                   col_overlap=ov, left_of_diag=left_of_diag,
                   star_xy=[round(star_cx, 1), round(star_cy, 1)],
                   star_dark=round(star_dark, 3), ok=ok)
        log.append(row)
        print(json.dumps(row), flush=True)
        if ok:
            best = (w, x0, y0, lk, out)
            break  # largest passing width

    if best is None:
        print(json.dumps({"fail": "no width passed", "log": log}))
        return 1
    w, x0, y0, lk, out = best
    os.makedirs(STAGE, exist_ok=True)
    base = f"{STAGE}/jan19-redshift-wordless"
    out.save(f"{base}.png")
    # webp quality loop, cap 310KB
    q_used, buf = 60, None
    for q in range(95, 59, -1):
        b = io.BytesIO()
        out.save(b, "WEBP", quality=q, method=6)
        if len(b.getvalue()) <= LIMIT:
            q_used, buf = q, b.getvalue()
            break
    else:
        q_used, buf = 60, b.getvalue()
    with open(f"{base}.webp", "wb") as f:
        f.write(buf)
    size = len(buf)

    # verify: OCR
    import easyocr
    reader = easyocr.Reader(["en"], gpu=False, verbose=False)
    small = np.asarray(out.resize((1280, 720), Image.LANCZOS))
    found = [(t, round(float(c), 2)) for _, t, c in reader.readtext(small)
             if c >= 0.4 and any(ch.isalnum() for ch in t)]
    # verify: orange (AWS orange guard) on final
    import colorsys
    px = np.asarray(out, dtype=np.float32) / 255.0
    mx, mn = px.max(2), px.min(2)
    sat = np.where(mx == 0, 0, (mx - mn) / np.where(mx == 0, 1, mx))
    hue = np.zeros_like(mx)
    r, g, bl = px[..., 0], px[..., 1], px[..., 2]
    m = (mx == r) & (mx != mn)
    hue[m] = ((g[m] - bl[m]) / (mx[m] - mn[m])) % 6 / 6
    m = (mx == g) & (mx != mn)
    hue[m] = ((bl[m] - r[m]) / (mx[m] - mn[m]) + 2) / 6
    m = (mx == bl) & (mx != mn)
    hue[m] = ((r[m] - g[m]) / (mx[m] - mn[m]) + 4) / 6
    def orangemask(a):
        mx, mn = a.max(2), a.min(2)
        sat = np.where(mx == 0, 0, (mx - mn) / np.where(mx == 0, 1, mx))
        r, g, bl = a[..., 0], a[..., 1], a[..., 2]
        hue = np.zeros_like(mx)
        d = (mx - mn)
        d[d == 0] = 1
        m = (mx == r) & (mx != mn)
        hue[m] = ((g[m] - bl[m]) / d[m]) % 6 / 6
        m = (mx == g) & (mx != mn)
        hue[m] = ((bl[m] - r[m]) / d[m] + 2) / 6
        m = (mx == bl) & (mx != mn)
        hue[m] = ((r[m] - g[m]) / d[m] + 4) / 6
        return ((hue * 360 >= 15) & (hue * 360 <= 45)
                & (sat > 0.6) & (mx > 0.5))
    orange = int((orangemask(px) & ~orangemask(raw_a)).sum())

    checks = dict(width=w, x0=x0, y0=y0, webp_bytes=size, quality=q_used,
                  webp_ok=size <= LIMIT, ocr_found=found,
                  ocr_ok=not found, orange_px=int(orange),
                  orange_ok=bool(orange < 100))
    print(json.dumps(checks), flush=True)
    with open(f"{base}-checks.json", "w") as f:
        json.dump({"loops": log, "checks": checks}, f, indent=1)
    ok_all = all([checks["webp_ok"], checks["ocr_ok"], checks["orange_ok"]])
    print("PASS" if ok_all else "VERIFY-FAIL")
    return 0 if ok_all else 2


if __name__ == "__main__":
    sys.exit(main())
