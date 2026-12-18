"""Cut the trailer from the shots recorded by scripts/record_trailer.cjs.

Run from the repository root:
    python scripts/edit_trailer.py            # full render
    python scripts/edit_trailer.py --preview  # every 10th frame as a contact sheet, no video

The cut sits on a 120 BPM grid (one bar = 2 s) so a soundtrack can be laid under it later.
The video gets a silent stereo track; pass --music path/to/track.mp3 to mux a soundtrack instead.
"""
import argparse
import bisect
import json
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
CAPTURE = ROOT / "dist/trailer-capture"
OUT_DIR = ROOT / "dist/trailer"
LOGO = ROOT / "steam-store-kit/library/library_logo_1280x420.png"
FPS = 30
W, H = 1920, 1080
SRC_W, SRC_H = 2880, 1620
BAR = 2.0
LANCZOS = Image.Resampling.LANCZOS

INK = (7, 12, 22)
WHITE = (242, 247, 255)
ACCENT = (227, 168, 87)  # âmbar do selo PY (#e3a857)
MUTED = (150, 168, 190)


def font(size, weight="Bold"):
    face = ImageFont.truetype("bahnschrift.ttf", size)
    face.set_variation_by_name(weight)
    return face


def ease(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3


class Shot:
    def __init__(self, name):
        data = json.loads((CAPTURE / name / "frames.json").read_text())
        self.name = name
        self.marks = data["marks"]
        self.frames = data["frames"]
        self.times = [frame["t"] for frame in self.frames]
        self.duration = data["duration"]

    def at(self, t):
        """The last captured frame at or before game time t."""
        i = max(0, bisect.bisect_right(self.times, t) - 1)
        return load(self.name, self.frames[i]["file"])

    def mark(self, label, offset=0.0):
        return self.marks[label] + offset


@lru_cache(maxsize=24)
def load(shot, file):
    return Image.open(CAPTURE / shot / file).convert("RGB")


def frame_from(image, rect):
    """Crop rect=(x, y, width) in capture pixels (16:9) and scale it to the output size."""
    x, y, w = rect
    h = w * 9 / 16
    return image.resize((W, H), LANCZOS, box=(x, y, x + w, y + h))


def lerp_rect(a, b, x):
    return tuple(p + (q - p) * x for p, q in zip(a, b))


class Clip:
    """A stretch of one shot. timemap pairs clip time with game time; camera pairs clip time with rects."""

    def __init__(self, shot, start, length, timemap, camera, fade_in=0, fade_out=0):
        self.shot, self.start, self.length = shot, start, length
        self.timemap, self.camera = timemap, camera
        self.fade_in, self.fade_out = fade_in, fade_out

    def source_time(self, t):
        points = self.timemap
        if t <= points[0][0]:
            return points[0][1]
        for (t0, s0), (t1, s1) in zip(points, points[1:]):
            if t <= t1:
                return s0 + (s1 - s0) * (t - t0) / (t1 - t0)
        t0, s0 = points[-1]
        return s0 + (t - t0)

    def rect(self, t):
        keys = self.camera
        if t <= keys[0][0]:
            return keys[0][1]
        for (t0, r0), (t1, r1) in zip(keys, keys[1:]):
            if t <= t1:
                return lerp_rect(r0, r1, ease((t - t0) / (t1 - t0)))
        return keys[-1][1]

    def render(self, t):
        return frame_from(self.shot.at(self.source_time(t)), self.rect(t))


class Card:
    """A title or end card drawn over a blurred, darkened still of the main menu."""

    def __init__(self, start, length, draw, fade_in=0, fade_out=0):
        self.start, self.length, self.draw = start, length, draw
        self.fade_in, self.fade_out = fade_in, fade_out

    def render(self, t):
        return self.draw(t)


@lru_cache(maxsize=1)
def logo():
    with Image.open(LOGO) as image:
        image = image.convert("RGBA")
        return image.crop(image.getbbox())


@lru_cache(maxsize=4)
def menu_backdrop(blur, darkness):
    menu = Shot("menu")
    art = frame_from(menu.at(menu.duration - 0.2), MENU_ART_RECT)
    art = art.filter(ImageFilter.GaussianBlur(blur)) if blur else art
    return Image.blend(Image.new("RGB", (W, H), INK), art, 1 - darkness)


def paste_logo(canvas, width, center_y, alpha=1.0, scale=1.0):
    mark = logo()
    w = round(width * scale)
    mark = mark.resize((w, round(mark.height * w / mark.width)), LANCZOS)
    if alpha < 1:
        mark.putalpha(mark.getchannel("A").point(lambda a: round(a * alpha)))
    canvas.paste(mark, ((W - mark.width) // 2, round(center_y - mark.height / 2)), mark)


def title_card(t):
    canvas = menu_backdrop(14, 0.62).copy()
    x = ease_out(t / 0.45)
    paste_logo(canvas, 1180, H / 2, alpha=x, scale=1.06 - 0.06 * x)
    return canvas


def end_card(t):
    canvas = menu_backdrop(16, 0.7).copy()
    x = ease_out(t / 0.6)
    paste_logo(canvas, 1040, H * 0.40, alpha=x, scale=1.04 - 0.04 * x)
    y = ease_out((t - 0.5) / 0.5)
    if y > 0:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        label = "Wishlist on Steam"
        face = font(50)
        box = d.textbbox((0, 0), label, font=face)
        tw, th = box[2] - box[0], box[3] - box[1]
        cx, cy = W // 2, round(H * 0.63 + 14 * (1 - y))
        pad_x, pad_y = 44, 24
        d.rounded_rectangle((cx - tw / 2 - pad_x, cy - th / 2 - pad_y, cx + tw / 2 + pad_x, cy + th / 2 + pad_y),
                            radius=12, outline=ACCENT + (255,), width=3, fill=(10, 24, 40, 210))
        d.text((cx - tw / 2 - box[0], cy - th / 2 - box[1]), label, font=face, fill=WHITE + (255,))
        small = font(30, "SemiBold")
        note = "English  ·  Português (Brasil)"
        box = d.textbbox((0, 0), note, font=small)
        d.text(((W - (box[2] - box[0])) / 2, H * 0.80), note, font=small, fill=MUTED + (255,))
        layer.putalpha(layer.getchannel("A").point(lambda a: round(a * y)))
        canvas.paste(layer, (0, 0), layer)
    return canvas


@lru_cache(maxsize=1)
def caption_scrim():
    # Darkens the lower-left corner where captions sit.
    yy, xx = np.mgrid[0:H, 0:W]
    shade = np.clip((yy / H - 0.52) / 0.48, 0, 1) ** 1.6 * np.clip(1.25 - xx / W, 0, 1)
    alpha = np.uint8(np.clip(shade * 1.25, 0, 1) * 215)
    scrim = Image.new("RGBA", (W, H), INK + (0,))
    scrim.putalpha(Image.fromarray(alpha))
    return scrim


@lru_cache(maxsize=32)
def caption_layer(lines):
    layer = Image.new("RGBA", (W, 330), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    big = font(66)
    y = 330 - 70 - 84 * len(lines)
    top = y
    for line in lines:
        d.text((132, y), line, font=big, fill=WHITE + (255,))
        y += 84
    d.rectangle((100, top + 12, 107, y - 22), fill=ACCENT + (255,))
    return layer


def draw_caption(canvas, lines, t, length):
    inside = ease_out(t / 0.33)
    outside = 1 - ease((t - (length - 0.27)) / 0.27)
    alpha = min(inside, outside)
    if alpha <= 0:
        return
    scrim = caption_scrim()
    if alpha < 1:
        scrim = scrim.copy()
        scrim.putalpha(scrim.getchannel("A").point(lambda a: round(a * alpha)))
    canvas.paste(scrim, (0, 0), scrim)
    layer = caption_layer(lines)
    if alpha < 1:
        layer = layer.copy()
        layer.putalpha(layer.getchannel("A").point(lambda a: round(a * alpha)))
    canvas.paste(layer, (0, round(H - 330 + 20 * (1 - inside))), layer)


# ---------------------------------------------------------------- the cut

def bars(n):
    return n * BAR


MENU_ART_RECT = (600, 100, 2280)
FULL = (0, 0, 2880)
# Arena layout at 1280x720: the editor fills the left two thirds, the output panel the right third.
ARENA_EDITOR = (0, 320, 1960)
ARENA_OUTPUT = (720, 280, 2160)


def build_timeline():
    """30 bars at 120 BPM. Each entry: clip, then captions as (start, end, lines) relative to the clip."""
    intro, aurora, first, mapshot = Shot("intro"), Shot("aurora"), Shot("first"), Shot("map")
    pandas, git, docker, network = Shot("pandas"), Shot("git"), Shot("docker"), Shot("network")
    boss, menu = Shot("boss"), Shot("menu")
    clips, captions = [], []
    t = 0.0

    def add(item, notes=()):
        nonlocal t
        clips.append(item)
        captions.extend((item.start + a, item.start + b, lines) for a, b, lines in notes)
        t = item.start + item.length

    # 0:00 The Docks: the headline, then Lia's call and AI-7's answer.
    click = intro.mark("start")
    add(Clip(intro, t, bars(6), [(0, 0.0), (bars(2), click - 0.08), (bars(6), click - 0.08 + bars(4))],
             [(0, FULL), (bars(2) - 0.3, (0, 120, 2560)), (bars(2) + 0.5, (340, 478, 2030)), (bars(6), (440, 540, 1920))],
             fade_in=0.6))
    # 0:12 Title.
    add(Card(t, bars(1), title_card))
    # 0:14 The first line of Python.
    a = first.mark("type", -0.5)
    add(Clip(first, t, bars(3), [(0, a), (bars(3), a + bars(3))],
             [(0, ARENA_EDITOR), (2.75, ARENA_EDITOR), (3.45, ARENA_OUTPUT), (bars(3), ARENA_OUTPUT)]),
        [(0.35, 3.25, ("Write real Python.",)), (3.45, 5.85, ("It runs offline,", "on your own PC."))])
    # 0:20 The campaign map scrolls down to the data science sectors.
    a = mapshot.mark("scroll", -0.1)
    add(Clip(mapshot, t, bars(2), [(0, a), (bars(2), a + bars(2) * 1.1)], [(0, FULL), (bars(2), (30, 17, 2820))]),
        [(0.3, 3.8, ("16 sectors.", "440 challenges."))])
    # 0:24 pandas in the Data Refinery, typing sped up.
    a, b = pandas.mark("type", -0.2), pandas.mark("typed")
    add(Clip(pandas, t, bars(3), [(0, a), (3.0, b), (bars(3), b + bars(3) - 3.0)],
             [(0, ARENA_EDITOR), (3.1, ARENA_EDITOR), (3.8, ARENA_OUTPUT), (bars(3), ARENA_OUTPUT)]),
        [(0.35, 5.75, ("From print() to pandas,", "machine learning and AI."))])
    # 0:30 The labs, one bar each.
    lab_start = t
    # Windows sit between the page's layout jumps (each Enter can scroll the lab).
    a = git.mark("committed", -0.6)
    add(Clip(git, t, bars(1), [(0, a), (bars(1), a + 3.05)], [(0, FULL), (bars(1), (80, 45, 2720))]))
    a = docker.mark("run", 0.05)
    add(Clip(docker, t, bars(1), [(0, a), (bars(1), a + 2.4)], [(0, FULL), (bars(1), (80, 45, 2720))]))
    a = network.mark("trace", -0.2)
    add(Clip(network, t, bars(1), [(0, a), (bars(1), a + bars(1) * 1.2)], [(0, FULL), (bars(1), (80, 45, 2720))]))
    captions.append((lab_start + 0.3, lab_start + bars(3) - 0.25, ("Labs for Git, Docker", "and networking.")))
    # 0:36 A mini-boss falls.
    # Intro modal, typing at about twice the speed, then the run, the objectives and the victory modal.
    a, b, c = boss.mark("start", -1.0), boss.mark("type"), boss.mark("typed")
    win = 4.6 + boss.mark("victory") - c
    modal, code, victory = (480, 220, 1920), (900, 200, 1980), (600, 280, 1680)
    add(Clip(boss, t, bars(5), [(0, a), (1.6, b), (4.6, c), (bars(5), c + bars(5) - 4.6)],
             [(0, modal), (1.3, modal), (1.9, code), (4.6, code), (5.2, FULL), (win - 0.1, FULL),
              (win + 0.7, victory), (bars(5), (640, 300, 1620))]),
        [(0.3, 3.6, ("9 bosses.", "7 mini-bosses."))])
    # 0:46 AURORA closes access.
    a = aurora.mark("open", 0.1)
    add(Clip(aurora, t, bars(2), [(0, a), (bars(2), a + bars(2))],
             [(0, (0, 220, 2460)), (bars(2), (30, 245, 2410))], fade_in=0.27))
    # 0:50 The city at night.
    add(Clip(menu, t, bars(2), [(0, 0.2), (bars(2), 0.2 + bars(2))],
             [(0, MENU_ART_RECT), (bars(2), (700, 140, 2100))], fade_in=0.4),
        [(0.45, 3.75, ("What you uncover", "decides how it ends."))])
    # 0:54 End card.
    add(Card(t, bars(3), end_card, fade_in=0.5, fade_out=0.9))
    return clips, captions, t


def compose(clips, captions, t):
    """Clips are back to back; a fade-in dissolves from the last frame of the previous clip (or black)."""
    black = Image.new("RGB", (W, H), (0, 0, 0))
    index = next((i for i, c in enumerate(clips) if c.start <= t < c.start + c.length), None)
    if index is None:
        return black
    clip = clips[index]
    local = t - clip.start
    canvas = clip.render(local)
    if clip.fade_in and local < clip.fade_in:
        previous = clips[index - 1] if index else None
        base = previous.render(previous.length - 1 / FPS) if previous else black
        canvas = Image.blend(base, canvas, ease(local / clip.fade_in))
    if clip.fade_out and local > clip.length - clip.fade_out:
        canvas = Image.blend(black, canvas, ease((clip.length - local) / clip.fade_out))
    for start, end, lines in captions:
        if start <= t < end:
            canvas = canvas.convert("RGBA")
            draw_caption(canvas, lines, t - start, end - start)
            canvas = canvas.convert("RGB")
    return canvas


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true")
    parser.add_argument("--music")
    parser.add_argument("--out", default=str(OUT_DIR / "python-quest-trailer-en.mp4"))
    args = parser.parse_args()
    clips, captions, total = build_timeline()
    count = round(total * FPS)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    if args.preview:
        picks = list(range(0, count, 15))
        cols = 8
        tw, th = 480, 270
        sheet = Image.new("RGB", (cols * tw, ((len(picks) + cols - 1) // cols) * (th + 22)), (20, 20, 20))
        d = ImageDraw.Draw(sheet)
        for i, n in enumerate(picks):
            frame = compose(clips, captions, n / FPS).resize((tw, th), LANCZOS)
            x, y = (i % cols) * tw, (i // cols) * (th + 22)
            sheet.paste(frame, (x, y))
            d.text((x + 6, y + th + 4), f"{n / FPS:05.2f}s", fill=(230, 230, 230))
        sheet.save(OUT_DIR / "preview.jpg", quality=88)
        print(OUT_DIR / "preview.jpg")
        return

    audio = (["-i", args.music] if args.music
             else ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000"])
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
               *audio, "-map", "0:v", "-map", "1:a", "-t", f"{count / FPS:.3f}",
               "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
               "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-r", str(FPS),
               "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
               "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
               "-movflags", "+faststart", args.out]
    encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
    for n in range(count):
        encoder.stdin.write(compose(clips, captions, n / FPS).tobytes())
        if n % 150 == 0:
            print(f"{n / FPS:5.1f}s / {total:.0f}s", flush=True)
    encoder.stdin.close()
    if encoder.wait():
        raise SystemExit("ffmpeg failed")
    print(args.out)


if __name__ == "__main__":
    main()
