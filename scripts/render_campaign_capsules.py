"""Compose Steam artwork from the same Terminal Alpha and AURORA paintings used in-game."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "steam-store-kit"
PUBLIC = ROOT / "client/public"
LANCZOS = Image.Resampling.LANCZOS


def ramp(values, start, end):
    t = np.clip((values - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def campaign_art(width, height, *, with_title=True):
    portrait = height > width
    with Image.open(PUBLIC / "assets/images/worlds/terminal_alpha.webp") as terminal:
        # Place the illuminated console on the left, opposite AURORA.
        scene = ImageOps.fit(ImageOps.mirror(terminal.convert("RGB")), (width, height),
                             method=LANCZOS, centering=(.30, .60))
    scene = ImageEnhance.Brightness(scene).enhance(1.22)
    with Image.open(PUBLIC / "avatars/aurora.webp") as source:
        side = round(width * 1.10 if portrait else height * 1.12)
        face = source.convert("RGB").resize((side, side), LANCZOS)
    left = (width - side) // 2 if portrait else width - side
    top = round(side * (-.025 if portrait else -.045))
    y, x = np.ogrid[:side, :side]
    mask = (1 - ramp(y / side, .75, .99)) if portrait else ramp(x / side, .015, .30)
    mask = np.broadcast_to(mask, (side, side))
    scene.paste(face, (left, top), Image.fromarray(np.uint8(mask * 255)))

    if with_title:
        # A soft ink gradient holds the original wordmark over luminous panels.
        small = width / height > 2.5
        start, end = (.43, .85) if small else (.58, .98)
        shade = ramp(np.arange(height) / height, start, end) * .88
        gradient = Image.fromarray(np.uint8(shade[:, None] * 255)).resize(scene.size)
        scene.paste((7, 14, 31), (0, 0, width, height), gradient)
        with Image.open(KIT / "library/library_logo_1280x420.png") as logo:
            mark = logo.crop(logo.getbbox())
        mark_width = round(width * (.91 if portrait or small else .79))
        mark = mark.resize((mark_width, round(mark.height * mark_width / mark.width)), LANCZOS)
        pad = round(width * .045)
        scene.paste(mark, (pad, height - mark.height - round(height * .06)), mark)
    return scene


def render():
    for label, width, height in [
        ("capsules/main_capsule", 1232, 706),
        ("capsules/header_capsule", 920, 430),
        ("capsules/small_capsule", 462, 174),
        ("capsules/vertical_capsule", 748, 896),
        ("library/library_capsule", 600, 900),
        ("library/library_hero", 3840, 1240),
    ]:
        scene = campaign_art(width, height, with_title=label != "library/library_hero")
        scene.save(KIT / f"{label}_{width}x{height}.png", optimize=True)


if __name__ == "__main__":
    render()
