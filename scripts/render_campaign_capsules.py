"""Draw the Steam artwork at delivery resolution using geometric shapes and the game logo."""
from math import cos, radians, sin
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "steam-store-kit"
RESAMPLE = Image.Resampling.LANCZOS
INK = "#101d36"
NAVY = "#16294a"
BLUE = "#244864"
TEAL = "#35778a"
CYAN = "#64e2dc"
CREAM = "#ffdfac"
ORANGE = "#ff9366"


class Drawing:
    """Draw in local design coordinates directly onto an oversampled final canvas."""

    def __init__(self, image, origin=(0, 0), scale=1):
        self.image = image
        self.pen = ImageDraw.Draw(image)
        self.origin = origin
        self.scale = scale

    def point(self, x, y):
        return (round(self.origin[0] + x * self.scale),
                round(self.origin[1] + y * self.scale))

    def polygon(self, fill, *points):
        self.pen.polygon([self.point(*point) for point in points], fill=fill)

    def shaded(self, light, shadow, *points):
        pixels = [self.point(*point) for point in points]
        left = min(x for x, _ in pixels)
        top = min(y for _, y in pixels)
        width = max(x for x, _ in pixels) - left + 1
        height = max(y for _, y in pixels) - top + 1
        mask = Image.new("L", (width, height))
        ImageDraw.Draw(mask).polygon([(x - left, y - top) for x, y in pixels], fill=255)
        x = np.linspace(0, .29, width, dtype=np.float32)[None, :]
        y = np.linspace(0, .71, height, dtype=np.float32)[:, None]
        blend = (x + y)[..., None]
        start = np.array(ImageColor.getrgb(light), dtype=np.float32)
        end = np.array(ImageColor.getrgb(shadow), dtype=np.float32)
        paint = Image.fromarray(np.uint8(start + (end - start) * blend))
        self.image.paste(paint, (left, top), mask)

    def line(self, fill, width, *points):
        self.pen.line([self.point(*point) for point in points], fill=fill,
                      width=max(1, round(width * self.scale)), joint="curve")

    def circle(self, fill, x, y, radius):
        self.pen.ellipse((*self.point(x - radius, y - radius),
                          *self.point(x + radius, y + radius)), fill=fill)

    def arc(self, fill, width, x, y, radius, start, end):
        self.pen.arc((*self.point(x - radius, y - radius), *self.point(x + radius, y + radius)),
                     start=start, end=end, fill=fill, width=max(1, round(width * self.scale)))


