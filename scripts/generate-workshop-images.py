#!/usr/bin/env python3
"""Generate workshop series background images and export webp for the page.

Flow per image:
  generate background (no logo, no text) -> save raw to the state dir
  -> finalize: resize to 2560x1440, optionally composite the logo (--logo)
  -> save PNG original to the state dir (outside the web bundle)
  -> export webp (2560x1440, <= 300 KB) into public/images/workshops/

The logo is composited only when --logo points at the real mark. Without it,
the webp is the background alone. public/logo.svg is a placeholder and is never
composited by default.

Model key: MODEL_API_KEY env if set, otherwise fetched at runtime with
`hs-secret get meta-model-api-key`. The key is held in memory only, never written to disk.

Usage (venv python):
  scripts/... --logo /path/to/real-logo.svg       # generate, finalize, export
  scripts/... --from-raw [--logo PATH]            # finalize saved raw backgrounds, no API call
  scripts/... --convert-only                      # webp from saved PNG originals
"""
import argparse
import base64
import io
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images/workshops"
STATE = Path.home() / ".local/state/haunting/cloud-del-norte-website/workshop-series"
ORIG = STATE / "originals"
RAW = STATE / "raw"
W, H = 2560, 1440
LOGO_FRAC = 0.13
WEBP_MAX_BYTES = 300 * 1024
WEBP_QUALITIES = (80, 75, 70, 65, 60, 55, 50, 45)
HS_SECRET_NAME = os.environ.get("HS_SECRET_MODEL_KEY_NAME", "meta-model-api-key")

# Workshop sessions metadata
SESSIONS = {
    "cloud-del-norte-sa-pro-step-functions-2027-01-12": {
        "en": {"title": "Step Functions Workshop", "date": "Tue Jan 12, 2027"},
        "es": {"title": "Taller de Step Functions", "date": "martes 12 de enero de 2027"},
    },
    "cloud-del-norte-sa-pro-redshift-2027-01-19": {
        "en": {"title": "Amazon Redshift Hands-on", "date": "Tue Jan 19, 2027"},
        "es": {"title": "Amazon Redshift Práctico", "date": "martes 19 de enero de 2027"},
    },
    "cloud-del-norte-sa-pro-amazon-connect-2027-01-26": {
        "en": {"title": "Getting started with Amazon Connect Customer", "date": "Tue Jan 26, 2027"},
        "es": {"title": "Introducción a Amazon Connect Customer", "date": "martes 26 de enero de 2027"},
    },
    "cloud-del-norte-sa-pro-agentic-ai-workflows-2027-02-02": {
        "en": {"title": "Building and scaling Agentic AI workflows", "date": "Tue Feb 2, 2027"},
        "es": {"title": "Construcción y escalado de flujos de trabajo de IA agéntica", "date": "martes 2 de febrero de 2027"},
    },
    "cloud-del-norte-sa-pro-aws-transform-2027-02-09": {
        "en": {"title": "AWS Transform custom", "date": "Tue Feb 9, 2027"},
        "es": {"title": "AWS Transform personalizado", "date": "martes 9 de febrero de 2027"},
    },
    "cloud-del-norte-sa-pro-bedrock-capstone-2027-02-16": {
        "en": {"title": "Building with Amazon Bedrock featuring Claude Code, Kiro, AgentCore, and Strands Agents", "date": "Tue Feb 16, 2027"},
        "es": {"title": "Construcción con Amazon Bedrock con Claude Code, Kiro, AgentCore y Strands Agents", "date": "martes 16 de febrero de 2027"},
    },
}

STYLE = (
    "palette-locked navy #00002a, purple-deep #30006a, violet #9060f0, lavender #d7c7ee, "
    "cream #faf7f0, espresso #2c1206 for warmth. No AWS orange. Ben-Day dot field and matte "
    "newspaper grain, World's-Fair mid-century-futurist geometry, dark vignette at the edges, "
    "halftone fade. No logo, no text. Subject left of center, lower right corner empty dark "
    "navy. Background only. "
)

