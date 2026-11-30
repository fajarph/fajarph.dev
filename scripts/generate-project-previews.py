"""
Generate the dark project preview placeholders in public/projects/.

These are intentionally minimal "title cards" so the gallery never renders a
broken image. Replace any of them with a real screenshot at the same path
(1200x750, 16:10) and the site picks it up with no code change.

    python scripts/generate-project-previews.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parent.parent / "public" / "projects"
OUT.mkdir(parents=True, exist_ok=True)

FONT_DIR = Path("C:/Windows/Fonts")
SANS_BOLD = FONT_DIR / "segoeuib.ttf"
SANS = FONT_DIR / "segoeui.ttf"
MONO = FONT_DIR / "consola.ttf"

W, H = 1200, 750

PROJECTS = [
    ("sirps", "SIRPS", "Web reporting & information system", "REACT · NODE.JS · POSTGRESQL", "01"),
    ("pijatin", "Pijatin", "Server-side service", "NODE.JS · EXPRESS · POSTGRESQL", "02"),
    ("rps", "Rock Paper Scissors", "Browser game", "JAVASCRIPT · HTML · CSS", "03"),
    ("campus-ai", "NetBot", "AI learning assistant", "REACT · EXPRESS · CLAUDE API", "04"),
    ("notehub", "NoteHub", "Notes with accounts & exports", "EXPRESS · EJS · TAILWIND", "05"),
    ("agent-finder", "Agent Finder", "ML over public GitHub data", "SCIKIT-LEARN · FASTAPI · REACT", "06"),
    ("search-pagination", "Search & Pagination", "Filtered listing API", "EXPRESS · REACT · POSTGRESQL", "07"),
]

BASE = (7, 9, 14)
TOP = (10, 15, 26)


def lerp(a, b, t):
    return int(round(a + (b - a) * t))


def load(path, size):
    try:
        return ImageFont.truetype(str(path), size)
    except OSError:
        return ImageFont.load_default()


def build_background():
    img = Image.new("RGB", (W, H), BASE)
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        row = (lerp(TOP[0], BASE[0], t), lerp(TOP[1], BASE[1], t), lerp(TOP[2], BASE[2], t))
        for x in range(W):
            px[x, y] = row

    # Cobalt glow rising from the bottom.
    glow = Image.new("L", (W, H), 0)
    g = ImageDraw.Draw(glow)
    cx, cy, r = W / 2, H + 120, 760
    g.ellipse((cx - r, cy - r, cx + r, cy + r), fill=120)
    glow = glow.filter(ImageFilter.GaussianBlur(180))
    blue = Image.new("RGB", (W, H), (30, 64, 175))
    img = Image.composite(blue, img, glow.point(lambda v: int(v * 0.85)))

    # Faint dotted field, denser toward the middle.
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(dots)
    step = 16
    for gy in range(0, H, step):
        for gx in range(0, W, step):
            dist = (((gx - W / 2) / (W / 2)) ** 2 + ((gy - H * 0.62) / (H / 2)) ** 2) ** 0.5
            if dist > 1.0:
                continue
            alpha = int(46 * (1 - dist) ** 1.6)
            if alpha <= 3:
                continue
            d.ellipse((gx, gy, gx + 1, gy + 1), fill=(96, 165, 250, alpha))
    img = Image.alpha_composite(img.convert("RGBA"), dots).convert("RGB")
    return img


def build_card(slug, title, subtitle, stack, index):
    img = build_background()
    draw = ImageDraw.Draw(img, "RGBA")

    # Frame.
    draw.rounded_rectangle((22, 22, W - 22, H - 22), radius=18, outline=(148, 163, 184, 40), width=2)

    mono = load(MONO, 15)
    mono_sm = load(MONO, 13)
    sub_font = load(SANS, 27)
    stack_font = load(MONO, 14)

    draw.text((52, 50), "FAJARPH  /  PROJECT PREVIEW", font=mono, fill=(148, 163, 184, 190))
    label = f"{index} / 07"
    draw.text((W - 52, 50), label, font=mono, fill=(96, 165, 250, 220), anchor="ra")

    # Title, shrinking until it fits.
    size = 92
    while size > 42:
        title_font = load(SANS_BOLD, size)
        if draw.textlength(title, font=title_font) <= W - 104:
            break
        size -= 4

    draw.rectangle((52, 300, 58, 300 + 108), fill=(96, 165, 250, 255))
    draw.text((84, 296), title, font=title_font, fill=(241, 245, 249, 255))
    draw.text((86, 296 + size + 18), subtitle, font=sub_font, fill=(148, 163, 184, 235))
    draw.text((86, 296 + size + 68), stack, font=stack_font, fill=(96, 165, 250, 220))

    draw.line((52, H - 92, W - 52, H - 92), fill=(148, 163, 184, 40), width=1)
    draw.text(
        (52, H - 72),
        "SELECTED WORK  ·  BUILD PREVIEW",
        font=mono_sm,
        fill=(148, 163, 184, 150),
    )
    draw.text((W - 52, H - 72), "FAJARPH.DEV", font=mono_sm, fill=(148, 163, 184, 150), anchor="ra")

    out = OUT / f"{slug}.jpg"
    img.save(out, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"wrote {out.relative_to(OUT.parent.parent)}")


for slug, title, subtitle, stack, index in PROJECTS:
    build_card(slug, title, subtitle, stack, index)
