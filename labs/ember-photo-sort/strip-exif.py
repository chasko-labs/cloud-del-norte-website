#!/usr/bin/env python3
"""exif-strip a lab shard in place. reports per file, exits nonzero on failure."""
import sys
from pathlib import Path

from PIL import Image


def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("images")
    files = sorted(p for p in root.iterdir()
                   if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"))
    if not files:
        raise SystemExit(f"no images in {root}")
    for p in files:
        im = Image.open(p).convert("RGB")
        im.save(p, exif=b"") if p.suffix.lower() in (".jpg", ".jpeg") else im.save(p)
        print(f"stripped {p.name} {im.size}")
    print(f"{len(files)} files exif-clean")


if __name__ == "__main__":
    main()
