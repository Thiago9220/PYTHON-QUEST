"""Render the dock posters at their delivery size. Requires Pillow and NumPy."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

KIT = Path(__file__).resolve().parents[1] / "steam-store-kit"
NAVY, SLATE, CYAN, AMBER, PAPER = range(5)
INKS = bytes.fromhex("0B1220 1E293B 38BDF8 F59E0B E2E8F0")


class Plate:
    def __init__(self, width, height):
        self.width, self.height = width, height
        self.image = Image.new("P", (width, height), NAVY)
        self.image.putpalette(INKS)
        self.pen = ImageDraw.Draw(self.image)

    def xy(self, x, y):
        return round(self.width * x), round(self.height * y)

    def poly(self, ink, *points):
        self.pen.polygon([self.xy(*p) for p in points], fill=ink)

    def rect(self, ink, x1, y1, x2, y2):
        self.pen.rectangle([self.xy(x1, y1), self.xy(x2, y2)], fill=ink)

    def stroke(self, ink, width, *points):
        self.pen.line([self.xy(*p) for p in points], fill=ink,
                      width=max(1, round(width * self.height)))

    def print_texture(self):
        # Missing flecks of ink are printed in the underlying plate colour.
        pixels = np.array(self.image)
        rng = np.random.default_rng(1974)
        tooth = rng.random(pixels.shape, dtype=np.float32)
        # The cyan screen sits a pixel to the right of the steel plate.
        cyan = pixels == CYAN
        pixels[cyan] = SLATE
        pixels[:, 1:][cyan[:, :-1]] = CYAN
        slate = pixels == SLATE
        pixels[slate & (tooth < .045)] = NAVY
        pixels[(pixels == NAVY) & (tooth > .988)] = SLATE
        pixels[(pixels == CYAN) & (tooth < .016)] = SLATE
        pixels[(pixels == PAPER) & (tooth < .008)] = NAVY
        self.image.frombytes(pixels.tobytes())

    def title(self, x, y, width):
        logo = Image.open(KIT / "library/library_logo_1280x420.png").convert("RGBA")
        logo = logo.crop(logo.getbbox())
        w = round(self.width * width)
        logo = logo.resize((w, round(w * logo.height / logo.width)), Image.Resampling.LANCZOS)
        rgba = np.array(logo)
        # Use the three existing logo separations, including the navy hexagon.
        alpha = rgba[:, :, 3] >= 112
        cool = rgba[:, :, 0].astype(int) + 45 < rgba[:, :, 2]
        dark = rgba[:, :, :3].max(axis=2) < 90
        left, top = self.xy(x, y)
        top = min(top, self.height - logo.height - round(.044 * self.height))
        for ink, mask in [(NAVY, alpha & dark), (PAPER, alpha & ~dark & ~cool),
                          (CYAN, alpha & ~dark & cool)]:
            self.image.paste(ink, (left, top, left + w, top + logo.height), Image.fromarray(mask))

    def save(self, relative):
        self.image.save(KIT / relative, optimize=True, bits=4)


def gate_poster(width, height, title=True):
    p = Plate(width, height)
    portrait = width < height
    small = width / height > 2.5
    if small:
        p.height = round(height * .84)
    # The face of the gate is frontal. Only the quay runs back into the scene.
    x = .24 if portrait else .335
    seam = .76 if portrait else .773
    top, sill = (.235, .695) if portrait else (.175, .695)
    p.rect(SLATE, x, top, 1, sill)
    p.rect(SLATE, x - .035, top - .048, 1, top - .027)
    p.rect(CYAN, x - .035, top - .049, x + .30, top - .046)
    p.rect(NAVY, x, top, x + .016, sill)
    p.rect(NAVY, seam - .015, top, seam + .011, sill)
    p.rect(CYAN, seam - .004, top + .009, seam + .003, sill)
    # Steel leaves with recessed chevron braces facing the join.
    for outer, inner in [(x + .035, seam - .035), (1.11, seam + .032)]:
        p.stroke(NAVY, .025, (outer, top + .035), (inner, sill - .085))
        p.stroke(NAVY, .012, (outer, sill - .085), (inner, sill - .085))
    p.rect(NAVY, x, top + .105, 1, top + .113)
    p.rect(CYAN, seam - .004, top + .102, seam + .003, top + .116)
    # A rising moon backlights the crane hook above the far quay.
    radius = round(height * .061)
    mx, my = p.xy(.18 if not portrait else .14, .39)
    p.pen.ellipse((mx-radius, my-radius, mx+radius, my+radius), fill=PAPER)
    p.rect(NAVY, 0, .409, x-.04, .46)
    p.poly(SLATE, (0,.459), (.053,.436), (.117,.436), (.14,.459), (.214,.459),
           (.214,.516), (0,.529))
    # Quayside crane in profile, visible against a slim strip of sky.
    p.poly(SLATE, (-.04, .47), (.056, .19), (.081, .19), (.003, .47))
    p.poly(SLATE, (-.045, .16), (.098, .16), (.24, .255), (.236, .265), (.093, .184), (-.045, .184))
    p.stroke(SLATE, .004, (.199, .244), (.199, .371))
    p.rect(SLATE, .192, .372, .207, .386)
    p.poly(SLATE, (0, .53), (x - .048, .53), (x - .048, .555), (0, .581))
    # A dock worker waits at the shutter with the delivery case.
    ax, ay = (x + .151, sill - .012)
    h = .147 if portrait else .182
    unit = h * height / width
    def figure(ink, *points):
        p.poly(ink, *((ax + u * unit, ay + v * h) for u, v in points))
    figure(NAVY, (-.12,-.79), (-.115,-.94), (-.04,-1), (.055,-.985), (.089,-.91),
           (.125,-.882), (.083,-.866), (.08,-.803), (.012,-.775), (.02,-.744))
    figure(NAVY, (-.13,-.79), (.012,-.782), (.087,-.7), (.045,-.43), (.075,-.36),
           (.024,-.04), (.109,-.023), (.103,0), (-.03,0), (-.058,-.31), (-.119,-.033),
           (-.07,-.025), (-.07,0), (-.218,0), (-.205,-.035), (-.173,-.42), (-.19,-.53))
    figure(NAVY, (.014,-.748), (.082,-.712), (.113,-.52), (.158,-.418), (.111,-.394), (.034,-.51))
    figure(AMBER, (.067,-.40), (.258,-.40), (.258,-.264), (.067,-.264))
    p.poly(SLATE, (0,.766), (1,.708), (1,.727), (0,.807))
    p.poly(SLATE, (.655,1.02), (.858,.739), (.863,.739), (.688,1.02))
    p.height = height
    p.print_texture()
    if title:
        title_width = .86 if portrait or small else .62
        p.title(.062, .82 if portrait else .79, title_width)
    return p


def panorama():
    p = Plate(3840, 1240)
    vx, vy = -.24, .48
    def height_at(x, slope):
        return vy + (x - vx) * slope
    def strip(ink, a, b, top, bottom):
        p.poly(ink, (a,height_at(a,top)), (b,height_at(b,top)),
               (b,height_at(b,bottom)), (a,height_at(a,bottom)))
    # Equal bays in physical space get progressively narrower toward the vanishing point.
    near, depth = 3.04, .17
    edges = [vx + near / (1 + i * depth) for i in range(84)]
    # Scale the projected row so a single door join sits exactly at x=.52.
    scale = (.52-vx) / ((edges[13]+edges[14])/2-vx)
    edges = [vx + (x-vx)*scale for x in edges]
    strip(SLATE, -.02, 1.02, -.58, .30)
    strip(NAVY, -.02, 1.02, -.54, -.515)
    strip(NAVY, -.02, 1.02, .228, .247)
    for i,(right,left) in enumerate(zip(edges,edges[1:])):
        if left > 1 or right < 0:
            continue
        span = right-left
        mid = (left+right)/2
        strip(NAVY, left, left+.085*span, -.58, .302)
        strip(NAVY, mid-.013*span, mid+.013*span, -.504, .23)
        p.stroke(NAVY, .0035, (left+.12*span,height_at(left+.12*span,-.45)),
                 (mid-.04*span,height_at(mid-.04*span,.18)))
        if i == 13:
            strip(CYAN, mid-.0016, mid+.0016, -.50, .228)
            strip(AMBER, right-.013, right-.01, -.19, -.177)
    strip(SLATE, -.02, 1.02, .37, .386)
    strip(SLATE, -.02, 1.02, .68, .691)
    p.print_texture()
    return p


def background():
    p = Plate(1438,810)
    p.rect(SLATE, .13, -.01, .34, 1)
    p.rect(SLATE, .67, -.01, 1, 1)
    p.rect(NAVY, 0,.26,1,.277)
    p.rect(NAVY, .925,0,.933,1)
    for x in [.15,.319,.692,.909]:
        for y in [.09,.215,.33,.75,.92]:
            p.rect(NAVY,x,y,x+.002,y+.004)
    p.rect(SLATE, .095,0,.098,1)
    p.print_texture()
    return p


if __name__ == "__main__":
    gate_poster(2560,1440,False).save("capsules/docks_master_2560x1440.png")
    for path,w,h in [
        ("capsules/main_capsule_1232x706.png",1232,706),
        ("capsules/header_capsule_920x430.png",920,430),
        ("capsules/small_capsule_462x174.png",462,174),
        ("capsules/vertical_capsule_748x896.png",748,896),
        ("library/library_capsule_600x900.png",600,900),
    ]:
        gate_poster(w,h).save(path)
    panorama().save("library/library_hero_3840x1240.png")
    backdrop = background()
    backdrop.save("store/page_background_1438x810.png")
    backdrop.image.convert("RGB").save(KIT / "store/page_background_1438x810.jpg",
                                       quality=97, subsampling=0, optimize=True)

