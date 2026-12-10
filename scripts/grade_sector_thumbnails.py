"""Prepare the two campaign cards that need the map's blue and amber palette."""
from pathlib import Path

import numpy as np
from PIL import Image

WORLDS = Path(__file__).resolve().parents[1] / "client/public/assets/images/worlds"


def grade(name, light_x, light_y, spread_x, spread_y, exposure):
    with Image.open(WORLDS / f"{name}.webp") as source:
        thumbnail = source.resize((640, 360), Image.Resampling.LANCZOS)
    rgb = np.asarray(thumbnail.convert("RGB"), dtype=np.float32) / 255
    luminance = rgb @ np.array([.2126, .7152, .0722])
    y, x = np.ogrid[0:1:360j, 0:1:640j]
    lamp = np.exp(-.5 * (((x - light_x) / spread_x) ** 2 + ((y - light_y) / spread_y) ** 2))

    # Color the blacks and middle tones without flattening the structure of the image.
    value = np.clip(luminance * exposure, 0, 1)
    warm = lamp * np.clip((value - .12) / .43, 0, 1)
    cool = np.stack([value * .73, value * .96, value * 1.24], axis=-1)
    amber = np.stack([value * 1.81, value * 1.21, value * .68], axis=-1)
    graded = cool * (1 - warm[..., None]) + amber * warm[..., None]
    graded += .21 * (rgb - luminance[..., None])
    pixels = np.uint8(np.rint(np.clip(graded, 0, 1) * 255))
    Image.fromarray(pixels).save(WORLDS / f"{name}_map.webp", quality=90, method=6)


if __name__ == "__main__":
    grade("list_nest", .72, .27, .31, .50, 1.78)
    grade("function_repo", .48, .33, .30, .45, 1.49)
