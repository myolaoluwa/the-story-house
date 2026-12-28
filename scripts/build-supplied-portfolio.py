"""Build public cover thumbnails and ten-page excerpts from approved source files."""
import json
import pathlib
import re
import sys
import pymupdf
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = pathlib.Path(__file__).resolve().parents[1]
manifest = json.loads((root / "data/book-matches.json").read_text(encoding="utf-8"))
inventory = {f["id"]: f for f in json.loads((root / "data/source-inventory.json").read_text(encoding="utf-8"))["files"]}
source = root / "data/source-files"
studio = root / "public/studio"
reading = root / "public/reading"
reading.mkdir(exist_ok=True)
font_regular = "C:/Windows/Fonts/georgia.ttf"
font_bold = "C:/Windows/Fonts/georgiab.ttf"
starts = {
    "the-man-i-was-never-supposed-to-love": 5,
    "mis-organos-guardan-memorias": 23,
    "a-stroke-of-faith-virginia-216": 7,
    "raices-de-esperanza": 11,
    "three-chicago-love-stories": 7,
    "becoming-strong": 11,
    "computers-scientific-weapon-of-control": 13,
    "grown-woman-feng-shui": 11,
    "la-mujer-de-los-22-mundiales": 12,
    "master-the-martini": 7,
    "olivia": 11,
    "overcoming-procrastination": 3,
    "rompi-mis-cadenas": 8,
    "unbroken": 6,
}
colors = [
    ("#163D3B", "#E5C996"), ("#2E3F5C", "#E6DFCF"), ("#773B32", "#F3DAC1"),
    ("#483C54", "#E8D8C1"), ("#1C4D64", "#E4D3B6"), ("#6F5432", "#F0E5CC"),
    ("#343E36", "#E9D5A9"), ("#442A37", "#F0DAC9"), ("#394C67", "#F5E7C9"),
    ("#493F33", "#EBDCC4"),
]

def slug(title):
    table = str.maketrans("áéíóúñÁÉÍÓÚ", "aeiounAEIOU")
    return re.sub(r"[^a-z0-9]+", "-", title.translate(table).lower()).strip("-").replace(":", "")

def source_path(file_id):
    suffix = pathlib.Path(inventory[file_id]["name"]).suffix.lower()
    if suffix == ".jfif":
        suffix = ".jpg"
    return source / (file_id + suffix)

def make_typographic_cover(title, index):
    bg, fg = colors[index % len(colors)]
    canvas = Image.new("RGB", (800, 1200), bg)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((48, 48, 752, 1152), outline=fg, width=2)
    if "Raíces" in title:
        for branch in range(7):
            draw.line((400, 280, 150 + branch * 85, 530 + branch % 2 * 70), fill=fg, width=3)
        draw.line((400, 200, 400, 535), fill=fg, width=8)
    elif "Becoming" in title:
        for size in range(5):
            draw.arc((170 + size * 38, 225 + size * 24, 630 - size * 38, 670), 180, 360, fill=fg, width=5)
    elif "Computers" in title:
        for x in range(180, 650, 64):
            for y in range(275, 600, 64):
                if (x + y) % 3:
                    draw.rectangle((x, y, x + 22, y + 22), fill=fg)
    elif "Feng Shui" in title:
        for x, y, size in [(250, 330, 230), (390, 390, 230), (330, 250, 230)]:
            draw.ellipse((x, y, x + size, y + size), outline=fg, width=4)
    elif "mundiales" in title:
        draw.ellipse((230, 250, 570, 590), outline=fg, width=5)
        draw.line((400, 250, 400, 590), fill=fg, width=5)
        draw.arc((320, 355, 480, 485), 0, 360, fill=fg, width=4)
    elif "Martini" in title:
        draw.line((180, 270, 620, 270, 400, 525, 180, 270), fill=fg, width=5)
        draw.line((400, 525, 400, 620), fill=fg, width=5)
        draw.line((285, 620, 515, 620), fill=fg, width=5)
        draw.ellipse((465, 270, 505, 310), fill=fg)
    elif title == "Olivia":
        draw.arc((200, 245, 400, 540), 270, 90, fill=fg, width=6)
        draw.arc((400, 245, 600, 540), 90, 270, fill=fg, width=6)
        draw.line((400, 270, 400, 580), fill=fg, width=3)
    elif "Procrastination" in title:
        for step in range(6):
            draw.rectangle((155 + step * 83, 555 - step * 52, 220 + step * 83, 615), outline=fg, width=5)
    elif "cadenas" in title:
        draw.arc((205, 300, 420, 490), 70, 300, fill=fg, width=12)
        draw.arc((390, 370, 610, 570), 210, 80, fill=fg, width=12)
    else:
        draw.line((220, 250, 350, 490, 400, 420, 470, 570, 590, 300), fill=fg, width=6)
    words = title.split()
    lines = []
    line = ""
    font = ImageFont.truetype(font_bold, 65)
    for word in words:
        candidate = (line + " " + word).strip()
        if draw.textbbox((0, 0), candidate, font=font)[2] > 620 and line:
            lines.append(line)
            line = word
        else:
            line = candidate
    lines.append(line)
    y = 710 - 15 * (len(lines) - 2)
    for line in lines:
        draw.text((400, y), line, font=font, fill=fg, anchor="mt", align="center")
        y += 86
    small = ImageFont.truetype(font_regular, 28)
    draw.text((400, 1050), "THE STORY HOUSE  /  COVER STUDY", font=small, fill=fg, anchor="mm")
    return canvas

output = []
for index, item in enumerate(manifest["items"]):
    title = item["title"]
    key = slug(title)
    cover_ids = item.get("coverIds", [])
    if cover_ids:
        preferred = cover_ids[-1]
        cover = Image.open(source_path(preferred)).convert("RGB")
        if title == "Three Chicago Love Stories":
            cover = cover.crop((int(cover.width * .52), 0, cover.width, cover.height))
        if title == "The Man I Was Never Supposed to Love" and cover.width > cover.height:
            cover = cover.crop((int(cover.width * .38), 0, int(cover.width * .70), int(cover.height * .85)))
        if title == "The Journey Within":
            cover = cover.crop((cover.width // 2, 0, cover.width, cover.height))
        cover = ImageOps.fit(cover, (800, 1200), method=Image.Resampling.LANCZOS)
    else:
        cover = make_typographic_cover(title, index)
    cover.save(studio / (key + ".webp"), "WEBP", quality=85)
    page_paths = []
    if "manuscriptId" in item and "--covers-only" not in sys.argv:
        doc = pymupdf.open(source_path(item["manuscriptId"]))
        first = starts[key] - 1
        if first + 10 > len(doc):
            raise ValueError(f"Insufficient PDF pages: {title}")
        for offset in range(10):
            page = doc[first + offset]
            scale = min(1.5, 960 / page.rect.width)
            pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
            image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            path = reading / f"{key}-{offset + 1:02}.webp"
            image.save(path, "WEBP", quality=80, method=5)
            page_paths.append("/reading/" + path.name)
    output.append({"id": key, "title": title, "cover": "/studio/" + key + ".webp", "pageImages": page_paths, "status": item["status"]})
if "--covers-only" not in sys.argv:
    (root / "data/generated-source-index.json").write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Built {len(output)} covers and {sum(len(x['pageImages']) for x in output)} PDF pages")
