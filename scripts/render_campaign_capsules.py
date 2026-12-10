"""Draw the Steam artwork at delivery resolution using geometric shapes and the game logo."""
from math import cos, radians, sin
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
KIT = ROOT / "steam-store-kit"
RESAMPLE = Image.Resampling.LANCZOS
INK = "#101d36"
NAVY = "#16294a"
BLUE = "#244864"
TEAL = "#35778a"
CYAN = "#64e2dc"
CREAM = "#ffdfac"
PAPER = "#fff1cd"
RUST = "#b64737"
ORANGE = "#ff9366"


class Drawing:
    """Draw in local design coordinates directly onto an oversampled final canvas."""

    def __init__(self, image, origin=(0, 0), scale=1):
        self.pen = ImageDraw.Draw(image)
        self.origin = origin
        self.scale = scale

    def point(self, x, y):
        return (round(self.origin[0] + x * self.scale),
                round(self.origin[1] + y * self.scale))

    def polygon(self, fill, *points):
        self.pen.polygon([self.point(*point) for point in points], fill=fill)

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
    # Each halo trace terminates at a contact on the same mounting ring.
    center_x, center_y = 260, 244
    d.circle("#783846", center_x, center_y, 222)
    d.circle(RUST, center_x, center_y, 202)
    d.circle("#943b3a", center_x, center_y, 171)
    d.arc("#552d3c", 11, center_x, center_y, 195, 0, 360)
    for start, end in [(198, 249), (260, 328), (338, 389), (52, 124), (137, 184)]:
        d.arc(ORANGE, 4, center_x, center_y, 195, start, end)
        for degrees in (start, end):
            angle = radians(degrees)
            x, y = center_x + 195 * cos(angle), center_y + 195 * sin(angle)
            d.circle(ORANGE, x, y, 7)
            d.circle("#552d3c", x, y, 3)
    for degrees in (211, 232, 275, 307, 353, 112, 153):
        angle = radians(degrees)
        inner = (center_x + 169 * cos(angle), center_y + 169 * sin(angle))
        outer = (center_x + 195 * cos(angle), center_y + 195 * sin(angle))
        d.line("#632f3c", 5, inner, outer)
        d.circle("#632f3c", *inner, 4)

    # Opaque chassis under the ceramic pieces, with conductors socketed at both ends.
    d.polygon(INK, (30, 560), (68, 505), (145, 478), (185, 442), (193, 354),
              (336, 353), (338, 438), (361, 471), (446, 494), (498, 560))
    d.polygon(TEAL, (41, 560), (77, 515), (158, 484), (183, 456), (204, 485),
              (177, 516), (151, 560))
    d.polygon("#5ea1a6", (42, 560), (82, 515), (151, 499), (119, 535), (75, 560))
    d.polygon(NAVY, (330, 475), (354, 471), (439, 499), (483, 560), (382, 560),
              (360, 520))
    d.polygon(TEAL, (381, 487), (437, 502), (477, 550), (414, 530))
    d.polygon("#536c79", (203, 372), (239, 392), (245, 454), (226, 483), (197, 452))
    d.polygon(BLUE, (260, 400), (312, 399), (324, 450), (300, 477), (263, 490))
    for points in [
        ((213, 416), (212, 450), (236, 479), (236, 520)),
        ((301, 416), (303, 445), (289, 464), (288, 514)),
    ]:
        d.line(ORANGE, 5, *points)
        for point in (points[0], points[-1]):
            d.circle(BLUE, *point, 9)
            d.circle(CREAM, *point, 4)
    d.polygon(TEAL, (209, 531), (238, 540), (287, 539), (317, 522), (345, 560), (185, 560))
    d.line(CYAN, 3, (220, 541), (242, 549), (283, 548), (306, 535))

    # Three-quarter view. Every ceramic piece has a closed perimeter and a distinct plane.
    d.polygon(INK, (111, 284), (116, 173), (167, 104), (245, 79), (318, 91),
              (374, 132), (403, 187), (404, 260), (420, 294), (392, 320),
              (377, 372), (338, 414), (280, 432), (224, 410), (183, 373), (161, 329))
    d.polygon("#93a7a5", (131, 179), (177, 116), (240, 95), (209, 151), (163, 188),
              (150, 243), (122, 246))
    d.polygon(PAPER, (174, 186), (215, 154), (249, 92), (312, 105),
              (345, 131), (315, 148), (293, 199), (229, 211))
    d.polygon(CREAM, (318, 155), (352, 136), (375, 159), (392, 190), (392, 224),
              (348, 215), (304, 202))
    d.polygon("#d4a584", (165, 198), (227, 225), (220, 254), (174, 265), (149, 251))
    d.polygon(TEAL, (129, 255), (160, 248), (185, 268), (185, 305), (151, 324), (124, 302))
    d.polygon(INK, (139, 269), (161, 264), (174, 277), (172, 296), (151, 307), (138, 294))
    d.line(CYAN, 4, (146, 277), (161, 273), (167, 281), (166, 292), (154, 300))
    d.polygon("#849898", (172, 327), (198, 306), (229, 259), (256, 275),
              (247, 309), (263, 336), (230, 373), (206, 365))
    d.polygon(CREAM, (265, 271), (300, 253), (314, 277), (311, 306), (350, 311),
              (385, 291), (388, 313), (366, 335), (316, 342), (273, 330), (255, 307))
    d.polygon(PAPER, (309, 228), (349, 226), (385, 238), (388, 268), (408, 292),
              (388, 306), (354, 303), (320, 295), (326, 272))
    d.polygon("#d4a584", (235, 375), (273, 343), (314, 353), (361, 345), (382, 325),
              (368, 365), (330, 402), (281, 417), (235, 398))
    d.polygon(PAPER, (263, 379), (283, 360), (321, 367), (355, 357), (333, 380), (288, 395))
    # Light guide in the visor; the two apertures differ with the turn of the head.
    d.polygon("#643543", (211, 250), (230, 225), (292, 217), (318, 226), (337, 249),
              (302, 260), (256, 260), (236, 273))
    d.line(ORANGE, 5, (229, 249), (244, 240), (270, 237))
    d.line(CREAM, 6, (281, 236), (301, 234), (315, 243))
    d.polygon("#643543", (345, 236), (371, 241), (383, 252), (361, 255), (345, 248))
    d.line(ORANGE, 4, (352, 242), (368, 245), (375, 250))
    d.line(INK, 5, (282, 354), (310, 350), (337, 351), (358, 344))
    for x, y in [(207, 117), (330, 122), (204, 340), (283, 383), (349, 371)]:
        d.circle("#536c79", x, y, 4)
        d.circle(PAPER, x - 1, y - 1, 1.5)


