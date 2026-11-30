#!/usr/bin/env python3
"""Wordless hero jan26-connect composer. Pillow-only image ops, deterministic.

Base: raw connect background (resized 2560x1440, untouched pixels).
Adds: franklin-style ridge silhouette (peaks below the bright cream band),
a SMALL canonical star lockup low in the dark floor lower-right, no glow,
no redraw of the background, no text.
Output: review staging webp 2560x1440 <= 310KB.
Run: python3 scripts/compose-jan26-connect-hero.py
"""
import io
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFilter

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.expanduser(
    "~/.local/state/haunting/cloud-del-norte-website/workshop-series/raw"
    "/cloud-del-norte-sa-pro-amazon-connect-2027-01-26.png"
)
STAR_TSX = os.path.join(REPO, "src/components/logo-svg/index.tsx")
OUT = os.path.join(REPO, "review", "jan26-connect-hero-2560x1440.webp")

W, H = 2560, 1440
SIZE_LIMIT = 310_000

NAVY = (0, 0, 42)
PURPLE_DEEP = (48, 0, 106)
VIOLET = (144, 96, 240)
LAVENDER = (215, 199, 238)

# lockup: small, low, dark floor lower-right. subject rects end at y=860 /
# x=1750, so y0=950 clears every bright column region.
STAR_W = int(round(0.15 * W))  # 384
STAR_X0, STAR_Y0 = 1900, 950

# ridge: baseline 1416, peaks ~1240-1290 -> every peak below the cream band
# (bright fraction vanishes at y~960). columns 0..2560 full width.
RIDGE_PTS = [
    (0, 1416), (180, 1390), (340, 1300), (470, 1248), (600, 1305),
    (760, 1380), (940, 1340), (1080, 1268), (1210, 1240), (1340, 1290),
    (1500, 1360), (1660, 1310), (1820, 1262), (1980, 1295), (2140, 1365),
    (2300, 1395), (2440, 1410), (2560, 1416),
]
TOWER_XS = (1210, 470, 1820)
TOWER_H = 28

LOGO_VARS = {
    "--cdn-logo-primary": "#5a1f8a",
    "--cdn-logo-arm": "#f3ede2",
    "--cdn-logo-bulb": "#d7c7ee",
    "--cdn-logo-sparkle": "#f3ede2",
}
BULB_LIT_GLOW = "#c8a0ff"


def jsx_to_svg(frag):
    f = re.sub(r"\{/\*.*?\*/\}", "", frag, flags=re.S)
    f = re.sub(r"\s+style=\{\{.*?\}\}", "", f, flags=re.S)
    f = f.replace("colorInterpolationFilters", "color-interpolation-filters")
    f = f.replace("className=", "class=")
    for k, v in LOGO_VARS.items():
        f = f.replace("var(%s)" % k, v)
    return f


def static_star_svg():
    src = open(STAR_TSX).read()
    vb = re.search(r'viewBox="([^"]*)"', src).group(1)
    nums = [float(n) for n in vb.split()]
    aspect = (nums[2] / nums[3]) if len(nums) == 4 else 169.5181 / 146.57036
    defs = re.search(r"<defs>(.*?)</defs>", src, re.S).group(1)
    body = re.search(r"(<g transform=.*?</g>)\s*</svg>", src, re.S).group(1)
    d = jsx_to_svg(defs)
    d = re.sub(
        r'(<filter\s+id="cdn-bulb-glow".*?)(<feMerge>.*?</feMerge>)',
        lambda m: m.group(1) + m.group(2).replace("<feMerge>", '<feMerge result="m">')
        + '<feDropShadow in="m" dx="0" dy="0" stdDeviation="3" flood-color="%s" />' % BULB_LIT_GLOW,
        d, count=1, flags=re.S)
    b = jsx_to_svg(body).replace('class="cdn-bulb-tip-hero"', 'class="cdn-bulb"')
    b = re.sub(r'class="cdn-bulb"', 'class="cdn-bulb" filter="url(#cdn-bulb-glow)"', b)
    b = re.sub(r'class="cdn-arm"', 'class="cdn-arm" filter="url(#cdn-arm-glow)"', b)
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="%s">'
           "<defs>%s</defs>%s</svg>" % (vb, d, b))
    return svg, aspect


def star_raster(width):
    svg, aspect = static_star_svg()
    height = round(width / aspect)
    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False) as t:
        t.write(svg)
    try:
        png = subprocess.run(
            ["rsvg-convert", "-w", str(width), "-h", str(width), t.name],
            check=True, capture_output=True).stdout
    finally:
        os.unlink(t.name)
    sq = Image.open(io.BytesIO(png)).convert("RGBA")
    y0 = (sq.height - height) // 2
    return sq.crop((0, y0, width, y0 + height)), aspect


def ridge_polyline():
    pts = list(RIDGE_PTS)
    # subdivide for smooth curves (chaikin, deterministic)
    for _ in range(3):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            out.append(((3 * a[0] + b[0]) / 4, (3 * a[1] + b[1]) / 4))
            out.append(((a[0] + 3 * b[0]) / 4, (a[1] + 3 * b[1]) / 4))
        out.append(pts[-1])
        pts = out
    return pts