PROMPTS = {
    "cloud-del-norte-sa-pro-step-functions-2027-01-12": "Stepped terraces ascending from lower left, each step a flat glass panel with a thin violet glowing edge, one step offset and rerouted around a gap. Subject left of center, lower right corner empty dark navy. Lavender halftone fade at the horizon.",
    "cloud-del-norte-sa-pro-redshift-2027-01-19": "Tall vertical columns in a row on the left two-thirds, receding into depth, each column made of stacked translucent blocks lit lavender from inside, a thin horizontal band of cream light cutting across the middle. Right third and lower right corner empty dark navy.",
    "cloud-del-norte-sa-pro-amazon-connect-2027-01-26": "Concentric arcs radiating from a point left of center, each arc a different shade of violet and lavender, thin glowing lines crossing between arcs, a small bright core. Lower right corner empty dark navy, halftone fade to cream at the far right edge.",
    "cloud-del-norte-sa-pro-agentic-ai-workflows-2027-02-02": "Three smooth orbs along a single curved orbit line on the left, each orb a different size, passing a small glowing point from one to the next. Deep purple background, violet glow halos, Ben-Day dots, lower right corner empty dark navy, no faces, no figures.",
    "cloud-del-norte-sa-pro-aws-transform-2027-02-09": "Two structures on the left: a dark espresso block with rough matte texture, and a tall lavender glass panel with a warm amber edge, connected by a thin flat bridge. Cream-to-lavender gradient sky, right third empty, lower right corner empty dark navy.",
    "cloud-del-norte-sa-pro-bedrock-capstone-2027-02-16": "A layered mesa on the left two-thirds, flat horizontal strata in navy, purple-deep, violet, and lavender, top layer glowing cream at the edge, small Ben-Day dots as stars in the sky above. Low haze at the base, dark vignette, lower right corner empty dark navy.",
}


def model_api_key():
    """Return the model key from env, or fetch it from ssm via hs-secret at call time."""
    key = os.environ.get("MODEL_API_KEY")
    if key:
        return key
    res = subprocess.run(
        ["hs-secret", "get", HS_SECRET_NAME], check=True, capture_output=True, text=True
    )
    key = res.stdout.strip()
    if not key:
        sys.exit(f"hs-secret returned no value for {HS_SECRET_NAME}")
    return key


def to_webp(png_path, webp_path, session_id, locale):
    """Export png to webp at W x H with text overlay for the specified locale.

    Returns (quality, size_bytes). Files still over the cap at the floor quality are
    written anyway and reported by the caller.
    """
    img = Image.open(png_path).convert("RGB")
    if img.size != (W, H):
        img = img.resize((W, H), Image.LANCZOS)

    # Add text overlay
    draw = ImageDraw.Draw(img)

    # Try to load a font
    font_path = None
    for candidate in ["/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
                      "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                      "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
                      "/usr/share/fonts/TTF/DejaVuSans.ttf",
                      "/System/Library/Fonts/Helvetica.ttc"]:
        if os.path.exists(candidate):
            font_path = candidate
            break

    if font_path:
        title_font = ImageFont.truetype(font_path, 72)
        date_font = ImageFont.truetype(font_path, 48)
    else:
        title_font = ImageFont.load_default()
        date_font = ImageFont.load_default()

    # Get session titles
    session = SESSIONS.get(session_id, {}).get(locale, {})
    title = session.get("title", "Workshop")
    date_text = session.get("date", "Date")

    # Position text upper left inside center 80% safe area
    safe_margin_x = int(W * 0.1)
    safe_margin_y = int(H * 0.1)
    x = safe_margin_x
    y = safe_margin_y

    # Draw shadow for contrast
    shadow_offset = 3
    draw.text((x + shadow_offset, y + shadow_offset), title, fill="black", font=title_font)
    draw.text((x + shadow_offset, y + 80 + shadow_offset), date_text, fill="black", font=date_font)

    # Draw text in cream color on dark background
    draw.text((x, y), title, fill="#faf7f0", font=title_font)
    draw.text((x, y + 80), date_text, fill="#faf7f0", font=date_font)

    # For Connect image, apply stronger blur to reduce file size
    # This reduces noise and helps compression while maintaining visual quality
    is_connect = "connect" in session_id
    if is_connect:
        # Apply stronger Gaussian blur to smooth the image
        img = img.filter(ImageFilter.GaussianBlur(1.0))

    for q in WEBP_QUALITIES:
        buf = io.BytesIO()
        img.save(buf, format="WEBP", quality=q, method=6)
        if buf.tell() <= WEBP_MAX_BYTES:
            break
    webp_path.write_bytes(buf.getvalue())
    return q, buf.tell()


def generate(client, prompt):
    """One call, one bounded retry on failure."""
    last = None
    for attempt in (1, 2):
        try:
            r = client.images.generate(
                model="muse-image-1.0",
                prompt=STYLE + prompt,
                size="1792x1024",
                output_format="png",
                n=1,
            )
            return Image.open(io.BytesIO(base64.b64decode(r.data[0].b64_json))).convert("RGB")
        except Exception as e:  # noqa: BLE001
            last = e
            print(f"  attempt {attempt} failed: {type(e).__name__}", file=sys.stderr)
            if attempt == 1:
                time.sleep(5)
    raise RuntimeError(f"generation failed after retry: {type(last).__name__}") from last


