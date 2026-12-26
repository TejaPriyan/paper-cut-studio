"""Generates seamless handmade paper texture PNG assets into public/ui/ for the Paper Website."""
import math
import os
import random
from PIL import Image, ImageDraw

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "ui")
os.makedirs(OUT_DIR, exist_ok=True)


def make_paper(filename: str, base_rgb: tuple[int, int, int], noise_amp: int, fleck_count: int, fiber_count: int, seed: int, extra=None) -> None:
    S = 512
    rng = random.Random(seed)
    img = Image.new("RGB", (S, S), base_rgb)
    px = img.load()
    br, bg, bb = base_rgb
    for y in range(S):
        # subtle organic horizontal tooth
        row_wave = math.sin(y * 2 * math.pi / S * 6) * 2.5
        for x in range(S):
            n = rng.randint(-noise_amp, noise_amp) + int(row_wave)
            r = max(0, min(255, br + n))
            g = max(0, min(255, bg + n - (1 if n < 0 else 0)))
            b = max(0, min(255, bb + n - (2 if n < 0 else 0)))
            px[x, y] = (r, g, b)

    draw = ImageDraw.Draw(img, "RGBA")
    # Toroidally wrapped fine paper fibers
    for i in range(fiber_count):
        x = rng.uniform(0, S)
        y = rng.uniform(0, S)
        ang = rng.uniform(0, math.tau)
        length = rng.uniform(7, 18)
        dx = math.cos(ang) * length
        dy = math.sin(ang) * length
        col = (255, 252, 244, 58) if i % 2 == 0 else (95, 78, 58, 28)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                sx, sy = x + ox, y + oy
                if -20 <= sx <= S + 20 and -20 <= sy <= S + 20:
                    draw.line((sx, sy, sx + dx, sy + dy), fill=col, width=1)

    # Organic recycled paper flecks
    for i in range(fleck_count):
        x = rng.randint(0, S - 1)
        y = rng.randint(0, S - 1)
        rr = rng.choice([1, 1, 2])
        col = (120, 92, 64, 42) if i % 3 else (255, 250, 238, 65)
        draw.ellipse((x - rr, y - rr, x + rr, y + rr), fill=col)

    if extra:
        extra(draw, S)

    img.save(os.path.join(OUT_DIR, filename), "PNG", optimize=True)


def add_corrugation(draw: ImageDraw.ImageDraw, S: int) -> None:
    for y in range(0, S, 16):
        draw.rectangle((0, y, S, y + 4), fill=(72, 46, 20, 34))
        draw.rectangle((0, y + 5, S, y + 8), fill=(255, 240, 215, 26))


def add_notebook(draw: ImageDraw.ImageDraw, S: int) -> None:
    for y in range(32, S, 32):
        draw.line((0, y, S, y), fill=(95, 155, 210, 72), width=2)


def add_cutting_mat(draw: ImageDraw.ImageDraw, S: int) -> None:
    for p in range(0, S, 32):
        w = 2 if p % 128 == 0 else 1
        a = 68 if p % 128 == 0 else 32
        draw.line((p, 0, p, S), fill=(235, 252, 242, a), width=w)
        draw.line((0, p, S, p), fill=(235, 252, 242, a), width=w)


def make_grain_tile() -> None:
    """Seamless 256x256 multiply-ready white paper grain + fibers (replaces 150KB base64 inline canvas)."""
    S = 256
    rng = random.Random(77)
    img = Image.new("RGB", (S, S), (255, 255, 255))
    px = img.load()
    for y in range(S):
        for x in range(S):
            v = 255 - rng.randint(0, 28)
            px[x, y] = (v, v, v)
    draw = ImageDraw.Draw(img, "RGBA")
    for i in range(280):
        x = rng.uniform(0, S)
        y = rng.uniform(0, S)
        ang = rng.uniform(0, math.tau)
        length = rng.uniform(6, 13)
        dx = math.cos(ang) * length
        dy = math.sin(ang) * length
        col = (255, 255, 255, 195) if i % 3 == 0 else (95, 82, 68, 46)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                sx, sy = x + ox, y + oy
                if -16 <= sx <= S + 16 and -16 <= sy <= S + 16:
                    draw.line((sx, sy, sx + dx, sy + dy), fill=col, width=1)
    img.save(os.path.join(OUT_DIR, "grain.png"), "PNG", optimize=True)


if __name__ == "__main__":
    make_grain_tile()
    make_paper("cream-paper.png", (248, 241, 226), noise_amp=8, fleck_count=420, fiber_count=520, seed=101)
    make_paper("kraft-paper.png", (214, 184, 146), noise_amp=11, fleck_count=580, fiber_count=620, seed=202)
    make_paper("cardboard.png", (196, 158, 114), noise_amp=10, fleck_count=450, fiber_count=420, seed=303, extra=add_corrugation)
    make_paper("notebook-paper.png", (252, 247, 234), noise_amp=6, fleck_count=260, fiber_count=320, seed=404, extra=add_notebook)
    make_paper("cutting-mat.png", (48, 108, 94), noise_amp=6, fleck_count=120, fiber_count=220, seed=505, extra=add_cutting_mat)
    print("Generated 6 seamless paper UI textures in", OUT_DIR)