def draw_aurora(d):
    # Contacts tie each arc to a pair of lugs on the halo's backplate.
    cx, cy = 258, 240
    for radius, width, color in [(199, 31, "#301f37"), (198, 17, "#4f273b"),
                                 (196, 5, "#bc514d"), (172, 2, "#704052")]:
        d.arc(color, width, cx, cy, radius, 0, 360)
    for start, end in [(194, 240), (248, 281), (290, 339), (348, 402), (139, 185)]:
        d.arc("#ff8a6d", 4, cx, cy, 196, start, end)
        for degrees in (start, end):
            angle = radians(degrees)
            inner = (cx + 172 * cos(angle), cy + 172 * sin(angle))
            outer = (cx + 196 * cos(angle), cy + 196 * sin(angle))
            d.line("#ba5956", 2, inner, outer)
            d.circle("#e4816b", *outer, 5)
            d.circle("#3b2537", *outer, 2)
    d.shaded("#a06772", "#3c273d", (242, 66), (246, 29), (268, 29), (271, 67))
    d.line("#f79b77", 2, (251, 32), (250, 60))

    # The bust is an opaque silhouette. Panel edges and sockets carry the reflected light.
    d.polygon("#151b2a", (23, 560), (72, 517), (165, 483), (208, 450), (212, 371),
              (320, 373), (327, 447), (359, 479), (446, 509), (496, 560))
    d.shaded("#5f9da3", "#213547", (24, 560), (77, 518), (167, 484), (214, 462),
             (214, 494), (169, 534), (146, 560))
    d.shaded("#d4b4a5", "#324b60", (349, 483), (441, 512), (484, 559), (398, 560),
             (351, 529), (321, 504))
    d.shaded("#b5bbb4", "#414751", (218, 379), (258, 402), (264, 459), (238, 501),
             (215, 469))
    d.shaded("#958382", "#332e40", (271, 402), (313, 383), (319, 459), (296, 509),
             (259, 529), (266, 467))
    for points in [
        ((201, 383), (201, 445), (226, 468), (226, 498)),
        ((332, 381), (333, 439), (309, 468), (305, 494)),
    ]:
        d.line("#5f3746", 7, *points)
        d.line("#e5a073", 3, *points)
        for point in (points[0], points[-1]):
            d.circle("#343442", *point, 8)
            d.circle("#f3be8b", *point, 3)

    # A slight turn shifts the nose and chin off center. Values turn the ceramic planes.
    d.shaded("#64959d", "#483045", (114, 227), (135, 152), (178, 101), (241, 73),
             (299, 72), (353, 89), (391, 127), (418, 200), (408, 269), (378, 333),
             (337, 393), (300, 421), (246, 416), (199, 386), (157, 331), (126, 270))
    d.shaded("#e1e1c9", "#6d868f", (117, 229), (144, 154), (183, 107), (230, 84),
             (207, 135), (191, 180), (155, 215), (140, 241))
    d.shaded("#f5e7c7", "#c6ac9d", (187, 189), (210, 135), (241, 82), (296, 76),
             (311, 118), (290, 151), (303, 190), (245, 203), (216, 199))
    d.shaded("#cfaca9", "#987b83", (297, 77), (349, 94), (379, 128), (400, 180),
             (372, 193), (334, 191), (303, 190), (290, 151), (311, 118))
    d.shaded("#a5b7ac", "#637d87", (127, 248), (154, 222), (186, 197), (205, 217),
             (195, 258), (167, 301), (145, 289))
    d.shaded("#b5b7ac", "#63858e", (157, 297), (190, 262), (234, 264), (245, 291),
             (218, 318), (224, 349), (205, 380), (176, 340))
    d.shaded("#e1c7ab", "#ad8a86", (229, 269), (253, 232), (293, 220), (313, 250),
             (303, 287), (284, 316), (256, 322), (224, 348), (214, 315))
    d.shaded("#e5c2ad", "#795d6d", (318, 213), (364, 196), (399, 192), (405, 237),
             (380, 284), (376, 323), (347, 357), (324, 320), (331, 293), (314, 267))
    d.shaded("#e9cbb4", "#a98c87", (260, 312), (284, 298), (325, 309), (346, 352),
             (335, 379), (299, 418), (247, 411), (208, 382), (232, 344))
    d.shaded("#ddc7b2", "#887885", (247, 374), (276, 376), (306, 370), (329, 365),
             (312, 393), (293, 409), (258, 403), (238, 389))

    # Slim brows and two separate amber optics leave the nose bridge uninterrupted.
    d.shaded("#5e5362", "#3d3e50", (188, 221), (204, 206), (232, 205), (258, 216),
             (262, 223), (232, 218), (209, 218))
    d.shaded("#76606a", "#4c4151", (311, 211), (331, 199), (358, 198), (380, 209),
             (361, 209), (339, 211), (315, 219))
    d.shaded("#374255", "#222534", (185, 238), (204, 226), (234, 224), (264, 239),
             (250, 249), (222, 254), (199, 247))
    d.shaded("#463743", "#232334", (312, 233), (333, 219), (356, 218), (379, 228),
             (365, 239), (338, 246), (320, 243))
    d.shaded("#ffe59d", "#ce733d", (197, 238), (215, 232), (237, 232), (255, 240),
             (236, 247), (215, 247))
    d.shaded("#ffe59d", "#c57545", (320, 232), (338, 225), (354, 225), (368, 230),
             (353, 238), (335, 239))
    for x, y in [(229, 239), (350, 232)]:
        d.circle("#58363a", x, y, 6)
        d.circle("#271f2b", x, y, 3)
        d.circle("#fff2c3", x - 2, y - 2, 2)

    d.shaded("#f6ddbd", "#b19287", (274, 216), (295, 204), (307, 233), (306, 263),
             (322, 293), (308, 307), (276, 300), (267, 283), (280, 254))
    d.shaded("#f0d6b4", "#c3a18c", (285, 231), (295, 224), (299, 268), (311, 286),
             (290, 285), (277, 280))
    d.polygon("#7e616a", (273, 290), (290, 297), (308, 297), (322, 290),
              (311, 305), (294, 308), (278, 302))
    d.shaded("#8a4f53", "#583640", (253, 345), (274, 333), (285, 326), (296, 329),
             (306, 325), (329, 341), (310, 352), (278, 354))
    d.shaded("#aa6662", "#8c5658", (263, 346), (284, 346), (297, 349), (317, 345),
             (308, 359), (282, 361))
    d.line("#503540", 3, (254, 345), (278, 343), (297, 346), (313, 341), (329, 341))

    # Narrow bevels and a few mechanical joints keep the face recognizably ceramic.
    d.line("#c9decf", 3, (135, 196), (155, 148), (183, 112), (222, 93))
    d.line("#c2c3b2", 2, (210, 136), (226, 153), (250, 155), (267, 179))
    d.line("#a08384", 2, (311, 118), (338, 126), (361, 153), (386, 162))
    d.line("#c9d3bc", 2, (168, 296), (197, 314), (218, 317))
    d.line("#97797d", 2, (377, 282), (349, 287), (330, 313), (346, 352), (328, 375))
    d.line("#edc6a7", 3, (399, 179), (413, 203), (405, 252))
    d.shaded("#6d909a", "#273a50", (121, 248), (144, 241), (160, 255), (161, 292),
             (149, 307), (127, 289))
    d.line("#6cbaba", 3, (132, 261), (145, 256), (150, 266), (151, 281))
    for x, y in [(182, 116), (227, 154), (363, 154), (348, 286), (197, 314)]:
        d.circle("#646571", x, y, 3)
        d.circle("#ddba9b", x - 1, y - 1, 1)