def rasterize_logo(logo_path, width):
    """Return the logo as RGBA at the given width. Accepts svg or png, unmodified."""
    if logo_path.suffix.lower() == ".svg":
        if shutil.which("rsvg-convert"):
            png = subprocess.run(
                ["rsvg-convert", "-w", str(width), str(logo_path)], check=True, capture_output=True
            ).stdout
        else:
            import cairosvg

            png = cairosvg.svg2png(url=str(logo_path), output_width=width)
        return Image.open(io.BytesIO(png)).convert("RGBA")
    logo = Image.open(logo_path).convert("RGBA")
    return logo.resize((width, round(logo.height * width / logo.width)), Image.LANCZOS)


def composite_logo(bg, logo_path):
    """Glow then sharp mark, lower right, inside the center 80% safe area. Never warps the mark."""
    logo = rasterize_logo(logo_path, round(W * LOGO_FRAC))
    lw, lh = logo.size
    x = int(W * 0.9) - lw
    y = int(H * 0.9) - lh
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.paste(logo, (x, y))
    glow = layer.filter(ImageFilter.GaussianBlur(28))
    glow_rgb = Image.new("RGB", (W, H), (0, 0, 0))
    glow_rgb.paste(glow.convert("RGB"), mask=glow.split()[3])
    out = ImageChops.screen(bg, glow_rgb)
    out.paste(logo, (x, y), logo.split()[3])
    return out


def finalize(raw, logo_path):
    """Raw background to 2560x1440 final, with the logo only when a real logo path is given."""
    bg = raw.resize((W, H), Image.LANCZOS)
    if logo_path is None:
        return bg
    return composite_logo(bg, logo_path)


def export_webp(name, png_path, locale):
    """Export webp with locale-specific text overlay."""
    q, size = to_webp(png_path, OUT / f"{name}.{locale}.webp", name, locale)
    flag = "" if size <= WEBP_MAX_BYTES else "  OVER 300 KB at floor quality"
    print(f"  webp {name}.{locale}.webp q={q} {size / 1024:.0f} KB{flag}")


def save_final(name, raw, logo_path):
    final = finalize(raw, logo_path)
    final.save(ORIG / f"{name}.png", optimize=True)
    export_webp(name, ORIG / f"{name}.png", "en")
    export_webp(name, ORIG / f"{name}.png", "es")


def convert_only():
    OUT.mkdir(parents=True, exist_ok=True)
    for name in PROMPTS:
        png_path = ORIG / f"{name}.png"
        if not png_path.exists():
            print(f"missing original {png_path}", file=sys.stderr)
            continue
        export_webp(name, png_path, "en")
        export_webp(name, png_path, "es")


def from_raw(logo_path):
    OUT.mkdir(parents=True, exist_ok=True)
    ORIG.mkdir(parents=True, exist_ok=True)
    for name in PROMPTS:
        raw_path = RAW / f"{name}.png"
        if not raw_path.exists():
            print(f"missing raw {raw_path}", file=sys.stderr)
            continue
        print(f"finalizing {name}")
        save_final(name, Image.open(raw_path).convert("RGB"), logo_path)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--logo", type=Path, help="real logo file (svg or png). omit for no logo")
    parser.add_argument("--from-raw", action="store_true", help="finalize saved raw backgrounds, no API")
    parser.add_argument("--convert-only", action="store_true", help="export webp from saved originals")
    args = parser.parse_args()
    if args.logo is not None and not args.logo.exists():
        sys.exit(f"logo not found: {args.logo}")
    if args.logo is None:
        print("no --logo given: webp is background only", file=sys.stderr)

    if args.convert_only:
        return convert_only()
    if args.from_raw:
        return from_raw(args.logo)

    from openai import OpenAI  # imported here so the other modes run without the sdk

    client = OpenAI(base_url="https://api.meta.ai/v1", api_key=model_api_key())
    for d in (OUT, ORIG, RAW):
        d.mkdir(parents=True, exist_ok=True)
    failures = []
    for name, prompt in PROMPTS.items():
        print(f"generating {name}")
        try:
            raw = generate(client, prompt)
        except RuntimeError as e:
            failures.append((name, str(e)))
            continue
        raw.save(RAW / f"{name}.png")
        print(f"  saved raw {name}.png {raw.size}")
        save_final(name, raw, args.logo)
    if failures:
        for n, m in failures:
            print(f"FAILED {n}: {m}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
