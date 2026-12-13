"""Gera as camadas do mapa 3D da campanha: Blender + pós-processamento.

    python scripts/build_city_map.py               # render 2880x1620 e camadas finais
    python scripts/build_city_map.py --fast        # prévia rápida em 1440x810
    python scripts/build_city_map.py --post-only   # refaz só o pós-processamento
    python scripts/build_city_map.py --save-blend  # salva também city_map.blend para editar à mão
    python scripts/build_city_map.py --fast --look day --out DIR --layout FILE --raw RAW

Requer Blender 4.2+ (variável BLENDER, PATH ou pasta padrão do Windows), Pillow e NumPy.
A cena é montada por scripts/city_map_scene.py, a partir da planta em
scripts/city_map_layout.py.

Saída em --out (padrão client/public/assets/images/map):
    city_dark.webp / city_lit.webp   cidade bloqueada e cidade restaurada
    terminal_alpha_detail.webp / routing_node_detail.webp   vistas do painel
    masks/<setor>.png                máscara de cada setor (canal alfa, meia resolução)
Em --layout (padrão client/src/lib/cityMap.json): marcador e centro de cada setor
em % da imagem, as luzes de sinalização e o traçado da rede de serviço, lidos
pelo componente CityMap.
Os PNGs crus do Blender e a prévia do mapa ficam em --raw.
Use --look legacy para recuperar a iluminação original. Os estudos day, dusk e night
mesclam as duas regiões piloto sobre a renderização original. Use saídas isoladas
ao comparar propostas. O jogo usa a proposta dusk.
"""

import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import city_map_layout as layout
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SCENE_SCRIPT = Path(__file__).resolve().parent / "city_map_scene.py"
DEFAULT_OUT = ROOT / "client" / "public" / "assets" / "images" / "map"
DEFAULT_LAYOUT = ROOT / "client" / "src" / "lib" / "cityMap.json"
DEFAULT_RAW = Path(tempfile.gettempdir()) / "python-quest-city-map"
SURFACE_REACH = 18.0  # até onde, além do raio, o chão ainda pertence a um setor
PILOT_SECTORS = {"vila-variaveis", "vale-condicoes"}


def find_blender():
    candidates = [os.environ.get("BLENDER"), shutil.which("blender")]
    base = (
        Path(os.environ.get("ProgramFiles", "C:/Program Files")) / "Blender Foundation"
    )
    if base.is_dir():
        candidates += [
            str(p / "blender.exe") for p in sorted(base.iterdir(), reverse=True)
        ]
    for c in candidates:
        if c and Path(c).is_file():
            return c
    sys.exit(
        "Blender não encontrado. Defina a variável BLENDER com o caminho do blender.exe."
    )