def draw_terminal(d):
    # Chassis and platform share the same receding edges as the work surface.
    d.polygon(INK, (9, 386), (74, 344), (467, 351), (525, 396), (446, 425), (58, 418))
    d.shaded("#375b64", "#152535", (25, 374), (80, 337), (463, 342), (502, 376), (441, 397), (68, 397))
    d.shaded("#425461", "#141f31", (58, 326), (67, 383), (441, 386), (464, 353), (464, 308))
    d.polygon(INK, (66, 339), (355, 341), (355, 382), (66, 380))
    for x in range(84, 273, 23):
        d.line(BLUE, 4, (x, 350), (x, 370))
    d.polygon("#607d8b", (361, 345), (432, 342), (432, 376), (361, 379))
    for x in (372, 385, 398):
        d.circle(ORANGE, x, 358, 3)
    d.shaded("#d08a62", "#6f4344", (49, 306), (444, 303), (479, 324), (438, 348), (65, 346))
    d.shaded("#7ea3a1", "#bb916e", (53, 301), (116, 260), (431, 263), (473, 316), (432, 336), (60, 333))
    d.shaded("#859394", "#705f5e", (81, 314), (129, 280), (422, 283), (449, 313), (423, 326), (87, 325))
    d.line("#e8b183", 2, (61, 332), (433, 335), (472, 316))
    d.polygon(NAVY, (118, 311), (150, 288), (327, 290), (335, 315), (134, 321))
    for row in range(3):
        for column in range(11):
            x, y = 149 + column * 15 - row * 4, 293 + row * 7
            d.line("#b9c9b7", 2, (x, y), (x + 9, y))
    d.polygon(TEAL, (368, 291), (402, 291), (412, 307), (376, 306))
    d.line(NAVY, 3, (381, 299), (399, 299))

    # Stands lead into the deck. The service display shares the main screen bezel.
    d.polygon(INK, (220, 235), (268, 235), (274, 279), (216, 278))
    d.polygon(TEAL, (231, 238), (253, 238), (256, 269), (226, 269))
    d.polygon(INK, (336, 239), (430, 232), (430, 146), (344, 151))
    d.polygon(TEAL, (353, 225), (419, 218), (419, 157), (353, 161))
    d.line("#244864", 3, (385, 168), (385, 209))
    for y, color in [(173, CYAN), (189, CYAN), (205, ORANGE)]:
        d.line(NAVY, 2, (385, y), (405, y - 2))
        d.circle(color, 405, y - 2, 4)
    d.shaded("#7c9e9d", "#354754", (102, 100), (120, 80), (342, 85), (364, 105),
              (355, 247), (117, 243), (100, 224))
    d.polygon(NAVY, (116, 102), (130, 89), (339, 94), (352, 108),
              (343, 235), (124, 231), (111, 219))
    d.shaded("#163d4d", "#0a1827", (129, 114), (337, 118), (330, 214), (124, 211))
    d.line(CYAN, 3, (145, 137), (153, 143), (145, 149))
    d.line(CYAN, 3, (158, 137), (166, 143), (158, 149))
    d.line(CREAM, 2, (185, 135), (180, 135), (180, 151), (185, 151))
    d.line(CREAM, 2, (204, 135), (209, 135), (209, 151), (204, 151))
    for x in (188, 195, 202):
        d.circle(CREAM, x, 143, 1.5)
    # A schematic shows a signal branching through two connected routes.
    d.line(CYAN, 3, (150, 181), (186, 181), (201, 167), (246, 167), (268, 144), (309, 145))
    d.line(TEAL, 3, (201, 167), (222, 189), (270, 189), (285, 179), (308, 179))
    for x, y, color in [(150, 181, CYAN), (201, 167, CYAN), (246, 167, CYAN),
                         (309, 145, ORANGE), (270, 189, TEAL), (308, 179, CYAN)]:
        d.circle(INK, x, y, 6)
        d.circle(color, x, y, 3)
    d.line("#536c79", 2, (126, 223), (303, 226))
    d.circle(CYAN, 326, 225, 3)


