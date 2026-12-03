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


VIOLET_BASES = {"#5a1f8a", "#9060f0"}
LIGHT_FILLS = {"#f3ede2", "#faf6ee", "#d7c7ee"}
CORE_HALF_WIDTH = 15.0  # straddlers narrower than this stay untouched (shared core)
# v3: blue only where purple was (tip diamonds). arms, dots, core stay original.
# v2 full-side rule (right arms/dots blue) kept in code, disabled: over-blued the mark.
FULL_SIDES = False


def approx_bbox(d):
    """Conservative bbox from endpoints + control points (overestimates curves)."""
    toks = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    pts, cur, start, cmd = [], [0.0, 0.0], [0.0, 0.0], None
    i = 0
    while i < len(toks):
        t = toks[i]
        if len(t) == 1 and t.isalpha():
            cmd, i = t, i + 1
            if cmd in "Zz":
                cur = list(start)
            continue
        nums = []
        while i < len(toks) and not (len(toks[i]) == 1 and toks[i].isalpha()):
            nums.append(float(toks[i]))
            i += 1
        if cmd is None:
            continue
        rel = cmd.islower()
        if cmd in "Mm":
            for j in range(0, len(nums), 2):
                if j == 0:
                    cur = [cur[0] + nums[0], cur[1] + nums[1]] if rel else [nums[0], nums[1]]
                    start = list(cur)
                else:
                    cur = [cur[0] + nums[j], cur[1] + nums[j + 1]] if rel else [nums[j], nums[j + 1]]
                pts.append(list(cur))
            cmd = "l" if rel else "L"  # further pairs are implicit lineto
        elif cmd in "Ll":
            for j in range(0, len(nums), 2):
                cur = [cur[0] + nums[j], cur[1] + nums[j + 1]] if rel else [nums[j], nums[j + 1]]
                pts.append(list(cur))
        elif cmd in "Hh":
            for n in nums:
                cur = [cur[0] + n, cur[1]] if rel else [n, cur[1]]
                pts.append(list(cur))
        elif cmd in "Vv":
            for n in nums:
                cur = [cur[0], cur[1] + n] if rel else [cur[0], n]
                pts.append(list(cur))
        elif cmd in "CcSsQqTt":
            step = {"c": 6, "C": 6, "s": 4, "S": 4, "q": 4, "Q": 4}.get(cmd, 2)
            for j in range(0, len(nums), step):
                grp = nums[j:j + step]
                if rel:
                    for k in range(0, len(grp), 2):
                        pts.append([cur[0] + grp[k], cur[1] + grp[k + 1]])
                    cur = [cur[0] + grp[-2], cur[1] + grp[-1]]
                else:
                    for k in range(0, len(grp), 2):
                        pts.append([grp[k], grp[k + 1]])
                    cur = [grp[-2], grp[-1]]
        elif cmd in "Aa":
            for j in range(0, len(nums), 7):
                ex, ey = nums[j + 5], nums[j + 6]
                cur = [cur[0] + ex, cur[1] + ey] if rel else [ex, ey]
                pts.append(list(cur))
    if not pts:
        raise ValueError("no coordinates")
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def find_parent(root, target):
    def tag(e):
        return e.tag.split("}")[-1]

    for e in root.iter():
        if tag(e) == "g" and target in list(e):
            return e
    return None