def render(raw, width, height, samples, save_blend, look, only="lit,dark,id,details"):
    raw = raw.resolve()
    raw.mkdir(parents=True, exist_ok=True)
    cmd = [
        find_blender(),
        "-b",
        "--factory-startup",
        "--python-exit-code",
        "1",
        "-P",
        str(SCENE_SCRIPT),
        "--",
        "--out",
        str(raw),
        "--width",
        str(width),
        "--height",
        str(height),
        "--samples",
        str(samples),
        "--look",
        look,
        "--only",
        only,
    ]
    if save_blend:
        cmd.append("--save-blend")
    print(f"Renderizando no Blender ({look})...")
    proc = subprocess.run(
        cmd,
        check=False,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    for line in proc.stdout.splitlines():
        if line.startswith("[city-map]") or "Error" in line or "Traceback" in line:
            print("  " + line)
    if proc.returncode != 0 or not (raw / "city_scene.json").exists():
        print(proc.stdout[-4000:], proc.stderr[-4000:])
        sys.exit("O Blender falhou.")


# ------------------------------------------------------------------ imagem
def to_float(img):
    return np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0


def to_image(arr):
    return Image.fromarray((np.clip(arr, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8))


def bloom(arr, threshold=0.8, strength=0.45):
    """Brilho em volta das luzes: blur do que passa do limiar, somado em tela."""
    bright = np.clip((arr - threshold) / (1.0 - threshold), 0.0, 1.0)
    h, w = arr.shape[:2]
    glow = np.zeros_like(arr)
    # (redução, raio em px numa imagem de 1920 de largura, peso)
    for scale, radius, weight in (
        (2, 4, 0.6),
        (4, 12, 0.45),
        (8, 32, 0.3),
        (16, 80, 0.2),
    ):
        small = to_image(bright).resize(
            (max(1, w // scale), max(1, h // scale)), Image.BILINEAR
        )
        small = small.filter(ImageFilter.GaussianBlur(radius * w / 1920 / scale))
        glow += to_float(small.resize((w, h), Image.BILINEAR)) * weight
    glow = np.clip(glow * strength, 0.0, 1.0)
    return 1.0 - (1.0 - arr) * (1.0 - glow)


def grade(arr, desaturate=0.24, gain=1.0, tint=(1.0, 1.0, 1.0)):
    """Cor contida e ar de fumaça.

    Tira parte da saturação, aplica um tom (a cidade sem energia fica mais fria
    e um pouco mais escura), uma vinheta leve e a névoa que esconde o fundo: o
    alto da imagem é o que está mais longe da câmera.
    """
    h, w = arr.shape[:2]
    luma = (arr @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))[..., None]
    arr = arr * (1 - desaturate) + luma * desaturate
    arr = arr * gain * np.array(tint, dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = (xx / w - 0.5) * 2, (yy / h - 0.5) * 2
    vignette = 1.0 - 0.24 * np.clip(nx**2 * 0.55 + ny**2 * 0.75, 0, 1)
    haze = (np.clip(1.0 - yy / (h * 0.55), 0, 1) ** 1.7 * 0.34)[..., None]
    smog = np.array([0.33, 0.335, 0.335], dtype=np.float32)
    out = arr * vignette[..., None]
    return out * (1 - haze) + smog * haze


def grade_dark(arr):
    """Cidade sem energia: mais fria e apagada, mas ainda legível."""
    return grade(arr, desaturate=0.42, gain=0.84, tint=(0.95, 0.985, 1.03))


def grade_lit(arr):
    """Cidade restaurada: a cor volta, com um calor leve."""
    return grade(arr, desaturate=0.2, gain=1.0, tint=(1.03, 1.0, 0.96))


def polish_coverage(labels, info):
    """Ilhas selecionadas e água junto ao cais, com borda suave em tela."""
    ids = [i for i, district in enumerate(info["districts"]) if district["id"] in PILOT_SECTORS]
    mask = Image.fromarray((np.isin(labels, ids) * 255).astype(np.uint8))
    g = info["ground_px"]
    shore = [(-39, -65), (-4, -67), (-4, -25), (-35, -26), (-42, -46)]
    projected = [
        tuple(g["origin"][i] + x * g["ex"][i] + y * g["ey"][i] for i in range(2))
        for x, y in shore
    ]
    ImageDraw.Draw(mask).polygon(projected, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(info["width"] * 0.009))
    return (np.asarray(mask, dtype=np.float32) / 255.0)[..., None]


def map_image(raw, state, coverage=None):
    file = f"city_{state}.png"
    with Image.open(raw / file) as source:
        image = to_float(source)
    if coverage is None:
        finish = grade_dark if state == "dark" else grade_lit
        return finish(bloom(image))
    # O portão recebe luz de tarefa e o vidro conduz a iluminação. Um halo
    # curto conserva o contraste do asfalto e a leitura dos marcadores.
    pilot = grade(bloom(image, threshold=0.9, strength=0.12), desaturate=0.12)
    base = map_image(raw / "base", state)
    return base + (pilot - base) * coverage


def in_polygon(gx, gy, poly):
    """Pontos (arrays) dentro de um polígono, pela regra par-ímpar."""
    inside = np.zeros(gx.shape, dtype=bool)
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if y1 == y2:
            continue
        cross = (y1 > gy) != (y2 > gy)
        xint = x1 + (gy - y1) * (x2 - x1) / (y2 - y1)
        inside ^= cross & (gx < xint)
    return inside


# ------------------------------------------------------------------ máscaras
def label_sectors(id_img, info):
    """Atribui cada pixel a um setor: pela cor do passe de ID ou pelo chão mais próximo."""
    rgba = np.asarray(id_img.convert("RGBA"))
    rgb = rgba[..., :3].astype(np.int16)
    h, w = rgb.shape[:2]
    levels = np.array([0, 188, 255], dtype=np.int16)
    q = np.abs(rgb[..., None] - levels).argmin(axis=-1)
    code = q[..., 0] * 9 + q[..., 1] * 3 + q[..., 2]
    districts = info["districts"]
    lut = np.full(27, -1, dtype=np.int16)
    for i, d in enumerate(districts):
        cq = [int(np.abs(levels - v).argmin()) for v in d["id_color"]]
        lut[cq[0] * 9 + cq[1] * 3 + cq[2]] = i
    labels = lut[code]

    # Chão, ruas e água: setor mais próximo no plano do chão
    g = info["ground_px"]
    m = np.array([[g["ex"][0], g["ey"][0]], [g["ex"][1], g["ey"][1]]], dtype=np.float64)
    inv = np.linalg.inv(m)
    vv, uu = np.mgrid[0:h, 0:w].astype(np.float32)
    du, dv = uu - g["origin"][0], vv - g["origin"][1]
    gx = inv[0, 0] * du + inv[0, 1] * dv
    gy = inv[1, 0] * du + inv[1, 1] * dv
    # O topo do planalto está acima do chão: na imagem ele aparece deslocado
    # para o norte em relação ao plano z = 0.
    shift = layout.PLATEAU_H / math.tan(math.radians(layout.CAMERA_ELEVATION))
    in_core = in_polygon(gx, gy - shift, [tuple(p) for p in info["core"]["polygon"]])
    best = np.full((h, w), np.inf, dtype=np.float32)
    best_i = np.full((h, w), -1, dtype=np.int16)
    for i, d in enumerate(districts):
        dist = np.hypot(gx - d["ground"][0], gy - d["ground"][1]) - d["radius"]
        if d["kind"] == "core":
            dist = np.where(in_core, dist, np.inf)
        else:
            dist = np.where(in_core | (dist > SURFACE_REACH), np.inf, dist)
        closer = dist < best
        best = np.where(closer, dist, best)
        best_i = np.where(closer, i, best_i)
    fill = (labels < 0) & (rgba[..., 3] > 0)
    labels = np.where(fill, best_i, labels)
    return labels


def write_masks(labels, info, out_dir, scale=0.5, feather=0.006):
    out_dir.mkdir(parents=True, exist_ok=True)
    h, w = labels.shape
    size = (round(w * scale), round(h * scale))
    masks = {}
    for i, d in enumerate(info["districts"]):
        alpha = Image.fromarray(((labels == i) * 255).astype(np.uint8)).resize(
            size, Image.BOX
        )
        alpha = alpha.filter(ImageFilter.GaussianBlur(feather * size[0]))
        white = Image.new("L", size, 255)
        Image.merge("LA", (white, alpha)).save(
            out_dir / f"{d['id']}.png", optimize=True
        )
        masks[d["id"]] = (
            np.asarray(alpha.resize((w, h), Image.BILINEAR), dtype=np.float32) / 255.0
        )
    return masks


def core_area(info):
    """Retângulo do Core na imagem, em % (esquerda, topo, direita, base)."""
    g = info["ground_px"]
    z_shift = layout.PLATEAU_H / math.tan(math.radians(layout.CAMERA_ELEVATION))
    xs, ys = [], []
    for gx, gy in info["core"]["polygon"]:
        xs.append(g["origin"][0] + g["ex"][0] * gx + g["ey"][0] * (gy + z_shift))
        ys.append(g["origin"][1] + g["ex"][1] * gx + g["ey"][1] * (gy + z_shift))
    for d in info["districts"]:
        if d["kind"] == "core":
            xs.append(d["anchor_px"][0])
            ys.append(d["anchor_px"][1])
    w, h = info["width"], info["height"]
    return [
        round(max(0.0, min(xs) / w * 100), 2),
        round(max(0.0, min(ys) / h * 100), 2),
        round(min(100.0, max(xs) / w * 100), 2),
        round(min(100.0, max(ys) / h * 100), 2),
    ]


# ------------------------------------------------------------------ rede
# Mesma regra de client/src/lib/cityNetwork.ts, usada só na prévia.
LINK_COLORS = {
    "restored": (227, 168, 87, 255),
    "available": (229, 230, 218, 230),
    "interrupted": (196, 85, 58, 255),
    "unknown": (125, 132, 128, 120),
}


def link_state(kind, src, dst):
    if src == "locked":
        return "unknown"
    if src != "restored":
        return "interrupted"
    if dst == "restored":
        return "restored"
    return "interrupted" if kind == "dependency" and dst == "locked" else "available"


def svg_path(points):
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in points)


# ------------------------------------------------------------------ prévia
def mock_map(dark, lit, masks, info, path, status):
    """Prévia de como o mapa fica no jogo, com um progresso de exemplo."""
    img = dark.copy()
    for did, st in status.items():
        a = masks[did][..., None] * (1.0 if st == "restored" else 0.3)
        img = img * (1 - a) + lit * a
    veil = np.array([0.04, 0.045, 0.045], dtype=np.float32)
    for d in info["districts"]:
        if status.get(d["id"], "locked") != "locked" or d["id"] == "oraculo-generativo":
            continue
        a = masks[d["id"]][..., None] * 0.62
        gray = img.mean(axis=-1, keepdims=True)
        img = img * (1 - a) + (gray * 0.4 + veil) * a
    pic = to_image(img).convert("RGBA")
    over = Image.new("RGBA", pic.size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(over)
    w, _ = pic.size
    k = w / info["width"]
    for link in info["links"]:
        st = link_state(
            link["kind"],
            status.get(link["from"], "locked"),
            status.get(link["to"], "locked"),
        )
        color = LINK_COLORS[st]
        for run in link["runs"]:
            pts = [(x * k, y * k) for x, y in run["points"]]
            if run["hidden"]:
                color = color[:3] + (70,)
            pen.line(pts, fill=color, width=max(2, round(3 * k)))
        if st == "interrupted":
            x, y = link["mid"][0] * k, link["mid"][1] * k
            r = 6 * k
            pen.line((x - r, y - r, x + r, y + r), fill=LINK_COLORS[st], width=3)
            pen.line((x - r, y + r, x + r, y - r), fill=LINK_COLORS[st], width=3)
    for sig in info["signals"]:
        st = status.get(sig["district"], "locked")
        if sig["kind"] == "lockdown":
            fill = (240, 228, 200, 255) if st == "restored" else (200, 67, 43, 255)
        elif st == "restored":
            fill = (240, 228, 200, 255)
        elif st == "locked":
            continue
        else:
            fill = (200, 67, 43, 255)
        x, y = sig["px"][0] * k, sig["px"][1] * k
        pen.ellipse((x - 4, y - 4, x + 4, y + 4), fill=fill)
    tone = {
        "restored": (227, 168, 87, 255),
        "locked": (60, 66, 62, 255),
    }
    for d in info["districts"]:
        x, y = d["node_px"][0] * k, d["node_px"][1] * k
        st = status.get(d["id"], "locked")
        fill = tone.get(st, (229, 230, 218, 255))
        r = 7 * k + 3
        pen.rectangle(
            (x - r, y - r, x + r, y + r), fill=fill, outline=(10, 12, 12, 255)
        )
    Image.alpha_composite(pic, over).convert("RGB").save(path, quality=90)


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    ap.add_argument("--layout", type=Path, default=DEFAULT_LAYOUT)
    ap.add_argument("--raw", type=Path, default=DEFAULT_RAW)
    ap.add_argument("--width", type=int, default=2880)
    ap.add_argument("--height", type=int, default=1620)
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--look", choices=("legacy", "day", "dusk", "night"), default="dusk")
    ap.add_argument("--fast", action="store_true", help="1440x810 com 16 amostras")
    ap.add_argument("--post-only", action="store_true")
    ap.add_argument("--save-blend", action="store_true")
    args = ap.parse_args()
    if args.fast:
        args.width, args.height, args.samples = 1440, 810, 16

    args.raw.mkdir(parents=True, exist_ok=True)
    if not args.post_only:
        if args.look != "legacy":
            render(args.raw / "base", args.width, args.height, args.samples, False, "legacy", "lit,dark")
        render(args.raw, args.width, args.height, args.samples, args.save_blend, args.look)

    info = json.loads((args.raw / "city_scene.json").read_text(encoding="utf-8"))
    if info.get("look", "legacy") != args.look:
        ap.error(f"O diretório de imagens cruas pertence a outro --look ({info.get('look', 'legacy')}).")
    print("Pós-processando...")
    with Image.open(args.raw / "city_id.png") as ids:
        labels = label_sectors(ids, info)
    coverage = polish_coverage(labels, info) if args.look != "legacy" else None
    dark = map_image(args.raw, "dark", coverage)
    lit = map_image(args.raw, "lit", coverage)
    args.out.mkdir(parents=True, exist_ok=True)
    to_image(dark).save(args.out / "city_dark.webp", quality=86, method=6)
    to_image(lit).save(args.out / "city_lit.webp", quality=86, method=6)
    for sector in ("terminal_alpha", "routing_node"):
        detail = args.raw / f"{sector}_detail.png"
        if detail.is_file():
            with Image.open(detail) as shot:
                shot.convert("RGB").save(args.out / f"{sector}_detail.webp", quality=84, method=6)

    masks = write_masks(labels, info, args.out / "masks")

    w, h = info["width"], info["height"]
    pct = lambda p: [round(p[0] / w * 100, 2), round(p[1] / h * 100, 2)]
    sectors = {}
    for d in info["districts"]:
        sectors[d["id"]] = {
            "region": d["kind"],
            "order": d["order"],
            # O marcador é o nó do setor na rede de serviço, não o topo do marco.
            "marker": pct(d["node_px"]),
            "center": pct(d["center_px"]),
            "mask": f"masks/{d['id']}.png",
            "signals": [
                {"kind": s["kind"], "at": pct(s["px"])}
                for s in info["signals"]
                if s["district"] == d["id"]
            ],
        }
    # Traçados em pixels da imagem: o componente usa um viewBox do mesmo tamanho.
    links = [
        {
            "from": link["from"],
            "to": link["to"],
            "kind": link["kind"],
            "mid": link["mid"],
            "runs": [
                {"hidden": run["hidden"], "d": svg_path(run["points"])}
                for run in link["runs"]
            ],
        }
        for link in info["links"]
    ]
    meta = {
        "width": w,
        "height": h,
        "dark": "city_dark.webp",
        "lit": "city_lit.webp",
        "coreArea": core_area(info),
        "sectors": sectors,
        "links": links,
    }
    args.layout.parent.mkdir(parents=True, exist_ok=True)
    args.layout.write_text(
        json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    preview = args.raw / "preview_progress.jpg"
    mock_map(
        dark,
        lit,
        masks,
        info,
        preview,
        status={
            "vila-variaveis": "restored",
            "vale-condicoes": "restored",
            "ninho-listas": "in-progress",
            "refinaria-dados": "available",
        },
    )
    print(f"Camadas em {args.out}")
    print(f"Layout em {args.layout}")
    print(f"Prévia em {preview}")


if __name__ == "__main__":
    main()