def draw_chamber(art, face_center):
    # Low-frequency underpainting tints the wall behind the console and AURORA.
    y, x = np.ogrid[0:1:64j, 0:1:144j]
    console_pool = np.exp(-((x - .26) / .28) ** 2 - ((y - .49) / .56) ** 2)[..., None]
    halo_pool = np.exp(-((x - face_center) / .27) ** 2 - ((y - .33) / .49) ** 2)[..., None]
    color = np.array([10, 17, 31]) + console_pool * [12, 44, 60] + halo_pool * [39, 15, 23]
    art.paste(Image.fromarray(np.uint8(color)).resize(art.size, Image.Resampling.BICUBIC))
    vault = Drawing(art, scale=art.height / 1000)
    width = art.width / vault.scale
    for bay in range(7):
        left = width * (-.07 + bay * .155)
        right = left + width * .13
        roof = 57 + bay * 17
        sill = 786 - bay * 22
        vault.shaded("#203044", "#141b2c", (left, roof + 50), (right, roof),
                     (right, sill - 20), (left, sill))
        vault.line("#3a4c5c", 3, (left, roof + 50), (right, roof), (right, sill - 18))
        vault.line("#344651", 8, (right + 10, roof), (right + 10, sill - 20))
        for row in range(6):
            y = roof + 96 + row * 76
            vault.polygon("#17273a", (left + 13, y + 9), (right - 12, y - 5),
                          (right - 12, y + 21), (left + 13, y + 33))
            vault.line("#324957", 2, (left + 13, y + 31), (right - 12, y + 21))
            if bay < 3:
                vault.line("#3e7780", 4, (left + 25, y + 21), (left + 47, y + 19))
    for shift, color, stroke in [(19, "#382d3a", 14), (0, "#936c5b", 5), (14, "#63515a", 6)]:
        vault.line(color, stroke, (0, 143 + shift), (width * .39, 28 + shift),
                   (width * .64, 38 + shift), (width, 139 + shift))
    vault.line("#233849", 5, (0, 793), (width * .46, 690), (width, 766))
    vault.line("#1f2f41", 3, (0, 833), (width * .46, 715), (width, 809))


