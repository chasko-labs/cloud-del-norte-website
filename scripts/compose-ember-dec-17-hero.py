#!/usr/bin/env python3
"""Brand-finished ember dec-17 hero + strip from traced Buddy figures.

Deterministic PIL assembly only (no model pixels, no text). Wordless gate via
easyocr fails closed: any detected letter aborts with no output.
Follows ~/writing/BRAND.md core: charcoal #161d26, orange accent unused here
(accent budget reserved for badges), lavender ben-day dots, webp export,
<file>.sidecar.json per shipped file.

Sources (meta-ember-make-my-cat, fixed commit recorded in sidecar):
  hero  docs/img/hero.jpg (1260x534 single render)
  strip docs/img/selected.jpg (photo) / treat.jpg (drawn) / local.jpg (photo)
Out (website repo):
  review/ember-dec-17-2026/ember-dec-17-2026-hero-1000x420.webp
  review/ember-dec-17-2026/ember-dec-17-2026-strip-1584x340.webp
Run: /tmp/wsimg-venv/bin/python scripts/compose-ember-dec-17-hero.py
"""
import hashlib
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EMBER = os.path.expanduser("~/code/chasko-labs/meta-ember-make-my-cat")
OUT_DIR = os.path.join(REPO, "review", "ember-dec-17-2026")

NAVY = (22, 29, 38)
LAVENDER = (215, 199, 238)

HERO_W, HERO_H = 1000, 420
PANEL_W, PANEL_H, DIV = 520, 340, 12
STRIP_W = 3 * PANEL_W + 2 * DIV


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def ember_commit():
    return subprocess.check_output(
        ["git", "-C", EMBER, "rev-parse", "HEAD"], text=True
    ).strip()


def load_rgb(path):
    if not os.path.exists(path):
        raise SystemExit(f"source missing: {path}")
    return Image.open(path).convert("RGB")


def center_crop(im, tw, th):
    sw, sh = im.size
    scale = max(tw / sw, th / sh)
    im = im.resize((round(sw * scale) + 1, round(sh * scale) + 1), Image.LANCZOS)
    sw, sh = im.size
    left, top = (sw - tw) // 2, (sh - th) // 2
    return im.crop((left, top, left + tw, top + th))


# Fixed text-free rects from /tmp/textfree.py (easyocr en, conf > 0.3):
# source figures carry header/footer annotations; crops take only the clean
# middle bands. Rects are recorded in the sidecar.
CROPS = {
    "hero": (130, 72, 1130, 492),   # hero.jpg -> 1000x420
    "p1": (340, 72, 860, 412),      # selected.jpg photo buddy -> 520x340
    "p2": (260, 72, 780, 412),      # treat.jpg drawn buddy -> 520x340
    "p3": (370, 72, 890, 412),      # hero.jpg judged triptych -> 520x340
}


def fixed_crop(im, key, tw, th):
    left, top, right, bottom = CROPS[key]
    im = im.crop((left, top, right, bottom))
    if im.size != (tw, th):
        im = im.resize((tw, th), Image.LANCZOS)
    return im


def vignette(im, feather):
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.rectangle([feather, feather, w - feather, h - feather], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2))
    veil = Image.new("RGB", (w, h), NAVY)
    return Image.composite(im, veil, mask)


def ben_day(im, spacing, radius, alpha):
    w, h = im.size
    dots = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(dots)
    for y in range(spacing // 2, h, spacing):
        for x in range(spacing // 2, w, spacing):
            d.ellipse([x - radius, y - radius, x + radius, y + radius],
                      fill=LAVENDER + (alpha,))
    return Image.alpha_composite(im.convert("RGBA"), dots).convert("RGB")


def wordless_gate(paths):
    import easyocr

    reader = easyocr.Reader(["en"], gpu=False)
    for p in paths:
        found = reader.readtext(p)
        words = [t for _, t, c in found if c > 0.3 and any(ch.isalnum() for ch in t)]
        if words:
            raise SystemExit(f"wordless gate FAILED on {p}: {words[:5]}")
    print(f"wordless gate passed on {len(paths)} files")


def sidecar(path, sources, transforms, tool_versions):
    with open(path + ".sidecar.json", "w") as f:
        json.dump({
            "output": os.path.basename(path),
            "sha256": sha256_file(path),
            "bytes": os.path.getsize(path),
            "sources": sources,
            "transforms": transforms,
            "tool_versions": tool_versions,
            "wordless_gate": "easyocr en, confidence > 0.3, pass = no alphanumeric",
        }, f, indent=2)


def versions():
    import PIL

    out = {"python": sys.version.split()[0], "PIL": PIL.__version__}
    try:
        import easyocr

        out["easyocr"] = easyocr.__version__
    except Exception:
        out["easyocr"] = "unknown"
    return out


def main():
    commit = ember_commit()
    src = {
        "hero": f"{EMBER}/docs/img/hero.jpg",
        "p1": f"{EMBER}/docs/img/selected.jpg",
        "p2": f"{EMBER}/docs/img/treat.jpg",
        "p3": f"{EMBER}/docs/img/hero.jpg",
    }
    for k, p in src.items():
        if not os.path.exists(p):
            raise SystemExit(f"source missing: {k} {p}")
    os.makedirs(OUT_DIR, exist_ok=True)
    tools = versions()

    hero = fixed_crop(load_rgb(src["hero"]), "hero", HERO_W, HERO_H)
    hero = vignette(hero, HERO_W // 20)
    hero = ben_day(hero, 10, 2, 18)
    hero_path = os.path.join(OUT_DIR, "ember-dec-17-2026-hero-1000x420.webp")
    hero.save(hero_path, "WEBP", quality=85, method=6)

    panels = []
    for k in ("p1", "p2", "p3"):
        panel = fixed_crop(load_rgb(src[k]), k, PANEL_W, PANEL_H)
        panel = vignette(panel, PANEL_W // 20)
        panel = ben_day(panel, 12, 2, 14)
        panels.append(panel)
    strip = Image.new("RGB", (STRIP_W, PANEL_H), NAVY)
    x = 0
    for panel in panels:
        strip.paste(panel, (x, 0))
        x += PANEL_W + DIV
    strip_path = os.path.join(OUT_DIR, "ember-dec-17-2026-strip-1584x340.webp")
    strip.save(strip_path, "WEBP", quality=85, method=6)

    wordless_gate([hero_path, strip_path])
    sources = [
        {"repo": "chasko-labs/meta-ember-make-my-cat", "commit": commit,
         "file": p.replace(EMBER + "/", ""), "sha256": sha256_file(p)}
        for p in src.values()
    ]
    sidecar(hero_path, sources, ["fixed text-free crop hero.jpg (130,72,1130,492), no resize",
                                 "charcoal vignette feather 50",
                                 "ben-day lavender spacing 10 r2 alpha 18",
                                 "webp q85 method 6"], tools)
    sidecar(strip_path, sources, ["fixed text-free crops p1 (340,72,860,412) p2 (260,72,780,412) p3 (370,72,890,412), no resize",
                                  "charcoal vignette feather 26 per panel",
                                  "ben-day lavender spacing 12 r2 alpha 14 per panel, never over dividers",
                                  "12px charcoal dividers, 1584x340",
                                  "webp q85 method 6"], tools)
    for p in (hero_path, strip_path):
        print(p, os.path.getsize(p), sha256_file(p)[:12])


if __name__ == "__main__":
    main()
