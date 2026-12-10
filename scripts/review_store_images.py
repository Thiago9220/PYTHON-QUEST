"""Validate the store images and rebuild dist/python-quest-loja.jpg from the upload kit."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "steam-store-kit"
SHOTS = ["01-campaign-map", "02-aurora-transmission", "03-python-terminal",
         "04-data-refinery", "05-git-branching", "06-mini-boss-arena"]
FILES = [
    "capsules/main_capsule_1232x706.png", "capsules/header_capsule_920x430.png",
    "capsules/small_capsule_462x174.png", "capsules/vertical_capsule_748x896.png",
    "library/library_capsule_600x900.png", "library/library_hero_3840x1240.png",
    "library/library_logo_1280x420.png",
]


def check_boss_frame(frame):
    # The original JPEG repeats at 3/4 of the viewport on both axes.
    # Also test exact quadrants, allowing for JPEG compression noise.
    pixels = np.asarray(frame.convert("L").resize((400, 224)), dtype=float)
    for fraction in (.5, .75):
        scores = []
        for axis in (0, 1):
            rows = np.swapaxes(pixels, 0, axis)
            step = round(len(rows) * fraction)
            a, b = rows[:-step].ravel(), rows[step:].ravel()
            scores.append(np.corrcoef(a, b)[0, 1])
        if min(scores) > .98:
            raise ValueError("Mini-boss arena repeats horizontally and vertically")


def main():
    shots = sorted((KIT / "screenshots").glob("*.jpg"))
    assert [f.stem for f in shots] == SHOTS, "Check screenshot count and order"
    for f in shots:
        with Image.open(f) as im:
            assert im.format == "JPEG" and im.size == (1920, 1080), f
            if f.stem == SHOTS[-1]:
                check_boss_frame(im)
    for name in FILES:
        with Image.open(KIT / name) as im:
            dimensions = Path(name).stem.split("_")[-1]
            assert im.format == "PNG" and dimensions == f"{im.width}x{im.height}", name
            if "library_logo" in name:
                assert im.getchannel("A").getextrema() == (0, 255), name

    sheet = Image.new("RGB", (1440, 1425), "#17283b")
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype("segoeui.ttf", 17)

    def tile(path, x, y, width, height, label):
        with Image.open(KIT / path) as im:
            thumb = ImageOps.contain(im.convert("RGBA"), (width, height), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y), thumb)
        draw.text((x, y + height + 3), label, fill="#eef6ff", font=font)

    tile(FILES[0], 16, 16, 558, 320, "Cápsula principal")
    tile(FILES[1], 592, 16, 410, 192, "Cabeçalho")
    tile(FILES[2], 592, 250, 285, 108, "Busca")
    tile(FILES[2], 888, 250, 120, 46, "Busca a 120 px")
    tile(FILES[3], 1028, 16, 209, 287, "Vertical")
    tile(FILES[4], 1251, 16, 170, 287, "Biblioteca")
    tile(FILES[5], 16, 406, 1052, 340, "Hero da biblioteca")
    tile(FILES[6], 1086, 506, 338, 110, "Logo transparente")
    for i, name in enumerate(SHOTS):
        tile(f"screenshots/{name}.jpg", 16 + (i % 3) * 474, 806 + (i // 3) * 307,
             460, 259, name)
    target = ROOT / "dist/python-quest-loja.jpg"
    target.parent.mkdir(exist_ok=True)
    sheet.save(target, quality=95)
    print(target)


if __name__ == "__main__":
    main()
