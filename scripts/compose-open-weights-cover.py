#!/usr/bin/env python3
"""Open-weights meetup cover + meta/aws split star variant.

All-local composition (rsvg-convert + PIL), no model pixels, $0 spend.
Ground truth: review/open-weights-brand-facts.md. Fails closed on
geometry surprises (expects exactly 5 tip-diamond polygons).

Variant rule: left two tip diamonds keep #5a1f8a (aws), right two become
#0064e0 (meta), top diamond splits on its long axis (left purple, right blue).
Everything else in the mark is untouched.

Outputs (review/):
  open-weights-star-variant.svg  (recolored mark, same geometry)
  open-weights-star-variant-600.png
  open-weights-cover-1200x628.png (+ .sidecar.json)
"""
import hashlib
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(REPO, "lib/brand/logo.svg")
MOUNTAINS = os.path.join(REPO, "lib/brand/franklin-mountains-wide.svg")
OUT_DIR = os.path.join(REPO, "review")

NAVY = (22, 29, 38)
LAVENDER = (215, 199, 238)
CREAM = (243, 237, 226)
WHITE = (255, 255, 255)
AWS_PURPLE = "#5a1f8a"
META_BLUE = "#0064e0"

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def parse_poly(d):
    """Absolute vertices of an m/l/L/h/v/z-only path. Raises on curves."""
    toks = re.findall(r"[MmLlHhVvZz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    if any(t in "CcSsQqTtAa" for t in toks if len(t) == 1 and t.isalpha()):
        raise ValueError(f"curved path, not a polygon: {d[:60]}")
    pts, cur, start, cmd = [], [0.0, 0.0], None, None
    i = 0
    while i < len(toks):
        t = toks[i]
        if t in "MmLlHhVvZz":
            cmd, i = t, i + 1
            if cmd in "Zz":
                break
            if cmd in "Mm":
                continue
        nums = []
        while i < len(toks) and toks[i] not in "MmLlHhVvZz":
            nums.append(float(toks[i]))
            i += 1
        if cmd in "Mm":
            cur = [nums[0], nums[1]] if cmd == "M" else [cur[0] + nums[0], cur[1] + nums[1]]
            start = list(cur)
            pts.append(list(cur))
            for j in range(2, len(nums), 2):
                cur = [cur[0] + nums[j], cur[1] + nums[j + 1]] if cmd == "m" else [nums[j], nums[j + 1]]
                pts.append(list(cur))
        elif cmd in "Ll":
            for j in range(0, len(nums), 2):
                cur = [cur[0] + nums[j], cur[1] + nums[j + 1]] if cmd == "l" else [nums[j], nums[j + 1]]
                pts.append(list(cur))
        elif cmd in "Hh":
            for n in nums:
                cur = [n, cur[1]] if cmd == "H" else [cur[0] + n, cur[1]]
                pts.append(list(cur))
        elif cmd in "Vv":
            for n in nums:
                cur = [cur[0], n] if cmd == "V" else [cur[0], cur[1] + n]
                pts.append(list(cur))
    return pts


def poly_area(pts):
    return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2)


def is_convex_quad(pts):
    if len(pts) != 4:
        return False
    signs = set()
    for i in range(4):
        ax, ay = pts[i]
        bx, by = pts[(i + 1) % 4]
        cx, cy = pts[(i + 2) % 4]
        cross = (bx - ax) * (cy - by) - (by - ay) * (cx - bx)
        signs.add(cross > 0)
    return len(signs) == 1