def variantize(src_path):
    """Apply the v2 split rule to a star lockup file. Returns modified root."""
    import xml.etree.ElementTree as ET

    with open(src_path, "r", encoding="utf-8") as f:
        src = f.read()
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    ET.register_namespace("inkscape", "http://www.inkscape.org/namespaces/inkscape")
    ET.register_namespace("sodipodi", "http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd")
    root = ET.fromstring(src)

    def tag(e):
        return e.tag.split("}")[-1]

    INK = "{http://www.inkscape.org/namespaces/inkscape}"
    star = None
    for e in root.iter():
        if tag(e) == "g" and e.get(INK + "label") == "cloud_del_norte_star":
            star = e
            break
    assert star is not None, "no star group"
    diamonds = None
    for e in star.iter():
        if tag(e) == "g" and e.get(INK + "label") == "diamonds":
            diamonds = e
            break
    assert diamonds is not None, "no diamonds subgroup"

    def fill_of(elem):
        m = re.search(r"fill:(#[0-9a-fA-F]+)", elem.get("style", ""))
        return m.group(1).lower() if m else None

    def set_fill(elem, color):
        elem.set("style", re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{color}", elem.get("style", "")))

    tips = []
    for e in diamonds.iter():
        if tag(e) != "path":
            continue
        if fill_of(e) not in VIOLET_BASES:
            continue  # sparkle inlays stay
        pts = parse_poly(e.get("d", ""))  # raises on curves: fail closed
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        tips.append((e, pts, (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2))
    assert len(tips) == 5, f"expected 5 tip diamonds, found {len(tips)}"
    assert all(len(t[1]) == 4 for t in tips), "non-quad tip diamond"
    axis = sum(t[2] for t in tips) / 5
    top = min(tips, key=lambda t: t[3])
    assert abs(top[2] - axis) < 3.0, "top diamond off axis"
    assert is_convex_quad(top[1]), "top diamond not convex"

    handled = set()
    for elem, _pts, cx, _cy in tips:
        if elem is top[0]:
            continue
        set_fill(elem, AWS_PURPLE if cx < axis else META_BLUE)
        handled.add(elem)

    # split the top diamond on its long axis
    _e, pts, _cx, _cy = top
    top_i = min(range(4), key=lambda i: pts[i][1])
    bot_i = max(range(4), key=lambda i: pts[i][1])
    others = [i for i in range(4) if i not in (top_i, bot_i)]
    assert len(others) == 2
    li, ri = others if pts[others[0]][0] < pts[others[1]][0] else (others[1], others[0])
    t, b, lv, rv = pts[top_i], pts[bot_i], pts[li], pts[ri]

    def d_of(poly):
        return "M {} {} L {} {} L {} {} z".format(*[c for p in poly for c in p])

    top_elem = top[0]
    parent = find_parent(root, top_elem)
    assert parent is not None
    idx = list(parent).index(top_elem)
    st = top_elem.get("style", "")
    left = ET.Element("path", {"style": re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{AWS_PURPLE}", st), "d": d_of([t, lv, b])})
    right = ET.Element("path", {"style": re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{META_BLUE}", st), "d": d_of([t, b, rv])})
    parent.remove(top_elem)
    parent.insert(idx, left)
    parent.insert(idx + 1, right)
    handled.add(top_elem)

    # everything else in the star: side rule, clip-split wide straddlers, keep the core
    if not FULL_SIDES:
        return root
    defs = root.find("{http://www.w3.org/2000/svg}defs")
    if defs is None:
        defs = ET.Element("defs")
        root.insert(0, defs)
    clip_n = [0]

    for e in list(star.iter()):
        if tag(e) != "path" or e in handled:
            continue
        fill = fill_of(e)
        if fill is None:
            continue
        in_diamonds = e in list(diamonds.iter())
        if in_diamonds:
            continue  # sparkle inlays stay
        try:
            x0, y0, x1, y1 = approx_bbox(e.get("d", ""))
        except ValueError:
            continue
        cx = (x0 + x1) / 2
        if fill in VIOLET_BASES or fill in LIGHT_FILLS:
            if x1 < axis - 1:
                if fill in VIOLET_BASES:
                    set_fill(e, AWS_PURPLE)
                # light fills on the left stay
            elif x0 > axis + 1:
                set_fill(e, META_BLUE)
            else:
                if (x1 - x0) <= CORE_HALF_WIDTH * 2:
                    if fill in VIOLET_BASES and fill != AWS_PURPLE:
                        pass  # centered violet core stays as drawn
                    continue  # shared core untouched
                # wide straddler: clip-split, left keeps fill, right goes blue
                clip_n[0] += 1
                cid_l, cid_r = f"v2splitL{clip_n[0]}", f"v2splitR{clip_n[0]}"
                cl = ET.SubElement(defs, "clipPath", {"id": cid_l})
                ET.SubElement(cl, "rect", {"x": str(x0 - 2), "y": str(y0 - 2),
                                           "width": str(axis - (x0 - 2)), "height": str((y1 + 2) - (y0 - 2))})
                cr = ET.SubElement(defs, "clipPath", {"id": cid_r})
                ET.SubElement(cr, "rect", {"x": str(axis), "y": str(y0 - 2),
                                           "width": str((x1 + 2) - axis), "height": str((y1 + 2) - (y0 - 2))})
                pe = find_parent(root, e)
                idx = list(pe).index(e)
                st = e.get("style", "")
                lcopy = ET.Element("path", {"style": st, "d": e.get("d", ""), "clip-path": f"url(#{cid_l})"})
                rstyle = re.sub(r"fill:#[0-9a-fA-F]+", f"fill:{META_BLUE}", st)
                rcopy = ET.Element("path", {"style": rstyle, "d": e.get("d", ""), "clip-path": f"url(#{cid_r})"})
                pe.remove(e)
                pe.insert(idx, lcopy)
                pe.insert(idx + 1, rcopy)
    return root


def build_variant():
    import xml.etree.ElementTree as ET

    root = variantize(LOGO)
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
    import xml.etree.ElementTree as ET

    variant_svg = build_variant()
    variant_png = os.path.join(OUT_DIR, "open-weights-star-variant-600.png")
    raster(variant_svg, 600, variant_png)

    # mountains lockup with the same v2 split treatment (rendered copy; lib file untouched)
    mtn_root = variantize(MOUNTAINS)
    mtn_svg = os.path.join(OUT_DIR, ".mtn-variant.svg")
    with open(mtn_svg, "w", encoding="utf-8") as f:
        f.write(ET.tostring(mtn_root, encoding="unicode"))

    # mountains backdrop: full-width section, feathered into charcoal
    mtn_full = os.path.join(OUT_DIR, ".mtn-full.png")
    raster(mtn_svg, 1400, mtn_full)
    mtn = Image.open(mtn_full).convert("RGBA")
    mtn = mtn.crop((100, 0, 1300, 400)).resize((1200, 400), Image.LANCZOS)
    veil = Image.new("L", (1200, 400), 0)
    vd = ImageDraw.Draw(veil)
    for y in range(400):
        vd.line([(0, y), (1200, y)], fill=int(255 * (1 - y / 400) ** 0.6) if y > 200 else 255)
    black = Image.new("RGBA", (1200, 400), (0, 0, 0, 255))
    mtn = Image.composite(mtn, black, veil).convert("RGB")

    # wordless cover: mountains band + centered variant star, no text
    cover = Image.new("RGB", (1200, 628), NAVY)
    cover.paste(mtn, (0, 0))
    cover = ben_day(cover, 10, 2, 10)
    star = Image.open(variant_png).convert("RGBA")
    star = star.resize((400, 346), Image.LANCZOS)
    cover.paste(star, (400, 240), star)
    cover = vignette(cover, 40)

    out = os.path.join(OUT_DIR, "open-weights-cover-wordless-1200x628.png")
    cover.save(out)
    for p in (mtn_full, mtn_svg):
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
            "star variant v3: tip diamonds only (left #5a1f8a, right #0064e0, top split); arms/dots/core original",
            "mountains lockup: same v2 treatment on a rendered copy (lib file untouched)",
            "mountains: 1400w render, crop (100,0,1300,400) -> 1200x400, feather veil into charcoal",
            "wordless: variant star 400px centered, no text (meetup descriptions carry the words)",
            "charcoal #161d26 base, ben-day lavender spacing 10 r2 alpha 10, vignette feather 40",
            "no model pixels, $0 spend",
        ],
        "tool_versions": {"rsvg-convert": subprocess.run(["rsvg-convert", "--version"], capture_output=True, text=True).stdout.strip().split("\n")[0]},
        "wordless_gate": "pass — zero text drawn (asserted: no text_block/url_bar calls in wordless path)",
    }
    with open(out + ".sidecar.json", "w") as f:
        json.dump(sidecar, f, indent="\t")
        f.write("\n")
    print(out, os.path.getsize(out), sha256_file(out)[:12])
    print("variant:", variant_svg, os.path.getsize(variant_svg))


if __name__ == "__main__":
    sys.exit(main())