def main():
    base = Image.open(RAW).convert("RGB").resize((W, H), Image.LANCZOS)
    out = base.copy()

    # 1. navy darken confined around the lockup (concentric smoothstep ellipses)
    cx, cy = STAR_X0 + STAR_W / 2, STAR_Y0 + STAR_W / 2
    R = 560
    dark = Image.new("L", (W, H), 0)
    dd = ImageDraw.Draw(dark)
    steps = 160
    for i in range(steps, 0, -1):
        t = i / steps
        g = t * t * (3 - 2 * t) * 0.93
        # fade the darken above y=720 so the cream band is never touched
        dd.ellipse([cx - R * t, cy - R * t, cx + R * t, cy + R * t],
                   fill=int(round(g * 255)))
    # clip darken to y>=720 so the cream band is never touched
    gate = Image.new("L", (W, H), 0)
    ImageDraw.Draw(gate).rectangle([0, 720, W, H], fill=255)
    black = Image.new("L", (W, H), 0)
    dark = Image.composite(dark, black, gate)
    navy = Image.new("RGB", (W, H), NAVY)
    out = Image.composite(navy, base, dark)

    # 2. ridge silhouette at 2x supersample, downscaled (Pillow-only AA)
    S = 2
    line = ridge_polyline()
    big = Image.new("RGB", (W * S, H * S), (0, 0, 0))
    bd = ImageDraw.Draw(big)
    poly = [(x * S, y * S) for x, y in line] + [(W * S, H * S), (0, H * S)]
    # vertical gradient fill purple-deep -> navy
    ymin = min(y for _, y in line)
    n = H * S - int(ymin * S)
    grad = Image.new("RGB", (1, n))
    for i in range(n):
        t = i / max(n - 1, 1)
        grad.putpixel((0, i), tuple(
            round(PURPLE_DEEP[c] + (NAVY[c] - PURPLE_DEEP[c]) * t) for c in range(3)))
    mask = Image.new("L", (W * S, H * S), 0)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    # paste gradient row-aligned: gradient covers ymin..H
    region = Image.new("RGB", (W * S, H * S), NAVY)
    region.paste(grad.resize((W * S, n)), (0, int(ymin * S)))
    big = Image.composite(region, big, mask)
    bd = ImageDraw.Draw(big)
    bd.line([(x * S, y * S) for x, y in line], fill=VIOLET, width=7, joint="curve")
    for tx in TOWER_XS:
        ty = next(y for x, y in RIDGE_PTS if x == tx)
        bd.line([(tx * S, (ty + 2) * S), (tx * S, (ty - TOWER_H) * S)],
                fill=VIOLET, width=5)
        bd.ellipse([(tx * S - 6, (ty - TOWER_H) * S - 6),
                    (tx * S + 6, (ty - TOWER_H) * S + 6)], fill=LAVENDER)
    ridge = big.resize((W, H), Image.LANCZOS)
    # alpha: fill opacity 88% — build mask from polygon at 1x
    fill_mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(fill_mask).polygon(line + [(W, H), (0, H)], fill=int(255 * 0.88))
    # stroke/glow-free: paste fill, then redraw crisp stroke + towers at 1x
    out = Image.composite(ridge, out, fill_mask)
    d = ImageDraw.Draw(out)
    d.line(line, fill=VIOLET, width=3, joint="curve")
    for tx in TOWER_XS:
        ty = next(y for x, y in RIDGE_PTS if x == tx)
        d.line([(tx, ty + 2), (tx, ty - TOWER_H)], fill=VIOLET, width=2)
        d.ellipse([tx - 3, ty - TOWER_H - 3, tx + 3, ty - TOWER_H + 3], fill=LAVENDER)

    # 3. lockup paste, own alpha, no glow, no redraw
    star, _ = star_raster(STAR_W)
    out.paste(star, (STAR_X0, STAR_Y0), star)
    star_box = (STAR_X0, STAR_Y0, STAR_X0 + star.width, STAR_Y0 + star.height)

    # 4. webp under limit, deterministic descending quality
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    chosen = None
    for q in range(95, 9, -1):
        buf = io.BytesIO()
        out.save(buf, "WEBP", quality=q, method=6)
        if len(buf.getvalue()) <= SIZE_LIMIT:
            chosen = (q, buf.getvalue())
            break
    if chosen is None:
        buf = io.BytesIO()
        out.save(buf, "WEBP", quality=10, method=6)
        chosen = (10, buf.getvalue())
    with open(OUT, "wb") as f:
        f.write(chosen[1])
    print("star_box=%s ridge_peak_min=%d webp_q=%d bytes=%d path=%s" % (
        star_box, min(int(round(y)) for _, y in RIDGE_PTS),
        chosen[0], len(chosen[1]), OUT))


if __name__ == "__main__":
    sys.exit(main())