def draw_terminal(d):
    # Chassis and platform share the same receding edges as the work surface.
    d.polygon(INK, (9, 386), (74, 344), (467, 351), (525, 396), (446, 425), (58, 418))
    d.polygon(TEAL, (25, 374), (80, 337), (463, 342), (502, 376), (441, 397), (68, 397))
    d.polygon(NAVY, (58, 326), (67, 383), (441, 386), (464, 353), (464, 308))
    d.polygon(INK, (66, 339), (355, 341), (355, 382), (66, 380))
    for x in range(84, 273, 23):
        d.line(BLUE, 4, (x, 350), (x, 370))
    d.polygon("#607d8b", (361, 345), (432, 342), (432, 376), (361, 379))
    for x in (372, 385, 398):
        d.circle(ORANGE, x, 358, 3)
    d.polygon("#b65c44", (49, 306), (444, 303), (479, 324), (438, 348), (65, 346))
    d.polygon(CREAM, (53, 301), (116, 260), (431, 263), (473, 316), (432, 336), (60, 333))
    d.polygon("#c2ad8f", (81, 314), (129, 280), (422, 283), (449, 313), (423, 326), (87, 325))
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
    d.polygon("#94b4ad", (102, 100), (120, 80), (342, 85), (364, 105),
              (355, 247), (117, 243), (100, 224))
    d.polygon(NAVY, (116, 102), (130, 89), (339, 94), (352, 108),
              (343, 235), (124, 231), (111, 219))
    d.polygon(INK, (129, 114), (337, 118), (330, 214), (124, 211))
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


def campaign_art(width, height, *, with_title=True):
    portrait = height > width
    compact = with_title and width / height > 2.5
    oversample = 2
    art = Image.new("RGB", (width * oversample, height * oversample), INK)
    canvas = Drawing(art, scale=oversample)
    canvas.polygon(NAVY, (0, 0), (width * .70, 0), (width * .38, height), (0, height))
    canvas.polygon("#573548", (width * .75, 0), (width, 0), (width, height),
                   (width * .31, height))
    canvas.polygon("#263f5b", (0, height * .25), (width * .43, 0), (width * .53, 0),
                   (0, height * .46))
    canvas.line("#486579", 2, (0, height * .51), (width * .61, 0))
    for i in range(9):
        y = height * (.51 + i * .047)
        canvas.line("#33526a", 2, (0, y), (width * .25, y - height * .155))
    if not portrait:
        for i in range(3):
            x = width * (.03 + i * .025)
            y = height * (.13 + i * .04)
            canvas.line("#48778b", 2, (x, 0), (x, y), (x + width * .025, y + height * .037))
            canvas.circle("#48778b", x + width * .025, y + height * .037, height * .005)

    head = min(width * .89, height * 1.02) if portrait else min(width * .58, height * 1.07)
    if compact:
        head = height * 1.06
    head_center = width * (.53 if portrait else .75)
    head_top = height * (.063 if portrait else -.042)
    if compact:
        head_top = -height * .12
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

    if with_title:
        # A solid nameplate borders the artwork and keeps the logo readable at 120px.
        band_top = height * (.65 if compact else .785 if not portrait else .82)
        canvas.polygon(INK, (0, band_top), (width * .71, band_top),
                       (width * .78, band_top - height * .031), (width, band_top - height * .031),
                       (width, height), (0, height))
        canvas.line(TEAL, 2, (0, band_top), (width * .71, band_top),
                    (width * .78, band_top - height * .031), (width, band_top - height * .031))

    scene = art.resize((width, height), RESAMPLE)
    if with_title:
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