def finish_art(scene, face_center, face_top, face_scale):
    """Add pigment variation and soft bounced light at the scale of the delivery image."""
    rng = np.random.default_rng(714)
    width, height = scene.size
    rgb = np.asarray(scene, dtype=np.float32).copy()
    # Mix broad brush variation and fine grain before the wordmark is composited.
    brush = Image.fromarray(np.uint8(rng.uniform(50, 204, (124, 137))))
    brush = brush.resize(scene.size, Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(width / 850))
    grain = rng.normal(0, .9, (height, width)).astype(np.float32)
    pigment = (np.asarray(brush, dtype=np.float32) - 127) * .065 + grain
    rgb += pigment[..., None]
    y, x = np.ogrid[:height, :width]
    warm_x = face_center + 102 * face_scale
    warm_y = face_top + 164 * face_scale
    warm = np.exp(-((x - warm_x) / (.39 * height)) ** 2
                  - ((y - warm_y) / (.33 * height)) ** 2).astype(np.float32)
    rgb += warm[..., None] * np.array([10, 4, 2], dtype=np.float32)
    np.clip(rgb, 0, 255, out=rgb)
    return Image.fromarray(rgb.astype(np.uint8))


def campaign_art(width, height, *, with_title=True):
    portrait = height > width
    compact = with_title and width / height > 2.5
    oversample = 2
    art = Image.new("RGB", (width * oversample, height * oversample), INK)
    head = min(width * .89, height * 1.02) if portrait else min(width * .58, height * 1.07)
    head_center = width * (.53 if portrait else .75)
    head_top = height * (.063 if portrait else -.042)
    if compact:
        head = height * 1.40
        head_center = width * .77
        head_top = -height * .39
    draw_chamber(art, head_center / width)
    face = Drawing(art, ((head_center - head / 2) * oversample, head_top * oversample),
                   head / 520 * oversample)
    console_width = width * (.63 if portrait else .50)
    if compact or not with_title:
        console_width = height * (1.05 if compact else 1.39)
    console_height = console_width * 425 / 525
    console_left = width * (.015 if portrait else .02)
    console_base = height * (.72 if compact else .82 if with_title else .98)
    console = Drawing(art, (console_left * oversample, (console_base - console_height) * oversample),
                      console_width / 525 * oversample)
    if portrait:
        draw_terminal(console)
        draw_aurora(face)
    else:
        draw_aurora(face)
        draw_terminal(console)

    scene = finish_art(art.resize((width, height), RESAMPLE), head_center, head_top, head / 520)
    if with_title:
        band_top = height * (.65 if compact else .785 if not portrait else .82)
        # Keep the title sharp over a gradual fade from the illustration.
        opacity = np.clip((np.arange(height) - band_top + .055 * height) / (.095 * height), 0, 1)
        shade = Image.fromarray(np.uint8(opacity[:, None] * 246)).resize(scene.size)
        scene.paste("#091324", (0, 0, width, height), shade)
        with Image.open(KIT / "library/library_logo_1280x420.png") as logo:
            mark = logo.crop(logo.getbbox())
        logo_width = min(round(width * (.91 if portrait or compact else .79)),
                         round((height - band_top) * .90 * mark.width / mark.height))
        mark = mark.resize((logo_width, round(mark.height * logo_width / mark.width)), RESAMPLE)
        left = (width - mark.width) // 2
        top = round((height + band_top - mark.height) / 2)
        scene.paste(mark, (left, top), mark)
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
