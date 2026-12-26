"""AI background removal + smart auto-crop + dominant arm-color detection for Paper Cut web app.

Usage:
    python server/cutout.py <input_path> <output_png_path> [--keep-bg]
Outputs JSON to stdout:
    {"ok": true, "bgRemoved": true, "armColor": "#...", "handColor": "#..."}
"""
import argparse
import json
import sys
from PIL import Image, ImageOps


def has_existing_transparency(img: Image.Image) -> bool:
    if img.mode != "RGBA":
        return False
    alpha = img.getchannel("A")
    # Downsample for fast inspection
    small = alpha.resize((120, 120))
    data = list(small.get_flattened_data() if hasattr(small, "get_flattened_data") else small.getdata())
    transparent_ratio = sum(1 for a in data if a < 210) / max(1, len(data))
    opaque_ratio = sum(1 for a in data if a > 235) / max(1, len(data))
    return transparent_ratio > 0.04 and opaque_ratio > 0.04


def clean_alpha_edges(img: Image.Image) -> Image.Image:
    """Removes faint halo noise so the white scissor cutout border looks razor-clean."""
    r, g, b, a = img.split()
    a = a.point(lambda v: 0 if v < 28 else (255 if v > 230 else v))
    return Image.merge("RGBA", (r, g, b, a))


def smart_crop_and_frame(img: Image.Image, canvas_size: int = 900, margin: int = 44) -> Image.Image:
    """Tightly trims transparent margins and centers the subject nicely inside a square transparent canvas."""
    alpha = img.getchannel("A")
    mask = alpha.point(lambda v: 255 if v >= 32 else 0)
    bbox = mask.getbbox()
    if bbox:
        cropped = img.crop(bbox)
    else:
        cropped = img

    max_side = canvas_size - margin * 2
    cw, ch = cropped.size
    if cw <= 0 or ch <= 0:
        return Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

    scale = min(max_side / cw, max_side / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    ox = (canvas_size - nw) // 2
    # Slightly favor lower-center framing so portraits/pets sit nicely in pockets & portholes
    oy = (canvas_size - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def square_photo_frame(img: Image.Image, canvas_size: int = 900, margin: int = 44) -> Image.Image:
    """For Keep-Original mode: neat centered square photo print with clean margin for paper rim."""
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = max(0, (h - side) // 3)  # Favor upper-third for portraits/faces
    cropped = img.crop((left, top, left + side, top + side))
    inner = canvas_size - margin * 2
    resized = cropped.resize((inner, inner), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    canvas.paste(resized, (margin, margin), resized)
    return canvas


def detect_arm_colors(img: Image.Image) -> tuple[str, str]:
    """Samples lower-middle opaque pixels to pick a harmonious paper sleeve/arm color."""
    small = img.resize((80, 80), Image.Resampling.BILINEAR)
    px = small.load()
    rs, gs, bs = [], [], []
    for y in range(44, 74):
        for x in range(18, 62):
            r, g, b, a = px[x, y]
            if a > 200:
                rs.append(r)
                gs.append(g)
                bs.append(b)
    if not rs:
        return ("#e9ae72", "#f9ecd9")
    ar = int(sum(rs) / len(rs))
    ag = int(sum(gs) / len(gs))
    ab = int(sum(bs) / len(bs))
    # Gently brighten very dark sleeves so cut-paper arms remain legible
    lum = 0.299 * ar + 0.587 * ag + 0.114 * ab
    if lum < 75:
        ar = min(255, ar + 55)
        ag = min(255, ag + 55)
        ab = min(255, ab + 55)
    # Soft warm lighter tint for hands/paws
    hr = min(255, int(ar * 0.45 + 250 * 0.55))
    hg = min(255, int(ag * 0.45 + 238 * 0.55))
    hb = min(255, int(ab * 0.45 + 220 * 0.55))
    return (f"#{ar:02x}{ag:02x}{ab:02x}", f"#{hr:02x}{hg:02x}{hb:02x}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("input")
    parser.add_argument("output")
    parser.add_argument("--keep-bg", action="store_true")
    args = parser.parse_args()

    img = Image.open(args.input)
    img = ImageOps.exif_transpose(img).convert("RGBA")

    # Limit huge camera photos before AI segmentation for fast ~2s turnaround
    max_input = 1400
    if max(img.size) > max_input:
        img.thumbnail((max_input, max_input), Image.Resampling.LANCZOS)

    bg_removed = False
    if args.keep_bg:
        framed = square_photo_frame(img)
    else:
        if has_existing_transparency(img):
            cleaned = clean_alpha_edges(img)
            bg_removed = True
        else:
            from rembg import new_session, remove  # Lazy import so --keep-bg stays instant

            # Use 'silueta' (43MB, crisp & fast ~0.5s on CPU) instead of 1GB default model
            session = new_session("silueta")
            cut = remove(img, session=session)
            if not isinstance(cut, Image.Image):
                from io import BytesIO

                cut = Image.open(BytesIO(cut))
            cleaned = clean_alpha_edges(cut.convert("RGBA"))
            bg_removed = True
        framed = smart_crop_and_frame(cleaned)

    arm_color, hand_color = detect_arm_colors(framed)
    framed.save(args.output, "PNG", optimize=True)
    print(json.dumps({"ok": True, "bgRemoved": bg_removed, "armColor": arm_color, "handColor": hand_color}))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}), file=sys.stderr)
        sys.exit(1)