def build_variant():
    import xml.etree.ElementTree as ET

    with open(LOGO, "r", encoding="utf-8") as f:
        src = f.read()
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    ET.register_namespace("inkscape", "http://www.inkscape.org/namespaces/inkscape")
    ET.register_namespace("sodipodi", "http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd")
    root = ET.fromstring(src)

    def tag(e):
        return e.tag.split("}")[-1]

    INK = "{http://www.inkscape.org/namespaces/inkscape}"
    diamonds = None
    for e in root.iter():
        if tag(e) == "g" and e.get(INK + "label") == "diamonds":
            diamonds = e
            break
    assert diamonds is not None, "no labeled diamonds subgroup"
    purple = []
    for e in diamonds.iter():
        if tag(e) != "path":
            continue
        st = e.get("style", "")
        m = re.search(r"fill:(#[0-9a-fA-F]+)", st)
        if m and m.group(1).lower() == AWS_PURPLE:
            purple.append(e)
    assert len(purple) == 5, f"expected 5 tip diamonds, found {len(purple)}"

    polys = []
    for e in purple:
        pts = parse_poly(e.get("d", ""))  # raises on curves: fail closed
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        polys.append((poly_area(pts), e, pts, (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2))
    assert all(len(t[2]) == 4 for t in polys), "non-quad tip diamond"
    tips = polys
    axis = sum(t[3] for t in tips) / 5
    top = min(tips, key=lambda t: t[4])
    assert abs(top[3] - axis) < 3.0, "top diamond off axis"
    assert is_convex_quad(top[2]), "top diamond not convex"

    def set_fill(elem, color):
        st = elem.get("style", "")
        elem.set("style", re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{color}", st))

    for _area, elem, pts, cx, _cy in tips:
        if elem is top[1]:
            continue
        if cx > axis:
            set_fill(elem, META_BLUE)

    # split the top diamond on its long axis: triangles (top,left,bottom) / (top,bottom,right)
    _a, top_elem, pts, _cx, _cy = top
    top_i = min(range(4), key=lambda i: pts[i][1])
    bot_i = max(range(4), key=lambda i: pts[i][1])
    others = [i for i in range(4) if i not in (top_i, bot_i)]
    assert len(others) == 2
    li, ri = others if pts[others[0]][0] < pts[others[1]][0] else (others[1], others[0])
    t, b, lv, rv = pts[top_i], pts[bot_i], pts[li], pts[ri]

    def d_of(poly):
        return "M {} {} L {} {} L {} {} z".format(*[c for p in poly for c in p])

    parent = None
    for e in root.iter():
        if tag(e) == "g" and top_elem in list(e):
            parent = e
            break
    assert parent is not None
    idx = list(parent).index(top_elem)
    left = ET.Element("path", {"style": re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{AWS_PURPLE}", top_elem.get("style", "")), "d": d_of([t, lv, b])})
    right = ET.Element("path", {"style": re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{META_BLUE}", top_elem.get("style", "")), "d": d_of([t, b, rv])})
    parent.remove(top_elem)
    parent.insert(idx, left)
    parent.insert(idx + 1, right)

    out_svg = os.path.join(OUT_DIR, "open-weights-star-variant.svg")
    with open(out_svg, "w", encoding="utf-8") as f:
        f.write(ET.tostring(root, encoding="unicode"))
    return out_svg


def raster(svg, width, out):
    subprocess.run(["rsvg-convert", "-w", str(width), svg, "-o", out], check=True)


def vignette(im, feather):
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.rectangle([feather, feather, w - feather, h - feather], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2))
    return Image.composite(im, Image.new("RGB", (w, h), NAVY), mask)


def ben_day(im, spacing, radius, alpha):
    w, h = im.size
    dots = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(dots)
    for y in range(spacing // 2, h, spacing):
        for x in range(spacing // 2, w, spacing):
            d.ellipse([x - radius, y - radius, x + radius, y + radius], fill=LAVENDER + (alpha,))
    return Image.alpha_composite(im.convert("RGBA"), dots).convert("RGB")


def text_block(draw):
    kicker = ImageFont.truetype(FONT_BOLD, 32)
    title = ImageFont.truetype(FONT_BOLD, 56)
    sub = ImageFont.truetype(FONT_REG, 26)
    draw.text((60, 348), "MEETUP", font=kicker, fill=LAVENDER)
    draw.text((60, 384), "An Open Conversation on", font=title, fill=WHITE)
    draw.text((60, 452), "Open Weight AI Models", font=title, fill=WHITE)
    draw.text((62, 528), "Spark Open · Ergo · SAM · Llama · Glimmer · Qwen — live on AWS", font=sub, fill=CREAM)


def url_bar(draw):
    mono = ImageFont.truetype(FONT_MONO, 24)
    label = "meetup.com/clouddelnorte"
    bb = draw.textbbox((0, 0), label, font=mono)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x0, y0, pad = 60, 572, 12
    draw.rounded_rectangle([x0, y0, x0 + tw + pad * 2, y0 + th + pad * 2], radius=8, outline=LAVENDER, width=2)
    draw.text((x0 + pad, y0 + pad), label, font=mono, fill=WHITE)


def main():
    variant_svg = build_variant()
    variant_png = os.path.join(OUT_DIR, "open-weights-star-variant-600.png")
    raster(variant_svg, 600, variant_png)

    # mountains backdrop: full-width section, feathered into charcoal
    mtn_full = os.path.join(OUT_DIR, ".mtn-full.png")
    raster(MOUNTAINS, 1400, mtn_full)
    mtn = Image.open(mtn_full).convert("RGBA")
    mtn = mtn.crop((100, 0, 1300, 400)).resize((1200, 400), Image.LANCZOS)
    veil = Image.new("L", (1200, 400), 0)
    vd = ImageDraw.Draw(veil)
    for y in range(400):
        vd.line([(0, y), (1200, y)], fill=int(255 * (1 - y / 400) ** 0.6) if y > 200 else 255)
    black = Image.new("RGBA", (1200, 400), (0, 0, 0, 255))
    mtn = Image.composite(mtn, black, veil).convert("RGB")

    cover = Image.new("RGB", (1200, 628), NAVY)
    cover.paste(mtn, (0, 0))
    cover = ben_day(cover, 10, 2, 10)
    star = Image.open(variant_png).convert("RGBA")
    star = star.resize((260, 225), Image.LANCZOS)
    cover.paste(star, (884, 348), star)
    d = ImageDraw.Draw(cover)
    text_block(d)
    url_bar(d)
    cover = vignette(cover, 40)

    out = os.path.join(OUT_DIR, "open-weights-cover-1200x628.png")
    cover.save(out)
    for p in (mtn_full,):
        os.path.exists(p) and os.remove(p)

    sidecar = {
        "output": os.path.basename(out),
        "sha256": sha256_file(out),
        "bytes": os.path.getsize(out),
        "sources": [
            {"file": "lib/brand/logo.svg", "sha256": sha256_file(LOGO)},
            {"file": "lib/brand/franklin-mountains-wide.svg", "sha256": sha256_file(MOUNTAINS)},
        ],
        "transforms": [
            "star variant: positional recolor of 5 tip diamonds (left #5a1f8a, right #0064e0, top split on long axis); all else untouched",
            "mountains: 1400w render, crop (100,0,1300,400) -> 1200x400, feather veil into charcoal",
            "charcoal #161d26 base, ben-day lavender spacing 10 r2 alpha 10, vignette feather 40",
            "code-drawn text only (DejaVu Sans Bold/Mono); no model pixels, $0 spend",
        ],
        "tool_versions": {"rsvg-convert": subprocess.run(["rsvg-convert", "--version"], capture_output=True, text=True).stdout.strip().split("\n")[0]},
        "wordless_gate": "n/a — meetup covers carry code-drawn titles per ember-cover precedent (recorded §3 exception)",
    }
    with open(out + ".sidecar.json", "w") as f:
        json.dump(sidecar, f, indent="\t")
        f.write("\n")
    print(out, os.path.getsize(out), sha256_file(out)[:12])
    print("variant:", variant_svg, os.path.getsize(variant_svg))


if __name__ == "__main__":
    sys.exit(main())
